// As tarefas de visualização: tocar na casa, lembrar a posição que sumiu, seguir lances e resolver sem ver as peças.
// Recebem o mesmo que as de widgets.js: (raiz, pergunta, fim(pontos, resposta), resposta anterior).
import { Board, Chess, lineText } from '../board.js'
import { Line } from '../line.js'
import { esc, rich, line } from '../render.js'
import { som } from '../som.js'

const VAZIO = '8/8/8/8/8/8/8/8 w - - 0 1', ESPIA = 2200, LEITURA = 2500
const nota = (erros, espiou) => Math.max(0, Math.round((erros ? .5 : 1) * (espiou ? .7 : 1) * (erros > 1 || espiou > 2 ? 0 : 1) * 100) / 100)
const mistura = n => Array.from({ length: n }, (_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1])

class Base {
  constructor(root, q, fim, ant) {
    Object.assign(this, { root, q, fim, err: 0, viu: 0, feito: !!ant, achou: new Set() })
    root.innerHTML = '<div class="pb0"></div><div class="ceg"></div>'; this.pb = root.firstChild; this.c = root.lastChild
    this.pb.classList.toggle('nu', !!q.nu)
    root.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b && !b.disabled) return this[b.dataset.c]?.(b.dataset.n); const s = e.target.closest('.pb0 [data-sq]')?.dataset.sq; if (s) this.casa?.(s) })
    if (ant) return this.mostra(ant)
    this.monta(q.fen || VAZIO)
    q.ver ? this.olha() : q.lances ? this.le() : this.pergunta()
  }
  get vivo() { return this.root.isConnected && !this.feito }
  /** Um tabuleiro novo no mesmo lugar, sem mudar de tamanho. */
  monta(fen, cego) { if (!this.b) this.b = new Board(this.pb, { fen, flip: !!this.q.flip, active: false, blind: !!cego }); else { this.b.blind = !!cego; this.b.marca = null; this.b.set(fen) } }
  // ---------- 1. olhar ----------
  olha() {
    const ms = this.q.ver * 1000 + LEITURA; this.c.innerHTML = `<div class="tempoC"><i style="animation-duration:${ms}ms"></i></div><button class="cta wide" data-c="guardei">Já guardei</button>`
    this.tm = setTimeout(() => this.vivo && this.guardei(), ms)
  }
  guardei() { clearTimeout(this.tm); if (this.feito) return; if (this.q.depois) this.monta(this.q.depois); else { this.b.blind = true; this.b.draw() } som('passo'); this.q.lances ? this.le() : this.pergunta(); this.visivel() }
  /** Em telas baixas, traz a pergunta e as respostas para a vista. */
  visivel() { requestAnimationFrame(() => this.root.isConnected && this.c.scrollIntoView({ block: 'nearest', behavior: 'smooth' })) }
  // ---------- 2. ouvir os lances ----------
  le() {
    const q = this.q; this.i ??= 0; if (!q.parado) { this.b.blind = true; this.b.draw() }
    const n = this.i, L = q.lances, t = `${Math.floor(n / 2) + 1}${n % 2 ? '…' : '.'} ${L[n]}`
    this.c.innerHTML = `<p class="lanceC" role="status">${esc(t)}</p><p class="tip meio">${n % 2 ? 'Pretas' : 'Brancas'}, lance ${n + 1} de ${L.length}${q.parado ? '. As peças da tela não se mexem: ande com elas na cabeça.' : ''}</p><div class="row two"><button class="soft" data-c="antes" ${n ? '' : 'disabled'}>Anterior</button><button class="cta" data-c="depois">${n < L.length - 1 ? 'Próximo' : 'Já segui'}</button></div>`
  }
  antes() { this.i--; this.le() } depois() { if (++this.i < this.q.lances.length) return this.le(); this.i = 0; this.pergunta(); this.visivel() }
  reler() { const e = this.c.querySelector('.lidos'); e.hidden = !e.hidden }
  /** O que fica embaixo da pergunta: espiar e reler. */
  ajuda() { const q = this.q; return !q.fen ? '' : `${q.lances ? `<p class="lidos moves" hidden>${esc(lineText(q.fen, q.lances))}</p>` : ''}<div class="ajC"><button class="mini" data-c="espia">Espiar</button>${q.lances ? '<button class="mini" data-c="reler">Reler os lances</button>' : ''}</div>` }
  /** Mostra as peças por um instante. Vale menos pontos. */
  espia() {
    if (this.feito || this.esp) return; this.viu++; const b = this.b, era = [b.chess.fen(), b.blind, b.marca], x = this.root.querySelector('[data-c=espia]')
    this.esp = true; if (x) x.disabled = true; b.blind = false; b.set(this.q.lances ? this.q.final : this.q.fen); b.marca = null; b.draw()
    setTimeout(() => { this.esp = false; if (!this.vivo) return; b.set(era[0]); b.blind = era[1]; b.marca = era[2]; b.draw(); if (x) x.disabled = false }, ESPIA)
  }
  // ---------- 4. mostrar tudo ----------
  mostra(r) { this.feito = true; clearTimeout(this.tm); const q = this.q; this.monta(q.depois || q.final || q.fen || VAZIO); this.pb.classList.remove('nu'); this.solucao(r) }
  explica(r) { const q = this.q; return `${r.msg ? `<p class="turn">${esc(r.msg)}</p>` : ''}${q.lances ? `<p class="moves">${esc(lineText(q.fen, q.lances))}</p>` : ''}${q.back ? `<p class="tip">${line(q.back)}</p>` : ''}` }
}

