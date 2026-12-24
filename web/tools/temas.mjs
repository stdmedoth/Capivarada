// Descobre o tema de um problema pelo que acontece no tabuleiro. Usado nos problemas gerados para o app.
import { Chess } from 'chess.js'
const V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }, uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }), outro = c => c === 'w' ? 'b' : 'w'
const xy = s => [s.charCodeAt(0) - 97, +s[1] - 1], sq = (x, y) => x < 0 || y < 0 || x > 7 || y > 7 ? null : 'abcdefgh'[x] + (y + 1)
const R = [[1, 0], [-1, 0], [0, 1], [0, -1]], B = [[1, 1], [1, -1], [-1, 1], [-1, -1]], RAIO = { r: R, b: B, q: [...R, ...B] }
const pecas = c => c.board().flat().filter(Boolean)
/** Casas atacadas por uma peça (olhando só o movimento dela). */
function ataca(c, s) { const p = c.get(s), [x, y] = xy(s), O = []; if (!p) return O
  if (p.type === 'p') { const d = p.color === 'w' ? 1 : -1; return [sq(x - 1, y + d), sq(x + 1, y + d)].filter(Boolean) }
  if (p.type === 'n' || p.type === 'k') { const D = p.type === 'k' ? RAIO.q : [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]; return D.map(([a, b]) => sq(x + a, y + b)).filter(Boolean) }
  for (const [a, b] of RAIO[p.type]) for (let i = 1; i < 8; i++) { const t = sq(x + a * i, y + b * i); if (!t) break; O.push(t); if (c.get(t)) break } return O }
const defendida = (c, s, cor) => c.attackers(s, cor).length > 0
/** Pares alinhados: um deslizante de `cor`, a peça da frente e a de trás. */
function alinhadas(c, cor) { const O = []; for (const p of pecas(c)) if (p.color === cor && RAIO[p.type]) { const [x, y] = xy(p.square); for (const [a, b] of RAIO[p.type]) { let f = null; for (let i = 1; i < 8; i++) { const t = sq(x + a * i, y + b * i); if (!t) break; const q = c.get(t); if (!q) continue; if (q.color === cor) break; if (!f) f = { ...q, square: t }; else { O.push([p.square, f, { ...q, square: t }]); break } } } } return O }
const material = (c, cor) => pecas(c).reduce((s, p) => p.type === 'k' ? s : s + (p.color === cor ? 1 : -1) * V[p.type], 0)

