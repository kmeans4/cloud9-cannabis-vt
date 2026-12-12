import { batches, escape as e, icon, linkTo, dialogClose, period, option } from './shared.mjs';

const measures = [
  ['thc', 'Total THC', '%'], ['cannabinoids', 'Total cannabinoids', '%'],
  ['moisture', 'Moisture', '%'], ['waterActivity', 'Water activity', ' aw']
];
const titles = {
  potency: 'Test Results', pathogens: 'Pathogens', pesticides: 'Pesticides',
  terpenes: 'Terpenes', archive: 'Archived pathogens · Lot 07 only'
};
const pdf = filename => '/documents/' + encodeURIComponent(filename);
const percent = n => n == null ? 'See PDF' : n + '%';

function row(b) {
  return `<a href="${linkTo(b.lot)}" class="batch" data-lot="${b.lot}" data-alias="${b.alias || ''}" data-name="${e(b.cultivar)}" data-year-tested="${b.tested.slice(0,4)}" aria-haspopup="dialog">
    <span>${e(b.cultivar)}</span><span>${b.lot}</span>
    <span><span class="mobile-only">THC </span>${percent(b.thc)}</span>
    <time datetime="${b.tested}">${period(b.tested)}</time>
    ${icon('arrow-up-right')}
  </a>`;
}

function metric(b, [key,label,unit]) {
  const n = b[key];
  return `<div class="metric">
    <div><span>${label}</span><strong>${n == null ? 'Not reported' : n + unit}</strong></div>
    ${n == null ? '' : `<div class="track"><div style="--value:${key === 'waterActivity' ? n : n / 100}"></div></div>`}
  </div>`;
}

function dossier(b) {
  return `<article hidden data-dossier="${b.lot}">
    <div class="micro lot-number">${b.lot}</div>
    <h2>${e(b.cultivar)}</h2>
    ${b.passed?.length ? `<div class="results"><strong>${icon('circle-check')} PASS</strong><span>${e(b.passed.join(' · '))}</span></div>` : ''}
    <dl>
      <div><dt>Matrix</dt><dd>${e(b.matrix)}</dd></div>
      <div><dt>Testing lab</dt><dd>${e(b.lab)}</dd></div>
      <div><dt>Test date</dt><dd>${period(b.tested)}</dd></div>
    </dl>
    <div class="metrics">${measures.map(m => metric(b,m)).join('')}</div>
    ${measures.some(([key]) => b[key] == null) ? '<p>See full PDF for complete analyte breakdown.</p>' : ''}
    <a href="${pdf(b.reports.potency)}" download class="btn amber">${icon('download')} Download Official COA PDF</a>
    <div class="documents">
      ${Object.entries(b.reports).map(([key,file]) => `<a href="${pdf(file)}" target="_blank" rel="noopener noreferrer">${icon('file-text')} ${titles[key]} ${icon('arrow-up-right')}</a>`).join('')}
    </div>
    ${b.alias ? `<p>Previously listed as ${b.alias}. The lot above follows the lab report.</p>` : ''}
    ${b.note ? `<p>${e(b.note)}</p>` : ''}
  </article>`;
}

function select(label, values, id) {
  return `<label class="select"><select id="${id}" aria-label="${label}"><option value="">All ${label}</option>${values.map(option).join('')}</select>${icon('chevron-down')}</label>`;
}

export function vault() {
  return `<section class="vault inside inner">
    <div class="eyebrow">Independent lab results</div>
    <h1>Batch <em>Vault.</em></h1>
    <p>Certificates of analysis for every tested harvest, organized by process lot.</p>
    <div class="tools">
      <label class="search">${icon('search')}<input type="search" aria-label="Search by lot or cultivar" placeholder="Search by lot or cultivar"></label>
      ${select('cultivars', [...new Set(batches.map(b => b.cultivar))].sort(), 'cultivar')}
      ${select('years', [...new Set(batches.map(b => b.tested.slice(0,4)))].sort().reverse(), 'year')}
    </div>
    <div class="vault-info"><span role="status" class="micro">${batches.length} process lots</span>
      <button class="inline" data-clear hidden>Clear filters ${icon('x')}</button></div>
    <div class="table-head micro"><span>Cultivar</span><span>Process lot</span><span>Total THC</span><span>Test date</span></div>
    <div class="batch-list">${batches.map(row).join('')}</div>
    <div class="empty" hidden>No matching lots.</div>
  </section>`;
}

export function dossierDrawer(lots) {
  return `<dialog id="dossier" class="drawer" aria-modal="true" aria-labelledby="dossier-title" data-lenis-prevent>
      <div class="drawer-head"><span class="micro" id="dossier-title">${icon('flask-conical')} Lab dossier</span>${dialogClose}</div>
      <div class="drawer-body">${lots.map(dossier).join('')}</div>
    </dialog>`;
}
