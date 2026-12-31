# KNAPS Vue frontends

Both clients use Vue 3. Install the two locked dependency sets separately from this directory with Node 24 and npm.

```sh
npm ci
npm --prefix crm ci
npm run build:all
```

| Task | Command | Output |
| --- | --- | --- |
| Public website development | `npm run dev` | Vite dev server with the existing Frappe API and file proxies |
| Public website build | `npm run build` | `../dhanada/public/knaps/` |
| CRM development | `npm run dev:crm` | Frappe UI dev server |
| CRM build | `npm run build:crm` | `../dhanada/public/crm/` and the generated CRM entry HTML |
| Lint both source trees | `npm run lint` | Oxlint report |

## Where to make changes

- `src/main.js` mounts `src/App.vue`. `src/router.js` lazy-loads pages with Vue Router. Production deep links still depend on Frappe's route rules.
- `src/products/` groups each product's pages and components. `src/blogs/`, `src/forms/`, `src/calculators/` and `src/chatbot/` contain their own UI.
- `src/components/` contains navigation, footer, SEO and home-page components. `src/shared/` contains Vue adapters for Motion DOM, Chart.js, icons, links and inputs.
- Use `.vue` single-file components with `<script setup>` and `<template>` for new pages. Complex components also use Vue render functions inside `<script lang="jsx">`. Vite uses `src/shared/jsx.js` to turn those expressions into Vue nodes and slots.
- `crm/src/` contains the Vue single-file components served by Frappe at `/knaps-crm`. Its dependency tree and stylesheet stay separate from the website.
- `src/legacy-crm/` retains the existing alternate portal in Vue for old website routes and the standalone development router. Check route ownership before retiring it.
- `src/api/` and `src/services/` call the existing Frappe endpoints. Keep tokens and site-specific credentials out of frontend source.

## Reviewing a build

Review generated assets alongside their source changes. The public site is client-rendered. The existing Frappe entry point supplies session information. Test with a local or staging site and synthetic data before release.

Check the homepage, SIF selector, blog links, product pages, calculator charts, customer forms and chatbot at 390, 768 and 1440 pixels. Compare with the same content, fonts and viewport in the original build. Check the CRM on a test account, including direct URLs, dialogs, role-specific navigation and session expiry.
