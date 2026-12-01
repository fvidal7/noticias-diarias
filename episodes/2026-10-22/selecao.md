# Seleção do vídeo principal: quinta, 22/10/2026 (coleta das 19h28)

Coleta de 72 h em `news.json` e `news.md` (343 histórias), pedida depois de três dias sem diário (o último foi o de
18/10, edição 5, que foi ao ar). Os feeds guardam pouco além de 24 h, então os dias 19 a 21 foram completados com busca
na web. Fatos conferidos entre 19h30 e 20h. O vídeo sai **hoje à noite** (pedido do usuário): **edição 6**.
Isto é pauta para aprovar, não roteiro.

> **Pedidos do usuário (~20h05):** o acordo dos sigilos entra no recorte 1 (3ª fala); sai a morte de Tom Skerritt e entra
> um recorte com as reservas de tragédia e saúde; a capa vai para o empate entre Lula e Flávio. Li a escolha dos sigilos como
> a opção "trocar a sonda pelos sigilos": a sonda saiu. Ficaram 4 recortes: eleição (3 falas), Kiev, Palmeiras e "Terremoto,
> enchente e vírus raro" (3 falas). O Flamengo ficou fora da fala (opção sugerida; ele não respondeu essa pergunta).
> **Recorte novo (conferido às 20h10):** terremoto de magnitude 7 em Nagqu, no Tibete, pelo menos 16 mortos e 32 feridos
> (Xinhua, via ND+, Executive Digest, Diario Panorama; magnitude também no USGS); repórter da ABC, Will Murray, e um
> pedestre tiram um motorista de um carro que afundava numa enchente em Morayfield, ao norte de Brisbane (ABC Austrália,
> CNN, Al Jazeera); primeiro caso humano conhecido do vírus Shamonda, um homem de uns 60 anos, imunossuprimido, tratado em
> Lyon, que morreu no começo de outubro; hipótese de picada de Culicoides; sem risco identificado para a população e caso
> isolado para a OMS (NBC, Observador, JN, Terra). A ligação do vírus com a morte é "muito provável", ainda em
> investigação: a fala diz que ele foi o primeiro caso e que morreu, sem dizer que o vírus matou.
> **Capa com pesquisa:** a regra da série (sem pesquisa na capa) existia porque a capa aparece sozinha na grade, sem os dados
> que a divulgação exige. A capa ganhou o campo opcional `note`: a linha miúda com instituto, contratante, período,
> entrevistas, margem, confiança e registro vai na própria capa. Sem foto de candidato. Registrado em docs/editorial.md.
> **Kiev (20h15):** a versão mais recente da AP diz que não há data marcada para a negociação; a fala "Zelensky espera a nova
> rodada em novembro" troca por "Ainda não há data para a nova negociação" assim que o lote de voz terminar.
> **Voz (20h58):** 15 falas em 28 min, 93,4 s. A revisão apontou 11 palavras; regravo (1 tomada a mais) só "válidos"
> ("valesde", nota 0,47), "Fluminense", "vírus" ("vídro") e "Paris" ("país"); "Kiev", "balísticos" e "Tibete" ficaram
> travados em takes.json (diferença de leitura do reconhecedor, não da voz). Junto, as duas falas novas: Kiev ("Ainda não há
> data para a nova negociação") e o debate, que passou a "a Globo faz o último debate entre os dois" (nenhuma fonte achada
> confirma a presença dos dois; as regras publicadas hoje pela Globo indicam que sim). A primeira tentativa morreu com só o
> aviso do pkg_resources, enquanto a folha de contato renderizava: o PC tem 7,7 GB e a voz usa 2,5 GB. Nada pesado em paralelo.
> **Folha de contato (21h00, voz antiga):** as manchetes "Mísseis em Kiev após aceno de paz" e "Terremoto, enchente e vírus
> raro" deixavam uma palavra sozinha na 3ª linha: viraram "Aceno de paz e mísseis em Kiev" e "Terremoto, enchente e vírus".
> A tabela do MEI ficava ~7 s parada: a página `numbers` passou a desenhar carimbo de fala (film.js), e "Sancionada" bate em
> "reais"; a nota da tabela encurtou para "Lei Complementar 238, de 21/10". Capa conferida: registro do Datafolha legível.
> **Voz final (21h27):** 92,6 s. Ficaram as tomadas novas de "válidos", do debate, do vírus e de "Paris"; "Fluminense"
> ficou na tomada 0 (a 1 saiu pior). Ainda marcadas, para o ouvido do usuário: "Fluminense" ("fuminência"), "sexta"
> ("cesta"), "empatados" e "Shamonda". O Claude travou e fechou logo depois; nada se perdeu (a montagem tinha terminado).
> **Folha final (21h35):** manchetes em duas linhas. Três correções vistas de perto: no Palmeiras, o bilhete da final cobria o
> crédito da foto e a legenda da foto saía cortada (agora o ingresso vem primeiro, a foto entra em "Libertadores" na coluna
> da esquerda, com a legenda "A taça de 2020"); o carimbo "Sancionada" cobria o "21/10" da nota (subiu para o canto de cima);
> as fontes do recorte 1 cortavam "Agência Brasil" (saiu da linha; continua no cupom final).
> Notas: gancho 8, leitura no celular 8, movimento 8, variedade 8, fidelidade 9, som 8. Mix −14,0 LUFS, pico −1,0 dBTP.
> Narração enviada em `out/ouvir_narracao.mp3`. Render completo começou às 21h40 (`out/22.mp4`).
> **Ouvido do usuário (~21h45):** "até os 13 segundos meio esquisito" (abertura e 1ª fala do Datafolha). Além da voz, o
> texto repetia "a três dias" e "Datafolha" nas duas falas seguidas. Render parado; as duas falas mudaram para
> "Empate entre Lula e Flávio, mísseis em Kiev e o Palmeiras na final. Os recortes desta quinta." e "A três dias do segundo
> turno, o Datafolha mostra Flávio Bolsonaro e Lula com 50 por cento dos votos válidos cada um." (sem "empatados", que a
> revisão marcava). As outras 13 falas ficaram travadas em takes.json como ouvidas.
> **Regravado (21h45):** abertura na tomada 0 (5,8 s), Datafolha na tomada 1 (8,4 s), as duas sem pronúncia suspeita além
> de "Kiev" (o reconhecedor sempre ouve "guiev"/"qiev"). Voz 90,8 s; mix −14,1 LUFS, pico −1,0 dBTP. Começo enviado em
> `out/ouvir_comeco_v2.mp3`; render completo recomeçou em paralelo (`out/22.mp4`).
> **Ouvido do usuário:** o começo novo "ficou ótimo"; a fala do número "ficou esquisita no final" (o trava-língua "em
> dois mil e vinte e sete e cento e quarenta mil em dois mil e vinte e oito"). Render parado de novo; a fala virou
> "…sobe para 110 mil reais no ano que vem e para 140 mil no ano seguinte" (os anos ficam na tabela). Abertura e
> Datafolha travadas em takes.json como aprovadas.
> **Regravado (21h55):** a fala do número saiu limpa na revisão (7,6 s). Voz 89,6 s; mix −14,1 LUFS, pico −1,0 dBTP.
> Trecho enviado em `out/ouvir_numero_v2.mp3`; render final começou em paralelo (`out/22.mp4`).
> **Aprovado de ouvido (~22h):** o usuário aprovou a fala nova do número. **Render final (22h09):** `out/22.mp4`, 91,3 s,
> 1080×1920, H.264 yuv420p, 30 fps, −14,1 LUFS, pico −0,9 dBTP; determinismo PASS. Capa `out/22-capa.png`, prévia
> `out/previa_2026-10-22.mp4`, legenda do post em `legenda.txt`. A publicação é feita pelo usuário. Depois do jogo do
> Flamengo (21h30), vale pôr o adversário do Palmeiras na legenda; o vídeo não cita o adversário.
> **Capa nova (pedido do usuário, ~22h15):** "foto do Lula e Flávio com 50x50 na capa" e sem o "cardzinho de eleições",
> porque é post geral. Fotos oficiais já usadas na série (Lula: Ricardo Stuckert/PR, CC BY 2.0; Flávio: Agência Senado),
> lado a lado em `img/lula-flavio.jpg`: mesmo recorte (885×1441 nos originais, cabeças com o mesmo tamanho em pixels),
> faixa de papel no meio e gama 0,75 na metade do Lula (o rosto saía mais claro na gravura: média 159 contra 139).
> A primeira tentativa, com a folhinha, cobria o lado do Lula: a capa ganhou `calendar: false` (foto larga, sem folhinha),
> `section` com a data ("Quinta, 22/10") no lugar de "Eleições", `stampCenter` (carimbo "50 x 50" no meio) e foto só da capa
> (`cover.photo` objeto, fora dos créditos do filme; o vídeo não muda). O registro do Datafolha segue no pé da capa.

## Prazo e o que muda hoje à noite
- **Flamengo x Estudiantes, 21h30, Maracanã** (ida 0 x 0): decide o adversário do Palmeiras na final. O vídeo fica pronto
  por volta das 22h30, com o jogo rolando. Proposta: a fala do Palmeiras não cita o adversário (fica certa depois do jogo).
  Alternativa: esperar o resultado (~23h30) e gravar uma fala a mais; o vídeo sai perto de meia-noite e meia.
- As falas usam o dia da semana ("nesta sexta", "na quarta") em vez de "amanhã" e "ontem", para não envelhecer quando
  alguém assistir na sexta.

## Recortes

### 1. Empate a três dias da votação
Eleições (a única de política) · score 12,14 (11 veículos) · **PRECISA DE APROVAÇÃO** (eleição)
- **O fato:** Datafolha divulgado nesta quinta: Flávio Bolsonaro e Lula têm 50% dos votos válidos cada um. Nos votos
  totais, Flávio 47% e Lula 46%; brancos e nulos 5%, não sabem 2%. Na pesquisa anterior (15/10), os válidos eram 51 x 49.
  Rejeição: Flávio 46%, Lula 45%. (Poder360, g1, Folha, UOL/Reuters)
- **Registro:** Datafolha, encomendada por Globo e Folha; 2.154 eleitores, de 20 a 22/10; margem de 2 pontos, 95% de
  confiança; BR-09709/2026. Vai no ingresso (instituto e registro) e no cupom final, como na série em 13/10.
- **Segunda frase:** nesta sexta, às 21h20, depois do Jornal Nacional, o último debate antes do 2º turno, na Globo, com
  mediação de César Tralli; quatro blocos, o último com tema livre (CNN Brasil, Folha, BBC News Brasil).
- **Fala sugerida:** "A três dias do segundo turno, Flávio Bolsonaro e Lula aparecem empatados no Datafolha, com 50 por cento
  dos votos válidos cada um." / "Nesta sexta, depois do Jornal Nacional, os dois fazem na Globo o último debate antes da votação."
- **Papéis:** ingresso "Datafolha · BR-09709/2026 / 50 x 50 / Flávio x Lula, válidos, ±2" com carimbo "Empate";
  ingresso "Debate na Globo / 21h20 / sexta, o último antes do 2º turno" com carimbo "Sexta".
- **Cuidado:** sem foto de candidato; o nome que vem primeiro segue a ordem do instituto. A capa não leva a pesquisa.
- **Ficaram fora (reservas do mesmo assunto):** o acordo para abrir os sigilos bancário, fiscal e telefônico (Lula propôs no
  debate da Band, Flávio aceitou, os dois assinaram no TSE nesta quinta; Mendonça disse que não precisam de aval do TSE;
  Agência Brasil, Folha, g1, Poder360) e o prazo de 24 h que Nunes Marques deu à Meta sobre o canal "Exército do Lula".

### 2. Mísseis em Kiev após aceno de paz
Mundo · 5 veículos na coleta · **PRECISA DE APROVAÇÃO** (violência)
- **O fato:** na quarta, Putin aceitou "em princípio" retomar negociações com a Ucrânia e os EUA, depois de receber o
  enviado Steve Witkoff em São Petersburgo. Horas depois, na madrugada desta quinta, a Rússia lançou pelo menos 21 mísseis
  balísticos contra Kiev, em três ondas, segundo a Ucrânia, além de 210 drones. Atingiu prédios residenciais, a rede de
  energia, uma estação de trem e o metrô (AP, CNN, Euronews). Zelensky espera a negociação, a primeira desde fevereiro,
  no início de novembro.
- **Fala sugerida:** "Horas depois de aceitar voltar a negociar a paz, a Rússia lançou pelo menos 21 mísseis balísticos contra
  Kiev, segundo a Ucrânia." / "Prédios, a rede de energia e o metrô foram atingidos. A negociação deve ser em novembro."
- **Papéis:** bilhete "São Petersburgo · quarta / Putin aceita voltar a negociar"; ingresso "Mísseis balísticos / 21 /
  em três ondas, segundo a Ucrânia" (contador); bilhete "Próxima rodada / Rússia, Ucrânia e EUA, em novembro".
- **Cuidado:** o número de mortos muda conforme a fonte e a hora (1 morto em Kiev; 2 a 4 no país); fica fora da fala.
  A Rússia diz que a Ucrânia lançou 630 drones contra Moscou na mesma noite; versão de uma parte, fica fora.

### 3. Palmeiras na final da Libertadores
Esporte · Gazeta Esportiva, Lance!, site do Fluminense, Vavel
- **O fato:** na quarta, o Palmeiras perdeu para o Fluminense por 1 a 0 no Nubank Parque (gol de Hércules), empatou no
  agregado (2 a 2) e venceu nos pênaltis por 5 a 3; Carlos Miguel defendeu a cobrança de Nonato e Marlon Freitas fez a última.
  É a 8ª final do Palmeiras na Libertadores. A final é em 28 de novembro, no Estádio Centenário, em Montevidéu.
- **Fala sugerida:** "O Palmeiras perdeu para o Fluminense em casa, mas venceu nos pênaltis e vai à oitava final de
  Libertadores." / "A decisão é em 28 de novembro, em Montevidéu."
- **Papéis:** foto da taça que o Palmeiras ganhou em 2020 (`Palmeiras-trofeu-libertadores-fev2021.jpg`, NullReason,
  CC BY-SA 4.0); ingresso "Pênaltis / 5 x 3 / Fluminense venceu o jogo por 1 x 0" com carimbo "Final"; bilhete
  "Final · 28 de novembro / Estádio Centenário, Montevidéu".
- **Cuidado:** placar só no ingresso (o "zero" falado foi reprovado em 18/10).

### 4. Morre o ator Tom Skerritt
Cultura · g1, Folha, Variety, The Hollywood Reporter, NPR · **PRECISA DE APROVAÇÃO** (morte)
- **O fato:** o ator americano Tom Skerritt morreu na quarta, aos 93 anos, de causas naturais, segundo a família, em Seattle.
  Foi o capitão Dallas de "Alien" (1979) e o comandante Viper de "Top Gun" (1986); estreou no cinema com "M*A*S*H" (1970)
  e ganhou o Emmy em 1993 pela série "Picket Fences".
- **Fala sugerida:** "Morreu aos 93 anos o ator americano Tom Skerritt, o capitão Dallas de Alien e o Viper de Top Gun." /
  "Segundo a família, ele morreu de causas naturais, na quarta."
- **Papéis:** foto (`Tom Skerritt 2014 (cropped).jpg`, Gage Skidmore, CC BY-SA 2.0, sorrindo num evento em 2014);
  bilhete "Alien · 1979 / Capitão Dallas"; bilhete "Top Gun · 1986 / Comandante Viper".
- **Voz:** "Skerritt" vai para pronuncia.json ("Skérit"); ouvir antes do render.

### 5. Sonda japonesa parte rumo a Fobos
Ciência · Space.com, N+ (México) · notícia de segunda (19), fecha a história do domingo
- **O fato:** a sonda MMX decolou às 16h41 de segunda (Brasília) num foguete H3, de Tanegashima. Chega a Marte em 2027 e
  deve trazer pelo menos 10 g de Fobos em 2031. O público viu "amanhã o Japão lança" no vídeo de 18/10.
- **Fala sugerida:** "A sonda japonesa que mostramos no domingo decolou na segunda, rumo a Fobos, uma das luas de Marte." /
  "Ela chega a Marte em 2027 e deve voltar com amostras em 2031."
- **Cuidado:** só duas fontes confirmam o lançamento em si (as outras são de antes). Plano B abaixo.

## Reservas
- **Acordo dos sigilos** (eleição): ver recorte 1. Pode virar uma terceira fala do recorte 1.
- **Anvisa e a polilaminina** (saúde): números de mortes divergem entre Anvisa e pesquisadora, e a causa não foi
  estabelecida. Fica fora.
- **Ex-candidata presa no Equador** (Luisa González, financiamento da Venezuela): política, e já temos a nossa.
- **Terremoto no Tibete, enchente na Austrália, vírus Shamonda na França:** tragédia ou saúde com vítima.
- **Austrália e o "desligar o algoritmo":** é proposta de setembro, ainda em consulta; a BBC fez reportagem explicativa.

## Curiosidade (22/10)
**1797: o primeiro salto de paraquedas a partir de um balão.** O francês André-Jacques Garnerin subiu num balão no parque
Monceau, em Paris, soltou-se com um paraquedas de seda e pousou em segurança (History.com, Revista Oeste, Portal São
Francisco; a gravura da Biblioteca do Congresso traz a data). Hoje é Dia do Paraquedista no Brasil (Wikipédia, Estratégia).
- **Fala sugerida:** "Neste dia, em 1797, o francês Garnerin saltou de um balão sobre Paris, no primeiro salto de paraquedas
  a partir de um balão." / "Hoje é o Dia do Paraquedista."
- **Foto:** `Premier descente en parachute de Jacques Garnerin, le 22 Octobre 1797, LoC.jpg` (CC0), o paraquedas aberto
  sobre a multidão. Carimbo "Dia do Paraquedista".
- **Cuidado:** a origem da data brasileira diverge (uma fonte diz Garnerin, outra o primeiro salto coletivo de militares
  brasileiros). A fala não diz por que a data é hoje, só que é. A altura do salto também diverge (600 a 975 m); fica fora.

## Número
**Novo teto do MEI** (Lei Complementar 238, sancionada na quarta, 21/10): o limite de faturamento sobe de R$ 81 mil para
R$ 110 mil por ano em 2027 e R$ 140 mil em 2028, e o MEI pode ter até dois empregados (Agência Brasil, Metrópoles,
SBT News, Seu Dinheiro). O perdão de dívidas fica fora (o valor diverge entre as fontes).
- **Fala sugerida:** "O teto do MEI sobe de 81 mil para 110 mil reais por ano em 2027, e para 140 mil em 2028."
- Tabela com duas linhas: "2027 · R$ 110 mil" e "2028 · R$ 140 mil", nota "Lei Complementar 238 · hoje, R$ 81 mil".

## Abertura e capa
- **Fala:** "Empate no Datafolha a três dias da eleição, a Rússia ataca Kiev e o Palmeiras vai à final. Os recortes desta quinta."
- **Capa (proposta):** Palmeiras, com a foto da taça: "Palmeiras vai|à 8ª final", carimbo "Libertadores". Assunto novo
  (as últimas capas foram França e o debate). **Alternativa:** Tom Skerritt, com foto: "Morre o capitão|de Alien".
  A pesquisa não vai para a capa.
