// Narração: sintetiza cada fala de episode.json separadamente, mede, e monta audio/voice.wav + timing.json.
//   node voice.mjs episodes/2026-10-11
// Motor em episode.voice.engine: "windows" (offline, vozes OneCore "Microsoft Maria"/"Microsoft Daniel") ou
// "kokoro" (local, neural, sem conta: pf_dora, pm_alex, pm_santa; precisa de .venv e assets/tts/kokoro) ou
// "chatterbox" (local, voz clonada de uma gravação de referência em voice.voice; precisa de .venv-cb).
// Uma fala por arquivo: o tempo de cada palavra vem do próprio motor (ou é estimado pelas letras quando ele não informa).
// timing.json: { voiceEnd, sampleRate, lines: { s01l0: { start, end, words: [{ text, start, end }] } } }, em segundos do episódio.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const Timeline = createRequire(import.meta.url)('./films/daily/timeline.js');
const DIR = resolve(process.argv[2] || '.');
const EP = JSON.parse(readFileSync(join(DIR, 'episode.json'), 'utf8'));
const DEFAULTS = { windows: { voice: 'Microsoft Maria', rate: 1.1 }, kokoro: { voice: 'pf_dora', rate: 1.05 },
  chatterbox: { voice: 'assets/voices/locutor.wav', model: 'mtl-v3', rate: 1, exaggeration: 0.5, cfg: 0.3, temperature: 0.8, seed: 42 } };   // escolhido em 2026-10-11
const ENGINE = (EP.voice && EP.voice.engine) || 'windows';
const V = { engine: ENGINE, ...DEFAULTS[ENGINE], ...EP.voice };
const START = 0.55, LINE_GAP = 0.22, SEG_GAP = 0.62;     // respiros: entre frases da mesma notícia e entre páginas
const MIN_DWELL = 1.3;   // o último papel ou carimbo de uma página fica pelo menos isto na tela antes da virada
// Pronúncia: palavra que a voz clonada erra ganha uma grafia falada em pronuncia.json ("TSE" → "tê ésse é").
// Só a voz recebe essa grafia; a legenda continua com a palavra escrita.
const LEX = existsSync(join(ROOT, 'pronuncia.json'))
  ? Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(ROOT, 'pronuncia.json'), 'utf8'))).filter(([k]) => !k.startsWith('_'))) : {};
// Alinhamento: um modelo de reconhecimento de fala (tools/align.py) diz em que instante cada palavra foi falada e
// quanto ela soou como o texto. Sem o modelo, valem as marcas do motor ou a estimativa por pausas e sílabas.
const ASR = join(ROOT, 'assets', 'asr', 'wav2vec2-pt');
const SUSPECT = 0.35;    // nota de pronúncia abaixo disto: a palavra soou diferente do texto, vale ouvir
// Tomadas: uma fala pode ser regravada com outra semente (tomada 1, 2...). Com --retake N, as falas em que a revisão
// achou problema ganham até N tomadas novas e fica a melhor; a escolha vai para takes.json, ao lado do episódio.
// Tomada com "manual": true em takes.json foi escolhida de ouvido (ou já aprovada): o --retake não mexe nela.
const RETAKE = process.argv.includes('--retake') ? Number(process.argv[process.argv.indexOf('--retake') + 1]) || 0 : 0;
const takesFile = join(DIR, 'takes.json');
const TAKES = existsSync(takesFile) ? JSON.parse(readFileSync(takesFile, 'utf8')) : {};

// A semente sai do texto da fala (não da posição): reordenar ou inserir notícias não muda a voz de nenhuma fala
const seedOf = (say, take = 0) => (V.seed || 0) + (parseInt(createHash('sha1').update(say).digest('hex').slice(0, 6), 16) % 100000) + take * 100003;
const lines = EP.segments.flatMap((s, si) => s.lines.map((l, li) => ({ id: Timeline.lineId(si, li), seg: si, last: li === s.lines.length - 1, say: l.say, show: l.show || [] })))
  .map((l) => { const take = TAKES[l.id] && TAKES[l.id].say === l.say ? TAKES[l.id].take : 0; return { ...l, take, seed: seedOf(l.say, take) }; });
const parts = join(DIR, 'audio', 'voice_parts');
mkdirSync(parts, { recursive: true });

