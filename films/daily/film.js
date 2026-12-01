// Recorte Atual · template do episódio diário. Função pura do tempo: window.seek(t) pinta o frame t.
// Dados: ASSETS.episode (roteiro), ASSETS.timing (voice.mjs), ASSETS.beats (beats.py) → Timeline.build (timeline.js).
// Look: docs/style_guide.md · cores: films/daily/themes.js (episode.theme) · Fraunces (display) + IBM Plex Mono (interface).
// Metáfora: cada notícia é um recorte de papel sobre a mesa; carimbos, bilhetes e mapas pousam em cima.
// Layout em 1080×1920 (9:16). Outros formatos recebem o mesmo layout centralizado (FIT).
let { W, H, g, frame } = stage(document.getElementById('c'));
const EP = ASSETS.episode, TH = THEMES[EP.theme || 'oliva'];
const TL = Timeline.build(EP, ASSETS.timing, ASSETS.beats), K = TL.K;
const DUR = TL.dur;
const LW = 1080, LH = 1920, FIT = Math.min(W / LW, H / LH), OX = (W - LW * FIT) / 2, OY = (H - LH * FIT) / 2;
const RAD = Math.PI / 180, TAU = Math.PI * 2;
const CAP_Y = 1400;                                  // faixa da legenda; o conteúdo das páginas fica acima de ~1290
const fd = (w, px) => `${w} ${px}px Fraunces`, fm = (px, w = 500) => `${w} ${px}px "Plex Mono"`;
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const outCubic = (x) => 1 - (1 - clamp(x)) ** 3;
const hashStr = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const pad2 = (n) => String(n).padStart(2, '0');
if (TL.warn.length) console.warn(TL.warn.join('\n'));

// ---------- fontes e texturas (geradas uma vez, com semente fixa) ----------
const FONTS = [new FontFace('Fraunces', `url(${ASSETS.fraunces})`, { weight: '100 900' }),
  new FontFace('Plex Mono', `url(${ASSETS.plexMedium})`, { weight: '500' }),
  new FontFace('Plex Mono', `url(${ASSETS.plexSemi})`, { weight: '600' })];
let BG, GRAIN, GEO;
const STAMPS = new Map(), PATHS = new Map(), WRAP = new Map(), LAYOUT = new Map();
const MEDIA = ASSETS.media || { photos: {}, icons: {} }, PHOTOS = new Map(), ICONS = new Map(), ENGR = new Map();
window.ready = Promise.all([
  Promise.all(FONTS.map((f) => f.load())),
  Promise.all(Object.keys(MEDIA.photos).map((k) => { const im = new Image(); im.src = ASSETS[`photo_${k}`]; PHOTOS.set(k, im); return im.decode(); })),
]).then(([fs]) => { fs.forEach((f) => document.fonts.add(f)); prepare(); });

function prepare() {
  // Mesa: cor de fundo + retícula cujo ponto engrossa e afina devagar (ruído de valor com semente)
  BG = document.createElement('canvas'); BG.width = LW; BG.height = LH;
  const b = BG.getContext('2d'), r = rng(11), N = Array.from({ length: 81 }, () => r());
  const vn = (x, y) => {
    const gx = (x / LW) * 4, gy = (y / LH) * 7, ix = Math.floor(gx), iy = Math.floor(gy), fx = smooth(gx - ix), fy = smooth(gy - iy);
    const v = (i, j) => N[(i % 9) + 9 * (j % 9)];
    return (v(ix, iy) * (1 - fx) + v(ix + 1, iy) * fx) * (1 - fy) + (v(ix, iy + 1) * (1 - fx) + v(ix + 1, iy + 1) * fx) * fy;
  };
  b.fillStyle = TH.bg; b.fillRect(0, 0, LW, LH); b.fillStyle = TH.dots;
  for (let y = 7, row = 0; y < LH; y += 13, row++) for (let x = 7 + (row % 2) * 6.5; x < LW; x += 13) {
    const rr = 0.5 + 2.6 * vn(x, y) ** 1.7; b.beginPath(); b.arc(x, y, rr, 0, TAU); b.fill();
  }
  // Grão de papel: pontinhos claros e escuros, repetido como padrão dentro de cada recorte
  const gc = document.createElement('canvas'); gc.width = gc.height = 384;
  const gx = gc.getContext('2d'), r2 = rng(23);
  for (let i = 0; i < 5200; i++) {
    gx.fillStyle = r2() < 0.6 ? `rgba(60,50,30,${0.05 + r2() * 0.09})` : `rgba(255,252,240,${0.12 + r2() * 0.2})`;
    gx.fillRect(r2() * 384, r2() * 384, 1 + r2() * 1.6, 1 + r2() * 1.6);
  }
  for (let i = 0; i < 40; i++) {     // fibras
    gx.strokeStyle = `rgba(70,60,40,${0.04 + r2() * 0.05})`; gx.lineWidth = 0.8; gx.beginPath();
    const x0 = r2() * 384, y0 = r2() * 384, a = r2() * TAU, l = 6 + r2() * 18; gx.moveTo(x0, y0); gx.lineTo(x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); gx.stroke();
  }
  GRAIN = g.createPattern(gc, 'repeat');
  prepareGeo();
  prepareIcons();
}

// Traços dos ícones (Tabler, caixa de 24×24) com o comprimento de cada um, para desenhar à caneta
function prepareIcons() {
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
  svg.style.cssText = 'position:absolute;width:0;height:0'; svg.appendChild(path); document.body.appendChild(svg);
  for (const [name, ds] of Object.entries(MEDIA.icons || {})) ICONS.set(name, ds.map((d) => { path.setAttribute('d', d); return { p: new Path2D(d), len: path.getTotalLength() }; }));
  svg.remove();
}

