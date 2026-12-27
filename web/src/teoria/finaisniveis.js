// Monta os cursos de finais por faixa a partir do texto de silman.js e das posições conferidas.
import { K, U, S, q, c } from '../cursos/base.js'
import { A, D } from './base.js'
import { fromBank } from '../bank.js'
import { FINPOS } from '../finpos.js'
import { TEXTO } from './silman.js'
import { AULA } from './finaisaula.js'
import { ALTO } from './finaisalto.js'
const TODO = { ...TEXTO, ...ALTO }
/** lição: [título, posição, texto], ou o número da demonstração de silman.js que entra ali. */
const AULAS = Object.fromEntries(AULA.split(/^## /m).slice(1).map(b => { const L = b.trim().split('\n'), O = []; for (const l of L.slice(1)) { if (/^!\d$/.test(l)) O.push(+l[1]); else if (l.startsWith('= ')) { const [t, f = ''] = l.slice(2).split(' | '); O.push([t, f, '']) } else { const u = O.at(-1); if (typeof u === 'number') { if (l.trim()) throw new Error('texto solto em ' + L[0]) } else u[2] += l + '\n' } } return [L[0].trim(), O] }))
const TASK = { win: 'Ganhe esta posição', draw: 'Segure o empate' }, MATE = new Set(['escada', 'dama', 'torre', 'dxb', 'dxc', 'bb', 'bca', 'bcw', 'bcc'])
const espelho = f => { const [b, ...r] = f.split(' '); return [b.split('/').map(l => [...l].reverse().join('')).join('/'), ...r].join(' ') }
/** Temas longos: doze lances sem largar a vitória já mostram que a ideia ficou. */
const ATE = new Set(['t21', 't2pp', 'dxt', 'dpt', 'gato', 'cava', 'damap', 'duasf', 'reipe', 'domin', 'tatf', 'cinco', 'bbpp', 't45', 'boc3'])
/** n posições de um tema. As geradas aqui ganham também a versão espelhada. */
export function posicoes(tema, alvo, n, skip = 0, dica = '') {
  if (!FINPOS[tema]) return fromBank(tema, alvo, n, skip).map(x => dica ? { ...x, back: dica } : x)
  const L = FINPOS[tema][alvo], T = L.flatMap(f => [f, espelho(f)]); return Array.from({ length: Math.min(n, T.length) }, (_, i) => { const f = T[(skip + i * 2 + Math.floor(i * 2 / T.length)) % T.length] + ' - 0 1'; return { type: 'endgame', front: TASK[alvo], fen: f, side: f.split(' ')[1], goal: alvo, end: MATE.has(tema) ? 'mate' : 'promo', back: dica, ...(ATE.has(tema) && alvo === 'win' && { ate: 12 }) } })
}
export const TREINO = {} // curso: [tema, alvo, dica]
let salto = {}
function curso(k, meta) {
  TREINO[k] = []
  const units = TODO[k].split(/^## /m).slice(1).map((bu, iu) => {
    const [cab, ...resto] = bu.split(/^# /m), [ut, um] = cab.trim().split(' | ')
    return U(ut, um, resto.map((b, il) => {
      const L = b.trim().split('\n'), [t, g, br] = L[0].split(' | '), secs = [], quiz = [], cards = []; let cur, rec = [], tr = []
      const fecha = () => { if (!cur) return; if (cur.d) secs.push(D(cur.t, cur.ask, cur.x.join('\n'), { fen: cur.fen, side: cur.fen.split(' ')[1] })); else secs.push({ ...S(cur.t, cur.x.join('\n').trim(), cur.q), ...(cur.fen && { diagram: cur.fen }), ...(cur.setas && { setas: cur.setas }) }); cur = null }
      for (const l of L.slice(1)) {
        if (l.startsWith('= ')) { fecha(); const [t2, f = '', , st] = l.slice(2).split(' | '); cur = { t: t2, x: [], fen: f, setas: st && st.split(' ').map(x => [x.slice(0, 2), x.slice(2)]) } } else if (l.startsWith('! ')) { fecha(); const [a, f, ask] = l.slice(2).split(' | '); cur = { d: 1, t: a, fen: f, ask, x: [] } }
        else if (l.startsWith('? ')) { const [f0, ...o] = l.slice(2).split(' | '), m = f0.match(/^\[(.+?)\] (.+)$/), Q = { ...q(m ? m[2] : f0, o.slice(0, 4), o[4]), ...(m && { dia: m[1] }) }; if (ALTO[k]) quiz.push(Q); else if (cur && !cur.d && !cur.q) cur.q = Q; else quiz.push(Q) }
        else if (l.startsWith('c ')) { const [a, b2] = l.slice(2).split(' = '); cards.push(c(a, b2)) } else if (l.startsWith('r ')) rec = l.slice(2).split(' ; ')
        else if (l.startsWith('t ')) { fecha(); tr = l.slice(2).split(' ; ').map(x => x.split(':')) } else cur.x.push(l)
      }
      fecha()
      // A aula completa entra no lugar do texto curto. As perguntas que vinham no meio vão para depois dela.
      const nova = AULAS[`${k}:${iu}:${il}`]
      if (nova) { const demos = secs.filter(x => x.demo); quiz.unshift(...secs.map(x => x.check).filter(Boolean)); secs.splice(0, 99, ...nova.map(x => typeof x === 'number' ? demos[x - 1] : { title: x[0], text: x[2].trim(), diagram: x[1] })); if (secs.some(x => !x)) throw new Error('demonstração que falta em ' + k + iu + il) }
      const a = A(t, g, br, secs, quiz, cards, rec), dica = rec.map(x => '- ' + x).join('\n')
      a.body.practice = tr.flatMap(([m, alvo, n]) => { const s = salto[m + alvo] || 0; salto[m + alvo] = s + +n; TREINO[k].push([m, alvo, dica]); return posicoes(m, alvo, +n, s, dica) }); return a
    }))
  })
  return K({ chess: true, area: 'Xadrez', sub: 'Finais', ...meta, units })
}
export const FINAISN = [
  ['fin1', { title: 'Finais 1: iniciante', desc: 'Até 1000 de rating. Dar os mates básicos sem afogar.', color: 2 }],
  ['fin2', { title: 'Finais 2: 1000 a 1200', desc: 'Que material ganha, dama contra peça menor, rei ativo, oposição e peão da torre.', color: 3 }],
  ['fin3', { title: 'Finais 3: 1200 a 1400', desc: 'Casas-chave, peão isca, deep freeze e como parar um peão com uma peça.', color: 4 }],
  ['fin4', { title: 'Finais 4: 1400 a 1600', desc: 'Lucena, Philidor, quadrado, bispo da cor errada e dama contra peão avançado.', color: 5 }],
  ['fin5', { title: 'Finais 5: 1600 a 1800', desc: 'Rupturas, triangulação, flanqueio, sétima fila, dois bispos e fortalezas.', color: 0 }],
  ['fin6', { title: 'Finais 6: 1800 a 2000', desc: 'Corridas de peões, Lucena da borda, torre de frente, cores opostas, dama contra peão e o mate de bispo e cavalo com o W.', color: 2 }],
  ['fin7', { title: 'Finais 7: 2000 a 2200', desc: 'O roteiro das torres, peões num lado só, bispos da mesma cor e as barreiras contra a dama.', color: 3 }],
  ['fin8', { title: 'Finais 8: mestre', desc: 'De 2200 a 2400. Gato e rato, duas fraquezas, peões complexos, cavalo, rei e dama em ação.', color: 4 }],
  ['fin9', { title: 'Finais 9: por puro prazer', desc: 'Sem faixa de rating. Peças presas, golpes, os cinco grandes finalistas e os livros.', color: 5 }],
].map(([k, m]) => [k, curso(k, m)])
