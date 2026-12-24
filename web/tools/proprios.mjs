// Junta os problemas gerados (jsonl de tools/gera-puzzles.mjs) em src/puz/proprios.js e separa os das lições em src/fund/taticas.js.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { Chess } from 'chess.js'
import { temas, nota } from './temas.mjs'
const here = p => new URL(p, import.meta.url).pathname, uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
// Sair do xeque com o rei, ou retomar o que acabou de ser tomado, sem mais nada, não ensina.
const fugaSo = (f, m) => { const c = new Chess(f), M = m.split(' '), e = c.move(uci(M[0])), x = c.isCheck(), l = c.move(uci(M[1])); if (M.length > 5) return false; for (const u of M.slice(2)) c.move(uci(u)); return !c.isCheckmate() && (x && l.piece === 'k' && !l.captured && M.length < 4 || e.captured && l.to === e.to) }
const V = new Set(), L = []
for (const a of process.argv.slice(2)) for (const l of readFileSync(a, 'utf8').trim().split('\n').filter(Boolean)) { const o = JSON.parse(l), k = o.f.split(' ').slice(0, 2).join(); if (V.has(k + o.m)) continue; V.add(k + o.m); if (fugaSo(o.f, o.m)) continue; const T = temas(o.f, o.m); L.push({ f: o.f, m: o.m, t: T, r: nota(o.f, o.m, T, { raso: o.r }) }) }
const { TB } = await import('../src/tatbanco.js')
// O banco antigo não traz o erro do adversário: o lance "-" diz que a posição já é a do problema.
for (const [k, X] of Object.entries(TB)) X.forEach(([f, m]) => { const c = new Chess(f + ' 0 30'), M = m.split(' ').map(x => c.move(x).lan), n = Math.ceil(M.length / 2), T = [k === 'm3' && n > 3 ? 'm' + Math.min(5, n) : k, .../^m\d/.test(k) ? ['mate'] : [], f.split(' ')[0].replace(/[^nbrq]/gi, '').length <= 6 ? 'final' : 'meio', n === 1 ? 'curto' : n >= 3 ? 'longo' : 'medio']; L.push({ f: f + ' 0 30', m: '- ' + M.join(' '), t: T, r: Math.max(420, 540 + 300 * (n - 1) + (k === 'sac' ? 250 : k === 'quieto' ? 350 : 0) - (k === 'solta' ? 100 : 0)) }) })
L.sort((a, b) => a.r - b.r); mkdirSync(here('../src/puz'), { recursive: true })
writeFileSync(here('../src/puz/proprios.js'), '// Problemas gerados para o Capivarada e conferidos com a Stockfish 19: posição antes do erro | lances | dificuldade | temas\nexport const PROPRIOS = `' + L.map(p => `${p.f.split(' ').slice(0, 4).join(' ')} ${p.f.split(' ')[5]}|${p.m}|${p.r}|${p.t.join(' ')}`).join('\n') + '`\n')
// Lições: os mais fáceis de cada tema, com poucas peças.
const F = {}, usados = new Set(), n = f => f.split(' ')[0].replace(/[^a-z]/gi, '').length
const quer = { corredor: 4, m1: 22, m2: 14, garfo: 22, linha: 7, solta: 12, sac: 9, quieto: 6, cravada: 3, espeto: 3, descoberto: 3, defensor: 3, desvio: 3, atracao: 4, presa: 3 }
for (const [k, q] of Object.entries(quer).sort((a, b) => a[1] - b[1])) {
  const C = L.filter(p => p.m[0] !== '-' && p.t.includes(k) && (/^m\d/.test(k) || !p.t.includes('mate') || k === 'corredor') && !usados.has(p)).sort((a, b) => a.r + n(a.f) * 12 - b.r - n(b.f) * 12).slice(0, q)
  F[k] = C.map(p => { usados.add(p); const c = new Chess(p.f), M = p.m.split(' '); c.move(uci(M[0])); const f = c.fen(); return [f.split(' ').slice(0, 4).join(' ') + ' 0 1', M.slice(1).map(u => c.move(uci(u)).san).join(' ')] })
  if (F[k].length < q && TB[k]) for (const t of TB[k].slice(0, q - F[k].length)) F[k].push([t[0] + ' 0 1', t[1]])
}
writeFileSync(here('../src/fund/taticas.js'), '// Problemas das lições de Fundamentos, por tema. Gerado por tools/proprios.mjs.\nexport const FUNDTAT = ' + JSON.stringify(F) + '\n')
const c = {}; L.forEach(p => p.t.forEach(t => c[t] = (c[t] || 0) + 1)); console.log(L.length, c, 'dificuldade', L[0].r, L[L.length >> 1].r, L.at(-1).r); console.log(Object.fromEntries(Object.entries(F).map(([k, v]) => [k, v.length])))