/** f: posição antes do erro. m: lances em uci, começando pelo erro. */
export function temas(f, m) {
  const T = new Set(), c = new Chess(f), L = m.split(' '); const erro = c.move(uci(L[0])), eu = c.turn(), ini = material(c, eu), P = [c.fen()], M = []
  for (const u of L.slice(1)) { M.push(c.move(uci(u))); P.push(c.fen()) }
  const n = Math.ceil(M.length / 2), pos = i => new Chess(P[i]), mate = c.isCheckmate()
  if (mate) { T.add('mate').add('m' + Math.min(n, 5)); const k = c.findPiece({ type: 'k', color: outro(eu) })[0], [x, y] = xy(k), u = M.at(-1), viz = RAIO.q.map(([a, b]) => sq(x + a, y + b)).filter(Boolean)
    if (u.piece === 'n' && viz.every(s => c.get(s)?.color === outro(eu))) T.add('sufocado')
    if ('rq'.includes(u.piece) && y === (eu === 'w' ? 7 : 0) && u.to[1] === k[1] && viz.filter(s => s[1] !== k[1]).filter(s => c.get(s)?.color === outro(eu)).length >= 2) T.add('corredor') }
  for (let i = 0; i < M.length; i += 2) {
    const x = M[i], d = pos(i + 1), a = pos(i), prox = M[i + 2]
    if (x.promotion) T.add('promocao')
    if (d.inCheck() && d.attackers(d.findPiece({ type: 'k', color: d.turn() })[0], eu).length > 1) T.add('duplo')
    const alvos = ataca(d, x.to).map(s => ({ s, p: d.get(s) })).filter(o => o.p && o.p.color !== eu && (o.p.type === 'k' || o.p.type !== 'p' && (V[o.p.type] > V[d.get(x.to).type] || !defendida(d, o.s, outro(eu)))))
    if (alvos.length > 1 && prox && alvos.some(o => o.s === prox.to || o.p.type !== 'k' && prox.captured) && !(mate && i + 2 >= M.length - 1)) T.add('garfo')
    // Linha aberta por quem saiu.
    const abriu = pecas(d).filter(p => p.color === eu && RAIO[p.type] && p.square !== x.to).filter(p => { const t = ataca(d, p.square), t0 = ataca(a, p.square); return t.some(s => !t0.includes(s) && d.get(s) && d.get(s).color !== eu && 'kqrbn'.includes(d.get(s).type)) && t0.includes(x.from) })
    if (abriu.length && (d.inCheck() || prox && abriu.some(p => p.square === prox.from && prox.captured))) T.add('descoberto')
    if (prox?.captured && prox.from === x.to && RAIO[x.promotion || x.piece]) { const al = alinhadas(d, eu).find(([s, , b]) => s === x.to && b.square === prox.to); if (al && V[al[1].type] >= V[al[2].type]) T.add('espeto') }
    if (x.captured || prox?.captured) { const al = alinhadas(d, eu).filter(([, f, b]) => (b.type === 'k' || b.type === 'q' && f.type !== 'q') && f.type !== 'p' && f.type !== 'k'); if (al.some(([, f]) => prox?.to === f.square || x.captured && ataca(d, f.square).includes(x.to))) T.add('cravada') }
    const y = M[i + 1]
    if (y?.captured && y.to === x.to) { if (x.captured && prox?.captured) { const q = new Chess(P[i]); if (ataca(q, x.to).includes(prox.to) && prox.to !== x.to) T.add('defensor') }
      if (prox) { const era = ataca(a, y.from); if (era.includes(prox.to) || mate && era.includes(prox.to)) T.add('desvio'); else if ('kq'.includes(y.piece) && (prox.to === y.to || prox.san.includes('+') || prox.san.includes('#')) && (V[x.piece] >= 3)) T.add('atracao') } }
    if (i === 0) {
      if (x.captured && !defendida(a, x.to, outro(eu)) && 'nbrq'.includes(x.captured)) T.add('solta')
      if (!x.captured && !x.san.includes('+') && !x.san.includes('#') && !x.promotion) T.add('quieto')
      if (prox?.captured && 'nbrq'.includes(prox.captured) && !d.inCheck()) { const s0 = prox.to === y?.to && y ? y.from : prox.to, p = d.get(s0); if (p && p.color !== eu && !a.attackers(s0, eu).length) { const sai = d.moves({ square: s0, verbose: true }); if (sai.every(z => { const e = new Chess(d.fen()); e.move(z); return e.attackers(z.to, eu).length && !(z.captured && V[z.captured] >= V[p.type]) })) T.add('presa') } }
    }
  }
  for (let i = 2; i < P.length; i += 2) if (material(pos(i), eu) - ini <= -2) T.add('sac')
  if (T.has('cravada') || T.has('espeto') || T.has('descoberto')) T.add('linha')
  const np = pecas(c).filter(p => !'pk'.includes(p.type)).length, lance = +f.split(' ')[5]
  T.add(np <= 6 ? 'final' : lance <= 12 ? 'abertura' : 'meio'); T.add(n === 1 ? 'curto' : n >= 3 ? 'longo' : 'medio')
  void erro; return [...T]
}
/** Dificuldade estimada, na escala dos problemas do Lichess. */
export function nota(f, m, T, o = {}) {
  const c = new Chess(f), L = m.split(' '); c.move(uci(L[0])); const leg = c.moves().length, x = c.move(uci(L[1])), n = Math.ceil((L.length - 1) / 2)
  let r = 560 + 300 * (n - 1) + leg * 5; if (T.includes('solta') && n === 1) r -= 160; if (T.includes('quieto')) r += 330; else if (!x.captured && !x.san.match(/[+#]/)) r += 120
  if (T.includes('sac')) r += 180; if (o.raso === 0) r += 220; if (T.includes('mate') && n <= 2) r -= 80; if (T.includes('final')) r += 60
  return Math.round(Math.max(420, Math.min(2500, r)) / 10) * 10
}
