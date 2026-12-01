# Seleção do vídeo principal: sábado, 17/10/2026 (coleta das 12h15)

A coleta das 12h15 está em `news.json` e `news.md` (308 histórias). Para consulta, rodei também uma coleta estendida
(`--top 70`) e uma de 36 horas, as duas fora da pasta. Os fatos foram conferidos na web entre 12h20 e 13h.
Ontem (16/10) não houve vídeo, então a promulgação da 6x1, de sexta de manhã, entra hoje.
Isto é pauta para aprovar, não roteiro.

> **Pedidos do usuário (~12h40):** rodar a coleta de 48 horas e não fazer mais uma capa sobre a 6x1 ou sobre o papa.
> A coleta de 48 h (12h40) virou `news.json`; a das 12h15 ficou em `news_1215.json`. Ela trouxe o desmatamento (Prodes,
> divulgado na sexta), que virou o **número do dia**. As seções eleitorais passaram para a segunda frase do debate.
> **Capa:** recorte 5, João Fonseca, com a foto livre da Basileia. Roteiro em `episode.json` (13h).
> **Aprovado (~13h):** a edição de 15/10 foi ao ar, então hoje é a **5**. Papa, França e debate aprovados, e o resto também.
> Ao ver a capa do João Fonseca, o usuário preferiu **manter a capa do papa**, com a foto.
> **Reconferido às 13h20:** França, 272 detidos até as 15h na França (Ministério do Interior, via SBT News e DN), sem balanço
> mais novo; debate, os dois seguem confirmados (InfoMoney, Poder360), sem notícia de desistência.
> **Geração:** a sessão caiu às 13h01, no meio da voz; as 4 falas prontas foram para o cache e a geração recomeçou às 13h17.
> **Folha de contato (13h45), primeira versão (94 s):** gancho 7, leitura no celular 7, movimento 8, variedade 7 (o número
> fica parado ~7 s), fidelidade 9, som 6 ("Lyon" saiu "Leão", "vírgula" embolada). Correções: "Lyon" → "Liôn" em
> pronuncia.json; falas mais curtas na abertura (sem "2027"), na curiosidade (sem "considerada") e no número ("mais de 40 por
> cento", sem "vírgula"); manchete da França "Custo de vida gera protestos na França" (antes "ruas" ficava sozinha na
> linha); ingressos da França sem contador (o rolo mostrava "1 40" e "27 2") e com a hora do balanço; fontes do João
> Fonseca em 3 nomes (a 4ª saía cortada). Voz regravada com `--retake 2`; s05l0 travada em takes.json ("nesta" ouvido como
> "nessa" é falso alarme).
> **Segunda folha (14h15, 91,3 s):** "Lyon" passou na revisão ("Liôn" em pronuncia.json, ainda sem ouvido humano); sobraram
> "posto" ("poto") e "nesta" ("nessa"), falsos alarmes. No índice da abertura, a manchete nova da França passava da borda
> da tela; o item 03 do índice ficou "Custo de vida leva a França às ruas" (a manchete da página continua "gera protestos").
> Notas: gancho 8, leitura 8, movimento 8, variedade 8 (o número ainda fica ~6 s parado, com a legenda andando), fidelidade 9,
> som 8. Render final em `out/17.mp4`.
> **Render (14h33):** `out/17.mp4`, 91,3 s, 1080×1920, H.264 yuv420p, 30 fps, −14,0 LUFS; determinismo PASS. Capa em
> `out/17-capa.png`, prévia leve em `out/previa_2026-10-17.mp4`, legenda do post em `legenda.txt`.
> **Aprovado (~14h40):** o usuário aprovou `out/17.mp4` (91,3 s) e disse que vai publicar. A publicação é feita por ele.
> A grafia "Lyon" → "Liôn" em pronuncia.json foi aprovada junto com o vídeo.

## O que ainda vai mudar hoje
- **França:** o número de detidos sobe a cada balanço (166 ao meio-dia na França, segundo a AFP; "pelo menos 272" no
  balanço seguinte do Ministério do Interior, segundo o SBT). O número entra só se for conferido na hora do roteiro, e com a fonte.
- **Debate:** é amanhã. Se algum dos dois desistir até a publicação, o recorte muda.
- **Papa:** deve rezar o Angelus da janela amanhã (CNN Brasil). Não entra, porque ainda não aconteceu.

## Recortes

### 1. Papa deixa o hospital
Mundo · score 9,01 · **PRECISA DE APROVAÇÃO** (marcada como "saúde")
- **O fato:** Leão 14 recebeu alta hoje de manhã do Gemelli, em Roma, depois de quatro dias internado (entrou na terça, 13).
  Os médicos retiraram um nódulo no pulmão, diagnosticado como adenocarcinoma. Segundo os médicos Luigi Carbone e
  Stefano Margaritora, ele foi considerado apto para a alta depois de exames de sangue e de um raio X do tórax (CNN Brasil).
  Ele foi direto para o Vaticano.
