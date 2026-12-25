// A dupla dos puzzles: o seu duelista e a Capi, que conversa, dá as dicas e comemora junto.
import { cfg } from '../store.js'
import { esc } from '../render.js'
import { Palco } from '../palco.js'
import { REACOES } from '../duelista.js'
import { confetti } from '../fx.js'

/** A dica de cada tema, do mais específico ao mais geral. */
const DICAS = [
  ['sufocado', 'O rei dele está cercado pelas próprias peças. Quem dá xeque pulando por cima?'], ['corredor', 'Olhe a última fila. O rei dele tem para onde sair?'], ['duplo', 'Uma peça só pode dar dois xeques de uma vez se abrir a linha de outra.'],
  ['garfo', 'Procure uma casa de onde uma peça sua ataca duas ao mesmo tempo.'], ['cravada', 'Tem peça dele que não pode sair, porque atrás dela há algo maior. Aproveite.'], ['espeto', 'Ataque a peça maior. Quando ela sair, o que fica atrás?'],
  ['descoberto', 'Uma peça sua está na frente de outra. O que acontece se ela sair com ameaça?'], ['atracao', 'Existe uma casa ruim para o rei ou a dama dele. Como puxar para lá?'], ['desvio', 'Uma peça dele cuida de duas coisas. Obrigue ela a escolher.'],
  ['defensor', 'Quem segura a posição dele? Tire essa peça do caminho.'], ['presa', 'Uma peça dele quase não tem casa para fugir. Feche a porta.'], ['solta', 'Conte os defensores. Uma peça dele está sem nenhum, ou quase.'],
  ['promocao', 'Tem um peão perto do fim. O que falta para ele passar?'], ['quieto', 'Aqui não é xeque nem captura. Procure o lance calmo que cria uma ameaça.'], ['defesa', 'Primeiro veja o que ele ameaça. Só um lance segura tudo.'],
  ['m1', 'É mate em um. Teste cada xeque e veja se o rei tem fuga.'], ['mate', 'Tem mate. Comece pelos xeques que deixam poucas respostas.'], ['sac', 'Pode valer a pena entregar material. O que você ganha em troca?'], ['ataque', 'O roque dele tem um ponto fraco. Quantas peças suas chegam lá?'],
]
/** O texto da dica de um puzzle, pelo tema dele. */
export const dicaDe = q => DICAS.find(([x]) => q.t.includes(x))?.[1]
const F = {
  dica2: ['É a peça destacada. Veja todas as casas que ela alcança.', 'Teste a peça destacada: xeque, captura ou ameaça?'],
  erro: ['Quase. O que ele responderia depois disso?', 'Calma. Olhe de novo os xeques e as capturas.', 'Esse não. O que o último lance dele mudou?', 'Boa ideia, mas existe uma resposta. Procure um lance mais forçado.', 'Respira. Qual peça sua ainda não participou?'],
  certo: ['Isso! Continue.', 'Era esse. E agora?', 'Boa! Falta terminar.'], mate: ['Ganha, mas o mate pedido é mais rápido. Procure!', 'Quase! Dá para acabar antes disso.'],
  toque: ['Comece pelos xeques. Depois capturas, depois ameaças.', 'Qual peça dele está sem defesa?', 'O rei dele tem para onde fugir?', 'Conte: quem ataca e quem defende cada casa?', 'Antes de mexer, imagine a resposta dele.', 'Se um lance parece impossível, olhe de novo.'],
  espera: ['Sem pressa. Quais são todos os xeques?', 'Pode pensar. Eu espero.', 'Olhe as peças dele, uma por uma. Alguma ficou solta?'], trava: ['Travou? Toque em Dica que eu ajudo.'],
  bom: ['Isso!', 'Mandou bem!', 'Achou!', 'Que lance!', 'Boa!'], ajuda: ['Saiu! Da próxima vez, sem ajuda.', 'Resolvido, com uma forcinha.'], mau: ['Acontece. Veja a solução com as setas.', 'Esse era chato. Veja com calma como era.', 'Errar aqui é melhor que errar na partida.'],
  reage: { oi: 'Oi! Vamos achar esse lance.', vem: 'Vem! A gente resolve.', risada: 'Ha! Agora concentra.', uau: 'Pois é, posição bonita.', palmas: 'Guarda as palmas para depois do lance!', respeito: 'Respeito. Agora, os xeques.', medo: 'Calma, eu estou aqui.', ginga: 'Adoro essa dança!' },
}
const NR = Object.keys(REACOES), ult = {}
const uma = k => { const L = F[k].filter(x => x !== ult[k] || F[k].length < 2); return ult[k] = L[Math.random() * L.length | 0] }

export class Dupla extends Palco {
  constructor(raiz) { super(raiz, { bot: 'capi' }) }
  diga(t, h = 'ok', ms = 2600 + t.length * 60) {
    this.humor(h, ms || 1e8); const e = this.$('.ditoP'); this.bandeja(false); e.innerHTML = esc(t); e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''
    clearTimeout(this.tD); if (ms) this.tD = setTimeout(() => { e.hidden = true }, ms)
  }
  /** Chamado pelo palco: a pessoa reagiu ou cutucou a Capi. */
  diz(oque) { if (oque === 'cutuca' || oque === 'toque') return this.diga(!this.livre && this.q?.erro && Math.random() < .35 ? `Ele jogou ${this.q.erro}. O que essa peça deixou para trás?` : this.livre ? 'Vamos para o próximo?' : uma('toque'), 'pensa'); return false }
  reage(i) { if (Date.now() - (this.tR || 0) < 900) return; this.tR = Date.now(); this.bandeja(false); this.eu(NR[i]); this.balao('.pEu', i); this.depois(700, () => this.diga(F.reage[NR[i]] || uma('toque'), 'feliz')) }
  novo(q) { this.q = q; this.livre = false; this.nd = 0; this.$('.ditoP').hidden = true; this.h = ''; this.humor('ok') }
  aviso(k) {
    if (k === 'dica') { this.eu('oi'); this.balao('.pEu', NR.indexOf('oi')); const d = dicaDe(this.q); return this.depois(420, () => !this.livre && this.diga(this.nd++ || !d ? uma('dica2') : d, 'pensa', 9000)) }
    if (k === 'erro') { this.eu('medo'); return this.diga(uma('erro'), 'triste') }
    if (k === 'certo') this.eu('vem'); this.diga(uma(k), k === 'certo' ? 'feliz' : 'pensa')
  }
  /** Parou para pensar: a Capi fala uma vez e, bem depois, oferece ajuda. */
  tempo(s) { if (cfg.semFalas || this.livre || !this.$('.ditoP').hidden) return; if (s >= 100 && this.nt < 2) { this.nt = 2; this.diga(uma('trava'), 'pensa') } else if (s >= 40 && !this.nt) { this.nt = 1; this.diga(uma('espera'), 'pensa') } else if (s < 2) this.nt = 0 }
  fecha(bom, limpo, seq, frase) {
    this.livre = true; const festa = bom && seq && seq % 5 === 0
    this.eu(bom ? festa ? 'ginga' : 'palmas' : 'uau'); if (bom) { this.balao('.pEle', NR.indexOf('palmas')); const b = this.$('.pEle'); b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula') } if (festa) confetti()
    this.diga(`${bom ? seq > 2 ? `${seq} seguidos!` : uma('bom') : limpo ? uma('ajuda') : uma('mau')} ${frase}`, bom || limpo ? 'feliz' : 'triste', this.raiz.matches('.baixo, .medio') ? 5000 : 0)
  }
}