// Foto como gravura: linhas de tinta inclinadas cuja espessura segue o tom (com realce local para o rosto não
// virar borrão) e hachura cruzada nas sombras. Pronta uma vez por foto e tamanho; o papel aparece entre as linhas.
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h), n = 2 * r + 1;
  for (let y = 0; y < h; y++) { let a = 0; for (let x = -r; x <= r; x++) a += src[y * w + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) { tmp[y * w + x] = a / n; a += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let a = 0; for (let y = -r; y <= r; y++) a += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) { out[y * w + x] = a / n; a += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
  return out;
}
function engraving(key, w, h, focus = [0.5, 0.35], zoom = 1) {
  const k = `${key}|${w}x${h}|${focus}|${zoom}`; if (ENGR.has(k)) return ENGR.get(k);
  const img = PHOTOS.get(key); if (!img) return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  const sc = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom, dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
  x.drawImage(img, clamp(w / 2 - focus[0] * dw, w - dw, 0), clamp(h / 2 - focus[1] * dh, h - dh, 0), dw, dh);
  const src = x.getImageData(0, 0, w, h).data, n = w * h, L = new Float32Array(n);
  for (let i = 0; i < n; i++) L[i] = (0.299 * src[4 * i] + 0.587 * src[4 * i + 1] + 0.114 * src[4 * i + 2]) / 255;
  const sorted = Float32Array.from(L).sort(), lo = sorted[Math.floor(n * 0.02)], hi = sorted[Math.floor(n * 0.98)], B = boxBlur(L, w, h, 3);
  for (let i = 0; i < n; i++) L[i] = clamp((L[i] + 0.7 * (L[i] - B[i]) - lo) / Math.max(0.05, hi - lo));
  const out = x.createImageData(w, h), d = out.data, ink = hexRgb(TH.ink), P = 5.6;
  const c1 = Math.cos(-32 * RAD), s1 = Math.sin(-32 * RAD), c2 = Math.cos(38 * RAD), s2 = Math.sin(38 * RAD);
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    const i = yy * w + xx, dark = Math.pow(1 - L[i], 1.1);
    const u = xx * c1 + yy * s1 + 1.6 * Math.sin((-xx * s1 + yy * c1) / 21) + 2.4 * B[i];   // a linha ondula com o tom
    const f = (((u / P) % 1) + 1) % 1;
    let a = clamp((0.04 + 0.9 * dark) * P / 2 - Math.abs(f - 0.5) * P + 0.5);
    if (dark > 0.6) { const f2 = ((((xx * c2 + yy * s2) / P) % 1) + 1) % 1; a = Math.max(a, clamp(((dark - 0.6) / 0.4) * 0.35 * P - Math.abs(f2 - 0.5) * P + 0.5)); }
    d[4 * i] = ink[0]; d[4 * i + 1] = ink[1]; d[4 * i + 2] = ink[2]; d[4 * i + 3] = Math.round(a * 255);
  }
  x.putImageData(out, 0, 0);
  ENGR.set(k, c); return c;
}
// Desenho de traço (charge de jornal, "line": true): entra inteiro, sem cortar, e o traço vira a tinta da paleta;
// o fundo do jornal some e o papel aparece. Sem hachura: a gravura borraria um desenho que já é linha.
function lineArt(key, w, h) {
  const k = `line|${key}|${w}x${h}`; if (ENGR.has(k)) return ENGR.get(k);
  const img = PHOTOS.get(key); if (!img) return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  const sc = Math.min(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
  x.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  const im = x.getImageData(0, 0, w, h), d = im.data, ink = hexRgb(TH.ink);
  for (let i = 0; i < w * h; i++) {
    const L = (0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]) / 255, a = clamp((0.82 - L) / 0.5) * (d[4 * i + 3] / 255);
    d[4 * i] = ink[0]; d[4 * i + 1] = ink[1]; d[4 * i + 2] = ink[2]; d[4 * i + 3] = Math.round(a * 255);
  }
  x.putImageData(im, 0, 0);
  ENGR.set(k, c); return c;
}
// Fita adesiva segurando a foto (semitransparente: a mesa aparece através dela)
function tape(x, y, ang, w = 130) {
  g.save(); g.translate(x, y); g.rotate(ang * RAD); g.globalAlpha = 0.82; g.fillStyle = TH.paperEdge; g.fillRect(-w / 2, -17, w, 34); g.restore();
}
// Mancha de tinta na cor de destaque, atrás de um desenho (pinga com mola)
function blob(cx, cy, r, k, seed) {
  if (k <= 0) return;
  const R = rng(seed), p1 = R() * TAU, p2 = R() * TAU;
  g.save(); g.translate(cx, cy); g.scale(k, k); g.globalAlpha = 0.72; g.fillStyle = TH.accent; g.beginPath();
  for (let a = 0; a <= TAU + 0.01; a += 0.12) { const rr = r * (1 + 0.07 * Math.sin(3 * a + p1) + 0.05 * Math.sin(5 * a + p2)); a ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(rr, 0); }
  g.fill(); g.restore();
}
// Desenho à caneta: os traços do ícone aparecem em ordem, como se fossem desenhados na hora
function sketch(name, x, y, size, u, color = TH.ink) {
  const parts = ICONS.get(name); if (!parts || u <= 0) return;
  let left = clamp(u) * parts.reduce((a, q) => a + q.len, 0);
  g.save(); g.translate(x, y); g.scale(size / 24, size / 24); g.lineWidth = 1.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = color;
  for (const q of parts) { if (left <= 0) break; g.setLineDash([Math.min(q.len, left), q.len + 1]); g.stroke(q.p); left -= q.len; }
  g.restore();
}
function iconSpot(e, cx, cy, size, lt) {   // mancha + desenho, centrados em (cx, cy)
  if (!e.icon) return;
  blob(cx, cy, size * 0.5, spring(lt - 0.2, 260, 16), hashStr(e.icon));
  sketch(e.icon, cx - size / 2, cy - size / 2, size, (lt - 0.3) / 0.9);
}

// Malha do IBGE (estados) → caminhos numa caixa de 1000 unidades; contornos de um estado isolado para a curiosidade
function prepareGeo() {
  if (!ASSETS.geo) return;
  const k = Math.cos(-14 * RAD), proj = ([lon, lat]) => [lon * k, -lat];
  const feats = ASSETS.geo.features.map((f) => ({ code: f.properties.codarea,
    rings: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat(1).map((ring) => ring.map(proj)) }));
  const box = (rings) => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const ring of rings) for (const [x, y] of ring) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return { x0, y0, x1, y1 }; };
  const toPath = (rings, bb, s) => { const p = new Path2D(); let len = 0;
    for (const ring of rings) ring.forEach(([x, y], i) => { const X = (x - bb.x0) * s, Y = (y - bb.y0) * s;
      if (i) { const [px, py] = ring[i - 1]; len += Math.hypot((x - px) * s, (y - py) * s); p.lineTo(X, Y); } else p.moveTo(X, Y); });
    return { p, len }; };
  const all = box(feats.flatMap((f) => f.rings)), s = 1000 / Math.max(all.x1 - all.x0, all.y1 - all.y0);
  GEO = { w: (all.x1 - all.x0) * s, h: (all.y1 - all.y0) * s, states: new Map(feats.map((f) => [f.code, toPath(f.rings, all, s).p])),
    proj: (lon, lat) => { const [x, y] = proj([lon, lat]); return [(x - all.x0) * s, (y - all.y0) * s]; }, shapes: new Map() };
  for (const f of feats) { const bb = box(f.rings), ss = 1000 / Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0);
    GEO.shapes.set(f.code, { ...toPath(f.rings, bb, ss), w: (bb.x1 - bb.x0) * ss, h: (bb.y1 - bb.y0) * ss }); }
}

// ---------- primitivas ----------
// Recorte com borda irregular de tesoura (semente pela chave, então é sempre o mesmo recorte)
function paperPath(key, w, h, jag = 1.8) {
  const k = `${key}:${Math.round(w)}:${Math.round(h)}`;
  if (PATHS.has(k)) return PATHS.get(k);
  const r = rng(hashStr(k)), p = new Path2D(), pts = [];
  const edge = (x0, y0, x1, y1) => { const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / 13));
    for (let i = 0; i < n; i++) { const u = i / n, o = (r() - 0.5) * 2 * jag; pts.push([x0 + (x1 - x0) * u - ((y1 - y0) / len) * o, y0 + (y1 - y0) * u + ((x1 - x0) / len) * o]); } };
  edge(0, 0, w, 0); edge(w, 0, w, h); edge(w, h, 0, h); edge(0, h, 0, 0);
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath();
  PATHS.set(k, p); return p;
}
// Ingresso: cartão liso com dois semicírculos recortados nas laterais
function ticketPath(w, h) {
  const k = `ticket:${w}:${h}`; if (PATHS.has(k)) return PATHS.get(k);
  const r = 22, my = h / 2, p = new Path2D();
  p.moveTo(0, 0); p.lineTo(w, 0); p.lineTo(w, my - r); p.arc(w, my, r, -Math.PI / 2, Math.PI / 2, true); p.lineTo(w, h); p.lineTo(0, h);
  p.lineTo(0, my + r); p.arc(0, my, r, Math.PI / 2, -Math.PI / 2, true); p.closePath();
  PATHS.set(k, p); return p;
}
// Papel na mesa: sombra chapada deslocada, papel, grão; o conteúdo desenha no sistema de coordenadas do papel
function card(path, x, y, rot, inside, o = {}) {
  g.save(); g.translate(x, y); g.rotate(rot * RAD); if (o.scale && o.scale !== 1) g.scale(o.scale, o.scale);
  const so = o.shadow ?? 1;
  g.save(); g.translate(8 * so, 12 * so); g.fillStyle = TH.shadow; g.fill(path); g.restore();
  g.fillStyle = o.fill || TH.paper; g.fill(path);
  g.save(); g.clip(path); g.fillStyle = GRAIN; g.fillRect(-40, -40, 2200, 1600); g.restore();
  if (TH.cardLine) { g.lineWidth = 2; g.strokeStyle = TH.cardLine; g.stroke(path); }
  inside();
  g.restore();
}
function wrapText(text, font, maxW) {
  const key = `${font}|${maxW}|${text}`; if (WRAP.has(key)) return WRAP.get(key);
  g.save(); g.font = font;
  const sp = g.measureText(' ').width, lines = []; let cur = null;
  for (const s of text.split(/\s+/).filter(Boolean)) {
    const w = g.measureText(s).width;
    if (cur && cur.w + sp + w > maxW) { lines.push(cur); cur = null; }
    if (!cur) cur = { words: [], w: 0, text: '' };
    const x = cur.words.length ? cur.w + sp : 0;
    cur.words.push({ s, x, w }); cur.w = x + w; cur.text = cur.text ? `${cur.text} ${s}` : s;
  }
  if (cur) lines.push(cur);
  g.restore(); WRAP.set(key, lines); return lines;
}
// Maior tamanho (até maxPx) em que o texto cabe; mede de novo a cada passo porque a Fraunces muda de desenho com
// o tamanho (eixo de tamanho óptico) e a largura não encolhe em linha reta
function fitPx(str, weight, maxPx, room) {
  let px = maxPx; g.font = fd(weight, px);
  while (px > 24 && g.measureText(str).width > room) { px -= 2; g.font = fd(weight, px); }
  return px;
}
function text(str, x, y, font, color, align = 'left') { g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(str, x, y); g.textAlign = 'left'; }
function rule(x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }
function dashedRect(x, y, w, h, color, lw = 3, dash = [14, 10]) { g.save(); g.setLineDash(dash); g.lineWidth = lw; g.strokeStyle = color; g.strokeRect(x, y, w, h); g.restore(); }

