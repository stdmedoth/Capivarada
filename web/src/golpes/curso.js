// O curso de golpes rápidos: a cilada, o que fazer se o rival não cair, e como escapar quando ela é contra você.
import { K } from '../cursos/base.js'
import { Chess, START } from '../board.js'
import { TEXTO } from './texto.js'

const COR = { w: 'brancas', b: 'pretas' }
/** O que o desafio de cada lição usa: a linha do golpe, a defesa que a lição mostra e as frases. */
export const FONTES = {}
const joga = L => { const c = new Chess(); L.forEach(m => c.move(m)); return c }
const desafio = (front, L, de, back) => { const c = joga(L.slice(0, de)); return { type: 'chess', livro: true, front, fen: c.fen(), side: c.turn(), moves: L.slice(de), back } }

function licao(b, chave) {
  const [cab, ...R] = b.trim().split('\n'), [title, goal, lado] = cab.split(' | '), P = { '@': '', '%': '', x: null, '?': [], '+': [], '-': [] }, demo = []
  for (const l of R) { const k = l[0], t = l.slice(2).replace(/\\n/g, '\n'); if (k === 'x' && l[1] === ' ') P.x = t.split(' | '); else if (k === '?') P['?'].push(t.split(' | ')); else if ('+-'.includes(k)) P[k].push(t); else if ('@%'.includes(k)) P[k] = t; else demo.push(l.split(' | ')) }
  const M = demo.flatMap(d => d[0].split(' ')), i = M.findIndex(m => m.endsWith('!')), L = M.map(m => m.replace('!', '')), flip = lado === 'b', depois = joga(L.slice(0, i + 1)), antes = joga(L.slice(0, i))
  const X = P.x[0].split(' '), num = `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${L[i]}`, cedo = Math.max(i - 2 - (i - 2) % 2 + (flip ? 1 : 0), flip ? 1 : 0), mate = L.at(-1).endsWith('#')
  const texto = (ti, text, fen, semVez = 1) => ({ s: { title: ti, text, diagram: fen, flip, semVez, voz: 1 } })
  const passos = [
    texto(title, P['@'], depois.fen()),
    { x: { title: 'Lance a lance', ask: `Você joga de **${COR[lado]}**. Veja o golpe inteiro.`, moves: demo.map(d => d[0].replace('!', '')), steps: demo.map(d => d[1]), fen: START, flip } },
    { q: desafio(`Ele jogou **${num}**. ${mate ? 'Termine com mate' : 'Castigue'}.`, L, i + 1, demo.at(-1)[1]) },
    { q: { type: 'choice', front: P['?'][0][0], options: P['?'][0].slice(1, 4), correct: 0, back: P['?'][0][4] } },
    { q: desafio('Agora desde a preparação. Monte o golpe e termine.', L, cedo, `O erro do rival foi **${num}**.`) },
    texto('E se ele não cair?', P['%'], antes.fen()),
    { q: desafio(P.x[1], X, X.length - 1, `Com **${X.at(-1)}**, o golpe não funciona.`) },
  ]
  FONTES[chave] = { nome: title, sim: P['+'], nao: P['-'], linhas: [{ n: title, m: L, lado }, { n: 'A defesa', m: X, lado: X.length % 2 ? 'w' : 'b' }] }
  return { title, goal, body: { curta: true, passos, sections: passos.filter(p => p.s).map(p => p.s), quiz: passos.filter(p => p.q?.type === 'choice').map(p => p.q), practice: passos.filter(p => p.q?.type === 'chess').map(p => p.q), cards: [] } }
}
const prova = t => ({ title: 'Prova: ' + t[0].toLowerCase() + t.slice(1), goal: 'Questões misturadas de toda a unidade.', kind: 'prova', body: { auto: true, sections: [], practice: [], quiz: [], cards: [] } })
const units = TEXTO.trim().split(/^## /m).filter(Boolean).map((u, i) => { const [cab, ...L] = u.trim().split(/^# /m), [title, goal] = cab.trim().split(' | '); return { title, goal, lessons: [...L.map((b, j) => licao(b, `${i}:${j}`)), prova(title)] } })
export const GOLPES = K({ title: 'Golpes rápidos', chess: true, area: 'Xadrez', sub: 'Golpes', color: 3, desc: 'Pastorzinho, Légal, Fígado Frito e outros golpes fáceis de aprender. Um por lição, com o jeito de dar e o de escapar.', units })
