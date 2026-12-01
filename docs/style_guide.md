# Recorte Atual: guia de estilo

Nome provisório: **Recorte Atual** (decidido em 2026-10-11). Reel diário de ~45 s, 9:16, com voz e legenda.

## Ideia
Cada notícia é um **recorte de papel** sobre uma mesa escura. Sobre o recorte pousam papéis menores
(citação, ingresso com número, mapa, checklist, bilhete) e **carimbos** batem por cima. A tesoura abre e fecha
o episódio. É sóbrio, com cara de arquivo e impressão antiga, sem copiar o visual do vídeo de referência
(globo e cartoon noturno, em `docs/refs/`).

## Paletas (`films/daily/themes.js`, campo `theme` do episódio)
| tema | uso | fundo | papel | tinta | destaque |
|---|---|---|---|---|---|
| `oliva` (Oliva e malva) | **principal** | `#2B2E22` | `#E7DFC9` | `#1C1D16` | `#C98A9B` (no papel: `#9E5F70`) |
| `riso` (Riso petróleo) | variação guardada | `#17333A` | `#EFE6D2` | `#0E1F23` | `#E8743B` (no papel: `#C75A26`) |
| `arquivo` (Arquivo) | variação guardada | `#ECE3D0` | `#F7F1E4` | `#1D1B19` | `#C2412D` |
| `alvinegro` (Alvinegro) | vídeo avulso do Botafogo (2026-10-17): só preto, branco e cinza | `#141414` | `#F0F0EE` | `#141414` | `#B4B4B4` (no papel: `#6E6E6E`) |

Uma cor de destaque por tema. Ela marca: número da seção, carimbos, caneta (círculos e vistos), estado no mapa
e a palavra-chave da legenda. Prancha comparando as três: `docs/refs/paletas.png`.

## Tipografia
- **Fraunces** (serifada variável, OFL): manchetes (800), legenda e textos (600), nome do quadro.
- **IBM Plex Mono** (OFL): rótulos, datas, fontes, carimbos, números de seção.
- Arquivos em `assets/fonts/`, embutidos no filme por `make.mjs`.

## Marca (`assets/brand/`, gerada por `node tools/logo.mjs`)
A marca é feita de recortes, como o filme. **Símbolo**: "R" num recorte de papel e "A" num recorte da cor de destaque,
lado a lado na mesa. **Logo**: o nome em duas tiras, "Recorte" no papel e "Atual" no destaque, a segunda alinhada
pela direita. Papel cortado à tesoura (cortes retos com degrau), sombra chapada deslocada, sem textura.
Prancha: `docs/refs/logo.png` (criada em 2026-10-12).

| arquivo | uso |
|---|---|
| `avatar.png` | foto de perfil (Instagram, TikTok, YouTube), 1080×1080, já com a cor da mesa e folga para o corte redondo |
| `logo` (svg/png) | principal, empilhado, fundo transparente, para fundos escuros |
| `logo_linha` | em uma linha, para espaços largos (capa do YouTube, cabeçalho) |
| `logo_claro`, `simbolo_claro` | para fundo claro: recortes com contorno de tinta e sombra leve |
| `simbolo` | o RA sem fundo |
| `variantes/` | as mesmas peças nas paletas `riso` e `arquivo` |

- Letras em contorno nos SVG (não dependem da fonte instalada). Símbolo: Fraunces 900 com tamanho óptico 72, que
  aguenta o avatar pequeno. Nome: Fraunces 800 com tamanho óptico 144, o mesmo desenho do cabeçalho do filme.
- A letra sobre o destaque é tinta ou papel, a que tiver mais contraste (no Arquivo, papel sobre o vermelho).
- Mudou a paleta em `themes.js`? Rode o script de novo; não redesenhe à mão. Símbolo legível até ~40 px.
- Não vira marca d'água no canto do vídeo (regra dos rótulos de canto).

## Elementos (o que o roteiro pode pedir em `show`)
| tipo | o que é | campos |
|---|---|---|
| `photo` | foto livre da Wikipédia/Commons em **gravura** (linhas de tinta), com fita e crédito | `wiki` (título na Wikipédia em português) ou `commons` (arquivo), `variant` (`portrait`, `landscape`, `small`), `focus` [x, y], `zoom`, `label` |
| `circle` | caneta circulando uma palavra da manchete | `word` |
| `stamp` | carimbo com tinta falhada; `on: "last"` bate no último papel (ingresso e bilhete ganham uma faixa embaixo para ele, sem cobrir o valor) | `text`, `on` |
| `quote` | citação com aspas grandes e atribuição | `text`, `by` |
| `ticket` | ingresso com rótulo, valor e nota; `count: true` gira os dígitos | `label`, `value`, `note`, `count`, `icon` |
| `map` | Brasil por estados (IBGE), estado pintado a partir do alfinete | `uf` (código IBGE), `pin` [lat, lon], `label`, `pinLabel` |
| `checklist` | lista com vistos à caneta | `title`, `items`, `icon` |
| `note` | bilhete curto | `label`, `text`, `icon` |

