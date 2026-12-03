/* ==========================================================================
   Servicio Técnico A.M.G — script.js
   Motor: un único bucle rAF que escribe --p en cada [data-pin] (scroll slow-motion).
   Todo es a prueba de fallos: el contenido es visible por defecto y cada revelado
   tiene respaldo por geometría. anime.js es opcional (solo entradas).
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- Constante única de WhatsApp ---------- */
  const WHATSAPP_NUMBER = "525666978427";
  const DEFAULT_MSG = "Hola, vi la página de A.M.G. Servicio Técnico y quiero información para reparar mi electrodoméstico.";

  /* ---------- Utilidades ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = root.classList.contains('is-static') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const finePointer = window.matchMedia && matchMedia('(pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const hasAnime = () => typeof window.anime === 'function';
  const waUrl = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg || DEFAULT_MSG)}`;

  /* ---------- WhatsApp: todo [data-wa] arma su href ---------- */
  function initWA() {
    if (!WHATSAPP_NUMBER) {
      root.classList.add('no-wa');
      $$('[data-wa]').forEach((el) => { el.hidden = true; });
      return false;
    }
    $$('[data-wa]').forEach((a) => {
      a.href = waUrl(a.dataset.msg);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    return true;
  }

  /* ---------- El Tambor: dientes, marcas y perforaciones generadas ---------- */
  function buildTambor() {
    $$('[data-teeth]').forEach((g) => {
      const n = +g.dataset.teeth, r = +g.dataset.r, w = +g.dataset.w || 20, h = +g.dataset.h || 22;
      const cx = g.dataset.cx !== undefined ? +g.dataset.cx : 300, cy = g.dataset.cy !== undefined ? +g.dataset.cy : 300;
      for (let i = 0; i < n; i++) {
        const rc = document.createElementNS(NS, 'rect');
        rc.setAttribute('x', cx - w / 2); rc.setAttribute('y', cy - r - h + 4);
        rc.setAttribute('width', w); rc.setAttribute('height', h); rc.setAttribute('rx', 3);
        rc.setAttribute('transform', `rotate(${(i * 360 / n).toFixed(2)} ${cx} ${cy})`);
        g.appendChild(rc);
      }
    });
    $$('[data-ticks]').forEach((g) => {
      const n = +g.dataset.ticks, r = +g.dataset.r;
      for (let i = 0; i < n; i++) {
        const ln = document.createElementNS(NS, 'line');
        const long = i % 5 === 0;
        ln.setAttribute('x1', 300); ln.setAttribute('x2', 300);
        ln.setAttribute('y1', 300 - r); ln.setAttribute('y2', 300 - r + (long ? 14 : 7));
        ln.setAttribute('transform', `rotate(${i * 360 / n} 300 300)`);
        g.appendChild(ln);
      }
    });
    $$('[data-perf]').forEach((g) => {
      const n = +g.dataset.perf, r = +g.dataset.r;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', (300 + Math.cos(a) * r).toFixed(1));
        c.setAttribute('cy', (300 + Math.sin(a) * r).toFixed(1));
        c.setAttribute('r', 8);
        g.appendChild(c);
      }
    });
  }

  /* ---------- Partículas del hero ---------- */
  function initParticles() {
    const cv = $('#parts');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const N = window.innerWidth < 768 ? 28 : 60;
    let W = 0, H = 0, raf = 0, running = false;
    const mouse = { x: -999, y: -999 };
    let parts = [];
    const make = (init) => ({
      x: Math.random() * W, y: init ? Math.random() * H : H + 12,
      r: 1 + Math.random() * 2, vy: .15 + Math.random() * .45, vx: (Math.random() - .5) * .22,
      c: Math.random() < .55 ? '45,212,255' : '30,108,255', a: .4 + Math.random() * .5
    });
    function size() {
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!parts.length) parts = Array.from({ length: N }, () => make(true));
    }
    function draw(step) {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (step) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < 14400) { const d = Math.sqrt(d2) || 1; p.x += (dx / d) * 1.6; p.y += (dy / d) * 1.6; }
          p.x += p.vx; p.y -= p.vy;
          if (p.y < -12 || p.x < -20 || p.x > W + 20) Object.assign(p, make(false), { x: Math.random() * W });
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = `rgba(${p.c},${p.a})`; ctx.fill();
        for (let j = i + 1; j < parts.length; j++) {
          const q = parts[j], ex = p.x - q.x, ey = p.y - q.y, dd = ex * ex + ey * ey;
          if (dd < 12100) {
            ctx.strokeStyle = `rgba(45,212,255,${(1 - Math.sqrt(dd) / 110) * .22})`;
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
    }
    function loop() { if (!running) { raf = 0; return; } draw(true); raf = requestAnimationFrame(loop); }
    size();
    window.addEventListener('resize', size);
    if (reduce) { draw(false); return; }
    const hero = cv.parentElement;
    hero.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start() : stop())), { threshold: 0 }).observe(hero);
    } else start();
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  }

  /* ---------- Palabra rotativa del H1 ---------- */
  function initRotator() {
    const rot = $('[data-rotar]');
    if (!rot || reduce) return;
    const list = $('.rot__list', rot);
    const n = $$('.rot__w', rot).length;
    let i = 0;
    setInterval(() => { if (document.hidden) return; i = (i + 1) % n; list.style.setProperty('--ri', i); }, 2400);
  }

  /* ---------- Cargador + arranque del hero ---------- */
  let heroStarted = false;
  function startHero() {
    if (heroStarted) return; heroStarted = true;
    const hero = $('.hero');
    if (hero) hero.classList.add('hero-in');
    if (hasAnime() && !reduce) {
      try {
        window.anime({ targets: '#tamborWrap', scale: [0.7, 1], opacity: [0, 1], rotate: [-8, 0], duration: 1500, easing: 'easeOutExpo' });
        window.anime({ targets: '#pillars li', translateY: [26, 0], delay: window.anime.stagger(110, { start: 650 }), duration: 900, easing: 'easeOutCubic' });
      } catch (e) { /* sin anime: el CSS ya muestra todo */ }
    }
  }
  function initLoader() {
    const L = $('#loader');
    const unlock = () => root.classList.remove('loading');
    if (!L || reduce) { if (L) L.remove(); unlock(); startHero(); return; }
    const pct = $('#loaderPct'), msg = $('#loaderMsg');
    const msgs = ['Revisando el motor…', 'Afinando tornillos…', 'Listo para trabajar'];
    const DUR = 1700; let t0 = 0, done = false, last = -1;
    if (hasAnime()) { try { window.anime({ targets: '.loader__mark', scale: [0.6, 1], opacity: [0, 1], duration: 700, easing: 'easeOutBack' }); } catch (e) { /* noop */ } }
    function out() {
      if (done) return; done = true;
      L.classList.add('is-out'); startHero();
      setTimeout(() => { L.remove(); unlock(); }, 680);
    }
    function tick(now) {
      if (!t0) t0 = now;
      const t = clamp((now - t0) / DUR);
      pct.textContent = Math.round(t * 100);
      const k = Math.min(2, Math.floor((now - t0) / 600));
      if (k !== last) { last = k; msg.textContent = msgs[k]; }
      if (t < 1) requestAnimationFrame(tick); else out();
    }
    requestAnimationFrame(tick);
    setTimeout(out, 2300); // red de seguridad
  }

  /* ---------- Reveal con respaldo por geometría ---------- */
  function initReveal() {
    const els = $$('[data-reveal]');
    if (!els.length) return;
    if (reduce) { els.forEach((e) => e.classList.add('is-in')); return; }
    let pending = els.slice();
    let io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
        pending = pending.filter((el) => !el.classList.contains('is-in'));
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      els.forEach((e) => io.observe(e));
    }
    function geometry() {
      const h = window.innerHeight;
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < h * 0.94 && r.bottom > 0) { el.classList.add('is-in'); if (io) io.unobserve(el); return false; }
        return true;
      });
    }
    let q = false;
    const sched = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; geometry(); }); };
    window.addEventListener('scroll', sched, { passive: true });
    window.addEventListener('resize', sched);
    setTimeout(geometry, 2000);
    setTimeout(geometry, 4000);
    geometry();
  }

  /* ---------- Trazos SVG (dibujo de líneas) ---------- */
  function initDraw() {
    if (reduce) return;
    $$('.ln').forEach((el) => el.setAttribute('pathLength', '1'));
    root.classList.add('js-draw');
  }

  /* ---------- Cabecera y menú móvil ---------- */
  function initHeader() {
    const hdr = $('.hdr'), burger = $('.burger'), mnav = $('#mnav');
    if (!hdr) return;
    const upd = () => hdr.classList.toggle('is-scrolled', window.scrollY > 40);
    window.addEventListener('scroll', upd, { passive: true }); upd();
    if (!burger || !mnav) return;
    const set = (open) => {
      mnav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      root.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => set(!mnav.classList.contains('is-open')));
    $$('a', mnav).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1100) set(false); });
  }

  /* ---------- Cursor (solo puntero fino) ---------- */
  const cursor = { el: null, x: 0, y: 0, tx: 0, ty: 0 };
  function initCursor() {
    if (!finePointer || reduce) return;
    cursor.el = $('.cursor');
    if (!cursor.el) return;
    window.addEventListener('pointermove', (e) => { cursor.tx = e.clientX; cursor.ty = e.clientY; cursor.el.classList.add('is-on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.el.classList.remove('is-on'));
    document.addEventListener('pointerover', (e) => {
      const hit = e.target.closest && e.target.closest('a, button, .opt, .alc');
      cursor.el.classList.toggle('is-big', !!hit);
    });
  }

  /* ---------- Marquee: velocidad ligada al scroll ---------- */
  const band = { el: null, anims: [], v: 0 };
  function initBand() {
    band.el = $('.band');
    if (!band.el || reduce) return;
    band.anims = $$('.band__track', band.el).map((t) => (t.getAnimations ? t.getAnimations()[0] : null)).filter(Boolean);
  }

  /* ---------- Motor de scroll: pines ---------- */
  const pins = [];
  function initPins() {
    $$('[data-pin]').forEach((el) => {
      const kind = el.dataset.pin;
      pins.push({ el, kind, ps: 0, last: -1, top: 0, h: 0, upd: pinHandlers[kind] ? pinHandlers[kind](el) : null });
    });
    if (reduce) {
      pins.forEach((p) => { p.el.style.setProperty('--p', 1); });
      const eqs = $$('.eq'); eqs.forEach((e) => e.classList.add('is-active'));
      const labs = $$('#xvLabs li'); labs.forEach((l) => l.classList.add('is-on'));
      $$('.w').forEach((w) => w.classList.add('on'));
      const mc = $('#manCta'); if (mc) mc.classList.add('is-on');
      const vc = $('.vis__copy'); if (vc) vc.classList.add('is-on');
      return;
    }
    pins.forEach((p) => {
      p.el.style.setProperty('--p', 0);
      if (p.kind === 'vis') { p.el.style.setProperty('--po', 0); p.el.style.setProperty('--pt', 0); }
      if (p.upd) p.upd(0);
    });
    measure();
  }
  function measure() {
    pins.forEach((p) => {
      const r = p.el.getBoundingClientRect();
      p.top = r.top + window.scrollY; p.h = p.el.offsetHeight;
    });
  }

  const pinHandlers = {
    /* S4 · Qué reparamos */
    eq(el) {
      const eqs = $$('.eq', el), dots = $$('.rail button', el), stage = $('.eqstage', el);
      let cur = -1, n = eqs.length;
      const set = (i) => {
        if (i === cur) return; cur = i;
        eqs.forEach((e, k) => { e.classList.toggle('is-active', k === i); e.classList.toggle('is-past', k < i); });
        dots.forEach((d, k) => { d.classList.toggle('is-on', k === i); d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
        el.style.setProperty('--oi', i);
      };
      dots.forEach((d, k) => d.addEventListener('click', () => {
        const pin = pins.find((p) => p.el === el);
        const target = pin.top + ((k + 0.5) / n) * (pin.h - window.innerHeight);
        window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
      }));
      void stage;
      return (p) => set(Math.min(n - 1, Math.floor(p * n)));
    },
    /* S6 · Vista explosionada */
    xv(el) {
      const labs = $$('#xvLabs li', el), plates = $$('.plate', el), stage = $('.xvstage', el);
      const thr = [0.18, 0.30, 0.42, 0.54, 0.66, 0.78];
      return (p) => {
        let count = 0;
        labs.forEach((l, k) => { const on = p >= thr[k]; l.classList.toggle('is-on', on); if (on) count = k + 1; });
        plates.forEach((pl, i) => {
          const k = labs.findIndex((l) => +l.dataset.plate === i);
          pl.classList.toggle('is-lit', k > -1 && k < count);
          pl.classList.toggle('is-cur', k > -1 && k === count - 1);
        });
        stage.classList.toggle('is-end', p > 0.88);
      };
    },
    /* S7 · La imagen que se abre */
    vis(el) {
      const copy = $('.vis__copy', el);
      return (p) => {
        const po = clamp(p / 0.6), pt = clamp((p - 0.6) / 0.4);
        el.style.setProperty('--po', po.toFixed(4)); el.style.setProperty('--pt', pt.toFixed(4));
        copy.classList.toggle('is-on', pt > 0.2);
      };
    },
    /* S9 · Texto que se enciende */
    man(el) {
      const words = $$('.w', el), cta = $('#manCta', el);
      return (p) => {
        const lit = Math.round(clamp((p - 0.04) / 0.7) * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < lit));
        cta.classList.toggle('is-on', p > 0.86);
      };
    }
  };

  /* ---------- S5 Proceso: trazo + token por geometría ---------- */
  const steps = { box: null };
  function initSteps() {
    const box = $('#steps');
    if (!box || reduce) return;
    const svg = $('#stepsSvg'), bg = $('#stepsBg'), fg = $('#stepsFg'), token = $('#token');
    const cards = $$('.step', box);
    let L = 0, nodes = [];
    function layout() {
      const W = box.offsetWidth, H = box.offsetHeight;
      if (!W || !H) return;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const desk = window.innerWidth >= 1100;
      const x = desk ? W / 2 : 22;
      nodes = cards.map((c) => ({ y: c.offsetTop + c.offsetHeight / 2 }));
      const y0 = Math.max(0, nodes[0].y - (desk ? 70 : 40));
      let d = `M${x} ${y0}`;
      if (desk) {
        d += ` L${x} ${nodes[0].y}`;
        for (let i = 1; i < nodes.length; i++) {
          const a = nodes[i - 1].y, b = nodes[i].y, s = i % 2 ? 1 : -1, dd = b - a;
          d += ` C${x + s * 90} ${a + dd / 3} ${x - s * 90} ${b - dd / 3} ${x} ${b}`;
        }
      } else {
        d += ` L${x} ${nodes[nodes.length - 1].y}`;
      }
      bg.setAttribute('d', d); fg.setAttribute('d', d);
      L = fg.getTotalLength();
      fg.style.strokeDasharray = L;
    }
    steps.box = box; steps.layout = layout;
    steps.update = (rect) => {
      if (!L) return;
      const vh = window.innerHeight;
      const p = clamp((vh * 0.62 - rect.top) / rect.height);
      fg.style.strokeDashoffset = (L * (1 - p)).toFixed(1);
      const pt = fg.getPointAtLength(L * p);
      token.style.opacity = p > 0.005 ? 1 : 0;
      token.style.transform = `translate(${(pt.x - 22).toFixed(1)}px, ${(pt.y - 22).toFixed(1)}px)`;
      cards.forEach((c, i) => c.classList.toggle('is-on', nodes[i] && pt.y >= nodes[i].y - 8 && p > 0.005));
    };
    layout();
  }

  /* ---------- Horizonte CDMX (3 capas) ---------- */
  function mulberry(a) {
    return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function buildSky(host, seed, animated) {
    if (!host) return [];
    const W = 1600, H = 300;
    const layers = [
      { h: [90, 170], w: [40, 90], fill: '#0C2A74', win: false, amp: 40 },
      { h: [120, 230], w: [36, 80], fill: '#0A2262', win: true, amp: 100 },
      { h: [150, 290], w: [34, 70], fill: '#081A4D', win: true, amp: 180, angel: true }
    ];
    host.innerHTML = '';
    const els = [];
    layers.forEach((Ly, li) => {
      const rnd = mulberry(seed + li * 97);
      let x = 0, s = '';
      while (x < W) {
        const w = Ly.w[0] + rnd() * (Ly.w[1] - Ly.w[0]);
        if (Ly.angel && x + w > 930 && x < 1090) { x += w; continue; }
        const h = Ly.h[0] + rnd() * (Ly.h[1] - Ly.h[0]);
        s += `<rect x="${x.toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(w - 2).toFixed(1)}" height="${h.toFixed(1)}" fill="${Ly.fill}"/>`;
        if (Ly.win) {
          const cols = Math.floor((w - 10) / 12), rows = Math.floor((h - 14) / 17);
          for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            if (rnd() > 0.26) continue;
            const wx = x + 6 + c * 12, wy = H - h + 8 + r * 17;
            const blink = animated && rnd() < 0.22;
            s += `<rect ${blink ? `class="win" style="--k:${(rnd() * 3.4).toFixed(2)}s"` : ''} x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="5" height="7" fill="#2DD4FF" opacity="${blink ? '' : '.35'}"/>`;
          }
        }
        x += w;
      }
      if (Ly.angel) {
        const b = H;
        s += `<g fill="#0B2A78" stroke="#2DD4FF" stroke-opacity=".5" stroke-width="1">
          <rect x="976" y="${b - 26}" width="68" height="26"/><rect x="988" y="${b - 44}" width="44" height="18"/><rect x="998" y="${b - 60}" width="24" height="16"/>
          <rect x="1006" y="${b - 208}" width="8" height="148"/><rect x="1001" y="${b - 216}" width="18" height="9"/>
          <rect x="1005" y="${b - 232}" width="10" height="16" rx="3"/><circle cx="1010" cy="${b - 238}" r="5"/>
          <path d="M1010 ${b - 228} Q986 ${b - 232} 980 ${b - 262} Q996 ${b - 250} 1010 ${b - 238} Z"/>
          <path d="M1010 ${b - 228} Q1034 ${b - 232} 1040 ${b - 262} Q1024 ${b - 250} 1010 ${b - 238} Z"/>
          <path d="M1010 ${b - 236} L1018 ${b - 254}" stroke-width="2"/><circle cx="1019" cy="${b - 257}" r="3.5"/></g>`;
      }
      const wrap = document.createElement('div');
      wrap.className = 'sky';
      wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" focusable="false">${s}</svg>`;
      host.appendChild(wrap);
      els.push({ el: wrap, amp: Ly.amp });
    });
    return els;
  }
  const sky = { box: null, layers: [] };
  function initSky() {
    sky.box = $('#skyline');
    sky.layers = buildSky(sky.box, 20260, !reduce);
    buildSky($('#skylineFoot'), 20260, false);
  }

  /* ---------- Cobertura: radar + alcaldías ---------- */
  function initCoverage() {
    const chips = $$('#alcs .alc'), cta = $('#cobCta'), dyn = $('#radarDyn'), sel = $('#f-alc');
    if (!chips.length) return;
    const base = cta.dataset.msg;
    const refresh = () => {
      const on = chips.filter((c) => c.getAttribute('aria-pressed') === 'true').map((c) => c.textContent.trim());
      cta.dataset.msg = on.length ? `Hola, quiero confirmar si llegan a mi zona: ${on.join(', ')}.` : base;
      if (WHATSAPP_NUMBER) cta.href = waUrl(cta.dataset.msg);
      return on;
    };
    chips.forEach((c) => c.addEventListener('click', () => {
      const on = c.getAttribute('aria-pressed') !== 'true';
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
      const list = refresh();
      if (on && sel && !sel.value) { sel.value = c.textContent.trim(); }
      if (on && dyn) {
        const a = Math.random() * Math.PI * 2, rr = 12 + Math.random() * 34;
        const b = document.createElement('span');
        b.className = 'blip is-fire';
        b.style.setProperty('--x', (50 + Math.cos(a) * rr).toFixed(1) + '%');
        b.style.setProperty('--y', (50 + Math.sin(a) * rr).toFixed(1) + '%');
        dyn.appendChild(b);
        setTimeout(() => b.remove(), 1900);
      }
      void list;
    }));
  }

  /* ---------- Formulario en 3 pasos → WhatsApp ---------- */
  const SINTOMAS = {
    'lavadora': ['No lava', 'Ruidos extraños', 'No centrifuga', 'Fuga de agua'],
    'refrigerador': ['No enfría', 'Hace ruido', 'Gotea agua', 'Se escarcha'],
    'microondas': ['No calienta', 'No enciende', 'Chispas', 'El plato no gira'],
    'secadora': ['No seca', 'No calienta', 'Ruidos', 'No gira el tambor'],
    'lavavajillas': ['No lava bien', 'No drena', 'Fuga', 'No enciende'],
    'centro de lavado': ['Falla un módulo', 'No enciende', 'Ruidos', 'No drena'],
    'lavasecadora': ['No seca', 'No lava', 'Códigos de error', 'Ruidos']
  };
  function initForm() {
    const f = $('#caso');
    if (!f) return;
    const steps = $$('.fstep', f), bars = $$('.fx__bar i', f);
    const no = $('#fxNo'), err = $('#fxErr'), back = $('#fxBack'), next = $('#fxNext'), send = $('#fxSend'), symBox = $('#symOpts');
    let step = 1, advance = 0;
    const delay = reduce ? 0 : 280;
    function show(n) {
      step = n;
      steps.forEach((s, i) => { const on = i + 1 === n; s.hidden = !on; s.classList.toggle('is-active', on); });
      bars.forEach((b, i) => b.classList.toggle('is-on', i < n));
      no.textContent = n; err.textContent = '';
      back.hidden = n === 1; next.hidden = n === 3; send.hidden = n !== 3;
    }
    function buildSym(eq) {
      const list = (SINTOMAS[eq] || []).concat(['Otro']);
      symBox.innerHTML = list.map((t) => `<label class="opt"><input type="radio" name="sintoma" value="${t === 'Otro' ? 'Otra falla (la explico en los comentarios)' : t}"><span><b>${t}</b></span></label>`).join('');
    }
    const val = (name) => { const r = f.querySelector(`input[name="${name}"]:checked`); return r ? r.value : ''; };
    function validate(n) {
      err.textContent = '';
      if (n === 1 && !val('equipo')) { err.textContent = 'Elige qué equipo falla para continuar.'; return false; }
      if (n === 2 && !val('sintoma')) { err.textContent = 'Elige qué le pasa (o «Otro» si no está en la lista).'; return false; }
      if (n === 3) {
        const nom = f.nombre.value.trim(), alc = f.alcaldia.value;
        $$('.field', f).forEach((x) => x.classList.remove('has-err'));
        if (nom.length < 2) { err.textContent = 'Escribe tu nombre para que sepamos con quién hablar.'; f.nombre.closest('.field').classList.add('has-err'); f.nombre.focus(); return false; }
        if (!alc) { err.textContent = 'Elige tu alcaldía para confirmar la cobertura.'; f.alcaldia.closest('.field').classList.add('has-err'); f.alcaldia.focus(); return false; }
      }
      return true;
    }
    f.addEventListener('change', (e) => {
      if (e.target.name === 'equipo') {
        buildSym(e.target.value); err.textContent = '';
        clearTimeout(advance); advance = setTimeout(() => show(2), delay);
      } else if (e.target.name === 'sintoma') {
        err.textContent = '';
        clearTimeout(advance); advance = setTimeout(() => show(3), delay);
      }
    });
    next.addEventListener('click', () => {
      if (!validate(step)) return;
      if (step === 1) buildSym(val('equipo'));
      show(step + 1);
    });
    back.addEventListener('click', () => show(Math.max(1, step - 1)));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) { err.textContent = 'El envío por WhatsApp no está disponible por ahora. Llámanos al 56 6697 8427.'; return; }
      if (step !== 3) { if (validate(step)) show(step + 1); return; }
      if (!validate(3)) return;
      const com = f.comentario.value.trim();
      const msg = `Hola, soy ${f.nombre.value.trim()}. Necesito reparar mi ${val('equipo') || 'electrodoméstico'}. Falla: ${val('sintoma') || 'por definir'}. Zona: ${f.alcaldia.value}.${com ? ' ' + com : ''}`;
      window.open(waUrl(msg), '_blank', 'noopener');
    });
    show(1);
  }

  /* ---------- Tilt con puntero y foco que sigue al cursor ---------- */
  function initTilts() {
    if (reduce) return;
    const bind = (host, target, max) => {
      if (!host || !target) return;
      host.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        target.style.setProperty('--ry', (x * max * 2).toFixed(2) + 'deg');
        target.style.setProperty('--rx', (-y * max * 2).toFixed(2) + 'deg');
      });
      host.addEventListener('pointerleave', () => { target.style.setProperty('--ry', '0deg'); target.style.setProperty('--rx', '0deg'); });
    };
    bind($('#shield'), $('.shield__tilt'), 22);
    bind($('#poster'), $('.poster__card'), 9);
    $$('.gcard').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Botón flotante y globo ---------- */
  function initFloat() {
    const tip = $('#waTip');
    if (!tip || !WHATSAPP_NUMBER || reduce) return;
    setTimeout(() => { tip.classList.add('is-on'); setTimeout(() => tip.classList.remove('is-on'), 5000); }, 6000);
  }

  /* ---------- Bucle principal ---------- */
  const tilt = { rx: 0, ry: 0, trx: 0, try_: 0, mx: 0.5, my: 0.5 };
  function initLoop() {
    if (reduce) {
      const bar = $('.progress i');
      const upd = () => { const h = document.documentElement.scrollHeight - window.innerHeight; if (bar) bar.style.transform = `scaleX(${h > 0 ? window.scrollY / h : 0})`; };
      window.addEventListener('scroll', upd, { passive: true }); upd();
      return;
    }
    const bar = $('.progress i'), gear = $('.gearprog'), tambor = $('#tambor');
    const heroVisual = $('#heroVisual'), heroCopy = $('#heroCopy'), wm = $('#wm'), shieldTilt = $('.shield__tilt'), shieldBox = $('#shield');
    window.addEventListener('pointermove', (e) => { tilt.mx = e.clientX / window.innerWidth; tilt.my = e.clientY / window.innerHeight; }, { passive: true });
    let lastY = window.scrollY, vel = 0;
    function frame() {
      const y = window.scrollY, vh = window.innerHeight;
      /* lecturas */
      const stepsRect = steps.box && steps.update ? steps.box.getBoundingClientRect() : null;
      const wmRect = wm ? wm.getBoundingClientRect() : null;
      const skyRect = sky.box ? sky.box.getBoundingClientRect() : null;
      const shRect = shieldBox ? shieldBox.getBoundingClientRect() : null;
      const docH = document.documentElement.scrollHeight - vh;
      /* velocidad de scroll */
      vel += (Math.min(Math.abs(y - lastY) / 50, 1) - vel) * 0.08; lastY = y;
      /* escrituras */
      if (bar) bar.style.transform = `scaleX(${docH > 0 ? (y / docH).toFixed(4) : 0})`;
      if (gear) gear.style.transform = `rotate(${(y * 0.25).toFixed(1)}deg)`;
      if (band.el) {
        band.el.style.setProperty('--v', vel.toFixed(3));
        const rate = 1 + vel * 5;
        band.anims.forEach((a) => { a.playbackRate = a === band.anims[1] ? -rate * -1 : rate; });
      }
      /* hero: salida y tilt del Tambor */
      const hp = clamp(y / vh);
      if (y < vh * 1.3) {
        if (heroVisual) { heroVisual.style.transform = `scale(${(1 + 0.35 * hp).toFixed(3)}) rotate(${(hp * 14).toFixed(2)}deg)`; heroVisual.style.opacity = (1 - hp * 1.1).toFixed(3); }
        if (heroCopy) heroCopy.style.transform = `translateY(${(-y * 0.4).toFixed(1)}px)`;
        if (finePointer) { tilt.trx = -(tilt.my - 0.5) * 16; tilt.try_ = (tilt.mx - 0.5) * 16; }
        else { tilt.trx = 6 - hp * 14; tilt.try_ = Math.sin(y / 170) * 8; }
        tilt.rx = lerp(tilt.rx, tilt.trx, 0.08); tilt.ry = lerp(tilt.ry, tilt.try_, 0.08);
        if (tambor) { tambor.style.setProperty('--rx', tilt.rx.toFixed(2) + 'deg'); tambor.style.setProperty('--ry', tilt.ry.toFixed(2) + 'deg'); }
      }
      /* pines */
      for (let i = 0; i < pins.length; i++) {
        const p = pins[i];
        const span = Math.max(1, p.h - vh);
        const raw = clamp((y - p.top) / span);
        let d = raw - p.ps;
        p.ps = Math.abs(d) < 0.0006 ? raw : p.ps + d * 0.09;
        const v = +p.ps.toFixed(4);
        if (v !== p.last) {
          p.last = v;
          p.el.style.setProperty('--p', v);
          if (p.upd) p.upd(v);
        }
      }
      if (stepsRect && stepsRect.top < vh * 1.2 && stepsRect.bottom > -vh * 0.2) steps.update(stepsRect);
      if (wm && wmRect) wm.style.setProperty('--pw', clamp((vh - wmRect.top) / (vh * 0.65)).toFixed(3));
      if (skyRect && skyRect.bottom > 0 && skyRect.top < vh) {
        const t = clamp((skyRect.top + skyRect.height / 2 - vh / 2) / vh, -1, 1);
        sky.layers.forEach((l) => { l.el.style.transform = `translateX(${(-t * l.amp).toFixed(1)}px)`; });
      }
      if (shRect && shieldTilt && shRect.bottom > 0 && shRect.top < vh) {
        shieldTilt.style.setProperty('--sc', (clamp((shRect.top + shRect.height / 2 - vh / 2) / vh, -1, 1) * -18).toFixed(1) + 'deg');
      }
      if (cursor.el) {
        cursor.x = lerp(cursor.x, cursor.tx, 0.2); cursor.y = lerp(cursor.y, cursor.ty, 0.2);
        cursor.el.style.transform = `translate(${cursor.x.toFixed(1)}px, ${cursor.y.toFixed(1)}px)`;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Arranque ---------- */
  function init() {
    initWA();
    buildTambor();
    initDraw();
    initHeader();
    initCursor();
    initBand();
    initPins();
    initSteps();
    initSky();
    initCoverage();
    initForm();
    initTilts();
    initFloat();
    initReveal();
    initParticles();
    initRotator();
    initLoop();
    initLoader();

    const remeasure = () => { measure(); if (steps.layout) steps.layout(); };
    window.addEventListener('resize', remeasure);
    window.addEventListener('load', remeasure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    setTimeout(remeasure, 1200);
    setTimeout(remeasure, 3500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