function readWav(file) {
  const b = readFileSync(file); let o = 12, fmt, data;
  while (o + 8 <= b.length) {
    const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4);
    if (id === 'fmt ') fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) };
    if (id === 'data') data = b.subarray(o + 8, o + 8 + n);
    o += 8 + n + (n & 1);
  }
  if (!fmt || !data || fmt.bits !== 16) throw new Error(`${file}: esperado WAV PCM de 16 bits`);
  const n = Math.floor(data.length / 2 / fmt.ch), x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = data.readInt16LE(i * 2 * fmt.ch) / 32768;
  return { sr: fmt.sr, x };
}
function writeWav(file, x, sr) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2);
  writeFileSync(file, b);
}

// Motores: recebem só as falas que precisam ser geradas e devolvem { [id]: { file, cues: [{ pos, start }] } },
// pos = índice do caractere na fala. Cada fala leva uma semente própria (seed), igual em toda execução.
const ENGINES = {
  windows(ls) {
    writeFileSync(join(parts, 'lines.json'), JSON.stringify(ls.map(({ id, say }) => ({ id, say }))));
    const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(ROOT, 'tools', 'tts-windows.ps1'),
      '-In', join(parts, 'lines.json'), '-OutDir', parts, '-Voice', V.voice, '-Rate', String(V.rate)], { encoding: 'utf8' });
    if (r.status) throw new Error(`tts-windows falhou:\n${r.stderr || r.stdout}`);
    const out = JSON.parse(readFileSync(join(parts, 'words.json'), 'utf8').trimStart());
    return Object.fromEntries(out.map((c) => [c.id, { file: join(parts, `${c.id}.wav`), cues: c.words }]));
  },
  kokoro(ls) {
    writeFileSync(join(parts, 'lines.json'), JSON.stringify(ls.map(({ id, say }) => ({ id, say }))));
    const py = [join(ROOT, '.venv', 'Scripts', 'python.exe'), join(ROOT, '.venv', 'bin', 'python')].find(existsSync);
    if (!py) throw new Error('falta o ambiente Python do projeto (.venv com kokoro-onnx); veja README');
    const r = spawnSync(py, [join(ROOT, 'tools', 'tts-kokoro.py'), join(parts, 'lines.json'), parts, '--voice', V.voice, '--speed', String(V.rate)], { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    if (r.status) throw new Error(`tts-kokoro falhou:\n${r.stderr || r.stdout}`);
    process.stdout.write(r.stdout);
    return Object.fromEntries(ls.map((l) => [l.id, { file: join(parts, `${l.id}.wav`), cues: [] }]));   // sem marcas: pauseAlign
  },
  chatterbox(ls) {
    // A voz recebe o texto falado (speak): números por extenso e o dicionário de pronúncia
    writeFileSync(join(parts, 'lines.json'), JSON.stringify(ls.map(({ id, sp, seed }) => ({ id, seed, say: sp.text }))));
    const py = [join(ROOT, '.venv-cb', 'Scripts', 'python.exe'), join(ROOT, '.venv-cb', 'bin', 'python')].find(existsSync);
    if (!py) throw new Error('falta o ambiente do Chatterbox (.venv-cb com chatterbox-tts); veja README');
    const ref = resolve(ROOT, V.voice);
    if (!existsSync(ref)) throw new Error(`gravação de referência não encontrada: ${ref}`);
    const r = spawnSync(py, [join(ROOT, 'tools', 'tts-chatterbox.py'), join(parts, 'lines.json'), parts, '--ref', ref, '--model', V.model, '--exaggeration', String(V.exaggeration),
      '--cfg', String(V.cfg), '--temperature', String(V.temperature), '--seed', String(V.seed)],
      { encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    if (r.status) throw new Error(`tts-chatterbox falhou:\n${(r.stderr || r.stdout).slice(-3000)}`);
    process.stdout.write(r.stdout);
    if (V.rate !== 1) for (const l of ls) {   // velocidade sem mudar o tom da voz
      const f = join(parts, `${l.id}.wav`), tmp = join(parts, `${l.id}.tempo.wav`);
      const q = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-af', `atempo=${V.rate}`, '-c:a', 'pcm_s16le', tmp]);
      if (q.status) throw new Error(`atempo falhou em ${f}`);
      renameSync(tmp, f);
    }
    return Object.fromEntries(ls.map((l) => [l.id, { file: join(parts, `${l.id}.wav`), cues: [] }]));   // sem marcas: pauseAlign
  },
};
if (!ENGINES[V.engine]) throw new Error(`motor de voz desconhecido "${V.engine}"; use ${Object.keys(ENGINES).join(', ')}`);

// Palavras da fala ↔ marcas do motor. O motor marca cada palavra FALADA com a posição da palavra ESCRITA:
// "1977" vira seis marcas na mesma posição (mil, novecentos, e, setenta, e, sete) e "11 de" vira duas marcas
// com o texto "11 de". Regra: num grupo de m marcas com k palavras escritas, a primeira palavra fica com a
// primeira marca e as outras k-1 ficam com as últimas k-1 marcas (o número expandido é sempre a primeira).
function wordTimes(say, cues, dur, shift) {
  const words = [...say.matchAll(/\S+/g)].map((m) => ({ text: m[0], pos: m.index, start: null }));
  const cs = [...cues].sort((a, b) => a.start - b.start), groups = [];
  for (const c of cs) { const gr = groups[groups.length - 1]; if (gr && gr.pos === c.pos) gr.starts.push(c.start); else groups.push({ pos: c.pos, text: c.text, starts: [c.start] }); }
  for (const gr of groups) {
    const i0 = words.findIndex((w) => w.pos >= gr.pos); if (i0 < 0) continue;
    const k = Math.max(1, String(gr.text).trim().split(/\s+/).length), m = gr.starts.length;
    if (words[i0].start == null) words[i0].start = Math.max(0, gr.starts[0] - shift);
    for (let j = 1; j < k && i0 + j < words.length; j++) { const ci = m - (k - j); if (ci >= 1 && words[i0 + j].start == null) words[i0 + j].start = Math.max(0, gr.starts[ci] - shift); }
  }
  // Sem marca: interpola pela posição do caractere entre os vizinhos conhecidos
  words.forEach((w, i) => {
    if (w.start != null) return;
    let a = i - 1; while (a >= 0 && words[a].start == null) a--;
    let b = i + 1; while (b < words.length && words[b].start == null) b++;
    const A = a >= 0 ? words[a] : { pos: 0, start: 0 }, B = b < words.length ? words[b] : { pos: say.length, start: dur };
    w.start = A.start + (B.start - A.start) * (w.pos - A.pos) / Math.max(1, B.pos - A.pos);
  });
  for (let i = 1; i < words.length; i++) words[i].start = Math.max(words[i].start, words[i - 1].start + 0.04);
  words.forEach((w, i) => { w.end = i + 1 < words.length ? words[i + 1].start - 0.02 : dur; });
  return words.map(({ text, start, end }) => ({ text, start, end }));
}

// Motor sem marcas de palavra: as pausas do próprio áudio separam as orações (as N-1 pausas mais longas viram as
// N-1 vírgulas e pontos da fala); dentro de cada oração as palavras dividem o tempo pelas sílabas. Número conta
// pelo que se fala ("1977" é longo). Serve também para narração gravada por gente.
const UNI = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze',
  'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const CEM = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
function porExtenso(n) {          // inteiros até 999 999, como a voz os lê ("1977" → "mil novecentos e setenta e sete")
  const ate999 = (k) => { if (k === 100) return 'cem'; const c = Math.floor(k / 100), r = k % 100, p = [];
    if (c) p.push(CEM[c]); if (r) p.push(r < 20 ? UNI[r] : DEZ[Math.floor(r / 10)] + (r % 10 ? ` e ${UNI[r % 10]}` : '')); return p.join(' e '); };
  if (n < 1000) return n ? ate999(n) : 'zero';
  const m = Math.floor(n / 1000), r = n % 1000;
  return (m === 1 ? 'mil' : `${ate999(m)} mil`) + (r ? `${r < 100 || r % 100 === 0 ? ' e ' : ' '}${ate999(r)}` : '');
}
// Número antes de substantivo feminino concorda com ele: "42 horas" → "quarenta e duas", "200 pessoas" → "duzentas",
// "2 mil vagas" → "duas mil". Sem isso a voz dizia "quarenta e dois horas" (especial 6x1, 2026-10-14)
const FEM = new Set(('hora horas semana semanas folga folgas pessoa pessoas vez vezes vaga vagas cidade cidades criança crianças ' +
  'mulher mulheres família famílias tonelada toneladas escola escolas casa casas empresa empresas morte mortes vítima vítimas ' +
  'dose doses rodada rodadas partida partidas').split(' '));
const feminino = (s) => s.split(' ').map((w, j, a) => {
  const fim = j === a.length - 1 || a[j + 1] === 'mil';
  return fim && w === 'um' ? 'uma' : fim && w === 'dois' ? 'duas' : w.replace(/entos$/, 'entas');
}).join(' ');
// Fala escrita → texto que a voz recebe, palavra a palavra: dicionário de pronúncia (só na voz clonada), placar
// ("6x1" → "seis por um") e números por extenso (o Chatterbox lê algarismos mal em português). counts diz quantas
// palavras faladas saem de cada palavra escrita, para o alinhamento voltar à legenda; hits, as entradas usadas.
function speak(say) {
  const toks = say.split(/\s+/).filter(Boolean), hits = [];
  const out = toks.map((tok, i) => {
    const [, pre, core, post] = tok.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);
    let s;
    if (V.engine === 'chatterbox' && LEX[core] && LEX[core] !== core) { s = LEX[core]; hits.push([core, s]); }   // igual à chave: a voz já lê bem
    else if (/^\d+x\d+$/i.test(core)) s = core.split(/x/i).map((d) => porExtenso(Number(d))).join(' por ');
    else if (/^x$/i.test(core) && /^\d/.test(toks[i - 1] || '') && /^\d/.test(toks[i + 1] || '')) s = 'por';
    else {
      const next = (toks[i + 1] || '').toLowerCase().replace(/[^\p{L}]/gu, ''), fem = /^\d+$/.test(core) && FEM.has(next);
      s = core.replace(/[0-9]+/g, (d) => (fem ? feminino(porExtenso(Number(d))) : porExtenso(Number(d))));
    }
    return pre + s + post;
  });
  return { text: out.join(' '), parts: out, counts: out.map((s) => s.split(/\s+/).filter(Boolean).length), hits };
}
// Revisão da pronúncia: compara cada palavra com o que o modelo ouviu por uma chave fonética grossa do português
// do Brasil, que não acusa a redução normal das vogais ("Moscou" ~ "muscô"), o s final que some, z ~ s, h mudo,
// vogal nasal e l que vira u; acusa consoante trocada, sobrando ou faltando ("Coreia" dita "Correia").
function sound(w) {
  return w.toLowerCase().replace(/ç/g, 's').normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z]/g, '')
    .replace(/lh/g, 'li').replace(/nh/g, 'ni').replace(/ch/g, 'x').replace(/h/g, '')
    .replace(/qu(?=[ei])/g, 'k').replace(/qu/g, 'ku').replace(/gu(?=[ei])/g, 'g').replace(/g(?=[ei])/g, 'j')
    .replace(/c(?=[ei])/g, 's').replace(/c/g, 'k').replace(/z/g, 's').replace(/ss/g, 's')
    .replace(/[mn](?=[^aeiou]|$)/g, '').replace(/l(?=[^aeiou]|$)/g, 'u').replace(/r(?=[^aeiour]|$)/g, '')   // r de fim de sílaba some ou varia por sotaque; "rr" fica
    .replace(/o/g, 'u').replace(/[ey]/g, 'i').replace(/w/g, 'u').replace(/s$/, '').replace(/([aiu])\1+/g, '$1');
}
function soundDist(a, b) {        // edição com peso: vogal 0,5, consoante 1
  const v = (c) => 'aiu'.includes(c), w = (c) => (v(c) ? 0.5 : 1);
  let prev = [0];
  for (let j = 1; j <= b.length; j++) prev[j] = prev[j - 1] + w(b[j - 1]);
  for (let i = 1; i <= a.length; i++) {
    const cur = [prev[0] + w(a[i - 1])];
    for (let j = 1; j <= b.length; j++) {
      const x = a[i - 1], y = b[j - 1], sub = x === y ? 0 : v(x) && v(y) ? 0.5 : 1;
      cur[j] = Math.min(prev[j] + w(x), cur[j - 1] + w(y), prev[j - 1] + sub);
    }
    prev = cur;
  }
  return prev[b.length];
}
const ACRONYM = /^(?:[A-Z]{2,5}|[B-DF-HJ-NP-TV-Z])$/;      // "TSE", "PT", "X"; não pega o artigo "A" nem "O"
// msgs: o que avisar; bad: quanto a fala está ruim (0 = limpa), para escolher entre tomadas. Sigla sem dicionário
// avisa mas não conta: outra tomada não resolve, quem resolve é pronuncia.json.
function review(l, words, r) {
  const msgs = []; let bad = 0;
  words.forEach((wd, i) => {
    const core = wd.text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
    if (ACRONYM.test(core) && !LEX[core]) msgs.push(`${l.id} sigla "${core}" sem pronúncia em pronuncia.json`);
    if (core.replace(/[^\p{L}]/gu, '').length <= 2 || wd.score == null) return;   // "a", "de": a voz cola na vizinha
    const d = soundDist(sound(l.sp.parts[i]), sound(wd.heard)), name = i > 0 && /^\p{Lu}/u.test(core);   // nome embolado ("Fluminense") pesa o dobro
    if (d >= 1 || wd.score < SUSPECT) { msgs.push(`${l.id} "${core}" soou como "${wd.heard}" (diferença ${d}, nota ${wd.score.toFixed(2)})`); bad += Math.max(1, d) * (name ? 2 : 1); }
  });
  for (const e of (r && r.extra) || []) if (e.text.length >= 3) { msgs.push(`${l.id} som a mais aos ${e.at.toFixed(1)} s: "${e.text}"`); bad += e.text.length / 3; }
  return { msgs, bad };
}
// Palavras faladas alinhadas (align.py) → palavras escritas, como a legenda mostra: "TSE" vai do início de "tê"
// ao fim de "é", e a nota de pronúncia é a pior das partes
function fromAlign(l, r) {
  let k = 0;
  return l.say.split(/\s+/).filter(Boolean).map((text, i) => {
    const ws = r.words.slice(k, k + l.sp.counts[i]);
    k += l.sp.counts[i];
    if (!ws.length) { const at = k ? r.words[k - 1].end : 0; return { text, start: at, end: at, score: 1, heard: '' }; }
    return { text, start: ws[0].start, end: ws[ws.length - 1].end, score: Math.min(...ws.map((w) => w.score)), heard: ws.map((w) => w.heard).join(' ') };
  });
}
function syllables(w) {
  const d = w.replace(/[^0-9]/g, '');
  const said = d ? (Number(d) < 1e6 ? porExtenso(Number(d)) : 'um dois três quatro cinco seis') : w;
  const v = said.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[aeiouy]+/g);
  return Math.max(1, v ? v.length : 1);
}
function pauseAlign(say, x, sr, thr) {
  const words = [...say.matchAll(/\S+/g)].map((m) => ({ text: m[0] })), dur = x.length / sr;
  const breaks = []; words.forEach((w, i) => { if (i < words.length - 1 && /[,.;:!?]$/.test(w.text)) breaks.push(i); });
  const blk = Math.round(0.01 * sr), nb = Math.floor(x.length / blk), gaps = [];
  for (let k = 0, run = -1; k <= nb; k++) {
    let m = 0; if (k < nb) for (let i = k * blk; i < (k + 1) * blk; i++) m = Math.max(m, Math.abs(x[i]));
    const silent = k < nb && m < thr;
    if (silent && run < 0) run = k;
    if (!silent && run >= 0) { if (run > 0 && k < nb && (k - run) * 0.01 >= 0.08) gaps.push({ a: run * 0.01, b: k * 0.01, len: (k - run) * 0.01 }); run = -1; }
  }
  const chosen = [...gaps].sort((p, q) => q.len - p.len).slice(0, breaks.length).sort((p, q) => p.a - q.a);
  const ranges = []; let s0 = 0; for (const b of breaks) { ranges.push([s0, b]); s0 = b + 1; } ranges.push([s0, words.length - 1]);
  const syl = words.map((w) => syllables(w.text)), sum = (a, b) => syl.slice(a, b + 1).reduce((p, q) => p + q, 0), total = sum(0, words.length - 1);
  let acc = 0;
  const spans = chosen.length === breaks.length
    ? ranges.map((_, i) => [i === 0 ? 0 : chosen[i - 1].b, i < chosen.length ? chosen[i].a : dur])
    : ranges.map(([a, b]) => { const t0 = (acc / total) * dur; acc += sum(a, b); return [t0, (acc / total) * dur]; });
  ranges.forEach(([a, b], i) => { const [t0, t1] = spans[i], tot = sum(a, b); let c = 0;
    for (let j = a; j <= b; j++) { words[j].start = t0 + ((t1 - t0) * c) / tot; c += syl[j]; words[j].end = t0 + ((t1 - t0) * c) / tot; } });
  return words.map(({ text, start, end }) => ({ text, start, end }));
}