// Carimbo pré-renderizado: moldura + texto em caixa alta, tinta falhada (furos com semente)
function stampCanvas(label) {
  if (STAMPS.has(label)) return STAMPS.get(label);
  const s = label.toUpperCase(), px = s.length > 10 ? 48 : 58, padX = 30, padY = 16, bw = 8, c = document.createElement('canvas'), x = c.getContext('2d');   // carimbo longo, letra menor
  x.font = fm(px, 600); const tw = x.measureText(s).width;
  c.width = Math.ceil(tw + 2 * (padX + bw)) + 12; c.height = Math.ceil(px + 2 * (padY + bw)) + 12;
  x.strokeStyle = x.fillStyle = TH.accentInk; x.lineWidth = bw; x.strokeRect(6 + bw / 2, 6 + bw / 2, c.width - 12 - bw, c.height - 12 - bw);
  x.font = fm(px, 600); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, c.width / 2, c.height / 2 + 2);
  const r = rng(hashStr(s)); x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < (c.width * c.height) / 55; i++) { x.globalAlpha = r() * 0.6; x.fillRect(r() * c.width, r() * c.height, 1 + r() * 3, 1 + r() * 2); }
  for (let i = 0; i < 6; i++) { x.globalAlpha = 0.2 + r() * 0.3; x.beginPath(); x.ellipse(r() * c.width, r() * c.height, 8 + r() * 30, 3 + r() * 8, r() * 3, 0, TAU); x.fill(); }
  STAMPS.set(label, c); return c;
}
// Bate de cima: entra grande 0,1 s antes do acerto e chega ao tamanho real exatamente no tempo do acerto
function stamp(label, cx, cy, rot, lt, blend = 'multiply') {
  if (lt < -0.1) return;
  const c = stampCanvas(label), u = clamp((lt + 0.1) / 0.1), s = 1 + 0.75 * (1 - u * u);
  g.save(); g.translate(cx, cy); g.rotate(rot * RAD); g.scale(s, s); g.globalAlpha = clamp((lt + 0.1) / 0.035);
  g.globalCompositeOperation = blend;   // multiply: a tinta tinge o papel e o texto embaixo continua legível
  g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
}
// Carimbo sobre foto, com tinta opaca. Na alvinegro (stampPatch) o cinza some na gravura escura: ele bate sobre uma tira de papel
function photoStamp(label, cx, cy, rot, lt) {
  if (TH.stampPatch && lt >= 0) { const c = stampCanvas(label); g.save(); g.translate(cx, cy); g.rotate(rot * RAD); g.globalAlpha = 0.94;
    g.fillStyle = TH.paper; g.fillRect(-c.width / 2 + 2, -c.height / 2 + 2, c.width - 4, c.height - 4); g.restore(); }
  stamp(label, cx, cy, rot, lt, 'source-over');
}
// Tesoura desenhada em código: lâminas apontam para +x, abrem e fecham com `open` (0..1)
function scissors(x, y, ang, open, color) {
  g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = color; g.strokeStyle = color; g.lineCap = 'round'; g.lineWidth = 6;
  for (const sg of [-1, 1]) {
    g.save(); g.rotate(sg * open * 15 * RAD);
    g.beginPath(); g.moveTo(-4, sg * 7); g.lineTo(80, sg * -1); g.lineTo(-2, sg * -3); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-6, sg * 5); g.lineTo(-28, sg * 15); g.stroke();
    g.beginPath(); g.ellipse(-44, sg * 22, 17, 11, sg * 0.45, 0, TAU); g.stroke();
    g.restore();
  }
  g.beginPath(); g.arc(0, 0, 4.5, 0, TAU); g.fillStyle = TH.paper; g.fill();
  g.restore();
}
// Contador de rolo: cada dígito gira até o valor (os da esquerda param primeiro); o resto do texto fica parado
function odometer(str, x, y, px, p, color, align = 'left', weight = 800) {
  // Cada dígito ocupa a largura do algarismo final: com a largura do "0", o "1" estreito deixava um buraco ("1 989", "1 00 mil")
  g.font = fd(weight, px);
  const cells = [...str].map((c) => ({ c, d: /\d/.test(c), w: g.measureText(c).width }));
  const total = cells.reduce((a, c) => a + c.w, 0), nd = cells.filter((c) => c.d).length;
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x, di = 0;
  g.fillStyle = color; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  for (const cell of cells) {
    if (!cell.d) { g.fillText(cell.c, cx, y); cx += cell.w; continue; }
    const k = di++, q = outCubic((p - 0.08 * k) / Math.max(0.2, 1 - 0.08 * (nd - 1))), spins = 2 + (nd - 1 - k);
    const v = Number(cell.c) + 10 * spins * (1 - q), a = Math.floor(v) % 10, frac = v - Math.floor(v), lh = px * 1.02;
    const na = String(a), nb = String((a + 1) % 10);   // o algarismo que gira fica centrado na casa (ao parar, encaixa exato)
    g.save(); g.beginPath(); g.rect(cx - 8, y - px * 0.86, cell.w + 16, px * 1.06); g.clip();
    g.fillText(na, cx + (cell.w - g.measureText(na).width) / 2, y + frac * lh); g.fillText(nb, cx + (cell.w - g.measureText(nb).width) / 2, y + (frac - 1) * lh);
    g.restore(); cx += cell.w;
  }
}
// Marca de caneta em volta de uma palavra: elipse desenhada à mão, com tremida de semente
function penCircle(cx, cy, rx, ry, u, seed) {
  if (u <= 0) return;
  const r = rng(seed), wob = [r(), r(), r()].map((v) => v * TAU), a0 = -2.5, span = TAU * 1.07 * u;
  g.save(); g.strokeStyle = TH.accentInk; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  for (let a = 0; a <= span; a += 0.05) {
    const k = 1 + 0.035 * Math.sin(a * 2 + wob[0]) + 0.02 * Math.sin(a * 5 + wob[1]) + 0.04 * (a / TAU);
    const X = cx + Math.cos(a0 + a) * rx * k, Y = cy + Math.sin(a0 + a) * ry * k;
    a ? g.lineTo(X, Y) : g.moveTo(X, Y);
  }
  g.stroke(); g.restore();
}

// ---------- páginas ----------
// Página de notícia: sozinha, a manchete fica no centro da área útil; quando o primeiro papel chega ela sobe
// e encolhe um pouco (mola). Os papéis ocupam posições fixas conforme quantos são (SLOTS), o mais novo por cima.
const SIZE = { ticket: [600, 290], map: [560, 520], checklist: [600, 380], note: [560, 280] };
const PHOTO = { portrait: [440, 600, 400, 516], landscape: [620, 470, 580, 386], small: [340, 440, 300, 356],
  wide: [860, 590, 820, 500], strip: [900, 370, 860, 300] };   // cartão w,h · imagem w,h · wide: foto grande da abertura; strip: recorte de manchete
