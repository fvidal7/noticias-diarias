# Template do episódio diário (Recorte Atual)

Um filme fixo, guiado por dados. Cada dia muda só o `episode.json`; o código do filme não muda.

| arquivo | papel |
|---|---|
| `film.js` | desenha o frame t (função pura do tempo): recortes, carimbos, tesoura, mapa, contadores, legenda |
| `timeline.js` | calcula, a partir dos dados, quando cada página e cada papel entram; o som (`sound.mjs`) usa a mesma conta |
| `themes.js` | as três paletas (`oliva` principal, `riso` e `arquivo` guardadas) |
| `cover.js` | a capa (um quadro só): carregado depois do `film.js` em `capa.html`, desenha com as mesmas primitivas e os dados de `episode.cover` |

## Como um episódio vira vídeo
```
episodes/2026-10-11/
  news.json         ← news.mjs (tudo que foi coletado)
  episode.json      ← roteiro do dia (hoje escrito à mão)
  audio/voice.wav   ← voice.mjs, com timing.json (tempo de cada palavra)
  audio/track.wav   ← sound.mjs music  ·  beats.json ← engine/beats.py
  audio/sfx.wav     ← sound.mjs sfx (cues.json)  ·  audio/mix.wav ← engine/mix.mjs
  episode.assets.js ← fontes, mapa do IBGE, roteiro e tempos embutidos (engine/embed.mjs)
  index.html        ← casca que carrega engine/lib/motion.js + os três arquivos daqui
  capa.html         ← a mesma casca + cover.js
  out/              ← folhas de contato, o mp4 e capa.png (1080×1920)
```
Tudo isso sai de `node make.mjs episodes/2026-10-11`. O render roda de dentro da pasta do dia:
```
node ../../engine/render.mjs --sheet
node ../../engine/render.mjs --format 9:16 --fps 30
```

## episode.json
```jsonc
{
  "date": "2026-10-11", "edition": 1, "name": "Recorte Atual", "theme": "oliva",
  "cover": { "story": 1, "headline": "Papa fará|cirurgia no pulmão" },
  "voice": { "engine": "windows", "voice": "Microsoft Maria", "rate": 1.3 },
  "music": { "bpm": 92 },
  "segments": [
    { "kind": "open", "dateLine": "Domingo, 11 de outubro de 2026", "items": ["…", "…", "…"], "lines": [ … ] },
    { "kind": "story", "section": "Mundo", "headline": "Papa fará cirurgia no pulmão", "sources": ["BBC News Brasil", "Folha"],
      "lines": [
        { "say": "texto falado", "key": "palavra destacada na legenda",
          "show": [ { "type": "quote", "text": "…", "by": "…", "at": "palavra da fala que dispara" } ] }
      ] },
    { "kind": "curio", "label": "Neste dia", "date": "11 · out", "year": 1977, "text": "…", "shape": "50", "source": "Wikipédia", "lines": [ … ] },
    { "kind": "numbers", "label": "Dólar · fechamento de sexta", "value": "R$ 4,99", "delta": -0.52, "note": "…", "lines": [ … ] },
    { "kind": "close", "tagline": "…", "cta": "…", "sources": ["…"], "lines": [ … ] }
  ]
}
```
Tipos de `show` e seus campos: ver `docs/style_guide.md`. Regras para quem escreve o roteiro:
- Cada frase falada traz um papel novo ou um carimbo: algo novo a cada 2 a 4 segundos.
- No `numbers`, a tabela entra em 1 s; um carimbo na fala (`"show": [{ "type": "stamp", "text": "...", "at": "..." }]`)
  bate no canto de cima, à direita, para a página não ficar parada enquanto a voz lê.
- Manchete de até ~36 caracteres (cabe em 3 linhas no tamanho grande).
- `at` precisa ser uma palavra que existe na fala; `key` também. Se não existir, `make.mjs` avisa.
- Números são escritos como devem ser falados ("4 reais e 99"); o motor de voz lê os dígitos.

