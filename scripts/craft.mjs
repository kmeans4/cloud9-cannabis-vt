import { photo, counter, icon } from './shared.mjs';

const chapters = [
  {
    tab:'Grow', title:'Organic, small batches.',
    copy:'In Walden, Vermont, we grow organically in small batches. That leaves us time to notice the differences between plants, even within a single cultivar.',
    photo:'canopy', caption:'Under the canopy', detail:'fan-leaf'
  },
  {
    tab:'Flower', title:'Tier 1 indoor.',
    copy:'Inside our Tier 1 grow, each cultivar has its own season. We follow the flower, giving each batch the light and time it needs to finish.',
    photo:'indoor', caption:'In the grow room', detail:'flowering-tip'
  },
  {
    tab:'Finish', title:'Hand-trimmed, slow-cured.',
    copy:'We trim by hand and give the flower a slow cure. This last stretch brings out the aromas that tell one cultivar from the next.',
    photo:'trim', caption:'The finishing cut', detail:'snips'
  },
  {
    tab:'Test', title:'Third-party lab verified.',
    copy:'Every batch has a process lot number. Match the number on your label to the original reports in our Batch Vault, from potency to pesticide testing.',
    photo:'flower', caption:'A closer look', detail:'lens'
  }
];

function print(chapter,i) {
  const lens = chapter.detail === 'lens';
  return `<figure class="journal-print" data-distance="${i}" style="--order:${chapters.length-i}">
    <div class="print-paper">
      <div class="print-field">
        <div class="print-window">${photo(chapter.photo,'')}</div>
        ${lens ? `<div class="lens">${photo(chapter.photo,'')}</div>` : ''}
      </div>
      <figcaption><span>${chapter.caption}</span><span class="micro">Fig. ${counter(i+1)}</span></figcaption>
    </div>
    ${lens ? '' : `<div class="print-object ${chapter.detail}">${photo(chapter.detail,'')}</div>`}
  </figure>`;
}

export function craft() {
  return `<section class="craft" id="the-cloud-9-way" aria-labelledby="craft-title">
    <div class="journal">
      ${photo('green-mountains','','class="woodcut"')}
      <div class="inside journal-spread">
        <div class="journal-heading">
          <div class="eyebrow">Field notes &nbsp; / &nbsp; Walden, VT</div>
          <h2 id="craft-title">The Cloud&nbsp;9 <em>way.</em></h2>
        </div>
        <div class="prints" aria-hidden="true">
          ${chapters.map(print).join('')}
          <div class="ink-stamp">
            <svg viewBox="0 0 120 120">
              <defs><path id="seal-rim" d="M 60 60 m -44 0 a 44 44 0 1 1 88 0 a 44 44 0 1 1 -88 0"/></defs>
              <text><textPath href="#seal-rim" startOffset="25%">CLOUD 9 CANNABIS</textPath></text>
              <text><textPath href="#seal-rim" startOffset="75%">WALDEN, VERMONT</textPath></text>
            </svg>
            ${photo('crest','')}
          </div>
        </div>
        <div class="journal-notes">
          <div class="journal-index" role="tablist" aria-label="Field notes">
            ${chapters.map((c,i) => `<button type="button" class="micro" role="tab" id="stage-${i}" aria-controls="note-${i}" aria-selected="${i===0}" tabindex="${i ? -1 : 0}"><span>${counter(i+1)}</span> ${c.tab}</button>`).join('')}
          </div>
          <div class="journal-pages">
            ${chapters.map((c,i) => `<article role="tabpanel" id="note-${i}" aria-labelledby="stage-${i}" tabindex="0"${i?' inert':''}>
              <h3>${c.title}</h3><p>${c.copy}</p>
            </article>`).join('')}
          </div>
          <a class="inline" href="/labresults">${icon('flask-conical')} Explore the Batch Vault ${icon('arrow-up-right')}</a>
        </div>
      </div>
    </div>
  </section>`;
}