`icon` é qualquer nome do Tabler Icons (MIT, tabler.io/icons): o desenho aparece traçado à caneta sobre uma mancha
na cor de destaque. O segmento `numbers` aceita `series` (lista de `{ d, v }`), desenhada como gráfico de linha.
Até 4 papéis por notícia; com 3 ou mais, todos encolhem para 84% (duas colunas de bilhete não cabem lado a lado).
O último papel ou carimbo de uma página fica pelo menos 1,3 s na tela antes da virada: se ele cai na última palavra
("segue líder"), voice.mjs estica o respiro depois da fala.

Segmentos: `open` (cabeçalho cortado pela tesoura + índice), `story`, `curio` (ficha "neste dia", ano no
contador, contorno do estado), `numbers` (ingresso grande com contador), `close` (cupom contornado pela tesoura,
com o @ da página logo abaixo do convite para seguir: campo `handle` do episódio, hoje `@recorte_atual`, em minúsculas).
O número da edição (`edition`) conta só o que foi ao ar: a primeira publicada é a de 2026-10-12 (a de 2026-10-11 foi teste).

## Fotos
- Só imagens livres: `media.mjs` pega a foto livre da página da Wikipédia (ou o arquivo do Commons indicado) e grava
  autor e licença em `media.json`. O crédito aparece sob a foto e, de novo, no cupom final (CC BY e CC BY-SA pedem atribuição).
- O tratamento de gravura vale para qualquer foto: o resultado é sempre tinta sobre o papel da paleta.
- Multidão vista de cima vira textura: prefira um recorte com formas claras (`focus` e `zoom`).

## Movimento
- Troca de notícia = **avanço de papel**: a página sobe, a próxima vem de baixo (mola).
- Manchete **datilografada** com cursor de bloco; o sininho da máquina toca no fim da linha.
- Sozinha, a manchete fica no centro; quando o primeiro papel chega, ela sobe e encolhe.
- Papéis entram deslizando do lado deles e assentam girando. Carimbos batem de cima, com tremida curta.
- Acertos visuais caem na grade de colcheias da trilha (`beats.json`).
- Proibido: fade de entrada como padrão, título centralizado em gradiente, rótulos de canto, brilho.

## Tela (1080×1920)
- Conteúdo entre y 236 e ~1370. Legenda numa tira de papel em y 1400.
- Abaixo de ~1520 fica livre: é onde o Instagram e o TikTok põem nome, legenda e botões.

## Capa (opção A2, escolhida em 2026-10-13)
Imagem 1080×1920 que sobe como capa do Reels: `out/capa.png`, desenhada por `films/daily/cover.js` na etapa `cover`
do make, com os dados de `episode.cover` (campos em `films/daily/README.md`). Pranchas da escolha:
`docs/refs/capas_opcoes.png`, `capas_perfil.png` e `capas_A1_A2.png`.
- **Com foto livre** da notícia da capa: gravura grande presa com fita, uma folhinha de calendário com o dia circulado
  à caneta no canto e o recorte da manchete por cima. O recorte cobre a base da foto, então o crédito vai nele.
- **Sem foto**, e sempre na série Eleições: a folhinha cresce e vira a imagem da capa; o carimbo (`stamp`) bate nela.
- Manchete da capa em até 2 linhas no corpo grande, com a quebra marcada à mão (`|`).
- O que importa fica no corte 3:4 do perfil (y 240 a 1680), que é o que a grade do Instagram e do TikTok mostra.
  O canto de baixo à esquerda fica livre: ali a grade põe o contador de visualizações.
- A caneta da capa é mais grossa que a do filme: na miniatura da grade, a linha de 6 px some.
- No TikTok e no Shorts a capa costuma sair de um frame do vídeo; colocar a capa no vídeo ainda está em aberto.

## Som
- Trilha sintetizada em `sound.mjs`: jazz de redação a 92 bpm (Rhodes, baixo, escovinha, chiado de vinil),
  bateria só durante as notícias, fecho em ré menor.
- Efeitos: tesoura, papel, máquina de escrever, sininho, carimbo, caneta, contador.
- Voz: motor trocável em `voice.mjs` (`episode.voice.engine`). `chatterbox`: voz clonada da gravação de referência
  do locutor (`assets/voices/locutor.wav`), modelo multilíngue V3 com CFG 0,3 (escolhido em 2026-10-11 por manter melhor
  o sotaque que a versão pt-BR), local; números são escritos por extenso antes da voz.
  `kokoro`: neural, local, vozes prontas (testadas e recusadas em 2026-10-11). `windows`: voz do sistema, só para testes.
  O tempo de cada palavra da legenda vem do alinhamento ao próprio áudio (`tools/align.py`), que também aponta
  palavra dita errado; siglas e nomes que a voz erra têm a pronúncia em `pronuncia.json` ("TSE" → "tê ésse é").
  Mix a -14 LUFS, com a trilha abaixando quando a voz fala.
