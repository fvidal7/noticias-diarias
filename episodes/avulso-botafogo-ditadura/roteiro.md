# O Botafogo na ditadura: roteiro (rascunho 9, 23/10/2026)

Vídeo avulso, fora do Recorte Atual, feito no mesmo template (`films/daily`): recortes de papel, carimbos, máquina de
escrever, voz clonada e legenda. Não é notícia, então o texto tem ponto de vista, mas todo fato tem fonte.
Fontes, grau de confiança e imagens: `pesquisa.md`, nesta pasta.

**Mudanças do rascunho 9 (23/10, achados nas páginas originais):** três falas novas no capítulo 4, todas com a
entrevista de Borer à Placar (30/1/1981) e atribuídas a ele: Borer foi diretor na gestão Altemar em 1968, e levou a PM à
reunião do conselho que discutia o impeachment ("Vale tudo em política"). A fala do abaixo-assinado virou duas, e a
segunda deixa claro que o conselho barra o pedido dos torcedores. Saiu o cartão de citação do "pouco me importa a
torcida" (a página da Placar com a entrevista fica na tela, e a frase segue na voz e na legenda). Entraram imagens reais:
foto de Altemar ao telefone, capa do Jornal dos Sports e charge do Henfil em alta (Hemeroteca), Afonsinho de barba e a
manchete "Minha liberdade não vendo, não troco nem dou" (Placar, 1971), retrato de Borer e as páginas da entrevista
(Placar, 1981). O "abre as portas" de 1968 ganhou a segunda fonte: o próprio Jornal dos Sports de 21/6/1968. São 34 falas.

**Mudanças do rascunho 8 (auditoria de 22/10, `auditoria.md`):** o pedido de impeachment de Borer agora é como as fontes
contam (milhares de assinaturas, barrado no conselho) e a frase dele vem com a pergunta certa; saiu o "policial ligado ao
SNI" (sem documento) e entrou o que é sólido, o irmão no DOPS; saiu o preço da venda. Fala nova em 1989: o presidente do
título era o mesmo Altemar de 1968. Três fotos livres novas: Saldanha carregado em 1957, Médici e a torcida nos anos 60.
A capa real do Jornal dos Sports entrou no capítulo 1. São 31 falas.

**Mudanças do rascunho 7:** a abertura passou a ter foto. A foto do campo em 20/6/1968 entra grande embaixo do
título, no lugar do índice, quando a voz diz "campo"; o carimbo "Presos" bate em "prisão" e a caneta circula "ditadura"
no título na segunda frase. No capítulo 1, a mesma foto aparece aproximada nos estudantes.

**Mudanças do rascunho 6 (montagem):** quatro falas reescritas porque a voz tropeçou nelas: "jogando contra" virou
"batendo nos estudantes"; "Num país sem liberdade" virou "Num Brasil sem liberdade" (a voz dizia "país em liberdade");
"ligado ao SNI" virou "ligado ao serviço secreto da ditadura" (o SNI continua no bilhete da tela); "vai ao chão" virou
"é demolido". A montagem está em `episode.json`.

**Mudanças do rascunho 5:** sem nome de canal (o cabeçalho mostra o título do vídeo e o cupom final não tem @ nem
convite para seguir) e paleta nova, `alvinegro`: só preto, branco e cinza. Prévia da paleta no layout de verdade:
`out/previa_paleta_alvinegro.png` e `out/previa_capa_alvinegro.png` (montadas com o conteúdo do Especial 6x1).

**Mudanças do rascunho 4:** entrou a eleição direta de 1989 no fim do capítulo 5. Para encurtar (de ~2min55 com a
frase nova para ~2min35), saíram detalhes que eram meus, não pedidos seus: o "cantor de iê-iê-iê", o preço da venda dito
em voz (continua na tela) e a volta a General Severiano dita em voz (continua na tela); a abertura ficou mais curta e
algumas falas foram juntadas. Tudo o que saiu está em "Reservas".

