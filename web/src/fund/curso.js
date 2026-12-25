// O curso de Fundamentos: lições curtas em que cada ideia é praticada logo depois de aparecer.
import { K } from '../cursos/base.js'
import { Chess, START } from '../board.js'
import { PARTE1 } from './texto1.js'
import { PARTE2 } from './texto2.js'
import { PARTE3 } from './texto3.js'
import { PARTE4 } from './texto4.js'
import { FUNDTAT } from './taticas.js'

/** "Kg1 Pe4 / Kg8 w KQ" como FEN. Vez "-": não importa. */
export function pos(s) {
  const [, br, pr, vez, roque] = /^(.*?)\/(.*?)\s*([wb-])(?:\s+([KQkq]+))?\s*$/.exec(s) || (() => { throw new Error('posição: ' + s) })(), B = {}
  for (const [L, w] of [[br, 1], [pr, 0]]) for (const p of L.split(/\s+/).filter(Boolean)) { if (!/^[KQRBNP][a-h][1-8]$/.test(p)) throw new Error('peça ' + p + ' em ' + s); B[p.slice(1)] = w ? p[0] : p[0].toLowerCase() }
  let f = ''; for (let r = 8; r; r--) { let v = 0; for (const c of 'abcdefgh') { const p = B[c + r]; if (p) { f += (v || '') + p; v = 0 } else v++ } f += (v || '') + (r > 1 ? '/' : '') }
  return `${f} ${vez === 'b' ? 'b' : 'w'} ${roque || '-'} - 0 1`
}
const NOMES = { abertura: 'golpe na abertura', corredor: 'mate do corredor', m1: 'mate em 1', m2: 'mate em 2', garfo: 'garfo', linha: 'peças alinhadas', solta: 'peça solta', sac: 'sacrifício', quieto: 'lance tranquilo', cravada: 'cravada', espeto: 'espeto', descoberto: 'ataque descoberto', defensor: 'remover o defensor', desvio: 'desvio', atracao: 'atração', presa: 'peça presa' }
const salto = {}
/** Problemas do banco para uma lição, sem repetir entre lições. */
function doBanco(tema, n) {
  const L = FUNDTAT[tema]; if (!L) throw new Error('tema ' + tema)
  return Array.from({ length: n }, () => { const i = salto[tema] = (salto[tema] ?? -1) + 1, [fen, m] = L[i % L.length], w = fen.split(' ')[1] === 'w'; return { type: 'chess', front: `${w ? 'Brancas' : 'Pretas'} jogam e ${/^m\d/.test(tema) || tema === 'corredor' ? `dão mate em ${Math.ceil(m.split(' ').length / 2)}` : 'ganham material'}`, fen, side: w ? 'w' : 'b', moves: m.split(' '), back: `Tema: ${NOMES[tema]}.` } })
}
function licao(b) {
  const L = b.trim().split('\n'), [t, g] = L[0].split(' | '), passos = []; let sec = null
  for (const l of L.slice(1)) {
    if (l.startsWith('= ')) { const [ti, p] = l.slice(2).split(' | '); sec = { title: ti, text: '', diagram: p ? pos(p) : '', semVez: 1, voz: 1 }; passos.push({ s: sec }) }
    else if (l.startsWith('? ')) { const [corpo, dia] = l.slice(2).split(' @ '), [f, ...o] = corpo.split(' | '); if (o.length !== 4) throw new Error('pergunta: ' + l); passos.push({ q: { type: 'choice', front: f, options: o.slice(0, 3), correct: 0, back: o[3], ...(dia ? { dia: pos(dia) } : {}) } }) }
    else if (l.startsWith('* ')) { const [a, f, bar = ''] = l.slice(2).split(' | '), [, p, c, e] = /^([A-Z]) (\w\d) : (.+)$/.exec(a); passos.push({ q: { type: 'estrela', front: f, peca: p, casa: c, alvos: e.trim().split(' '), muro: bar.split(' ').filter(Boolean), fen: `${p}${c}-${e}`, back: '' } }) }
    else if (l.startsWith('> ')) { const [p, ok, f, bk] = l.slice(2).split(' | '), fen = pos(p); passos.push({ q: { type: 'lance', front: f, fen, side: fen.split(' ')[1], aceita: ok === '#' ? '#' : ok.split(','), back: bk } }) }
    else if (l.startsWith('~ ')) { const [n, m, f, bk] = l.slice(2).split(' | '), M = m.split(' '), c = new Chess(); M.slice(0, +n).forEach(x => c.move(x)); passos.push({ q: { type: 'chess', livro: true, front: f, fen: c.fen(), side: c.turn(), moves: M.slice(+n), back: bk } }) }
    else if (/^t \w+:\d+$/.test(l)) { const [k, n] = l.slice(2).split(':'); doBanco(k, +n).forEach(q => passos.push({ q })) }
    else if (sec) sec.text += l + '\n'
  }
  for (const p of passos) if (p.s) p.s.text = p.s.text.trim()
  const Q = passos.filter(p => p.q).map(p => p.q)
  return { title: t, goal: g, body: { curta: true, passos, sections: passos.filter(p => p.s).map(p => p.s), quiz: Q.filter(q => q.type === 'choice'), practice: Q.filter(q => q.type !== 'choice'), cards: [] } }
}
const units = (PARTE1 + PARTE4.split(/^## (?=Armad)/m)[0] + PARTE2 + '\n## ' + PARTE4.split(/^## (?=Armad)/m)[1].split(/^## (?=Estrut)/m)[0] + PARTE3.split(/^## (?=Primeiros)/m)[0] + '\n## ' + PARTE4.split(/^## (?=Estrut)/m)[1] + '\n## ' + PARTE3.split(/^## (?=Primeiros)/m)[1]).split(/^## /m).slice(1).map(bu => {
  const [cab, ...resto] = bu.split(/^# /m), [title, goal] = cab.trim().split(' | '), lessons = resto.map(licao)
  return { title, goal, lessons: [...lessons, { title: 'Prova: ' + title[0].toLowerCase() + title.slice(1), goal: 'Questões misturadas de toda a unidade.', kind: 'prova', body: { auto: true, sections: [], practice: [], quiz: [], cards: [] } }] }
})
export const N_LICOES = units.reduce((n, u) => n + u.lessons.length - 1, 0)
export const FUNDAMENTOS = K({ title: 'Fundamentos', chess: true, area: 'Xadrez', sub: 'Fundamentos', color: 2, desc: `${N_LICOES} lições curtas, das regras ao primeiro plano de jogo. Cada ideia vira tarefa no tabuleiro.`, units })
void START
