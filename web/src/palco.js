// O palco embaixo do tabuleiro: o seu duelista de um lado e o adversário do outro, com falas e reações.
import { cfg } from './store.js'
import { esc } from './render.js'
import { boneco } from './elenco.js'
import { Duelista, REACOES } from './duelista.js'
import { fig } from './figuras.js'
import { som } from './som.js'
import { meuVisual, tenho } from './loja.js'
import { fundo } from './cenario.js'
import { fala, HUMOR, PROSA } from './falas.js'

/** A engine sem personagem ganha um corpo simples: uma tela com olhos. */
export function maquina(h = 'ok', peca) {
  const K = '#171B3D', L = '#7CF0C4', t = (d, w = 6) => `<path d="${d}" stroke="${L}" stroke-width="${w}"/>`
  const olhos = h === 'feliz' ? t('M88 96q10-14 20 0M132 96q10-14 20 0') : h === 'triste' ? t('M90 90l16 6M150 90l-16 6') : h === 'dorme' ? t('M88 94h20M132 94h20') : h === 'pensa' ? t('M96 84v12M144 84v12') + `<circle cx="120" cy="116" r="4" fill="${L}" stroke="none"/>` : `<circle cx="98" cy="92" r="8" fill="${L}" stroke="none"/><circle cx="142" cy="92" r="8" fill="${L}" stroke="none"/>`
  return `<svg class="bon h-${h}" viewBox="0 0 240 280" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse class="b-som" cx="120" cy="272" rx="62" ry="7" fill="${K}" opacity=".14"/><g class="b-tudo"><path d="M100 226v36M140 226v36" stroke="#5A6488" stroke-width="16"/><path d="M88 264h22M130 264h22" stroke="${K}" stroke-width="13"/><g class="b-esq" style="transform-origin:74px 176px"><path d="M74 176q-26 14-20 44" stroke="#8C97BC" stroke-width="16"/></g><g class="b-dir" style="transform-origin:166px 176px"><path d="M166 176q26 14 20 44" stroke="#8C97BC" stroke-width="16"/></g><rect x="70" y="156" width="100" height="78" rx="24" fill="#B9C3E2"/><path d="M110 180h20v6h-5q1 10 7 16h-24q6-6 7-16h-5z" fill="${K}"/><g class="b-cab" style="transform-origin:120px 150px"><path d="M120 48V28" stroke="#8C97BC" stroke-width="6"/><circle cx="120" cy="24" r="9" fill="#FF7A5C"/><rect x="58" y="48" width="124" height="100" rx="30" fill="#DDE4F7"/><rect x="70" y="62" width="100" height="70" rx="20" fill="${K}"/>${olhos}${h === 'feliz' ? t('M106 114q14 12 28 0', 5) : ''}</g></g>${peca ? `<g class="pecaM"><use href="#${peca}" width="40" height="40" transform="translate(150 152) scale(1.9)"/></g>` : ''}</svg>`
}
const corpo = (k, h) => k === 'max' ? maquina(h) : boneco(k, { h })
const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }, NR = Object.keys(REACOES)
/** A captura ganhou material de verdade, ou foi só uma troca? */
const ganhou = (c, m) => m.captured && VALOR[m.captured] >= 3 && (VALOR[m.captured] > VALOR[m.piece] + 1 || !c.isAttacked(m.to, m.color === 'w' ? 'b' : 'w'))

