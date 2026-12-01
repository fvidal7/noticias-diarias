// Linha do tempo de um episódio, calculada só a partir dos dados: episode.json + timing.json (voice.mjs) + beats.json.
// Compartilhada: film.js desenha com ela e sound.mjs tira dela as deixas de efeito sonoro, então som e imagem
// nunca se desencontram. Carregada como <script> clássico (Timeline vira global) e por require() no Node.
var Timeline = (function () {
  // Constantes de animação que o som também precisa conhecer (digitação, cortes de tesoura, contadores)
  const K = {
    lead: 0.42, tail: 1.0,                  // a página entra antes da voz · cauda depois da última fala
    pageK: 150, pageD: 22,                  // mola da troca de página (avanço de papel)
    typeDelay: 0.38, typeCps: 40,           // manchete datilografada
    openCut: [0, 0.5], openDrop: 0.52,      // abertura: a tesoura já está cortando no frame 0, o recorte se solta
    indexStart: 0.72, indexGap: 0.24, indexCps: 70,
    yearStart: 0.35, shapeStart: 0.85,      // curiosidade: ano no contador, contorno do mapa
    numStart: 0.45, chartStart: 1.2,        // números: contador, depois o gráfico à caneta
    rowGap: 0.3,                            // números em tabela: uma linha nova a cada 0,3 s
    closeCut: [0.3, 1.9],                   // fechamento: tesoura contorna o cupom
    snipEvery: 0.16,
  };
  const norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const lineId = (si, li) => `s${String(si).padStart(2, '0')}l${li}`;
  const barLen = (bpm) => 240 / bpm;
  // O episódio termina num compasso inteiro da trilha, com a cauda depois da última fala
  const duration = (timing, bpm) => Math.ceil((timing.voiceEnd + K.tail) / barLen(bpm)) * barLen(bpm);
  const VISUAL = ['ticket', 'map', 'checklist', 'note', 'quote', 'photo'];
  // Chave estável de uma foto (nome do arquivo em img/ e em media.json)
  const photoKey = (e) => norm(e.wiki || e.commons || e.file || 'foto').replace(/ /g, '-').slice(0, 48);

  const CAP_MAX = 30;                       // caracteres por bloco de legenda (cabe em 1–2 linhas no celular)
  // Blocos da legenda: entre todas as formas de quebrar a fala, a de menor custo. Custa cada bloco a mais, bloco
  // curto, bloco desequilibrado e passar do limite; quebrar na pontuação ou antes de preposição é bom, depois de
  // artigo, de número ou no meio de um nome é ruim (breakCost)
  function chunkLine(texts, max) {          // → listas de índices de palavras, um bloco por lista
    const n = texts.length, len = (a, b) => texts.slice(a, b).reduce((s, w) => s + w.length, 0) + (b - a - 1);
    const best = [0], from = [0];
    for (let b = 1; b <= n; b++) {
      best[b] = Infinity;
      for (let a = 0; a < b; a++) {
        const L = len(a, b);
        if (L > max + 6 && b - a > 1) continue;
        let k = b - 2; while (k >= a && !/[,;:.!?]$/.test(texts[k])) k--;      // pontuação dentro do bloco
        const tail = k >= a && !/[,;:.!?]$/.test(texts[b - 1]) && len(k + 1, b) < 10 ? 10 : 0;   // "12 de outubro, feriado": rabo curto depois da vírgula
        const cost = best[a] + 11 + 0.005 * L * L + Math.max(0, 12 - L) * 1.5 + Math.max(0, L - max) * 2 + tail + (b < n ? breakCost(texts, b - 1) : 0);
        if (cost < best[b]) { best[b] = cost; from[b] = a; }
      }
    }
    const out = [];
    for (let b = n; b > 0; b = from[b]) out.unshift(Array.from({ length: b - from[b] }, (_, k) => from[b] + k));
    return out;
  }
  // Palavra que não fecha bloco: artigo, preposição, conjunção, auxiliar ("goleou o | Corinthians", "era | inaugurado")
  const WEAK = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das', 'desta', 'deste', 'dessa', 'desse',
    'em', 'no', 'na', 'nos', 'nas', 'num', 'numa', 'por', 'pelo', 'pela', 'pelos', 'pelas', 'para', 'pra', 'com', 'sem', 'sob', 'sobre',
    'entre', 'ao', 'aos', 'e', 'ou', 'nem', 'mas', 'que', 'quem', 'onde', 'se', 'seu', 'sua', 'seus', 'suas', 'mais', 'muito', 'x', 'era', 'foi', 'vai', 'deve', 'pode',
    'proprio', 'propria', 'primeiro', 'primeira', 'maior', 'menor', 'novo', 'nova', 'mesmo', 'mesma', 'outro', 'outra', 'cada', 'todo', 'toda', 'todos', 'todas']);   // vem antes do nome: "a própria | história"
  // Palavra antes da qual a quebra cai bem ("organizado | por movimentos"); "de" e "e" não: "situação de emergência", "aviões e helicópteros"
  const OPENS = new Set(['que', 'por', 'para', 'pra', 'com', 'sem', 'em', 'no', 'na', 'nos', 'nas', 'o', 'a', 'os', 'as', 'um', 'uma', 'ao', 'aos',
    'pelo', 'pela', 'pelos', 'pelas', 'entre', 'sobre', 'mas', 'era', 'foi', 'vai']);
  function breakCost(texts, i) {            // terminar um bloco depois da palavra i
    const w = texts[i], nx = texts[i + 1] || '', cap = (s) => /^\p{Lu}/u.test(s), joint = /^(de|do|da|dos|das|pela|pelo|e)$/;
    if (/[.!?]$/.test(w)) return -20;                                        // fim de frase: o melhor lugar
    if (/[,;:]$/.test(w)) return -10;
    let p = OPENS.has(norm(nx)) ? -5 : 0;
    if (WEAK.has(norm(w))) p += 30;                                          // "é" conta como "e"
    if (/s$/.test(w) && /s[,.;:!?]?$/.test(nx) && !WEAK.has(norm(nx)) && !OPENS.has(norm(nx))) p += 8;   // plural com plural: "movimentos | sociais"
    if (/^\d/.test(w)) p += 25;                                              // número e o que ele conta: "145 | atos"
    if (cap(w) && (cap(nx) || (joint.test(norm(nx)) && cap(texts[i + 2] || '')))) p += 25;   // nome: "Villas Bôas | Cueva", "Marcha | pela Democracia"
    return p;
  }

  function findWords(words, phrase) {        // índice da primeira palavra de phrase dentro da fala, ou -1
    const want = phrase.trim().split(/\s+/).map(norm), ws = words.map((w) => norm(w.text));   // palavra a palavra, como na fala ("cessar-fogo" é uma palavra)
    for (let i = 0; i + want.length <= ws.length; i++) if (want.every((x, j) => ws[i + j] === x)) return i;
    return -1;
  }

  function build(ep, timing, beats) {
    const bpm = (ep.music && ep.music.bpm) || 92, dur = duration(timing, bpm);
    // Acertos visuais caem na grade de colcheias medida na trilha (beats.json)
    const eighth = 30 / ((beats && beats.bpm) || bpm);
    const b0 = beats && beats.beats && beats.beats.length ? beats.beats[0] : 0;
    const phase = ((b0 % eighth) + eighth) % eighth;
    const snap = (t) => phase + Math.round((t - phase) / eighth) * eighth;
    const warn = [];
    const segs = ep.segments.map((s, si) => ({ ...s, index: si, lines: s.lines.map((l, li) => {
      const tm = timing.lines[lineId(si, li)];
      if (!tm) throw new Error(`timing.json não tem a fala ${lineId(si, li)}: rode voice.mjs de novo`);
      return { ...l, id: lineId(si, li), start: tm.start, end: tm.end, words: tm.words };
    }) }));
    segs.forEach((s, i) => {
      if (i === 0) { s.start = 0; return; }
      const prev = segs[i - 1].lines[segs[i - 1].lines.length - 1];
      s.start = Math.max(prev.end + 0.05, snap(s.lines[0].start - K.lead));
    });
    segs.forEach((s, i) => { s.end = i + 1 < segs.length ? segs[i + 1].start : dur; });
    let num = 0;
    const totalStories = segs.filter((s) => s.kind === 'story').length;
    for (const s of segs) {
      // seq conta as páginas; num é o que aparece no recorte. Vídeo avulso com capítulos de várias páginas:
      // "chapter" na página e "chapters" no episódio ("01/05" nas três páginas do capítulo 1)
      if (s.kind === 'story') { s.seq = ++num; s.num = s.chapter || s.seq; s.total = ep.chapters || totalStories; }
      s.elements = [];
      for (const l of s.lines) for (const el of l.show || []) {
        let at = l.start;
        if (el.at) {
          const i = findWords(l.words, el.at);
          if (i < 0) warn.push(`"${el.at}" não aparece na fala ${l.id}`); else at = l.words[i].start;
        }
        s.elements.push({ ...el, t: Math.max(s.start + 0.45, snap(at)), line: l.id });
      }
      // Carimbo "on: last" pousa no último papel que entrou antes dele; os outros, no cartão principal
      let lastVisual = -1;
      s.elements.forEach((e, i) => { if (VISUAL.includes(e.type)) lastVisual = i; if (e.type === 'stamp') e.host = e.on === 'last' ? lastVisual : -1; });
    }

    // Legendas: blocos escolhidos por chunkLine (quebra na pontuação e em pontos naturais da frase); o tempo de cada
    // palavra vem do alinhamento ao áudio (voice.mjs); o destaque (key) é marcado palavra a palavra
    const captions = [];
    for (const s of segs) for (const l of s.lines) {
      const keyAt = l.key ? findWords(l.words, l.key) : -1, keyLen = l.key ? l.key.trim().split(/\s+/).length : 0;
      if (l.key && keyAt < 0) warn.push(`destaque "${l.key}" não aparece na fala ${l.id}`);
      for (const idx of chunkLine(l.words.map((w) => w.text), CAP_MAX)) captions.push({ seg: s.index, line: l.id,
        words: idx.map((i) => ({ text: l.words[i].text, start: l.words[i].start, end: l.words[i].end, key: keyAt >= 0 && i >= keyAt && i < keyAt + keyLen })) });
    }
    captions.forEach((c, i) => {
      const next = captions[i + 1], lastEnd = c.words[c.words.length - 1].end;
      c.start = c.words[0].start - 0.06;
      c.end = next && next.seg === c.seg && next.words[0].start - lastEnd < 0.7 ? next.words[0].start - 0.06 : lastEnd + 0.35;
    });
    return { dur, bpm, eighth, phase, snap, segs, captions, warn, K };
  }

  // Deixas de efeito sonoro: onde cada papel pousa, cada carimbo bate, cada tecla é datilografada
  function cues(tl) {
    const out = [], add = (t, type, gain = 1) => { if (t >= 0 && t < tl.dur) out.push({ t: +t.toFixed(4), type, gain }); };
    const typing = (t0, text, cps, gain) => [...text].forEach((c, i) => { if (c !== ' ') add(t0 + i / cps, 'type', gain * (0.75 + 0.25 * ((i * 7) % 5) / 4)); });
    for (const s of tl.segs) {
      if (s.index > 0) add(s.start, 'paper', 0.9);
      if (s.kind === 'open') {
        for (let t = K.openCut[0]; t < K.openCut[1]; t += K.snipEvery) add(s.start + t, 'snip', 0.9);
        add(s.start + K.openDrop, 'land', 0.8); add(s.start + K.openDrop + 0.08, 'paper', 0.6);
        (s.items || []).forEach((it, i) => typing(s.start + K.indexStart + i * K.indexGap, it, K.indexCps, 0.35));
      }
      if (s.kind === 'story') {
        const text = s.headline.replace(/\s+/g, ' ');
        typing(s.start + K.typeDelay, text, K.typeCps, 0.6);
        add(s.start + K.typeDelay + text.length / K.typeCps + 0.05, 'bell', 0.7);   // fim da linha: sininho da máquina
      }
      if (s.kind === 'curio') {
        for (let i = 0; i < 12; i++) add(s.start + K.yearStart + i * 0.075, 'tick', 0.6);
        add(s.start + K.shapeStart, 'pen', 0.8);
      }
      if (s.kind === 'numbers') {
        if (s.value) for (let i = 0; i < 12; i++) add(s.start + K.numStart + i * 0.075, 'tick', 0.6);
        if (s.series) add(s.start + K.chartStart, 'pen', 0.8);
        (s.rows || []).forEach((_, i) => add(s.start + K.numStart + i * K.rowGap + 0.3, 'pen', 0.55));
      }
      if (s.kind === 'curio' && s.photo) add(s.start + K.shapeStart + 0.1, 'land', 0.7);
      if (s.kind === 'close') {
        for (let t = K.closeCut[0]; t < K.closeCut[1]; t += K.snipEvery) add(s.start + t, 'snip', 0.8);
        add(s.start + K.closeCut[1] + 0.05, 'land', 0.8);
      }
      for (const e of s.elements) {
        if (e.type === 'stamp') add(e.t, 'stamp', 1);
        if (e.type === 'circle') add(e.t, 'pen', 0.9);
        if (VISUAL.includes(e.type)) add(e.t + 0.12, 'land', 0.8);
        if (e.type === 'map') add(e.t + 0.55, 'pop', 0.9);
        if (e.type === 'checklist') (e.items || []).forEach((_, i) => add(e.t + 0.45 + i * 0.3, 'pen', 0.6));
        if (e.type === 'ticket' && e.count) for (let i = 0; i < 12; i++) add(e.t + 0.15 + i * 0.075, 'tick', 0.6);
        if (e.icon) add(e.t + 0.35, 'pen', 0.7);                    // desenho à caneta
        if (e.type === 'photo') add(e.t + 0.12, 'paper', 0.5);      // a foto é impressa (varredura)
      }
    }
    return out.sort((a, b) => a.t - b.t);
  }

  return { build, cues, duration, lineId, findWords, norm, photoKey, K };
})();
if (typeof module !== 'undefined') module.exports = Timeline;