### Vídeo avulso, sem a marca do canal (campos opcionais)
O diário não usa nenhum destes; sem eles, o filme sai igual.
| campo | o que faz |
|---|---|
| `"edition": false` | tira o "EDIÇÃO Nº" do cabeçalho |
| `"name": "O Botafogo\|na ditadura"` | com `\|`, o nome quebra ali (e não no primeiro espaço); as duas linhas encolhem juntas se não couberem. No cupom final, o `\|` vira espaço |
| `"indexLabel"` (no segmento `open`) | rótulo do índice no lugar de "HOJE" (ex.: "Neste vídeo") |
| sem `handle` e com `cta: ""` | o cupom final fica sem @ e sem convite |
| `"chapters": 5` no episódio e `"chapter": 1` na página | capítulo com várias páginas: o recorte mostra "01/05" em todas as páginas do capítulo 1 (a rotação dos papéis continua alternando por página) |
| foto com `"file": "img/x.png"`, `"author"`, `"license"` | imagem local, já na pasta do episódio (`media.mjs` não baixa; o crédito vem desses campos). `"kind": "charge"` troca "FOTO:" por "CHARGE:" no crédito |
| foto com `"line": true` | desenho de traço (charge): entra inteiro, sem corte, e vira a tinta da paleta, sem a hachura da gravura |
| foto com `"variant": "strip"` | recorte largo (900×370), para manchete de jornal; use com `"line": true` |
| `"sourcesLabel"`, `"creditsLabel"` (no segmento `close`) | rótulos no lugar de "FONTES DE HOJE" e "FOTOS" |
| dois carimbos no segmento `curio` | o segundo bate embaixo do contorno, para não cair em cima do primeiro |
| foto no `show` de uma fala da abertura | foto grande (`"variant": "wide"`) embaixo do cabeçalho, no lugar do índice (tire `items` para não ter som de máquina); carimbo com `"on": "last"` bate nela |
| `circle` numa fala da abertura | a caneta circula uma palavra do nome no cabeçalho ("ditadura") |

Paleta de mesa preta (`alvinegro` em `themes.js`): `stampInside` põe o carimbo do recorte inteiro dentro dele (a parte de
fora sumia no fundo) e, com 3 ou mais papéis, à esquerda (o primeiro papel cobre a direita); `stampPatch` faz o carimbo
sobre foto bater numa tira de papel (o cinza sumia na gravura escura). As outras paletas não têm esses tokens e não mudam.

### Capa (`cover`, opcional)
Sem `cover`, a capa usa a manchete e a primeira foto da primeira notícia; na série (`series`), sem foto.
| campo | o que faz |
|---|---|
| `story` | qual notícia vai para a capa (1 = a primeira) |
| `headline` | manchete reescrita para a capa; `\|` marca onde a linha quebra ("Papa Leão XIV\|é operado hoje"). Duas linhas cabem no corpo grande |
| `photo` | `false` tira a foto (a folhinha com a data vira a imagem); `true` usa a foto da notícia mesmo na série; um objeto (`{ "file" ou "commons", "author", "license", "focus", "zoom" }`) é uma foto só da capa: o filme não mostra e o cupom final não credita (22/10/2026: Lula e Flávio lado a lado, `img/lula-flavio.jpg`) |
| `stamp` | carimbo: na folhinha quando não há foto, na foto quando há (na série Eleições, "Faltam 12 dias") |
| `stampCenter` | `true` bate o carimbo no meio da foto, e não no canto direito (foto de dois lados, para não marcar um só) |
| `section` | `false` tira a seção da etiqueta do recorte ("RECORTE ATUAL · Nº 006" em vez de "… · ELEIÇÕES"), para post geral; um texto troca a seção ("Quinta, 22/10") |
| `calendar` | `false` tira a folhinha e a foto fica larga (900 de largura). Foto de dois lados: a folhinha cobria um deles; a data vai para `section` |
| `band` | texto da faixa da folhinha no lugar da série ou do mês ("Junho 1968" no vídeo do Botafogo) |
| `note` | linhas miúdas no pé do recorte da manchete, separadas por `\|`. Pesquisa eleitoral na capa: instituto, contratante, período, entrevistas, margem, confiança e registro, que a divulgação exige e a grade mostra sem o vídeo (22/10/2026) |

Mudou só a capa? `node make.mjs episodes/AAAA-MM-DD --from assets` reembute o roteiro e refaz `out/capa.png`.
