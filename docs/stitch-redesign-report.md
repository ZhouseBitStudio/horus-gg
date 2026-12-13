# HORUS GG Stitch redesign report

## Scope completed in this branch

- Added the Stitch design tokens to the shared shell: Cairo display type, IBM Plex Sans Arabic body type, JetBrains Mono data labels, Horus gold, game accents, tighter surfaces, and a consistent 1280px page frame.
- Added a compact mobile game switcher and five-item bottom navigation. Existing routes and the existing “More” drawer remain available.
- Reworked tournament series cards into restrained editorial rows. Each row represents one series, uses the latest existing edition and champion, and keeps all historical editions reachable from the series detail.
- Kept the existing tournament data and public assets byte-for-byte unchanged. No Stitch sample names, results, images, or links were copied.
- Added a content baseline and CI guard for all 24 `src/data/*.ts` files, all 548 public files, exported data collection counts, and the 19 existing route smoke checks.
- Worker errors now return generic upstream errors instead of exposing exception text to visitors.
- Added a GitHub Actions verification workflow for content guard, types, lint, production build, and route smoke checks.
- Created the isolated Cloudflare preview Worker `horus-gg-stitch-preview` at `https://horus-gg-stitch-preview.horusgg.workers.dev`. It uses only the existing Assets binding and does not replace or deploy to `horus-gg`.

## Content counts

The before and after values match. `docs/content-baseline.json` stores SHA-256 hashes for every protected data and public asset file; `npm run check:content` also compares exported collection counts and route names.

| Section / dataset | Before | After | Notes |
| --- | ---: | ---: | --- |
| Tournament editions | 51 | 51 | 26 LoL PC, 23 VALORANT, 2 Wild Rift; series are grouped only in the UI |
| LoL champion records | 173 | 173 | Existing data file is hash protected |
| Wild Rift champion records | 143 | 143 | Existing data file is hash protected |
| Wild Rift champion profiles | 11 | 11 | Existing data file is hash protected |
| Wild Rift items | 177 | 177 | Existing data file is hash protected |
| Wild Rift item database records | 30 | 30 | Existing data file is hash protected |
| Builds | 11 | 11 | Existing data file is hash protected |
| Pro tricks | 6 | 6 | Existing data file is hash protected |
| VALORANT setups | 5 | 5 | Existing data file is hash protected |
| VALORANT tricks | 3 | 3 | Existing data file is hash protected |
| Crosshair presets | 4 | 4 | Existing data file is hash protected |
| Curated VALORANT team rosters | 23 | 23 | This is a curated subset, not every team in tournament records |
| Team crests | 22 | 22 | Existing data file is hash protected |
| Content creators | 87 | 87 | Existing data file is hash protected |
| Glossary terms / categories | 43 / 6 | 43 / 6 | Existing data file is hash protected |
| Leaks | 4 | 4 | Existing data file is hash protected |
| Summoner spells | 9 | 9 | Existing data file is hash protected |
| Patch timeline entries | 14 | 14 | Existing data file is hash protected |
| Champion history entries | 30 | 30 | Existing data file is hash protected |
| VALORANT history entries | 8 | 8 | Existing data file is hash protected |
| Public files / images | 548 / 546 | 548 / 546 | Every file hash is protected |
| Unique external URLs in data files | 631 | 631 | This count is extracted from `src/data`; it is not a full site crawl |
| Route smoke cases | 19 | 19 | Every existing case must remain present and render |

Additional collections such as player roster entries and article copy remain protected by source-file hashes; this branch does not rewrite or delete them. The site does not yet have a complete, independently verified team/player honor and roster-history inventory.

## Verification

- Pull request: [#17 — Apply Stitch esports platform redesign](https://github.com/ZhouseBitStudio/horus-gg/pull/17) (draft; not merged).
- `npm run check:content` — passed.
- `npm run check:types` — passed.
- `npm run lint` — passed with existing warnings in application code.
- `npm run build` — passed.
- `npm run check:render` — all 19 route smoke cases passed in headless Chrome.
- `npm audit` and `npm audit --omit=dev` — zero reported vulnerabilities.
- `npx wrangler deploy --dry-run` — Worker bundle completed; only the existing Assets binding was present.
- Deployed preview check — all 19 route smoke cases passed against the isolated preview Worker; root HTML and match API responded with expected content types and security headers.
- Mobile screenshot of the tournament route was captured locally. The local browser UI connector was unavailable, so inspection used the headless Chrome capture and route smoke checks.

## Not included in this UI branch

- No database, KV namespace, R2 bucket, cron, paid service, or account-level setting was created or changed. The only Cloudflare resource created is the preview Worker named above.
- The preview Worker does not have the production `GRID_API_KEY` secret. The live match endpoint therefore returns its safe empty fallback there; production secrets were not read, copied, or printed.
- No production deploy was made. Comprehensive source verification, historical team/player honors, image attribution, full link crawling, Lighthouse, and external security scanners need their own phases and preview results.
- No new tournament facts or images were added. The UI uses existing site data and shows only what is already recorded.