- **Segunda frase:** ontem, ainda do hospital, ele ligou para Putin e pediu uma trégua em Oleshky, cidade ocupada pela
  Rússia na região de Kherson, para que entrem comida e remédios e os civis possam sair. Segundo o Kremlin, Putin apoiou a
  iniciativa, e os dois combinaram cooperar. Não houve anúncio de cessar-fogo (Vatican News, Renascença, g1). É a segunda
  ligação conhecida entre os dois; a primeira foi em junho de 2025.
- **Veículos:** CNN Brasil, Folha, Poder360, UOL (RFI)
- **Por que entra:** fecha a história da cirurgia, que abriu o vídeo de 13/10. É a mais coberta do dia junto com a França.
- **Cuidado:** os médicos ainda não divulgaram o tamanho do tumor nem se atingiu os linfonodos. Não fale em cura nem em
  prognóstico. "Corredor humanitário" é título do g1; o Vaticano fala em trégua.
- **Foto:** `Pope Leo XIV 2.jpg` (Edgar Beltrán/The Pillar, CC BY-SA 4.0), a mesma de 13/10. Bilhete "Gemelli · 4 dias",
  carimbo "Alta".

### 2. Fim da 6x1 entra na Constituição
Brasil, trabalho · fora do top da coleta (veja "Problemas da coleta")
- **O fato:** o Congresso promulgou ontem de manhã, em sessão solene, a Emenda Constitucional 141, que acaba com a
  escala 6x1 (Agência Senado). A emenda já saiu no Diário Oficial.
- **Os prazos:** em 60 dias, a jornada máxima cai para 42 horas, com duas folgas remuneradas por semana. As 40 horas chegam
  um ano depois disso, 14 meses depois da publicação (Agência Senado, Agência Brasil). Na fala: "em 60 dias", sem data exata,
  porque as matérias não dão o dia.
- **Veículos:** Agência Senado, Agência Brasil, TV Senado, A Tarde
- **Por que entra:** fecha o "promulgação prevista para a semana que vem" do vídeo de 15/10. Saiu antes do previsto.
- **Classificação:** tratei como trabalho, não como política: o recorte fala dos prazos e não cita ninguém. Se você contar
  como política, ela ocupa a vaga e o debate (recorte 4) sai.
- **Cuidado:** Lula estava na sessão, ao lado de Alcolumbre e Motta. No diário, sem candidatos (a comemoração dele é assunto
  da série Eleições). A foto da Agência Brasil (Lula Marques) mostra Lula, então não use. Acordo coletivo ainda pode prever
  outro regime de compensação, desde que a média seja de duas folgas por semana; fica fora da fala.
- **Foto:** cena de dados (ingresso "60 dias" com contador, bilhete "42 h → 40 h", carimbo "Promulgada").

### 3. França protesta contra o custo de vida
Mundo · score 9,08 (o maior do dia) · **sugiro aprovação** (não saiu marcada, mas teve confronto e feridos)
- **O fato:** hoje houve protestos em várias cidades da França contra o custo de vida e a piora dos serviços públicos. A
  polícia usou gás lacrimogêneo, houve confrontos e, em Lyon, mascarados incendiaram e saquearam o posto de turismo (BFMTV,
  via CNN Brasil). Até o meio-dia, as autoridades contavam 140 atos fora de Paris (g1). O governo atribui a violência a grupos
  de "ultraesquerda".
- **De onde veio:** começou em setembro com protestos de estudantes de escolas da periferia de Paris, por falta de professores
  e prédios precários, e virou um movimento nacional (SBT News, via Reuters).
- **Veículos:** g1, Folha, CNN Brasil, UOL (DW), SBT News
- **Cuidado:** número de detidos só com hora e fonte. Um adolescente teria perdido a mão ao pegar uma granada; fica fora (não
  achei em duas fontes). "Invadem prefeituras" é título da Folha e não achei em outro veículo; fora da fala.
- **Foto:** cena tipográfica (bilhete "Lyon · posto de turismo incendiado", ingresso "140 atos fora de Paris", carimbo
  "Custo de vida"). O mapa do template é só do Brasil.
- **Alternativa para a vaga de mundo:** Trump suspendeu ontem as tarifas de 100% que a lei de sanções à Rússia mandava
  aplicar, a partir de domingo, aos cinco maiores compradores de petróleo e gás russos (China e Índia entre eles). Ele alegou
  "interesse nacional"; Moscou chamou de histórico, e Zelensky, de lamentável (CBS, Euromaidan Press, g1, Folha). Não achei
  menção ao Brasil entre os cinco.

