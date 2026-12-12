import { batches, cultivars, current, icon, warning, email, escape, call, dialogClose } from './shared.mjs';
import { dossierDrawer } from './vault.mjs';
import { wholesale, footer } from './closing.mjs';

const routes = [['/', 'Home'], ['/cultivars', 'Cultivars'], ['/labresults', 'Lab Results'], ['/about', 'About'], ['/#findus', 'Find in VT']];
const logo = `<a class="brand" href="/" aria-label="Cloud 9 Cannabis home"><img src="/images/editorial/crest.webp" width="56" height="39" alt="">Cloud 9</a>`;
const nav = path => routes.map(([href, name]) =>
  `<a href="${href}"${href === path ? ' aria-current="page"' : ''}>${name}</a>`).join('\n');
const contact = `<a href="mailto:${email}">${email}</a>`;
const gate = `<dialog id="age" aria-modal="true" aria-labelledby="age-heading" aria-describedby="age-question" data-lenis-prevent>
  <div class="curtain">
    <picture class="gate-landscape"><source media="(max-width: 650px)" srcset="/images/editorial/ridges-sm.webp"><img src="/images/editorial/ridges.webp" fetchpriority="high" alt=""></picture>
    <div class="gate-top micro"><span>${icon('map-pin')} Walden, Vermont</span><span>${icon('shield-check')} VT License: SCLT-0203</span></div>
    <div class="gate-main">
      <img class="gate-logo" width="112" height="78" src="/images/editorial/crest.webp" alt="">
      <div class="ornament micro">Vermont craft cannabis</div>
      <h2 id="age-heading">Welcome to <em>Cloud 9</em></h2>
      <p id="age-question">You must be 21 or older to enter this site.</p>
      <div class="gate-buttons">
        <button class="btn amber" autofocus type="button" data-enter>I am 21 or Older ${icon('arrow-right')}</button>
        <a class="btn outline" href="https://www.healthvermont.gov/alcohol-drugs/lets-talk-cannabis" data-exit>Under 21 ${icon('arrow-up-right')}</a>
      </div>
      <noscript>JavaScript is required to confirm your age.</noscript>
    </div>
    <div class="gate-warning"><p class="health">${escape(warning)}</p></div>
  </div>
</dialog>`;

function header(path) {
  return `<div class="progress" aria-hidden="true"></div>
  <a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <div class="wide">
      ${logo}
      <nav aria-label="Primary">${nav(path)}</nav>
      ${call()}
      <button class="menu-trigger round" aria-label="Open menu" title="Open menu" aria-haspopup="dialog" aria-controls="menu">${icon('menu')}</button>
    </div>
  </header>
  <dialog id="menu" class="drawer" aria-modal="true" aria-label="Main menu" data-lenis-prevent>
    <div class="drawer-head">${logo}${dialogClose}</div>
    <nav aria-label="Mobile">${nav(path)}</nav>
    ${call('Wholesale Inquiries', 'amber')}
    <button class="inline" data-inquiry="general">Contact Carl ${icon('mail')}</button>
  </dialog>`;
}

