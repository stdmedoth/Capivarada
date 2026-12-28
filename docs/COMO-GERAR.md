# Como gerar, publicar e mudar o Capivarada

Para quem vai montar o app ou mexer no código. A apresentação está no [README](../README.md).

## Gerar o APK

1. Crie um repositório no GitHub e envie todo o conteúdo desta pasta, incluindo a pasta `.github`. Ele pode ser público: a chave que assina o app não está aqui.

   ```
   git init -b main
   git add .
   git commit -m "Capivarada"
   git remote add origin https://github.com/SEU_USUARIO/capivarada.git
   git push -u origin main
   ```
2. Em **Settings > Secrets and variables > Actions > Secrets**, crie dois segredos: `CHAVE_P12`, com o arquivo da chave em base64, e `CHAVE_SENHA`. Os mesmos do Learnocracy servem.
3. Para conta, sincronização, partidas online e ranking, crie na aba **Variables** `NUVEM_URL` e `NUVEM_CHAVE`, com o endereço e a chave **pública** do Supabase. O passo a passo está em `nuvem/LOGIN.md`. Use um projeto novo, separado do Learnocracy.
4. Em **Actions**, abra "Gerar APK" e clique em **Run workflow**. Quando ficar verde, o `Capivarada.apk` aparece em **Releases**, e o `Capivarada.aab`, para a Play Store, fica no fim da página da execução.

A build baixa o banco de problemas do Lichess e separa até 130 mil por dificuldade e tema (`web/tools/puzzles.mjs`). Se o download falhar, aparece um aviso amarelo e o app sai com os 1.576 problemas próprios.

Cada push gera uma versão nova, que instala por cima da anterior sem perder nada. Isso só funciona com a mesma chave: guarde uma cópia dela fora do GitHub.

Para criar uma chave: `keytool -genkeypair -storetype PKCS12 -keystore chave.p12 -alias capivarada -keyalg RSA -keysize 4096 -validity 10000` e depois `base64 -w0 chave.p12`.

## Site

Fica em `site/`, no GitHub Pages, de graça. São quatro páginas:

- `/`: a apresentação do app.
- `/convite/`: o que abre quando alguém recebe um convite ou um puzzle e ainda não tem o app. Links antigos, que apontavam para `/`, são levados para cá.
- `/privacidade/` e `/excluir-conta/`: os dois endereços que o Play Console pede.

1. O repositório precisa ser público (ou de um plano pago).
2. Em **Settings > Pages**, em **Source**, escolha **GitHub Actions**. Faça isso antes de gerar o APK.
3. Em **Actions**, abra "Publicar o site" e clique em **Run workflow**. O endereço é `https://SEU_USUARIO.github.io/NOME_DO_REPOSITORIO/`, e o app já sai apontando para ele.
4. Na página inicial do repositório, clique na engrenagem ao lado de **About** e cole esse endereço em **Website**.

Variáveis opcionais, na mesma tela de `NUVEM_URL`:
- `NA_LOJA` com valor `true`, quando o app estiver na Play Store: o botão passa a abrir a loja, e o convite chega sozinho depois de instalar.
- `CONTATO`, com o e-mail que aparece na política de privacidade, na página de excluir a conta e no botão "Relatar um problema" do app. Use um criado só para o app. A Play Store exige.
- `PAGINA`, com o endereço completo terminado em `/`, se você usar um domínio seu.

Para o Play Console:
- Política de privacidade: `https://SEU_USUARIO.github.io/NOME_DO_REPOSITORIO/privacidade/`
- Exclusão de conta: `https://SEU_USUARIO.github.io/NOME_DO_REPOSITORIO/excluir-conta/`

Para mudar algo, edite em `web/site` e rode `node build.mjs` em `web`. Não mexa direto em `site/`, porque a build escreve por cima (menos as duas capas em PNG, que só existem lá).
- Apresentação: `inicio.html`, `inicio.css` e `inicio.js`. As telas do app ficam em `fotos/`.
- Convite: `convite.html`, `convite.js` e `pagina.css`.
- Textos legais: `privacidade.html` e `excluir-conta.html`.

