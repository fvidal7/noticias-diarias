// Coleta do dia: lê sources.json, agrupa a mesma notícia entre veículos, ranqueia e grava
//   episodes/<data>/news.json (tudo, para o roteiro) e episodes/<data>/news.md (resumo para ler e aprovar).
//   node news.mjs                         hoje (fuso de São Paulo), notícias das últimas 24 h
//   options: --date 2026-10-11 (só muda a pasta e a data da Wikipédia; os feeds são sempre "agora")
//            --hours 24  --top 12  --out episodes/<data>
// Sem dependências: RSS lido com regex (os feeds são RSS 2.0 simples), charset respeitado (Folha e UOL são latin-1).
// Ranking = quantos veículos cobrem + destaque no Google News + bate com o Google Trends, decaindo com a idade.
// Temas sensíveis (eleição, violência, saúde, tragédia) saem marcados review: true e nunca entram sem revisão humana.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const TODAY = opt('date', new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()));
const HOURS = Number(opt('hours', 24)), TOP = Number(opt('top', 12));
const OUT = opt('out', join('episodes', TODAY));
const SRC = JSON.parse(readFileSync(new URL('./sources.json', import.meta.url), 'utf8'));
const UA = 'NoticiasDiarias/0.1 (gerador de resumo diario; uso editorial)';
const NOW = Date.now();
const SKIP = new RegExp(SRC.skip.join('|'), 'i');     // serviço e conteúdo perene: loteria, horóscopo, "onde assistir"…

