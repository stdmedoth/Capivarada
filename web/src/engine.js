// Stockfish 19 (versão leve) rodando no próprio aparelho, em um Worker.
import { N } from './store.js'
let w, booting, lines = [], tail = Promise.resolve()
const until = (word, ms = 20000) => new Promise((ok, no) => {
  const got = [], t = setTimeout(() => { off(); no(new Error('A engine não respondeu.')) }, ms)
  const f = l => { got.push(l); if (l.startsWith(word)) { off(); ok(got) } }, off = () => { clearTimeout(t); lines = lines.filter(x => x !== f) }
  lines.push(f)
})
function boot() {
  return booting ??= (async () => {
    const js = new TextDecoder().decode(Uint8Array.from(atob(N.asset('engine.js')), c => c.charCodeAt(0))), wasm = N.asset('engine.wasm')
    // O código da engine busca o .wasm pela rede; aqui ele já vem junto. São 2 MB: quem decodifica é o Worker, para a tela não travar.
    const pre = 'let __w;const __q=[];self.fetch=()=>new Promise(r=>{const f=()=>r(new Response(__w,{headers:{"content-type":"application/wasm"}}));__w?f():__q.push(f)});self.addEventListener("message",e=>{if(e.data&&e.data.__wasm){const s=atob(e.data.__wasm),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);__w=u.buffer;__q.forEach(f=>f());e.stopImmediatePropagation()}});\n'
    w = new Worker(URL.createObjectURL(new Blob([pre, js], { type: 'text/javascript' })))
    const dead = new Promise((_, no) => { w.onerror = e => no(new Error('A engine não abriu neste aparelho. Atualize o Android System WebView. ' + (e.message || ''))) })
    w.onmessage = e => { if (typeof e.data === 'string') for (const f of [...lines]) f(e.data.trim()) }
    w.postMessage({ __wasm: wasm })
    const u = until('uciok'); w.postMessage('uci'); await Promise.race([u, dead])
    w.postMessage('setoption name UCI_ShowWDL value true'); w.postMessage('setoption name Hash value 32')
    const r = until('readyok'); w.postMessage('isready'); await Promise.race([r, dead])
  })().catch(e => { booting = null; w?.terminate(); throw e })
}
/** Se o Android derrubar a engine para liberar memória, ela é aberta de novo e o pedido é refeito uma vez. */
const morre = () => { booting = null; lines = []; try { w?.terminate() } catch { /* já se foi */ } w = null }
const run = fn => { const p = tail.then(boot).then(fn).catch(e => { console.warn(e); morre(); return boot().then(fn) }); tail = p.catch(() => {}); return p }

const le = (l) => { const w3 = / wdl (\d+) (\d+) (\d+)/.exec(l)?.slice(1).map(Number) || [0, 1000, 0], s = /score (cp|mate) (-?\d+)/.exec(l), pv = (/ pv (.*)/.exec(l)?.[1] || '').split(' ').filter(Boolean); return { win: w3[0] / 1000, draw: w3[1] / 1000, loss: w3[2] / 1000, x: (w3[0] + w3[1] / 2) / 1000, mate: s?.[1] === 'mate' ? +s[2] : null, cp: s?.[1] === 'cp' ? +s[2] : null, best: pv[0], pv, prof: +(/ depth (\d+)/.exec(l)?.[1] || 0) } }
/** Avalia do ponto de vista de quem joga: x é a pontuação esperada (0 a 1), win/loss são probabilidades. */
/** fen pode trazer " moves e2e4 ..." depois, para a engine enxergar repetições. */
export const evaluate = (fen, ms = 400) => run(async () => {
  w.postMessage('position fen ' + fen)
  const p = until('bestmove', ms + 15000); w.postMessage('go movetime ' + ms)
  const o = await p, i = o.filter(l => / score .* wdl /.test(l)).at(-1) || ''
  return { ...le(i), best: o.at(-1).split(' ')[1] }
})
/** As n melhores continuações. lim: "movetime 300" ou "nodes 20000". */
/** vale: se devolver falso, o pedido sai da fila sem calcular. desiste() interrompe o que já começou, sem tocar no cálculo de mais ninguém. */
let podeParar = false
export const desiste = () => { if (podeParar) w?.postMessage('stop') }
export const variasLinhas = (fen, n = 3, lim = 'movetime 350', vale) => run(async () => {
  if (vale && !vale()) return []
  w.postMessage('setoption name MultiPV value ' + n); w.postMessage('position fen ' + fen)
  const p = until('bestmove', 25000); w.postMessage('go ' + lim); podeParar = !!vale
  // A engine manda a lista em blocos (1, 2, 3). Ao ser cortada, o último bloco pode misturar rodadas e repetir um lance: vale o último bloco completo e sem repetição.
  try {
    const B = []; for (const l of await p) { const k = +/ multipv (\d+) .*score .* wdl .* pv /.exec(l)?.[1]; if (!k || /bound/.test(l)) continue; if (k === 1) B.push([]); if (B.length && B.at(-1).length === k - 1) B.at(-1).push(le(l)) }
    const L = B.filter(b => new Set(b.map(e => e.best)).size === b.length).reverse(), max = Math.max(0, ...L.map(b => b.length)); return L.find(b => b.length === max) || []
  } finally { podeParar = false; w?.postMessage('setoption name MultiPV value 1') }
})
export const pronta = () => run(async () => true)
/** Abre a engine com a tela parada, antes de alguém precisar dela. */
export const aquece = (ms = 700) => { if (!booting) setTimeout(() => (window.requestIdleCallback || setTimeout)(() => pronta().catch(() => 0)), ms) }
/** Lance do adversário com força limitada (elo) para o jogo livre. */
export const weakMove = (fen, elo) => run(async () => {
  w.postMessage('setoption name UCI_LimitStrength value true'); w.postMessage('setoption name UCI_Elo value ' + elo); w.postMessage('position fen ' + fen)
  const p = until('bestmove'); w.postMessage('go movetime 350')
  const o = await p; w.postMessage('setoption name UCI_LimitStrength value false')
  return o.at(-1).split(' ')[1]
})
