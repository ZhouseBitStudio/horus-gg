# HORUS GG

Arabic esports reference and tournament site for League of Legends, Wild Rift, and VALORANT. The production site is served by a Cloudflare Worker with static assets in `dist/`.

## Local development

```sh
npm ci
npm run dev
npm run build
```

## Content maintenance

```sh
npm run check:content    # verify protected data/public content against docs/content-baseline.json
npm run baseline:content # refresh the baseline after a reviewed content change
npm run audit:champions  # per-champion data completeness report (add --verbose for details)
npm run audit:content    # integrity check: duplicate ids, bad champion keys, broken urls/text
```

`check:content` is part of CI. Only refresh the baseline after reviewing what changed.
The champion audit is a report, not a gate: it lists missing enrichments (Wild Rift
ability profiles, videos, curated lore summaries...) so they can be filled deliberately.

## API keys and deployment

Never put credentials in source code, Vite variables, browser storage, GitHub, or a backup archive. Production credentials belong in Cloudflare Worker secrets.

| Secret | Used for | Status / guidance |
| --- | --- | --- |
| `GRID_API_KEY` | Riot Open Access esports data through GRID | Required for live esports data; configured on the production Worker. |
| `RIOT_API_KEY` | Riot platform endpoints for server status and Challenger data | Optional. A public site needs a Riot approved production key. A Development key expires daily and must not be used for a public product. |
| `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET` | Twitch live status | Optional. Store both as Worker secrets. |
| `YOUTUBE_API_KEY` | YouTube live status | Optional. Store as a Worker secret. |
| `LOL_ESPORTS_API_KEY` | Legacy LoL Esports endpoints | Optional fallback only; do not copy a Riot platform key into this variable. GRID is the configured source for public esports data. |

Set or rotate a secret without exposing its value:

```sh
npx wrangler secret put GRID_API_KEY
npx wrangler secret put RIOT_API_KEY
```

Wrangler prompts for the value privately. Only set a key when the upstream provider has approved it for this product. Build and deploy with `npm run deploy` after setting secrets.

## Backups

For a source backup to Google Drive, include the project files and `package-lock.json`, but exclude `.git/`, `.wrangler/`, `.env*`, `.dev.vars*`, `node_modules/`, and `dist/`. This also avoids copying historical Git objects that may contain credentials. Never put a secret in a README, `.env.example`, or the backup archive.

See [SECURITY.md](SECURITY.md) for the credential and policy checklist.
