// Uma linha de xadrez para resolver no tabuleiro, usada na revisão, nas listas, nas lições e no treino.
// Em problemas (não em aberturas), qualquer lance que resolva vale: quem decide é a engine, e não a pessoa.
import { Board, Chess, START, lineText } from './board.js'
import { evaluate } from './engine.js'

const SETA = d => `<svg class="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
const vale = e => e.mate != null ? (e.mate > 0 ? 1e4 : -1e4) : e.cp ?? 0
/** O lance alternativo resolve? 'sim', 'ganha' (vence, mas não é o mate pedido), 'joga' (razoável) ou 'nao'. */
export async function julga(fen, san, mate) {
  const c = new Chess(fen); c.move(san)
  if (c.isCheckmate()) return { r: 'sim', mate: 1, pv: [] }
  if (c.isGameOver()) return { r: 'nao', pv: [] }
  let a = await evaluate(fen, 350), b = await evaluate(c.fen(), 450)
  const conta = () => { const eu = -vale(b), top = Math.min(vale(a), 900); if (mate) return b.mate != null && b.mate < 0 ? 'sim' : eu >= 400 ? 'ganha' : 'nao'; return eu >= 180 && eu >= top * .6 ? 'sim' : a.x - (1 - b.x) < .06 ? 'joga' : 'nao' }
  let r = conta(); if (r !== 'sim') { b = await evaluate(c.fen(), 1000); r = conta() } // confirma antes de recusar
  const pv = []; for (const m of b.pv.slice(0, b.mate != null ? 9 : 4)) try { pv.push(c.move(uci(m)).san) } catch { break }
  return { r, mate: b.mate != null && b.mate < 0 ? -b.mate + 1 : null, pv }
}

export class Line {
  /** est guarda o andamento, para a tela poder ser redesenhada: { i, err, tries, res }. */
  constructor(root, ex, done, { est = {}, blind = false } = {}) {
    Object.assign(this, { root, ex, done, est, blind }); est.i ??= 0; est.err ??= 0; est.tries ??= 0
    this.livre = ex.fen !== START && !ex.livro; this.mate = ex.moves.at(-1).endsWith('#')
    root.innerHTML = `<div class="pb0"></div><div class="passos">${[['ini', 'Início', 'M7 5v14M18 6l-7 6 7 6'], ['ant', 'Lance anterior', 'M15 5l-7 7 7 7'], ['pro', 'Próximo lance', 'M9 5l7 7-7 7'], ['fim', 'Último lance', 'M17 5v14M6 6l7 6-7 6']].map(([k, l, d]) => `<button data-p="${k}" aria-label="${l}">${SETA(d)}</button>`).join('')}</div><p class="turn" role="status"></p><p class="moves">&nbsp;</p><div class="row two pbtn"></div>`
    this.$ = s => root.querySelector(s)
    this.b = new Board(this.$('.pb0'), { fen: ex.fen, flip: ex.side === 'b', blind: blind && !est.res, active: false, onMove: m => this.user(m) })
    root.addEventListener('click', e => { const x = e.target.closest('[data-p]'); if (x) this[x.dataset.p]?.() })
    if (est.res) { this.aba = est.res.alt ? 'sua' : 'livro'; this.fecha(); return }
    this.ver(est.i); this.say(est.msg || `Você joga de ${ex.side === 'w' ? 'brancas' : 'pretas'}.`)
    this.$('.pbtn').innerHTML = '<button class="soft" data-p="hint">Dica</button><button class="soft" data-p="give">Ver solução</button>'
    if (this.vez !== ex.side) this.reply()
  }
  get vez() { const w = this.ex.fen.split(' ')[1]; return this.est.i % 2 ? (w === 'w' ? 'b' : 'w') : w }
  get lances() { const r = this.est.res; return r ? (this.aba === 'sua' ? r.alt : this.ex.moves) : this.ex.moves.slice(0, this.est.i) }
  say(t) { this.est.msg = t; this.$('.turn').textContent = t }
  /** Mostra a posição depois de n lances. Só dá para jogar na posição atual. */
  ver(n, anima) {
    const L = this.lances; n = Math.max(0, Math.min(L.length, n)); const era = this.v; this.v = n
    if (anima && n === era + 1) this.b.play(L[era])
    else { const c = new Chess(this.ex.fen); let m; for (const x of L.slice(0, n)) m = c.move(x); this.b.set(c.fen()); this.b.last = m ? [m.from, m.to] : null; this.b.draw() }
    this.b.active = !this.est.res && !this.ocupado && n === this.est.i && this.vez === this.ex.side
    this.$('.moves').textContent = lineText(this.ex.fen, L, n) || '\u00a0'
    const B = this.root.querySelectorAll('.passos button'); B[0].disabled = B[1].disabled = !n; B[2].disabled = B[3].disabled = n >= L.length
    this.$('.passos').hidden = !L.length
  }
  ini() { this.ver(0) } ant() { this.ver(this.v - 1) } pro() { this.ver(this.v + 1, true) } fim() { this.ver(this.lances.length) }
  sua() { this.aba = 'sua'; this.fecha() } livro() { this.aba = 'livro'; this.fecha() }
  hint(msg) { if (this.ocupado) return; if (!msg) this.est.err++; this.ver(this.est.i); this.b.hint = new Chess(this.b.chess.fen()).move(this.ex.moves[this.est.i]).from; this.b.draw(); this.say(msg || 'Mexa a peça destacada.') }
  give() { if (this.ocupado) return; this.est.err = 9; this.end('Esta é a solução. Use as setas para rever cada lance.') }
  anda(san) { this.est.i++; this.est.tries = 0; this.ver(this.est.i, true); return san }
  reply() { this.b.active = false; const i = this.est.i; setTimeout(() => { if (!this.root.isConnected || this.est.res || this.est.i !== i) return; if (this.v !== i) this.ver(i); const m = this.anda(this.ex.moves[i]); if (this.est.i >= this.ex.moves.length) return this.end(); this.say(`O adversário jogou ${m}. Sua vez.`) }, 420) }
  async user(m) {
    const e = this.est, want = this.ex.moves[e.i], fen = this.b.chess.fen()
    if (m.san === want) { this.anda(); if (e.i >= this.ex.moves.length) return this.end(); this.say('Certo.'); return this.reply() }
    if (m.san.endsWith('#')) return this.outra(m.san, { mate: 1, pv: [] })
    this.ocupado = true; this.b.active = false; this.say(`Conferindo ${m.san}…`)
    const j = await julga(fen, m.san, this.mate).catch(() => ({ r: 'falha' })); this.ocupado = false
    if (!this.root.isConnected || e.res) return
    if (this.livre && j.r === 'sim') return this.outra(m.san, j)
    const treme = () => { const el = this.$('.pb0'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake') }
    this.ver(e.i)
    if (j.r === 'falha') return this.say(`${m.san} não é o lance esperado. Tente outro.`)
    if (j.r === 'ganha') return this.say(`${m.san} também vence, mas aqui existe um mate. Procure o mate.`)
    if (!this.livre && j.r !== 'nao') return this.say(`${m.san} também é bom. A linha que você está treinando é outra: tente de novo.`)
    e.err++; treme()
    if (++e.tries >= 2) this.hint(`${m.san} não resolve. Mexa a peça destacada.`); else this.say(j.r === 'joga' ? `${m.san} é jogável, mas não ganha nada. Há coisa melhor.` : `${m.san} não resolve. Tente outro.`)
  }
  /** Resolveu por outro caminho: vale igual. */
  outra(san, j) {
    const alt = [...this.ex.moves.slice(0, this.est.i), san, ...j.pv]
    this.aba = 'sua'; this.end(j.mate === 1 ? 'Mate! Não era o lance do livro, mas vale igual.' : j.mate ? `${san} também resolve: mate em ${j.mate}.` : `${san} também resolve. Veja como a partida seguiria.`, alt, this.est.i + 1)
  }
  end(msg, alt, onde) {
    const e = this.est, pt = e.err === 0 ? 1 : e.err === 1 ? .5 : 0
    msg ||= e.err ? `Resolvido, com ${e.err === 1 ? 'uma ajuda ou erro' : 'erros'}.` : 'Resolvido, sem erros.'
    this.aba ??= 'livro'; e.i = this.ex.moves.length; e.res = { pt, msg, alt, onde }; this.b.blind = false; this.b.active = false
    this.fecha(); this.done(pt, e.res)
  }
  fecha() {
    const r = this.est.res; this.v = -1; this.$('.turn').textContent = r.msg; this.$('.turn').className = 'turn ' + (r.pt ? 'good' : '')
    this.$('.pbtn').className = 'pbtn'; this.$('.pbtn').innerHTML = r.alt ? `<div class="seg" role="group"><button data-p="sua" aria-pressed="${this.aba === 'sua'}">Sua solução</button><button data-p="livro" aria-pressed="${this.aba === 'livro'}">Linha do livro</button></div>` : ''
    this.ver(this.aba === 'sua' && r.onde ? r.onde : this.lances.length)
  }
}
