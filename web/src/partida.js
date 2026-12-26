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
    const seta = (k, l, d) => `<button class="setaP" data-anda="${k}" aria-label="${l}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></button>`
    root.innerHTML = `${faixa(lado ? 'w' : 'b')}<div class="mesaP"><div class="pb0"></div><div class="fimP" hidden></div></div>${faixa(lado ? 'b' : 'w')}<div class="navP">${seta('ant', 'Lance anterior', 'M15 5l-7 7 7 7')}<p class="moves lnc" data-lnc></p>${seta('pro', 'Próximo lance', 'M9 5l7 7-7 7')}${seta('fim', 'Voltar ao lance atual', 'M17 5v14M6 6l7 6-7 6')}</div>${this.cego ? '<p class="cegoL" role="status"></p>' : ''}<div class="palcoM"></div><div class="acoesP"></div>`
    this.$ = s => root.querySelector(s)
    this.b = new Board(this.$('.pb0'), { fen: this.fen, flip: lado, active: false, blind: o.cego === 'total', disco: o.cego === 'disco', onRuim: (de, q) => this.cego === 'total' && this.recado(de ? `De ${de} para ${q} não dá.` : `Você não tem peça em ${q}.`), onMove: m => this.jogo(m), onPre: () => this.aoPre?.() })
    root.addEventListener('click', e => { const x = e.target.closest('[data-j]'); if (x) this.ir(+x.dataset.j); const y = e.target.closest('[data-pa]'); if (y) this[y.dataset.pa]?.(y.dataset.v) })
    // Segurar a seta continua andando. Com o tabuleiro no passado, um toque nele volta para o lance atual.
    const solta = () => clearInterval(this.seg); let correu = false
    root.addEventListener('pointerdown', e => { const x = e.target.closest('[data-anda]'); correu = false; solta(); if (!x || x.dataset.anda === 'fim') return; const t0 = Date.now(); this.seg = setInterval(() => { if (!this.vivo || x.disabled) return solta(); if (Date.now() - t0 > 420) { correu = true; this.anda1(x.dataset.anda) } }, 140) })
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) root.addEventListener(t, solta)
    root.addEventListener('click', e => { const x = e.target.closest('[data-anda]'); if (x) { if (!correu) this.anda1(x.dataset.anda); correu = false } else if (this.v != null && !this.acabou && e.target.closest('.pb0')) this.ir(this.H.length) })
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
    const at = this.v ?? this.H.length
    for (const [k, off] of [['ant', !at], ['pro', at >= this.H.length], ['fim', at >= this.H.length]]) this.$(`[data-anda=${k}]`).disabled = off; this.root.classList.toggle('passado', this.v != null)
    this.$('[data-lnc]').innerHTML = this.H.map((m, i) => { const [, q, , , , n0] = this.fen.split(' '), k = i + (q === 'b' ? 1 : 0); return `${k % 2 && i ? '' : `<span>${(+n0 || 1) + (k >> 1)}${k % 2 ? '…' : '.'}</span>`}<button data-j="${i + 1}" class="${i + 1 === at ? 'on' : ''}">${m.san}</button>` }).join(' ') || '&nbsp;'; const L = this.$('[data-lnc]'); L.scrollTop = L.scrollHeight; L.scrollLeft = this.v == null ? L.scrollWidth : Math.max(0, (L.querySelector('.on')?.offsetLeft || 0) - L.clientWidth / 2)
    this.ultimo(); this.b.active = this.minha && this.v == null; this.b.pre = this.eu !== '*' && !this.cego && !this.acabou && this.v == null ? this.eu : null; if (this.acabou && (this.b.preL || this.b.sel)) { this.b.preL = this.b.sel = null; this.b.draw() }
    this.$('.acoesP').innerHTML = this.acabou ? `<button class="soft" data-pa="abreCartela" ${this.temCartela && this.$('.fimP').hidden ? '' : 'disabled'}>Ver resultado</button>${this.depois?.(this) || ''}` : this.botoes?.(this) || ''; void ini; if (this.t) this.bate()
  }
  // ---------- às cegas ----------
  recado(t) { const e = this.$('.cegoL'); if (e) { clearTimeout(this.rec); e.textContent = t; this.rec = setTimeout(() => this.vivo && this.ultimo(), 2200) } }
  /** O último lance escrito: às cegas, é por aqui que se acompanha a partida. */
  ultimo() { const e = this.$('.cegoL'); if (!e) return; const m = this.H[(this.v ?? this.H.length) - 1]; e.textContent = this.acabou ? '' : !m ? this.minha ? 'Você começa.' : '' : m.color === this.eu ? `Você jogou ${m.san}.` : `${this.nomes[m.color].replace(/ \(.*/, '')} jogou ${m.san}.` }
  /** Mostra as peças por dois segundos. */
  espia() { const b = this.b; if (!this.cego || this.esp || this.acabou) return false; this.esp = true; b.blind = b.disco = false; b.draw(); setTimeout(() => { this.esp = false; if (!this.vivo || this.acabou) return; b.blind = this.cego === 'total'; b.disco = this.cego === 'disco'; b.draw() }, 2200); return true }
  /** Mostra a posição depois de n lances, sem mexer na partida. */
  ir(n) { const L = this.H.length, de = this.v ?? L; this.v = n >= L ? null : Math.max(0, n); const c = new Chess(this.fen); let m; this.H.slice(0, this.v ?? L).forEach(x => m = c.move(x.san)); this.b.set(c.fen()); if (this.v == null) { this.b.chess = new Chess(this.fen); this.H.forEach(x => this.b.chess.move(x.san)) } this.b.last = m ? [m.from, m.to] : null; this.b.draw(); const em = this.v ?? L, x = this.H[em]; if (em === de + 1 && m) this.b.desliza(m.from, m.to); else if (em === de - 1 && x) this.b.desliza(x.to, x.from); this.pinta() }
  /** Setas: ant, pro ou fim. */
  anda1(k) { const i = this.v ?? this.H.length, n = { ant: i - 1, pro: i + 1, fim: this.H.length }[k]; if (n < 0 || n > this.H.length) return; if (this.temCartela && !this.$('.fimP').hidden) this.fechaCartela(); this.ir(n) }
  /** Aplica um lance de qualquer um. Devolve falso se for ilegal. */
  aplica(l) {
    let m; try { m = this.c.move(typeof l === 'string' && /^[a-h][1-8][a-h][1-8]/.test(l) ? { from: l.slice(0, 2), to: l.slice(2, 4), promotion: l[4] } : l) } catch { return false }
    if (this.t) { const q = m.color; if (this.anda) this.t[q] = this.t[q] - (Date.now() - this.anda) + this.relogio[1]; this.anda = Date.now() }
    this.H.push(m); if (this.v != null) this.ir(this.H.length); else this.b.play(m.san); som('passo'); const f = fim(this.c); this.pinta(); if (f) this.termina(f); else if (this.b.preL && m.color !== this.eu) this.soltaPre(); return m
  }
  /** O rival jogou: o pré-lance sai na hora, se ainda for possível. Senão, some. */
  soltaPre() {
    const [de, para] = this.b.preL, n = this.H.length
    setTimeout(() => { if (!this.vivo || this.morta || this.H.length !== n || this.b.preL?.[0] !== de || this.b.preL[1] !== para) return; this.b.preL = null; const m = this.minha && this.v == null && this.c.moves({ square: de, verbose: true }).find(x => x.to === para && (!x.promotion || x.promotion === 'q')); m ? this.jogo(m) : this.b.draw() }, 130)
  }
  jogo(m) { if (!this.minha || this.v != null) return; const x = this.aplica({ from: m.from, to: m.to, promotion: m.promotion }); if (x) this.aoJogar?.(x, this) }
  volta(n) { while (n-- && this.H.length) { this.H.pop(); this.c.undo() } this.v = null; this.ir(this.H.length) }
  termina(f) { if (this.acabou) return; if (this.t && this.anda) this.t[this.vez] = Math.max(0, this.relogioDe(this.vez)); this.acabou = f; clearInterval(this.tic); this.b.active = false; this.b.fim = true; this.b.el.classList.remove('movel'); if (this.cego) { this.b.blind = this.b.disco = false; this.b.draw() } this.pinta(); if (this.t) for (const q of 'wb') this.root.querySelector(`[data-lado=${q}] time`).textContent = tempo(this.t[q]); this.aoFim?.(f, this) }
  /** Resultado por cima do tabuleiro. */
  cartela(html) { const e = this.$('.fimP'); e.innerHTML = html; this.temCartela = true; this.abreCartela() }
  abreCartela() { this.$('.fimP').hidden = false; this.pinta() }
  fechaCartela() { this.$('.fimP').hidden = true; this.pinta() }
  para() { clearInterval(this.tic); clearInterval(this.seg); this.palco?.para(); this.morta = true }
  get texto() { return lineText(this.fen, this.san) }
}
