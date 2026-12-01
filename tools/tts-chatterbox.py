# Voz clonada com Chatterbox, versão dedicada ao português do Brasil (local, CPU, MIT). Chamado por voice.mjs.
#   .venv-cb/Scripts/python tools/tts-chatterbox.py lines.json pasta --ref assets/voices/locutor.wav
#       [--model pt-br|mtl-v3] [--exaggeration 0.5] [--cfg 0.5] [--temperature 0.8] [--seed 42]
# lines.json: [{ "id": "s01l0", "say": "texto com números por extenso" }, ...] → pasta/<id>.wav (24 kHz)
# Pesos em assets/tts/chatterbox/ (baixados só quando faltam). Comuns, em base/: decodificador V3, codificador de voz
# e tokenizador (ResembleAI/chatterbox). Modelo texto→fala, conforme --model: pt-br = versão dedicada ao português do
# Brasil (ResembleAI/Chatterbox-Multilingual-pt-br); mtl-v3 = multilíngue V3 geral (ResembleAI/chatterbox).
# A voz vem da gravação de referência (--ref); a semente fixa por fala faz a mesma frase sair sempre igual.
import argparse, json, os, time
from pathlib import Path
import psutil, soundfile as sf, torch
from huggingface_hub import hf_hub_download
from safetensors.torch import load_file
from chatterbox import mtl_tts as M

ROOT = Path(__file__).resolve().parent.parent
STORE = ROOT / 'assets' / 'tts' / 'chatterbox'
proc = psutil.Process()
peak = 0
def mem():
    global peak
    peak = max(peak, proc.memory_info().rss)
    return proc.memory_info().rss / 2**30

MODELS = {'pt-br': ('ResembleAI/Chatterbox-Multilingual-pt-br', 'pt-br', 't3_pt_br.safetensors'),
          'mtl-v3': ('ResembleAI/chatterbox', 'base', 't3_mtl23ls_v3.safetensors')}

def fetch(repo, folder, name):   # usa o arquivo local; só vai à internet se ele não existir
    f = STORE / folder / name
    if not f.exists():
        hf_hub_download(repo, name, local_dir=STORE / folder)
    return f

def load(model='pt-br', device='cpu'):
    base = 'ResembleAI/chatterbox'
    ve = M.VoiceEncoder()
    ve.load_state_dict(torch.load(fetch(base, 'base', 've.pt'), map_location='cpu', weights_only=True))
    repo, folder, t3_file = MODELS[model]
    t3 = M.T3(M.T3Config.multilingual())
    st = load_file(fetch(repo, folder, t3_file))
    t3.load_state_dict(st['model'][0] if 'model' in st else st)
    s3 = M.S3Gen()
    missing, unexpected = s3.load_state_dict(load_file(fetch(base, 'base', 's3gen_v3.safetensors')), strict=False)
    # O arquivo V3 não traz o banco de filtros mel e a janela do tokenizador: são fixos e o próprio S3Gen os calcula
    missing = [k for k in missing if k not in ('tokenizer._mel_filters', 'tokenizer.window')]
    if missing or unexpected:   # qualquer outra diferença quer dizer arquitetura incompatível com o pacote instalado
        raise SystemExit(f's3gen_v3 não encaixa no S3Gen do pacote: {len(missing)} faltando, {len(unexpected)} sobrando '
                         f'(ex.: {(missing or unexpected)[:3]})')
    tok = M.MTLTokenizer(str(fetch(base, 'base', 'grapheme_mtl_merged_expanded_v1.json')))
    for m in (ve, t3, s3): m.to(device).eval()
    return M.ChatterboxMultilingualTTS(t3, s3, ve, tok, device)

ap = argparse.ArgumentParser()
ap.add_argument('lines'); ap.add_argument('out')
ap.add_argument('--ref', default=str(ROOT / 'assets' / 'voices' / 'locutor.wav'))
ap.add_argument('--model', default='pt-br', choices=list(MODELS))
ap.add_argument('--exaggeration', type=float, default=0.5)
ap.add_argument('--cfg', type=float, default=0.5)
ap.add_argument('--temperature', type=float, default=0.8)
ap.add_argument('--seed', type=int, default=42)
a = ap.parse_args()

torch.set_num_threads(os.cpu_count() or 4)
t0 = time.time()
model = load(a.model)
model.prepare_conditionals(a.ref, exaggeration=a.exaggeration)
print(f'modelo carregado em {time.time() - t0:.0f} s, memória {mem():.1f} GB', flush=True)
with open(a.lines, encoding='utf-8') as f:
    lines = json.load(f)
total_audio, t1 = 0.0, time.time()
for i, l in enumerate(lines):
    ts = time.time()
    torch.manual_seed(int(l.get('seed', a.seed + i)))   # semente da própria fala (voice.mjs), não da posição no lote
    wav = model.generate(l['say'], language_id='pt', exaggeration=a.exaggeration, cfg_weight=a.cfg, temperature=a.temperature)
    x = wav.squeeze(0).numpy()
    sf.write(os.path.join(a.out, l['id'] + '.wav'), x, model.sr, subtype='PCM_16')
    dur = len(x) / model.sr; total_audio += dur
    print(f"  {l['id']}: {dur:.1f} s de áudio em {time.time() - ts:.0f} s (memória {mem():.1f} GB)", flush=True)
el = time.time() - t1
print(f'chatterbox: {len(lines)} falas, {total_audio:.1f} s de áudio em {el:.0f} s ({el / max(total_audio, 0.1):.1f}× o tempo real), '
      f'pico de memória {peak / 2**30:.1f} GB')
