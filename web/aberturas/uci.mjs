// Conversa com uma Stockfish instalada no computador. Aponte STOCKFISH para o executável.
import { spawn } from 'node:child_process'
export class SF {
  constructor(hash = 64) { this.p = spawn(process.env.STOCKFISH || 'stockfish', []); this.buf = ''; this.cb = null; this.L = []
    this.p.stdout.on('data', d => { this.buf += d; let i; while ((i = this.buf.indexOf('\n')) >= 0) { const l = this.buf.slice(0, i); this.buf = this.buf.slice(i + 1); this.L.push(l); if (this.cb && l.startsWith(this.w)) { const f = this.cb, R = this.L; this.cb = null; this.L = []; f(R) } } })
    this.s(`setoption name Hash value ${hash}`); this.mp = 1 }
  s(x) { this.p.stdin.write(x + '\n') }
  wait(w) { return new Promise(r => { this.w = w; this.L = []; this.cb = r }) }
  /** [{uci, cp, mate, v, pv}] do ponto de vista de quem joga. v: centésimos, mate = ±(10000-n) */
  async go(fen, lim = 'nodes 40000', mpv = 1) { if (mpv !== this.mp) { this.s(`setoption name MultiPV value ${mpv}`); this.mp = mpv } this.s('position fen ' + fen); const w = this.wait('bestmove'); this.s('go ' + lim); const R = await w, by = {}
    for (const l of R) { const m = /multipv (\d+) score (cp|mate) (-?\d+)(?! \w*bound).* pv (.+)$/.exec(l); if (m && !/bound/.test(l)) by[m[1]] = { uci: m[4].split(' ')[0], mate: m[2] === 'mate' ? +m[3] : null, cp: m[2] === 'cp' ? +m[3] : null, v: m[2] === 'mate' ? (m[3] > 0 ? 10000 - +m[3] : -10000 - +m[3]) : +m[3], pv: m[4].split(' ') } }
    return Object.values(by) }
  quit() { this.s('quit') }
}
export const win = v => 2 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, v)))) - 1