## Formato
- **9:16**, paleta `alvinegro` (`films/daily/themes.js`): mesa preta (#141414), recortes brancos (#F0F0EE), tinta preta e
  o cinza como única cor de destaque: carimbos, caneta, números do índice e a palavra-chave da legenda (#6E6E6E sobre o
  papel, #B4B4B4 sobre a mesa).
- **Sem nome de canal:** no cabeçalho, em vez de "Recorte Atual", o título do vídeo em duas linhas, "O Botafogo" (preto) e
  "na ditadura" (cinza); no canto, "1964–1985"; sem "EDIÇÃO Nº". O cupom final repete o título, sem @ e sem convite.
  No `episode.json`: `"name": "O Botafogo|na ditadura"`, `"series": "1964–1985"`, `"edition": false`, sem `handle`.
- **Fio da história:** o título de 9/6/1968; onze dias depois o campo vira prisão e o vídeo já anuncia o que vem (o último
  título carioca por 21 anos, o gramado que vai ser vendido); o capítulo 4 volta ao mesmo gramado, e o título de
  21/6/1989 chega 21 anos e um dia depois daquela noite.
- **Ideia visual:** um dossiê do DOPS sobre o clube. Fotos do arquivo do Correio da Manhã (Arquivo Nacional, domínio
  público) viram gravura; onde não há foto livre (Afonsinho, Borer, 1989), a cena é tipográfica: bilhete, ingresso, citação.
  Exceção: a charge do Henfil, que não é livre (ver `pesquisa.md`).
- Anos falados curtos ("junho de 68", "em 76"); na tela, sempre o ano inteiro.

**Tempo de tela** (estimativa pelo ritmo da voz no Especial 6x1, 2,9 palavras/s)

| bloco | rascunho 3 | rascunho 4 |
|---|---|---|
| Abertura | 11 s | 8 s |
| 1. O campo vira prisão (1968) | 60 s | 53 s |
| 2. O técnico comunista (1970) | 18 s | 16 s |
| 3. A barba proibida (1971) | 21 s | 18 s |
| 4. A sede vendida (1976) | 33 s | 30 s |
| 5. 21 anos e um dia (1989) | 12 s | 16 s |
| 6. A conta | 14 s | 11 s |
| Fechamento | 2 s | 2 s |
| **Total** | **~2min50** | **~2min35** |

---

## Abertura
Cabeçalho cortado pela tesoura, com o título do vídeo. Linha datilografada: **Rio de Janeiro · 1964 a 1985**.
Sem índice: no lugar dele, a foto do campo em 20/6/1968, grande, presa com fita.

- **Junho de 68: o campo do Botafogo vira prisão.**
  Tela: a foto entra em "campo"; carimbo "Presos" (sobre tira de papel) em "prisão".
- ★ **A ditadura marcou o clube por décadas, do gramado à presidência.**
  Tela: a caneta circula "ditadura" no título.

## 1. O campo vira prisão · 1968

### Página 1: A sede invadida
Fontes na tela: Jornal dos Sports (1968), LEME/UERJ, Diário do Rio

1. **No dia 9 de junho, o Botafogo goleia o Vasco e é bicampeão carioca.**
   Tela: ingresso "Carioca 1968 · Maracanã", valor "4 x 0", nota "Botafogo bicampeão, 9 de junho".
2. **Onze dias depois, uns 200 estudantes fogem da polícia, e o presidente, Altemar Dutra de Castilho, abre as portas.**
   Tela: bilhete "20 de junho de 1968 · Cerca de 200 estudantes fogem de um cerco na Praia Vermelha" (em "estudantes");
   bilhete "Presidente do Botafogo · Altemar Dutra de Castilho autoriza a entrada" (em "Altemar").
3. **A PM e o DOPS invadem a sede: gás, vidros quebrados, cinco crianças no hospital.**
   Tela: carimbo "Invadida" (em "invadem"); bilhete "5 crianças hospitalizadas: ensaiavam a quadrilha de São João" (em "crianças").

### Página 2: O campo vira prisão
Fontes na tela: Arquivo Nacional, Jornal dos Sports, O Globo

4. **Altemar liga para o irmão, um general: isto tem de acabar neste país. Não adianta.**
   Tela: foto de Altemar ao telefone, com um lenço contra o gás (capa do Jornal dos Sports de 21/6/1968, foto de Sérgio
   Gomes), em "Altemar"; citação "Isto tem de acabar neste país.", Altemar Dutra de Castilho, 1968.
5. **No gramado, sob os refletores, centenas de estudantes são revistados e presos.**
   Tela: a foto do Arquivo Nacional, a fila de estudantes com as mãos na cabeça, à noite, no campo.
6. **No dia seguinte, o Jornal dos Sports estampa: polícia depredou o Botafogo. E chama o campo do bicampeão de campo de concentração.**
   Tela: o recorte real da capa do Jornal dos Sports de 21/6/1968 (original da Hemeroteca), com o cabeçalho do jornal e a manchete "Polícia depredou o Botafogo" (em "estampa");
   carimbo "Campo de concentração" sobre a foto (em "concentração").

### Página 3: A censura e as ruas
Fontes na tela: Correio da Manhã (1968), Jornal dos Sports, UERJ

7. **A censura manda a TV regravar o telejornal sobre o caso.**
   Tela: bilhete "Censura · TV Continental tem de regravar o Jornal de Vanguarda".
8. **E Henfil, flamenguista, desenha a polícia batendo nos estudantes no campo do rival.**
   Tela: a charge original, "Polícia invadiu campo do Botafogo para prender estudantes...", com os PMs fazendo barreira
   na frente do gol e batendo nos estudantes (da página original na Hemeroteca). Crédito: Henfil, Jornal dos Sports, 22/6/1968.
9. **Seis dias depois, a violência daquela semana leva 100 mil às ruas.**
   Tela: ingresso "26 de junho de 1968", valor "100 mil" (contador), nota "Passeata dos Cem Mil, no centro do Rio".
10. **Ninguém ali sabia: aquele título seria o último carioca por 21 anos, e aquele gramado tinha os dias contados.**
    Tela: carimbo "21 anos de fila".

## 2. O técnico comunista · 1970
Fontes na tela: Arquivo Nacional, Jovem Pan, O Povo, CartaCapital, Correio (BA)

1. **Em 69, a seleção ganha um técnico botafoguense e comunista, que denuncia presos políticos no sorteio da Copa: João Saldanha.**
   Tela: foto de Saldanha carregado no Maracanã depois do título carioca de 1957 pelo Botafogo (Arquivo Nacional),
   etiqueta "Botafogo campeão carioca · 1957"; a caneta circula "comunista" na manchete; bilhete "Janeiro de 1970 ·
   México · Dossiê com mais de 3 mil presos políticos" (em "denuncia").
2. **Quando dizem que Médici quer Dadá Maravilha, rebate: nem eu escalo ministério, nem o presidente escala time.**
   Tela: retrato oficial de Médici (em "Médici"); citação "Nem eu escalo ministério, nem o presidente escala time.",
   João Saldanha, 1970.
3. **Em março de 70, é demitido.**
   Tela: carimbo "Demitido" no recorte da manchete.

## 3. A barba proibida · 1971
Fontes na tela: Placar (1970-71), JB, Tribuna de Minas, UFF

1. **No vestiário, o meia Afonsinho é barrado pela diretoria por usar barba e cabelo comprido.**
   Tela: foto de Afonsinho de barba (Placar, 21/5/1971), etiqueta "Afonsinho · 1971". Carimbo "Barrado".
2. ★ **Num Brasil sem liberdade, ele vai ao tribunal e conquista a sua: em 71, ganha o passe livre, o primeiro do país.**
   Tela: a manchete da Placar "Minha liberdade não vendo, não troco nem dou" (em "conquista"); ingresso "Justiça
   desportiva · 1971", valor "Passe livre", nota "o primeiro no Brasil" (em "passe").
3. ★ **Saldanha e Afonsinho: dois nomes do Botafogo que viraram sinônimo de resistência.**
   Tela: carimbo "Resistência".

## 4. A sede vendida · 1976

### Página 1: A sede vendida
Fontes na tela: Placar (1981), Diário do Rio, Comissão da Verdade, Congresso em Foco, Wikipédia

1. ★ **Em 68, a polícia entrou à força. Em 76, chega à presidência Charles Borer, irmão de um ex-chefe da polícia política.**
   Tela: retrato de Borer (Placar, 1981, foto de Ignácio Ferreira), etiqueta "Charles Borer · 1976–81".
2. **E não era novato: ele mesmo contou que, em 68, ajudou a eleger Altemar e virou diretor do clube.** *(nova)*
   Tela: carimbo "Diretor em 68" no retrato (em "diretor"). Fonte: a entrevista à Placar ("Em 68, ajudei o Altemar
   Dutra de Castilhos a ser presidente do Botafogo e fiquei como diretor técnico administrativo"). Só ele conta: a fala
   não diz nem sugere que ele teve parte na invasão.
3. **O irmão, Cecil Borer, foi apontado pela Comissão da Verdade por crimes da ditadura.**
   Tela: bilhete "Cecil Borer · DOPS, 1964 · Na lista dos 377 da Comissão da Verdade".
4. **Na gestão dele, o clube vende General Severiano, sua casa desde 1913.**
   Tela: foto da sede de General Severiano (1960). Carimbo "Vendido".
5. **O comprador: a estatal Vale do Rio Doce.**
   Tela: bilhete "Venda de General Severiano · Comprador: Vale do Rio Doce, então estatal".

### Página 2: A torcida contra Borer
Fontes na tela: Placar (1981), Mundo Botafogo, CNB, Estadão

6. **O gramado onde os estudantes foram presos é demolido.**
   Tela: foto do estádio de General Severiano cheio (Arquivo Nacional), carimbo "Demolido".
7. **Torcedores juntam milhares de assinaturas por um impeachment.**
   Tela: foto da torcida do Botafogo no Maracanã nos anos 60 (Arquivo Nacional), em "Torcedores".
8. **"Vale tudo em política", disse Borer, que pediu três carros da PM para a reunião do impeachment.** *(nova)*
   Tela: o alto da página 56 da entrevista, com o título da Placar "Polícia na reunião do Conselho. A pedido do
   presidente" e dois retratos de Borer (em "Vale"). Fonte: a mesma entrevista ("Vale tudo em política. Requisitei
   oficialmente três carros da PM e um da polícia civil"). Só ele conta.
9. **E o conselho, cheio de aliados de Borer, barra o pedido dos torcedores.** *(nova: era o fim da fala 7)*
   Tela: carimbo "Impeachment barrado" (em "barra").
10. **Perguntado se seria lembrado como um presidente odiado, Borer responde: pouco me importa a torcida.**
    Tela: a página dupla da entrevista à Placar, "Pra que time? Eu quero é patrimônio" (em "Perguntado").

## 5. 21 anos e um dia · 1989
Ficha "neste dia" do template, com "05/05 · 21 anos depois": ano no contador (1989), data "21 · jun", contorno do estado
do Rio. Texto da ficha: "Botafogo 1 x 0 Flamengo, gol de Maurício". Fontes: Lance!, Gazeta Esportiva, Museu Botafogo, UFSC.

1. **O título carioca só volta em 21 de junho de 89, com gol de Maurício.**
2. **Vinte e um anos e um dia depois de o campo virar prisão.**
   Tela: carimbo "21 anos e 1 dia".
3. ★ **E quem presidia o clube era, de novo, Altemar Dutra de Castilho, o mesmo que abriu as portas em 1968.**
   Tela: carimbo "Altemar", menor, no canto de cima da ficha.
4. **No mesmo ano, o Brasil volta a eleger um presidente pelo voto direto.**
   Tela: carimbo "Voto direto".

## 6. A conta · depois
Ingresso grande com contador: **R$ 8,6 mi**, nota "dívida com a Vale em 2023, pela volta a General Severiano nos anos 90,
numa troca com a mineradora · InfoMoney".

1. ★ **Em 2023, o clube ainda devia 8,6 milhões à Vale pela volta a General Severiano. A ditadura acabou em 85; a conta, não.**

## Fechamento
Cupom contornado pela tesoura: "Recorte e guarde", o título "O Botafogo na ditadura", a frase "A história que o placar
não conta", as fontes e os créditos das fotos e da charge. Sem @ e sem convite para seguir.
- **A história que o placar não conta.**
  Tela: carimbo "1964–1985".

---

## Reservas
Falas prontas e conferidas que podem entrar no lugar de outras (detalhes e fontes em `pesquisa.md`):
- **Abertura, versão longa (saiu no rascunho 4):** "A ditadura passou pelo gramado, pela seleção, pelo vestiário e pela
  presidência do clube. E deixou marcas por décadas."
- **1968, versão longa (saiu no rascunho 4):** "Cinco crianças que ensaiavam a quadrilha da festa junina vão parar no hospital."
- **1971 (saiu no rascunho 4):** "Um diretor diz que ele parece cantor de iê-iê-iê."
- **Depois (saiu no rascunho 4):** "O clube só volta a General Severiano nos anos 90, numa troca com a Vale."
- **1970, frase de impacto:** "Classificou o Brasil, mas não ficou para a Copa." (logo depois de "é demitido")
- **1970, o tri:** "Dadá não joga um minuto. Jairzinho, do Botafogo, marca em todos os jogos do tri. E o governo Médici
  faz da taça propaganda do regime." (com a foto de Jairzinho, 1970)
- **1971:** "Vira símbolo de resistência e ganha até música de Gilberto Gil."
- **1976, Carlito Rocha** contra a venda: "O Botafogo não pode sair daqui." (há foto livre dele; a frase tem fonte única)
- **1976, outra frase de Borer:** "Torcida não é patrimônio, não faz o clube." (mesma entrevista à Placar)
- **1976, depois:** "Sem casa, o Botafogo atravessa o maior jejum da sua história."
- **Fim do mandato de Borer:** a torcida faz um enterro simbólico do presidente (só o Estadão conta).
- **Fecho:** "Em 2021, Afonsinho vira o rosto da camisa do clube. E, em 2025, um botafoguense leva o Oscar com um filme
  sobre a ditadura: Walter Salles." (com a foto de Walter Salles)

## Capa (proposta)
Foto de 20/6/1968 em gravura, presa com fita; folhinha "20 · jun · 1968" circulada à caneta; manchete
**"O campo do Botafogo|virou prisão"**. Alternativa sem foto: **"21 anos|e um dia"**, com o carimbo "1968 → 1989".

## Para decidir
1. **Se ainda parecer longo:** abaixo de ~2min35, só tirando um bloco inteiro. O que menos faz falta à linha do clube é o
   capítulo 2 (Saldanha, −16 s), porque a história dele é na seleção; o capítulo 3 (Afonsinho, −17 s) se passa dentro do clube.
2. **Data da capa:** a folhinha da capa usa a data do episódio. Com `"date": "1968-06-20"`, ela mostra o dia em que o campo
   virou prisão (quinta-feira, 20 de junho), o que casa com a manchete da capa.
