# Ligar a conta, o painel e as assinaturas

Enquanto isto não for feito, o app funciona inteiro no aparelho, sem conta, sem ranking, sem partidas online e sem limites.

## 1. O básico: entrar com e-mail e senha

1. **Projeto.** Em supabase.com, crie um projeto gratuito. Escolha a região São Paulo.
2. **Banco.** Abra **SQL Editor**, cole o conteúdo de `nuvem/banco.sql` e clique em **Run**. A cada versão nova do app, rode o arquivo de novo: ele não apaga nada.
3. **Volta para o app.** Em **Authentication > URL Configuration**, adicione em **Redirect URLs** os dois endereços: `app.capivarada://login` e `app.capivarada://login/senha`
4. **E-mails.** O serviço de e-mail que vem no Supabase só entrega para a equipe do projeto e manda 2 por hora.
   - **Para testar:** em **Authentication > Sign In / Providers > Email**, desligue **Confirm email**. A pessoa cria a conta e já entra.
   - **Para publicar:** ligue de novo e configure um SMTP próprio em **Authentication > Emails**. Sem isso, "Esqueci a senha" não chega a ninguém.
5. **App.** Em **Project Settings > API Keys**, copie a chave pública, que começa com `sb_publishable_`, e edite `app/src/main/assets/nuvem.json` (ou use as variáveis `NUVEM_URL` e `NUVEM_CHAVE` do GitHub, como explica o README):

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

Feche e abra o app. Em **Perfil** e em **Ajustes** aparece **Administração**: estatísticas, pessoas, pagamentos, planos e denúncias. Ninguém vira administrador pelo app, e tudo o que um administrador muda fica na tabela `registro_admin`.

## 3. Planos e pagamento

Os planos começam **desligados**: todo mundo usa tudo. Ao ligar **Usar planos**, o gratuito fica com a primeira unidade de Fundamentos e de cada curso de Finais, 2 linhas por abertura, 10 puzzles e 1 análise por dia. O Premium e o teste grátis abrem tudo.

Em **Administração > Planos** você muda esses limites, pode ligar vidas, dias de teste, preços e como a pessoa paga. O caminho hoje é manual: a pessoa pede, paga pelo Pix ou pelo link com o código do pedido, e você aprova em **Pagamentos**. O Premium entra sozinho e vale pelo período pago, sem renovar.

**Na Play Store isso não pode:** assinatura digital dentro do app precisa passar pela cobrança do Google. Para a versão da loja, deixe os preços vazios até essa integração existir.

## 4. Entrar com Google (opcional)

1. No Supabase, em **Authentication > Providers > Google**, copie o endereço de callback.
2. Em console.cloud.google.com, abra **Google Auth Platform**, preencha o nome do app e seu e-mail, e em **Clients** crie um cliente do tipo **Web application**. Em **Authorized redirect URIs**, cole o callback.
3. Copie o **Client ID** e o **Client Secret** para o Supabase e ative o provedor. O segredo fica só no Supabase.
4. Pronto: o app pergunta ao Supabase se o Google está ligado e mostra o botão sozinho. A variável `NUVEM_GOOGLE` não é mais necessária.
5. Em **Audience**, toque em **Publish app** para tirar o app do modo de teste.

A tela do Google mostra o endereço do projeto no Supabase, e não o nome do app, até você verificar a marca no Google.

## Ranking, amigos e perfis

Funcionam assim que a conta estiver ligada.

- **Partidas online.** A tela pergunta por novidades uma vez por segundo. No plano gratuito do Supabase isso serve para começar; com muita gente jogando ao mesmo tempo, será preciso um plano pago ou trocar por Realtime.
- **Denúncias.** Você resolve em **Administração > Denúncias**.
- **Convites.** O código do link fica na tabela `convites`, e quem chegou por quem, em `chegadas`. A busca por e-mail compara códigos embaralhados e só acha quem marcou “Deixar que me achem também”. Nenhum contato é guardado.
- **Pontos.** Quem calcula é o aparelho. O banco limita a 5.000 por dia e recusa datas futuras, mas alguém com conhecimento técnico ainda pode inflar os próprios pontos.

No plano gratuito do Supabase, o projeto pausa depois de uma semana sem uso e é preciso reativá-lo no painel.
