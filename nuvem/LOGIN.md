# Ligar a conta, o painel e as assinaturas

Enquanto isto não for feito, o app funciona inteiro no aparelho, sem conta, sem ranking, sem partidas online e sem limites.

## 1. O básico: entrar com e-mail e senha

1. **Projeto.** Em supabase.com, crie um projeto gratuito. Escolha a região São Paulo.
2. **Banco.** Abra **SQL Editor**, cole o conteúdo de `nuvem/banco.sql` e clique em **Run**. A cada versão nova do app, rode o arquivo de novo: ele não apaga nada.
3. **Volta para o app.** Em **Authentication > URL Configuration**, adicione em **Redirect URLs** os dois endereços: `app.capivarada://login` e `app.capivarada://login/senha`
4. **E-mails.** O serviço de e-mail que vem no Supabase só entrega para a equipe do projeto e manda 2 por hora.
   - **Para testar:** em **Authentication > Sign In / Providers > Email**, desligue **Confirm email**. A pessoa cria a conta e já entra.
   - **Para publicar:** ligue de novo e configure um SMTP próprio em **Authentication > Emails**. **Isto é obrigatório para lançar:** o e-mail que vem com o Supabase só entrega para quem é do seu projeto, e só 2 por hora. Sem um SMTP próprio, ninguém de fora consegue confirmar a conta nem trocar a senha. O Resend e o Brevo têm plano grátis. Depois de ligar, aumente o limite em **Authentication > Rate Limits** (começa em 30 por hora). Quem entra com o Google não depende disso.
5. **App.** Em **Project Settings > API Keys**, copie a chave pública, que começa com `sb_publishable_`, e edite `app/src/main/assets/nuvem.json` (ou use as variáveis `NUVEM_URL` e `NUVEM_CHAVE` do GitHub, como explica `docs/COMO-GERAR.md`):

   ```json
   {
     "url": "https://SEU-PROJETO.supabase.co",
     "chave": "sb_publishable_...",
     "google": false
   }
   ```

   A chave pública pode ir no app: quem protege os dados são as regras do `banco.sql`. **Nunca** coloque a chave secreta (`sb_secret_...`).
6. Envie a mudança para o GitHub e instale o APK novo.

## 2. Virar administrador

Crie sua conta no app e, no **SQL Editor**, rode uma vez, com o seu e-mail:

```sql
insert into public.admins select id from auth.users where email = 'seu@email.com' on conflict do nothing;
```

Feche e abra o app. Em **Perfil** e em **Ajustes** aparece **Administração**: estatísticas, pessoas, planos e denúncias. Ninguém vira administrador pelo app, e tudo o que um administrador muda fica na tabela `registro_admin`.

## 3. Planos e pagamento

Os planos começam **desligados**: todo mundo usa tudo. Ao ligar a chave **Planos**, o gratuito fica com a primeira unidade de Fundamentos e de cada curso de Finais, 2 linhas por abertura, 10 puzzles e 1 análise por dia. O Premium e o teste grátis abrem tudo.

Em **Administração > Planos** você muda esses limites, pode ligar vidas e os dias de teste. O preço se define no Play Console, e a cobrança é toda da Play Store: renova sozinha, e a pessoa cancela por lá.

### Ligar a cobrança da Play Store

Faça quando for vender. Até lá, deixe os planos desligados: todo mundo usa tudo.

**No Play Console**

1. Diga que a conta vai ganhar dinheiro e crie o **perfil de pagamentos**. A partir daí seu endereço aparece na loja.
2. Envie o `Capivarada.aab` para o **teste interno**. O Google só deixa criar a assinatura depois de receber uma versão com cobrança.
3. Em **Monetizar com o Google Play > Produtos > Assinaturas**, crie a assinatura com o código **`premium`**, exatamente assim.
4. Dentro dela, crie dois planos básicos de renovação automática e **ative** cada um:
   - `mensal`, 1 mês: **R$ 16,90**
   - `anual`, 1 ano: **R$ 99,90**

   Não crie oferta de teste grátis no Play Console: o app já dá 7 dias, sem cartão.

