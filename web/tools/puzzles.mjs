// Separa os problemas do Lichess (CC0) para o app: 130 mil, por dificuldade e com os nossos temas.
//   curl -fsSL https://database.lichess.org/lichess_db_puzzle.csv.zst | zstd -dc | node web/tools/puzzles.mjs PASTA [quantos]
import { createInterface } from 'node:readline'
import { mkdirSync, writeFileSync } from 'node:fs'
const pasta = process.argv[2], ALVO = +(process.argv[3] || 130000), F = 100; if (!pasta) throw new Error('falta a pasta')
// Nome no Lichess -> nome no app. O resto não vira tema.
const DE = { mate: 'mate', mateIn1: 'm1', mateIn2: 'm2', mateIn3: 'm3', mateIn4: 'm4', mateIn5: 'm5', backRankMate: 'corredor', smotheredMate: 'sufocado', fork: 'garfo', pin: 'cravada', skewer: 'espeto', discoveredAttack: 'descoberto', discoveredCheck: 'descoberto', doubleCheck: 'duplo', sacrifice: 'sac', deflection: 'desvio', attraction: 'atracao', capturingDefender: 'defensor', trappedPiece: 'presa', hangingPiece: 'solta', quietMove: 'quieto', promotion: 'promocao', underPromotion: 'promocao', defensiveMove: 'defesa', equality: 'defesa', opening: 'abertura', middlegame: 'meio', endgame: 'final', oneMove: 'curto', short: 'medio', long: 'longo', veryLong: 'longo' }
// Quanto cada faixa pesa: mais problemas onde está a maior parte dos jogadores.
const peso = k => k < 600 ? .5 : k < 900 ? 1.1 : k < 1900 ? 1.35 : k < 2300 ? .9 : k < 2700 ? .45 : .2
const faixas = {}; let soma = 0; for (let k = 400; k <= 2900; k += F) { faixas[k] = { L: [], raros: [], n: 0, r: 0 }; soma += peso(k) }
const RARO = new Set(['sufocado', 'duplo', 'defensor', 'presa', 'corredor', 'espeto', 'promocao', 'atracao', 'desvio'])
// Sorteio sempre igual, para a mesma entrada dar o mesmo pacote.
let s = 20261224; const acaso = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
/** Guarda uma amostra de tamanho fixo sem conhecer o total. */
const amostra = (L, n, max, x) => { if (L.length < max) L.push(x); else { const i = Math.floor(acaso() * n); if (i < max) L[i] = x } }
let lidos = 0
for await (const l of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  const c = l.split(','); if (c[0] === 'PuzzleId' || c.length < 8) continue; lidos++
  const [id, fen, lances, rating, desvio, gosto, vezes, temas] = c, r = +rating
  if (!(r >= 350) || +desvio > 90 || +gosto < 85 || +vezes < 400) continue
  const k = Math.min(2900, Math.max(400, Math.round(r / F) * F)), T = [...new Set(temas.split(' ').map(t => Object.hasOwn(DE, t) ? DE[t] : '').filter(Boolean))], p = fen.split(' ')
  const x = `${p.slice(0, 4).join(' ')} ${p[5]}|${lances}|${r}|${T.join(' ')}|${id}`, f = faixas[k], max = Math.round(ALVO * peso(k) / soma)
  // Um quarto do espaço fica para temas raros, para o treino por tema não secar.
  if (T.some(t => RARO.has(t))) amostra(f.raros, ++f.r, Math.round(max * .25), x); else amostra(f.L, ++f.n, Math.round(max * .75), x)
}
mkdirSync(pasta, { recursive: true }); const IDX = { faixas: {}, total: 0, temas: {} }
for (const [k, f] of Object.entries(faixas)) {
  const L = [...f.L, ...f.raros]; if (!L.length) continue
  writeFileSync(`${pasta}/${k}.txt`, L.join('\n') + '\n'); IDX.faixas[k] = L.length; IDX.total += L.length
  for (const x of L) for (const t of x.split('|')[3].split(' ')) if (t) IDX.temas[t] = (IDX.temas[t] || 0) + 1
}
if (IDX.total < Math.min(1000, ALVO / 2)) throw new Error(`só ${IDX.total} problemas de ${lidos} linhas: o formato do arquivo mudou?`)
writeFileSync(`${pasta}/indice.json`, JSON.stringify(IDX)); console.log(`${lidos} lidos, ${IDX.total} guardados`, IDX)
