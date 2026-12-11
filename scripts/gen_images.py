import io, json, os, sys, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {"User-Agent": "horus-gg-image-builder"}


def fetch(url, timeout=30):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def save_webp(data, out, width, quality):
    im = Image.open(io.BytesIO(data))
    im = im.convert("RGBA") if (im.mode in ("RGBA", "LA", "P") or "transparency" in im.info) else im.convert("RGB")
    if im.width > width:
        im = im.resize((width, round(width * im.height / im.width)), Image.LANCZOS)
    im.save(out, "WEBP", quality=quality, method=6)


def champions():
    os.makedirs(os.path.join(ROOT, "public/champs"), exist_ok=True)
    data = json.loads(fetch("https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/champion.json"))["data"]
    ok = fail = 0
    for key in sorted(data):
        out = os.path.join(ROOT, "public/champs", key + ".webp")
        try:
            save_webp(fetch("https://ddragon.leagueoflegends.com/cdn/img/champion/loading/%s_0.jpg" % key), out, 280, 78)
            ok += 1
        except Exception as e:
            fail += 1
            print("champ fail", key, e, file=sys.stderr)
    print("champions ok", ok, "failed", fail)


def avatars():
    src_dir = os.path.join(ROOT, "public/avatars")
    ok = fail = 0
    for name in sorted(os.listdir(src_dir)):
        if not name.lower().endswith((".jpg", ".jpeg", ".png")):
            continue
        out = os.path.join(src_dir, os.path.splitext(name)[0] + ".webp")
        try:
            save_webp(open(os.path.join(src_dir, name), "rb").read(), out, 160, 78)
            ok += 1
        except Exception as e:
            fail += 1
            print("avatar fail", name, e, file=sys.stderr)
    print("avatars ok", ok, "failed", fail)


def agents():
    os.makedirs(os.path.join(ROOT, "public/agents"), exist_ok=True)
    data = json.loads(fetch("https://valorant-api.com/v1/agents?isPlayableCharacter=true"))["data"]
    ok = fail = 0
    for a in data:
        try:
            if a.get("displayIcon"):
                save_webp(fetch(a["displayIcon"]), os.path.join(ROOT, "public/agents", a["uuid"] + ".webp"), 240, 82)
            if a.get("fullPortrait"):
                save_webp(fetch(a["fullPortrait"]), os.path.join(ROOT, "public/agents", a["uuid"] + "-wide.webp"), 640, 80)
            ok += 1
        except Exception as e:
            fail += 1
            print("agent fail", a.get("displayName"), e, file=sys.stderr)
    print("agents ok", ok, "failed", fail)


if __name__ == "__main__":
    which = sys.argv[1:] or ["champions", "avatars", "agents"]
    for step in which:
        globals()[step]()
