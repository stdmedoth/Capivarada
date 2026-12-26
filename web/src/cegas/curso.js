// O curso de xadrez às cegas: do tabuleiro vazio na cabeça até uma partida inteira sem ver as peças.
// Os exercícios são sorteados a cada vez, então refazer a lição sempre traz posições novas.
import { K } from '../cursos/base.js'
import { pos } from '../fund/curso.js'
import { pede } from './gera.js'

const t = (title, text, p) => ({ s: { title, text, diagram: p ? p.includes(' / ') || /\/\s/.test(p) ? pos(p) : p : '', semVez: 1, voz: 1 } })
const g = (k, ...a) => ({ g: () => pede(k, ...a) }), v = (n, ...x) => Array.from({ length: n }, () => x).flat()
const l = (title, goal, ...passos) => ({ title, goal, body: { curta: true, passos: passos.flat(), sections: passos.flat().filter(p => p.s).map(p => p.s), quiz: [], practice: [], cards: [] } })
const u = (title, goal, ...lessons) => ({ title, goal, lessons: [...lessons, { title: 'Prova: ' + title[0].toLowerCase() + title.slice(1), goal: 'Questões misturadas de toda a unidade.', kind: 'prova', body: { auto: true, sections: [], practice: [], quiz: [], cards: [] } }] })

