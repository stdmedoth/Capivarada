// Junta catalogo.txt, as linhas conferidas (linhas.json) e os nomes do acervo em src/aber/dados.js e src/aber/eco.js.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { Chess } from 'chess.js'
import { traduz } from './nomes.mjs'
import { marca } from '../src/aber/marca.js'
const here = p => new URL(p, import.meta.url).pathname; mkdirSync(here('../src/aber'), { recursive: true })
if (process.argv[2]) writeFileSync(here('linhas.json'), JSON.stringify(Object.assign({}, ...process.argv.slice(2).map(f => JSON.parse(readFileSync(f, 'utf8'))))).replace(/\},"/g, '},\n"'))
const L = JSON.parse(readFileSync(here('linhas.json'), 'utf8')), O = []; let grupo = '', faltam = 0, nl = 0, nx = 0
for (const l of readFileSync(here('catalogo.txt'), 'utf8').split('\n')) {
  if (l.startsWith('## ')) grupo = l.slice(3); if (!l || l[0] === '#') continue
  const [k, nome, lado, niv, base, ideia, plano] = l.split(' | '), x = L[k]; if (!x?.l?.length) { faltam++; console.log('sem linhas:', k); if (!x) continue }
  const c = new Chess(); base.split(' ').forEach(m => c.move(m)); const vistos = {}
  // Nomes iguais ganham o lance que os distingue.
  // O que já está no título da abertura não se repete no nome da linha.
  const pal = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]{4,}/g)?.filter(w => !/^(defesa|variante|ataque|gambito|abertura|sistema|linha|contra)$/.test(w)) || [], tit = new Set(pal(nome)), enxuga = n => { const P = n.split(', ').filter(p => { const w = pal(p); return !w.length || !w.every(y => tit.has(y)) }); return P.join(', ') || (n ? 'Linha principal' : '') }
  const ls = x.l.map(([n0, m]) => { const n = enxuga(n0); const M = m.split(' '), nb = base.split(' ').length, i = M.findIndex((_, j) => j >= nb && (j % 2 ? 'b' : 'w') !== lado), lance = `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${M[i]}`; return [n || `Contra ${lance}`, m] })
  ls.forEach(([n]) => vistos[n] = (vistos[n] || 0) + 1)
  const fim = ls.map(([n, m], i) => { if (vistos[n] < 2) return [n, m]; const M = m.split(' '), out = ls.filter((y, j) => j !== i && y[0] === n).map(y => y[1].split(' ')), d = Math.max(...out.map(o => { let q = 0; while (o[q] === M[q]) q++; return q })), t = Math.min(d, M.length - 1); return [`${n}, ${Math.floor(t / 2) + 1}${t % 2 ? '…' : '.'} ${M[t]}`, m] })
  // A linha principal abre a lista: é ela que o gratuito mostra.
  fim.sort((a, b) => /^Linha principal/.test(b[0]) - /^Linha principal/.test(a[0]));
  nl += fim.length; nx += x.x.length
  O.push([k, nome, lado, +niv, base, ideia, plano, grupo, marca(c.fen()), fim, x.x])
}
writeFileSync(here('../src/aber/dados.js'), `// Gerado por aberturas/fecha.mjs. [chave, nome, lado, nível, lances, ideia, plano, grupo, marca da posição, linhas, linhas matadoras]\nexport const DADOS = [\n${O.map(o => JSON.stringify(o)).join(',\n')}\n]\n`)
const nomes = [], idx = new Map(), E = {}
for (const x of 'abcde') for (const l of readFileSync(here(`eco/${x}.tsv`), 'utf8').trim().split('\n').slice(1)) { const [eco, n, p] = l.split('\t'), c = new Chess(); p.replace(/\d+\.+/g, ' ').trim().split(/\s+/).forEach(m => c.move(m)); const t = eco + ' ' + traduz(n); if (!idx.has(t)) { idx.set(t, nomes.length); nomes.push(t) } E[marca(c.fen())] = idx.get(t) }
writeFileSync(here('../src/aber/eco.js'), `// Nomes de aberturas por posição. Gerado por aberturas/fecha.mjs a partir de lichess-org/chess-openings (CC0).\nexport const NOMES = ${JSON.stringify(nomes)}\nexport const POS = ${JSON.stringify(Object.entries(E).map(([a, b]) => a + b.toString(36)).join(' '))}\n`)
console.log(`${O.length} aberturas, ${nl} linhas, ${nx} matadoras, faltam ${faltam}; ${nomes.length} nomes em ${Object.keys(E).length} posições`); void existsSync
