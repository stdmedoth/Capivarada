![Capivarada: todo mundo faz capivarada. Aqui, cada uma vira aula.](site/capa-app.png)

# Capivarada

App de xadrez para Android, em português. Ele lê as suas partidas, mostra onde você perde pontos e treina você nisso.

**[Baixar o APK](../../releases/latest)** · Android 8 ou mais novo · sem anúncios

<p>
<img src="site/fotos/analise.webp" width="24%" alt="Análise de partida, com a capivarada marcada e a seta do lance melhor">
<img src="site/fotos/abertura.webp" width="24%" alt="Abertura: a captura tentadora e por que ela perde">
<img src="site/fotos/puzzle.webp" width="24%" alt="Puzzle: brancas jogam e dão mate em 3">
<img src="site/fotos/robo.webp" width="24%" alt="Partida contra um dos robôs">
</p>

## O que tem no app

- **Raio-X.** Importa as suas partidas públicas do Chess.com e do Lichess e mostra o tipo de erro que mais se repete, com as suas próprias posições.
- **Análise explicada.** A Stockfish roda no celular, e o app diz em português o que o lance fazia e o que o melhor faria.
- **Aberturas.** 166 aberturas com o motivo de cada lance, os golpes que castigam o adversário e os que você precisa evitar.
- **Cursos.** 403 lições de fundamentos, táticas, finais, partidas históricas e xadrez às cegas.
- **Puzzles.** Por nível e por tema, tirados do banco aberto do Lichess, mais os que nascem dos seus erros.
- **Robôs e partidas online.** Dez personagens, do 400 ao 2300, ou um amigo chamado por link.

Quase tudo funciona sem internet e sem conta. O app é grátis para baixar e tem um plano Premium.

## Instalar

1. No celular, abra a [versão mais recente](../../releases/latest) e baixe o `Capivarada.apk`.
2. Abra o arquivo. O Android pede permissão para instalar: autorize e toque em **Instalar**.

As versões novas instalam por cima, sem perder o progresso.

## Para desenvolver

A casca é em Kotlin, e as telas são em JavaScript, sem framework, dentro de uma WebView. Para ver no computador:

```
cd web
npm install
node build.mjs --navegador
```

Depois abra `web/capivarada-navegador.html` no Chrome.

| Quero | Onde está |
| --- | --- |
| Gerar o APK, publicar o site, entender o código | [docs/COMO-GERAR.md](docs/COMO-GERAR.md) |
| Ligar contas, partidas online e ranking | [nuvem/LOGIN.md](nuvem/LOGIN.md) |
| Publicar na Play Store | [PLAY-STORE.md](PLAY-STORE.md) |

## Licenças

O código é livre, sob a GPL v3 (arquivo `LICENSE`). A Stockfish obriga: quem recebe o app pode pedir o código.

- Engine: Stockfish 19 (stockfish.js, versão leve), GPL v3 em `LICENCA-STOCKFISH.txt`. Código em https://github.com/nmrugg/stockfish.js.
- Nomes das aberturas: lichess-org/chess-openings, CC0. Problemas: database.lichess.org, CC0.
- Peças: Cburnett e Rfc1394, Wikimedia Commons, CC BY-SA 3.0.
- Revisão: FSRS, pela biblioteca ts-fsrs (MIT). Regras: chess.js (BSD-2).
- Fontes: Bricolage Grotesque e Figtree, SIL OFL.

Projeto independente, sem ligação com o Chess.com nem com o Lichess.
