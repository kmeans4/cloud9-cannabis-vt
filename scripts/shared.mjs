import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../data/' + file, import.meta.url), 'utf8').trim();
export const cultivars = JSON.parse(read('cultivars.json'));
export const batches = JSON.parse(read('labResults.json'));
export const retailers = JSON.parse(read('retailers.json'));
export const warning = read('vermont-warning.txt');
export const email = 'carl@cloud9cannavt.com';
export const current = batches.filter(b => b.lot.split('-')[1] === batches[0].lot.split('-')[1]);
export const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
export const icon = name => `<svg class="icon" aria-hidden="true" focusable="false"><use href="/vendor/lucide.svg#${name}"></use></svg>`;
export const linkTo = lot => '/labresults?lot=' + encodeURIComponent(lot);
export const counter = n => String(n).padStart(2, '0');
export const option = name => `<option>${escape(name)}</option>`;
export const photo = (file, alt, extra = '') => `<img src="/images/editorial/${file}.webp" alt="${escape(alt)}" loading="lazy" decoding="async" ${extra}>`;
export const period = iso => new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
}).format(new Date(iso));
export const call = (label = 'Wholesale Inquiries', style = 'outline') =>
  `<button type="button" data-inquiry="wholesale" class="btn ${style}">${label} ${icon('arrow-up-right')}</button>`;
export const dialogClose = `<button class="round" type="button" data-close aria-label="Close" title="Close">${icon('x')}</button>`;
