(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Where the visitor came from (?ref=x, ?utm_source=youtube), passed on to Play so installs can be told apart. Nothing is stored.
  const q = new URLSearchParams(location.search);
  const from = (q.get('ref') || q.get('utm_source') || '').replace(/[^\w.-]/g, '').slice(0, 32);
  // Google Analytics loads only after the visitor says yes. The answer is remembered in localStorage.
  const GA = 'G-8W67Y3DWL5', live = location.hostname === 'reverie.mhdlabs.eu';
  let counting = false;
  const track = (name, data = {}) => { if (counting) window.gtag('event', name, data); };
  const count = () => {
    if (counting || !live) return;
    counting = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA, { allow_google_signals: false, allow_ad_personalization_signals: false, ...(from ? { campaign_source: from, campaign_medium: q.get('utm_medium') || 'social', campaign_name: q.get('utm_campaign') || 'site' } : {}) });
    document.head.append(Object.assign(document.createElement('script'), { async: true, src: 'https://www.googletagmanager.com/gtag/js?id=' + GA }));
  };
  const ask = $('.ask'), saved = (() => { try { return localStorage.getItem('count'); } catch { return null; } })();
  const answer = (yes) => {
    const had = counting;
    try { localStorage.setItem('count', yes ? 'yes' : 'no'); } catch {}
    ask.hidden = true;
    if (yes) count(); else if (had) location.reload();
  };
  $('[data-yes]').addEventListener('click', () => answer(true));
  $('[data-no]').addEventListener('click', () => answer(false));
  $('[data-ask]').addEventListener('click', () => { ask.hidden = false; });
  if (saved === 'yes') count(); else if (saved !== 'no') setTimeout(() => { ask.hidden = false; }, 3500);
  $$('[data-store=play]').forEach((a) => { a.href += '&referrer=' + encodeURIComponent('utm_source=' + (from || 'site') + '&utm_medium=reverie-site'); });
  $$('[data-store]').forEach((a) => a.addEventListener('click', () => track('get_app', { store: a.dataset.store })));

  // The app's own finishes: room colour from the films, the rest from the app's theme.
  const LOOKS = {
    tangerine: { room: '#F26A1B', ink: false, bright: true, accent: '#FFE14D', text: '#FFF3E8', dim: '#B7957C', idle: '#4A1F06' },
    butter: { room: '#EBD98E', ink: true, bright: true, accent: '#2F5BFF', text: '#FFF7DC', dim: '#ADA27A', idle: '#7A6A30' },
    cobalt: { room: '#1C3FC4', ink: false, bright: false, accent: '#FF7A1A', text: '#EEF2FF', dim: '#8E9AD0', idle: '#C9D3FF' },
    sakura: { room: '#E9AFC0', ink: true, bright: true, accent: '#C2185B', text: '#FFF0F2', dim: '#B8929A', idle: '#8A5560' },
    lagoon: { room: '#146069', ink: false, bright: false, accent: '#FF8C6B', text: '#E4FAF7', dim: '#7FB0AC', idle: '#A8D6D2' },
    cherry: { room: '#AE1722', ink: false, bright: false, accent: '#FFD9A0', text: '#FFF1E6', dim: '#B89A92', idle: '#F3CFC4' },
    mint: { room: '#9FD6C0', ink: true, bright: true, accent: '#FF5E57', text: '#EAFBF2', dim: '#8FB3A4', idle: '#557A6B' },
    vapor: { room: '#B9A6E6', ink: true, bright: true, accent: '#FF3D94', text: '#F6EEFF', dim: '#A99BC4', idle: '#6E6292' },
    smoke: { room: '#5A6069', ink: false, bright: false, accent: '#3DE0FF', text: '#EAF7FF', dim: '#8EA0AE', idle: '#C3C9D0' },
    espresso: { room: '#3E2920', ink: false, bright: false, accent: '#E0A458', text: '#FBEBDA', dim: '#A68A70', idle: '#C9A98C' },
    field: { room: '#545836', ink: false, bright: false, accent: '#FFB000', text: '#EFEAD0', dim: '#9C9A7C', idle: '#B3B095' },
    midnight: { room: '#16264E', ink: false, bright: false, accent: '#7CC8FF', text: '#EAF2FF', dim: '#8D99B5', idle: '#8D99B5' },
    phosphor: { room: '#101511', ink: false, bright: false, accent: '#4DFF88', text: '#C9FFD9', dim: '#5E8E6B', idle: '#6FA07D' },
    bone: { room: '#DCCFBC', ink: true, bright: true, accent: '#F04A2A', text: '#F3EBDD', dim: '#A39A8A', idle: '#7A7060' },
    silver: { room: '#DDD8CE', ink: true, bright: true, accent: '#FF5A1F', text: '#F2F2F2', dim: '#9A9A9A', idle: '#6D6E70' },
    graphite: { room: '#2A2B2F', ink: false, bright: false, accent: '#FF5A1F', text: '#F2F2F2', dim: '#9A9A9A', idle: '#8E8F92' }
  };
  const WAVE = [66, 30, 28, 68, 26, 58, 56, 28, 28, 32, 54, 32, 44, 30, 70, 28, 44, 50, 26, 32, 42, 60, 56, 44, 68, 36, 72, 62, 24, 60, 22, 56, 16, 36, 40, 20, 34, 36, 48, 24, 14, 16, 14, 28, 34, 32, 70, 28, 38, 44, 48, 52, 42, 22, 22, 32];

  const TAU = Math.PI * 2, rad = (d) => d * Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const MONO = "ui-monospace, 'SF Mono', 'Geist Mono', Menlo, monospace";
  const layer = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };

  /* ---- the wheel, drawn the way the app draws it (sizes are the app's points: a 278 pt disc) ---- */
  const METAL = { true: ['#ECEDED', '#B5B6B8', '#F4F5F5', '#AAABAD', '#ECEDED', '#B1B2B4', '#F4F5F5', '#A9AAAC', '#ECEDED'], false: ['#6A6C70', '#44464A', '#76787C', '#3F4145', '#6A6C70', '#43454A', '#76787C', '#3E4044', '#6A6C70'] };
  const HUB = { true: ['#D8D9DA', '#B4B5B7', '#E6E7E8', '#B0B1B3', '#D8D9DA'], false: ['#5E6064', '#3C3E42', '#686A6E', '#393B3F', '#5E6064'] };
  const cone = (x, colors, a) => { const g = x.createConicGradient(rad(a), 0, 0); colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c)); return g; };
  const disc = (x, r) => { x.beginPath(); x.arc(0, 0, r, 0, TAU); };
  const rings = (x, R, gap) => { x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 0.8; for (let r = 3; r < R; r += gap) { disc(x, r); x.stroke(); } };
  const engrave = (x, text, r, size, colors) => {
    const chars = [...text];
    x.font = `500 ${size}px ${MONO}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    colors.forEach(([c, dy]) => { x.fillStyle = c; chars.forEach((ch, i) => { x.save(); x.translate(0, dy); x.rotate(i / chars.length * TAU); x.fillText(ch, 0, -r); x.restore(); }); });
  };
  function wheelLayers(look, n) {
    const b = look.bright, k = n / 278, make = (fn) => { const c = layer(n), x = c.getContext('2d'); x.scale(k, k); x.translate(139, 139); fn(x); return c; };
    return {
      metal: make((x) => { disc(x, 139); x.clip(); x.fillStyle = cone(x, METAL[b], 8); x.fillRect(-139, -139, 278, 278); rings(x, 139, 2.5); }),
      marks: make((x) => {
        const lo = b ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.18)';
        for (const [c, dy] of [[lo, 0.8], ['rgba(40,42,45,.35)', 0]]) {
          x.strokeStyle = c; x.lineWidth = 1; x.beginPath();
          for (let i = 0; i < 72; i++) { const a = rad(i * 5), r0 = i % 6 ? 125 : 121; x.moveTo(r0 * Math.sin(a), dy - r0 * Math.cos(a)); x.lineTo(130 * Math.sin(a), dy - 130 * Math.cos(a)); }
          x.stroke();
        }
        const hi = b ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.18)', ink = (o) => (b ? `rgba(45,47,50,${o})` : `rgba(21,22,24,${o + 0.2})`);
        engrave(x, 'REVERIE · MOTORISED REEL · 33⅓ · TEMPO · PITCH · REVERB · MADE TO BE TOUCHED · ', 111, 9.5, [[hi, 0.7], [ink(0.5), 0]]);
        engrave(x, 'SIDE A · TAPE · 48K · 24B · ', 52, 7.5, [[hi, 0.7], [ink(0.42), 0]]);
        x.fillStyle = look.accent; x.beginPath(); x.roundRect(-1.5, -133, 3, 11, 1.5); x.fill();
      }),
      sheen: make((x) => { const w = 'rgba(255,255,255,.22)', d = 'rgba(0,0,0,.05)'; disc(x, 139); x.fillStyle = cone(x, [w, d, w, d, w, d, w, d, w], 8); x.fill(); }),
      hub: make((x) => { disc(x, 30); x.save(); x.clip(); x.fillStyle = cone(x, HUB[b], 0); x.fillRect(-30, -30, 60, 60); rings(x, 30, 2); x.restore(); const g = x.createLinearGradient(0, -30, 0, 30); g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(255,255,255,.8)'); x.strokeStyle = g; x.lineWidth = 1; disc(x, 29.5); x.stroke(); })
    };
  }

  function deck(el) {
    const wheel = $('.wheel', el), display = $('.display', el), grab = $('.grab', el), screen = $('.screen', el), back = $('.backdrop', el), pin = $('.pin', el);
    const keys = $$('[data-mode]', el);
    let look = LOOKS.silver, dirty = true;

    // Same feel as the app: 24°/s motor, 1.8 s of song per turn, a 270° ring.
    const SPIN = rad(24), SCRATCH = 1.8, FRICTION = 4, MIN_COAST = rad(45);
    const DIALS = {
      tempo: { min: 0.5, max: 1.5, step: 0.01, nudge: 0.05, perTurn: 0.5, tag: 'TMP', fmt: (v) => '×' + v.toFixed(2) },
      pitch: { min: -12, max: 12, step: 1, nudge: 1, perTurn: 12, tag: 'PIT', fmt: (v) => { const n = Math.round(v); return (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n) + 'st'; } },
      reverb: { min: 0, max: 100, step: 1, nudge: 5, perTurn: 100, tag: 'REV', fmt: (v) => (v < 0.5 ? 'OFF' : Math.round(v) + '%') }
    };
    const val = { tempo: 1, pitch: 0, reverb: 0 };
    const st = { pos: 0, r: 0, finger: 0, vel: 0, coast: 0, moved: 0, rot: 0, mode: null, drag: false, playing: !still, last: 0, lastT: 0, prev: 0, tween: null };
    const len = () => +el.dataset.duration;
    const clock = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s) % 60).padStart(2, '0');
    const norm = (m) => (val[m] - DIALS[m].min) / (DIALS[m].max - DIALS[m].min);
    const sync = () => {
      dirty = true;
      keys.forEach((k) => k.setAttribute('aria-pressed', String(st.mode === k.dataset.mode)));
      $$('.lit', screen).forEach((l) => l.classList.toggle('on', l.dataset.lit === 'play' ? st.playing : l.dataset.lit === st.mode));
      const f = st.mode ? norm(st.mode) : st.pos;
      grab.setAttribute('aria-valuenow', String(Math.round(f * 100)));
      grab.setAttribute('aria-valuetext', st.mode ? `${st.mode} ${DIALS[st.mode].fmt(val[st.mode])}` : `${clock(st.pos * len())} of ${clock(len())}`);
    };

    const steps = $$('.step', el);
    const STORY = [
      { look: 'silver', mode: null, set: [1, 0, 0] },
      { look: 'silver', mode: null, set: [1, 0, 0] },
      { look: 'silver', mode: 'tempo', set: [0.85, 0, 0] },
      { look: 'silver', mode: 'pitch', set: [0.85, -2, 0] },
      { look: 'silver', mode: 'reverb', set: [0.85, -2, 45] },
      { look: null, mode: null, set: [0.85, -2, 45] }
    ];
    let step = 0;

    /* ---- finishes ---- */
    const sw = $('.swatches', el), label = $('.finish-name', el);
    const title = (k) => k[0].toUpperCase() + k.slice(1);
    let picked = 'cobalt';
    for (const [k, l] of Object.entries(LOOKS)) {
      const b = document.createElement('button');
      b.dataset.look = k; b.setAttribute('aria-label', title(k)); b.style.setProperty('--c', l.room);
      b.addEventListener('click', () => { choose(k); track('finish', { finish: k }); });
      sw.append(b);
    }

    /* ---- moving between steps: the deck stays put and only the words change. Colour comes in once, with the finishes ---- */
    const skins = {};
    function skin(k) {
      if (skins[k]) return skins[k];
      const s = skins[k] = { ready: false, body: $(`.skin[data-look=${k}]`, screen), room: $(`[data-room=${k}]`, back), layers: null };
      if (!s.body) {
        s.body = document.createElement('div'); s.body.className = 'skin';
        const img = Object.assign(new Image(), { alt: '', src: `/deck/${k}.webp` });
        s.body.append(img, ...Object.keys(DIALS).concat('play').map((m) => { const l = document.createElement('i'); l.className = 'lit'; l.dataset.lit = m; return l; }));
        display.before(s.body);
        s.room = document.createElement('i'); s.room.style.setProperty('--c', LOOKS[k].room); s.room.classList.toggle('pale', LOOKS[k].ink); back.append(s.room);
        s.body.style.visibility = s.room.style.visibility = 'hidden';
      }
      $$('.lit', s.body).forEach((l) => { l.style.backgroundImage = `url(/deck/${k}-keys.webp)`; });
      const keysImg = Object.assign(new Image(), { src: `/deck/${k}-keys.webp` });
      Promise.allSettled([$('img', s.body).decode(), keysImg.decode()]).then(() => { if (wheel.width) metal(s, k); s.ready = true; });
      sync();
      return s;
    }
    const lookAt = (n) => STORY[n].look || picked;
    const ink = (n, k) => { if (n.dataset.ink === k) return; n.dataset.ink = k; const d = LOOKS[k].ink; n.style.setProperty('--on', d ? '#161616' : '#fff'); n.style.setProperty('--soft', d ? 'rgba(22,22,22,.76)' : 'rgba(255,255,255,.84)'); };
    // `at` moves towards `step`; a new finish picked on the last step fades in over the old one.
    let at = 0, swap = null, mix = { a: 'silver', b: null, t: 0 }, shown = '';
    const measure = () => { shown = ''; dirty = true; };
    function move(dt) {
      if (still) { at = step; swap = null; }
      if (swap && step !== STORY.length - 1) swap = null;
      if (swap) { if (skin(swap.to).ready) swap.t += dt / 0.2; if (swap.t >= 1) swap = null; }
      if (at !== step) {
        const dir = Math.sign(step - at), next = dir > 0 ? Math.floor(at) + 1 : Math.ceil(at) - 1;
        if (skin(lookAt(next)).ready) { at += dir * dt / 0.6 * Math.max(1, Math.abs(step - at) * 1.5); if ((step - at) * dir <= 0) at = step; }
      }
      const i = Math.floor(at), raw = swap ? swap.t : at - i, t = raw * raw * (3 - 2 * raw);
      const a = swap ? swap.from : lookAt(i), b = swap ? swap.to : raw ? lookAt(i + 1) : null;
      const key = [i, t, a, b].join();
      if (key === shown) return;
      shown = key; dirty = true;
      mix = { a, b: b === a ? null : b, t };
      for (const [k, m] of Object.entries(skins)) {
        const top = k === mix.b;
        for (const n of [m.room, m.body]) {
          n.style.visibility = k === a || top ? 'visible' : 'hidden'; n.style.zIndex = top ? 0 : -1; n.style.opacity = top ? t : 1;
        }
      }
      // The old words are gone before the new ones arrive, so the two never overlap.
      steps.forEach((n, m) => {
        const old = m === i, fresh = !swap && raw > 0 && m === i + 1, o = swap ? +old : old ? clamp(1 - raw / 0.42, 0, 1) : fresh ? clamp((raw - 0.5) / 0.5, 0, 1) : 0;
        n.style.visibility = o ? 'visible' : 'hidden'; n.style.opacity = o;
        n.style.transform = o < 1 ? `translateY(${(old ? -8 : 10) * (1 - o)}px)` : 'none';
        ink(n, swap && old ? (t > 0.5 ? b : a) : lookAt(m));
      });
      const now = t > 0.5 && b ? b : a;
      ink($('.bar', el), now);
      $('meta[name=theme-color]').content = LOOKS[now].room;
    }
    function choose(k) {
      const was = picked;
      picked = k; label.textContent = title(k);
      $$('button', sw).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.look === k)));
      skin(k);
      if (was !== k && at === STORY.length - 1) swap = { from: swap && swap.t < 0.5 ? swap.from : was, to: k, t: 0 };
    }

    /* ---- turning ---- */
    const angleAt = (e) => { const r = grab.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
    const turn = (d, dt, smooth) => {
      st.tween = null; dirty = true;
      if (st.mode) {
        const D = DIALS[st.mode], next = val[st.mode] + d / TAU * D.perTurn, was = Math.round(val[st.mode] / D.nudge);
        val[st.mode] = clamp(next, D.min, D.max);
        if (Math.round(val[st.mode] / D.nudge) !== was) navigator.vibrate?.(4);
        sync();
        if (val[st.mode] !== next) return false;
        st.rot += d;
        return true;
      }
      st.rot += d;
      const rps = d / TAU / dt, perTurn = Math.min(SCRATCH * Math.max(1, Math.abs(rps)), Math.max(SCRATCH, len() * 0.25)), inst = clamp(rps * perTurn, -12, 12);
      st.finger = smooth ? st.finger * 0.4 + inst * 0.6 : inst;
      return true;
    };
    grab.addEventListener('pointerdown', (e) => { st.drag = true; st.coast = st.vel = st.finger = 0; st.last = angleAt(e); st.lastT = st.moved = performance.now(); grab.setPointerCapture(e.pointerId); dirty = true; });
    grab.addEventListener('pointermove', (e) => {
      if (!st.drag) return;
      const a = angleAt(e), now = performance.now(), dt = Math.max(1, now - st.lastT) / 1000;
      let d = a - st.last;
      if (d > Math.PI) d -= TAU;
      if (d < -Math.PI) d += TAU;
      st.last = a; st.lastT = st.moved = now; st.vel = st.vel * 0.5 + d / dt * 0.5;
      turn(d, dt, true);
    });
    const release = () => {
      if (!st.drag) return;
      st.drag = false; st.coast = performance.now() - st.moved < 50 && Math.abs(st.vel) > MIN_COAST * 3 ? clamp(st.vel, -26, 26) : 0; sync();
    };
    grab.addEventListener('pointerup', release);
    grab.addEventListener('pointercancel', release);
    const seek = (p) => { st.pos = clamp(p, 0, 0.999); sync(); };
    grab.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      if (st.mode) { const D = DIALS[st.mode]; st.tween = null; val[st.mode] = clamp(val[st.mode] + d * D.nudge, D.min, D.max); sync(); } else seek(st.pos + d * 2 / len());
    });

    keys.forEach((k) => k.addEventListener('click', () => { st.mode = st.mode === k.dataset.mode ? null : k.dataset.mode; st.coast = 0; sync(); }));

    /* ---- the story: scrolling turns the wheel, and each step sets the deck ---- */
    let lastY = scrollY, placed = false;
    const place = () => {
      const r = el.getBoundingClientRect(), span = el.offsetHeight - pin.offsetHeight, p = clamp(-r.top / span, 0, 1), n = Math.round(p * (STORY.length - 1)), dy = scrollY - lastY;
      lastY = scrollY;
      if (!st.drag && !still && r.bottom > 0 && placed) { st.rot += dy * 0.0034; st.pos = clamp(st.pos + dy * 0.00012, 0, 0.999); dirty = true; }
      if (n === step && placed) return;
      placed = true; step = n;
      steps.forEach((s, i) => { s.inert = i !== n; });
      const { mode, set: [tempo, pitch, reverb] } = STORY[n];
      st.mode = mode; st.coast = 0;
      st.tween = { from: { ...val }, to: { tempo, pitch, reverb }, t: performance.now() + 180 };
      skin(lookAt(n)); sync();
    };
    addEventListener('scroll', place, { passive: true });
    addEventListener('resize', () => { measure(); place(); });

    /* ---- drawing, in the capture's own pixels (1320 wide) ---- */
    const fit = (c) => { const w = c.clientWidth, h = c.clientHeight, d = Math.min(3, devicePixelRatio || 1); c.width = Math.round(w * d); c.height = Math.round(h * d); Object.values(skins).forEach((s) => { s.layers = null; }); measure(); };
    const ro = new ResizeObserver((es) => es.forEach((e) => fit(e.target)));
    ro.observe(wheel); ro.observe(display);
    document.fonts?.ready.then(() => { Object.values(skins).forEach((s) => { s.layers = null; }); dirty = true; });

    // While one finish fades into another, both are drawn and blended the same way.
    const spare = document.createElement('canvas');
    function paint(c, draw) {
      const x = c.getContext('2d'), one = (g, name) => { look = LOOKS[name]; g.save(); draw(skin(name), name, g); g.restore(); };
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
      one(x, mix.a);
      if (!mix.b || !mix.t) return;
      spare.width = c.width; spare.height = c.height;
      one(spare.getContext('2d'), mix.b);
      x.save(); x.globalAlpha = mix.t; x.drawImage(spare, 0, 0); x.restore();
    }
    // Built before a finish is needed, so the first change to it doesn't stutter.
    function metal(s, name) { return (s.layers ||= wheelLayers(LOOKS[name], Math.round(834 * wheel.width / 1122 * 1.0745))); }
    function drawWheel(s, name, x) {
      const n = wheel.width, k = n / 1122 * 1.0745;
      if (!n) return;
      const layers = metal(s, name);
      x.setTransform(k, 0, 0, k, n / 2, n / 2); x.lineCap = 'round';
      const on = !!st.mode, f = clamp(on ? norm(st.mode) : st.pos, 0, 1);
      if (f > 0) {
        const arc = (dy = 0) => { x.beginPath(); x.arc(0, dy, 474, rad(135), rad(135 + 270 * f)); x.stroke(); };
        if (on) { x.save(); x.shadowColor = look.accent; x.shadowBlur = 26 * k; x.globalAlpha = 0.6; x.strokeStyle = look.accent; x.lineWidth = 13; arc(); x.restore(); }
        x.strokeStyle = on ? look.accent : look.idle; x.lineWidth = 13.2; arc();
        x.strokeStyle = `rgba(255,255,255,${on ? 0.35 : 0.22})`; x.lineWidth = 4; arc(-2);
      }
      const put = (c, a) => { x.save(); x.rotate(a); x.drawImage(c, -417, -417, 834, 834); x.restore(); };
      put(layers.metal, 0); put(layers.marks, st.rot);
      x.globalCompositeOperation = 'soft-light'; put(layers.sheen, 0); x.globalCompositeOperation = 'source-over';
      put(layers.hub, st.rot);
      x.fillStyle = on ? look.accent : st.playing ? '#F2F2F2' : '#555658';
      if (on) { x.shadowColor = look.accent; x.shadowBlur = 15 * k; }
      disc(x, 15); x.fill(); x.shadowBlur = 0;
      const g = x.createLinearGradient(0, -417, 0, 417); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)');
      x.strokeStyle = g; x.lineWidth = 3; disc(x, 416); x.stroke();
    }
    function drawDisplay(s, name, x) {
      const k = display.width / 1320;
      if (!k) return;
      x.setTransform(k, 0, 0, k, 0, 0);
      x.font = `500 33px ${MONO}`; x.textBaseline = 'middle';
      const scrub = st.drag || st.coast;
      const say = scrub ? (st.mode ? 'ADJUST ' + st.mode.toUpperCase() : 'SCRUB') : st.playing ? 'PLAYING' : 'PAUSED';
      const icon = !scrub;
      x.fillStyle = look.dim;
      if (icon && st.playing) { x.beginPath(); x.moveTo(91, 239); x.lineTo(109, 248); x.lineTo(91, 257); x.fill(); }
      if (icon && !st.playing) { x.fillRect(91, 238, 6, 20); x.fillRect(102, 238, 6, 20); }
      x.textAlign = 'left'; x.fillText(say, icon ? 131 : 91, 249);
      x.fillStyle = '#3B3B3B'; x.fillText('SHF', 770, 249); x.fillText('RPT', 857, 249);
      x.fillStyle = look.dim; x.textAlign = 'right'; x.fillText(`${clock(st.pos * len())} / ${clock(len())}`, 1229, 249);
      const step = 1140 / WAVE.length;
      WAVE.forEach((h, i) => { x.fillStyle = i / WAVE.length < st.pos ? look.text : '#3B3B3B'; x.beginPath(); x.roundRect(90 + i * step, 554 - h / 2, step - 5.6, h, 3); x.fill(); });
      x.textAlign = 'left';
      ['tempo', 'pitch', 'reverb'].forEach((m, i) => {
        const a = 90 + i * 384;
        if (st.mode === m) { x.fillStyle = look.accent; x.globalAlpha = 0.16; x.beginPath(); x.roundRect(a, 650, 372, 51, 9); x.fill(); x.globalAlpha = 1; x.shadowColor = look.accent; x.shadowBlur = 12 * k; }
        x.fillStyle = st.mode === m ? look.accent : '#BDBDBD';
        x.fillText(`${DIALS[m].tag} ${DIALS[m].fmt(val[m])}`, a + 15, 676); x.shadowBlur = 0;
      });
    }

    let shownPos = -1, seen = true;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(el);
    const frame = (t) => {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - st.prev) / 1000 || 0); st.prev = t;
      if (st.tween) {
        const u = clamp((t - st.tween.t) / 1100, 0, 1), e = u * u * (3 - 2 * u), was = st.mode && norm(st.mode);
        for (const m in val) val[m] = st.tween.from[m] + (st.tween.to[m] - st.tween.from[m]) * e;
        if (st.mode) st.rot += (norm(st.mode) - was) * TAU;
        dirty = true;
        if (u === 1) { st.tween = null; sync(); }
      }
      let scratch = false;
      const ease = () => { const goal = st.playing ? val.tempo : 0; st.r += (goal - st.r) * Math.min(1, dt * 9); if (!st.playing && Math.abs(st.r) < 0.002) st.r = 0; };
      if (st.drag) {
        if (performance.now() - st.moved > 40) { st.finger *= Math.exp(-dt * 30); st.vel *= Math.exp(-dt * 30); }
        if (st.mode) ease(); else { st.r = st.finger; scratch = true; }
      } else if (st.coast) {
        st.coast *= Math.exp(-FRICTION * dt);
        const moved = turn(st.coast * dt, dt || 0.016, false);
        if (st.mode) ease(); else { st.r = st.finger; scratch = true; }
        if (Math.abs(st.coast) < MIN_COAST || !moved) { st.coast = 0; dirty = true; }
      } else { ease(); if (st.playing) { st.rot += SPIN * val.tempo * dt; } }
      st.pos = (((st.pos + st.r * dt / len()) % 1) + 1) % 1;
      move(seen ? dt : 9);
      if (!seen) return;
      if (dirty || st.playing || scratch || st.pos !== shownPos) { paint(wheel, drawWheel); paint(display, drawDisplay); shownPos = st.pos; dirty = false; }

    };
    requestAnimationFrame(frame);

    if (LOOKS[q.get('look')]) picked = q.get('look');
    skin('silver'); choose(picked); measure(); place();
    // The rest of the story's finishes, so none of them has to load late.
    addEventListener('load', () => STORY.forEach((s, n) => skin(lookAt(n))));
  }
  deck($('.story'));

  $$('.device').forEach((d) => {
    const parts = [$('.frame', d), $('.screen img.on', d) || $('.screen img', d)];
    const here = (i) => new Promise((ok) => { if (i.complete && i.naturalWidth) ok(); else { i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); } }).then(() => i.decode().catch(() => {}));
    Promise.all(parts.map(here)).then(() => requestAnimationFrame(() => d.classList.add('ready')));
  });

  /* ---- theme packs: they take turns until someone picks one ---- */
  function packs(el) {
    const names = $$('[data-pack]', el), abouts = $$('.about', el), shots = $$('.screen img', el), glows = $$('.glow i', el);
    // Alternates between the packs and works through every colour.
    const TOUR = [['clear', 'grape'], ['null', 'black'], ['clear', 'jungle'], ['null', 'white'], ['clear', 'berry'], ['null', 'black'], ['clear', 'smoke'], ['null', 'white']];
    const last = { clear: 'grape', null: 'black' };
    let turn = 0, shown = 'grape', lit = 0;
    async function show(pack, skin) {
      last[pack] = skin; shown = skin;
      const img = shots.find((i) => i.dataset.skin === skin);
      img.loading = 'eager';
      await img.decode().catch(() => {});
      if (shown !== skin) return;
      names.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pack === pack)));
      abouts.forEach((a) => {
        const on = a.dataset.about === pack;
        a.classList.toggle('on', on);
        if (on) $$('button', a).forEach((b) => { const me = b.dataset.skin === skin; b.setAttribute('aria-pressed', String(me)); if (me) $('span', a).textContent = b.ariaLabel || b.getAttribute('aria-label'); });
      });
      shots.forEach((i) => { i.classList.toggle('on', i === img); i.ariaHidden = String(i !== img); });
      lit = 1 - lit;
      glows[lit].style.setProperty('--c', img.dataset.glow);
      glows.forEach((g, i) => g.classList.toggle('on', i === lit));
    }
    const pick = (pack, skin) => { el.classList.remove('auto'); show(pack, skin); track('pack', { pack, colour: skin }); };
    names.forEach((b) => b.addEventListener('click', () => pick(b.dataset.pack, last[b.dataset.pack])));
    abouts.forEach((a) => $$('button', a).forEach((b) => b.addEventListener('click', () => pick(a.dataset.about, b.dataset.skin))));
    if (still) return;
    el.classList.add('auto');
    // The filling line is the timer, so it stops while the section is out of view.
    el.addEventListener('animationend', (e) => { if (e.animationName === 'fill' && el.classList.contains('auto')) { turn = (turn + 1) % TOUR.length; show(...TOUR[turn]); } });
    new IntersectionObserver(([e]) => {
      el.classList.toggle('run', e.isIntersecting);
      if (e.isIntersecting) shots.forEach((i) => { i.loading = 'eager'; });
    }, { threshold: 0.35 }).observe(el);
  }
  packs($('.packs'));

  // Quiet entrances for what follows.
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rise').forEach((n) => (still ? n.classList.add('in') : io.observe(n)));
})();
