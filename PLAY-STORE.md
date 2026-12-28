# Publicar o Capivarada na Play Store

Siga na ordem. As respostas daqui valem para o app como ele está hoje.

## 1. Antes de enviar

- [ ] **E-mail do Supabase.** Em Authentication > Emails, ligue um SMTP próprio (Resend ou Brevo têm plano grátis) e deixe **Confirm email** ligado. Sem isso, quem se cadastra com e-mail não recebe a confirmação.
- [ ] **Banco.** Rode `nuvem/banco.sql` de novo no SQL Editor. É seguro repetir: não apaga nada, e esta versão deixa as partidas online mais leves.
- [ ] **Variáveis no GitHub:** `NUVEM_URL`, `NUVEM_CHAVE` e `CONTATO`. Deixe `NA_LOJA` para depois que o app estiver no ar.
- [ ] **Página.** Abra os endereços `/privacidade/` e `/excluir-conta/` e veja se o e-mail de contato aparece.
- [ ] **Chave de assinatura.** Guarde uma cópia de `chave.p12` e da senha fora do GitHub.
- [ ] **Login com Google.** No Google Cloud, a tela de consentimento precisa estar publicada (em produção), e não em teste.

## 2. Teste fechado

Conta pessoal criada depois de 13 de novembro de 2023 precisa de **12 testadores inscritos por 14 dias seguidos** antes de pedir o acesso à produção. Convide de 15 a 20 pessoas: se alguém sair e o número cair abaixo de 12, a contagem é prejudicada. Peça que usem o app de verdade e anote o que disserem, porque o formulário pergunta.

## 3. Conteúdo do app (App content)

| Pergunta | Resposta |
|---|---|
| Política de privacidade | o endereço da sua página, terminado em `/privacidade/` |
| Anúncios | Não |
| Acesso ao app | Parte exige login. Crie uma conta só para o Google testar e informe o e-mail e a senha ali. Avise que o app pergunta o mês e o ano de nascimento antes: 01/1990 serve |
| Público-alvo | 9 a 12, 13 a 15, 16 a 17 e 18 ou mais. Só marque 9 a 12 com a versão que pergunta a idade antes da conta (`web/src/idade.js`) |
| Classificação de conteúdo | Categoria jogo ou educação. Sem violência, sexo, drogas ou apostas. **Sim** para interação entre usuários (partidas online, perfil, mural com frases prontas) |
| Compras no app | Sim, assinatura |
| Excluir conta | o endereço terminado em `/excluir-conta/`. Também dá para excluir dentro do app |

## 4. Segurança dos dados (Data safety)

- **Coleta dados?** Sim. **Criptografados em trânsito?** Sim. **Dá para pedir a exclusão?** Sim.
- **Compartilha com terceiros?** Não. O Supabase e o Google trabalham para o app, e isso não conta como compartilhar.
- **O que marcar como coletado:**
  - Informações pessoais: nome, endereço de e-mail e IDs do usuário. Opcional, para gerenciar a conta e fazer o app funcionar.
  - Informações financeiras: histórico de compras. Para a assinatura.
  - Atividade no app: interações, outros conteúdos gerados pelo usuário e outras ações (progresso, cartões, partidas). Para o funcionamento do app; as interações, também para análise.
  - Contatos: a lista de amigos e a busca opcional por e-mail. Opcional, para o funcionamento do app.
- **O que não marcar:** localização, fotos, áudio, mensagens, saúde, navegação e IDs do dispositivo para publicidade.

Confira estas respostas com a sua política antes de enviar: quem assina a declaração é você.

## 5. Textos da loja

**Nome** (até 30): Capivarada: treino de xadrez

**Descrição curta** (até 80): Descubra onde você perde no xadrez e treine com as suas próprias partidas.

**Descrição completa:**

Todo mundo faz capivarada no xadrez. Aqui, cada uma vira aula.

O Capivarada lê as suas partidas, mostra onde você mais perde pontos e monta o treino certo para corrigir.

RAIO-X DO SEU JOGO
Informe seu usuário do Chess.com ou do Lichess. Em segundos você vê seus erros mais comuns, com exemplos das suas partidas e o que estudar primeiro.

SEUS ERROS VIRAM PUZZLES
Refaça os lances que você errou e acompanhe o que mudou no antes e depois.

MAIS DE 160 ABERTURAS EXPLICADAS
O motivo de cada lance, treino com repetição espaçada e linhas para brancas e pretas.

MILHARES DE PUZZLES
Por tema e no seu nível, com sobrevivência, corrida de 3 minutos e desafios para os amigos.

DO ZERO AO AVANÇADO
Fundamentos, táticas, finais e a história dos grandes campeões, em lições curtas.

JOGUE
Robôs com jeito de gente, partidas online e a Stockfish para analisar. Boa parte funciona sem internet.

Em português, sem anúncios e com um plano gratuito de verdade.

O Capivarada é um projeto independente, sem ligação com o Chess.com nem com o Lichess.

## 6. Imagens

- Ícone de 512 x 512 e imagem de destaque de 1024 x 500.
- De 4 a 8 capturas em pé. Sugestão de ordem: Raio-X, puzzle das suas partidas, antes e depois, uma abertura, partida contra robô, uma lição.

## 7. Assinatura

- O produto precisa se chamar `premium`. Os planos básicos: mensal (P1M) e anual (P1Y).
- Publique primeiro com a cobrança **desligada** na Administração do app. Ligue depois de testar uma compra com um testador de licença.

## 8. No dia do lançamento

- [ ] Crie a variável `NA_LOJA` com valor `true` e publique o site de novo, para a apresentação e os convites abrirem a loja.
- [ ] Comece com o lançamento gradual em 20% e olhe Falhas e ANRs no Play Console por dois dias antes de subir.
- [ ] No Supabase, acompanhe o tamanho do banco e o tráfego. O plano gratuito pausa depois de uma semana sem uso, não faz backup automático e tem 500 MB de banco e 5 GB de tráfego por mês. Perto disso, passe para o plano pago.
