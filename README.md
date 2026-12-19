# GEN X — WE REMEMBER

**Museum of Our Childhood**  
*Before Wi-Fi. Before Smartphones. We Remember.*

Interactive nostalgia museum by **Denis Lop**.  
Target URL: https://denislopdev.github.io/genx-museum/

## Stack

- React + TypeScript + Vite
- GitHub Pages (`base` = `/genx-museum/`)
- LocalStorage for preferences and personal collections
- No server, no registration, no paid APIs

## Local development

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173/genx-museum/`).

### Useful scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Dev server |
| `npm run test` | Vitest suite |
| `npm run validate` | Validate exhibit DB + image files |
| `npm run build` | Production build + static item HTML/OG pages |
| `npm run preview` | Preview production build |
| `npm run content:download` | Fetch/resume Wikimedia Commons assets into `public/images/exhibits` |
| `npm run content:add` | Append a seed exhibit (see script help) |

## Content database

- Seed: `scripts/exhibits-seed.json`
- Runtime DB: `src/data/exhibits.json`
- Images: `public/images/exhibits/` (local only — no hotlinks)
- Only Wikimedia Commons / public-domain / openly licensed images are kept
- Share cards are generated only when the license permits derivatives; attribution is printed on the card

Do **not** invent historical facts or regional popularity. Prefer skipping an item over fabricating sources.

## Publication steps (GitHub Pages)

GitHub was not connected during the initial build. Publish when ready:

1. **Create the public repository**
   - On GitHub, create **public** repo `DenisLopDev/genx-museum` (empty, no README if you already have this project).
2. **Add the remote and push**
   ```bash
   git remote add origin https://github.com/DenisLopDev/genx-museum.git
   git branch -M main
   git push -u origin main
   ```
   If you are on a feature branch, merge/rebase to `main` first, or push `main` from this tree after review.
3. **Enable GitHub Pages via Actions**
   - Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**
   - The workflow `.github/workflows/deploy.yml` builds, tests, and deploys `dist/` on pushes to `main`.
4. **Confirm**
   - Site: https://denislopdev.github.io/genx-museum/
   - Each exhibit also has a static share page at `/genx-museum/items/<slug>/` with Open Graph tags (crawlers do not need JS).

### Optional env (hide when unset)

Create `.env` locally or GitHub Actions secrets/vars only if configured:

```bash
VITE_BUY_ME_COFFEE_URL=
VITE_ANALYTICS_ID=
```

Unconfigured donation/analytics links stay hidden — nothing is faked.

## Features

- Category grid, Name Map letter field of verified object names, Time Machine (1975–1995), country/region filters
- Exhibit gallery with **I Had This!**, **Save**, **Share**
- Share cards (1080×1080, 1080×1920, 1200×630) · Vintage / Retro Neon / Classic Museum
- Native Web Share + Facebook / WhatsApp / Telegram / copy / download fallbacks
- My Memories (local only) + collage export
- Remember Your Childhood quiz (personal, non-scientific)
- Virtual rooms with labeled original CSS scenes
- SEO: sitemap, robots.txt, favicon, per-item metadata

## License notes

Exhibit media retain their original licenses (see **Credits & Licenses** in the site). Site code is provided for the museum project by Denis Lop.
