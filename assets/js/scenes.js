// Scenes — one short looping demonstration per product, drawn on a 2D canvas.
// Each shows the idea behind the product, not its interface. Every scene has
// a wide layout (800 x 450) and a compact one (480 x 480).

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const at = (r, u, v) => [r.x + r.w * u, r.y + r.h * v];

// Deterministic pseudo-random, so a scene looks the same on every visit.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ---------- Words: every label a scene draws, in both languages ---------- */

const ZH = /^zh/i.test(document.documentElement.lang);
const SANS = 'Archivo, "Mosiken SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Noto Sans CJK SC", sans-serif';
const MONO = '"Chivo Mono", "Mosiken SC", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", monospace';

const WORDS = ZH
  ? {
      veynod: {
        beats: ['任务', '智能体执行', '评审', '人工决策'],
        wide: ['任务', '智能体执行', '评审', '人工决策'],
        compact: ['任务', '执行', '评审', '决策'],
        context: '共享项目上下文',
        agents: '智能体',
      },
      answerprint: {
        beats: ['同一个问题', '逐个模型作答', '比对并留下证据'],
        question: '谁最值得推荐？',
        models: ['GPT', 'Claude', 'Gemini', 'Perplexity', 'DeepSeek'],
        brand: '研究对象',
        cited: '被提及',
        missed: '未提及',
        evidence: '原始回答',
      },
      realark: {
        beats: ['手机拍照', '生成并修模', '选择材质下单'],
        photo: '3 张照片',
        model: '可打印模型',
        repair: '自动修模',
        materials: ['白模', '全彩', 'PLA', '尼龙'],
        order: '工单',
        ship: '寄到家',
      },
      serendipity: {
        beats: ['对话式引导', '偏好建模', '智能体辅助匹配', '由你决定'],
        conversation: '对话',
        model: '偏好模型',
        agent: '智能体',
        compatible: '合拍',
        choice: '由你决定',
      },
      cdl: {
        beats: ['49 CFR 真题', '双针气压模拟', '记忆曲线错题', '一次通关'],
        psi: '气压 PSI',
        cutout: '125 切断',
        alarm: '60 报警',
        gov: '49 CFR · .GOV 核验',
        curve: '艾宾浩斯 4 阶记忆',
      },
      sheetos: {
        beats: ['现场测量', '参数计算', '展开放样', '导出 DXF'],
        flat: '展开图',
        geometry: '2 段圆弧 · 2 条直线',
        cells: { slant: '斜高', outer: '外半径', inner: '内半径', angle: '圆心角' },
      },
    }
  : {
      veynod: {
        beats: ['Tasks', 'Agent execution', 'Review', 'Human decision'],
        wide: ['Tasks', 'Agent execution', 'Review', 'Human decision'],
        compact: ['Tasks', 'Execute', 'Review', 'Decide'],
        context: 'Shared project context',
        agents: 'Agents',
      },
      answerprint: {
        beats: ['One question', 'Every model answers', 'Compare and keep the evidence'],
        question: 'Who gets recommended?',
        models: ['GPT', 'Claude', 'Gemini', 'Perplexity', 'DeepSeek'],
        brand: 'Subject',
        cited: 'Mentioned',
        missed: 'Missing',
        evidence: 'Raw answers',
      },
      realark: {
        beats: ['Capture on a phone', 'Generate and repair for print', 'Choose a material, order'],
        photo: '3 photos',
        model: 'Printable model',
        repair: 'Print prep',
        materials: ['White', 'Full colour', 'PLA', 'Nylon'],
        order: 'Work order',
        ship: 'Ships home',
      },
      serendipity: {
        beats: ['Conversational onboarding', 'Preference modeling', 'Agent-assisted matching', 'Your choice'],
        conversation: 'Conversation',
        model: 'Preference model',
        agent: 'Agent',
        compatible: 'Compatible',
        choice: 'Your choice',
      },
      cdl: {
        beats: ['49 CFR short-form bank', 'Dual-air PSI check', 'Ebbinghaus mistake curve', 'DMV pass readiness'],
        psi: 'PRIMARY AIR · PSI',
        cutout: '125 CUT-OUT',
        alarm: '60 LOW AIR',
        gov: '1,101 QS · 49 CFR VERIFIED',
        curve: '4-STAGE MEMORY CURVE',
      },
      sheetos: {
        beats: ['Field measurements', 'Parametric calculation', 'Unfolded geometry', 'DXF output'],
        flat: 'Flat pattern',
        geometry: '2 arcs · 2 lines',
        cells: { slant: 'Slant', outer: 'R outer', inner: 'R inner', angle: 'Angle' },
      },
    };

/* ---------- Pen: thin drawing helpers in design units ---------- */

