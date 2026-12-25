// A entrada de uma partida: os dois chegam em cima de um tabuleiro, cada um com uma peça na mão. Um toque pula.
import { cfg } from './store.js'
import { esc } from './render.js'
import { boneco } from './elenco.js'
import { Duelista } from './duelista.js'
import { maquina, Palco } from './palco.js'
import { fundo } from './cenario.js'
import { som } from './som.js'
import { meuVisual } from './loja.js'

const DELE = { capi: 'p', mico: 'n', tuca: 'b', bola: 'r', gil: 'q', nina: 'b', raul: 'k', dora: 'q', caio: 'k', pinta: 'n', max: 'q' }, MINHA = 'knqr'
/** Quando dá para emendar "erguer a peça" em cada entrada comprada na loja. */
const CORTE = { salto: 880, corrida: 1340, giro: 1080, raio: 920 }
const espera = ms => new Promise(r => setTimeout(r, ms))

/** o: { eu: 'w'|'b', nomes: [meu, dele], subs: [meu, dele], bot | vis, curta }. Resolve quando a tela da partida já está à vista. */
export async function entrada(o) {
  if (document.documentElement.dataset.anim === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const eu = o.eu === 'b' ? 'b' : 'w', ele = eu === 'w' ? 'b' : 'w', minha = MINHA[Math.random() * 4 | 0], dela = o.bot ? DELE[o.bot] || 'k' : MINHA[Math.random() * 4 | 0]
  const peca = c => `<svg viewBox="0 0 40 40"><use href="#${c}"/></svg>`, nome = (i, q) => `<div class="enN" data-q="${i ? 'ele' : 'eu'}"><i>${peca(q + 'k')}</i><span><b>${esc(o.nomes[i])}</b><small>${esc(o.subs?.[i] || '')}</small></span></div>`
  const e = document.createElement('div'); e.className = 'entraJ'; e.setAttribute('role', 'button'); e.setAttribute('aria-label', 'Pular a entrada')
  e.innerHTML = `<div class="enF">${fundo()}</div><div class="enC"><i></i></div>${nome(1, ele)}<div class="enP"><div class="enE"></div><div class="enD"></div><b class="enV">VS</b></div><div class="enT">${['r', 'n', 'b'].map((t, i) => `<i style="--i:${i}">${peca(eu + t)}</i>`).join('')}<u></u>${['b', 'n', 'r'].map((t, i) => `<i style="--i:${2 - i}">${peca(ele + t)}</i>`).join('')}</div>${nome(0, eu)}`
  document.body.append(e); const pausadas = e.getAnimations({ subtree: true }); pausadas.forEach(a => a.pause())
  // Primeiro o celular desenha tudo parado; só depois as animações começam. A partida embaixo fica escondida enquanto isso.
  await new Promise(r => { const t = setTimeout(r, 400); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); r() })) }); pausadas.forEach(a => a.play())
  let palco = null; const aquieta = () => { if (!palco && Palco.atual?.raiz.isConnected) { palco = Palco.atual; palco.quieto(true) } }; aquieta(); const espia = setTimeout(aquieta, 300)
  let pulou; const toque = new Promise(r => { pulou = r }), passa = ms => Promise.race([espera(ms), toque]); let fim = false
  e.addEventListener('click', () => { fim = true; pulou() })
  const vis = meuVisual(), D = new Duelista(document.createElement('div'), vis); e.querySelector('.enE').append(D.el); D.semCoroa = true; D.toca('entrada')
  const lado = e.querySelector('.enD'); let R = null; if (o.bot === 'bola') lado.classList.add('reto')
  if (o.bot) lado.innerHTML = o.bot === 'max' ? maquina('ok', ele + dela) : boneco(o.bot, { h: 'ok', peca: ele + dela })
  else { R = new Duelista(document.createElement('div'), o.vis, { espelho: true }); lado.append(R.el); R.semCoroa = true; R.toca('entrada') }
  som('chama', 0, .1)
  const t1 = CORTE[vis.ent] || 900, t2 = R ? CORTE[R.vis.ent] || 900 : t1
  if (R) setTimeout(() => !fim && R.ergue(ele + dela), t2)
  await passa(t1); if (!fim) { D.ergue(eu + minha); e.classList.add('enArmas'); await passa(Math.max(0, t2 - t1) + 260) }
  if (!fim) { e.classList.add('enBate'); som('medalha', 0); await passa(o.curta ? 600 : 1300) }
  // O jogo volta a se mexer um pouco antes de aparecer, para o trabalho não cair todo no mesmo instante.
  clearTimeout(espia); if (palco && !palco.fim) palco.quieto(false); if (!fim) await passa(150)
  e.classList.add('enSai'); await espera(fim ? 160 : 330); D.solta(); R?.solta(); e.remove(); void cfg
}
