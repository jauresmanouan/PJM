// Outils communs aux films « Pour la Joie de Marie » : chaque image est une fonction pure du temps t (secondes).
// Une page de film charge ce fichier, déclare ses scènes avec scene()/sceneV(), et render.js appelle seek(t).
const CFG = window.PJM, HK = CFG.hook, DUR = CFG.duree, KV = CFG.vitesseVoix; // annee.json (+ film.json du film), injecté par render.js
const W = CFG.largeur || 1920, H = CFG.hauteur || 1080;
const C = { bleu: '#0A71B8', jaune: '#F39200', nuit: '#05213d', nuit2: '#020d1c', blanc: '#ffffff', ciel: '#1d8ad6' };
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
cv.width = W; cv.height = H;
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const buf = mk(), bg = buf.getContext('2d');
const tmp = mk(), tg = tmp.getContext('2d');

// ---------- maths ----------
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const p = (t, a, b) => cl((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const eOut = x => 1 - Math.pow(1 - x, 3);
const eIn = x => x * x * x;
const eIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eExpo = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const eInExpo = x => x <= 0 ? 0 : Math.pow(2, 10 * x - 10);
const eBack = x => { const c = 1.9, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// entrée (0→1, expo) et sortie (0→1, accélérée) d'un élément
function io(t, a, b, din = .7, dout = .35) { return { i: eExpo(p(t, a, a + din)), o: eInExpo(p(t, b - dout, b)) }; }

// ---------- texte ----------
function font(g, o) { g.font = `${o.w || 900} ${o.size || 100}px Chiffres, Raleway`; g.letterSpacing = (o.ls || 0) + 'px'; }
function txt(g, s, x, y, o = {}) {
  const a = o.a ?? 1; if (a <= .002) return;
  const ga = g.globalAlpha;
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(o.sx ?? o.sc ?? 1, o.sy ?? o.sc ?? 1);
  font(g, o); g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'middle';
  if (o.blur > .3) g.filter = `blur(${o.blur}px)`;
  if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = o.shadowBlur || 40; }
  const sm = o.smear || 0, smy = o.smearY || 0, n = (Math.abs(sm) + Math.abs(smy)) > 2 ? 7 : 1;
  for (let i = n - 1; i >= 0; i--) {
    const k = n > 1 ? i / (n - 1) : 0;
    g.globalAlpha = ga * a * (i === 0 ? 1 : .22 * (1 - k * .8));
    if (o.stroke) { g.strokeStyle = o.color || '#fff'; g.lineWidth = o.stroke; g.strokeText(s, -sm * k, -smy * k); }
    else { g.fillStyle = o.color || '#fff'; g.fillText(s, -sm * k, -smy * k); }
  }
  g.restore();
}
function width(g, s, o) { g.save(); font(g, o); const w = g.measureText(s).width; g.restore(); return w; }
// révélation lettre par lettre : chaque lettre monte, se défloute et s'éclaire
function letters(g, s, x, y, o, t, t0, st = .03, d = .7, dy = 80, blur = 22) {
  g.save(); font(g, o);
  const tot = g.measureText(s).width, x0 = o.align === 'left' ? x : o.align === 'right' ? x - tot : x - tot / 2;
  const xs = [...s].map((_, i) => g.measureText(s.slice(0, i)).width);
  g.restore();
  [...s].forEach((ch, i) => {
    if (ch === ' ') return;
    const k = eExpo(p(t, t0 + i * st, t0 + i * st + d)); if (k <= 0) return;
    txt(g, ch, x0 + xs[i], y + (1 - k) * dy, { ...o, align: 'left', a: (o.a ?? 1) * Math.min(1, k * 1.6), blur: (o.blur || 0) + (1 - k) * blur, sy: lerp(1.6, 1, k), sx: 1 });
  });
}
function words(g, s, x, y, o, t, t0, st = .07, d = .6) {
  const ws = s.split(' '); let cx = x;
  const sp = width(g, ' ', o);
  ws.forEach((w, i) => {
    const k = eExpo(p(t, t0 + i * st, t0 + i * st + d));
    if (k > 0) txt(g, w, cx, y + (1 - k) * 40, { ...o, align: 'left', a: (o.a ?? 1) * k, blur: (1 - k) * 12 });
    cx += width(g, w, o) + sp;
  });
}
function pill(g, x, y, w, h, color, k = 1) {
  g.save(); g.translate(x, y); g.scale(k, 1); g.fillStyle = color;
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill(); g.restore();
}

// ---------- logo (chemins de logoPJM3.svg, injectés par render.js) ----------
let LOGO = [];
function initLogo(paths) {
  const svg = document.getElementById('m');
  LOGO = paths.map(({ cls, d }) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d); svg.appendChild(el);
    const b = el.getBBox();
    return { cls, p2: new Path2D(d), len: el.getTotalLength(), cx: b.x + b.width / 2, cy: b.y + b.height / 2 };
  });
}
// drawT : secondes depuis le début du tracé ; starT : secondes depuis l'apparition des étoiles
function logo(g, cx, cy, h, drawT = 99, starT = 99, ink = '#fff', glow = 0) {
  const s = h / 507.59;
  g.save(); g.translate(cx - 267.58 * s / 2, cy - h / 2); g.scale(s, s);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 10;
  let si = 0, li = 0;
  for (const P of LOGO) {
    if (P.cls === 'cls-1') {
      const j = si++, k = eBack(p(starT, j * .09, j * .09 + .5)); if (k <= 0) continue;
      g.save(); g.translate(P.cx, P.cy); g.rotate((1 - k) * 2.5); g.scale(k, k); g.translate(-P.cx, -P.cy);
      g.fillStyle = C.jaune; if (glow) { g.shadowColor = '#ffd27a'; g.shadowBlur = 30 * glow; }
      g.fill(P.p2); g.restore();
      // éclat
      const f = p(starT, j * .09, j * .09 + .6);
      if (f > 0 && f < 1) {
        g.save(); g.strokeStyle = `rgba(255,220,150,${1 - f})`; g.lineWidth = 3;
        for (let r = 0; r < 8; r++) { const an = r * Math.PI / 4, r0 = 18 + f * 40, r1 = r0 + 14 * (1 - f); g.beginPath(); g.moveTo(P.cx + Math.cos(an) * r0, P.cy + Math.sin(an) * r0); g.lineTo(P.cx + Math.cos(an) * r1, P.cy + Math.sin(an) * r1); g.stroke(); }
        g.restore();
      }
    } else {
      const j = li++, k = eIO(p(drawT, j * .3, j * .3 + 1.4)); if (k <= 0) continue;
      g.save(); g.strokeStyle = P.cls === 'cls-2' ? C.jaune : ink;
      if (glow) { g.shadowColor = P.cls === 'cls-2' ? C.jaune : 'rgba(255,255,255,.9)'; g.shadowBlur = 24 * glow; }
      g.setLineDash([P.len * k, P.len]); g.stroke(P.p2); g.restore();
    }
  }
  g.restore();
}

