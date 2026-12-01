// Trilha e efeitos do Recorte Atual, sintetizados em código (sementes fixas: toda execução grava o mesmo arquivo).
//   node sound.mjs music episodes/2026-10-11   → audio/track.wav: jazz de redação, Rhodes + baixo + escovinha + chiado de vinil
//   node sound.mjs sfx episodes/2026-10-11     → cues.json + audio/sfx.wav: deixas tiradas de timeline.js (precisa de beats.json)
// A trilha termina num compasso inteiro (Timeline.duration) e fecha em ré menor depois de uma dominante.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const Timeline = createRequire(import.meta.url)('./films/daily/timeline.js');
const [MODE, dirArg] = process.argv.slice(2);
const DIR = resolve(dirArg || '.');
const EP = JSON.parse(readFileSync(join(DIR, 'episode.json'), 'utf8'));
const TIMING = JSON.parse(readFileSync(join(DIR, 'timing.json'), 'utf8'));
const SR = 48000, BPM = (EP.music && EP.music.bpm) || 92, BEAT = 60 / BPM, BAR = 4 * BEAT, TAU = Math.PI * 2;
const DUR = Timeline.duration(TIMING, BPM), N = Math.ceil(DUR * SR);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

function writeWav(file, chans) {
  const n = chans[0].length, c = chans.length, b = Buffer.alloc(44 + n * c * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * c * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20);
  b.writeUInt16LE(c, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * c * 2, 28); b.writeUInt16LE(c * 2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * c * 2, 40);
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, chans[k][i])) * 32767), 44 + (i * c + k) * 2);
  writeFileSync(file, b);
}
const normalize = (chans, peakTo) => { let p = 0; for (const ch of chans) for (const v of ch) p = Math.max(p, Math.abs(v)); if (p > 0) for (const ch of chans) for (let i = 0; i < ch.length; i++) ch[i] *= peakTo / p; };

