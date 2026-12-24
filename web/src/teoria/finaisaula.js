// A aula completa dos cursos de finais por faixa. Substitui os textos curtos de silman.js; as demonstrações dele entram onde está "!n".
//   ## lição      = título | posição do tabuleiro | resultado conferido (win, draw ou -)      e o texto embaixo
export const AULA = String.raw`
## fin1:0:0
= Antes de tudo: como ler os lances
Cada casa tem um nome: a letra da **coluna** (a até h) e o número da **fila** (1 até 8). As brancas começam embaixo, nas filas 1 e 2.

Os lances usam as letras inglesas das peças: **K** rei, **Q** dama, **R** torre, **B** bispo, **N** cavalo. O peão não tem letra. O sinal **+** é xeque, **x** é captura e **#** é mate. Então **Rh5+** quer dizer: torre vai a h5, dando xeque.
= A torre é uma parede | 8/8/4k3/8/R7/8/8/K7 w - - 0 1 | win
A torre de a4 controla a quarta fila inteira, de b4 a h4. O rei preto está em e6 e pode andar por ali, mas **não pode pisar na quarta fila**: entraria em xeque.

Uma torre parada, então, é uma parede. O rei fica preso do lado de cima. Só que uma parede não empurra ninguém. Para empurrar, falta a segunda torre.
= A segunda torre empurra | 8/8/8/4k3/R7/1R6/8/K7 w - - 0 1 | win
A torre de a4 é a parede. A outra, em b3, joga **Rb5+**, xeque na quinta fila. Para onde o rei vai?

- Para baixo, não: a **quarta fila** é da torre de a4. É ela que impede o rei de voltar para o meio.
- Na quinta, não: é a fila do xeque.
- Sobra subir para a **sexta**.

Agora os papéis trocam. A torre de b5 virou a parede, e a de a4 passa por cima e dá xeque na sexta. **Uma fecha, a outra empurra**, uma fila por vez. É como subir uma escada, e por isso o mate tem esse nome.

Serve com quaisquer duas peças pesadas: duas torres, dama e torre, ou duas damas. **As duas bastam.** Seu rei não precisa ajudar.
= O rei chegou perto da torre | 8/8/1k6/R7/7R/8/8/K7 w - - 0 1 | win
O rei em b6 está atacando a torre de a5. Não gaste lance defendendo. **Leve a torre para longe, na mesma fila**: Rg5, por exemplo.

A quinta fila continua fechada, então nada mudou na parede. E o rei preto precisa atravessar o tabuleiro inteiro para incomodar de novo.
= O erro mais comum
É dar xeque com a torre errada: a que estava **fechando** a fila. Se ela sai, a parede some, e o rei desce para o meio do tabuleiro.

Antes do xeque, pergunte: **qual torre está fechando a porta?** Essa fica. A outra joga.
!1
## fin1:0:1
= Por que a dama não ganha sozinha | 7k/6Q1/6K1/8/8/8/8/8 b - - 0 1 | -
Este é o mate mais comum com dama. Ela dá xeque **encostada** no rei e tira todas as casas dele. O rei preto só não a captura porque o rei branco, em g6, a protege.

Sem o rei por perto, a dama encostada seria capturada. Por isso o plano tem duas fases: primeiro a dama **leva o rei para a borda**, depois o seu rei **vem ajudar**.
= Fase 1: o salto de cavalo | 8/8/8/4k3/2Q5/8/8/K7 b - - 0 1 | win
A dama em c4 está a um **salto de cavalo** do rei em e5: duas casas para o lado e uma para baixo. A essa distância acontecem duas coisas boas:

- ela **não é atacada**, porque não está encostada;
- ela **tira muitas casas**. Aqui o rei só pode ir a d6, f6 ou f5.

Quando ele andar, **copie o passo dele** com a dama. Ele foi de e5 a d6, uma casa para a esquerda e uma para cima? A dama vai de c4 a b5, o mesmo passo. O espaço dele encolhe a cada vez.
= Por que não dar xeque
No xeque, o rei **escolhe** para onde fugir, e muitas vezes escapa para o meio. No salto de cavalo não há xeque: ele é obrigado a andar pelas poucas casas que sobraram, e elas levam à borda.
= Fase 2: parar a dama e trazer o rei | 6k1/4Q3/8/8/4K3/8/8/8 b - - 0 1 | win
O rei preto está na última fila. A dama em e7 controla a **sétima fila inteira**, então ele não sai mais. Aqui a dama **para**. Ela já fez a parte dela.

O rei preto ainda pode ir de g8 a h8 e voltar. Enquanto ele vai e volta, **o seu rei se aproxima**.
= O perigo: afogar | 7k/8/6Q1/8/8/4K3/8/8 b - - 0 1 | draw
Rei em h8, dama em g6, vez das pretas. Ele **não está em xeque** e não tem casa: g8, g7 e h7 são da dama. Quando isso acontece, o jogo acaba **empatado**. É o **afogamento**.

A dama aqui também está a um salto de cavalo do rei. No **canto**, a regra do salto não serve. Quando ele chegar à borda, pare a dama na sétima fila e confira: **ele ainda tem uma casa para andar?**
!1
## fin1:0:2
= A torre desenha uma caixa | 8/8/5k2/8/3R4/8/8/3K4 w - - 0 1 | win
A torre em d4 fecha duas linhas: a **coluna d** e a **quarta fila**. O rei preto está preso no retângulo de e5 a h8. Chame isso de **caixa**.

O plano é diminuir a caixa até ele ficar na borda. A torre faz isso sozinha enquanto não for atacada. Por exemplo, a torre em d5 deixaria a caixa com uma fila a menos.
= Quando a caixa não diminui: o rei
Chega uma hora em que o rei preto encosta na torre e diminuir a caixa a perderia. Aí quem joga é o **seu rei**: ele se aproxima e cobre as casas que a torre não cobre.

A ordem de prioridade, a cada lance:

1. Dá para **diminuir a caixa** com segurança? Diminua.
2. Não dá? **Aproxime o rei.**
3. O rei já está no lugar ideal? Faça um **lance de espera** com a torre, na mesma linha.
= Reis de frente: a hora do xeque | 8/8/4k3/8/4K3/8/8/R7 w - - 0 1 | win
Os reis estão **de frente**: mesma coluna, com uma casa no meio. O seu rei tira d5, e5 e f5 dele. Se agora a torre dá xeque em **a6**, ela tira a sexta fila. Só sobra **recuar** para a sétima.

É por isso que o xeque se dá com os reis de frente. Em qualquer outra hora, ele foge para a frente ou para o lado, e o xeque não ganha nada.

Quando isso acontece com ele já na última fila, não há para onde recuar: é **mate**.
= O lance de espera | 8/8/3k4/7R/4K3/8/8/8 w - - 0 1 | win
A torre de h5 fecha a quinta fila. Os reis **não** estão de frente: um na coluna d, outro na e. Dar xeque agora só ajudaria o preto.

Jogue **Rg5**: a torre anda na mesma fila, e a parede continua. Agora é o preto que precisa mexer. Se ele for a e6, fica de frente para o seu rei, e aí vem o xeque.

Com jogo perfeito, o mate leva **no máximo 16 lances**. A regra dos 50 lances, que declara empate depois de 50 lances sem captura nem lance de peão, dá folga de sobra.
!1
## fin1:0:3
= Xeque-mate e afogamento | k7/2Q5/1K6/8/8/8/8/8 b - - 0 1 | draw
Nos dois casos o rei não tem para onde ir. A diferença está em **uma pergunta**: ele está em xeque?

- **Em xeque**, sem saída: é **mate**. Você ganhou.
- **Sem xeque** e sem nenhum lance legal: é **afogamento**. Empate.

No tabuleiro, a dama em c7 tira b8 e b7, e o rei branco tira a7. O rei preto não está em xeque e não pode andar. Com dama a mais, só meio ponto.
= A pergunta de um segundo
Um lance que não dá xeque e não captura se chama **lance quieto**. É nele que o afogamento acontece.

Antes de cada lance quieto, pergunte: **qual será o próximo lance dele?** Ache um lance legal de verdade, com casa e tudo. Se não achar nenhum, jogue outra coisa ou dê xeque.
= Um peão dele vivo protege você | 7k/p7/6Q1/8/8/4K3/8/8 b - - 0 1 | win
É a mesma posição que afogaria, mas as pretas têm um peão em a7. O rei não pode andar, e o **peão pode**: não há afogamento, porque existe um lance legal.

Por isso nem sempre vale a pena capturar o último peão dele. Sem peão, ele pode ficar **sem lances**. Deixe-o vivo até o mate estar pronto, desde que ele não esteja perto de promover.
= Promover a torre | 8/k1P5/2K5/8/8/8/8/8 w - - 0 1 | win
O peão de c7 vai promover. Se virar **dama**, ela tira a8, b8, b7 e a6 de uma vez, e o rei preto fica sem lance e sem xeque: empate.

Se virar **torre**, a casa a6 fica livre. Ele joga Ka6, e vem Ra8 mate. Promover a uma peça menor de propósito é raro, e quase sempre é por isso.
= Do outro lado do tabuleiro
Se é você quem está perdido, o afogamento é o seu amigo. Procure ficar **sem lances**. Se só resta uma peça sua se mexendo, ofereça-a com xeque: se ele a captura e o seu rei não tem casa, é empate.
!1
## fin2:0:0
= O que é material suficiente
Para dar mate no rei sozinho, você precisa dar xeque e ao mesmo tempo tirar todas as casas de fuga dele. Nem todo conjunto de peças consegue:

| Você tem, além do rei | Resultado |
| dama | ganha |
| torre | ganha |
| dois bispos | ganha |
| bispo e cavalo | ganha, mas é difícil |
| dois cavalos | não se força |
| um bispo só, ou um cavalo só | empate sempre |

Dama e torre ganham **sozinhas**, com a ajuda do rei. Uma **peça menor** (bispo ou cavalo) nunca ganha sozinha.
= Por que o bispo sozinho não dá mate
Um bispo só anda em casas de uma cor. Para o mate, o rei dele precisa estar sem saída nas duas cores, e o seu rei não dá conta do resto. **Não existe** posição de mate com rei e bispo contra rei, nem com o adversário ajudando. Com um cavalo é igual.
= Por que dois cavalos não forçam | 7k/5N2/5NK1/8/8/8/8/8 b - - 0 1 | -
Aqui está um mate com dois cavalos: ele existe. O problema é **chegar**. Um lance antes, o rei preto sempre tem outra casa para escolher. Só há mate se ele errar.

Por isso se diz que com dois cavalos **não se força** o mate.
= O valor do último peão | 8/8/2nk4/8/3P4/4K3/4B3/8 b - - 0 1 | draw
As brancas têm bispo e peão contra cavalo. As pretas jogam **Nxd4**: entregam o cavalo pelo peão. As brancas capturam, e sobram rei e bispo contra rei: **empate**.

- **Se você está melhor** com uma peça e um peão, proteja esse peão. Sem ele, a peça não ganha.
- **Se está pior**, o recurso clássico é este: **sacrifique a sua peça pelo último peão** dele.
## fin2:0:1
= O bispo só vê metade do tabuleiro | 8/8/4b3/3k4/8/3K4/8/3Q4 w - - 0 1 | win
O bispo de e6 anda nas casas **claras** e nunca sairá delas. Tudo o que estiver em casa escura está a salvo dele.

Daí o plano de quem tem a dama: **ande com o rei pelas casas da cor que o bispo não controla**. Contra bispo de casas claras, seu rei caminha pelas escuras e nunca leva xeque dele.
= O caminho mais rápido: o ataque duplo
**Ataque duplo** é um lance que ataca duas coisas de uma vez. Se uma delas é o rei, ele é obrigado a sair, e você captura a outra.

A dama faz isso muito bem, porque anda como torre e como bispo. Procure uma casa de onde ela dê **xeque** e, em outra direção, **ataque o bispo**. Confira só uma coisa: o bispo não pode capturar a dama nessa casa.
!1
= E quando o bispo está bem defendido
Se o bispo fica **perto do rei**, o ataque duplo não funciona: o rei sai do xeque e continua protegendo a peça. É assim que o defensor deve jogar.

Então volte ao plano lento: aproxime o rei pelas casas seguras, tire casas do rei dele com a dama e espere o bispo se afastar. A dama ganha sempre. Só leva mais lances.
## fin2:0:2
= Como o cavalo troca de cor | k7/8/8/4n3/8/8/8/K7 w - - 0 1 | -
O cavalo de e5 está em casa **escura**. As oito casas que ele ataca (d3, f3, c4, g4, c6, g6, d7 e f7) são todas **claras**. É sempre assim: o cavalo ataca casas da **cor oposta** à que ocupa.

Isso dá uma regra rápida: ficar **na mesma cor do cavalo** é seguro. Se ele está em casa clara, ataca as escuras. Fique nas claras.
= O perigo: o garfo | 7k/8/8/4n3/6Q1/3K4/8/8 w - - 0 1 | draw
O cavalo de e5 dá xeque no rei em d3 e ataca a dama em g4 ao mesmo tempo. Isso se chama **garfo**. O rei sai do xeque, e o cavalo leva a dama. A vitória vira empate.

Repare: rei e dama estavam os dois em casas **claras**, com o cavalo em casa escura. Antes de mexer o rei ou a dama, olhe **para onde o cavalo pode saltar** e se dali ele alcança os dois.
= O cavalo na borda | 7k/8/8/8/7n/8/8/K7 w - - 0 1 | -
No centro, o cavalo tem oito casas. Em h4, na borda, tem **quatro**: g6, f5, f3 e g2. No canto, só **duas**. Com poucas casas para fugir, é ali que ele costuma ser capturado.
= O plano
1. Aproxime o seu rei, sempre conferindo o garfo.
2. Use a dama para tirar casas do rei e do cavalo.
3. Se o cavalo se afasta do rei dele, procure o **ataque duplo**: xeque no rei e ataque ao cavalo no mesmo lance.
!1
## fin2:1:0
= Por que o rei muda de papel
No começo da partida, o rei se esconde porque há damas e muitas peças que podem dar mate. No **final**, com poucas peças, esse perigo quase some. E o rei passa a ser uma peça forte: ataca oito casas ao redor e não precisa de proteção.

A regra prática: **saíram as damas, leve o rei para o centro**. No centro, ele chega rápido aos dois lados do tabuleiro.
= Compare os reis primeiro | 8/pp4k1/8/3K4/8/8/PP6/8 w - - 0 1 | win
Os peões são iguais: dois para cada lado. Quem está melhor?

Olhe os reis. O branco está em **d5**, no centro e perto dos peões pretos. O preto está em g7, longe de tudo. As brancas ganham só por isso.

Em finais de peões, compare **a atividade dos reis antes de contar peões**.
= Peões são fracos por trás | 8/1p6/2p5/K7/2P5/1P6/8/7k w - - 0 1 | win
O peão captura para a **frente**, na diagonal. O preto de b7 protege c6, que está à frente dele. Mas ninguém protege b7: não há peão atrás.

Por isso o rei ataca peões **por trás** e **pelos lados**, onde eles não capturam. Aqui, o rei branco vai a b6 e ataca b7 e c6 ao mesmo tempo.
!1
= O que aconteceu
O rei branco não foi direto aos peões pela frente. Ele deu a volta e entrou pela **sétima fila**, por trás. O rei preto estava longe demais para defender. O material era igual, e o lugar dos reis decidiu.
## fin2:1:1
= Dois reis nunca se encostam | 8/8/4k3/8/4K3/8/8/8 w - - 0 1 | -
Um rei não pode entrar em casa atacada pelo outro. Com os reis em e4 e e6, as casas **d5, e5 e f5** são proibidas para os dois.

Quando eles ficam assim, na mesma coluna (ou fila) com **uma casa no meio**, estão em **oposição**.
= Quem está na vez perde | 8/8/4k3/8/4K3/8/8/8 b - - 0 1 | -
Mesma posição, com a vez das **pretas**. O rei preto não pode avançar. Ele precisa sair para o lado ou recuar. E, assim que sai, abre passagem: se vai a **d6**, o branco passa por **f5**, do outro lado.

Então a vantagem é de quem **não** precisa jogar. **Ter a oposição é ter o adversário na vez.** Aqui, a oposição é das brancas. Se a vez fosse das brancas, seria das pretas.
= Para que isso serve | 8/8/4k3/8/4K3/4P3/8/8 b - - 0 1 | win
Com um peão só, você ganha se o seu rei chega **à frente** dele e abre caminho. O outro rei tenta impedir ficando de frente.

Aqui as pretas estão na vez e precisam ceder. O rei branco avança pelo lado que ficou livre e abre o caminho para o peão. **Ele sai por um lado, você entra pelo outro.**
= Rei primeiro, peão depois | 8/8/4k3/8/4P3/4K3/8/8 w - - 0 1 | draw
O mesmo material, com o peão **na frente** do rei. Agora é empate: o rei preto fica no caminho e o branco não consegue passar.

Com o peão **atrás** do rei, você ainda tem outra vantagem: um lance de peão que não muda nada e **passa a vez** ao adversário. Chama-se **tempo de reserva**. Se a oposição não é sua, um lance de peão a devolve para você.
!1
= Se você defende
Faça o contrário: fique **de frente para o rei dele, com a vez dele**. Se conseguir isso sempre, o rei dele não passa, e o jogo empata.
## fin2:1:2
= O peão que promove no canto | 7k/8/8/7P/6K1/8/8/8 w - - 0 1 | draw
**Peão da torre** é o das colunas **a** e **h**, onde as torres começam. Ele promove no **canto** do tabuleiro, e isso muda tudo.

Com outros peões, você tira o rei adversário do caminho entrando pelo outro lado. Aqui só existe **um** lado: além da coluna h não há tabuleiro. O rei preto entra em h8 e ninguém o tira de lá.
= Por que ninguém o tira | 7k/7P/7K/8/8/8/8/8 b - - 0 1 | draw
Se o branco insiste, chega a esta posição. O peão está a um passo da promoção, e o rei preto não tem lance: g8 é atacada pelo peão, g7 é do rei branco, e o peão de h7 está protegido. Ele **não está em xeque**. É **afogamento**: empate.

Ou seja, ou ele vai e volta entre g8 e h8, ou se afoga. Os dois dão empate.
!1
= Como ganhar mesmo assim | 8/6K1/8/7P/3k4/8/8/8 w - - 0 1 | win
Chegue **antes** dele à casa ao lado do canto. Para o peão de **h**, são **g7 ou g8**. Para o de **a**, são **b7 ou b8**. Dali o seu rei fecha a entrada, e o peão sobe sozinho.

A outra chance é o rei dele estar **longe demais** para alcançar o peão. Conte: quantos lances faltam ao peão e quantos ao rei?
!2
= Na sua partida
Antes de trocar as últimas peças e ficar com um peão de a ou de h, faça a pergunta: **o rei dele alcança o canto de promoção?** Se alcança, não troque: é empate. Se é você quem está perdendo, corra para o canto.
## fin3:0:0
= Relembrando
**Oposição** é quando os reis estão de frente, com uma casa no meio, e a vez é do **outro**. Quem está na vez precisa ceder passagem.

Só que os reis raramente começam tão perto. A boa notícia: dá para saber de longe quem vai ter a oposição quando eles se encontrarem.
= Oposição distante | 8/4k3/8/8/8/4K3/8/8 b - - 0 1 | -
Reis em e3 e e7, na mesma coluna. Entre eles há **três** casas: e4, e5 e e6. A vez é das pretas.

A regra: se o número de casas entre os reis é **ímpar** (uma, três ou cinco) e a vez é do adversário, **a oposição é sua**. Com três ou cinco casas, ela se chama **distante**. Aqui, é das brancas.
= Como ela vira a oposição direta
Veja as respostas das brancas na posição anterior:

- O preto se aproxima, **Ke6**: você joga **Ke4**. De frente, uma casa no meio, vez dele.
- O preto vai para o lado, **Kd6**: você joga **Kd4**. De frente outra vez.
- O preto anda na mesma fila, **Kd7**: você joga **Kd3**. Continuam três casas no meio.

Em todo caso, a cada lance dele existe um seu que mantém o número ímpar. É para isso que a oposição distante serve: **chegar com a oposição direta**.
= Oposição diagonal | 8/8/8/4k3/8/2K5/8/8 b - - 0 1 | -
Reis em c3 e e5, na mesma **diagonal**, com uma casa no meio (d4). Isso também é oposição, e vale para quem não está na vez.

Ela costuma virar direta: se o preto joga Kd5, você responde **Kd3**, de frente.
!1
## fin3:0:1
= O que o rei precisa conquistar | 8/4k3/8/8/4P3/8/4K3/8 w - - 0 1 | -
Um peão sozinho não promove se o rei adversário fica na frente dele. O trabalho do seu rei é **tomar conta das casas por onde o peão vai passar**.

Em vez de calcular lance por lance, existe um atalho: algumas casas, se o seu rei as ocupa, **garantem** a promoção. São as **casas-chave**.
= Onde ficam as casas-chave | 4k3/8/4K3/8/4P3/8/8/8 w - - 0 1 | win
Para um peão na **segunda, terceira ou quarta fila**: vá **duas filas à frente** dele e pegue três casas, a da mesma coluna e as duas vizinhas.

Peão em **e4**: duas filas à frente é a sexta. As casas-chave são **d6, e6 e f6**. O rei branco no tabuleiro está em e6, uma delas.

Mais dois exemplos: peão em **c3**, casas **b5, c5 e d5**. Peão em **b2**, casas **a4, b4 e c4**.
= Não importa de quem é a vez | 4k3/8/4K3/8/4P3/8/8/8 b - - 0 1 | win
É isto que torna as casas-chave tão úteis. Na posição do tabuleiro, as brancas ganham jogando primeiro **ou** depois. A oposição já não importa.

- Vez das **pretas**: o rei cede para um lado, e o branco avança pelo outro.
- Vez das **brancas**: elas gastam um lance de peão, e volta a ser a vez das pretas.
= Quando o peão já andou mais
Com o peão na **quinta ou na sexta**, também valem as três casas **logo à frente** dele. Peão em d5: c7, d7, e7 e também c6, d6, e6.

Uma versão fácil de lembrar: **rei na sexta fila, à frente do peão, ganha sempre**. A única exceção é o **peão da torre** (a e h), por causa do canto.
!1
## fin3:0:2
= O problema do rei: um lugar de cada vez | 8/5p1p/2k3p1/P7/2K5/6P1/5P1P/8 w - - 0 1 | win
De um lado, três peões contra três. Do outro, o branco tem um peão sozinho em **a5**. Nenhum peão preto pode pará-lo: ele é um **peão passado**. E está **distante** dos demais.

O rei preto tem um dilema. Se não for buscar o peão de a, ele vira dama. Se for, abandona os três peões do outro lado.
= A isca
A ideia não é promover o peão de a. É usá-lo como **isca**:

1. O peão avança, e o rei preto **precisa** ir atrás.
2. Enquanto ele come a isca, o seu rei corre para o **outro lado**.
3. Lá, sem ninguém para defender, seu rei come os peões, como uma **raposa no galinheiro**.

Você troca um peão por **tempo**: os lances que o rei dele gasta indo e voltando.
= A conta antes de largar a isca
Compare duas viagens:

- **A dele:** quantos lances para chegar à isca, capturar e **voltar** até os outros peões?
- **A sua:** quantos lances para chegar aos peões dele?

Se você chega **antes de ele voltar**, solte a isca. Se não, aproxime o rei primeiro.
!1
= E se ele ignorar a isca?
Então ela **promove**. É por isso que o rei dele é obrigado a ir. Quanto mais longe o peão passado estiver dos outros, mais longa a viagem, e mais forte a isca.
## fin3:0:3
= Um peão trava dois | 8/1p5k/p7/P7/8/8/8/7K b - - 0 1 | -
As pretas têm dois peões, em **a6** e **b7**. As brancas têm um, em **a5**. Veja por que nenhum dos dois pretos consegue andar:

- **a6** está bloqueado: o peão branco está bem na frente dele.
- **b7 anda uma casa**, para b6: o branco captura, axb6.
- **b7 anda duas**, para b5: o branco captura do mesmo jeito, com a regra **en passant**.

Um peão seu está segurando dois dele. O nome em inglês é *deep freeze*, congelamento.
= A captura en passant
Quando um peão sai da casa inicial andando **duas** casas e para **ao lado** do seu, você pode capturá-lo **como se ele tivesse andado uma só**. Vale apenas no lance seguinte.

Aqui: preto joga b5, ao lado do seu peão de a5. Você joga axb6: seu peão vai a b6, e o preto de b5 sai do tabuleiro. É essa regra que faz o congelamento funcionar.
= Reconhecer a estrutura | 8/6pk/7p/8/7P/8/8/7K w - - 0 1 | -
O desenho é sempre este: um peão preto na **sexta** fila, outro na **sétima**, na coluna ao lado. Seu peão precisa chegar à **quinta**, na mesma coluna do que está na sexta.

No tabuleiro, pretos em h6 e g7. As brancas jogam **h5** e congelam os dois: h5 bate de frente com h6 e vigia g6.
= Tudo depende de quem joga
Se a vez é **sua**, congele. Se a vez é **dele**, ele escapa mexendo um dos dois antes. Com a6 e b7 contra a4, as pretas jogam **a5** (bate de frente primeiro) ou **b5** (oferece a troca), e o congelamento não acontece.

O que se ganha: no resto do tabuleiro, você joga como se tivesse **um peão a mais**.
!1
## fin3:1:0
= O objetivo é o empate
Você tem só um bispo, e ele tem um peão querendo virar dama. Bispo sozinho não dá mate, então você não vai ganhar. O que você quer é **impedir a promoção**.

E tem um recurso definitivo: **entregar o bispo pelo peão**. Sobram rei contra rei, e isso é empate, porque ninguém tem material para o mate.
= Uma casa do caminho basta | 8/8/8/8/7B/4pk2/8/K7 w - - 0 1 | draw
O peão preto precisa passar por **e2** e **e1**. O bispo em h4 controla **e1**, pela diagonal h4, g3, f2, e1.

Se o peão chegar a e1, o bispo o captura. Então o bispo segura o peão **de longe**, do outro lado do tabuleiro, desde que controle **uma casa à frente dele**.
= O que pode dar errado
O rei adversário tem duas armas:

- **Tapar a diagonal**, colocando-se no meio dela.
- **Atacar o bispo**, para tirá-lo da diagonal.

Se ele ataca, o bispo anda **na mesma diagonal** e continua vigiando. Para isso precisa de casas livres. Por isso escolha a **diagonal mais longa**: quanto mais casas, mais lugares para fugir do rei sem largar o peão.
!1
## fin3:1:1
= A diferença entre bispo e cavalo
O bispo vigia o peão de longe. O cavalo anda em saltos curtos: para cruzar o tabuleiro, precisa de vários lances. Ele é **lento de um lado a outro**.

Então a pergunta é de distância: ele consegue **pisar em uma casa do caminho do peão** a tempo?
= Na frente do peão | 8/8/8/8/2k5/3p4/8/3N1K2 b - - 0 1 | draw
O cavalo em d1 está na casa de promoção, e o peão não passa. Se o rei preto o ataca, ele salta para uma casa de onde possa voltar.

Como empate basta, ele também pode se **entregar pelo peão**: sobra rei contra rei.
= O garfo salva quem está atrasado | 8/8/8/8/1N6/8/1kp4K/8 b - - 0 1 | draw
O peão vai promover: c1=Q. Parece perdido. Mas o cavalo joga **Nd3+**: dá xeque no rei de b2 e ataca a dama de c1 ao mesmo tempo. É um **garfo**. O rei sai, e a dama cai.

Quando o cavalo está um lance atrasado, procure um **xeque**. O adversário precisa responder a ele, e você **ganha o tempo** que faltava.
= O pior peão para o cavalo
É o **peão da torre**, das colunas a e h. Perto da borda, o cavalo perde metade dos saltos: falta tabuleiro de um lado. Contra peão da torre na **sétima** fila, ele costuma perder. Na **sexta**, ainda segura se alcança a casa da frente ou uma casa de garfo.
!1
## fin3:1:2
= A torre sozinha não ganha | 7K/8/8/8/8/1k6/2p5/7R w - - 0 1 | draw
A torre está em h1 e controla a primeira fila, então o peão não promove de graça. Mas o rei preto vai a b2, apoia o peão, e a torre só pode **se trocar** por ele. O rei branco, em h8, está longe demais.

Resultado: **empate**. Peão na sétima com o rei ao lado e o rei da torre longe quase sempre acaba assim.
= Quem decide é o rei da torre | 8/8/8/3K4/8/1kp5/8/7R w - - 0 1 | win
Mesma ideia, com o rei branco em d5. Ele chega a tempo de **atacar o peão junto com a torre**. São dois atacantes contra um defensor, e o peão cai.

A regra: **torre contra peão depende da distância do rei da torre**. Perto, ganha. Longe, empata.

Para saber, conte: quantos lances seu rei precisa para encostar no peão ou na casa de promoção? E quantos o peão precisa para promover?
!1
= Cortar o rei dele | 8/8/4k3/7R/4p3/8/8/K7 b - - 0 1 | win
Aqui o rei branco está longe, e mesmo assim as brancas ganham. A torre em h5 fecha a **quinta fila**. O rei preto está em e6 e **não consegue descer** para ajudar o peão. Isso se chama **cortar o rei**.

E se o peão corre sozinho? A torre vai para trás dele e o captura. Sem o rei, o peão não se sustenta. Por isso, com o rei dele ainda do lado de lá, o primeiro lance da torre é cortá-lo em uma fila.
= Se você tem o peão
Faça o contrário: mantenha o rei **ao lado do peão** e use o corpo dele para **barrar a chegada** do rei adversário. Ganhar um lance de atraso costuma bastar para o empate.
## fin4:0:0
= O que já se sabe
Com rei e peão contra rei, você ganha se o seu rei conquista uma **casa-chave** (duas filas à frente do peão, na mesma coluna ou nas vizinhas). O outro lado tenta impedir com a **oposição**: ficar de frente, com a vez de quem ataca.

Esta lição é sobre o lance que decide essa disputa, dos dois lados.
= Quem defende recua reto | 8/3k4/3P4/3K4/8/8/8/8 b - - 0 1 | draw
O rei preto está em d7, na frente do peão, e precisa recuar. Há três casas: c8, d8 e e8. Só uma empata.

- **Kd8!** Se o branco vai a c6, você responde Kc8. Se vai a e6, responde Ke8. De frente nos dois casos.
- **Kc8?** O branco joga Kc6 e toma a oposição. Depois de Kd8, o peão avança a d7, e você perde.
- **Ke8?** O mesmo, do outro lado, com Ke6.

**Recue reto, na coluna do peão.** É a única casa de onde se responde aos dois lados. Vale também com o peão mais atrás: peão em e4 e rei em e6, o recuo é para e7.
= O teste da sétima | 3k4/8/3KP3/8/8/8/8/8 w - - 0 1 | draw
Perto do fim, um detalhe decide: o peão chega à sétima fila **dando xeque ou não**?

- **Com xeque**, é empate. No tabuleiro: e7+ Ke8. O rei preto fica na frente do peão. Se o branco o protege com Ke6, o preto está sem lance: afogado.
- **Sem xeque**, ganha. Se fosse a vez das pretas, elas teriam de jogar Ke8, viria e7 **sem** xeque, e o rei preto seria obrigado a sair da frente.
= Quem ataca escolhe a casa
Para quem tem o peão, a pergunta antes de cada lance de rei é: **se eu for para lá, ele consegue ficar de frente?** Se consegue, procure outra casa. Se não consegue, você tomou a oposição.
!1
## fin4:0:1
= Trocar é escolher outro final
Você tem torre e peão contra torre. Se trocar as torres, sobra **rei e peão contra rei**. Esse final pode ser ganho ou empate, e **não dá para voltar atrás**.

Então, antes de trocar, imagine o tabuleiro **já sem as torres**. A pergunta é uma só: *esse final de rei e peão está ganho?*
= As três perguntas
Você já sabe respondê-las pelas lições anteriores:

1. **Meu rei fica à frente do peão?** Se fica atrás, em geral é empate.
2. **De quem é a vez depois da troca?** É ela que diz quem tem a oposição.
3. **É peão da torre (a ou h)?** Se for e o rei dele alcança o canto, é empate.
= A captura tira o rei do lugar | 8/8/3rk3/8/3R4/4K3/4P3/8 w - - 0 1 | win
As brancas podem trocar com **Rxd6+**. O rei preto precisa retomar, e para isso vai de e6 a **d6**: sai da frente do peão de e.

É um detalhe que você pode **forçar**: quem captura de volta vai para a casa que você escolheu.

Faça o teste: depois da troca, o rei branco chega à frente do peão? Chega, por f4. O peão em e2 ainda tem lances de reserva? Tem. É peão da torre? Não. **Pode trocar.**
!1
= Do outro lado
Se você defende, com torre contra torre e peão, faça as mesmas perguntas. **Ofereça a troca quando o final de rei e peão for empate**, e fuja dela quando for perdido.
## fin4:0:2
= Peões dobrados
**Dobrados** são dois peões seus na mesma coluna. No meio-jogo, são um defeito: um não protege o outro. Contra um rei sozinho, viram uma qualidade.
= Com um peão só, empataria | 8/4k3/8/4K3/4P3/8/8/8 w - - 0 1 | draw
Reis de frente, em e5 e e7, com a vez das **brancas**. Quem está na vez cede. E o peão em e4 não tem lance: o próprio rei está na frente dele. O preto segura o empate.

O que falta às brancas é um lance qualquer que **não mude nada** e passe a vez.
= O peão de trás passa a vez | 8/4k3/8/4K3/4P3/8/4P3/8 w - - 0 1 | win
A mesma posição, com mais um peão em e2. Agora existe esse lance: **e3**. Os reis continuam de frente, e a vez é das **pretas**. Elas cedem, e o rei branco entra.

O peão de trás guarda um **tempo de reserva**. Ele é a garantia de que a oposição será sua. Por isso dobrados contra rei **ganham quase sempre**.
!1
= Dois cuidados
- **Guarde o tempo.** Use o peão de trás só quando ter a vez for ruim, com os reis de frente. Gasto antes, ele não volta.
- **Coluna da torre não conta.** Dois peões na coluna a ou h continuam **empatando** se o rei dele está no canto: não há por onde tirá-lo.
## fin4:0:3
= Outro jeito de empatar contra o peão da torre
O empate conhecido é entrar com o rei no **canto**. Mas e se o rei atacante chegou primeiro? Ainda há saída, e ela é curiosa: você afoga **o lado que está ganhando**.
= O rei preso atrás da parede | 8/5k1K/7P/8/8/8/8/8 w - - 0 1 | draw
O rei branco está em h7, **na frente do próprio peão** de h6. O rei preto, em f7, tira dele g6, g7 e g8. O branco só pode ir a h8.

Enquanto o preto fica por ali, o rei branco **não sai da coluna h**. E o peão não anda, porque o rei está na frente.
= Como termina
O branco joga Kh8, e o preto Kf8. O rei branco só pode voltar a h7, e o preto volta a f7. Ninguém progride.

Se o branco avança o peão com o rei em h8, chega a h7, e o preto joga **Kf7**. Agora o rei branco não tem casa, e o peão também não anda. **As brancas estão afogadas.** Empate.
= As casas de quem defende
Contra o peão de **h**, seu rei alterna entre **f7 e f8**. Contra o de **a**, entre **c7 e c8**, que é o mesmo desenho espelhado.

Fique sempre a **uma casa de distância** dele, sem deixar que saia da borda. Se ele sair por outro caminho, corra para o canto: aí vale o empate normal.
!1
## fin4:0:4
= Peão correndo, rei atrás
Um peão disparou para promover, e o seu rei quer alcançá-lo. Em vez de contar "eu ando, ele anda", use um desenho: o **quadrado do peão**.
= Desenhar o quadrado | 8/8/8/8/P4k2/8/8/7K b - - 0 1 | draw
O peão está em **a4**. Conte as casas dele até a oitava fila, incluindo as duas pontas: a4, a5, a6, a7, a8. São **cinco**. Agora conte cinco colunas para o lado do rei: a, b, c, d, e.

O quadrado vai de a4 até **e8**. A regra:

- Rei **dentro** do quadrado, ou que **entra nele no seu lance**: alcança o peão.
- Rei **fora**: não alcança.

No tabuleiro, o rei está em f4, uma coluna fora. Mas é a vez dele: joga **Ke5**, entra, e alcança.
= Outro exemplo
Peão em **d4**, rei do lado direito. De d4 a d8 são cinco casas. Cinco colunas a partir de d: d, e, f, g, **h**. O quadrado chega à coluna h.

A cada passo do peão, o quadrado **encolhe**. Se o rei anda em **diagonal**, continua dentro.
= Duas armadilhas | 7k/8/8/8/8/8/7P/K7 w - - 0 1 | -
- **Peão na casa inicial.** Ele pode andar duas casas. Então desenhe o quadrado como se ele já estivesse na **terceira** fila. Peão em h2: conte a partir de **h3**.
- **Obstáculo.** A regra supõe que o rei corre livre pela diagonal. Se há um peão no caminho, ele precisa desviar, perde um tempo e não chega.
!1
## fin4:0:5
= De onde vem um peão passado | 8/1p3k2/8/8/PP6/5K2/8/8 w - - 0 1 | win
**Maioria** é ter mais peões que o adversário em um lado do tabuleiro. No exemplo, na ala da dama, são dois brancos (a e b) contra um preto (b).

De uma maioria sempre dá para criar um **peão passado**: um que nenhum peão adversário pode mais parar.
= O candidato avança primeiro
**Candidato** é o peão que **não tem adversário na coluna dele**. Aqui é o de **a**: não há peão preto na coluna a. O de b tem o de b7 pela frente.

A regra: **avance primeiro o candidato**, com os outros apoiando. Se você começasse por b5, o preto responderia b6, e os dois ficariam travados.
= Por que distante é melhor
O rei dele precisa **ir até** o peão passado para pará-lo. Quanto mais longe dos outros peões, mais lances ele gasta, e mais tempo o seu rei tem do outro lado. É distância virando tempo.

E nem precisa entregar o peão. Só a **ameaça** de ele correr já prende o rei adversário.
!1
## fin4:1:0
= Bispo e peão a mais: ganho?
Quase sempre. A exceção é famosa: o **peão da torre** (coluna a ou h) com o **bispo da cor errada**.
= A cor da casa de promoção | 7k/8/6K1/7P/8/3B4/8/8 w - - 0 1 | draw
O peão de h promove em **h8**, que é uma casa **escura**. O bispo no tabuleiro anda nas **claras**: nunca vai controlar h8.

O rei preto se instala no canto. Para tirá-lo, seria preciso dar xeque em h8, e o bispo não alcança essa cor. O rei preto vai de h8 a g8 e volta. Se o branco aperta demais, ele fica sem lances: afogado. **Empate com bispo e peão a mais.**
= Qual bispo é o certo
O que controla a casa em que o peão promove. Decore duas casas:

- **h8 é escura:** com peão de **h**, o bispo certo é o de casas **escuras**.
- **a8 é clara:** com peão de **a**, o certo é o de casas **claras**.
!1
!2
= Usar na sua partida
- **Atacando:** antes das trocas, guarde o bispo certo, ou um peão que não seja da torre.
- **Defendendo:** se ele tem o bispo errado e um peão da torre, dê o que for preciso para eliminar **os outros peões** e leve o rei ao **canto**. Até uma peça inteira vale o empate.
## fin4:1:1
= O cavalo não tem cor errada, mas tem outro defeito
O cavalo alcança casas das duas cores, então consegue controlar o canto. O problema aparece quando ele precisa **ficar parado protegendo o peão**.
= Peão na sétima: empate | 8/6kP/8/6N1/4K3/8/8/8 w - - 0 1 | draw
O peão está em h7, e só o cavalo de g5 o protege. O rei preto alterna entre g7 e h8.

- Se o cavalo **sai**, o rei preto captura o peão.
- Se o rei branco **se aproxima** para ajudar, tira as casas do rei preto. Com ele em h8, sem xeque e sem lance: **afogado**.

Não há como progredir. Faltava um passo para a dama, e é empate.
= Peão na sexta: ganha | 7k/8/7P/8/5KN1/8/8/8 w - - 0 1 | win
A mesma ideia, com o peão uma fila atrás. A casa **h7** está livre, então o rei preto ainda tem para onde andar quando o rei branco chega. **Não há afogamento**, e o branco tem tempo de organizar as peças.

A lição: **espere com o peão na sexta**. Só avance à sétima com o seu rei já no lugar e com o avanço ganhando de verdade.
!1
!2
## fin4:1:2
= O que são cores opostas | 8/8/3bk3/3P4/4K3/5B2/8/8 b - - 0 1 | draw
Cada lado tem um bispo, e eles andam em **cores diferentes**: o branco nas claras, o preto nas escuras. Eles nunca se encontram, nunca se trocam e nunca disputam a mesma casa.

Isso favorece quem está **pior**. O que o seu bispo controla, o dele não consegue disputar.
= O bloqueio
O plano de defesa tem uma linha: **rei à frente do peão, em casa da cor que o bispo dele não vê**.

Se ele tem bispo de casas **claras**, seu rei bloqueia em casa **escura**. Nenhum xeque de bispo o alcança, e ele não sai mais. Enquanto isso, seu bispo passeia, só esperando. É empate mesmo com um peão a menos, e às vezes com dois.
!1
= Com mais peças, tudo muda
Se ainda há **damas ou torres**, bispos de cores opostas ajudam quem **ataca**. O bispo atacante bate em casas que o bispo defensor não consegue proteger: é como atacar com uma peça a mais naquela cor.

Conclusão prática:

- **Um peão a mais?** Mantenha outras peças no tabuleiro.
- **Um peão a menos?** Troque tudo, menos os bispos.
## fin4:2:0
= O final que você quer alcançar | 6K1/4k1P1/8/8/8/8/7r/5R2 w - - 0 1 | win
Torre e peão contra torre. Seu peão está na **sétima**, a um passo da dama. Seu rei está **na casa de promoção**, na frente do peão. E o rei dele está **cortado**: a torre branca na coluna f não o deixa chegar perto de g8.

Essa é a **posição de Lucena**, e ela está sempre ganha, desde que o rei dele esteja longe da frente do peão.
= O problema
Para promover, o seu rei precisa **sair da frente** do peão. Mas, quando ele sai, a torre preta começa a dar **xeques** por trás, um depois do outro. Sem abrigo, ele volta para onde estava.

A solução é construir um abrigo. O nome dela é **ponte**.
= A ponte, em três passos
1. Leve a sua torre à **quarta fila**. Aqui, Rf4.
2. Saia com o rei e **desça** em direção à quinta fila, sempre perto do peão. Os xeques vêm, e você continua descendo.
3. Quando o rei chega à **quinta fila**, a torre, que está na quarta, **se põe na frente do xeque**. Protegida pelo rei, ela bloqueia. Acabaram os xeques, e o peão promove.

Por que a quarta? Porque a torre precisa estar **uma fila abaixo** da casa em que o rei termina, vizinha dele. Na terceira, ficaria longe. Na quinta, atrapalharia o caminho.
= Um xeque de preparação
Se o rei dele está perto, dê antes um **xeque pela coluna ao lado** (Re4+ no exemplo). Ele se afasta mais uma coluna, e o seu rei ganha a casa de saída.
!1
## fin4:2:1
= O empate que todo mundo precisa saber | 4k3/R7/1r6/3KP3/8/8/8/8 w - - 0 1 | draw
Torre contra torre e peão, e você tem a torre sozinha. Se o seu rei está **na frente do peão**, dá para empatar com um método de duas etapas, a **posição de Philidor**.
= Etapa 1: a torre na sexta fila
O peão está em e5, e o rei branco em d5 quer ir a **d6 ou e6** para apoiar o avanço. A torre preta em **b6** fecha a sexta fila inteira, e ele não passa.

Enquanto o peão não anda, você só move a torre **de um lado para o outro na sexta**. O branco não tem como progredir sem avançar o peão.
= Etapa 2: o peão pisou na sexta, a torre desce
Quando o peão avança a **e6**, ele ocupa a casa que serviria de **abrigo** ao rei branco. Agora leve a torre para a **primeira fila** e dê **xeques por trás**.

O rei branco tentaria se esconder na frente do próprio peão, mas a casa e6 está ocupada **por ele**. Sem abrigo, os xeques não acabam. **Empate.**

O erro clássico é descer cedo demais: com o peão ainda na quinta, o rei vai a e6 e se esconde.
!1
= Defesa passiva: a torre na última fila | 3r2k1/8/6K1/1R4P1/8/8/8/8 w - - 0 1 | draw
E se você perdeu a sexta fila? Resta deixar a torre na **oitava**, ao lado do rei, só vigiando.

Funciona contra peão do **cavalo** (b, g) e da **torre** (a, h). Para furar essa defesa, a torre branca precisa atacar pelos **dois lados** do peão, e nesses casos falta tabuleiro de um deles.

Contra peões **centrais e do bispo** (c, d, e, f), há espaço dos dois lados, e a defesa passiva **perde**.
!2
## fin4:2:2
= A torre como parede | 1r6/8/5k2/8/1P6/1K6/8/4R3 w - - 0 1 | win
A torre branca em e1 fecha a **coluna e**. O rei preto está em f6 e não consegue chegar ao peão de b: para isso teria de atravessar a parede. Isso é **cortar o rei**.

Sem o rei na defesa, sobra só a torre preta contra rei e peão. É isso que leva à **posição de Lucena**, que você já sabe ganhar.
= Quanto mais longe, melhor
Conte as **colunas** entre o rei cortado e o peão. Aqui: o peão está em b, a parede em e. Há duas colunas no meio, c e d.

Quanto **mais** colunas, mais fácil para quem ataca. Com o rei bem perto, o defensor ainda segura.
= A defesa: xeques de frente
A torre preta fica **na frente** do peão, de longe, e dá xeques cada vez que o rei branco sobe. Funciona porque ela está **distante**: o rei não a ataca.

A resposta é **subir com o rei em direção à torre**. A cada xeque, ele ganha uma fila. Quando chega perto, a torre fica sem espaço: ou é atacada, ou para de dar xeque. Aí o peão anda.
!1
## fin4:2:3
= Dama contra peão: conte os passos | 8/8/8/8/8/2pk4/8/K6Q w - - 0 1 | win
Os dois lados correram, e você promoveu primeiro. O peão dele está em c3, a **dois passos** da promoção, e o rei preto o apoia. A dama ganha?

Com o peão a dois passos, na **sexta fila dele**, sim: **em qualquer coluna**. Falta a ele um tempo para montar as defesas que empatam.
= O plano mais simples: bloquear | 8/8/8/8/8/3k4/2p5/K1Q5 b - - 0 1 | win
Ponha a dama **na casa à frente do peão**. No tabuleiro, ela está em c1. O peão não anda mais, e você tem todo o tempo para **trazer o rei** e capturá-lo.

Muitas vezes a dama não chega direto. Dê um ou dois **xeques** para se aproximar: ele responde, e você ganha os lances que faltam.
= O que evitar
Lances sem objetivo. Cada um deixa o peão dar mais um passo. Na **sétima**, a um passo da promoção, algumas colunas passam a empatar. É o assunto da próxima lição.
!1
## fin4:2:4
= Um passo a mais muda tudo | 8/8/8/8/1Q6/8/3pk3/7K w - - 0 1 | win
O peão preto está em d2, a **um passo** da promoção, com o rei ao lado. A dama não consegue mais chegar à frente dele de graça. Se ela para de dar xeque, ele promove.

O seu rei está longe. Como trazê-lo sem perder tempo?
= A escada da dama | 8/8/8/8/8/4Q3/3p4/3k3K w - - 0 1 | win
Dê xeques até o rei preto ser obrigado a entrar **na frente do próprio peão**. No tabuleiro, ele está em d1, e o peão em d2 não pode promover: o rei dele está no caminho.

Neste instante não há ameaça, e você tem **um lance livre**. Aproxime o rei. Ele sai da frente, você recomeça os xeques, e ele volta. A cada ciclo, seu rei anda uma casa.

Funciona contra peões de **b, d, e e g**.
!1
= Empate nas colunas a e h | 8/8/8/8/1K6/1Q6/p7/k7 w - - 0 1 | -
Com peão da torre, entrar na frente do peão leva o rei ao **canto**. Ali ele não tem casas. Se você usa o lance livre para aproximar o rei, ele fica **sem lances e sem xeque**: afogado.

Você nunca consegue o lance livre. Se o seu rei está longe, é **empate**.
= Empate nas colunas c e f
Aqui o rei preto usa outro truque. Em vez de proteger o peão, vai para o **canto** e o **oferece**. Se a dama o captura, o rei fica sem lances: afogado.
!2
= Resumo para decorar
Com o seu rei longe e o peão na sétima:

- **b, d, e, g:** a dama **ganha**.
- **a, c, f, h:** **empate**.

Se é você quem defende e pode escolher que peão guardar, prefira a, c, f ou h.
## fin5:0:0
= Dois peões sadios quase sempre ganham
Com um peão só, tudo depende da oposição. Com **dois** contra um rei sozinho, ele não consegue cuidar dos dois. Falta entender como eles se defendem.
= Peões ligados | 8/8/8/2Pk4/3P4/8/8/K7 b - - 0 1 | win
**Ligados** são peões em colunas vizinhas. O de d4 protege o de c5. O rei preto ataca d4. Se ele capturar, **sai de perto do outro**, e o de c5 corre para promover.

Então ele não pode capturar nenhum. Seus peões se seguram sozinhos enquanto o seu rei chega.
= Peões separados | 8/2k5/8/1P1P4/8/8/8/K7 b - - 0 1 | win
Aqui há uma coluna no meio, a c. Eles não se protegem diretamente, mas se defendem **à distância**: se o rei ataca um, **o outro avança**.

O rei pode capturar o primeiro. Só que perde tempo e fica fora do **quadrado** do segundo: não o alcança mais.

Com os dois separados já na **sexta** fila, eles ganham até sem a ajuda do rei.
= A exceção
Dois peões na **mesma coluna da torre** (a ou h). O rei no canto continua segurando, porque não há como tirá-lo dali.
!1
## fin5:0:1
= Peões travados, e um golpe | 8/ppp5/8/PPP5/8/8/8/K5k1 w - - 0 1 | win
Três contra três, frente a frente. Parece que nada acontece. Mas os brancos estão na **quinta** fila, perto de promover, e o rei preto está longe.

**Ruptura** é sacrificar peões para abrir uma coluna e deixar um deles passar. Dois se entregam, e o terceiro vira dama.
= O do meio primeiro
O lance é **b6!** O peão do meio ataca os dois lados ao mesmo tempo, então o preto é obrigado a capturar:

- **Se axb6** (o de a captura): vem **c6!** bxc6, e a **coluna a** ficou aberta. O peão de a passa.
- **Se cxb6** (o de c captura): vem **a6!** bxa6, e a **coluna c** ficou aberta. O peão de c passa.

Repare no padrão: depois da primeira captura, sacrifique o peão **do lado oposto** ao da coluna que se abriu.
= Conte antes de romper
A ruptura entrega dois peões. Se falhar, você perde. Confira:

1. O rei dele está **dentro do quadrado** do peão que vai passar? Então não rompa: ele alcança.
2. As trocas criam um peão passado **para ele**? Quem promove primeiro, e quem promove com **xeque**?

Daí sai a melhor defesa contra a ruptura: manter **o rei perto dos peões**.
!1
## fin5:0:2
= Ganhar se a vez fosse dele | 2k5/8/p1P5/P2K4/8/8/8/8 w - - 0 1 | win
Há posições em que **quem joga piora**. Isso se chama **zugzwang**. Aqui, se a vez fosse das pretas, o rei teria de ceder, e o branco entraria. Mas a vez é das **brancas**, e não há lance de peão para gastar.

A solução é voltar à **mesma posição** com a vez trocada.
= O triângulo
Para ir de uma casa a outra vizinha, o rei leva **um** lance. Mas ele pode ir por um caminho de **dois**. Fechando a volta, faz três lances em vez de dois: percorre os **três lados de um triângulo** e chega onde estava.

No tabuleiro: Kc4, depois Kd4, depois Kd5. Três lances, e o rei branco está de novo em d5.
= Por que ele não faz o mesmo
Enquanto isso, o rei preto precisa ficar de olho no peão de c6 e tem só **duas** casas para alternar, c8 e d8. Com duas casas, ele vai e volta: depois de três lances, está na casa **errada**.

A triangulação só funciona quando **você tem mais casas** do que ele. Espaço é o que permite perder um tempo.
= Quem não consegue triangular
O **cavalo**. A cada lance ele muda de cor, então só volta à mesma casa em número **par** de lances. Ele nunca perde um tempo sozinho.
!1
## fin5:0:3
= Peões travados e um alvo | 8/6k1/8/1p3K2/1P6/8/8/8 w - - 0 1 | win
O branco em b4 e o preto em b5 estão **bloqueados**. Nenhum anda. Ganha quem capturar o do outro: o **alvo** é b5.

O rei branco precisa chegar até ele, e o preto vai tentar barrar o caminho.
= Dar a volta
**Flanquear** é passar **pelo lado** do rei adversário, avançando em diagonal, em vez de ficar de frente para ele.

Você abre mão da oposição, e em troca ganha **uma fila de avanço**. Vale a pena quando essa fila o deixa ao lado do alvo, ou além dele.
= O corpo do rei fecha a passagem
Na posição do tabuleiro, o caminho direto seria pela quinta fila. Mas **Ke6** é melhor: subindo antes, o rei branco fica **entre** o rei preto e o peão. O preto não consegue mais passar para defender b5.

É a mesma distância até o alvo, e ainda atrapalha o outro. Reis andam na diagonal tão rápido quanto em linha reta.
= Onde o rei precisa chegar
Atacar pela frente não resolve: o preto se defende de frente. O rei ganha o peão quando chega **à fila dele, ou além dela, pelo lado**. De b5, isso quer dizer c5, c6, a6 e casas próximas.
!1
## fin5:1:0
= Por que dois ligados são tão fortes | 8/8/8/4PP2/8/8/8/K6k w - - 0 1 | win
**Lado a lado**, em e5 e f5, os peões controlam quatro casas à frente: d6, e6, f6 e g6. O rei adversário não consegue se colocar na frente deles com segurança.

Se um avança demais, essa barreira se quebra: a casa à frente do outro fica livre para o **bloqueio**. Por isso eles andam **juntos**, nunca com mais de uma fila de diferença.
= O papel do rei e da torre | 8/6k1/8/4KPP1/5R2/r7/8/8 w - - 0 1 | win
O **rei** vai ao lado dos peões. Ele os protege e serve de abrigo contra os xeques da torre preta.

A **torre** quer ser ativa, e a melhor casa dela é na **sétima fila**: dali prende o rei preto na oitava. Com o rei preso e os peões chegando à sexta, aparecem ameaças de **mate**, além da promoção.
= O que ele vai tentar
- **Bloquear** os peões, pondo o rei e a torre nas casas à frente deles.
- Dar **xeques** sem parar no seu rei.
- Conseguir **um peão** de volta. Com um só, pode cair na defesa de Philidor, que empata.

**Trocar as torres**, por outro lado, é bom para você: dois peões ligados ganham do rei sozinho com facilidade.
!1
## fin5:1:1
= O que há na sétima fila | 6k1/R4ppp/8/8/8/8/5PPP/6K1 w - - 0 1 | -
A torre branca está em a7, na **sétima fila**. Dali ela faz duas coisas:

- **Ataca os peões que não andaram.** Eles começam na sétima, e ela os vê todos de lado.
- **Prende o rei na oitava.** Ele não consegue descer para ajudar no resto do tabuleiro.

É tanta vantagem que muitas vezes vale **sacrificar um peão** para chegar lá.
= Duas torres na sétima | 5rk1/R2R2pp/5p2/8/8/1p6/r5PP/6K1 w - - 0 1 | win
Com duas, uma dá xeque e a outra a protege. Elas capturam os peões com xeque, um por um, e o rei não tem para onde ir.

- No **melhor** caso, dão **mate**.
- No **pior**, repetem os xeques para sempre: **xeque perpétuo**, empate.

Por isso, mesmo perdendo, chegar com as duas à sétima costuma salvar a partida.
!1
= Ativa ou passiva
Torre **ativa** ataca. Torre **passiva** só protege. Em finais de torre, atividade costuma valer mais do que um peão. Se precisar escolher entre defender um peão com a torre e levá-la à sétima, pense primeiro na sétima.
## fin5:1:2
= Dois bispos, uma parede | 8/8/8/3k4/8/2BB4/8/K7 w - - 0 1 | win
Um bispo controla diagonais de uma cor só, e o rei escapa pela outra. Com os dois **lado a lado**, cada um cuida de uma cor, e as diagonais **vizinhas** formam uma parede que o rei não atravessa.

Aqui, em c3 e d3, eles fecham duas diagonais longas ao mesmo tempo.
= O plano
1. Ponha os bispos **lado a lado**, no centro.
2. Traga o **rei**: sozinhos, eles seguram, mas não empurram.
3. Avance a parede, uma diagonal por vez, até o rei dele ficar na **borda** e depois no **canto**.

O mate sai no canto, em **qualquer um** dos quatro, porque você tem bispos das duas cores.
= Onde fica o seu rei | 7k/8/6K1/8/3BB3/8/8/8 w - - 0 1 | win
No fim, seu rei precisa estar a um **salto de cavalo** do canto. Para h8, são **g6** ou **f7**. Dali ele tira as casas de fuga, e os bispos dão os xeques.
= Cuidado com o afogamento
Com o rei dele no canto, um lance quieto errado o deixa **sem lances e sem xeque**: empate. Antes do último xeque, confira se ele **ainda tem uma casa** para ir e voltar.
!1
## fin5:1:3
= Dois peões a menos, e ainda empate? | 8/3b1k2/8/4PP2/5K2/8/8/2B5 b - - 0 1 | draw
Você já viu que bispos de cores opostas seguram **um** peão a menos. Às vezes seguram **dois**. Depende de como os peões estão.

No tabuleiro, os brancos são **ligados**, em e5 e f5. O bispo preto anda nas casas **claras**, e o branco nas escuras.
= Um bispo, duas tarefas
Ponha o bispo onde ele faça duas coisas ao mesmo tempo, como em c8 ou d7:

1. **Ataca um peão.** O de f5 está em casa clara e sob ataque. O rei branco fica **preso** à defesa dele.
2. **Vigia a casa do avanço.** Se o outro vai a **e6**, o bispo captura. Sobra um peão, e com cores opostas **um peão não ganha**.

Depois disso, você só espera. O bispo vai e volta na diagonal, e o branco não progride.
!1
= Quando não segura
- **Peões separados por duas colunas ou mais.** O rei segura um, o bispo segura o outro, e o rei dele escolhe onde entrar. Você precisaria estar em dois lugares.
- **Peões ligados que já chegaram à sexta fila.** Falta espaço para o bispo fazer as duas tarefas.

Resumindo: segura quando são **ligados, ainda não chegaram à sexta**, e o seu bispo ataca um deles.
`
