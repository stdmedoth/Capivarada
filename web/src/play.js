// Jogar uma posição contra a engine, com cada lance avaliado.
import { Board, Chess, lineText } from './board.js'
import { evaluate, weakMove } from './engine.js'
import { cfg } from './store.js'

const uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
const sanOf = (fen, m) => { try { return new Chess(fen).move(uci(m)).san } catch { return m } }
export const pvText = (fen, pv, n = 5) => { const c = new Chess(fen), out = []; for (const m of pv.slice(0, n)) try { out.push(c.move(uci(m)).san) } catch { break } return lineText(fen, out) }
export const score = (e, flip) => { const s = flip ? -1 : 1; return e.mate != null ? `mate em ${Math.abs(e.mate)}` : ((e.cp ?? 0) * s / 100).toLocaleString('pt-BR', { signDisplay: 'exceptZero', minimumFractionDigits: 1, maximumFractionDigits: 1 }) }
const liso = s => s.replace(/[+#]$/, '')
const few = fen => fen.split(' ')[0].replace(/[^a-z]/gi, '').length <= 8

export class Play {
  /** ex: {fen, side, goal: win|draw|plan|free, end, n, jogado, bom}. Com jogado, o exercício é corrigir um lance da própria partida. */
  constructor(root, ex, done) {
    Object.assign(this, { root, ex, done, err: 0, n: 0, log: [], sans: [], promoted: false, over: false, cur: null, bad: null })
    // Exercícios guardados antes desta versão só têm o lance no enunciado.
    this.jogado = ex.jogado || /você jogou \d+[.…] (\S+)\. Ache/.exec(ex.front || '')?.[1]
    root.innerHTML = `${ex.goal === 'free' ? '<div class="evalbar" role="img"><i></i><b></b></div>' : ''}<div class="pb0"></div><p class="turn" role="status"></p><p class="moves">&nbsp;</p><div class="row two pbtn"></div>`
    this.$ = s => root.querySelector(s)
    this.b = new Board(this.$('.pb0'), { fen: ex.fen, flip: ex.side === 'b', active: false, onMove: m => this.user(m).catch(e => this.fail(e)) })
    this.$('.pbtn').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) this[b.dataset.p]() })
    this.say(this.goalText()); this.btns()
    this.first().catch(e => this.fail(e))
  }
  /** Posição atual com o histórico, no formato que a engine lê. */
  get pos() { const h = this.b.chess.history({ verbose: true }).map(m => m.lan); return this.ex.fen + (h.length ? ' moves ' + h.join(' ') : '') }
  get alive() { return this.root.isConnected && !this.over }
  goalText() { const s = this.ex.side === 'w' ? 'brancas' : 'pretas'; return { win: `Você joga de ${s} e a posição está ganha.`, draw: `Você joga de ${s} e precisa empatar.`, plan: this.jogado ? `Você joga de ${s}. Encontre um lance melhor que ${this.jogado}.` : `Você joga de ${s}. Encontre bons lances.`, free: `Você joga de ${s} contra a engine.` }[this.ex.goal] }
  say(t, k = '') { const e = this.$('.turn'); e.textContent = t; e.className = 'turn ' + k }
  btns() {
    const B = (a, l) => `<button class="soft" data-p="${a}">${l}</button>`
    this.$('.pbtn').innerHTML = this.over ? '' : this.bad ? B('retry', 'Voltar o lance') + B('show', 'Ver o melhor') : B('hint', 'Dica') + (this.ex.goal === 'free' ? B('retry', 'Voltar lance') : B('quit', 'Ver solução'))
  }
  fail(e) { console.error(e); this.say(e.message, 'bad') }
  sync() { this.$('.moves').textContent = lineText(this.ex.fen, this.sans) || '\u00a0' }
  bar(e, mine) { const i = this.$('.evalbar'); if (!i) return; const x = mine ? e.x : 1 - e.x, w = this.ex.side === 'w' ? x : 1 - x; i.firstChild.style.width = w * 100 + '%'; i.lastChild.textContent = score(e, (mine ? 'w' : 'b') !== this.ex.side) }
  async first() {
    if (this.b.chess.turn() !== this.ex.side) { const e = await evaluate(this.b.chess.fen()); if (!this.alive) return; this.go(e.best) }
    await this.ready()
  }
  async ready() {
    this.b.active = true
    const f = this.b.chess.fen(), p = this.curP = evaluate(this.pos, 500).then(e => { if (this.curP === p) this.cur = { ...e, fen: f }; return e })
    const e = await p; if (this.alive) this.bar(e, true)
  }
  go(m) { const r = this.b.play(uci(m)); this.sans.push(r.san); this.sync(); return r }
  async user(m) {
    const { ex, b } = this, before = b.chess.fen(), was0 = this.pos
    // Repetir o lance da partida não resolve, nem conta como erro: pede outro.
    if (this.jogado && !this.sans.length && liso(m.san) === liso(this.jogado)) { b.draw(); b.el.classList.remove('shake'); void b.el.offsetWidth; b.el.classList.add('shake'); return this.say(`${m.san} foi o que você jogou na partida. Escolha outro lance.`, 'bad') }
    b.active = false; b.play(m); this.sans.push(m.san); this.sync(); this.n++
    if (m.promotion) this.promoted = true
    const cur = await this.curP
    if (!this.alive) return
    const c = b.chess
    if (c.isGameOver()) return this.ended(before, m, cur)
    let e = await evaluate(this.pos, 500); if (!this.alive) return
    const lost = (a, z) => Math.max(0, a.x - (1 - z.x)), wrong = (a, z) => ({ win: z.loss < .5, draw: z.win > .5, plan: m.san !== ex.bom && lost(a, z) > (this.jogado ? .08 : .12) })[ex.goal]
    let was = cur
    if (ex.goal !== 'free' && wrong(cur, e)) { // confirma com mais tempo antes de acusar um erro
      was = await evaluate(was0, 1200); e = await evaluate(this.pos, 1500); if (!this.alive) return
      if (wrong(was, e)) return this.mistake(before, m, was, e)
    }
    const d = lost(was, e); this.bar(e, false)
    this.log.push({ fen: before, move: m.san, best: sanOf(before, was.best), loss: +d.toFixed(2) })
    const same = m.san === sanOf(before, was.best)
    if (ex.goal === 'free' || ex.goal === 'plan') this.say(same ? `${m.san}: o melhor lance.` : d > .2 ? `${m.san}: erro grave. ${sanOf(before, was.best)} era melhor.` : d > .1 ? `${m.san}: erro. ${sanOf(before, was.best)} era melhor.` : d > .05 ? `${m.san}: impreciso. ${sanOf(before, was.best)} era melhor.` : `${m.san}: bom lance.`, d > .1 ? 'bad' : 'good')
    else this.say(ex.goal === 'win' ? `${m.san} mantém a vitória${e.mate != null && e.mate < 0 ? `, mate em ${-e.mate}` : ''}.` : `${m.san} mantém o empate.`, 'good')
    if (ex.goal === 'plan' && this.n >= (ex.n || 3)) return this.finish(this.jogado ? `Isso. ${m.san} é melhor que ${this.jogado}.` : 'Bom plano: a engine aprova os lances.')
    const reply = ex.goal === 'free' && cfg.elo < 3000 ? await weakMove(c.fen(), cfg.elo) : e.best
    await new Promise(r => setTimeout(r, 250)); if (!this.alive) return
    this.go(reply)
    if (c.isGameOver()) return this.ended(before, m, was, true)
    const g = -(e.mate ?? 0) > 0 || (e.cp ?? 0) < -1000
    if (ex.goal === 'win' && ex.end !== 'mate' && ((this.promoted && e.loss > .95) || (ex.end !== 'promo' && !few(ex.fen) && g && this.n >= 3))) return this.finish('Vitória encaminhada: daqui em diante é técnica simples.')
    if (ex.goal === 'win' && ex.ate && this.n >= ex.ate && e.loss > .9) return this.finish(`Você jogou ${this.n} lances e a vitória continua firme.`)
    if (ex.goal === 'draw' && (this.n >= (ex.n || 12) || e.loss > .5)) return this.finish(`Você segurou por ${this.n} lances. Empate.`)
    this.btns(); await this.ready()
  }
  ended(before, m, was, byReply) {
    const c = this.b.chess, mate = c.isCheckmate(), iWon = mate && c.turn() !== this.ex.side, g = this.ex.goal
    if (g === 'free') { this.over = true; this.say(mate ? (iWon ? 'Xeque-mate. Você venceu.' : 'Xeque-mate. A engine venceu.') : c.isStalemate() ? 'Empate por afogamento.' : 'Empate.'); this.btns(); return this.done?.(this.result(false)) }
    if (iWon) return this.finish('Xeque-mate.')
    if (!mate && g === 'draw') return this.finish(c.isStalemate() ? 'Afogamento: empate.' : 'Empate.')
    if (!mate && g === 'plan') return this.finish('Empate.')
    const why = mate ? 'levou mate' : c.isStalemate() ? 'afogou o rei: empate' : 'terminou em empate'
    this.err++; this.bad = { before, best: was.best, reply: byReply }; this.say(`Assim você ${why}.`, 'bad'); this.btns()
  }
  mistake(before, m, was, e) {
    this.err++; this.bad = { before, best: was.best }
    this.log.push({ fen: before, move: m.san, best: sanOf(before, was.best), loss: +Math.max(0, was.x - (1 - e.x)).toFixed(2) })
    const what = { win: 'deixa escapar a vitória', draw: 'perde o empate', plan: 'piora a sua posição' }[this.ex.goal]
    this.say(`${m.san} ${what}. O adversário segue com ${pvText(this.b.chess.fen(), e.pv, 3)}.`, 'bad'); this.btns()
  }
  retry() {
    if (this.ex.goal === 'free' && !this.b.active) return
    const c = this.b.chess, back = () => { this.b.back(); this.sans.pop() }
    if (!this.sans.length) return
    do back(); while (c.turn() !== this.ex.side && this.sans.length)
    this.bad = null; this.n = Math.max(0, this.n - 1); this.promoted = this.sans.some((s, i) => s.includes('=') && (i % 2 === 0) === (this.ex.fen.split(' ')[1] === this.ex.side))
    this.sync(); this.say(this.goalText()); this.btns()
    this.first().catch(e => this.fail(e))
  }
  async show() { const { before, best } = this.bad; this.retry(); await this.curP?.catch(() => {}); if (!this.alive) return; this.b.hint = best.slice(0, 2); this.b.last = [best.slice(0, 2), best.slice(2, 4)]; this.b.draw(); this.say(`O lance era ${sanOf(before, best)}. Jogue-o e continue.`) }
  async hint() { if (!this.b.active) return; const e = await this.curP.catch(() => null); if (!e || !this.alive || !this.b.active) return; if (this.ex.goal !== 'free') this.err += .5; this.b.hint = e.best.slice(0, 2); this.b.draw(); this.say('Mexa a peça destacada.') }
  async quit() {
    if (!this.b.active) return
    this.b.active = false; this.say('Calculando a solução…')
    const f = this.b.chess.fen(), e = await evaluate(this.pos, 1500).catch(er => this.fail(er)); if (!e || !this.alive) return
    this.gave = true; this.finish('Solução: ' + pvText(f, e.pv, 9) + '.')
  }
  result() { return { err: Math.floor(this.err), gave: !!this.gave, sug: this.gave || this.err >= 2 ? 1 : this.err >= 1 ? 2 : 3, fen: this.b.chess.fen(), last: this.b.last, sans: this.sans, log: this.log, msg: this.$('.turn').textContent } }
  finish(t) { this.over = true; this.b.active = false; this.say(t + (this.err >= 1 ? ` ${Math.floor(this.err)} ${Math.floor(this.err) === 1 ? 'erro' : 'erros'} no caminho.` : ''), 'good'); this.btns(); this.done?.(this.result()) }
}
