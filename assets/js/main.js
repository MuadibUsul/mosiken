// MOSIKEN — site behaviour. Everything here is an enhancement:
// the pages read and navigate fine without it.

import { mountScenes } from './scenes.js?v=20261231';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const $ = (sel, scope = document) => scope.querySelector(sel);
const SAY = {
  theme: (to) => `Switch to ${to} theme`,
  menu: 'Menu',
  close: 'Close',
  copied: 'Copied',
  selected: 'Address selected',
};
const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];

window.__mosiken = true;

/* ---------- Theme ---------- */

function theme() {
  const button = $('[data-theme-toggle]');
  if (!button) return;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const current = () => root.dataset.theme || (system.matches ? 'dark' : 'light');
  const label = () => {
    button.setAttribute('aria-label', SAY.theme(current() === 'dark' ? 'light' : 'dark'));
  };
  button.addEventListener('click', () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('mosiken-theme', next);
    } catch {
      /* private mode: the choice lasts for this page only */
    }
    label();
  });
  system.addEventListener('change', label);
  new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  label();
}

/* ---------- Header and mobile menu ---------- */

function header() {
  const bar = $('.site-header');
  if (!bar) return;
  const onScroll = () => bar.classList.toggle('is-stuck', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = $('[data-menu-toggle]');
  const nav = $('#site-nav');
  if (!toggle || !nav) return;
  const rest = $$('main, .site-footer');

  const set = (open) => {
    root.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? SAY.close : SAY.menu;
    rest.forEach((el) => {
      el.inert = open;
    });
  };

  toggle.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) {
      set(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 48rem)').addEventListener('change', () => set(false));
}

/* ---------- Local time ---------- */

function clock() {
  const els = $$('[data-clock]');
  if (!els.length) return;
  let fmt;
  try {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Denver',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
      timeZoneName: 'short',
    });
  } catch {
    return;
  }
  const tick = () => {
    const text = fmt.format(new Date());
    els.forEach((el) => {
      el.textContent = text;
    });
  };
  tick();
  setInterval(() => {
    if (!document.hidden) tick();
  }, 1000);
}

/* ---------- Reveal on scroll ---------- */

function reveal() {
  const els = $$('[data-reveal]');
  if (!root.classList.contains('js-reveal')) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  );
  els.forEach((el) => io.observe(el));
}

/* ---------- Headlines that ink in as they are read ---------- */

function ink() {
  const els = $$('[data-ink]');
  if (!els.length || reduce.matches) return;

  for (const el of els) {
    const text = el.textContent.trim();
    let parts;
    if (typeof Intl.Segmenter === 'function') {
      parts = [...new Intl.Segmenter(root.lang || 'en', { granularity: 'word' }).segment(text)].map((p) => p.segment);
    } else {
      parts = text.split(/(\s+)/);
    }
    el.textContent = '';
    for (const part of parts) {
      if (/^\s+$/.test(part)) {
        el.append(part);
        continue;
      }
      // Punctuation rides with the word before it.
      const prev = el.lastElementChild;
      if (prev && el.lastChild === prev && /^[\p{P}]+$/u.test(part)) {
        prev.textContent += part;
        continue;
      }
      const span = document.createElement('span');
      span.className = 'word';
      span.textContent = part;
      el.append(span);
    }
  }

  let queued = false;
  const update = () => {
    queued = false;
    const vh = window.innerHeight;
    for (const el of els) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -vh || rect.top > vh * 2) continue;
      const progress = clamp((vh * 0.92 - rect.top) / (vh * 0.42 + rect.height), 0, 1);
      const words = el.children;
      for (let i = 0; i < words.length; i += 1) {
        words[i].style.setProperty('--o', clamp(progress * (words.length + 2) - i, 0, 1).toFixed(2));
      }
    }
  };
  const request = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
}

/* ---------- Optional interactive stages ---------- */

function scenes() {
  mountScenes();
}

/* ---------- Footer wordmark: width moves like a tide under the pointer ---------- */

