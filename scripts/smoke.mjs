#!/usr/bin/env node
// Route smoke test. Serves the built dist and loads every route in headless
// Chrome, then fails if a route renders no content or the app reports an error.
// A blank or half-rendered page is the failure this exists to catch, because
// that class of break typechecks fine.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const baseUrlArg = process.argv.find((arg) => arg.startsWith('--base-url='));
const baseUrl = baseUrlArg ? baseUrlArg.slice('--base-url='.length).replace(/\/$/, '') : '';
function findChrome() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;

  const candidates = process.platform === 'win32'
    ? [
        path.join(process.env.PROGRAMFILES || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        path.join(process.env.PROGRAMFILES || 'C:\\Program Files', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      ]
    : process.platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
      : ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge'];

  return candidates.find((candidate) => existsSync(candidate)) || (process.platform === 'win32' ? null : candidates[0]);
}

const CHROME = findChrome();
const ROUTES = [
  // [name, hash, marker the page must contain]
  ['home', '#/', 'اختر لعبتك'],
  ['matches', '#/esports/matches', 'مباريات اليوم'],
  ['teams', '#/esports/teams', 'الفرق والمنظمات'],
  ['tournaments', '#/esports', 'البطولات'],
  ['streamers', '#/streamers', 'صناع المحتوى'],
  ['leaks', '#/esports/leaks', 'التسريبات'],
  ['glossary', '#/glossary', 'المصطلحات'],
  ['lol-pc-spells', '#/lol-pc/spells', 'التعاويذ'],
  ['wild-rift', '#/wild-rift/all', 'وايلد ريفت'],
  ['valorant', '#/valorant', 'فالورانت'],
  ['items-lol-pc', '#/items/lol-pc', 'الأدوات'],
  ['matches-valorant', '#/esports/matches/valorant', 'مباريات اليوم'],
  ['teams-valorant', '#/esports/teams/valorant', 'الفرق والمنظمات'],
  ['tournaments-valorant', '#/esports/tournaments/valorant', 'البطولات'],
  ['worlds-2025-detail', '#/esports/tournaments/lol-pc/lol-worlds-2025', 'بطولة العالم ليج أوف ليجيندز'],
  ['valorant-champions-detail', '#/esports/tournaments/valorant/val-champions-2025', 'بطولة العالم فالورانت'],
  ['streamers-valorant', '#/streamers/valorant', 'صناع المحتوى'],
  ['champion-detail', '#/lol-pc/all/Ahri', 'Ahri'],
  ['item-detail', '#/items/lol-pc/3031', 'السيف الأبدي'],
  ['lore-ionia', '/lore/ionia', 'غزو نوكسوس ترك أثرًا عميقًا.'],
  ['lore-demacia', '/lore/demacia', 'انكشاف أسرار السحر'],
  ['lore-noxus', '/lore/noxus', 'المكانة تُكتسب بالقدرة والإنجاز'],
  ['lore-freljord', '/lore/freljord', 'فريليورد أرض شمالية قاسية'],
  ['lore-piltover', '/lore/piltover', 'بيلتوفر مدينة تجارية مرتفعة'],
  ['lore-zaun', '/lore/zaun', 'زاون مدينة كثيفة تحت بيلتوفر'],
  ['lore-shurima', '/lore/shurima', 'شوريما صحراء واسعة'],
  ['lore-targon', '/lore/targon', 'جبل تارجون أعلى قمم رونتيرا'],
  ['lore-ixtal', '/lore/ixtal', 'إيكتال حضارة قديمة'],
  ['lore-bilgewater', '/lore/bilgewater', 'بيلجووتر ميناء وجزر قاسية'],
  ['lore-shadowisles', '/lore/shadowisles', 'جزر الظل أرض يكسوها ضباب قاتل'],
  ['lore-void', '/lore/void', 'الفراغ قوة من خارج رونتيرا'],
  ['lore-bandle', '/lore/bandle', 'باندل مدينة يوردل سحرية'],
];
const selectedRoutes = new Set((process.env.SMOKE_ROUTE || '').split(',').map((name) => name.trim()).filter(Boolean));
const routesToRun = selectedRoutes.size
  ? ROUTES.filter(([name]) => selectedRoutes.has(name))
  : ROUTES;
// A page that renders the 404 shell is a broken route, not a pass.
const NOT_FOUND = 'الصفحة غير موجودة';

if (!existsSync(path.join(DIST, 'index.html'))) {
  console.error('smoke: dist/index.html is missing, run npm run build first');
  process.exit(2);
}

if (!CHROME) {
  console.error('smoke: Chromium, Chrome, or Edge is required; set CHROME_BIN to its executable path');
  process.exit(2);
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };

const server = createServer(async (req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  const file = path.join(DIST, url === '/' ? 'index.html' : url);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    const body = await readFile(path.join(DIST, 'index.html'));
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(body);
  }
});

const textOf = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const load = (url) =>
  new Promise((resolve, reject) => {
    execFile(
      CHROME,
      ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--virtual-time-budget=9000', '--dump-dom', url],
      { maxBuffer: 32 * 1024 * 1024, timeout: 45000 },
      (err, stdout) => (err && !stdout ? reject(err) : resolve(stdout || ''))
    );
  });

if (!baseUrl) await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = baseUrl ? 0 : server.address().port;
let failed = 0;

for (const [name, hash, marker] of routesToRun) {
  const routePath = hash.startsWith('/') ? hash : `/${hash}`;
  const url = baseUrl ? `${baseUrl}${routePath}` : `http://127.0.0.1:${port}${routePath}`;
  let html = '';
  try {
    html = await load(url);
  } catch (e) {
    console.log(`FAIL ${name}: could not load (${e.message})`);
    failed++;
    continue;
  }
  const text = textOf(html);
  const notFound = text.includes(NOT_FOUND);
  const missingMarker = !text.includes(marker);
  const broke = /Something went wrong|حدث خطأ غير متوقع|Cannot read propert|is not defined/i.test(text);
  if (notFound || missingMarker || broke) {
    const why = notFound ? 'renders the 404 page' : missingMarker ? `missing its marker "${marker}"` : 'app error text present';
    console.log(`FAIL ${name}: ${why}\n  rendered: ${text.slice(0, 700)}`);
    failed++;
  } else {
    console.log(`ok   ${name}: ${text.length} chars`);
  }
}

if (!baseUrl) server.close();
if (failed) {
  console.error(`smoke: ${failed} route(s) failed`);
  process.exit(1);
}
console.log('smoke: every route renders');
