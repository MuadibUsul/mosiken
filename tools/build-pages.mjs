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
const ASSET_VER = '20261231b';

const PAGES = ['index.html', 'products.html', 'about.html', 'contact.html', 'privacy.html', 'terms.html', 'refunds.html'];

// Extensible *.mosiken.org & flagship product roster.
// To add any future <prefix>.mosiken.org app, add one entry here and in tools/copy/en.mjs.
const PRODUCTS = [
  { id: 'cdl', name: 'CDL Prep 2027' },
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

/* ---------- Tactile 3D-lit Squircle App Tiles (notbor.ing/works gallery) ---------- */

function tileArtSvg(id) {
  switch (id) {
    case 'cdl':
      return `<svg viewBox="0 0 320 320" aria-hidden="true">
        <defs>
          <linearGradient id="cdl-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0E1729"/>
            <stop offset="55%" stop-color="#1A367D"/>
            <stop offset="100%" stop-color="#2351C4"/>
          </linearGradient>
          <linearGradient id="cdl-rim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0.35"/>
          </linearGradient>
        </defs>
        <rect x="16" y="16" width="288" height="288" rx="74" fill="url(#cdl-bg)"/>
        <rect x="17" y="17" width="286" height="286" rx="73" fill="none" stroke="url(#cdl-rim)" stroke-width="2.5"/>
        <circle cx="160" cy="146" r="88" fill="#0B1220" stroke="#60A5FA" stroke-width="7"/>
        <path d="M 96 198 A 78 78 0 1 1 224 198" fill="none" stroke="#CBD5E1" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="4 11"/>
        <path d="M 88 168 A 76 76 0 0 1 116 86" fill="none" stroke="#EF4444" stroke-width="8" stroke-linecap="round"/>
        <path d="M 172 71 A 76 76 0 0 1 232 167" fill="none" stroke="#22C55E" stroke-width="8" stroke-linecap="round"/>
        <line x1="160" y1="146" x2="209" y2="109" stroke="#22C55E" stroke-width="9" stroke-linecap="round"/>
        <circle cx="160" cy="146" r="13" fill="#F8FAFC" stroke="#0B1220" stroke-width="4"/>
        <rect x="84" y="198" width="152" height="48" rx="14" fill="#2563EB" stroke="#FACC15" stroke-width="4.5"/>
        <text x="160" y="232" text-anchor="middle" fill="#FFFFFF" font-family="Archivo, sans-serif" font-size="31" font-weight="900" letter-spacing="2.5">CDL</text>
      </svg>`;

    case 'veynod':
      return `<svg viewBox="0 0 320 320" aria-hidden="true">
        <defs>
          <linearGradient id="vn-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#11161D"/>
            <stop offset="100%" stop-color="#222C3A"/>
          </linearGradient>
        </defs>
        <rect x="16" y="16" width="288" height="288" rx="74" fill="url(#vn-bg)"/>
        <rect x="17" y="17" width="286" height="286" rx="73" fill="none" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="2"/>
        <rect x="64" y="72" width="192" height="176" rx="26" fill="#0B0F14" stroke="#3B495C" stroke-width="2.5"/>
        <line x1="112" y1="118" x2="204" y2="160" stroke="#7E92A8" stroke-width="3.5"/>
        <line x1="112" y1="202" x2="204" y2="160" stroke="#7E92A8" stroke-width="3.5"/>
        <line x1="112" y1="160" x2="204" y2="160" stroke="#FF54B4" stroke-width="4"/>
        <rect x="84" y="102" width="44" height="30" rx="8" fill="#1C2532" stroke="#90A4BA" stroke-width="2.5"/>
        <rect x="84" y="145" width="44" height="30" rx="8" fill="#1C2532" stroke="#DDE6EA" stroke-width="2.5"/>
        <rect x="84" y="188" width="44" height="30" rx="8" fill="#1C2532" stroke="#90A4BA" stroke-width="2.5"/>
        <circle cx="208" cy="160" r="24" fill="#FF54B4" fill-opacity="0.2" stroke="#FF54B4" stroke-width="3.5"/>
        <circle cx="208" cy="160" r="10" fill="#FF54B4"/>
      </svg>`;

    case 'answerprint':
      return `<svg viewBox="0 0 320 320" aria-hidden="true">
        <defs>
          <linearGradient id="ap-bg" x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stop-color="#F7FAFA"/>
            <stop offset="100%" stop-color="#D5E3E8"/>
          </linearGradient>
        </defs>
        <rect x="16" y="16" width="288" height="288" rx="74" fill="url(#ap-bg)"/>
        <rect x="17" y="17" width="286" height="286" rx="73" fill="none" stroke="#0A0F14" stroke-opacity="0.14" stroke-width="2"/>
        <rect x="66" y="72" width="188" height="176" rx="24" fill="#FFFFFF" stroke="#0A0F14" stroke-opacity="0.16" stroke-width="2"/>
        <rect x="88" y="100" width="108" height="12" rx="6" fill="#0A0F14"/>
        <circle cx="222" cy="106" r="7" fill="#C4117C"/>
        <rect x="88" y="128" width="124" height="12" rx="6" fill="#0A0F14"/>
        <circle cx="222" cy="134" r="7" fill="#C4117C"/>
        <rect x="88" y="156" width="84" height="12" rx="6" fill="#9BB0BC"/>
        <circle cx="222" cy="162" r="6" fill="none" stroke="#8795A0" stroke-width="2.5"/>
        <rect x="88" y="184" width="116" height="12" rx="6" fill="#0A0F14"/>
        <circle cx="222" cy="190" r="7" fill="#C4117C"/>
        <rect x="88" y="214" width="140" height="8" rx="4" fill="#C4117C" fill-opacity="0.22"/>
      </svg>`;

    case 'sheetos':
      return `<svg viewBox="0 0 320 320" aria-hidden="true">
        <defs>
          <linearGradient id="sh-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1C2630"/>
            <stop offset="100%" stop-color="#354759"/>
          </linearGradient>
        </defs>
        <rect x="16" y="16" width="288" height="288" rx="74" fill="url(#sh-bg)"/>
        <rect x="17" y="17" width="286" height="286" rx="73" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="2"/>
        <path d="M 74 196 A 126 126 0 0 1 246 196 L 210 226 A 76 76 0 0 0 110 226 Z" fill="#38BDF8" fill-opacity="0.18" stroke="#7DD3FC" stroke-width="4" stroke-linejoin="round"/>
        <line x1="160" y1="84" x2="160" y2="236" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 6"/>
        <rect x="122" y="88" width="76" height="32" rx="8" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5"/>
        <text x="160" y="110" text-anchor="middle" fill="#E0F2FE" font-family="Chivo Mono, monospace" font-size="17" font-weight="700">DXF</text>
      </svg>`;

    case 'realark':
      return `<svg viewBox="0 0 320 320" aria-hidden="true">
        <defs>
          <linearGradient id="rk-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1A1F26"/>
            <stop offset="100%" stop-color="#2E3744"/>
          </linearGradient>
        </defs>
        <rect x="16" y="16" width="288" height="288" rx="74" fill="url(#rk-bg)"/>
        <rect x="17" y="17" width="286" height="286" rx="73" fill="none" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="2"/>
        <path d="M 74 96 L 74 74 L 96 74 M 224 74 L 246 74 L 246 96 M 246 224 L 246 246 L 224 246 M 96 246 L 74 246 L 74 224" fill="none" stroke="#94A3B8" stroke-width="3.5" stroke-linecap="round"/>
        <polygon points="160,84 226,124 226,198 160,238 94,198 94,124" fill="#DDE6EA" fill-opacity="0.12" stroke="#DDE6EA" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="160,84 226,124 160,162" fill="#FF54B4" fill-opacity="0.28"/>
        <line x1="160" y1="84" x2="160" y2="238" stroke="#DDE6EA" stroke-width="2.5"/>
        <line x1="94" y1="124" x2="160" y2="162" stroke="#DDE6EA" stroke-width="2.5"/>
        <line x1="226" y1="124" x2="160" y2="162" stroke="#DDE6EA" stroke-width="2.5"/>
      </svg>`;

    case 'serendipity':
    default:
      return `<svg viewBox="0 0 320 320" aria-hidden="true">
        <defs>
          <linearGradient id="sr-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1A1224"/>
            <stop offset="100%" stop-color="#351F47"/>
          </linearGradient>
        </defs>
        <rect x="16" y="16" width="288" height="288" rx="74" fill="url(#sr-bg)"/>
        <rect x="17" y="17" width="286" height="286" rx="73" fill="none" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="2"/>
        <circle cx="134" cy="160" r="56" fill="none" stroke="#FDE68A" stroke-width="4" stroke-opacity="0.85"/>
        <circle cx="186" cy="160" r="56" fill="none" stroke="#FF54B4" stroke-width="4" stroke-opacity="0.9"/>
        <circle cx="160" cy="160" r="11" fill="#FFFFFF"/>
      </svg>`;
  }
}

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
      applicationCategory: prod.id === 'cdl' ? 'EducationalApplication' : 'BusinessApplication',
      operatingSystem: entry.platforms || 'Web',
      url: entry.links[0][1],
      description: entry.lead.replace(/&rsquo;/g, "'").replace(/&amp;/g, '&'),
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
      'https://cdl.mosiken.org',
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
          name: C.productsPage.title.replace(/&amp;/g, '&'),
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
<link rel="stylesheet" href="${p.assets}assets/css/main.css?v=${ASSET_VER}">
<script>${THEME_BOOT}</script>
<script type="module" src="${p.assets}assets/js/main.js?v=${ASSET_VER}"></script>${jsonLd}`;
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
                <span class="row__status status status--${C.products[p.id].status}">${C.products[p.id].full} · ${C.products[p.id].host}</span>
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

/* ---------- Works Gallery Page (notbor.ing/works 3-Column Tactile Architecture) ---------- */

function workCard(C, p) {
  const T = C.products[p.id];
  const isLive = T.links.length > 0;
  const hostBadge = isLive ? `${T.sku} · ${T.host} ↗` : `${T.sku} · ${T.full}`;
  return `
<article class="work-card" data-shelf="${T.shelf}" data-work-item="${p.id}">
  <a class="work-card__hit" href="#${p.id}" data-open-work="${p.id}" aria-label="${attr(`${p.name} — ${T.tagline}`)}">
    <div class="work-card__art">
${indent(tileArtSvg(p.id), 6)}
    </div>
    <div class="work-card__meta">
      <h2 class="work-card__title">${p.name}</h2>
      <p class="work-card__tagline">${T.tagline}</p>
      <p class="work-card__sku${isLive ? ' is-live' : ''}">${hostBadge}</p>
    </div>
  </a>
</article>`;
}

function workSpecPanel(C, p) {
  const T = C.products[p.id];
  const primaryHref = T.links.length > 0 ? T.links[0][1] : '';
  const primaryLabel = T.links.length > 0 ? `Open ${T.links[0][0]}` : T.full;
  const secondaryLinks =
    T.links.length > 1
      ? T.links
          .slice(1)
          .map(
            ([label, href]) =>
              `<a class="link" href="${href}" target="_blank" rel="noopener">${label} <span class="i i--out" aria-hidden="true"></span></a>`,
          )
          .join('\n            ')
      : '';

  return `
<section class="work-spec" id="${p.id}" data-work-spec="${p.id}" aria-labelledby="${p.id}-spec-title">
  <div class="work-spec__card">
    <header class="work-spec__head">
      <div>
        <div class="work-spec__eyebrow">
          <span class="mono">${T.sku} · ${T.host}</span>
          <span class="status status--${T.status}">${T.full}</span>
        </div>
        <h3 class="work-spec__title" id="${p.id}-spec-title">${p.name}</h3>
      </div>
      <button class="work-spec__close mono" type="button" data-close-work aria-label="Close details">Close ×</button>
    </header>

    <div class="work-spec__stage">
      <div class="stage" data-scene="${p.id}" data-beats="#${p.id}-steps" role="img" aria-label="${attr(T.alt)}"></div>
      <ol class="beats" id="${p.id}-steps">
${T.beats.map((b) => `        <li>${b}</li>`).join('\n')}
      </ol>
    </div>

    <div class="work-spec__body">
      <p class="lead">${T.lead}</p>
      <div class="prose">
        <p>${T.body}</p>
      </div>
      <ul class="tags" aria-label="${C.ui.keywords}">
${T.tags.map((t) => `        <li>${t}</li>`).join('\n')}
      </ul>
      <div class="work-spec__actions">
        ${
          primaryHref
            ? `<a class="btn" href="${primaryHref}" target="_blank" rel="noopener">${primaryLabel} <span class="i i--out" aria-hidden="true"></span></a>`
            : `<span class="btn btn--ghost" aria-disabled="true">${primaryLabel}</span>`
        }
        ${secondaryLinks}
      </div>
    </div>
  </div>
</section>`;
}

function products(C) {
  const P = C.productsPage;
  const shipped = PRODUCTS.filter((p) => C.products[p.id].shelf === 'apps');
  const labs = PRODUCTS.filter((p) => C.products[p.id].shelf === 'labs');

  return `
<main id="main" class="works-main">
  <header class="works-hero">
    <div class="wrap works-hero__in">
      <p class="mono works-hero__eyebrow">${P.label}</p>
      <h1 class="works-hero__title">${P.heading}</h1>
      <p class="works-hero__sub">${P.lead}</p>
      <nav class="works-filter mono" aria-label="${C.ui.jumpLabel}" data-works-filter>
        <button class="is-active" type="button" data-filter="all">All (${PRODUCTS.length})</button>
        <button type="button" data-filter="apps">Shipped Apps (${shipped.length})</button>
        <button type="button" data-filter="labs">Labs (${labs.length})</button>
      </nav>
    </div>
  </header>

  <!-- Shelf 1: Shipped *.mosiken.org Apps & Platforms -->
  <section class="works-shelf" data-shelf-group="apps" aria-label="Shipped Apps and Platforms">
    <div class="works-container">
      <div class="works-grid">
${shipped.map((p) => indent(workCard(C, p), 8)).join('\n')}
      </div>
    </div>
  </section>

  <!-- Shelf 2: Labs & Prototypes (separated by pure gallery whitespace like notbor.ing/works) -->
  <section class="works-shelf works-shelf--spaced" data-shelf-group="labs" aria-label="Labs and Prototypes">
    <div class="works-container">
      <div class="works-grid">
${labs.map((p) => indent(workCard(C, p), 8)).join('\n')}
      </div>
    </div>
  </section>

  <!-- Interactive & Crawlable Product Spec Sheets (opens as tactile overlay on click or #hash) -->
  <div class="work-specs" data-work-specs>
${PRODUCTS.map((p) => indent(workSpecPanel(C, p), 4)).join('\n')}
  </div>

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

// Mirror products.html to works.html so both /products and /works resolve directly on GitHub Pages
write(
  'works.html',
  documentFor(
    en,
    {
      file: 'products.html',
      assets: '',
      links: '',
      ...META['products.html'](en),
    },
    BUILD['products.html'](en),
  ),
);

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
