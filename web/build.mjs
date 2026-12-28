// Junta as telas em um único arquivo: app/src/main/assets/index.html
import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs'
import './contexto.mjs'
const here = p => new URL(p, import.meta.url).pathname

const r = await build({
  entryPoints: [here('src/main.js')], bundle: true, minify: true, write: false, outdir: 'out', format: 'iife', target: 'chrome100', charset: 'utf8', legalComments: 'none',
  loader: { '.woff2': 'dataurl' },
})
const js = r.outputFiles.find(f => f.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script'), css = r.outputFiles.find(f => f.path.endsWith('.css')).text
const pieces = readFileSync(here('node_modules/cm-chessboard/assets/pieces/standard.svg'), 'utf8').replace(/^[\s\S]*?<svg/, '<svg').replace('<svg', '<svg style="display:none"')
const monta = (cab = '', antes = '', csp = '') => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; worker-src blob:${csp}">${cab}
<title>Capivarada</title><style>${css}</style></head><body>${pieces}
<div id="app"></div><div id="layer"></div><div id="toast" role="status"></div><input type="file" id="file" hidden>
${antes}<script>${js}</script></body></html>`
const html = monta()
// O site, publicado pelo GitHub Pages: a apresentação em site/index.html e a página que os convites abrem em site/convite/
const nomes = await build({ stdin: { contents: "import { COURSES } from './src/content.js'; globalThis.TITULOS = Object.fromEntries(COURSES.map(([k, c]) => [k, c.title]))", resolveDir: here('.') }, bundle: true, write: false, format: 'iife', logLevel: 'silent', loader: { '.woff2': 'dataurl' } })
globalThis.window ??= { Native: {} }; (0, eval)(nomes.outputFiles[0].text)
const p = await build({ entryPoints: [here('site/convite.js')], bundle: true, minify: true, write: false, outdir: 'out', format: 'iife', target: 'chrome90', charset: 'utf8', loader: { '.woff2': 'dataurl', '.svg': 'text' }, define: { TITULOS: JSON.stringify(globalThis.TITULOS) } })
const pj = p.outputFiles.find(f => f.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script'), pc = p.outputFiles.find(f => f.path.endsWith('.css')).text
mkdirSync(here('../site/convite'), { recursive: true })
writeFileSync(here('../site/convite/index.html'), readFileSync(here('site/convite.html'), 'utf8').replace('/*CSS*/', () => pc).replace('/*JS*/', () => pj))
const el = await build({ stdin: { contents: "import { boneco, QUEM } from './src/elenco.js'; import { ROBOS } from './src/humano.js'; globalThis.ELENCO = { boneco, QUEM, ROBOS }", resolveDir: here('.') }, bundle: true, write: false, format: 'iife', logLevel: 'silent' }); (0, eval)(el.outputFiles[0].text)
const { boneco, QUEM, ROBOS } = globalThis.ELENCO, i = await build({ entryPoints: [here('site/inicio.js')], bundle: true, minify: true, write: false, outdir: 'out', format: 'iife', target: 'chrome90', charset: 'utf8', loader: { '.woff2': 'dataurl' } })
const ij = i.outputFiles.find(f => f.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script'), ic = i.outputFiles.find(f => f.path.endsWith('.css')).text
writeFileSync(here('../site/index.html'), readFileSync(here('site/inicio.html'), 'utf8').replace('/*CSS*/', () => ic).replace('/*JS*/', () => ij).replace('<!--PECAS-->', () => pieces).replace('<!--CAPI-->', () => boneco('capi', { h: 'pensa' })).replace('<!--CAPI2-->', () => boneco('capi', { h: 'feliz', n: 7 }))
  .replace('<!--ROBOS-->', () => Object.entries(ROBOS).sort((a, b) => a[1][0] - b[1][0]).map(([k, r]) => `<li>${boneco(k, { cab: true })}${QUEM[k][0].replace('Professor ', '')}<small>${r[0]}</small></li>`).join('')))
mkdirSync(here('../site/fotos'), { recursive: true }); for (const f of readdirSync(here('site/fotos'))) copyFileSync(here('site/fotos/' + f), here('../site/fotos/' + f))
for (const x of ['privacidade', 'excluir-conta']) { mkdirSync(here('../site/' + x), { recursive: true }); writeFileSync(here(`../site/${x}/index.html`), readFileSync(here(`site/${x}.html`), 'utf8').replace('/*CSS*/', () => pc)) }
mkdirSync(here('../app/src/main/assets'), { recursive: true })
writeFileSync(here('../app/src/main/assets/index.html'), html)
for (const x of ['js', 'wasm']) copyFileSync(here(`node_modules/stockfish/bin/stockfish-19-lite-single.${x}`), here(`../app/src/main/assets/engine.${x}`))
console.log('index.html', (html.length / 1e6).toFixed(2), 'MB')

// node build.mjs --navegador: um arquivo só, que abre no navegador com a engine dentro. Serve para testar sem celular.
if (process.argv.includes('--navegador')) {
  const b = x => readFileSync(here(`node_modules/stockfish/bin/stockfish-19-lite-single.${x}`)).toString('base64')
  const arq = `<script>window.__ARQ={"engine.js":"${b('js')}","engine.wasm":"${b('wasm')}"}</script><script>${readFileSync(here('navegador.js'), 'utf8')}</script>`
  writeFileSync(here('capivarada-navegador.html'), monta('<meta name="claude:search" content="Capivarada, app de xadrez em português: aberturas com cada lance explicado, fundamentos, finais, puzzles, robôs, dois jogadores e análise de partidas com a Stockfish. Prévia do app Android para jogar no navegador, com a mascote capivara.">', arq, '; connect-src https://api.chess.com https://lichess.org'))
}
