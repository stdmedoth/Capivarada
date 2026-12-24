// Lê contexto/*.txt, confere e gera src/contexto.js. Cada linha precisa achar a sua pergunta.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { Chess } from 'chess.js'
const here = p => new URL(p, import.meta.url).pathname, OUT = {}
const erro = m => { throw new Error('contexto: ' + m) }
/** Escreve "Kd6 Pd4 / Kd8 w" como posição. */
function pos(s) {
  if (s[0] === '@') { const c = new Chess(); for (const m of s.slice(1).trim().split(/\s+/).filter(Boolean)) c.move(m); return c.fen().split(' ').slice(0, 4).join(' ') + ' 0 1' }
  const m = /^(.*?)\s*\/\s*(.*?)\s*([wb-])$/.exec(s) || erro('tabuleiro ' + s), B = {}
  for (const [L, w] of [[m[1], 1], [m[2], 0]]) for (const p of L.split(/\s+/).filter(Boolean)) { const x = /^([KQRBNP])([a-h][1-8])$/.exec(p) || erro('peça ' + p + ' em ' + s); if (B[x[2]]) erro('casa repetida ' + s); B[x[2]] = w ? x[1] : x[1].toLowerCase() }
  let f = ''; for (let r = 8; r; r--) { let v = 0; for (const c of 'abcdefgh') { const p = B[c + r]; if (p) { f += (v || '') + p; v = 0 } else v++ } f += (v || '') + (r > 1 ? '/' : '') }
  const fen = `${f} ${m[3] === 'b' ? 'b' : 'w'} - - 0 1`
  if (m[3] !== '-' && !/^P\w\d \//.test(s)) { const o = new Chess(fen.replace(/ [wb] /, m[3] === 'w' ? ' b ' : ' w '), { skipValidation: true }); if (o.inCheck()) erro('o lado que não joga está em xeque: ' + s) }
  return fen + (m[3] === '-' ? ' -' : '')
}
for (const arq of readdirSync(here('contexto')).filter(x => x.endsWith('.txt')).sort()) {
  let k; for (const l of readFileSync(here('contexto/' + arq), 'utf8').split('\n')) {
    if (!l.trim()) continue; if (l.startsWith('## ')) { k = l.slice(3).trim(); OUT[k] ??= {}; continue }
    const [t, b = '', c = ''] = l.split(/\s*\|\|\s*/).map(x => x.trim()), o = OUT[k][t] ??= {}
    if (arq === 'teoria.txt') o.d = b === '=' ? b : pos(b); else { if (b) o.d = pos(b); if (c) o.f = c }
    if (!Object.keys(o).length) erro('linha vazia: ' + l)
  }
}
writeFileSync(here('src/contexto.js'), '// Gerado por contexto.mjs a partir de contexto/*.txt. Não edite aqui.\nexport const CONTEXTO = ' + JSON.stringify(OUT) + '\n')