const VAZIO = '8/8/8/8/8/8/8/8 w - - 0 1'
export const CEGAS = K({
  title: 'Xadrez às cegas', chess: true, area: 'Xadrez', sub: 'Às cegas', color: 5,
  desc: 'Aprenda a ver o tabuleiro na cabeça, do primeiro quadrado até uma partida inteira sem olhar as peças.',
  units: [
    u('O tabuleiro na cabeça', 'Saber a cor e o lugar de cada casa sem olhar.',
      l('A cor de cada casa', 'Dizer se uma casa é clara ou escura sem ver o tabuleiro.',
        t('Dá para aprender', 'Jogar às cegas não é um dom. É treino, em partes pequenas: primeiro o tabuleiro, depois uma peça, depois várias.\n\nMesmo que você nunca jogue uma partida assim, este treino ajuda a **calcular**: ver a posição de daqui a três lances é jogar às cegas por três lances.'),
        t('Comece por a1', 'A casa **a1 é escura**. Ao andar uma casa para o lado ou para cima, a cor troca. Ao andar na diagonal, ela continua a mesma.', VAZIO), g('par'),
        t('Um jeito de conferir', 'Troque a letra por um número: a = 1, b = 2, até h = 8. Some com o número da casa.\n\n**Soma par: escura. Soma ímpar: clara.**\n\nExemplo: e4 é 5 + 4 = 9, ímpar. Casa clara.', VAZIO), v(3, g('cor')), v(2, g('par'))),
      l('Achar a casa', 'Encontrar qualquer casa em um tabuleiro sem letras nem números.',
        t('Use pontos conhecidos', 'Não conte sempre desde a1. Guarde alguns pontos e ande a partir deles:\n\n* **d4, e4, d5, e5**: o centro.\n* **f2 e f7**: ao lado do rei.\n* **c3, f3, c6, f6**: onde os cavalos costumam ficar.', 'Nc3 Nf3 Pd4 Pe4 Pf2 / Nc6 Nf6 Pd5 Pe5 Pf7 -'), v(3, g('acha')),
        t('Andar pelo tabuleiro', 'Para a direita, a letra avança. Para cima, o número aumenta.\n\nDe c3, duas casas para a direita e uma para cima: c vira e, 3 vira 4. Você está em **e4**.', VAZIO), v(2, g('anda')), v(2, g('acha'))),
      l('Do lado das pretas', 'Achar as casas com o tabuleiro virado.',
        t('Tudo ao contrário', 'De pretas, **h1 fica no alto, à esquerda**, e a8 embaixo, à direita. A letra avança para a esquerda, e o número aumenta para baixo.\n\nA cor das casas não muda. Só o seu ponto de vista muda.'), v(3, g('achaP')),
        t('O centro também troca', 'De pretas, a coluna **d** fica à direita da coluna **e**. Por isso o seu rei aparece à esquerda da sua dama.'), v(3, g('achaP')), g('anda')),
      l('As diagonais', 'Seguir uma diagonal inteira de memória.',
        t('Letra e número andam juntos', 'Em uma diagonal, a letra e o número mudam **na mesma quantidade**.\n\nDe c1 para a direita: d2, e3, f4, g5, h6. De f1 para a esquerda: e2, d3, c4, b5, a6.', 'Bc1 Bf1 / -'), v(2, g('diag')), g('diagT'),
        t('Duas para decorar', 'As duas maiores têm oito casas: de **a1 a h8**, toda escura, e de **h1 a a8**, toda clara.\n\nAs outras ficam ao lado dessas. b1, c2, d3 e e4, por exemplo, está logo ao lado da grande diagonal escura.', 'Bb2 Bg2 / -'), v(2, g('diagT')), v(2, g('diag')))),

    u('Uma peça só', 'Mexer uma peça por um tabuleiro que só existe na sua cabeça.',
      l('A torre', 'Levar a torre a qualquer casa em dois lances.',
        t('Sempre dois caminhos', 'Com o tabuleiro vazio, a torre chega a qualquer casa em **no máximo dois lances**. Um deles troca a coluna, o outro troca a fila.\n\nDe a1 a f6, ela pode passar por **f1** ou por **a6**.', 'Ra1 / -'), v(3, g('torre')), t('Diga em voz alta', 'Fale a casa de saída, a de passagem e a de chegada: “a1, f1, f6”. Dizer os nomes ajuda a segurar a imagem. Muitos jogadores fazem isso por dentro enquanto calculam.'), v(3, g('torre'))),
      l('O bispo', 'Ver as diagonais do bispo e onde elas se cruzam.',
        t('A cor já elimina metade', 'Antes de procurar a diagonal, veja a **cor**. Um bispo de casas claras nunca chega a uma casa escura.\n\nSe a cor bate, compare as distâncias: mesmo número de colunas e de filas quer dizer mesma diagonal.', 'Bf1 / -'), v(3, g('bispo')),
        t('Onde elas se cruzam', 'Para ir de uma casa a outra da mesma cor em dois lances, imagine as diagonais das duas. Onde elas se cruzam, o bispo pode parar.\n\nDe f1 a a4: f1 olha para b5, e a4 também. O caminho é **f1, b5, a4**.', 'Bf1 / -'), v(3, g('bispo2'))),
      l('O salto do cavalo', 'Listar as casas do cavalo sem olhar.',
        t('Cada salto troca a cor', 'O cavalo sai de uma casa clara e cai em uma escura, sempre. Se a casa tem a mesma cor, ele **não** chega lá em um lance.', 'Ne4 / -'), v(2, g('salto1')),
        t('De quatro em quatro', 'Para não esquecer nenhuma, siga uma ordem. Primeiro as colunas **ao lado**, subindo ou descendo duas casas. Depois as colunas **a duas de distância**, subindo ou descendo uma.\n\nDe e4: d2, d6, f2, f6. Depois: c3, c5, g3, g5.', 'Ne4 / -'), v(2, g('salto')), v(2, g('salto1')), g('salto')),
      l('Os caminhos do cavalo', 'Calcular viagens de dois ou mais saltos.',
        t('Quantos saltos?', 'Casas da **mesma cor**: número par de saltos. Casas de **cores diferentes**: número ímpar.\n\nIsso não diz o caminho, mas corta metade das respostas.', 'Ng1 / -'), v(2, g('saltoN')),
        t('Comece pela chegada', 'Quando o caminho não aparece, pense de trás para a frente: de quais casas o cavalo chega ao destino? Uma delas costuma ser alcançada da saída.\n\nDe g1 a e4: a e4 chega-se de f2, d2, g3, c3… E de g1 se vai a e2, f3 e h3. Nenhuma coincide, então **dois saltos não bastam**. As cores já diziam isso: g1 é escura, e4 é clara.', 'Ng1 / -'), v(3, g('salto2')), v(2, g('saltoN'))),
      l('A dama', 'Ver as oito direções de uma vez.',
        t('Torre mais bispo', 'Teste em duas etapas. A casa está na **mesma letra ou no mesmo número**? Se não, está na **mesma diagonal**? Se também não, a dama não chega lá em um lance.', 'Qd4 / -'), v(4, g('dama')), t('As casas que escapam', 'As casas mais próximas que a dama não alcança são justamente as do **salto do cavalo**. Por isso um cavalo pode atacar a dama sem ser atacado por ela.', 'Qd4 / Ne6 -'), v(2, g('dama')))),

    u('Posições que somem', 'Guardar poucas peças e pensar com elas escondidas.',
      l('Poucas peças', 'Lembrar onde estava cada peça.',
        t('Como olhar', 'Você vai ver a posição por alguns segundos. Depois as peças somem.\n\nDiga o nome e a casa de cada uma: “rei em g1, torre em d7”. Comece pelos **reis**, porque quase tudo no xadrez gira em volta deles.', 'Kg1 Rd7 / Kh8 -'),
        t('Quando faltar uma', 'Se esquecer, use o botão **Espiar**: as peças voltam por dois segundos. A resposta vale um pouco menos, mas é melhor espiar do que chutar.'), g('onde', 1), g('quem', 1), v(2, g('onde', 2)), g('quem', 2)),
      l('Guardar em blocos', 'Lembrar um roque inteiro como uma coisa só.',
        t('Um bloco, não sete peças', 'Quem joga bem não guarda peça por peça. Guarda **grupos conhecidos**.\n\nAqui estão rei, torre, cavalo e três peões. Para você, pode ser uma coisa só: “roque pequeno com cavalo em f3”.', 'Kg1 Rf1 Nf3 Pf2 Pg2 Ph2 / -'),
        t('Guarde só a diferença', 'Quando um peão andou, lembre o bloco e a mudança: “roque pequeno, **peão em h3**”. Duas informações, e não seis.', 'Kg1 Rf1 Nf3 Pf2 Pg2 Ph3 / -'), v(5, g('bloco'))),
      l('Cinco peças', 'Guardar posições parecidas com as de um final.',
        t('Ligue as peças', 'Uma peça solta é fácil de esquecer. Ligue uma à outra: “a torre defende o peão”, “o bispo aponta para o rei”.\n\nAqui: a torre de e1 está na coluna do rei preto, e o bispo de b2 defende o peão de d4.', 'Kg1 Re1 Bb2 Pd4 / Ke8 -'), v(2, g('onde', 3)), v(2, g('quem', 3)), g('onde', 4)),
      l('O que mudou?', 'Perceber qual peça saiu do lugar.',
        t('O lance do adversário', 'Em uma partida às cegas, a cada lance só **uma coisa muda**. Você atualiza essa peça, e o resto fica como estava.\n\nAgora a posição vai voltar com uma peça em outro lugar. Diga qual foi.'), v(3, g('mudou', 3)), v(2, g('mudou', 4))),
      l('Quem ataca quem', 'Achar capturas com as peças escondidas.',
        t('Siga as linhas', 'Com as peças escondidas, saia de **cada peça sua** e siga as linhas dela até bater em algo.\n\nAqui, a torre de d1 sobe a coluna d e bate no bispo de d6. Ela pode capturá-lo.', 'Kg1 Rd1 / Kg8 Bd6 Nb8 -'), v(3, g('ataca', 3)), t('Cuidado com o bloqueio', 'Uma peça no meio do caminho fecha a linha. Antes de responder, veja se não há **nada entre as duas**.', 'Kg1 Rd1 Pd4 / Kg8 Bd6 -'), v(2, g('ataca', 4))),
      l('Casas controladas', 'Saber para onde o rei pode ir.',
        t('O rei e as linhas do rival', 'Para cada casa em volta do rei, pergunte: alguma peça preta olha para cá?\n\nAqui, a torre de f8 controla a coluna f inteira. O rei de g1 não pode ir a f1 nem a f2.', 'Kg1 / Kh8 Rf8 -'), v(3, g('foge', 3)), v(2, g('foge', 4))),
      l('Achar os xeques', 'Encontrar um xeque sem ver o tabuleiro.',
        t('Do rei para fora', 'Parta do **rei adversário**: de quais casas uma torre daria xeque? E um bispo? E um cavalo?\n\nDepois veja qual delas uma peça sua alcança. O rei está em g8: a torre de a1 dá xeque em **a8**.', 'Kg1 Ra1 / Kg8 Pf7 Pg7 Ph7 -'), v(3, g('xeque', 2)), v(2, g('xeque', 3)))),

    u('Seguir os lances', 'Ler lances e ver o tabuleiro mudar na cabeça.',
      l('Os primeiros lances', 'Acompanhar de três a cinco lances com o tabuleiro parado.',
        t('Leia e mova', 'Agora os lances aparecem escritos, um por vez. As peças da tela **ficam na posição inicial**. Quem anda com elas é você.\n\nA cada lance, diga de onde a peça saiu e onde parou. Duas perguntas: o que esta peça **ataca agora**? Que casa ficou **vazia**?'), v(3, g('segue', 3, 5, 1)), v(2, g('vaga', 3, 5, 1))),
      l('Sem as peças', 'Acompanhar uma abertura com o tabuleiro vazio.',
        t('Você já sabe a posição inicial', 'Agora as peças somem assim que os lances começam. Parece difícil, mas a posição inicial você conhece de cor.\n\nGuarde só **o que mudou** desde o começo: “peões em e4 e e5, cavalos em f3 e c6”.', 'Nf3 Pe4 / Nc6 Pe5 -'), v(3, g('segue', 6, 9)), v(2, g('paraOnde', 6, 9))),
      l('Capturas e material', 'Contar as trocas sem ver o tabuleiro.',
        t('Na captura, duas coisas mudam', 'O sinal **x** é uma captura. Uma peça chega, a outra sai do tabuleiro. Esquecer de tirar a peça capturada é o erro mais comum de quem joga às cegas.\n\nFaça uma conta corrente: “peguei um peão, mais 1. Ele pegou de volta, igual”.'), v(3, g('saldo', 7, 12)), v(2, g('vaga', 6, 9))),
      l('Mais longe', 'Seguir até doze lances e ainda achar um xeque.',
        t('Pare e confira', 'A imagem vai ficando fraca. A cada quatro lances, **pare e reveja tudo**: peões do centro, cavalos, bispos, dama, reis.\n\nÉ mais rápido conferir no meio do que recomeçar do zero no fim.'), v(2, g('segue', 8, 12)), v(2, g('ouveXeque')), v(2, g('paraOnde', 8, 12)))),

    u('Táticas às cegas', 'Resolver problemas com as peças escondidas.',
      l('Mate em 1', 'Dar mate sem ver as peças.',
        t('Como responder', 'Olhe a posição, guarde e aperte **Já guardei**. As peças somem, mas continuam lá. Toque na casa onde a peça está e depois na casa para onde ela vai.', 'Kg1 Ra1 / Kg8 Pf7 Pg7 Ph7 -'),
        t('A ordem de olhar', 'Primeiro o **rei dele** e as casas de fuga. Depois as suas peças que chegam perto. O resto quase nunca importa.'), v(4, g('mate1'))),
      l('Garfos e peças soltas', 'Ganhar material sem ver o tabuleiro.',
        t('Guarde o que está solto', 'Ao olhar, marque na cabeça as peças dele **sem defesa** e onde está o rei. O garfo quase sempre junta duas dessas coisas.\n\nAqui: rei em g8, torre em c8. De qual casa um cavalo ataca as duas? De **e7**. E o cavalo de d5 chega lá.', 'Kg1 Nd5 / Kg8 Rc8 -'), v(3, g('garfo')), v(2, g('solta'))),
      l('Mate em 2', 'Calcular a resposta dele e o lance final.',
        t('A posição muda no meio', 'Aqui você joga, ele responde e você dá mate. O lance dele aparece **escrito**, como em uma partida às cegas de verdade.\n\nAntes do primeiro lance, veja o final na cabeça. Se você já sabe o mate, a resposta dele não atrapalha.'), v(4, g('mate2'))),
      l('Com mais peças', 'Resolver posições mais cheias.',
        t('Nem tudo importa', 'Com mais peças, não tente guardar todas com a mesma força. Guarde bem as que estão **perto do rei** e deixe as distantes em segundo plano.\n\nEspiar uma vez é normal. Mestres também refazem a posição quando ela some.'), v(2, g('mate1b')), g('garfo'), v(2, g('mate2')))),

    u('A partida inteira', 'Jogar do começo ao fim sem ver as peças.',
      l('Quem já fez isso', 'Conhecer a história do xadrez às cegas.',
        t('Três ao mesmo tempo', 'No século 18, o francês **Philidor** jogava às cegas contra dois ou três adversários ao mesmo tempo. O público achava aquilo quase impossível.\n\nEm 1858, em Paris, **Paul Morphy** enfrentou oito de uma vez.'),
        t('O recorde de São Paulo', 'Em 1937, em Edimburgo, **George Koltanowski** jogou 34 partidas às cegas ao mesmo tempo.\n\nDez anos depois, em **São Paulo**, **Miguel Najdorf** jogou 45. Ele tinha perdido contato com a família na guerra e esperava que a notícia corresse o mundo e chegasse a alguém.'),
        t('48 tabuleiros', 'O recorde de Najdorf durou até 2011, quando o alemão **Marc Lang** jogou 46. Em 2016, **Timur Gareyev** jogou 48, em quase 20 horas, pedalando uma bicicleta ergométrica.\n\nVocê vai começar com **uma**.'), g('segue', 8, 12), g('bloco'), g('paraOnde', 8, 12)),
      l('Uma rotina para não se perder', 'Ter um método para cada lance da partida.',
        t('Depois de cada lance dele', 'Faça sempre as mesmas três perguntas:\n\n* De onde a peça **saiu** e onde ela **parou**?\n* O que ela **ataca** agora? Tem xeque?\n* O que ela **deixou de defender**?'),
        t('Jogue simples', 'Às cegas, posições simples são mais fáceis de guardar. Rei no roque cedo, peças em casas conhecidas, trocas quando você está na frente.\n\nUse sempre a **mesma abertura**. Os primeiros lances ficam de cor, e você só começa a se esforçar depois.'), g('xeque', 3), g('ataca', 4), v(2, g('segue', 6, 10))),
      l('Sua primeira partida às cegas', 'Jogar contra um robô sem ver as peças.',
        t('Duas etapas', '**Peças disfarçadas**: você vê onde há peças e de que cor são, mas todas parecem iguais. É a melhor forma de começar.\n\n**Totalmente às cegas**: o tabuleiro fica vazio. Você joga pelo que lê e pelo que lembra.', 'Kg1 Rf1 Nf3 Pe4 Pf2 Pg2 Ph2 / Kg8 Rf8 Nf6 Pe5 Pf7 Pg7 Ph7 -'),
        t('O botão Espiar', 'Durante a partida, **Espiar** mostra as peças por dois segundos. No fim, o app conta quantas vezes você espiou.\n\nA meta não é espiar zero vezes. É espiar **menos do que na última**.'), g('mate1b'), g('saldo', 8, 12),
        { q: { type: 'jogue', front: 'Chegou a hora: jogue uma partida **às cegas**.', perg: 'Comece por um robô mais fraco do que você. A partida fica guardada se precisar parar. Se preferir jogar depois, é só continuar: a opção está em qualquer robô da aba Jogar.', modos: [['disco', 'Jogar com peças disfarçadas'], ['total', 'Jogar totalmente às cegas']], back: '' } })),
  ],
})
