import { current, icon, escape as e, linkTo, photo } from './shared.mjs';
import { collection } from './collection.mjs';
import { craft } from './craft.mjs';
import { vault } from './vault.mjs';
import { finder } from './finder.mjs';

function hero() {
  return `<section class="hero">
    <picture class="hero-bg">
      <source media="(max-width: 650px)" srcset="/images/editorial/flower-sm.webp">
      <img src="/images/editorial/flower.webp" fetchpriority="high" alt="Sunlit detail of a cannabis flower">
    </picture>
    <div class="inside hero-inner">
      <div class="hero-copy">
        <div class="eyebrow">Organically grown in Vermont</div>
        <h1>Small Batches.<br><em>Big Flavor.</em></h1>
        <div class="hero-actions">
          <a class="btn amber" href="/cultivars">Explore Cultivars ${icon('arrow-up-right')}</a>
          <a class="inline" href="#findus">${icon('map-pin')} Find in VT</a>
        </div>
      </div>
      <div class="hero-base">
        <a href="#cultivars" class="scroll-link micro"><span class="round">${icon('arrow-down')}</span> Scroll</a>
        <aside class="harvest">
          <a class="harvest-head" href="/labresults"><span>Current Harvest</span>
            <span class="micro">No. ${current[0].lot.split('-')[1]} ${icon('arrow-up-right')}</span></a>
          <div class="harvest-tags">Tier 1 Indoor · Walden, VT · Lic. SCLT-0203</div>
          <div class="harvest-lots">${current.map(b => `<a href="${linkTo(b.lot)}" title="${e(b.lot)}">${e(b.cultivar)}</a>`).join('')}</div>
        </aside>
      </div>
    </div>
  </section>`;
}

function founder() {
  return `<section class="story inside" aria-labelledby="story-title">
    <div class="story-heading">
      <div class="eyebrow">Founder &amp; Grower &nbsp; / &nbsp; Walden, VT</div>
      <h1 id="story-title">Carl <em>Means</em></h1>
    </div>
    <img class="portrait" src="/images/editorial/carl.webp" width="486" height="512"
      fetchpriority="high" alt="Carl Means in a field of cannabis on a foggy morning">
    <div class="story-copy">
      <blockquote>
        <p>&ldquo;My cannabis story is one of growth, both in terms of plants and personal evolution.&rdquo;</p>
      </blockquote>
      <p>Carl started with a few plants in his bedroom, then worked on a 60,000-plant organic CBD farm. At Cloud 9, he keeps his Tier 1 indoor grow small enough to give each plant his full attention.</p>
      <div class="story-actions">
        <button type="button" class="btn amber" data-inquiry="general">Contact Carl ${icon('mail')}</button>
        <a href="#the-cloud-9-way" class="inline">The Cloud 9 Way ${icon('arrow-down')}</a>
      </div>
    </div>
  </section>`;
}

function place() {
  return `<section class="place editorial">${photo('ridges', 'Fog over forested mountain ridges')}
    <div><div class="eyebrow">Walden, Vermont</div><h2>Grown here. <em>Found here.</em></h2>
      <a class="btn amber" href="/#findus">${icon('map-pin')} Find in VT</a></div>
  </section>`;
}

export const pages = [
  { path: '/', title: 'Cloud 9 Cannabis | Vermont Organic Craft Cannabis',
    description: 'Small-batch, organically grown cannabis from Walden, Vermont. Explore Cloud 9 flower, find Vermont dispensaries and view independent lab results.',
    image: 'flower', main: hero() + collection(true) + craft() + finder() },
  { path: '/cultivars', title: 'Cultivars | Cloud 9 Cannabis Vermont',
    description: 'Explore Cloud 9 craft cannabis grown in Walden, Vermont. Compare genetics, aromas, tasting notes and the latest lab reports for each cultivar.',
    image: 'indoor', main: collection() },
  { path: '/labresults', title: 'Lab Results & Batch Vault | Cloud 9 Cannabis Vermont',
    description: 'Find Cloud 9 Vermont certificates of analysis by process lot, cultivar and year. View independent potency results and original lab reports.',
    image: 'canopy', main: vault() },
  { path: '/about', title: 'About Carl Means & Cloud 9 Cannabis | Walden, Vermont',
    description: 'Meet founder Carl Means and discover the organic growing practices behind Cloud 9, a Tier 1 indoor cannabis cultivator in Walden, Vermont.',
    image: 'carl', main: founder() + craft() + place() }
];
