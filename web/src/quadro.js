// O que aparece junto da pergunta: tabuleiro com as casas citadas marcadas e a legenda das peças.
import { Board } from './board.js'
import { text } from './render.js'
const CASA = /(?<![A-Za-z0-9])[KQRBN]?x?([a-h][1-8])(?![0-9])/g
/** Casas citadas em um texto. */
export const casas = s => [...new Set([...text(s || '').matchAll(CASA)].map(m => m[1]))]
const LETRA = /(?<![A-Za-z0-9])([KQRBN])x?[a-h]?[1-8]?x?[a-h][1-8]/, NOME = { K: 'rei', Q: 'dama', R: 'torre', B: 'bispo', N: 'cavalo' }
/** Diz o que é cada letra de peça usada na pergunta. */
const letras = q => { const t = [q.front, ...q.options || []].map(text).join(' '), u = [...new Set([...t.matchAll(new RegExp(LETRA, 'g'))].map(m => m[1]))]; return u.length ? `<p class="letras">${u.map(x => `<b>${x}</b> é ${x === 'Q' || x === 'R' ? 'a' : 'o'} ${NOME[x]}`).join(', ')}.</p>` : '' }
// Perguntas sobre casas e peças soltas não trazem posição pronta. Quem está começando precisa ver: o tabuleiro sai do próprio enunciado.
// q.cego marca as lições em que não ver o tabuleiro é o exercício.
const VAZIO = '8/8/8/8/8/8/8/8 w - - 0 1', INI = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', PEC = { rei: 'K', dama: 'Q', torre: 'R', bispo: 'B', cavalo: 'N' }
const poe = P => { const b = {}; for (const x of P) b[x.slice(1)] = x[0]; return [8, 7, 6, 5, 4, 3, 2, 1].map(r => [...'abcdefgh'].map(c => b[c + r] || '1').join('').replace(/1+/g, x => x.length)).join('/') + ' w - - 0 1' }
const semColuna = c => INI.replace(/^(\w+)\/(.*)\/(\w+) /, (_, a, m, z) => { const i = 'abcdefgh'.indexOf(c), t = l => (l.slice(0, i) + '1' + l.slice(i + 1)); return `${t(a)}/${m}/${t(z)} ` })
const REGRA = [
  [/^Qual destas casas é (clara|escura)\?|^Qual casa está na mesma diagonal de|^Qual destas casas é do centro|^Em que casa se cruzam/, () => VAZIO],
  [/^(?:O|A|Um|Uma) (rei|dama|torre|bispo|cavalo) está em ([a-h][1-8]), (?:com o tabuleiro vazio|casa clara)/, m => poe([PEC[m[1]] + m[2]])],
  [/^Um (cavalo) em ([a-h][1-8]) controla/, m => poe([PEC[m[1]] + m[2]])],
  [/^Quantos lances, no mínimo, o cavalo leva de ([a-h][1-8])/, m => poe(['N' + m[1]])],
  [/^No começo da partida, que peça fica em ([a-h])/, m => semColuna(m[1])], [/^Em que casa começa a dama branca/, () => semColuna('d')],
  [/^Peão (branco|preto) em ([a-h][1-8])[.,]/, m => poe([(m[1] === 'branco' ? 'P' : 'p') + m[2]])],
  [/^Seu peão (branco|preto) está em ([a-h][1-8])\. O peão \S+ (?:acabou de ir|foi) de \S+ para ([a-h][1-8])/, m => poe(m[1] === 'branco' ? ['P' + m[2], 'p' + m[3]] : ['p' + m[2], 'P' + m[3]])],
  [/^Seu peão está em e5\. O preto joga d7-d5/, () => poe(['Pe5', 'pd5'])],
  [/^Com os peões em f3 e g4, qual/, () => 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2'],
  [/^Kg1 e dama em h7 dando xeque/, () => poe(['Kg1', 'Qh7', 'kg8'])],
  [/^Contra Qh5 e Bc4, qual/, () => 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3'],
  [/^O adversário jogou a dama para h5 no começo/, () => 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2'],
  [/^Cavalo em g5 e bispo em c4 miram f7/, () => 'r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4'],
  [/^Reis em e5 e e7, e as pretas/, () => poe(['Ke5', 'ke7'])], [/^A corrente branca é c3, d4 e e5/, () => poe(['Pc3', 'Pd4', 'Pe5', 'pc5', 'pd5', 'pe6'])],
  [/^Por que um cavalo é melhor em f3 que em h3/, () => poe(['Nf3'])], [/^Onde pôr uma peça contra o isolado de d4/, () => poe(['Pd4'])],
  [/^O que quer dizer Nf3/, () => INI],
  [/^E Qxd5\+/, () => poe(['Kg1', 'Qd1', 'Pg2', 'Ph2', 'pd5', 'kg8', 'pg7', 'ph7'])],
  [/^Qual destes lances é perda de tempo na abertura/, () => 'r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/5N2/PPPPBPPP/RNBQK2R w KQkq - 4 4'],
  [/^Qual lance costuma enfraquecer o roque/, () => 'r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 w kq - 0 6'],
  [/^Você gosta de ataque e linhas abertas/, () => INI],
  [/^As brancas rocaram e podem tomar o cavalo de g4/, () => 'r1bqkb1r/pppp1pp1/2n5/1B2p2p/4P1n1/5N1P/PPPP1PP1/RNBQ1RK1 w kq - 0 6'],
  [/^Depois de Qa4\+, o bispo de b4/, () => 'rnbqk2r/ppp2ppp/4pn2/3p4/QbPP4/2N2N2/PP2PPPP/R1B1KB1R b KQkq - 5 5'],
  [/^Para o peão de d5 ser passado/, () => poe(['Pd5'])],
  [/^Qual a melhor casa para um cavalo contra um peão atrasado em d6/, () => poe(['pd6', 'pe5', 'Pe4', 'Nc3'])],
  [/^Sua torre está em a1 atrás do peão/, () => poe(['Ra1', 'Pa2', 'Kg1', 'Rd1', 'Qe2', 'Pf2', 'Pg2', 'Ph2', 'kg8', 'qc7', 'rd8', 'pf7', 'pg7', 'ph7'])],
  [/^Ele avança g4 e h4 contra o seu rei/, () => poe(['Kc1', 'Pb2', 'Pc2', 'Pe4', 'Pg4', 'Ph4', 'kg8', 'pf7', 'pg7', 'ph7', 'pd6', 'pe6'])],
  [/^Qual peça preta costuma impedir esse sacrifício/, () => '5rk1/5ppp/8/8/8/3B1N2/8/3Q2K1 w - - 0 1'],
  [/^O cavalo dele quer chegar a um posto em d4/, () => poe(['Kg1', 'Pc4', 'Pe4', 'nc6', 'pc5', 'pe5', 'kg8'])],
  [/^Qual é o objetivo de b4-b5/, () => '6k1/pp3ppp/2p5/3p4/1P1P4/4P3/P4PPP/6K1 w - - 0 1'],
  [/^O que as pretas fazem com a coluna c/, () => '2r3k1/1p6/p2pp3/8/4P3/8/PPP5/6K1 w - - 0 1'],
]
const achados = new Map()
/** Posição da pergunta: a que ela traz, ou a que o enunciado descreve. */
const daPergunta = q => { if (q.dia || q.cego || q.fen || q.type !== 'choice') return q.dia; if (q.fig) return q.fig; const t = text(q.front || '').replace(/\*\*/g, ''); if (!achados.has(t)) { let f = ''; for (const [r, m] of REGRA) { const x = r.exec(t); if (x) { f = m(x); break } } achados.set(t, f) } return achados.get(t) }
const com = q => { const dia = daPergunta(q); return !dia || q.dia ? q : { ...q, dia, semVez: true } }
export const temQuadro = q => !!daPergunta(q)
const curtas = q => q.options?.length === 4 && q.options.every(o => text(String(o)).length <= 9)
export const quadro = q0 => { const q = com(q0); return `${q.dia ? `<div id="dg"${curtas(q) ? ' class="casinhas"' : q.fig ? ' class="menorQ"' : ''}></div>${q.semVez ? '' : `<p class="vezT">Vez das ${q.dia.split(' ')[1] === 'b' ? 'pretas' : 'brancas'}</p>`}` : ''}${q.dia && !['endgame', 'chess'].includes(q.type) ? letras(q) : ''}` }
/** Monta o tabuleiro e o que foi citado. feito: já respondeu, então as casas da resposta aparecem em verde. */
export function montaQuadro(q, feito, root = document) {
  q = com(q); const d = root.querySelector('#dg'); let b
  if (q.dia && d) { b = new Board(d, { fen: q.dia, flip: !!q.flip, active: false, marca: casas(q.front.replace(/\{\{c\d+::(.*?)\}\}/g, feito ? '$1' : '')), certa: feito ? casas(q.options ? q.options[q.correct || 0] : q.type === 'cloze' ? '' : q.back) : [] }) }
  return b
}
/** Setas desenhadas pela lição, como o W do cavalo. */
export const comSetas = (b, s) => { if (s.setas) { b.setas = s.setas; b.draw() } return b }
/** No texto perto de um tabuleiro, cada nome de casa vira um botão que acende a casa. */
export function tocaCasas(root, board) {
  if (!root || !board) return
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('button,.board') ? 2 : 1 }), N = []; while (w.nextNode()) N.push(w.currentNode)
  for (const n of N) { const s = n.data; CASA.lastIndex = 0; if (!CASA.test(s)) continue; CASA.lastIndex = 0; const f = document.createDocumentFragment(); let i = 0; for (const m of s.matchAll(CASA)) { f.append(s.slice(i, m.index)); const b = document.createElement('button'); b.type = 'button'; b.className = 'casaT'; b.textContent = m[0]; b.setAttribute('aria-label', `Mostrar ${m[1]} no tabuleiro`); b.onclick = e => { e.stopPropagation(); board.acende(m[1]) }; f.append(b); i = m.index + m[0].length } f.append(s.slice(i)); n.replaceWith(f) }
}
