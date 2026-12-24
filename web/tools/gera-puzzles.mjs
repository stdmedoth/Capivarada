// Gera problemas novos com a Stockfish: STOCKFISH=/caminho node tools/gera-puzzles.mjs SEMENTE MINUTOS  (escreve puz-SEMENTE.jsonl aqui)
import { SF, win } from '../aberturas/uci.mjs'
import { Chess } from 'chess.js'
import { readFileSync, appendFileSync } from 'node:fs'
const ID = process.argv[2], X0 = +process.argv[2], ATE = Date.now() + +process.argv[3] * 6e4, OUT = `puz-${ID}.jsonl`
let seed = +ID * 7919 + 13; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const LIN = 'abcde'.split('').flatMap(x => readFileSync(new URL(`../aberturas/eco/${x}.tsv`, import.meta.url), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t')[2]))
const sf = new SF(), vistos = new Set(); let n = 0
const U = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
while (Date.now() < ATE) {
  const c = new Chess(); for (const t of LIN[rnd() * LIN.length | 0].replace(/\d+\.+/g, ' ').trim().split(/\s+/)) c.move(t)
  for (let ply = 0; ply < 110 && !c.isGameOver(); ply++) {
    const fen = c.fen(), R = await sf.go(fen, 'nodes 9000', 3); if (!R.length || Math.abs(R[0].v) > 260) break
    // Erros plausíveis: parecem bons à primeira vista e perdem quando se calcula mais.
    const D1 = (await sf.go(fen, 'depth 2', 40)).filter(x => R[0].v - x.v < 130 && x.uci !== R[0].uci), T = D1.map(x => [rnd(), x]).sort((x, y) => x[0] - y[0]).slice(0, 8).map(x => x[1].uci)
    for (const u of T) {
      const d = new Chess(fen), h = d.move(U(u)); if (d.isGameOver()) continue
      const Q = await sf.go(d.fen(), 'nodes 4000', 2); if (!Q.length || Q[0].v < 200 || win(Q[0].v) - win(Q[1]?.v ?? -9999) < .5) continue
      const k = d.fen().split(' ')[0]; if (vistos.has(k)) continue; vistos.add(k)
      if (await tenta(fen, h, d.fen())) break
    }
    const ok = R.filter(x => R[0].v - x.v < 90); c.move(U(ok[0 | rnd() * ok.length].uci))
  }
}
async function tenta(f0, h, fen) {
  const c = new Chess(fen), sol = [], info = []; let lado = c.turn()
  for (let i = 0; i < 6; i++) {
    const R = await sf.go(c.fen(), 'nodes 70000', 2); if (!R.length) break
    const a = R[0], b = R[1], unico = !b || (a.mate > 0 ? !(b.mate > 0) && win(a.v) - win(b.v) > .25 || a.mate === 1 && !(b.mate === 1) && false : win(a.v) - win(b.v) > .55)
    const mateUm = a.mate === 1
    if (mateUm) { sol.push(a.uci); c.move(U(a.uci)); info.fim = 'mate'; break }
    if (a.v < 180 || !unico) break
    if (i === 0) { info.v = a.v; info.mate = a.mate; const raso = await sf.go(c.fen(), 'depth 2', 1); info.raso = raso[0]?.uci === a.uci }
    sol.push(a.uci); c.move(U(a.uci)); if (c.isGameOver()) break
    const O = await sf.go(c.fen(), 'nodes 30000', 1); if (!O.length) break
    sol.push(O[0].uci); c.move(U(O[0].uci)); if (c.isGameOver()) break
  }
  if (sol.length % 2 === 0) sol.pop()
  if (!sol.length || (info.mate && info.fim !== 'mate')) return
  const p = new Chess(fen), m1 = p.move(U(sol[0])); if (sol.length === 1 && m1.captured && h.captured && m1.to === h.to) return // só recapturar
  if (p.moves().length === 0 && !p.isCheckmate()) return
  appendFileSync(OUT, JSON.stringify({ f: f0, m: [h.lan, ...sol].join(' '), v: info.v ?? 10000, mt: info.fim === 'mate' ? (sol.length + 1) / 2 : 0, r: info.raso ? 1 : 0, leg: new Chess(fen).moves().length, ply: +fen.split(' ')[5] }) + '\n'); n++; void lado; return true
}
sf.quit(); console.log(ID, n)
