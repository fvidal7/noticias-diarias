// Paletas do Recorte Atual. O episódio escolhe com "theme" em episode.json; o filme só lê estes tokens.
// oliva = principal (escolhida em 2026-10-11) · riso e arquivo = variações guardadas para o futuro.
// Uma cor de destaque por paleta: accent (sobre o fundo) e accentInk (a mesma cor, mais escura, sobre o papel).
const THEMES = {
  oliva: {
    name: 'Oliva e malva', bg: '#2B2E22', dots: 'rgba(231,223,201,0.075)', fg: '#E7DFC9', fgMuted: '#A7A28A',
    paper: '#E7DFC9', paperEdge: '#D3C9AD', ink: '#1C1D16', inkMuted: '#5E5C4C', accent: '#C98A9B', accentInk: '#9E5F70',
    marker: 'rgba(201,138,155,0.62)', shadow: 'rgba(0,0,0,0.34)', rule: 'rgba(28,29,22,0.15)', cardLine: null,
  },
  riso: {
    name: 'Riso petróleo', bg: '#17333A', dots: 'rgba(239,230,210,0.07)', fg: '#EFE6D2', fgMuted: '#9DB0AE',
    paper: '#EFE6D2', paperEdge: '#DCD0B4', ink: '#0E1F23', inkMuted: '#4E5E5F', accent: '#E8743B', accentInk: '#C75A26',
    marker: 'rgba(232,116,59,0.5)', shadow: 'rgba(0,0,0,0.36)', rule: 'rgba(14,31,35,0.15)', cardLine: null,
  },
  arquivo: {
    name: 'Arquivo', bg: '#ECE3D0', dots: 'rgba(29,27,25,0.11)', fg: '#1D1B19', fgMuted: '#6E685C',
    paper: '#F7F1E4', paperEdge: '#E3D9C3', ink: '#1D1B19', inkMuted: '#6E685C', accent: '#C2412D', accentInk: '#C2412D',
    marker: 'rgba(194,65,45,0.3)', shadow: 'rgba(29,27,25,0.16)', rule: 'rgba(29,27,25,0.14)', cardLine: '#1D1B19',
  },
  // alvinegro = só preto, branco e cinza (criada em 2026-10-17 para o vídeo avulso do Botafogo); o destaque é o cinza
  alvinegro: {
    name: 'Alvinegro', bg: '#141414', dots: 'rgba(240,240,238,0.06)', fg: '#F0F0EE', fgMuted: '#9C9C9C',
    paper: '#F0F0EE', paperEdge: '#D2D2CF', ink: '#141414', inkMuted: '#5E5E5E', accent: '#B4B4B4', accentInk: '#6E6E6E',
    marker: 'rgba(150,150,150,0.42)', shadow: 'rgba(0,0,0,0.5)', rule: 'rgba(20,20,20,0.15)', cardLine: null,
    stampInside: true, stampPatch: true,   // mesa preta: carimbo do recorte inteiro dentro dele; carimbo na foto sobre tira de papel
  },
};
if (typeof module !== 'undefined') module.exports = { THEMES };