// ---------- photos ----------
let IMGS = [];
async function initPhotos(dir) {
  IMGS = await Promise.all(CFG.photos.map(n => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = `${dir}/${n}.JPG`; })));
  IMGS = IMGS.filter(Boolean);
}
function cover(g, im, x, y, w, h) {
  const s = Math.max(w / im.width, h / im.height), sw = w / s, sh = h / s;
  g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h);
}
function card(g, im, cx, cy, w, h, rot, blur, a) {
  g.save(); g.globalAlpha = a; g.translate(cx, cy); g.rotate(rot);
  if (blur > .3) g.filter = `blur(${blur}px)`;
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 14); g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 8); g.clip(); cover(g, im, -w / 2, -h / 2, w, h);
  g.restore();
}

// ---------- décors ----------
function radial(g, c0, c1, x = W / 2, y = H / 2, r = 1200) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function rays(g, x, y, t, a = .06, n = 14) {
  g.save(); g.translate(x, y); g.rotate(t * .05); g.fillStyle = `rgba(255,255,255,${a})`;
  for (let i = 0; i < n; i++) { g.rotate(Math.PI * 2 / n); g.beginPath(); g.moveTo(0, 0); g.lineTo(2400, -110); g.lineTo(2400, 110); g.fill(); }
  g.restore();
}
const BOKEH = (() => { const r = rng(7); return Array.from({ length: 26 }, () => ({ x: r() * W, y: r() * H, rad: 30 + r() * 120, sp: 10 + r() * 30, a: .04 + r() * .1, c: r() < .4 ? '243,146,0' : '255,255,255' })); })();
function bokeh(g, t, k = 1) {
  for (const b of BOKEH) {
    const x = (b.x + t * b.sp) % (W + 300) - 150, y = b.y + Math.sin(t * .4 + b.x) * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, b.rad); gr.addColorStop(0, `rgba(${b.c},${b.a * k})`); gr.addColorStop(1, `rgba(${b.c},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, b.rad, 0, 7); g.fill();
  }
}
// pétales de rose (jaune / blanc) qui tombent en parallaxe
const COUL_PETALES = ['#c8102e', '#e8294a', '#f48fb1', '#ffffff', '#fff1dc', '#F39200', '#ffc93c'];
const PETALS = (() => { const r = rng(42); return Array.from({ length: 60 }, () => ({ x: r() * W, y: r() * H, z: .3 + r() * .9, sp: r() * 6, w: r(), c: COUL_PETALES[Math.floor(r() * 7)] })); })();
function petal(g, x, y, s, rot, flip, color, a) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s * flip, s); g.fillStyle = color;
  // pétale de rose : base étroite, large en haut avec un léger creux
  g.beginPath(); g.moveTo(0, 1); g.bezierCurveTo(-.55, .75, -1, -.1, -.82, -.62); g.bezierCurveTo(-.65, -1.02, -.2, -1.02, 0, -.86); g.bezierCurveTo(.2, -1.02, .65, -1.02, .82, -.62); g.bezierCurveTo(1, -.1, .55, .75, 0, 1); g.fill();
  const m = g.createLinearGradient(0, 1, 0, -1); m.addColorStop(0, 'rgba(60,0,10,.38)'); m.addColorStop(.5, 'rgba(60,0,10,0)'); m.addColorStop(1, 'rgba(255,255,255,.28)');
  g.fillStyle = m; g.fill(); g.restore();
}
function petals(g, t, k = 1, wind = 0) {
  if (k <= 0) return;
  for (const q of PETALS) {
    const fall = 60 + q.z * 110, y = (q.y + t * fall) % (H + 200) - 100;
    const x = ((q.x + Math.sin(t * .7 + q.sp) * 80 + t * (40 + wind) * q.z) % (W + 200) + W + 200) % (W + 200) - 100;
    const s = 9 + q.z * 16;
    g.save(); if (q.z < .6) g.filter = `blur(${(0.6 - q.z) * 10}px)`; if (q.z > 1.05) g.filter = `blur(${(q.z - 1.05) * 30}px)`;
    petal(g, x, y, s, t * (1 + q.sp * .3) + q.sp, Math.cos(t * 2 + q.sp * 3), q.c, k * .9);
    g.restore();
  }
}
const STARS = (() => { const r = rng(3); return Array.from({ length: 420 }, () => ({ x: (r() - .5) * 2, y: (r() - .5) * 2, z: r(), c: r() < .25 ? '243,146,0' : '255,255,255' })); })();
// champ d'étoiles en hyperespace ; dist(t) = distance parcourue (vitesse intégrée)
function warp(g, dist, speed, a = 1) {
  g.save(); g.lineCap = 'round';
  for (const s of STARS) {
    const z = ((s.z - dist) % 1 + 1) % 1 + .02, z2 = Math.min(1.02, z + speed * .02);
    const x = W / 2 + s.x / z * 500, y = H / 2 + s.y / z * 500, x2 = W / 2 + s.x / z2 * 500, y2 = H / 2 + s.y / z2 * 500;
    const al = a * cl(1 - z) * cl((1.02 - z) * 4);
    g.strokeStyle = `rgba(${s.c},${al})`; g.lineWidth = cl(2.6 / z / 3, .5, 5);
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x + .1, y); g.stroke();
  }
  g.restore();
}
function grid(g, t, color, a) {
  g.save(); g.fillStyle = color; g.globalAlpha = a;
  const off = (t * 30) % 60;
  for (let x = -60; x < W + 60; x += 60) for (let y = -60; y < H + 60; y += 60) { g.beginPath(); g.arc(x + off, y + off * .5, 2.2, 0, 7); g.fill(); }
  g.restore();
}
function ring(g, x, y, k, color, maxR = 900, wdt = 30) {
  if (k <= 0 || k >= 1) return;
  g.save(); g.strokeStyle = color; g.globalAlpha = (1 - k); g.lineWidth = wdt * (1 - k) + 1;
  g.beginPath(); g.arc(x, y, eOut(k) * maxR, 0, 7); g.stroke(); g.restore();
}
function speedLines(g, k, dir = 1, seed = 1) {
  if (k <= .02) return;
  const r = rng(seed); g.save();
  for (let i = 0; i < 40; i++) {
    const y = r() * H, len = 300 + r() * 900, x = r() * W;
    g.fillStyle = r() < .5 ? `rgba(255,255,255,${.5 * k})` : `rgba(243,146,0,${.6 * k})`;
    g.fillRect(x - len / 2, y, len, 1 + r() * 3);
  }
  g.restore();
}
const fmt = n => Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ');

const S = [];
const scene = (a, b, fn, trans = 'cut', td = .5) => S.push({ a, b, fn, trans, td });
const sceneV = (a, b, fn, trans, td) => scene(a / KV + HK, b / KV + HK, (g, t) => fn(g, t * KV + a), trans, td);
const VF = (DUR - HK) * KV; // dernier instant du film, en temps voix

// vraies roses (roses/*.png, fond transparent) : 6 formes × 4 couleurs, le bouton, la rose ouverte, la photo du bouquet
const COULEURS = ['rouge', 'rose', 'blanc', 'jaune'];
const IMG = {};
const chargerRoses = dir => Promise.all([...[0, 1, 2, 3, 4, 5].flatMap(i => COULEURS.map(c => `r${i}-${c}.png`)), 'ouverte.png', 'bouton.png', 'photo-bouquet.jpg'].map(n => new Promise(r => { const im = new Image(); im.onload = () => { IMG[n] = im; r(); }; im.onerror = () => { console.log('image manquante', n); r(); }; im.src = dir + '/' + n; })));
function sprite(g, im, x, y, r, rot = 0, a = 1) { if (!im || a <= .002 || r <= 0) return; const s = r * 2 / Math.max(im.width, im.height); g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); g.restore(); }
const roseN = (i, c) => IMG[`r${i}-${c}.png`];
// du bouton à la rose ouverte : un fondu pendant que la fleur grandit
function roseHero(g, x, y, R, ouvre, a = 1) {
  const k = eIO(cl(ouvre));
  sprite(g, IMG['bouton.png'], x, y + R * .12 * (1 - k), R * 1.05, 0, a * (1 - p(k, .35, .85)));
  sprite(g, IMG['ouverte.png'], x, y, R * lerp(.55, 1.12, k), Math.sin(x * .001) * .05 + (1 - k) * -.5, a * p(k, .15, .65));
}
// photo plein écran, lent zoom, teintée aux couleurs du site
function plaque(g, im, zoom, tint, voile) {
  if (!im) return;
  g.save(); g.translate(W / 2, H / 2); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2); cover(g, im, 0, 0, W, H); g.restore();
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, W, H); g.restore();
  g.fillStyle = `rgba(2,13,28,${voile})`; g.fillRect(0, 0, W, H);
}
const carte = (g, s, col, size, y, lt) => { // mot qui claque sur la coupe
  const k = eExpo(p(lt, 0, .25)), sh = (1 - p(lt, 0, .22)) * 18;
  txt(g, s, W / 2 + Math.sin(lt * 90) * sh, y, { size, color: col, sc: lerp(1.5, 1, k) * (1 + lt * .04), blur: (1 - k) * 22, a: cl(k * 2), shadow: 'rgba(0,0,0,.6)', shadowBlur: 40 });
};

// transition signature : une vague de pétales recouvre l'écran, le plan suivant apparaît derrière elle
const VAGUE = (() => { const r = rng(14), L = []; const nx = Math.ceil(W / 128), ny = Math.ceil(H / 128); for (let x = -1; x <= nx; x++) for (let y = -1; y <= ny; y++) L.push({ x: x * 128 + r() * 50, y: y * 128 + r() * 50, d: (x / nx + y / ny) / 2, rot: r() * 7, c: COUL_PETALES[Math.floor(r() * 7)] }); return L; })();
function vaguePetales(g, k) {
  for (const q of VAGUE) {
    const d = cl(q.d) * .55, s = k < .5 ? eOut(p(k * 2, d, d + .45)) : 1 - eIn(p((k - .5) * 2, d, d + .45));
    if (s > .01) petal(g, q.x, q.y, 165 * s, q.rot + k * 2, 1, q.c, 1);
  }
}

// =================== COMPOSITION ===================
const vign = (() => { const c = mk(), g = c.getContext('2d'); const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.min(W, H) * 1.05); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,10,25,.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); return c; })();
const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), d = g.createImageData(512, 512), r = rng(9); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();

function drawScene(g, s, t, ox = 0, sc = 1) {
  g.save(); g.translate(W / 2 + ox, H / 2); g.scale(sc, sc); g.translate(-W / 2, -H / 2);
  s.fn(g, t - s.a); g.restore();
}
// floute la toile src en la redessinant décalée (fil = traînée horizontale) ou agrandie (zoom = flou radial)
function blurPass(dst, src, mode, amt) {
  const N = 10;
  for (let i = 0; i < N; i++) {
    dst.globalAlpha = 1 / (i + 1);
    if (mode === 'zoom') { const s = 1 + amt * i / N; dst.drawImage(src, W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s); }
    else dst.drawImage(src, (i / (N - 1) - .5) * amt, 0);
  }
  dst.globalAlpha = 1;
}
function seek(t) {
  bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, W, H);
  let fx = { zoom: 0, smear: 0, flash: 0, lines: 0, dir: 1 };
  const i = S.findIndex(s => t >= s.a && t < s.b), cur = S[i === -1 ? S.length - 1 : i];
  const nxt = S[S.indexOf(cur) + 1], prv = S[S.indexOf(cur) - 1];
  // transition active ? (centrée sur la frontière a)
  let T = null;
  if (nxt && t > nxt.a - nxt.td / 2) T = [cur, nxt]; else if (prv && t < cur.a + cur.td / 2) T = [prv, cur];
  if (!T) drawScene(bg, cur, t);
  else {
    const [A, B] = T, k = p(t, B.a - B.td / 2, B.a + B.td / 2);
    if (B.trans === 'whip') {
      const e = eIO(k);
      drawScene(bg, A, t, -W * e); drawScene(bg, B, t, W * (1 - e));
      fx.smear = Math.sin(k * Math.PI) * 260; fx.lines = Math.sin(k * Math.PI);
    } else if (B.trans === 'zoom') {
      if (k < .5) drawScene(bg, A, t, 0, 1 + eIn(k * 2) * 2.5); else drawScene(bg, B, t, 0, lerp(.55, 1, eExpo((k - .5) * 2)));
      fx.zoom = Math.sin(k * Math.PI) * .45; fx.flash = Math.max(0, 1 - Math.abs(k - .5) * 6) * .8;
    } else if (B.trans === 'flash') {
      drawScene(bg, k < .5 ? A : B, t); fx.flash = Math.max(0, 1 - Math.abs(k - .5) * 2.4);
    } else if (B.trans === 'petales') {
      drawScene(bg, k < .5 ? A : B, t); vaguePetales(bg, k);
    } else drawScene(bg, k < .5 ? A : B, t);
  }
  ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (fx.zoom > .01) blurPass(ctx, buf, 'zoom', fx.zoom);
  else if (fx.smear > 2) blurPass(ctx, buf, 'smear', fx.smear);
  else ctx.drawImage(buf, 0, 0);
  speedLines(ctx, fx.lines, 1, Math.floor(t * 30));
  if (fx.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${fx.flash})`; ctx.fillRect(0, 0, W, H); }
  ctx.drawImage(vign, 0, 0);
  ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay';
  const r = rng(Math.floor(t * 30) + 1); ctx.drawImage(grain, -r() * 512, -r() * 512, W + 1024, H + 1024);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
window.seek = seek; window.initLogo = initLogo; window.initPhotos = initPhotos; window.chargerRoses = chargerRoses;
