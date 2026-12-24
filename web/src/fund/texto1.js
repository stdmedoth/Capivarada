// Fundamentos, parte 1. Formato:
//   ## Unidade | meta        # Lição | objetivo
//   = título | posição       texto nas linhas seguintes. Posição: "brancas / pretas vez", como "Ke1 Pe4 / Ke8 w"
//   ? pergunta | certa | errada | errada | por quê        (com "@ posição" no fim, mostra o tabuleiro)
//   * peça casa : estrelas | enunciado | barreiras        (leve a peça até as estrelas no menor número de lances)
//   > posição | lances aceitos, ou # para qualquer mate | enunciado | explicação
//   t tema:quantos            puxa problemas do banco de táticas
export const PARTE1 = String.raw`
## O tabuleiro e as peças | Saber onde cada peça vai e quanto ela vale.
# O tabuleiro | encontrar qualquer casa pelo nome.
= 64 casas com endereço | / -
O tabuleiro tem **8 colunas**, de **a** até **h**, e **8 filas**, de **1** a **8**. O nome da casa junta as duas coisas: coluna **e**, fila **4**, casa **e4**.

As brancas começam embaixo, nas filas 1 e 2. A casa do canto direito de quem joga é sempre **clara**.
? Em que casa se cruzam a coluna c e a fila 5? | c5 | 5c | e3 | Primeiro a letra da coluna, depois o número da fila.
* R a1 : a8 h8 | Leve a torre até a8 e depois até h8.
# A torre | mover a torre em linha reta.
= Reta, quantas casas quiser | Rd4 / -
A torre anda em **linha reta**: para os lados, para a frente ou para trás. Ela só para quando encontra outra peça ou a borda.

Se a peça for do adversário, a torre pode **capturar**, ocupando a casa dela.
* R a1 : a5 e5 | Pegue as duas estrelas.
* R h1 : c8 | Pegue a estrela em dois lances.
* R d4 : d7 g7 g2 | Pegue as três estrelas.
# O bispo | mover o bispo pelas diagonais.
= Sempre na mesma cor | Bd4 / -
O bispo anda nas **diagonais**, quantas casas quiser. Repare que ele nunca muda de cor: um bispo de casas claras passa a partida toda em casas claras.

Por isso você tem dois: um para cada cor.
* B c1 : h6 | Um lance basta.
* B f1 : b5 e8 | Pegue as duas estrelas.
* B a1 : h8 g7 | Pegue as duas. A ordem faz diferença?
? Um bispo está em f1, casa clara. Ele consegue chegar a e3, casa escura? | Nunca | Em dois lances | Só capturando | O bispo não troca de cor.
# A dama | usar a peça mais forte do tabuleiro.
= Torre e bispo juntos | Qd4 / -
A dama anda como a torre **e** como o bispo: retas e diagonais, quantas casas quiser. No centro, ela alcança **27 casas**.

Força demais também é um problema: se a dama é atacada por algo menor, ela precisa fugir.
* Q d1 : d7 h3 | Pegue as duas estrelas.
* Q a1 : h8 h1 | Pegue as duas estrelas.
* Q e4 : b7 b1 h7 | Três estrelas, três lances.
# O rei | andar com o rei sem entrar em perigo.
= Uma casa por vez | Kd4 / -
O rei anda **uma casa** em qualquer direção. Ele é a peça mais importante: se for capturado, acabou. Por isso ele **nunca** pode ir para uma casa atacada.
* K e1 : e4 | Chegue na estrela.
* K a1 : d4 d1 | Diagonal também vale.
> Kd4 / Ke7 Rh5 w | Kc4,Kc3,Kd3,Ke3,Ke4 | Mova o rei para uma casa segura. | A torre controla toda a quinta fila. O rei não pode pisar nela.
# O cavalo | saltar em L.
= O único que salta | Nd4 / -
O cavalo anda em **L**: duas casas em uma direção e uma para o lado. Ele é o único que **pula** por cima das outras peças.

Truque: a cada lance, ele muda de cor. De casa clara vai para escura, e vice-versa.
* N g1 : f3 | O primeiro lance de muita partida.
* N b1 : c3 d5 | Pegue as duas estrelas.
* N a1 : b3 d4 f5 | Três saltos.
* N e4 : d6 f7 h8 | Até o canto.
# O peão | andar para a frente e capturar na diagonal.
= Um passo de cada vez | Pe2 Pc4 / Pd5 -
O peão anda **para a frente**, uma casa. No **primeiro lance** dele, pode andar duas.

Ele captura diferente: na **diagonal**, uma casa à frente. E nunca volta.
> Kg1 Pe2 / Kg8 w | e4 | Avance o peão duas casas. | Só no primeiro lance do peão isso é permitido.
> Kg1 Pc4 / Kg8 Pd5 w | cxd5 | Capture o peão preto. | O peão captura na diagonal.
? Há uma peça bem na frente do seu peão. O que ele pode fazer? | Nada para a frente; só capturar na diagonal | Capturar a peça da frente | Pular a peça | Peão não captura para a frente.
# A posição inicial | montar o tabuleiro sozinho.
= Cada uma no seu lugar | Ra1 Nb1 Bc1 Qd1 Ke1 Bf1 Ng1 Rh1 Pa2 Pb2 Pc2 Pd2 Pe2 Pf2 Pg2 Ph2 / Ra8 Nb8 Bc8 Qd8 Ke8 Bf8 Ng8 Rh8 Pa7 Pb7 Pc7 Pd7 Pe7 Pf7 Pg7 Ph7 -
Torres nos cantos, cavalos ao lado, depois os bispos. No meio ficam a dama e o rei.

A dica que resolve a dúvida: **a dama começa na casa da cor dela**. Dama branca em casa clara, dama preta em casa escura.
? Em que casa começa a dama branca? | d1 | e1 | d8 | Casa clara, da cor dela.
? Que peças ficam ao lado das torres? | Os cavalos | Os bispos | Os peões | De fora para dentro: torre, cavalo, bispo.
# Quanto vale cada peça | decidir se uma troca compensa.
= Uma tabela para a vida toda
Os valores são uma referência, não uma regra:

- **Peão**: 1
- **Cavalo**: 3
- **Bispo**: 3
- **Torre**: 5
- **Dama**: 9
- **Rei**: não tem preço

Trocar um cavalo por uma torre é bom negócio: você ganha 2. Isso se chama **ganhar a qualidade**.
? Você pode trocar sua torre por um cavalo e um bispo. Vale a pena? | Sim, 6 contra 5 | Não, a torre vale mais | É exatamente igual | Duas peças menores somam 6.
? Quantos peões valem uma dama? | Cerca de nove | Cinco | Doze | A dama vale 9.
# Capturar | tomar peças de graça.
= Ocupe a casa dela | Rd1 Kg1 / Nd6 Kg8 w
Para capturar, sua peça vai até a casa da peça adversária e a retira. Se ninguém puder retomar, a peça era **de graça**.

Antes de cada lance, pergunte: **tem algo solto para eu tomar?**
> Kg1 Rd1 / Kg8 Nd6 w | Rxd6 | Capture o cavalo solto. | Ninguém defendia d6.
> Kg1 Bb2 / Kh7 Re5 Pf7 w | Bxe5 | Ache a peça de graça. | O bispo vê a diagonal inteira.
> Kg1 Nf3 / Kg8 Qe5 Pb7 w | Nxe5 | Há uma dama dando sopa. | Nove pontos em um lance.
## Regras especiais | Conhecer os lances que surpreendem quem está começando.
# Promoção | transformar um peão em dama.
= O prêmio da última fila | Pa7 Kc6 / Kh5 w
Quando o peão chega à **última fila**, ele vira outra peça na mesma hora: dama, torre, bispo ou cavalo. Quase sempre, dama.

Não importa se você ainda tem a sua: dá para ter duas damas.
> Kc6 Pa7 / Kh5 w | a8=Q | Promova o peão a dama. | De 1 ponto para 9.
> Kc3 Pg7 / Kc5 Rh8 w | gxh8=Q | Capture e promova no mesmo lance. | O peão captura na diagonal e chega à última fila.
? Seu peão chegou à última fila e você ainda tem a dama. E agora? | Pode fazer uma segunda dama | Só pode escolher torre | O peão fica parado | Não há limite de damas.
# Subpromoção | escolher outra peça de propósito.
= Às vezes o cavalo é melhor | Pf7 Kg1 / Kh7 Qd7 w
O cavalo faz algo que a dama não faz: salta. Virar cavalo pode dar um xeque que ganha a partida.
> Kg1 Pf7 / Kh7 Qd7 w | f8=N+ | Promova dando xeque e atacando a dama. | De f8 o cavalo ataca h7 e d7 ao mesmo tempo. O rei sai, e a dama cai.
? Por que alguém promoveria a cavalo? | Para dar um xeque ou garfo que a dama não daria | Porque o cavalo vale mais | Porque é obrigatório | O salto em L é o único movimento que a dama não tem.
# Em passant | capturar o peão que tentou escapar.
= De passagem | Pe5 Kg1 / Pd5 Kg8 -
Se um peão adversário anda **duas casas** e para **ao lado** do seu, você pode capturá-lo como se ele tivesse andado só uma. Seu peão vai para a diagonal, e o dele sai.

Só vale **no lance seguinte**. Depois, perdeu a chance.
? Seu peão está em e5. O preto joga d7-d5. Para onde seu peão vai na captura en passant? | d6 | d5 | e6 | Ele captura como se o peão estivesse em d6.
? Quando você pode capturar en passant? | Só no lance logo depois do avanço de duas casas | Em qualquer momento | Só com xeque | A chance dura um lance.
# Roque pequeno | proteger o rei em um lance só.
= Dois movimentos em um | Ke1 Rh1 Pf2 Pg2 Ph2 / Kg8 w
No **roque**, o rei anda **duas casas** em direção à torre, e a torre pula para o outro lado dele. É o único lance em que você mexe duas peças.

Ele guarda o rei e traz a torre para o jogo. Toque no rei e depois em **g1**.
> Ke1 Rh1 Pf2 Pg2 Ph2 / Kg8 Pg7 w KQ | O-O | Faça o roque pequeno. | Rei em g1, torre em f1.
? Quantas casas o rei anda no roque? | Duas | Uma | Três | Sempre duas, para qualquer lado.
# Roque grande | rocar do lado da dama.
= O outro lado | Ke1 Ra1 Pa2 Pb2 Pc2 / Kg8 w
O roque também pode ir para a esquerda. O rei vai a **c1** e a torre, a **d1**. Escreve-se **O-O-O**.

A torre já cai no centro, mas o rei fica um pouco mais exposto: a casa a2 perde o defensor.
> Ke1 Ra1 Pa2 Pb2 Pc2 / Kg8 Pg7 w KQ | O-O-O | Faça o roque grande. | Rei em c1, torre em d1.
? O que o roque grande tem de bom? | A torre chega ao centro na hora | O rei fica mais seguro que no pequeno | Não gasta lance | Em d1, ela já tem uma coluna central.
# Quando não dá para rocar | conferir as condições do roque.
= Quatro perguntas | Ke1 Rh1 Pg2 Ph2 / Kg8 Rf8 -
Você só pode rocar se:

- o rei e aquela torre **nunca se moveram**;
- não há peças **entre** eles;
- o rei **não está em xeque**;
- o rei não **passa** nem **para** em casa atacada.

No diagrama, a torre preta controla f1. O rei passaria por ali, então não pode.
? O rei está em xeque. Dá para rocar para escapar? | Não | Sim, sempre | Só para o lado grande | Primeiro você resolve o xeque.
? A torre está sendo atacada, mas o rei não. Pode rocar? | Sim | Não | Só se a torre valer menos | A regra trata só do rei.
# Ler e escrever lances | entender a notação.
= A língua do xadrez
Cada lance é a **letra da peça** mais a **casa** de destino. O app usa as letras internacionais:

- **K** rei, **Q** dama, **R** torre, **B** bispo, **N** cavalo
- Peão não tem letra: **e4**

Sinais: **x** captura, **+** xeque, **#** mate, **O-O** roque.
? O que quer dizer Nf3? | Cavalo vai para f3 | Rei vai para f3 | Peão captura em f3 | N é cavalo, de knight.
? E Qxd5+? | A dama captura em d5 e dá xeque | A dama vai a d5 e é mate | A torre captura em d5 | x é captura, + é xeque.
> Ke1 Ng1 Pf2 Pg2 / Ke8 w | Nf3 | Jogue Nf3. | Leu, jogou.
## Xeque e mate | Atacar o rei e saber quando a partida acabou.
# Xeque | atacar o rei adversário.
= O rei está atacado | Re1 Kg1 / Ke8 -
**Xeque** é quando o rei está sob ataque. Quem leva xeque é **obrigado** a resolver no mesmo lance. Não dá para ignorar.
> Kg1 Ra1 / Ke8 w | Re1+,Ra8+ | Dê um xeque com a torre. | A torre mira o rei pela coluna ou pela fila.
> Kg1 Bc1 / Ke7 w | Bg5+,Ba3+ | Dê um xeque com o bispo. | Pela diagonal.
> Kg1 Ne4 / Ke8 w | Nd6+,Nf6+ | Dê um xeque com o cavalo. | Em L até o rei.
# Sair do xeque: fugir | mover o rei para uma casa segura.
= Primeira saída | Kg1 Ph2 / Re1 Kg8 -
O jeito mais direto de sair do xeque é **mover o rei** para uma casa que ninguém ataca.
> Kg1 Pf2 Ph2 / Re1 Kg8 Pg7 w | Kg2 | Tire o rei do xeque. | f1 continua atacada pela torre. g2 é segura.
> Ke1 Pd2 / Qe4 Kg8 w | Kd1,Kf2,Kf1 | Tire o rei do xeque. | Saia da coluna e.
# Sair do xeque: bloquear | pôr uma peça no caminho.
= Segunda saída | Ke1 Bf1 / Re8 Kg8 -
Se o xeque vem de longe, de torre, bispo ou dama, você pode **entrar na frente**.

Contra cavalo isso não funciona: ele pula.
> Ke1 Pd2 Pf2 Bf1 Qd1 / Re8 Kg8 Pg7 w | Be2,Qe2 | Bloqueie o xeque. | Uma peça entre o rei e a torre resolve.
? Dá para bloquear um xeque de cavalo? | Não | Sim, com um peão | Sim, com a dama | O cavalo salta por cima.
# Sair do xeque: capturar | eliminar quem ataca.
= Terceira saída, e a melhor | Kg1 Rd1 / Qd4 Kg8 -
Se você pode **capturar** a peça que dá xeque, sai do perigo e ainda ganha material. Olhe isso primeiro.
> Kg1 Rd1 Ph2 / Qd4 Kg8 Pg7 w | Rxd4 | Resolva o xeque do melhor jeito. | A dama estava sem defesa.
> Ke1 Pg2 / Kd8 Rd1 w | Kxd1 | O rei também captura. | A torre veio sozinha e sem defesa.
# Xeque-mate | reconhecer o fim da partida.
= Sem saída | Kg1 Rd8 / Kg8 Pf7 Pg7 Ph7 -
**Xeque-mate** é o xeque sem saída: o rei não foge, ninguém bloqueia e ninguém captura. A partida acaba na hora.

No diagrama, os próprios peões pretos fecham a fuga.
> Kg1 Rd1 / Kg8 Pf7 Pg7 Ph7 w | # | Dê xeque-mate. | Mate do corredor.
> Kf6 Qa7 / Kf8 w | # | Dê xeque-mate. | Dama protegida na frente do rei.
? O rei está em xeque e não tem para onde fugir, mas uma torre pode capturar quem ataca. É mate? | Não | Sim | Só se for torre | Capturar é uma saída.
# Mate com a dama ao lado do rei | apoiar a dama.
= O beijo da morte | Kf6 Qf7 / Kf8 -
A dama colada no rei, **protegida** por outra peça, tira todas as casas de uma vez. É o mate mais comum que existe.
> Kg6 Qa1 / Kg8 w | # | Mate em um. | Protegida pelo rei, ou na última fila.
> Kg1 Qh5 Bd3 / Kg8 Rf8 Pf7 Pg7 w | # | Mate em um. | O bispo protege a casa h7.
> Kg1 Qd4 Bb2 / Kg8 Rf8 Pf7 Ph7 w | # | Mate em um. | O bispo protege g7.
# Mate com duas torres | empurrar o rei até a borda.
= A escada | Ra7 Rb1 Kg1 / Kh8 -
Uma torre fecha uma fila; a outra dá xeque na seguinte. O rei não tem para onde descer.
> Kg1 Ra7 Rb1 / Kf8 w | # | Mate em um. | A torre de a7 segura a sétima fila.
> Kb1 Rg2 Rh4 / Ka3 w | # | Mate em um. | A escada também funciona de lado.
# Mate com torre e rei | usar o seu rei no ataque.
= Rei contra rei | Kf6 Ra1 / Kf8 -
Com os reis **frente a frente**, o rei dele não pode avançar. A torre dá o xeque na borda e acaba.
> Kf6 Ra1 / Kf8 w | # | Mate em um. | Seu rei cobre e7, f7 e g7.
> Kc3 Rh2 / Kc1 w | # | Mate em um. | Seu rei cobre b2, c2 e d2.
# Mate com peões e peças pequenas | achar mates com pouco material.
= Todo mundo pode dar mate | Kf6 Pg6 Ph6 / Kh8 -
Até um peão dá mate, se o rei estiver sem casas.
> Kh6 Pg6 Bd5 / Kh8 w | # | Mate em um. | O bispo cobre g8, o peão entra em g7.
> Kg1 Nf6 Ra7 / Kh8 w | # | Mate em um. | Mate árabe: o cavalo protege a torre e fecha g8.
# Quase mate | conferir antes de comemorar.
= Confira as três saídas
Antes de dar o xeque, faça as três perguntas pelo adversário:

- Ele **foge**?
- Ele **bloqueia**?
- Ele **captura**?

Três nãos: mate. Um sim: só mais um xeque.
? Kg1 e dama em h7 dando xeque no rei de g8. Nada protege a dama. É mate? | Não, o rei captura a dama | Sim | Só se houver roque | Dama sem proteção vira presente.
t m1:3
## Empates | Saber quando ninguém ganha, e usar isso a seu favor.
# Afogamento | evitar o empate por falta de lances.
= Sem xeque e sem lance | Kf7 Qg6 / Kh8 -
**Afogamento** é quando quem joga **não tem nenhum lance legal** e **não está em xeque**. Empate, mesmo com uma dama a menos.

Regra de ouro com muita vantagem: antes de cada lance, veja se o outro ainda tem um lance.
? No diagrama, as pretas jogam. Resultado? | Empate por afogamento | Mate | As pretas perdem um lance | O rei não está atacado e não tem para onde ir. @ Kf7 Qg6 / Kh8 b
> Kf7 Qg4 / Kh8 w | # | Cuidado para não afogar: dê o mate. | Em xeque nunca há afogamento.
# Material insuficiente | reconhecer finais que não têm mate.
= Falta peça para dar mate | Ke4 Nd4 / Ke6 -
Rei contra rei, rei e bispo contra rei, rei e cavalo contra rei: **empate automático**. Não existe posição de mate com tão pouco.

Um único **peão** muda tudo, porque ele pode virar dama.
? Rei e cavalo contra rei. Dá para ganhar? | Não, é empate | Sim, com paciência | Só com o cavalo no centro | Falta material para o mate.
? Rei e peão contra rei é empate automático? | Não, o peão pode promover | Sim | Só na coluna a | Peão é uma dama em potencial.
# Repetição e 50 lances | pedir empate na hora certa.
= Três vezes a mesma posição
Se a mesma posição aparece **três vezes**, qualquer jogador pode pedir empate. E, se passam **50 lances** sem captura nem lance de peão, também.

Está perdendo? Um **xeque perpétuo**, dando xeques sem parar, salva meio ponto.
? Você está com uma torre a menos, mas pode dar xeque para sempre. O que fazer? | Dar os xeques e empatar | Desistir | Trocar as damas | Meio ponto é melhor que zero.
# Xeque perpétuo | salvar uma partida perdida.
= Xeque sem fim | Kh2 Pg2 Ph3 Qe8 / Kh7 Qc1 Ra3 Pg7 Ph6 -
Quando o rei adversário não consegue se esconder dos seus xeques, a posição se repete e a partida empata.
> Kh2 Pg2 Ph3 Qe8 / Kh7 Qc1 Ra3 Pg7 Ph6 w | Qe4+ | Comece o perpétuo sem deixar o rei fugir. | Depois de g6 ou Kg8, a dama volta para e8 ou a8.
? Para que serve o xeque perpétuo? | Para empatar uma posição pior | Para ganhar tempo no relógio | Para dar mate | É uma saída de emergência.
# Acordo e tempo | conhecer os outros finais de partida.
= Nem toda partida acaba em mate
Uma partida também termina por **desistência**, por **acordo** de empate ou por **tempo**. Se o relógio zera, você perde, a menos que o outro não tenha peças para dar mate: aí é empate.
? Seu tempo acabou e o adversário só tem o rei. Resultado? | Empate | Você perde | Você ganha | Ele não teria como dar mate.
? O adversário propõe empate e você está melhor. O que fazer? | Pode recusar e continuar | É obrigado a aceitar | Perde se recusar | Acordo precisa dos dois.
# Ganhar sem afogar | converter vantagem com cuidado.
= Respiro para o rei | Kc3 Qb3 / Ka1 -
Quando sobra só o rei adversário, aperte **sem tirar todas as casas** até a hora do mate. Na dúvida, dê xeque: em xeque não há afogamento.
> Kc3 Qe2 / Ka1 w | # | Não afogue: dê mate. | Qa2 ou Qe1, com o rei cobrindo b2.
? Em xeque, pode haver afogamento? | Não | Sim | Só no canto | Afogamento exige que o rei não esteja atacado.
## Capturar e defender | Parar de perder peças de graça.
# Peça solta | notar o que ficou sem defesa.
= Peça sem guarda é alvo | Kg1 Qd1 / Kg8 Nd6 Pc7 Bb7 -
Uma peça é **solta** quando nenhuma outra a defende. Quase toda tática começa em uma peça solta.

Crie o hábito: olhe as peças dele e pergunte **quem defende cada uma?**
? No diagrama, qual peça preta está solta? | O bispo de b7 | O cavalo de d6 | O peão de c7 | O peão de c7 defende d6. Ninguém defende b7. @ Kg1 Qd1 / Kg8 Nd6 Pc7 Bb7 w
t solta:2
# Contar atacantes e defensores | saber se uma captura funciona.
= Uma conta simples | Kg1 Re1 Nf3 / Kg8 Ne5 Pd6 -
Conte quantas peças suas **atacam** a casa e quantas dele **defendem**.

- Mais atacantes que defensores: em geral, dá para tomar.
- Igual ou menos: cuidado, você pode sair no prejuízo.

A ordem importa: comece capturando com a peça de **menor valor**.
? Você ataca um peão com torre e cavalo. Ele tem um defensor, outro peão. Tomar é bom? | Não: você perde uma peça por dois peões | Sim, dois contra um | Sim, se for com a torre | Contar não basta: o valor de quem captura também conta.
? Com que peça começar uma série de capturas? | A de menor valor | A dama | A mais próxima do rei | Assim, se ele retomar, você perde menos.
# Troca boa e troca ruim | comparar valores antes de trocar.
= Quanto entra e quanto sai | Kg1 Bb2 / Kg8 Rf6 Pg7 -
Bispo por torre: entram 5, saem 3. **Boa troca**, mesmo que ele retome.

Dama por torre defendida: entram 5, saem 9. **Ruim.**
> Kg1 Bb2 Pa2 Pf2 Pg2 Ph2 / Kg8 Rf6 Pg7 Pb6 Ph7 w | Bxf6 | Faça a troca boa. | Mesmo com gxf6, você ganhou a qualidade.
> Kg1 Qd1 Rd2 / Kg8 Rd7 Pc6 Kg8 w | Rxd7 | Capture com a peça certa. | A torre toma e a dama fica guardada.
# Defender: sair | tirar a peça atacada do perigo.
= Quatro jeitos de se defender
Quando uma peça sua é atacada, você pode:

- **sair**;
- **proteger** com outra;
- **bloquear** o caminho;
- **capturar** quem ataca.

O melhor lance faz isso e mais alguma coisa: sair **atacando**, por exemplo.
> Kg1 Nd4 / Kg8 Pe5 Pg7 w | Nf5,Nf3,Ne2,Nb3,Nb5,Nc6,Nc2,Ne6 | O peão ataca seu cavalo. Tire-o daí. | Qualquer casa segura serve. As melhores criam ameaça.
? Sua dama é atacada por um bispo defendido. Basta protegê-la? | Não, ele troca 3 por 9 | Sim | Só com um peão | Proteger só ajuda quando a troca não dá prejuízo.
# Defender: proteger | apoiar o que está sob ataque.
= Peão protege de graça | Kg1 Ne5 Pd4 / Kg8 Nc6 -
O melhor protetor é o **peão**: ele vale pouco, então ninguém quer trocar algo caro por ele. Peças protegidas por peões ficam firmes.
> Kg1 Ne5 Pd2 Pf2 / Kg8 Re8 Pg7 w | d4 | O cavalo é atacado. Proteja com um peão. | Agora, se a torre tomar, ela se perde por um cavalo.
? Qual é o melhor defensor para uma peça sua? | Um peão | A dama | O rei | Quanto mais barato o defensor, melhor.
# Defender: bloquear e capturar | escolher a defesa ativa.
= Reaja com lucro | Kg1 Bd3 / Kg8 Rd8 -
Antes de fugir, veja se dá para **capturar** quem ataca. Se o ataque vem de longe, um **peão no caminho** também resolve.
> Kg1 Qe2 Pf2 / Kg8 Bb5 Pg7 w | Qxb5 | Sua dama é atacada. Qual a melhor resposta? | O bispo estava solto.
> Kg1 Qg3 Pf2 Ph2 / Kg8 Bc7 Pg7 Pf7 w | Qxc7 | Escolha a melhor defesa. | O bispo que atacava estava solto.
# Ameaça dupla de defesa | responder a duas coisas de uma vez.
= Um lance, dois trabalhos
Com duas peças atacadas, procure um lance que resolva as duas: mover uma **protegendo** a outra, ou sair dando **xeque**.
> Kg1 Rd1 Na4 Ph2 / Kg8 Bb5 Pg7 Pf7 w | Rd8+,Nc3,Nc5,Nb6,Nb2 | O bispo ataca seu cavalo. Reaja. | Com xeque primeiro você ganha tempo; mover o cavalo também serve.
? Duas peças suas estão atacadas. O que procurar primeiro? | Um xeque ou captura que ganhe tempo | A que vale menos | Um lance de peão | O tempo ganho salva a segunda.
# O que ele quer | ler a ameaça do último lance.
= A pergunta que evita metade dos erros
Depois de **cada** lance do adversário, pergunte: **por que ele jogou isso? O que ele ameaça agora?**

Só depois pense no seu plano. Esse hábito vale mais rating que qualquer abertura.
? O adversário jogou a dama para h5 no começo, mirando f7. Primeira coisa a fazer? | Ver o que ela ameaça | Atacar do outro lado | Rocar de qualquer jeito | A ameaça vem antes do plano.
? Você tem um ataque lindo. Ele acaba de ameaçar mate em um. O que vem antes? | Parar o mate | Continuar o ataque | Trocar peões | Mate acaba com a partida.
# Xeques, capturas e ameaças | seguir uma ordem para procurar lances.
= A lista de todo lance
Em cada posição, olhe nesta ordem:

- todos os **xeques**;
- todas as **capturas**;
- todas as **ameaças**.

São os lances que mais limitam a resposta. A maioria das táticas está ali.
? Por que olhar os xeques primeiro? | Porque a resposta é obrigada | Porque sempre ganham | Porque são bonitos | Lance forçado é mais fácil de calcular.
t garfo:2
# Não perca a dama | cuidar da peça mais valiosa.
= Dama cedo, dama caçada | Kg1 Qh5 / Kg8 Nf6 Pg6 -
Cada vez que a dama foge, o adversário ganha um lance de desenvolvimento. Antes de pô-la em jogo, confira:

- alguma peça menor a ataca?
- ela terá para onde sair no próximo lance?
> Kg1 Qh5 Pe3 / Kg8 Nf6 Pg6 Ph7 w | Qf3,Qe2,Qd1,Qh4,Qe5,Qa5,Qb5,Qc5,Qh6 | A dama está atacada. Leve-a para um lugar seguro. | Longe do cavalo e do peão.
? Trazer a dama no segundo lance costuma ser: | Ruim, porque ela vira alvo | Ótimo, porque ataca | Obrigatório | As peças menores se desenvolvem atacando a dama.
`
