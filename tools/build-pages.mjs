// Writes the site's HTML and sitemap from tools/copy/en.mjs.
//
//   node tools/build-pages.mjs [outDir]
//
// The output is plain static HTML and is committed, so hosting needs no build
// step; run this after changing copy or page structure.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import en from './copy/en.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(process.argv[2] || ROOT);
const SITE = 'https://mosiken.org';
const EMAIL = 'contact@mosiken.org';
const GYRE = `67°48'N 12°50'E`;

const PAGES = ['index.html', 'products.html', 'about.html', 'contact.html', 'privacy.html', 'terms.html', 'refunds.html'];

// Products, in the order they appear on the products page and the home index.
const PRODUCTS = [
  { id: 'veynod', name: 'Veynod' },
  { id: 'answerprint', name: 'Answerprint' },
  { id: 'sheetos', name: 'SheetOS' },
  { id: 'realark', name: 'REALARK' },
  { id: 'serendipity', name: 'Serendipity' },
];

const indent = (str, n) =>
  str
    .trim()
    .split('\n')
    .map((l) => (l ? ' '.repeat(n) + l : l))
    .join('\n');

const attr = (s) => s.replace(/&amp;/g, '&').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const url = (file) => `${SITE}/${file === 'index.html' ? '' : file}`;

/* ---------- Head: theme, metadata ---------- */

const THEME_BOOT =
  "(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('mosiken-theme');if(t==='dark'||t==='light')d.dataset.theme=t}catch(e){}if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('js-reveal');setTimeout(function(){if(!window.__mosiken)d.classList.remove('js-reveal')},4000)}})();";

function buildJsonLd(C, kind) {
  const orgId = `${SITE}/#organization`;
  const liveApps = PRODUCTS.filter((prod) => C.products[prod.id].links.length > 0).map((prod) => {
    const entry = C.products[prod.id];
    return {
      '@type': 'SoftwareApplication',
      '@id': `${SITE}/products.html#${prod.id}`,
      name: prod.name,
      applicationCategory: 'BusinessApplication',
      operatingSystem: prod.id === 'sheetos' ? 'Android, Windows' : 'Web',
      url: entry.links[0][1],
      description: entry.lead,
      publisher: { '@id': orgId },
    };
  });

  const org = {
    '@type': 'Organization',
    '@id': orgId,
    name: C.legalName,
    legalName: C.legalName,
    url: `${SITE}/`,
    logo: `${SITE}/assets/img/icon-512.png`,
    email: EMAIL,
    description: C.org.description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '30 N Gould St Ste R',
      addressLocality: 'Sheridan',
      addressRegion: 'WY',
      postalCode: '82801',
      addressCountry: 'US',
    },
    sameAs: [
      'https://github.com/MuadibUsul/mosiken',
      'https://answerprint.dev',
      'https://veynod.com',
      'https://sushiheng.com',
    ],
    makesOffer: liveApps.map((app) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'SoftwareApplication',
        name: app.name,
        url: app.url,
        description: app.description,
      },
    })),
  };

  if (kind === 'products') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        org,
        {
          '@type': 'CollectionPage',
          '@id': `${SITE}/products.html#webpage`,
          url: `${SITE}/products.html`,
          name: C.productsPage.title,
          description: C.productsPage.description,
          isPartOf: { '@id': `${SITE}/#website` },
          about: { '@id': orgId },
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: liveApps.map((app, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: app,
            })),
          },
        },
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      org,
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: `${SITE}/`,
        name: C.legalName,
        publisher: { '@id': orgId },
      },
    ],
  };
}