## Trocar o nome

Mude `app_name` e `icon_name` em `app/src/main/res/values/strings.xml` e procure por "Capivarada" em `web/src`, `web/site` e `.github`. O identificador `app.capivarada` (em `app/build.gradle.kts`, no manifesto, nos arquivos Kotlin, em `web/site/convite.js`, em `web/site/inicio.js` e nos endereços do Supabase) só pode mudar antes de publicar.

## Testar no computador

`cd web && npm install && node build.mjs --navegador` cria `web/capivarada-navegador.html`, que abre no Chrome com a engine dentro. Não tem conta nem partidas online.

## Como é feito

- `app/src/main/kotlin`: o lado Android. `Banco.kt` guarda tudo no aparelho, `Rede.kt` busca as partidas públicas no Chess.com e no Lichess, `Conta.kt` fala com o Supabase.
- `web/src`: as telas, em HTML e JavaScript, exibidas em uma WebView. Já vão prontas em `app/src/main/assets/index.html`. Depois de mudar algo: `cd web && npm run build`.
- **Aberturas.** `web/aberturas/catalogo.txt` é a lista, com a ideia e o plano de cada uma. `monta.mjs` cria as linhas com a Stockfish e acha as primeiras linhas matadoras; `golpes.txt` traz os golpes famosos, e `golpes.mjs` completa cada abertura com linhas matadoras e golpes a evitar (`src/aber/golpes.js`); `fecha.mjs` junta tudo em `src/aber/dados.js`. `src/explica.js` escreve o motivo de cada lance olhando o tabuleiro. `src/aber/telas.js` é o treino e o plano montado com as suas partidas.
- **Fundamentos.** `src/fund/texto1.js` a `texto4.js`, em um formato curto explicado em `curso.js`. `npm run confere` valida todas as posições e respostas.
- **Finais e táticas.** `src/teoria/`, `treino.js` e `play.js`.
- **Puzzles.** `src/puzzles.js` e `src/puz/`. `tools/gera-puzzles.mjs` cria problemas novos, `tools/proprios.mjs` classifica e `tools/puzzles.mjs` converte o banco do Lichess.
- **Partidas.** `rede.js` importa, `analise.js` calcula precisão e classifica os lances, `partidas.js` são as telas.
- **Jogar.** `humano.js` são os robôs, `partida.js` a partida com relógio, `jogar.js` a aba, `online.js` as partidas contra pessoas. `entrada.js` é a abertura com as peças na mão, `palco.js` o palco embaixo do tabuleiro (reações) e `falas.js` o que cada robô diz.
- **Aparência.** `cenario.js` tem as paisagens, as cores e os tabuleiros. Para criar uma paisagem nova, acrescente um desenho de 400 por 300 em `CENAS`; as cores já funcionam nela.
- **Dia a dia.** `hoje.js`, `pontos.js` (sequência, missões, níveis), `lembrar.js` (avisos), `conquistas.js`, `social.js` e `desafio.js` (amigos, ranking, duelos).
- **Idade.** `idade.js` pergunta o mês e o ano de nascimento só antes de abrir uma conta. Abaixo da idade mínima (`MINIMA`), conta, ranking, mural, duelos e partidas com pessoas ficam escondidos. A resposta não sai do aparelho.
- **Planos.** `plano.js` e `admin.js`. Os limites do gratuito mudam pelo painel, sem gerar outro APK.
- Cada ação de botão (`data-a`) tem um nome único no app inteiro. O navegador avisa no console se um nome se repetir.

## O que vale saber

- O servidor confere a vez, o relógio e a ordem dos lances das partidas online, mas não se cada lance é legal: quem confere isso é o aparelho do rival. Um app adulterado conseguiria mandar um mate falso. Antes de um ranking com prêmio, ponha essa checagem no servidor.
- O Lichess limita a velocidade de quem baixa partidas. Contas grandes levam alguns minutos na primeira vez.