function music() {
  const L = new Float32Array(N), R = new Float32Array(N), r = rng(92);
  const add = (i, v, pan) => { if (i >= 0 && i < N) { L[i] += v * (1 - pan * 0.7); R[i] += v * (1 + pan * 0.7); } };
  // Rhodes: FM com índice que cai depois do ataque + "tine" agudo curto; tremolo e flutuação de fita leves
  const rhodes = (t0, len, f, vel, pan) => {
    const i0 = Math.round(t0 * SR), n = Math.round((len + 1.1) * SR); let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, tg = t0 + t;
      ph += (TAU * f * (1 + 0.0012 * Math.sin(TAU * 0.55 * tg))) / SR;
      const I = 0.22 + 1.25 * Math.exp(-t * 9);
      const env = Math.min(1, t / 0.004) * Math.exp(-t * 1.5) * (t > len ? Math.exp(-(t - len) * 8) : 1);
      const v = (Math.sin(ph + I * Math.sin(ph)) + 0.16 * Math.sin(ph * 7.1) * Math.exp(-t * 26)) * env * vel * 0.1;
      add(i0 + i, v * (1 + 0.07 * Math.sin(TAU * 4.2 * tg)), pan);
    }
  };
  const bass = (t0, len, f, vel) => {
    const i0 = Math.round(t0 * SR), n = Math.round((len + 0.15) * SR); let ph = 0;
    for (let i = 0; i < n; i++) { const t = i / SR; ph += (TAU * f) / SR;
      const env = Math.min(1, t / 0.008) * Math.exp(-t * 2.4) * (t > len ? Math.exp(-(t - len) * 30) : 1);
      add(i0 + i, (Math.sin(ph) + 0.3 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph)) * env * vel * 0.3, 0); }
  };
  const kick = (t0, vel) => { const i0 = Math.round(t0 * SR); let ph = 0;
    for (let i = 0; i < 0.35 * SR; i++) { const t = i / SR; ph += (TAU * (46 + 60 * Math.exp(-t * 30))) / SR; add(i0 + i, Math.sin(ph) * Math.exp(-t * 10) * vel * 0.42, 0); } };
  const nz = rng(5);
  const brush = (t0, vel) => { const i0 = Math.round(t0 * SR); let a = 0, b = 0;
    for (let i = 0; i < 0.3 * SR; i++) { const t = i / SR, s = nz() * 2 - 1; a += 0.35 * (s - a); b += 0.03 * (s - b);
      add(i0 + i, (a - b) * Math.min(1, t / 0.012) * Math.exp(-t * 12) * vel * 0.22, 0.1); } };
  const hat = (t0, vel) => { const i0 = Math.round(t0 * SR); let a = 0;
    for (let i = 0; i < 0.08 * SR; i++) { const t = i / SR, s = nz() * 2 - 1; a += 0.5 * (s - a); add(i0 + i, (s - a) * Math.exp(-t * 60) * vel * 0.06, 0.3); } };

  // Seções: só teclado e baixo na abertura; bateria entra com a primeira notícia e sai no fechamento
  const segFirst = (k) => TIMING.lines[Timeline.lineId(k, 0)].start - Timeline.K.lead;
  const nSeg = EP.segments.length, bars = Math.round(DUR / BAR);
  const drumsIn = Math.max(1, Math.round(segFirst(1) / BAR)), drumsOut = Math.round(segFirst(nSeg - 1) / BAR);
  const PROG = [{ root: 38, notes: [53, 57, 60, 64] }, { root: 34, notes: [53, 57, 60, 62] }, { root: 31, notes: [53, 57, 58, 62] }, { root: 33, notes: [55, 58, 61, 64] }];
  for (let b = 0; b < bars; b++) {
    const last = b === bars - 1, ch = last ? PROG[0] : b === bars - 2 ? PROG[3] : PROG[b % 4];
    const next = b + 1 === bars - 1 ? PROG[0] : b + 1 === bars - 2 ? PROG[3] : PROG[(b + 1) % 4], t0 = b * BAR;
    const hits = last ? [[0, 3.6, 0.9]] : b % 2 ? [[0, 1.4, 0.8], [1.5, 0.9, 0.55], [3.5, 0.45, 0.4]] : [[0, 2.2, 0.85], [2.5, 1.2, 0.6]];
    for (const [bt, len, vel] of hits) ch.notes.forEach((m, k) => rhodes(t0 + bt * BEAT + k * 0.012, len * BEAT, hz(m), vel * (0.9 + 0.2 * r()), (k - 1.5) * 0.3));
    if (last) bass(t0, 3.4 * BEAT, hz(ch.root), 0.9);
    else { bass(t0, 1.5 * BEAT, hz(ch.root), 0.9); bass(t0 + 2 * BEAT, 1.2 * BEAT, hz(ch.root + 7), 0.75); bass(t0 + 3.5 * BEAT, 0.45 * BEAT, hz(next.root - 1), 0.6); }
    if (b >= drumsIn && b < drumsOut) {
      kick(t0, 1); kick(t0 + 2.5 * BEAT, 0.7);
      brush(t0 + BEAT, 1); brush(t0 + 3 * BEAT, 1);
      for (let e = 0; e < 8; e++) hat(t0 + (Math.floor(e / 2) + (e % 2 ? 0.56 : 0)) * BEAT, e % 2 ? 0.7 : 1);   // colcheias com swing leve
    }
  }
  // Vinil: estalos esparsos + chiado, independentes em cada canal
  for (const [ch, seed] of [[L, 31], [R, 37]]) { const v = rng(seed); let crack = 0, hp = 0;
    for (let i = 0; i < N; i++) { if (v() < 7 / SR) crack = (v() < 0.5 ? -1 : 1) * (0.02 + v() * 0.1); crack *= 0.82;
      const s = (v() * 2 - 1) * 0.004; hp += 0.05 * (s - hp); ch[i] += crack + (s - hp); } }
  // Mestre: passa-baixa suave (calor de fita) e saturação leve
  for (const ch of [L, R]) { let y = 0; const a = 1 - Math.exp(-TAU * 7500 / SR);
    for (let i = 0; i < N; i++) { y += a * (ch[i] - y); ch[i] = Math.tanh(y * 1.3) / 1.3; } }
  normalize([L, R], 0.8);
  writeWav(join(DIR, 'audio', 'track.wav'), [L, R]);
  console.log(`trilha: ${bars} compassos a ${BPM} bpm = ${DUR.toFixed(2)} s, bateria nos compassos ${drumsIn + 1}–${drumsOut} → audio/track.wav`);
}

