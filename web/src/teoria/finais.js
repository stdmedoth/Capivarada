export const FINAIS = String.raw`
## finais:0:0
# Desenhar o quadrado, com exemplos
Conte da casa do peão até a oitava fila, **incluindo as duas pontas**, e faça o mesmo para o lado do rei.

- Peão em **d4**: d4 a d8 são **cinco** casas. Para o lado do rei, vai de d até **h**.
- Peão em **c5**: quatro casas, de c até f. Rei preto em g6, com a vez: entra por f7 ou f6 e **alcança**.
- Peão em **b4**, brancas jogam: o peão vai a b5 e o quadrado encolhe, de b até e. O rei em g4 fica fora: **não alcança**.

Repare: cada passo do peão **diminui** o quadrado.
# Dois peões contra um rei
Dois passados separados podem se defender sem o próprio rei. Quando o rei captura ou ataca um, o outro avança. Se um deles **sai do quadrado**, o rei não segura os dois. Depende da **distância** entre eles e de quanto já andaram.
## finais:0:1
# Contar a oposição
Conte as casas **entre** os reis na mesma linha. **Ímpar**, e a vez do outro: a oposição é sua.

- d4 e d6: uma casa no meio. Brancas jogam, a oposição é **das pretas**.
- e1 e e7: cinco casas. É oposição **distante**.
- c3 e f6: mesma diagonal, **duas** casas no meio. Par: não é oposição.

**Diagonal**: reis na mesma diagonal com uma casa no meio. Também conta, e costuma virar direta no lance seguinte.
# Flanquear, e a hora do peão
O rei adversário cedeu para um lado? Avance **pelo outro**. Isso é **flanquear**. É assim que a oposição vira progresso.

E segure o peão. Avançar cedo **gasta os tempos de reserva** e tira do rei as casas à frente dele. A ordem é: rei primeiro, peão depois.

**Quem defende** procura o contrário: ficar **de frente** para o rei que ataca, com a vez **dele**.
## finais:0:2
# Casas-chave, peão por peão
- **b2**: a4, b4 e c4.
- **c3**: b5, c5 e d5.
- **e4**: d6, e6 e f6.
- **d5**, já na quinta: c7, d7, e7 **e também** c6, d6, e6.

As casas-chave estão sempre **à frente** do peão. A casa atrás dele não ajuda.

**Na defesa**, impeça o rei de ocupá-las: quando ele chega a uma casa de distância, responda com a oposição.
# O peão da torre, com exemplo
Peão em h4, rei branco em g6, rei preto em g8, brancas jogam. Parece ganho. Mas o rei preto vai a h8 e volta a g8, e avançar o peão acaba em afogamento: **empate**.

Só se ganha controlando a casa ao lado do canto: **b7 ou b8** para o peão de a, **g7 ou g8** para o de h. Antes de trocar as últimas peças, confira se o rei dele **alcança o canto**.
## finais:1:0
# Lance a lance no tabuleiro @1
O peão branco está em **a4**. Os pretos, em **a6** e **b7**.

1. As brancas jogam **a5**. Agora a6 está bloqueado.
2. Se as pretas jogam **b6**, vem axb6.
3. Se jogam **b5**, as brancas capturam **en passant**: axb6. O peão que pula duas casas ao lado do seu pode ser capturado como se tivesse andado uma.

Resultado: os dois ficam presos por um.
# Outras colunas e o que solta
- Peão branco em **b5**: segura b6 e a7, ou b6 e c7.
- Peões pretos em h6 e g7: quem congela é **h5**, vindo de h4.

**Como se solta**: um terceiro peão que troque o que congela, ou o rei que chega para capturá-lo.

**Vale um a mais, e não dois**, porque um peão seu ficou ocupado no serviço. **Rende mais** em finais só de rei e peões, onde cada lance livre conta.
## finais:1:1
# Do outro lado do tabuleiro
Peão branco em h4, pretos em g7 e h6, vez das pretas. Elas escapam com **h5**, que bate de frente antes, ou **g6**, que apoia o avanço de h5. Se fosse a vez das brancas, h5 congelava os dois.

Um único lance separa os dois mundos. Por isso, a cada jogada em finais de peões, pergunte: **algum peão meu pode parar dois agora? Algum dele pode parar dois meus?**
# Mesmo pior, vale tentar
Se você está pior, congelar pode ser **o único lance que salva**: equilibra a conta de peões ativos.

Se o seu peão vai cair em três lances, ainda pode valer. Confira se, **até lá, você ganha algo maior** em outro lugar.
## finais:1:2
# Remédios, com casas
- Pretas com a6 e b7, branco em a4: jogue **a5** ou b5.
- Pretas com f7 e e6, branco em e4: jogue **e5** ou f6.

Peões **lado a lado** são difíceis de congelar: cada um vigia a casa à frente do outro, e quem tentar bloquear é capturado.
# Já congelou. E agora?
1. Leve o rei para **capturar** o peão que congela.
2. **Troque** esse peão com um terceiro.
3. Crie um **peão passado** longe dali, para o rei dele ter de escolher.

E a lição do preço: um lance de peão feito a tempo vale mais que um tempo de rei, porque um peão travado custa o jogo inteiro.
## finais:2:0
# Quem consegue perder um tempo
- **Rei**: triangulando, se tiver mais casas que o adversário.
- **Peão**: com um lance de reserva. Um peão em **h2** livre tem **dois**: pode ir a h3 e depois h4, ou direto a h4, e assim você escolhe se gasta um tempo ou dois.
- **Cavalo**: **não consegue**. Ele muda de cor a cada lance, então nunca volta à mesma casa em número ímpar de lances.

Guarde o lance de peão para o momento em que a posição **só é ruim para quem joga**. Antes disso, é desperdício.
# Por que só no final
No meio-jogo quase sempre existe um lance que não estraga nada. Com poucas peças, os lances neutros acabam, e ter a vez vira problema. Em **zugzwang mútuo**, qualquer lado que jogue piora.
## finais:2:1
# Maioria e candidato
**Maioria** é ter **mais peões que o adversário em uma ala**. Dela sai um peão passado. A regra: avance primeiro o **candidato**, o peão que **não tem adversário na coluna**. Os outros o apoiam.
# A ruptura, lance a lance
Brancas em a5, b5, c5. Pretas em a7, b7, c7.

1. **b6!** Se **cxb6**, vem **a6!** bxa6, e o peão de c passa.
2. Se **axb6**, vem **c6!** bxc6, e o peão de a passa.

Começar por a6 não funciona: as pretas respondem **b6**, e tudo trava.

**Quando falha**: se o rei dele está **dentro do quadrado** do peão que vai passar, ou se ele promove antes, ou com xeque. A melhor defesa é manter o rei por perto.
## finais:3:0
# Quem dá mate e quem não dá
- **Dama** ou **torre** com rei: sempre.
- **Dois bispos**: sim.
- **Bispo e cavalo**: sim, mas difícil.
- **Dois cavalos**: **não se força**.
- Um bispo ou um cavalo só: impossível.

Rei e torre levam no máximo **16 lances** com jogo perfeito.
# A torre e o xeque na hora certa
A torre controla **uma linha** por vez, e o rei foge para a vizinha. Seu rei cobre essa vizinha. Quando os reis estão **de frente**, o xeque da torre empurra o rei dele uma fila para trás.

Xeque sem motivo só ajuda a fuga. Cortar casas em silêncio funciona melhor.

**Com dama**, fique a um **salto de cavalo** do rei dele: isso o empurra sem afogar, contanto que ele não esteja no canto.
## finais:3:1
# A torre ativa
- Lugar da torre: **atrás** do peão passado, seja seu ou do adversário. Cada passo do peão lhe dá mais espaço.
- **Distância de xeque**: precisa haver **três casas ou mais** entre a torre e o rei atacante. Com menos, ele chega perto e os xeques acabam.
# Os dois tempos, com casas
Peão branco em **e5**, rei em d5. A torre preta em **a6 fica na sexta**. Se ela desce cedo, o rei branco **entra na sexta** e se abriga na frente do peão.

O peão vai a **e6**. Agora a torre vai a **a1** e dá xeques por trás. O rei não tem onde se esconder: a casa do abrigo está ocupada pelo próprio peão.

Contra peão preto, tudo ao contrário: a torre branca espera na **terceira** fila e depois vai à oitava.
## finais:3:2
# Cortar o rei
**Cortar** é pôr a torre em uma coluna ou fila que o rei adversário **não consegue atravessar**. Lucena só existe porque o rei defensor está cortado, a **pelo menos uma coluna** do peão.

Para saber aonde o final caminha, olhe o rei que defende. **Na frente do peão**: Philidor, empate. **Cortado ao lado**: Lucena, vitória.
# A ponte, com casas
Rei branco g8, peão g7, torre f1. Rei preto e7, torre preta h2. As brancas jogam.

1. **Rf4!** leva a torre à quarta fila. A preta espera em h1.
2. **Re4+** afasta o rei preto uma coluna: Kd7.
3. **Kf7** tira o rei da frente do peão. Vêm os xeques: Rf1+, Kg6, Rg1+, Kf6, Rf1+, Kg5.
4. Depois de Rg1+, agora **Rg4**: a torre se põe na frente e **bloqueia**. Os xeques acabaram, e o peão promove.

O rei desce até a **quinta** fila, vizinha da torre que espera na quarta. É por isso que a quarta é a certa.
## finais:3:3
# Achar a cor da casa de promoção
**a8 é clara. h8 é escura.** (a1 é escura, e os cantos opostos na diagonal têm a mesma cor.)

- Peão de **h**, bispo de casas **escuras**: controla h8. Certo, ganha.
- Peão de **a**, bispo de casas **escuras**: a8 é clara. **Errado**, empata com o rei no canto.
- Peão de **h**, bispo de casas **claras**: errado.

Antes de trocar as torres e ficar com bispo e peão da borda, confira a cor e se o rei dele chega ao canto. **Na defesa**, vá para o canto e sacrifique o que for preciso.
# As colunas da dama
Com o rei atacante longe e o peão na sétima:

| Coluna | Resultado |
|---|---|
| b, d, e, g | a dama **ganha** |
| a, h | empate: o rei no canto fica afogado |
| c, f | empate: ele vai ao canto e **oferece** o peão |

Contra peão central, a dama dá xeques até o rei entrar **na frente** do peão. Aí você ganha um lance para trazer o seu rei. Repita.
`