export class Palco {
  /** o: { bot: chave } ou { vis: visual do rival }, aoReagir(número da reação) } */
  constructor(raiz, o) {
    Palco.atual = this; Object.assign(this, { raiz, o, ult: -9, disse: new Set(), T: [] })
    raiz.innerHTML = `${fundo()}<div class="ditoP" role="status" aria-live="polite" hidden></div><button class="pEu" data-a="plAbre" aria-label="Seu duelista. Toque para reagir"></button><div class="pEle">${o.bot ? `<button data-a="plToca" aria-label="Cutucar o adversário"></button>` : '<div></div>'}</div><button class="pX" data-a="plEsconde" aria-label="Esconder os personagens"><svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button class="pRe" data-a="plAbre" aria-label="Reagir">${fig('waving-hand')}</button><div class="reaP" role="group" aria-label="Reações" hidden>${NR.map((k, i) => tenho('rea', k) ? `<button data-a="plReage" data-v="${i}" aria-label="${REACOES[k][0]}">${fig(REACOES[k][1])}</button>` : '').join('')}</div>`
    this.$ = s => raiz.querySelector(s); this.Deu = this.duelista(this.$('.pEu'), meuVisual())
    // O personagem tem um tamanho só durante a partida. Com altura, a fala fica por cima dele; sem altura, ao lado do rival.
    const mede = () => { const h = raiz.clientHeight; if (h) { raiz.style.setProperty('--ph', h + 'px'); raiz.classList.toggle('baixo', h < 104); raiz.classList.toggle('medio', h < 168) } }; mede(); if (window.ResizeObserver) (this.ro = new ResizeObserver(mede)).observe(raiz)
    if (o.bot) this.humor('ok'); else this.Dele = this.duelista(this.$('.pEle > *'), o.vis)
  }
  duelista(e, vis) { const D = new Duelista(document.createElement('div'), vis); D.semCoroa = false; e.append(D.el); D.toca('entrada'); return D }
  /** Durante a entrada da partida, tudo aqui embaixo fica parado: o celular só anima o que aparece. */
  quieto(on) { this.raiz.classList.toggle('quieto', on); if (on) { this.Deu.solta(); this.Dele?.solta() } else this.volta() }
  /** Depois de um redesenho os movimentos param; aqui eles voltam. */
  volta() { for (const D of [this.Deu, this.Dele]) if (D && !D.an.length) D.toca(D.base || 'parado', true) }
  depois(ms, f) { this.T.push(setTimeout(() => this.raiz.isConnected && f(), ms)) }
  humor(h, ms) { if (!this.o.bot || this.h === h) { if (ms) this.descansa(ms); return } this.h = h; this.$('.pEle > *').innerHTML = corpo(this.o.bot, h); if (ms) this.descansa(ms) }
  descansa(ms) { clearTimeout(this.tH); this.tH = setTimeout(() => this.raiz.isConnected && !this.fim && this.humor('ok'), ms) }
  balao(lado, i) { const e = this.$(lado), k = NR[i]; if (!REACOES[k]) return; e.querySelector('.balaoR')?.remove(); const b = document.createElement('span'); b.className = 'balaoR'; b.innerHTML = fig(REACOES[k][1]); e.append(b); setTimeout(() => b.remove(), 1900) }
  eu(k) { this.Deu.reage(k) }
  /** Reação que a pessoa escolheu. */
  reage(i) {
    if (Date.now() - (this.tR || 0) < 900) return; this.tR = Date.now(); this.bandeja(false); this.eu(NR[i]); this.balao('.pEu', i); som('cutuca'); this.o.aoReagir?.(i)
    if (this.o.bot) this.depois(850, () => this.diz({ oi: 'oi', vem: 'vem', risada: 'ri', ginga: 'ri', palmas: 'elogio', respeito: 'elogio', uau: 'elogio', medo: 'vem' }[NR[i]], { sempre: true }))
  }
  chega(i) { this.Dele?.reage(NR[i]); this.balao('.pEle', i) }
  bandeja(on = this.$('.reaP').hidden) { this.$('.reaP').hidden = !on; if (on) this.$('.ditoP').hidden = true }
  /** O robô fala. Sem sempre, respeita o quanto ele é de falar e não emenda uma fala na outra. */
  diz(oque, { peca, abertura, sempre, n = 0 } = {}) {
    const k = this.o.bot; if (!k || this.fim && !sempre) return false
    this.humor(HUMOR[oque] || 'ok', 2600)
    if (cfg.semFalas || !sempre && (n - this.ult < 3 || Math.random() > PROSA[k])) return false
    const t = fala(k, oque, { peca, abertura, nome: (cfg.profile?.name || '').trim().split(/\s+/)[0] }); if (!t) return false
    if (!sempre) this.ult = n; const e = this.$('.ditoP'); this.bandeja(false); e.innerHTML = esc(t); e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''
    clearTimeout(this.tD); if (!this.fim) this.tD = setTimeout(() => { e.hidden = true }, 2600 + t.length * 55); return true
  }
  uma(oque, x) { if (this.disse.has(oque)) return false; this.disse.add(oque); return this.diz(oque, { ...x, sempre: true }) }
  /** Você jogou: o robô e o seu duelista reagem na hora. */
  meuLance(p, m) {
    const n = p.H.length; this.acorda(p); if (p.acabou) return
    if (ganhou(p.c, m)) { this.eu(m.captured === 'q' ? 'palmas' : 'ginga'); this.depois(450, () => m.captured === 'q' ? this.diz('dama', { sempre: true, n }) : this.diz('perde', { peca: m.captured, n })) }
    else if (p.c.inCheck()) { if (Math.random() < .5) this.eu('vem'); this.depois(300, () => this.diz('levou', { n })) }
  }
  /** Ele jogou. antes: chance que ele tinha depois do lance anterior; agora: a de agora. */
  lanceDele(p, m, { antes, agora, abertura } = {}) {
    const n = p.H.length; this.acorda(p); if (p.acabou) return
    if (p.c.inCheck() && Math.random() < .6) this.eu('medo')
    if (ganhou(p.c, m)) { if (m.captured === 'q') this.eu('uau'); return this.diz('toma', { peca: m.captured, n, sempre: m.captured === 'q' }) }
    if (n > 8 && antes != null && agora - antes > .24) return this.diz('falha', { n })
    if (n > 8 && antes != null && antes - agora > .24) return this.diz('bem', { n })
    if (p.c.inCheck()) return this.diz('xeque', { n })
    if (abertura && this.uma('abre', { abertura })) return
    if (n > 16 && agora > .88) return this.uma('ganha'); if (n > 16 && agora < .12) return this.uma('sofre')
    if (m.san.startsWith('O-O')) this.diz('roque', { n })
  }
  /** Tempo demais sem jogar: ele cochila e chama uma vez. */
  acorda(p) { clearTimeout(this.tS); if (this.h === 'dorme') this.humor('ok'); this.tS = setTimeout(() => { if (!this.raiz.isConnected || p.acabou || !this.o.bot) return; this.uma('espera'); clearTimeout(this.tH); this.humor('dorme') }, 45000) }
  /** r: 1 você venceu, 0 perdeu, .5 empate. */
  acaba(r) {
    this.T.forEach(clearTimeout); clearTimeout(this.tS); clearTimeout(this.tH); this.bandeja(false); this.fim = true
    this.Deu.toca(r === 1 ? 'vitoria' : r ? 'empate' : 'derrota'); this.Dele?.toca(r === 1 ? 'derrota' : r ? 'empate' : 'vitoria')
    this.diz(r === 1 ? 'perdeu' : r ? 'empate' : 'venceu', { sempre: true }); clearTimeout(this.tH)
  }
  para() { this.ro?.disconnect(); this.T.forEach(clearTimeout); [this.tS, this.tH, this.tD].forEach(clearTimeout); this.Deu.solta(); this.Dele?.solta() }
}
