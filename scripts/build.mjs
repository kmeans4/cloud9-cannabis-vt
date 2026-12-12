import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { batches, cultivars, retailers } from './shared.mjs';
import { layout } from './layout.mjs';
import { pages } from './pages.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const documents = new Set(readdirSync('documents').filter(file => /\.pdf$/i.test(file)));
const covered = new Set();
const ids = new Set();
for (const b of batches) {
  assert.match(b.lot, /^SCLT0203-\d{3}-\d{3}$/);
  assert(!ids.has(b.lot), 'Duplicate lot ' + b.lot);
  ids.add(b.lot);
  assert(b.reports.potency && b.cultivar && b.lab && b.matrix, 'Missing lab metadata for ' + b.lot);
  assert.equal(new Date(b.tested).toISOString().slice(0,10), b.tested);
  for (const key of ['thc', 'cannabinoids', 'moisture', 'waterActivity']) {
    const n = b[key];
    const max = key === 'waterActivity' ? 1 : 100;
    assert(n == null || (Number.isFinite(n) && n >= 0 && n <= max), b.lot + ' invalid ' + key);
  }
  for (const [type, file] of Object.entries(b.reports)) {
    assert(['potency','pathogens','pesticides','terpenes','archive'].includes(type), type);
    assert(documents.has(file), 'Missing PDF ' + file);
    covered.add(file);
  }
}
for (const file of documents) assert(covered.has(file), 'Unlinked PDF ' + file);

assert.equal(new Set(cultivars.map(c => c.slug)).size, cultivars.length, 'Duplicate cultivar slug');
for (const c of cultivars) {
  assert.match(c.slug, /^[a-z0-9-]+$/);
  assert.match(c.accent, /^#[0-9a-f]{6}$/i);
  assert(['Indica','Hybrid','Sativa'].includes(c.lean) && ['Daytime','Evening'].includes(c.time), c.name);
  assert(c.meter >= 0 && c.meter <= 100, c.name);
  for (const suffix of ['.webp','-cutout.webp']) {
    const asset = 'images/cultivars/' + c.slug + suffix;
    assert(existsSync(asset), 'Missing cultivar image ' + asset);
  }
}
for (const s of retailers.stores) {
  assert(retailers.townCenters[s.town] && ['Northern','Central','Southern'].includes(s.region), s.name);
  const [lat, lon] = retailers.townCenters[s.town];
  assert(Number.isFinite(lat) && lat >= 42.63 && lat <= 45.13 &&
    Number.isFinite(lon) && lon >= -73.6 && lon <= -71.3, 'Outside Vermont map: ' + s.town);
  assert.equal(new URL(s.menu).protocol, 'https:');
  assert.equal(s.phone.replace(/\D/g,'').length, 10);
}

const rendered = new Map(pages.map(p => [p.path, layout(p).replace(/[ \t]+$/gm, '')]));
const icons = readFileSync('vendor/lucide.svg','utf8');
for (const [path, html] of rendered) {
  for (const [, raw] of html.matchAll(/(?:href|src|srcset|data-relief)="([/#][^"]*)"/g)) {
    const url = new URL(raw, 'https://cloud9cannavt.com' + path);
    if (rendered.has(url.pathname)) {
      if (url.hash) assert(rendered.get(url.pathname).includes('id="' + url.hash.slice(1) + '"'), raw);
      if (url.searchParams.has('lot')) assert(ids.has(url.searchParams.get('lot')), raw);
    } else {
      assert(existsSync(decodeURIComponent(url.pathname.slice(1))), 'Missing asset ' + raw);
      if (url.hash) assert(icons.includes('id="' + url.hash.slice(1) + '"'), raw);
    }
  }
}
for (const [path, html] of rendered) writeFileSync((path.slice(1) || 'index') + '.html', html);

// Explicit public assets only. Keep the original checkout, detail routes and files intact.
mkdirSync('dist', {recursive: true});
const assets = ['css','js','images','documents','vendor','fonts','videos'];
for (const file of [...assets, ...readdirSync('.').filter(f => f.endsWith('.html'))]) {
  cpSync(file, 'dist/' + file, {recursive: true});
}
console.log(`Built ${pages.length} pages, ${cultivars.length} cultivars, ${ids.size} lots, ${documents.size} PDFs, ${retailers.stores.length} stores.`);