const SLOTS = { 1: [[0.5, 0.5]], 2: [[0, 0], [1, 1]], 3: [[1, 0], [0, 0.45], [1, 1]], 4: [[1, 0], [0, 0.3], [1, 0.65], [0, 1]] };
const TOP = 236, MID = (TOP + CAP_Y) / 2;
function visualSize(e) {
  if (e.type === 'quote') return [620, 170 + wrapText(e.text, fd(600, 50), 620 - 150).length * 58];
  if (e.type === 'photo') return PHOTO[e.variant || 'portrait'].slice(0, 2);
  return SIZE[e.type];
}
function storyLayout(s) {
  if (LAYOUT.has(s.index)) return LAYOUT.get(s.index);
  const x = 70, w = 940, padX = 44, padT = 38;
  let px = 92, lines;
  for (px of [124, 112, 100, 92]) { lines = wrapText(s.headline, fd(800, px), w - 2 * padX); if (lines.length <= 3) break; }
  const lh = px * 0.98, textTop = padT + 34 + 22, h = textTop + lines.length * lh + 26 + 30 + 34;
  const vis = s.elements.filter((e) => visualSize(e)), SB = vis.length ? 0.84 : 1, alt = s.seq % 2 ? 1 : -1;
  const head = { x, w, h, rot: s.seq % 2 ? -1.3 : 1.1, px, lh, lines, textTop, padX, padT, SB,
    yA: Math.round(MID - h / 2), yB: TOP, total: lines.reduce((a, l) => a + l.text.length, 0) + lines.length - 1 };
  const Y0 = TOP + h * SB + 34, Y1 = CAP_Y - 30, slots = SLOTS[Math.min(4, vis.length)] || [], boxes = new Map();
  vis.forEach((e, i) => {
    const idx = s.elements.indexOf(e), hosts = s.elements.some((st) => st.type === 'stamp' && st.host === idx);
    const band = !hosts ? 0 : e.type === 'note' ? 100 : e.type === 'ticket' ? 120 : 0;
    const [bw, bh0] = visualSize(e), bh = bh0 + band, [ax, ay] = slots[Math.min(i, slots.length - 1)];   // faixa livre para o carimbo
    const k = vis.length >= 3 ? 0.84 : 1;   // com 3 ou mais papéis todos encolhem: duas colunas de 560 se cruzavam e um bilhete cobria o texto do outro
    const ew = bw * k, eh = bh * k;
    const b = { x: 40 + (1000 - ew) * ax, y: Y0 + (Y1 - Y0 - eh) * ay, w: ew, h: eh, bw, bh, k, band,
      rot: ax < 0.5 ? -2.2 : ax > 0.5 ? 2 : alt * 1.6, side: ax < 0.5 ? -1 : ax > 0.5 ? 1 : alt };
    if (e.type === 'photo' && ay === 0) b.y -= 26;      // a foto avança sobre o recorte, presa com fita
    b.y = Math.max(Y0 - 40, Math.min(b.y, Y1 - eh));
    boxes.set(e, b);
  });
  const L = { head, boxes, firstT: vis.length ? Math.min(...vis.map((e) => e.t)) : Infinity };
  LAYOUT.set(s.index, L); return L;
}

function drawStory(s, t) {
  const lt = t - s.start, L = storyLayout(s), hd = L.head;
  const typed = Math.floor((lt - K.typeDelay) * K.typeCps), tDone = K.typeDelay + hd.total / K.typeCps;
  const up = t > L.firstT - 0.35 ? spring(t - (L.firstT - 0.35), 170, 24) : 0;
  const hy = hd.yA + (hd.yB - hd.yA) * up, hs = 1 + (hd.SB - 1) * up;
  card(paperPath(`head${s.index}`, hd.w, hd.h), hd.x + (hd.w * (1 - hs)) / 2, hy, hd.rot, () => {
    const tag = `${pad2(s.num)}${s.total > 1 ? `/${pad2(s.total)}` : ''} · ${s.section.toUpperCase()}`;   // quanto falta segura quem assiste
    text(tag, hd.padX, hd.padT + 26, fm(30, 600), TH.accentInk);
    g.font = fm(30, 600); const tw = g.measureText(tag).width;
    rule(hd.padX + tw + 22, hd.padT + 15, (hd.w - 2 * hd.padX - tw - 22) * outCubic((lt - 0.15) / 0.55), 3, TH.ink);
    // Manchete datilografada, com cursor de bloco que pisca depois de terminar
    g.font = fd(800, hd.px); g.fillStyle = TH.ink; g.textBaseline = 'alphabetic';
    let left = typed, caret = null;
    hd.lines.forEach((ln, i) => {
      const k = Math.max(0, Math.min(ln.text.length, left)), by = hd.textTop + i * hd.lh + hd.px * 0.8;
      if (k > 0) g.fillText(ln.text.slice(0, k), hd.padX, by);
      if (!caret && left >= 0 && left <= ln.text.length) caret = { x: hd.padX + g.measureText(ln.text.slice(0, k)).width, y: by };
      left -= ln.text.length + 1;
    });
    const blink = lt < tDone || (lt < tDone + 1.1 && Math.floor((lt - tDone) / 0.24) % 2 === 1);
    if (caret && lt >= K.typeDelay && blink) rule(caret.x + 6, caret.y - hd.px * 0.72, hd.px * 0.1, hd.px * 0.86, TH.accentInk);
    // Fontes: entram da esquerda logo depois da manchete
    const src = `FONTES · ${s.sources.join(' · ').toUpperCase()}`, sy = hd.textTop + hd.lines.length * hd.lh + 26 + 22;
    g.save(); g.beginPath(); g.rect(hd.padX - 4, sy - 30, (hd.w - 2 * hd.padX + 8) * outCubic((lt - tDone - 0.1) / 0.45), 44); g.clip();
    text(src, hd.padX, sy, fm(22, 500), TH.inkMuted); g.restore();
    // Caneta e carimbos que pousam no próprio recorte
    for (const e of s.elements) {
      if (e.type === 'circle') {
        const want = Timeline.norm(e.word);
        hd.lines.forEach((ln, i) => ln.words.forEach((wd) => { if (Timeline.norm(wd.s) !== want) return;
          const by = hd.textTop + i * hd.lh + hd.px * 0.8;
          penCircle(hd.padX + wd.x + wd.w / 2, by - hd.px * 0.33, wd.w / 2 + 14, hd.px * 0.5, outCubic((t - e.t) / 0.45), hashStr(e.word)); }));
      }
      if (e.type === 'stamp' && e.host === -1) {
        const c = stampCanvas(e.text), r = rng(hashStr(e.text));
        if (TH.stampInside) {   // mesa escura (alvinegro): a parte do carimbo fora do recorte some no fundo, então ele fica inteiro dentro;
          const left = L.boxes.size >= 3;   // com 3 ou mais papéis, o primeiro cobre a direita do recorte: o carimbo vai para a esquerda
          stamp(e.text, left ? c.width / 2 + 24 : hd.w - c.width / 2 - 24, hd.h - c.height / 2 + 6, -5 + (r() - 0.5) * 4, t - e.t);
        } else stamp(e.text, hd.w - c.width / 2 - 34, hd.h - 4, -8 + (r() - 0.5) * 6, t - e.t);
      }
    }
  }, { scale: hs });
  s.elements.forEach((e, i) => { const b = L.boxes.get(e); if (b && t >= e.t) drawVisual(s, e, i, b, t); });
}

