# Voz local Kokoro (ONNX, roda no processador, sem conta). Chamado por voice.mjs; não precisa rodar à mão.
#   .venv/Scripts/python tools/tts-kokoro.py lines.json pasta --voice pf_dora --speed 1.05
# lines.json: [{ "id": "s01l0", "say": "texto" }, ...] → pasta/<id>.wav (24 kHz, 16 bits)
# Vozes em português do Brasil: pf_dora (feminina), pm_alex e pm_santa (masculinas).
# Modelo em assets/tts/kokoro/ (kokoro-v1.0.onnx + voices-v1.0.bin, Apache 2.0).
# O Kokoro não informa o tempo de cada palavra: voice.mjs estima pelas pausas do próprio áudio.
import argparse, json, os, time
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = os.path.join(ROOT, 'assets', 'tts', 'kokoro')
ap = argparse.ArgumentParser()
ap.add_argument('lines')
ap.add_argument('out')
ap.add_argument('--voice', default='pf_dora')
ap.add_argument('--speed', type=float, default=1.0)
ap.add_argument('--lang', default='pt-br')
a = ap.parse_args()

k = Kokoro(os.path.join(MODEL, 'kokoro-v1.0.onnx'), os.path.join(MODEL, 'voices-v1.0.bin'))
with open(a.lines, encoding='utf-8') as f:
    lines = json.load(f)
t0, total = time.time(), 0.0
for l in lines:
    samples, sr = k.create(l['say'], voice=a.voice, speed=a.speed, lang=a.lang)
    sf.write(os.path.join(a.out, l['id'] + '.wav'), samples, sr, subtype='PCM_16')
    total += len(samples) / sr
print(f'kokoro {a.voice} ({a.speed}x): {len(lines)} falas, {total:.1f} s de áudio em {time.time() - t0:.1f} s')
