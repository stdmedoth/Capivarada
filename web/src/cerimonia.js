// A entrega da medalha: o professor da unidade entra em cena e pendura a medalha no seu duelista.
// E o duelista nas telas de fim, ao lado de quem ensinou.
import { fundo } from './cenario.js'
import { boneco, QUEM } from './elenco.js'
import { Duelista, REACOES, desenha } from './duelista.js'
import { cfg } from './store.js'
import { meuVisual, tenho } from './loja.js'
import { esc } from './render.js'
import { som } from './som.js'
import { calm, confetti } from './fx.js'

/** Medalha com o rosto do professor. nivel: 1 prata, 2 ouro. Desenho de 100 por 100. */
export const medalhaDe = (quem, nivel) => {
  const [fora, luz, borda] = nivel > 1 ? ['#FFC445', '#FFE59A', '#B8780A'] : ['#C5CFE0', '#EEF2F9', '#7C89A6']
  const dentes = Array.from({ length: 20 }, (_, i) => { const a = i * Math.PI / 10; return `<circle cx="${(50 + 42 * Math.cos(a)).toFixed(1)}" cy="${(50 + 42 * Math.sin(a)).toFixed(1)}" r="7"/>` }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="800" height="800"><defs><clipPath id="mq"><circle cx="50" cy="50" r="32"/></clipPath></defs><g fill="${borda}">${dentes}</g><circle cx="50" cy="50" r="43" fill="${fora}" stroke="${borda}" stroke-width="2.500"/><path d="M16 40A36 36 0 0 1 60 15" stroke="${luz}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="50" cy="50" r="33.500" fill="#F3F6FC" stroke="${borda}" stroke-width="3"/><g clip-path="url(#mq)">${boneco(quem, { cab: true, h: 'feliz' }).replace('<svg ', '<svg x="17" y="19" width="66" height="70" ')}</g></svg>`
}
const espera = ms => new Promise(r => setTimeout(r, ms)), CAI = 'cubic-bezier(.5,0,.9,.5)', SOLTA = 'cubic-bezier(.2,.8,.3,1)', MOLA = 'cubic-bezier(.3,1.6,.5,1)'

export function cerimonia(U) {
  const { A, sheet } = U, layer = document.querySelector('#layer')
  let viva = null
  /** o: { quem, cor, medalha (svg), titulo, sub, ouro, cartaz } */
  U.premia = async o => {
    const nome = o.quem === 'capi' ? 'Capi' : QUEM[o.quem]?.[0] || '', eu = viva = { o }
    layer.innerHTML = `<div class="cerim" role="dialog" aria-modal="true" aria-label="${esc(o.titulo)}" style="--cor:${o.cor}"><div class="raios"></div><div class="palcoC"><div class="dq cEu"></div><div class="cProf">${boneco(o.quem, { h: 'ok' })}</div><i class="cMed">${o.medalha}</i></div><div class="cTxt"><h1>${esc(o.titulo)}</h1><p>${esc(o.sub)}</p>${nome ? `<small>${o.quem === 'capi' ? 'Entregue pela Capi' : `Entregue por ${esc(nome)}`}</small>` : ''}</div><div class="cPe"><button class="cta wide" data-a="cerFim">Continuar</button><button class="ghost" data-a="cerMostra">Compartilhar</button></div></div>`
    const R = layer.firstElementChild, q = s => R.querySelector(s), prof = q('.cProf'), med = q('.cMed'), alvo = q('.cEu'), D = new Duelista(document.createElement('div'), meuVisual(), { espelho: false }); D.semCoroa = true; alvo.append(D.el); eu.D = D
    const fim = () => { med.remove(); D.medalha(o.medalha); prof.innerHTML = boneco(o.quem, { h: 'feliz' }); R.classList.add('pronta') }
    if (calm()) { fim(); D.toca('vitoria', true); som('medalha', o.ouro); return }
    const vivo = () => viva === eu && R.isConnected
    // Um toque adianta para o final.
    eu.pula = () => { if (R.classList.contains('pronta')) return; eu.pulou = true; prof.getAnimations().forEach(a => a.finish()); fim(); D.toca('vitoria'); som('medalha', o.ouro) }
    R.addEventListener('click', e => { if (!e.target.closest('button')) eu.pula() })
    const segue = async ms => { await espera(ms); return vivo() && !eu.pulou }
    D.toca('parado'); som('sequencia')
    if (!await segue(420)) return
    // Entra andando, em quatro passos.
    const W = R.clientWidth, passos = 4, K = [{ transform: `translate(${W * .6}px,0)`, easing: SOLTA }]
    for (let i = 1; i <= passos; i++) { const x = W * .6 * (1 - i / passos), m = W * .6 * (1 - (i - .5) / passos); K.push({ transform: `translate(${m}px,-16px) rotate(${i % 2 ? -4 : 3}deg)`, easing: CAI }, { transform: `translate(${x}px,0)`, easing: SOLTA }) }
    prof.style.opacity = 1; prof.animate(K, { duration: 1050, fill: 'both' }); for (let i = 0; i < passos; i++) setTimeout(() => vivo() && !eu.pulou && som('passo'), 240 * (i + 1))
    if (!await segue(1120)) return
    // Mostra a medalha no alto.
    prof.innerHTML = boneco(o.quem, { h: 'feliz' }); const P = prof.getBoundingClientRect(), B = q('.palcoC').getBoundingClientRect(), mx = P.left - B.left + P.width * .16, my = P.top - B.top + P.height * .16
    med.style.left = mx + 'px'; med.style.top = my + 'px'; med.style.opacity = 1; som('bonus'); med.animate([{ transform: 'translate(-50%,-50%) scale(0) rotate(-120deg)' }, { transform: 'translate(-50%,-50%) scale(1) rotate(0)' }], { duration: 480, easing: MOLA, fill: 'both' }); D.reage('uau')
    if (!await segue(1150)) return
    // Curva a cabeça para receber, e a medalha viaja em arco até o peito.
    D.toca('recebe'); if (!await segue(430)) return
    const E = alvo.getBoundingClientRect(), dx = E.left - B.left + E.width * .5 - mx, dy = E.top - B.top + E.height * .7 - my, esc1 = E.width * 54 / 260 / med.offsetWidth
    med.animate([0, .25, .5, .75, 1].map(t => ({ transform: `translate(-50%,-50%) translate(${dx * t}px,${dy * t - Math.sin(t * Math.PI) * 74}px) scale(${1 + (esc1 - 1) * t}) rotate(${-360 * t}deg)` })), { duration: 620, easing: 'cubic-bezier(.45,0,.75,.7)', fill: 'forwards' })
    if (!await segue(610)) return
    fim(); som('medalha', o.ouro); const an = document.createElement('i'); an.className = 'cLuz'; an.style.left = mx + dx + 'px'; an.style.top = my + dy + 'px'; q('.palcoC').append(an); setTimeout(() => an.remove(), 800)
    if (!await segue(260)) return
    D.toca('vitoria'); confetti(!!o.ouro)
  }
  const sai = f => { const v = viva; viva = null; const e = layer.querySelector('.cerim'); if (!e) return f?.(v); if (calm()) { layer.innerHTML = ''; return f?.(v) } e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = () => { if (layer.contains(e)) layer.innerHTML = ''; v?.D.solta(); f?.(v) } }
  Object.assign(A, { cerFim: () => sai(() => { U.conqFila?.(); U.depoisDaMedalha?.() }), cerMostra: () => sai(v => U.cartaz('medalha', v.o)) })

  /** O duelista inteiro, em um palco, com a entrada para montar. Tocar nele faz uma graça. */
  U.palcoDuo = () => `<section class="palcoDuo"><div class="pdC">${fundo()}<button class="dq" data-a="duMexe" data-cena="parado" aria-label="Seu duelista. Toque para ele reagir"></button></div><div class="pdT"><h2>${cfg.duelista ? 'Meu duelista' : 'Crie seu duelista'}</h2><p>${cfg.duelista ? 'Ele luta nos duelos, recebe as medalhas e aparece para os amigos.' : 'Escolha rosto, cabelo, roupa e movimentos. Ele joga os duelos e recebe as medalhas por você.'}</p><button class="cta" data-a="loja">${cfg.duelista ? 'Mudar o visual' : 'Montar agora'}</button></div></section>`
  A.duMexe = () => { const D = cenas.get(U.top())?.get('parado'), L = Object.keys(REACOES).filter(k => tenho('rea', k)); D?.reage(L[Math.random() * L.length | 0]); som('cutuca') }
  /** No início, até a pessoa montar o dela. */
  U.duoCard = () => cfg.duelista || !cfg.seeded ? '' : `<button class="resume duoC" style="--c:#C2A0FF" data-a="loja"><i class="dq">${desenha(meuVisual(), { busto: true })}</i><span><b>Crie seu duelista</b><small>Rosto, cabelo, roupa e movimentos do seu personagem</small></span></button>`
  /** <div class="dq" data-cena="vitoria"> vira o duelista de verdade. Ele fica guardado na tela, para não recomeçar a cada desenho. */
  const cenas = new WeakMap()
  U.cenas = v => document.querySelectorAll('#app [data-cena], #layer [data-cena]').forEach(e => { if (e.firstChild) return; const cena = e.dataset.cena, k = (e.closest('#layer') ? 'folha:' : '') + cena, m = cenas.get(v) || new Map(); cenas.set(v, m); let D = m.get(k); if (!D) { D = new Duelista(document.createElement('div'), meuVisual()); D.semCoroa = true; D.cod = cfg.duelista; m.set(k, D); setTimeout(() => D.toca(cena), 260) } if (D.cod !== cfg.duelista) { if (D.cod !== undefined) D.veste(meuVisual()); D.cod = cfg.duelista || '' } e.append(D.el); if (!D.an.length) D.toca(cena, true) })
  /** Para folhas: um duelista novo, já com a medalha. */
  U.comMedalha = svg => { const e = document.querySelector('#layer .comM'); if (!e) return; const D = new Duelista(document.createElement('div'), meuVisual()); D.semCoroa = true; D.medalha(svg); e.append(D.el); D.toca('vitoria') }
  /** Troca o visual do duelista que está na tela, sem recomeçar o movimento. */
  U.duVeste = () => { const D = cenas.get(U.top())?.get('parado'); if (D) { D.veste(meuVisual()); D.cod = cfg.duelista || '' } }
  /** O duelista da tela atual reage. */
  U.duReage = k => setTimeout(() => cenas.get(U.top())?.get('parado')?.reage(k), 60)
  void sheet
}