// Papel secundário: desliza do lado dele, gira e assenta; carimbos "on: last" batem em cima dele
function drawVisual(s, e, idx, b, t) {
  const lt = t - e.t, k = spring(lt, 190, 21), dx = (1 - k) * b.side * 760, rot = b.rot + (1 - k) * b.side * 7;
  const bb = { w: b.bw, h: b.bh, band: b.band || 0 };       // medidas do papel antes da escala da página
  const body = () => {
    if (e.type === 'ticket') ticketBody(e, bb, lt);
    if (e.type === 'map') mapBody(e, bb, lt);
    if (e.type === 'checklist') checklistBody(e, bb, lt);
    if (e.type === 'note') noteBody(e, bb, lt);
    if (e.type === 'quote') quoteBody(e, bb, lt);
    if (e.type === 'photo') photoBody(e, bb, lt);
    for (const st of s.elements) if (st.type === 'stamp' && st.host === idx) {
      // Onde o carimbo bate depende do papel: na citação, à direita, no alto (a parte de baixo costuma ficar sob o
      // papel seguinte); na foto, no terço de baixo (a etiqueta fica em cima); no resto, à direita
      const c = stampCanvas(st.text), r = rng(hashStr(st.text)), jit = (r() - 0.5) * 6;
      if (e.type === 'quote') stamp(st.text, bb.w - c.width / 2 - 14, 150, -8 + jit, t - st.t);
      else if (e.type === 'photo') photoStamp(st.text, bb.w / 2 + 16, bb.h * 0.74, -9 + jit, t - st.t);   // sobre a gravura escura, tinta opaca
      else if (e.type === 'ticket') {   // faixa de baixo do ingresso, sob a observação; a quina mais baixa fica dentro do papel
        const rot = -4 + jit / 2, a = Math.abs(rot) * RAD, ext = Math.sin(a) * (c.width - 12) / 2 + Math.cos(a) * (c.height - 12) / 2;
        stamp(st.text, 40 + c.width / 2, bb.h - 16 - ext, rot, t - st.t);
      }
      else if (e.type === 'note') stamp(st.text, 30 + c.width / 2, bb.h - 54, -6 + jit, t - st.t);   // faixa livre de baixo, à esquerda: o papel seguinte pousa pela direita
      else stamp(st.text, bb.w - c.width / 2 - 10, bb.h * 0.72, -9 + jit, t - st.t);
    }
  };
  card(e.type === 'ticket' ? ticketPath(bb.w, bb.h) : paperPath(`${e.type}${s.index}${idx}`, bb.w, bb.h), b.x + dx, b.y, rot, body, { scale: b.k });
}
function ticketBody(e, b, lt) {
  dashedRect(14, 14, b.w - 28, b.h - 28, TH.ink, 2, [8, 7]);
  text(e.label.toUpperCase(), 44, 72, fm(28, 600), TH.accentInk);
  const px = fitPx(e.value, 800, 100, b.w - 88 - (e.icon ? 170 : 0) - (e.count ? 12 : 0));
  iconSpot(e, b.w - 112, (b.h - (b.band || 0)) / 2 - 4, 116, lt);   // alinhado ao valor, fora da faixa do carimbo
  if (e.count) odometer(e.value, 42, 182, px, (lt - 0.15) / 0.9, TH.ink);
  else text(e.value, 42, 182, fd(800, px), TH.ink);
  if (e.note) text(e.note, 44, 236, fm(26, 500), TH.inkMuted);
}
function mapBody(e, b, lt) {
  if (!GEO) return;
  const pad = 30, top = 70;
  text(e.label.toUpperCase(), pad, 50, fm(26, 600), TH.accentInk);
  const mw = b.w - 2 * pad, mh = b.h - top - pad, sc = Math.min(mw / GEO.w, mh / GEO.h);
  const ox = pad + (mw - GEO.w * sc) / 2, oy = top + (mh - GEO.h * sc) / 2;
  const [px, py] = GEO.proj(e.pin[1], e.pin[0]);
  g.save(); g.translate(ox, oy); g.scale(sc, sc);
  g.fillStyle = TH.paperEdge; for (const p of GEO.states.values()) g.fill(p);
  const fill = smooth((lt - 0.3) / 0.7);              // o estado se pinta a partir do alfinete
  if (fill > 0 && GEO.states.has(e.uf)) { g.save(); g.beginPath(); g.arc(px, py, fill * 1100, 0, TAU); g.clip(); g.fillStyle = TH.accent; g.fill(GEO.states.get(e.uf)); g.restore(); }
  g.lineWidth = 1.6 / sc; g.strokeStyle = TH.ink; g.lineJoin = 'round'; for (const p of GEO.states.values()) g.stroke(p);
  g.restore();
  const cx = ox + px * sc, cy = oy + py * sc, drop = spring(lt - 0.42, 260, 16), ring = clamp((lt - 0.55) / 0.7);
  if (ring > 0 && ring < 1) { g.save(); g.strokeStyle = TH.accentInk; g.lineWidth = 5 * (1 - ring); g.beginPath(); g.arc(cx, cy, 10 + 70 * outCubic(ring), 0, TAU); g.stroke(); g.restore(); }
  if (lt > 0.42) {
    const y = cy - (1 - drop) * 110;
    g.save(); g.strokeStyle = TH.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, y); g.lineTo(cx, y - 30); g.stroke();
    g.fillStyle = TH.ink; g.beginPath(); g.arc(cx, y - 36, 12, 0, TAU); g.fill(); g.restore();
    if (e.pinLabel) { g.font = fm(26, 600); const lw = g.measureText(e.pinLabel.toUpperCase()).width;
      g.save(); g.globalAlpha = clamp((lt - 0.6) / 0.08);
      rule(cx + 20, y - 58, lw + 20, 36, TH.ink); text(e.pinLabel.toUpperCase(), cx + 30, y - 31, fm(26, 600), TH.paper); g.restore(); }
  }
}
function checklistBody(e, b, lt) {
  iconSpot(e, b.w - 78, 66, 84, lt);
  text(e.title.toUpperCase(), 36, 56, fm(26, 600), TH.accentInk);
  rule(36, 72, b.w - 72, 2, TH.ink);
  e.items.forEach((it, i) => {
    const y = 108 + i * 76;
    g.save(); g.strokeStyle = TH.ink; g.lineWidth = 3.5; g.strokeRect(36, y, 44, 44); g.restore();
    text(it, 104, y + 37, fd(600, 48), TH.ink);
    const u = clamp((lt - 0.45 - i * 0.3) / 0.2);       // visto à caneta, uma linha de cada vez
    if (u > 0) { const P = [[44, y + 22], [56, y + 36], [86, y - 6]], seg = u * 2;
      g.save(); g.strokeStyle = TH.accentInk; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P[0]);
      if (seg <= 1) g.lineTo(P[0][0] + (P[1][0] - P[0][0]) * seg, P[0][1] + (P[1][1] - P[0][1]) * seg);
      else { g.lineTo(...P[1]); g.lineTo(P[1][0] + (P[2][0] - P[1][0]) * (seg - 1), P[1][1] + (P[2][1] - P[1][1]) * (seg - 1)); }
      g.stroke(); g.restore(); }
  });
}
// Citação: aspas grandes na cor de destaque, texto revelado linha a linha, atribuição em máquina de escrever
function quoteBody(e, b, lt) {
  if (e.by) text(e.by.toUpperCase(), 118, 58, fm(22, 600), TH.accentInk);
  text('“', 22, 172, fd(800, 180), TH.accentInk);
  const lines = wrapText(e.text, fd(600, 50), b.w - 150);
  lines.forEach((ln, i) => { const u = outCubic((lt - 0.2 - i * 0.16) / 0.35);
    g.save(); g.beginPath(); g.rect(114, 72 + i * 58, (b.w - 134) * u, 70); g.clip(); text(ln.text, 118, 122 + i * 58, fd(600, 50), TH.ink); g.restore(); });
}
// Foto em gravura, impressa por uma varredura, com moldura fina, etiqueta opcional, fita e crédito obrigatório
function photoBody(e, b, lt) {
  const [, , iw, ih] = PHOTO[e.variant || 'portrait'], key = Timeline.photoKey(e), m = MEDIA.photos[key];
  const eg = e.line ? lineArt(key, iw, ih) : engraving(key, iw, ih, e.focus, e.zoom);
  if (eg) { const u = outCubic((lt - 0.1) / 0.8); g.save(); g.beginPath(); g.rect(20, 20, iw * u, ih); g.clip(); g.drawImage(eg, 20, 20); g.restore(); }
  g.save(); g.strokeStyle = TH.ink; g.lineWidth = 1.5; g.strokeRect(20, 20, iw, ih); g.restore();
  if (e.label) { const lab = e.label.toUpperCase(); g.font = fm(24, 600); const lw = g.measureText(lab).width;
    g.save(); g.globalAlpha = clamp((lt - 0.7) / 0.06); rule(32, 34, lw + 24, 40, TH.ink); text(lab, 44, 62, fm(24, 600), TH.paper); g.restore(); }
  if (m) {   // crédito: encurta o autor até caber, nunca a licença
    g.font = fm(17, 500); let au = m.author.toUpperCase(); const lic = ` · ${m.license.toUpperCase()}`, kind = (m.kind || 'foto').toUpperCase();   // "kind": "charge" em media.json
    while (g.measureText(`${kind}: ${au}${lic}`).width > iw && au.length > 4) au = `${au.slice(0, -2)}…`;
    text(`${kind}: ${au}${lic}`, 20, b.h - 24, fm(17, 500), TH.inkMuted);
  }
  tape(34, 6, -38); tape(b.w - 34, 6, 38);
}
function noteBody(e, b, lt) {
  iconSpot(e, b.w - 84, b.h / 2, 96, lt);
  text(e.label.toUpperCase(), 36, 56, fm(24, 600), TH.accentInk);
  const room = b.w - 72 - (e.icon ? 150 : 0);   // o texto não passa por baixo do desenho
  let px = 54, lines = wrapText(e.text, fd(600, px), room);
  while (px > 36 && 100 + lines.length * px * 1.12 > b.h - 20 - (b.band || 0)) { px -= 4; lines = wrapText(e.text, fd(600, px), room); }   // encolhe até caber acima da faixa do carimbo
  lines.forEach((ln, i) => text(ln.text, 36, 100 + px * 0.95 + i * px * 1.12, fd(600, px), TH.ink));
}

