#!/usr/bin/env node
/**
 * Helper to append a seed exhibit entry.
 * Usage:
 *   node scripts/add-exhibit.mjs --id my-toy --name "My Toy" --category toys \
 *     --year 1984 --commons "Some_File.jpg" --wiki "https://en.wikipedia.org/wiki/..."
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED = path.join(__dirname, 'exhibits-seed.json');

function arg(name, fallback = '') {
  const idx = process.argv.indexOf(`--${name}`);
  if (idx === -1) return fallback;
  return process.argv[idx + 1] || fallback;
}

const id = arg('id');
const name = arg('name');
const category = arg('category');
const year = Number(arg('year'));
const commons = arg('commons');
const wiki = arg('wiki');
const countries = (arg('countries', 'worldwide') || 'worldwide').split(',').map((s) => s.trim());

if (!id || !name || !category || !year || !wiki) {
  console.error(
    'Required: --id --name --category --year --wiki [--commons] [--countries worldwide,united-states]',
  );
  process.exit(1);
}

const seed = JSON.parse(await fs.readFile(SEED, 'utf8'));
if (seed.some((e) => e.id === id)) {
  console.error('ID already exists');
  process.exit(1);
}

const commonYears = [];
for (let y = year; y <= 1995; y++) commonYears.push(y);

seed.push({
  id,
  slug: id,
  name,
  category,
  introductionYear: year,
  commonYears,
  countries,
  description: arg('description', `${name} — verified Gen X childhood exhibit.`),
  commonsFile: commons || undefined,
  historicalSourceUrl: wiki,
  tags: (arg('tags') || '').split(',').filter(Boolean),
});

await fs.writeFile(SEED, JSON.stringify(seed, null, 2));
console.log(`Added ${id} to seed. Run: npm run content:download`);
