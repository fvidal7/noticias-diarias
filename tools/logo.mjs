// Gera a marca do Recorte Atual: SVG (tools/logo.py, letras em contorno) + PNG + prancha de apresentação.
//   node tools/logo.mjs [--out assets/brand] [--board docs/refs/logo.png] [--py outro/python.exe]
// As cores vêm de films/daily/themes.js: a paleta principal vai para a pasta da marca, as outras para variantes/.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = resolve(ROOT, opt('out', 'assets/brand')), BOARD = resolve(ROOT, opt('board', 'docs/refs/logo.png'));
const require = createRequire(import.meta.url);
const { THEMES } = require(join(ROOT, 'films', 'daily', 'themes.js'));
const { chromium } = require('playwright');

// 1. SVG (Python: HarfBuzz para o kerning e os contornos da Fraunces variável)
const py = opt('py') || [join(ROOT, '.venv', 'Scripts', 'python.exe'), join(ROOT, '.venv', 'bin', 'python')].find(existsSync);
if (!py) throw new Error('falta o ambiente Python do projeto (.venv com fonttools e uharfbuzz); veja README');
const tj = join(tmpdir(), 'recorte-themes.json'), mj = join(tmpdir(), 'recorte-logo-manifest.json');
writeFileSync(tj, JSON.stringify(THEMES));
mkdirSync(OUT, { recursive: true });
const r = spawnSync(py, [join(ROOT, 'tools', 'logo.py'), tj, OUT, mj], { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
if (r.status !== 0) throw new Error(`logo.py falhou:\n${r.stderr}`);
process.stdout.write(r.stdout);
const M = JSON.parse(readFileSync(mj, 'utf8'));
const svgOf = (name) => readFileSync(join(OUT, `${name}.svg`), 'utf8');
const sized = (svg, w, h) => svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${w}" height="${h}"`);

// 2. PNG: transparente onde não há fundo; o avatar já traz a cor da mesa
const browser = await chromium.launch();
const page = await browser.newPage();
for (const f of M.files) {
  const w = f.png_w, h = Math.round((f.png_w * f.h) / f.w);
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0;background:transparent">${sized(svgOf(f.name), w, h)}</body></html>`);
  await page.screenshot({ path: join(OUT, `${f.name}.png`), omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
}
console.log(`${M.files.length} PNG em ${OUT}`);

// 3. Prancha (1080 de largura, para ver no celular): 300 px aqui ≈ o avatar no perfil, 110 ≈ no feed, 48 ≈ nos comentários
const T = M.themes.oliva, mono = readFileSync(join(ROOT, 'assets', 'fonts', 'IBMPlexMono-SemiBold.ttf')).toString('base64');
const img = (name, w) => { const f = M.files.find((x) => x.name === name); return sized(svgOf(name), w, Math.round((w * f.h) / f.w)); };
const round = (name, px) => `<div style="width:${px}px;height:${px}px;border-radius:50%;overflow:hidden;flex:none">${img(name, px)}</div>`;
const label = (t, c) => `<div class="lb" style="color:${c}">${t}</div>`;
const panel = (bg, inner, pad = 56) => `<section style="background:${bg};padding:${pad}px">${inner}</section>`;
const variants = Object.keys(M.themes).filter((k) => k !== 'oliva').map((k) => {
  const t = M.themes[k];
  return panel(t.bg, `${label(`PALETA ${k.toUpperCase()}`, t.line ? t.ink : t.paper)}
    <div style="display:flex;align-items:center;gap:48px">${round(`variantes/avatar_${k}`, 260)}${img(`variantes/logo_${k}`, 560)}</div>`, 48);
}).join('');
const html = `<html><head><style>
  @font-face { font-family: Mono; src: url(data:font/ttf;base64,${mono}); }
  body { margin: 0; width: 1080px; background: ${T.bg}; }
  section { box-sizing: border-box; width: 1080px; }
  .lb { font: 600 24px Mono; letter-spacing: 0.04em; margin-bottom: 36px; }
  .row { display: flex; align-items: center; gap: 44px; }
</style></head><body>
  ${panel(T.bg, `${label('LOGO · TIRAS DE PAPEL', T.paper)}<div style="display:flex;justify-content:center;padding:20px 0 30px">${img('logo', 760)}</div>`, 64)}
  ${panel('#FFFFFF', `${label('AVATAR NO PERFIL · MODO CLARO', '#1C1D16')}<div class="row">${round('avatar', 300)}${round('avatar', 110)}${round('avatar', 48)}</div>`, 48)}
  ${panel('#000000', `${label('AVATAR NO PERFIL · MODO ESCURO', '#E7DFC9')}<div class="row">${round('avatar', 300)}${round('avatar', 110)}${round('avatar', 48)}</div>`, 48)}
  ${panel(T.bg, `${label('EM LINHA · PARA ESPAÇOS LARGOS', T.paper)}<div style="display:flex;justify-content:center;padding:10px 0 20px">${img('logo_linha', 900)}</div>`, 56)}
  ${panel('#FFFFFF', `${label('SOBRE FUNDO CLARO', '#1C1D16')}<div class="row" style="justify-content:space-between">${img('logo_claro', 560)}${img('simbolo_claro', 330)}</div>`, 56)}
  ${variants}
</body></html>`;
mkdirSync(dirname(BOARD), { recursive: true });
await page.setViewportSize({ width: 1080, height: 800 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: BOARD, fullPage: true });
await browser.close();
console.log('prancha:', BOARD);