function pen(ctx, scale, colors, compact, pointer) {
  const px = (n) => n / scale;
  const g = { ctx, c: colors, compact, pointer, tight: compact && scale < 0.88, fade: 1, px };

  const paint = (o = {}) => {
    if (o.fill) {
      ctx.globalAlpha = (o.fillAlpha ?? o.alpha ?? 1) * g.fade;
      ctx.fillStyle = o.fill;
      ctx.fill();
    }
    if (o.stroke !== false) {
      ctx.globalAlpha = (o.alpha ?? 1) * g.fade;
      ctx.lineWidth = px(o.width ?? 1.25);
      ctx.strokeStyle = o.stroke || colors.ink;
      ctx.setLineDash((o.dash || []).map(px));
      ctx.lineDashOffset = o.offset ? px(o.offset) : 0;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
  };

  g.path = (build, o) => {
    ctx.beginPath();
    build(ctx);
    paint(o);
  };
  g.line = (x1, y1, x2, y2, o) => g.path((c) => { c.moveTo(x1, y1); c.lineTo(x2, y2); }, o);
  g.poly = (pts, o, close = false) => g.path((c) => {
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (close) c.closePath();
  }, o);
  g.rect = (x, y, w, h, o) => g.path((c) => c.rect(x, y, w, h), o);
  g.circle = (x, y, r, o) => g.path((c) => c.arc(x, y, Math.max(0, r), 0, TAU), o);
  g.arc = (x, y, r, a0, a1, o) => g.path((c) => c.arc(x, y, Math.max(0, r), a0, a1), o);
  g.text = (str, x, y, o = {}) => {
    if (o.minor && g.tight) return;
    const size = px((o.size ?? 10.5) * (ZH && !o.sans ? 1.12 : 1));
    ctx.font = o.sans ? `${o.weight ?? 600} ${size}px ${SANS}` : `${o.weight ?? 400} ${size}px ${MONO}`;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.base || 'alphabetic';
    ctx.globalAlpha = (o.alpha ?? 1) * g.fade;
    ctx.fillStyle = o.color || colors.soft;
    ctx.fillText(o.sans ? str : str.toUpperCase(), x, y);
    ctx.globalAlpha = 1;
  };
  g.width = (str, o = {}) => {
    const size = px((o.size ?? 10.5) * (ZH && !o.sans ? 1.12 : 1));
    ctx.font = o.sans ? `${o.weight ?? 600} ${size}px ${SANS}` : `${o.weight ?? 400} ${size}px ${MONO}`;
    return ctx.measureText(o.sans ? str : str.toUpperCase()).width;
  };
  return g;
}

/* ---------- Veynod: work crossing a shared board ---------- */

const veynod = {
  duration: 16,
  still: 9.2,
  beats: WORDS.veynod.beats,
  beatAt: (t) => (t < 1.8 || t >= 11.6 ? 0 : t < 5.4 ? 1 : t < 7.4 ? 2 : 3),
  draw(g, t) {
    const { c } = g;
    const B = g.compact ? { x: 16, y: 56, w: 448, h: 356 } : { x: 40, y: 58, w: 720, h: 318 };
    const dockY = B.y + B.h + (g.compact ? 34 : 38);
    const head = 32;
    const cw = B.w / 4;
    const lanes = 5;
    const lh = (B.h - head) / lanes;
    const cardW = cw * 0.74;
    const cardH = Math.min(lh * 0.62, 40);
    const colX = (k) => B.x + k * cw + (cw - cardW) / 2;
    const laneY = (i) => B.y + head + i * lh + (lh - cardH) / 2;
    const W = WORDS.veynod;
    const titles = g.compact ? W.compact : W.wide;

    // The board is the shared context.
    g.text(W.context, B.x, B.y - 14, { minor: true });
    g.rect(B.x, B.y, B.w, B.h, { fill: c.paper, fillAlpha: 0.6, alpha: 0.9 });
    g.line(B.x, B.y + head, B.x + B.w, B.y + head, { alpha: 0.9 });
    for (let k = 0; k < 4; k += 1) {
      if (k) g.line(B.x + k * cw, B.y, B.x + k * cw, B.y + B.h, { alpha: 0.22 });
      g.text(titles[k], B.x + k * cw + 12, B.y + 20, { color: c.ink, size: 10 });
    }
    for (let i = 1; i < lanes; i += 1) {
      g.line(B.x, B.y + head + i * lh, B.x + B.w, B.y + head + i * lh, { alpha: 0.1 });
    }

    // The person who decides, and the reviewer.
    const human = [B.x + 3 * cw + cw - 22, B.y + head / 2];
    const reviewHome = [B.x + 2 * cw + cw - 22, B.y + head / 2];
    const dock = (a) => [B.x + 10 + a * 24, dockY];
    g.text(W.agents, B.x + 10 + 3 * 24 + 4, dockY + 4, { minor: true });

    const cards = [];
    for (let i = 0; i < lanes; i += 1) {
      const tau = (((t - i * 3.2) % 16) + 16) % 16;
      if (tau > 11.6) continue;
      let x = colX(0);
      if (tau >= 1.8) x = lerp(colX(0), colX(1), easeIO(seg(tau, 1.8, 2.6)));
      if (tau >= 5.4) x = lerp(colX(1), colX(2), easeIO(seg(tau, 5.4, 6.0)));
      if (tau >= 7.4) x = lerp(colX(2), colX(3), easeIO(seg(tau, 7.4, 8.0)));
      if (tau >= 10.6) x = lerp(colX(3), B.x + B.w + 14, easeIO(seg(tau, 10.6, 11.6)));
      const alpha = seg(tau, 0, 0.6) * (1 - seg(tau, 10.9, 11.6));
      cards.push({ i, tau, x, y: laneY(i) + (1 - ease(seg(tau, 0, 0.6))) * 8, alpha });
    }

    let waiting = null;
    for (const k of cards) {
      const lead = k.i === 0;
      const approved = k.tau >= 10.2;
      const edge = approved ? c.signal : c.ink;
      g.rect(k.x, k.y, cardW, cardH, { fill: approved ? c.signal : c.paper, fillAlpha: (approved ? 0.14 : 1) * k.alpha, stroke: edge, alpha: k.alpha });
      if (lead) g.rect(k.x, k.y, 4, cardH, { fill: c.signal, stroke: false, alpha: k.alpha });
      g.line(k.x + 12, k.y + cardH * 0.36, k.x + cardW * 0.62, k.y + cardH * 0.36, { alpha: 0.35 * k.alpha });
      g.line(k.x + 12, k.y + cardH * 0.6, k.x + cardW * 0.44, k.y + cardH * 0.6, { alpha: 0.35 * k.alpha });
      // Execution fills a bar along the bottom edge.
      const done = seg(k.tau, 2.6, 5.4);
      if (done > 0) g.line(k.x, k.y + cardH, k.x + cardW * done, k.y + cardH, { stroke: c.signal, width: 2.5, alpha: k.alpha });
      // Review sweeps the card, then leaves a tick.
      if (k.tau > 6.0 && k.tau < 7.0) {
        const sx = k.x + cardW * easeIO(seg(k.tau, 6.0, 7.0));
        g.line(sx, k.y - 3, sx, k.y + cardH + 3, { stroke: c.signal, alpha: 0.9 * k.alpha });
      }
      if (k.tau >= 6.9) {
        const tx = k.x + cardW - 20;
        const ty = k.y + cardH / 2;
        g.poly([[tx, ty], [tx + 4, ty + 4], [tx + 11, ty - 5]], { stroke: edge, width: 1.6, alpha: seg(k.tau, 6.9, 7.2) * k.alpha });
      }
      if (k.tau >= 8.0 && k.tau < 10.6) waiting = k;
    }

    // Agents leave the dock, carry one task through execution, and come back.
    for (let a = 0; a < 3; a += 1) {
      let [x, y] = dock(a);
      for (const k of cards) {
        if (k.i % 3 !== a) continue;
        const [hx, hy] = [k.x + cardW - 14, k.y - 5];
        if (k.tau >= 1.0 && k.tau < 1.8) [x, y] = [lerp(x, hx, easeIO(seg(k.tau, 1.0, 1.8))), lerp(y, hy, easeIO(seg(k.tau, 1.0, 1.8)))];
        else if (k.tau >= 1.8 && k.tau < 5.4) [x, y] = [hx, hy];
        else if (k.tau >= 5.4 && k.tau < 6.2) [x, y] = [lerp(hx, x, easeIO(seg(k.tau, 5.4, 6.2))), lerp(hy, y, easeIO(seg(k.tau, 5.4, 6.2)))];
      }
      g.rect(x - 6, y - 6, 12, 12, { fill: c.ink, stroke: false });
    }

    // The reviewer steps down onto whichever card is under review.
    let [rx, ry] = reviewHome;
    for (const k of cards) {
      const [hx, hy] = [k.x + cardW * easeIO(seg(k.tau, 6.0, 7.0)), k.y - 8];
      if (k.tau >= 5.7 && k.tau < 6.0) [rx, ry] = [lerp(rx, k.x, easeIO(seg(k.tau, 5.7, 6.0))), lerp(ry, hy, easeIO(seg(k.tau, 5.7, 6.0)))];
      else if (k.tau >= 6.0 && k.tau < 7.0) [rx, ry] = [hx, hy];
      else if (k.tau >= 7.0 && k.tau < 7.4) [rx, ry] = [lerp(k.x + cardW, rx, easeIO(seg(k.tau, 7.0, 7.4))), lerp(hy, ry, easeIO(seg(k.tau, 7.0, 7.4)))];
    }
    g.poly([[rx, ry - 7], [rx + 7, ry], [rx, ry + 7], [rx - 7, ry]], { fill: c.paper, stroke: c.ink, width: 1.5 }, true);

    // The human is only called on when a card reaches the last column.
    if (waiting) {
      const pulse = (waiting.tau * 1.4) % 1;
      const asked = seg(waiting.tau, 8.0, 8.5) * (1 - seg(waiting.tau, 10.2, 10.6));
      g.line(human[0], human[1] + 9, waiting.x + cardW - 16, waiting.y, { stroke: c.signal, dash: [3, 4], alpha: asked });
      g.circle(human[0], human[1], 8 + pulse * 10, { stroke: c.signal, alpha: (1 - pulse) * asked });
    }
    g.circle(human[0], human[1], 8, { fill: c.paper, stroke: c.signal, width: 1.5 });
    g.circle(human[0], human[1], 2.6, { fill: c.signal, stroke: false });
  },
};

/* ---------- Answerprint: one question, every model answers, the differences stay on record ---------- */

const answerprint = {
  duration: 17,
  still: 14.6,
  beats: WORDS.answerprint.beats,
  beatAt: (t) => (t < 3.2 ? 0 : t < 10.4 ? 1 : 2),
  draw(g, t) {
    const { c } = g;
    const W = WORDS.answerprint;
    const Q = g.compact ? { x: 20, y: 26, w: 440, h: 64 } : { x: 44, y: 30, w: 712, h: 62 };
    const top = Q.y + Q.h + (g.compact ? 22 : 26);
    const rowH = g.compact ? 74 : 56;
    const rows = W.models.length;

    // The question is the only input, and it is typed once.
    const asked = seg(t, 0.4, 2.4);
    const typed = Math.floor(asked * W.question.length);
    g.text(W.question.slice(0, typed), Q.x + 14, Q.y + Q.h / 2 + 5, { sans: true, size: g.compact ? 17 : 21, weight: 600, color: c.ink });
    if (asked > 0 && asked < 1) {
      const cx = Q.x + 14 + g.width(W.question.slice(0, typed), { sans: true, size: g.compact ? 17 : 21, weight: 600 }) + 2;
      g.line(cx, Q.y + Q.h / 2 - 12, cx, Q.y + Q.h / 2 + 9, { stroke: c.signal, width: 2 });
    }
    g.rect(Q.x, Q.y, Q.w, Q.h, { alpha: 0.55 });
    g.text(W.brand, Q.x, Q.y - 9, { minor: true, alpha: seg(t, 0.2, 0.6) });

    // Each model answers on its own row: a reply line that grows, then settles.
    W.models.forEach((name, i) => {
      const y = top + i * rowH;
      const start = 2.6 + i * 0.42;
      const on = seg(t, start, start + 0.5);
      if (on <= 0) return;
      g.text(name, Q.x, y + 15, { color: c.ink, size: 10.5, alpha: on * 0.9 });
      g.line(Q.x, y - 4, Q.x + Q.w, y - 4, { alpha: 0.12 * on });

      // Answer bars: a reply that keeps going while the model works.
      const working = seg(t, start + 0.2, start + 2.4);
      const bars = g.compact ? 5 : 9;
      for (let k = 0; k < bars; k += 1) {
        const grow = seg(working, k / bars, (k + 1.35) / bars);
        if (grow <= 0) continue;
        const w = (Q.w * (g.compact ? 0.92 : 0.62)) * ((0.55 + ((k * 29) % 45) / 100) * (g.compact ? 0.6 : 1));
        g.line(Q.x + 2, y + 8 + k * (g.compact ? 9 : 0), Q.x + 2 + w * grow, y + 8 + k * (g.compact ? 9 : 0), { alpha: 0.3 * on });
        if (!g.compact) break;
      }
      if (!g.compact) {
        for (let k = 1; k < 3; k += 1) {
          const grow = seg(working, k / 3, (k + 1) / 3);
          const w = Q.w * (0.62 - k * 0.15);
          g.line(Q.x + 2, y + 8 + k * 15, Q.x + 2 + w * grow, y + 8 + k * 15, { alpha: 0.3 * on });
        }
      }

      // The verdict: mentioned or missing, both kept.
      const judge = seg(t, start + 2.2, start + 2.7);
      if (judge <= 0) return;
      const hit = i === 1 || i === 4;
      const vx = Q.x + Q.w;
      g.text(hit ? W.cited : W.missed, vx, y + 15, { align: 'right', size: 9.5, color: hit ? c.signal : c.soft, alpha: judge });
      g.circle(vx - g.width(hit ? W.cited : W.missed, { size: 9.5 }) - 8, y + 11.5, 3.2, { fill: hit ? c.signal : 'none', stroke: hit ? 'none' : c.soft, width: 1.2, alpha: judge });
    });

    // The record: every column is pulled down into one evidence sheet.
    const collect = seg(t, 10.6, 13.2);
    if (collect > 0) {
      const H = g.compact ? { x: 20, y: top + rows * rowH + 16, w: 440, h: 84 } : { x: 44, y: top + rows * rowH + 14, w: 712, h: 74 };
      g.text(W.evidence, H.x, H.y + 12, { minor: true, alpha: collect });
      const cols = 5;
      for (let k = 0; k < cols; k += 1) {
        const x = H.x + (H.w / cols) * k;
        const grow = seg(collect, k * 0.12, k * 0.12 + 0.4);
        if (grow <= 0) continue;
        g.rect(x, H.y + 20, H.w / cols - 8, H.h * 0.72 * grow, { fill: c.paper, alpha: 0.8 * collect });
      }
      // A comparison rule runs across what was kept.
      const rule = seg(t, 13.4, 14.6);
      g.line(H.x, H.y + 20 + H.h * 0.72 + 12, H.x + H.w * rule, H.y + 20 + H.h * 0.72 + 12, { stroke: c.signal, width: 1.6, alpha: 0.8 });
      g.text(`${g.tight ? '' : '1 × 5'}`, H.x + H.w, H.y + 20 + H.h * 0.72 + 26, { align: 'right', size: 9.5, color: c.signal, alpha: seg(t, 14.4, 14.9) });
    }
  },
};

/* ---------- REALARK: a few photos become a printable model and an order ---------- */

const realark = {
  duration: 17,
  still: 14.4,
  beats: WORDS.realark.beats,
  beatAt: (t) => (t < 3.6 ? 0 : t < 10.2 ? 1 : 2),
  draw(g, t) {
    const { c } = g;
    const W = WORDS.realark;
    const A = g.compact ? { x: 18, y: 24, w: 180, h: 132 } : { x: 40, y: 32, w: 300, h: 194 };
    const B = g.compact ? { x: 210, y: 24, w: 262, h: 132 } : { x: 368, y: 32, w: 420, h: 194 };
    const C = g.compact ? { x: 18, y: 168, w: 454, h: 96 } : { x: 40, y: 246, w: 748, h: 92 };

    // 1 — three shots leave the phone.
    g.text(W.photo, A.x, A.y - 8, { minor: true });
    for (let k = 0; k < 3; k += 1) {
      const on = seg(t, 0.3 + k * 0.35, 0.7 + k * 0.35);
      const x = A.x + k * (A.w / 3) + 2;
      const w = A.w / 3 - 8;
      g.rect(x, A.y + (1 - on) * 8, w, A.h * 0.62, { fill: c.shoal, fillAlpha: 0.5 * on, alpha: on * 0.8 });
      if (on > 0) {
        g.circle(x + w * 0.32, A.y + A.h * 0.2, w * 0.1, { alpha: 0.5 * on });
        g.poly([[x + 6, A.y + A.h * 0.55], [x + w * 0.42, A.y + A.h * 0.24], [x + w * 0.8, A.y + A.h * 0.55]], { alpha: 0.5 * on });
      }
    }

    // 2 — they become one model, which the pipeline repairs.
    g.text(W.model, B.x, B.y - 8, { minor: true });
    const form = seg(t, 2.6, 4.2);
    if (form > 0) {
      // A conical part, the kind of thing a printer can actually take.
      const cx = B.x + B.w * 0.42;
      const by = B.y + B.h * 0.86;
      const r = Math.min(B.w, B.h) * 0.26 * form;
      const ty = by - B.h * 0.62;
      const settle = ease(seg(t, 3.6, 4.6));
      // Rough at first, clean once prepared.
      const rough = 1 - settle;
      const sq = 0.28;
      g.path((x) => {
        x.moveTo(cx - r, by);
        x.lineTo(cx - r * 0.55, ty);
        x.ellipse(cx, ty, r * 0.55, r * 0.55 * sq, 0, Math.PI, TAU);
        x.lineTo(cx + r, by);
        x.ellipse(cx, by, r, r * sq, 0, 0, Math.PI);
      }, { fill: c.paper, fillAlpha: 0.85, alpha: 0.9 });
      // The repair pass sweeps the surface and leaves clean seams.
      const sweep = seg(t, 5.4, 7.4);
      if (sweep > 0 && sweep < 1) {
        const y = by - (by - ty) * ease(sweep);
        g.line(cx - r * 1.5, y, cx + r * 1.5, y, { stroke: c.signal, alpha: 0.9 });
      }
      if (sweep >= 1) {
        for (let k = 0; k < 3; k += 1) {
          g.circle(cx + Math.cos(k * 2.1) * r * 0.5, ty + (by - ty) * (0.25 + k * 0.25), 2.4, { fill: c.signal, stroke: false, alpha: seg(t, 7.6 + k * 0.2, 7.9 + k * 0.2) });
        }
        g.text(W.repair, B.x + B.w, ty - 6, { align: 'right', color: c.signal, size: 9.5, alpha: seg(t, 7.8, 8.3) });
      }
      if (rough > 0.5) g.text(g.tight ? '' : '×3 → 1', B.x + B.w, by + 16, { align: 'right', size: 9.5, alpha: 0.6 * rough });
    }

    // 3 — a material is picked, priced, and the order leaves.
    g.text(g.tight ? '' : 'Material', C.x, C.y - 8, { minor: true });
    const pick = Math.min(1, Math.max(0, (t - 9.4) / 1.2));
    W.materials.forEach((m, i) => {
      const x = C.x + i * (C.w / W.materials.length);
      const on = seg(t, 9.2 + i * 0.12, 9.6 + i * 0.12);
      const chosen = i === 0;
      g.rect(x, C.y, C.w / W.materials.length - 10, C.h * 0.5, {
        fill: chosen && pick > 0 ? c.signal : 'none',
        fillAlpha: 0.14 * pick,
        stroke: chosen && pick > 0 ? c.signal : c.ink,
        alpha: on * (chosen && pick > 0 ? 1 : 0.45),
      });
      g.text(m, x + 8, C.y + C.h * 0.36, { color: chosen && pick > 0 ? c.signal : c.soft, size: 9.5, alpha: on });
    });

    // The order line, then the parcel.
    const order = seg(t, 11.2, 12.4);
    if (order > 0) {
      const y = C.y + C.h * 0.78;
      g.line(C.x, y, C.x + C.w * 0.72 * order, y, { alpha: 0.5 });
      g.text(W.order, C.x, y + 15, { color: c.ink, size: 9.5, alpha: order });
      const ship = seg(t, 12.8, 13.8);
      if (ship > 0) {
        const px = C.x + C.w * 0.78;
        const s = g.compact ? 12 : 15;
        g.rect(px, y - s, s, s, { stroke: c.signal, width: 1.5, alpha: ship });
        g.line(px, y - s * 0.7, px + s * 0.5, y - s * 0.7, { stroke: c.signal, alpha: ship });
        g.text(W.ship, px + s + 8, y - 2, { color: c.signal, size: 9.5, alpha: ship });
        const travel = ease(seg(t, 13.6, 15.2));
        g.line(px + s * 0.5, y - s / 2, lerp(px + s * 0.5, C.x + C.w, travel), y - s / 2, { stroke: c.signal, dash: [3, 4], alpha: 0.5 * travel });
      }
    }
  },
};

/* ---------- Serendipity: a conversation, a private model, an agent that looks, a choice that stays yours ---------- */

const PEOPLE = [
  [0.2, 0.62], [0.74, 0.34], [0.5, 0.16], [0.6, 0.78], [0.41, 0.37], [0.9, 0.64], [0.93, 0.14], [0.45, 0.9],
  [0.07, 0.16], [0.79, 0.9], [0.25, 0.11], [0.62, 0.53], [0.05, 0.9], [0.87, 0.4], [0.31, 0.93], [0.67, 0.09],
];
const YOU = 0;
const MATCH = 1;
const VISITS = [4, 3, MATCH];
const FITS = [0.35, 0.55, 1];
const LEGS = [[7.5, 8.4, 9.1], [9.1, 10.0, 10.7], [10.7, 11.4, 12.0]];
const MODEL = [0.92, 0.55, 0.78, 0.42, 0.86, 0.6];

const serendipity = {
  duration: 16,
  still: 14.2,
  beats: WORDS.serendipity.beats,
  beatAt: (t) => (t < 4 ? 0 : t < 7.5 ? 1 : t < 12 ? 2 : 3),
  draw(g, t) {
    const { c } = g;
    const R = g.compact ? { x: 22, y: 22, w: 436, h: 436 } : { x: 34, y: 26, w: 732, h: 398 };
    const big = g.compact ? 54 : 62;   // your model
    const small = g.compact ? 19 : 23; // everyone else's
    const chosen = ease(seg(t, 13.6, 14.6));

    const pos = PEOPLE.map(([u, v], i) => {
      const [x, y] = at(R, u, v);
      return [x + Math.sin(t * 0.31 + i * 1.9) * 5, y + Math.cos(t * 0.27 + i * 2.3) * 5];
    });
    // Once chosen, the two move a little closer. Only a little.
    const dx = pos[MATCH][0] - pos[YOU][0];
    const dy = pos[MATCH][1] - pos[YOU][1];
    pos[YOU] = [pos[YOU][0] + dx * 0.05 * chosen, pos[YOU][1] + dy * 0.05 * chosen];
    pos[MATCH] = [pos[MATCH][0] - dx * 0.05 * chosen, pos[MATCH][1] - dy * 0.05 * chosen];
    const [ux, uy] = pos[YOU];
    const [mx, my] = pos[MATCH];

    const spoke = (k, n) => -Math.PI / 2 + (k / n) * TAU;
    const shape = (cx, cy, r, values) => values.map((v, k) => [cx + Math.cos(spoke(k, values.length)) * r * v, cy + Math.sin(spoke(k, values.length)) * r * v]);
    const rand = seeded(5);
    const others = PEOPLE.map(() => MODEL.map(() => 0.35 + rand() * 0.65));
    others[MATCH] = MODEL.map((v, k) => clamp(v + (k % 2 ? 0.08 : -0.06), 0.3, 1));

    // The room: people who happen to be near each other.
    const reach = R.w * 0.27;
    for (let i = 0; i < pos.length; i += 1) {
      for (let j = i + 1; j < pos.length; j += 1) {
        const d = Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]);
        if (d < reach) g.line(...pos[i], ...pos[j], { alpha: 0.1 * (1 - d / reach) + 0.03 });
      }
    }

    // Everyone keeps a model of their own. It stays faint: it is theirs.
    const privacy = seg(t, 5.6, 7.2) * (1 - seg(t, 13.6, 14.8));
    pos.forEach(([x, y], i) => {
      if (i === YOU) return;
      const mine = i === MATCH && chosen > 0;
      if (privacy > 0 && !mine) g.poly(shape(x, y, small, others[i]), { alpha: 0.38 * privacy, dash: [2, 3] }, true);
      g.circle(x, y, 4.5, { fill: mine ? c.signal : c.ink, stroke: false, alpha: i === MATCH ? 1 : 0.8 });
    });

    // 1 — a conversation, not a form
    const turns = [0.3, 0.9, 1.5, 2.1, 2.7, 3.3];
    const gone = seg(t, 4.2, 5.2);
    const bx = ux + 30;
    turns.forEach((start, k) => {
      const age = t - start;
      if (age < 0 || gone >= 1) return;
      const mine = k % 2 === 1;
      const newer = turns.filter((s) => s > start && s <= t).length;
      const w = 76 + ((k * 37) % 58);
      const x = bx + (mine ? 34 : 0);
      const y = uy - 56 - newer * 31 + (1 - easeOut(seg(age, 0, 0.35))) * 10;
      const alpha = seg(age, 0, 0.3) * Math.max(0, 1 - newer * 0.2) * (1 - gone);
      g.rect(x, y, w, 23, { fill: mine ? c.signal : c.paper, fillAlpha: (mine ? 0.16 : 0.92) * alpha, stroke: mine ? c.signal : c.ink, alpha });
      g.line(x + 9, y + 9, x + w - 12, y + 9, { alpha: 0.42 * alpha, stroke: mine ? c.signal : c.ink });
      g.line(x + 9, y + 15, x + w * 0.55, y + 15, { alpha: 0.42 * alpha, stroke: mine ? c.signal : c.ink });
      if (!mine) g.poly([[x - 12, y + 6], [x - 6, y + 12], [x - 12, y + 18], [x - 18, y + 12]], { fill: c.ink, stroke: false, alpha }, true);
    });
    g.text(WORDS.serendipity.conversation, bx - 18, uy - 16, { minor: true, alpha: seg(t, 0.2, 0.6) * (1 - gone) });

    // 2 — what was said becomes a model of what matters
    const built = MODEL.map((_, k) => easeOut(seg(t, 4.0 + k * 0.45, 4.7 + k * 0.45)));
    if (t >= 4) {
      MODEL.forEach((_, k) => {
        const a = spoke(k, MODEL.length);
        g.line(ux, uy, ux + Math.cos(a) * big, uy + Math.sin(a) * big, { alpha: 0.2 * built[k] });
        g.circle(ux + Math.cos(a) * big * MODEL[k] * built[k], uy + Math.sin(a) * big * MODEL[k] * built[k], 2.4, { fill: c.signal, stroke: false, alpha: built[k] });
      });
      g.circle(ux, uy, big, { alpha: 0.12 * built[5], dash: [2, 4] });
      g.poly(shape(ux, uy, big, MODEL.map((v, k) => v * built[k])), { fill: c.signal, fillAlpha: 0.12, stroke: c.signal, width: 1.5 }, true);
      g.text(WORDS.serendipity.model, ux, uy + big + 20, { align: 'center', alpha: seg(t, 4.6, 5.2) * (1 - seg(t, 7.6, 8.2)), minor: true });
    }
    g.circle(ux, uy, 6.5, { fill: c.signal, stroke: false });

    // 3 — an agent goes looking, and compares
    if (t >= 7.5 && t < 15.2) {
      // the search widens
      for (let k = 0; k < 2; k += 1) {
        const p = ((t - 7.5) / 2.2 + k * 0.5) % 1;
        const on = seg(t, 7.5, 8) * (1 - seg(t, 11.2, 12));
        g.circle(ux, uy, big + p * R.w * 0.55, { stroke: c.signal, alpha: 0.22 * (1 - p) * on });
      }
      const stops = [[ux, uy], ...VISITS.map((i) => [pos[i][0] + small + 2, pos[i][1] - small])];
      let [ax, ay] = stops[0];
      const trail = [[ux, uy]];
      LEGS.forEach(([go, arrive, leave], k) => {
        const [x, y] = pos[VISITS[k]];
        if (t >= go) {
          const m = easeIO(seg(t, go, arrive));
          ax = lerp(stops[k][0], stops[k + 1][0], m);
          ay = lerp(stops[k][1], stops[k + 1][1], m) - Math.sin(m * Math.PI) * 18;
          trail.push([ax, ay]);
        }
        if (t < arrive) return;
        const last = k === 2;
        const fit = easeOut(seg(t, arrive, leave - 0.1)) * FITS[k];
        const hold = last ? 1 : 1 - 0.65 * seg(t, leave, leave + 0.4);
        const end = 1 - seg(t, 13.6, 14.4);
        // your model is laid over theirs; the arc is how far they agree
        if (t < leave + 0.3 || last) g.poly(shape(x, y, small, MODEL), { stroke: c.signal, alpha: 0.75 * (last ? 1 - chosen : 1 - seg(t, leave, leave + 0.3)) }, true);
        g.arc(x, y, small + 9, -Math.PI / 2, -Math.PI / 2 + TAU * fit, { stroke: c.signal, width: last ? 2.2 : 1.6, alpha: hold * (last ? 1 : end) });
        if (last && t > 11.8) g.text(WORDS.serendipity.compatible, x, y - small - 20, { align: 'center', color: c.signal, alpha: seg(t, 11.8, 12.2) * (1 - seg(t, 14.6, 15.2)), minor: true });
      });
      if (t >= 12.4) {
        const back = easeIO(seg(t, 12.4, 13.4));
        ax = lerp(stops[3][0], ux, back);
        ay = lerp(stops[3][1], uy, back);
      }
      const seen = 1 - seg(t, 13.2, 13.5);
      if (trail.length > 1) g.poly(trail, { alpha: 0.4 * seen, dash: [1.5, 4] });
      g.poly([[ax, ay - 7], [ax + 7, ay], [ax, ay + 7], [ax - 7, ay]], { fill: c.ink, stroke: false, alpha: seen }, true);
      if (t < 11.4) g.text(WORDS.serendipity.agent, ax + 12, ay + 4, { alpha: seen * seg(t, 7.6, 8.0), minor: true });
    }

    // 4 — the suggestion waits; the line only becomes solid when you say so
    if (t >= 11.6) {
      const drawn = easeIO(seg(t, 11.6, 12.4));
      g.line(ux, uy, lerp(ux, mx, drawn), lerp(uy, my, drawn), { stroke: c.signal, width: chosen > 0 ? 2.2 : 1.4, dash: chosen >= 1 ? [] : [5, 5], alpha: 0.9 });
      if (t >= 12.4 && t < 13.8) {
        const pulse = ((t - 12.4) * 1.5) % 1;
        g.circle(ux, uy, 10 + pulse * big, { stroke: c.signal, alpha: 1 - pulse });
      }
      if (t >= 12.4) g.text(WORDS.serendipity.choice, ux, uy - big - 12, { align: 'center', color: c.signal, alpha: seg(t, 12.4, 12.8) * (1 - seg(t, 14.8, 15.3)) });
      // only now does the other model come into view, because both said yes
      if (chosen > 0) {
        g.poly(shape(mx, my, small * (1 + 0.5 * chosen), others[MATCH]), { fill: c.signal, fillAlpha: 0.12 * chosen, stroke: c.signal, alpha: chosen }, true);
      }
    }
  },
};

