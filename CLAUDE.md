# Notícias Diárias: regras do projeto

Reel diário com as principais notícias e curiosidades do Brasil e do mundo, gerado pela engine de motion do MotionTest.

## Engine
- `engine/` é uma cópia fixa do MotionTest (`engine/VERSION.md`). Não edite aqui. Mudanças na engine
  são feitas e testadas no MotionTest e depois recopiadas de propósito (`node tools/engine-diff.mjs` mostra o que mudou).
- O contrato de render vale igual: o filme é função pura do tempo, `window.seek(t)` pinta o frame t.
  Sem transições CSS, setTimeout, requestAnimationFrame ou estado entre frames. Ruído só com semente (`rng` do motion.js).
  Render H.264 yuv420p, CRF 16. Áudio a -14 LUFS.

## Look
- Proibido: título centralizado em gradiente, tudo surgindo com fade, rótulos de canto e bordas de quadro,
  brilho em elementos de interface, explosões de partículas genéricas.
- Uma fonte de display e uma de interface. Uma cor de destaque.
- Algo novo acontece na tela a cada 2 a 4 segundos.
- O template é fixo e guiado por dados: o episódio muda o JSON, não o código do filme.

## Regras editoriais (detalhes em docs/editorial.md)
- Só entra notícia coberta por pelo menos 2 veículos independentes.
- Itens com `review: true` (eleição, violência, saúde, tragédia) só entram depois de aprovação humana explícita.
- Período eleitoral: nada de opinião, adjetivo ou enquadramento a favor ou contra candidato. Fatos com fonte.
- Texto sempre reescrito. Nunca copiar frase de matéria. A fonte aparece na tela.
- Imagens: Agência Brasil só quando o crédito da foto é da própria Agência/EBC (ela republica Reuters e AFP, que não
  são livres); Wikimedia com licença e autor.
  Foto de portal é proibida. Sem foto liberada, a cena é tipográfica ou de dados.
- Nada é publicado automaticamente. O pipeline para na prévia e espera aprovação.

## Pipeline diário (pasta do dia: episodes/AAAA-MM-DD)
1. `node news.mjs`: coleta, agrupa e ranqueia → `news.json` + `news.md`
2. Roteiro → `episode.json` (hoje à mão; a fazer: `script.mjs` com o Claude). Contrato em docs/style_guide.md
3. `node make.mjs episodes/AAAA-MM-DD`: mídia (fotos e desenhos) → voz → trilha → batidas → efeitos → mix → assets + index.html → capa (`out/capa.png`)
   - Capa: texto em `episode.cover` (docs/style_guide.md, "Capa"). Mudou só a capa: `make --from assets`.
   - A voz é revisada por um modelo de fala (`tools/align.py`): sai a lista "pronúncia suspeita". Sigla nova vai
     para `pronuncia.json`; palavra embolada se resolve com `node voice.mjs episodes/AAAA-MM-DD --retake 2`
     (regrava só as falas ruins e fica com a melhor tomada, registrada em `takes.json`), depois `make --from music`.
4. Na pasta do dia: `node ../../engine/render.mjs --sheet` → olhar a folha de contato e a capa e dar nota
5. `node ../../engine/render.mjs --format 9:16 --fps 30` (usa audio/mix.wav) e `node ../../engine/check.mjs determinism --film index.html`
6. Aprovação humana, depois publicação

Arquivos do template: `films/daily/film.js` (desenho), `timeline.js` (tempos, compartilhado com o som),
`themes.js` (paletas), `cover.js` (capa). Voz: `voice.mjs` + `tools/tts-chatterbox.py` (voz clonada) + `tools/align.py` (revisão e
tempo das palavras) + `pronuncia.json`. Trilha e efeitos: `sound.mjs`.

## Antes de mostrar qualquer coisa
1. Renderizar um frame por batida como folha de contato e OLHAR.
2. Dar nota de 1 a 10 em: gancho nos 2 primeiros segundos, leitura no celular, qualidade do movimento,
   variedade, fidelidade às fontes, sincronia do som.
3. Corrigir os 3 piores problemas. Repetir até tudo ficar com 8 ou mais.
4. Só então fazer o render completo.
