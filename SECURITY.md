# Security and publishing checklist

- Keep provider credentials in Cloudflare Worker secrets. Do not commit `.env`, `.dev.vars`, `.wrangler`, key files, or credential exports.
- If a key was ever committed, treat it as exposed and rotate it with the provider. Removing a key from the latest source does not remove it from Git history.
- Use a Riot Development key only for local/private prototyping. Riot says these keys expire every 24 hours and cannot be used for a public product. Apply for a product-specific production key before enabling Riot platform endpoints on the public site.
- Use the GRID Open Access key only within its current eligibility and usage terms; check those terms again if the site's revenue, funding, or use changes.
- Register the product in Riot's Developer Portal and keep its public disclaimer, privacy policy, and terms visible. Riot says products and material changes must be registered/audited.
- Do not upload `.git/`, `.wrangler/`, `.env*`, `.dev.vars*`, `node_modules/`, or `dist/` in source backups. Store the backup in a private Drive folder with access limited to the project owner and collaborators.
- Before each release, run `npm run build`, review `npm audit`, and check that `git status --short` contains only intended source changes.

## Current configuration

- Cloudflare Worker secrets currently include `GRID_API_KEY`.
- `RIOT_API_KEY`, Twitch credentials, YouTube credentials, and the legacy LoL Esports secret are not configured on the Worker.
- A Riot key was present in older public Git history. It is not in the current source. Rotate/revoke any still-valid key at its provider; do not reuse a value recovered from Git history.
