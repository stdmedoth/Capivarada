// O catálogo de aberturas em memória, e o nome de qualquer posição de abertura.
import { Chess } from 'chess.js'
import { DADOS } from './dados.js'
import { NOMES, POS } from './eco.js'
import { marca } from './marca.js'
export const ABERTAS = DADOS.map(([k, nome, lado, niv, base, ideia, plano, grupo, m, l, x]) => ({ k, nome, lado, niv, base: base.split(' '), ideia, plano, grupo, m, linhas: l.map(([n, s], i) => ({ id: `${k}:${i}`, n, m: s.split(' ') })), golpes: x.map(([i, s, v], j) => ({ id: `${k}:x${j}`, i, m: s.split(' '), v })) }))
const POR = new Map(ABERTAS.map(a => [a.k, a])), POSM = new Map(ABERTAS.map(a => [a.lado + a.m, a]))
export const ab = k => POR.get(k), N_LINHAS = ABERTAS.reduce((n, a) => n + a.linhas.length + a.golpes.length, 0)
let ECO
const eco = () => ECO ??= new Map(POS.split(' ').map(x => [x.slice(0, 7), parseInt(x.slice(7), 36)]))
/** {nome, eco, ate} da posição mais funda com nome, e a abertura do catálogo de quem jogou de `lado`. */
export function reconhece(moves, lado) {
  const c = new Chess(), O = { nome: '', eco: '', ate: 0, k: '' }; let i = 0
  for (const s of moves.slice(0, 24)) { try { c.move(s) } catch { break } i++; const m = marca(c.fen()), n = eco().get(m); if (n != null) { const t = NOMES[n]; O.eco = t.slice(0, 3); O.nome = t.slice(4); O.ate = i } const a = lado && POSM.get(lado + m); if (a) O.k = a.k }
  return O
}
export const nomePos = fen => { const n = eco().get(marca(fen)); return n == null ? '' : NOMES[n].slice(4) }
/** Continuações conhecidas a partir de uma sequência, para os robôs abrirem como gente. */
export function doLivro(moves) { const s = moves.join(' '), n = moves.length, O = {}; for (const a of ABERTAS) for (const l of a.linhas) if (l.m.length > n && l.m.slice(0, n).join(' ') === s) O[l.m[n]] = (O[l.m[n]] || 0) + (4 - a.niv); return O }
