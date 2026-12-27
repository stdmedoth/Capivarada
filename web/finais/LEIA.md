# Finais de 1800 para cima
Ferramentas usadas uma vez para gerar e conferir as posições. Não rodam no build.
- `gera.py`: sorteia posições por tema e guarda as que têm poucos lances certos.
- `junta.py`: confere cada uma com a engine do aplicativo e grava `src/finpos.js`.
- `confere.py fin6,fin7`: confere todos os diagramas e demonstrações de `src/teoria/finaisalto.js`.
- `unico.py`: acha as posições de lance único e grava `src/banca/finunico.js`.
Precisam de python-chess, Stockfish 17 e das tabelas Syzygy de 3 e 4 peças; os caminhos no começo de cada arquivo apontam para /tmp.
