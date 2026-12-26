# Gabriel Teixeira — living resume

Portfolio rebuilt in React + Vite + TypeScript (the old Vue version is in git history).
Published at https://wildclown.github.io/portifolio/ via GitHub Pages Actions.

## Run locally

```bash
npm install
npm run dev
```

## Edit content

Almost everything lives in `src/App.tsx`: hero, deep dives, timeline, now/next.
Copy is bilingual (EN default, PT toggle) through the `t(en, pt)` helper.
Styles and animations live in `src/styles.css`.

## Deploy

Push to `main`. The workflow in `.github/workflows/static.yml` builds the React app
and publishes `dist/` to the `served-page` branch, which GitHub Pages serves
(the existing setup from the Vue era). It uses the repository `PAT` secret.