function field(name, label, type, attributes, buyer = false) {
  return `<label class="field" ${buyer ? 'data-buyer' : ''}>
    ${label}<input type="${type}" name="${name}" required aria-describedby="error-${name}" ${attributes}>
    <span class="field-error" id="error-${name}"></span>
  </label>`;
}
function inquiries() {
  return `<dialog id="inquiry" class="drawer" aria-modal="true" aria-labelledby="inquiry-title" data-lenis-prevent>
    <div class="drawer-head"><span class="micro">Cloud 9 Cannabis</span>${dialogClose}</div>
    <div class="drawer-body">
      <h2 id="inquiry-title">Wholesale inquiries</h2>
      <p class="intro" data-buyer>Contact Carl about pricing, availability, and lot sheets for your Vermont dispensary.</p>
      <aside class="harvest-list" data-buyer>
        <div class="micro">Harvest ${current[0].lot.split('-')[1]} · Latest tested lots</div>
        ${current.map(b => `<div>
          <span>${escape(b.cultivar)} <span data-picked="${escape(b.cultivar)}" hidden role="img" aria-label="Selected">${icon('check')}</span></span>
          <small>${escape(b.availability || 'Confirm with Carl')}</small>
        </div>`).join('')}
      </aside>
      <form id="contact-form" action="/api/inquiry" method="post" novalidate>
        <input type="hidden" name="kind" value="wholesale">
        <label hidden>Website<input type="text" name="website" autocomplete="off" tabindex="-1"></label>
        ${field('store','Store name','text','autocomplete="organization" maxlength="100"',true)}
        ${field('license','License #','text','maxlength="40" placeholder="Vermont retailer license"',true)}
        ${field('name','Contact name','text','autocomplete="name" maxlength="100"')}
        ${field('email','Email','email','autocomplete="email" maxlength="254"')}
        <fieldset data-buyer><legend>Strains of interest <span>(optional)</span></legend>
          ${cultivars.map(c => `<label class="interest"><input type="checkbox" name="strains" value="${escape(c.name)}">${escape(c.name)}</label>`).join('')}
        </fieldset>
        <label class="field full">Message<textarea name="message" maxlength="3000" required rows="4" aria-describedby="error-message"></textarea>
          <span class="field-error" id="error-message"></span>
        </label>
        <button type="submit" class="btn amber full"><span>Send inquiry</span> ${icon('send')}</button>
        <p role="status" class="full status"></p>
        <a class="btn outline full" id="email-fallback" hidden>Open email draft ${icon('mail')}</a>
      </form>
      <div class="sent" tabindex="-1" hidden>${icon('circle-check')}<h3>Thank you.</h3><p>Your message is on its way to Carl.</p><button class="btn outline" data-close>Done</button></div>
      <div class="direct">Email Carl directly at ${contact}</div>
    </div>
  </dialog>`;
}

export function layout({ path, title, description, image, main }) {
  const canonical = 'https://cloud9cannavt.com' + path;
  const fieldNotes = path === '/' || path === '/about';
  return `<!doctype html>
<html lang="en" class="verifying">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0B100D">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Cloud 9 Cannabis">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="https://cloud9cannavt.com/images/editorial/${image}.webp">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/images/favicon.png">
  <link rel="apple-touch-icon" href="/images/webclip.png">
  <link rel="preload" href="/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/vendor/lenis.css">
  <link rel="stylesheet" href="/css/site.css">
  <link rel="stylesheet" href="/css/collection.css">
  <link rel="stylesheet" href="/css/vault.css">
  <link rel="stylesheet" href="/css/closing.css">
  <link rel="stylesheet" href="/css/responsive.css">${fieldNotes ? '\n  <link rel="stylesheet" href="/css/craft.css">' : ''}${path === '/about' ? '\n  <link rel="stylesheet" href="/css/founder.css">' : ''}
  ${path === '/' ? `<link rel="stylesheet" href="/vendor/leaflet/leaflet.css">
  <link rel="stylesheet" href="/css/finder.css">
  ` : ''}<script defer src="/js/site.js"></script>${path === '/' ? `
  <script defer src="/vendor/leaflet/leaflet.js"></script>
  <script defer src="/js/finder.js"></script>` : ''}
  <script defer src="/vendor/gsap.min.js"></script>
  <script defer src="/vendor/ScrollTrigger.min.js"></script>
  <script defer src="/vendor/lenis.min.js"></script>
  <script defer src="/js/motion.js"></script>${fieldNotes ? '\n  <script defer src="/js/craft.js"></script>' : ''}
  <noscript><style>#age {display:block;position:fixed;inset:0;z-index:1000} .gate-buttons button{display:none}</style></noscript>
</head>
<body class="${path.slice(1) || 'home'}">
  ${gate}
  ${header(path)}
  <main tabindex="-1" id="main">${main}</main>
  ${wholesale()}
  ${footer(logo,nav(path))}
  ${dossierDrawer(path === '/labresults' ? batches : current)}
  ${inquiries()}
</body>
</html>
`;
}
