import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exhibits = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/exhibits.json'), 'utf8'));

const required = [
  'id',
  'slug',
  'name',
  'category',
  'introductionYear',
  'commonYears',
  'countries',
  'description',
  'imagePath',
  'imageAuthor',
  'imageSourceUrl',
  'imageLicense',
  'historicalSourceUrl',
  'sharingPermissions',
];

const allowedCountries = new Set([
  'canada',
  'united-states',
  'ussr',
  'israel',
  'germany',
  'united-kingdom',
  'france',
  'japan',
  'other',
  'worldwide',
]);

let errors = 0;
const slugs = new Set();

for (const e of exhibits) {
  for (const k of required) {
    if (e[k] == null || e[k] === '') {
      console.error(`Missing ${k} on ${e.id}`);
      errors++;
    }
  }
  if (slugs.has(e.slug)) {
    console.error(`Duplicate slug ${e.slug}`);
    errors++;
  }
  slugs.add(e.slug);
  for (const c of e.countries || []) {
    if (!allowedCountries.has(c)) {
      console.error(`Bad country ${c} on ${e.id}`);
      errors++;
    }
  }
  if (e.introductionYear < 1800 || e.introductionYear > 1996) {
    console.error(`Suspicious year ${e.introductionYear} on ${e.id}`);
    errors++;
  }
  try {
    await fs.access(path.join(ROOT, 'public', e.imagePath));
  } catch {
    console.error(`Missing image file for ${e.id}: ${e.imagePath}`);
    errors++;
  }
  if (!e.imageSourceUrl || !e.historicalSourceUrl) {
    console.error(`Missing source URLs on ${e.id}`);
    errors++;
  }
}

console.log(`Validated ${exhibits.length} exhibits; errors=${errors}`);
if (errors) process.exit(1);
