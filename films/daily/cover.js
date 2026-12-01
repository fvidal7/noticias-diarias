// Recorte Atual · capa do episódio (opção A2, escolhida em 2026-10-13; pranchas em docs/refs/capas_*.png).
// Carregado depois do film.js na casca capa.html (make.mjs, etapa cover) e desenhado com as mesmas primitivas:
// window.seek passa a pintar sempre a capa, então render.mjs --film capa.html --frame 0 grava out/capa.png.
// Dados: episode.cover (opcional) = { story, headline, photo, stamp, stampCenter, band, note, section, calendar }, ver films/daily/README.md.
// Notícia com foto livre: gravura grande presa com fita, folhinha com o dia circulado no canto, manchete por cima.
// Sem foto: a folhinha cresce e vira a imagem da capa. O que importa fica no corte 3:4 do perfil (y 240 a 1680) e o
// canto de baixo à esquerda fica livre para o contador de visualizações.
(function () {
  const MONTHS = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
  const DAYS = ['DOMINGO', 'SEGUNDA-FEIRA', 'TERÇA-FEIRA', 'QUARTA-FEIRA', 'QUINTA-FEIRA', 'SEXTA-FEIRA', 'SÁBADO'];
  const CV = EP.cover || {}, stories = EP.segments.filter((s) => s.kind === 'story');
  const S = stories[(CV.story || 1) - 1] || stories[0];
  const [Y, M, D] = EP.date.split('-').map(Number), DOW = DAYS[new Date(Date.UTC(Y, M - 1, D)).getUTCDay()];
  const ED = String(EP.edition || 1).padStart(3, '0');
  // Cartão da foto; a imagem tem 40 a menos de largura e 100 de altura. "calendar": false tira a folhinha e alarga a foto
  // (foto de dois lados: a folhinha cobria um deles); a data pode ir para a etiqueta com "section"
  const PHOTO = CV.calendar === false ? { x: 90, y: 330, w: 900, h: 790, rot: 1.2 } : { x: 330, y: 378, w: 640, h: 770, rot: 2.2 };

  // ---------- ajudantes ----------
  const lum = (hex) => hexRgb(hex).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const onAccent = () => (contrast(TH.accent, TH.ink) >= contrast(TH.accent, TH.paper) ? TH.ink : TH.paper);   // regra do logo
  // Manchete: "|" quebra a linha onde o roteiro mandar (capa se ajusta à mão, como capa de revista); sem "|", o maior
  // corpo que cabe em maxLines linhas, com as linhas equilibradas para não sobrar palavra sozinha
  function fit(str, maxPx, minPx, room, maxLines) {
    if (str.includes('|')) {
      const parts = str.split('|').map((s) => s.trim()), px = Math.max(minPx, Math.min(...parts.map((p) => fitPx(p, 800, maxPx, room))));
      return { px, lines: parts };
    }
    let px = maxPx;
    for (; px > minPx; px -= 2) { const ls = wrapText(str, fd(800, px), room); if (ls.length <= maxLines && ls.every((l) => l.w <= room)) break; }
    const font = fd(800, px), n = wrapText(str, font, room).length;
    let lo = room * 0.4, hi = room;
    for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (wrapText(str, font, mid).length <= n) hi = mid; else lo = mid; }
    return { px, lines: wrapText(str, font, Math.ceil(hi)).map((l) => l.text) };
  }
  // Caneta mais grossa que a do filme: na miniatura da grade a linha de 6 px some
  function bigPen(cx, cy, rx, ry, k = 2.2) { g.save(); g.translate(cx, cy); g.scale(k, k); penCircle(0, 0, rx / k, ry / k, 1, D * 7 + 3); g.restore(); }
  function perforation(w, y) { g.save(); g.setLineDash([12, 10]); g.lineWidth = 3; g.strokeStyle = TH.ink; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); g.restore(); }
  function stampAt(x, y, rot, k, blend) { g.save(); g.translate(x, y); g.scale(k, k);
    if (blend === 'source-over') photoStamp(CV.stamp, 0, 0, rot, 1); else stamp(CV.stamp, 0, 0, rot, 1, blend); g.restore(); }   // sobre a foto: photoStamp (film.js)

  // ---------- peças ----------
  // Folhinha pequena, no canto da foto: faixa do mês, dia circulado à caneta, dia da semana
  function miniCal(x, y, rot) {
    const w = 340, h = 460, band = 84, path = paperPath('coverCal', w, h);
    card(path, x, y, rot, () => {
      g.save(); g.clip(path); g.fillStyle = TH.accent; g.fillRect(-10, -10, w + 20, band + 10); g.restore();
      text(CV.band ? CV.band.toUpperCase() : EP.series ? EP.series.toUpperCase() : `${MONTHS[M - 1]} ${Y}`, w / 2, 56, fm(30, 600), onAccent(), 'center');   // "band": texto da faixa
      perforation(w, band);
      const px = 260, base = 352; g.font = fd(800, px); const dw = g.measureText(String(D)).width;
      text(String(D), (w - dw) / 2, base, fd(800, px), TH.ink);
      bigPen(w / 2 + 4, base - px * 0.36, dw / 2 + 40, px * 0.47, 1.8);
      text(DOW, w / 2, h - 36, fm(28, 600), TH.ink, 'center');
    });
  }
  // Folhinha grande (sem foto): a imagem da capa. Encolhe se a manchete for alta, para terminar onde o recorte começa
  function calHero(bottom) {
    const w = 600, h = 820, band = 110, top = 290, k = Math.min(1, (bottom - top) / h), path = paperPath('coverHero', w, h);
    card(path, 496 - (w * k) / 2, top, -2.2, () => {
      g.save(); g.clip(path); g.fillStyle = TH.accent; g.fillRect(-10, -10, w + 20, band + 10); g.restore();
      text(CV.band ? CV.band.toUpperCase() : EP.series ? EP.series.toUpperCase() : `${MONTHS[M - 1]} ${Y}`, 40, 72, fm(38, 600), onAccent());
      text(EP.series ? MONTHS[M - 1] : `Nº ${ED}`, w - 40, 72, fm(38, 600), onAccent(), 'right');
      perforation(w, band);
      const px = 400, base = 520; g.font = fd(800, px); const dw = g.measureText(String(D)).width;
      text(String(D), (w - dw) / 2, base, fd(800, px), TH.ink);
      bigPen(w / 2 + 6, base - px * 0.36, dw / 2 + 56, px * 0.47);
      text(DOW, w / 2, 636, fm(40, 600), TH.ink, 'center');
      if (CV.stamp) stampAt(w / 2, 736, -5, 1.1);   // na série, a contagem ("Faltam 12 dias")
    }, { scale: k });
  }
  // Foto em gravura, presa com fita; o crédito vai para o recorte da manchete, que cobre a base da foto
  function photoCard(e) {
    const { x, y, w, h, rot } = PHOTO, iw = w - 40, ih = h - 100;
    card(paperPath('coverPhoto', w, h), x, y, rot, () => {
      const eg = engraving(Timeline.photoKey(e), iw, ih, e.focus, e.zoom);
      if (eg) g.drawImage(eg, 20, 20);
      g.save(); g.strokeStyle = TH.ink; g.lineWidth = 1.5; g.strokeRect(20, 20, iw, ih); g.restore();
      tape(44, 6, -38, 150); tape(w - 44, 6, 38, 150);
      // acima da faixa que o recorte cobre; tinta opaca sobre a gravura. "stampCenter": no meio (foto de dois lados, sem marcar um)
      if (CV.stamp) stampAt(CV.stampCenter ? w / 2 : w - 200, h - 230, CV.stampCenter ? -4 : -9, 1.2, 'source-over');
    });
  }

  function drawCover() {
    frame(); g.translate(OX, OY); g.scale(FIT, FIT);
    g.drawImage(BG, 0, 0);
    // Foto: a primeira da notícia escolhida. Na série (Eleições) a capa não usa foto, a não ser que cover.photo peça.
    // cover.photo como objeto ({ file | commons, author, license, focus, zoom }) é uma foto só da capa, que o filme não mostra
    const own = CV.photo && typeof CV.photo === 'object' ? { type: 'photo', ...CV.photo } : null;
    const ph = own ? (PHOTOS.has(Timeline.photoKey(own)) ? own : null)
      : (CV.photo ?? !EP.series) ? (S.lines || []).flatMap((l) => l.show || []).find((e) => e.type === 'photo' && PHOTOS.has(Timeline.photoKey(e))) : null;
    const m = ph && MEDIA.photos[Timeline.photoKey(ph)];
    const x = 60, w = 960, padX = 52, hl = fit(CV.headline || S.headline, ph ? 150 : 160, 100, w - 2 * padX, 3);
    // "note": linhas miúdas no pé do recorte, separadas por "|" (pesquisa na capa: instituto, período, margem e registro,
    // que a divulgação exige e a grade mostra sem o vídeo)
    const notes = CV.note ? CV.note.split('|').map((s) => s.trim().toUpperCase()) : [];
    const lh = hl.px * 0.98, textTop = 100, h = textTop + hl.lines.length * lh + 50 + (m ? 34 : 0) + notes.length * 30;
    let y;
    if (ph) { photoCard(ph); if (CV.calendar !== false) miniCal(50, 330, -3.5); y = Math.min(1548 - h, PHOTO.y + PHOTO.h - 120); }
    else { y = Math.min(1548 - h, 1100); calHero(y + 10); }
    card(paperPath('coverHead', w, h), x, y, -1.4, () => {
      const sec = CV.section === false ? '' : CV.section || S.section;   // "section": false tira a seção da etiqueta (post geral)
      const tag = `${EP.series ? EP.series.toUpperCase() : `RECORTE ATUAL · Nº ${ED}`}${sec ? ` · ${sec.toUpperCase()}` : ''}`;
      text(tag, padX, 70, fm(28, 600), TH.accentInk);
      g.font = fm(28, 600); const tw = g.measureText(tag).width;
      rule(padX + tw + 22, 60, w - 2 * padX - tw - 22, 3, TH.ink);
      hl.lines.forEach((ln, i) => text(ln, padX, textTop + 14 + i * lh + hl.px * 0.76, fd(800, hl.px), TH.ink));
      notes.forEach((ln, i) => text(ln, padX, h - 34 - (m ? 34 : 0) - (notes.length - 1 - i) * 30, fm(20, 500), TH.inkMuted));
      if (m) {   // crédito obrigatório da foto (CC BY / BY-SA): encurta o autor até caber, nunca a licença
        g.font = fm(20, 500); let au = m.author.toUpperCase(); const lic = ` · ${m.license.toUpperCase()}`;
        while (g.measureText(`FOTO: ${au}${lic}`).width > w - 2 * padX && au.length > 4) au = `${au.slice(0, -2)}…`;
        text(`FOTO: ${au}${lic}`, padX, h - 34, fm(20, 500), TH.inkMuted);
      }
    });
  }
  window.seek = drawCover;
})();
