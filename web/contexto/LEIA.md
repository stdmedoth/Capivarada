# Contexto das perguntas
Toda pergunta precisa fazer sentido sozinha: na revisão, na lista, na prova e no duelo não há lição ao lado.
Cada linha: `começo da pergunta original || tabuleiro || texto novo`. O texto novo é opcional.
Tabuleiro: `peças brancas / peças pretas vez`, com vez `w`, `b` ou `-` (não importa). Ou `@lances` desde o início da partida.
`node contexto.mjs` confere tudo e gera `src/contexto.js` (roda sozinho no build).
