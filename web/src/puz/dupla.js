// A dupla dos puzzles: o seu duelista e a Capi, que conversa, dá as dicas e comemora junto.
import { cfg } from '../store.js'
import { esc } from '../render.js'
import { Palco } from '../palco.js'
import { REACOES } from '../duelista.js'
import { confetti } from '../fx.js'
import { pistas, consolo, dicaDe } from './pistas.js'

const F = {
  dica2: ['É a peça destacada. Veja todas as casas que ela alcança.', 'Teste a peça destacada: xeque, captura ou ameaça?'],
  certo: ['Isso! Continue.', 'Era esse. E agora?', 'Boa! Falta terminar.'], mate: ['Ganha, mas o mate pedido é mais rápido. Procure!', 'Quase! Dá para acabar antes disso.'],
  calma: ['Pode pensar. Eu espero.', 'Sem pressa. Imagine a resposta dele antes de mexer.', 'Olhe o tabuleiro inteiro, até os cantos.'], trava: ['Travou? Toque em Dica que eu ajudo.'],
  bom: ['Isso!', 'Mandou bem!', 'Achou!', 'Que lance!', 'Boa!'], ajuda: ['Saiu! Da próxima vez, sem ajuda.', 'Resolvido, com uma forcinha.'], mau: ['Acontece. Veja a solução com as setas.', 'Esse era chato. Veja com calma como era.', 'Errar aqui é melhor que errar na partida.'],
  reage: { oi: 'Oi! Vamos achar esse lance.', vem: 'Vem! A gente resolve.', risada: 'Ha! Agora concentra.', uau: 'Pois é, posição bonita.', palmas: 'Guarda as palmas para depois do lance!', respeito: 'Respeito. Agora, o lance.', medo: 'Calma, eu estou aqui.', ginga: 'Adoro essa dança!' },
}
const NR = Object.keys(REACOES), ult = {}
const uma = (k, T = F[k]) => { const L = T.filter(x => x !== ult[k] || T.length < 2); return ult[k] = L[Math.random() * L.length | 0] }

export class Dupla extends Palco {
  constructor(raiz) { super(raiz, { bot: 'capi' }) }
  diga(t, h = 'ok', ms = 2600 + t.length * 60) {
    this.humor(h, ms || 1e8); const e = this.$('.ditoP'); this.bandeja(false); e.innerHTML = esc(t); e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''
    clearTimeout(this.tD); if (ms) this.tD = setTimeout(() => { e.hidden = true }, ms)
  }
  /** Chamado pelo palco: a pessoa reagiu ou cutucou a Capi. */
  diz(oque) { if (oque === 'cutuca' || oque === 'toque') return this.diga(this.livre ? 'Vamos para o próximo?' : this.fala(), 'pensa'); return false }
  /** Algo que ajuda neste lance deste puzzle. Com uma pista só, alterna com uma frase neutra para não repetir. */
  fala() { const L = this.q ? pistas(this.q, this.onde?.()) : []; return uma('fala', L.length > 1 ? L : [...L, ...F.calma]) }
  reage(i) { if (Date.now() - (this.tR || 0) < 900) return; this.tR = Date.now(); this.bandeja(false); this.eu(NR[i]); this.balao('.pEu', i); this.depois(700, () => this.diga(F.reage[NR[i]] || this.fala(), 'feliz')) }
  novo(q) { this.q = q; this.livre = false; this.nd = 0; this.$('.ditoP').hidden = true; this.h = ''; this.humor('ok') }
  aviso(k) {
    if (k === 'dica') { this.eu('oi'); this.balao('.pEu', NR.indexOf('oi')); const d = dicaDe(this.q, this.onde?.()); return this.depois(420, () => !this.livre && this.diga(this.nd++ || !d ? uma('dica2') : d, 'pensa', 9000)) }
    if (k === 'erro') { this.eu('medo'); return this.diga(uma('erro', consolo(this.q, this.onde?.())), 'triste') }
    if (k === 'certo') this.eu('vem'); this.diga(uma(k), k === 'certo' ? 'feliz' : 'pensa')
  }
  /** Parou para pensar: a Capi fala uma vez e, bem depois, oferece ajuda. */
  tempo(s) { if (cfg.semFalas || this.livre || !this.$('.ditoP').hidden) return; if (s >= 100 && this.nt < 2) { this.nt = 2; this.diga(uma('trava'), 'pensa') } else if (s >= 40 && !this.nt) { this.nt = 1; this.diga(uma('calma'), 'pensa') } else if (s < 2) this.nt = 0 }
  fecha(bom, limpo, seq, frase) {
    this.livre = true; const festa = bom && seq && seq % 5 === 0
    this.eu(bom ? festa ? 'ginga' : 'palmas' : 'uau'); if (bom) { this.balao('.pEle', NR.indexOf('palmas')); const b = this.$('.pEle'); b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula') } if (festa) confetti()
    this.diga(`${bom ? seq > 2 ? `${seq} seguidos!` : uma('bom') : limpo ? uma('ajuda') : uma('mau')} ${frase}`, bom || limpo ? 'feliz' : 'triste', this.raiz.matches('.baixo, .medio') ? 5000 : 0)
  }
}
