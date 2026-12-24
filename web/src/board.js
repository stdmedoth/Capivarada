import { Chess } from 'chess.js'

const NAMES = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' }
/** Tabuleiro: toque na peça e depois na casa, ou arraste. */
export class Board {
  constructor(el, o) {
    this.el = el; this.flip = false; this.blind = false; this.onMove = null; this.active = true; this.last = null; this.sel = null
    Object.assign(this, o)
    this.chess = new Chess(this.fen, { skipValidation: !this.active })
    el.classList.add('board')
    el.addEventListener('pointerdown', e => this.down(e))
    el.addEventListener('pointermove', e => this.drag(e))
    el.addEventListener('pointerup', e => this.up(e))
    el.addEventListener('pointercancel', () => this.endDrag())
    el.addEventListener('click', e => { if (e.detail === 0) { const q = e.target.closest('[data-sq]'); if (q) this.tap(q.dataset.sq) } })
    this.draw()
  }
  squares() {
    const f = [...'abcdefgh'], r = [...'87654321']
    if (this.flip) { f.reverse(); r.reverse() }
    return r.flatMap(y => f.map(x => x + y))
  }
  draw() {
    const targets = this.sel && !this.blind ? new Set(this.chess.moves({ square: this.sel, verbose: true }).map(m => m.to)) : new Set()
    const check = this.chess.inCheck() && !this.blind ? this.chess.findPiece({ type: 'k', color: this.chess.turn() })[0] : null
    this.el.classList.toggle('blind', this.blind)
    this.el.innerHTML = this.squares().map((q, i) => {
      const p = this.chess.get(q), dark = (q.charCodeAt(0) + +q[1]) % 2 === 0
      const c = ['sq', dark ? 'drk' : 'lt', q === this.sel && 'sel', this.last?.includes(q) && 'last', q === this.hint && 'hint', this.marca?.includes(q) && 'marca', this.certa?.includes(q) && 'certa', targets.has(q) && (p ? 'cap' : 'dot'), q === check && 'check'].filter(Boolean).join(' ')
      const label = q + (p && !this.blind ? `, ${NAMES[p.type]} ${p.color === 'w' ? 'branco' : 'preto'}` : '')
      return `<button type="button" class="${c}" data-sq="${q}" aria-label="${label}">${p ? `<svg viewBox="0 0 40 40"><use href="#${p.color}${p.type}"/></svg>` : ''}${i % 8 === 0 ? `<i class="rk">${q[1]}</i>` : ''}${i > 55 ? `<i class="fl">${q[0]}</i>` : ''}</button>`
    }).join('') + this.desenhaSetas()
  }
  /** setas: [[de, para, cor]]. Cor pode ser "ok", "no" ou nada. */
  desenhaSetas() {
    if (!this.setas?.length || this.blind) return ''
    const p = s => { const x = s.charCodeAt(0) - 97, y = 8 - s[1]; return this.flip ? [7.5 - x, 7.5 - y] : [x + .5, y + .5] }
    return `<svg class="setas" viewBox="0 0 8 8" aria-hidden="true">${this.setas.map(([a, b, c]) => { const [x, y] = p(a), [u, v] = p(b), d = Math.hypot(u - x, v - y) || 1, i = (u - x) / d, j = (v - y) / d, e = .42, g = u - i * e, h = v - j * e; return `<g class="s-${c || 'v'}"><path d="M${x + i * .3} ${y + j * .3}L${g} ${h}"/><path class="pt" d="M${u - i * .06} ${v - j * .06}L${g - j * .24} ${h + i * .24}L${g + j * .24} ${h - i * .24}Z"/></g>` }).join('')}</svg>`
  }
  /** Pisca uma casa por um momento. */
  acende(q) { const e = this.el.querySelector(`[data-sq=${q}]`); if (!e) return; const r = this.el.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) this.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); e.classList.remove('acesa'); void e.offsetWidth; e.classList.add('acesa'); clearTimeout(this.ap); this.ap = setTimeout(() => e.classList.remove('acesa'), 2600) }
  at(e) { return document.elementsFromPoint(e.clientX, e.clientY).find(x => x.dataset?.sq && this.el.contains(x))?.dataset.sq }
  down(e) {
    const q = this.at(e)
    if (!q || !this.active) return
    e.preventDefault()
    const p = this.chess.get(q)
    if (this.sel && this.sel !== q && !(p && p.color === this.chess.turn())) { this.tap(q); return }
    if (p && p.color === this.chess.turn()) {
      this.wasSel = this.sel === q
      this.sel = q; this.draw()
      this.el.setPointerCapture(e.pointerId)
      this.dragging = { q, x: e.clientX, y: e.clientY, svg: this.el.querySelector(`[data-sq=${q}] svg`) }
    }
  }
  drag(e) {
    const d = this.dragging
    if (!d || this.blind) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.hypot(dx, dy) > 6) d.moved = true
    if (d.moved) { d.svg.style.transform = `translate(${dx}px,${dy}px) scale(1.25)`; d.svg.classList.add('fly') }
  }
  up(e) {
    const d = this.dragging
    if (!d) return
    const to = this.at(e)
    this.endDrag()
    if (to && to !== d.q) this.tap(to)
    else if (this.wasSel) { this.sel = null; this.draw() }
    else this.draw()
  }
  endDrag() { this.dragging = null }
  tap(q) {
    if (!this.active) return
    const p = this.chess.get(q)
    if (p && p.color === this.chess.turn()) { this.sel = this.sel === q ? null : q; this.draw(); return }
    if (!this.sel) return
    const ms = this.chess.moves({ square: this.sel, verbose: true }).filter(m => m.to === q)
    this.sel = null
    if (!ms.length) { this.draw(); return }
    if (ms.length > 1) { this.draw(); this.promo(ms.sort((a, b) => 'qrbn'.indexOf(a.promotion) - 'qrbn'.indexOf(b.promotion))); return }
    this.draw(); this.onMove?.(ms[0])
  }
  promo(ms) {
    const box = document.createElement('div')
    box.className = 'promo'
    box.innerHTML = ms.map((m, i) => `<button type="button" data-i="${i}" aria-label="Promover a ${NAMES[m.promotion]}"><svg viewBox="0 0 40 40"><use href="#${m.color}${m.promotion}"/></svg></button>`).join('')
    box.onpointerdown = e => e.stopPropagation()
    box.onclick = e => { const b = e.target.closest('button'); if (b) { box.remove(); this.onMove?.(ms[b.dataset.i]) } }
    this.el.append(box)
  }
  play(san) {
    const m = this.chess.move(san)
    this.last = [m.from, m.to]; this.hint = null; this.sel = null; this.setas = null
    this.draw()
    const a = this.el.querySelector(`[data-sq=${m.from}]`).getBoundingClientRect(), t = this.el.querySelector(`[data-sq=${m.to}]`), b = t.getBoundingClientRect()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) t.querySelector('svg')?.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' })
    return m
  }
  back() { const m = this.chess.undo(); this.last = null; this.sel = null; this.draw(); return m }
  set(fen) { this.chess = new Chess(fen); this.last = this.sel = this.hint = this.setas = null; this.draw() }
}

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
export const goodFen = f => { try { new Chess(f); return true } catch { return false } }
/** Aceita PGN completo ou só os lances, em notação inglesa. Devolve {fen, moves}. */
export function parseLine(txt, fen = START) {
  const head = /\[FEN\s+"([^"]+)"\]/i.exec(txt)
  if (head) fen = head[1]
  let s = txt.replace(/^\s*\[[^\]]*\]\s*$/gm, ' ').replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ')
  for (let p = ''; p !== s;) { p = s; s = s.replace(/\([^()]*\)/g, ' ') }
  const toks = s.replace(/\d+\s*\.+/g, ' ').replace(/\$\d+/g, ' ').split(/\s+/).filter(t => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t))
  const c = new Chess(fen), moves = []
  for (const t of toks) {
    try { moves.push(c.move(t.replace(/[!?]+$/, '').replace(/0/g, 'O')).san) }
    catch { throw new Error(`Não consegui ler o lance "${t}" (depois de ${moves.length} lances). Use a notação inglesa: N cavalo, B bispo, R torre, Q dama, K rei.`) }
  }
  return { fen, moves }
}
export function lineText(fen, moves, upTo = moves.length) {
  const p = fen.split(' ')
  let n = +p[5] || 1, w = p[1] === 'w', out = ''
  moves.slice(0, upTo).forEach((m, i) => { out += w ? `${n}. ${m} ` : (i === 0 ? `${n}… ${m} ` : `${m} `); if (!w) n++; w = !w })
  return out.trim()
}
export { Chess }
