import { retailers, escape as e, icon, counter } from './shared.mjs';
import { filters } from './collection.mjs';

const external = 'target="_blank" rel="noopener noreferrer"';
function store(s, index) {
  const address = s.address + ', ' + s.town + ', VT';
  const name = e(s.name), town = e(s.town);
  const call = s.hoursOnly ? 'Call for store hours' : 'Call to confirm stock';
  return `<article data-town="${town}" data-region="${s.region} VT" aria-labelledby="store-${index}"${index ? ' inert' : ''}>
    <div class="micro store-meta">
      <span>${town} · ${s.region} VT</span>
      <span class="distance"></span>
    </div>
    <h3 id="store-${index}"><button type="button" data-locate aria-pressed="false" title="Show ${town} on the map">
      <span class="store-name">${name}</span>
      <span class="postage" aria-hidden="true">${icon('map-pin')} VT</span>
    </button></h3>
    <address>${e(address)}</address>
    <div class="store-links">
      <a href="${e(s.menu)}" ${external} aria-label="${name} menu">Menu ${icon('arrow-up-right')}</a>
      <a href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(address)}" ${external} aria-label="Directions to ${name}">${icon('navigation')} Directions</a>
      <a href="tel:+1${s.phone.replace(/\D/g,'')}" title="${call}: ${s.phone}" aria-label="${name}: ${call}, ${s.phone}">${icon('phone')} ${s.hoursOnly ? 'Hours' : 'Call'}</a>
    </div>
  </article>`;
}

function entry(s, index) {
  return `<button type="button" data-entry aria-controls="store-cards">
    <span class="entry-no" aria-hidden="true">${counter(index+1)}</span>
    <span>${e(s.name)}</span>
    <span class="entry-town">${e(s.town)}</span>
    ${icon('chevron-right')}
  </button>`;
}

function directory() {
  return `<div class="directory">
    <div class="directory-title">
      <span class="area-count micro"></span>
      <span class="current-store" role="status" aria-atomic="true"></span>
      <button type="button" class="inline" data-back hidden>All towns ${icon('x')}</button>
      <button type="button" class="index-toggle" aria-controls="store-index" aria-expanded="false">
        ${icon('list')} Store index ${icon('chevron-down')}
      </button>
      <div class="store-pager">
        <button type="button" data-step="-1" aria-label="Previous store" title="Previous store" aria-controls="store-cards">${icon('arrow-left')}</button>
        <span class="micro position" aria-hidden="true"></span>
        <button type="button" data-step="1" aria-label="Next store" title="Next store" aria-controls="store-cards">${icon('arrow-right')}</button>
      </div>
    </div>
    <div id="store-cards" class="stores" role="region" aria-label="Dispensaries" aria-roledescription="carousel" tabindex="0">${retailers.stores.map(store).join('')}</div>
    <div id="store-index" role="group" aria-label="Store index">${retailers.stores.map(entry).join('')}</div>
    <div class="empty" hidden>No matching dispensaries. <button class="inline" data-clear>Clear filters ${icon('x')}</button></div>
  </div>`;
}

function pin([town, [lat, lon]]) {
  const count = retailers.stores.filter(s => s.town === town).length;
  // West-facing labels leave the upper valley and Walden clear.
  const side = lon <= -72.8 && town !== 'Cambridge' ? 'west' : 'east';
  return `<button type="button" class="pin ${side}" data-pin="${e(town)}" data-lat="${lat}" data-lon="${lon}"
    aria-pressed="false" aria-label="${e(town)}, ${count} ${count !== 1 ? 'stores' : 'store'}">
    <span>${e(town)}${count > 1 ? ` <b>${count}</b>` : ''}</span>
  </button>`;
}

function mapButton(action, symbol, label) {
  return `<button type="button" data-map="${action}" title="${label}" aria-label="${label}"${action === 'pan' ? ' aria-pressed="false"' : ''}>${icon(symbol)}</button>`;
}

function atlas() {
  return `<div class="atlas">
    <div class="vermont" role="region" aria-label="Vermont retail towns" data-relief="/images/editorial/vermont-relief.webp"></div>
    <div hidden>
      <div class="atlas-origin" data-lat="44.48" data-lon="-72.246">
        <img src="/images/editorial/crest.webp" alt="Cloud 9" width="29" height="20">
        <span>Walden</span>
      </div>
      ${Object.entries(retailers.townCenters).map(pin).join('')}
    </div>
    <div class="compass" aria-hidden="true">
      <span>N</span>
      <svg viewBox="-50 -50 100 100" fill="none" stroke="currentColor">
        <circle r="35"/><circle r="31" stroke-dasharray="1 3.058"/>
        <path d="M-21-21 21 21M21-21-21 21M-43 0H43M0-46V46"/>
        <path fill="#102019" d="M0-46 6-6 42 0 6 6 0 46 -6 6 -42 0 -6-6Z"/>
        <path fill="currentColor" d="M0 0V-46L6-6ZM0 0H42L6 6ZM0 0V46L-6 6ZM0 0H-42L-6-6Z"/>
        <g class="needle" fill="#ffe3a8" stroke="#0b100d">
          <path d="M0-48 5 0 0 13 -5 0Z"/><circle r="3.5"/>
        </g>
      </svg>
    </div>
    <div class="map-controls" role="group" aria-label="Map controls">
      ${mapButton('pan','hand','Move map by touch')}
      ${mapButton('in','plus','Zoom in')}
      ${mapButton('out','minus','Zoom out')}
      ${mapButton('reset','scan','Reset map and filters')}
    </div>
    <div class="map-key micro"><span>Town centers</span>
      <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" ${external} title="Terrain data courtesy of the U.S. Geological Survey">USGS / Mapzen</a>
    </div>
  </div>`;
}

export function finder() {
  return `<section class="finder" id="findus" aria-labelledby="finder-title">
    <div class="inside">
      <div class="finder-heading">
        <div>
          <div class="eyebrow">Retail partners</div>
          <h2 id="finder-title">Find Cloud&nbsp;9 <em>in Vermont.</em></h2>
        </div>
        <p>Menus change with each harvest. Check with the dispensary for current stock.</p>
      </div>
      <div class="find-tools">
        ${filters(['All','Northern VT','Central VT','Southern VT'], 'Filter by region')}
        <div class="find-location">
          <label class="search">${icon('search')}<input type="search" aria-label="Town or dispensary" placeholder="Town or dispensary"></label>
          <button class="btn outline" type="button" data-near aria-pressed="false">${icon('locate-fixed')} Near me</button>
        </div>
      </div>
      <p class="geo-note" role="status"></p>
      <div class="find-grid">
        ${atlas()}
        ${directory()}
      </div>
    </div>
  </section>`;
}
