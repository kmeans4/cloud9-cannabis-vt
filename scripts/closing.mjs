import { current, cultivars, escape as e, photo, linkTo, icon, warning, email } from './shared.mjs';

function lotRow(batch) {
  const cultivar = cultivars.find(c => c.name === batch.cultivar);
  const name = e(batch.cultivar);
  const specimen = cultivar
    ? `<img src="/images/cultivars/${cultivar.slug}-cutout.webp" alt="" loading="lazy" decoding="async">`
    : icon('leaf');
  const lot = `<a href="${linkTo(batch.lot)}" aria-haspopup="dialog" aria-controls="dossier"
    title="Lab results: ${batch.lot}" aria-label="Open ${name} lab results for ${batch.lot}">COA ${icon('arrow-up-right')}</a>`;
  const choice = cultivar
    ? `<label><input type="checkbox" data-pick value="${name}" aria-label="Include ${name} in wholesale inquiry">${specimen} ${name}</label>`
    : `<span>${specimen} ${name}</span>`;
  return `<div class="lot-choice">${choice}${lot}</div>`;
}

export function wholesale() {
  const harvest = current[0].lot.split('-')[1];
  return `<aside class="carry" id="wholesale" aria-labelledby="carry-title">
    ${photo('stationery','','class="desk"')}
    <div class="inside dispatch">
      <div class="letter-intro">
        <div class="eyebrow">Vermont wholesale</div>
        <h2 id="carry-title">Carry Cloud&nbsp;9<br><em>in your dispensary.</em></h2>
        <p>Ask Carl about pricing, lot sheets, and which small batches are available for your Vermont store.</p>
      </div>
      <div class="correspondence">
        ${photo('fan-leaf','','class="pressed-leaf"')}
        <div class="mailer">
          <div class="pocket-back"></div>
          <div class="sheet-slot">
            <div class="harvest-sheet">
              <div class="letterhead">
                ${photo('crest','')}
                <span>Harvest No.&nbsp;${harvest}</span>
              </div>
              <fieldset>
                <legend class="micro">Cultivars of interest</legend>
                ${current.map(lotRow).join('')}
              </fieldset>
              ${photo('green-mountains','','class="engraving"')}
            </div>
          </div>
          <div class="pocket">
            ${photo('envelope','','width="1250" height="625"')}
            <button type="button" class="wax-seal" data-inquiry="wholesale" aria-haspopup="dialog" aria-controls="inquiry"
              aria-label="Open wholesale inquiry" title="Open wholesale inquiry">
              ${photo('crest','')}
            </button>
          </div>
        </div>
      </div>
      <div class="write-carl">
        <button class="btn" type="button" data-inquiry="wholesale" aria-haspopup="dialog" aria-controls="inquiry">
          Wholesale Inquiries ${icon('arrow-up-right')}
        </button>
        <span role="status" class="micro" data-pick-count></span>
        <a class="signature" href="mailto:${email}" title="Email Carl Means">
          ${photo('carl','','width="52" height="52"')}
          <span><i>Carl Means</i><span class="micro">Founder &amp; Cultivator</span></span>
        </a>
      </div>
    </div>
  </aside>`;
}

function horizon() {
  return `<div class="horizon" data-light="dusk">
    <div class="panorama" aria-hidden="true">
      <div class="vista">
        ${photo('blue-hour','','class="dusk"')}
        ${photo('ridges','','class="dawn"')}
      </div>
      <div class="wordmark">CLOUD 9</div>
      ${photo('treeline','','class="pines"')}
    </div>
    <div class="inside almanac">
      <div class="local-time micro">${icon('map-pin')} Walden, VT <time></time></div>
      <div class="light-switch" role="group" aria-label="Mountain view">
        <button type="button" data-scene="dawn" aria-label="Morning view" title="Morning view" aria-pressed="false">${icon('sun')}</button>
        <button type="button" data-scene="dusk" aria-label="Dusk view" title="Dusk view" aria-pressed="true">${icon('moon')}</button>
      </div>
    </div>
  </div>`;
}

export function footer(logo, navigation) {
  return `<footer id="netlify">
    ${horizon()}
    <div class="inside colophon">
      <div class="footer-top">
        <div class="footer-origin">
          ${logo}
          <span class="micro">Walden, Vermont<br>VT License: SCLT-0203</span>
        </div>
        <nav aria-label="Footer"><span class="micro">Explore</span>${navigation}</nav>
        <div class="footer-contact">
          <span class="micro">Connect</span>
          <a href="mailto:${email}">${email}</a>
          <button type="button" data-inquiry="general">Contact Carl ${icon('arrow-up-right')}</button>
          <a href="https://www.instagram.com/cloud_9_canna/" target="_blank" rel="noopener noreferrer">Instagram ${icon('arrow-up-right')}</a>
        </div>
        <a class="summit" href="#main" aria-label="Back to top" title="Back to top">
          <span class="round">${icon('arrow-up')}</span>
          <span class="micro">Back to top</span>
        </a>
      </div>
      <p class="health">${e(warning)}</p>
      <div class="footer-base">
        <span>© <span data-year>${new Date().getFullYear()}</span> Cloud 9 Cannabis</span>
        <a href="https://www.healthvermont.gov/alcohol-drugs/lets-talk-cannabis/cannabis-and-adults" target="_blank" rel="noopener noreferrer">Vermont cannabis health information ${icon('arrow-up-right')}</a>
      </div>
    </div>
  </footer>`;
}