/** Tocar em uma ou mais casas. */
class Casa extends Base {
  pergunta() { const q = this.q; this.pede = true; this.c.innerHTML = `${q.perg ? `<div class="pergC">${rich(q.perg)}</div>` : ''}<p class="turn" role="status">${q.alvos.length > 1 ? `Faltam ${q.alvos.length} casas.` : ''}</p>${this.ajuda()}` }
  casa(s) {
    const q = this.q, b = this.b, t = this.c.querySelector('.turn'); if (this.feito || !this.pede || this.esp || this.achou.has(s)) return
    if (q.alvos.includes(s)) {
      this.achou.add(s); b.certa = [...this.achou]; b.draw(); const f = q.alvos.length - this.achou.size; if (f) { som('passo'); t.textContent = f > 1 ? `Faltam ${f} casas.` : 'Falta uma casa.'; return }
      return this.acaba(nota(this.err, this.viu), this.err ? 'Achou, com um erro no caminho.' : '')
    }
    this.err++; const el = this.pb; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); som('errado', 5)
    if (this.err > 1) return this.acaba(0, `Você tocou em ${s}.`)
    t.textContent = `Você tocou em ${s}. Tente mais uma vez.`
  }
  acaba(pt, msg) { if (this.feito) return; this.feito = true; this.fim(pt, { msg }) }
  solucao(r) { this.b.certa = this.q.alvos; this.b.draw(); this.c.innerHTML = this.explica(r) }
}

/** A posição some, e a pergunta tem alternativas. */
class Cego extends Base {
  pergunta() { const q = this.q; this.ordem = mistura(q.options.length); const casa = /\*\*([a-h][1-8])\*\*/.exec(q.perg)?.[1]; this.b.marca = casa ? [casa] : null; this.b.draw(); this.c.innerHTML = `<div class="pergC">${rich(q.perg)}</div><div class="opts dois">${this.ordem.map(i => `<button data-c="escolhe" data-n="${i}">${rich(q.options[i])}</button>`).join('')}</div>${this.ajuda()}` }
  escolhe(n) { if (this.feito) return; this.feito = true; const ok = +n === this.q.correct; this.fim(ok ? nota(0, this.viu) : 0, { n: +n, ordem: this.ordem }) }
  solucao(r) { const q = this.q; const casa = /\*\*([a-h][1-8])\*\*/.exec(q.perg)?.[1]; this.b.marca = casa ? [casa] : null; this.b.draw(); this.c.innerHTML = `<div class="pergC">${rich(q.perg)}</div><div class="opts dois">${(r.ordem || q.options.map((_, i) => i)).map(i => `<button disabled class="${i === q.correct ? 'ok' : i === r.n ? 'no' : ''}">${rich(q.options[i])}${i === q.correct ? '<em>certa</em>' : i === r.n ? '<em>sua resposta</em>' : ''}</button>`).join('')}</div>${this.explica(r)}` }
}

/** Um problema de tabuleiro resolvido sem ver as peças. */
class LanceCego extends Base {
  constructor(root, q, fim, ant) { super(root, { ...q, flip: q.side === 'b' }, fim, ant) }
  olha() { super.olha(); this.c.insertAdjacentHTML('afterbegin', `<p class="turn">Você joga de ${this.q.side === 'w' ? 'brancas' : 'pretas'}.</p>`) }
  pergunta() {
    this.pb.remove(); this.c.innerHTML = '<div class="lin"></div><div class="ajC"><button class="mini" data-c="espia">Espiar</button></div>'
    this.l = new Line(this.c.firstChild, this.q, (pt, res) => { if (this.feito) return; this.feito = true; const v = pt ? nota(pt < 1 ? 1 : 0, this.viu) : 0; setTimeout(() => this.root.isConnected && this.fim(v, { res }), 350) }, { est: {}, blind: true }); this.b = this.l.b
  }
  espia() { const b = this.b; if (this.feito || this.esp) return; this.viu++; this.esp = true; const x = this.root.querySelector('[data-c=espia]'); x.disabled = true; b.blind = false; b.draw(); setTimeout(() => { this.esp = false; if (!this.vivo) return; b.blind = true; b.draw(); x.disabled = false }, ESPIA) }
  mostra(r) { this.feito = true; this.pb.remove(); this.c.innerHTML = '<div class="lin"></div>'; new Line(this.c.firstChild, this.q, () => 0, { est: { i: this.q.moves.length, res: r.res || { pt: 0, msg: 'Esta é a solução. Use as setas para rever.' } } }) }
}

/** Fim do curso: abre uma partida às cegas. */
class Jogue { constructor(root, q, fim, ant) { root.innerHTML = `<p>${line(q.perg)}</p><div class="fileira">${q.modos.map(([k, t]) => `<button class="${k === q.modos[0][0] ? 'cta' : 'soft'} wide" data-a="cegoJoga" data-v="${k}">${t}</button>`).join('')}</div>`; if (!ant) setTimeout(() => root.isConnected && fim('pula', {}), 0) } }

export const CEGAS = { casa: Casa, cego: Cego, lcego: LanceCego, jogue: Jogue }
export const NOMES_CEGAS = { casa: 'Ache a casa', cego: 'Lembre a posição', lcego: 'Resolva sem ver', jogue: 'Partida às cegas' }
