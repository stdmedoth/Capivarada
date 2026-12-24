// Uma partida inteira na tela: relógio, capturas, desistência, empate e o resultado sobre o tabuleiro.
import { Board, Chess, START, lineText } from './board.js'
import { esc } from './render.js'
import { som } from './som.js'
const V = { p: 1, n: 3, b: 3, r: 5, q: 9 }, tempo = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return ms < 1e4 ? (ms / 1000).toFixed(1).replace('.', ',') : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
/** Por que a partida acabou, ou null. */
export function fim(c) { if (c.isCheckmate()) return { r: c.turn() === 'w' ? 'b' : 'w', m: 'mate' }; if (c.isStalemate()) return { r: '=', m: 'afogamento' }; if (c.isInsufficientMaterial()) return { r: '=', m: 'material' }; if (c.isThreefoldRepetition()) return { r: '=', m: 'repetição' }; if (c.isDrawByFiftyMoves()) return { r: '=', m: '50 lances' }; return null }
export const temMate = (c, cor) => { const P = c.board().flat().filter(p => p?.color === cor && p.type !== 'k'); return P.some(p => 'pqr'.includes(p.type)) || P.length > 1 }

export class Partida {
  /** o: { eu: 'w'|'b'|'*', nomes: {w, b}, caras: {w, b}, relogio: [ms, acréscimo] ou null, fen, lances, aoJogar(m, partida), aoFim(res, partida), botoes(partida), rodape } */
  constructor(root, o) {
    Object.assign(this, { root, relogio: null, fen: START, lances: [], ...o }); this.c = new Chess(this.fen); this.H = []; this.v = null
    const lado = this.flip = this.eu === 'b'; this.acabou = null; this.t = this.relogio ? { w: this.relogio[0], b: this.relogio[0] } : null; this.anda = 0
    const faixa = q => `<div class="faixa" data-lado="${q}"><span class="rostinho">${this.caras?.[q] || ''}</span><span class="qm"><b>${esc(this.nomes[q])}</b><small></small></span>${this.t ? '<time></time>' : ''}</div>`
    root.innerHTML = `${faixa(lado ? 'w' : 'b')}<div class="mesaP"><div class="pb0"></div><div class="fimP" hidden></div></div>${faixa(lado ? 'b' : 'w')}<p class="moves lnc" data-lnc></p><div class="palcoM"></div><div class="acoesP"></div>`
    this.$ = s => root.querySelector(s)
    this.b = new Board(this.$('.pb0'), { fen: this.fen, flip: lado, active: false, blind: !!o.cegas, onMove: m => this.jogo(m) })
    root.addEventListener('click', e => { const x = e.target.closest('[data-j]'); if (x) this.ir(+x.dataset.j); const y = e.target.closest('[data-pa]'); if (y) this[y.dataset.pa]?.(y.dataset.v) })
    for (const s of this.lances) { const m = this.c.move(s); this.H.push(m); this.b.chess.move(s); this.b.last = [m.from, m.to] }
    this.b.draw(); this.pinta(); if (this.t) this.tic = setInterval(() => this.bate(), 100)
  }
  get vez() { return this.c.turn() }
  get minha() { return !this.acabou && (this.eu === '*' || this.eu === this.vez) }
  get san() { return this.H.map(m => m.san) }
  get vivo() { return this.root.isConnected }
  relogioDe(q) { return this.t[q] - (this.anda && this.vez === q && !this.acabou ? Date.now() - this.anda : 0) }
  bate() {
    if (!this.vivo) return clearInterval(this.tic); if (this.acabou) return
    for (const q of 'wb') { const e = this.root.querySelector(`[data-lado=${q}] time`), ms = this.relogioDe(q); e.textContent = tempo(ms); e.className = `${this.anda && this.vez === q ? 'corre' : ''} ${ms < 2e4 ? 'pouco' : ''}` }
    if (this.anda && this.relogioDe(this.vez) <= 0 && !this.semBandeira) { const q = this.vez, o = q === 'w' ? 'b' : 'w'; this.t[q] = 0; this.termina({ r: temMate(this.c, o) ? o : '=', m: 'tempo' }) }
  }
  pinta() {
    const ini = {}, tem = { w: {}, b: {} }; for (const p of this.c.board().flat()) if (p) tem[p.color][p.type] = (tem[p.color][p.type] || 0) + 1
    const S = { w: '', b: '' }, val = { w: 0, b: 0 }; for (const t of 'qrbnp') { const n = { w: tem.w[t] || 0, b: tem.b[t] || 0 }; val.w += n.w * V[t]; val.b += n.b * V[t]; const d = n.w - n.b; if (d) S[d > 0 ? 'w' : 'b'] += `<svg viewBox="0 0 40 40"><use href="#${d > 0 ? 'b' : 'w'}${t}"/></svg>`.repeat(Math.abs(d)) }
    for (const q of 'wb') { const e = this.root.querySelector(`[data-lado=${q}]`), d = val[q] - val[q === 'w' ? 'b' : 'w']; e.querySelector('small').innerHTML = S[q] + (d > 0 ? `<i>+${d}</i>` : ''); e.classList.toggle('vez', !this.acabou && this.vez === q) }
    const at = this.v ?? this.H.length; this.$('[data-lnc]').innerHTML = this.H.map((m, i) => `${i % 2 ? '' : `<span>${i / 2 + 1}.</span>`}<button data-j="${i + 1}" class="${i + 1 === at ? 'on' : ''}">${m.san}</button>`).join(' ') || '&nbsp;'; const L = this.$('[data-lnc]'); L.scrollTop = L.scrollHeight; L.scrollLeft = this.v == null ? L.scrollWidth : Math.max(0, (L.querySelector('.on')?.offsetLeft || 0) - L.clientWidth / 2)
    this.b.active = this.minha && this.v == null; this.$('.acoesP').innerHTML = this.acabou ? '' : this.botoes?.(this) || ''; void ini; if (this.t) this.bate()
  }
  /** Mostra a posição depois de n lances, sem mexer na partida. */
  ir(n) { const L = this.H.length; this.v = n >= L ? null : Math.max(0, n); const c = new Chess(this.fen); let m; this.H.slice(0, this.v ?? L).forEach(x => m = c.move(x.san)); this.b.set(c.fen()); if (this.v == null) { this.b.chess = new Chess(this.fen); this.H.forEach(x => this.b.chess.move(x.san)) } this.b.last = m ? [m.from, m.to] : null; this.b.draw(); this.pinta() }
  /** Aplica um lance de qualquer um. Devolve falso se for ilegal. */
  aplica(l) {
    let m; try { m = this.c.move(typeof l === 'string' && /^[a-h][1-8][a-h][1-8]/.test(l) ? { from: l.slice(0, 2), to: l.slice(2, 4), promotion: l[4] } : l) } catch { return false }
    if (this.t) { const q = m.color; if (this.anda) this.t[q] = this.t[q] - (Date.now() - this.anda) + this.relogio[1]; this.anda = Date.now() }
    this.H.push(m); if (this.v != null) this.ir(this.H.length); else this.b.play(m.san); som('passo'); const f = fim(this.c); this.pinta(); if (f) this.termina(f); return m
  }
  jogo(m) { if (!this.minha || this.v != null) return; const x = this.aplica({ from: m.from, to: m.to, promotion: m.promotion }); if (x) this.aoJogar?.(x, this) }
  volta(n) { while (n-- && this.H.length) { this.H.pop(); this.c.undo() } this.v = null; this.ir(this.H.length) }
  termina(f) { if (this.acabou) return; if (this.t && this.anda) this.t[this.vez] = Math.max(0, this.relogioDe(this.vez)); this.acabou = f; clearInterval(this.tic); this.b.active = false; this.pinta(); if (this.t) for (const q of 'wb') this.root.querySelector(`[data-lado=${q}] time`).textContent = tempo(this.t[q]); this.aoFim?.(f, this) }
  /** Resultado por cima do tabuleiro. */
  cartela(html) { const e = this.$('.fimP'); e.innerHTML = html; e.hidden = false }
  fechaCartela() { this.$('.fimP').hidden = true }
  para() { clearInterval(this.tic); this.palco?.para(); this.morta = true }
  get texto() { return lineText(this.fen, this.san) }
}
