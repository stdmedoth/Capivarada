// Tarefas de tabuleiro das lições curtas. Cada peça de tela recebe (raiz, pergunta, fim(pontos, resposta), resposta anterior).
import { Board, Chess } from './board.js'
import { esc } from './render.js'
import { som } from './som.js'
import { CEGAS } from './cegas/tela.js'

const DIR = { R: [[1, 0], [-1, 0], [0, 1], [0, -1]], B: [[1, 1], [1, -1], [-1, 1], [-1, -1]], N: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]] }
DIR.Q = DIR.K = [...DIR.R, ...DIR.B]
const xy = c => [c.charCodeAt(0) - 97, +c[1] - 1], nome = (x, y) => 'abcdefgh'[x] + (y + 1)
/** Casas que a peça alcança em um lance, com barreiras e sem adversários. */
export function alcance(p, casa, muro = []) {
  const [x, y] = xy(casa), S = new Set(muro), O = []
  for (const [a, b] of DIR[p]) for (let i = 1; i < 8; i++) { const u = x + a * i, v = y + b * i; if (u < 0 || v < 0 || u > 7 || v > 7) break; const c = nome(u, v); if (S.has(c)) break; O.push(c); if (p === 'K' || p === 'N') break }
  return O
}
/** Menor número de lances para passar por todas as estrelas. Parar na casa é que conta. */
export function menor(q) {
  const alvo = (1 << q.alvos.length) - 1, vis = new Set([q.casa + 0]); let F = [[q.casa, 0]]
  for (let n = 1; n < 20 && F.length; n++) { const G = []; for (const [c, m] of F) for (const d of alcance(q.peca, c, q.muro)) { const i = q.alvos.indexOf(d), k = i < 0 ? m : m | 1 << i; if (k === alvo) return n; if (!vis.has(d + k)) { vis.add(d + k); G.push([d, k]) } } F = G }
  return 0
}
class Estrela {
  constructor(root, q, fim, ant) {
    Object.assign(this, { q, fim, casa: ant ? q.alvos.at(-1) : q.casa, falta: new Set(ant ? [] : q.alvos), n: 0, min: menor(q), feito: !!ant })
    root.innerHTML = '<div class="pb0 estrelas"></div><p class="turn" role="status"></p>'; this.t = root.querySelector('.turn'); this.el = root.firstChild; this.el.classList.add('board')
    this.el.addEventListener('click', e => { const s = e.target.closest('[data-sq]')?.dataset.sq; if (s) this.toca(s) })
    this.t.textContent = ant ? ant.msg || '' : `Dá para fazer em ${this.min} ${this.min === 1 ? 'lance' : 'lances'}.`; this.draw()
  }
  draw() {
    const L = this.feito ? [] : alcance(this.q.peca, this.casa, this.q.muro)
    this.el.innerHTML = [...'87654321'].flatMap(r => [...'abcdefgh'].map(c => c + r)).map((s, i) => `<button type="button" data-sq="${s}" class="sq ${(s.charCodeAt(0) + +s[1]) % 2 ? 'lt' : 'drk'} ${s === this.casa ? 'sel' : ''} ${L.includes(s) && !this.falta.has(s) ? 'dot' : ''}" aria-label="${s}${this.falta.has(s) ? ', estrela' : ''}">${s === this.casa ? `<svg viewBox="0 0 40 40"><use href="#w${this.q.peca.toLowerCase()}"/></svg>` : this.falta.has(s) ? '<svg viewBox="0 0 40 40" class="estr"><path d="M20 5l4.600 9.800 10.700 1.300-7.900 7.400 2.100 10.600L20 28.800l-9.500 5.300 2.100-10.600-7.900-7.400 10.700-1.300z"/></svg>' : this.q.muro.includes(s) ? '<svg viewBox="0 0 40 40"><use href="#wp"/></svg>' : ''}${i % 8 ? '' : `<i class="rk">${s[1]}</i>`}${i > 55 ? `<i class="fl">${s[0]}</i>` : ''}</button>`).join('')
  }
  toca(s) {
    if (this.feito || s === this.casa) return
    if (!alcance(this.q.peca, this.casa, this.q.muro).includes(s)) { this.t.textContent = 'Essa peça não chega lá em um lance.'; return }
    this.casa = s; this.n++; const pegou = this.falta.delete(s); som(pegou ? 'certo' : 'passo'); if (this.falta.size) { this.t.textContent = `${this.n} ${this.n === 1 ? 'lance' : 'lances'}. ${this.falta.size === 1 ? 'Falta uma estrela' : `Faltam ${this.falta.size} estrelas`}.`; return this.draw() }
    this.feito = true; this.draw(); const msg = this.n <= this.min ? 'Perfeito, no menor número de lances.' : `Feito em ${this.n}. Dá para fazer em ${this.min}.`; this.t.textContent = msg; this.fim(this.n <= this.min ? 1 : this.n <= this.min + 2 ? .85 : .5, { msg })
  }
}
class Lance {
  constructor(root, q, fim, ant) {
    Object.assign(this, { q, fim, err: 0 }); root.innerHTML = '<div class="pb0"></div><p class="turn" role="status"></p>'; this.t = root.querySelector('.turn')
    this.b = new Board(root.firstChild, { fen: ant?.fen || q.fen, flip: q.side === 'b', active: !ant, fim: !!ant, last: ant?.last, onMove: m => this.joga(m) })
    this.t.textContent = ant ? ant.msg || `A resposta era ${this.certo()}.` : `Vez das ${q.side === 'w' ? 'brancas' : 'pretas'}.`
  }
  certo() { const q = this.q; return q.aceita === '#' ? new Chess(q.fen).moves().find(m => m.endsWith('#')) : q.aceita[0] }
  joga(m) {
    const lim = s => s.replace(/[+#]$/, ''), q = this.q, ok = m.san.endsWith('#') || q.aceita !== '#' && q.aceita.some(a => lim(a) === lim(m.san))
    if (ok) { this.b.play(m.san); this.b.active = false; const msg = `${esc(m.san)}. ${this.err ? 'Agora sim.' : 'Isso.'}`; this.t.textContent = msg; return setTimeout(() => this.fim(this.err === 0 ? 1 : this.err === 1 ? .5 : 0, { msg, fen: this.b.chess.fen(), last: this.b.last }), 260) }
    const el = this.b.el; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); som('errado')
    if (++this.err >= 2) { this.b.hint = new Chess(q.fen).move(this.certo()).from; this.t.textContent = `${m.san} não. Mexa a peça destacada.` } else this.t.textContent = q.aceita === '#' ? `${m.san} não é mate. Tente outro.` : `${m.san} é possível, mas não faz o que foi pedido.`
    this.b.draw()
  }
}
export const TELA = { estrela: Estrela, lance: Lance, ...CEGAS }
