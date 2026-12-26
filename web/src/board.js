import { Chess } from 'chess.js'

const NAMES = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' }
/** Casas que uma peça alcançaria com o tabuleiro vazio: serve para o pré-lance, em que ainda não se sabe o que o rival fará. */
export function alcance(t, de, cor, c) {
  const x = de.charCodeAt(0) - 97, y = +de[1], O = [], poe = (a, b) => { if (a >= 0 && a < 8 && b > 0 && b < 9) { O.push('abcdefgh'[a] + b); return true } }
  const R = [[1, 0], [-1, 0], [0, 1], [0, -1]], B = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
  if (t === 'p') { const s = cor === 'w' ? 1 : -1; poe(x, y + s); if (y === (cor === 'w' ? 2 : 7)) poe(x, y + 2 * s); poe(x - 1, y + s); poe(x + 1, y + s) }
  else if (t === 'n') for (const [a, b] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) poe(x + a, y + b)
  else if (t === 'k') { for (const [a, b] of [...R, ...B]) poe(x + a, y + b); const d = c.getCastlingRights(cor); if (d.k) poe(6, y); if (d.q) poe(2, y) }
  else for (const [a, b] of t === 'r' ? R : t === 'b' ? B : [...R, ...B]) for (let i = 1; poe(x + a * i, y + b * i); i++);
  return O
}
/** Tabuleiro: toque na peça e depois na casa, ou arraste. */
export class Board {
  constructor(el, o) {
    this.el = el; this.flip = false; this.blind = false; this.disco = false; this.onMove = null; this.active = true; this.last = null; this.sel = null
    this.pre = null; this.preL = null // pre: cor que pode marcar pré-lance; preL: [de, para]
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
  /** Vez do rival, com pré-lance permitido. */
  get adianta() { return !!this.pre && !this.active && this.chess.turn() !== this.pre }
  get cor() { return this.adianta ? this.pre : this.chess.turn() }
  destinos(q) { const p = this.chess.get(q); return !p ? [] : this.adianta ? alcance(p.type, q, p.color, this.chess) : this.chess.moves({ square: q, verbose: true }).map(m => m.to) }
  squares() {
    const f = [...'abcdefgh'], r = [...'87654321']
    if (this.flip) { f.reverse(); r.reverse() }
    return r.flatMap(y => f.map(x => x + y))
  }
  draw() {
    const oculto = this.blind || this.disco, targets = this.sel && !oculto ? new Set(this.destinos(this.sel)) : new Set()
    const check = this.chess.inCheck() && !this.blind ? this.chess.findPiece({ type: 'k', color: this.chess.turn() })[0] : null
    this.el.classList.toggle('blind', this.blind)
    // Só um tabuleiro em que se joga segura o dedo. Parado, ou já encerrado, ele rola a tela como o resto da página.
    this.el.classList.toggle('movel', !!this.onMove && !this.fim)
    this.el.innerHTML = this.squares().map((q, i) => {
      const p = this.chess.get(q), dark = (q.charCodeAt(0) + +q[1]) % 2 === 0
      const c = ['sq', dark ? 'drk' : 'lt', q === this.sel && 'sel', this.last?.includes(q) && 'last', q === this.hint && 'hint', this.preL?.includes(q) && 'pre', this.marca?.includes(q) && 'marca', this.certa?.includes(q) && 'certa', targets.has(q) && (p ? 'cap' : 'dot'), q === check && 'check'].filter(Boolean).join(' ')
      const label = q + (p && !oculto ? `, ${NAMES[p.type]} ${p.color === 'w' ? 'branco' : 'preto'}` : '')
      return `<button type="button" class="${c}" data-sq="${q}" aria-label="${label}">${p ? `<svg viewBox="0 0 40 40">${this.disco ? `<circle cx="20" cy="20" r="11" class="dsc ${p.color}"/>` : `<use href="#${p.color}${p.type}"/>`}</svg>` : ''}${i % 8 === 0 ? `<i class="rk">${q[1]}</i>` : ''}${i > 55 ? `<i class="fl">${q[0]}</i>` : ''}</button>`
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
    if (!q || !this.active && !this.adianta) return
    e.preventDefault(); if (this.preL) { this.preL = null; this.draw() }
    const p = this.chess.get(q)
    if (this.sel && this.sel !== q && !(p && p.color === this.cor)) { this.tap(q); return }
    if (p && p.color === this.cor) {
      this.wasSel = this.sel === q
      this.sel = q; this.draw()
      this.el.setPointerCapture(e.pointerId)
      this.dragging = { q, x: e.clientX, y: e.clientY, svg: this.el.querySelector(`[data-sq=${q}] svg`) }
    } else if (this.active) this.onRuim?.(null, q)
  }
  drag(e) {
    const d = this.dragging
    if (!d || this.blind) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.hypot(dx, dy) > 6) d.moved = true
    if (d.moved && d.svg) { d.svg.style.transform = d.tr = `translate(${dx}px,${dy}px) scale(1.25)`; d.svg.classList.add('fly') }
  }
  up(e) {
    const d = this.dragging
    if (!d) return
    const to = this.at(e)
    this.endDrag()
    if (to && to !== d.q) this.tap(to, true)
    else if (this.wasSel) { this.sel = null; this.draw() }
    else this.draw()
  }
  endDrag() { this.dragging = null }
  tap(q, arrastou) {
    if (this.adianta) {
      const p = this.chess.get(q), de = this.sel; this.preL = null
      if (de && de !== q && (arrastou || p?.color !== this.pre)) { this.sel = null; if (this.destinos(de).includes(q)) { this.preL = [de, q]; this.onPre?.() } }
      else this.sel = p?.color === this.pre && de !== q ? q : null
      return this.draw()
    }
    if (!this.active) return
    const p = this.chess.get(q)
    if (p && p.color === this.chess.turn()) { this.sel = this.sel === q ? null : q; this.draw(); return }
    if (!this.sel) return this.onRuim?.(null, q)
    const ms = this.chess.moves({ square: this.sel, verbose: true }).filter(m => m.to === q)
    const de = this.sel; this.sel = null
    if (!ms.length) { this.draw(); this.onRuim?.(de, q); return }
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
    // Quem já estava com a peça na mão quando o rival jogou continua com ela.
    const fica = this.pre && this.pre !== m.color && this.sel && this.sel !== m.to ? this.sel : null, d = fica && this.dragging
    this.last = [m.from, m.to]; this.hint = null; this.sel = fica; this.setas = null; if (!d) this.dragging = null
    this.draw(); this.desliza(m.from, m.to); if (d && (d.svg = this.el.querySelector(`[data-sq=${d.q}] svg`)) && d.moved) { d.svg.style.transform = d.tr; d.svg.classList.add('fly') } return m
  }
  /** A peça que já está em "para" chega deslizando de "de". */
  desliza(de, para) {
    const a = this.el.querySelector(`[data-sq=${de}]`).getBoundingClientRect(), t = this.el.querySelector(`[data-sq=${para}]`), b = t.getBoundingClientRect()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) t.querySelector('svg')?.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' })
  }
  back() { const m = this.chess.undo(); this.last = null; this.sel = null; this.draw(); return m }
  set(fen) { this.chess = new Chess(fen, { skipValidation: !this.active }); this.last = this.sel = this.hint = this.setas = this.preL = null; this.draw() }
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

const CASCO = Array.from({ length: 32 }, (_, i) => { const y = i >> 2, x = (i % 4) * 2 + (y % 2 ? 0 : 1); return `M${x * 40} ${y * 40}h40v40h-40z` }).join('')
/** Um tabuleiro pequeno e parado, em um desenho só: leve o bastante para aparecer em listas. */
export function miniTab(fen, flip) {
  let x = 0, y = 0, p = ''; for (const c of fen.split(' ')[0]) { if (c === '/') { y++; x = 0 } else if (+c) x += +c; else { const [a, b] = flip ? [7 - x, 7 - y] : [x, y]; p += `<use href="#${c < 'a' ? 'w' : 'b'}${c.toLowerCase()}" x="${a * 40}" y="${b * 40}" width="40" height="40"/>`; x++ } }
  return `<svg class="tabM" viewBox="0 0 320 320" aria-hidden="true"><rect width="320" height="320" style="fill:var(--tl, #E6EAF8)"/><path d="${CASCO}" style="fill:var(--td, #8390C9)"/>${p}</svg>`
}
