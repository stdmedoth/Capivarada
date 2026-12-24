// Precisão e julgamento de cada lance. As contas são as que o Lichess publica: chance de vitória, e o quanto cada lance perde dela.
import { Chess } from './board.js'
import { evaluate } from './engine.js'
import { reconhece } from './aber/catalogo.js'
/** Chance de vitória das brancas, de 0 a 100. */
export const chance = (cp, mate) => mate != null ? mate > 0 ? 100 : 0 : 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, cp)))) - 1)
const nota = d => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * d) - 3.1669 + 1))
export const TIPO = { livro: ['Livro', '#8FA4FF'], melhor: ['Melhor lance', '#2FA36B'], bom: ['Bom', '#62D292'], impreciso: ['Imprecisão', '#E0A100'], erro: ['Erro', '#F0793A'], capivarada: ['Capivarada', '#D93A22'] }
/** Precisão de um lado: média entre a ponderada pela tensão e a harmônica. */
export function precisao(W, lado) {
  const n = W.length - 1, D = [], tam = Math.max(2, Math.min(8, Math.floor(n / 10))), dp = L => { const m = L.reduce((a, b) => a + b, 0) / L.length; return Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / L.length) }
  for (let i = 0; i < n; i++) { if ((i % 2 === 0) !== (lado === 'w')) continue; const d = Math.max(0, lado === 'w' ? W[i] - W[i + 1] : W[i + 1] - W[i]), a = Math.max(0, Math.min(i, n - tam)); D.push([nota(d), Math.max(.5, Math.min(12, dp(W.slice(a, a + tam))))]) }
  if (!D.length) return null
  const p = D.reduce((s, [a, w]) => s + a * w, 0) / D.reduce((s, [, w]) => s + w, 0), h = D.length / D.reduce((s, [a]) => s + 1 / Math.max(a, 1), 0)
  return Math.round((p + h) / 2 * 10) / 10
}
/** Analisa a partida inteira. passo(feito, total) avisa o andamento; para() devolve true para interromper. */
export async function analisa(lances, { ms = 140, passo, para } = {}) {
  const M = lances.split(' '), c = new Chess(), F = [c.fen()]; for (const m of M) { try { c.move(m) } catch { break } F.push(c.fen()) }
  const E = [], n = F.length
  for (let i = 0; i < n; i++) {
    if (para?.()) return null
    const x = new Chess(F[i]); if (x.isCheckmate()) { E.push({ cp: 0, mate: x.turn() === 'w' ? -1 : 1, fim: 1 }); continue } if (x.isGameOver()) { E.push({ cp: 0, mate: null }); continue }
    const e = await evaluate(F[i], ms), s = x.turn() === 'w' ? 1 : -1; E.push({ cp: e.cp == null ? null : e.cp * s, mate: e.mate == null ? null : e.mate * s, best: e.best, pv: e.pv.slice(0, 6).join(' ') }); passo?.(i + 1, n)
  }
  return resume(M.slice(0, n - 1), E)
}
export function resume(M, E) {
  const W = E.map(e => Math.round(chance(e.cp ?? 0, e.mate) * 10) / 10), livro = reconhece(M).ate, T = [], c = new Chess()
  M.forEach((m, i) => { const w = i % 2 === 0, d = w ? W[i] - W[i + 1] : W[i + 1] - W[i]; let lan = ''; try { lan = c.move(m).lan } catch { /* lance ilegal já cortado */ } T.push(i < livro && d < 8 ? 'livro' : lan === E[i].best ? 'melhor' : d >= 15 ? 'capivarada' : d >= 10 ? 'erro' : d >= 5 ? 'impreciso' : d < .8 ? 'melhor' : 'bom') })
  const conta = l => Object.fromEntries(Object.keys(TIPO).map(k => [k, T.filter((t, i) => t === k && (i % 2 === 0) === (l === 'w')).length]))
  return { v: 1, W, T, b: E.map(e => e.best || ''), pv: E.map(e => e.pv || ''), e: E.map(e => e.mate != null ? 'm' + e.mate : e.cp ?? 0), pw: precisao(W, 'w'), pb: precisao(W, 'b'), cw: conta('w'), cb: conta('b') }
}
