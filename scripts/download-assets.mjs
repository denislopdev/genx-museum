/**
 * Resolve Wikimedia Commons images for exhibit seed entries,
 * download locally, and emit src/data/exhibits.json with verified licenses.
 * Supports resume and 429 backoff.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SEED_PATH = path.join(__dirname, 'exhibits-seed.json');
const OUT_JSON = path.join(ROOT, 'src/data/exhibits.json');
const OUT_DIR = path.join(ROOT, 'public/images/exhibits');
const MANIFEST = path.join(__dirname, 'download-manifest.json');
const USER_AGENT =
  'GENXMuseumBot/1.0 (https://denislopdev.github.io/genx-museum/; educational nostalgia museum; contact via GitHub DenisLopDev/genx-museum)';

const LICENSE_MAP = [
  {
    test: /public domain|pd[- ]|cc[- ]?0|creative commons cc0|CC0/i,
    license: 'Public Domain',
    allowShareCards: true,
    attributionRequired: false,
    shareAlike: false,
  },
  {
    test: /cc[- ]?by[- ]?sa\s*4\.0|creativecommons\.org\/licenses\/by-sa\/4\.0/i,
    license: 'CC BY-SA 4.0',
    allowShareCards: true,
    attributionRequired: true,
    shareAlike: true,
  },
  {
    test: /cc[- ]?by[- ]?sa\s*3\.0|creativecommons\.org\/licenses\/by-sa\/3\.0/i,
    license: 'CC BY-SA 3.0',
    allowShareCards: true,
    attributionRequired: true,
    shareAlike: true,
  },
  {
    test: /cc[- ]?by[- ]?sa\s*2\.5|creativecommons\.org\/licenses\/by-sa\/2\.5/i,
    license: 'CC BY-SA 2.5',
    allowShareCards: true,
    attributionRequired: true,
    shareAlike: true,
  },
  {
    test: /cc[- ]?by[- ]?sa\s*2\.0|creativecommons\.org\/licenses\/by-sa\/2\.0/i,
    license: 'CC BY-SA 2.0',
    allowShareCards: true,
    attributionRequired: true,
    shareAlike: true,
  },
  {
    test: /cc[- ]?by\s*4\.0|creativecommons\.org\/licenses\/by\/4\.0/i,
    license: 'CC BY 4.0',
    allowShareCards: true,
    attributionRequired: true,
    shareAlike: false,
  },
  {
    test: /cc[- ]?by\s*3\.0|creativecommons\.org\/licenses\/by\/3\.0/i,
    license: 'CC BY 3.0',
    allowShareCards: true,
    attributionRequired: true,
    shareAlike: false,
  },
  {
    test: /cc[- ]?by\s*2\.0|creativecommons\.org\/licenses\/by\/2\.0/i,
    license: 'CC BY 2.0',
    allowShareCards: true,
    attributionRequired: true,
    shareAlike: false,
  },
  {
    test: /gfdl|gnu free documentation/i,
    license: 'GFDL',
    allowShareCards: true,
    attributionRequired: true,
    shareAlike: true,
  },
];

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function fetchJson(url, attempt = 0) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (res.status === 429 || res.status === 503) {
    const wait = Math.min(60000, 8000 * 2 ** attempt);
    console.log(` rate-limited (${res.status}), waiting ${wait}ms`);
    await sleep(wait);
    if (attempt < 6) return fetchJson(url, attempt + 1);
    throw new Error(`HTTP ${res.status}`);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

function parseLicense(ext) {
  const short = ext?.LicenseShortName?.value || '';
  const url = ext?.LicenseUrl?.value || '';
  const blob = `${short} ${url}`;
  for (const entry of LICENSE_MAP) {
    if (entry.test.test(blob)) {
      return {
        license: entry.license,
        allowShareCards: entry.allowShareCards,
        attributionRequired: entry.attributionRequired,
        shareAlike: entry.shareAlike,
      };
    }
  }
  return null;
}

function pickExt(info) {
  const ext = info?.extmetadata || {};
  const artist = (ext.Artist?.value || ext.Credit?.value || 'Unknown')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
  const license = parseLicense(ext);
  const thumb = info.thumburl || info.url;
  return {
    artist,
    license,
    descriptionurl: info.descriptionurl,
    url: thumb || info.url,
    mime: info.mime,
  };
}

async function imageInfoByTitle(title) {
  const api = new URL('https://commons.wikimedia.org/w/api.php');
  api.searchParams.set('action', 'query');
  api.searchParams.set('format', 'json');
  api.searchParams.set('prop', 'imageinfo');
  api.searchParams.set('iiprop', 'url|extmetadata|mime|size');
  api.searchParams.set('iiurlwidth', '1200');
  api.searchParams.set('titles', title.startsWith('File:') ? title : `File:${title}`);
  const data = await fetchJson(api.toString());
  const page = Object.values(data.query?.pages || {})[0];
  if (!page || page.missing || !page.imageinfo?.[0]) return null;
  return { ...pickExt(page.imageinfo[0]), title: page.title };
}

async function searchCommons(query) {
  const api = new URL('https://commons.wikimedia.org/w/api.php');
  api.searchParams.set('action', 'query');
  api.searchParams.set('format', 'json');
  api.searchParams.set('generator', 'search');
  api.searchParams.set('gsrsearch', query);
  api.searchParams.set('gsrnamespace', '6');
  api.searchParams.set('gsrlimit', '10');
  api.searchParams.set('prop', 'imageinfo');
  api.searchParams.set('iiprop', 'url|extmetadata|mime|size');
  api.searchParams.set('iiurlwidth', '1200');
  const data = await fetchJson(api.toString());
  const pages = Object.values(data.query?.pages || {});
  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (!info) continue;
    const mime = info.mime || '';
    if (!mime.startsWith('image/')) continue;
    // Prefer raster for share cards; allow svg too
    const picked = pickExt(info);
    if (picked.license) return { ...picked, title: page.title };
  }
  return null;
}

async function downloadFile(url, dest) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (res.status === 429 || res.status === 503) {
    await sleep(10000);
    return downloadFile(url, dest);
  }
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.writeFile(dest, buf);
  return buf.length;
}

function extFromMime(mime, url) {
  if (mime === 'image/svg+xml') return '.svg';
  if (mime === 'image/png') return '.png';
  if (mime === 'image/webp') return '.webp';
  if (mime === 'image/gif') return '.gif';
  if (mime === 'image/jpeg') return '.jpg';
  const m = url.match(/\.(jpe?g|png|gif|svg|webp)(?:\?|$)/i);
  return m ? `.${m[1].toLowerCase().replace('jpeg', 'jpg')}` : '.jpg';
}

async function resolveExhibit(seed) {
  if (seed.commonsFile) {
    try {
      const byTitle = await imageInfoByTitle(seed.commonsFile);
      await sleep(350);
      if (byTitle?.license) return byTitle;
    } catch {
      /* fall through to search */
    }
  }
  const q = seed.name;
  const found = await searchCommons(q);
  await sleep(450);
  if (found) return found;
  // Broader fallback search
  const tags = (seed.tags || []).join(' ');
  const found2 = await searchCommons(`${seed.name} ${tags}`.trim());
  await sleep(450);
  return found2;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const seed = JSON.parse(await fs.readFile(SEED_PATH, 'utf8'));
  let existing = [];
  try {
    existing = JSON.parse(await fs.readFile(OUT_JSON, 'utf8'));
  } catch {
    existing = [];
  }
  const byId = new Map(existing.map((e) => [e.id, e]));
  const failures = [];
  const target = Number(process.env.TARGET_COUNT || 150);

  console.log(`Resume with ${byId.size} existing; seed ${seed.length}; target ~${target}`);

  for (let i = 0; i < seed.length; i++) {
    if (byId.size >= target) {
      console.log(`Reached target ${target}; stopping early.`);
      break;
    }
    const item = seed[i];
    if (byId.has(item.id)) {
      continue;
    }
    process.stdout.write(`[${i + 1}/${seed.length}] ${item.id} (have ${byId.size})... `);
    try {
      const resolved = await resolveExhibit(item);
      if (!resolved?.license || !resolved.url) {
        console.log('SKIP (no licensed image)');
        failures.push({ id: item.id, reason: 'no-licensed-image' });
        continue;
      }
      const ext = extFromMime(resolved.mime, resolved.url);
      const filename = `${item.slug}${ext}`;
      const dest = path.join(OUT_DIR, filename);
      await downloadFile(resolved.url, dest);
      const exhibit = {
        id: item.id,
        slug: item.slug,
        name: item.name,
        category: item.category,
        introductionYear: item.introductionYear,
        commonYears: item.commonYears,
        countries: item.countries,
        description: item.description,
        imagePath: `images/exhibits/${filename}`,
        imageAuthor: resolved.artist || 'Wikimedia Commons contributor',
        imageSourceUrl:
          resolved.descriptionurl ||
          `https://commons.wikimedia.org/wiki/${encodeURIComponent(resolved.title || '')}`,
        imageLicense: resolved.license.license,
        historicalSourceUrl: item.historicalSourceUrl,
        sharingPermissions: {
          allowShareCards: resolved.license.allowShareCards,
          attributionRequired: resolved.license.attributionRequired,
          shareAlike: resolved.license.shareAlike,
        },
        commonsFile: (resolved.title || '').replace(/^File:/, ''),
        tags: item.tags || [],
      };
      byId.set(item.id, exhibit);
      // Persist incrementally
      const exhibits = [...byId.values()];
      await fs.writeFile(OUT_JSON, JSON.stringify(exhibits, null, 2));
      console.log(`OK (${exhibit.imageLicense})`);
    } catch (err) {
      console.log(`FAIL ${err.message}`);
      failures.push({ id: item.id, reason: String(err.message || err) });
      await sleep(2000);
    }
  }

  const exhibits = [...byId.values()];
  const byCat = new Map();
  for (const e of exhibits) {
    if (!byCat.has(e.category)) byCat.set(e.category, []);
    byCat.get(e.category).push(e.id);
  }
  for (const e of exhibits) {
    e.relatedIds = byCat
      .get(e.category)
      .filter((id) => id !== e.id)
      .slice(0, 4);
  }

  await fs.writeFile(OUT_JSON, JSON.stringify(exhibits, null, 2));
  await fs.writeFile(
    MANIFEST,
    JSON.stringify(
      { generatedAt: new Date().toISOString(), count: exhibits.length, failures },
      null,
      2,
    ),
  );
  console.log(`\nWrote ${exhibits.length} exhibits to ${OUT_JSON}`);
  console.log(`New failures this run: ${failures.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
