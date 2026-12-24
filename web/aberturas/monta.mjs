// Monta src/aber/linhas.json a partir de catalogo.txt e do acervo eco/ (lichess-org/chess-openings, CC0).
// Uso: STOCKFISH=/caminho/stockfish node aberturas/monta.mjs [parte] [partes]
// Cada linha é conferida: nenhum lance do lado treinado perde mais de meio peão. As linhas matadoras são erros
// naturais do adversário, que parecem bons à primeira vista, com a punição calculada.
import { readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { SF, win } from './uci.mjs'
import { variante } from './nomes.mjs'
const here = p => new URL(p, import.meta.url).pathname, [PART, PARTS] = [+(process.argv[2] ?? 0), +(process.argv[3] ?? 1)]
const san = s => s.replace(/\d+\.+/g, ' ').trim().split(/\s+/), epd = c => c.fen().split(' ').slice(0, 4).join(' ')
const ECO = 'abcde'.split('').flatMap(x => readFileSync(here(`eco/${x}.tsv`), 'utf8').trim().split('\n').slice(1).map(l => { const [e, n, p] = l.split('\t'); return { e, n, m: san(p) } }))
for (const l of ECO) { const c = new Chess(); l.k = [epd(c)]; for (const m of l.m) { c.move(m); l.k.push(epd(c)) } }
const CAT = readFileSync(here('catalogo.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => { const [k, nome, lado, niv, m] = l.split(' | '); return { k, nome, lado, m: m.split(' ') } }).filter((_, i) => i % PARTS === PART)
const sf = new SF(128), memo = new Map(), uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
const ver = async (fen, n = 45000, mp = 3) => { const k = fen.split(' ').slice(0, 4).join(' ') + n + mp; if (!memo.has(k)) memo.set(k, await sf.go(fen, 'nodes ' + n, mp)); return memo.get(k) }
/** Perda do lance, em centésimos, do ponto de vista de quem joga. */
async function perda(c, m) { const R = await ver(c.fen()), d = new Chess(c.fen()), x = d.move(m), h = R.find(r => r.uci === x.lan); if (h) return R[0].v - h.v; if (d.isGameOver()) return d.isCheckmate() ? 0 : R[0].v; const O = await ver(d.fen(), 45000, 1); return R[0].v + O[0].v }
const OUT = {}
for (const o of CAT) {
  const c0 = new Chess(); o.m.forEach(m => c0.move(m)); const k0 = epd(c0), n0 = o.m.length, vist = new Set(), C = []
  for (const l of ECO) { const i = l.k.lastIndexOf(k0); if (i < 0 || l.k.length - 1 <= i) continue; const m = [...o.m, ...l.m.slice(i)], s = m.join(' '); if (vist.has(s) || m.length > 20) continue; vist.add(s); C.push({ n: l.n, m }) }
  // Poucos nomes no acervo: a engine sugere as respostas mais comuns.
  if (C.length < 6) { const c = new Chess(c0.fen()), eu = c.turn() === o.lado, R = await ver(c.fen(), 45000, 3); for (const r of R.slice(0, eu ? 2 : 3)) { const d = new Chess(c.fen()), x = d.move(uci(r.uci)); if (R[0].v - r.v > 60) continue; const m = [...o.m, x.san]; if (d.turn() !== o.lado) { const Q = await ver(d.fen(), 45000, 3); for (const q of Q) { const e = new Chess(d.fen()); C.push({ n: '', m: [...m, e.move(uci(q.uci)).san] }) } } else C.push({ n: '', m }) } }
  const boas = []
  for (const l of C) {
    const c = new Chess(); let dele = 0, ok = true
    for (let i = 0; i < l.m.length && ok; i++) { if (i >= n0) { const p = await perda(c, l.m[i]); if (c.turn() === o.lado) { if (p > 55) ok = false } else dele += Math.max(0, p) } c.move(l.m[i]) }
    if (!ok || dele > 160 || c.isGameOver()) continue
    const alvo = Math.min(20, Math.max(n0 + 7, 13)); while (l.m.length < alvo || c.turn() === o.lado) { const R = await ver(c.fen(), 45000, 1); if (!R.length) break; l.m.push(c.move(uci(R[0].uci)).san); if (c.isGameOver()) break }
    boas.push({ ...l, dele })
  }
  // Escolhe as mais importantes e diferentes entre si.
  const sel = [], comum = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i }
  while (sel.length < 9 && boas.length) { let mi = 0, mv = 1e9; boas.forEach((l, i) => { const com = Math.max(0, ...sel.map(s => comum(s.m, l.m) - n0)), v = l.dele + com * 14 + (l.n ? 0 : 25) + l.m.length; if (v < mv) { mv = v; mi = i } }); const [l] = boas.splice(mi, 1); if (sel.some(s => comum(s.m, l.m) >= Math.min(s.m.length, l.m.length) - 2)) continue; sel.push(l) }
  // Linhas matadoras.
  const arm = [], pos = new Set()
  for (const l of sel) {
    const c = new Chess()
    for (let i = 0; i < l.m.length - 1 && arm.length < 5; i++) {
      if (i >= n0 - 1 && c.turn() !== o.lado) { const k = epd(c); if (!pos.has(k)) { pos.add(k)
        const R = await ver(c.fen()), D = (await sf.go(c.fen(), 'depth 2', 30)).filter(x => R[0].v - x.v < 150 && !R.slice(0, 2).some(r => r.uci === x.uci)).slice(0, 7)
        for (const x of D) {
          const d = new Chess(c.fen()), err = d.move(uci(x.uci)); if (err.san === l.m[i] || d.isGameOver()) continue
          const Q = await ver(d.fen(), 20000, 2); if (!Q.length || Q[0].v < 190 || Q[0].v + R[0].v < 170 || win(Q[0].v) - win(Q[1]?.v ?? -9999) < .3) continue
          const V = await ver(d.fen(), 250000, 2); if (V[0].v < 190 || V[0].uci !== Q[0].uci) continue
          const m = [...l.m.slice(0, i), err.san], e = new Chess(d.fen()); for (const u of V[0].pv.slice(0, V[0].mate ? 2 * V[0].mate - 1 : 5)) m.push(e.move(uci(u)).san)
          if ((m.length - i) % 2) m.pop() // termina com o lance de quem treina
          if (m.length - i < 2 || arm.some(a => a.m[i + 1] === m[i + 1] && a.m.length === m.length)) continue
          arm.push({ m, i, v: V[0].mate ? 'mate' : V[0].v }); break
        } } }
      c.move(l.m[i])
    }
    if (arm.length >= 5) break
  }
  OUT[o.k] = { l: sel.map(l => [l.n.includes(': ') ? variante(l.n.slice(l.n.indexOf(': ') + 2)) : '', l.m.join(' ')]), x: arm.map(a => [a.i, a.m.join(' '), a.v]) }
  console.log(o.k, C.length, sel.length, arm.length); writeFileSync(`/tmp/linhas-${PART}.json`, JSON.stringify(OUT))
}
sf.quit(); console.log('fim')