function drawOpen(s, t) {
  const lt = t - s.start, x = 60, y = 230, w = 960, cutY = 520;
  const cut = clamp(0.12 + 0.88 * (lt - K.openCut[0]) / (K.openCut[1] - K.openCut[0])), fall = Math.max(0, lt - K.openDrop), lift = spring(lt - K.openDrop, 180, 16);
  // Cabeçalho de jornal: até o corte terminar é uma folha só; depois, duas peças com bordas novas
  const whole = lt < K.openDrop;
  if (whole) card(paperPath('openSheet', w, cutY + 300), x, y, 0, () => { newsprint(cutY); masthead(); });
  else card(paperPath('openTop', w, cutY), x, y - 14 * lift, -2.2 * lift, masthead, { shadow: 1 + 0.9 * lift });
  function masthead() {
    rule(44, 42, w - 88, 4, TH.ink); rule(44, 52, w - 88, 1.5, TH.ink);
    if (EP.edition !== false) text(`EDIÇÃO Nº ${String(EP.edition || 1).padStart(3, '0')}`, 44, 96, fm(24, 600), TH.ink);   // vídeo avulso: "edition": false
    if (EP.series) text(EP.series.toUpperCase(), w - 44, 96, fm(26, 600), TH.accentInk, 'right');   // série: nome no lugar do slogan
    else text('NOTÍCIAS DO DIA, RECORTADAS', w - 44, 96, fm(24, 600), TH.inkMuted, 'right');
    const nm = EP.name || 'Recorte Atual', [a, b = ''] = nm.split(nm.includes('|') ? '|' : ' ');   // "|" escolhe onde o nome quebra
    const px = Math.min(fitPx(a, 800, 196, w - 72), fitPx(b, 800, 196, w - 72));
    text(a, 36, 276, fd(800, px), TH.ink); text(b, 36, 430, fd(800, px), TH.accentInk);
    for (const e of s.elements) if (e.type === 'circle' && t >= e.t) {   // caneta circulando uma palavra do nome (vídeo avulso)
      const want = Timeline.norm(e.word); g.font = fd(800, px); const sp = g.measureText(' ').width;
      [[a, 276], [b, 430]].forEach(([str, by]) => { let x0 = 36;
        for (const wd of str.split(' ')) { const ww = g.measureText(wd).width;
          if (Timeline.norm(wd) === want) penCircle(x0 + ww / 2, by - px * 0.33, ww / 2 + 18, px * 0.52, outCubic((t - e.t) / 0.45), hashStr(e.word));
          x0 += ww + sp; } });
    }
    rule(44, 458, w - 88, 1.5, TH.ink);
    const date = (s.dateLine || '').toUpperCase(), n = Math.floor(clamp((lt - 0.2) / 0.5) * date.length);
    text(date.slice(0, n), 44, 498, fm(26, 600), TH.ink);
  }
  function newsprint(oy) {   // colunas de texto fingido, só para parecer jornal
    g.fillStyle = TH.rule;
    for (let c = 0; c < 3; c++) for (let l = 0; l < 6; l++) g.fillRect(44 + c * 300, oy + 40 + l * 38, 270 - ((l * 37 + c * 11) % 5) * 22, 14);
  }
  // Índice do dia, datilografado; com mais de 3 itens a lista sobe e aperta para caber acima da legenda.
  // Vídeo avulso com foto na abertura (photo no "show" de uma fala da abertura): a foto ocupa o lugar do índice
  const openPhotos = s.elements.filter((e) => e.type === 'photo');
  const ni = (s.items || []).length, dense = ni > 3, iy = dense ? 820 : 860, step = dense ? 92 : 104;
  if (!openPhotos.length && lt > K.indexStart - 0.2) {
    const lbl = s.indexLabel || 'HOJE';   // vídeo avulso: "indexLabel" no segmento open
    g.font = fm(28, 600); const rx = s.indexLabel ? 70 + g.measureText(lbl).width + 26 : 170;
    text(lbl, 70, iy, fm(28, 600), TH.fg);
    rule(rx, iy - 10, (1010 - rx) * outCubic((lt - K.indexStart + 0.2) / 0.5), 2, TH.fg);
  }
  (openPhotos.length ? [] : s.items || []).forEach((it, i) => {
    const t0 = K.indexStart + i * K.indexGap, n = Math.floor((lt - t0) * K.indexCps);
    if (n <= 0) return;
    const y = iy + 88 + i * step;
    text(pad2(i + 1), 70, y, fm(dense ? 30 : 34, 600), TH.accent);
    text(it.slice(0, n), 150, y, fd(600, dense ? 52 : 58), TH.fg);
  });
  // A parte de baixo da folha cai depois do corte (gravidade, função do tempo)
  if (!whole && fall < 1.4) {
    const dy = 0.5 * 4200 * fall * fall + 90 * fall;
    card(paperPath('openLow', w, 300), x + fall * 70, y + cutY + dy, fall * 24, () => newsprint(0));
  }
  if (whole) {
    g.save(); g.setLineDash([16, 12]); g.lineWidth = 3; g.strokeStyle = TH.ink; g.beginPath();
    g.moveTo(x + 10 + cut * (w - 20), y + cutY + 2); g.lineTo(x + w - 10, y + cutY + 2); g.stroke(); g.restore();
    scissors(x - 30 + cut * (w + 60), y + cutY + 2, 0, Math.abs(Math.sin(cut * Math.PI * 4.5)), TH.ink);
  }
  // A foto da abertura entra deslizando da direita por cima de tudo, embaixo do cabeçalho; carimbo "on: last" bate nela
  openPhotos.forEach((e) => { if (t < e.t) return; const [bw, bh] = visualSize(e);
    drawVisual(s, e, s.elements.indexOf(e), { x: (LW - bw) / 2, y: 770, w: bw, h: bh, bw, bh, k: 1, band: 0, rot: -1.4, side: 1 }, t); });
}