/* ---------- SheetOS: measure a cone, calculate, unfold it, hand over the outline ---------- */

const sheetos = {
  duration: 16,
  still: 14.2,
  beats: WORDS.sheetos.beats,
  beatAt: (t) => (t < 3.5 ? 0 : t < 6.5 ? 1 : t < 11 ? 2 : 3),
  state: { r2: 110, h: 300 },
  draw(g, t) {
    const { c } = g;
    const S = g.compact ? { x: 14, y: 14, w: 196, h: 300 } : { x: 34, y: 28, w: 280, h: 318 };
    const Q = g.compact ? { x: 222, y: 14, w: 244, h: 300 } : { x: 336, y: 28, w: 430, h: 318 };
    const D = g.compact ? { x: 14, y: 332, w: 452, h: 134 } : { x: 34, y: 366, w: 732, h: 62 };

    // Parameters: the bottom stays; the top diameter and the height can change.
    const R1 = 200;
    const morph = seg(t, 8.8, 11);
    let r2 = 110 + 46 * Math.sin(morph * TAU);
    let hh = 300 + 54 * Math.sin(morph * Math.PI);
    if (g.pointer && g.pointer.active) {
      r2 = lerp(64, 160, g.pointer.x);
      hh = lerp(370, 180, g.pointer.y);
    }
    const st = sheetos.state;
    st.r2 += (r2 - st.r2) * 0.14;
    st.h += (hh - st.h) * 0.14;
    const R2 = st.r2;
    const Hh = st.h;

    // The calculation: slant height, development radii, sweep angle.
    const slant = Math.hypot(Hh, R1 - R2);
    const L1 = (slant * R1) / (R1 - R2);
    const L2 = L1 - slant;
    const theta = (TAU * R1) / L1;

    /* the measured part */
    const k = Math.min((S.w * 0.74) / (2 * R1), (S.h * 0.6) / 370);
    const cx = S.x + S.w * 0.46;
    const by = S.y + S.h - (g.compact ? 44 : 50);
    const ty = by - Hh * k;
    const rx1 = R1 * k;
    const rx2 = R2 * k;
    const sq = 0.26;
    const measured = [seg(t, 0.3, 1.2), seg(t, 1.2, 2.1), seg(t, 2.1, 3.0)];

    // generators up to the apex, once the calculation starts
    const apex = seg(t, 3.6, 4.6);
    if (apex > 0) {
      const ay = by - ((R1 * Hh) / (R1 - R2)) * k;
      g.ctx.save();
      g.ctx.beginPath();
      g.ctx.rect(S.x, S.y, S.w, S.h);
      g.ctx.clip();
      g.line(cx - rx2, ty, lerp(cx - rx2, cx, apex), lerp(ty, ay, apex), { alpha: 0.4, dash: [3, 4] });
      g.line(cx + rx2, ty, lerp(cx + rx2, cx, apex), lerp(ty, ay, apex), { alpha: 0.4, dash: [3, 4] });
      g.ctx.restore();
    }
    g.path((x) => {
      x.moveTo(cx - rx1, by);
      x.lineTo(cx - rx2, ty);
      x.ellipse(cx, ty, rx2, rx2 * sq, 0, Math.PI, TAU);
      x.lineTo(cx + rx1, by);
      x.ellipse(cx, by, rx1, rx1 * sq, 0, 0, Math.PI);
    }, { fill: c.shoal, fillAlpha: 0.7, width: 1.5 });
    g.path((x) => x.ellipse(cx, ty, rx2, rx2 * sq, 0, 0, Math.PI), { width: 1.5 });
    g.path((x) => x.ellipse(cx, by, rx1, rx1 * sq, 0, Math.PI, TAU), { alpha: 0.35, dash: [3, 4] });

    const dim = (x1, y1, x2, y2, label, p, lx, ly, align) => {
      if (p <= 0) return;
      const ex = lerp(x1, x2, p);
      const ey = lerp(y1, y2, p);
      g.line(x1, y1, ex, ey, { stroke: c.signal });
      const nx = y2 === y1 ? 0 : 4;
      const ny = y2 === y1 ? 4 : 0;
      g.line(x1 - nx, y1 - ny, x1 + nx, y1 + ny, { stroke: c.signal });
      if (p >= 1) g.line(x2 - nx, y2 - ny, x2 + nx, y2 + ny, { stroke: c.signal });
      g.text(label, lx, ly, { color: c.signal, align, alpha: p, size: 10 });
    };
    const yd1 = by + rx1 * sq + 14;
    dim(cx - rx1, yd1, cx + rx1, yd1, 'D1', measured[0], cx, yd1 + 15, 'center');
    const yd2 = ty - rx2 * sq - 12;
    dim(cx - rx2, yd2, cx + rx2, yd2, 'D2', measured[1], cx, yd2 - 7, 'center');
    const xh = cx + rx1 + 14;
    dim(xh, by, xh, ty, 'H', measured[2], xh + 8, (by + ty) / 2 + 4, 'left');

    /* the flat pattern */
    const half = theta / 2;
    const bw = 2 * L1 * (half >= Math.PI / 2 ? 1 : Math.sin(half));
    const bottom = Math.max(-L2 * Math.cos(half), -L1 * Math.cos(half));
    const bh = L1 + bottom;
    const sc = Math.min((Q.w * 0.86) / bw, (Q.h * 0.78) / bh);
    const ox = Q.x + Q.w / 2;
    const oy = Q.y + Q.h / 2 + ((L1 - bottom) / 2) * sc; // apex position
    const unfold = easeIO(seg(t, 6.5, 8.6));
    const a0 = -Math.PI / 2 - half;
    const a1 = a0 + theta * unfold;
    const ro = L1 * sc;
    const ri = L2 * sc;
    const pt = (r, a) => [ox + Math.cos(a) * r, oy + Math.sin(a) * r];
    const outline = (x, to) => {
      x.arc(ox, oy, ro, a0, to);
      x.arc(ox, oy, ri, to, a0, true);
      x.closePath();
    };

    if (unfold > 0) {
      g.ctx.save();
      g.ctx.beginPath();
      g.ctx.rect(Q.x, Q.y, Q.w, Q.h);
      g.ctx.clip();
      g.line(...pt(ri, a0), ox, oy, { alpha: 0.3 * unfold, dash: [3, 4] });
      g.line(...pt(ri, a1), ox, oy, { alpha: 0.3 * unfold, dash: [3, 4] });
      g.path((x) => outline(x, a1), { fill: c.paper, fillAlpha: 0.95, width: 1.5 });
      const rulings = 12;
      for (let i = 1; i < rulings; i += 1) {
        const a = a0 + (theta * i) / rulings;
        if (a < a1) g.line(...pt(ri, a), ...pt(ro, a), { alpha: 0.28 });
      }
      g.line(ox - 5, oy, ox + 5, oy, { alpha: 0.6 });
      g.line(ox, oy - 5, ox, oy + 5, { alpha: 0.6 });
      if (unfold >= 1 && ri > 34) {
        g.arc(ox, oy, 22, a0, a0 + theta, { stroke: c.signal, alpha: 0.9 });
        g.text(`${((theta * 180) / Math.PI).toFixed(1)}°`, ox, oy - 30, { color: c.signal, align: 'center', size: 10, minor: true });
      }
      g.ctx.restore();
    } else {
      g.text(WORDS.sheetos.flat, Q.x + Q.w / 2, Q.y + Q.h / 2, { align: 'center', alpha: 0.6, minor: true });
    }

    // DXF: the outline is what leaves the building.
    const trace = seg(t, 11, 13);
    if (trace > 0 && unfold >= 1) {
      const len = ro * theta + ri * theta + 2 * (ro - ri);
      const u = 1 / g.px(1); // dashes are given in screen pixels
      g.path((x) => outline(x, a1), { stroke: c.signal, width: 2.4, dash: [len * trace * u, len * 2 * u] });
      const corners = [pt(ro, a0), pt(ro, a1), pt(ri, a1), pt(ri, a0)];
      corners.forEach(([x, y], i) => {
        if (trace > [0, ro * theta, ro * theta + (ro - ri), len - (ro - ri)][i] / len) g.rect(x - 3, y - 3, 6, 6, { fill: c.signal, stroke: false });
      });
      const tag = seg(t, 13, 13.5);
      if (tag > 0) {
        const fx = Q.x + Q.w - (g.compact ? 44 : 58);
        const fy = Q.y + Q.h - (g.compact ? 46 : 56);
        const fw = g.compact ? 34 : 42;
        const fh = fw * 1.24;
        g.poly([[fx, fy], [fx + fw - 10, fy], [fx + fw, fy + 10], [fx + fw, fy + fh], [fx, fy + fh]], { fill: c.paper, stroke: c.signal, width: 1.5, alpha: tag }, true);
        g.poly([[fx + fw - 10, fy], [fx + fw - 10, fy + 10], [fx + fw, fy + 10]], { stroke: c.signal, alpha: tag });
        g.text('DXF', fx + fw / 2, fy + fh - 9, { color: c.signal, align: 'center', size: 10, alpha: tag, weight: 600 });
        g.text(WORDS.sheetos.geometry, fx - 10, fy + fh - 9, { align: 'right', alpha: tag, minor: true });
      }
    }

    /* readouts: three numbers in, four numbers out */
    const name = WORDS.sheetos.cells;
    // [label, value, how far shown, derived, decimals, unit]
    const cells = [
      ['D1', 2 * R1, measured[0], false, 0, ''],
      ['D2', 2 * R2, measured[1], false, 0, ''],
      ['H', Hh, measured[2], false, 0, ''],
      [name.slant, slant, seg(t, 3.6, 4.4), true, 1, ''],
      [name.outer, L1, seg(t, 4.3, 5.1), true, 1, ''],
      [name.inner, L2, seg(t, 5.0, 5.8), true, 1, ''],
      [name.angle, (theta * 180) / Math.PI, seg(t, 5.6, 6.4), true, 1, '°'],
    ];
    const cols = g.compact ? 4 : 7;
    const cellW = D.w / cols;
    const rowH = g.compact ? 62 : D.h;
    g.line(D.x, D.y, D.x + D.w, D.y, { alpha: 0.5 });
    cells.forEach(([label, value, shown, derived, decimals, unit], i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = D.x + col * cellW;
      const y = D.y + row * rowH;
      if (col) g.line(x, y + 10, x, y + rowH - 8, { alpha: 0.18 });
      g.text(label, x + (col ? 12 : 0), y + 22, { size: 9.5 });
      if (shown <= 0) {
        g.text('—', x + (col ? 12 : 0), y + 46, { color: c.ink, size: g.compact ? 15 : 17, alpha: 0.4 });
        return;
      }
      // numbers settle as they are measured or calculated
      const settle = shown < 1 ? value * (0.6 + 0.4 * shown) + Math.sin(t * 40 + i) * (1 - shown) * 30 : value;
      const txt = `${settle.toFixed(decimals)}${unit}`;
      g.text(txt, x + (col ? 12 : 0), y + 46, { color: derived ? c.signal : c.ink, size: g.compact ? 15 : 17, weight: 500 });
    });
    if (!g.tight) g.text('mm', D.x + D.w, D.y + 22, { align: 'right', size: 9.5 });
  },
};

