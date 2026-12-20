/**
 * Generate per-exhibit static HTML with Open Graph tags under dist/items/<slug>/
 * and sitemap.xml / robots.txt after Vite build.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const EXHIBITS = path.join(ROOT, 'src/data/exhibits.json');
const SITE = 'https://denislopdev.github.io/genx-museum';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function itemHtml(exhibit) {
  const url = `${SITE}/items/${exhibit.slug}/`;
  const image = `${SITE}/${exhibit.imagePath}`;
  const title = `${exhibit.name} — GEN X — WE REMEMBER`;
  const desc = exhibit.description.slice(0, 200);
  const appPath = `/genx-museum/exhibit/${exhibit.slug}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(desc)}" />
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="GEN X — WE REMEMBER" />
  <meta property="og:title" content="${escapeHtml(exhibit.name)}" />
  <meta property="og:description" content="${escapeHtml(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:alt" content="${escapeHtml(exhibit.name)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(exhibit.name)}" />
  <meta name="twitter:description" content="${escapeHtml(desc)}" />
  <meta name="twitter:image" content="${image}" />
  <meta name="author" content="Denis Lop" />
  <script type="application/ld+json">
  ${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    name: exhibit.name,
    description: exhibit.description,
    contentUrl: image,
    license: exhibit.imageLicense,
    acquireLicensePage: exhibit.imageSourceUrl,
    creditText: exhibit.imageAuthor,
    url,
  })}
  </script>
  <style>
    body{margin:0;font-family:system-ui,sans-serif;background:#140f0c;color:#f3e6d4}
    main{max-width:720px;margin:0 auto;padding:1.5rem}
    img{max-width:100%;height:auto;border-radius:8px}
    a{color:#e8a05c}
    .meta{color:#b9a48a;font-size:.9rem}
    .cta{display:inline-block;margin-top:1rem;padding:.75rem 1rem;background:#d4783a;color:#1a1008;text-decoration:none;border-radius:4px;font-weight:600}
  </style>
  <script>
    // Land on the interactive exhibit, then continue exploring.
    location.replace(${JSON.stringify(appPath)});
  </script>
</head>
<body>
  <main>
    <p class="meta">GEN X — WE REMEMBER · Museum of Our Childhood</p>
    <h1>${escapeHtml(exhibit.name)}</h1>
    <p class="meta">Introduced ${exhibit.introductionYear}</p>
    <img src="${escapeHtml('/genx-museum/' + exhibit.imagePath)}" alt="${escapeHtml(exhibit.name)}" />
    <p>${escapeHtml(exhibit.description)}</p>
    <p class="meta">Image: ${escapeHtml(exhibit.imageAuthor)} · ${escapeHtml(exhibit.imageLicense)}</p>
    <p class="meta"><a href="${escapeHtml(exhibit.imageSourceUrl)}">Image source</a> ·
      <a href="${escapeHtml(exhibit.historicalSourceUrl)}">Historical source</a></p>
    <a class="cta" href="${escapeHtml(appPath)}">Open in museum</a>
    <noscript>
      <p><a href="${escapeHtml(appPath)}">Continue exploring the museum</a></p>
    </noscript>
  </main>
</body>
</html>
`;
}

async function main() {
  const exhibits = JSON.parse(await fs.readFile(EXHIBITS, 'utf8'));
  await fs.mkdir(DIST, { recursive: true });

  for (const exhibit of exhibits) {
    const dir = path.join(DIST, 'items', exhibit.slug);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'index.html'), itemHtml(exhibit));
  }

  const urls = [
    `${SITE}/`,
    `${SITE}/about`,
    `${SITE}/credits`,
    `${SITE}/privacy`,
    `${SITE}/timeline`,
    `${SITE}/names`,
    `${SITE}/memories`,
    `${SITE}/remember`,
    `${SITE}/rooms`,
    ...exhibits.map((e) => `${SITE}/items/${e.slug}/`),
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`;
  await fs.writeFile(path.join(DIST, 'sitemap.xml'), sitemap);

  // SPA fallback for client routes on GitHub Pages
  try {
    const indexHtml = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
    await fs.writeFile(path.join(DIST, '404.html'), indexHtml);
  } catch {
    console.warn('index.html not found yet for 404.html copy');
  }

  // Default OG fallback note
  await fs.mkdir(path.join(DIST, 'og'), { recursive: true });
  const first = exhibits[0];
  if (first) {
    await fs.writeFile(
      path.join(DIST, 'og', 'README.txt'),
      `Default social preview uses exhibit imagery. Primary OG image path: /${first.imagePath}\n`,
    );
    // Point default OG at first exhibit image via a tiny HTML redirect helper is unnecessary;
    // index.html og:image can be updated to a stable asset. Copy first image as default.png when raster.
    try {
      const src = path.join(ROOT, 'public', first.imagePath);
      const dest = path.join(DIST, 'og', 'default' + path.extname(first.imagePath));
      await fs.copyFile(src, dest);
      if (path.extname(first.imagePath).toLowerCase() !== '.png') {
        await fs.copyFile(src, path.join(DIST, 'og', 'default-source' + path.extname(first.imagePath)));
      }
    } catch {
      /* optional */
    }
  }

  console.log(`Generated ${exhibits.length} static item pages + sitemap + 404.html`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
