# Linha editorial

## Formato do episódio (decidido em 2026-10-11: 5 recortes, ~60 s, 9:16)
| bloco | duração | conteúdo |
|---|---|---|
| abertura | ~3,5 s | cabeçalho cortado pela tesoura + índice dos 5 recortes (o gancho) |
| recortes | ~8 s cada | 5 notícias, 2 frases cada; cada frase traz um papel novo (foto, citação, mapa, ingresso...) |
| curiosidade | ~5 s | "neste dia", de preferência ligada ao Brasil; foto só se for relevante |
| número | ~5 s | dólar, Selic, clima ou outro dado do dia, com gráfico quando houver série |
| fechamento | ~4 s | cupom "recorte e guarde", fontes do dia e créditos das fotos |

Mistura pedida: Brasil, Mundo e temas variados (ciência, cultura, esporte). Mais de ~75 s tende a perder
audiência no meio do vídeo; melhor 5 recortes rápidos do que 3 longos.

Plano de crescimento (combinado em 2026-10-11): começar com este vídeo único diário, publicado em Reels, TikTok e
Shorts; depois separar por séries (Curiosidade do dia primeiro; Esporte sob demanda; uma série variante temporária,
como Eleições até o 2º turno), decidindo pelos números de retenção e compartilhamento.

## Como escolher as histórias
1. Ordem de partida: o `score` de `news.json` (veículos que cobrem + destaque no Google News + Google Trends, decaindo com a idade).
2. Pelo menos 1 história do Brasil e 1 do mundo.
3. No máximo 1 história de política por episódio.
4. Evitar duas histórias do mesmo assunto (o agrupamento às vezes separa desdobramentos do mesmo caso).
5. `trendsWithoutStory` aponta assuntos que o público procura e os portais ainda não cobriram bem. É pauta, não fonte.

## Temas sensíveis (`review: true`)
Marcados automaticamente por palavras-chave: eleição, violência, saúde, tragédia. A marcação é
propositalmente ampla. Um humano decide se entra e revisa o texto. Morte de pessoa identificada,
crime com vítima e saúde de pessoa pública pedem cuidado extra no tom.

Período eleitoral (outubro de 2026): só fatos atribuídos (decisões do TSE, agendas, números de pesquisas registradas,
sempre com instituto e margem). Nenhum adjetivo sobre candidato e nenhuma escolha de foto ou cor que favoreça um lado.

Série Eleições 2026 (decidido em 2026-10-12): o espaço entre os candidatos não precisa ser igual. Lula pode ter mais
espaço, e a edição flui naturalmente, sem compensação forçada; fatos relevantes de Flávio entram com a mesma correção.
Continuam valendo: só fatos atribuídos, texto sem adjetivo, mesmo tratamento de foto, e o fato eleitoral mais
importante do dia entra mesmo quando desfavorece Lula. O canal não se descreve como imparcial.
Capa da série: sem foto de candidato (a folhinha com a data é a imagem; a contagem para o 2º turno vai no carimbo) e
sem resultado de pesquisa. Na grade a capa aparece sozinha, sem os dados de registro que a divulgação de pesquisa exige.
Exceção pedida pelo usuário no diário de 22/10: capa com o empate do Datafolha. Pesquisa na capa só com a linha miúda
de registro na própria capa (instituto, contratante, período, entrevistas, margem, confiança e número no TSE; campo
`cover.note`). No mesmo dia ele pediu a foto dos dois na capa: as fotos oficiais (as da série), lado a lado na mesma
imagem, com o mesmo recorte e o mesmo tamanho de rosto, o tom da área do rosto igualado antes da gravura, sem a folhinha
(ela cobria um dos dois) e com o carimbo no meio. Foto de candidato na capa, só assim: os dois, com tratamento igual.

## Texto
- Reescrever sempre. Manchete de até 8 palavras, frase de apoio de até 14.
- Verbo no presente, voz ativa, sem clickbait ("você não vai acreditar").
- Números com unidade e fonte ("12 mortos, segundo a Defesa Civil").
- A fonte aparece na tela em cada história (ex.: "Fonte: g1, Folha, BBC").

## Imagens
| origem | pode usar? |
|---|---|
| Agência Brasil | só se o crédito for da Agência/EBC ("Foto: <autor>/Agência Brasil"); fotos de Reuters, AFP, AP republicadas por ela, não |
| Wikimedia Commons (imagem do dia, fotos dos verbetes) | sim, com autor e licença (CC BY, CC BY-SA, domínio público) |
| fotos de g1, Folha, UOL, CNN, BBC, Estadão, Poder360 | não |
| Google Trends / Google News (miniaturas) | não |
