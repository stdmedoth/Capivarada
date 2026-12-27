// Linhas matadoras e golpes a evitar de cada abertura: os famosos, de golpes.txt, e erros naturais achados pela engine.
// Uso: STOCKFISH=/caminho node aberturas/golpes.mjs [parte] [partes]  (grava /tmp/golpes-N.json)
//      node aberturas/golpes.mjs junta /tmp/golpes-*.json             (grava golpes.json e src/aber/golpes.js)
import { readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { SF } from './uci.mjs'
const here = p => new URL(p, import.meta.url).pathname, le = f => readFileSync(here(f), 'utf8').split('\n').filter(l => l && l[0] !== '#')
if (process.argv[2] === 'junta') {
  const O = Object.assign({}, ...process.argv.slice(3).map(f => JSON.parse(readFileSync(f, 'utf8')))), S = JSON.stringify(O).replace(/\},"/g, '},\n"'); writeFileSync(here('golpes.json'), S)
  writeFileSync(here('../src/aber/golpes.js'), `// Gerado por aberturas/golpes.mjs. x: [onde está o erro do rival, lances, ganho, nome, motivo]. e: [onde você poderia errar, lances certos, erro, castigo, custo, nome, motivo].\nexport const GOLPES = ${S}\n`)
  let x = 0, e = 0, x0 = 0, e0 = 0; for (const k in O) { x += O[k].x.length; e += O[k].e.length; x0 += !O[k].x.length; e0 += !O[k].e.length } console.log(Object.keys(O).length, 'aberturas;', x, 'matadoras novas;', e, 'a evitar; sem:', x0, e0); process.exit()
}
const [PART, PARTS] = [+(process.argv[2] ?? 0), +(process.argv[3] ?? 1)], L = JSON.parse(readFileSync(here('linhas.json'), 'utf8'))
const CAT = le('catalogo.txt').map(l => { const [k, , lado, , m] = l.split(' | '); return { k, lado, m: m.split(' ') } }).filter((_, i) => i % PARTS === PART)
const FAMA = le('golpes.txt').map(l => { const [nome, lado, ms, pq] = l.split(' | '), M = ms.split(' '), i = M.findIndex(x => x.endsWith('!')); return { nome, lado, pq, i, m: M.map(x => x.replace('!', '')) } })
const sf = new SF(96), memo = new Map(), mv = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }), epd = c => c.fen().split(' ').slice(0, 4).join(' ')
const ver = async (fen, n, mp = 1) => { const k = fen.split(' ').slice(0, 4).join(' ') + n + mp; if (!memo.has(k)) memo.set(k, await sf.go(fen, 'nodes ' + n, mp)); return memo.get(k) }
const V = { p: 1, n: 3, b: 3.1, r: 5, q: 9, k: 99 }
/** Quanto o lance salta aos olhos de quem está jogando. */
const natural = (m, c) => { let n = 0, up = m.color === 'w' ? 1 : -1, d = (m.to[1] - m.from[1]) * up; if (m.captured) n += .7 + V[m.captured] * .12; if (/[+]/.test(m.san)) n += .5; if (m.san.startsWith('O-O')) n += .8; if ('de'.includes(m.to[0]) && '45'.includes(m.to[1])) n += .3; if ('cdef'.includes(m.to[0]) && '3456'.includes(m.to[1])) n += .15; if ('nb'.includes(m.piece) && m.from[1] === (up > 0 ? '1' : '8')) n += .55; if (d < 0) n -= .5; if (m.piece === 'k' && !/O/.test(m.san)) n -= .6; if (m.piece === 'r') n -= .3; if ('ah'.includes(m.to[0]) && m.piece !== 'p') n -= .35; if (m.piece === 'p' && 'ah'.includes(m.from[0])) n -= .1; if (m.piece === 'q' && !m.captured) n -= .1; const e = new Chess(c.fen()); e.move(m); if (e.attackers(m.to, e.turn()).length === 0) n += .1; return n }
/** Retomar a peça que acabou de chegar, ou levar a que já estava pendurada, qualquer um vê: não é golpe. */
const bobo = (antes, m, resp) => { if (resp.captured && resp.to === m.to) return V[m.piece] - (m.captured ? V[m.captured] : 0) > .5; if (!resp.captured || resp.san.includes('+')) return false; const p = antes.get(resp.to); return !!p && p.color === m.color && antes.attackers(resp.to, resp.color).length > 0 && !antes.attackers(resp.to, m.color).length }
const O = process.argv[4] ? JSON.parse(readFileSync(`/tmp/golpes-${PART}.json`, 'utf8')) : {} // continua de onde parou
for (const o of CAT) { if (O[o.k]) continue
  const eu = o.lado, ele = eu === 'w' ? 'b' : 'w', n0 = o.m.length, base = o.m.join(' ') + ' ', linhas = L[o.k].l.map(x => x[1].split(' ')), X = [], E = [], temX = L[o.k].x.map(x => x[1])
  // Os famosos primeiro.
  for (const g of FAMA) { const s = g.m.join(' '); if (!(s + ' ').startsWith(base) || g.i < n0) continue
    if (g.lado === eu) { if (temX.some(t => t.split(' ').slice(0, g.i + 2).join(' ') === g.m.slice(0, g.i + 2).join(' '))) continue; const c = new Chess(); g.m.slice(0, g.i + 1).forEach(m => c.move(m)); const R = await ver(c.fen(), 150000); const fim = new Chess(); g.m.forEach(m => fim.move(m)); X.push([g.i, s, R[0].mate || fim.isCheckmate() && R[0].v > 900 ? 'mate' : R[0].v, g.nome, g.pq]) }
    else { const c = new Chess(); g.m.slice(0, g.i).forEach(m => c.move(m)); const R = await ver(c.fen(), 250000), m = g.m.slice(0, g.i), d = new Chess(c.fen()); for (const u of R[0].pv.slice(0, 5)) m.push(d.move(mv(u)).san); if (m.length % 2 !== (eu === 'w' ? 1 : 0)) m.pop(); E.push([g.i, m.join(' '), g.m[g.i], g.m.slice(g.i + 1).join(' '), 'fama', g.nome, g.pq]) } }
  const cx = [], ce = [], vis = new Set()
  for (const [q, l] of linhas.entries()) { const c = new Chess()
    for (let i = 0; i < l.length; i++) {
      if (i >= n0 && i < 17 && !vis.has(epd(c)) && !(c.turn() === eu && i > l.length - 3)) { vis.add(epd(c))
        const meu = c.turn() === eu, u = c.history({ verbose: true }).at(-1), melhor = R => new Chess(c.fen()).move(mv(R[0].uci)), R = await ver(c.fen(), 14000), lista = c.moves({ verbose: true }).filter(m => m.san !== l[i] && m.lan !== R[0].uci && !m.promotion).map(m => [natural(m, c), m]).sort((a, b) => b[0] - a[0]).slice(0, 10)
        // Troca no meio: quem não retoma só esqueceu a peça.
        const troca = u?.captured && V[u.captured] >= 3 && melhor(R).to === u.to ? u.to : ''
        if (!c.inCheck()) for (const [nt, m] of lista) { if (nt < (meu ? .35 : .2) || troca && m.to !== troca) continue; const d = new Chess(c.fen()); d.move(m); if (d.isGameOver()) continue
          const Q = await ver(d.fen(), 5000); if (!Q.length || Q[0].v < 140 || Q[0].v + R[0].v < 120) continue; const r = new Chess(d.fen()).move(mv(Q[0].uci)); if (bobo(c, m, r)) continue
          ;(meu ? ce : cx).push({ i, m, fen: d.fen(), pre: l.slice(0, i), l, r: r.san, nota: nt * 1.4 + (Q[0].mate ? 1.2 : 0) + Math.min(6, Q[0].v / 100) * .12 + (/[+#]/.test(r.san) ? .5 : 0) + (r.captured ? 0 : .6) - (i - n0) * .07 - q * .05 }) } }
      c.move(l[i]) } }
  // Um golpe por ideia: erro e resposta diferentes dos que já entraram.
  for (const [C, S, quer, meu] of [[cx, X, 6 - temX.length, 0], [ce, E, 4, 1]]) { C.sort((a, b) => b.nota - a.nota); const resp = {}, err = {}; let tent = 0
    for (const x of C) { if (S.length >= quer || tent > 24) break; const ks = x.m.san; if ((resp[x.r] || 0) >= 1 || (err[ks] || 0) >= 2 || S.some(y => y[1].split(' ').slice(0, x.i + 1).join(' ') === [...x.pre, ks].join(' ') || y[2] === ks && meu) || !meu && temX.some(t => t.split(' ')[x.i] === ks && t.split(' ')[x.i + 1] === x.r)) continue; tent++
      const T = await ver(x.fen, 80000, 2); if (!T.length || T[0].v < 140 || !meu && T[1] && T[0].v - T[1].v < 60 && !T[0].mate) continue
      const e = new Chess(x.fen), P = []; for (const u of T[0].pv.slice(0, T[0].mate ? 2 * T[0].mate - 1 : meu ? 5 : 7)) P.push(e.move(mv(u)).san); if (P.length % 2 === 0) P.pop(); if (P.length < (T[0].mate ? 1 : 3) || P.length > 11) continue
      if (new Chess(x.fen).move(P[0]).san !== P[0]) continue
      const val = T[0].mate ? 'mate' : T[0].v; resp[P[0]] = (resp[P[0]] || 0) + 1; err[ks] = (err[ks] || 0) + 1
      if (!meu) S.push([x.i, [...x.pre, ks, ...P].join(' '), val]); else { let m = x.l.slice(0, x.i + 5); if (m.length % 2 !== (eu === 'w' ? 1 : 0)) m = m.slice(0, -1); if (m.length <= x.i) continue; S.push([x.i, m.join(' '), ks, P.join(' '), val]) } } }
  O[o.k] = { x: X, e: E }; console.log(o.k, 'novas', X.length, 'evitar', E.length, 'candidatos', cx.length, ce.length); writeFileSync(`/tmp/golpes-${PART}.json`, JSON.stringify(O)); memo.clear()
}
sf.quit(); console.log('fim'); process.exit()
