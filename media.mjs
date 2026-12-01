// Mídia do episódio: fotos com licença livre (Wikipédia → Wikimedia Commons) e desenhos de traço (Tabler Icons, MIT).
//   node media.mjs episodes/2026-10-11
// Fotos: cada { "type": "photo", "wiki": "Papa Leão XIV" } (título da Wikipédia em português) ou { "commons": "Arquivo.jpg" }
// vira img/<chave>.jpg. Só aceita a imagem livre da página (pilicense=free) e guarda autor, licença e link para o
// crédito que aparece na tela. Já baixada = não baixa de novo.
// Desenhos: todo campo "icon": "steering-wheel" vira a lista de traços do SVG (node_modules/@tabler/icons).
// Saída: media.json { photos: { chave: { file, author, license, licenseUrl, page } }, icons: { nome: [d, ...] } }
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const Timeline = createRequire(import.meta.url)('./films/daily/timeline.js');
const DIR = resolve(process.argv[2] || '.');
const EP = JSON.parse(readFileSync(join(DIR, 'episode.json'), 'utf8'));
const OUT = join(DIR, 'media.json');
const media = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { photos: {}, icons: {} };
media.photos ??= {}; media.icons ??= {};
const UA = 'NoticiasDiarias/0.1 (gerador de resumo diario; uso editorial)';
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function api(url) {   // a API da Wikimedia limita o ritmo: uma chamada por segundo, com nova tentativa
  for (let k = 0; k < 4; k++) {
    await pause(1100 * (k + 1));
    const r = await fetch(url, { headers: { 'User-Agent': UA } }), t = await r.text();
    if (r.ok && t.startsWith('{')) return JSON.parse(t);
  }
  throw new Error(`a Wikimedia não respondeu: ${url}`);
}
const strip = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// Papéis das falas + foto da curiosidade (segment.photo) + linhas de tabela com desenho (segment.rows)
const elements = EP.segments.flatMap((s) => [...s.lines.flatMap((l) => l.show || []),
  ...(s.photo ? [{ type: 'photo', ...s.photo }] : []), ...(s.rows || [])]);
// Foto só da capa (cover.photo como objeto): sai com coverOnly, e o cupom final do filme não lista o crédito dela
const filmKeys = new Set(elements.filter((x) => x.type === 'photo').map((x) => Timeline.photoKey(x)));
if (EP.cover && typeof EP.cover.photo === 'object') elements.push({ type: 'photo', ...EP.cover.photo, coverOnly: true });
mkdirSync(join(DIR, 'img'), { recursive: true });
for (const e of elements.filter((x) => x.type === 'photo')) {
  const key = Timeline.photoKey(e), only = e.coverOnly && !filmKeys.has(key) ? { coverOnly: true } : {};
  if (e.file) {   // imagem local já na pasta do episódio (vídeo avulso: a charge do Henfil), com o crédito escrito à mão
    if (!existsSync(join(DIR, e.file))) throw new Error(`imagem local não encontrada: ${e.file}`);
    if (!e.author || !e.license) throw new Error(`imagem local ${e.file} precisa de "author" e "license" (o crédito vai para a tela)`);
    media.photos[key] = { file: e.file, source: e.file, author: e.author, license: e.license, licenseUrl: '', page: e.page || '', ...(e.kind ? { kind: e.kind } : {}), ...only };
    console.log(`imagem local ${key}: ${e.author} · ${e.license}`);
    continue;
  }
  if (media.photos[key] && existsSync(join(DIR, media.photos[key].file))) { Object.assign(media.photos[key], only); continue; }
  let file = e.commons;
  if (!file) {
    const q = await api(`https://pt.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&pilicense=free&titles=${encodeURIComponent(e.wiki)}`);
    file = Object.values(q.query.pages)[0].pageimage;
    if (!file) throw new Error(`"${e.wiki}" não tem foto livre na Wikipédia; use "commons" com um arquivo escolhido à mão`);
  }
  const q = await api(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata|url&iiurlwidth=1100&titles=${encodeURIComponent(`File:${file.replace(/^(File|Arquivo):/, '')}`)}`);
  const info = Object.values(q.query.pages)[0].imageinfo?.[0];
  if (!info) throw new Error(`arquivo não encontrado no Commons: ${file}`);
  const m = info.extmetadata || {}, url = info.thumburl || info.url;
  const ext = (url.match(/\.(jpe?g|png)(\?|$)/i) || [, 'jpg'])[1].toLowerCase().replace('jpeg', 'jpg');
  await pause(1100);
  const img = Buffer.from(await (await fetch(url, { headers: { 'User-Agent': UA } })).arrayBuffer());
  writeFileSync(join(DIR, 'img', `${key}.${ext}`), img);
  media.photos[key] = { file: `img/${key}.${ext}`, source: file, author: strip(m.Artist?.value) || 'autor não informado',
    license: strip(m.LicenseShortName?.value), licenseUrl: m.LicenseUrl?.value || '', page: info.descriptionurl, ...only };
  console.log(`foto ${key}: ${media.photos[key].license}, ${media.photos[key].author} (${Math.round(img.length / 1024)} KB)`);
}

// Traços dos ícones: só os <path> visíveis (o primeiro, sem traço, é a caixa de 24×24)
const icons = new Set(elements.map((x) => x.icon).filter(Boolean));
for (const name of icons) {
  const f = join(ROOT, 'node_modules', '@tabler', 'icons', 'icons', 'outline', `${name}.svg`);
  if (!existsSync(f)) throw new Error(`ícone "${name}" não existe no Tabler Icons (veja tabler.io/icons)`);
  media.icons[name] = [...readFileSync(f, 'utf8').matchAll(/<path([^>]*)\/>/g)].filter((m) => !/stroke="none"/.test(m[1])).map((m) => m[1].match(/d="([^"]+)"/)[1]);
}
writeFileSync(OUT, JSON.stringify(media, null, 1));
console.log(`mídia: ${Object.keys(media.photos).length} fotos, ${icons.size} desenhos → media.json`);
