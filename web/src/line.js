// Uma linha de xadrez para resolver no tabuleiro, usada na revisão, nas listas, nas lições e no treino.
// Em problemas (não em aberturas), qualquer lance que resolva vale: quem decide é a engine, e não a pessoa.
import { Board, Chess, START, lineText } from './board.js'
import { evaluate } from './engine.js'

const SETA = d => `<svg class="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
const cache = new Map(), ms1 = 500, ms2 = 1300
/** Avaliação da posição depois de um lance, do ponto de vista de quem jogou. mate: em quantos lances dele, contando este. */
async function depois(fen, san, ms) {
  const k = fen + san, g = cache.get(k); if (g && g.ms >= ms) return g
  const c = new Chess(fen); c.move(san); let o
  if (c.isCheckmate()) o = { v: 1e5 - 1, mate: 1, x: 1, pv: [], ms: 1e9 }
  else if (c.isGameOver()) o = { v: 0, mate: null, x: .5, pv: [], ms: 1e9 }
  else { const e = await evaluate(c.fen(), ms), m = e.mate != null && e.mate < 0 ? -e.mate + 1 : null; o = { v: m ? 1e5 - m : e.mate != null ? -1e5 + e.mate : -(e.cp ?? 0), mate: m, x: 1 - e.x, pv: e.pv, ms } }
  if (cache.size > 60) cache.clear(); cache.set(k, o); return o
}
/**
 * O lance alternativo vale? Só se for tão bom quanto o da solução, ou melhor.
 * mateEm: em quantos lances a solução dá mate a partir daqui (0 se o problema não é de mate). Mate mais longo não resolve.
 * r: 'sim', 'longo' (mate, mas demora mais), 'ganha' (vence sem o mate pedido), 'menos' (bom, mas há melhor), 'joga' ou 'nao'.
 */
export async function julga(fen, san, sol, mateEm = 0, extra = 35) {
  let b = await depois(fen, san, ms1), s = mateEm ? { v: 1e5 - mateEm, mate: mateEm, x: 1 } : await depois(fen, sol, ms1)
  // A folga cobre só a oscilação da engine: um terço de peão, ou 6% quando a vantagem já é grande.
  const folga = () => Math.max(extra, Math.min(150, Math.abs(s.v) * .06)), serve = () => s.mate ? b.mate != null && b.mate <= Math.max(s.mate, mateEm ? 0 : s.mate > 6 ? s.mate + 1 : 0) : b.v >= s.v - folga()
  let ok = serve()
  // Perto do limite, ou quando falta achar o mate, olha com mais calma antes de decidir. Mate em um ou dois a engine vê na hora.
  if (mateEm && mateEm < 3 ? false : s.mate ? !ok && b.v > 250 : Math.abs(b.v - s.v) < 160 || b.v > 500) { if (!mateEm) s = await depois(fen, sol, ms2); b = await depois(fen, san, ms2); ok = serve(); if (!ok && mateEm > 3 && b.v > 600) { b = await depois(fen, san, 2400); ok = serve() } }
  const c = new Chess(fen), pv = []; c.move(san); for (const m of b.pv.slice(0, b.mate != null ? 9 : 4)) try { pv.push(c.move(uci(m)).san) } catch { break }
  return { r: ok ? 'sim' : s.mate && b.mate ? 'longo' : mateEm && b.v >= 300 ? 'ganha' : b.v >= 150 ? 'menos' : s.x - b.x < .06 ? 'joga' : 'nao', mate: b.mate, pv, v: b.v, s: s.v }
}

export class Line {
  /** seco: não há segunda tentativa, o primeiro erro encerra o problema (corrida). est guarda o andamento, para a tela poder ser redesenhada: { i, err, tries, res }. */
  constructor(root, ex, done, { est = {}, blind = false, seco = false, aviso = () => {} } = {}) {
    Object.assign(this, { root, ex, done, est, blind, seco, aviso }); this.antes = ex.f0 && ex.erro ? 1 : 0 // dá para voltar ao lance do adversário
    est.i ??= 0; est.err ??= 0; est.tries ??= 0
    this.livre = ex.fen !== START && !ex.livro; this.mate = ex.moves.at(-1).endsWith('#')
    root.innerHTML = `<div class="pb0"></div><div class="passos">${[['ini', 'Início', 'M7 5v14M18 6l-7 6 7 6'], ['ant', 'Lance anterior', 'M15 5l-7 7 7 7'], ['pro', 'Próximo lance', 'M9 5l7 7-7 7'], ['fim', 'Último lance', 'M17 5v14M6 6l7 6-7 6']].map(([k, l, d]) => `<button data-p="${k}" aria-label="${l}">${SETA(d)}</button>`).join('')}</div><p class="turn" role="status"></p><p class="moves">&nbsp;</p><div class="row two pbtn"></div>`
    this.$ = s => root.querySelector(s)
    this.b = new Board(this.$('.pb0'), { fen: ex.fen, flip: ex.side === 'b', blind: blind && !est.res, active: false, onMove: m => this.user(m) })
    root.addEventListener('click', e => { const x = e.target.closest('[data-p]'); if (x) this[x.dataset.p]?.() })
    if (est.res) { this.aba = est.res.alt ? 'sua' : 'livro'; this.fecha(); return }
    this.ver(est.i); this.say(est.msg || `${this.antes ? `Ele jogou ${ex.erro}. Sua vez, de` : 'Você joga de'} ${ex.side === 'w' ? 'brancas' : 'pretas'}.`)
    this.$('.pbtn').innerHTML = (seco ? '' : '<button class="soft" data-p="hint">Dica</button>') + '<button class="soft" data-p="give">Ver solução</button>'
    if (this.vez !== ex.side) this.reply()
  }
  get vez() { const w = this.ex.fen.split(' ')[1]; return this.est.i % 2 ? (w === 'w' ? 'b' : 'w') : w }
  get lances() { const r = this.est.res; return r ? (this.aba === 'sua' ? r.alt : this.ex.moves) : this.ex.moves.slice(0, this.est.i) }
  say(t) { this.est.msg = t; this.$('.turn').textContent = t }
  /** Mostra a posição depois de n lances. Só dá para jogar na posição atual. */
  ver(n, anima) {
    const L = this.lances; n = Math.max(-this.antes, Math.min(L.length, n)); const era = this.v; this.v = n
    if (n < 0) this.b.set(this.ex.f0)
    else if (anima && n === era + 1) this.b.play(era < 0 ? this.ex.erro : L[era])
    else { const c = new Chess(this.ex.fen); let m; for (const x of L.slice(0, n)) m = c.move(x); this.b.set(c.fen()); this.b.last = m ? [m.from, m.to] : this.ex.erroSq || null; this.b.draw() }
    this.b.active = !this.est.res && !this.ocupado && n === this.est.i && this.vez === this.ex.side
    this.$('.moves').textContent = n < 0 ? `Antes de ${this.ex.erro}` : lineText(this.ex.fen, L, n) || '\u00a0'
    if (!this.est.res && this.antes) this.$('.turn').textContent = n < 0 ? `Antes de ${this.ex.erro}. Avance para ver o lance.` : this.est.msg || ''
    const B = this.root.querySelectorAll('.passos button'); B[0].disabled = B[1].disabled = n <= -this.antes; B[2].disabled = B[3].disabled = n >= L.length
    this.$('.passos').hidden = !L.length && !this.antes
  }
  ini() { this.ver(-this.antes) } ant() { this.ver(this.v - 1) } pro() { this.ver(this.v + 1, true) } fim() { this.ver(this.lances.length) }
  sua() { this.aba = 'sua'; this.fecha() } livro() { this.aba = 'livro'; this.fecha() }
  hint(msg) { if (this.ocupado) return; if (!msg) this.est.err++; this.ver(this.est.i); this.b.hint = new Chess(this.b.chess.fen()).move(this.ex.moves[this.est.i]).from; this.b.draw(); this.say(msg || 'Mexa a peça destacada.'); if (!msg) this.aviso('dica') }
  give() { if (this.ocupado) return; this.est.err = 9; this.end('Esta é a solução. Use as setas para rever cada lance.') }
  anda(san) { this.est.i++; this.est.tries = 0; this.ver(this.est.i, true); return san }
  reply() { this.b.active = false; const i = this.est.i; setTimeout(() => { if (!this.root.isConnected || this.est.res || this.est.i !== i) return; if (this.v !== i) this.ver(i); const m = this.anda(this.ex.moves[i]); if (this.est.i >= this.ex.moves.length) return this.end(); this.say(`O adversário jogou ${m}. Sua vez.`) }, 420) }
  async user(m) {
    const e = this.est, want = this.ex.moves[e.i], fen = this.b.chess.fen()
    if (m.san === want) { this.anda(); if (e.i >= this.ex.moves.length) return this.end(); this.say('Certo.'); this.aviso('certo'); return this.reply() }
    if (m.san.endsWith('#')) return this.outra(m.san, { mate: 1, pv: [] })
    this.ocupado = true; this.b.active = false; this.say(`Conferindo ${m.san}…`)
    const falta = this.mate ? Math.ceil((this.ex.moves.length - e.i) / 2) : 0, j = await julga(fen, m.san, want, falta, this.ex.folga).catch(() => ({ r: 'falha' })); this.ocupado = false
    if (!this.root.isConnected || e.res) return
    if (this.livre && j.r === 'sim') return this.outra(m.san, j)
    const treme = () => { const el = this.$('.pb0'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake') }
    this.ver(e.i)
    if (j.r === 'falha') return this.say(`${m.san} não é o lance esperado. Tente outro.`)
    if (!this.livre && j.r !== 'nao') return this.say(`${m.san} também é bom. A linha que você está treinando é outra: tente de novo.`)
    e.err++; treme(); this.aviso(falta && j.r !== 'nao' && j.r !== 'joga' ? 'mate' : 'erro', m.san)
    const n = falta || 0, diz = { longo: n ? `${m.san} dá mate${j.mate > 5 ? ', só que bem mais longo' : ` em ${j.mate}`}. Aqui existe mate em ${n}.` : `${m.san} dá mate em ${j.mate}, mas existe um mais rápido.`, ganha: `${m.san} também vence, mas aqui existe mate em ${n}.`, menos: `${m.san} é bom, mas existe um lance melhor.`, joga: `${m.san} é jogável, mas existe um lance melhor.` }[j.r] || `${m.san} não resolve.`
    if (this.seco) { e.err = 9; return this.end(diz) }
    if (++e.tries >= 2) this.hint(j.r === 'nao' ? `${diz} Mexa a peça destacada.` : diz); else this.say(j.r === 'nao' ? `${diz} Tente outro.` : diz)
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
    const r = this.est.res; this.v = -9; this.b.fim = true; this.$('.turn').textContent = r.msg; this.$('.turn').className = 'turn ' + (r.pt ? 'good' : '')
    this.$('.pbtn').className = 'pbtn'; this.$('.pbtn').innerHTML = r.alt ? `<div class="seg" role="group"><button data-p="sua" aria-pressed="${this.aba === 'sua'}">Sua solução</button><button data-p="livro" aria-pressed="${this.aba === 'livro'}">Linha do livro</button></div>` : ''
    this.ver(this.aba === 'sua' && r.onde ? r.onde : this.lances.length)
  }
}
