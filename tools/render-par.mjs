// Render em pedaços paralelos: divide o filme em N trechos, renderiza todos ao mesmo tempo com o engine/render.mjs
// (--from/--dur, sem áudio) e emenda sem reencodar o vídeo; o áudio (audio/mix.wav) entra uma vez só, no fim.
// Vale porque o filme é função pura do tempo: cada trecho começa num quadro exato e o borrão de movimento (--sub)
// só mistura os subquadros do próprio quadro. Mesmo vídeo do render inteiro (H.264 yuv420p, CRF 16), em menos tempo.
//   cd episodes/AAAA-MM-DD && node ../../tools/render-par.mjs --format 9:16 --fps 30 [--parts 3] [--out out/film.mp4]
//   --low: prioridade baixa no Windows (para não travar o PC enquanto se usa); --from/--dur: só um trecho do filme
// Os outros argumentos vão direto para o render.mjs (--sub, --scale, --film...).
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { constants, setPriority } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const RENDER = fileURLToPath(new URL('../engine/render.mjs', import.meta.url));
const args = process.argv.slice(2);
const take = (name, def) => { const i = args.indexOf(`--${name}`); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (name) => { const i = args.indexOf(`--${name}`); if (i >= 0) args.splice(i, 1); return i >= 0; };
const PARTS = Math.max(1, Number(take('parts', 3)));
const OUT = resolve(take('out', 'out/film.mp4'));
const AUDIO = take('audio', existsSync('audio/mix.wav') ? 'audio/mix.wav' : 'none');
const FROM = Number(take('from', 0));
const DURARG = take('dur', null);
const LOW = flag('low');
if (LOW) setPriority(constants.priority.PRIORITY_LOW);   // os trechos, o Chromium e o ffmpeg que eles abrem herdam
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const FPS = Number(opt('fps', 60));
const FILM = resolve(opt('film', 'index.html'));

// Duração do filme: a mesma conta do render.mjs (DUR da página menos o início)
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(FILM).href);
const DUR = Number(DURARG ?? (await page.evaluate(() => DUR)) - FROM);
await browser.close();

// Trechos em quadros inteiros: o último vai até o fim (sem --dur), como o render inteiro
const frames = Math.round(DUR * FPS), per = Math.ceil(frames / PARTS);
const dir = `${OUT}.parts`;
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const parts = [];
for (let f = 0, k = 0; f < frames; f += per, k++) {
  const last = f + per >= frames;
  parts.push({ k, from: FROM + f / FPS, dur: last ? (DURARG ? DUR - f / FPS : null) : per / FPS, out: join(dir, `p${k}.mp4`) });
}

const t0 = Date.now();
console.log(`${parts.length} trechos de até ${per} quadros (${(per / FPS).toFixed(2)} s), ${frames} quadros no total${LOW ? ', prioridade baixa' : ''}`);
const runs = parts.map((p) => new Promise((ok, fail) => {
  const a = [RENDER, ...args, '--from', String(p.from), ...(p.dur != null ? ['--dur', String(p.dur)] : []), '--audio', 'none', '--out', p.out];
  const child = spawn('node', a, { stdio: ['ignore', 'pipe', 'pipe'] });
  let err = '';
  child.stdout.on('data', () => {});
  child.stderr.on('data', (d) => { err += d; });
  child.on('close', (c) => {
    if (c) return fail(new Error(`trecho ${p.k} (de ${p.from.toFixed(3)} s) falhou:\n${err.slice(-2000)}`));
    console.log(`trecho ${p.k} pronto em ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    ok();
  });
}));
await Promise.all(runs);

// Emenda: o vídeo é copiado como está; o áudio do mix entra uma vez, completado com silêncio e cortado no fim
writeFileSync(join(dir, 'list.txt'), parts.map((p) => `file '${p.out.replace(/\\/g, '/')}'`).join('\n'));
mkdirSync(dirname(OUT), { recursive: true });
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'),
  ...(AUDIO === 'none' ? [] : ['-ss', String(FROM), '-i', AUDIO, '-map', '0:v', '-map', '1:a', '-af', 'apad', '-c:a', 'aac', '-b:a', '256k']),
  '-c:v', 'copy', '-t', String(DUR), '-movflags', '+faststart', OUT], { stdio: 'inherit' });
if (ff.status) throw new Error('a emenda dos trechos falhou');
rmSync(dir, { recursive: true, force: true });
console.log(`render em ${parts.length} trechos: ${frames} quadros a ${FPS} fps${AUDIO === 'none' ? '' : ` + ${AUDIO}`} → ${OUT} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