const cdl = {
  duration: 14,
  still: 8.5,
  beats: WORDS.cdl.beats,
  beatAt: (t) => (t < 3.4 ? 0 : t < 7.2 ? 1 : t < 10.6 ? 2 : 3),
  draw(g, t) {
    const { c } = g;
    const W = WORDS.cdl;
    const gx = g.compact ? 240 : 255;
    const gy = g.compact ? 205 : 225;
    const gr = g.compact ? 118 : 132;

    // Dial outer ring & ticks (0..150 PSI)
    g.circle(gx, gy, gr, { fill: c.paper, fillAlpha: 0.7, width: 1.8 });
    g.circle(gx, gy, gr - 12, { alpha: 0.22 });
    for (let p = 0; p <= 150; p += 15) {
      const a = (-225 + (p / 150) * 270) * (Math.PI / 180);
      const r0 = p % 30 === 0 ? gr - 22 : gr - 14;
      g.line(gx + Math.cos(a) * r0, gy + Math.sin(a) * r0, gx + Math.cos(a) * (gr - 4), gy + Math.sin(a) * (gr - 4), {
        width: p % 30 === 0 ? 1.8 : 1,
        alpha: p % 30 === 0 ? 0.85 : 0.35,
      });
      if (p % 30 === 0) {
        g.text(String(p), gx + Math.cos(a) * (gr - 36), gy + Math.sin(a) * (gr - 36) + 3.5, {
          align: 'center',
          size: 9.5,
          color: p <= 60 ? c.signal : c.ink,
        });
      }
    }
    // 0-60 PSI warning arc
    g.arc(gx, gy, gr - 6, (-225 * Math.PI) / 180, (-117 * Math.PI) / 180, { stroke: c.signal, width: 3.2 });

    // Live PSI trajectory: build to 125 -> hold leak check -> test 60 PSI alarm -> recover 125
    let psi = 115;
    if (t < 3.4) psi = lerp(75, 125, easeOut(seg(t, 0.2, 2.8)));
    else if (t < 7.2) psi = lerp(125, 58, easeIO(seg(t, 3.8, 6.4)));
    else if (t < 10.6) psi = lerp(58, 124, easeOut(seg(t, 7.5, 9.8)));
    else psi = 125;
    if (g.pointer.active) psi = lerp(25, 140, g.pointer.x);

    const ang = (-225 + (psi / 150) * 270) * (Math.PI / 180);
    const low = psi <= 60.5;
    g.line(gx, gy, gx + Math.cos(ang) * (gr - 30), gy + Math.sin(ang) * (gr - 30), {
      stroke: low ? c.signal : c.ink,
      width: 2.8,
    });
    g.circle(gx, gy, 6, { fill: low ? c.signal : c.ink, stroke: false });
    g.text(`${Math.round(psi)} PSI`, gx, gy + 44, {
      align: 'center',
      size: 14,
      weight: 700,
      color: low ? c.signal : c.ink,
    });
    g.text(low ? W.alarm : W.cutout, gx, gy + 62, {
      align: 'center',
      size: 9.5,
      color: low ? c.signal : c.soft,
    });

    // Right side (or bottom on compact): 4-stage Ebbinghaus curve & 49 CFR status cards
    const rx = g.compact ? 52 : 445;
    const ry = g.compact ? 355 : 108;
    const rw = g.compact ? 376 : 305;
    g.text(W.gov, rx, ry, { color: c.ink, size: 10 });
    g.line(rx, ry + 10, rx + rw, ry + 10, { alpha: 0.35 });

    const stages = ['NOW', '+30M', '+12H', '+2D'];
    const sw = (rw - 24) / 4;
    const activeStage = Math.min(3, Math.floor(seg(t, 6.8, 12.6) * 4));
    stages.forEach((st, i) => {
      const sx = rx + i * (sw + 8);
      const sy = ry + 26;
      const done = t >= 7.2 && i <= activeStage;
      g.rect(sx, sy, sw, g.compact ? 44 : 58, {
        fill: done ? c.signal : c.paper,
        fillAlpha: done ? 0.14 : 0.5,
        stroke: done ? c.signal : c.ink,
        alpha: done ? 1 : 0.35,
      });
      g.text(st, sx + sw / 2, sy + (g.compact ? 27 : 34), {
        align: 'center',
        size: 10,
        color: done ? c.signal : c.ink,
        weight: done ? 700 : 400,
      });
    });

    if (!g.compact) {
      g.text(W.curve, rx, ry + 112, { size: 9.5 });
      // Readiness meter bar climbing to 99%
      const pct = Math.round(lerp(72, 99, easeOut(seg(t, 8.0, 12.8))));
      g.rect(rx, ry + 128, rw, 22, { alpha: 0.35 });
      g.rect(rx, ry + 128, (rw * pct) / 100, 22, { fill: c.signal, fillAlpha: 0.22, stroke: c.signal });
      g.text(`DMV PASS READINESS · ${pct}%`, rx + 10, ry + 143, { size: 9.5, color: c.ink, weight: 600 });
    }
  },
};

