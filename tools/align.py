# Alinhamento forçado da narração: em que instante cada palavra foi falada e quanto ela soou como o texto.
# Usa um modelo de reconhecimento de fala em português com saída por letra (wav2vec2 + CTC), local, na CPU.
#   python tools/align.py itens.json saida.json --model assets/asr/wav2vec2-pt
# itens.json: [{ "id": "s01l0", "file": "....wav", "words": ["no", "tê", "ésse", "é", ...] }]   palavras como faladas
# saida.json: { "s01l0": { "heard": "o que o modelo ouviu", "words": [{ "start", "end", "score", "heard" }] } }
# score = probabilidade média das letras da palavra no trecho alinhado (0 a 1): baixo = pronúncia estranha.
# heard = letras que o modelo ouviu naquele trecho, sem olhar o texto ("corintias" no lugar de "corintians").
# extra = [{ at, text }]: letras ouvidas fora de todas as palavras (som que a voz inventou).
import argparse, json, os, unicodedata

import soundfile as sf
import torch
import torchaudio
from transformers import Wav2Vec2ForCTC

ap = argparse.ArgumentParser()
ap.add_argument('items')
ap.add_argument('out')
ap.add_argument('--model', required=True)
a = ap.parse_args()

torch.set_num_threads(os.cpu_count() or 4)
vocab = json.load(open(os.path.join(a.model, 'vocab.json'), encoding='utf-8'))
inv = {i: c for c, i in vocab.items()}
BLANK, SEP = vocab['<pad>'], vocab['|']
model = Wav2Vec2ForCTC.from_pretrained(a.model).eval()


def letters(w):
    """Palavra → ids do vocabulário. Letra fora dele perde o acento; o que ainda não existir (pontuação) some."""
    out = []
    for ch in w.lower():
        if ch in vocab and ch not in '|-\'':
            out.append(vocab[ch])
            continue
        base = ''.join(c for c in unicodedata.normalize('NFD', ch) if not unicodedata.combining(c))
        if base in vocab and base not in '|-\'':
            out.append(vocab[base])
    return out


res = {}
for it in json.load(open(a.items, encoding='utf-8')):
    x, sr = sf.read(it['file'], dtype='float32')
    if x.ndim > 1:
        x = x.mean(1)
    w = torchaudio.functional.resample(torch.from_numpy(x), sr, 16000)
    w = (w - w.mean()) / torch.sqrt(w.var() + 1e-7)
    with torch.inference_mode():
        em = torch.log_softmax(model(w[None]).logits, -1)          # [1, quadros, vocabulário]
    sec = w.shape[0] / 16000 / em.shape[1]                          # ~20 ms por quadro

    # O que o modelo ouviu sozinho: a letra mais provável de cada quadro, sem repetir e sem os brancos
    best = em[0].argmax(-1).tolist()
    free = [(f, k) for f, k in enumerate(best) if k != BLANK and (f == 0 or k != best[f - 1])]

    # Alinhamento forçado ao texto: letras das palavras separadas pelo "|" de fronteira
    ids = [letters(p) for p in it['words']]
    targets, owner = [], []                                         # owner: de que palavra é cada letra (-1 = fronteira)
    for k, li in enumerate(ids):
        if not li:
            continue
        if targets:
            targets.append(SEP)
            owner.append(-1)
        targets += li
        owner += [k] * len(li)
    words = [None] * len(ids)
    if targets:
        al, sc = torchaudio.functional.forced_align(em, torch.tensor([targets], dtype=torch.int32), blank=BLANK)
        spans = torchaudio.functional.merge_tokens(al[0], sc[0].exp(), blank=BLANK)
        assert len(spans) == len(targets), (it['id'], len(spans), len(targets))
        for k in range(len(ids)):
            sp = [s for s, o in zip(spans, owner) if o == k]
            if not sp:
                continue
            f0, f1 = sp[0].start, sp[-1].end
            heard = ''.join(inv[t] for f, t in free if f0 - 1 <= f <= f1 and t != SEP)
            score = sum(s.score * (s.end - s.start) for s in sp) / max(1, sum(s.end - s.start for s in sp))
            words[k] = {'start': round(f0 * sec, 3), 'end': round(f1 * sec, 3), 'score': round(float(score), 3), 'heard': heard}
    # Som a mais: letras que o modelo ouviu fora de todas as palavras (a voz inventou algo antes, entre ou depois)
    spans_f = [(round(wd['start'] / sec) - 1, round(wd['end'] / sec) + 1) for wd in words if wd]
    extra, run = [], None
    for f, t in free:
        if t == SEP or any(a0 <= f <= a1 for a0, a1 in spans_f):
            run = None
            continue
        if run is None:
            run = {'at': round(f * sec, 2), 'text': ''}
            extra.append(run)
        run['text'] += inv[t]
    # Palavra sem letras (só pontuação): instante zero logo depois da anterior
    last = 0.0
    for k in range(len(words)):
        if words[k] is None:
            words[k] = {'start': last, 'end': last, 'score': 1.0, 'heard': ''}
        last = words[k]['end']
    res[it['id']] = {'heard': ''.join(' ' if t == SEP else inv[t] for f, t in free).strip(), 'words': words, 'extra': extra}

json.dump(res, open(a.out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'alinhamento: {len(res)} falas')