// Efeitos: cada tipo é um som curto com variação por semente (duas batidas de carimbo nunca são idênticas)
function voice(type, seed) {
  const r = rng(seed), nz = () => r() * 2 - 1, mk = (sec, f) => { const y = new Float32Array(Math.round(sec * SR)); for (let i = 0; i < y.length; i++) y[i] = f(i / SR); return y; };
  let a = 0, b = 0, ph = 0;
  switch (type) {
    case 'paper': return mk(0.5, (t) => { const s = nz(); a += 0.45 * (s - a); b += 0.07 * (s - b);
      return (a - b) * Math.min(1, t / 0.07) * Math.exp(-Math.max(0, t - 0.07) * 8) * (0.75 + 0.25 * Math.sin(t * 150)) * 0.55; });
    case 'land': return mk(0.25, (t) => { ph += (TAU * (60 + 55 * Math.exp(-t * 30))) / SR; const s = nz(); a += 0.2 * (s - a);
      return Math.sin(ph) * Math.exp(-t * 26) * 0.6 + a * Math.exp(-t * 80) * 0.5; });
    case 'stamp': return mk(0.4, (t) => { ph += (TAU * (42 + 40 * Math.exp(-t * 22))) / SR; const s = nz(); a += 0.4 * (s - a); b += 0.05 * (s - b);
      return Math.sin(ph) * Math.exp(-t * 14) * 0.9 + (a - b) * Math.exp(-t * 70) * 0.9 + Math.sin(TAU * 1150 * t) * Math.exp(-t * 60) * 0.04; });
    case 'type': { const f = 2000 + r() * 500; return mk(0.08, (t) => { const s = nz(); a += 0.6 * (s - a);
      return (s - a) * Math.exp(-t * 900) * 0.6 + Math.sin(TAU * f * t) * Math.exp(-t * 140) * 0.22 + Math.sin(TAU * 170 * t) * Math.exp(-t * 70) * 0.3; }); }
    case 'bell': return mk(1.6, (t) => [[2350, 1, 3.2], [5640, 0.35, 5], [9200, 0.12, 9]].reduce((v, [f, amp, d]) => v + Math.sin(TAU * f * t) * amp * Math.exp(-t * d), 0) * Math.min(1, t / 0.002) * 0.35);
    case 'snip': return mk(0.12, (t) => [0, 0.035].reduce((v, o) => { const u = t - o; return u < 0 ? v : v + Math.sin(TAU * 3200 * u) * Math.exp(-u * 90) * 0.35 + nz() * Math.exp(-u * 400) * 0.3; }, 0));
    case 'tick': return mk(0.03, (t) => Math.sin(TAU * 1700 * t) * Math.exp(-t * 320) * 0.5 + nz() * Math.exp(-t * 900) * 0.2);
    case 'pen': return mk(0.42, (t) => { const s = nz(); a += 0.3 * (s - a); b += 0.08 * (s - b);
      return (a - b) * Math.abs(Math.sin(TAU * 7 * t)) * Math.sin(Math.PI * Math.min(1, t / 0.42)) * 0.35; });
    case 'pop': return mk(0.22, (t) => { ph += (TAU * (300 + 600 * Math.exp(-t * 30))) / SR; return Math.sin(ph) * Math.exp(-t * 22) * 0.4; });
    default: throw new Error(`efeito desconhecido "${type}"`);
  }
}
function sfx() {
  const beats = JSON.parse(readFileSync(join(DIR, 'beats.json'), 'utf8'));
  const tl = Timeline.build(EP, TIMING, beats), cues = Timeline.cues(tl);
  for (const w of tl.warn) console.log(`  ⚠ ${w}`);
  writeFileSync(join(DIR, 'cues.json'), JSON.stringify(cues, null, 1));
  const x = new Float32Array(N);
  cues.forEach((c, k) => { const y = voice(c.type, 1000 + k), i0 = Math.round(c.t * SR); for (let i = 0; i < y.length && i0 + i < N; i++) x[i0 + i] += y[i] * c.gain; });
  normalize([x], 0.89);
  writeWav(join(DIR, 'audio', 'sfx.wav'), [x]);
  const count = cues.reduce((m, c) => ((m[c.type] = (m[c.type] || 0) + 1), m), {});
  console.log(`efeitos: ${cues.length} deixas (${Object.entries(count).map(([k, v]) => `${v} ${k}`).join(', ')}) → cues.json + audio/sfx.wav`);
}

if (MODE === 'music') music(); else if (MODE === 'sfx') sfx(); else throw new Error('uso: node sound.mjs music|sfx <pasta do episódio>');