**No Google Cloud** (console.cloud.google.com)

5. Procure **Google Play Android Developer API** e clique em **Ativar**.
6. Em **IAM e administrador > Contas de serviço**, crie uma conta, por exemplo `capivarada-loja`. Não precisa dar papel nenhum. Abra a conta, vá em **Chaves > Adicionar chave > JSON** e guarde o arquivo. Ele é secreto: não coloque no GitHub nem mande para ninguém.
7. De volta ao Play Console, em **Usuários e permissões**, convide o e-mail dessa conta de serviço e dê duas permissões: **Ver dados financeiros, pedidos e respostas da pesquisa de cancelamento** e **Gerenciar pedidos e assinaturas**.

**No Supabase**

8. No **SQL Editor**, rode `nuvem/banco.sql` de novo.
9. Em **Edge Functions**, crie uma função pelo editor do site com o nome **`assinatura`**, apague o exemplo, cole o conteúdo de `nuvem/funcoes/assinatura.ts` e publique. Nos ajustes dela, **desligue a verificação de JWT**: a própria função confere quem está pedindo.
10. Em **Edge Functions > Secrets**, crie o segredo **`GOOGLE_CONTA`** e cole o conteúdo inteiro do arquivo JSON.

**Conferir**

11. No app, em **Administração > Planos**, o bloco **Assinatura** diz o que está pronto e o que falta.
12. No Play Console, em **Configurações > Teste de licença**, coloque seu e-mail. Instale o app pelo link do teste interno e assine: para testador, a compra é de mentira e renova em minutos.
13. Só então ligue a chave **Planos** no alto dessa tela e toque em **Salvar**.

O app instalado pelo APK do GitHub não mostra preços: a cobrança só funciona em quem instalou pela Play Store.

**Como funciona.** O app abre a compra; a função pergunta ao Google se o recibo vale, guarda em `compras` e libera o Premium. Renovação, cancelamento e reembolso são conferidos quando a pessoa abre o app, no máximo uma vez por dia. Uma assinatura vale para uma conta do Capivarada.

## 4. Entrar com Google (opcional)

1. No Supabase, em **Authentication > Providers > Google**, copie o endereço de callback.
2. Em console.cloud.google.com, abra **Google Auth Platform**, preencha o nome do app e seu e-mail, e em **Clients** crie um cliente do tipo **Web application**. Em **Authorized redirect URIs**, cole o callback.
3. Copie o **Client ID** e o **Client Secret** para o Supabase e ative o provedor. O segredo fica só no Supabase.
4. Pronto: o app pergunta ao Supabase se o Google está ligado e mostra o botão sozinho. A variável `NUVEM_GOOGLE` não é mais necessária.
5. Em **Audience**, toque em **Publish app** para tirar o app do modo de teste.

A tela do Google mostra o endereço do projeto no Supabase, e não o nome do app, até você verificar a marca no Google.

## Ranking, amigos e perfis

Funcionam assim que a conta estiver ligada.

- **Partidas online.** A tela pergunta por novidades uma vez por segundo enquanto o rival pensa, e de 3 em 3 segundos quando a vez é da pessoa. No plano gratuito do Supabase isso serve para começar; com muita gente jogando ao mesmo tempo, será preciso um plano pago ou trocar por Realtime.
- **Denúncias.** Você resolve em **Administração > Denúncias**.
- **Convites.** O código do link fica na tabela `convites`, e quem chegou por quem, em `chegadas`. A busca por e-mail compara códigos embaralhados e só acha quem marcou “Deixar que me achem também”. Nenhum contato é guardado.
- **Pontos.** Quem calcula é o aparelho. O banco limita a 5.000 por dia e recusa datas futuras, mas alguém com conhecimento técnico ainda pode inflar os próprios pontos.

No plano gratuito do Supabase, o projeto pausa depois de uma semana sem uso e é preciso reativá-lo no painel.
