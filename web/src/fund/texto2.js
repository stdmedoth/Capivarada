// Fundamentos, parte 2. O formato está explicado em texto1.js.
export const PARTE2 = String.raw`
## Mates para conhecer de cor | Reconhecer as figuras que se repetem.
# Corredor | explorar a última fila.
= Preso pelos próprios peões | Kg1 Rd1 / Kg8 Pf7 Pg7 Ph7 -
O rei rocado atrás de três peões intactos não tem para onde subir. Uma torre ou dama na última fila é mate.
t corredor:3
# Respiro | evitar o mate do corredor.
= Uma janela para o rei | Kg1 Pf2 Pg2 Ph3 / Kg8 -
Um lance como **h3** abre uma saída. Ele custa um tempo, então faça quando as torres começarem a trocar de dono das colunas.
? Quando vale a pena abrir um respiro? | Quando há torres e damas em colunas abertas | No segundo lance | Nunca | Cedo demais é perda de tempo; tarde demais é mate.
> Kg1 Rd2 Pf2 Pg2 Ph2 / Kg8 Rc8 Pf7 Pg7 Ph6 w | h3,g3,h4,g4,f3,f4 | Deixe uma saída para o seu rei. | Agora nenhum xeque na primeira fila é mate.
# Mate sufocado | usar o cavalo contra um rei preso.
= Cercado pelos amigos | Kg1 Nf7 / Kh8 Rg8 Pg7 Ph7 -
O rei está rodeado pelas próprias peças. O cavalo pula por cima de todas e dá mate.
> Kg1 Nh6 / Kh8 Rg8 Pg7 Ph7 w | # | Mate em um. | Nf7#: ninguém alcança o cavalo.
> Kg1 Ne5 / Kh8 Rg8 Pg7 Ph7 w | # | Mate em um. | Mesma figura, outro caminho.
# O legado de Philidor | dar o mate sufocado com sacrifício.
= Entregue a dama | Kg1 Qb3 Nh6 / Kh8 Rf8 Pg7 Ph7 -
Com o cavalo em h6 e a dama na diagonal, **Qg8+** obriga a torre a tomar. E a torre, em g8, fecha a última saída.
> Kg1 Qb3 Nh6 Ph2 / Kh8 Rf8 Pg7 Ph7 w | Qg8+ | Comece o mate sufocado. | Rxg8, e então Nf7#.
# Mate de Anastácia | combinar cavalo e torre na borda.
= Cavalo em e7, torre na coluna h | Kg1 Ne7 Ra4 / Kh7 Pg7 -
O cavalo em e7 tira g8 e g6. O peão preto tapa g7. Um xeque na coluna h termina.
> Kg1 Ne7 Ra4 / Kh7 Pg7 w | # | Mate em um. | Rh4#.
# Mate árabe | unir torre e cavalo no canto.
= Um protege o outro | Kg1 Nf6 Rh1 / Kh8 -
O cavalo em f6 protege h7 e tira g8. A torre entra em h7 e é mate.
> Kg1 Nf6 Rb7 / Kh8 w | # | Mate em um. | Rh7#.
# Mate de Boden | cruzar dois bispos.
= Diagonais cruzadas | Kg1 Ba6 Bf4 / Kc8 Rd8 Pd7 -
Com o rei no roque grande, dois bispos em diagonais cruzadas não deixam nenhuma casa.
> Kg1 Bf1 Bf4 / Kc8 Rd8 Pd7 w | # | Mate em um. | Ba6#: os bispos se cruzam sobre o rei.
# Mate da ópera | copiar Morphy.
= Bispo segura, torre entra | Kg1 Bg5 Rd1 / Ke8 Pf7 Pe5 -
O bispo em g5 protege **d8** e tira **e7**. A torre desce e é mate. Morphy fez isso em Paris, em 1858.
> Kc1 Bg5 Rd1 / Ke8 Pf7 Pe5 Rh8 Bf8 w | # | Mate em um. | Rd8#.
# Beijo com bispo | mate com dama e bispo.
= A bateria | Kg1 Qd3 Bc2 / Kg8 Rf8 Pf7 Pg7 -
Dama e bispo na mesma diagonal formam uma **bateria**. Se h7 cai com a dama na frente, o rei só tem f8 ou h8 para correr, e às vezes nem isso.
> Kg1 Qd3 Bc2 / Kg8 Rf8 Pf7 Pg7 w | # | Mate em um. | Qh7#: o bispo protege.
> Kg1 Qd3 Bb2 / Kg8 Rf8 Pf7 Ph7 w | # | Mate em um. | Qg3#: o bispo de b2 fecha g7 e h8.
# Mate do pastor, e a defesa | dar e evitar o mate mais famoso.
= Quatro lances | Ke1 Qh5 Bc4 Pe4 / Ke8 Qd8 Bf8 Nc6 Nf6 Pe5 Pd7 Pf7 -
Dama e bispo miram **f7**. Se as pretas não olharem, é mate no quarto lance.

A defesa é simples: **proteger f7** ou **atacar a dama** com calma, com g6 ou Qe7.
> Ke1 Qh5 Bc4 Pe4 Pd2 Pf2 / Ke8 Qd8 Bf8 Nc6 Nf6 Pe5 Pd7 Pf7 w | # | Mate em um. | Qxf7#.
? Contra Qh5 e Bc4, qual resposta defende f7? | Qe7 ou g6 | a6 | Nf6, deixando f7 sem mais defesa | Nf6 só serve quando a dama já não pode tomar em f7.
# Procurar a figura | achar mates sem aviso do tema.
= Figura primeiro, cálculo depois
Nas próximas posições ninguém diz qual é o mate. Olhe o rei, veja as casas fechadas e procure o xeque que tira as que sobraram.
t m1:4
# Mate em dois | calcular uma resposta forçada.
= Xeque, resposta única, mate
Em mate em dois, o primeiro lance costuma deixar **uma só resposta**. Visualize a posição depois dela, sem mexer nas peças.
t m2:3
## Um lance, dois alvos | Atacar duas coisas ao mesmo tempo.
# Garfo de cavalo | atacar duas peças em L.
= O garfo mais temido | Kg1 Nc7 / Ke8 Ra8 -
O cavalo ataca o rei e a torre. O rei precisa sair, e a torre cai. **Garfo** é isso: uma peça, dois alvos.
> Kg1 Nd5 / Ke8 Ra8 w | Nc7+ | Dê o garfo. | Rei e torre.
> Kg1 Ne4 Pa2 / Kg8 Qd7 Ph7 w | Nf6+ | Ataque o rei e a dama. | De f6 o cavalo alcança g8 e d7.
> Kg1 Ng5 Pa2 / Kd8 Qh8 Pg7 w | Nf7+ | Ache o garfo. | Xeque em d8 e ataque a h8.
# Casas da mesma cor | prever garfos de cavalo.
= Um radar simples | Kg1 Nf3 / Kg8 Qe7 Ra4 -
O cavalo ataca casas da **cor oposta** à dele. Se rei, dama e torres do adversário estão em casas da **mesma cor**, existe garfo no ar.
? Duas peças estão em casas da mesma cor e a três casas de distância. O que lembrar? | Pode haver garfo de cavalo | Nunca há perigo | Só o bispo ataca as duas | O cavalo ataca só uma cor por vez.
t garfo:2
# Garfo de peão | usar a peça mais barata.
= Um ponto vence seis | Kg1 Pe4 Pd4 / Kg8 Nd6 Nf6 -
O peão ataca duas casas ao mesmo tempo. Como ele vale 1, qualquer peça atacada precisa sair, e só uma sai.
> Kg1 Pe4 / Kg8 Nd6 Nf6 Pg7 w | e5 | Dê o garfo com o peão. | Um dos cavalos cai.
> Kg1 Pc4 Bb2 / Kg8 Rd6 Bb6 Pg7 w | c5 | Dê o garfo com o peão. | Torre e bispo atacados.
# Ataque duplo da dama | mirar rei e peça solta.
= Xeque e alvo | Kg1 Qe4 / Kg8 Ra8 -
A dama alcança muitas direções. O ataque duplo clássico é **xeque** mais **peça solta**.
> Kg1 Qe2 / Kg8 Ra4 Pg7 Pf7 w | Qe8+ | Dê xeque e ataque... ou ache melhor. | De e8 a dama dá xeque e mira a4 pela diagonal.
> Kg1 Qd1 / Kg8 Rh5 Pf7 Pg7 w | Qxh5 | Nem sempre precisa de dois alvos. | A torre estava solta: tome.
t garfo:2
# Garfo de torre, bispo e rei | reconhecer garfos menos famosos.
= Todo mundo dá garfo | Kg1 Re5 / Kg8 Ba5 Nh5 -
Torre entre duas peças na mesma fila, bispo em uma casa que cruza duas diagonais, rei no final atacando dois peões: tudo é garfo.
> Kg1 Re1 / Kh7 Ba5 Nh5 Pg7 w | Re5 | Ataque as duas peças com a torre. | Bispo e cavalo na mesma fila.
> Kd4 Pa2 / Kh8 Pc6 Pe6 w | Kc5,Ke5 | Aproxime o rei dos peões. | No final, o rei é uma peça de ataque.
# Fugir do garfo | reduzir o prejuízo.
= Já levou? Reaja
Quando duas peças são atacadas, procure:

- mover uma **dando xeque** ou ameaçando algo maior;
- fazer com que uma **proteja** a outra;
- **capturar** quem dá o garfo.
? Um cavalo dá garfo no seu rei e na sua torre. O cavalo está atacado por um bispo seu. O que fazer? | Capturar o cavalo | Mover o rei | Mover a torre | Capturar resolve tudo de uma vez.
t garfo:2
# Treino de garfos | achar garfos sem dica.
= Procure alvos, não lances
Primeiro liste os alvos: rei, dama, peças soltas. Depois pergunte que casa atinge **dois** deles.
t garfo:4
## Cravadas e linhas | Usar peças alinhadas a seu favor.
# Cravada absoluta | prender uma peça ao rei.
= Não pode sair | Kg1 Bb5 / Ke8 Nc6 -
O cavalo está entre o bispo e o **rei**. Ele não pode sair: seria deixar o rei em xeque, e isso é proibido.
? Uma peça em cravada absoluta pode se mover para longe da linha? | Não, é ilegal | Sim, mas perde a dama | Sim, se der xeque | O rei ficaria em xeque.
> Kg1 Bf1 Pd4 / Ke8 Nc6 Pg7 w | Bb5 | Crave o cavalo. | Agora ele não sai mais.
# Cravada relativa | prender uma peça à dama.
= Pode sair, mas dói | Kg1 Bg5 / Kg8 Nf6 Qd8 -
Se atrás da peça está a **dama**, ela até pode sair, mas custa caro. É a cravada relativa.

Cuidado: às vezes ela sai dando mate ou xeque, e a cravada não segura nada.
? Um cavalo cravado na dama sai dando xeque-mate. O que aconteceu? | A cravada era relativa, e o mate vale mais | Lance ilegal | Empate | Mate encerra a partida.
> Kg1 Bc1 Qe2 Pf2 Pg2 Ph2 / Kg8 Nf6 Qd8 Pf7 Pg7 Ph7 Pa7 w | Bg5 | Crave o cavalo na dama. | Se ele sair, a dama cai.
# Atacar a peça cravada | aproveitar a cravada.
= Ponha mais pressão | Kg1 Bb5 Pd4 / Ke8 Nc6 Pd7 -
Peça cravada não foge. Então **ataque de novo**, de preferência com um peão.
> Kg1 Bb5 Pd4 / Ke8 Nc6 Pb7 w | d5 | Ganhe o cavalo cravado. | O peão ataca, e o cavalo não tem para onde ir.
t cravada:2
# Sair da cravada | se livrar da pressão.
= Três saídas | Kg1 Nf3 Qd1 Be2 / Bg4 Kg8 -
Contra uma cravada:

- **ponha uma peça no meio** (Be2);
- **tire** quem está atrás;
- **pergunte ao bispo** com um peão (h3).
> Kg1 Nf3 Qd1 Bf1 Pg2 Ph2 Pf2 Pe3 / Bg4 Kg8 Pg7 w | Be2,h3 | Alivie a cravada. | As duas soluções clássicas.
# Espeto | atacar o maior para ganhar o menor.
= A cravada ao contrário | Kg1 Ra1 / Ke5 Qh5 -
No **espeto**, a peça da frente vale mais. Ela é obrigada a sair, e a de trás cai.
> Kg2 Rb1 / Ke5 Qh5 Pg7 w | Rb5+ | Dê o espeto. | O rei sai da fila e a dama fica sem defesa.
> Kh2 Bf1 Pb3 / Kd5 Rg8 Pa7 w | Bc4+ | Dê o espeto. | Rei na frente, torre atrás.
# Raio X | defender e atacar através de peças.
= Enxergar além | Rd1 Kg1 / Rd8 Qd5 Kg8 -
Torres, bispos e damas exercem força **através** de uma peça. Se a da frente sair ou for trocada, a de trás entra em ação.
? Duas torres suas estão na mesma coluna, uma atrás da outra. Por que é forte? | A de trás apoia a da frente | Elas se atrapalham | A da frente fica cravada | É a base da coluna dominada.
t espeto:2
# Treino de linhas | misturar cravada, espeto e raio X.
= Olhe o que está alinhado
Sempre que duas peças adversárias estão na mesma coluna, fila ou diagonal, há uma tática possível.
t linha:4
## Ataques descobertos e outros truques | Multiplicar a força de um lance.
# Ataque descoberto | mover uma peça e revelar outra.
= Dois lances em um | Kg1 Re1 Be5 / Ke8 Qb8 -
Uma peça sai da frente e abre a linha de outra. A que saiu também pode atacar algo: são **duas ameaças** com um lance.
> Kg1 Re1 Be4 / Ke8 Qa8 Pd7 w | Bxa8+,Bxa8 | Abra a coluna e ganhe a dama. | O bispo toma e a torre dá xeque.
t descoberto:2
# Xeque descoberto | ganhar com tempo.
= A peça livre | Kh1 Re1 Ne5 / Ke8 Qa7 -
No xeque descoberto, o adversário precisa cuidar do rei. A peça que saiu pode ir para **qualquer lugar**, até para uma casa atacada.
> Kh1 Re1 Ne5 Ph2 / Ke8 Qa7 Pg7 w | Nc6+ | Xeque descoberto atacando a dama. | De c6 o cavalo mira a7.
# Xeque duplo | usar o xeque que não se bloqueia.
= Só o rei pode responder | Kg1 Re1 Nf6 / Ke8 -
Dois xeques ao mesmo tempo. Não dá para capturar as duas peças nem bloquear as duas linhas. **O rei tem de andar.**
? Qual é a única defesa contra um xeque duplo? | Mover o rei | Bloquear | Capturar a mais forte | Uma captura ou um bloqueio resolve só um dos xeques.
> Kg1 Re1 Ne4 Pf2 Pg2 / Ke8 Qd8 Bf8 Pd7 Pf7 Pg6 w | Nf6#,Nd6# | Dê um xeque duplo. | A dama e o bispo olham para o cavalo, mas o xeque da torre continua: é mate.
# Remover o defensor | tirar quem segura tudo.
= Corte o apoio | Kg1 Rd1 Bf3 / Kg8 Nd5 Nf6 -
Se uma peça só está segura por causa de outra, elimine a outra. Depois, a primeira cai.
> Kg1 Rd1 Bg5 Ph2 / Kg8 Qd5 Nf6 Pa7 Kg8 Rf8 w | Rxd5 | Ganhe material. | O cavalo retoma, mas dama por torre já é um grande negócio.
t defensor:2
# Desvio | arrastar o defensor para longe.
= Chame-o para outro lugar | Kg1 Qe2 Rd1 / Kg8 Qd8 Pf7 Pg7 Ph7 -
Uma peça defende algo importante. Dê a ela um motivo irresistível para **sair** dali.
? A dama preta defende a casa do mate. Você oferece uma torre que ela é obrigada a tomar. Como se chama? | Desvio | Garfo | Roque | Ela sai do posto e o mate acontece.
t desvio:2
# Atração | trazer o rei ou a dama para a casa errada.
= Venha para cá | Kg1 Qh5 Ng5 / Kg8 Rf8 -
O contrário do desvio: você sacrifica para **puxar** uma peça até uma casa ruim, onde vem garfo, espeto ou mate.
t atracao:3
# Sobrecarga | achar quem faz trabalho demais.
= Dois empregos | Kg1 Rd1 Re1 / Kg8 Qd8 Re8 -
Se uma peça defende **duas** coisas, ataque uma. Quando ela responder, a outra fica sozinha.
? Como atacar uma peça sobrecarregada? | Forçá-la a cumprir uma das tarefas | Trocá-la por um peão | Ignorá-la | Ela não consegue fazer as duas.
t sac:2
# Lance intermediário | não recapturar no automático.
= Antes, um detalhe | Kg1 Qd1 / Kg8 Qd8 -
Você espera uma recaptura. O adversário põe **antes** um xeque ou ameaça maior. Esse é o lance intermediário.

Antes de recapturar, pergunte: **tem algo ainda melhor agora?**
? O adversário tomou sua torre. Você pode retomar ou dar um xeque que ganha a dama. O que fazer? | O xeque primeiro | Retomar sempre | Oferecer empate | A torre continua lá depois do xeque.
t quieto:2
# Peça presa | caçar uma peça sem saída.
= Sem casas | Kg1 Pb4 Pc4 / Ba5 Pb6 Kg8 -
Uma peça que não tem casa segura está perdida, mesmo que ninguém a ataque ainda. Basta chegar.
> Kg1 Pb2 Pc4 Pa4 / Kg8 Bb6 Pa5 Pc7 Pd6 w | c5 | Ataque o bispo que tem poucas saídas. | O peão de c5 ganha tempo ou peça.
t presa:2
# Sacrifício | investir material.
= Dar para receber
Sacrifício não é coragem, é **conta**. Você entrega material quando vê o que recebe: mate, peça de volta com juros ou um ataque que não para.

Se não consegue dizer o que ganha, ainda não é hora.
t sac:3
# Treino misturado | achar o tema sozinho.
= Sem rótulo
Na partida, ninguém avisa que existe uma tática. Use a ordem: **xeques, capturas, ameaças**.
t garfo:1
t linha:1
t solta:1
t m2:1
## Começar bem a partida | Sair da abertura com uma posição boa.
# Controlar o centro | ocupar as casas que mandam.
= Quatro casas valem ouro | Pe4 Pd4 Ke1 / Ke8 -
**e4, d4, e5 e d5.** Quem controla o centro tem peças mais ativas e mais espaço para manobrar.
> Ke1 Qd1 Bf1 Bc1 Pe2 Pd2 Pf2 Pc2 / Ke8 Pe7 Pd7 w | e4,d4 | Ocupe o centro. | Além do espaço, você abre caminho para o bispo.
? Por que um cavalo é melhor em f3 que em h3? | Controla casas centrais | É mais seguro em h3 | Tanto faz | De f3 ele vê e5 e d4.
# Desenvolver | tirar as peças de casa.
= Um lance, uma peça nova | Ke1 Nf3 Bc4 Pe4 / Ke8 -
Nos primeiros dez lances, tente mexer **uma peça diferente a cada vez**. Cavalos e bispos primeiro.

Peça parada na casa inicial não joga.
? Você tem três peças fora, e ele tem uma. O que isso sugere? | Abrir o jogo e atacar | Trocar tudo | Esperar | Vantagem de desenvolvimento some se você não usar.
> Ke1 Ng1 Bf1 Rh1 Pe4 Pf2 Pg2 Ph2 / Ke8 Pe5 w | Nf3,Bc4,Bb5+,Be2,Nh3,Ne2,Bd3 | Desenvolva uma peça. | O mais natural é Nf3, atacando e5.
# Rocar cedo | pôr o rei em segurança.
= Até o décimo lance | Kg1 Rf1 Pf2 Pg2 Ph2 / Ke8 -
Com o centro aberto, um rei em e1 é alvo. Rocar tira o rei da linha de tiro e conecta as torres.
> Ke1 Rh1 Nf3 Bc4 Pf2 Pg2 Ph2 / Kg8 Pf7 Pg7 w KQ | O-O | Proteja o rei. | Pronto para jogar.
? Se o adversário demora a rocar, o que fazer? | Abrir o centro | Fechar tudo | Trocar damas logo | Linhas abertas até o rei dele.
# Não repita peça | usar bem os primeiros lances.
= Tempo é material
Mexer a **mesma peça** duas vezes na abertura dá um lance de presente. Só vale a pena para ganhar algo ou fugir.
? Qual destes lances é perda de tempo na abertura? | Mover o cavalo de f3 para g5 sem ameaça | Rocar | Desenvolver o bispo | Sem objetivo, ele só volta depois.
# Cuidado com f7 e f2 | proteger o ponto fraco.
= Só o rei defende | Bc4 Ng5 Ke1 / Ke8 Pf7 -
No começo, **f7** e **f2** só têm o rei como defensor. Muitas armadilhas passam por ali.
? Cavalo em g5 e bispo em c4 miram f7. O que as pretas precisam? | De um defensor ou de um contragolpe em d5 | De um peão em a6 | De trocar torres | d5 fecha a diagonal do bispo.
# A dama espera | segurar a dama no início.
= Primeiro os outros | Qd1 Nc3 Nf3 Ke1 / Ke8 -
A dama cedo no centro vira alvo. Deixe-a em casa, ou uma casa à frente, até as peças menores saírem.
? Em que situação a dama cedo é aceitável? | Quando ganha algo concreto ou não pode ser atacada | Sempre que der xeque | Nunca, em hipótese nenhuma | Regra boa tem exceção, mas com motivo.
# Conectar as torres | terminar a abertura.
= O sinal de que acabou | Ra1 Rf1 Kg1 Qe2 / Kg8 -
Quando não há peças entre as torres, elas se protegem e a abertura terminou. Agora elas procuram **colunas abertas**.
> Kg1 Ra1 Rf1 Qe2 Pc2 Pf2 Pg2 / Kg8 Pc7 Pf7 Pg7 w | Rad1,Rfd1 | Ponha uma torre na coluna aberta. | Ninguém tem peão na coluna d.
# Peões e estrutura na abertura | evitar fraquezas cedo.
= Peão não volta | Pa2 Pb2 Pc3 Pd4 / Ke8 Ke1 -
Cada lance de peão é para sempre. Avance os que ajudam o centro e deixe os do roque em casa.
? Qual lance costuma enfraquecer o roque sem necessidade? | g4 na frente do rei | Re1 | Nc3 | Os peões do roque são o muro.
# Aberturas abertas e fechadas | escolher o tipo de jogo.
= Dois mundos | Pe4 Ke1 / Pe5 Ke8 -
**1. e4 e5** costuma abrir linhas: bispos ativos e tática cedo. **1. d4 d5** tende a segurar o centro: manobras e planos longos.

Comece por uma de cada lado do tabuleiro e jogue bastante com ela.
? Você gosta de ataque e linhas abertas. Por onde começar? | 1. e4 | 1. a3 | 1. h4 | Abre dama e bispo de uma vez.
# Quando sair do livro | pensar sem decorar.
= O adversário jogou outra coisa
Acontece em toda partida. Volte aos princípios:

- o lance dele **ameaça** algo?
- ele deixou de **defender** algo?
- se não, desenvolva e roque.
? Ele fez um lance que você nunca viu. Primeira pergunta? | O que esse lance ameaça? | Que nome tem? | Quanto tempo falta? | Lance estranho pode ser só estranho, ou uma armadilha.
# Armadilhas comuns | não cair nas mais famosas.
= Ganância custa caro
Peão envenenado, dama buscando b2, cavalo que toma e fica preso. A regra: antes de aceitar um presente, pergunte **por que ele está ali**.
? O adversário deixou um peão de graça perto da sua dama. O que fazer? | Calcular se a dama consegue voltar | Tomar rápido | Ignorar sempre | Às vezes é presente, às vezes é isca.
t abertura:2
`