// Pausas longas dentro da fala (a voz do Windows para quase 2 s depois de um ponto) viram respiros de MAX_PAUSE.
// Devolve o áudio encurtado e map(t): tempo antigo → tempo novo, para reposicionar as palavras.
const MAX_PAUSE = 0.3;
function squeezePauses(x, sr, thr) {
  const blk = Math.round(0.01 * sr), nb = Math.ceil(x.length / blk), silent = new Uint8Array(nb);
  for (let k = 0; k < nb; k++) { let m = 0; for (let i = k * blk; i < Math.min(x.length, (k + 1) * blk); i++) m = Math.max(m, Math.abs(x[i])); silent[k] = m < thr; }
  const cuts = [];      // [início, fim) em amostras, removidos do meio de cada pausa longa
  for (let k = 0; k < nb;) {
    if (!silent[k]) { k++; continue; }
    let e = k; while (e < nb && silent[e]) e++;
    const len = (e - k) * blk, keep = Math.round(MAX_PAUSE * sr);
    if (len > keep && k > 0 && e < nb) cuts.push([k * blk + Math.round(keep / 2), e * blk - Math.round(keep / 2)]);
    k = e;
  }
  if (!cuts.length) return { x, map: (t) => t };
  const parts = []; let p = 0;
  for (const [c0, c1] of cuts) { parts.push(x.subarray(p, c0)); p = c1; }
  parts.push(x.subarray(p));
  const y = new Float32Array(parts.reduce((n, q) => n + q.length, 0)); let o = 0;
  for (const q of parts) { y.set(q, o); o += q.length; }
  const map = (t) => { const s = t * sr; let removed = 0;
    for (const [c0, c1] of cuts) { if (s >= c1) removed += c1 - c0; else if (s > c0) removed += s - c0; }
    return Math.max(0, (s - removed) / sr); };
  return { x: y, map };
}

