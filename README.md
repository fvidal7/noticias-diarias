# Notícias Diárias

Reel diário (~30 s, 9:16) com as principais notícias e curiosidades do Brasil e do mundo, feito com a engine de motion do MotionTest.

**Stack:** Node.js · Canvas (engine própria de motion, ver [MotionTest](https://github.com/fvidal7/motion-engine)) · Kokoro TTS (ONNX) · ffmpeg  
**Status:** protótipo, episódios gerados de out/2026

## Rodar a coleta do dia
```bash
node news.mjs
```
Gera `episodes/AAAA-MM-DD/news.json` (dados completos) e `news.md` (resumo para ler e aprovar).

## Instalação (uma vez)
```bash
npm install
```
```bash
python -m venv .venv
```
```bash
.venv/Scripts/python -m pip install kokoro-onnx soundfile
```
Para gerar a marca (`node tools/logo.mjs`), no mesmo ambiente:
```bash
.venv/Scripts/python -m pip install fonttools uharfbuzz
```
Modelo da voz Kokoro (Apache 2.0, ~340 MB) em `assets/tts/kokoro/`: `kokoro-v1.0.onnx` e `voices-v1.0.bin`, da
página de releases do projeto kokoro-onnx (model-files-v1.0).

Voz clonada (Chatterbox, MIT), num ambiente separado porque usa PyTorch:
```bash
python -m venv .venv-cb
```
```bash
.venv-cb/Scripts/python -m pip install chatterbox-tts psutil
```
Os pesos do modelo multilíngue V3 são baixados na primeira execução para `assets/tts/chatterbox/`. A gravação de
referência do locutor fica em `assets/voices/locutor.wav` (fora do git). O perth (marca d'água) precisa de
`setuptools<81` no mesmo ambiente.

Revisão da narração (alinhamento palavra a palavra e nota de pronúncia), no mesmo `.venv-cb`: modelo
`jonatasgrosman/wav2vec2-large-xlsr-53-portuguese` (Apache 2.0, ~1,2 GB) em `assets/asr/wav2vec2-pt/`:
```bash
.venv-cb/Scripts/python -c "from huggingface_hub import hf_hub_download as d; [d('jonatasgrosman/wav2vec2-large-xlsr-53-portuguese', f, local_dir='assets/asr/wav2vec2-pt') for f in ['config.json','preprocessor_config.json','vocab.json','special_tokens_map.json','pytorch_model.bin']]"
```
Sem ele a voz funciona igual, mas o tempo das palavras da legenda volta a ser estimado e ninguém revisa a pronúncia.

## Estrutura
| caminho | o que é |
|---|---|
| `news.mjs` | coleta, agrupa a mesma notícia entre veículos, ranqueia, marca temas sensíveis |
| `sources.json` | feeds, pesos, filtros (`skip`), APIs de curiosidades e números. Editar aqui, não no código |
| `engine/` | cópia fixa da engine do MotionTest (ver `engine/VERSION.md`) |
| `tools/engine-diff.mjs` | compara com o MotionTest; `--update` recopia |
| `films/daily/` | template do episódio: `film.js`, `timeline.js`, `themes.js` e `cover.js` (capa) |
| `make.mjs` | monta o episódio: voz, trilha, efeitos, mix, assets, capa (`out/capa.png`) |
| `voice.mjs`, `sound.mjs` | narração (motor trocável) e trilha/efeitos sintetizados |
| `tools/align.py` | ouve a narração: tempo de cada palavra (legenda) e o que soou diferente do texto |
| `pronuncia.json` | como a voz lê siglas e nomes que ela erra ("TSE" → "tê ésse é"); a legenda não muda |
| `media.mjs` | fotos livres da Wikipédia/Commons (com autor e licença) e desenhos do Tabler Icons |
| `episodes/AAAA-MM-DD/` | tudo de um dia: coleta, roteiro, renders |
| `tools/logo.mjs`, `tools/logo.py` | gera a marca a partir das paletas: SVG com letras em contorno, PNG e prancha |
| `assets/brand/` | logo, símbolo e avatar (usos em docs/style_guide.md) |
| `docs/editorial.md` | formato, critérios de escolha, temas sensíveis, imagens |
| `docs/style_guide.md` | identidade do Recorte Atual: paletas, fontes, elementos, movimento, som |

## Fontes ativas (testadas em 2026-10-11)
Google News Brasil e Mundo, Agência Brasil, g1, Folha, Estadão, UOL, CNN Brasil, Poder360, BBC News Brasil,
Google Trends Brasil, Wikipédia (destaques, "neste dia", mais lidos, imagem do dia), AwesomeAPI (câmbio),
Banco Central (Selic), Open-Meteo (clima em 6 capitais). Nenhuma exige chave.

## Próximos passos
1. Escolher a voz (Kokoro: `pf_dora`, `pm_alex` ou `pm_santa`) e fixar no episódio
2. `script.mjs`: o Claude escolhe as histórias e escreve `episode.json` dentro do contrato do template
4. Agendamento diário com parada para aprovação