function drawCurio(s, t) {
  const lt = t - s.start, x = 70, y = 250, w = 940, h = 1000;
  card(paperPath('curio', w, h), x, y, -1.2, () => {
    text((s.label || 'Neste dia').toUpperCase(), 44, 72, fm(30, 600), TH.accentInk);
    text((s.date || '').toUpperCase(), w - 44, 72, fm(30, 600), TH.ink, 'right');
    rule(44, 100, w - 88, 3, TH.accentInk);
    for (let ly = 164; ly < h - 60; ly += 64) rule(44, ly, w - 88, 1.5, TH.rule);
    odometer(String(s.year), 36, 360, 250, (lt - K.yearStart) / 1.0, TH.ink);
    wrapText(s.text, fd(600, 60), 470).forEach((ln, i) => { const u = outCubic((lt - 0.9 - i * 0.18) / 0.4);
      g.save(); g.beginPath(); g.rect(40, 440 + i * 70, 500 * u, 84); g.clip(); text(ln.text, 44, 500 + i * 70, fd(600, 60), TH.ink); g.restore(); });
    const sh = GEO && GEO.shapes.get(s.shape);
    if (sh) {   // contorno do estado traçado à caneta, depois preenchido de baixo para cima
      const bx = 548, by = 410, bw = 348, bh = 400, sc = Math.min(bw / sh.w, bh / sh.h), ox = bx + (bw - sh.w * sc) / 2, oy = by + (bh - sh.h * sc) / 2;
      const u = clamp((lt - K.shapeStart) / 0.9), f = smooth((lt - K.shapeStart - 0.8) / 0.4);
      g.save(); g.translate(ox, oy); g.scale(sc, sc);
      if (f > 0) { g.save(); g.beginPath(); g.rect(0, sh.h * (1 - f), sh.w, sh.h * f + 2); g.clip(); g.fillStyle = TH.accent; g.fill(sh.p); g.restore(); }
      g.lineWidth = 4 / sc; g.strokeStyle = TH.ink; g.lineJoin = 'round'; g.setLineDash([sh.len * u, sh.len]); g.stroke(sh.p);
      g.restore();
    }
    if (s.photo && !sh) {   // foto em gravura no lugar do contorno, presa com fita sobre a ficha
      const pe = { ...s.photo, type: 'photo', variant: 'small' }, pl = lt - K.shapeStart, k = spring(pl, 200, 18);
      if (pl > 0) card(paperPath('curioPhoto', 340, 440), 556, 372 + (1 - k) * 70, 2.2, () => photoBody(pe, { w: 340, h: 440 }, pl));
    }
    text(`FONTE: ${(s.source || '').toUpperCase()}`, 44, h - 44, fm(24, 500), TH.inkMuted);
    // Carimbos: o primeiro embaixo do texto; o segundo, menor, no canto de cima à direita do ano; o terceiro embaixo do contorno
    const SPOTS = [[290, h - 190, -9, 1], [780, 250, 5, 0.8], [700, h - 130, 6, 1]];   // x, y, giro, escala
    s.elements.filter((e) => e.type === 'stamp').forEach((e, i) => { const [sx, sy, sr, sk] = SPOTS[Math.min(i, SPOTS.length - 1)];
      g.save(); g.translate(sx, sy); g.scale(sk, sk); stamp(e.text, 0, 0, sr, t - e.t); g.restore(); });
  });
}

function drawNumbers(s, t) {
  const lt = t - s.start, w = 900, h = s.rows ? 250 + s.rows.length * 100 : s.series ? 700 : 540, x = 90, y = MID - h / 2;
  card(ticketPath(w, h), x, y, 1.4, () => {
    dashedRect(16, 16, w - 32, h - 32, TH.ink, 2, [8, 7]);
    text(s.label.toUpperCase(), 60, 100, fm(34, 600), TH.accentInk);
    (s.rows || []).forEach((r, i) => {   // tabela: uma linha por item, entrando da esquerda, com desenho à caneta
      const y0 = 140 + i * 100, rl = lt - K.numStart - i * K.rowGap;
      if (rl < 0) return;
      g.save(); g.beginPath(); g.rect(40, y0, (w - 80) * outCubic(rl / 0.35), 100); g.clip();
      iconSpot({ icon: r.icon }, 104, y0 + 46, 64, rl + 0.2);
      text(r.label, 170, y0 + 54, fd(600, 50), TH.ink);
      if (r.note) text(r.note.toUpperCase(), 170, y0 + 86, fm(22, 500), TH.inkMuted);
      text(r.value, w - 60, y0 + 60, fd(800, 60), TH.ink, 'right');
      rule(60, y0 + 99, w - 120, 1.5, TH.rule);
      g.restore();
    });
    if (s.value) odometer(s.value, w / 2, 300, 190, (lt - K.numStart) / 1.0, TH.ink, 'center');
    if (s.delta != null) {
      const d = `${Math.abs(s.delta).toFixed(1).replace('.', ',')}%${s.deltaLabel ? ` ${s.deltaLabel.toUpperCase()}` : ''}`, down = s.delta < 0;
      g.font = fm(40, 600); const dw = g.measureText(d).width, cx = w / 2 - (dw + 44) / 2;
      g.save(); g.globalAlpha = clamp((lt - K.numStart - 0.9) / 0.05); g.fillStyle = TH.accentInk; g.beginPath();
      if (down) { g.moveTo(cx, 344); g.lineTo(cx + 30, 344); g.lineTo(cx + 15, 370); } else { g.moveTo(cx, 370); g.lineTo(cx + 30, 370); g.lineTo(cx + 15, 344); }
      g.fill(); text(d, cx + 44, 372, fm(40, 600), TH.accentInk); g.restore();
    }
    if (s.series) chart(s.series, 90, 430, w - 180, 140, lt - K.chartStart);
    if (s.note) text(s.note.toUpperCase(), 60, h - 48, fm(22, 500), TH.inkMuted);
    // Carimbo de uma fala: a tabela entra em 1 s e fica parada enquanto a voz lê; ele bate no canto de cima, à direita,
    // ao lado do rótulo (embaixo ele cobria a nota da fonte)
    for (const e of s.elements) if (e.type === 'stamp') { const c = stampCanvas(e.text); stamp(e.text, w - c.width / 2 - 50, 92, -7, t - e.t); }
  });
}
// Gráfico de linha desenhado à caneta, ponto a ponto, com o primeiro e o último valor escritos
function chart(series, x, y, w, h, lt) {
  if (lt < 0) return;
  const vs = series.map((p) => p.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * 0.18 || 0.01, n = series.length;
  const X = (i) => x + (w * i) / (n - 1), Y = (v) => y + h - ((v - lo + pad) / (hi - lo + 2 * pad)) * h;
  rule(x, y + h + 6, w, 1.5, TH.rule);
  const u = clamp(lt / 1.2) * (n - 1), i0 = Math.floor(u), f = u - i0;
  g.save(); g.strokeStyle = TH.accentInk; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X(0), Y(vs[0]));
  for (let i = 1; i <= i0; i++) g.lineTo(X(i), Y(vs[i]));
  if (i0 + 1 < n && f > 0) g.lineTo(X(i0) + (X(i0 + 1) - X(i0)) * f, Y(vs[i0]) + (Y(vs[i0 + 1]) - Y(vs[i0])) * f);
  g.stroke(); g.restore();
  const val = (v) => v.toFixed(2).replace('.', ',');
  series.forEach((p, i) => {
    if (i > u + 1e-6) return;
    g.fillStyle = TH.ink; g.beginPath(); g.arc(X(i), Y(p.v), 8, 0, TAU); g.fill();
    text(p.d.toUpperCase(), X(i), y + h + 44, fm(20, 500), TH.inkMuted, 'center');
    if (i === 0 || i === n - 1) text(val(p.v), X(i), Y(p.v) - 22, fm(26, 600), TH.ink, 'center');
  });
}

