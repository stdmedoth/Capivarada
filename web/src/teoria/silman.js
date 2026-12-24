// Finais por faixa de rating, em cinco cursos. Textos, posições e exercícios próprios; a ordem dos temas segue o que se costuma ensinar em cada nível.
//   ## Unidade | meta        # Lição | objetivo | ligação
//   = título, e o texto nas linhas seguintes
//   ! título | posição | o que olhar, e depois "lances | comentário" por linha
//   ? pergunta | certa | errada | errada | errada | por quê        c frente = verso
//   r ideia ; ideia ; ideia        t tema:objetivo:quantos ; …
export const TEXTO = {
fin1: String.raw`
## Dar o mate | Transformar vantagem em ponto, sempre.
# Mate da escada | dar mate com duas peças pesadas, sem ajuda do rei. | O primeiro final é o que mais aparece: você ficou com duas damas, dama e torre, ou duas torres. Aprenda a não deixar escapar.
= Uma peça fecha, a outra empurra
Uma torre controla uma fila inteira. O rei não a atravessa. Se a outra torre dá xeque na fila seguinte, ele só pode recuar. E você repete: **uma fecha a porta, a outra empurra**. Fila por fila, até a borda.

Serve com quaisquer duas peças pesadas: duas torres, dama e torre ou duas damas. O seu rei pode ficar em casa.

Neste app os lances usam as letras inglesas: **K** rei, **Q** dama, **R** torre, **B** bispo, **N** cavalo.
? Na escada com duas torres, o que faz a torre que não dá xeque? | Controla a fila de onde o rei veio | Protege a outra torre | Defende o próprio rei | Fica no canto esperando | Sem ela, o rei voltaria para o meio.
= Quando o rei chega perto
O rei pode atacar uma torre. Não a defenda: **leve-a para o outro lado do tabuleiro, na mesma fila**. Ela continua fechando a porta, e o rei precisa andar tudo de novo.

O erro típico é trocar a ordem e dar xeque com a torre que estava fechando.
! A escada inteira | 8/8/8/1k6/8/8/6R1/K6R w - - 0 1 | Repare no lance 5, quando o rei encosta nas torres.
Rg4 Kc5 | A primeira torre fecha a quarta fila.
Rh5+ Kd6 | A outra dá xeque na quinta. O rei só pode subir.
Rg6+ Ke7 | Agora quem fechava empurra, e a de h5 passa a fechar.
Rh7+ Kf8 | Mais um degrau. O rei chegou perto das torres.
Ra6 Kg8 | A torre foge para longe e continua na sexta fila.
Rb7 Kf8 | A outra também foi atacada e também foge pela fila.
Ra8# | Sexta para a oitava: a sétima está fechada. Mate.
? O rei ataca sua torre de g6. O que fazer? | Levá-la para longe, na mesma fila | Defendê-la com o rei | Dar xeque com ela | Trocá-la | Longe do rei ela faz o mesmo trabalho em segurança.
? Quem precisa ajudar no mate da escada? | Ninguém: as duas peças bastam | O próprio rei | Um peão | Um bispo | Por isso é o mate mais rápido de executar.
c Mate da escada: o que fazer quando o rei ataca uma torre? = Levá-la para o outro lado, na mesma fila.
r Uma fecha, a outra empurra. ; Atacada, a torre foge pela mesma fila. ; O rei não precisa ajudar.
t escada:win:4
# Rei e dama contra rei | dar mate com a dama e o rei, sem afogar. | Com duas peças pesadas o rei descansa. Com uma dama só, ele precisa trabalhar, e aparece um perigo novo.
= Encolher a caixa
A dama sozinha não dá mate, mas **prende**. Coloque-a a um **salto de cavalo** do rei adversário. Quando ele anda, repita o mesmo passo com a dama. A caixa encolhe sozinha, e ele vai para a borda.

Não dê xeques: xeque deixa o rei escolher para onde fugir.
? Qual é a melhor distância da dama ao rei que ela está cercando? | Um salto de cavalo | Encostada | Na mesma coluna, longe | Tanto faz | Assim ela tira casas sem dar xeque e sem ser atacada.
= Parar e trazer o rei
Quando ele estiver **preso na última fila**, pare a dama na sétima. Confira: ele ainda tem uma casa para andar? Se tem, traga o seu rei. O mate sai com a dama protegida, ou na última fila.

**Atenção ao canto.** Rei em h8 e dama em g6 é empate por afogamento: ele não está em xeque e não tem lance.
! Do cerco ao mate | 6k1/8/3Q4/8/4K3/8/8/8 w - - 0 1 | O rei já está na borda. Falta trancar e aproximar.
Qe7 Kh8 | A dama fecha a sétima fila. Sobram g8 e h8, e ele vai e volta.
Kf5 Kg8 | Ele tem lance, então não há afogamento. O rei caminha.
Kg6 Kh8 | Agora g7 e h7 também são do rei branco.
Qe8# | Xeque na última fila, sem fuga.
? O rei preto está preso entre g8 e h8, com a dama em e7. E agora? | Aproximar o rei branco | Dar xeques até acertar | Levar a dama a g6 | Esperar | A dama já fez a parte dela.
? Rei preto em h8, dama branca em g6, pretas jogam. É: | Afogamento, empate | Mate | Vitória fácil | Xeque perpétuo | Sem xeque e sem lances: empate.
c Rei e dama contra rei: a que distância fica a dama enquanto cerca? = A um salto de cavalo.
r Salto de cavalo para encolher a caixa. ; Preso na borda, pare a dama e traga o rei. ; Antes de cada lance: ele ainda tem casa?
t dama:win:4
# Rei e torre contra rei | dar mate com torre e rei em menos de 16 lances. | A dama cerca sozinha. A torre controla menos casas, então o rei vira parceiro desde o começo.
= A caixa e o parceiro
A torre corta o tabuleiro em uma **caixa**. A cada lance, tente deixá-la menor. Quando não der, **aproxime o rei**. Se nem isso servir, faça um lance de espera com a torre, na mesma linha.
? Você não consegue diminuir a caixa sem perder a torre. O que faz? | Aproxima o rei | Dá xeque | Começa de novo | Oferece empate | O rei cobre as casas que a torre não alcança.
= Reis de frente
O momento de dar xeque é quando os **reis estão de frente**, com uma casa no meio. O seu rei tira as três casas da frente, a torre tira a fila, e ele só pode recuar. Na borda, isso é mate.

Se a vez é sua e os reis ainda não estão de frente, espere um lance: ele será obrigado a entrar.
! O fim do mate de torre | 3k4/8/8/3K4/8/8/8/7R w - - 0 1 | O rei preto está na borda. Siga como o branco o obriga a ficar de frente.
Rh7 Ke8 | A torre fecha a sétima fila.
Ke6 Kf8 | Reis de frente, com a vez das pretas: ele foge para o lado da torre.
Ra7 Kg8 | A torre atacada vai para longe, na mesma fila.
Kf6 Kh8 | O rei acompanha, um passo atrás.
Kg6 Kg8 | Ele chegou ao canto e precisa voltar para a frente do rei branco.
Ra8# | Reis de frente e xeque pela fila. Mate.
? Quando dar xeque com a torre? | Com os reis de frente | Sempre que der | Só no último lance | Nunca | É quando ele não tem para onde avançar.
? Quantos lances o mate de torre leva, no pior caso, com jogo perfeito? | 16 | 7 | 33 | 50 | Sobra folga para a regra dos 50 lances.
c Mate de rei e torre: qual é a hora do xeque? = Quando os reis estão de frente, com uma casa entre eles.
r Caixa menor a cada lance. ; Sem como diminuir, aproxime o rei. ; Xeque com os reis de frente.
t torre:win:4
# Como evitar o afogamento | nunca mais empatar uma posição ganha. | Você já viu o perigo na dama. Ele aparece em quase todo final ganho, e o adversário vai tentar provocá-lo.
= A pergunta de um segundo
**Afogamento** é quando quem tem a vez não está em xeque e não tem nenhum lance legal. É empate, mesmo com dez damas.

Antes de cada lance quieto, pergunte: **qual será o próximo lance dele?** Se não achar nenhum, mude de ideia ou dê xeque.
? O que é afogamento? | Não estar em xeque e não ter lance legal | Estar em xeque sem saída | Repetir a posição três vezes | Ficar só com o rei | O com xeque é mate. O sem xeque é empate.
= Dicas que evitam o acidente
- Deixe um **peão dele vivo**. Quem tem lance de peão não se afoga.
- Com vantagem enorme, prefira lances **com xeque** quando o rei estiver no canto.
- Promova a **torre** se a dama afogar.

E do outro lado: se você está perdido, procure ficar sem lances. Às vezes dá para **entregar a última peça** com xeque e forçar o afogamento.
! O lance certo no canto | k7/8/1K6/8/8/8/8/2Q5 w - - 0 1 | Um lance de dama dá mate e outro empata.
Qc8# | Xeque pela oitava fila, e o rei branco cobre a7 e b7. Já Qc7 deixaria o rei sem lances e sem xeque: empate.
? O rei dele está sozinho no canto e você tem dama e peão. Antes de um lance quieto, o que confere? | Se ele ainda terá um lance | Se o peão está protegido | Se dá para promover | Se seu rei está seguro | Um segundo de conferência vale meio ponto.
? Por que às vezes não vale a pena tomar o último peão dele? | Porque ele deixa de ter lances e pode se afogar | Porque o peão protege seu rei | Porque perde tempo | Porque é proibido | Peão com lance é seguro contra afogamento.
c O que perguntar antes de cada lance quieto em posição ganha? = Qual será o próximo lance dele? Se não houver, é afogamento.
r Sem xeque e sem lance: empate. ; Deixe-lhe um lance, ou dê xeque. ; Perdendo, procure o afogamento.
t dama:win:3 ; torre:win:1
`,
fin2: String.raw`
## Peças contra peças | Saber quem ganha antes de trocar.
# Que material dá mate | dizer, ao trocar peças, se sobra o bastante para ganhar. | Você sabe dar mate com dama e com torre. Antes de trocar as últimas peças, precisa saber o que mais ganha e o que não ganha.
= A tabela
Contra o rei sozinho:
| Você tem | Resultado |
| dama, ou torre | ganha |
| dois bispos | ganha |
| bispo e cavalo | ganha, mas é difícil |
| dois cavalos | não se força |
| um bispo, ou um cavalo | impossível |
| um peão | depende: é o assunto dos próximos cursos |
? Rei e dois cavalos contra rei sozinho: | Não se força o mate | Ganha fácil | Ganha em 50 lances | Perde | Existe posição de mate, mas o adversário precisa colaborar.
= O que isso muda na prática
Com uma peça a mais e **um só peão**, proteja o peão: sem ele, a peça sozinha não ganha. E, na defesa, o caminho é o contrário: **sacrifique a sua peça pelo último peão** dele.

O peão vale muito porque pode virar dama.
? Você tem bispo e peão contra cavalo. O que o adversário mais quer? | Trocar o cavalo pelo peão | Trocar os bispos | Dar xeques | Atacar o rei | Sem o peão, o bispo não ganha.
? Qual destas ganha sozinha contra o rei? | Torre | Bispo | Cavalo | Dois cavalos | Dama e torre bastam. Peça menor sozinha, nunca.
c Bispo sozinho contra rei: resultado? = Empate. Nem com ajuda do adversário há mate.
c Defendendo com uma peça a menos, qual é o recurso clássico? = Entregar a sua peça pelo último peão dele.
r Dama, torre e dois bispos ganham. ; Uma peça menor sozinha, não. ; O último peão vale ouro.
t torre:win:1 ; bb:win:1
# Dama contra bispo | ganhar o bispo com ataque duplo ou empurrar o rei para a borda. | Peça menor sozinha não dá mate, mas defende bem? Comece vendo a dama contra um bispo.
= Um lado das cores
O bispo só enxerga **metade das casas**. Ponha o rei e a dama nas da outra cor, e ele não atrapalha. Aproxime o rei por ali, com calma.
? Contra um bispo de casas claras, onde seu rei anda melhor? | Nas casas escuras | Nas claras | Na borda | Atrás da dama | Ali o bispo nunca dá xeque.
= Ou ganhar o bispo de graça
Se o bispo está longe do rei dele, procure um **ataque duplo**: a dama dá xeque e ataca o bispo. O rei sai, e o bispo cai.
! Xeque e bispo | 8/8/4k3/8/b7/2K5/8/7Q w - - 0 1 | O bispo está sem proteção. Ache a casa que ataca os dois.
Qe4+ Kf6 | De e4 a dama vê o rei pela coluna e o bispo pela fila. Pela diagonal seria um erro: o bispo tomaria a dama.
Qxa4 | O bispo caiu. Agora é rei e dama contra rei.
? O bispo dele está longe do rei. O que você procura primeiro? | Um xeque que ataque o bispo | A troca de damas | Um lance de rei | Um afogamento | É o jeito mais rápido de simplificar.
? Como o defensor deve deixar o bispo? | Perto do rei | No canto | Longe, na diagonal grande | Na borda | Perto do rei ele não cai em ataque duplo.
c Dama contra bispo: por onde o rei atacante se aproxima? = Pelas casas da cor que o bispo não controla.
r Ande na cor que o bispo não vê. ; Bispo solto cai com ataque duplo. ; Depois, mate de dama.
t dxb:win:4
# Dama contra cavalo | dominar o cavalo e aproximar o rei sem cair em garfo. | O bispo via uma cor só. O cavalo vê as duas, uma de cada vez, e traz um truque: o garfo.
= O perigo é o garfo
O cavalo ataca casas da **cor oposta** à que ele ocupa. Se seu rei e sua dama estão nas duas casas que ele alcança, você perde a dama. Antes de mexer, veja para onde ele pode saltar.
? Um cavalo em casa clara ataca casas: | Escuras | Claras | Das duas cores | Da mesma coluna | Por isso ficar na mesma cor do cavalo é seguro contra ele.
= Afastar a dupla
Cavalo e rei se protegem juntos. Aproxime o seu rei, tire casas com a dama e espere o cavalo ficar sem lances bons. Longe do rei, ele cai em ataque duplo, como o bispo.

O cavalo na **borda** tem poucas casas: é ali que ele costuma morrer.
! O cavalo na borda | 8/8/4k3/8/7n/3K4/8/Q7 w - - 0 1 | O mesmo tema, agora com o cavalo.
Qe1+ Kf5 | Xeque no rei e ataque ao cavalo, na mesma jogada.
Qxh4 | O rei ficou longe demais para defender. Sobra o mate de dama.
? Por que o cavalo na borda é fraco? | Tem poucas casas para fugir | Não pode dar xeque | Perde o valor | Fica preso para sempre | No canto, são só duas.
? O que confere antes de aproximar o rei contra dama e cavalo? | Se o cavalo pode dar garfo | Se o cavalo está protegido | Se há peões | Se a dama está no centro | Um garfo devolve o empate.
c Cavalo em casa escura ataca casas de que cor? = Claras.
r Cavalo ataca a cor oposta à sua casa. ; Longe do rei, cai em ataque duplo. ; Na borda, quase não anda.
t dxc:win:4
## O rei trabalha | Usar o rei como peça de ataque.
# Uso ativo do rei | levar o rei ao centro assim que as damas saem. | No meio-jogo o rei se esconde. Quando sobram poucas peças, ele vale quase uma torre, e quem o usa primeiro ganha.
= O rei sai da toca
Sem damas, quase não há perigo de mate. O rei ataca peões, abre caminho e apoia os seus. A regra: **trocou as damas, rei para o centro**.

Compare os reis antes dos peões. Com peões iguais, o rei mais adiantado costuma decidir.
? As damas acabaram de sair. O que fazer com o rei? | Levá-lo ao centro | Rocar | Deixá-lo atrás dos peões | Levá-lo ao canto | No centro ele chega aos dois lados.
= Atacar os peões por trás
Peões se defendem para a frente. Por **trás** e pelos **lados**, são indefesos. Um rei que chega à sétima fila come tudo.
! O rei que entra | 8/pp4k1/8/3K4/8/8/PP6/8 w - - 0 1 | Peões iguais. A única diferença é o rei branco no centro.
Kd6 Kf6 | O rei vai direto para os peões, por trás.
Kc7 b5 | b7 estava atacado, e o rei preto está longe.
Kb7 Ke5 | O peão de a7 não tem quem o defenda.
Kxa7 | Um peão a mais, e o rei branco perto de tudo. O final está ganho.
? Por que os peões pretos caíram? | O rei branco chegou por trás, e o preto estava longe | Faltavam torres | O branco tinha mais peões | Foi erro de promoção | O material era igual.
? Em um final só de peões, o que você compara primeiro? | A atividade dos reis | O número de peões dobrados | Quem rocou | O relógio | Depois vêm peões passados e tempos.
c Peões são mais fracos quando atacados por onde? = Por trás e pelos lados.
r Sem damas, rei no centro. ; Compare primeiro os reis. ; Ataque os peões por trás.
t reiativo:win:4
# Oposição básica | ganhar ou segurar rei e peão contra rei. | O rei ativo encontra o rei adversário no caminho. Quem passa? Aquele que não precisa jogar.
= Quem não quer jogar
Reis de frente com **uma casa no meio** estão em **oposição**. Nenhum avança. Quem tem a vez precisa sair, e o outro passa. Então, **ter a oposição é ter o adversário na vez**.
? Reis em e4 e e6, brancas jogam. Quem tem a oposição? | As pretas | As brancas | Ninguém | Quem tem peão | Quem está na vez vai ter de ceder.
= O lance que passa a vez
Com o peão **atrás** do rei, você tem um trunfo: um lance de peão que não muda nada e devolve a vez. Por isso: **rei primeiro, peão depois**.
! O tempo de reserva | 8/8/4k3/8/4K3/8/4P3/8 w - - 0 1 | As brancas jogam e não têm a oposição. Ou têm?
e3 Kd6 | O peão gasta o tempo. Agora quem precisa sair é o rei preto.
Kf5 Ke7 | Ele foi para um lado, e o branco passa pelo outro.
Ke5 Kd7 | De novo de frente, com a vez das pretas.
Kf6 Ke8 | O rei branco chegou à sexta fila, à frente do peão. Ganhou.
? O rei dele saiu para a esquerda. Você avança: | Pela direita | Pela esquerda | Com o peão | Para trás | Do outro lado não há ninguém para barrar.
? Defendendo contra rei e peão, onde ficar? | De frente para o rei, com a vez dele | Ao lado do peão | Atrás do peão | No canto | É a oposição do seu lado.
c O que é ter a oposição? = Reis de frente, com número ímpar de casas entre eles, e a vez do adversário.
r Oposição: a vez é dele. ; Rei na frente, peão atrás. ; Ele cede de um lado, você passa pelo outro.
t kpk:win:3 ; kpk:draw:2
# Peões de torre | saber quando o peão da borda ganha e quando empata. | A oposição ganha com quase todo peão. Há uma exceção que salva muita gente: o da coluna a ou h.
= A borda salva
O peão da torre só tem **um lado**. O rei que defende chega ao canto e ninguém o tira: ou ele volta sempre à mesma casa, ou fica afogado.
? Peão branco em h, rei preto em h8. Resultado normal: | Empate | Vitória branca | Vitória preta | Depende da oposição | No canto não há como expulsá-lo.
= Como ganhar então
Só se o seu rei **tomar a casa ao lado do canto** antes: g7 ou g8 para o peão de h; b7 ou b8 para o de a. Ou se o rei dele está fora do quadrado.
! O canto segura | 7k/8/6K1/7P/8/8/8/8 w - - 0 1 | O rei branco está ótimo, e mesmo assim não ganha.
h6 Kg8 | O preto só vai e volta entre g8 e h8.
h7+ Kh8 | Agora o peão ocupa a casa da frente.
Kh6 | O rei preto não tem lance e não está em xeque: afogado. Empate.
! Com o rei na casa certa | 8/6K1/8/7P/3k4/8/8/8 w - - 0 1 | O branco chegou antes a g7.
h6 Ke5 | O rei branco barra a entrada no canto.
h7 Kf5 | Tarde demais.
h8=Q | Promoção.
? Que casa o rei atacante precisa para ganhar com o peão de a? | b7 ou b8 | a8 | c6 | a7 | Dali ele tranca o canto a8.
? Você vai trocar tudo e ficar com um peão de h. O que confere? | Se o rei dele alcança h8 | Se você tem a oposição | Se o peão passou da quinta | Nada, está ganho | O canto decide.
c Peão de torre: quando empata? = Quando o rei defensor alcança o canto de promoção.
r Peão da borda empata se o rei chega ao canto. ; Para ganhar, tome a casa ao lado do canto. ; Confira antes de trocar.
t pt_g:win:3 ; pt_e:draw:3
`,
fin3: String.raw`
## Rei e peão a fundo | Dominar o final que decide todos os outros.
# Oposição além do básico | usar a oposição a distância para chegar bem. | A oposição com uma casa no meio você já conhece. Ela começa muito antes, com os reis longe.
= Três casas, cinco casas
O princípio é o mesmo com **três ou cinco casas** entre os reis, na mesma linha: número **ímpar**, e a vez do outro. É a **oposição distante**. Quem a tem, quando os reis se encontram, terá também a direta.

Se ele sai da linha, você ajusta. Se ele se aproxima, você fica de frente.
? Reis em e3 e e7, com a vez das pretas. Quem tem a oposição? | As brancas | As pretas | Ninguém | Falta o peão para dizer | Três casas no meio, e quem joga é o preto.
= Diagonal
Reis na mesma **diagonal** com uma casa no meio também estão em oposição. Ela costuma virar direta no lance seguinte.
! De longe para perto | 4k3/8/8/8/8/8/4P3/3K4 w - - 0 1 | O peão nem se mexe. Veja só os reis.
Kd2 Ke7 | O rei sai na frente do peão.
Ke3 Ke6 | Três casas entre e3 e e7: oposição distante. O preto teve de se aproximar.
Ke4 Kd6 | Virou oposição direta, com a vez dele.
Kf5 Ke7 | Ele cedeu para um lado, o branco entra pelo outro.
Ke5 | De frente outra vez, e o peão ainda tem dois lances guardados. Ganho.
? Quantas casas entre os reis indicam oposição? | Número ímpar | Número par | Sempre uma | Duas ou quatro | Uma, três ou cinco, com a vez do outro.
? Para que serve a oposição distante? | Chegar com a oposição direta | Dar xeque | Promover mais cedo | Evitar o afogamento | Ela se transforma na direta.
c O que é oposição distante? = Reis na mesma linha com três ou cinco casas entre eles e a vez do adversário.
r Ímpar de casas, vez do outro. ; A distante vira direta. ; O peão espera.
t kpk:win:3 ; kpk:draw:2
# Rei à frente do peão | ganhar sempre que o rei chega às casas-chave. | A oposição diz quem cede. Agora, para onde ir: há casas que ganham mesmo sem ela.
= As casas-chave
Chegar a uma delas garante a promoção, **não importa de quem é a vez**.

- Peão na 2ª, 3ª ou 4ª fila: as três casas **duas filas à frente**. Para e4: d6, e6 e f6.
- Peão na 5ª ou 6ª: também as três logo à frente.
? Peão branco em c3. Casas-chave: | b5, c5 e d5 | b4, c4 e d4 | c6, c7 e c8 | a5, b5 e c5 | Duas filas à frente, na coluna e nas vizinhas.
= Rei na sexta ganha
Regra de bolso: **rei na sexta fila, à frente do peão, ganha sempre**, com a exceção do peão da torre. O rei tranca a passagem, e o peão sobe escoltado.
! Rei na sexta | 3k4/8/3K4/8/3P4/8/8/8 w - - 0 1 | O peão ainda está na quarta, e já está ganho.
d5 Ke8 | O branco gasta um tempo de peão. O preto precisa sair.
Kc7 Ke7 | O rei toma as casas em volta da promoção.
d6+ Ke8 | O peão sobe com o rei ao lado.
d7+ Ke7 | Ninguém consegue parar em d8.
d8=Q+ | Promoção, protegida pelo rei.
? Rei branco em d6, peão em d4, rei preto em d8. Importa de quem é a vez? | Não, ganha de qualquer jeito | Sim, só com a vez das pretas | Sim, só com a vez das brancas | É empate | O rei já está em casa-chave.
? Peão em b2: qual é casa-chave? | b4 | b3 | b2 | d4 | São a4, b4 e c4.
c Casas-chave de um peão em e4? = d6, e6 e f6.
r Duas filas à frente do peão. ; Na 5ª e 6ª, também uma fila à frente. ; Rei na sexta à frente do peão ganha.
t kpk:win:4
# Raposa no galinheiro | trocar um peão distante pelos peões do outro lado. | Com um peão só, o rei escolta. Com peões dos dois lados, há uma ideia mais esperta: usar um deles como isca.
= A isca
Você tem um peão passado **longe** dos outros. O rei dele precisa ir buscá-lo. Enquanto ele vai, o seu rei entra no outro lado como **raposa no galinheiro** e come os peões.

Você não quer promover a isca. Quer **trocá-la por tempo**.
? Para que serve o peão passado distante? | Tirar o rei adversário do lugar | Promover a qualquer custo | Proteger seu rei | Bloquear peões | O rei dele não pode estar em dois lugares.
= Contar a viagem
Antes de largar a isca, conte: quantos lances o rei dele leva para **comer e voltar**? E o seu, para comer do outro lado e promover? Em geral você ganha por três ou quatro lances.
! A raposa entra | 8/5p1p/2k3p1/P7/2K5/6P1/5P1P/8 w - - 0 1 | Três peões contra três de um lado, e a isca do outro.
a6 Kb6 | O peão corre, e o rei preto vai atrás.
Kd5 Kxa6 | A isca foi comida. O rei branco já está no centro.
Kd6 Kb5 | O preto tenta voltar.
Ke7 f5 | A raposa chegou.
Kf6 Kc4 | Nenhum peão preto tem defesa.
Kg7 Kd4 | h7 vai cair, depois g6. O branco promove primeiro.
? Quando largar a isca? | Quando seu rei chega aos outros peões antes de ele voltar | Assim que possível | Nunca | Quando o rei dele está no canto | É uma conta de lances.
? Se o rei dele ignora a isca, o que acontece? | Ela promove | Nada | Você perde o peão | Empata | Por isso ele é obrigado a ir.
c Raposa no galinheiro: qual é o plano? = Usar o peão distante para atrair o rei dele e comer os peões do outro lado.
r Peão distante é isca. ; Troque-o por tempo. ; Conte ida e volta.
t pawns:win:4
# Deep freeze: um peão segura dois | paralisar dois peões com um. | A isca cria vantagem com um peão longe. Esta cria sem peão a mais: um dos seus prende dois dos dele.
= Como congela
Seu peão avança e bate de frente com o mais adiantado dos dois. Esse parou. O de trás, na coluna vizinha, se anda **uma** casa é capturado; se anda **duas**, é capturado **en passant**.

No resto do tabuleiro, você joga com um peão a mais.
? O peão preto de trás tenta passar andando duas casas. O que você faz? | Captura en passant | Nada, ele passou | Avança também | Volta com o rei | Ele é tomado como se tivesse andado uma.
= A estrutura e a hora
Para as brancas: peão branco na **5ª**, pretos na **6ª** (mesma coluna) e na **7ª** (coluna ao lado). Um lance decide: se é a sua vez, congela; se é a dele, ele escapa avançando um dos dois.
! Congelar e correr | 8/1p6/p7/3k4/P7/3K4/6P1/8 w - - 0 1 | Dois peões pretos, e um lance que vale por todos.
a5 Kc6 | a6 está bloqueado, e b7 não pode andar.
g4 b5 | O preto tenta fugir com o passo duplo.
axb6 Kxb6 | En passant. O rei preto recupera o peão, mas ficou longe.
g5 | Fora do quadrado. Este peão vai promover.
? Peões pretos em h6 e g7. Que lance branco congela? | h5 | g5 | h4 | g4 | Bate de frente com h6 e vigia g6.
? Seus peões estão em a6 e b7, e o branco em a4 ameaça a5. O que joga? | a5 ou b5 | Rei para o centro | Rei para a borda | Nada a fazer | Mexa um dos dois antes de travar.
c Deep freeze: em que fila fica o peão branco que congela? = Na quinta, com os pretos na sexta e na sétima.
r Um bloqueia e vigia o outro. ; O en passant fecha a fuga. ; Um único lance decide.
t freeze:win:3 ; escape:draw:2
## Peças contra peão | Parar um peão com pouca coisa.
# Bispo contra peão | segurar um peão passado só com o bispo. | Peões você já sabe empurrar. Agora pare um deles com uma peça, mesmo de longe.
= Uma diagonal basta
O bispo segura o peão se controla **uma casa do caminho**. Não precisa estar perto. Quando o peão chega lá, você entrega o bispo por ele: rei e nada contra rei é empate.
? O que o bispo precisa para segurar um peão passado? | Controlar uma casa à frente dele | Estar encostado nele | Ser da cor do peão | Dar xeque | Pode ser do outro lado do tabuleiro.
= Onde ele falha
O rei adversário pode **tapar** a diagonal ou expulsar o bispo dela. Prefira a **diagonal mais longa**: nela há sempre uma casa segura para esperar.
! O bispo de longe | 8/8/7B/8/8/1k6/2p5/6K1 w - - 0 1 | O peão está a um passo, e o bispo no outro canto.
Kf2 Kb2 | De h6 o bispo vigia c1. O rei preto apoia a promoção.
Ke2 c1=Q | Ele promove, e não adianta.
Bxc1+ Kxc1 | O bispo se sacrifica pelo peão. Empate.
? Por que empatou, se o branco perdeu o bispo? | Não sobrou material para dar mate | O rei preto afogou | Houve repetição | O branco promoveu | Rei contra rei.
? Qual diagonal escolher? | A mais longa | A mais curta | A do rei | Qualquer uma | Mais casas para fugir do rei.
c Bispo contra peão passado: qual é a condição para segurar? = Controlar uma casa do caminho e poder se sacrificar pelo peão.
r Basta controlar uma casa à frente. ; Diagonal longa é mais segura. ; Trocar o bispo pelo peão empata.
t bxp:draw:4
# Cavalo contra peão | segurar um peão com o cavalo, e conhecer o pior caso. | O bispo trabalha de longe. O cavalo é lento, então a conta muda.
= Perto do peão
O cavalo segura se consegue **pisar em uma casa do caminho** a tempo. Se está perto, em geral dá, porque ele dança em volta: atacado, sai e volta com um xeque ou um garfo.
? O que torna o cavalo pior que o bispo contra peões? | É lento de um lado a outro | Só vê uma cor | Não pode se sacrificar | Não ataca peões | Ele precisa de vários lances para cruzar o tabuleiro.
= O peão da torre é o vilão
Contra peão de **a** ou **h** o cavalo tem só metade das casas para dançar. Contra o peão na **sexta** ele ainda segura, se alcança a casa da frente ou uma casa de garfo. Na **sétima**, costuma perder.
! Garfo salvador | 8/8/8/N7/8/p7/1k6/6K1 w - - 0 1 | O peão está a dois passos, e o cavalo longe.
Nc4+ Kb3 | Xeque. O rei preto não pode largar o peão, e o cavalo ganhou o tempo que faltava.
Nxa3 | O último peão caiu. Empate.
? Que peão mais incomoda o cavalo? | O da torre | O central | O do bispo | Nenhum | Falta um lado para ele saltar.
? O que procurar quando o cavalo está um lance atrasado? | Um xeque que ganhe tempo | A troca de reis | O afogamento | Avançar o rei | O xeque obriga resposta e o aproxima.
c Contra que peão o cavalo defende pior? = O da torre, sobretudo na sétima fila.
r O cavalo precisa estar perto. ; Peão da torre é o pior caso. ; Xeque ganha o tempo que falta.
t cxp:draw:4
# Torre contra peão | saber quando a torre ganha de um peão avançado. | Bispo e cavalo se contentam com o empate. A torre quer ganhar, e quem decide é o rei dela.
= O rei precisa chegar
Torre contra peão apoiado pelo rei: a torre sozinha só troca de lugar com o peão. Quem ganha é o **rei atacante**, se chega a tempo de atacar o peão também.

Conte: o seu rei alcança a casa de promoção, ou uma vizinha, antes do peão?
? Do que depende torre contra peão? | Da distância do rei da torre | Da cor da casa | Da oposição | Da coluna, apenas | Perto, ganha. Longe, empata.
= Cortar o rei
Se o rei dele ainda não passou da **quinta fila** (a dele), a torre o corta ali: um rei que não passa não apoia o peão. E, se ele avança o peão sozinho, a torre o come por trás.

Na defesa, use o **corpo**: seu rei barra a chegada do rei dele.
! O rei chega a tempo | 8/8/8/3K4/8/1kp5/8/7R w - - 0 1 | O peão está a dois passos. O rei branco, a três casas.
Kd4 c2 | O rei se aproxima antes de qualquer xeque.
Kd3 Kb4 | Duas peças atacam o peão, e ele não pode promover: Rh1 vigia c1.
Kxc2 | O peão caiu, e torre contra rei é ganho.
? Seu rei está longe e o peão na sétima com o rei ao lado. O resultado mais comum é: | Empate, com a torre pelo peão | Vitória da torre | Vitória do peão | Afogamento | A torre se entrega e ninguém ganha.
? O rei dele está na terceira fila e o peão ao lado. O que a torre faz primeiro? | Corta o rei em uma fila | Dá xeques | Fica atrás do próprio rei | Vai ao canto | Sem o rei, o peão não chega.
c Torre contra peão: o que decide? = Se o rei da torre chega a tempo de atacar o peão.
r O rei é quem ganha. ; Corte o rei dele nas filas de trás. ; Defendendo, barre com o corpo.
t txp:win:3 ; txp_e:draw:3
`,
fin4: String.raw`
## Peões com precisão | Calcular sem se perder.
# A luta pela oposição | escolher o lance de rei que ganha ou empata. | Você conhece a oposição direta e a distante. Aqui, um lance de rei muda o resultado.
= Um lance, dois resultados
Com o peão ainda atrás, os reis disputam as casas-chave. Regra de quem ataca: **vá para a casa em que ele não consiga ficar de frente**. De quem defende: **recue reto**, na coluna do peão, para poder responder aos dois lados.
? Defendendo, o peão está em e4 e seu rei em e6 precisa recuar. Para onde? | e7, na coluna do peão | d7 | f7 | Tanto faz | Reto, você responde com a oposição aos dois lados. Assim que o rei dele escolhe um lado, você fica de frente.
= Recuar reto
Perto do fim, há um teste rápido. Se o peão chega à **sétima sem dar xeque**, ele ganha. Se chega **dando xeque**, você empata, porque o rei volta para a frente dele e fica afogado ou come o peão.
! As pretas cedem | 8/8/8/4k3/8/4K3/4P3/8 b - - 0 1 | Vez das pretas, reis de frente. Veja o branco subir.
Kd5 Kf4 | O preto saiu para um lado, o branco avança pelo outro.
Ke6 Ke4 | De frente, com a vez das pretas outra vez.
Kd6 Kf5 | Mais um andar.
Ke7 Ke5 | O rei está à frente do peão, que ainda não andou. Ganho.
? O peão branco chega a e7 dando xeque ao rei em d8 ou f8. Em geral: | Empata | Ganha | Perde | É mate | O rei preto vai a e8, à frente do peão.
? O atacante escolhe a casa do rei pensando em quê? | Em impedir que o outro fique de frente | Em proteger o peão | Em dar xeque | Em ficar no centro | A oposição é a disputa inteira.
c Defendendo contra rei e peão, para onde recuar? = Reto, na coluna do peão, para responder com a oposição.
r Atacante: negue a frente. ; Defensor: recue reto. ; Sétima com xeque empata; sem xeque, ganha.
t kpk:win:3 ; kpk:draw:3
# Entrar no final ganho | trocar peças no momento certo para um peão a mais. | Saber o final é metade. A outra é chegar nele: decidir, com torres no tabuleiro, se a troca ganha.
= Antes de trocar, veja o fim
Imagine o tabuleiro depois da troca e faça três perguntas:

1. O meu rei fica **à frente** do peão?
2. De quem é a **vez**?
3. É peão da **torre**?

Só então troque.
? Qual pergunta vem antes de trocar as torres? | Como fica rei e peão contra rei | Quem tem mais tempo | Se há xeque | Se a torre está ativa | A troca não tem volta.
= Quem captura perde tempo
Depois de trocar, o rei que recapturou foi para onde **você** quis. Use isso: force-o a retomar para longe da frente do peão.
! A troca que ganha | 8/8/3rk3/8/3R4/4K3/4P3/8 w - - 0 1 | Torre por torre. Olhe onde fica cada rei.
Rxd6+ Kxd6 | O rei preto precisou sair de e6 para retomar.
Kf4 Ke6 | O branco já está à frente do peão.
Ke4 Kf6 | Oposição, com a vez das pretas. O peão em e2 ainda tem lances de reserva.
Kd5 Ke7 | Entrou na quinta.
Ke5 | De frente de novo. Rei e peão contra rei, ganho.
? Por que a troca funcionou? | O rei branco ficou à frente do peão, com tempos de reserva | O preto ficou sem torre | O peão estava na quarta | Houve xeque | É a conta que se faz antes.
? Você defende, com torre contra torre e peão. Quando oferecer a troca? | Se o rei e peão contra rei for empate | Sempre | Nunca | Quando estiver em xeque | Do seu lado, a pergunta é a mesma.
c Três perguntas antes de trocar tudo? = Meu rei fica à frente do peão? De quem é a vez? É peão da torre?
r Veja o final antes de trocar. ; Rei à frente, vez, coluna. ; A recaptura tira o rei dele do lugar.
t kpk:win:4
# Peões dobrados contra rei | ganhar com dois peões na mesma coluna. | Um peão às vezes empata por falta de um tempo. O dobrado, tão criticado, dá esse tempo.
= O peão que só espera
Dois peões na mesma coluna não se protegem, e mesmo assim **ganham quase sempre**. O de trás guarda um lance. Na hora em que os reis ficam de frente e a vez é sua, ele anda e **devolve a vez**.
? O que o peão de trás oferece? | Um tempo de reserva | Proteção ao da frente | Uma segunda dama | Nada | É a oposição garantida.
= A exceção
Dobrados na coluna da **torre** continuam empatando, se o rei dele está no canto. E não gaste o tempo cedo: só quando a posição for ruim para quem joga.
! O tempo guardado | 8/4k3/8/4K3/4P3/8/4P3/8 w - - 0 1 | Reis de frente e vez das brancas. Com um peão só, seria empate.
e3 Kf7 | O peão de trás passa a vez.
Kd6 Kf6 | O preto cedeu, e o rei branco entra na sexta.
e5+ Kf7 | O peão da frente sobe com xeque.
Kd7 | O rei controla o caminho até a promoção.
? Quando usar o lance do peão de trás? | Quando ter a vez é ruim | Logo no começo | Depois de promover | Nunca | Tempo gasto cedo não volta.
? Dobrados na coluna h, com o rei dele em h8: | Empate | Vitória | Derrota | Depende da vez | O canto continua valendo.
c Dobrados contra rei: por que ganham? = O de trás guarda um tempo, que recupera a oposição.
r O de trás é uma reserva de tempo. ; Só na coluna da torre empata. ; Não gaste antes da hora.
t dobr:win:4
# Afogar o lado mais forte | empatar prendendo o rei que apoia o peão da torre. | Você sabe chegar ao canto. E se o rei atacante chegou primeiro? Ainda há um recurso.
= Preso na própria coluna
O rei dele está **na frente do próprio peão** de torre, na borda. Fique ao lado, a uma casa de distância, e **não o deixe sair**. Ele chega ao canto, o peão sobe atrás, e ele mesmo fica sem lances.
? Rei branco em h7 à frente do peão de h6, rei preto em f7. O que as pretas fazem? | Ficam entre f7 e f8 | Atacam o peão | Vão ao centro | Desistem | O rei branco não consegue sair da coluna h.
= As casas da defesa
Contra o peão de h, você oscila entre **f7 e f8**. Contra o de a, entre **c7 e c8**. Se o rei sai pelo outro lado, você entra no canto e empata do jeito normal.
! O forte se afoga | 8/5k1K/7P/8/8/8/8/8 w - - 0 1 | O branco tem um peão a dois passos da dama, e não ganha.
Kh8 Kf8 | O rei tenta abrir caminho e fica preso.
h7 Kf7 | O peão tapa a última saída. O branco não tem lance: afogado.
? Quem ficou afogado? | O lado com o peão | O lado sem peão | Os dois | Ninguém | E afogamento é sempre empate.
? Para que lado vale ficar em c7 e c8? | Contra o peão da coluna a | Contra o da coluna h | Contra o da coluna c | Contra dois peões | É o espelho de f7 e f8.
c Rei atacante preso à frente do peão de h: onde fica o defensor? = Entre f7 e f8, sem deixá-lo sair.
r Prenda o rei na coluna da borda. ; f7 e f8, ou c7 e c8. ; Ele se afoga sozinho.
t pt_e:draw:4
# A regra do quadrado | dizer de relance se o rei alcança um peão. | Até aqui os reis estavam perto. E quando um peão dispara sozinho? Existe um jeito de responder sem contar lances.
= Desenhe o quadrado
Da casa do peão até a oitava fila, conte as casas e faça um **quadrado** com o mesmo número de colunas para o lado do rei. Se ele está dentro, ou **entra no próprio lance**, alcança.

Peão em a4: o quadrado vai de a4 a e8.
? Peão branco em a4, rei preto em f4, pretas jogam. Alcança? | Sim, entra em e5 | Não | Só com ajuda | Só se o peão parar | Depois do lance, ele está dentro.
= Duas armadilhas
- Peão na **segunda fila** anda duas casas: desenhe como se já estivesse na terceira.
- Se há **obstáculo** na diagonal do rei, a regra falha.
! A corrida | 8/8/8/8/P4k2/8/8/7K b - - 0 1 | As pretas jogam, na beira do quadrado.
Ke5 a5 | Entrou no quadrado. A cada lance o peão o encolhe, e o rei continua dentro.
Kd6 a6 | Sempre pela diagonal, o caminho mais curto.
Kc7 a7 | Chegou.
Kb7 a8=Q+ | Ele promove à força.
Kxa8 | E perde a dama.
? Peão em d4: até que coluna vai o quadrado para a direita? | h | g | f | e | São cinco casas, de d a h.
? Peão em h2, brancas jogam. De onde se conta? | De h3 | De h2 | De h4 | De h1 | Por causa do passo duplo.
c Como se desenha o quadrado do peão passado? = Do peão à oitava fila, com o mesmo número de colunas para o lado do rei que defende.
r Dentro do quadrado, alcança. ; Peão na segunda conta como na terceira. ; Obstáculo estraga a regra.
t quad:draw:4
# Peão passado afastado | converter um peão distante em vitória. | A raposa entrou no galinheiro. Aqui, a versão de clube: criar esse peão distante a partir de uma maioria.
= Do que ele nasce
Quem tem **maioria** em uma ala cria um passado. Avance primeiro o **candidato**: o peão que não tem adversário na coluna. Os outros o acompanham.
? Na ala da dama você tem a, b contra b. Qual avança primeiro? | O de a, que não tem adversário na coluna | O de b | Os dois juntos | Nenhum | É o candidato.
= Mais longe é melhor
Quanto mais afastado dos outros peões, mais tempo o rei dele gasta. E a isca funciona **mesmo sem ser perdida**: basta que ele precise ficar de olho.
! O distante decide | 8/1p3k1p/6p1/4K1P1/P6P/8/8/8 w - - 0 1 | Peões iguais, mas o rei branco escolhe o lado.
Kd6 Kf8 | O rei vai ao flanco da dama, longe do rei preto.
Kc7 Kf7 | b7 está perdido.
Kxb7 Ke6 | Agora o peão de a é passado e distante.
a5 Kd5 | O preto corre.
a6 Kc5 | Tarde: o quadrado já fechou.
a7 | Promove no próximo lance.
? O que faz o peão distante ser forte? | O rei dele precisa ir longe para pará-lo | Está perto do seu rei | Promove com xeque | Protege outros peões | É distância virando tempo.
? O que é o candidato? | O peão sem adversário na coluna | O mais avançado | O do rei | O dobrado | Ele vira passado com mais facilidade.
c Como mobilizar uma maioria de peões? = Avançando primeiro o candidato, o que não tem adversário na coluna.
r Maioria vira passado. ; Candidato na frente. ; Longe é melhor.
t pawns:win:4
## Peças menores | As exceções que empatam.
# Bispo da cor errada | reconhecer o empate com bispo e peão da torre. | Bispo e peão a mais, e empate? Acontece todo dia, e quem sabe salva meio ponto.
= A cor da casa de promoção
O bispo precisa controlar a **casa em que o peão promove**. Se é da outra cor, o rei que defende se instala no canto, e ninguém o tira.

**a8 é clara. h8 é escura.**
? Peão branco de h e bispo de casas claras. O bispo é: | O errado | O certo | Tanto faz | Depende do rei | h8 é escura, fora do alcance dele.
= Usar na partida
- Atacando, **guarde o bispo certo**, ou um peão de outra coluna.
- Defendendo, entregue o que for para chegar ao **canto**.
! O errado não expulsa | 6k1/8/6K1/7P/8/3B4/8/8 w - - 0 1 | Bispo claro, canto escuro.
h6 Kh8 | O preto se instala no canto.
Be4 Kg8 | O bispo não consegue dar xeque em h8.
Kf6 Kh8 | Vai e volta.
Kf7 | Se insistir, afoga. Empate.
! O certo ganha | 6k1/8/6K1/7P/8/4B3/8/8 w - - 0 1 | A mesma posição, com o outro bispo.
Bc5 Kh8 | Tira f8 do rei.
h6 Kg8 | O peão sobe sem pressa.
h7+ Kh8 | O canto agora é uma armadilha.
Bd4# | O bispo controla h8. Mate.
? Peão de a e bispo de casas escuras, rei preto em a8. Resultado: | Empate | Vitória branca | Vitória preta | Depende da vez | a8 é clara: bispo errado.
? Você defende e pode dar uma peça pelo último peão que não é da torre. Vale a pena? | Sim, se sobrar o bispo errado e você alcançar o canto | Nunca | Só com torres | Só se der xeque | É o truque clássico de salvação.
c Bispo e peão de h: que bispo ganha? = O de casas escuras, porque h8 é escura.
r O bispo tem de controlar a promoção. ; a8 clara, h8 escura. ; Canto salva.
t bspw:win:2 ; bspo:draw:3
# Cavalo e peão da torre | saber por que a sétima fila empata e a sexta ganha. | O bispo errado falha pela cor. O cavalo falha por outro motivo: a pressa do peão.
= Sétima, não
Peão em **h7** protegido só pelo cavalo, rei dele entre g7 e h8. Quando seu rei chega para ajudar, ele se **afoga**. O cavalo não pode sair, porque protege o peão.
? Peão em h7 defendido pelo cavalo, rei preto no canto. O resultado é: | Empate | Vitória | Derrota | Depende da vez | O rei que chega afoga.
= Sexta, sim
Com o peão em **h6**, o cavalo ganha. Sobra uma casa para o rei preto respirar, e o seu rei entra. Então, **não empurre à sétima** antes de o rei estar pronto.
! O empate da sétima | 8/6kP/8/6N1/4K3/8/8/8 w - - 0 1 | O peão correu demais.
Kf5 Kh8 | O rei preto oscila entre g7 e h8.
Kg6 | O branco chega, e o preto não tem lance: afogado.
! A vitória da sexta | 7k/8/7P/8/5KN1/8/8/8 w - - 0 1 | O peão espera em h6.
Ne5 Kg8 | O cavalo se reposiciona sem pressa.
Kg5 Kh7 | O rei chega perto.
Nf7 Kg8 | O cavalo protege h6 e tira h8.
Kg6 Kf8 | Não há afogamento: ele tem f8.
h7 Ke7 | Agora, sim, a sétima.
h8=Q | Promoção.
? Com cavalo e peão de h6, o que você evita? | Avançar para h7 cedo demais | Trazer o rei | Mexer o cavalo | Dar xeque | A sétima transforma vitória em empate.
? Por que o cavalo não pode simplesmente sair e voltar? | Porque o peão cairia | Porque ele está cravado | Porque é proibido | Porque afoga | Ele é a única defesa de h7.
c Cavalo e peão da torre: em que fila o peão deve esperar? = Na sexta. Na sétima, protegido só pelo cavalo, empata.
r Sétima protegida pelo cavalo empata. ; Sexta ganha. ; Rei primeiro, peão depois.
t cavh:win:4
# Bispos de cores opostas | usar as cores opostas para empatar com um peão a menos. | Mais um caso em que material a mais não basta. É o amigo de quem está perdendo.
= Cada um no seu mundo
Cada bispo anda em uma cor. O que um controla, o outro nunca disputa. Se você está pior, ponha o **rei à frente do peão, em casa da cor que o bispo dele não vê**. Ninguém o tira dali.
? Você defende com bispo de casas escuras contra bispo de claras. Onde seu rei bloqueia? | Em casa escura à frente do peão | Em casa clara | Atrás do peão | Na borda | O bispo dele é claro e nunca o expulsa.
= E no ataque?
Com damas ou torres, a lógica se inverte: cores opostas **favorecem quem ataca**, porque o defensor não consegue defender a cor do bispo atacante.
! O bloqueio | 8/8/3bk3/8/3PK3/5B2/8/8 w - - 0 1 | O branco tem um peão a mais.
d5+ Kd7 | O rei recua para a frente do peão.
Kf5 Be7 | O bispo só espera, nas escuras.
Bg4 Kd6 | O xeque do bispo não alcança d6. O peão parou para sempre.
? Você tem um peão a mais e bispos de cores opostas. O melhor é: | Manter outras peças no tabuleiro | Trocar tudo | Avançar o peão logo | Trocar os peões | Só com bispos, tende a empatar.
? Por que o rei não é expulso de d6 no exemplo? | O bispo branco anda nas claras, e d6 é escura | O bispo preto o protege | O peão está cravado | Há oposição | É um bloqueio permanente.
c Bispos de cores opostas, só com peões: a tendência é? = Empate, mesmo com um peão a menos.
r Bloqueie na cor que ele não vê. ; Só bispos: empate. ; Com peças pesadas: ajuda o ataque.
t boc:draw:4
## Torres e dama | Os finais que mais aparecem.
# A posição de Lucena | construir a ponte e ganhar com torre e peão. | Finais de torre são os mais comuns. Este é o objetivo de quem tem o peão.
= O rei na casa de promoção
Peão na **sétima**, seu rei **na frente dele**, rei adversário **cortado** ao lado. O problema: seu rei não consegue sair, porque a torre dele dá xeques.
? O que a posição de Lucena exige do rei defensor? | Estar cortado, longe da frente do peão | Estar no canto | Estar na frente do peão | Estar em xeque | Se estivesse na frente, seria Philidor.
= A ponte
Leve a torre à **quarta fila**. Saia com o rei em direção a ela. Quando os xeques chegarem, a torre se **põe na frente** e bloqueia.
! Construir a ponte | 6K1/4k1P1/8/8/8/8/7r/5R2 w - - 0 1 | O rei branco está preso em g8. Repare onde a torre espera.
Rf4 Rh1 | A quarta fila é o segredo.
Re4+ Kd7 | Xeque para afastar mais o rei.
Kf7 Rf1+ | O rei sai, e os xeques começam.
Kg6 Rg1+ | Ele desce em zigue-zague.
Kf6 Rf1+ | Sempre perto do peão.
Kg5 Rg1+ | Chegou à quinta fila.
Rg4 | A torre bloqueia. Acabaram os xeques, e o peão promove.
? Por que a quarta fila? | Porque dali ela bloqueia quando o rei chega à quinta | Porque ataca o peão | Porque é o centro | Porque protege o rei em g8 | Torre e rei ficam vizinhos na hora certa.
? Para que serve o xeque em e4? | Afastar o rei preto mais uma coluna | Dar mate | Trocar torres | Proteger o peão | Assim o rei branco sai por f7.
c O que é a ponte na posição de Lucena? = A torre na quarta fila bloqueia o xeque quando o rei chega à quinta.
r Peão na sétima, rei na frente, rei dele cortado. ; Torre à quarta fila. ; Rei desce até a torre bloquear.
t lucena:win:4
# Philidor e a defesa passiva | empatar com a torre contra torre e peão. | Lucena é o sonho de quem ataca. Philidor é o de quem defende: um empate que se joga de olhos fechados.
= Philidor: dois tempos
Seu rei está **na frente do peão**.

1. Enquanto o peão não chega à sexta, sua torre fica na **sexta fila** e o rei dele não passa.
2. Quando o peão **pisa na sexta**, a torre desce à primeira e dá **xeques por trás**.
? O peão branco está em e5 e o rei em d5. Onde fica a torre preta? | Na sexta fila | Na primeira | Ao lado do rei | Atrás do peão | Ela impede Kd6 e Ke6.
= Passiva: só às vezes
Se a sexta fila não está disponível, a torre pode ficar **na oitava**, ao lado do rei. Isso segura contra peão do **cavalo ou da torre** (b, g, a, h), porque o atacante não tem espaço dos dois lados. Contra peões **centrais e do bispo**, perde.
! Philidor em dois tempos | 4k3/R7/8/3KP3/8/1r6/8/8 b - - 0 1 | As pretas jogam, com um peão a menos.
Rb6 Rh7 | A torre toma a sexta fila. O rei branco não avança.
Ra6 e6 | Esperar é o plano. O branco avança o peão, a única tentativa.
Ra1 Kd6 | O peão ocupou o esconderijo do rei. A torre desce.
Rd1+ Ke5 | Xeques por trás.
Re1+ | E assim até o empate. Não há abrigo.
! Passiva contra o peão do cavalo | 3r2k1/8/6K1/1R4P1/8/8/8/8 w - - 0 1 | A torre preta fica na última fila.
Rb7 Ra8 | O preto só guarda a oitava.
Rg7+ Kh8 | Xeque, e o rei vai ao canto.
Rh7+ Kg8 | Volta. O branco precisaria de uma coluna além da h.
Rb7 Rc8 | Nada muda: empate.
? Quando descer a torre na defesa de Philidor? | Quando o peão chega à sexta | Logo no começo | Quando houver xeque | Nunca | Antes disso o rei teria abrigo em e6.
? Defesa passiva na oitava funciona contra: | Peão do cavalo | Peão do bispo | Peão da dama | Qualquer peão | Nas colunas do cavalo falta espaço para o ataque.
c Philidor: onde a torre espera e quando desce? = Na sexta fila; desce para dar xeques por trás quando o peão chega à sexta.
r Sexta fila primeiro. ; Peão na sexta, xeques por trás. ; Passiva só contra peão da borda ou do cavalo.
t phil:draw:4
# Cortar o rei | isolar o rei adversário com a torre. | Lucena só existe se o rei dele está longe. Quem o deixa longe é a sua torre.
= Uma parede
A torre em uma coluna aberta é uma **parede**: o rei não a atravessa. Quanto **mais colunas** entre ele e o peão, mais fácil ganhar. Com o rei cortado, os dois reis já não se enfrentam, e o seu escolta o peão.
? O que significa cortar o rei? | Impedir que ele cruze uma coluna ou fila | Dar xeque | Afogá-lo | Atacar a torre dele | A torre vira uma parede.
= Os xeques de frente
O defensor dá xeques **pela frente**, de longe. Seu rei sobe em direção à torre dele até ela ficar sem espaço, e então o peão anda.
! A parede na coluna e | 1r6/8/5k2/8/1P6/1K6/8/4R3 w - - 0 1 | O rei preto não passa da coluna f.
Ka4 Ra8+ | O rei sobe ao lado do peão.
Kb5 Rb8+ | Cada xeque o empurra para a frente.
Kc5 Rc8+ | Ele se aproxima da torre preta.
Kd6 Rb8 | Acabaram os xeques.
Rb1 | Agora a torre vai para trás do peão, e ele anda.
? Quantas colunas entre o rei cortado e o peão são melhores para quem ataca? | Quantas mais, melhor | Uma | Nenhuma | Duas, no máximo | Mais longe, menos ele ajuda.
? Como escapar dos xeques de frente? | Subindo o rei em direção à torre dele | Recuando | Trocando o peão | Dando xeque também | Perto dela, a torre perde a distância.
c O que é cortar o rei com a torre? = Pô-la em uma coluna ou fila que o rei adversário não consegue atravessar.
r Torre como parede. ; Mais colunas, melhor. ; Rei sobe contra os xeques.
t corte:win:4
# Dama contra peão na 6ª | ganhar sempre, sem complicar. | Você promoveu primeiro, e o peão dele está quase. A dois passos da promoção, a dama tem tempo.
= Quase sempre ganha
Contra peão na **sexta** (a dois passos), a dama ganha **com qualquer coluna**. Em geral ela consegue **ocupar a casa à frente** do peão, ou dar xeque e chegar lá.
? O peão dele está a dois passos de promover. A dama: | Ganha com qualquer coluna | Só ganha se for central | Empata com peão da torre | Depende do rei | Falta um tempo para as defesas dele.
= Parar na frente
Dama na frente do peão, e pronto: ele não anda, e você traz o rei. O perigo é gastar lances e deixá-lo chegar à **sétima**, onde há exceções.
! Dois passos | 8/8/8/8/8/2pk4/8/K6Q w - - 0 1 | O rei branco também ajuda.
Qd5+ Ke2 | Xeque para ganhar tempo.
Qe4+ Kd2 | O rei volta para perto do peão.
Kb1 c2+ | O rei branco vigia c1 e c2.
Qxc2+ | O peão caiu. Falta o mate de dama.
? Qual é o plano mais simples? | Bloquear o peão com a dama e trazer o rei | Trocar a dama pelo peão | Dar xeques sem parar | Afogar | Peão parado não promove.
? O que evitar? | Deixar o peão chegar à sétima à toa | Usar o rei | Bloquear | Dar xeque | Na sétima algumas colunas empatam.
c Dama contra peão na sexta: resultado? = A dama ganha, em qualquer coluna.
r Na sexta, ganha sempre. ; Pare a dama na frente do peão. ; Não o deixe chegar à sétima.
t dp6:win:4
# Dama contra peão na 7ª | ganhar contra peão central e conhecer os quatro empates. | Um passo a mais do peão, e o resultado passa a depender da coluna.
= A escada
Contra peões de **b, d, e, g**: dê xeques até o rei dele ser obrigado a entrar **na frente do peão**. Nesse momento ele não ameaça promover, e o seu rei ganha **um lance**. Repita até chegar.
? O que você ganha quando o rei dele entra na frente do peão? | Um lance livre para o seu rei | O peão | Mate | Nada | O peão ficou bloqueado pelo próprio rei.
= Os quatro empates
Com o seu rei **longe**:

- **a e h**: o rei dele fica no canto e se **afoga**.
- **c e f**: ele vai ao canto e **oferece o peão**. Se você toma, afoga.
! Um degrau da escada | 8/8/8/8/1Q6/8/3pk3/7K w - - 0 1 | Peão da dama: ganha. Siga os xeques.
Qe4+ Kf2 | O rei sai de perto da promoção, com o peão em d2.
Qd3 Ke1 | A dama ataca o peão. O rei volta para protegê-lo.
Qe3+ Kd1 | Obrigado a entrar na frente do peão.
Kg2 | O lance livre. O rei branco se aproxima, e tudo recomeça.
! O empate da coluna c | 7K/8/8/8/Q7/8/1kp5/8 w - - 0 1 | O mesmo truque, com resultado diferente.
Qb4+ Ka2 | O rei vai para o canto, e não para a frente do peão.
Qc3 Kb1 | A dama ataca o peão.
Qb3+ Ka1 | Ele larga o peão de propósito.
Qxc2 | Se toma, o rei preto não tem lance: afogado.
? Contra peão de que coluna a dama ganha, com o rei longe? | g | h | f | a | b, d, e e g ganham.
? Você defende com peão na sétima e pode escolher a coluna. Quer: | c ou f, a ou h | d ou e | b ou g | Tanto faz | São as que têm afogamento.
c Dama contra peão na sétima: colunas que empatam com o rei longe? = a, c, f e h.
r b, d, e, g: a dama ganha. ; a, c, f, h: afogamento. ; Rei na frente do peão dá um lance.
t dp7:win:3 ; dp7e:draw:3
`,
fin5: String.raw`
## Peões de alto nível | Tempo, golpe e geometria.
# Dois peões contra rei | ganhar com dois peões sadios, ligados ou separados. | Com um peão, você precisa da oposição. Com dois sadios, quase nunca.
= Ligados
Peões vizinhos se protegem. Se o rei toma o de trás, o **da frente corre**. Então ele não toma nenhum, e o seu rei chega para escoltar.
? Peões em c5 e d4, rei preto ataca d4. Se ele tomar: | O de c promove | Empata | Você perde | Nada muda | O da frente sai do alcance.
= Separados
Também se defendem, **à distância**. Com **uma coluna** no meio, na mesma fila: se o rei ataca um, o outro avança. Dois peões separados na **sexta** ganham até sem o rei.
! Eles se cuidam sozinhos | 8/2k5/8/1P1P4/8/8/8/K7 w - - 0 1 | O rei branco está longe e nem precisa ajudar.
Kb2 Kb6 | O rei preto ataca b5.
d6 Kxb5 | O outro avança. O preto toma, e perde o passo.
d7 Kc6 | Está fora do quadrado.
d8=Q | Promoção.
? Um rei ataca um de dois peões separados. O que você faz? | Avança o outro | Defende com o rei | Troca | Espera | Ele não alcança os dois.
? Dois peões sadios contra rei costumam: | Ganhar | Empatar | Perder | Depender da vez | Exceto dois na coluna da torre.
c Dois peões separados por uma coluna: como se defendem? = Quando o rei ataca um, o outro avança.
r Ligados: o da frente corre. ; Separados: um cuida do outro. ; O rei só escolta.
t dois:win:4
# Golpes em finais de peões | achar a ruptura que cria um passado. | Finais de peões parecem lentos até alguém sacrificar dois peões e promover o terceiro.
= A ruptura
Três contra três, frente a frente. O do **meio** avança. Qualquer captura abre uma coluna, e outro peão passa. Funciona quando seus peões estão **mais avançados** e o rei dele **longe**.
? Três contra três travados. Qual peão rompe? | O do meio | O de fora | O do lado do rei | Nenhum | Ele ameaça capturar dos dois lados.
= Conte antes
- O rei dele está **dentro do quadrado** do peão que vai passar? Não rompa.
- Ele também pode romper? Quem **promove primeiro**, ou com **xeque**?
! A ruptura clássica | 8/ppp5/8/PPP5/8/8/8/K5k1 w - - 0 1 | O rei preto está longe demais.
b6 axb6 | O do meio se entrega.
c6 bxc6 | Mais um. Abriu a coluna a.
a6 Kf2 | Ninguém alcança.
a7 Ke3 | Um passo.
a8=Q | Dois peões por uma dama.
? Depois de b6, se as pretas tomam com o peão de c, qual é o próximo sacrifício? | a6 | c6 | b7 | O rei avança | Abre a coluna c para o outro peão.
? A melhor defesa contra a ruptura é: | O rei perto dos peões | Avançar o peão do meio | Trocar todos | Dar xeque | Dentro do quadrado, ele segura.
c Ruptura em três contra três: qual peão avança? = O do meio.
r O do meio abre caminho. ; Conte o quadrado. ; Quem promove primeiro ganha.
t rupt:win:4
# Triangulação | perder um tempo de propósito. | Às vezes a posição já está ganha, só que a vez é sua. Sem lances de peão, o rei dá uma volta.
= Três lances em vez de dois
O rei vai de uma casa a outra por **três lados de um triângulo** e volta à mesma posição, agora com a **vez do adversário**. Só funciona se ele não pode fazer o mesmo, porque tem **menos casas**.
? Para que serve a triangulação? | Voltar à mesma posição com a vez dele | Aproximar o rei | Proteger um peão | Dar xeque | É um jeito de passar a vez.
= Quando procurar
Procure quando a posição for de **zugzwang**: quem joga piora. Veja se o seu rei tem duas casas boas para esperar e o dele só uma.
! O triângulo | 2k5/8/p1P5/P2K4/8/8/8/8 w - - 0 1 | Se fosse a vez das pretas, o branco ganharia. Mas a vez é dele.
Kc4 Kd8 | Primeiro lado. O preto oscila entre c8 e d8.
Kd4 Kc8 | Segundo lado. Ele não tem uma terceira casa.
Kd5 Kc7 | De volta à mesma casa, agora com a vez das pretas.
Kc5 Kc8 | O preto cedeu.
Kb6 | a6 vai cair, e um dos peões promove.
? Por que o preto não triangula também? | Tem só duas casas para alternar | Está em xeque | Não tem peões | O rei está cravado | Espaço é o que permite perder um tempo.
? Que peça nunca consegue perder um tempo sozinha? | O cavalo | O rei | O bispo | A torre | Ele muda de cor a cada lance.
c O que torna possível a triangulação? = Você tem mais casas para o rei do que o adversário.
r Três lances para chegar à mesma casa. ; Ele só tem duas casas. ; Serve para zugzwang.
t pawns:win:4
# Flanqueio | passar pelo lado quando a frente está fechada. | A oposição fecha a frente. O jogador forte dá a volta.
= Trocar a frente pelo lado
**Flanquear** é avançar em **diagonal**, por uma coluna que o rei dele não cobre. Você larga a oposição, e em troca chega **uma fila mais adiante**.
? O que é flanquear? | Passar pelo lado do rei adversário | Atacar com peões | Dar xeque lateral | Ficar de frente | Você troca oposição por avanço.
= O alvo
Com peões bloqueados, como b4 contra b5, o alvo é o peão dele. O rei que chega à **fila do peão, ou além dela, pelo lado**, ganha. Um rei à frente dele, parado, não ganha nada.
! Dando a volta | 8/6k1/8/1p3K2/1P6/8/8/8 w - - 0 1 | O alvo é b5. O rei preto tenta voltar.
Ke6 Kf8 | O branco passa à frente, uma fila acima do peão.
Kd7 Kf7 | E continua pela sétima, com o preto barrado atrás.
Kc6 Ke6 | Chegou ao peão pelo lado.
Kxb5 | Peão ganho, e o rei está à frente do seu. Final ganho.
? Por que o branco não vai direto a c5? | Subindo antes, ele barra a volta do rei preto | c5 é proibida | Perderia o peão | Afogaria | O corpo do rei fecha o caminho.
? Quando vale largar a oposição? | Quando se ganha uma fila pelo lado | Nunca | Quando se está pior | Com torres | É a ideia do flanqueio.
c O que é flanqueio? = Avançar em diagonal pelo lado do rei adversário, trocando a oposição por uma fila a mais.
r Frente fechada, vá pelo lado. ; Suba antes de atacar o peão. ; O corpo barra o outro rei.
t flanq:win:4
## Torres e bispos | Converter com técnica.
# Torre e dois peões ligados | converter dois peões ligados com torres. | Com um peão, a torre dele pode segurar. Com dois ligados, ganha quem avança em ordem.
= Lado a lado
Peões ligados devem andar **juntos**: nenhum mais de uma fila à frente. O rei vai com eles e serve de guarda-chuva contra os xeques.
? Como avançar dois peões ligados? | Lado a lado, com o rei perto | Um até o fim, depois o outro | Sem o rei | Só com a torre atrás | Juntos, controlam a fila da frente.
= O que evitar
- Deixar que ele os **bloqueie** em casas da mesma cor.
- Trocar **torre e peão** por nada: um peão só pode ser Philidor.
- Esquecer o **mate**: com os peões na sexta, a torre na sétima ameaça mate.
! Primeiro, a torre ativa | 8/6k1/8/4KPP1/5R2/r7/8/8 w - - 0 1 | Os peões já estão lado a lado.
Rb4 Ra1 | A torre procura a sétima fila.
Rb7+ Kf8 | O rei preto fica preso na última.
Kf4 Ra4+ | O rei branco sai dos xeques.
Kg3 Re4 | E se esconde ao lado dos peões.
f6 Re1 | Agora o avanço, com ameaça de mate.
Kg4 | O rei volta para escoltar. Os peões seguem juntos.
? Onde a torre atacante rende mais? | Na sétima fila | Na primeira | Ao lado do rei | Na frente dos peões | Ela prende o rei dele na oitava.
? Qual é o plano de quem defende? | Bloquear os peões e dar xeques | Trocar torres | Atacar o rei | Correr com o seu | Torres trocadas, os dois peões ganham fácil.
c Torre e dois peões ligados: como avançam? = Juntos, com o rei ao lado e a torre ativa.
r Juntos, uma fila de diferença no máximo. ; Torre na sétima. ; Cuidado com o bloqueio.
t t2p:win:4
# O poder da sétima fila | usar a torre na sétima para ganhar peões ou dar mate. | A torre ativa apareceu em todas as lições. Aqui está a melhor casa dela.
= Por que a sétima
Na sétima estão os **peões que não andaram**, e ela **prende o rei** na oitava. Vale um peão. Muitas vezes, mais.
? O que a torre na sétima faz com o rei adversário? | Prende-o na última fila | Dá mate sozinha | Obriga o roque | Nada | Ele não consegue sair para ajudar.
= Duas torres
Duas torres na sétima dão **xeque perpétuo** no pior caso, e **mate** no melhor, comendo tudo no caminho.
! Duas torres famintas | 5rk1/R2R2pp/5p2/8/8/1p6/r5PP/6K1 w - - 0 1 | O preto ameaça promover. O branco chega antes.
Rxg7+ Kh8 | A primeira come com xeque.
Rxh7+ Kg8 | A mesma come outra vez.
Rag7# | A segunda chega, protegida. Mate.
? Você está pior, mas tem duas torres na sétima. O mínimo que consegue costuma ser: | Xeque perpétuo | Uma dama | Um peão | Nada | Empate garantido em muitas posições.
? Vale sacrificar um peão para chegar à sétima? | Muitas vezes, sim | Nunca | Só no início | Só com damas | Atividade da torre vale material.
c Por que a sétima fila é a melhor da torre? = Ataca os peões que não andaram e prende o rei na oitava.
r Peões parados e rei preso. ; Duas torres: perpétuo ou mate. ; Atividade vale um peão.
t rook:win:4
# Mate com dois bispos | dar mate com a dupla de bispos. | Dois bispos dão mate. Quase ninguém treina, e a regra dos 50 lances não espera.
= Duas diagonais vizinhas
Bispos lado a lado controlam **duas diagonais vizinhas**: uma parede que o rei não cruza. Aproxime essa parede, com o seu rei ajudando, até o **canto**.
? Por que os bispos ficam lado a lado? | Formam uma parede de diagonais | Se protegem | Dão ataque duplo | É mais bonito | O rei não consegue atravessar.
= O fim no canto
O mate acontece **no canto**, qualquer um deles. Seu rei fica a um **salto de cavalo** do canto: g6 ou f7, para h8. Cuidado com o afogamento: antes do último xeque, deixe-lhe um lance.
! Os últimos lances | 6k1/8/5K2/8/3BB3/8/8/8 w - - 0 1 | O rei preto está quase no canto.
Bc5 Kh8 | O bispo tira f8. Ele só tem o canto.
Kg6 Kg8 | O rei toma g7 e h7.
Bd5+ Kh8 | Um bispo empurra.
Bd4# | O outro dá mate.
? Em que canto o mate de dois bispos acontece? | Em qualquer um | Só no claro | Só no escuro | No centro | Os bispos cobrem as duas cores.
? O que não dá para esquecer antes do xeque final? | Deixar um lance ao rei dele | Rocar | Trocar um bispo | Avançar peões | Sem lance e sem xeque é empate.
c Mate com dois bispos: onde fica o seu rei no fim? = Perto do canto, em g6 ou f7 para o canto h8.
r Parede de duas diagonais. ; Rei junto. ; Mate no canto, sem afogar.
t bb:win:4
# Cores opostas com dois peões a menos | empatar mesmo com dois peões a menos. | Com um peão a menos, você já segurava. Com dois, depende de como eles estão.
= O que segura
Os peões dele estão **ligados** na quinta? Seu bispo ataca um deles, e ele fica **preso à defesa**. Seu rei bloqueia. Se o outro avança na sua cor, você o **toma com o bispo** e sobra um peão, que não ganha.
? Contra dois peões ligados na quinta, o que faz o seu bispo? | Ataca um deles e vigia a casa do avanço | Dá xeques | Foge para longe | Protege o rei | Prende e impede a passagem ao mesmo tempo.
= O que não segura
Peões **separados por duas colunas ou mais**: o rei segura um, o bispo o outro, e o rei dele escolhe onde entrar. Peões ligados na **sexta** também ganham.
! A fortaleza | 8/3b1k2/8/4PP2/5K2/8/8/2B5 b - - 0 1 | Dois peões a menos, e nenhuma pressa.
Bc8 Kg5 | O bispo ataca f5 e vigia e6. Não faz mais nada.
Bd7 Ba3 | O branco também não consegue progredir.
Bc8 Bb4 | Se e6+, o bispo toma, e o peão que sobra não ganha.
Bd7 | Esperar é a defesa.
? No exemplo, por que o branco não joga e6+? | O bispo toma, e um peão só não ganha | É lance ilegal | Afoga | Perde o bispo | Empate conhecido.
? Que peões são mais difíceis de segurar? | Os separados | Os ligados na quinta | Os dobrados | Os da mesma cor do bispo | Exigem estar em dois lugares.
c Cores opostas, dois peões a menos: quando segura? = Quando os peões são ligados, ainda não chegaram à sexta, e seu bispo ataca um deles.
r Ligados na quinta: segura. ; Separados: em geral perde. ; Bispo e rei esperam.
t boc2:draw:4
`,
}