function head(C, p) {
  const self = url(p.file);
  const canonical = p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${self}">`;
  const jsonLd = p.jsonLd ? `\n<script type="application/ld+json">${JSON.stringify(buildJsonLd(C, p.jsonLd))}</script>` : '';
  return `
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title}</title>
<meta name="description" content="${attr(p.description)}">
${canonical}
<meta name="theme-color" content="#EFF3F2" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#06090C" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${attr(C.legalName)}">
<meta property="og:locale" content="${C.ogLocale}">
<meta property="og:title" content="${attr(C.social.title)}">
<meta property="og:description" content="${attr(C.social.description)}">
<meta property="og:url" content="${self}">
<meta property="og:image" content="${SITE}/assets/img/${C.ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${attr(C.ogImageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${p.assets}favicon.svg" type="image/svg+xml">
<link rel="icon" href="${p.assets}favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="${p.assets}assets/img/apple-touch-icon.png">
<link rel="manifest" href="${p.assets}site.webmanifest">
<link rel="preload" href="${p.assets}assets/fonts/archivo-variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${p.assets}assets/css/main.css">
<script>${THEME_BOOT}</script>
<script type="module" src="${p.assets}assets/js/main.js"></script>${jsonLd}`;
}

/* ---------- Header and footer ---------- */

