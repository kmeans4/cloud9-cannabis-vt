import { cultivars, batches, escape as e, counter, icon, linkTo, dialogClose } from './shared.mjs';

const flower = c => `<img src="/images/cultivars/${c.slug}-cutout.webp" alt="" loading="lazy" decoding="async">`;

// The tilted orbit passes behind the flower on one half and in front on the other.
function plate(content) {
  return `<div class="plate" aria-hidden="true">
    <div class="dial"></div>
    <div class="orbit far"></div>
    ${content}
    <div class="orbit near"></div>
  </div>`;
}

function plane(c, i, pinned = false) {
  return `<div class="plane${pinned && i === 0 ? ' active' : ''}" data-photo="${c.slug}" style="--tone:${c.accent}">
    <div class="specimen">${flower(c)}</div>
    <span class="figure-no">${counter(i+1)}</span>
  </div>`;
}

function flight() {
  return `<div class="flight" aria-hidden="true">
    ${cultivars.slice(0,5).map(c => `<div class="drifter">${flower(c)}</div>`).join('')}
  </div>`;
}

export function filters(values, name) {
  return `<div class="pills" role="group" aria-label="${name}">${values.map((value, i) =>
    `<button type="button" data-filter="${e(value)}" aria-pressed="${i === 0}">${e(value)}</button>`
  ).join('')}</div>`;
}

function tasting(c, index, preview) {
  const lot = batches.find(b => b.cultivar === c.name)?.lot;
  const id = ['gas-light', 'randys-candy'].includes(c.slug) ? c.slug + '-001' : c.slug;
  return `<article class="tasting" data-key="${c.slug}" data-lean="${c.lean}" data-time="${c.time}" id="${id}" style="--tone:${c.accent}">
    <div class="stacked-photo">${plate(plane(c,index))}</div>
    <div class="notes">
      <div class="micro profile"><span>${counter(index+1)} / ${counter(cultivars.length)}</span> ${e(c.profile)}</div>
      <${preview ? 'h3' : 'h2'}>${e(c.name)}</${preview ? 'h3' : 'h2'}>
      <div class="lineage"><span class="micro">Lineage</span><span>${e(c.lineage || 'Not published')}</span></div>
      <p>${e(c.notes)}</p>
      <div class="tags" role="group" aria-label="Flavor and aroma">
        ${c.flavors.map(f => `<button data-flavor="${e(f)}" title="Filter by ${e(f)}" aria-pressed="false">${icon('leaf')}${e(f)}</button>`).join('')}
      </div>
      <div class="daypart">
        <div class="micro"><span>${icon('sun')} Daytime</span><span>Evening ${icon('moon')}</span></div>
        <div class="meter" style="--position:${c.meter}%" aria-hidden="true"></div>
        <span>${e(c.feel)}</span>
      </div>
      <div class="tasting-actions">
        ${lot ? `<a class="btn outline" href="${linkTo(lot)}">${icon('flask-conical')} View Lab COA ${icon('arrow-up-right')}</a>` : '<a class="inline" href="/labresults">Lab Results</a>'}
        <button class="round" data-original="/images/cultivars/${c.slug}.webp" aria-label="View original ${e(c.name)} photo" title="View original photo" aria-haspopup="dialog">${icon('zoom-in')}</button>
      </div>
    </div>
  </article>`;
}

export function collection(preview = false) {
  const heading = preview ? 'h2' : 'h1';
  return `<section class="collection ${preview ? 'preview' : 'inner'}" id="cultivars">
    <div class="inside">
      <div class="section-heading">
        ${preview ? flight() : ''}
        <div><div class="eyebrow">The tasting collection</div>
          <${heading}>Our <em>cultivars.</em></${heading}></div>
        ${preview ? `<a class="inline" href="/cultivars">Explore all cultivars ${icon('arrow-up-right')}</a>`
          : filters(['All','Sativa','Hybrid','Indica','Daytime','Evening'], 'Filter cultivars')}
      </div>
      <div class="flavor-filter" hidden><span role="status"></span>
        <button class="inline" data-clear>Clear filter ${icon('x')}</button>
      </div>
      <div class="deck">
        <div class="pinned">
          ${plate(cultivars.map((c,i) => plane(c,i,true)).join(''))}
        </div>
        <div class="tastings">${cultivars.map((c,i) => tasting(c,i,preview)).join('')}</div>
      </div>
      <div class="after-deck"><a class="inline" href="#cultivars">Back to collection ${icon('arrow-up')}</a>
        <a class="inline" href="/labresults">All lab results ${icon('arrow-right')}</a></div>
    </div>
    <dialog id="original" aria-labelledby="original-name" aria-modal="true" data-lenis-prevent>
      <div class="drawer-head"><span class="micro" id="original-name"></span>${dialogClose}</div>
      <img alt="" decoding="async">
    </dialog>
  </section>`;
}
