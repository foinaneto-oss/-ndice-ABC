# Vídeos do Índice ABC

Vídeos verticais (1080×1920, para Reels/TikTok/Shorts) gerados em código com [Remotion](https://www.remotion.dev),
usando os mesmos dados do site.

## Primeira vez
Dentro desta pasta (`videos/`), no Terminal:

    npm install

## Dia a dia
| O que fazer | Comando |
|---|---|
| Atualizar os números (depois de mexer nas Contas Públicas do painel) | `npm run dados` |
| Gerar a narração provisória e o roteiro de gravação | `npm run narracao` |
| Abrir o estúdio para ver e ajustar os vídeos no navegador | `npm run estudio` |
| Gerar o episódio 1 (receita por morador) | `npm run render:ep1` |
| Gerar os 7 vídeos de cidade + capas | `npm run render:cidades` |
| Gerar só uma cidade | `npm run render:cidades -- diadema` |

Os arquivos prontos vão para `saida/`.

## Narração e música
Cada frase do vídeo tem o seu próprio arquivo de áudio, em `public/narracao/<episódio>/`.
**A cena estica sozinha pra caber a fala**, então não precisa ajustar tempo nenhum.

1. `npm run narracao` gera a voz provisória e o arquivo `ROTEIRO-DE-GRAVACAO.md`,
   com o nome de cada arquivo e a frase a gravar.
   - **Com ElevenLabs (voz de IA realista):** crie uma conta em elevenlabs.io, pegue a chave em
     "Developers → API Keys" e coloque no `.env.local` da pasta do site:
     `ELEVENLABS_API_KEY=...`. Depois adicione uma voz brasileira da "Voice Library" à sua conta,
     rode `npm run narracao -- --listar-vozes` e coloque o código dela em `ELEVENLABS_VOICE_ID=...`.
     Para testar gastando pouco: `npm run narracao -- --so ep1`. Falas que não mudaram não são geradas de novo.
   - **Sem chave:** usa a voz do Mac (robótica, só para ver o ritmo).
2. Para usar a sua voz, grave cada frase (o Gravador do iPhone serve) e salve com o mesmo nome,
   em .m4a ou .mp3. Por exemplo: `public/narracao/ep1/03-topo.m4a`. A sua gravação passa na frente da provisória.
3. Música de fundo: salve como `public/trilha.mp3`. Ela entra baixinha em todos os vídeos.
4. Renderize de novo.

Se mudar os dados (`npm run dados`), rode `npm run narracao` outra vez, porque as frases com números mudam.
As gravações que você já fez não são apagadas, mas confira se o número falado continua certo.

O texto da legenda e o texto falado ficam em `src/roteiros.js`.

## Onde está cada coisa
- `buscar-dados.mjs`: baixa as contas do Supabase e o contorno das cidades do IBGE → `dados/abc.json`
- `gerar-narracao.mjs`: voz provisória + roteiro de gravação
- `src/roteiros.js`: o texto de cada cena (legenda e fala)
- `src/tempo.js`: mede a narração e calcula a duração de cada cena
- `src/tema.js` e `src/formatos.js`: cores, fontes e formatos de número (iguais aos do site)
- `src/componentes.jsx`: peças reutilizáveis (mapa, legenda palavra por palavra, número que conta, cabeçalho, rodapé)
- `src/Ep1ReceitaPorHabitante.jsx`: episódio 1
- `src/EpCidade.jsx`: modelo de episódio por cidade
- `src/Root.jsx`: lista de vídeos disponíveis

Para um episódio novo, copie um dos arquivos de episódio, troque as cenas e registre-o no `Root.jsx`.