function header(C, p) {
  const U = C.ui;
  const nav = [
    ['products.html', U.products],
    ['about.html', U.about],
    ['contact.html', U.contact],
  ]
    .map(([f, label]) => `<a href="${p.links}${f}"${f === p.file ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('\n        ');
  return `
<a class="skip" id="top" href="#main">${U.skip}</a>

<header class="site-header">
  <div class="wrap site-header__in">
    <a class="brand" href="${p.links}index.html" aria-label="${U.homeLabel}">
      <svg class="brand__mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
        <path d="M12 2.5a9.5 9.5 0 1 0 9.5 9.5"/>
        <path d="M12 7.5a4.5 4.5 0 1 1-4.5 4.5"/>
        <circle class="eye" cx="12" cy="12" r="1.7"/>
      </svg>
      <span>${C.brand}</span>
    </a>
    <div class="site-header__tools">
      <nav class="nav" id="site-nav" aria-label="${U.navLabel}">
        <a class="nav__home" href="${p.links}index.html"${p.file === 'index.html' ? ' aria-current="page"' : ''}>${U.home}</a>
        ${nav}
      </nav>
      <button class="icon-btn theme-toggle" type="button" data-theme-toggle aria-label="${U.theme}">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>
          <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>
        </svg>
      </button>
      <button class="menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="site-nav">${U.menu}</button>
    </div>
  </div>
</header>`;
}

function footer(C, p) {
  const U = C.ui;
  const time = U.localTime ? `${U.localTime} <span data-clock>${U.clockFallback}</span>` : `<span data-clock>${U.clockFallback}</span>`;
  return `
<footer class="site-footer">
  <div class="wrap">
    <div class="site-footer__top">
      <div>
        <h2 class="label">${C.legalName}</h2>
        <p>${U.place}</p>
        <p class="mono soft">${time}</p>
      </div>
      <nav aria-label="${U.footerNavLabel}">
        <h2 class="label">${U.site}</h2>
        <a href="${p.links}index.html">${U.home}</a>
        <a href="${p.links}products.html">${U.products}</a>
        <a href="${p.links}about.html">${U.about}</a>
        <a href="${p.links}contact.html">${U.contact}</a>
      </nav>
      <div>
        <h2 class="label">${U.contact}</h2>
        <a href="mailto:${EMAIL}">${EMAIL}</a>
        <a href="${SITE}">mosiken.org</a>
      </div>
    </div>
    <div class="wordmark-wrap">
      <div class="wordmark" data-wordmark aria-hidden="true"><span>M</span><span>O</span><span>S</span><span data-fold>I</span><span>K</span><span>E</span><span>N</span></div>
      <p class="clue mono" aria-hidden="true">67°44'45&quot;N 12°45'19&quot;E</p>
    </div>
    <div class="site-footer__base mono">
      <p>${U.rights} · <a href="/terms">${U.terms}</a> · <a href="/privacy">${U.privacy}</a> · <a href="/refunds">${U.refunds}</a></p>
      <a href="#top">${U.top} <span class="i i--down" aria-hidden="true"></span></a>
    </div>
  </div>
</footer>`;
}

/* ---------- Shared blocks ---------- */

const mail = (C) => `
<div class="mail">
  <a class="mail__address" href="mailto:${EMAIL}" data-copy-source>${EMAIL}</a>
  <button class="copy mono" type="button" data-copy="${EMAIL}"><span data-copy-label>${C.ui.copy}</span></button>
</div>`;

const connect = (C) => `
<section class="section" aria-labelledby="connect-title">
  <div class="wrap sheet">
    <p class="label sheet__margin">${C.connect.label}</p>
    <div class="sheet__main">
      <h2 class="display" id="connect-title" data-ink>${C.connect.title}</h2>
      <p class="lead" data-reveal>${C.connect.lead}</p>
${indent(mail(C), 6)}
    </div>
  </div>
</section>`;

/* ---------- Pages ---------- */

function home(C) {
  const H = C.home;
  let n = 0;
  const title = H.hero
    .map((line) =>
      line
        .map(([word, accent]) => `<span class="w${accent ? ' w--wide' : ''}" style="--n:${n++}"><span>${word}</span></span>`)
        .join('\n'),
    )
    .join('\n<span class="br"></span>\n');
  return `
<main id="main">
  <section class="hero" aria-labelledby="hero-title" data-field-stage>
    <div class="wrap hero__body">
      <p class="label">${H.eyebrow}</p>
      <h1 class="hero__title" id="hero-title" aria-label="${attr(H.heroLabel)}">
${indent(title, 8)}
      </h1>
      <div class="hero__foot">
        <p class="lead">${H.sub}</p>
        <div class="actions">
          <a class="btn" href="products.html">${H.primary} <span class="i i--right" aria-hidden="true"></span></a>
          <a class="btn btn--ghost" href="contact.html">${H.secondary}</a>
        </div>
      </div>
    </div>
    <div class="wrap">
      <div class="strip mono">
        <p>${C.ui.placeShort} · <span data-clock>${C.ui.clockFallback}</span></p>
        <p class="strip__readout" data-readout aria-hidden="true">BRG ---° · RNG -.--</p>
        <a href="#intro">${C.ui.scroll} <span class="i i--down" aria-hidden="true"></span></a>
      </div>
    </div>
  </section>

  <section class="section" id="intro" aria-labelledby="intro-title">
    <div class="wrap sheet">
      <p class="label sheet__margin">${H.introLabel}</p>
      <div class="sheet__main">
        <h2 class="display" id="intro-title" data-ink>${H.introTitle}</h2>
        <p class="lead" data-reveal>${H.intro}</p>
      </div>
    </div>
  </section>

  <section class="section section--tight" id="focus" aria-labelledby="focus-title">
    <div class="wrap sheet">
      <p class="label sheet__margin">${H.portfolioLabel}</p>
      <div class="sheet__main">
        <h2 class="display" id="focus-title" data-ink>${H.portfolioTitle}</h2>
        <p class="lead" data-reveal>${H.portfolio}</p>
        <a class="link" href="products.html" data-reveal>${H.portfolioLink} <span class="i i--right" aria-hidden="true"></span></a>
      </div>
    </div>
  </section>

  <section class="section section--tight" id="products" aria-labelledby="products-title">
    <div class="wrap">
      <div class="sheet">
        <h2 class="label sheet__margin" id="products-title">${H.productsLabel}</h2>
        <div class="sheet__main">
          <ul class="index__list">
${PRODUCTS.map(
  (p) => `            <li>
              <a class="row" href="products.html#${p.id}">
                <span class="row__status status status--${C.products[p.id].status}">${C.products[p.id].full}</span>
                <span class="row__name">${p.name}</span>
                <span class="row__foot">
                  <span class="row__cat label">${C.products[p.id].category}</span>
                  <span class="row__go i i--right" aria-hidden="true"></span>
                </span>
              </a>
            </li>`,
).join('\n')}
          </ul>
          <p class="links" data-reveal>
${PRODUCTS.filter((p) => C.products[p.id].links.length > 0)
  .map((p) => {
    const [domain, href] = C.products[p.id].links[0];
    return `            <a class="link" href="${href}" rel="noopener">${p.name} · ${domain} <span class="i i--out" aria-hidden="true"></span></a>`;
  })
  .join('\n')}
          </p>
        </div>
      </div>
    </div>
  </section>

  <section class="section band" aria-labelledby="mission-title" data-zone>
    <div class="wrap sheet">
      <h2 class="label sheet__margin" id="mission-title">${H.missionLabel}</h2>
      <div class="sheet__main">
        <p class="display" data-reveal>${H.mission}</p>
        <a class="link" href="about.html" data-reveal>${H.aboutLink} <span class="i i--right" aria-hidden="true"></span></a>
      </div>
    </div>
  </section>

${indent(connect(C), 2)}
</main>`;
}

function productEntry(C, p) {
  const T = C.products[p.id];
  const links = T.links.length
    ? `\n        <p class="links">\n${T.links
        .map(
          ([label, href]) =>
            `          <a class="link" href="${href}" rel="noopener">${label} <span class="i i--out" aria-hidden="true"></span></a>`,
        )
        .join('\n')}\n        </p>`
    : '';
  return `
<article class="product" id="${p.id}" aria-labelledby="${p.id}-name">
  <div class="wrap">
    <header class="product__head">
      <div class="product__meta">
        <p class="label">${T.category}</p>
        <p class="status status--${T.status}">${T.full}</p>
      </div>
      <h2 class="product__name" id="${p.id}-name" style="--n:${p.name.length}">${p.name}</h2>
    </header>
    <div class="product__show">
      <div class="stage" data-scene="${p.id}" data-beats="#${p.id}-steps" role="img" aria-label="${attr(T.alt)}"></div>
      <ol class="beats" id="${p.id}-steps">
${T.beats.map((b) => `        <li>${b}</li>`).join('\n')}
      </ol>
    </div>
    <div class="product__grid">
      <p class="lead">${T.lead}</p>
      <div class="product__body">
        <div class="prose">
          <p>${T.body}</p>
        </div>
        <ul class="tags" aria-label="${C.ui.keywords}">
${T.tags.map((t) => `          <li>${t}</li>`).join('\n')}
        </ul>${links}
      </div>
    </div>
  </div>
</article>`;
}

function products(C) {
  const P = C.productsPage;
  return `
<main id="main">
  <header class="page-head">
    <div class="wrap sheet">
      <p class="label sheet__margin">${P.label}</p>
      <div class="sheet__main">
        <h1 class="page-head__title">${P.heading}</h1>
        <p class="lead">${P.lead}</p>
        <p class="soft">${P.note}</p>
        <nav class="jump" aria-label="${C.ui.jumpLabel}">
${PRODUCTS.map(
  (p) => `          <a href="#${p.id}">
            <span class="jump__name">${p.name}</span>
            <span class="status status--${C.products[p.id].status}">${C.products[p.id].full}</span>
          </a>`,
).join('\n')}
        </nav>
      </div>
    </div>
  </header>

  <hr class="rule">

${PRODUCTS.map((p) => indent(productEntry(C, p), 2)).join('\n\n')}

${indent(connect(C), 2)}
</main>`;
}

function about(C) {
  const A = C.about;
  const F = A.facts;
  return `
<main id="main">
  <header class="page-head">
    <div class="wrap sheet">
      <p class="label sheet__margin">${A.label}</p>
      <div class="sheet__main">
        <h1 class="page-head__title">${A.heading}</h1>
        <p class="lead">${A.lead}</p>
      </div>
    </div>
  </header>

  <section class="section section--tight" aria-labelledby="company-title">
    <div class="wrap sheet">
      <h2 class="label sheet__margin" id="company-title">${A.companyLabel}</h2>
      <div class="sheet__main">
        <div class="prose">
${A.company.map((t) => `          <p>${t}</p>`).join('\n')}
        </div>
        <a class="link" href="products.html">${A.portfolioLink} <span class="i i--right" aria-hidden="true"></span></a>
      </div>
    </div>
  </section>

  <section class="section band" data-zone>
    <div class="wrap pair">
      <div>
        <h2 class="label">${A.missionLabel}</h2>
        <p class="display" data-reveal>${C.home.mission}</p>
      </div>
      <div>
        <h2 class="label">${A.visionLabel}</h2>
        <p class="display" data-reveal style="--i:1">${A.vision}</p>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="build-title">
    <div class="wrap sheet">
      <h2 class="label sheet__margin" id="build-title">${A.buildLabel}</h2>
      <div class="sheet__main">
        <ul class="principles">
${A.principles
  .map(
    ([h, t], i) => `          <li data-reveal${i % 2 ? ' style="--i:1"' : ''}>
            <h3>${h}</h3>
            <p>${t}</p>
          </li>`,
  )
  .join('\n')}
        </ul>
      </div>
    </div>
  </section>

  <section class="section section--tight" aria-labelledby="facts-title">
    <div class="wrap sheet">
      <h2 class="label sheet__margin" id="facts-title">${A.factsLabel}</h2>
      <div class="sheet__main">
        <dl class="facts">
          <div><dt class="mono">${F.company}</dt><dd>${C.legalName}</dd></div>
          <div><dt class="mono">${F.hq}</dt><dd>${C.ui.place}</dd></div>
          <div><dt class="mono">${F.industry}</dt><dd>${F.industryValue}</dd></div>
          <div><dt class="mono">${F.platforms}</dt><dd>${F.platformsValue}</dd></div>
          <div><dt class="mono">${F.web}</dt><dd><a class="link" href="${SITE}">mosiken.org</a></dd></div>
          <div><dt class="mono">${F.contact}</dt><dd><a class="link" href="mailto:${EMAIL}">${EMAIL}</a></dd></div>
        </dl>
      </div>
    </div>
  </section>

${indent(connect(C), 2)}
</main>`;
}

function contact(C) {
  const K = C.contact;
  const subject = (s) => `mailto:${EMAIL}?subject=${encodeURIComponent(s)}`;
  return `
<main id="main">
  <header class="page-head">
    <div class="wrap sheet">
      <p class="label sheet__margin">${C.connect.label}</p>
      <div class="sheet__main">
        <h1 class="page-head__title">${C.connect.title}</h1>
        <p class="lead">${C.connect.lead}</p>
${indent(mail(C), 8)}
      </div>
    </div>
  </header>

  <section class="section section--tight" aria-labelledby="topics-title">
    <div class="wrap sheet">
      <h2 class="label sheet__margin" id="topics-title">${K.topicsLabel}</h2>
      <div class="sheet__main">
        <div class="topics">
${K.topics.map(([s, label]) => `          <a href="${subject(s)}">${label} <span class="i i--out" aria-hidden="true"></span></a>`).join('\n')}
        </div>
      </div>
    </div>
  </section>

  <section class="section section--tight" aria-labelledby="where-title">
    <div class="wrap sheet">
      <h2 class="label sheet__margin" id="where-title">${K.whereLabel}</h2>
      <div class="sheet__main">
        <dl class="facts">
          <div><dt class="mono">${K.facts.company}</dt><dd>${C.legalName}</dd></div>
          <div><dt class="mono">${K.facts.location}</dt><dd>${C.ui.place}</dd></div>
          <div><dt class="mono">${K.facts.email}</dt><dd><a class="link" href="mailto:${EMAIL}">${EMAIL}</a></dd></div>
          <div><dt class="mono">${K.facts.time}</dt><dd><span data-clock>${C.ui.clockFallback}</span></dd></div>
          <div><dt class="mono">${K.facts.web}</dt><dd><a class="link" href="${SITE}">mosiken.org</a></dd></div>
        </dl>
      </div>
    </div>
  </section>
</main>`;
}

function legalDoc(L) {
  const sections = L.sections
    .map(
      ([heading, paragraphs], idx) => `  <section class="section section--tight" aria-labelledby="legal-sec-${idx + 1}">
    <div class="wrap sheet">
      <h2 class="label sheet__margin" id="legal-sec-${idx + 1}">${heading}</h2>
      <div class="sheet__main">
        <div class="prose">
${paragraphs.map((t) => `          <p>${t}</p>`).join('\n')}
        </div>
      </div>
    </div>
  </section>`,
    )
    .join('\n\n  <hr class="rule">\n\n');

  return `
<main id="main">
  <header class="page-head">
    <div class="wrap sheet">
      <p class="label sheet__margin">${L.label}</p>
      <div class="sheet__main">
        <h1 class="page-head__title">${L.heading}</h1>
        <p class="lead">${L.lead}</p>
      </div>
    </div>
  </header>

  <hr class="rule">

${sections}
</main>`;
}

function lost(C, p) {
  const L = C.lost;
  return `
<main id="main" class="lost" data-field-stage>
  <div class="wrap sheet">
    <p class="label sheet__margin">${L.label}</p>
    <div class="sheet__main">
      <h1 class="page-head__title">${L.heading}</h1>
      <p class="lead">${L.lead}</p>
      <div class="actions">
        <a class="btn" href="${p.links}index.html">${L.home} <span class="i i--right" aria-hidden="true"></span></a>
        <a class="btn btn--ghost" href="${p.links}products.html">${L.products}</a>
      </div>
    </div>
  </div>
</main>`;
}

/* ---------- Document ---------- */

function documentFor(C, p, main) {
  return `<!doctype html>
<!--
  ${C.commentTitle}

  ${C.comment.join('\n  ')}
-->
<html lang="${C.htmlLang}">
<head>
${indent(head(C, p), 2)}
</head>
<body>
  <canvas class="field" data-field aria-hidden="true"${p.gyre ? ` data-gyre="${GYRE}"` : ''}></canvas>

${indent(header(C, p), 2)}

${indent(main, 2)}

${indent(footer(C, p), 2)}
</body>
</html>
`;
}

const BUILD = {
  'index.html': home,
  'products.html': products,
  'about.html': about,
  'contact.html': contact,
  'privacy.html': (C) => legalDoc(C.privacyPage),
  'terms.html': (C) => legalDoc(C.termsPage),
  'refunds.html': (C) => legalDoc(C.refundsPage),
};
const META = {
  'index.html': (C) => ({ title: C.home.title, description: C.home.description, jsonLd: 'home', gyre: true }),
  'products.html': (C) => ({ title: C.productsPage.title, description: C.productsPage.description, jsonLd: 'products' }),
  'about.html': (C) => ({ title: C.about.title, description: C.about.description, jsonLd: 'about' }),
  'contact.html': (C) => ({ title: C.contact.title, description: C.contact.description }),
  'privacy.html': (C) => ({ title: C.privacyPage.title, description: C.privacyPage.description }),
  'terms.html': (C) => ({ title: C.termsPage.title, description: C.termsPage.description }),
  'refunds.html': (C) => ({ title: C.refundsPage.title, description: C.refundsPage.description }),
};

const written = [];
const write = (rel, html) => {
  const file = join(OUT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  written.push(rel);
};

for (const file of PAGES) {
  const p = {
    file,
    assets: '',
    links: '',
    ...META[file](en),
  };
  write(file, documentFor(en, p, BUILD[file](en)));
}

const p404 = {
  file: '404.html',
  assets: '/',
  links: '/',
  noindex: true,
  gyre: true,
  title: en.lost.title,
  description: en.lost.description,
};
write('404.html', documentFor(en, p404, lost(en, p404)));

/* ---------- Sitemap ---------- */

const today = new Date().toISOString().slice(0, 10);
const entries = PAGES.map(
  (file) => `  <url>
    <loc>${url(file)}</loc>
    <lastmod>${today}</lastmod>
  </url>`,
).join('\n');
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`,
);

console.log(`wrote ${written.length} files:\n  ${written.join('\n  ')}`);
