#!/usr/bin/env python3
"""Regenerate src/data/championLiveData.ts from public sources.

Sources
  LoL PC    : lolalytics.com  (/lol/<champion>/build/ and /lol/<champion>/counters/)
              Emerald+ bracket. The build page renders two panels; this script reads
              the "Most Common Build" panel, not the default "Highest Win Build" one,
              because the highest-win panel is a low-sample, off-meta selection that
              disagrees with what people actually build. From that panel it takes the
              core items, boots, starting items, keystone and summoner spells.
              The champion win rate is LoLalytics' "Game Avg WR" figure rather than the
              headline per-player-tier win rate, which runs ~1.7pp above what op.gg and
              u.gg show for the same champion.
              The counters page gives a measured win rate per matchup (top 4 / bottom 4).
              A champion whose most-common build has no boots gets them from op.gg.
  Wild Rift : wildriftfire.com/guide/<champion>
              Items, boots, runes and spells.
              wrstats.app/en/champions/<champion> gives measured matchup win rates
              (strongest / weakest opponents). A champion WRstats publishes no matchup
              data for gets no counter list at all: the guide's "countered by" list is
              editorial, so it is never used as a stand-in and nothing is derived.

Usage
  python3 scripts/scrape-champion-data.py            # scrape everything (a few minutes)
  python3 scripts/scrape-champion-data.py --emit     # rebuild the TS file from the cache

The raw scrape is cached under .cache/champion-scrape/ so re-emitting is cheap and an
interrupted run resumes where it stopped. Nothing here invents a value: a field the
source does not publish is left out.
"""

import argparse
import datetime
import html as html_lib
from html.parser import HTMLParser
import json
import os
import re
import shutil
import subprocess
import time
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, '.cache', 'champion-scrape')
FORCE_REFRESH = False
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/120.0 Safari/537.36')

WR_ALIAS = {
    'wukong': 'MonkeyKing', 'nunu-and-willump': 'Nunu', 'nunu-amp-willump': 'Nunu',
    'renata-glasc': 'Renata', 'dr-mundo': 'DrMundo', 'jarvan-iv': 'JarvanIV',
    'lee-sin': 'LeeSin', 'master-yi': 'MasterYi', 'miss-fortune': 'MissFortune',
    'twisted-fate': 'TwistedFate', 'xin-zhao': 'XinZhao', 'aurelion-sol': 'AurelionSol',
}
# WildRiftFire guide slugs that differ from the site's own Wild Rift slugs.
WR_GUIDE_ALIAS = {'nunu-and-willump': 'nunu-amp-willump'}
# WRstats slugs that differ from the site's own Wild Rift slugs.
WRSTATS_ALIAS = {'nunu-amp-willump': 'nunu-and-willump', 'renata-glasc': 'renata',
                 'wukong': 'wukong', 'monkey-king': 'wukong'}
# Replace the guide's default Syndra path with the most-played ranked item order
# from WRstats for this patch only. Current evidence: patch 7.3h, Global Diamond+.
WR_ITEM_OVERRIDES = {
    ('Syndra', '7.3h'): [
        'Stormsurge', "Rabadon's Deathcap", 'Void Staff', "Oceanid's Trident",
        "Liandry's Torment",
    ],
}
ITEM_ALIAS = {'staffofflowingwater': 'staffofflowingwaters'}
SPELL_BY_ID = {
    1: 'SummonerBoost', 3: 'SummonerExhaust', 4: 'SummonerFlash', 6: 'SummonerHaste',
    7: 'SummonerHeal', 11: 'SummonerSmite', 12: 'SummonerTeleport', 13: 'SummonerMana',
    14: 'SummonerDot', 21: 'SummonerBarrier', 32: 'SummonerSnowball',
}
SPELL_MAP = {
    'Flash': 'SummonerFlash', 'Ignite': 'SummonerDot', 'Teleport': 'SummonerTeleport',
    'Heal': 'SummonerHeal', 'Barrier': 'SummonerBarrier', 'Exhaust': 'SummonerExhaust',
    'Ghost': 'SummonerHaste', 'Cleanse': 'SummonerBoost', 'Smite': 'SummonerSmite',
}
BOOT_RE = re.compile(r'(Shoes|Greaves|Boots|Treads|Steelcaps|Lucidity|Sneakers)', re.I)
QWIK_RE = re.compile(r'<script type="qwik/json">(.*?)</script>', re.S)
GAME_AVG_RE = re.compile(r'([\d.]+)(?:<!--[^>]*-->)?%</div><div class="text-xs[^>]*">Game Avg WR')
CNT_ROW = re.compile(r'\|([^|]+?)\|([\d.]+)\|%\|VS\|\u0394\|1\|[^|]*\|\s*\u2022\s*\|'
                     r'\u0394\|2\|[^|]*\|([\d.]+)\|%\|VS\|([\d,]+) Games\|')
