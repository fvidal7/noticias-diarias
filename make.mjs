// Monta um episódio a partir de episode.json: voz → trilha → batidas → efeitos → mix → assets do filme + index.html → capa.
//   node make.mjs episodes/2026-10-11              tudo
//   node make.mjs episodes/2026-10-11 --from sfx   recomeça de uma etapa (media, voice, music, beats, sfx, mix, assets, cover)
//   node make.mjs episodes/2026-10-11 --from assets  mudou só o texto da capa (episode.cover): reembute e refaz out/capa.png
//   node make.mjs episodes/2026-10-11 --retake 2   regrava (até 2 tomadas novas) as falas em que a revisão ouviu problema
// Depois, dentro da pasta do episódio:
//   node ../../engine/render.mjs --sheet                     folha de contato, um frame por batida
//   node ../../engine/render.mjs --format 9:16 --fps 30      render final (usa audio/mix.wav)
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const DIR = resolve(args.find((a) => !a.startsWith('--')) || '.');
const FROM = args.includes('--from') ? args[args.indexOf('--from') + 1] : 'media';
const EP = JSON.parse(readFileSync(join(DIR, 'episode.json'), 'utf8'));
const rel = (p) => relative(DIR, join(ROOT, p)).replace(/\\/g, '/');

function run(cmd, a, opts = {}) {
  const r = spawnSync(cmd, a, { cwd: DIR, stdio: opts.capture ? 'pipe' : 'inherit', encoding: 'utf8' });
  if (r.status) throw new Error(`${cmd} ${a.join(' ')} falhou${opts.capture ? `:\n${r.stderr}` : ''}`);
  return r;
}
// Loudness integrada (LUFS) de um arquivo, para equilibrar voz, trilha e efeitos antes do mix
function lufs(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128', '-f', 'null', '-'], { cwd: DIR, encoding: 'utf8' });
  return Number(r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+) LUFS/)[1]);
}
// Casca HTML: motion.js + assets do dia + o template. A capa é a mesma casca com cover.js no fim
const shell = (title, extra = []) => `<!doctype html>
<meta charset="utf-8">
<title>${title}</title>
<style>html,body{margin:0;background:#111}canvas{display:block;height:100vh;margin:0 auto}</style>
<canvas id="c"></canvas>
${[rel('engine/lib/motion.js'), 'episode.assets.js', rel('films/daily/themes.js'), rel('films/daily/timeline.js'), rel('films/daily/film.js'), ...extra]
  .map((s) => `<script src="${s}"></script>`).join('\n')}
`;

const STEPS = {
  media: () => run('node', [join(ROOT, 'media.mjs'), DIR]),
  voice: () => run('node', [join(ROOT, 'voice.mjs'), DIR, ...(args.includes('--retake') ? ['--retake', args[args.indexOf('--retake') + 1]] : [])]),
  music: () => run('node', [join(ROOT, 'sound.mjs'), 'music', DIR]),
  beats: () => run('python', [join(ROOT, 'engine', 'beats.py'), 'audio/track.wav', 'beats.json', '--bpm', String((EP.music && EP.music.bpm) || 92)]),
  sfx: () => run('node', [join(ROOT, 'sound.mjs'), 'sfx', DIR]),
  mix: () => {
    // Trilha ~11 LU abaixo da voz (e ainda abaixa quando ela fala); efeitos ~9 LU abaixo
    const v = lufs('audio/voice.wav'), m = lufs('audio/track.wav'), s = lufs('audio/sfx.wav');
    const md = (v - 11 - m).toFixed(1), sd = (v - 9 - s).toFixed(1);
    console.log(`mix: voz ${v} LUFS, trilha ${m} → ${md} dB, efeitos ${s} → ${sd} dB`);
    run('node', [join(ROOT, 'engine', 'mix.mjs'), '--music-db', md, '--sfx-db', sd]);
  },
  assets: () => {
    run('node', [join(ROOT, 'engine', 'embed.mjs'), 'episode.assets.js',
      `fraunces=${rel('assets/fonts/Fraunces-VF.ttf')}`, `plexMedium=${rel('assets/fonts/IBMPlexMono-Medium.ttf')}`,
      `plexSemi=${rel('assets/fonts/IBMPlexMono-SemiBold.ttf')}`, `geo=${rel('assets/geo/br_uf.json')}`,
      'episode=episode.json', 'timing=timing.json', 'beats=beats.json', 'media=media.json',
      ...Object.entries(JSON.parse(readFileSync(join(DIR, 'media.json'), 'utf8')).photos).map(([k, p]) => `photo_${k}=${p.file}`)]);
    writeFileSync(join(DIR, 'index.html'), shell(`${EP.name || 'Recorte Atual'} · ${EP.date}`));
    console.log('index.html pronto');
  },
  // Capa (docs/style_guide.md, "Capa"): um quadro só, desenhado por cover.js com os dados de episode.cover
  cover: () => {
    writeFileSync(join(DIR, 'capa.html'), shell(`Capa · ${EP.name || 'Recorte Atual'} · ${EP.date}`, [rel('films/daily/cover.js')]));
    run('node', [join(ROOT, 'engine', 'render.mjs'), '--film', 'capa.html', '--frame', '0', '--out', 'out/capa.png']);
  },
};
const order = Object.keys(STEPS);
if (!order.includes(FROM)) throw new Error(`etapa desconhecida "${FROM}"; use ${order.join(', ')}`);
for (const k of order.slice(order.indexOf(FROM))) { console.log(`\n== ${k}`); STEPS[k](); }
