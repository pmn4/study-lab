# Study Lab

Interactive study explainers for middle and elementary school learners — math, science, and more. Pages are plain static HTML/CSS/JavaScript hosted on **GitHub Pages** (no build step required).

## Live site

After GitHub Pages is enabled for this repo (deploy from the `main` branch, root folder), the hub is at:

`https://<your-username>.github.io/study-lab/`

## Local preview

From the repo root:

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080/](http://localhost:8080/) and [http://localhost:8080/slope-intercept/](http://localhost:8080/slope-intercept/).

## Adding a new explainer

1. Create a folder at the repo root, e.g. `my-topic/`.
2. Add `my-topic/index.html` that links to `../css/shared.css` and loads your page script(s) as ES modules.
3. Reuse `css/shared.css` for layout, typography, buttons, and dark mode.
4. Add a card linking to your folder on the hub in `index.html`.
5. Keep shared math or content data in a separate `.js` file when it helps; commit everything — Pages serves files as-is.

### Example layout (this repo)

- `index.html` — hub listing explainers  
- `css/shared.css` — shared styles  
- `slope-intercept/` — Algebra I slope-intercept lab (`math.js`, `plane.js`, `app.js`)  
- `standard-form/` — Algebra I standard form lab (same file pattern)  
- `scripts/verify-standard-form.mjs` — run `node scripts/verify-standard-form.mjs` to check quiz/practice/generator math  
- `.nojekyll` — tells GitHub Pages not to run Jekyll  

Explainers use [Preact](https://preactjs.com/) from a pinned CDN (`esm.sh`) only where interactivity needs component state; no npm install or bundler is required.