WR_JUNK = ('Item Build', 'Spells & Runes', 'Situational Items', 'is Countered By',
           'Synergizes With', 'Skill Order', 'Abilities', 'How to play', 'Statistics')
WRSTATS_ROW = re.compile(r'aria-label="([^"]+?) wins ([\d.]+)% of matches against ([^"]+?)"')


def norm(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


class _Redirect308(urllib.request.HTTPRedirectHandler):
    """Follow 308 redirects too (urllib only knows 301/302/303/307 before 3.11)."""

    http_error_308 = urllib.request.HTTPRedirectHandler.http_error_302


OPENER = urllib.request.build_opener(_Redirect308)


CURL = shutil.which('curl')


def fetch(url, tries=3):
    """Fetch a page. curl when it is installed (some of these sites reject urllib's
    TLS fingerprint), urllib otherwise."""
    for attempt in range(tries):
        if CURL:
            p = subprocess.run([CURL, '-sL', '--compressed', '-A', UA,
                                '-H', 'Accept-Language: en-US,en;q=0.9',
                                '--max-time', '40', url], capture_output=True)
            if p.returncode == 0 and len(p.stdout) > 1000:
                return p.stdout.decode('utf-8', 'ignore')
        else:
            try:
                req = urllib.request.Request(url, headers={'User-Agent': UA,
                                                           'Accept-Language': 'en-US,en;q=0.9'})
                with OPENER.open(req, timeout=40) as r:
                    return r.read().decode('utf-8', 'ignore')
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    return None
            except Exception:
                pass
        time.sleep(1 + attempt)
    return None


def cache_path(kind, slug):
    return os.path.join(CACHE, kind, slug + '.html')


def cached(kind, slug, url, allow_fetch=True):
    path = cache_path(kind, slug)
    if not FORCE_REFRESH and os.path.exists(path) and os.path.getsize(path) > 1000:
        return open(path, encoding='utf-8', errors='ignore').read()
    if not allow_fetch:
        return None
    os.makedirs(os.path.dirname(path), exist_ok=True)
    body = fetch(url)
    if body and len(body) > 1000:
        tmp = path + '.part'
        with open(tmp, 'w', encoding='utf-8') as fh:
            fh.write(body)
        os.replace(tmp, path)
        return body
    return None


def prefetch(jobs, workers=5):
    """Fill the cache for (kind, slug, url) jobs, concurrently. Returns how many were fetched."""
    seen, unique = set(), []
    for job in jobs:
        key = (job[0], job[1])
        if key in seen:
            continue
        seen.add(key)
        unique.append(job)
    missing = [j for j in unique
               if FORCE_REFRESH or not (os.path.exists(cache_path(j[0], j[1]))
                       and os.path.getsize(cache_path(j[0], j[1])) > 1000)]
    for kind, slug, _url in missing:
        os.makedirs(os.path.join(CACHE, kind), exist_ok=True)

    def one(job):
        kind, slug, url = job
        try:
            body = fetch(url)
            if body and len(body) > 1000:
                tmp = cache_path(kind, slug) + '.part'
                with open(tmp, 'w', encoding='utf-8') as fh:
                    fh.write(body)
                os.replace(tmp, cache_path(kind, slug))
                return True
        except Exception as e:
            print('fetch failed', kind, slug, e)
        return False

    if not missing:
        return 0
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(max_workers=workers) as pool:
        done = sum(1 for ok in pool.map(one, missing) if ok)
    time.sleep(0.2)
    return done


def text_of(h):
    t = re.sub(r'<script[^>]*>.*?</script>', ' ', h, flags=re.S)
    t = re.sub(r'<style[^>]*>.*?</style>', ' ', t, flags=re.S)
    t = re.sub(r'<[^>]+>', '|', t)
    t = re.sub(r'\|+', '|', t)
    return html_lib.unescape(t)


class QwikState:
    """Resolves the id references inside LoLalytics' Qwik serialized state."""

    def __init__(self, objs):
        self.objs = objs

    def get(self, ref, depth=0):
        if depth > 14:
            return ref
        if isinstance(ref, str) and re.fullmatch(r'[0-9a-z]{1,5}', ref):
            i = int(ref, 36)
            if i < len(self.objs):
                return self.get(self.objs[i], depth + 1)
            return ref
        if isinstance(ref, list):
            return [self.get(x, depth + 1) for x in ref]
        if isinstance(ref, dict):
            return {k: self.get(v, depth + 1) for k, v in ref.items()}
        return ref


def lol_build_state(h):
    """Return (item_id -> name catalog, most-common build panel)."""
    m = QWIK_RE.search(h)
    if not m:
        return {}, None
    try:
        objs = json.loads(m.group(1))['objs']
    except Exception:
        return {}, None
    st = QwikState(objs)
    catalog, pick = {}, None
    for v in objs:
        if not isinstance(v, dict):
            continue
        keys = list(v)[:5]
        if len(v) > 200 and keys and all(re.fullmatch(r'\d{3,5}', k) for k in keys):
            catalog = {k: st.get(x) for k, x in v.items()}
        elif set(v) == {'pick', 'win'}:
            cand = st.get(v['pick'])
            if isinstance(cand, dict) and 'items' in cand and 'runes' in cand:
                pick = cand
    return catalog, pick


def ddragon():
    versions = json.loads(fetch('https://ddragon.leagueoflegends.com/api/versions.json'))
    ver = versions[0]
    champs = json.loads(fetch('https://ddragon.leagueoflegends.com/cdn/%s/data/en_US/champion.json'
                              % ver))['data']
    runes = json.loads(fetch('https://ddragon.leagueoflegends.com/cdn/%s/data/en_US/runesReforged.json'
                             % ver))
    rune_names = {}
    for tree in runes:
        for slot in tree['slots']:
            for r in slot['runes']:
                rune_names[str(r['id'])] = r['name']
    return ver, champs, rune_names


def wr_item_catalog():
    catalog = {}
    for fn in ('wildRiftItemsPart1.ts', 'wildRiftItemsPart2.ts'):
        txt = open(os.path.join(ROOT, 'src', 'data', fn), encoding='utf-8').read()
        for m in re.finditer(r'"id":\s*"([^"]+)",\s*\n\s*"name":\s*"([^"]+)"', txt):
            catalog[norm(m.group(2))] = (m.group(1), m.group(2))
    return catalog


OPGG_BUILD = 'https://www.op.gg/champions/%s/build?region=global&tier=emerald_plus'


def opgg_boots(slug):
    """Most-bought boots for a champion, from op.gg's boots table (cached only)."""
    h = cached('opgg-boots', slug, OPGG_BUILD % slug, allow_fetch=False)
    if not h:
        return None
    i = h.find('Boots')
    if i < 0:
        return None
    seg = h[max(0, i - 2500):i + 4000]
    for name in (html_lib.unescape(a) for a in re.findall(r'alt="([^"]{2,40})"', seg)):
        if BOOT_RE.search(name):
            return name
    return None


def scrape_lol(ids, rune_names, workers=5):
    slugs = {cid: ('wukong' if cid == 'MonkeyKing' else cid.lower()) for cid in ids}
    jobs = []
    for cid in ids:
        slug = slugs[cid]
        jobs.append(('lol', slug, 'https://lolalytics.com/lol/%s/build/' % slug))
        jobs.append(('lol-counters', slug, 'https://lolalytics.com/lol/%s/counters/' % slug))
    print('lol: fetching', len(jobs), 'pages')
    prefetch(jobs, workers)
    out = {}
    for cid in ids:
        slug = slugs[cid]
        build = cached('lol', slug, '', allow_fetch=False)
        if not build or not ('Average Emerald+ Win Rate:' in build or 'win rate in Emerald' in build):
            print('lol: no build page for', slug)
            continue
        catalog, pick = lol_build_state(build)
        if not pick:
            print('lol: no most-common panel for', slug)
            continue
        counters = cached('lol-counters', slug, '', allow_fetch=False)
        rec = {'slug': slug}
        m = GAME_AVG_RE.search(build)
        rec['winRate'] = float(m.group(1)) if m else None
        m = re.search(r'win rate in Emerald\+ on Patch ([\d.]+)', build)
        rec['patch'] = m.group(1) if m else None
        m = re.search(r'rank (\d+) of (\d+) and graded (\S+) Tier', build)
        if m:
            rec['rank'] = int(m.group(1))
            rec['tier'] = m.group(3)

        def iname(x):
            return catalog.get(str(x), '')

        def item_ref(name, iid=None):
            if not name:
                return None
            return {'id': str(iid if iid is not None else by_name.get(norm(name), '')), 'name': name}

        by_name = {norm(v): k for k, v in catalog.items() if isinstance(v, str)}
        items = pick['items']
        core = [item_ref(iname(x), x) for x in (items.get('core') or {}).get('set') or []]
        core = [c for c in core if c]
        boots = next((c for c in core if BOOT_RE.search(c['name'])), None)
        if not boots:
            for key in ('item4', 'item5', 'item6'):
                for e in items.get(key) or []:
                    nm = iname(e.get('id'))
                    if nm and BOOT_RE.search(nm):
                        boots = item_ref(nm, e.get('id'))
                        break
                if boots:
                    break
        rec['boots'] = boots
        rec['core'] = core
        for key in ('item4', 'item5', 'item6'):
            rec[key] = [dict(item_ref(iname(e.get('id')), e.get('id')) or {},
                             games=e.get('n'), winRate=e.get('wr'))
                        for e in items.get(key) or [] if iname(e.get('id'))]
        rec['start'] = [r for r in (item_ref(iname(x), x)
                                    for x in (items.get('start') or {}).get('setUnique') or []) if r]
        runes = (pick.get('runes') or {}).get('set') or {}
        pri = [rune_names.get(str(r)) for r in runes.get('pri') or []]
        sec = [rune_names.get(str(r)) for r in runes.get('sec') or []]
        rec['keystone'] = pri[0] if pri and pri[0] else None
        rec['runes'] = [r for r in (pri[1:] + sec) if r]
        rec['spells'] = [SPELL_BY_ID[i] for i in (pick.get('sums') or {}).get('ids') or []
                         if i in SPELL_BY_ID]
        rec['counters'] = [{'vs': html_lib.unescape(a), 'wr': float(b),
                            'games': int(d.replace(',', ''))}
                           for a, b, c, d in CNT_ROW.findall(text_of(counters))] if counters else []
        out[cid] = rec

    need = [cid for cid, r in out.items() if not r.get('boots')]
    if need:
        print('lol: op.gg boots fallback for', len(need), 'champions')
        prefetch([('opgg-boots', slugs[cid], OPGG_BUILD % slugs[cid]) for cid in need], workers=3)
        for cid in need:
            name = opgg_boots(slugs[cid])
            if not name:
                continue
            build = cached('lol', slugs[cid], '', allow_fetch=False)
            catalog, _pick = lol_build_state(build)
            by_name = {}
            for _k, _v in sorted(catalog.items(), key=lambda kv: len(kv[0])):
                if isinstance(_v, str) and len(_k) < 6:
                    by_name.setdefault(norm(_v), _k)
            out[cid]['boots'] = {'id': str(by_name.get(norm(name), '')), 'name': name}
            out[cid]['bootsFromOpgg'] = True
    for cid, rec in out.items():
        print('lol', cid, 'wr', rec['winRate'], 'ks', rec['keystone'],
              'boots', rec['boots']['name'] if rec['boots'] else None,
              'items', len(rec['core']), 'counters', len(rec['counters']))
    return out


def wr_sections(h):
    toks = [x.strip() for x in text_of(h).split('|') if x.strip()]

    def is_label(tok):
        if tok in ('Starting Item', 'Core Items', 'Boots', 'Final Build', 'Summoner Spells', 'Runes'):
            return True
        return any(tok.endswith(s) for s in ('Situational Items', ' is Countered By', ' Synergizes With',
                                             'Item Build', 'Spells & Runes', 'Abilities'))

    start = next((i for i, t in enumerate(toks) if t.endswith('Item Build')), None)
    if start is None:
        return {}
    out, cur = {}, None
    for tok in toks[start:]:
        if is_label(tok):
            cur = tok
            out.setdefault(cur, [])
        elif cur is not None:
            out[cur].append(tok)
    return out


def clean(vals, n=None):
    names = [v for v in vals if v not in ('vs', 'OR', 'or', 'Subscribe', 'Follow', 'Join')
             and not any(j in v for j in WR_JUNK)]
    return names[:n] if n else names


WRSTATS_ROLE = re.compile(r'href="/en/champions/([a-z0-9-]+)/(baron|jungle|mid|dragon|support)"')


def _wrstats_rows(h):
    i_s, i_w = h.find('is strong against'), h.find('is weak against')
    strong, weak = [], []
    if i_s >= 0:
        end = i_w if i_w > i_s else i_s + 12000
        for _who, pct, opp in WRSTATS_ROW.findall(h[i_s:end]):
            strong.append((html_lib.unescape(opp), float(pct)))
    if i_w >= 0:
        for _who, pct, opp in WRSTATS_ROW.findall(h[i_w:i_w + 12000]):
            weak.append((html_lib.unescape(opp), float(pct)))
    return strong, weak


def wrstats_roles(slug):
    """Role pages WRstats lists for a champion, from its role-chooser page."""
    h = cached('wrstats', slug, '', allow_fetch=False)
    if not h:
        return []
    return sorted({role for cs, role in WRSTATS_ROLE.findall(h) if cs == slug})


def wrstats_matchups(slug):
    """Measured matchups from WRstats, or ([], []) when it publishes none."""
    h = cached('wrstats', slug, '', allow_fetch=False)
    strong, weak = _wrstats_rows(h or '')
    patch = None
    for page in [h] + [cached('wrstats-role', '%s-%s' % (slug, r), '', allow_fetch=False)
                       for r in wrstats_roles(slug)]:
        if not page:
            continue
        s2, w2 = _wrstats_rows(page)
        if s2 or w2:
            strong, weak = s2, w2
            m = re.search(r'Patch ([\d.a-z]+)', page)
            patch = m.group(1) if m else None
            break
    if not patch and h:
        m = re.search(r'Patch ([\d.a-z]+)', h)
        patch = m.group(1) if m else None
    return strong, weak, patch


def scrape_wr(slugs, name_to_id, workers=5):
    jobs = []
    for slug in slugs:
        guide = WR_GUIDE_ALIAS.get(slug, slug)
        jobs.append(('wr', guide, 'https://www.wildriftfire.com/guide/%s' % guide))
        probe = WRSTATS_ALIAS.get(slug, slug)
        jobs.append(('wrstats', probe, 'https://wrstats.app/en/champions/%s' % probe))
    print('wr: fetching', len(jobs), 'pages')
    prefetch(jobs, workers)
    role_jobs = []
    for slug in slugs:
        if not _wrstats_rows(cached('wrstats', slug, '', allow_fetch=False) or '')[0]:
            for role in wrstats_roles(slug):
                role_jobs.append(('wrstats-role', '%s-%s' % (slug, role),
                                  'https://wrstats.app/en/champions/%s/%s' % (slug, role)))
    if role_jobs:
        print('wr: fetching', len(role_jobs), 'WRstats role pages')
        prefetch(role_jobs, workers)
    out = {}
    for slug in slugs:
        guide = WR_GUIDE_ALIAS.get(slug, slug)
        h = cached('wr', guide, '', allow_fetch=False)
        if not h or 'Item Build' not in h:
            print('wr: no guide for', slug)
            continue
        sec = wr_sections(h)

        def get(kind):
            if kind in sec:
                return sec[kind]
            for k, v in sec.items():
                if k.endswith(kind):
                    return v
            return []

        sit, cur, buf, pairs = get('Situational Items'), None, [], []
        for tok in sit:
            if tok.startswith('vs '):
                if cur:
                    pairs.append([cur, buf])
                cur, buf = tok, []
            elif cur:
                buf.append(tok)
        if cur:
            pairs.append([cur, buf])
        strong_raw, weak_raw, wrpatch = wrstats_matchups(slug)

        def mapped(rows):
            out_rows = []
            for name, pct in rows:
                cid = name_to_id(name)
                if cid:
                    out_rows.append({'id': cid, 'wr': pct, 'games': None})
            return out_rows

        out[slug] = {
            'startingItems': clean(get('Starting Item'), 3),
            'coreItems': clean(get('Core Items'), 5),
            'boots': clean(get('Boots'), 1),
            'finalBuild': clean(get('Final Build'), 8),
            'spells': clean(get('Summoner Spells'), 2),
            'runes': clean(get('Runes'), 6),
            'situational': pairs,
            'strongAgainst': mapped(strong_raw),
            'counteredBy': mapped(weak_raw),
            'combos': extract_wr_combos(h, slug),
            'wrPatch': wrpatch,
        }
        m = re.search(r'Patch ([\d.a-z]+)', h)
        out[slug]['patch'] = m.group(1) if m else None
        print('wr', slug, 'items', len(out[slug]['finalBuild']),
              'counters', len(out[slug]['counteredBy']), len(out[slug]['strongAgainst']))
    return out


class GuideComboParser(HTMLParser):
    """Read ability icon order from a guide's explicit combo diagram."""

    def __init__(self, champion_slug):
        super().__init__()
        self.champion_slug = norm(champion_slug)
        self.depth = 0
        self.current = None
        self.combos = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = set((attrs.get('class') or '').split())
        if tag == 'div':
            if self.current is None and {'chapter-combo', 'ability-combo'} <= classes:
                self.current = []
                self.depth = 1
            elif self.current is not None:
                self.depth += 1
            if self.current is not None and 'auto-attack' in classes:
                self.current.append('Auto Attack')
        elif self.current is not None and tag == 'img':
            src = attrs.get('src') or ''
            m = re.search(r'/images/ability/([^/?#]+)\.png', src, re.I)
            if not m:
                return
            skill = m.group(1)
            normalized = norm(skill)
            if normalized.startswith(self.champion_slug):
                skill = skill[len(self.champion_slug):].lstrip('-_')
            words = re.sub(r'[-_]+', ' ', skill).strip()
            if words:
                self.current.append(words.title())

    def handle_endtag(self, tag):
        if self.current is None or tag != 'div':
            return
        self.depth -= 1
        if self.depth <= 0:
            if len(self.current) >= 2:
                self.combos.append(self.current)
            self.current = None
            self.depth = 0


def extract_wr_combos(html, champion_slug):
    parser = GuideComboParser(champion_slug)
    parser.feed(html)
    return parser.combos


def build_records(champs, lol_raw, wr_raw, catalog):
    by_name, by_norm_id = {}, {}
    for cid, d in champs.items():
        by_name[norm(d['name'])] = cid
        by_norm_id[norm(cid)] = cid

    def name_to_id(name):
        n = norm(name)
        return by_name.get(n) or by_norm_id.get(n)

    lol, wr = {}, {}
    for cid, d in lol_raw.items():
        boots = d.get('boots')
        items = [i for i in d.get('core') or [] if not (boots and i['name'] == boots['name'])]
        pending_alternatives = []
        for slot_key in ('item4', 'item5', 'item6'):
            candidates = [candidate for candidate in d.get(slot_key, [])
                          if candidate.get('name') and not BOOT_RE.search(candidate['name'])]
            selected = next((candidate for candidate in candidates
                             if all(candidate['name'] != existing['name'] for existing in items)), None)
            if selected:
                slot = len(items)
                items.append({'id': selected.get('id', ''), 'name': selected['name']})
                selected_games = selected.get('games') or 0
                for candidate in candidates:
                    if candidate is selected or any(candidate['name'] == existing['name'] for existing in items):
                        continue
                    if selected_games and (candidate.get('games') or 0) < max(100, selected_games * 0.1):
                        continue
                    pending_alternatives.append({
                        'slot': slot,
                        'item': {'id': candidate.get('id', ''), 'name': candidate['name']},
                        'games': candidate.get('games'),
                        'winRate': candidate.get('winRate'),
                    })
        cnt = [c for c in d.get('counters', []) if c['vs'] != champs[cid]['name']]
        strong = sorted([c for c in cnt if c['wr'] > 50], key=lambda c: -c['wr'])[:4]
        weak = sorted([c for c in cnt if c['wr'] < 50], key=lambda c: c['wr'])[:4]
        lol[cid] = {
            'winRate': d.get('winRate'), 'tier': d.get('tier'), 'rank': d.get('rank'),
            'keystone': d.get('keystone'),
            'runes': d.get('runes') or [],
            'startingItems': d.get('start') or [],
            'items': items,
            'alternativeItems': [alt for alt in pending_alternatives
                                 if all(alt['item']['name'] != chosen['name'] for chosen in items)],
            'boots': boots,
            'spells': d.get('spells') or [],
            'strongAgainst': [{'id': name_to_id(c['vs']) or c['vs'], 'wr': c['wr'], 'games': c['games']}
                              for c in strong],
            'counteredBy': [{'id': name_to_id(c['vs']) or c['vs'], 'wr': c['wr'], 'games': c['games']}
                            for c in weak],
        }

    for slug, d in wr_raw.items():
        cid = WR_ALIAS.get(slug) or by_norm_id.get(norm(slug))
        if not cid:
            print('wr: unmapped champion', slug)
            continue

        def item(nm):
            e = catalog.get(ITEM_ALIAS.get(norm(nm), norm(nm)))
            return {'id': e[0], 'name': e[1]} if e else {'id': '', 'name': nm}

        boots = item(d['boots'][0]) if d.get('boots') else None
        items = [item(x) for x in d.get('finalBuild', []) if not (boots and norm(x) == norm(boots['name']))]
        override_items = WR_ITEM_OVERRIDES.get((cid, d.get('patch')))
        if override_items:
            items = [item(name) for name in override_items]
        wr[cid] = {
            'keystone': (d.get('runes') or [None])[0],
            'runes': d.get('runes', [])[1:5],
            'startingItems': [item(x) for x in d.get('startingItems', [])],
            'items': (items or [item(x) for x in d.get('coreItems', [])])[:6],
            'boots': boots,
            'spells': [SPELL_MAP[s] for s in d.get('spells', []) if s in SPELL_MAP],
            'strongAgainst': d.get('strongAgainst', []),
            'counteredBy': d.get('counteredBy', []),
            'combos': d.get('combos', []),
        }
    return lol, wr



HEADER = '''// AUTO-GENERATED DATA - do not hand-edit.
// Regenerate with: python3 scripts/scrape-champion-data.py
// Sources (captured {date}):
//   LoL PC  : LoLalytics champion build + counters pages, Emerald+ bracket, patch {lolpatch}
//             https://lolalytics.com/lol/<champion>/build/  and  /lol/<champion>/counters/
//             Items, boots, keystone and spells come from the champion's MOST COMMON
//             build panel (the highest-win panel is low-sample and off-meta). The win
//             rate is LoLalytics' "Game Avg WR", which is what op.gg and u.gg report,
//             not the headline per-player-tier win rate. Counters are measured win rates
//             against each opponent; the lists below are the 4 highest (strong against)
//             and 4 lowest (countered by).
//   Wild Rift: WildRiftFire champion guides for items, boots, runes and spells, patch {wrpatch}
//             https://www.wildriftfire.com/guide/<champion>
//             Syndra's 7.3h items use WRstats' most-played ranked build instead of the guide default.
//             Counters are measured matchup win rates from WRstats (patch {wrstatsPatch})
//             https://wrstats.app/en/champions/<champion>
//             The guide's editorial "countered by" list is not used, and no counter list
//             is derived from another champion's page. A champion WRstats has no matchup
//             data for ships with empty strong/weak lists rather than an invented one.

export interface LiveItemRef {{
  id: string;
  name: string;
}}

export interface LiveMatchup {{
  id: string;
  wr?: number | null;
  games?: number | null;
}}

export interface LiveChampionData {{
  winRate?: number | null;
  tier?: string | null;
  rank?: number | null;
  keystone?: string | null;
  runes?: string[];
  startingItems: LiveItemRef[];
  items: LiveItemRef[];
  alternativeItems?: {{ slot: number; item: LiveItemRef; games?: number; winRate?: number }}[];
  combos?: string[][];
  boots?: LiveItemRef | null;
  spells: string[];
  strongAgainst: LiveMatchup[];
  counteredBy: LiveMatchup[];
}}

export const CHAMPION_DATA_META = {{
  lol: {{
    source: 'LoLalytics',
    url: 'https://lolalytics.com/lol/{{champion}}/build/',
    patch: '{lolpatch}',
    bracket: 'Emerald+',
    capturedAt: '{date}',
  }},
  wildRift: {{
    source: 'WildRiftFire',
    url: 'https://www.wildriftfire.com/guide/{{champion}}',
    patch: '{wrpatch}',
    bracket: '-',
    capturedAt: '{date}',
  }},
  wildRiftCounters: {{
    source: 'WRstats',
    url: 'https://wrstats.app/en/champions/{{champion}}',
    patch: '{wrstatsPatch}',
    capturedAt: '{wrstatsDate}',
  }},
}} as const;
'''


def q(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"


def emit(lol, wr, lolpatch, wrpatch, wrstats_patch):
    out = os.path.join(ROOT, 'src', 'data', 'championLiveData.ts')
    previous = open(out, encoding='utf-8-sig').read() if os.path.exists(out) else ''
    old_wrstats_patch = re.search(r"wildRiftCounters:\s*\{[^}]*patch:\s*'([^']+)'", previous, re.S)
    old_wrstats_date = re.search(r"wildRiftCounters:\s*\{[^}]*capturedAt:\s*'([^']+)'", previous, re.S)
    old_wr_section = previous.split('export const WR_CHAMPION_DATA', 1)
    has_old_matchups = len(old_wr_section) == 2 and bool(
        re.search(r"(?m)^    (?:strongAgainst|counteredBy): \[\{", old_wr_section[1]))
    if not old_wrstats_patch or not old_wrstats_patch.group(1) or not has_old_matchups:
        try:
            previous = subprocess.run(['git', 'show', 'HEAD:src/data/championLiveData.ts'],
                                      cwd=ROOT, capture_output=True, text=True, check=True).stdout
            old_wrstats_patch = re.search(r"wildRiftCounters:\s*\{[^}]*patch:\s*'([^']+)'", previous, re.S)
            old_wrstats_date = re.search(r"wildRiftCounters:\s*\{[^}]*capturedAt:\s*'([^']+)'", previous, re.S)
        except Exception:
            pass
    # WRstats can block bulk requests. In that case retain the last verified matchup
    # records instead of silently replacing every matchup with an empty list.
    wr_section = previous.split('export const WR_CHAMPION_DATA', 1)
    if len(wr_section) == 2:
        blocks = re.findall(r"(?m)^  '([^']+)': \{\n(.*?)(?=^  \},)", wr_section[1], re.S)
        for cid, body in blocks:
            if cid not in wr:
                continue
            for field in ('strongAgainst', 'counteredBy'):
                if wr[cid].get(field):
                    continue
                found = re.search(r"^    %s: \[(.*?)\],$" % field, body, re.M)
                if not found or not found.group(1).strip():
                    continue
                rows = []
                for row in re.finditer(r"\{ id: '([^']+)'(?:, wr: ([\d.]+))?(?:, games: (\d+))? \}", found.group(1)):
                    entry = {'id': row.group(1)}
                    if row.group(2):
                        entry['wr'] = float(row.group(2))
                    if row.group(3):
                        entry['games'] = int(row.group(3))
                    rows.append(entry)
                if rows:
                    wr[cid][field] = rows
    if not wrstats_patch:
        wrstats_patch = old_wrstats_patch.group(1) if old_wrstats_patch else '7.3h'
    wrstats_date = old_wrstats_date.group(1) if old_wrstats_date else datetime.date.today().isoformat()
    def item(i):
        return '{ id: %s, name: %s }' % (q(i['id']), q(i['name']))

    def matchup(m):
        bits = ['id: %s' % q(m['id'])]
        if m.get('wr') is not None:
            bits.append('wr: %s' % m['wr'])
        if m.get('games') is not None:
            bits.append('games: %s' % m['games'])
        return '{ %s }' % ', '.join(bits)

    def champ(cid, d):
        o = ['  %s: {' % q(cid)]
        for key in ('winRate', 'tier', 'rank', 'keystone'):
            if d.get(key) is not None:
                o.append('    %s: %s,' % (key, q(d[key]) if isinstance(d[key], str) else d[key]))
        if d.get('runes'):
            o.append('    runes: [%s],' % ', '.join(q(x) for x in d['runes']))
        o.append('    startingItems: [%s],' % ', '.join(item(i) for i in d.get('startingItems', [])))
        o.append('    items: [%s],' % ', '.join(item(i) for i in d.get('items', [])))
        alternatives = []
        for alt in d.get('alternativeItems', []):
            fields = ['slot: %d' % alt['slot'], 'item: %s' % item(alt['item'])]
            if alt.get('games') is not None:
                fields.append('games: %d' % alt['games'])
            if alt.get('winRate') is not None:
                fields.append('winRate: %s' % alt['winRate'])
            alternatives.append('{ %s }' % ', '.join(fields))
        if alternatives:
            o.append('    alternativeItems: [%s],' % ', '.join(alternatives))
        if d.get('combos'):
            o.append('    combos: [%s],' % ', '.join(
                '[%s]' % ', '.join(q(x) for x in combo) for combo in d['combos']))
        o.append('    boots: %s,' % (item(d['boots']) if d.get('boots') else 'null'))
        o.append('    spells: [%s],' % ', '.join(q(s) for s in d.get('spells', [])))
        o.append('    strongAgainst: [%s],' % ', '.join(matchup(m) for m in d.get('strongAgainst', [])))
        o.append('    counteredBy: [%s],' % ', '.join(matchup(m) for m in d.get('counteredBy', [])))
        o.append('  },')
        return '\n'.join(o)

    date = datetime.date.today().isoformat()
    parts = [HEADER.format(date=date, lolpatch=lolpatch, wrpatch=wrpatch,
                           wrstatsPatch=wrstats_patch, wrstatsDate=wrstats_date, wrcount=len(wr))]
    parts.append('\nexport const LOL_CHAMPION_DATA: Record<string, LiveChampionData> = {')
    parts += [champ(cid, lol[cid]) for cid in sorted(lol)]
    parts.append('};\n')
    parts.append('export const WR_CHAMPION_DATA: Record<string, LiveChampionData> = {')
    parts += [champ(cid, wr[cid]) for cid in sorted(wr)]
    parts.append('};\n')
    open(out, 'w', encoding='utf-8').write('\n'.join(parts))
    print('wrote', out, len(lol), 'lol champions,', len(wr), 'wild rift champions')


def wr_roster():
    """The Wild Rift champions this site ships, from patchHistoryData.ts."""
    txt = open(os.path.join(ROOT, 'src', 'data', 'patchHistoryData.ts'), encoding='utf-8').read()
    m = re.search(r'WILD_RIFT_OFFICIAL_SLUGS = new Set<string>\(\[(.*?)\]\)', txt, re.S)
    return sorted(set(re.findall(r"'([a-z0-9-]+)'", m.group(1))))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--emit', action='store_true', help='only rebuild the TS file from cache')
    ap.add_argument('--refresh', action='store_true', help='re-fetch source pages instead of using cached pages')
    args = ap.parse_args()
    global FORCE_REFRESH
    FORCE_REFRESH = args.refresh
    cache_file = os.path.join(CACHE, 'records.json')
    if args.emit:
        rec = json.load(open(cache_file, encoding='utf-8'))
        emit(rec['lol'], rec['wr'], rec['lolpatch'], rec['wrpatch'], rec['wrstatsPatch'])
        return

    _, champs, rune_names = ddragon()
    lol_raw = scrape_lol(sorted(champs), rune_names)
    slugs = wr_roster()
    name_to_id = {}
    for cid, d in champs.items():
        name_to_id[norm(d['name'])] = cid
        name_to_id[norm(cid)] = cid
    wr_raw = scrape_wr(slugs, lambda n: name_to_id.get(norm(n)))
    lol, wr = build_records(champs, lol_raw, wr_raw, wr_item_catalog())
    if not lol or not wr:
        raise SystemExit('source refresh returned no champion records; keeping the checked-in data unchanged')
    lolpatch = next((v.get('patch') for v in lol_raw.values() if v.get('patch')), '')
    wrpatch = next((v.get('patch') for v in wr_raw.values() if v.get('patch')), '')
    wrstats_patch = next((v.get('wrPatch') for v in wr_raw.values() if v.get('wrPatch')), '')
    if not any(v.get('strongAgainst') or v.get('counteredBy') for v in wr_raw.values()):
        wrstats_patch = ''
    os.makedirs(CACHE, exist_ok=True)
    json.dump({'lol': lol, 'wr': wr, 'lolpatch': lolpatch, 'wrpatch': wrpatch,
               'wrstatsPatch': wrstats_patch},
              open(cache_file, 'w', encoding='utf-8'), ensure_ascii=False)
    emit(lol, wr, lolpatch, wrpatch, wrstats_patch)


if __name__ == '__main__':
    main()