const SCENES = { cdl, veynod, answerprint, realark, sheetos, serendipity };

/* ---------- Stage: one canvas, one scene, running only while it is on screen ---------- */

const stages = new Set();
let colors = null;
let raf = 0;

function palette() {
  const cs = getComputedStyle(document.documentElement);
  const get = (name) => cs.getPropertyValue(name).trim();
  colors = { paper: get('--paper'), ink: get('--ink'), soft: get('--ink-soft'), shoal: get('--shoal'), signal: get('--signal') };
}

function loop(now) {
  let running = false;
  for (const s of stages) {
    if (s.visible) {
      s.render(now);
      running = true;
    }
  }
  raf = running ? requestAnimationFrame(loop) : 0;
}

const wake = () => {
  if (!raf) raf = requestAnimationFrame(loop);
};

class Stage {
  constructor(el, id, reduce) {
    this.el = el;
    this.reduce = reduce;
    this.visible = false;
    this.pointer = { x: 0.5, y: 0.5, active: false };
    this.beat = -1;
    this.onBeat = null;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    el.append(this.canvas);
    this.setScene(id);

    new ResizeObserver(() => this.resize()).observe(el);
    new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting && !this.reduce;
      if (this.visible) wake();
      else if (entry.isIntersecting) this.render(0);
    }, { threshold: 0.15 }).observe(el);

    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      this.pointer = { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height), active: true };
    });
    el.addEventListener('pointerleave', () => {
      this.pointer.active = false;
    });
    this.resize();
  }

  setScene(id) {
    if (!SCENES[id] || this.id === id) return;
    this.id = id;
    this.scene = SCENES[id];
    this.t0 = performance.now();
    this.beat = -1;
    if (this.reduce) this.render(0);
  }

  resize() {
    const r = this.el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.w = r.width;
    this.h = r.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.compact = this.w / this.h < 1.3;
    if (!this.visible) this.render(0);
  }

  render(now) {
    if (!this.w || !colors) return;
    const { ctx, scene } = this;
    const design = this.compact ? { w: 480, h: 480 } : { w: 800, h: 450 };
    const scale = Math.min(this.w / design.w, this.h / design.h);
    const t = this.reduce ? scene.still : (((now || performance.now()) - this.t0) / 1000) % scene.duration;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(
      scale * this.dpr, 0, 0, scale * this.dpr,
      ((this.w - design.w * scale) / 2) * this.dpr,
      ((this.h - design.h * scale) / 2) * this.dpr,
    );
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
    const g = pen(ctx, scale, colors, this.compact, this.pointer);
    // Each loop fades in and out, so the restart is never a jump.
    g.fade = this.reduce ? 1 : ease(seg(t, 0, 0.5)) * (1 - ease(seg(t, scene.duration - 0.6, scene.duration)));
    scene.draw(g, t);

    const beat = scene.beatAt(t);
    if (beat !== this.beat) {
      this.beat = beat;
      if (this.onBeat) this.onBeat(beat, scene, this.id);
    }
  }
}

/**
 * Mount every [data-scene] placeholder.
 *   data-scene="veynod"            which scene to play
 *   data-beats="#id"               an <ol> whose items light up with the scene's steps
 * Returns the stages so a caller can switch scenes or follow their beats.
 */
export function mountScenes(scope = document) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  palette();
  const made = [];

  for (const el of scope.querySelectorAll('[data-scene]')) {
    if (!SCENES[el.dataset.scene]) continue;
    const stage = new Stage(el, el.dataset.scene, reduce);
    const list = el.dataset.beats && document.querySelector(el.dataset.beats);
    if (list) {
      stage.onBeat = (beat) => [...list.children].forEach((li, i) => li.classList.toggle('is-on', i === beat));
    }
    stages.add(stage);
    made.push(stage);
  }

  const repaint = () => {
    palette();
    for (const s of stages) if (!s.visible) s.render(0);
  };
  new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repaint);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(repaint);
  return made;
}

export const sceneInfo = (id) => SCENES[id];