// ---------- rede e XML ----------
async function get(url, as = 'text') {
  const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const buf = await r.arrayBuffer();
  if (as === 'json') return JSON.parse(new TextDecoder().decode(buf));
  // Charset: cabeçalho HTTP, senão a declaração <?xml encoding?>, senão UTF-8
  const head = new TextDecoder('latin1').decode(buf.slice(0, 200));
  const cs = (r.headers.get('content-type')?.match(/charset=([\w-]+)/i) || head.match(/encoding=["']([\w-]+)/i) || [])[1] || 'utf-8';
  return new TextDecoder(cs.toLowerCase()).decode(buf);
}
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', laquo: '«', raquo: '»', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’' };
const unent = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e.toLowerCase()] ?? m);
const cdata = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`)); return m ? cdata(m[1]).trim() : ''; };
const attr = (xml, name, a) => (xml.match(new RegExp(`<${name}\\s[^>]*?${a}=["']([^"']+)`)) || [])[1] || '';
const text = (html) => unent(unent(html).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();   // entidades vêm escapadas duas vezes
const items = (xml) => xml.match(/<item[\s>][\s\S]*?<\/item>/g) || [];

// ---------- texto → tokens para comparar títulos ----------
const STOP = new Set(('de da do das dos e em no na nos nas um uma uns umas o a os as ao aos para pra por com sem sob sobre que se ' +
  'seu sua seus suas ele ela eles elas isso esse essa este esta mais menos muito apos ate entre como quando onde porque pelo pela ' +
  'pelos pelas diz dizem disse afirma veja video ao vivo hoje ontem amanha ano anos novo nova novos novas ser sao foi vai tem ter ' +
  'contra apos dia dias mil sobre quer pode podem deve devem nao sim tambem ja ainda primeiro primeira faz fazer quem qual the and').split(' '));
const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const tokens = (s) => new Set(fold(s).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => (w.length > 4 ? w.replace(/s$/, '') : w)));
const overlap = (a, b) => { let n = 0; for (const w of a) if (b.has(w)) n++; return { n, r: n / Math.max(1, Math.min(a.size, b.size)) }; };
const same = (a, b) => { const { n, r } = overlap(a, b); return (n >= 3 && r >= 0.4) || (n >= 2 && r >= 0.67); };

const SENSITIVE = {
  eleicao: /\belei(c|ç)(a|ã)o|eleitora|candidat|\btse\b|campanha eleitoral|pesquisa (datafolha|quaest|atlas|ipec)|horario eleitoral|urna|segundo turno|primeiro turno/i,
  violencia: /\bmort[oae]s?\b|morre|assassin|homic|estupr|tiroteio|baleado|esfaque|ataque|massacre|feminic|sequestr|guerra|bombardei/i,
  saude: /\bcancer\b|vacina|surto|epidemia|pandemia|diagnost|cirurgia|internad|\bvirus\b|doenca/i,
  tragedia: /acidente|desabamento|enchente|deslizamento|incendio|naufrag|queda de aviao|tragedia|vitimas?/i,
};

// ---------- coleta ----------
const status = {};
async function readFeed(src) {
  try {
    const xml = await get(src.url);
    const list = items(xml).map((it, rank) => {
      let title = text(tag(it, 'title')), outlet = src.name, related = [];
      if (src.kind === 'gnews') {
        outlet = text(tag(it, 'source')) || outlet;
        title = title.replace(new RegExp(`\\s+-\\s+${outlet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), '');
        // A descrição do Google News lista os outros veículos que cobrem a mesma história
        related = [...unent(tag(it, 'description')).matchAll(/<font[^>]*>([^<]+)<\/font>/g)].map((m) => text(m[1]));
      }
      const t = Date.parse(tag(it, 'pubDate') || tag(it, 'dc:date'));
      const image = tag(it, 'imagem-destaque') || attr(it, 'media:content', 'url') || attr(it, 'enclosure', 'url') || attr(it, 'media:thumbnail', 'url');
      return { src: src.id, kind: src.kind, region: src.region, weight: src.weight, outlet, related, rank, title,
        summary: src.kind === 'gnews' ? '' : text(tag(it, 'description')).replace(/^Logo Agência Brasil\s*/, '').slice(0, 600),
        link: text(tag(it, 'link')), time: Number.isFinite(t) ? new Date(t).toISOString() : null, image: image || null, images: src.images };
    });
    const fresh = list.filter((x) => (!x.time || NOW - Date.parse(x.time) < HOURS * 3600e3) && !SKIP.test(x.title));
    status[src.id] = `ok, ${list.length} itens, ${fresh.length} nas últimas ${HOURS} h (fora loteria, horóscopo etc.)`;
    return fresh;
  } catch (e) { status[src.id] = `FALHOU: ${e.message}`; return []; }
}

async function readTrends() {
  try {
    const xml = await get(SRC.trends.url);
    status[SRC.trends.id] = 'ok';
    return items(xml).filter((it) => !SKIP.test(text(tag(it, 'title')))).map((it) => ({ term: text(tag(it, 'title')), traffic: Number(tag(it, 'ht:approx_traffic').replace(/\D/g, '')) || 0,
      news: [...it.matchAll(/<ht:news_item_title>([\s\S]*?)<\/ht:news_item_title>/g)].map((m) => text(cdata(m[1]))) }));
  } catch (e) { status[SRC.trends.id] = `FALHOU: ${e.message}`; return []; }
}

async function readWikipedia() {
  const [y, m, d] = TODAY.split('-');
  try {
    const [f, all] = await Promise.all([get(SRC.curiosities.wikipedia.replace('{yyyy}', y).replace('{mm}', m).replace('{dd}', d), 'json'),
      get(SRC.curiosities.onThisDay.replace('{mm}', m).replace('{dd}', d), 'json')]);
    status.wikipedia = 'ok';
    const page = (p) => p && ({ title: p.normalizedtitle || p.titles?.normalized, extract: p.extract, url: p.content_urls?.desktop?.page,
      thumb: p.thumbnail?.source || null });
    const BR = /brasil|brasileir|rio de janeiro|são paulo|bahia|amazon/i;
    // Brasil primeiro, depois o que tem foto (vira imagem de fundo); "selected" é a curadoria da própria Wikipédia
    const day = (list, n) => (list || []).map((e) => ({ year: e.year ?? null, text: e.text, brazil: BR.test(e.text), photo: !!e.pages?.[0]?.thumbnail,
      pages: (e.pages || []).slice(0, 2).map(page) })).sort((a, b) => b.brazil - a.brazil || b.photo - a.photo).slice(0, n);
    return {
      onThisDay: day(all.selected?.length ? all.selected : f.onthisday, 10), events: day(all.events, 15),
      births: day(all.births, 15), deaths: day(all.deaths, 8), holidays: day(all.holidays, 8),
      mostRead: (f.mostread?.articles || []).slice(0, 10).map((a) => ({ ...page(a), views: a.views })),
      imageOfDay: f.image && { title: f.image.title, description: text(f.image.description?.text || ''), url: f.image.image?.source || f.image.thumbnail?.source,
        artist: text(f.image.artist?.text || ''), license: f.image.license?.type, page: f.image.file_page },
      featured: page(f.tfa),
    };
  } catch (e) { status.wikipedia = `FALHOU: ${e.message}`; return null; }
}

const WMO = { 0: 'céu limpo', 1: 'poucas nuvens', 2: 'parcialmente nublado', 3: 'nublado', 45: 'neblina', 48: 'neblina', 51: 'garoa', 53: 'garoa', 55: 'garoa',
  61: 'chuva fraca', 63: 'chuva', 65: 'chuva forte', 80: 'pancadas', 81: 'pancadas', 82: 'temporal', 95: 'trovoadas', 96: 'trovoadas', 99: 'trovoadas' };
async function readNumbers() {
  const n = {};
  try {
    const fx = await get(SRC.numbers.fx, 'json');
    n.fx = Object.values(fx).map((q) => ({ code: q.code, name: q.name.split('/')[0], bid: Number(q.bid), change: Number(q.pctChange), at: q.create_date }));
    status.fx = 'ok';
  } catch (e) { status.fx = `FALHOU: ${e.message}`; }
  try {
    const [s] = await get(SRC.numbers.selic, 'json');
    n.selic = { value: Number(s.valor), date: s.data }; status.selic = 'ok';      // série 432: meta definida pelo Copom
  } catch (e) { status.selic = `FALHOU: ${e.message}`; }
  // Todas as cidades numa chamada só (a API aceita listas e devolve um array): em paralelo ela responde 429
  const W = SRC.numbers.weather;
  try {
    const res = [].concat(await get(W.url.replace('{lat}', W.cities.map((c) => c.lat)).replace('{lon}', W.cities.map((c) => c.lon)).replaceAll('{date}', TODAY), 'json'));   // previsão do dia do episódio, não do dia da coleta
    n.weather = res.map(({ daily: d }, i) => ({ city: W.cities[i].name, max: d.temperature_2m_max[0], min: d.temperature_2m_min[0],
      rain: d.precipitation_probability_max[0], sky: WMO[d.weather_code[0]] ?? `código ${d.weather_code[0]}` }));
    status.clima = 'ok';
  } catch (e) { status.clima = `FALHOU: ${e.message}`; n.weather = []; }
  return n;
}

// ---------- agrupar e ranquear ----------
function cluster(all) {
  const groups = [];
  // Primeiro os itens de maior peso, para que cada grupo nasça do título mais confiável
  for (const it of [...all].sort((a, b) => b.weight - a.weight || a.rank - b.rank)) {
    it.tok = tokens(it.title);
    const g = groups.find((g) => g.items.some((o) => same(it.tok, o.tok)));
    if (g) g.items.push(it); else groups.push({ items: [it] });
  }
  return groups;
}

function score(g, trends) {
  const its = g.items, feeds = new Map();
  for (const it of its) feeds.set(it.src, Math.max(feeds.get(it.src) ?? 0, it.weight));
  const ownOutlets = new Set(its.map((i) => fold(i.outlet)));
  const extra = new Set(its.flatMap((i) => i.related).map(fold).filter((o) => !ownOutlets.has(o)));
  const gn = its.filter((i) => i.kind === 'gnews');
  const gnBonus = gn.length ? Math.max(...gn.map((i) => 1.5 * (1 - i.rank / 50))) : 0;
  const tok = new Set(its.flatMap((i) => [...i.tok]));
  const trend = trends.find((t) => { const tt = tokens(t.term); return (tt.size && [...tt].every((w) => tok.has(w))) || t.news.some((h) => its.some((i) => same(tokens(h), i.tok))); });
  const newest = Math.max(...its.map((i) => (i.time ? Date.parse(i.time) : NOW - 12 * 3600e3)));
  const ageH = (NOW - newest) / 3600e3;
  const coverage = [...feeds.values()].reduce((a, b) => a + b, 0) + 0.4 * Math.min(extra.size, 6);
  const value = (coverage + gnBonus + (trend ? 2 : 0)) * (0.5 + 0.5 * Math.exp(-ageH / 18));
  // Título de referência: o do veículo de maior peso fora do Google News (o agregador corta e reescreve)
  const lead = [...its].sort((a, b) => (a.kind === 'gnews') - (b.kind === 'gnews') || b.weight - a.weight)[0];
  const regionW = its.reduce((acc, i) => ((acc[i.region] = (acc[i.region] || 0) + i.weight), acc), {});
  // Só títulos e o começo dos resumos: o fim do resumo de alguns portais lista outras matérias
  const blob = fold(its.map((i) => `${i.title} ${i.summary.slice(0, 280)}`).join(' '));
  const flags = Object.keys(SENSITIVE).filter((k) => SENSITIVE[k].test(blob));
  const free = its.find((i) => i.image && i.images !== 'proibido');
  return {
    score: +value.toFixed(2), headline: lead.title, region: (regionW.world || 0) > (regionW.br || 0) ? 'world' : 'br',
    outlets: new Set([...ownOutlets, ...extra]).size, ageHours: +ageH.toFixed(1),
    trend: trend ? { term: trend.term, traffic: trend.traffic } : null, flags, review: flags.length > 0,
    summary: [...its].sort((a, b) => b.summary.length - a.summary.length)[0].summary,
    image: free ? { url: free.image, license: free.images } : null,
    sources: its.map((i) => ({ outlet: i.outlet, feed: i.src, title: i.title, link: i.link, time: i.time })),
  };
}

// ---------- saída ----------
const [feeds, trends, wiki, numbers] = await Promise.all([Promise.all(SRC.news.map(readFeed)), readTrends(), readWikipedia(), readNumbers()]);
const all = feeds.flat();
const stories = cluster(all).map((g) => score(g, trends)).sort((a, b) => b.score - a.score);
const matched = new Set(stories.map((s) => s.trend?.term));
const result = {
  date: TODAY, collectedAt: new Date(NOW).toISOString(), windowHours: HOURS, status,
  stories: stories.slice(0, TOP), more: stories.slice(TOP, TOP * 3).map(({ score, headline, outlets, flags }) => ({ score, headline, outlets, flags })),
  trendsWithoutStory: trends.filter((t) => !matched.has(t.term)), curiosities: wiki, numbers,
};
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'news.json'), JSON.stringify(result, null, 1));

const fmt = (x, d = 2) => x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const md = [`# Notícias de ${TODAY}`, '', `Coletado em ${new Date(NOW).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}, janela de ${HOURS} h, ${all.length} itens em ${stories.length} histórias.`, '',
  '## Fontes', '', ...Object.entries(status).map(([k, v]) => `- ${k}: ${v}`), '',
  `## Histórias (top ${TOP})`, '', '⚠ = tema sensível, só entra com revisão humana.', '',
  ...result.stories.flatMap((s, i) => [
    `### ${i + 1}. ${s.review ? '⚠ ' : ''}${s.headline}`,
    `score ${s.score} · ${s.region === 'br' ? 'Brasil' : 'Mundo'} · ${s.outlets} veículos · há ${s.ageHours} h${s.trend ? ` · Trends: "${s.trend.term}" (${s.trend.traffic}+)` : ''}${s.flags.length ? ` · ${s.flags.join(', ')}` : ''}${s.image ? ' · foto da Agência Brasil (conferir o crédito)' : ''}`,
    '', s.summary ? `> ${s.summary.slice(0, 300)}${s.summary.length > 300 ? '…' : ''}` : '', '',
    ...s.sources.slice(0, 5).map((x) => `- ${x.outlet}: [${x.title}](${x.link})`), '']),
  '## Em alta no Google sem história correspondente', '', ...result.trendsWithoutStory.map((t) => `- ${t.term} (${t.traffic}+)`), '',
  ...(wiki ? ['## Curiosidades (Wikipédia)', '', '**Neste dia:**', ...wiki.onThisDay.slice(0, 6).map((e) => `- ${e.year}: ${e.text}${e.brazil ? ' 🇧🇷' : ''}`), '',
    '**Nasceram neste dia:**', ...wiki.births.slice(0, 6).map((e) => `- ${e.year}: ${e.text}${e.brazil ? ' 🇧🇷' : ''}`), '',
    '**Datas comemorativas:**', ...wiki.holidays.slice(0, 5).map((e) => `- ${e.text}`), '',
    '**Mais lidos ontem:**', ...wiki.mostRead.slice(0, 6).map((a) => `- ${a.title} (${a.views.toLocaleString('pt-BR')} visitas)`), '',
    wiki.imageOfDay ? `**Imagem do dia:** ${wiki.imageOfDay.description || wiki.imageOfDay.title} (${wiki.imageOfDay.artist}, ${wiki.imageOfDay.license})` : '', ''] : []),
  '## Números', '',
  ...(numbers.fx || []).map((q) => `- ${q.name}: R$ ${fmt(q.bid, q.code === 'BTC' ? 0 : 2)} (${q.change >= 0 ? '+' : ''}${fmt(q.change)}%)`),
  numbers.selic ? `- Selic (meta): ${fmt(numbers.selic.value)}%` : '',
  ...numbers.weather.map((w) => `- ${w.city}: ${Math.round(w.min)}–${Math.round(w.max)} °C, ${w.sky}, chuva ${w.rain}%`), ''];
writeFileSync(join(OUT, 'news.md'), md.join('\n'));

console.log(`${all.length} itens → ${stories.length} histórias → ${OUT}/news.json + news.md`);
for (const [k, v] of Object.entries(status)) if (v.startsWith('FALHOU')) console.log(`  ⚠ ${k}: ${v}`);
for (const s of result.stories) console.log(`  ${s.score.toFixed(2).padStart(5)} ${s.review ? '⚠' : ' '} ${String(s.outlets).padStart(2)}v  ${s.headline.slice(0, 90)}`);