function wordmark() {
  const el = $('[data-wordmark]');
  if (!el) return;
  const letters = $$('span', el);
  const REST = 92;
  const MIN = 62;
  const MAX = 125;
  const now = letters.map(() => REST);
  const goal = letters.map(() => REST);
  const extra = $('[data-fold]', el);
  let widths = [];
  let folded = REST;
  let raf = 0;

  const measure = (stretch) => {
    letters.forEach((l) => {
      l.style.fontStretch = `${stretch}%`;
    });
    return letters.map((l) => l.getBoundingClientRect().width);
  };

  const fit = () => {
    const wasFolded = el.classList.contains('is-folded');
    el.classList.remove('is-folded');
    el.style.fontSize = '100px';
    el.style.justifyContent = 'flex-start';
    const wider = measure(REST + 10);
    widths = measure(REST);
    const total = widths.reduce((a, b) => a + b, 0);
    // How far the other letters must widen to take up one letter's room.
    const at = letters.indexOf(extra);
    if (at >= 0) {
      const perPercent = letters.reduce((sum, _, i) => (i === at ? sum : sum + (wider[i] - widths[i]) / 10), 0);
      folded = perPercent > 0 ? clamp(REST + (widths[at] / perPercent) * 0.94, REST, MAX) : REST;
    }
    el.classList.toggle('is-folded', wasFolded);
    el.style.justifyContent = '';
    if (total > 0) el.style.fontSize = `${((100 * el.clientWidth) / total) * 0.992}px`;
    letters.forEach((l, i) => {
      l.style.fontStretch = `${now[i].toFixed(1)}%`;
    });
  };

  const loop = () => {
    let moving = false;
    letters.forEach((l, i) => {
      const d = goal[i] - now[i];
      if (Math.abs(d) > 0.05) {
        now[i] += d * 0.12;
        moving = true;
      } else {
        now[i] = goal[i];
      }
      l.style.fontStretch = `${now[i].toFixed(1)}%`;
    });
    raf = moving ? requestAnimationFrame(loop) : 0;
  };
  const run = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };

  // Widen the letters near x, narrow the rest, keep the line the same length.
  const pull = (x) => {
    const rect = el.getBoundingClientRect();
    const total = widths.reduce((a, b) => a + b, 0) || 1;
    let cursor = rect.left;
    const near = letters.map((_, i) => {
      const w = (widths[i] / total) * rect.width;
      const centre = cursor + w / 2;
      cursor += w;
      const d = (x - centre) / (rect.width * 0.2);
      return Math.exp(-d * d);
    });
    const mean = near.reduce((sum, g, i) => sum + g * widths[i], 0) / total;
    letters.forEach((_, i) => {
      goal[i] = clamp(REST + (near[i] - mean) * 62, MIN, MAX);
    });
    run();
  };

  const rest = () => {
    goal.fill(el.classList.contains('is-folded') ? folded : REST);
    run();
  };

  if (!reduce.matches && finePointer.matches) {
    el.addEventListener('pointermove', (e) => {
      if (!el.classList.contains('is-folded')) pull(e.clientX);
    });
    el.addEventListener('pointerleave', rest);
  }

  // One letter sets this name apart from a place on a chart.
  let timer = 0;
  if (extra) {
    extra.addEventListener('click', () => {
      const nowFolded = el.classList.toggle('is-folded');
      clearTimeout(timer);
      rest();
      if (nowFolded) {
        timer = setTimeout(() => {
          el.classList.remove('is-folded');
          rest();
        }, 7000);
      }
    });
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  new ResizeObserver(fit).observe(el);
  fit();
}

/* ---------- Copy to clipboard ---------- */

function copy() {
  for (const button of $$('[data-copy]')) {
    const label = $('[data-copy-label]', button) || button;
    const original = label.textContent;
    let timer = 0;
    button.addEventListener('click', async () => {
      const text = button.dataset.copy;
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        // Clipboard refused: select the address so it can be copied by hand.
        const target = $(button.dataset.copyTarget || '[data-copy-source]');
        if (target) {
          const range = document.createRange();
          range.selectNodeContents(target);
          const sel = getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
      label.textContent = ok ? SAY.copied : SAY.selected;
      button.classList.toggle('is-done', ok);
      clearTimeout(timer);
      timer = setTimeout(() => {
        label.textContent = original;
        button.classList.remove('is-done');
      }, 2200);
    });
  }
}

/* ---------- Tidal field ---------- */

function field() {
  const canvas = $('canvas[data-field]');
  if (!canvas) return;
  const out = $('[data-readout]');
  import('./field.js')
    .then(({ mount }) => {
      mount(canvas, {
        onReadout: out
          ? ({ active, bearing, range }) => {
              out.textContent = active
                ? `BRG ${String(Math.round(bearing) % 360).padStart(3, '0')}° · RNG ${range.toFixed(2)}`
                : 'BRG ---° · RNG -.--';
            }
          : undefined,
      });
    })
    .catch(() => {
      /* no field: the hero stands on type alone */
    });
}

/* ---------- Works gallery filters & spec overlay ---------- */

function worksGallery() {
  const filterNav = $('[data-works-filter]');
  if (filterNav) {
    const buttons = $$('button[data-filter]', filterNav);
    const groups = $$('[data-shelf-group]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.filter;
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
        groups.forEach((grp) => {
          const match = mode === 'all' || grp.dataset.shelfGroup === mode;
          grp.hidden = !match;
          if (mode !== 'all') grp.classList.remove('works-shelf--spaced');
          else if (grp.dataset.shelfGroup === 'labs') grp.classList.add('works-shelf--spaced');
        });
      });
    });
  }

  const specsWrap = $('[data-work-specs]');
  if (!specsWrap) return;
  const specs = $$('[data-work-spec]', specsWrap);

  const closeAll = (clearHash = true) => {
    specs.forEach((s) => s.classList.remove('is-open'));
    document.body.style.overflow = '';
    if (clearHash && location.hash) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  };

  const openWork = (id, pushHash = true) => {
    const panel = specs.find((s) => s.dataset.workSpec === id);
    if (!panel) return false;
    specs.forEach((s) => s.classList.toggle('is-open', s === panel));
    document.body.style.overflow = 'hidden';
    window.dispatchEvent(new Event('resize'));
    if (pushHash && location.hash !== `#${id}`) {
      history.replaceState(null, '', `#${id}`);
    }
    return true;
  };

  $$('[data-open-work]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      const id = trigger.dataset.openWork;
      if (openWork(id, true)) {
        e.preventDefault();
      }
    });
  });

  $$('[data-close-work]').forEach((btn) => {
    btn.addEventListener('click', () => closeAll(true));
  });

  specs.forEach((panel) => {
    panel.addEventListener('click', (e) => {
      if (e.target === panel) closeAll(true);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && specs.some((s) => s.classList.contains('is-open'))) {
      closeAll(true);
    }
  });

  const syncFromHash = () => {
    const id = location.hash.replace(/^#/, '');
    if (id) openWork(id, false);
  };
  window.addEventListener('hashchange', syncFromHash);
  syncFromHash();
}

/* ---------- Boot ---------- */

theme();
header();
clock();
scenes();
worksGallery();
reveal();
ink();
wordmark();
copy();
field();

console.info(
  "%cMOSIKEN%c\nSome place names are clues.\n67°48'N 12°50'E",
  'font: 800 22px/1.6 sans-serif; letter-spacing: 0.08em',
  'font: 12px/1.6 monospace',
);
