// Fundamentos, parte 4. O formato está explicado em texto1.js.
//   ~ n | lances | enunciado | explicação      joga a linha a partir do lance n (meios-lances já feitos)
export const PARTE4 = String.raw`
## Ver o tabuleiro na cabeça | Calcular sem mexer nas peças.
# Cores das casas | saber a cor de uma casa sem olhar.
= Some a coluna e a fila | / -
Troque a letra por número (a é 1, b é 2, até h, que é 8) e some com a fila. Soma **par**: casa escura. Soma **ímpar**: casa clara.

e4: 5 + 4 = 9, ímpar, **clara**.
? De que cor é a casa f6? | Escura | Clara | Depende do lado | 6 + 6 = 12, par.
? E a casa b7? | Clara | Escura | Depende do lado | 2 + 7 = 9, ímpar.
? Um bispo em c1 chega a h6? | Sim, as duas são escuras | Não, as cores são diferentes | Só capturando | 3 + 1 = 4 e 8 + 6 = 14: pares.
# Diagonais de memória | percorrer uma diagonal sem ver.
= Letra e número andam juntos | / -
Em uma diagonal, a letra e o número mudam **um de cada vez**. De a1: b2, c3, d4, e5, f6, g7, h8. De h1: g2, f3, e4, d5, c6, b7, a8.
? O bispo está em b2, sem nada no caminho. Ele ataca g7? | Sim | Não | Só até e5 | b2, c3, d4, e5, f6, g7.
? E um bispo em g2 ataca que canto? | a8 | a1 | h8 | g2, f3, e4, d5, c6, b7, a8.
* B b2 : g7 | Confira no tabuleiro.
# O cavalo de olhos fechados | listar os saltos do cavalo.
= Oito casas em volta | Nd4 / -
De d4, o cavalo vai a c6, e6, f5, f3, e2, c2, b3 e b5. No centro são oito casas; no canto, só duas.
? Para onde um cavalo de f3 pode ir? | g5 | g4 | f5 | Uma coluna para o lado, duas filas à frente.
? Quantas casas um cavalo ataca do canto a1? | Duas | Quatro | Oito | b3 e c2.
* N f3 : g5 e6 | Dois saltos.
# Lembrar dos peões | guardar a estrutura antes das peças.
= Primeiro o esqueleto | Pa2 Pb2 Pc4 Pd5 Kg1 / Pa7 Pb6 Pc5 Pd6 Kg8 -
Quem perde os peões de vista perde a posição. Guarde a estrutura em **grupos**: "três ilhas", "corrente até d5". São as peças que mudam de casa toda hora; os peões, quase nunca.

Olhe o diagrama por dez segundos e responda sem voltar.
? Quantos peões brancos havia? | Quatro | Três | Cinco | a2, b2, c4 e d5.
? Que casa um peão preto ocupava na frente do peão branco de c4? | c5 | c6 | b5 | c5 travava c4.
# Um lance à frente | imaginar a posição depois de um lance.
= Mova só na cabeça
Escolha um lance, imagine a peça na casa nova e pergunte o que ela **passou a atacar** e o que **deixou de defender**.
? Um cavalo sai de f3 para e5. Que casa ele deixou de defender? | h2 | f7 | c6 | De f3 ele cobria h2, g1, e1, d2, d4, e5, g5 e h4.
t m1:2
# Três lances à frente | segurar uma linha inteira.
= Pare e fotografe
Em linhas longas, pare a cada dois lances e **descreva a posição** para si: onde está cada rei, que peças sobraram, de quem é a vez. No perfil, o modo **às cegas** esconde as peças e treina isso.
t m2:2
## Armadilhas de abertura | Conhecer os golpes que mais aparecem.
# Mate do pastor | punir quem não defende f7.
= Dama e bispo em f7
Rápido e conhecido. Você precisa saber dar e, mais importante, evitar.
~ 6 | e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7# | As pretas esqueceram f7. Termine. | Defender com g6 ou Qe7 evitava tudo.
# Mate do louco | ver o mate mais curto do xadrez.
= Dois lances de peão errados
Avançar f e g no começo abre a diagonal **h4-e1** direto no rei.
~ 3 | f3 e5 g4 Qh4# | As brancas abriram o próprio rei. Dê o mate. | O mate mais rápido possível.
# Mate de Légal | sacrificar a dama de mentira.
= A cravada que não segura | Ke1 / Ke8 -
O bispo em g4 crava o cavalo na dama. Mas, se o cavalo sai com mate, a dama não importa.
~ 8 | e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bh5 Nxe5 Bxd1 Bxf7+ Ke7 Nd5# | Siga a linha de Légal. | Se as pretas tomarem o cavalo em vez da dama, Qxh5 recupera a peça com um peão a mais.
# Arca de Noé | prender um bispo na Ruy López.
= Peões que fecham a porta
Os peões pretos em a6, b5 e c4 cercam o bispo de b3.
~ 13 | e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4 | Você joga de pretas. Prenda o bispo. | As brancas não deviam tomar em d4 com a dama.
# Armadilha do elefante | punir a ganância em d5.
= A cravada que falha
No Gambito da Dama, as brancas tentam ganhar um peão confiando na cravada em g5. O cavalo sai assim mesmo.
~ 11 | d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8 | Você joga de pretas. Mostre que a cravada não segura. | As pretas ficam com uma peça a mais.
# Lasker no Albin | promover a cavalo na abertura.
= O peão que passeia
No contragambito Albin, tomar em e3 perde para um peão que chega a g1.
~ 9 | d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+ | Você joga de pretas. Puna a captura. | Promover a dama deixaria as brancas trocarem damas em d8 com vantagem. O cavalo dá xeque.
# Englund | não cair no golpe da dama em b2.
= Um peão que cobra juros
Depois de 1. d4 e5, as pretas buscam b2. Se as brancas defendem errado, é mate ou dama.
~ 11 | d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1# | Você joga de pretas. Complete a armadilha. | O certo para as brancas é Nc3 no sexto lance.
# Vara de pescar | abrir a coluna h contra o roque.
= Isca em g4
Na Berlinense, o cavalo vai a g4 e as pretas avançam o peão h. Tomar o cavalo abre a coluna da torre.
? As brancas rocaram e podem tomar o cavalo de g4 com o peão h. As pretas recapturam com o peão h. O que muda? | A torre de h8 passa a mirar o rei | Nada | As pretas perdem uma peça por nada | A peça foi o preço da coluna aberta.
~ 9 | e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4 h3 h5 | Você joga de pretas. Ofereça a isca. | Se hxg4 hxg4, o cavalo de f3 é atacado e a dama vai a h4.
# Xeque em b5 e c6 perdido | evitar perder peça para a dama.
= Dois alvos no começo
Um padrão comum: a dama dá xeque em **a4** e ataca uma peça solta em **b4** ou **g4**.
> Ke1 Qd1 Nc3 Ng1 Pe4 Pd4 Pb2 / Ke8 Qd8 Bb4 Pe5 Pf7 w | Qa4+ | Ache o ataque duplo. | Qa4+ ataca rei e bispo.
? Depois de Qa4+, o bispo de b4 está sem defesa. Como as pretas podem salvar tudo? | Com Nc6, bloqueando e protegendo b4 | Movendo o rei | Rocando | Por isso confira sempre se existe esse recurso.
# Como não cair em armadilhas | usar três filtros.
= Filtros contra golpe
- Se parece **de graça**, procure o xeque dele.
- Se sua peça está **cravada**, não conte com ela.
- Se você ainda **não rocou**, cuidado ao abrir o centro.
t solta:1
t m1:1
## Estruturas que se repetem | Saber o plano só de olhar os peões.
# Carlsbad | jogar o ataque de minorias.
= Dois contra três | Pa2 Pb2 Pd4 Pe3 Pf2 Pg2 Ph2 Kg1 / Pa7 Pb7 Pc6 Pd5 Pf7 Pg7 Ph7 Kg8 -
Nasce do Gambito da Dama com trocas em d5. As brancas avançam **b4 e b5** para deixar um peão fraco em c6.
? Qual é o objetivo de b4-b5? | Criar uma fraqueza em c6 ou d5 | Promover em b8 | Trocar damas | Dois peões atacam três e deixam um alvo.
> Kg1 Rb1 Pa2 Pb2 Pd4 Pe3 Pf2 Pg2 Ph2 / Kg8 Pa7 Pb7 Pc6 Pd5 Pf7 Pg7 Ph7 w | b4 | Comece o ataque de minorias. | Com a torre em b1, b5 vem logo.
# Corrente da Francesa | escolher o lado certo para atacar.
= Os peões apontam o caminho | Pc3 Pd4 Pe5 Kg1 / Pe6 Pd5 Pc5 Pf7 Kg8 -
A corrente branca aponta para a **ala do rei**: é ali que as brancas têm espaço. As pretas batem na base, com **c5** e, depois, **f6**.
? Para que lado as brancas costumam atacar? | Para onde os peões apontam, a ala do rei | Para a ala da dama | Pelo centro, sempre | Mais espaço, mais peças.
# Siciliana aberta | entender a coluna c.
= Cada um com a sua | Pe4 Pa2 Pb2 Pc2 Kg1 / Pd6 Pe6 Pa6 Pb7 Kg8 Rc8 -
As brancas têm espaço e a coluna d; as pretas têm a **coluna c** e um peão central a mais.
? O que as pretas fazem com a coluna c? | Pressionam c2 e c3 com a torre | Nada | Promovem | É a fonte do contrajogo delas.
# Centro travado da Índia do Rei | correr em alas opostas.
= Cada um no seu lado | Pc4 Pd5 Pe4 Kg1 / Pc7 Pd6 Pe5 Pf7 Kg8 -
Com o centro **fechado**, ninguém passa pelo meio. As brancas avançam c5; as pretas, f5. Quem chega antes, ganha.
? Com o centro travado, atacar pela ala é: | Seguro, porque não há contragolpe no meio | Errado | Impossível | Centro fechado libera os peões das alas.
# Peão isolado em d4 | escolher entre atacar e segurar.
= Faca de dois gumes | Pd4 Pa2 Pb2 Pf2 Pg2 Ph2 Nf3 Nc3 Kg1 / Pe6 Pa7 Pb7 Pf7 Pg7 Ph7 Kg8 Nf6 -
Quem tem o isolado quer **peças** no tabuleiro e o avanço **d5**. Quem joga contra quer **trocas** e o bloqueio em d5.
? Você joga contra o isolado. O que fazer com as peças leves? | Trocar | Guardar todas | Sacrificar | No final, o isolado é só um alvo.
# Roques opostos | atacar sem medo com os peões.
= Corrida de peões | Kc1 Pg2 Ph2 Pf3 / Kg8 Pg6 Ph7 Pf7 Pb7 Pa7 -
Com reis em lados diferentes, você pode avançar os peões **em cima do rei dele** sem abrir o seu. Vence quem abre linhas antes.
? Em roques opostos, o que vale mais? | Velocidade | Número de peões | Trocar damas cedo | Um tempo pode decidir a partida.
~ 12 | e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 O-O-O | Monte o ataque iugoslavo. | Rei em c1, peões g e h prontos para correr.
`
