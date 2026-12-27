// Golpes rápidos, um por lição. Cada bloco:
// # título | objetivo | lado
// lances em pares "lances | por quê". O erro do rival leva ! e é dali que a pessoa resolve.
// @ apresentação   % se ele não cair   x lances | enunciado: o lance certo de quem está do outro lado
// ? pergunta | certa | errada | errada | porquê   + e -: frases certas e erradas para o desafio
export const TEXTO = `
## Mates relâmpago | Os mates mais curtos do xadrez, para dar e para não levar.
# Mate do pastor | Dar mate em quatro lances com a dama e o bispo. | w
@ É o golpe mais famoso do xadrez. A dama e o bispo miram juntos a casa **f7**, que no começo só o rei defende.
e4 e5 | Os dois abrem o centro.
Bc4 Nc6 | O bispo já mira f7. As pretas saem com o cavalo, um lance normal.
Qh5 | A dama ataca f7 e também o peão de e5.
Nf6! | As pretas atacam a dama e esquecem f7.
Qxf7# | O bispo defende a dama. O rei não pode tomar nem fugir.
% Contra quem conhece, a dama vai ser atacada e você perde tempo. Se ele defender com **g6**, volte para **f3**: a ameaça em f7 continua. Se defender de novo, desenvolva as peças e jogue normal.\\n\\nUse este golpe para aprender, não como única arma.
x e4 e5 Bc4 Nc6 Qh5 g6 | Agora você está de pretas. Defenda f7 e ataque a dama ao mesmo tempo.
? Por que o rei não pode tomar a dama em f7? | O bispo de c4 a defende | O rei está cravado | A torre está no caminho | A dama chega apoiada pelo bispo.
+ A dama e o bispo atacam f7 juntos.
+ No começo do jogo, só o rei defende f7.
+ Se as pretas jogam g6, a dama precisa sair.
- O golpe usa o cavalo e a torre.
- O alvo do mate é a casa h7.
- Depois de Qh5, as pretas já não têm defesa.
# Parar o pastorzinho | Defender o mate do pastor e sair melhor. | b
@ Muita gente tenta o pastorzinho em partidas rápidas. Você não precisa ter medo: ele tem uma defesa simples, e depois dela a dama branca vira **alvo**.
e4 e5 | Tudo normal.
Qh5 Nc6 | A dama ataca e5. O cavalo defende e se desenvolve.
Bc4 g6 | Agora a ameaça é o mate em f7. O peão fecha o caminho e ataca a dama.
Qf3 Nf6 | Nova ameaça em f7. O cavalo fecha a coluna f e se desenvolve.
Qb3! | A dama insiste em f7 pela diagonal.
Nd4 | O cavalo ataca a dama e c2 ao mesmo tempo.
Bxf7+ Ke7 | O rei sai do xeque sem perder nada: a dama e o bispo estão atacados.
Qc4 b5 | Mais um ataque à dama. As brancas vão perder o bispo.
% Muitos jogadores voltam a dama e desenvolvem as peças. Tudo bem: você já ganhou tempo. Jogue **Bg7**, **d6** e o roque, e use o cavalo em **d4** quando ele atacar algo.
x e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 | A dama ameaça mate em f7 outra vez. Defenda desenvolvendo uma peça.
? Depois de 1. e4 e5 2. Qh5, qual é a primeira coisa a defender? | O peão de e5 | O peão de h7 | A torre de h8 | A dama ataca e5. Tomar com xeque ganharia a torre ou o peão.
+ O cavalo em c6 defende o peão de e5.
+ g6 fecha o caminho da dama até f7 e a ataca.
+ Depois de Qf3, o cavalo em f6 fecha a coluna f.
- A melhor defesa é levar o rei para e7 logo no começo.
- Depois de Qh5, o primeiro lance deve ser g6.
- A dama em h5 não ameaça nada no segundo lance.
# O pastor das pretas | Dar o mesmo mate com as pretas, em f2. | b
@ As pretas também têm o seu pastorzinho. A casa fraca é **f2**, e quem ataca são o bispo de **c5** e a dama em **f6**.
e4 e5 | Os dois abrem o centro.
Nc3 Bc5 | O bispo mira f2.
d3 Qf6 | A dama chega à coluna f. A ameaça é Qxf2 mate.
Nd5! | As brancas atacam a dama e esquecem f2.
Qxf2# | O bispo defende a dama, e o rei não tem saída.
% Um cavalo em **f3** já fecha a coluna. Nesse caso, sua dama em f6 fica no lugar do cavalo. Leve-a para **g6** quando for atacada, jogue **Ne7** e faça o roque.
x e4 e5 Nc3 Bc5 d3 Qf6 Nf3 | Você está de brancas. Feche a coluna f desenvolvendo uma peça.
? Qual é a casa mais fraca das brancas no começo do jogo? | f2 | e2 | c2 | Só o rei a defende, como f7 para as pretas.
+ O alvo do golpe é a casa f2.
+ O bispo de c5 defende a dama que dá o mate.
+ Um cavalo em f3 fecha o caminho da dama.
- As pretas dão mate em f7.
- O golpe precisa das duas torres.
- O salto Nd5 defende f2.
# Mate do louco | Punir quem abre a diagonal do rei. | b
@ É o mate mais curto que existe: dois lances. Ele só acontece se as brancas avançarem os peões **f** e **g** no começo.
f3 e5 | f3 enfraquece a diagonal que vai de h4 até o rei.
g4! | O segundo peão abre o resto do caminho.
Qh4# | Nenhuma peça branca pode fechar a diagonal, e o rei não tem casa.
% Quase ninguém joga f3 e g4 seguidos. Mas a **ideia** aparece muito: peão de f avançado, dama em h4 com xeque. Procure esse xeque sempre que o rival mexer o peão de f.
x f3 e5 e4 | Você está de brancas e já jogou f3. Em vez de g4, ocupe o centro.
? Qual diagonal o mate do louco usa? | De h4 até e1 | De a4 até e8 | De h7 até b1 | Os peões de f e g eram os que a fechavam.
+ Só acontece se as brancas mexerem os peões de f e g.
+ É o mate mais curto do xadrez.
+ A dama dá o mate em h4.
- O bispo é quem dá o mate.
- As brancas levam o mate por jogar e4.
- O golpe leva quatro lances.
# Mate de Légal | Sacrificar a dama e dar mate com três peças leves. | w
@ O bispo preto crava o seu cavalo na dama, e parece que ele não pode sair. Pode, se a saída ameaça mate.
e4 e5 Nf3 Nc6 | Uma abertura comum.
Bc4 d6 Nc3 Bg4 | O bispo preto crava o cavalo de f3.
h3 | Você pergunta ao bispo para onde ele vai.
Bh5! | O bispo mantém a cravada, mas fica **sem defesa**.
Nxe5 | O cavalo sai mesmo cravado e ameaça tudo.
Bxd1 | As pretas não resistem à dama.
Bxf7+ Ke7 | Xeque. O rei só tem uma casa.
Nd5# | O bispo e os dois cavalos fecham o rei.
% Se ele tomar o cavalo de e5 em vez da dama, jogue **Qxh5**: você recupera a peça e fica com um peão a mais. Se ele tomar em f3 antes, com **Bxf3**, retome com a dama e siga normal.
x e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bxf3 | Você está de pretas. Escape do golpe: troque o bispo antes que ele fique solto.
? Por que h3 é importante antes de tomar em e5? | Leva o bispo a h5, onde ele fica sem defesa | Ataca o cavalo de c6 | Abre a torre de h1 | Com o bispo em h5 solto, Qxh5 funciona se ele tomar o cavalo.
+ O golpe começa com um cavalo que parecia cravado.
+ O mate usa um bispo e dois cavalos.
+ Se as pretas tomarem a dama, levam mate.
- As brancas precisam da dama para dar o mate.
- O golpe funciona melhor com o cavalo preto trocado por um peão.
- O bispo em h5 está bem defendido.
## De brancas, contra 1… e5 | Golpes para quem abre com o peão do rei.
# Fígado Frito | Sacrificar o cavalo em f7 e caçar o rei. | w
@ É o ataque preferido de muito iniciante, e com razão: o cavalo entra em **f7**, e o rei preto termina no meio do tabuleiro.
e4 e5 Nf3 Nc6 Bc4 Nf6 | A defesa dos dois cavalos.
Ng5 d5 | O cavalo ataca f7. As pretas fecham a diagonal do bispo.
exd5 | Você toma o peão.
Nxd5! | Parece natural retomar, mas aqui é o erro.
Nxf7 | O cavalo ataca a dama e a torre. O rei precisa tomar.
Kxf7 Qf3+ | Xeque que também ataca o cavalo de d5.
Ke6 | O único jeito de defender o cavalo é com o próprio rei.
Nc3 | Mais uma peça contra d5. As pretas estão com um cavalo a mais, mas o rei não tem abrigo.
% Quem conhece joga **5… Na5**, atacando o bispo. Responda **Bb5+**: depois de c6, dxc6 e bxc6, você fica com um peão a mais, e as pretas, com jogo ativo.
x e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 | Você está de pretas. Em vez de tomar em d5, ataque o bispo.
? Depois de Nxf7 e Kxf7, por que Qf3+ é tão forte? | Dá xeque e ataca o cavalo de d5 | Ataca a torre de h8 | Dá mate | Para não perder o cavalo, o rei vai para e6.
+ O cavalo se sacrifica em f7.
+ O erro das pretas é tomar em d5 com o cavalo.
+ O rei preto precisa ir ao centro para defender o cavalo.
- As pretas evitam o golpe tomando em d5 com o cavalo.
- O golpe ganha a dama à força.
- O bispo é sacrificado em f7.
# Punir f6 | Castigar quem defende e5 com o peão de f. | w
@ Iniciantes costumam defender o peão de e5 com **f6**. Parece sólido, mas abre a diagonal do rei e tira a melhor casa do cavalo.
e4 e5 Nf3 | Você ataca o peão de e5.
f6! | A defesa errada. O caminho de h5 até e8 ficou aberto.
Nxe5 | O cavalo toma o peão. Ele pode ser tomado, mas custa caro.
fxe5 Qh5+ | A dama entra com xeque.
Ke7 | Se fechar com g6, a dama toma em e5 com xeque e leva a torre.
Qxe5+ Kf7 | O rei anda sozinho.
Bc4+ | Mais uma peça chega com xeque. O ataque continua.
% Se ele não tomar o cavalo e jogar **Qe7**, volte com o cavalo para **f3**. Depois de Qxe4+, jogue **Be2** e faça o roque: a dama preta vai perder tempo.
x e4 e5 Nf3 Nc6 | Você está de pretas. Defenda e5 do jeito certo, com uma peça.
? Por que f6 é um lance ruim? | Abre a diagonal até o rei | Perde a dama | É ilegal | A dama em h5 aproveita essa diagonal com xeque.
+ O xeque em h5 só existe porque o peão de f saiu.
+ O jeito certo de defender e5 é com o cavalo em c6.
+ f6 tira a melhor casa do cavalo de g8.
- f6 é a defesa mais sólida de e5.
- As brancas sacrificam a dama.
- O cavalo toma em e5 e não pode ser tomado.
# O cavalo copião | Ganhar a dama de quem copia os seus lances. | w
@ Na defesa Petrov, as pretas copiam: você ataca e5, e elas atacam e4. Copiar **mais uma vez** custa a dama.
e4 e5 Nf3 Nf6 | As pretas contra-atacam em vez de defender.
Nxe5 Nxe4 | Elas copiam a captura. É aqui que o golpe nasce.
Qe2 | Você ataca o cavalo de e4, e sua dama fica na coluna do rei.
Nf6! | O cavalo foge e abre a coluna e.
Nc6+ | O cavalo sai com **xeque descoberto** e ataca a dama ao mesmo tempo.
Qe7 Nxe7 | Qualquer defesa perde a dama.
% O certo para as pretas é **3… d6** antes de tomar em e4. Volte com o cavalo para f3 e, depois de Nxe4, jogue **d4**. A partida é igual.
x e4 e5 Nf3 Nf6 Nxe5 d6 | Você está de pretas. Expulse o cavalo antes de tomar em e4.
? O que é um xeque descoberto? | Uma peça sai e abre o xeque de outra | Um xeque dado com o rei | Um xeque que o rival não viu | Aqui, o cavalo sai e a dama dá o xeque.
+ O golpe é um xeque descoberto.
+ A dama branca em e2 é quem dá o xeque.
+ As pretas deviam jogar d6 antes de tomar em e4.
- O cavalo branco dá o xeque diretamente.
- As pretas perdem uma torre.
- O golpe funciona também depois de d6.
# Vienense: duas ameaças | Dar mate em f7 depois de oferecer o peão de e4. | w
@ Na Vienense, você deixa as pretas tomarem o peão de **e4**. Em troca, a dama chega em h5 com duas ameaças.
e4 e5 Nc3 Nf6 | Os cavalos saem.
Bc4 Nxe4 | As pretas tomam o peão. O lance é bom, se elas souberem o que vem.
Qh5 | Ameaça mate em f7 e também o cavalo de e4.
Nxc3! | Ganhar mais uma peça parece ótimo. Não é.
Qxf7# | O mesmo mate do pastor.
% A defesa certa é **4… Nd6**, que protege f7 e ataca o bispo. Jogue **Bb3** e continue: o jogo fica complicado, e muita gente se perde ali.
x e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 | Você está de pretas. Defenda f7 com o cavalo e ataque o bispo.
? Quantas coisas Qh5 ataca de uma vez? | Três: f7, e5 e o cavalo de e4 | Só f7 | Só e5 | Por isso um único lance de defesa precisa ser o certo.
+ O mate acontece em f7.
+ O cavalo em d6 é a defesa correta.
+ As brancas oferecem o peão de e4.
- Tomar o cavalo de c3 é a defesa correta.
- O golpe termina com um garfo.
- O mate é dado pelo cavalo.
## De brancas, contra as outras defesas | Caro-Kann, Siciliana, Francesa e Escandinava também têm golpes.
# Mate abafado na Caro-Kann | Dar mate com o cavalo no sexto lance. | w
@ Um dos golpes mais bonitos: o cavalo dá mate com o tabuleiro cheio, porque o peão que o tomaria está **cravado**.
e4 c6 d4 d5 | A defesa Caro-Kann.
Nc3 dxe4 Nxe4 Nd7 | As pretas preparam o outro cavalo.
Qe2 | Lance estranho e cheio de veneno: a dama fica na coluna do rei.
Ngf6! | O lance que todo mundo joga aqui, e que perde na hora.
Nd6# | O peão de e7 está cravado pela dama. O rei está cercado pelas próprias peças.
% Se ele jogar **Ndf6** ou **e6**, não há mate. Jogue **Nf3**, tire a dama da frente do bispo e siga com calma.
x e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ndf6 | Você está de pretas. Desenvolva sem permitir o mate: use o outro cavalo.
? Por que o peão de e7 não pode tomar o cavalo em d6? | Está cravado no rei pela dama | Peões não tomam para trás | O cavalo está defendido | A dama em e2 olha pela coluna e até o rei.
+ O mate é dado por um cavalo.
+ O peão de e7 está cravado.
+ A dama em e2 participa do golpe.
- A dama dá o mate em e7.
- O golpe precisa de um sacrifício de torre.
- O lance Ngf6 evita o mate.
# Siciliana: o xeque em a4 | Ganhar a peça que tomou em e4. | w
@ Este golpe serve em muitas aberturas: um **xeque da dama em a4** que ataca, ao mesmo tempo, uma peça solta em e4.
e4 c5 Nf3 d6 | A defesa Siciliana.
c3 Nf6 | Você prepara d4. As pretas atacam e4.
Be2 | Você deixa o peão de propósito.
Nxe4! | O peão parecia de graça.
Qa4+ | Xeque e ataque ao cavalo, na mesma linha.
Nc6 Qxe4 | As pretas cobrem o xeque, e você leva o cavalo.
% Se ele não tomar, faça o roque e siga com **d4** ou **Bc2**. Você não perdeu nada preparando a isca.
x e4 c5 Nf3 d6 c3 Nf6 Be2 g6 | Você está de pretas. Não tome em e4: prepare a saída do bispo com um lance de peão.
? O que torna o xeque em a4 tão bom? | Ataca o rei e uma peça solta ao mesmo tempo | Obriga a troca de damas | Dá mate | É um garfo da dama: só dá para salvar um.
+ A dama ataca o rei e o cavalo ao mesmo tempo.
+ O peão de e4 é uma isca.
+ O lance c3 abre o caminho da dama até a4.
- O cavalo preto em e4 está defendido.
- O golpe ganha a dama.
- O xeque é dado pelo bispo.
# Francesa: a dama descoberta | Ganhar a dama com um xeque do bispo. | w
@ Na Francesa do Avanço, as pretas atacam o peão de **d4** com tudo. Você deixa que elas tomem.
e4 e6 d4 d5 e5 | A variante do Avanço.
c5 c3 Nc6 Nf3 Qb6 | Tudo aponta para d4.
Bd3 | O bispo se desenvolve e fica na frente da sua dama.
cxd4 cxd4 | As pretas abrem a coluna.
Nxd4! | O peão parecia de graça.
Nxd4 Qxd4 | A dama preta fica na coluna d, com o seu bispo no meio.
Bb5+ | O bispo sai com xeque e descobre a sua dama contra a dela.
% Quem conhece joga **Bd7** antes de tomar em d4: assim, Bb5 não é xeque. Aí você pode oferecer o peão mesmo assim, com o roque, ou defender com **Bc2**.
x e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 | Você está de pretas. Tire antes o xeque em b5.
? Por que as pretas perdem a dama? | Precisam responder ao xeque, e a dama está atacada | A dama ficou sem casas | O rei ficou afogado | É um ataque descoberto com xeque.
+ O bispo sai com xeque e descobre a dama branca.
+ O peão de d4 é uma isca.
+ Com Bd7 antes, o golpe não funciona.
- O cavalo branco ganha a dama com um garfo.
- As pretas podem ignorar o xeque.
- O golpe começa com o sacrifício da torre.
# O míssil | Ganhar a dama com um xeque do bispo em g6. | w
@ Contra a **Escandinava**, um gambito que virou febre na internet. Você dá um peão e espera um lance natural.
e4 d5 Nf3 dxe4 | Você oferece o peão de e4.
Ng5 Nf6 | O cavalo ataca e4. As pretas defendem.
d3 exd3 Bxd3 | Você abre linhas para o bispo e a dama.
h6! | Expulsar o cavalo parece óbvio.
Nxf7 | O cavalo ataca a dama e a torre.
Kxf7 Bg6+ | O bispo se joga na frente do rei.
Kxg6 Qxd8 | O rei tomou, e a dama preta ficou sem defesa.
% Este é um golpe **arriscado**: se as pretas jogarem bem, com **e5** ou **Nc6**, você fica com um peão a menos. Use em partidas rápidas.
x e4 d5 Nf3 dxe4 Ng5 Nf6 d3 exd3 Bxd3 Nc6 | Você está de pretas. Ignore o cavalo e desenvolva outra peça.
? Para que serve o xeque em g6? | Tirar o rei de perto da dama | Dar mate | Trocar os bispos | Se o rei tomar, a coluna d fica livre até a dama.
+ O cavalo se sacrifica em f7.
+ O xeque do bispo abre a coluna d.
+ O lance h6 é o erro das pretas.
- O golpe é seguro mesmo se o rival jogar bem.
- As brancas ganham a torre e param ali.
- O bispo branco fica a salvo em g6.
# A torre na diagonal | Punir quem quer segurar o peão do gambito da dama. | w
@ No **Gambito da Dama**, você oferece o peão de c4. Se as pretas tentarem segurá-lo com peões, a diagonal até a torre se abre.
d4 d5 c4 dxc4 | As pretas aceitam o peão.
e3 b5 | Elas tentam ficar com ele.
a4 c6 | Você ataca a corrente. Elas defendem com outro peão.
axb5 cxb5! | Retomar abre a diagonal de f3 até a8.
Qf3 | A dama ataca a torre, e não há como fechar sem perder material.
Nc6 Qxc6+ | O cavalo se sacrifica para salvar a torre. Você ganha uma peça.
% O certo para as pretas é devolver o peão e desenvolver com **Nf6** e **e6**. Tome em c4 com o bispo: você fica com um bom centro.
x d4 d5 c4 dxc4 e3 Nf6 | Você está de pretas. Esqueça o peão e desenvolva o cavalo do rei.
? Por que as pretas não devem segurar o peão com b5? | A diagonal até a torre de a8 se abre | O peão não pode andar duas casas | Perdem o roque | Sem os peões de b7 e c6, nada fecha o caminho.
+ A dama em f3 ataca a torre de a8.
+ O lance a4 quebra a corrente de peões.
+ Devolver o peão é a melhor escolha das pretas.
- O gambito perde um peão para sempre.
- O golpe ganha a dama preta.
- As pretas seguram o peão sem problemas com b5.
## De pretas | Golpes para quem joga com as pretas, contra e4 e contra d4.
# Golpe de Blackburne | Oferecer o peão de e5 e dar mate com o cavalo. | b
@ Contra a **Italiana**, você deixa o peão de e5 sem defesa. Quem toma leva um dos mates mais bonitos do xadrez.
e4 e5 Nf3 Nc6 Bc4 | A abertura Italiana.
Nd4 | O cavalo avança e larga o peão de e5.
Nxe5! | A isca foi mordida.
Qg5 | A dama ataca o cavalo e o peão de g2.
Nxf7 Qxg2 | As brancas atacam a dama e a torre, mas você chega antes.
Rf1 Qxe4+ | Xeque no centro.
Be2 Nf3# | O bispo está cravado e não pode tomar. O rei está cercado.
% É um golpe **arriscado**. Mesmo depois de tomar em e5, elas ainda escapam com **Bxf7+** em vez de Nxf7. E, se trocarem com **Nxd4** ou jogarem **c3**, ficam melhor. Retome em d4 e siga com **Nf6** e **d5**.
x e4 e5 Nf3 Nc6 Bc4 Nd4 Nxd4 | Você está de brancas. Fuja da isca: troque os cavalos.
? Por que o bispo de e2 não toma o cavalo em f3? | Está cravado no rei pela dama | Bispo não toma cavalo | A torre está na frente | A dama preta olha pela coluna e.
+ O peão de e5 é a isca.
+ A dama em g5 ataca duas coisas ao mesmo tempo.
+ O cavalo dá o mate em f3.
- As brancas estão perdidas mesmo se não tomarem em e5.
- O golpe começa com o sacrifício da dama.
- O mate acontece em f2.
# Golpe da Stafford | Punir a cravada em g5 com mate. | b
@ A **Stafford** dá um peão por peças rápidas. É arriscada, mas contra quem não conhece é uma máquina de golpes.
e4 e5 Nf3 Nf6 Nxe5 Nc6 | Em vez de recuperar o peão, você oferece a troca.
Nxc6 dxc6 | As suas linhas se abrem.
d3 Bc5 | O bispo mira f2.
Bg5! | As brancas cravam o seu cavalo na dama.
Nxe4 | O cavalo sai mesmo assim.
Bxd8 Bxf2+ | Elas levam a dama. Você dá xeque.
Ke2 Bg4# | Os dois bispos e o cavalo dão mate.
% Se as brancas jogarem **Be2** e o roque com calma, ficam com um peão a mais e jogo melhor. Por isso a Stafford é para **partidas rápidas**, não para torneio.
x e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Be2 | Você está de brancas. Desenvolva o bispo do rei e prepare o roque.
? Este golpe lembra qual outro? | O mate de Légal | O mate do louco | A arca de Noé | Nos dois, uma peça cravada sai e a dama é entregue por um mate.
+ O cavalo sai de uma cravada que parecia segura.
+ Os dois bispos participam do mate.
+ Com jogo calmo, as brancas ficam melhores.
- A Stafford é segura contra qualquer jogador.
- A cravada em g5 é o melhor lance das brancas.
- O mate é dado pela dama preta.
# Golpe do Englund | Dar mate com a dama em c1. | b
@ Contra **1. d4**, o gambito **Englund** abre com e5. Objetivamente é ruim, mas o golpe pega muita gente.
d4 e5 dxe5 Nc6 | Você dá o peão e ataca e5.
Nf3 Qe7 | A dama também mira e5.
Bf4 Qb4+ | O bispo defende o peão. Seu xeque ataca o bispo e b2.
Bd2 Qxb2 | A dama leva o peão e ataca a torre.
Bc3! | Atacar a dama parece ótimo, mas é o erro.
Bb4 | O bispo de c3 fica cravado.
Qd2 Bxc3 | Você troca em c3.
Qxc3 Qc1# | A primeira fila está vazia.
% O certo para as brancas é **Nc3** em vez de Bc3. Aí elas ficam bem melhores, e sua dama passa apuros em b2. Use só em partidas rápidas.
x d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Nc3 | Você está de brancas. Desenvolva o cavalo da dama, sem cair no golpe.
? O que o lance Bb4 faz? | Crava o bispo de c3 | Dá mate | Protege a dama em b2 | O bispo branco não pode mais atacar a dama.
+ O xeque em b4 ataca o bispo de f4 e o peão de b2.
+ O mate acontece em c1.
+ O erro das brancas é jogar o bispo em c3.
- O Englund é a melhor resposta contra d4.
- O mate é dado pelo bispo preto.
- As brancas erram ao jogar o cavalo em c3.
# Golpe siberiano | Ameaçar mate em h2 e ganhar a dama. | b
@ Na **Siciliana**, contra o gambito Smith-Morra, a dama em c7 e o cavalo em g4 miram **h2**.
e4 c5 d4 cxd4 c3 dxc3 Nxc3 | As brancas dão um peão por desenvolvimento.
Nc6 Nf3 e6 Bc4 Qc7 | A dama fica na diagonal de h2.
O-O Nf6 Qe2 | As brancas seguem o plano comum.
Ng4 | O cavalo ameaça entrar com Nd4.
h3! | Expulsar o cavalo é o erro.
Nd4 | Ataca a dama e o cavalo que defende h2.
Nxd4 Qh2# | Sem o defensor, é mate.
% Se as brancas jogarem **Rd1**, o golpe não funciona do mesmo jeito. Jogue **Bc5** e continue: seu cavalo em g4 segue incomodando.
x e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 Rd1 | Você está de brancas. Tire a força do golpe levando a torre para a coluna d.
? Qual peça branca defende h2 além do rei? | O cavalo de f3 | O bispo de c4 | A dama | É por isso que o salto em d4 ataca justamente esse cavalo.
+ A dama em c7 mira h2.
+ O salto em d4 ataca a dama branca.
+ O erro das brancas é h3.
- O alvo do golpe é f2.
- O cavalo de g4 dá o mate.
- As brancas estão perdidas antes de h3.
# Golpe do elefante | Ganhar uma peça de quem confia na cravada. | b
@ No **Gambito da Dama Recusado**, as brancas cravam seu cavalo e tentam ganhar o peão de d5. Deixe.
d4 d5 c4 e6 Nc3 Nf6 | Uma abertura muito comum.
Bg5 Nbd7 | O bispo crava o cavalo. O seu lance parece largar d5.
cxd5 exd5 | A troca no centro.
Nxd5! | As brancas acham que o cavalo de f6 não pode tomar.
Nxd5 | Pode, sim.
Bxd8 Bb4+ | Elas levam a dama. Você dá um xeque que só a dama cobre.
Qd2 Bxd2+ Kxd2 Kxd8 | Contas feitas: você ficou com uma peça a mais.
% Se as brancas jogarem **e3** e desenvolverem, a partida é igual. Você não arriscou nada: **Nbd7** já é um bom lance por si só.
x d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 e3 | Você está de brancas. Deixe o peão de d5 em paz e abra o bispo do rei.
? Por que as brancas precisam devolver a dama? | O xeque em b4 só pode ser coberto por ela | A dama fica afogada | Perdem no tempo | O cavalo de c3 já saiu, e nada mais fecha a diagonal.
+ O cavalo preto parecia cravado.
+ O xeque em b4 recupera a dama.
+ Nbd7 é um bom lance mesmo sem o golpe.
- As pretas perdem a dama por nada.
- O golpe dá mate em b4.
- As brancas ganham um peão limpo em d5.
# Golpe de Lasker | Promover um peão a cavalo, com xeque. | b
@ No **Contragambito Albin**, um peão preto chega à primeira fila antes do décimo lance e vira **cavalo**.
d4 d5 c4 e5 dxe5 d4 | Você dá um peão e ganha uma cunha em d4.
e3 Bb4+ | As brancas atacam a cunha. Você dá xeque.
Bd2 dxe3 | O peão avança tomando.
Bxb4! | Tomar o bispo parece ganhar uma peça.
exf2+ Ke2 | O rei não pode tomar, senão perde a dama.
fxg1=N+ | Cavalo, e não dama: só assim é xeque.
Rxg1 Bg4+ | O bispo ataca o rei e, atrás dele, a dama.
% Em vez de tomar o bispo, as brancas podem jogar **fxe3**. Elas ficam com peões ruins, mas sem perder nada. Siga com **Qh4+** ou desenvolva.
x d4 d5 c4 e5 dxe5 d4 Nf3 | Você está de brancas. Em vez de e3, desenvolva o cavalo e ataque d4.
? Por que promover a cavalo, e não a dama? | O cavalo dá xeque | A dama seria ilegal | Vale mais pontos | O xeque tira do rei o tempo de salvar a dama.
+ O peão vira cavalo com xeque.
+ O erro das brancas é tomar o bispo em b4.
+ Nf3 é a resposta mais segura das brancas.
- O peão precisa virar dama para o golpe funcionar.
- As brancas evitam tudo jogando e3.
- O golpe termina em afogamento.
# Mate abafado no Budapeste | Dar mate com o cavalo em d3. | b
@ No **Gambito Budapeste**, você dá um peão contra 1. d4 e recupera logo. No caminho, há um mate igual ao da Caro-Kann.
d4 Nf6 c4 e5 dxe5 Ng4 | O cavalo ataca o peão de e5.
Bf4 Nc6 Nf3 Bb4+ | Todas as peças miram e5. Você dá xeque.
Nbd2 Qe7 | A dama fica na coluna do rei.
a3 Ngxe5 | Você toma o peão e deixa o bispo atacado de propósito.
axb4! | Ganhar o bispo é o erro.
Nd3# | O peão de e2 está cravado, e o rei está cercado.
% Se as brancas trocarem em **e5** antes, não há mate. Recolha o bispo ou troque em **d2**: você já recuperou o peão.
x d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 Ngxe5 Nxe5 | Você está de brancas. Não tome o bispo: troque o cavalo perigoso.
? O que este mate tem em comum com o da Caro-Kann? | O peão do rei está cravado pela dama | A dama dá o mate | O rei já fez o roque | Nos dois, o cavalo chega e o peão não pode tomar.
+ O mate é dado por um cavalo.
+ O bispo em b4 é a isca.
+ O peão de e2 está cravado.
- As pretas perdem o bispo sem compensação.
- O mate acontece em f2.
- A dama preta em e7 não participa.
`
