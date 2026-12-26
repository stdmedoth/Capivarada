// Onde a pessoa saiu da teoria que o curso ensina, e o que o curso jogaria ali.
import { Chess } from '../board.js'
import { ABERTAS, ab } from '../aber/catalogo.js'
import { marca } from '../aber/marca.js'

const linhasDe = a => [...a.linhas, ...a.golpes]
/** Compara a partida com as linhas do curso, do lado da pessoa.
 *  null: nunca esteve em uma linha do curso. Senão { i, quem, a, l, san }: i é quantos lances a partida seguiu,
 *  quem saiu ('eu', 'rival' ou 'fim', quando a linha acabou), e o lance que o curso jogaria. */
export function saida(p, rep = []) {
  const M = p.lances.split(' '), C = []
  for (const a of ABERTAS) if (a.lado === p.eu) for (const l of linhasDe(a)) { let n = 0; while (n < l.m.length && l.m[n] === M[n]) n++; if (n > 1) C.push({ a, l, n, j: n }) }
  // Outra ordem de lances que chega à mesma posição também é teoria. Só vale a pena procurar na abertura que a partida virou.
  const A = p.k && ab(p.k)
  if (A && A.lado === p.eu) {
    const c = new Chess(), P = new Map(); M.slice(0, 40).every((s, i) => { try { c.move(s) } catch { return false } P.set(marca(c.fen()), i + 1); return true })
    for (const l of linhasDe(A)) { const x = new Chess(); let melhor = null; for (let j = 0; j < l.m.length; j++) { try { x.move(l.m[j]) } catch { break } const i = P.get(marca(x.fen())); if (i) melhor = [i, j + 1] } if (melhor) C.push({ a: A, l, n: melhor[0], j: melhor[1] }) }
  }
  if (!C.length) return null
  const n = Math.max(...C.map(x => x.n)), D = C.filter(x => x.n === n), segue = D.filter(x => x.j < x.l.m.length)
  if (!segue.length || n >= M.length) return { i: n, quem: 'fim', a: D[0].a, l: D[0].l }
  // Entre as que empatam, vem a abertura da partida, depois a do repertório, depois a mais simples.
  const nota = x => (x.a.k === p.k ? 0 : 10) + (rep.includes(x.a.k) ? 0 : 3) + x.a.niv + (x.l.i ? .5 : 0), m = segue.sort((x, y) => nota(x) - nota(y))[0]
  return { i: n, quem: (n % 2 === 0) === (p.eu === 'w') ? 'eu' : 'rival', a: m.a, l: m.l, san: m.l.m[m.j] }
}
