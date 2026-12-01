# Marca do Recorte Atual em SVG, com as letras em contorno (não depende da fonte instalada).
#   python tools/logo.py <themes.json> <pasta de saída> <manifest.json>   (chamado por tools/logo.mjs, que gera os PNG)
# Ideia: a marca é feita de recortes. "R" num recorte de papel e "A" num recorte da cor de destaque (símbolo e avatar);
# o nome em duas tiras, "Recorte" no papel e "Atual" no destaque (logo). Cores vêm de films/daily/themes.js.
# Precisa de fonttools e uharfbuzz no .venv (veja README).
import json
import math
import os
import sys

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(ROOT, 'assets', 'fonts', 'Fraunces-VF.ttf')
MAIN = 'oliva'
SAFE_R = 452          # avatar 1080: tudo (sombra inclusa) dentro deste raio, folga para o corte redondo das redes


class Face:
    def __init__(self, **axes):
        self.font = hb.Font(hb.Face(hb.Blob.from_file_path(FONT)))
        self.font.set_variations(axes)
        self.upem = self.font.face.upem

    def run(self, text, size, x=0.0, y=0.0):
        """Glifos posicionados (kerning da fonte): lista de (d do SVG, caixa da tinta) e a largura."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.font, buf, {'kern': True, 'liga': True})
        s, pen_x, out = size / self.upem, 0, []
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            m = (s, 0, 0, -s, x + (pen_x + pos.x_offset) * s, y - pos.y_offset * s)
            svg, box = SVGPathPen(None, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')), BoundsPen(None)
            self.font.draw_glyph_with_pen(info.codepoint, TransformPen(svg, m))
            self.font.draw_glyph_with_pen(info.codepoint, TransformPen(box, m))
            out.append((svg.getCommands(), box.bounds))
            pen_x += pos.x_advance
        return out, pen_x * s

    def ink(self, text, size):
        boxes = [b for _, b in self.run(text, size)[0] if b]
        return (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))


SYM = Face(opsz=72, wght=900, SOFT=0, WONK=1)     # símbolo: tamanho óptico menor, o traço fino aguenta o avatar pequeno
WORD = Face(opsz=144, wght=800, SOFT=0, WONK=1)   # nome: o mesmo desenho do cabeçalho do filme


def rng(seed):   # mulberry32, o mesmo da engine
    st = [seed & 0xFFFFFFFF]
    imul = lambda a, b: (a * b) & 0xFFFFFFFF

    def r():
        st[0] = (st[0] + 0x6D2B79F5) & 0xFFFFFFFF
        t = imul(st[0] ^ (st[0] >> 15), 1 | st[0])
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return r


def cut_paper(w, h, seed):
    """Papel cortado à tesoura, centrado na origem: cada lado tem 2 a 4 cortes retos com leve desvio de ângulo
    e um degrau onde a lâmina entrou de novo; os cantos saem um pouco do esquadro."""
    r = rng(seed)
    C = [(x + (r() - 0.5) * 10, y + (r() - 0.5) * 10) for x, y in ((0, 0), (w, 0), (w, h), (0, h))]
    pts = []
    for i in range(4):
        (x0, y0), (x1, y1) = C[i], C[(i + 1) % 4]
        L = math.hypot(x1 - x0, y1 - y0)
        nx, ny = -(y1 - y0) / L, (x1 - x0) / L
        n = 2 + int(r() * 3)
        us = [0.0] + sorted(0.12 + r() * 0.76 for _ in range(n - 1)) + [1.0]
        offs = [0.0] + [(r() - 0.5) * 2 * 0.9 * L * 0.012 for _ in range(n - 1)] + [0.0]
        for k in range(len(us) - 1):
            pts.append((x0 + (x1 - x0) * us[k] + nx * offs[k], y0 + (y1 - y0) * us[k] + ny * offs[k]))
            if k + 1 < len(us) - 1:   # fim deste corte; o próximo começa deslocado pelo degrau
                pts.append((x0 + (x1 - x0) * us[k + 1] + nx * offs[k + 1], y0 + (y1 - y0) * us[k + 1] + ny * offs[k + 1]))
                offs[k + 1] += (r() - 0.5) * 4.4
    return [(x - w / 2, y - h / 2) for x, y in pts]


# ---------- geometria: matrizes 2D, para saber onde cada recorte (e sua sombra) termina ----------
def mat(tx=0.0, ty=0.0, rot=0.0, k=1.0):
    c, s = math.cos(math.radians(rot)) * k, math.sin(math.radians(rot)) * k
    return (c, s, -s, c, tx, ty)


def mul(m, n):   # aplica n e depois m
    return (m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3],
            m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5])


def apply(m, pts):
    return [(m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]) for x, y in pts]


def mstr(m):
    return 'matrix(' + ' '.join(f'{v:.5f}'.rstrip('0').rstrip('.') for v in m) + ')'


def poly(pts):
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + ' Z'


# ---------- cores ----------
def lum(hexc):
    v = [int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    v = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v]
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]


def contrast(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def tokens(th, light=False):
    """Do tema do filme: papel, tinta, destaque e a letra sobre o destaque (tinta ou papel, a que tiver mais contraste).
    light: para fundo claro, os recortes ganham contorno de tinta e a sombra fica mais leve (como a paleta Arquivo)."""
    acc_text = max((th['ink'], th['paper']), key=lambda c: contrast(c, th['accent']))
    line = th['ink'] if light else th.get('cardLine')
    return dict(bg=th['bg'], paper=th['paper'], ink=th['ink'], accent=th['accent'], accText=acc_text,
                line=line, shadow=0.16 if line else 0.34)


# ---------- peças ----------
class Art:
    """Junta recortes e guarda os pontos (papel e sombra) para enquadrar o desenho depois."""
    def __init__(self):
        self.parts, self.paper_pts, self.all_pts = [], [], []

    def clipping(self, M, w, h, seed, fill, inner, tk, sh=(16, 22)):
        pts = cut_paper(w, h, seed)
        shadow = [(x + sh[0], y + sh[1]) for x, y in pts]
        line = f' stroke="{tk["line"]}" stroke-width="3" stroke-linejoin="round"' if tk['line'] else ''
        self.parts.append(f'<g transform="{mstr(M)}"><path d="{poly(shadow)}" fill="#000" fill-opacity="{tk["shadow"]}"/>'
                          f'<path d="{poly(pts)}" fill="{fill}"{line}/>{inner}</g>')
        self.paper_pts += apply(M, pts)
        self.all_pts += apply(M, pts) + apply(M, shadow)

    def bounds(self, pts=None):
        pts = pts or self.all_pts
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        return min(xs), min(ys), max(xs), max(ys)


def glyphs(face, text, size, dx, dy, color):
    return ''.join(f'<path d="{d}" fill="{color}"/>' for d, _ in face.run(text, size, dx, dy)[0])


def centered_letter(ch, cap, color, dx=0.0):
    probe = SYM.ink(ch, 1000)
    size = 1000 * cap / (probe[3] - probe[1])
    x0, y0, x1, y1 = SYM.ink(ch, size)
    return glyphs(SYM, ch, size, -(x0 + x1) / 2 + dx, -(y0 + y1) / 2, color)


def symbol(tk, G=mat()):
    a = Art()
    # o R anda um pouco para a esquerda: o recorte do A cobre a margem direita do papel dele, nunca a perna
    a.clipping(mul(G, mat(-190, -12, -5)), 390, 470, 21, tk['paper'], centered_letter('R', 318, tk['ink'], dx=-14), tk)
    a.clipping(mul(G, mat(196, 22, 4)), 410, 460, 34, tk['accent'], centered_letter('A', 318, tk['accText']), tk)
    return a


STRIP = dict(size=150, pad_x=40, pad_y=34)


def strip_geom():
    """As duas tiras têm a mesma altura (do topo do 'l' até a base); a largura segue a tinta de cada palavra."""
    boxes = {wd: WORD.ink(wd, STRIP['size']) for wd in ('Recorte', 'Atual')}
    top, bot = min(b[1] for b in boxes.values()), max(b[3] for b in boxes.values())
    h = (bot - top) + 2 * STRIP['pad_y']
    return {wd: dict(w=(b[2] - b[0]) + 2 * STRIP['pad_x'], h=h, tx=-(b[0] + b[2]) / 2, ty=-(top + bot) / 2)
            for wd, b in boxes.items()}


def strips(tk, layout, G=mat()):
    S, a = strip_geom(), Art()
    R, A = S['Recorte'], S['Atual']
    if layout == 'stacked':   # "Atual" embaixo, alinhada pela direita e passando um pouco dela
        pos = {'Recorte': (0, 0, -2.5), 'Atual': ((R['w'] - A['w']) / 2 + 26, R['h'] - STRIP['pad_y'] + 22, 1.8)}
    else:                     # em linha: "Atual" encosta no fim de "Recorte", um pouco mais baixa
        pos = {'Recorte': (-A['w'] / 2 - 2, -8, -2.5), 'Atual': (R['w'] / 2 - 4, 16, 1.8)}
    for wd, seed in (('Recorte', 41), ('Atual', 52)):
        g = S[wd]
        fill, ink = (tk['paper'], tk['ink']) if wd == 'Recorte' else (tk['accent'], tk['accText'])
        x, y, rot = pos[wd]
        a.clipping(mul(G, mat(x, y, rot)), g['w'], g['h'], seed, fill, glyphs(WORD, wd, STRIP['size'], g['tx'], g['ty'], ink), tk)
    return a


# ---------- arquivos ----------
def svg_doc(w, h, body, bg=None, vb=None):
    vb = vb or (0, 0, w, h)
    rect = f'<rect x="{vb[0]:.1f}" y="{vb[1]:.1f}" width="{vb[2]:.1f}" height="{vb[3]:.1f}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.1f} {vb[1]:.1f} {vb[2]:.1f} {vb[3]:.1f}" '
            f'width="{w:.0f}" height="{h:.0f}">{rect}{"".join(body)}</svg>\n')


def tight(build, tk, margin=0.04):
    """Desenho recortado na própria caixa (sombra inclusa) com uma margem proporcional; fundo transparente."""
    art = build(tk)
    x0, y0, x1, y1 = art.bounds()
    m = margin * max(x1 - x0, y1 - y0)
    vb = (x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m)
    return svg_doc(vb[2], vb[3], art.parts, vb=vb), vb


def avatar(tk):
    """Símbolo no fundo da mesa, centrado pelo papel e escalado para caber no círculo de SAFE_R."""
    probe = symbol(tk)
    px0, py0, px1, py1 = probe.bounds(probe.paper_pts)
    cx, cy = (px0 + px1) / 2, (py0 + py1) / 2
    k = SAFE_R / max(math.hypot(x - cx, y - cy) for x, y in probe.all_pts)
    art = symbol(tk, mul(mat(540, 540, 0, k), mat(-cx, -cy)))
    return svg_doc(1080, 1080, art.parts, bg=tk['bg'])


def main(themes_json, out, manifest):
    themes = json.load(open(themes_json, encoding='utf-8'))
    os.makedirs(os.path.join(out, 'variantes'), exist_ok=True)
    files = []

    def put(name, text, w, h, png_w):
        open(os.path.join(out, name + '.svg'), 'w', encoding='utf-8').write(text)
        files.append(dict(name=name, w=w, h=h, png_w=png_w))

    for key, th in themes.items():
        tk, pre = tokens(th), '' if key == MAIN else 'variantes/'
        suf = '' if key == MAIN else f'_{key}'
        put(f'{pre}avatar{suf}', avatar(tk), 1080, 1080, 1080)
        for name, build, png_w in (('simbolo', symbol, 1200), ('logo', lambda t: strips(t, 'stacked'), 2000),
                                   ('logo_linha', lambda t: strips(t, 'inline'), 2400)):
            text, vb = tight(build, tk)
            put(f'{pre}{name}{suf}', text, vb[2], vb[3], png_w)
    light = tokens(themes[MAIN], light=True)
    for name, build, png_w in (('logo_claro', lambda t: strips(t, 'stacked'), 2000), ('simbolo_claro', symbol, 1200)):
        text, vb = tight(build, light)
        put(name, text, vb[2], vb[3], png_w)
    json.dump(dict(files=files, themes={k: tokens(v) for k, v in themes.items()}), open(manifest, 'w', encoding='utf-8'), indent=1)
    print(f'{len(files)} SVG em {out}')


if __name__ == '__main__':
    main(*sys.argv[1:4])
