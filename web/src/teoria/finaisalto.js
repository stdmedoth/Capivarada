// Finais de 1800 para cima. Mesmo formato de silman.js, com a aula completa aqui mesmo:
// "= título | posição | win, draw ou - | setas". "? [posição] pergunta" põe o tabuleiro na pergunta.
export const ALTO = {
fin6: String.raw`
## Peões: corridas e casas minadas | Um passo decide tudo.
# Corridas estranhas | ganhar ou salvar corridas de peões que parecem decididas. | Você já conhece o quadrado do peão. Agora, os truques que enganam a contagem.
= Dois alvos com um lance só | 7K/8/k1P5/7p/8/8/8/8 w - - 0 1 | draw
O peão preto está longe demais, e o preto ganha o de c6 quando quiser. Parece perdido. Mas o rei branco anda pela **diagonal**, e cada passo faz duas coisas: chega mais perto do peão de h e mais perto do próprio peão.

O preto não consegue responder às duas ameaças. Esta posição é o **estudo de Réti**, de 1921.
! O caminho da diagonal | 7K/8/k1P5/7p/8/8/8/8 w - - 0 1 | Dois passos atrás do quadrado, e mesmo assim empata.
Kg7 h4 | Um passo na direção dos dois peões.
Kf6 Kb6 | Se o peão corresse, o rei iria a e7 ou e6 e escoltaria o seu.
Ke5 h3 | Tomar em c6 daria tempo de Kf4, dentro do quadrado.
Kd6 h2 | Agora o rei apoia o próprio peão.
c7 h1=Q | O preto promove primeiro.
c8=Q | E o branco também. Empate.
= Barrar com o corpo | 8/p7/P3K3/8/8/2k5/8/8 w - - 0 1 | win
O branco vai capturar em a7. O perigo é o rei preto chegar a **c7** ou **c8** e prender o branco no canto.

**Kd7** e **Kd5** levam o mesmo número de lances até a7. Só **Kd5** ganha, porque o rei fica no caminho do outro. Isso se chama **barrar com o corpo**.
! O mesmo tempo, outro caminho | 8/p7/P3K3/8/8/2k5/8/8 w - - 0 1 | Entre dois caminhos iguais, escolha o que atrapalha.
Kd5 Kb4 | O rei preto tem de dar a volta.
Kc6 Ka5 | Ele ficou um passo atrás.
Kb7 Kb5 | O peão cai.
Kxa7 Kc6 | Tarde demais para trancar em c7.
Kb8 | O rei sai, e o peão promove.
= Olhe onde o peão promove | 8/8/7P/8/8/p7/2K5/k7 w - - 0 1 | win
Antes de contar quem chega primeiro, veja **para onde a dama nova olha**. Ela pode nascer dando xeque, controlando a casa onde o outro peão promove ou dando mate.
! Promover com mate | 8/8/7P/8/8/p7/2K5/k7 w - - 0 1 | O rei preto está preso no canto.
h7 a2 | O próprio peão tira a última saída do rei.
h8=Q# | A grande diagonal vai de h8 a a1. Mate.
? [7K/8/k1P5/7p/8/8/8/8 w - - 0 1] As brancas jogam. Por que o rei anda pela diagonal? | Persegue um peão e apoia o outro | Para dar xeque ao rei preto | Para ganhar a oposição | Para chegar logo ao canto | Cada passo tem duas ameaças.
? [8/p7/P3K3/8/8/2k5/8/8 w - - 0 1] As brancas querem o peão de a7. Por que Kd5 é melhor que Kd7? | Atrapalha a volta do rei preto | Chega um lance antes | Protege o peão de a6 | Dá xeque ao rei preto | Os dois caminhos têm o mesmo tamanho. Só um barra.
? Numa corrida, os dois peões promovem no mesmo lance. O que pode decidir? | A dama que nasce dando xeque | O peão da coluna mais central | O rei que está mais à frente | A cor da casa de promoção | Quem promove com xeque joga de novo.
? O que é barrar com o corpo? | Pôr o seu rei no caminho do outro | Trocar os peões do centro | Defender o peão com o rei | Ficar de frente para o peão | Reis não podem se encostar, então um tira casas do outro.
c Qual é a ideia do estudo de Réti? = Um caminho na diagonal que ameaça duas coisas: alcançar o peão dele e apoiar o seu.
c Dois caminhos de rei têm o mesmo tamanho. Qual escolher? = O que atrapalha o rei adversário.
r Na diagonal, um passo vale por dois. ; Entre caminhos iguais, escolha o que barra. ; Veja se a dama nasce com xeque.
t corr:win:3 ; corr:draw:3
# Rei e peão contra rei e peão | atacar um peão bloqueado sem cair na armadilha. | Peões travados de frente. Quem encosta primeiro pode perder.
= A casa minada | 8/8/8/3Kp3/4Pk2/8/8/8 w - - 0 1 | -
Cada rei ataca o peão do outro e protege o seu. Quem joga precisa **largar o próprio peão**, e perde. É **zugzwang** para os dois lados.

As casas d5 e f4 são **minadas**: você só pode pisar na sua quando o outro **já pisou** na dele.
= Como chegar | 8/4k3/5p2/5P2/7K/8/8/8 w - - 0 1 | win
Aqui as casas minadas são **g6**, para o branco, e **e5**, para o preto. Se o branco pisar em g6 cedo demais, o preto responde Ke5 e ganha.

A solução é chegar **pelo lado**, ficar a um passo de g6 e esperar o preto entrar primeiro.
! Entrar por último | 8/4k3/5p2/5P2/7K/8/8/8 w - - 0 1 | Não pise em g6 antes da hora.
Kh5 Kd6 | Os dois se aproximam.
Kh6 Kd5 | Kg6 aqui perderia por Ke5. O branco espera ao lado.
Kg7 Ke5 | O preto pisou na mina.
Kg6 Ke4 | Agora sim. O preto precisa largar o peão.
Kxf6 | Peão ganho, com o rei na sexta fila. Final ganho.
= Perdi o peão. E agora? | 8/8/5k2/4p3/2K1P3/8/8/8 w - - 0 1 | draw
Perder o peão ainda não é perder a partida. Se o peão que sobra está na **quarta** fila, o defensor recua para **tomar a oposição** logo depois da captura.

Se o peão que sobra está na **quinta** fila, capturar costuma ganhar, porque o rei já fica na sexta.
! O recuo que salva | 8/8/5k2/4p3/2K1P3/8/8/8 w - - 0 1 | O preto não pode segurar e5. Então ele prepara a oposição.
Kd5 Kf7 | De propósito, um passo para trás.
Kxe5 Ke7 | Reis de frente, com a vez do branco.
Kd5 Kd7 | E assim até o fim. Empate.
? [8/8/8/3Kp3/4Pk2/8/8/8 w - - 0 1] As brancas jogam. O que acontece? | Perdem o peão de e4 | Ganham o peão de e5 | Empatam com xeques | Promovem primeiro | O rei tem de sair de perto do peão.
? [8/4k3/5p2/5P2/7K/8/8/8 w - - 0 1] As brancas querem ganhar o peão de f6. Qual é o erro mais comum? | Pisar em g6 cedo demais | Chegar pela coluna h | Avançar o peão de f5 | Recuar o rei uma casa | Com Kg6 cedo, vem Ke5 e o branco fica em zugzwang.
? Peões travados. O que é uma casa minada? | A que perde se você entrar primeiro | A que o peão adversário controla | A casa onde o peão promove | A casa atrás do seu peão | Quem pisa por último ganha.
? Você vai perder o seu peão, e o dele está na quarta fila. O que preparar? | A oposição depois da captura | Um contra-ataque ao rei | A corrida para o canto | Um sacrifício de tempo | Com a oposição, rei e peão não passam.
c Peões bloqueados: quando pisar na casa minada? = Só depois que o rei dele pisou na dele.
r Entre por último na casa minada. ; Chegue pelo lado. ; Se perder o peão, procure a oposição.
t kpkp:win:3 ; kpkp:draw:3
## Torres: o peão que não quer sair | Peões da borda, de frente e por trás.
# Lucena com peão de torre | saber quando o rei sai do canto. | A ponte de Lucena funciona com todos os peões, menos os da borda. Ali o rei só tem um lado para sair.
= O rei preso na frente do peão | K7/P3k3/8/8/8/8/1r6/7R w - - 0 1 | win
O rei branco está em a8, na frente do próprio peão. A torre preta fecha a coluna b. Com outro peão, bastaria a ponte. Aqui a torre precisa de **dois lances** para chegar a **b8** e abrir a porta.

Enquanto isso, o rei preto corre para **c7**.
= A regra da distância | K7/P2k4/8/8/8/8/1r6/7R w - - 0 1 | draw
Compare com a posição anterior: o rei preto está em **d7**, uma coluna mais perto. Agora ele chega a c7 a tempo, e o branco nunca sai do canto.

A conta: para o branco ganhar, o rei preto precisa estar cortado na **coluna e ou mais longe**.
! A saída pela porta | K7/P3k3/8/8/8/8/1r6/7R w - - 0 1 | Rei em e7: dá tempo, por um passo.
Rh8 Kd6 | A torre vai a b8.
Rb8 Rh2 | O preto prepara xeques de lado.
Kb7 Rb2+ | O rei saiu.
Kc8 Rc2+ | Ele foge na direção do rei preto.
Kd8 Rh2 | Ameaça mate em h8.
Rb6+ Kc5 | O xeque que muda tudo.
Rc6+ Kb5 | Se tomar a torre, a8=Q+ e a torre preta cai também.
Rc8 Rh8+ | A torre protege a promoção.
Kc7 Rh7+ | Mais um xeque.
Kb8 | Acabaram os xeques. O peão promove.
= Quando você defende
Não fique dando xeques. A torre fica na **coluna b**, para trancar, e o rei corre para **c7** ou **c8**. Se ele chegou lá, é empate, mesmo com o peão a um passo.
? [K7/P2k4/8/8/8/8/1r6/7R w - - 0 1] As brancas jogam. Qual é o resultado? | Empate: o rei preto chega a c7 | As brancas ganham com a ponte | As brancas ganham com Rh8 | As pretas ganham o peão e a partida | Ele tranca o branco no canto.
? [K7/P3k3/8/8/8/8/1r6/7R w - - 0 1] As brancas querem tirar o rei do canto. Para onde vai a torre? | Para b8, passando por h8 | Para a1, atrás do peão | Para c1, cortando o rei | Para h7, com xeque | Em b8 ela tira a torre preta da coluna b.
? Lucena com peão de torre: a que distância o rei que defende precisa estar para perder? | A partir da coluna e | Só na coluna b | A partir da coluna c | A partir da coluna d | Em d ele ainda chega a c7.
? Por que a ponte comum não basta com o peão de a? | O rei só tem um lado para sair | A torre não chega à quarta fila | O peão não promove em a8 | O rei preto não pode ser cortado | Na borda não existe o outro lado.
c Peão em a7, rei em a8: o branco ganha se o rei preto estiver em que coluna? = Na coluna e ou mais longe. Em d já empata.
r A torre vai a b8 para abrir a porta. ; Rei preto na coluna d empata. ; Defendendo, corra para c7.
t luct:win:3 ; luct:draw:3
# Torre à frente do próprio peão | tratar o peão na sétima com a torre na oitava. | A torre na frente do peão parece forte. Costuma ser a pior casa dela.
= A torre que não pode sair | R7/P5k1/8/8/8/6K1/8/r7 w - - 0 1 | draw
O peão está a um passo, mas a torre branca está **na frente dele**. Se ela sai sem xeque, o peão cai. Falta o rei vir ajudar.

O problema é que, quando o rei chega a b6 ou b7, a torre preta dá **xeques por trás** e ele não tem onde se esconder. O rei preto fica em **g7** e **h7** e não sai dali.
= Por que só g7 e h7 | R7/P4k2/8/8/8/6K1/8/r7 w - - 0 1 | win
O rei preto saiu para **f7**. Agora existe um golpe: a torre vai a **h8**. Se o preto toma o peão, vem **Rh7+**, xeque pela sétima fila, e a torre de a7 cai.

Esse golpe se chama **espeto**: o rei sai da frente e perde a peça que estava atrás.
! O espeto pela sétima | R7/P4k2/8/8/8/6K1/8/r7 w - - 0 1 | Um passo errado do rei preto.
Rh8 Rxa7 | Se não tomar, o peão promove.
Rh7+ Ke6 | Xeque pela sétima.
Rxa7 | A torre inteira.
= Com o peão ainda na sexta | R7/5k2/P7/3K4/8/8/8/r7 w - - 0 1 | win
Com o peão em **a6**, a casa **a7** está livre. O rei branco pode se esconder ali dos xeques e soltar a torre. Por isso, **não avance** para a sétima sem necessidade.

O defensor responde com a torre **de lado**, na sexta fila, e o rei em g7 ou h7. É a **defesa de Vancura**.
= A defesa de Vancura | R7/6k1/P4r2/3K4/8/8/8/8 w - - 0 1 | draw
A torre preta em **f6** ataca o peão de lado. A branca não pode sair de a8. Se o rei branco defende o peão, a preta dá **xeques de lado** e depois volta para a sexta fila.

Se o peão avança a a7, a torre preta vai logo para trás dele, em **a6**, e voltamos ao primeiro empate.
? [R7/P4k2/8/8/8/6K1/8/r7 w - - 0 1] As brancas jogam. Que lance ganha? | Rh8, com a ideia de Rh7+ | Kf4, trazendo o rei | Rb8, soltando o peão | Rf8+, com xeque | Se tomar em a7, o espeto ganha a torre.
? Peão branco em a7 e torre em a8. Onde fica o rei preto para empatar? | Em g7 ou h7 | Em f7 | Em e7 | No centro | Fora dali, existe o espeto pela sétima fila.
? Por que às vezes é melhor deixar o peão em a6? | O rei pode se esconder em a7 | O peão fica mais protegido | A torre dá mate em a8 | O rei preto não sai de g7 | Com o peão em a7, essa casa está ocupada.
? O que é a defesa de Vancura? | Torre de lado, atacando o peão da borda | Rei na frente do peão da borda | Torre na terceira fila, dando xeques | Rei colado na torre adversária | Ela prende a torre que defende o peão.
c Defesa de Vancura: onde ficam a torre e o rei? = A torre de lado, na fila do peão. O rei em g7 ou h7.
r Torre na frente do peão é torre presa. ; Rei que defende: g7 ou h7. ; Peão em a6 ainda guarda a casa a7.
t t7:win:3 ; t7:draw:3
# Torre e peão na quarta ou quinta | saber quando a torre de frente segura. | Lucena e Philidor falam de peões avançados. E quando o peão ainda está no meio do caminho?
= A defesa de frente | 3r4/8/5k2/8/3P4/3K4/8/4R3 w - - 0 1 | draw
A torre preta está em **d8**, na frente do peão e **longe dele**. Quando o rei branco sai para apoiar o avanço, ela dá xeques de frente. O rei não acha abrigo e volta.

O rei preto está cortado por **uma coluna**: a torre de e1 não o deixa passar.
! Os xeques de frente | 3r4/8/5k2/8/3P4/3K4/8/4R3 w - - 0 1 | O branco tenta avançar e não consegue.
Kc4 Rc8+ | Primeiro xeque.
Kb5 Rd8 | De volta, atacando o peão.
Kc5 Rc8+ | De novo.
Kb6 Rd8 | O peão continua parado.
Re4 Kf5 | A torre branca foi defender, e o rei preto a ataca.
= A conta que decide | 3r4/8/6k1/8/3P4/3K4/8/5R2 w - - 0 1 | win
Mesma ideia, mas o rei preto está cortado por **duas colunas**. Ele não chega a tempo de atacar a torre branca, e o rei branco consegue atravessar.

Com o peão na **quarta** fila, regra prática:
- cortado por **uma** coluna: empate, com a torre de frente.
- cortado por **duas** ou mais: vitória.
= Uma fila a mais muda tudo | 3r4/5k2/8/3P4/3K4/8/8/4R3 w - - 0 1 | win
Com o peão na **quinta**, a torre de frente está perto demais. Faltam casas para os xeques, e o rei branco chega até ela. Agora **uma** coluna de corte já basta.

O mínimo para a defesa de frente é ter **três filas livres** entre a torre e o peão.
? [3r4/8/5k2/8/3P4/3K4/8/4R3 w - - 0 1] As brancas jogam. Por que é empate? | A torre preta dá xeques de frente | O rei preto está na frente do peão | O peão de d4 vai cair já | As brancas não têm xeques | Há três filas livres entre a torre e o peão.
? Peão na quarta fila e torre defendendo de frente. O rei cortado por duas colunas: | Perde | Empata sempre | Empata com xeques | Ganha o peão | Ele não chega a tempo de ajudar.
? Quantas filas livres a torre de frente precisa ter? | Três | Uma | Duas | Nenhuma | Com menos, o rei chega até ela.
? O que o rei que defende tenta fazer quando a torre branca protege o peão? | Atacar essa torre | Fugir para o canto | Tomar a oposição | Ficar atrás do peão | Se a torre sai, o peão fica sem defesa.
c Torre de frente contra peão na quarta: quando segura? = Com três filas livres e o rei cortado por uma coluna só.
r Torre de frente e longe. ; Na quarta, um corte empata e dois perdem. ; Na quinta, um corte já perde.
t t45:win:3 ; t45:draw:3
## Bispos: ganhar e segurar | Dois peões ligados e fortalezas.
# Cores opostas: dois peões ligados | saber quando os dois peões passam. | Com bispos de cores opostas, dois peões a mais podem não bastar. Tudo depende da casa do bispo que defende.
= A defesa ideal | 8/3b1k2/8/4PP2/5K2/8/8/2B5 w - - 0 1 | draw
O bispo preto em **d7** faz duas coisas ao mesmo tempo: **controla e6** e **ataca f5**. Se o peão de e avança, ele toma. Se o rei branco vai ajudar, o de f5 fica sem defesa.

O bispo só anda na diagonal d7, c8. O rei fica em e7 e f7.
= A defesa que falha | 8/4k3/8/4PP2/3B1K2/8/2b5/8 w - - 0 1 | win
Em **c2**, o bispo preto ataca f5, mas não controla **e6**. Parece pouco, e é o que decide.

O plano do branco tem ordem:
1. **Xeque de bispo**, para ver para que lado o rei vai.
2. Avançar o peão para a casa que o bispo dele **não** controla.
3. Pôr os dois peões na **sexta** fila.
! Um avanço de cada vez | 8/4k3/8/4PP2/3B1K2/8/2b5/8 w - - 0 1 | O bispo preto está na diagonal errada.
Bc5+ Kf7 | Primeiro o xeque.
e6+ Kf6 | Ninguém toma em e6.
Bd4+ Ke7 | Outro xeque, para abrir passagem.
Ke5 Kf8 | O rei apoia os dois.
Bc5+ Ke8 | E tira a casa f8.
f6 | Os dois na sexta. O bispo sozinho não segura mais.
= Na sexta, quase sempre ganha | 5k2/8/3KPP2/7b/8/2B5/8/8 w - - 0 1 | win
Com os dois peões na **sexta** fila, um deles cai na outra e o bispo dele só para um. Na **quinta**, depende do bispo. Na **quarta** ou antes, o defensor costuma ter tempo de montar a defesa ideal.
? [8/3b1k2/8/4PP2/5K2/8/8/2B5 w - - 0 1] O que o bispo preto de d7 faz para empatar? | Controla e6 e ataca f5 | Protege o rei de xeques | Ataca o bispo branco | Impede o rei de ir a g5 | Com as duas tarefas, os peões não andam.
? Bispos de cores opostas, dois peões ligados na sexta fila. O resultado normal é: | Vitória de quem tem os peões | Empate com o bispo atrás | Empate com o rei na frente | Vitória de quem defende | Os dois juntos vencem a barreira.
? Para que servem os xeques de bispo antes de avançar? | Tirar o rei da melhor casa | Ganhar tempo no relógio | Repetir a posição | Trocar os bispos | O rei tem de escolher um lado.
? Você vai defender dois peões ligados na quinta, com cores opostas. O que monta primeiro? | O bispo na diagonal que ataca um peão e controla a casa do outro | O rei atrás dos peões adversários, para dar xeques nele | O bispo ao lado do rei, para os dois se protegerem | O rei no canto do tabuleiro, esperando o afogamento | O bispo tem de fazer as duas tarefas.
c Cores opostas, dois peões ligados na quinta: qual é a defesa ideal? = O bispo controla a casa à frente de um peão e ataca o outro ao mesmo tempo.
r O bispo precisa de duas tarefas numa diagonal. ; Xeque antes de avançar. ; Na sexta, os dois passam.
t boc3:win:3 ; boc3:draw:3
# Fortalezas com bispo a menos | empatar com um bispo a menos. | Fortaleza é uma posição em que o adversário tem mais material e não consegue entrar.
= O peão preso na borda | 6k1/7p/7P/5K2/4B3/8/8/8 w - - 0 1 | draw
O branco tem um bispo a mais. Mesmo assim, o rei preto vai de **g8** a **h8** e volta, sem parar.

Se o bispo toma em h7, sobra um **peão da coluna h** com o rei preto no canto: empate. Se não toma, nada muda. O branco não tem como tirar o rei dali sem afogá-lo.
= Um peão a mais derruba tudo | 7k/7p/7P/5KP1/4B3/8/8/8 w - - 0 1 | win
Com mais um peão em **g5**, a fortaleza cai. O bispo se entrega em h7, e o peão de g vira passado com o rei branco perto.
! O bispo abre a porta | 7k/7p/7P/5KP1/4B3/8/8/8 w - - 0 1 | O bispo vale menos que a casa h7.
Kf6 Kg8 | O rei branco se aproxima.
Bxh7+ Kxh7 | O bispo se sacrifica.
g6+ Kg8 | Se tomar em h6, g7 promove.
Ke7 Kh8 | O rei dá a volta. Kf7 agora afogaria.
g7+ Kg8 | O peão tira a casa f8.
Kf6 Kh7 | O preto tem de sair.
Kf7 Kxh6 | O último peão, tarde demais.
g8=Q | Promoção, e final ganho.
= Outras paredes que seguram | 6k1/6p1/6P1/5K2/4B3/8/8/8 w - - 0 1 | draw
**Peão branco em g6 contra peão em g7**: o rei fica em g8 e h8, e o peão de g7 nunca pode ser atacado sem afogar.

**Peão branco em b6 contra peão em b7**: igual, do outro lado. O rei fica em b8, c8 e a8.
= A parede da coluna b | 1k6/1p6/1P6/2KB4/8/8/8/8 w - - 0 1 | draw
O bispo até consegue tomar em b7, mas aí sobra rei e peão com o rei preto na frente. Empate do mesmo jeito.
= Quando existe outra alavanca | 8/1k6/p7/P7/1PK5/3B4/8/8 w - - 0 1 | win
Antes de chamar de fortaleza, procure **outro peão** que possa abrir a posição. Aqui **b5** quebra tudo: depois das trocas, o branco tem um passado e o bispo a mais.
? [6k1/7p/7P/5K2/4B3/8/8/8 w - - 0 1] As brancas têm um bispo a mais. Qual é o resultado? | Empate | As brancas ganham com Bxh7+ | As brancas ganham com o rei em f7 | As pretas ganham | O rei vai de g8 a h8 e volta.
? [7k/7p/7P/5KP1/4B3/8/8/8 w - - 0 1] Qual é a ideia das brancas para ganhar? | Entregar o bispo em h7 e avançar o peão de g | Esperar o rei preto sair do canto | Trocar o peão de g pelo peão de h | Dar mate com o bispo na diagonal | Kf6, Bxh7+ e g6.
? O que é uma fortaleza? | Defesa com menos material que o outro não fura | Posição com o rei rocado e três peões no lugar | Ataque em que as peças miram o mesmo ponto | Final em que os dois têm o mesmo material | Quem está pior empata sem fazer nada.
? Você tem uma peça a menos e pensa em uma fortaleza. O que conferir antes? | Se existe um lance de peão que abre a posição | Se o rei dele está perto do seu rei | Se o relógio dele está acabando | Se a sua casa de promoção é clara | Uma alavanca de peão derruba a parede.
c O que derruba uma fortaleza de peões travados? = Um peão a mais que possa abrir a posição, como g5 ao lado de h6.
r Rei no canto e peões travados seguram. ; Um segundo peão abre a parede. ; Tomar o peão pode ser o erro.
t fort:draw:4 ; fort:win:2
## Dama contra peão na sétima | As vitórias que quase ninguém conhece.
# Contra o peão de torre | ganhar quando o seu rei está perto. | A regra diz que o peão de torre empata. Ela só vale quando o seu rei está longe.
= Por que costuma empatar | 8/7Q/5K2/8/8/8/pk6/8 w - - 0 1 | draw
A dama dá xeques até o rei preto ficar na frente do peão, em a1. Nessa hora o branco teria um lance livre para aproximar o rei, mas o preto está **afogado**. Não há lance livre.
= Com o rei perto, muda | 8/7Q/8/3K4/8/8/pk6/8 w - - 0 1 | win
Se o rei branco já está perto, ele pode **deixar o peão promover**. A dama preta nasce, e a branca dá mate antes que ela se mexa.

Regra prática: o rei branco precisa alcançar **b3** ou **c2** em um ou dois lances depois da promoção. Rei em **d5** ou **e4** ganha. Em **e5** ou mais longe, empata.
! Deixe promover | 8/7Q/8/3K4/8/8/pk6/8 w - - 0 1 | A dama preta vai nascer presa.
Qg7+ Kb1 | Xeques para ganhar terreno.
Qg1+ Kb2 | A dama se aproxima.
Qd4+ Kb1 | Agora ela controla de perto.
Kc4 a1=Q | De propósito. O branco deixa promover.
Qd1+ Kb2 | O rei preto não tem boa casa.
Qd2+ Kb1 | A dama nova está atrapalhando o próprio rei.
Kb3 | Ameaça mate em c2 e d1. Não há defesa.
= O que contar
1. Quantos lances o seu rei leva até **b3** ou **c2**?
2. A sua dama consegue dar xeques que a deixem perto do rei preto?
3. Depois de a1=Q, os seus lances são com **xeque**? Se um deles não for, a dama preta escapa.
? [8/7Q/8/3K4/8/8/pk6/8 w - - 0 1] As brancas jogam. Qual é a ideia vencedora? | Aproximar o rei e deixar o peão promover | Trocar a dama pelo peão de a2 | Dar xeques até o preto repetir | Prender o rei preto em a1 | A dama preta nasce sem casas úteis.
? Dama contra peão de torre na sétima, com o seu rei longe. Por que empata? | O rei na frente do peão fica afogado | A dama não chega à primeira fila | O peão promove com xeque | O rei preto foge para o centro | Falta um lance livre para o seu rei.
? Na vitória com truque, para onde o rei branco corre contra um peão de a2? | b3 ou c2 | a4 | d2 | c5 | De lá ele dá apoio ao mate.
? Contra um peão em a2, qual destes reis brancos já está perto o bastante para ganhar? | Em d5 | Em e5 | Em f6 | Em g4 | De d5 ele chega a b3 em dois lances.
c Dama contra peão de torre na sétima: quando ganha? = Quando o seu rei está perto o bastante para dar mate logo depois da promoção.
r Rei longe: afogamento e empate. ; Rei perto: deixe promover. ; Depois da promoção, só xeques e ameaças de mate.
t dt7:win:5
# Contra o peão de bispo | evitar o sacrifício do peão e dar o mate. | O peão de bispo tem o truque mais bonito dos finais de dama. Veja como ele funciona e quando falha.
= O truque de quem defende | 7K/8/8/8/8/1Q6/2p5/1k6 b - - 0 1 | draw
A dama deu xeque em b3. Em vez de proteger o peão, o rei preto vai para o **canto**: **Ka1!** Se a dama toma em c2, é **afogamento**.

Por isso, com o rei branco longe, o peão de bispo empata.
= O lado do rei importa
O truque só existe no lado **curto**, perto do canto a1. Se o rei preto está do lado **longo**, em d2 ou e2, ele precisa voltar, e isso custa tempo. Então o rei branco pode começar um pouco mais longe e ainda ganhar.
= Com o rei perto | 3Q4/8/8/3K4/8/8/2p5/2k5 w - - 0 1 | win
O rei branco vai a **b3**. Dali, a promoção não adianta: a dama dá mate em **a2**.
! Mate com a dama preta no tabuleiro | 3Q4/8/8/3K4/8/8/2p5/2k5 w - - 0 1 | O rei branco está a dois passos.
Kc4 Kb2 | O rei preto protege o peão.
Qd2 Kb1 | A dama prende o peão: ele não pode andar.
Kb3 c1=Q | O preto promove, e parece salvo.
Qa2# | Mate. A dama nova só olhou.
= O que contar
Antes de entrar neste final, pergunte:
1. O rei preto está no lado curto ou no lado longo?
2. Em quantos lances o meu rei chega a **b3**, ou a **d3** e **e2** do outro lado?
3. Se ele jogar Ka1, eu tenho um lance que não toma o peão e não afoga?
? [7K/8/8/8/8/1Q6/2p5/1k6 b - - 0 1] As pretas jogam. Que lance empata? | Ka1 | Kc1 | c1=Q | Nenhum | Se a dama tomar o peão, o rei fica afogado.
? Dama contra peão em c2, rei branco longe. De que lado o rei preto quer estar? | Do lado do canto a1 | Do lado da coluna d | Na frente do peão | Tanto faz | O afogamento só existe perto do canto.
? [8/8/8/8/8/1K6/2pQ4/1k6 b - - 0 1] As pretas jogam e promovem. O que acontece? | Qa2 é mate | Empate por xeques | A dama preta escapa | As brancas perdem a dama | O rei em b3 protege a casa a2.
? Contra qual destes peões na sétima a dama ganha sempre, mesmo com o rei longe? | O de d | O de a | O de c | O de h | Os peões de a, c, f e h têm o truque do afogamento.
c Peão de bispo na sétima: qual é o truque de quem defende? = Ir para o canto. Se a dama toma o peão, é afogamento.
r O rei preto procura o canto. ; Seu rei quer b3. ; A promoção pode não salvar.
t db7:win:5
## Mate com bispo e cavalo | O mais difícil dos mates básicos.
# A meta: o canto certo | reconhecer o mate e o canto onde ele acontece. | Bispo e cavalo ganham sozinhos, mas só em dois cantos do tabuleiro.
= A cor do canto | 1k6/3B4/1K6/2N5/8/8/8/8 w - - 0 1 | win
O mate só pode ser forçado em um canto da **cor do seu bispo**. Bispo de casas claras: **a8** ou **h1**. Bispo de casas escuras: **a1** ou **h8**.

O rei adversário sabe disso e foge para o canto errado. O trabalho é levá-lo de um para o outro.
= Quem faz o quê
- O **rei** é a peça principal. Ele fica a uma casa de distância e tira as casas da frente.
- O **cavalo** controla casas da cor **oposta** à do bispo.
- O **bispo** fecha as diagonais e dá o xeque final.

As três peças trabalham juntas. Se você tentar só com xeques, o rei escapa.
! Os dois últimos lances | 1k6/3B4/1K6/2N5/8/8/8/8 w - - 0 1 | O rei preto está entre b8 e a8.
Na6+ Ka8 | O cavalo tira b8 com xeque.
Bc6# | O bispo dá mate na diagonal do canto.
= O outro desenho | k7/8/1K6/2N5/6B1/8/8/8 w - - 0 1 | win
O rei preto está em a8, e o branco controla a7 e b7. Falta tirar **b8**. Aqui o bispo não pode ir logo à grande diagonal: o rei fugiria por b8.

Então vem primeiro um **lance de espera** do bispo, e o cavalo dá o xeque em **a6** quando o rei volta a b8.
! O lance de espera | k7/8/1K6/2N5/6B1/8/8/8 w - - 0 1 | Um lance quieto no meio do mate.
Bd7 Kb8 | O bispo tira c8 e espera.
Na6+ Ka8 | Agora o cavalo tira b8.
Bc6# | O mesmo mate.
= Cuidado com o afogamento
Na rede final, o rei preto tem uma ou duas casas. Antes de cada lance sem xeque, confira se ele **ainda tem um lance**. E lembre dos **50 lances**: sem captura e sem lance de peão, a partida empata.
? Seu bispo anda pelas casas claras. Em que cantos o mate funciona? | a8 e h1 | a1 e h8 | Em qualquer canto | Só em a8 | O canto precisa ser da cor do bispo.
? No mate de bispo e cavalo, que peça dá o xeque final? | Quase sempre o bispo | Sempre o cavalo | O rei | Tanto faz a peça | O bispo fecha a diagonal do canto.
? [1k6/3B4/1K6/2N5/8/8/8/8 w - - 0 1] As brancas jogam. Qual é o lance? | Na6+ | Bc6 | Nb7 | Kc6 | Tira b8 e prepara Bc6 mate.
? O cavalo controla melhor as casas de que cor nesse mate? | As da cor oposta à do bispo | As da mesma cor do bispo | As casas da borda | As do centro | O bispo já cuida da cor dele.
c Mate de bispo e cavalo: em que canto? = No canto da cor do bispo.
r Canto da cor do bispo. ; Rei, bispo e cavalo juntos. ; Atenção ao afogamento e aos 50 lances.
t bca:win:6
# A técnica do W | levar o rei do canto errado ao canto certo. | O cavalo desenha um W no tabuleiro. Com ele, você não precisa decorar lance por lance.
= A posição de partida | 5k2/5N2/5K2/5B2/8/8/8/8 w - - 0 1 | win
O rei preto está perto de **h8**, canto escuro. O bispo é de casas claras: canto errado. O destino é **a8**.

Antes de começar, arrume as peças assim: rei em **f6**, cavalo em **f7**, bispo na diagonal que chega a **h7**. O cavalo em f7 já tira h8.
= O desenho do W | 5k2/5N2/5K2/5B2/8/8/8/8 w - - 0 1 | - | f7e5 e5d7 d7c5 c5b7
O cavalo anda por **f7, e5, d7, c5, b7**. Desce, sobe, desce, sobe: um **W** entre a sétima e a quinta fila.

Em cada parada ele tira uma casa **escura** da borda. O bispo tira as claras. O rei acompanha pela sexta fila.
! O W completo | 5k2/5N2/5K2/5B2/8/8/8/8 w - - 0 1 | Siga o cavalo: f7, e5, d7, c5, b7.
Bh7 Ke8 | Primeiro, tire g8. O rei preto tem de sair.
Ne5 Kf8 | Segunda ponta do W. Ele tenta voltar.
Nd7+ Ke8 | Terceira ponta: f8 está fechada.
Ke6 Kd8 | O rei acompanha.
Kd6 Ke8 | Sempre na sexta fila.
Bg6+ Kd8 | O bispo tira e8.
Nc5 Kc8 | Quarta ponta.
Bf7 Kd8 | Um lance de espera.
Nb7+ Kc8 | Quinta ponta: d8 está fechada.
Kc6 Kb8 | O rei preto chegou ao lado certo do tabuleiro.
Kb6 Kc8 | O branco domina a7 e c7.
Be6+ Kb8 | O bispo tira c8.
Nc5 Ka8 | O cavalo volta para dar o golpe.
Bd7 Kb8 | Lance de espera.
Na6+ Ka8 | Tira b8.
Bc6# | Mate.
= Quando ele tenta fugir | 3k4/7B/5K2/4N3/8/8/8/8 w - - 0 1 | win
Em vez de voltar para f8, o rei preto pode correr para **d8** e **c7**, tentando sair pelo meio. Parece que escapou. O branco fecha com três lances precisos: **Ke6**, **Nd7** e **Bd3**.

O bispo troca de diagonal e faz uma cerca com o cavalo.
! A fuga que não dá certo | 3k4/7B/5K2/4N3/8/8/8/8 w - - 0 1 | O rei preto tenta sair pela coluna c.
Ke6 Kc7 | Ele sai da borda.
Nd7 Kb7 | O W continua: o cavalo tira b6 e c5.
Bd3 Kc6 | O bispo fecha a6 e b5.
Ba6 Kc7 | A cerca apertou.
Bb5 Kd8 | Ele tem de voltar para a borda.
Nb6 Kc7 | O cavalo tira c8 e d7.
Nd5+ Kd8 | E o mate continua como antes.
Kd6 | O rei preto não sai mais da borda.
= Guarde só isto
1. Cavalo em **W**: f7, e5, d7, c5, b7.
2. Rei pela **sexta** fila.
3. Bispo tira a casa clara de trás e faz os **lances de espera**.
? [5k2/5N2/5K2/5B2/8/8/8/8 w - - 0 1] As brancas querem levar o rei preto até a8. Por que casas o cavalo de f7 passa? | e5, d7, c5, b7 | d6, b5, c7, a8 | g5, e6, c7, b5 | h6, f5, d6, b7 | É o desenho do W.
? Na técnica do W, por que fila anda o rei branco? | Pela sexta | Pela quarta | Pela sétima | Pela quinta | Assim ele prende o rei preto na oitava.
? O rei preto está no canto errado. O que o W resolve? | Leva o rei dele ao canto da cor do bispo | Dá mate no canto onde ele está | Troca o cavalo por um peão | Põe o cavalo perto do seu rei | O mate só sai no outro canto.
? [3k4/7B/5K2/4N3/8/8/8/8 w - - 0 1] O rei preto vai tentar fugir por c7. Que lance branco começa a cerca? | Ke6 | Nf7+ | Bg8 | Ng4 | Depois de Ke6 vêm Nd7 e Bd3, e ele não sai mais.
? Quando o bispo faz um lance de espera? | Com a rede pronta, para passar a vez | Quando o cavalo está atacado | Quando o rei preto está no centro | Quando faltam menos de dez lances | O rei preto tem de sair da boa casa sozinho.
c Técnica do W: quais são as cinco casas do cavalo? = f7, e5, d7, c5 e b7.
c No W, o que fazem o rei e o bispo? = O rei anda pela sexta fila. O bispo tira casas da cor dele e passa a vez.
r Cavalo: f7, e5, d7, c5, b7. ; Rei pela sexta fila. ; Se ele fugir por c7: Ke6, Nd7 e Bd3.
t bcw:win:6
# Do centro ao mate | dar o mate completo a partir do meio do tabuleiro. | Falta a primeira parte: empurrar o rei do centro para a borda.
= As três fases | 8/8/5k2/2K2B2/2N5/8/8/8 w - - 0 1 | win
1. **Do centro à borda.** As três peças juntas tiram casas do meio.
2. **Do canto errado ao certo.** A técnica do W.
3. **O mate.** Cavalo tira a última casa, bispo dá o xeque.

O defensor corre para o canto **errado**. Aceite: é ali que o W começa.
= Como empurrar do centro
- Ponha o **bispo e o cavalo lado a lado**, ou o cavalo ao lado do rei. Eles controlam cores diferentes.
- O **rei** vai de frente para o rei preto e ganha espaço.
- Evite xeques sem motivo. O melhor lance costuma ser o que **tira casas**.
! Até a borda | 8/8/5k2/2K2B2/2N5/8/8/8 w - - 0 1 | Repare: quase não há xeques.
Be4 Ke6 | O bispo vai para o centro.
Nd6 Ke5 | O cavalo tira f5 e f7.
Bf5 Kf6 | Bispo e cavalo se protegem à distância.
Kd4 Kg7 | Agora vem o rei.
Ke5 Kg8 | O preto procura o canto escuro.
Kf6 Kf8 | O rei branco chega à sexta fila.
Nf7 Kg8 | O cavalo toma o lugar dele no W.
Bg6 Kf8 | Espera.
Bh7 Ke8 | E começa o W que você já conhece.
= O relógio dos 50 lances
Com jogo perfeito, o mate sai em até **33 lances**. O limite é de **50**. Dá tempo, mas não para passear. Se você se perder, volte ao plano: rei na sexta, cavalo na ponta do W mais próxima.
? Qual é a primeira fase do mate de bispo e cavalo? | Levar o rei do centro à borda | Levar o rei ao canto certo | Dar xeques de cavalo | Pôr o bispo no canto | Só na borda começa o W.
? Com jogo perfeito, em quantos lances sai o mate, no pior caso? | 33 | 16 | 50 | 75 | O limite da regra é 50. Há folga, mas pouca.
? O rei preto corre para o canto da cor errada para você. O que fazer? | Deixar e montar o W ali | Impedir a todo custo | Oferecer empate | Trocar o cavalo pelo rei | É de lá que a técnica começa.
? No centro, qual é o melhor tipo de lance? | O que tira casas do rei preto | O que dá mais xeques | O que afasta o cavalo | O que leva o bispo ao canto | Xeque sem plano só ajuda o rei a escapar.
c Quais são as três fases do mate de bispo e cavalo? = Do centro à borda, do canto errado ao certo com o W, e o mate.
r Centro, borda, canto certo. ; Tirar casas vale mais que dar xeque. ; Até 33 lances de 50.
t bcc:win:6
`,
fin7: String.raw`
## Torre e peão contra torre, até o fundo | Perguntas que levam ao resultado.
# O roteiro das torres | chegar ao resultado respondendo quatro perguntas. | Você já viu Lucena, Philidor, a torre de frente e a Vancura. Falta saber qual delas usar.
= Pergunta 1: o rei dele está na frente do peão? | 4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1 | draw
**Sim**: pense em **Philidor**. A torre que defende fica na sexta fila até o peão avançar e depois dá xeques por trás. Empate.

**Não**: o rei está cortado. Vá para a pergunta 2.
= Pergunta 2: o peão já passou da quarta? | 3r4/5k2/8/3P4/3K4/8/8/4R3 w - - 0 1 | win
**Está na quinta ou mais**, com o rei cortado: o branco avança e chega a **Lucena**. Vitória.

**Está na quarta ou antes**: conte as colunas de corte. Com uma, a torre de frente empata. Com duas, perde.
= Pergunta 3: é peão da borda? | R7/6k1/P4r2/3K4/8/8/8/8 w - - 0 1 | draw
Com peão de a ou h, as chances de empate crescem muito. Procure a **Vancura**, com a torre de lado, ou a corrida do rei até **c7** quando o rei branco está preso na frente do peão.
= Pergunta 4: a torre dele está ativa? | 1r2k3/R7/4PK2/8/8/8/8/8 w - - 0 1 | win
Torre **presa na oitava fila**, só para evitar o mate, é defesa passiva. Contra peões do centro ela **perde**. Se for a sua, solte-a antes que seja tarde.
! Do corte até Lucena | 3r4/5k2/8/3P4/3K4/8/8/4R3 w - - 0 1 | Peão na quinta, rei cortado por uma coluna.
Kc5 Rc8+ | O rei sobe para apoiar.
Kd6 Rd8+ | Xeques de frente, mas de perto demais.
Kc6 Rc8+ | O rei chega ao lado da torre.
Kd7 Ra8 | A torre preta teve de sair da frente.
d6 Ra7+ | O peão avança com calma.
Kc6 Ra6+ | Xeques de lado.
Kc7 Ra7+ | O rei fica junto do peão.
Kb6 Ra3 | Acabaram os xeques úteis.
d7 Rb3+ | Falta um passo.
Kc7 Rc3+ | O último xeque.
Kd8 | Rei na frente do peão, rei preto cortado: é a posição de Lucena.
? O rei adversário já está na frente do peão. Que defesa vale lembrar? | Philidor | Lucena | Vancura | Réti | Torre na sexta fila até o peão avançar.
? Peão na quinta, rei que defende cortado por uma coluna. O destino normal é: | Lucena, com vitória | Philidor, com empate | Vancura, com empate | Afogamento | O rei branco chega à frente do peão.
? Qual é a primeira pergunta em torre e peão contra torre? | O rei dele está na frente do peão? | Quem tem mais tempo no relógio? | O peão está em casa clara? | A minha torre pode dar xeque? | A resposta separa quase todos os empates das vitórias.
? Torre presa na oitava fila contra um peão do centro na sexta: | Perde | Empata sempre | Empata com xeques | Ganha o peão | Defesa passiva só segura contra peões da borda e do cavalo.
c As quatro perguntas em torre e peão contra torre: = Rei na frente? Peão passou da quarta? É peão da borda? A torre que defende está ativa?
r Rei na frente: Philidor. ; Cortado e na quinta: Lucena. ; Borda: Vancura. Torre passiva: perigo.
t flux:win:3 ; flux:draw:3
# Dois passados ligados contra um peão | avançar os dois enquanto ele corre com um. | Torre e dois ligados contra torre ganha. E se ele também tiver um peão a caminho?
= Quem está mais perto? | 6k1/R7/8/5PP1/5K2/p7/8/r7 w - - 0 1 | win
O peão preto está em a3 e parece perigoso. Mas a torre preta está **na frente dele**, presa, e a branca o vigia **por trás**.

Os dois peões brancos avançam com o rei. O peão preto sozinho precisa da torre, e aí ninguém defende o rei preto.
= A arma extra: o mate | 6k1/1R6/6P1/5PK1/8/p7/8/r7 w - - 0 1 | win
Dois peões ligados fazem mais que promover. Com o rei preto na oitava fila, eles tiram as casas de fuga. A torre dá xeque, e o peão dá mate.
! Mate antes da promoção | 6k1/1R6/6P1/5PK1/8/p7/8/r7 w - - 0 1 | O peão preto está a dois passos. Não importa.
Rb8+ Kg7 | Xeque na última fila.
f6# | O peão dá o mate.
! Avançar junto com o rei | 6k1/R7/8/5PP1/5K2/p7/8/r7 w - - 0 1 | A torre branca segura o peão de a por trás.
Ke5 Rb1 | O rei vai à frente dos peões.
g6 a2 | Ameaça mate, e o preto se entrega.
Rxa2 Kg7 | O peão preto sumiu.
Ra7+ Kh6 | De volta à sétima fila.
g7 Rb8 | A torre preta fica presa em g8 e b8.
Ke6 | O rei escolta o outro peão. Vitória.
= A ordem das coisas
1. **Torre atrás** do peão dele, se possível.
2. Rei à **frente** dos seus peões, para apoiar e fugir dos xeques.
3. Avance os dois, com no máximo **uma fila** de diferença.
4. Olhe se há **mate** antes de contar a promoção.
? Você tem dois peões ligados, e ele tem um passado. Onde a sua torre rende mais? | Atrás do peão dele | Na frente dos seus peões | Ao lado do seu rei | Na primeira fila | De lá ela vigia o peão e ainda dá xeques na sétima.
? [6k1/1R6/6P1/5PK1/8/p7/8/r7 w - - 0 1] As brancas jogam. Qual é o melhor lance? | Rb8+, e depois f6 mate | Rb3, contra o peão de a | f6, avançando logo | Kh6, com o rei | A torre dá xeque, e o peão dá mate em g7.
? Por que a torre na frente do próprio peão passado atrapalha? | Se ela sai, o peão cai ou fica parado | Ela não pode dar xeques | O rei não consegue passar | O peão não pode ser defendido | O peão precisa da casa onde ela está.
? Como avançam os dois peões ligados? | Juntos, uma fila de diferença no máximo | Um até o fim e depois o outro | Só depois de trocar as torres | Sem a ajuda do rei | Separados, eles podem ser bloqueados.
c Dois ligados contra um passado, com torres: três tarefas. = Torre atrás do peão dele, rei à frente dos seus, peões juntos.
r Torre atrás do peão dele. ; Os ligados dão mate, além de promover. ; Avance junto com o rei.
t t2pp:win:5
# Quando a Philidor dá errado | salvar a partida depois de perder a sexta fila. | A Philidor empata fácil, se a torre chegar à sexta. E se ela não chegar?
= A primeira salvação: torre atrás do peão | 4k3/R7/5K2/4P3/8/8/8/1r6 b - - 0 1 | draw
O rei branco já está na sexta e ameaça mate. Dar xeque em f1 **perde**: o rei vai a e6, e o xeque só ajudou.

O lance certo é **Re1**, com a torre **atrás do peão**. Se o rei branco sair para e6, o peão tapa a coluna e a ameaça de mate chega mais devagar.
= A segunda: rei no lado curto | 4R3/6k1/4K3/4P3/8/8/8/r7 w - - 0 1 | draw
Quando precisar sair da frente do peão, o rei vai para o **lado curto**, o que tem menos colunas. Contra um peão de e, é o lado de **g** e **h**.

A torre precisa do **lado longo**, com espaço para xeques **de lado**. Se o rei ficasse desse lado, ele mesmo atrapalharia.
! Tudo na ordem | 4k3/R7/5K2/4P3/8/8/8/1r6 b - - 0 1 | Você joga de pretas.
Re1 Ke6 | Torre atrás do peão.
Kf8 Ra8+ | O rei vai para o lado curto.
Kg7 Re8 | O branco prepara o avanço.
Ra1 Rd8 | A torre passa ao lado longo.
Ra6+ Rd6 | Xeque de lado.
Ra8 | E a torre volta para a oitava. O branco não progride.
= A defesa passiva | 1r2k3/R7/4PK2/8/8/8/8/8 w - - 0 1 | win
Se a torre fica **parada na oitava**, só evitando o mate, o branco troca de lado: **Rh7**, com mate em h8 na ideia. O preto não tem resposta.
= A exceção | 1r4k1/R7/5KP1/8/8/8/8/8 w - - 0 1 | draw
Contra peões de **cavalo** e de **torre** (b, g, a, h), a defesa passiva **empata**. O branco não tem espaço do outro lado para trocar de flanco com a torre.
? [4k3/R7/5K2/4P3/8/8/8/1r6 b - - 0 1] As pretas jogam. Que lance empata? | Re1 | Rf1+ | Rb8 | Rb6+ | A torre atrás do peão tira força do avanço.
? Contra um peão de e, para que lado vai o rei que defende? | Para o lado curto, g e h | Para o lado longo, a e b | Para a frente do rei branco | Para o centro | O lado longo é da torre, para os xeques.
? Torre parada na oitava contra um peão de g na sexta: | Empata | Perde sempre | Ganha o peão | Leva mate em dois | A torre branca não tem como trocar de lado.
? Por que a torre que defende quer o lado longo? | Tem espaço para dar xeques de longe | Fica perto do próprio rei | Protege a casa de promoção | Ataca o rei por trás do peão | Com três colunas de distância, o rei não a alcança.
c Philidor falhou: duas regras para se salvar. = Torre atrás do peão. Rei no lado curto e torre no lado longo.
r Torre atrás do peão, não xeque. ; Rei no lado curto, torre no longo. ; Passiva só contra peões de a, b, g e h.
t phix:draw:4 ; phix:win:3
## Todos os peões de um lado | Um peão a mais que quase nunca basta.
# Torre e dois contra torre e um | defender e saber quando se perde. | Peões num lado só: o rei que defende já está perto. Por isso o normal é empate.
= Por que empata | 6k1/R7/6p1/8/5KPP/8/8/1r6 w - - 0 1 | draw
O defensor tem três coisas boas: o **rei já está na frente** dos peões, a **torre é ativa** e cada **troca de peão** o deixa mais perto da Philidor.

O plano dele é trocar um peão e chegar a torre contra torre e **um** peão, com o rei na frente.
= Quando perde | 5k2/2R3p1/8/6PK/7P/r7/8/8 w - - 0 1 | win
Perde quando o rei fica **preso na oitava** e a torre branca domina a **sétima**. O rei branco entra em g6, e o peão que defende cai.
! O rei entra | 5k2/2R3p1/8/6PK/7P/r7/8/8 w - - 0 1 | A torre na sétima e o rei em g6 trabalham juntos.
Kg6 Ra4 | O rei ocupa a melhor casa.
h5 Ra5 | O peão apoia de trás.
Rf7+ Kg8 | O rei preto tem de recuar.
Rxg7+ Kh8 | Caiu o único peão.
Re7 | Ameaça mate na oitava. Vitória.
= O que fazer de cada lado
**Quem defende**: rei fora da oitava fila, torre dando xeques por trás ou de lado, trocar peão sempre que der.

**Quem ataca**: não troque peões à toa. Procure prender o rei na oitava e entrar com o seu.
? Torre e dois contra torre e um, todos do mesmo lado. O resultado normal é: | Empate | Vitória de quem tem dois | Vitória de quem tem um | Depende da cor das casas | O rei que defende já está perto.
? Você defende com um peão contra dois. Que troca ajuda? | Trocar um par de peões | Trocar a torre pelos peões | Nenhuma troca | Trocar o rei de lado | Contra um peão só, vale a Philidor.
? [5k2/2R3p1/8/6PK/7P/r7/8/8 w - - 0 1] As brancas jogam. Qual é o lance mais forte? | Kg6 | Rc8+ | Rxg7 | h5 | Se tomar em g7 já, o rei preto captura a torre.
? Qual é o maior erro de quem defende esse final? | Deixar o rei preso na oitava | Dar xeques com a torre | Trocar um peão | Pôr a torre atrás dos peões | Com a torre branca na sétima, o rei não sai mais.
c Torre e dois contra torre e um no mesmo flanco: resultado? = Empate, se o rei não ficar preso na oitava fila.
r O normal é empate. ; Defendendo, troque peões. ; Atacando, prenda o rei na oitava.
t t21:draw:3 ; t21:win:3
# Torre e três contra torre e dois | montar a defesa com h5. | Mais um peão de cada lado. A ideia da defesa cabe em um lance.
= O lance que facilita tudo | 8/6k1/6p1/R6p/5P1P/1r4P1/6K1/8 w - - 0 1 | draw
Com os peões em **g6 e h5**, o branco não consegue avançar o de g sem trocar. Cada troca aproxima o empate. Por isso, defendendo três contra dois, jogue **h5** assim que puder.

A torre preta fica **atrás** ou na **segunda fila**, atacando o rei e os peões.
! A troca que simplifica | 8/6k1/6p1/R6p/5P1P/1r4P1/6K1/8 w - - 0 1 | O branco tenta avançar.
f5 gxf5 | O avanço obriga a uma troca.
Rxf5 Kg6 | O rei preto já está na frente.
Rg5+ Kh6 | Sobram dois contra um: empate, como na lição anterior.
= Sem h5, fica difícil | 8/6kp/R5p1/8/6PP/5PK1/1r6/8 w - - 0 1 | draw
Sem h5, o branco ganha **espaço** com g4 e h4 e ameaça h5 por conta própria. Ainda é empate com boa defesa, mas o preto precisa achar mais lances.

Quem ataca deve evitar que o outro jogue h5: um peão branco em **g4** cedo já dificulta.
= O que não fazer
- Não deixe a torre **passiva**, só guardando peões.
- Não deixe o rei ir para a **oitava** sem necessidade.
- Não troque **torres** sem calcular o final de peões: três contra dois costuma perder.
? Torre e dois peões contra torre e três, mesmo lado. Que lance de peão ajuda a defesa? | h5 | g5 | f5 | h6 | Ele segura o avanço de g4.
? Defendendo três contra dois com torres, o que as trocas de peão fazem? | Aproximam do empate | Aproximam da derrota | Não mudam nada | Só ajudam quem ataca | Menos peões, menos chances de ganhar.
? Por que não trocar as torres sem calcular? | Final de peões com um a menos costuma perder | Sem torres, o rei fica exposto a muitos xeques | A torre vale mais do que três peões juntos | Só quem tem mais peões pode trocar | Sem torres, o peão a mais pesa muito.
? Quem ataca com três contra dois quer impedir h5. Que avanço ajuda? | g4 | h3 | f3 | h5 | O peão de g4 controla h5.
c Três contra dois com torres: qual é o melhor esquema da defesa? = Peões em g6 e h5, torre ativa atrás ou na segunda fila.
r Jogue h5 cedo. ; Torre ativa sempre. ; Troca de peão sim, troca de torre só com cálculo.
t t32:draw:5
# Torre e quatro contra torre e três | conhecer o final de torre mais comum entre mestres. | Aparece o tempo todo. Quem conhece a posição certa empata sem sofrer.
= A posição certa | 8/R4pk1/6p1/7p/4P2P/5PP1/1r6/6K1 w - - 0 1 | draw
Peões em **f7, g6 e h5**, torre ativa e rei em g7. O branco pode tentar por muito tempo, mas não passa.

O lance que monta tudo é, de novo, **h5**.
! O rei não acha abrigo | 8/R4pk1/6p1/7p/4P2P/5PP1/1r6/6K1 w - - 0 1 | A torre preta incomoda de longe.
Kf1 Rb1+ | Xeque por trás.
Ke2 Rb2+ | Outro.
Ke3 Rb3+ | O rei avança, e os xeques continuam.
Kf4 Rb2 | Agora ela ataca g2 e g3 por trás. O branco não tem como melhorar.
= A versão difícil | 6k1/2R2pp1/7p/4P2P/5PP1/r5K1/8/8 w - - 0 1 | -
Aqui o preto não jogou h5: o **branco** jogou. Os peões de g7 e h6 ficaram **travados**, e o rei preto não tem ar. O branco tem espaço e chances reais de ganhar.

A diferença entre as duas posições é **um lance de peão**, feito a tempo ou não.
= O avanço e5
O plano de quem ataca é **e4, f4 e e5**, para prender o peão de f7 e abrir caminho com f5 ou e6. Quem defende responde com xeques por trás e com a torre pressionando o peão de trás.
? Quatro contra três com torres. Qual é o esquema de peões da defesa? | f7, g6 e h5 | f6, g7 e h6 | f5, g6 e h7 | f7, g7 e h6 | Com h5, o branco não ganha espaço.
? O que muda se o branco conseguir jogar h5 primeiro? | Os peões de g7 e h6 ficam travados | O preto ganha um peão | O rei branco fica exposto | A torre branca fica passiva | O preto perde ar e espaço.
? Qual é o plano de quem tem quatro peões? | Avançar e4, f4 e e5 | Trocar todos os peões | Levar o rei ao canto | Deixar a torre na primeira fila | O avanço fixa f7 e abre caminho.
? Onde a torre que defende rende mais? | Atrás dos peões e do rei branco | Ao lado do próprio rei | Na frente dos peões brancos | Presa em f7 | De lá ela dá xeques e ataca peões.
c Quatro contra três com torres: o esquema para empatar. = Peões em f7, g6 e h5, rei em g7 e torre ativa por trás.
r f7, g6 e h5. ; O primeiro a jogar h5 sai na frente. ; Torre por trás, dando trabalho.
t t43:draw:5
## Bispo e dama: passar ou trancar | Barreiras que valem meio ponto.
# Bispos da mesma cor | ganhar com o rei ao lado e segurar com o rei na frente. | Com bispos da mesma cor, o defensor não pode simplesmente trocar o bispo pelo peão. O rei decide.
= O rei na frente empata | 1b2k3/8/8/3KP1B1/8/8/8/8 w - - 0 1 | draw
Se o rei que defende chega à **frente do peão**, em uma casa que o bispo branco **não ataca**, ninguém o tira dali. Empate.
= O rei ao lado perde, às vezes | 2KB4/1P6/2k5/8/8/8/7b/8 w - - 0 1 | win
O peão está em b7, e o bispo preto controla **b8** pela diagonal h2-b8. O branco precisa **expulsá-lo**, oferecendo a troca de bispos nessa diagonal.

O lugar para isso é a diagonal curta, a7-b8. O rei preto corre para vigiar a7, e o branco ganha um tempo no caminho.
! O tempo que faltava | 2KB4/1P6/2k5/8/8/8/7b/8 w - - 0 1 | O bispo branco quer chegar a a7 e b8.
Bh4 Kb5 | Ameaça Bf2 e Ba7.
Bf2 Ka6 | O rei preto chega a tempo.
Bc5 Bg3 | Um lance de espera: o bispo preto tem de se mexer.
Be7 Kb6 | Agora o branco ameaça ir pelo outro lado.
Bd8+ Kc6 | Xeque, para ganhar um tempo.
Bh4 Bh2 | O bispo preto está mal, e o ataque veio com tempo.
Bf2 Bf4 | O rei preto não chega mais a a6.
Ba7 Bh2 | E agora b8.
Bb8 | Os bispos se trocam, e o peão promove.
= Dois peões: separe | 3b4/4k3/8/3P2P1/4KB2/8/8/8 w - - 0 1 | win
Com **dois** peões afastados, o bispo e o rei não dão conta dos dois. O rei branco escolta um, e o outro prende o bispo. **Quanto mais longe um do outro, melhor.**
= Regra das diagonais
O bispo que defende precisa de uma diagonal com pelo menos **quatro casas** úteis. Contra peões perto da **borda**, uma das diagonais é curta, e o ataque ganha mais vezes.
? Bispos da mesma cor e um peão. Quando é empate certo? | Rei na frente do peão, em casa que o bispo não ataca | Rei atrás do peão, com o bispo na mesma diagonal | Rei ao lado do bispo, longe do peão | Rei no canto da cor do bispo | Nada consegue tirá-lo dali.
? O bispo dele controla a casa de promoção. Como se tira esse bispo de lá? | Oferecendo a troca na mesma diagonal | Dando xeques com o rei | Avançando outro peão | Pondo o bispo na outra cor | Se ele troca, o seu rei toma e o peão passa.
? Com dois peões a mais, como você os prefere? | Afastados um do outro | Dobrados | Bloqueados na mesma cor | Os dois na borda | O bispo só cuida de um lado.
? Por que peões perto da borda ganham mais vezes nesse final? | Uma das diagonais do defensor é curta | O rei preto não chega à borda | O peão promove com xeque | O bispo branco fica mais forte | Falta espaço para o bispo que defende.
c Bispos da mesma cor, um peão a mais: quem decide? = O rei que defende. Na frente do peão empata. Ao lado, pode perder.
r Rei na frente segura. ; Ofereça a troca de bispos na diagonal. ; Dois peões: longe um do outro.
t bbp:win:3 ; bbp:draw:2 ; bbpp:win:2
# Dama contra torre e peão | montar a barreira que a dama não derruba. | A dama vale muito mais que a torre. Mesmo assim, há um bloqueio perfeito.
= A barreira | 6k1/5p2/6r1/3KQ3/8/8/8/8 w - - 0 1 | draw
A torre está em **g6**, protegida pelo peão de **f7**. Ela fecha a sexta fila e a coluna g. O rei branco **não consegue passar**.

O preto só alterna: torre de g6 a e6, ou o rei de g8 a g7. A dama sozinha não ganha.
= As condições
1. O peão está na **casa inicial**: b7, c7, d7, e7, f7 ou g7.
2. A torre fica em uma casa **protegida por ele**.
3. O rei fica **perto do peão**, atrás da barreira.
4. O rei branco está do **lado de fora**.
= O peão avançado não serve | 8/4Q3/6k1/5p2/4r3/5K2/8/8 w - - 0 1 | win
Com o peão mais à frente, sobra espaço **atrás** dele. A dama dá a volta, o rei preto fica exposto, e a barreira abre.
= O peão da borda também não | 8/pk6/1r6/3KQ3/8/8/8/8 w - - 0 1 | win
Com o peão em **a7**, a torre só tem **b6** como apoio, e o rei branco consegue entrar. A borda não dá espaço para alternar.
= Um descuido basta | 4k3/4p3/4r3/2Q3K1/8/8/8/8 w - - 0 1 | win
Mesmo com o peão certo, o rei precisa estar no lugar. Aqui a dama **crava** a torre e ganha.
! A cravada | 4k3/4p3/4r3/2Q3K1/8/8/8/8 w - - 0 1 | O rei preto está na linha errada.
Qc8+ Kf7 | O xeque leva o rei para a mesma diagonal da torre.
Qc4 Kf8 | A torre está cravada: não pode sair da linha do rei.
Qxe6 | A dama toma, e a barreira acabou.
? [6k1/5p2/6r1/3KQ3/8/8/8/8 w - - 0 1] Por que as brancas não ganham? | O rei delas não passa pela torre protegida | A dama não pode dar xeques | O peão preto vai promover | Falta um lance antes do afogamento | A torre fecha a sexta fila e a coluna g.
? Dama contra torre e peão: onde o peão deve estar para a barreira funcionar? | Na casa inicial, longe da borda | Na quinta fila | Na coluna a ou h | A um passo de promover | Atrás dele não sobra espaço para a dama.
? Quem protege a torre na barreira? | O peão | O rei | Ninguém | O outro peão adversário | Por isso ela pode ficar parada diante da dama.
? Com o peão em a7 e a torre em b6, contra a dama: | A dama costuma ganhar | É sempre empate | A torre ganha a dama | O peão promove | A borda não deixa espaço para alternar.
c Dama contra torre e peão: as peças da barreira. = Peão na casa inicial, torre protegida por ele e rei atrás.
r Peão em casa, torre protegida, rei atrás. ; Peão avançado ou da borda não serve. ; Cuidado com a cravada.
t dxt:draw:4 ; dxt:win:2
# Dama e peão contra torre e dois peões | usar o mesmo bloqueio com mais peões. | A barreira continua valendo com um peão a mais de cada lado, se a torre tiver a casa certa.
= A barreira com dois peões | 8/1Q3pk1/6p1/5r2/7P/6K1/8/8 w - - 0 1 | draw
Peões em **f7 e g6**, torre em **f5**, protegida pelo de g6. A quinta fila está fechada. O preto alterna a torre entre **f5 e h5**, ou mexe o rei.

O peão branco de h4 não ajuda: se avança a h5, cai.
= A casa da torre depende do peão branco | 8/1Q3pk1/4r1p1/8/5P2/6K1/8/8 w - - 0 1 | win
O branco tem o peão em **f4**, e a torre está em **e6**. Agora existe a alavanca **f5**, que abre a barreira. O rei branco entra por g5.

Com a mesma estrutura e a torre em **f5**, na frente do peão, seria empate. A torre **bloqueia** o peão.
= A regra
1. Descubra **que avanço de peão** abre a sua barreira.
2. Ponha a torre na casa que **impede** esse avanço, protegida por um peão.
3. Depois, só alterne. Não corra atrás do peão branco.
! Alternar e esperar | 8/1Q3pk1/6p1/5r2/5P2/6K1/8/8 w - - 0 1 | A torre em f5 bloqueia o peão de f4.
Kg4 Rh5 | A torre pode alternar porque o peão continua parado.
Qc7 Rf5 | De volta à casa do bloqueio.
Qd7 Kg8 | Ou então mexe o rei.
Qd8+ Kg7 | A dama dá xeques, mas não há mais nada.
= Quem ataca
Não troque o seu único peão. Tente provocar um avanço dos peões pretos, porque cada avanço abre um buraco para a dama e o rei.
? [8/1Q3pk1/6p1/5r2/5P2/6K1/8/8 w - - 0 1] O que a torre preta faz em f5? | Bloqueia o peão de f4 | Ataca a dama branca | Prepara um xeque em f3 | Defende o peão de f7 | Sem f5, o branco não abre a barreira.
? Você vai montar a barreira. O que descobre primeiro? | Que avanço de peão pode abri-la | Quantos xeques a dama tem | Qual é a cor da casa do rei | Quantos lances faltam para o empate | A torre vai para a casa que impede esse avanço.
? Barreira montada e segura. O que fazer? | Alternar lances e esperar | Atacar o peão branco com o rei | Avançar os dois peões | Trocar a torre pelo peão | Qualquer aventura abre a posição.
? Como quem tem a dama tenta ganhar? | Provocando avanços dos peões pretos | Trocando o único peão | Dando xeques sem parar | Levando o rei para longe | Cada avanço deixa um buraco.
c Dama e peão contra torre e dois: onde pôr a torre? = Na casa que bloqueia o avanço de peão dele, protegida por um peão seu.
r Torre protegida e bloqueando. ; Descubra a alavanca dele. ; Depois, só esperar.
t dpt:draw:4 ; dpt:win:2
`,
fin8: String.raw`
## Ideias de mestre | Ganhar sem pressa.
# Gato e rato | melhorar tudo antes de agir. | Você está melhor, e ele não tem o que fazer. A pressa é o único jeito de estragar.
= O adversário só espera | 7r/2R5/1p3kp1/pP3p1p/P2K1P1P/6P1/8/8 w - - 0 1 | win
Olhe para as peças pretas. A torre precisa cuidar do peão de **b6** e da oitava fila. O rei precisa cuidar de **g6**. Ninguém pode atacar nada.

Quando o adversário só tem **lances de espera**, você é o gato: pode levar o tempo que quiser.
= A regra: não tenha pressa
Antes do lance decisivo, faça uma lista:
1. O meu **rei** está na melhor casa?
2. A minha **torre** está na melhor casa?
3. Tenho um **lance de peão** guardado?
4. Ele tem algum contra-ataque? Se tiver, **tire primeiro**.

Só depois de melhorar tudo, abra a posição. Muitas vezes ele erra antes, porque é cansativo só esperar.
! O rei passeia até o alvo | 7r/2R5/1p3kp1/pP3p1p/P2K1P1P/6P1/8/8 w - - 0 1 | O alvo é b6. A torre já está na sétima.
Kd5 Rb8 | A torre preta fica presa ao peão.
Kc6 Ke6 | O rei branco encosta em b6.
Rb7 Rd8 | A troca de torres seria perdida para o preto.
Kxb6 | Peão ganho, e o de b5 vira passado.
= Repetir a posição também é arma
Repetir **uma vez** não custa nada. Mostra que ele não tem plano e pode trazer um erro. Só cuidado com a terceira vez, que empata.
? O que é jogar de gato e rato em um final? | Melhorar as peças com calma, porque o outro só espera | Atacar o rei adversário com todas as peças de uma vez | Trocar todas as peças o mais rápido possível | Perseguir a torre adversária com o seu rei | Sem contra-ataque dele, o tempo é seu.
? [7r/2R5/1p3kp1/pP3p1p/P2K1P1P/6P1/8/8 w - - 0 1] As brancas jogam. Qual é o alvo do rei branco? | O peão de b6 | O peão de g6 | A torre preta | O peão de h5 | A torre preta fica presa na defesa dele.
? Você está melhor, e ele tem uma única chance de contra-ataque. O que fazer primeiro? | Tirar essa chance | Correr com o peão | Trocar os reis de lado | Repetir a posição três vezes | Depois disso, a vantagem não foge.
? Repetir a posição uma vez, quando você está ganhando: | Pode ajudar, sem custo | Perde a vantagem | Empata na hora | É proibido | Só a terceira repetição empata.
c Gato e rato: quando usar? = Quando o adversário só tem lances de espera e nenhum contra-ataque.
r Liste o que falta melhorar. ; Tire o contra-ataque antes. ; Abra a posição só no fim.
t gato:win:4
# O princípio das duas fraquezas | esticar a defesa até ela arrebentar. | Um problema só, o defensor resolve. Dois, em lados opostos, quase nunca.
= Uma fraqueza não basta
Se o adversário tem **um** ponto fraco, ele põe uma peça ali e segura. Então o trabalho é criar um **segundo** problema, de preferência **longe** do primeiro.

A peça que defende não consegue estar nos dois lugares.
= Os dois lados do tabuleiro | 8/8/3k2p1/5p1p/P2K1P1P/6P1/8/8 w - - 0 1 | win
Primeira fraqueza: o **peão passado** de a4, que alguém precisa parar. Segunda: os peões de **g6, f5 e h5**, que precisam do rei para se defender.

O rei preto é um só.
! Um puxa, o outro come | 8/8/3k2p1/5p1p/P2K1P1P/6P1/8/8 w - - 0 1 | O passado serve de isca.
a5 Kc6 | O rei preto vai parar o peão.
a6 Kb6 | Mais longe ainda.
Ke5 Kxa6 | O branco entrega o peão e vai para o outro lado.
Kf6 Kb5 | Chegou à segunda fraqueza.
Kxg6 Kc4 | Os peões caem um a um.
Kxf5 | O rei preto está a cinco colunas. Vitória.
= Com peças, a ideia é a mesma | 8/3n4/2k3p1/5p1p/P1K2P1P/B5P1/8/8 w - - 0 1 | win
O **bispo** trabalha nos dois lados de uma vez. O **cavalo**, não. Por isso, com peões nos dois flancos, o bispo costuma ser melhor, e o princípio funciona ainda mais.
= Como criar a segunda
- Avançar peões no outro flanco para **trocar** e abrir uma entrada.
- Fixar um peão dele em uma casa que a sua peça ataca.
- Ameaçar entrar com o rei de um lado, e mudar de lado quando ele responder.
? O que diz o princípio das duas fraquezas? | Um segundo problema longe do primeiro quebra a defesa | Dois peões fracos seus valem o mesmo que uma torre | Todo final se decide no segundo erro do relógio | Quem tem duas fraquezas deve propor empate | A peça que defende não chega aos dois lados.
? [8/8/3k2p1/5p1p/P2K1P1P/6P1/8/8 w - - 0 1] Para que serve o peão branco de a4? | Atrair o rei preto para longe | Proteger o rei branco | Bloquear os peões pretos | Ganhar a oposição | Enquanto isso, o rei branco ganha os outros peões.
? Ele defende bem a única fraqueza que tem. O que fazer? | Criar outra no lado oposto | Atacar a mesma com mais força | Trocar o rei de casa | Aceitar o empate | Um ponto só costuma ser defensável.
? Peões nos dois lados do tabuleiro. Que peça menor costuma ser melhor? | O bispo | O cavalo | Tanto faz | Nenhuma | Ele alcança os dois flancos no mesmo lance.
c Duas fraquezas: por que em lados opostos? = Porque a mesma peça não consegue defender os dois.
r Uma fraqueza se defende. ; Crie a segunda longe. ; Mude de lado mais rápido que ele.
t duasf:win:4
# Finais complexos de rei e peões | escolher o lance de peão certo e guardar tempos. | Com muitos peões, a oposição não resolve sozinha. Os tempos de reserva decidem.
= Conte os tempos de reserva | 8/8/7p/3Kp3/4Pk2/8/7P/8 w - - 0 1 | win
No centro, quem jogar com o rei perde o peão: **zugzwang** para os dois. Então ganha quem tiver o **último lance de peão**.

O branco tem o de h2, e o preto o de h6. Parece igual. Mas o peão de **h2** ainda pode andar uma **ou** duas casas, e isso é uma escolha.
! Uma casa ou duas? | 8/8/7p/3Kp3/4Pk2/8/7P/8 w - - 0 1 | Com h4, viria h5, e a vez seria do branco. Perderia.
h3 h5 | Só uma casa.
h4 Kg4 | Agora acabaram os lances de peão, e a vez é do preto.
Kxe5 | O peão central caiu.
= A regra
- Peão na **casa inicial**: guarde-o. Ele escolhe entre um e dois passos.
- Conte os lances de peão **dos dois lados** antes de travar o centro.
- Número **par** ou **ímpar** muda quem fica em zugzwang.
= O passado protegido | 8/8/3k1p2/2pP3p/2PK3P/8/8/8 w - - 0 1 | win
O peão de d5 é **passado e protegido** pelo de c4. O rei preto nunca pode ir muito longe dele. O rei branco, sim, pode passear.
! O rei passeia, o outro vigia | 8/8/3k1p2/2pP3p/2PK3P/8/8/8 w - - 0 1 | Há um só lance que ganha.
Ke4 Kd7 | O branco vai buscar os peões da direita.
Kf5 Ke7 | O preto não pode largar d5.
Kg6 Kd6 | O rei branco entra.
Kxf6 | Um peão a mais e o passado protegido continuam.
= O método de análise
1. Quem tem **passado**? Protegido ou distante?
2. Há **ruptura** para algum lado?
3. Quantos **tempos** de peão cada um tem?
4. Onde os reis **entram**?

Calcule nessa ordem. Finais de peões se resolvem com contas, não com impressão.
? [8/8/7p/3Kp3/4Pk2/8/7P/8 w - - 0 1] As brancas jogam. Que lance de peão ganha? | h3 | h4 | Nenhum | Tanto faz | Com h4 h5 a vez seria das brancas, e elas perderiam.
? Por que guardar um peão na casa inicial? | Ele pode andar uma ou duas casas | Ele não pode ser capturado | Ele vale mais pontos | Ele protege o rei | Essa escolha acerta a vez no zugzwang.
? O que torna forte o passado protegido? | O rei adversário fica preso a ele | Ele sempre promove com xeque | Ele não precisa andar nunca | Ele troca as peças sozinho | Enquanto um rei vigia, o outro passeia.
? Centro travado em zugzwang para os dois. Quem ganha? | Quem fizer o último lance de peão | Quem tiver o rei mais à direita | Quem jogar primeiro com o rei | Quem tiver mais peões dobrados | O outro terá de mexer o rei.
c O que são tempos de reserva? = Lances de peão que passam a vez sem piorar a posição.
r Guarde o peão que ainda não andou. ; Conte os tempos dos dois. ; Passado protegido solta o seu rei.
t reipe:win:3 ; reipe:draw:2
## Peças em ação | O cavalo, o rei e a dama no fim da partida.
# Os prazeres do cavalo | usar o cavalo em posições fechadas. | O bispo corre mais. Mas ele só pisa em metade das casas, e o cavalo vai a todas.
= Contra o bispo mau | 8/8/p1K1p1k1/1p1pP2p/bPNP3P/P7/8/8 w - - 0 1 | win
Os peões pretos de **a6, b5, d5, e6 e h5** estão todos em casas **claras**, a cor do bispo. Ele é um **bispo mau**: os próprios peões tiram as casas dele.

O cavalo entra pelas casas **escuras**, onde ninguém o incomoda, e ataca justamente os peões que o bispo não consegue defender.
! O cavalo escolhe o alvo | 4bk2/8/3K4/p2p1p1p/P2PNP1P/8/8/8 w - - 0 1 | O cavalo está atacado. Para onde ele vai?
Nc5 Kg7 | Uma casa escura, fora do alcance do bispo.
Nb7 Kf8 | O alvo é o peão de a5.
Nxa5 Bxa4 | O preto recupera um.
Kxd5 | Mas o centro caiu, e o peão de d passou.
= Onde o cavalo rende mais
- Posição **fechada**, com peões travados.
- Peões de **um lado só** do tabuleiro.
- Peões dele na cor do bispo dele.
- Uma casa **avançada** que nenhum peão alcança.
= O truque do garfo | 4b3/8/1K2kp2/p2N2p1/P5P1/5P2/8/8 w - - 0 1 | win
Em finais, o garfo aparece mais, porque os reis saem para o meio. Antes de cada lance de rei, olhe para que casas o cavalo dá **xeque**.

Aqui **Nc7+** ataca o rei de e6 e o bispo de e8 ao mesmo tempo.
! Rei e bispo | 4b3/8/1K2kp2/p2N2p1/P5P1/5P2/8/8 w - - 0 1 | O rei preto pisou na casa errada.
Nc7+ Kd6 | Garfo.
Nxe8+ Ke7 | O bispo caiu, e com xeque.
Kxa5 Kxe8 | O branco devolve o cavalo.
Kb6 | O peão de a corre sozinho.
= O ponto fraco dele
O cavalo é **lento** e não perde tempo: a cada lance muda de cor. Contra um passado na **borda**, ele sofre muito. Se houver corrida dos dois lados, prefira o bispo.
? Em que posição o cavalo costuma ser melhor que o bispo? | Fechada, com peões travados | Aberta, com peões nos dois lados | Com peões passados na borda | Sem nenhum peão | O bispo bate nos próprios peões.
? O que é um bispo mau? | O que anda na cor dos próprios peões | O que está atrás do rei | O que ficou na casa inicial | O que não dá xeque | Os peões tiram as casas dele.
? [4b3/8/1K2kp2/p2N2p1/P5P1/5P2/8/8 w - - 0 1] As brancas jogam. Que lance ganha uma peça? | Nc7+ | Nxf6 | Nf4+ | Kxa5 | O cavalo ataca o rei e o bispo.
? Contra que tipo de peão passado o cavalo sofre mais? | O da borda | O do centro | O dobrado | O bloqueado na terceira | Na borda ele tem menos casas para dar a volta.
c Cavalo contra bispo: três sinais de que o cavalo é melhor. = Posição fechada, peões de um lado só e peões dele na cor do bispo.
r Casas da outra cor são do cavalo. ; Procure garfos com xeque. ; Fuja de corridas na borda.
t cava:win:4
# O rei como peça de combate | tratar o rei como uma peça de ataque. | Sem damas, o rei vale mais que uma peça menor. Quem entra primeiro costuma ganhar.
= Entrar vale mais que um peão | 3k4/8/6p1/p4p1p/P4P1P/4K1P1/8/8 w - - 0 1 | win
O material está igual. A diferença é um **passo**: o branco joga, e só **Kd4** ganha. O rei dele chega ao peão de a5 antes de o preto fechar a porta.
! Um passo à frente | 3k4/8/6p1/p4p1p/P4P1P/4K1P1/8/8 w - - 0 1 | Qualquer outro lance empata.
Kd4 Ke7 | O rei preto tenta barrar.
Kc5 Ke6 | Tarde: o branco já está na quinta fila.
Kb5 Kd5 | O peão de a5 não se salva.
Kxa5 | E o de a4 vira um passado distante.
= Travar antes de entrar | 8/3k2p1/5p2/p2K4/P4PP1/8/8/8 w - - 0 1 | win
O rei branco está muito bem. Antes de ir buscar o peão de a5, ele joga **f5**, e os peões pretos da direita ficam **congelados**. Agora o rei pode sair sem medo.
! Primeiro a tranca | 8/3k2p1/5p2/p2K4/P4PP1/8/8/8 w - - 0 1 | Tire o contra-ataque e depois passeie.
f5 Ke7 | O peão de g7 não consegue mais ajudar.
Kc5 Kd7 | O alvo é a5.
Kb5 Ke7 | O preto só espera.
Kxa5 | O resto é técnica.
= Com torres, também | 5k2/p1p4R/1pr5/3p1pP1/P2P1P2/2P2K2/8/8 w - - 0 1 | win
**Capablanca contra Tartakower, Nova York, 1924.** O peão de c3 vai cair. Capablanca nem defende: joga **Kg3**, e o rei vai a h4, g5 e f6. Ele entrega dois peões para o rei chegar ao lado do passado.
! O rei mais famoso dos finais | 5k2/p1p4R/1pr5/3p1pP1/P2P1P2/2P2K2/8/8 w - - 0 1 | Os peões valem menos que a casa f6.
Kg3 Rxc3+ | O primeiro peão.
Kh4 Rf3 | O rei continua.
g6 Rxf4+ | O segundo.
Kg5 Re4 | Escondido do lado do peão de f5: Capablanca não o toma.
Kf6 | Rei, torre e peão juntos ameaçam mate.
= Quando não sair
Com **damas** no tabuleiro ou várias peças pesadas, o rei ainda corre perigo. A hora de centralizar chega quando o adversário não tem mais como dar **mate**.
? Material igual em um final de peões. O que costuma decidir? | Qual rei entra primeiro | Quem tem o peão mais central | Quem jogou mais rápido | A cor das casas dos peões | O rei ativo ganha peões.
? [3k4/8/6p1/p4p1p/P4P1P/4K1P1/8/8 w - - 0 1] As brancas jogam. Que lance ganha? | Kd4 | Kf3 | g4 | Ke2 | Só ele chega à quinta fila a tempo.
? Em Capablanca contra Tartakower, 1924, o que o branco entregou para o rei chegar a f6? | Dois peões | A torre | Um cavalo | Nada | A atividade do rei valia mais que eles.
? Antes de levar o rei para longe, o que fazer? | Travar os peões dele | Trocar o seu melhor peão | Dar três xeques | Voltar o rei à primeira fila | Sem contra-ataque, o passeio é seguro.
c Por que Capablanca não tomou o peão de f5 em 1924? = Porque ele servia de escudo contra os xeques.
r Entre primeiro. ; Trave o outro lado antes. ; Rei ativo vale peões.
t reifo:win:4
# Dama e peões: o passado manda | avaliar finais de dama pelo peão mais avançado. | Em finais de torre, conte peões. Em finais de dama, veja quem está mais perto de promover.
= Um peão avançado vale mais que dois atrasados | 8/2q2pk1/P5p1/3Q3p/7P/6P1/5PK1/8 w - - 0 1 | win
A dama escolta o peão **sozinha**. Ela não precisa do rei, porque controla sozinha a casa de promoção. É por isso que o passado manda.

Compare com a torre: ela quase sempre precisa do rei para promover.
! A dama abre caminho | 8/2q2pk1/P5p1/3Q3p/7P/6P1/5PK1/8 w - - 0 1 | O bloqueador é a dama preta.
Qb7 Qa5 | A dama branca ocupa a sétima e apoia a7.
a7 Kf6 | O preto não tem xeque perpétuo.
a8=Q Qxa8+ | Ele é obrigado a se trocar.
Qxa8 | Dama a mais.
= A dama no centro
A melhor casa da dama costuma ser no **centro**: dali ela apoia o peão, protege o rei e evita xeques. No exemplo, a dama em **d5** já fazia as três coisas.
= A defesa é o xeque perpétuo | 6k1/5p2/2P2Qp1/7p/7P/p5P1/q4P1K/8 w - - 0 1 | draw
Aqui os dois lados têm um passado. Quem promove primeiro ainda precisa escapar dos **xeques**. Com o rei aberto, muitos finais de dama empatam.

Por isso, **antes de avançar**, pergunte onde o seu rei vai se esconder. Atrás dos próprios peões, ou perto do rei adversário, para trocar as damas com xeque.
= Três regras
1. **Avance** o passado antes de ganhar outro peão.
2. **Dama no centro**, perto do passado.
3. **Rei protegido**, ou pronto para responder xeque com xeque.
? Em finais de dama, o que vale mais? | O peão passado mais avançado | O número de peões | O peão mais central | O peão dobrado | A dama o escolta sozinha.
? Qual é a grande arma de quem está pior em um final de dama? | O xeque perpétuo | A troca de damas | O avanço do rei | A torre na sétima | Um rei sem abrigo não escapa dos xeques.
? [8/2q2pk1/P5p1/3Q3p/7P/6P1/5PK1/8 w - - 0 1] As brancas querem promover o peão de a6. O que Qb7 faz? | Tira a dama preta do bloqueio e apoia a7 | Dá xeque ao rei preto | Protege o peão de h4 | Troca as damas à força e empata | A troca também serve: o peão corre.
? Por que o passado é ainda mais forte com damas do que com torres? | A dama o leva à promoção sem o rei | A dama não pode ser bloqueada | O peão promove uma fila antes | A torre não ataca peões | A torre quase sempre precisa da ajuda do rei.
c Finais de dama: o que contar primeiro? = Qual passado está mais avançado e se o rei tem abrigo contra os xeques.
r O passado mais avançado manda. ; Dama no centro. ; Cuide do rei antes de avançar.
t damap:win:4
`,
fin9: String.raw`
## Por puro prazer | Sem faixa de rating. Só coisas bonitas.
# Peças menores presas | reconhecer casas de onde a peça não sai mais. | Ganhar uma peça sem capturar com tática: só tirando todas as casas dela.
= O bispo que manda no cavalo | 8/8/6k1/n2B4/3K4/6P1/8/8 w - - 0 1 | - | d5b7 d5c6 d5c4 d5b3
O cavalo está na borda, em a5. O bispo está em **d5**, a **três colunas** de distância, na mesma fila. Conte as casas do cavalo: b7, c6, c4 e b3. **Todas** são do bispo.

Esse desenho se chama **dominação**. Funciona em qualquer borda: cavalo na borda, bispo a três casas, na mesma linha.
= O cavalo no canto | n7/6p1/B4k2/2K5/6P1/8/8/8 w - - 0 1 | win
No canto é ainda pior: só duas casas. O rei sozinho fecha as duas e depois busca a peça.
! Buscar no canto | n7/6p1/B4k2/2K5/6P1/8/8/8 w - - 0 1 | O cavalo de a8 só sai por b6 e c7.
Kc6 Ke6 | O rei tira as duas casas.
Kb7 Kd6 | O bispo ajuda por trás.
Kxa8 | Uma peça inteira, sem golpe nenhum.
= O bispo guloso | 8/8/1k3p2/p3p3/P3P3/8/4KPPb/8 w - - 0 1 | -
O bispo tomou um peão em **h2**. O branco responde **g3**, e a porta fechou. O rei vem por f1 e g2, e o bispo cai por dois peões.

O mesmo acontece em **a7**, com o peão em b6. Antes de tomar um peão da borda com o bispo, veja se existe **volta**.
! A porta fecha | 8/8/1k3p2/p3p3/P3P3/8/4KPPb/8 w - - 0 1 | O bispo preto está comendo sozinho.
g3 Kc5 | Fechado.
Kf1 Kb4 | O rei vai buscar.
Kg2 Bxg3 | O bispo se entrega por um peão.
fxg3 | Peça a mais.
= Use isso ao contrário
Se o cavalo **dele** está na borda, procure pôr o seu bispo a três casas. Se o **seu** cavalo precisa ir à borda, veja antes por onde ele volta.
? [8/8/6k1/n2B4/3K4/6P1/8/8 w - - 0 1] Quantas casas livres do bispo o cavalo preto tem? | Nenhuma | Uma | Duas | Quatro | b7, c6, c4 e b3 são todas do bispo.
? A que distância o bispo domina um cavalo na borda? | Três casas, na mesma linha | Uma casa, na diagonal | Encostado nele | No canto oposto | É o desenho clássico da dominação.
? Um bispo toma um peão em h2. Que lance pode prendê-lo? | g3 | f3 | h3 | g4 | O peão fecha a única diagonal de volta.
? Quantas casas tem um cavalo no canto? | Duas | Três | Quatro | Uma | Por isso ele é fácil de prender ali.
c O que é dominação? = Tirar todas as casas de uma peça sem precisar atacá-la.
r Cavalo na borda, bispo a três casas. ; Bispo em h2 ou a7: olhe a volta. ; O canto é a pior casa do cavalo.
t domin:win:4
# Tática nos finais | achar golpes com poucas peças no tabuleiro. | Menos peças não quer dizer menos golpes. Aqui estão os mais bonitos.
= Promover a torre | 8/8/1KP5/3r4/8/8/8/k7 w - - 0 1 | win
Este é o estudo mais famoso do xadrez, a **posição de Saavedra**, publicada em **1895**. Achavam que empatava. Fernando Saavedra, um padre, viu a vitória.

O final é a parte linda: se o peão vira **dama**, a torre preta se sacrifica e o branco fica com o rei preto **afogado**.
! O padre tinha razão | 8/8/1KP5/3r4/8/8/8/k7 w - - 0 1 | O rei desce a escada, e o peão não vira dama.
c7 Rd6+ | A torre não alcança a coluna c.
Kb5 Rd5+ | O rei desce um degrau de cada vez.
Kb4 Rd4+ | Se fosse para c5, viria Rd1 e Rc1.
Kb3 Rd3+ | Mais um degrau.
Kc2 Rd4 | A armadilha: c8=Q Rc4+ Qxc4 é afogamento.
c8=R Ra4 | Torre! Ameaça mate em a8.
Kb3 | Ameaça a torre e mate em c1. Não há como parar as duas.
= A torre louca | 2r5/7R/8/8/8/1k6/p7/K7 w - - 0 1 | draw
O rei branco **não tem casas**. Se a torre sumir, é afogamento. Então ela pode se oferecer **para sempre**, com xeque, e o preto não pode aceitar.
! Me capture, por favor | 2r5/7R/8/8/8/1k6/p7/K7 w - - 0 1 | O preto ameaça mate em c1.
Rb7+ Ka3 | Xeque.
Rb3+ Kxb3 | A torre se joga em cima do rei. Tomou: afogado.
= Promover a cavalo | 8/1q1P1k2/8/8/P7/6K1/8/8 w - - 0 1 | win
Se o peão vira dama, o preto dá xeques. Se vira **cavalo**, é ele que dá xeque, e com **garfo** na dama.
! Um cavalo vale mais | 8/1q1P1k2/8/8/P7/6K1/8/8 w - - 0 1 | Olhe as casas do cavalo em d8.
d8=N+ Kg6 | Xeque e ataque à dama.
Nxb7 | O branco ficou com cavalo e peão.
= O espeto | 4r3/1q6/8/8/8/5k2/3K4/4Q3 w - - 0 1 | win
Com os reis no meio, eles entram na linha das próprias peças. Um xeque de longe tira o rei da frente, e a peça de trás cai.
! De canto a canto | 4r3/1q6/8/8/8/5k2/3K4/4Q3 w - - 0 1 | O rei preto e a dama estão na mesma diagonal.
Qh1+ Kf2 | O rei tem de sair.
Qxb7 | A dama estava atrás dele.
= O que procurar
Em todo final, passe por esta lista: **xeques**, **afogamento**, **promoção que não é dama**, **garfo** e **espeto**. Leva dez segundos.
? Na posição de Saavedra, por que o peão vira torre? | A dama permitiria o afogamento | A torre anda mais que a dama | O peão não pode virar dama | A torre dá xeque logo | Depois de c8=Q Rc4+ Qxc4, o rei preto fica sem lances.
? O que é uma torre louca? | A que se oferece com xeque porque o seu rei está afogado | A que fica presa na frente do próprio peão passado | A que ataca dois peões ao mesmo tempo na sétima | A que se troca por uma peça menor e um peão | Se ela for capturada, é empate.
? [8/1q1P1k2/8/8/P7/6K1/8/8 w - - 0 1] As brancas jogam. Qual é a melhor promoção? | d8=N+ | d8=Q | d8=R | d8=B | O cavalo dá xeque e ataca a dama.
? O que é o espeto? | Um xeque que tira o rei da frente e ganha a peça de trás | Um ataque de cavalo a duas peças ao mesmo tempo | Um sacrifício para afogar o próprio rei no canto | Um lance de peão que ataca duas peças | É a cravada ao contrário.
c Posição de Saavedra: qual é a promoção vencedora? = Torre. A dama daria afogamento.
r Procure xeque, afogamento, garfo e espeto. ; Promover a dama não é obrigatório. ; Rei sem casas: ofereça a torre.
t tatf:win:5
# Os cinco maiores finalistas | jogar os finais que ficaram na história. | Não existe lista oficial. Estes cinco aparecem em quase todas.
= Emanuel Lasker: o lutador | 8/6K1/8/ppp5/6kP/1P6/1P6/8 w - - 0 1 | draw
**Lasker contra Tarrasch, São Petersburgo, 1914.** Tarrasch entrou neste final achando que ganhava. Lasker respondeu **Kg6!**, e o preto tem de tomar em h4. O rei branco volta pela **diagonal**, a tempo.

É a ideia do estudo de Réti, sete anos antes do estudo.
! Lasker escapa | 8/6K1/8/ppp5/6kP/1P6/1P6/8 w - - 0 1 | Kf6 direto perderia.
Kg6 Kxh4 | A ameaça era h5. O preto foi obrigado a ir para longe.
Kf5 Kg3 | O rei branco ganhou o tempo que faltava.
Ke4 Kf2 | Ele chega aos peões.
Kd5 Ke3 | Agora é o preto que corre.
Kxc5 | A partida terminou empatada.
= Akiba Rubinstein: as torres | 8/p3k1pp/8/5R2/8/4PK2/Pr4PP/8 w - - 0 1 | win
**Rubinstein contra Lasker, São Petersburgo, 1909.** Torre contra torre, com um peão a mais. Rubinstein prende a torre preta na defesa de a7 e joga **Ra6**, cortando o rei preto. Depois avança sem pressa.
! A torre ativa | 8/p3k1pp/8/5R2/8/4PK2/Pr4PP/8 w - - 0 1 | O alvo é a7.
Ra5 Rb7 | A torre preta ficou passiva.
Ra6 Kf8 | A branca domina a sexta fila.
e4 Rc7 | E os peões avançam.
h4 Kf7 | O preto só espera.
g4 Kf8 | É o gato e rato.
Kf4 Ke7 | Rei, peões e torre no lugar. Lasker abandonou no lance 40.
= José Raúl Capablanca: a clareza
Ele dizia para estudar finais **antes** de tudo. Fazia o plano com imagens: “meu rei aqui, meu peão ali”, e depois procurava os lances. O **Kg3** contra Tartakower, que você viu na lição do rei, é o melhor exemplo.
= Vasily Smyslov: a harmonia | 5k2/R5p1/7p/7P/4PKP1/5P2/p7/r7 w - - 0 1 | win
**Smyslov contra Reshevsky, mundial de 1948.** O peão preto está em a2, mas a torre preta ficou **presa na frente dele**. Smyslov não perde tempo: joga **e5** e entra com o rei.

Fora do tabuleiro, Smyslov era cantor de ópera, um barítono.
! O rei entra por g6 | 5k2/R5p1/7p/7P/4PKP1/5P2/p7/r7 w - - 0 1 | A torre preta não pode sair de a1.
e5 Kg8 | O peão tira a casa f6 do rei preto.
Kf5 Rf1 | O preto se solta, mas perde o peão.
Rxa2 Rxf3+ | Conta feita.
Kg6 Kf8 | O rei chegou onde queria.
Ra8+ Ke7 | O rei preto sai do canto.
Ra7+ | Reshevsky abandonou no lance 52.
= Bobby Fischer: o bispo | 3kB3/4n3/Kp4p1/p1p2p1p/P4P1P/2P3P1/1P6/8 w - - 0 1 | win
**Fischer contra Taimanov, quarta partida, 1971.** Depois de manobrar por quase vinte lances, Fischer entrega o bispo em **g6**. O cavalo toma e fica longe, e o rei branco come todos os peões do outro lado.
! O sacrifício que resolve | 3kB3/4n3/Kp4p1/p1p2p1p/P4P1P/2P3P1/1P6/8 w - - 0 1 | O cavalo é lento para voltar.
Bxg6 Nxg6 | O bispo por dois peões e um rei solto.
Kxb6 Kd7 | O primeiro.
Kxc5 Ne7 | O segundo.
b4 axb4 | O peão de a ficou passado.
cxb4 | Taimanov abandonou cinco lances depois.
? Que jogador salvou um final contra Tarrasch em 1914 com a ideia do estudo de Réti? | Lasker | Capablanca | Rubinstein | Smyslov | Ele jogou Kg6, e o rei voltou pela diagonal.
? Quem recomendava estudar finais antes de tudo e jogou o famoso Kg3 contra Tartakower? | Capablanca | Fischer | Lasker | Smyslov | Nova York, 1924.
? Na quarta partida contra Taimanov, em 1971, Fischer sacrificou que peça? | O bispo | A torre | O cavalo | A dama | Em g6, para o rei branco comer os peões.
? Que grande finalista também era cantor de ópera? | Smyslov | Rubinstein | Fischer | Lasker | Ele era barítono.
c Rubinstein contra Lasker, 1909: qual foi o plano? = Prender a torre preta na defesa de a7, cortar o rei e avançar sem pressa.
r Lasker lutava, Rubinstein dominava as torres. ; Capablanca simplificava, Smyslov harmonizava. ; Fischer fez do bispo uma arma.
t cinco:win:4 ; cinco:draw:1
# Livros para ir além | escolher o próximo livro de finais. | O aplicativo é um começo. Estes livros são o caminho dos mestres.
= Para continuar daqui
- **Silman’s Complete Endgame Course**, de Jeremy Silman (2007). Separa os finais por **faixa de rating**, como fizemos aqui. É o mais amigável. Em inglês.
- **100 Endgames You Must Know**, de Jesús de la Villa. Cem posições que aparecem na prática, curtas e diretas. Existe em inglês e em espanhol.
= Para quem passou de 2000
- **Dvoretsky’s Endgame Manual**, de Mark Dvoretsky. Primeira edição em 2003 e **sexta em 2025**. É a referência dos profissionais, e é difícil. O essencial vem em azul: leia só o azul na primeira vez.
- **Fundamental Chess Endings**, de Karsten Müller e Frank Lamprecht. Uma enciclopédia em um volume. Serve mais para **consultar** do que para ler em ordem.
= Para entender o plano
- **Endgame Strategy**, de Mikhail Shereshevsky. Quase sem teoria: ensina a pensar em **não ter pressa** e em **duas fraquezas**, com partidas de mestres.
- **Fundamentos do Xadrez**, de José Raúl Capablanca. Tem edição em **português** e começa pelos finais.
= Por prazer
- **Van Perlo’s Endgame Tactics**, de Ger van Perlo. Mais de mil golpes em finais de partidas reais. Dá para abrir em qualquer página.
= Como ler um livro de finais
1. Monte a posição no **tabuleiro**, ou no Analisar do aplicativo.
2. Tente resolver **antes** de ler a resposta.
3. Jogue o final contra a engine, dos dois lados.
4. Uma posição por dia vale mais que cinquenta em um domingo.
? Que livro separa os finais por faixa de rating? | Silman’s Complete Endgame Course | Dvoretsky’s Endgame Manual | Fundamental Chess Endings | Endgame Strategy | É do Jeremy Silman, de 2007.
? Que livro é a referência mais difícil, usada por profissionais? | Dvoretsky’s Endgame Manual | Fundamentos do Xadrez | 100 Endgames You Must Know | Van Perlo’s Endgame Tactics | É de Mark Dvoretsky e está na sexta edição.
? Que livro de Capablanca tem edição em português e começa pelos finais? | Fundamentos do Xadrez | Endgame Strategy | 100 Endgames You Must Know | Fundamental Chess Endings | Capablanca defendia essa ordem de estudo.
? Qual é o melhor jeito de estudar uma posição de livro? | Tentar resolver antes de ler | Decorar todos os lances | Ler cinquenta de uma vez | Ver só o resultado final | Errar primeiro faz a ideia ficar.
c Que livro usar para consultar qualquer final teórico? = Fundamental Chess Endings, de Müller e Lamprecht.
r Silman e de la Villa primeiro. ; Dvoretsky depois dos 2000. ; Um pouco por dia, com tabuleiro.
`
}