function drawClose(s, t) {
  const lt = t - s.start, x = 70, w = 940, in_ = 26;
  // Fontes e créditos de fotos crescem com o número de notícias: o cupom cresce junto (até não encostar na legenda)
  // Rótulos trocáveis para vídeo avulso ("sourcesLabel", "creditsLabel" no segmento close)
  const src = wrapText(`${s.sourcesLabel || 'FONTES DE HOJE'}: ${(s.sources || []).join(' · ')}`.toUpperCase(), fm(22, 500), w - 132);
  const credits = [...new Set(Object.values(MEDIA.photos).filter((m) => !m.coverOnly).map((m) => `${m.author}, ${m.license}`))];   // o mesmo acervo aparece uma vez só; a foto só da capa leva o crédito na capa
  const cred = credits.length ? wrapText(`${s.creditsLabel || 'FOTOS'}: ${credits.join(' · ')}`.toUpperCase(), fm(22, 500), w - 132) : [];
  const disc = s.disclaimer ? wrapText(s.disclaimer.toUpperCase(), fm(22, 600), w - 132) : [];
  const extra = (cred.length ? cred.length + 0.5 : 0) + (disc.length ? disc.length + 0.5 : 0);
  const h = Math.min(1100, Math.max(900, 650 + (src.length + extra) * 32 + 50)), y = MID - h / 2;
  const u = clamp((lt - K.closeCut[0]) / (K.closeCut[1] - K.closeCut[0])), lift = spring(lt - K.closeCut[1], 200, 18);
  card(paperPath('coupon', w, h), x, y - 16 * lift, -2 * lift, () => {
    dashedRect(in_, in_, w - 2 * in_, h - 2 * in_, TH.ink, 3, [14, 10]);
    text('RECORTE E GUARDE', 66, 112, fm(30, 600), TH.accentInk);
    const nm = (EP.name || 'Recorte Atual').replace('|', ' '), px = fitPx(nm, 800, 136, w - 132);
    text(nm, 60, 268, fd(800, px), TH.ink);
    text(s.tagline || '', 66, 350, fd(500, 54), TH.ink);
    rule(66, 396, w - 132, 2, TH.ink);
    text((s.cta || '').toUpperCase(), 66, 474, fm(38, 600), TH.ink);
    if (EP.handle) text(EP.handle, 64, 546, fd(700, fitPx(EP.handle, 700, 58, 380)), TH.accentInk);   // o @ da página, como se escreve (minúsculas)
    src.forEach((ln, i) => text(ln.text, 66, 650 + i * 32, fm(22, 500), TH.inkMuted));
    cred.forEach((ln, i) => text(ln.text, 66, 650 + (src.length + 0.5) * 32 + i * 32, fm(22, 500), TH.inkMuted));   // crédito de todas as fotos do dia
    disc.forEach((ln, i) => text(ln.text, 66, 650 + (src.length + (cred.length ? cred.length + 0.5 : 0) + 0.5 + i) * 32, fm(22, 600), TH.accentInk));
    for (const e of s.elements) if (e.type === 'stamp') { const c = stampCanvas(e.text); stamp(e.text, w - c.width / 2 - 60, 528, -8, t - e.t); }
    if (u > 0 && u < 1) {   // a tesoura contorna o tracejado, no sentido horário
      const P = 2 * (w - 2 * in_) + 2 * (h - 2 * in_); let d = u * P, px2, py2, ang;
      const ww = w - 2 * in_, hh = h - 2 * in_;
      if (d < ww) { px2 = in_ + d; py2 = in_; ang = 0; }
      else if ((d -= ww) < hh) { px2 = w - in_; py2 = in_ + d; ang = Math.PI / 2; }
      else if ((d -= hh) < ww) { px2 = w - in_ - d; py2 = h - in_; ang = Math.PI; }
      else { d -= ww; px2 = in_; py2 = h - in_ - d; ang = -Math.PI / 2; }
      scissors(px2, py2, ang, Math.abs(Math.sin(u * P / 70)), TH.ink);
    }
  }, { shadow: 1 + 1.2 * lift });
}

// ---------- legenda ----------
function drawCaptions(t) {
  // A troca de bloco cai sempre na virada de um frame de 30 fps: os sub-frames do desfoque de movimento não
  // misturam dois textos
  const tq = Math.floor(t * 30 + 1e-6) / 30, ci = TL.captions.findIndex((c) => tq >= c.start && tq < c.end);
  if (ci < 0) return;
  const c = TL.captions[ci], px = 56, font = fd(600, px), maxW = 860;
  const key = `cap${ci}`;
  if (!LAYOUT.has(key)) {   // quebra de linha da legenda, guardando a posição de cada palavra
    g.save(); g.font = font; const sp = g.measureText(' ').width, lines = []; let cur = [], cw = 0;
    for (const wd of c.words) { const ww = g.measureText(wd.text).width; if (cur.length && cw + sp + ww > maxW) { lines.push(cur); cur = []; cw = 0; }
      cur.push({ ...wd, x: cur.length ? cw + sp : 0, w: ww }); cw = (cur.length > 1 ? cw + sp : 0) + ww; }
    if (cur.length) lines.push(cur); g.restore(); LAYOUT.set(key, lines);
  }
  const lines = LAYOUT.get(key), h = 44 + lines.length * px * 1.2, x = 70, w = 940;
  g.save(); g.translate(x, CAP_Y); g.rotate(-0.5 * RAD);
  const p = paperPath(`capstrip${lines.length}`, w, h, 1.4);
  g.save(); g.translate(6, 9); g.fillStyle = TH.shadow; g.fill(p); g.restore();
  g.fillStyle = TH.paper; g.fill(p); g.save(); g.clip(p); g.fillStyle = GRAIN; g.fillRect(0, 0, w, h); g.restore();
  if (TH.cardLine) { g.lineWidth = 2; g.strokeStyle = TH.cardLine; g.stroke(p); }
  lines.forEach((ln, i) => {
    const by = 22 + px * 0.95 + i * px * 1.2;
    for (const wd of ln) {
      if (wd.key && t >= wd.start - 0.03) rule(40 + wd.x - 6, by - px * 0.66, (wd.w + 12) * smooth((t - wd.start + 0.03) / 0.16), px * 0.82, TH.marker);
      text(wd.text, 40 + wd.x, by, font, TH.ink);
    }
  });
  g.restore();
}

// ---------- câmera ----------
// Tremida curta nos acertos fortes (carimbo, recorte que se solta), amortecida e com fase fixa
const IMPACTS = [];
for (const s of TL.segs) {
  for (const e of s.elements) if (e.type === 'stamp') IMPACTS.push({ t: e.t, a: 8 });
  if (s.kind === 'open') IMPACTS.push({ t: s.start + K.openDrop, a: 3 });
}
function shake(t) {
  let x = 0, y = 0, r = 0;
  for (const m of IMPACTS) { const u = t - m.t; if (u < 0 || u > 0.45) continue;
    const e = Math.exp(-u * 13) * m.a; x += e * Math.sin(u * TAU * 17 + m.t * 7); y += e * Math.cos(u * TAU * 21 + m.t * 3); r += e * 0.0008 * Math.sin(u * 55); }
  return { x, y, r };
}
const DRAW = { open: drawOpen, story: drawStory, curio: drawCurio, numbers: drawNumbers, close: drawClose };
function page(s, t, oy) {
  const z = 1 + 0.014 * smooth((t - s.start) / 9);     // aproximação lenta dentro da página
  g.save(); g.translate(0, oy); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  DRAW[s.kind](s, t); g.restore();
}

window.seek = (t) => {
  t = clamp(t, 0, DUR - 1e-6);
  frame(); g.translate(OX, OY); g.scale(FIT, FIT);
  g.drawImage(BG, 0, 0);
  const sh = shake(t);
  g.save(); g.translate(540 + sh.x, 960 + sh.y); g.rotate(sh.r); g.translate(-540, -960);
  let i = TL.segs.findIndex((s) => t >= s.start && t < s.end); if (i < 0) i = TL.segs.length - 1;
  const s = TL.segs[i], k = i > 0 ? spring(t - s.start, K.pageK, K.pageD) : 1;
  if (k < 0.999) page(TL.segs[i - 1], t, -k * LH);      // avanço de papel: a página velha sobe, a nova vem de baixo
  page(s, t, (1 - k) * LH);
  g.restore();
  drawCaptions(t);
};