### 4. Primeiro debate do 2º turno é amanhã
Brasil, eleição (a única de política) · score 6,78 · **PRECISA DE APROVAÇÃO**
- **O fato:** amanhã (18), às 20h, Lula e Flávio Bolsonaro fazem na Band o primeiro debate do 2º turno, em São Paulo, com
  cerca de duas horas. Os dois confirmaram: Lula em 13/10, Flávio em 14/10, depois de ter dito que não iria (Estado de Minas,
  Poder360).
- **Formato:** três blocos, com 30 minutos de confronto direto. Mediação de Eduardo Oinegue e Adriana Araújo (Folha,
  Tribuna do Sertão). TV Cultura, TV Gazeta, Jovem Pan e Estadão retransmitem.
- **Veículos:** Folha, BBC News Brasil, Poder360, Estado de Minas
- **Cuidado:** os dois com o mesmo peso na fala e sem foto (só ingresso e bilhete). Nada de "quem vai bem" nem das audiências
  das sabatinas da Globo. Reconfirmar a presença dos dois antes de publicar.
- **Foto:** cena de dados (ingresso "Domingo · 20h · Band", bilhete "30 minutos de confronto direto").

### 5. João Fonseca encerra a temporada
Esporte · score 4,88
- **O fato:** João Fonseca anunciou hoje, pela assessoria e nas redes, que não joga mais torneios oficiais em 2026 e só volta
  em 2027. "Ainda não estou em condições ideais para competir no nível que gostaria", disse (CNN Brasil, Gazeta Esportiva).
- **Contexto:** um problema no abdômen apareceu em agosto, no Masters de Cincinnati, e o tirou do US Open. Depois, ficou fora
  de Tóquio e de Xangai. Agora perde a defesa do título da Basileia, conquistado há um ano, e o Masters de Paris (Folha via
  Jornal de Brasília, Gazeta Esportiva, Olimpíada Todo Dia).
- **Veículos:** CNN Brasil, Folha, Gazeta Esportiva, Olimpíada Todo Dia
- **Foto:** `Fonseca received the winner's trophy in Basel.jpg` (Peter Arnold, CC BY-SA 4.0), com o troféu da Basileia
  2025, que ele não vai defender. Plano B: `João Fonseca has won Swiss Indoors Basel 2025.jpg`, do mesmo autor.

## Reservas
- **Trump e as tarifas sobre o petróleo russo:** está na alternativa do recorte 3.
- **Sarney recebe alta** depois de nove dias internado em São Luís, aos 96 anos (g1, UOL). Saúde de pessoa pública; só com
  aprovação.
- **Milton Leite:** a Corregedoria ouve hoje delegados e um carcereiro da cadeia de Mogi das Cruzes, suspeitos de dar regalias
  ao ex-presidente da Câmara de São Paulo; a operação apreendeu R$ 155 mil com o carcereiro (g1, Folha). É notícia local de SP.
- **Governo sugere ao MPF ação contra a Meta** por falta de transparência na moderação durante as eleições (Folha, UOL). É
  assunto da série Eleições.

## Ficaram de fora
- **Alerta falso de terremoto de 9,9 no Japão:** não confirmei. A busca só devolve o alarme falso de 9,1, de 2016.
- **iPhones boiando em Ormuz:** o naufrágio do GFS Pride é real (Singapura confirmou, 21 tripulantes salvos), mas os vídeos
  dos iPhones não foram verificados, e circulam imagens feitas por IA.
- **Porta-voz da Casa Branca que saiu após 5 dias:** não achei o fato em outra fonte.
- **Ataques russos (8 mortos, 1 milhão sem luz) e a siderúrgica:** violência, e a Ucrânia foi recorte em 15/10.
- **Advogado amigo de Flávio e documentos vazados:** reportagem de um veículo só (UOL), repercutida pela Folha. É para a série.
- **Pesquisas (Ipespe, Datafolha) e sabatinas da Globo:** série Eleições.
- **Ana Maria Braga, Luana Piovani:** celebridade.
- **Atirador em escola nos EUA, brasileira morta em Portugal, ataque à base da PM no Guarujá, queda de avião em Orlândia:**
  crime ou tragédia com vítima.

## Curiosidade (17/10)
**1847: nasce Chiquinha Gonzaga.** Em 17 de outubro de 1847 nasceu no Rio a compositora e maestrina Chiquinha Gonzaga,
autora de "Ó Abre Alas" (1899), a primeira marchinha de Carnaval. Por causa dela, 17 de outubro é o Dia Nacional da Música
Popular Brasileira (Lei 12.624, de 2012, que cita o aniversário dela no texto).
- **Fontes:** Lei 12.624/2012 (Planalto), Senado (PLC 203/2009). "Primeira marchinha" e "primeira mulher a reger uma orquestra
  no Brasil" eu confiro na Wikipédia e numa segunda fonte antes do roteiro.