// Cache por conteúdo: cada fala fica em audio/voice_parts/cache/<chave>.wav, chave = motor + voz + ajustes + texto.
// Vozes lentas, como a clonada, levam minutos por episódio; mexer no visual, trocar a ordem das notícias ou
// inserir uma nova não deve custar o episódio inteiro.
// A chave inclui as entradas do dicionário de pronúncia usadas na fala e a tomada (fala sem nenhuma das duas
// mantém a chave antiga).
const cacheDir = join(parts, 'cache');
mkdirSync(cacheDir, { recursive: true });
for (const l of lines) l.sp = speak(l.say);
const keyOf = (l) => { const k = [V, l.say]; if (l.sp.hits.length) k.push(l.sp.hits); if (l.take) k.push({ take: l.take });
  return createHash('sha1').update(JSON.stringify(k)).digest('hex').slice(0, 16); };
const wavOf = (l) => join(cacheDir, `${keyOf(l)}.wav`), metaOf = (l) => join(cacheDir, `${keyOf(l)}.json`);
function synthesize(ls) {         // gera só o que falta no cache, numa chamada só ao motor
  const todo = ls.filter((l) => !(existsSync(wavOf(l)) && existsSync(metaOf(l))));
  if (todo.length) {
    const made = ENGINES[V.engine](todo);
    for (const l of todo) { renameSync(made[l.id].file, wavOf(l)); writeFileSync(metaOf(l), JSON.stringify({ say: l.say, take: l.take, cues: made[l.id].cues })); }
  }
  return todo.length;
}
let sr = null;
function prep(l) {                // fala do cache → áudio aparado e com pausas longas encurtadas
  const w = readWav(wavOf(l)), cues = JSON.parse(readFileSync(metaOf(l), 'utf8')).cues;
  if (sr && w.sr !== sr) throw new Error('as falas vieram com taxas de amostragem diferentes');
  sr = w.sr;
  // Corta o silêncio que o motor põe antes e depois de cada fala
  let peak = 0; for (const v of w.x) peak = Math.max(peak, Math.abs(v));
  const thr = Math.max(0.008, peak * 0.03);
  let a = 0; while (a < w.x.length && Math.abs(w.x[a]) < thr) a++;
  let b = w.x.length - 1; while (b > a && Math.abs(w.x[b]) < thr) b--;
  // Consoante fraca no começo ("F" de "Flávio", "S", "X") é um sopro abaixo do limiar: recua, até 250 ms, enquanto
  // ainda houver som. No fim não: ali o motor às vezes deixa chiado baixo, e o limiar normal já guarda o "s" final
  const win = Math.round(0.01 * sr), soft = Math.max(0.0015, peak * 0.002);
  const rms = (i) => { let s = 0; for (let k = i; k < i + win; k++) s += w.x[k] * w.x[k]; return Math.sqrt(s / win); };
  for (let k = 0, quiet = 0; k < 25 && a >= win && quiet < 2; k++) { a -= win; quiet = rms(a) < soft ? quiet + 1 : 0; }
  a = Math.max(0, a - Math.round(0.01 * sr)); b = Math.min(w.x.length, b + Math.round(0.09 * sr));   // o recuo já deixa 20 ms de folga antes
  const { x, map } = squeezePauses(w.x.subarray(a, b), sr, thr);
  return { x, thr, dur: x.length / sr, cues: cues.map((c) => ({ ...c, start: map(c.start - a / sr) })) };
}
const pyAsr = [join(ROOT, '.venv-cb', 'Scripts', 'python.exe'), join(ROOT, '.venv-cb', 'bin', 'python')].find(existsSync);
function alignAll(ls, clips) {    // um processo só para todas as falas (o modelo leva uns segundos para carregar)
  if (!pyAsr || !existsSync(ASR)) { console.warn('sem o modelo de alinhamento (assets/asr/wav2vec2-pt, .venv-cb): legenda por estimativa'); return null; }
  const dir = join(parts, 'align');
  mkdirSync(dir, { recursive: true });
  const items = ls.map((l) => { const file = join(dir, `${l.id}.wav`); writeWav(file, clips.get(l.id).x, sr);
    return { id: l.id, file, words: l.sp.text.split(/\s+/).filter(Boolean) }; });
  writeFileSync(join(dir, 'items.json'), JSON.stringify(items));
  const r = spawnSync(pyAsr, ['-I', join(ROOT, 'tools', 'align.py'), join(dir, 'items.json'), join(dir, 'aligned.json'), '--model', ASR],
    { encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  if (r.status) { console.warn(`alinhamento falhou, legenda por estimativa:\n${(r.stderr || r.stdout).slice(-2000)}`); return null; }
  return JSON.parse(readFileSync(join(dir, 'aligned.json'), 'utf8'));
}

const made = synthesize(lines);
console.log(`voz: ${lines.length - made} falas do cache, ${made} geradas`);
const clips = new Map(lines.map((l) => [l.id, prep(l)]));
const aligned = alignAll(lines, clips);
if (aligned && RETAKE > 0) {
  // Regravação: cada fala com problema ganha as tomadas 0..N que ainda não tem; fica a de menor "bad"
  const badOf = (o, r) => review(o, fromAlign(o, r), r).bad;
  const locked = (l) => TAKES[l.id] && TAKES[l.id].manual && TAKES[l.id].say === l.say;   // escolhida por quem ouviu: não reavalia
  const cands = lines.filter((l) => !locked(l) && badOf(l, aligned[l.id]) > 0).flatMap((l) => Array.from({ length: RETAKE + 1 }, (_, k) => k).filter((k) => k !== l.take)
    .map((k) => ({ ...l, id: `${l.id}t${k}`, base: l, take: k, seed: seedOf(l.say, k) })));
  if (cands.length) {
    console.log(`regravando ${new Set(cands.map((c) => c.base.id)).size} falas com problema, até ${RETAKE} tomadas novas cada`);
    synthesize(cands);
    for (const c of cands) clips.set(c.id, prep(c));
    const more = alignAll(cands, clips);
    if (more) for (const l of new Set(cands.map((c) => c.base))) {
      const opts = [{ o: l, r: aligned[l.id] }, ...cands.filter((c) => c.base === l).map((c) => ({ o: c, r: more[c.id] }))];
      const best = opts.reduce((p, q) => (badOf(q.o, q.r) < badOf(p.o, p.r) ? q : p));
      console.log(`  ${l.id}: ${opts.map((p) => `tomada ${p.o.take} = ${badOf(p.o, p.r).toFixed(1)}`).join(', ')} → fica a ${best.o.take}`);
      if (best.o !== l) { l.take = best.o.take; l.seed = best.o.seed; clips.set(l.id, clips.get(best.o.id)); aligned[l.id] = best.r; }
      TAKES[l.id] = { say: l.say, take: l.take };
    }
    writeFileSync(takesFile, JSON.stringify(TAKES, null, 1));
  }
}

let t = START;
const placed = [], timing = { engine: V.engine, voice: V.voice, rate: V.rate, lines: {} };
const suspects = [];
// Com as palavras alinhadas, o que sobra antes da primeira ou depois da última (respiração, chiado, som inventado
// pela voz) sai: a voz às vezes deixa segundos de rabo, e a página ficaria parada em silêncio
const KEEP_HEAD = 0.15, KEEP_TAIL = 0.25, EDGE_MAX = 0.5;
function trimEdges(x, words) {
  if (!words.length) return { x, words, cut: [0, 0] };
  const len = x.length / sr, first = words[0].start, last = words[words.length - 1].end;
  const a = first > EDGE_MAX ? first - KEEP_HEAD : 0, b = len - last > EDGE_MAX ? last + KEEP_TAIL : len;
  if (!a && b === len) return { x, words, cut: [0, 0] };
  const y = Float32Array.from(x.subarray(Math.round(a * sr), Math.round(b * sr))), f = Math.round(0.03 * sr);
  for (let k = 0; k < f && k < y.length; k++) { if (a) y[k] *= k / f; if (b < len) y[y.length - 1 - k] *= k / f; }   // fade curto, sem estalo
  return { x: y, words: words.map((w) => ({ ...w, start: w.start - a, end: w.end - a })), cut: [a, len - b] };
}
lines.forEach((l, i) => {
  const c = clips.get(l.id), thr = c.thr;
  let words = aligned ? fromAlign(l, aligned[l.id]) : c.cues.length ? wordTimes(l.say, c.cues, c.dur, 0) : pauseAlign(l.say, c.x, sr, thr), x = c.x;
  if (aligned) {
    const r = trimEdges(x, words); x = r.x; words = r.words;
    if (r.cut[0] + r.cut[1] > 0) suspects.push(`${l.id} sobra cortada: ${r.cut[0].toFixed(1)} s antes da fala, ${r.cut[1].toFixed(1)} s depois`);
  }
  const dur = x.length / sr;
  suspects.push(...review(l, words, aligned && aligned[l.id]).msgs);
  timing.lines[l.id] = { start: +t.toFixed(4), end: +(t + dur).toFixed(4), ...(l.take ? { take: l.take } : {}),
    words: words.map((wd) => ({ text: wd.text, start: +(t + wd.start).toFixed(4), end: +(t + wd.end).toFixed(4), ...(wd.score != null ? { score: +wd.score.toFixed(2) } : {}) })) };
  placed.push({ at: t, x });
  let gap = i + 1 < lines.length ? (l.last ? SEG_GAP : LINE_GAP) : 0;
  if (l.last && gap) {   // carimbo na última palavra da página ("segue líder"): o respiro estica para ele não sumir na virada
    const land = Math.max(0, ...l.show.filter((e) => e.at).map((e) => { const k = Timeline.findWords(words, e.at); return k < 0 ? 0 : words[k].start; }));
    gap = Math.max(gap, MIN_DWELL + Timeline.K.lead - (dur - land));
  }
  t += dur + gap;
});
timing.voiceEnd = +t.toFixed(4);
timing.sampleRate = sr;
const out = new Float32Array(Math.ceil((t + 0.2) * sr));
for (const p of placed) out.set(p.x, Math.round(p.at * sr));
writeWav(join(DIR, 'audio', 'voice.wav'), out, sr);
writeFileSync(join(DIR, 'timing.json'), JSON.stringify(timing, null, 1));
console.log(`voz (${V.engine}, ${V.voice}, ${V.rate}x): ${lines.length} falas, ${timing.voiceEnd.toFixed(2)} s, palavras ${aligned ? 'alinhadas ao áudio' : 'estimadas'} → audio/voice.wav + timing.json`);
if (suspects.length) console.log(`pronúncia suspeita (${suspects.length}), ouvir e, se preciso, pôr em pronuncia.json:\n  ${suspects.join('\n  ')}`);
