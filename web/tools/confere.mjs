// Confere os Fundamentos: posições legais, lances aceitos, mates que existem e estrelas alcançáveis.
// Com STOCKFISH definido, confere também se os lances aceitos não estragam a posição.
import { build } from 'esbuild'
import { Chess } from 'chess.js'
import { writeFileSync, unlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const here = p => new URL(p, import.meta.url).pathname
const r = await build({ stdin: { contents: "export * from './src/fund/curso.js'; export { menor } from './src/widgets.js'", resolveDir: here('..') }, bundle: true, write: false, format: 'esm', logLevel: 'error', plugins: [{ name: 'semTela', setup(b) { b.onResolve({ filter: /^dompurify$/ }, () => ({ path: 'x', namespace: 'x' })); b.onLoad({ filter: /.*/, namespace: 'x' }, () => ({ contents: 'export default { addHook() {}, sanitize: s => s }' })) } }] })
globalThis.window ??= { Native: {} }; globalThis.document ??= { addEventListener() {} }; globalThis.innerWidth ??= 400; globalThis.innerHeight ??= 800; globalThis.addEventListener ??= () => {}; globalThis.matchMedia ??= () => ({ matches: false })
const tmp = join(tmpdir(), `confere-${process.pid}.mjs`); writeFileSync(tmp, r.outputFiles[0].contents)
const { FUNDAMENTOS: F, menor, N_LICOES } = await import(tmp); unlinkSync(tmp)
let sf; if (process.env.STOCKFISH) sf = new (await import('../aberturas/uci.mjs')).SF()
let e = 0; const erro = (l, m) => { e++; console.log(`✗ ${l.title}: ${m}`) }
for (const u of F.units) for (const l of u.lessons) {
  if (l.body.auto) continue
  if (!l.body.practice.length && !l.body.quiz.length) erro(l, 'sem tarefa')
  for (const s of l.body.sections) if (s.text.length < 40) erro(l, 'texto curto em ' + s.title)
  for (const q of [...l.body.quiz, ...l.body.practice]) try {
    if (q.type === 'choice' && new Set(q.options).size < 3) erro(l, 'opções repetidas')
    if (q.type === 'estrela' && !menor(q)) erro(l, 'estrela sem caminho ' + q.fen)
    if (q.type === 'chess') { const c = new Chess(q.fen); q.moves.forEach(m => c.move(m)) }
    if (q.type === 'lance') {
      const c = new Chess(q.fen), M = c.moves()
      const o = new Chess(q.fen.replace(/ ([wb]) /, (_, x) => x === 'w' ? ' b ' : ' w '), { skipValidation: true }); if (o.inCheck()) { erro(l, 'o lado que não joga está em xeque: ' + q.fen); continue }
      if (q.aceita === '#') { const n = M.filter(m => m.endsWith('#')); if (!n.length) erro(l, 'não há mate em ' + q.fen); continue }
      for (const a of q.aceita) { const m = M.find(m => m.replace(/[+#]$/, '') === a.replace(/[+#]$/, '')); if (!m) { erro(l, `lance ${a} não existe em ${q.fen}`); continue } if (m !== a) console.log(`  aviso ${l.title}: ${a} é ${m}`); const d = new Chess(q.fen); d.move(m); if (d.isStalemate()) erro(l, a + ' afoga')
        if (sf && !d.isGameOver()) { const [x] = await sf.go(q.fen, 'nodes 80000', 1), [y] = await sf.go(d.fen(), 'nodes 80000', 1); if (x.v + y.v > 150) console.log(`  ? ${l.title}: ${m} perde ${x.v + y.v} (melhor ${x.uci}) ${q.fen}`) } }
    }
  } catch (x) { erro(l, x.message + ' ' + JSON.stringify(q).slice(0, 160)) }
}
console.log(`${N_LICOES} lições em ${F.units.length} unidades, ${e} erros`); sf?.quit(); process.exit(e ? 1 : 0)
