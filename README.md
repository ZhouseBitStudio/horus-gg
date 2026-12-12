# React + TypeScript + Vite

## Secrets and deployment

League of Legends Esports data is fetched by the server endpoints. Keep its API key out of the browser bundle, source files, and Git history.

### Cloudflare Workers

1. Create or rotate the League of Legends Esports API key with its provider.
2. Sign in to the Cloudflare account that owns this Worker: `npx wrangler login`.
3. Store the key as a Worker secret: `npx wrangler secret put LOL_ESPORTS_API_KEY`.
4. Enter the key only in Wrangler's hidden prompt, then deploy with `npx wrangler deploy`.

### Vercel

Add `LOL_ESPORTS_API_KEY` as an encrypted environment variable in the Vercel project settings, then redeploy. Do not use a `VITE_` prefix: that would expose the value to client code.

The general Riot API key (`RIOT_API_KEY`) is a separate secret and must not be reused for the League of Legends Esports endpoint. If a key was ever committed to a public repository, revoke it and create a replacement before deployment.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