- **Foto:** `Chiquinha Gonzaga portrait 1877.jpg` (retrato de 1877, domínio público), em alta resolução.
- **Plano B:** 1979, Madre Teresa de Calcutá recebe o Nobel da Paz.

## Número (trocado depois da coleta de 48 h)
**Desmatamento cai 41,8% na Amazônia, o menor desde 1988** (Inpe, Prodes, divulgado na sexta, 16/10)
- **Amazônia:** 3.335 km² de agosto de 2025 a julho de 2026, contra 5.731 km² nos 12 meses anteriores (−41,8%). É a menor
  taxa da série, que começa em 1988 (Agência Brasil). Em quatro anos, a queda é de 71,2% (11.594 km² em 2022).
- **Cerrado:** 5.516,69 km², contra 7.235,27 km² (−23,8%). É o menor valor da série do bioma, que começa em 2001, e a terceira
  queda seguida. O Matopiba (MA, TO, PI, BA) concentra 74,3% do desmatamento do Cerrado.
- **Veículos:** Agência Brasil, DOL, Paraíba Online, A Gazeta News (e o governo federal, que divulgou os dados)
- **Formato:** tabela com duas linhas (Amazônia e Cerrado) e a nota "Inpe · Prodes · ago/2025 a jul/2026". Sem gráfico: a série
  de 2019 para cá sobe nos anos de Bolsonaro e cai nos de Lula, e escolher essa janela a nove dias do 2º turno é enquadramento.
- **Cuidado:** os dados foram divulgados por ministros do governo Lula. No vídeo, só o Inpe; nenhuma fala de ministro. É a taxa
  estimada do Prodes (pode mudar um pouco na consolidação). Não fala de queimadas.

**Antigo número, agora segunda frase do debate: 4.352 seções mudaram de local para o 2º turno** (TSE)
- São 0,87% das 499.248 seções. As que mais mudaram: SP 982, MG 514, RJ 431, BA 312. Os motivos citados pelo TSE: chuva,
  reforma de última hora, acessibilidade e falta de luz. A decisão é de cada zona eleitoral.
- **Serviço:** consulta no app e-Título ("Onde votar") ou no Autoatendimento Eleitoral do site do TSE.
- **Veículos:** g1, Diário do Nordeste, Tribuna do Sertão, Space Money
- **Formato:** ingresso grande "4.352" com contador e três linhas por estado (SP, MG, RJ). Fala: "Para o 2º turno, 4.352 seções
  mudaram de local. Confira a sua no e-Título."
- **Cuidado:** é tema eleitoral (serviço puro, sem candidato), mas soma com o debate. Se achar eleição demais, o plano B é o
  dólar: fechou a sexta a R$ 5,06 (−0,7%) e subiu 1,4% na semana (AwesomeAPI). Sem fato novo, é um número fraco.

## Abertura e capa
- **Fala:** "O papa deixa o hospital, a 6x1 tem prazo para acabar e João Fonseca só volta em 2027. Os recortes deste sábado."
- **Capa (trocada a pedido do usuário):** recorte 5, "João Fonseca|só volta em 2027", carimbo "Fim de temporada", com a foto
  da Basileia (Peter Arnold, CC BY-SA 4.0). As capas de 13, 14 e 15/10 foram papa, 6x1 e 6x1. Alternativa: a França, sem foto.
- **Foto da curiosidade:** o Commons dá como autora do retrato de 1877 a biógrafa Edinha Diniz, que é a fonte da reprodução.
  Em `media.json` o crédito ficou "autor desconhecido", como no outro arquivo da mesma foto (`Chiquinha Gonzaga-1877.jpg`).

## Confirmar antes do roteiro
- Se a edição de 15/10 foi ao ar. Se foi, a de hoje é a **edição 5**.
- O número de detidos na França, com hora e fonte.
- A presença dos dois candidatos no debate.
- Os dois títulos de Chiquinha Gonzaga ("primeira marchinha", "primeira maestrina").

## Problemas da coleta
- **A promulgação da 6x1 ficou fora da coleta.** Foi na sexta às 9h, fora da janela de 24 horas, e só apareceu dentro de uma
  matéria sobre a campanha de Lula. Depois de um dia sem vídeo, vale rodar `node news.mjs --hours 48`.
- A França saiu como "Brasil" de novo: a região vem dos veículos, não do lugar da notícia.
- A ligação do papa para Putin ficou separada da alta, e o agrupamento do debate juntou Datafolha, Ibope e sabatinas.
