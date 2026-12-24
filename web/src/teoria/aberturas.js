import { S, K, U, q } from '../cursos/base.js'
import { A, D, linha } from './base.js'
const jogo = (nome, lado, txt, intro) => D(nome, intro || 'Avance lance a lance e leia o motivo de cada um. Depois é a sua vez de jogar.', txt, { side: lado, check: linha(nome, lado) })
const cards = (...L) => L.map(([n, s]) => linha(n, s))

export const ABERTURAS = K({ title: 'Aberturas de xadrez', chess: true, deck: 's:abert', area: 'Xadrez', sub: 'Aberturas', color: 1, desc: 'Cada abertura explicada lance a lance antes de você jogar: a ideia, o plano e a linha.', units: [
  U('Antes de decorar', 'Os princípios que explicam quase todo lance de abertura.', [
    A('O que uma abertura quer', 'dizer por que um lance de abertura é bom ou ruim.', 'Decorar lances sem entender a razão dura até o adversário sair da linha. Três objetivos explicam quase tudo, e com eles você se vira mesmo fora do livro.', [
      S('Centro', 'As casas **e4, d4, e5 e d5** são o centro. Uma peça no meio alcança mais casas: um cavalo em e5 ataca oito, e um cavalo no canto, só duas.\n\nPor isso quase toda abertura começa com um peão no centro, **1. e4** ou **1. d4**. O peão ocupa espaço, tira casas do rival e abre caminho para o bispo e a dama.\n\nTambém dá para controlar o centro de longe, com peças. É o que fazem as defesas "índias" e a Siciliana.', q('Por que um cavalo costuma ir para f3, e não para h3?', ['De f3 ele alcança mais casas e mira o centro', 'Porque h3 é uma casa preta', 'Para proteger o peão de h2', 'Porque é proibido começar por h3'], 'De f3, o cavalo mira d4 e e5. De h3, olha para a borda.')),
      S('Desenvolvimento', '**Desenvolver** é tirar as peças da casa inicial e colocá-las onde trabalham. Cada lance de abertura deveria trazer uma peça nova.\n\n- Cavalos antes dos bispos, em geral, porque a melhor casa deles é mais previsível.\n- Não mexa a mesma peça duas vezes sem motivo.\n- Não tire a dama cedo: ela vira alvo, e o rival desenvolve atacando.\n\nCada lance perdido é um **tempo**. Quem está três tempos à frente ataca com mais peças.', q('O que é ganhar um tempo?', ['Desenvolver uma peça atacando algo que precisa se mover', 'Pensar menos que o rival no relógio', 'Trocar uma peça', 'Avançar um peão da borda'], 'O rival gasta o lance fugindo, e a sua peça já está em jogo.')),
      S('Rei em segurança', 'No meio do tabuleiro, as colunas se abrem e o rei fica exposto. O **roque** resolve duas coisas em um lance: guarda o rei e põe a torre em jogo.\n\nRoque pequeno se anota **O-O**, e roque grande, **O-O-O**. Ele não vale se o rei já se mexeu, se está em xeque ou se passa por uma casa atacada.\n\nA ordem típica: um peão no centro, cavalos, bispos, roque, torres nas colunas centrais.', q('Quando o roque é proibido?', ['Quando o rei passa por uma casa atacada', 'Quando a torre está atacada', 'Depois do décimo lance', 'Quando a dama ainda está em casa'], 'A torre pode estar atacada. O rei é que não pode sair, passar nem chegar em casa sob ataque.')),
      S('Como ler os lances', 'As colunas vão de **a** a **h** e as filas de **1** a **8**. O lance traz a letra da peça e a casa de chegada.\n\n- **K** rei, **Q** dama, **R** torre, **B** bispo, **N** cavalo. O peão não tem letra: *e4*.\n- **x** é captura: *Nxe5*, o cavalo toma em e5.\n- **+** é xeque e **#** é mate.\n- *Nbd2* diz que foi o cavalo da coluna b.\n\nAs letras vêm do inglês e são usadas no mundo todo. **N** é cavalo porque K já é o rei.', q('O que significa Bb5?', ['Bispo vai a b5', 'Peão toma em b5', 'Torre vai a b5', 'Bispo dá xeque em b5'], 'B é bispo. O xeque teria um sinal de mais.')),
    ], [q('Depois de 1. e4 e5 2. Qh5, qual é a crítica ao lance da dama?', ['Ela sai cedo e vai perder tempos fugindo', 'É um lance ilegal', 'A dama deixa o rei em xeque', 'Ela bloqueia o próprio bispo'], 'Um cavalo em c6 protege e5, e depois g6 ou Nf6 desenvolve atacando a dama.'), q('Um rival avançou só peões da borda. Qual é a melhor resposta?', ['Ocupar o centro e desenvolver', 'Copiar os lances dele', 'Atacar já com a dama', 'Trocar todas as peças'], 'Ele perdeu tempos. Abra o jogo quando tiver mais peças em ação.')], [], ['Centro, desenvolvimento e rei seguro.', 'Um tempo é um lance útil: não desperdice.', 'Fora da linha decorada, volte aos três objetivos.']),
  ]),
  U('Peão do rei: 1. e4 e5', 'Italiana, Ruy López e Escocesa, com as ideias de cada uma.', [
    A('Abertura Italiana', 'jogar a Italiana sabendo o plano de cada peça.', 'Depois de 1. e4 e5 2. Nf3 Nc6, os dois lados já têm um peão no centro e um cavalo em jogo. A pergunta é para onde vai o bispo branco. A Italiana responde: para c4, de olho em f7.', [
      S('Por que Bc4', 'O peão de **f7** é o ponto fraco das pretas no começo: só o rei o protege. O bispo em **c4** mira exatamente essa casa e já libera o roque.\n\nQuando as pretas respondem **Bc5**, a posição se chama *Giuoco Piano*, "jogo tranquilo" em italiano. A versão com d3 é a *Pianissimo*, mais tranquila ainda.\n\nO plano das brancas: **c3** prepara o avanço d4, **d3** segura e4, roque, torre em e1, e o cavalo de b1 viaja por d2 e f1 até g3.', q('Que casa o bispo de c4 mira?', ['f7, protegida só pelo rei', 'a6, para trocar o peão', 'd8, a dama', 'h7, ao lado do roque'], 'A diagonal a2-g8 passa por d5, e6, f7 e g8.')),
      jogo('Abertura Italiana, Giuoco Pianissimo', 'w', `e4 e5 | Cada lado põe um peão no centro e abre o bispo e a dama.
Nf3 Nc6 | O cavalo ataca o peão de e5. O cavalo preto o defende.
Bc4 Bc5 | O bispo mira f7. O das pretas faz o mesmo com f2.
c3 | O peão apoia um futuro d4, para ganhar o centro.
Nf6 | As pretas desenvolvem atacando o peão de e4.
d3 d6 | As brancas protegem e4 sem pressa. As pretas protegem e5.
O-O O-O | Reis seguros. Agora vêm Re1, Nbd2 e, na hora certa, d4.`),
      S('Jogar d4 na hora: o centro aberto', 'Em vez de d3, as brancas podem jogar **d4** logo. O centro se abre, e as peças ganham atividade.\n\nO preço é o **peão isolado** em d4: um peão sem vizinhos nas colunas c e e, que só pode ser defendido por peças. Em troca, as brancas têm espaço e a dama em b3 pressiona **b7** e **d5** ao mesmo tempo.\n\nRepare no xeque **Bb4+**: sem ele, as brancas teriam um centro perfeito.', q('O que é um peão isolado?', ['Um peão sem peões amigos nas colunas vizinhas', 'Um peão que passou de todos', 'Dois peões na mesma coluna', 'Um peão preso por outro'], 'Só peças podem defendê-lo, o que pode ser um peso no final.')),
      jogo('Italiana com c3 e d4', 'w', `e4 e5 Nf3 Nc6 Bc4 Bc5 | Até aqui, a Italiana de sempre.
c3 Nf6 | Preparado o d4. O cavalo preto ataca e4.
d4 exd4 | O peão ataca o bispo e o centro. As pretas tomam.
cxd4 Bb4+ | Centro ideal por um instante. O xeque evita que os peões avancem.
Bd2 Bxd2+ | O bispo cobre o xeque, e as pretas trocam.
Nbxd2 d5 | O cavalo se desenvolve ao retomar. As pretas quebram o centro com d5.
exd5 Nxd5 | Agora d4 é um peão isolado, e o cavalo preto se instala na frente dele.
Qb3 | A dama ataca d5 e b7 ao mesmo tempo. É a compensação pelo peão isolado.`),
    ], [q('Na Italiana, para que serve o lance c3?', ['Preparar d4', 'Proteger o roque', 'Dar casa ao bispo de c1', 'Impedir Nc6'], 'Se as pretas tomarem em d4, um peão retoma e o centro continua branco.'), q('Na linha com d4, o que as brancas ganham em troca do peão isolado?', ['Atividade e pressão com Qb3', 'Um peão a mais', 'O par de bispos', 'O final'], 'É um jogo de atividade. Se todas as peças forem trocadas, o peão vira fraqueza.')], cards(['Abertura Italiana, Giuoco Pianissimo', 'w'], ['Italiana com c3 e d4', 'w']), ['Bc4 mira f7.', 'c3 prepara d4; d3 joga com calma.', 'Peão isolado pede atividade.']),
    A('Evans e dois cavalos', 'escolher entre o gambito e o jogo lento contra as respostas pretas.', 'A Italiana tem uma versão muito agressiva e outra muito calma. Conhecer as duas ajuda a escolher conforme o seu estilo.', [
      S('O que é um gambito', '**Gambito** é oferecer um peão, às vezes mais, em troca de tempo e espaço. Não é presente: o rival gasta lances para tomar e guardar o material, e nesse intervalo você ataca.\n\nNo **Gambito Evans**, as brancas jogam **b4**. O bispo preto toma, e aí **c3** o ataca com ganho de tempo e prepara d4. As brancas ficam com um centro forte e linhas abertas. O capitão galês William Evans criou a ideia nos anos 1820.', q('O que as brancas recebem pelo peão no Gambito Evans?', ['Tempo e centro', 'Outro peão logo depois', 'A dama preta presa', 'Um final melhor'], 'c3 ataca o bispo e apoia d4 no mesmo lance.')),
      jogo('Gambito Evans', 'w', `e4 e5 Nf3 Nc6 Bc4 Bc5 | A Italiana.
b4 Bxb4 | O gambito: o peão desvia o bispo.
c3 Ba5 | O bispo é atacado e precisa sair. As brancas ganharam um tempo.
d4 exd4 | O centro se abre enquanto o rei preto ainda está no meio.
O-O | Rei seguro e torre pronta para e1. As brancas têm um peão a menos e muito mais desenvolvimento.`),
      S('Quando as pretas jogam Nf6', 'Se as pretas respondem a Bc4 com **Nf6** em vez de Bc5, é a **defesa dos dois cavalos**. Ela convida o ataque Ng5, que você vai estudar do lado das pretas.\n\nQuem prefere calma joga **d3**: protege e4, mantém o bispo vivo e leva a mesma estrutura da Pianissimo. O avanço **a4** ganha espaço na ala da dama e deixa **a2** como refúgio do bispo, se alguém o atacar com Na5.', q('Para que serve a4 na linha com d3?', ['Ganhar espaço e guardar a casa a2 para o bispo', 'Atacar o rei preto', 'Proteger e4', 'Preparar o roque grande'], 'Se vier Na5, o bispo recua para a2 e continua na diagonal de f7.')),
      jogo('Dois cavalos com d3', 'w', `e4 e5 Nf3 Nc6 Bc4 Nf6 | O cavalo ataca e4 em vez de copiar o bispo.
d3 Be7 | As brancas seguram e4. O bispo preto escolhe uma casa segura.
O-O O-O | Os dois rocam.
Re1 d6 | A torre reforça e4. As pretas abrem caminho ao outro bispo.
a4 | Espaço na ala da dama e a casa a2 livre para o bispo.`),
    ], [q('O que torna um gambito correto?', ['O tempo e as linhas abertas valem o material', 'O rival não perceber', 'Recuperar o peão no lance seguinte', 'Trocar damas logo'], 'Se a compensação não aparece logo, o material a menos pesa no final.')], cards(['Gambito Evans', 'w'], ['Dois cavalos com d3', 'w']), ['Gambito troca material por tempo.', 'Evans: b4, c3, d4 e roque.', 'Com d3, o jogo é de manobra.']),
    A('Ruy López', 'explicar a pressão em e5 e jogar três linhas da Ruy López.', 'E se o bispo, em vez de mirar f7, atacasse quem defende o peão? Essa é a ideia do padre espanhol Ruy López de Segura, que escreveu sobre ela em 1561. É a abertura mais estudada depois de 1. e4 e5.', [
      S('A ideia de Bb5', 'Depois de 1. e4 e5 2. Nf3 Nc6, o cavalo de **c6** é o único defensor do peão de **e5**. O bispo vai a **b5** e ataca esse defensor. A ameaça é indireta: tirar o cavalo e depois tomar o peão.\n\nPor enquanto a ameaça não funciona. Se as brancas tomarem em c6 e depois em e5, a dama preta em d4 ataca o cavalo e o peão de e4 e recupera tudo. Por isso as pretas podem jogar **a6** e perguntar ao bispo o que ele quer.\n\nO plano longo das brancas: roque, **Re1**, **c3** e **d4**, montando um centro completo.', q('Por que as brancas jogam Bb5?', ['Para pressionar o cavalo que defende e5', 'Para atacar f7', 'Para trocar as damas', 'Para impedir o roque das pretas'], 'A pressão no cavalo é, no fundo, pressão no peão de e5.')),
      jogo('Ruy López, linha fechada', 'w', `e4 e5 Nf3 Nc6 | Mesmo começo da Italiana.
Bb5 | O lance da Ruy López: o bispo ataca o defensor de e5.
a6 Ba4 | As pretas perguntam. O bispo recua e continua na diagonal.
Nf6 O-O | O cavalo ataca e4, e as brancas rocam mesmo assim: se tomarem, a torre em e1 recupera.
Be7 Re1 | O bispo prepara o roque. A torre protege e4, e agora a ameaça em e5 é real.
b5 Bb3 | As pretas afastam o bispo, que passa a mirar f7.
d6 c3 | O peão de e5 está firme. c3 prepara d4 e abre a casa c2 para o bispo.
O-O | É a posição de partida da Ruy López fechada. As brancas seguem com h3 e d4.`),
      S('A troca em c6', 'As brancas podem tomar em c6 logo. As pretas retomam com o peão de **d** e ficam com **peões dobrados** na coluna c, dois na mesma coluna.\n\nO raciocínio é de final: se todas as peças saírem do tabuleiro, as brancas têm quatro peões contra três na ala do rei e conseguem criar um peão passado. As pretas, com os dobrados, não conseguem do outro lado. Em troca, elas ficam com o **par de bispos**, que é forte em posições abertas.', q('Na variante das trocas, por que as brancas querem trocar peças?', ['O final de peões favorece a maioria sadia delas', 'Porque têm um peão a mais', 'Para esconder o rei', 'Porque os bispos pretos somem do tabuleiro'], 'A maioria branca produz um peão passado; a preta, com dobrados, não.')),
      jogo('Ruy López, variante das trocas', 'w', `e4 e5 Nf3 Nc6 Bb5 a6 | A pergunta ao bispo.
Bxc6 dxc6 | As brancas trocam e estragam a estrutura. As pretas retomam com o peão da coluna d, que abre a diagonal do bispo de c8.
O-O f6 | Agora Nxe5 ameaçava de verdade. As pretas defendem com f6.
d4 | Abre o centro e caminha para o final favorável.`),
      S('A defesa berlinense', 'As pretas podem responder a Bb5 com **Nf6**, atacando e4. Se as brancas rocam, elas tomam o peão, e tudo leva a uma troca de damas cedo.\n\nO rei preto perde o roque, mas sem damas isso pesa pouco. As pretas têm o par de bispos, e as brancas, a maioria na ala do rei. Kramnik usou essa linha para segurar Kasparov no campeonato mundial de 2000, e ela ganhou o apelido de "muro de Berlim".', q('No final da berlinense, por que o rei preto em d8 não corre tanto perigo?', ['As damas já saíram do tabuleiro', 'Ele pode rocar depois', 'As brancas não têm torres', 'O centro está fechado'], 'Sem damas, atacar o rei é muito mais difícil.')),
      jogo('Ruy López, defesa berlinense', 'w', `e4 e5 Nf3 Nc6 Bb5 Nf6 | Em vez de a6, as pretas contra-atacam e4.
O-O Nxe4 | O roque deixa o peão. As pretas tomam.
d4 Nd6 | As brancas abrem o centro. O cavalo volta e ataca o bispo.
Bxc6 dxc6 | O bispo sai trocando, e os peões pretos dobram.
dxe5 Nf5 | O peão expulsa o cavalo.
Qxd8+ Kxd8 | Damas fora, e o rei preto perde o roque. Começa um final longo, com planos bem definidos.`),
    ], [q('Quem é o alvo do bispo em b5?', ['O cavalo de c6', 'O peão de d7', 'A dama', 'O peão de a6'], 'É o defensor de e5.'), q('O que são peões dobrados?', ['Dois peões da mesma cor na mesma coluna', 'Dois peões lado a lado', 'Um peão que ataca dois', 'Peões que valem o dobro'], 'Eles não se protegem e raramente criam um peão passado.')], cards(['Ruy López, linha fechada', 'w'], ['Ruy López, variante das trocas', 'w'], ['Ruy López, defesa berlinense', 'w']), ['Bb5 ataca o defensor de e5.', 'Linha fechada: O-O, Re1, c3 e d4.', 'Trocas: o final favorece as brancas.', 'Berlinense: damas fora cedo.']),
    A('Escocesa', 'abrir o centro no terceiro lance e saber o que vem depois.', 'Italiana e Ruy López preparam o avanço d4. A Escocesa não prepara nada: joga d4 já no terceiro lance.', [
      S('Abrir o centro cedo', 'Com **3. d4**, as brancas oferecem a troca imediata. Depois de exd4 e Nxd4, elas têm um cavalo no centro, linhas abertas para os dois bispos e nenhum peão adversário em e5.\n\nAs pretas também respiram: podem atacar o cavalo de d4 com **Bc5** ou o peão de e4 com **Nf6**. São os dois caminhos da lição.', q('O que as brancas ganham com 3. d4?', ['Linhas abertas e um cavalo no centro', 'Um peão a mais', 'O roque imediato', 'Um centro fechado'], 'O preço é que o cavalo em d4 pode ser atacado.')),
      jogo('Abertura Escocesa', 'w', `e4 e5 Nf3 Nc6 d4 | O centro se abre de uma vez.
exd4 Nxd4 | Troca feita. O cavalo domina o centro.
Nf6 | As pretas atacam e4.
Nxc6 bxc6 | As brancas trocam para poder avançar o peão.
e5 | O peão expulsa o cavalo e ganha espaço.
Qe7 Qe2 | A dama preta crava e ataca o peão. A branca o defende.
Nd5 c4 | O cavalo vai ao centro e é atacado de novo. As brancas têm espaço; as pretas, peças ativas.`),
      jogo('Escocesa clássica', 'w', `e4 e5 Nf3 Nc6 d4 exd4 Nxd4 | A posição básica da Escocesa.
Bc5 | O bispo ataca o cavalo de d4.
Be3 | O bispo o defende. Se o cavalo se mover, há troca de bispos.
Qf6 | As pretas somam mais um atacante a d4 e olham para f2.
c3 | O peão sustenta o cavalo de uma vez.
Nge7 | O último cavalo entra em jogo sem bloquear a dama.`, 'Agora as pretas pressionam d4 em vez de e4. Conte atacantes e defensores do cavalo.'),
    ], [q('Na Escocesa clássica, contra o que as pretas jogam?', ['O cavalo de d4', 'O peão de a2', 'O roque branco', 'O bispo de c1'], 'Bispo em c5, dama em f6 e cavalo em c6 batem em d4. Be3 e c3 respondem.')], cards(['Abertura Escocesa', 'w'], ['Escocesa clássica', 'w']), ['d4 no terceiro lance.', 'Contra Nf6: Nxc6 e e5.', 'Contra Bc5: Be3 e c3.']),
    A('De pretas contra 1. e4 e5', 'responder ao ataque em f7 e jogar a Petrov.', 'Até agora você jogou de brancas. Vire o tabuleiro: o que fazer quando o rival mira f7, e como evitar toda essa teoria.', [
      S('O ataque Ng5', 'Nos dois cavalos, as brancas podem jogar **Ng5** e atacar f7 com cavalo e bispo. Não há como defender com peças, então as pretas fecham a diagonal com **d5**.\n\nDepois de exd5, o lance natural Nxd5 é perigoso: as brancas podem sacrificar em **f7** e arrastar o rei preto para o centro. É o ataque "fígado frito".\n\nPor isso se joga **Na5**, atacando o bispo. As pretas entregam um peão e ganham tempos e linhas abertas.', q('Por que as pretas evitam retomar com Nxd5?', ['Porque permite o sacrifício em f7', 'Porque perde a dama', 'Porque é ilegal', 'Porque fecha o centro'], 'Nxf7 Kxf7 Qf3+ traz o rei para o meio do tabuleiro.')),
      jogo('Dois cavalos contra Ng5', 'b', `e4 e5 Nf3 Nc6 Bc4 Nf6 | As pretas atacam e4.
Ng5 d5 | Ataque a f7. O avanço d5 fecha a diagonal do bispo.
exd5 Na5 | Em vez de retomar, o cavalo ataca o bispo.
Bb5+ c6 | O bispo sai com xeque. O peão cobre e ataca.
dxc6 bxc6 | As pretas ficam com um peão a menos. O bispo branco está atacado e terá de se mover de novo: são tempos ganhos.`),
      S('Petrov: copiar com cuidado', 'Na defesa **Petrov**, as pretas respondem a Nf3 com **Nf6**: em vez de defender e5, atacam e4. É sólida e simétrica.\n\nHá uma armadilha. Se as brancas tomam em e5 e as pretas tomam logo em e4, vem **Qe2**: o cavalo é atacado e, se sair, há um xeque descoberto que ganha a dama. O remédio é jogar **d6 primeiro**, expulsar o cavalo e só depois tomar.', q('Na Petrov, depois de Nxe5, qual é o lance correto?', ['d6', 'Nxe4', 'Nc6', 'Qe7'], 'Primeiro d6, para afastar o cavalo branco. Depois Nxe4.')),
      jogo('Petrov', 'b', `e4 e5 Nf3 Nf6 | As pretas não defendem: contra-atacam.
Nxe5 d6 | O passo essencial. O cavalo branco precisa sair.
Nf3 Nxe4 | Agora, sim, as pretas recuperam o peão.
d4 d5 | As brancas ocupam o centro, e o peão apoia o cavalo de e4.
Bd3 | O bispo ataca o cavalo. As pretas seguem com desenvolvimento e roque.`),
    ], [q('Contra Ng5 atacando f7, a melhor resposta é:', ['d5', 'O-O', 'h6', 'Qe7'], 'h6 permite Nxf7, com ataque à dama e à torre.')], cards(['Dois cavalos contra Ng5', 'b'], ['Petrov', 'b']), ['Contra Ng5, d5 e depois Na5.', 'Nxd5 permite Nxf7.', 'Petrov: d6 antes de Nxe4.']),
  ]),
  U('Siciliana', '1. e4 c5: a resposta mais combativa, dos dois lados.', [
    A('A ideia da Siciliana', 'explicar por que c5 desequilibra o jogo e jogar duas linhas simples de brancas.', 'As pretas não precisam responder a e4 com e5. Com c5, elas lutam pelo centro usando um peão lateral, e a posição deixa de ser simétrica desde o primeiro lance.', [
      S('Um peão da ala por um do centro', 'Depois de **1. e4 c5**, as brancas costumam jogar d4, e as pretas tomam com o peão de c. Elas trocam um peão **lateral** por um **central** e ficam com dois peões no centro contra um.\n\nEm troca, as brancas têm espaço e desenvolvimento rápido. O jogo se divide: as brancas atacam na **ala do rei**, as pretas pressionam pela **coluna c**, que ficou aberta para a torre delas.\n\nÉ a defesa mais jogada contra 1. e4 entre mestres, justamente porque os dois lados têm chances de ganhar.', q('Que vantagem de longo prazo as pretas obtêm na Siciliana aberta?', ['Dois peões centrais contra um e a coluna c', 'Um peão a mais', 'O roque mais rápido', 'O par de bispos'], 'Já as brancas têm mais espaço e desenvolvimento.')),
      S('Fugir da teoria: Alapin e fechada', 'Quem não quer decorar vinte lances tem duas saídas boas.\n\n- **Alapin, 2. c3**: prepara d4 para retomar com peão e ter centro cheio. As pretas reagem com **d5** na hora, já que o cavalo branco não pode ir a c3 atacar a dama.\n- **Fechada, 2. Nc3 e g3**: não abre o centro. O bispo vai a **g2**, e o plano é **f4** com ataque na ala do rei.', q('Na Alapin, por que as pretas podem levar a dama a d5 sem medo de Nc3?', ['O peão branco já ocupa c3', 'O cavalo está cravado', 'A dama é defendida', 'As brancas já rocaram'], 'É a desvantagem do lance c3.')),
      jogo('Siciliana Alapin', 'w', `e4 c5 c3 | As brancas anunciam d4 com apoio de peão.
d5 exd5 | As pretas batem no centro antes.
Qxd5 d4 | A dama retoma sem ser incomodada por Nc3. As brancas têm o seu centro.
Nf6 Nf3 | Desenvolvimento dos dois lados.
e6 | As pretas abrem o bispo. Seguem Bd3 ou Be2, roque e jogo claro.`),
      jogo('Siciliana fechada', 'w', `e4 c5 Nc3 | As brancas não querem abrir o centro.
Nc6 g3 | O bispo irá a g2.
g6 Bg2 Bg7 | As pretas fazem o mesmo. Os dois bispos ocupam as grandes diagonais.
d3 d6 | Centro firme e fechado.
Be3 | Próximos passos: Qd2, f4 e avanço na ala do rei.`),
    ], [q('Na Siciliana fechada, qual é o plano das brancas?', ['f4 e ataque na ala do rei', 'Trocar damas', 'Avançar a4 e b4', 'Abrir a coluna c'], 'Com o centro fechado, há tempo para avançar os peões do lado do rei.')], cards(['Siciliana Alapin', 'w'], ['Siciliana fechada', 'w']), ['c5 troca um peão lateral por um central.', 'Brancas na ala do rei, pretas na coluna c.', 'Alapin: c3 e d4. Fechada: g3 e f4.']),
    A('Najdorf', 'dizer o que a6 faz e jogar a Najdorf dos dois lados.', 'Quando as brancas aceitam abrir o centro, a linha principal começa. A versão mais famosa, a de Fischer e Kasparov, gira em torno de um lance de peão pequeno: a6.', [
      S('Para que serve a6', 'A posição surge depois de 1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 **a6**. O lance parece perda de tempo, mas:\n\n- tira a casa **b5** dos cavalos e do bispo branco;\n- prepara **e5**, que expulsa o cavalo sem temer a volta por b5;\n- prepara **b5**, ganhando espaço na ala da dama.\n\nO nome vem de Miguel Najdorf, grande mestre polonês que se radicou na Argentina.', q('Qual destas não é função de a6 na Najdorf?', ['Preparar o roque grande das pretas', 'Tirar b5 das peças brancas', 'Preparar b5', 'Preparar e5'], 'As pretas costumam rocar pequeno ou deixar o rei no centro por um tempo.')),
      jogo('Siciliana Najdorf', 'b', `e4 c5 | O peão lateral disputa d4.
Nf3 d6 | As pretas controlam e5 e abrem o bispo de c8.
d4 cxd4 Nxd4 | A Siciliana aberta: o peão de c foi trocado pelo de d.
Nf6 Nc3 | Ataque a e4 e defesa.
a6 | A Najdorf. Tira b5 das brancas e prepara e5 ou b5.`),
      S('O ataque inglês', 'Contra a Najdorf, um plano direto das brancas é **Be3, f3, Qd2 e roque grande**, seguido do avanço **g4-g5**. O peão em f3 sustenta e4 e apoia g4.\n\nAs pretas jogam **e5** para expulsar o cavalo, que recua a **b3**. O bispo preto vai a **e6** e controla **d5**, a casa que o avanço e5 deixou fraca.\n\nOs reis ficam em lados opostos, e a partida vira corrida.', q('Que casa fica fraca quando as pretas jogam e5?', ['d5', 'e6', 'b7', 'h6'], 'Nenhum peão preto controla mais d5, por isso o bispo em e6 a vigia.')),
      jogo('Najdorf, ataque inglês', 'w', `e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 | A Najdorf, agora vista do lado branco.
Be3 | Primeiro passo do ataque inglês.
e5 Nb3 | As pretas ganham espaço, e o cavalo recua.
Be6 | O bispo vigia d5.
f3 | Protege e4 e prepara g4. Depois vêm Qd2 e O-O-O.`),
      S('A linha principal, 6. Bg5', 'O bispo em **g5** crava o cavalo de f6: se ele sair, a dama fica atacada. As pretas respondem **e6** e seguram o centro.\n\nAs brancas ganham espaço com **f4**, levam a dama a **f3** e rocam grande. As pretas montam **Be7, Qc7 e Nbd7** e só então avançam **b5**. Correr com b5 antes de estar pronto é o erro comum.', q('O que é uma cravada?', ['Uma peça não pode sair sem expor outra mais valiosa', 'Um ataque a duas peças', 'Um xeque que não se vê', 'Um peão que não anda'], 'O bispo em g5, o cavalo em f6 e a dama em d8 estão na mesma diagonal.')),
      jogo('Najdorf contra Bg5', 'b', `e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 | A Najdorf.
Bg5 e6 | A cravada. O peão segura o centro e abre o bispo de f8.
f4 Be7 | Espaço branco. O bispo desfaz a cravada.
Qf3 Qc7 | A dama branca prepara o roque grande. A preta olha a coluna c e protege.
O-O-O Nbd7 | Reis em lados opostos. Agora b5 virá com força.`),
    ], [q('No ataque inglês, onde fica o rei branco?', ['Na ala da dama', 'Na ala do rei', 'No centro', 'Em g2'], 'O roque grande libera os peões g e h para atacar.')], cards(['Siciliana Najdorf', 'b'], ['Najdorf, ataque inglês', 'w'], ['Najdorf contra Bg5', 'b']), ['a6 controla b5 e prepara e5 ou b5.', 'Ataque inglês: Be3, f3, Qd2 e O-O-O.', 'Contra Bg5: e6, Be7, Qc7, Nbd7 e só depois b5.']),
    A('Dragão e Sveshnikov', 'reconhecer as duas estruturas e o plano de cada lado.', 'Nem toda Siciliana joga a6. O Dragão aposta tudo em um bispo, e a Sveshnikov aceita um buraco no centro em troca de atividade.', [
      S('O bispo do Dragão', 'No **Dragão**, as pretas jogam **g6** e **Bg7**. O bispo domina a grande diagonal a1-h8 e mira c3 e b2. É a peça mais importante delas: trocá-lo é o sonho das brancas.\n\nO **ataque iugoslavo** responde com Be3, **f3** e **Qd2**. O plano é rocar grande, avançar h4-h5 para abrir a coluna h, e jogar Bh6 para trocar o bispo.\n\nReis em lados opostos significam corrida: cada tempo conta mais que um peão.', q('Por que as brancas querem jogar Bh6 contra o Dragão?', ['Para trocar o bispo que protege o rei e ataca c3', 'Para dar xeque', 'Para atacar a torre de f8', 'Para defender h2'], 'Sem o bispo de g7, as casas pretas em volta do rei ficam fracas.')),
      jogo('Dragão, ataque iugoslavo', 'w', `e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 | O Dragão: o bispo irá a g7.
Be3 Bg7 | O bispo branco se alinha para Qd2 e Bh6.
f3 | Protege e4 e impede Ng4, que atacaria o bispo.
O-O Qd2 | Dama e bispo na mesma diagonal, apontando para h6.
Nc6 Bc4 | O bispo mira f7 e dificulta o avanço d5 das pretas. Depois vem o roque grande.`),
      jogo('Dragão', 'b', `e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 | A Siciliana aberta.
g6 Be3 Bg7 | O bispo entra na grande diagonal.
f3 O-O | Com f3 jogado, Ng4 já não serve. As pretas rocam.
Qd2 Nc6 | Pressão em d4. O plano preto: coluna c, com Bd7 e Rc8, e um sacrifício em c3 se der.`, 'A mesma posição, agora do lado preto.'),
      S('O buraco da Sveshnikov', 'Na **Sveshnikov**, as pretas jogam **e5** com o cavalo ainda em c6. O cavalo branco salta a **b5** e ameaça d6.\n\nAs pretas ficam com um **buraco em d5**, uma casa que nenhum peão delas pode mais defender. Um cavalo branco ali seria ótimo. Em troca, elas ganham tempo atacando peças brancas: o cavalo termina na borda, em **a3**, e o avanço **b5** o deixa sem jogo.', q('O que é um buraco em uma posição?', ['Uma casa que os peões do dono não podem mais defender', 'Uma casa vazia qualquer', 'Uma coluna aberta', 'O lugar de um peão perdido'], 'Peças do rival se instalam ali sem serem expulsas.')),
      jogo('Sveshnikov', 'b', `e4 c5 Nf3 Nc6 | Aqui o cavalo sai antes de d6.
d4 cxd4 Nxd4 Nf6 Nc3 | A Siciliana aberta.
e5 | O lance da Sveshnikov: ganha espaço e deixa d5 fraca.
Ndb5 d6 | O cavalo mira d6. O peão defende.
Bg5 a6 | A cravada aumenta o controle de d5. O cavalo é expulso.
Na3 b5 | O cavalo foi para a borda, e as pretas ganham espaço.`),
    ], [q('No Dragão, qual é a peça preta mais valiosa?', ['O bispo de g7', 'O cavalo de c6', 'A torre de a8', 'O bispo de c8'], 'Ele ataca pela grande diagonal e protege o rei.'), q('Que casa as pretas entregam na Sveshnikov?', ['d5', 'c5', 'g7', 'b4'], 'É o preço do avanço e5.')], cards(['Dragão, ataque iugoslavo', 'w'], ['Dragão', 'b'], ['Sveshnikov', 'b']), ['Dragão: Bg7 é a peça-chave.', 'Iugoslavo: Be3, f3, Qd2, O-O-O e h4.', 'Sveshnikov: buraco em d5 por atividade.']),
  ]),
  U('Francesa, Caro-Kann e outras', 'As demais respostas a 1. e4.', [
    A('Defesa Francesa', 'explicar a cadeia de peões e jogar quatro linhas.', 'Na Francesa, as pretas constroem uma parede com e6 e d5. É firme, mas tem um problema que aparece no primeiro lance: o bispo de c8 fica preso atrás dela.', [
      S('A cadeia e sua base', 'Depois de **1. e4 e6 2. d4 d5**, as brancas podem avançar **e5**. Os peões brancos em d4 e e5 formam uma **cadeia**, um protegendo o outro na diagonal.\n\nUma cadeia se ataca pela **base**, o peão que não tem outro atrás. Aqui a base é **d4**. Por isso as pretas jogam **c5**, **Nc6** e **Qb6**: três peças contra d4.\n\nO ponto fraco das pretas é o bispo de **c8**, bloqueado por e6. Os livros o chamam de "bispo ruim".', q('Onde as pretas atacam a cadeia d4-e5?', ['Em d4, a base', 'Em e5, a ponta', 'Em a2', 'Em g2'], 'Derrubada a base, a ponta fica sem apoio.')),
      jogo('Francesa, avanço', 'b', `e4 e6 d4 d5 | A parede francesa.
e5 c5 | As brancas fecham. As pretas batem na base.
c3 Nc6 | Apoio e mais um atacante.
Nf3 Qb6 | A dama soma pressão em d4 e em b2.`),
      jogo('Francesa, avanço', 'w', `e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 | A mesma linha, agora vista pelas brancas.
a3 | Prepara b4: ganha espaço na ala da dama e obriga as pretas a decidir em c5.`, 'O que as brancas fazem contra a pressão em d4?'),
      S('Defender e4 com um cavalo', 'Em vez de avançar, as brancas podem proteger e4.\n\n- **Nc3** é o lance natural, mas permite a cravada **Bb4**, a **variante Winawer**. As pretas trocam o bispo pelo cavalo, dobram os peões brancos em c e atacam o centro com c5. As brancas ficam com o par de bispos.\n- **Nd2**, a **variante Tarrasch**, evita a cravada: o peão c continua livre para apoiar d4 com c3. O cavalo, porém, atrapalha por um tempo o bispo de c1.', q('Por que alguém escolhe Nd2 em vez de Nc3 na Francesa?', ['Para evitar a cravada Bb4', 'Para atacar d5 duas vezes', 'Para rocar mais cedo', 'Para trocar cavalos'], 'Com o cavalo em d2, Bb4 é respondido com c3.')),
      jogo('Francesa, Tarrasch', 'w', `e4 e6 d4 d5 Nd2 | O cavalo defende e4 sem poder ser cravado.
Nf6 e5 | O peão expulsa o cavalo.
Nfd7 Bd3 | Desenvolvimento com o bispo olhando h7.
c5 c3 | A batida na base e o apoio.
Nc6 Ne2 | O outro cavalo vai a e2 para sustentar d4 e deixar f3 livre ao cavalo de d2.`),
      jogo('Francesa Winawer', 'b', `e4 e6 d4 d5 Nc3 Bb4 | A cravada da Winawer.
e5 c5 | Centro fechado e ataque à base.
a3 Bxc3+ | O bispo é questionado e troca.
bxc3 Ne7 | Os peões brancos em c dobraram. O cavalo vai a e7 para deixar o peão f livre.`),
    ], [q('Qual é a peça-problema das pretas na Francesa?', ['O bispo de c8', 'O cavalo de b8', 'A torre de h8', 'A dama'], 'O peão em e6 fecha a diagonal dele.')], cards(['Francesa, avanço', 'b'], ['Francesa, avanço', 'w'], ['Francesa, Tarrasch', 'w'], ['Francesa Winawer', 'b']), ['Ataque a cadeia pela base, d4.', 'O bispo de c8 é o ruim.', 'Nd2 evita a cravada; Nc3 permite Bb4.']),
    A('Caro-Kann', 'dizer por que c6 resolve o problema do bispo e jogar as duas linhas principais.', 'E se desse para apoiar d5 sem prender o bispo? Troque e6 por c6 e você tem a Caro-Kann.', [
      S('A mesma parede, com a janela aberta', 'Com **1. e4 c6**, as pretas preparam d5 com um peão que não atrapalha o bispo de c8. Ele sai para **f5** e só depois vem **e6**.\n\nO preço é o cavalo de b8, que perde a casa natural c6, e um pouco de tempo. É uma defesa sólida: poucas fraquezas e finais bons.', q('Qual é a vantagem da Caro-Kann sobre a Francesa?', ['O bispo de c8 sai antes de e6', 'O cavalo vai a c6', 'As pretas ganham um peão', 'O roque é mais rápido'], 'É a ideia central da defesa.')),
      jogo('Caro-Kann, variante do avanço', 'b', `e4 c6 d4 d5 | c6 apoia d5.
e5 Bf5 | As brancas fecham, e o bispo sai antes da parede.
Nf3 e6 | Agora, sim, e6.
Be2 c5 | A batida na base d4, como na Francesa, com o bispo já fora.`),
      S('A clássica e o avanço h4', 'Se as brancas jogam **Nc3**, as pretas trocam em e4 e atacam o cavalo com **Bf5**. O cavalo vai a **g3** e devolve o ataque, e o bispo recua a **g6**.\n\nEntão vem **h4**, com a ameaça h5 de prender o bispo. As pretas respondem **h6**, que abre a casa h7. As brancas ganharam espaço e tempo; as pretas têm uma posição sem buracos.', q('O que h4 ameaça na Caro-Kann clássica?', ['h5, prendendo o bispo de g6', 'Mate em h7', 'Trocar as torres', 'Atacar d5'], 'Por isso as pretas abrem h7 com h6.')),
      jogo('Caro-Kann, variante clássica', 'w', `e4 c6 d4 d5 Nc3 dxe4 Nxe4 | As pretas trocam no centro.
Bf5 Ng3 | Ataque e contra-ataque.
Bg6 h4 | O bispo recua, e o peão o persegue.
h6 Nf3 | As pretas abrem h7. As brancas desenvolvem.
Nd7 | O cavalo impede Ne5, que atacaria o bispo.`),
      jogo('Caro-Kann clássica', 'b', `e4 c6 d4 d5 Nc3 dxe4 Nxe4 | Abertura do centro.
Bf5 Ng3 Bg6 | O bispo sai cedo, que é o objetivo da defesa.
h4 h6 | Dê a ele a casa h7.
Nf3 Nd7 | Impeça Ne5 antes de continuar com Ngf6 e e6.`, 'A mesma linha, com você de pretas.'),
    ], [q('Na Caro-Kann clássica, por que as pretas jogam Nd7?', ['Para impedir Ne5', 'Para rocar', 'Para atacar h4', 'Para proteger b7'], 'Um cavalo em e5 atacaria o bispo de g6.')], cards(['Caro-Kann, variante do avanço', 'b'], ['Caro-Kann, variante clássica', 'w'], ['Caro-Kann clássica', 'b']), ['c6 apoia d5 sem prender o bispo.', 'Bf5 primeiro, e6 depois.', 'Contra h4, h6.']),
    A('Escandinava, Alekhine e Pirc', 'reconhecer três defesas que provocam as brancas.', 'As três últimas respostas têm algo em comum: deixam as brancas avançarem no centro para depois mirar nele.', [
      S('Escandinava', 'As pretas batem em e4 já no primeiro lance com **d5**. Depois da troca, a dama fica no centro e é atacada por **Nc3**, então perde um tempo e vai a **a5**.\n\nA contrapartida é uma estrutura firme com **c6** e e6, parecida com a da Caro-Kann, e poucas linhas para estudar.', q('Que princípio a Escandinava quebra de propósito?', ['Não sair cedo com a dama', 'Ocupar o centro', 'Rocar', 'Desenvolver cavalos'], 'Ela aceita perder um tempo em troca de simplicidade.')),
      jogo('Escandinava', 'b', `e4 d5 | Desafio imediato.
exd5 Qxd5 | A dama retoma e entra cedo em jogo.
Nc3 Qa5 | Atacada, ela vai a a5, de onde olha para c3.
d4 Nf6 | Desenvolvimento.
Nf3 c6 | O peão dá uma casa de fuga à dama em c7 e firma o centro.`),
      S('Alekhine: provocar os peões', 'Na defesa **Alekhine**, as pretas atacam e4 com **Nf6** e deixam os peões brancos perseguirem o cavalo: e5, d4 e às vezes c4. As brancas ganham espaço, e as pretas ganham **alvos**.\n\nDepois vêm **d6** e **Bg4**, para trocar o cavalo que defende d4 e e5.', q('O que a Alekhine quer dos peões brancos?', ['Que avancem demais e virem alvo', 'Que fiquem parados', 'Que sejam trocados logo', 'Que cheguem à oitava fila'], 'Um centro grande precisa de defesa.')),
      jogo('Alekhine, variante moderna', 'b', `e4 Nf6 | O cavalo convida o avanço.
e5 Nd5 | O peão avança, e o cavalo se instala no centro.
d4 d6 | As brancas têm espaço. As pretas começam a bater em e5.
Nf3 Bg4 | O bispo crava o cavalo que sustenta o centro.
Be2 e6 | As brancas soltam a cravada, e as pretas completam a estrutura.`),
      S('Pirc: centro entregue', 'Na **Pirc**, as pretas jogam d6, Nf6, g6 e **Bg7** e deixam as brancas com peões em e4 e d4. No **ataque austríaco**, elas juntam **f4** e ameaçam e5.\n\nAs pretas rocam e batem no centro com **c5** ou **e5**. Se não baterem a tempo, ficam sem espaço.', q('Na Pirc, qual é o contragolpe das pretas?', ['c5 ou e5', 'h5 e g5', 'a6 e b6', 'O roque grande'], 'O bispo de g7 ganha vida quando o centro se abre.')),
      jogo('Pirc, ataque austríaco', 'b', `e4 d6 d4 Nf6 | As pretas não ocupam o centro. Atacam e4.
Nc3 g6 | O bispo irá a g7.
f4 Bg7 | O ataque austríaco: três peões em linha.
Nf3 O-O | Rei seguro. O próximo passo é c5.`),
    ], [q('Qual ideia une Alekhine e Pirc?', ['Deixar as brancas ocuparem o centro para atacá-lo', 'Copiar os lances brancos', 'Trocar damas cedo', 'Rocar grande'], 'É a chamada escola hipermoderna.')], cards(['Escandinava', 'b'], ['Alekhine, variante moderna', 'b'], ['Pirc, ataque austríaco', 'b']), ['Escandinava: dama em a5 e c6.', 'Alekhine: provoque e ataque os peões.', 'Pirc: Bg7, roque e c5 ou e5.']),
  ]),
  U('Peão da dama: 1. d4', 'Gambito da dama, sistemas sólidos e defesas índias.', [
    A('Gambito da dama', 'explicar o que c4 pede e jogar três respostas.', 'Com 1. d4, o peão já nasce protegido pela dama, e o jogo costuma ser mais lento. A luta é por d5, e o lance que a começa é c4.', [
      S('Um gambito que não é bem um gambito', 'Depois de **1. d4 d5 2. c4**, as brancas oferecem o peão de c para afastar o de d5. As pretas têm três caminhos.\n\n- **Recusar com e6**: sólido, mas prende o bispo de c8.\n- **Aceitar com dxc4**: as brancas recuperam o peão com **e3 e Bxc4** e ficam com mais centro. Tentar segurá-lo com b5 costuma custar caro.\n- **Apoiar com c6**: a defesa eslava, na próxima lição.', q('Se as pretas tomam em c4, o que acontece com o peão?', ['As brancas o recuperam com o bispo', 'Fica para sempre com as pretas', 'Vira dama', 'É trocado pela dama'], 'Por isso não é um gambito de verdade.')),
      jogo('Gambito da Dama recusado', 'w', `d4 d5 c4 | A oferta.
e6 Nc3 | As pretas recusam. O cavalo aumenta a pressão em d5.
Nf6 Bg5 | O bispo crava o cavalo que defende d5.
Be7 e3 | A cravada é desfeita. As brancas abrem o bispo de f1, com o outro já fora.
O-O Nf3 | Roque preto e desenvolvimento branco.`),
      S('A troca e o ataque de minoria', 'As brancas podem trocar em d5. As pretas retomam com o peão de e, e o bispo de c8 fica livre.\n\nA estrutura muda: na ala da dama, as brancas têm **dois** peões, a e b, contra **três**, a, b e c. Parece desvantagem, mas elas avançam **b4 e b5** para trocar em c6. O que sobra é um peão preto fraco em uma coluna aberta. É o **ataque de minoria**.', q('Qual é o objetivo do ataque de minoria?', ['Criar um peão fraco na ala da dama rival', 'Dar mate na ala do rei', 'Fazer um peão passado', 'Trocar as damas'], 'Menos peões atacam mais peões para estragar a estrutura.')),
      jogo('Variante das trocas', 'w', `d4 d5 c4 e6 Nc3 Nf6 | O gambito recusado.
cxd5 exd5 | A troca define a estrutura.
Bg5 Be7 | Cravada e resposta.
e3 O-O | As brancas completam o centro.
Bd3 | O bispo mira h7. Depois vêm Qc2, Rab1 e b4-b5.`),
      jogo('Gambito da dama aceito', 'w', `d4 d5 c4 dxc4 | As pretas aceitam.
Nf3 | Impede o contragolpe e5.
Nf6 e3 | Abre o bispo, que vai retomar o peão.
e6 Bxc4 | Peão recuperado, com desenvolvimento.
c5 O-O | As pretas batem em d4, e as brancas rocam.
a6 | Prepara b5, ganhando espaço e um tempo sobre o bispo.`),
    ], [q('No gambito da dama aceito, por que as brancas jogam Nf3 antes de recuperar o peão?', ['Para impedir e5', 'Para rocar grande', 'Para atacar c4', 'Para defender b2'], 'Com e5, as pretas abririam o centro com bom jogo.')], cards(['Gambito da Dama recusado', 'w'], ['Variante das trocas', 'w'], ['Gambito da dama aceito', 'w']), ['c4 briga por d5.', 'Aceito: Nf3, e3 e Bxc4.', 'Trocas: b4-b5 contra c6.']),
    A('Eslava, Londres e Catalã', 'jogar três sistemas sólidos com 1. d4.', 'Nem todo jogo de d4 é o gambito recusado. Veja a defesa que não prende o bispo, o sistema que serve contra quase tudo e o bispo que joga de longe.', [
      S('Eslava', 'Com **c6**, as pretas apoiam d5 sem fechar o bispo de c8, a mesma lógica da Caro-Kann.\n\nDepois de Nf3, Nf6 e Nc3, elas podem tomar em c4, porque **b5** agora seguraria o peão. As brancas respondem **a4**, que impede b5. A casa **b4**, que a4 enfraqueceu, vira um bom posto para o bispo preto.', q('Por que as brancas jogam a4 na Eslava?', ['Para impedir b5 e recuperar o peão', 'Para rocar grande', 'Para atacar o bispo de f5', 'Para abrir a coluna a'], 'Em troca, a casa b4 fica fraca.')),
      jogo('Eslava', 'w', `d4 d5 c4 c6 | Apoio sem prender o bispo.
Nf3 Nf6 Nc3 | Desenvolvimento.
dxc4 a4 | As pretas tomam, e a4 impede b5.
Bf5 e3 | O bispo sai, e as brancas preparam a retomada.
e6 Bxc4 | Peão recuperado.
Bb4 | O bispo ocupa b4 e crava o cavalo.`),
      S('Sistema Londres', 'O **Londres** é um esquema: **d4, Bf4, e3, c3, Nd2, Ngf3**, quase na mesma ordem contra qualquer defesa. O detalhe importante é tirar o bispo **antes** de jogar e3, senão ele fica preso.\n\nA pirâmide de peões c3-d4-e3 é difícil de quebrar. Um cavalo em e5 e o ataque na ala do rei costumam ser o plano.', q('Qual é o cuidado de ordem no Londres?', ['Bispo em f4 antes de e3', 'Roque antes de d4', 'c4 antes de Nf3', 'Dama antes do bispo'], 'Com e3 primeiro, a diagonal se fecha.')),
      jogo('Sistema Londres', 'w', `d4 d5 Bf4 | O bispo sai no segundo lance.
Nf6 e3 | Agora a pirâmide pode fechar.
c5 c3 | As pretas batem, e c3 sustenta.
Nc6 Nd2 | Cavalo em d2, para não bloquear o peão c.
e6 Ngf3 | O outro cavalo mira e5.
Bd6 Bg3 | As pretas oferecem troca. O bispo recua: se tomarem, a coluna h se abre para a torre branca.`),
      S('Catalã', 'Na **Catalã**, as brancas juntam o gambito da dama com o bispo em **g2**. De lá, ele pressiona **d5 e b7** pela grande diagonal durante a partida toda.\n\nSe as pretas tomam em c4, as brancas não correm: rocam e recuperam com **Qc2**. Enquanto isso, o bispo atrapalha o desenvolvimento da ala da dama preta.', q('Qual é a peça-chave da Catalã?', ['O bispo de g2', 'A torre de a1', 'O cavalo de b1', 'O bispo de c1'], 'Ele trabalha na diagonal h1-a8.')),
      jogo('Catalã', 'w', `d4 Nf6 c4 e6 | As pretas controlam d5.
g3 d5 | O bispo vai para g2.
Bg2 Be7 | Posto na grande diagonal.
Nf3 O-O O-O | Os dois rocam.
dxc4 Qc2 | As pretas tomam, e a dama prepara Qxc4.`),
    ], [q('Eslava e Caro-Kann têm em comum:', ['c6 apoiando d5 com o bispo de c8 livre', 'O bispo em g7', 'O roque grande', 'A troca imediata das damas'], 'Uma responde a d4, a outra a e4.')], cards(['Eslava', 'w'], ['Sistema Londres', 'w'], ['Catalã', 'w']), ['Eslava: a4 impede b5.', 'Londres: Bf4 antes de e3.', 'Catalã: a pressão é do bispo de g2.']),
    A('Defesas índias', 'escolher um plano de pretas contra 1. d4 com Nf6.', 'As pretas podem adiar d5 e controlar o centro com peças. É a família das defesas índias, todas começando com Nf6.', [
      S('Índia do rei', 'As pretas jogam **g6, Bg7, d6 e O-O**, deixam as brancas ocuparem o centro e respondem com **e5**. Quando as brancas fecham com **d5**, o tabuleiro se divide.\n\n- As brancas avançam na **ala da dama** com c5.\n- As pretas atacam na **ala do rei** com **f5**, e por isso o cavalo vai a **e7**, para liberar o peão f e ajudar em g6.', q('Com o centro fechado, onde as pretas atacam na Índia do rei?', ['Na ala do rei, com f5', 'Na ala da dama, com b5', 'No centro, com d5', 'Em lugar nenhum'], 'A regra geral: ataque para onde aponta a sua cadeia de peões.')),
      jogo('Índia do rei', 'b', `d4 Nf6 c4 g6 | O bispo irá a g7.
Nc3 Bg7 | Em casa na grande diagonal.
e4 d6 | As brancas tomam o centro. As pretas o contêm.
Nf3 O-O | Rei seguro.
Be2 e5 | O contragolpe central.
O-O Nc6 | Pressão em d4.
d5 Ne7 | O centro fecha. O cavalo abre caminho para f5.`),
      S('Nimzo-índia', 'Depois de **Nf6, e6 e Bb4**, o bispo crava o cavalo de c3. Isso controla **e4**: com o cavalo preso, as brancas não conseguem avançar o peão rei.\n\nSe as brancas pedirem com a3, as pretas trocam e **dobram os peões** em c. Trocam o par de bispos por estrutura.', q('Que casa a cravada da Nimzo-índia controla?', ['e4', 'h7', 'a3', 'g2'], 'O cavalo cravado deixa de apoiar o avanço.')),
      jogo('Nimzo-índia', 'b', `d4 Nf6 c4 e6 | Flexível: d5 ou Bb4.
Nc3 Bb4 | A cravada que dá nome à defesa.
e3 O-O | As brancas desenvolvem com calma.
Bd3 d5 | Agora, sim, um peão no centro.
Nf3 c5 | Mais pressão em d4.
O-O | Posição básica, com jogo para os dois.`),
      S('Grünfeld e semi-eslava', 'Na **Grünfeld**, as pretas jogam d5 e trocam os cavalos em c3. As brancas ganham um centro enorme, com peões em c3, d4 e e4, e as pretas o atacam com **Bg7 e c5**. É a ideia hipermoderna levada ao limite.\n\nNa **semi-eslava**, as pretas jogam c6 e e6 juntos. O bispo de c8 fica preso, mas há um plano: tomar em c4, jogar **b5** e desenvolvê-lo em **b7**.', q('Na semi-eslava, como o bispo de c8 entra em jogo?', ['Com dxc4, b5 e Bb7', 'Por f5, antes de e6', 'Por g4', 'Ele é trocado em h3'], 'O avanço b5 ganha tempo sobre o bispo branco e abre b7.')),
      jogo('Grünfeld, variante das trocas', 'b', `d4 Nf6 c4 g6 Nc3 d5 | O lance da Grünfeld.
cxd5 Nxd5 | Troca no centro.
e4 Nxc3 | O cavalo atacado troca.
bxc3 Bg7 | As brancas têm o centro. O bispo e o futuro c5 o atacam.`),
      jogo('Semi-eslava', 'b', `d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 | c6 e e6 juntos: muito sólido.
e3 Nbd7 | O cavalo apoia e5 e c5.
Bd3 dxc4 | Espera-se o bispo mover para só então tomar: as brancas gastam mais um lance.
Bxc4 b5 | O avanço ganha tempo e abre b7 para o bispo.`),
    ], [q('Qual defesa entrega o centro de propósito e o ataca com c5?', ['Grünfeld', 'Semi-eslava', 'Eslava', 'Gambito recusado'], 'O bispo em g7 aponta para d4.')], cards(['Índia do rei', 'b'], ['Nimzo-índia', 'b'], ['Grünfeld, variante das trocas', 'b'], ['Semi-eslava', 'b']), ['Índia do rei: e5 e depois f5.', 'Nimzo: Bb4 controla e4.', 'Grünfeld: entregue e ataque com c5.', 'Semi-eslava: dxc4, b5 e Bb7.']),
  ]),
] })
