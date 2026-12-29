// Sons do app, sintetizados na hora: nenhum arquivo de áudio, tudo de uma mesma família (marimba e sino).
import { N, cfg } from './store.js'
import { faisca } from './fx.js'
let cx, saida
const nivel = () => cfg.som === 'off' ? 0 : cfg.som === 'low' ? .35 : 1
/** Liga a saída num contexto (o do app, ou um de gravação para gerar os sons das notificações). */
export function mesa(c, vol = .7) {
  const g = c.createGain(), k = c.createDynamicsCompressor(), e = c.createDelay(.5), r = c.createGain(), f = c.createBiquadFilter()
  g.gain.value = vol; k.threshold.value = -14; k.ratio.value = 4; e.delayTime.value = .13; r.gain.value = .2; f.type = 'lowpass'; f.frequency.value = 2600
  g.connect(k); g.connect(e); e.connect(f); f.connect(r); r.connect(e); r.connect(k); k.connect(c.destination); return g
}
// O Android desliga a saída de áudio depois de um tempo em silêncio, e ligá-la demora mais do que dura um som de resposta: ele se perdia inteiro.
// Um fio de som, baixo demais para ouvir, segura a saída ligada enquanto a pessoa usa o app. Um minuto sem tocar na tela e ele para.
let fio = null, nasceu = 0
function segura(c) {
  const ate = c.currentTime + 60
  if (fio && fio.ate > c.currentTime + .1) { if (ate - fio.ate > 5) { fio.o.stop(ate); fio.ate = ate } return }
  const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 30; g.gain.value = .00004; o.connect(g); g.connect(c.destination); o.start(); o.stop(ate); fio = { o, ate }
}
let marco = null // relógio do áudio na última conferência
const solta = () => { try { cx?.close() } catch { /* já fechado */ } cx = saida = marco = fio = null }
function abre() { solta(); cx = new (window.AudioContext || window.webkitAudioContext)(); saida = mesa(cx); nasceu = performance.now() }
/** O celular pode calar o áudio sem avisar: numa ligação, ao trocar de fone, depois de um tempo parado. Se o relógio dele não anda, abre outro. */
function pronto() {
  if (!nivel()) return null
  try {
    const p = performance.now()
    if (!cx || cx.state === 'closed' || cx.state === 'running' && marco && p - marco.p > 300 && cx.currentTime - marco.t < .02) abre()
    if (!marco || p - marco.p > 300) marco = { p, t: cx.currentTime }
    saida.gain.value = nivel(); return cx
  } catch { return null }
}
/** Abre o áudio antes de precisar, num toque da pessoa. */
export const acordaSom = () => { const c = pronto(); if (!c) return; try { segura(c) } catch { /* sem áudio */ } if (c.state !== 'running') c.resume().catch(() => 0) }
/** Toca já, ou assim que o áudio acordar. Se ele não acordar, troca por um novo. */
function toca(f) {
  const c = pronto(); if (!c) return
  if (c.state === 'running') return f(c, saida)
  let foi = false; const vai = () => { if (!foi && cx === c && c.state === 'running') { foi = true; marco = null; f(c, saida) } }
  c.resume().then(vai, () => 0); setTimeout(() => { vai(); if (foi || cx !== c) return; foi = true; try { abre(); f(cx, saida); cx.resume().catch(() => 0) } catch { /* sem áudio */ } }, 350)
}
const hz = n => 440 * 2 ** ((n - 69) / 12)
function osc(c, d, t, f, tipo, v, dur, atk = .004, ate) { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(d); o.start(t); o.stop(t + dur + .03) }
const marimba = (c, d, t, n, v = .3) => { osc(c, d, t, hz(n), 'sine', v, .42); osc(c, d, t, hz(n) * 3.98, 'sine', v * .3, .09); osc(c, d, t, hz(n) * 2, 'triangle', v * .12, .16) }
const sino = (c, d, t, n, v = .16, dur = 1.1) => { osc(c, d, t, hz(n), 'sine', v, dur); osc(c, d, t, hz(n) * 2.756, 'sine', v * .32, dur * .45); osc(c, d, t, hz(n) * 5.4, 'sine', v * .13, dur * .2) }
const base = (c, d, t, L, v = .07, dur = 1.1) => L.forEach(n => osc(c, d, t, hz(n), 'triangle', v, dur, .03))
function sopro(c, d, t, dur, v, a, b) { const n = c.createBufferSource(), B = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), x = B.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, t + dur); n.buffer = B; n.connect(f); f.connect(g); g.connect(d); n.start(t) }

const ESC = [72, 74, 76, 79, 81, 84, 86, 88]
/** Cada som é uma receita: (contexto, saída, hora, valor). */
export const SONS = {
  /** Sobe um degrau a cada acerto seguido. */
  certo: (c, d, t, seg = 1) => { const i = Math.min(ESC.length - 1, Math.max(0, seg - 1)), n = ESC[i]; marimba(c, d, t, n, .3); marimba(c, d, t + .085, n + 7, .32); if (seg >= 3) sino(c, d, t + .17, n + 12, .1, .7) },
  /** Baixo e macio: avisa sem castigar. */
  errado: (c, d, t) => { osc(c, d, t, hz(57), 'triangle', .32, .2, .008); osc(c, d, t + .13, hz(53), 'triangle', .3, .34, .008, hz(52)) },
  meio: (c, d, t) => { marimba(c, d, t, 72, .22); marimba(c, d, t + .1, 74, .22) },
  passo: (c, d, t) => osc(c, d, t, 520, 'sine', .07, .05, .002, 760),
  bonus: (c, d, t) => [79, 84, 88, 91].forEach((n, i) => sino(c, d, t + i * .07, n, .13, .6)),
  fim: (c, d, t) => { [67, 72, 76, 79].forEach((n, i) => marimba(c, d, t + i * .1, n, .28)); base(c, d, t + .42, [60, 64, 67, 72], .07, 1.3); sino(c, d, t + .42, 84, .17, 1.4); sino(c, d, t + .56, 88, .1, 1.2) },
  refazer: (c, d, t) => { marimba(c, d, t, 67, .24); marimba(c, d, t + .13, 69, .24); marimba(c, d, t + .26, 72, .22) },
  medalha: (c, d, t, ouro) => { [60, 67, 72, 76, 79].forEach((n, i) => marimba(c, d, t + i * .08, n, .26)); const k = t + .5; base(c, d, k, [60, 67, 72, 76], .08, 1.7); sino(c, d, k, 84, .2, 1.7); sino(c, d, k + .12, 91, .12, 1.4); if (ouro) { const z = k + .42; base(c, d, z, [65, 69, 72, 77], .07, .6); base(c, d, z + .4, [67, 72, 76, 84], .09, 2); [88, 91, 96, 100, 103].forEach((n, i) => sino(c, d, z + .4 + i * .06, n, .09, 1.2)) } },
  sequencia: (c, d, t) => { sopro(c, d, t, .38, .16, 300, 2600); [69, 74, 78, 81].forEach((n, i) => marimba(c, d, t + .24 + i * .075, n, .26)); sino(c, d, t + .56, 86, .16, 1.2) },
  /** Toque em um personagem; cada um tem a sua altura. */
  cutuca: (c, d, t, n = 0) => { const f = hz(62 + n % 12); osc(c, d, t, f, 'sine', .22, .09, .004, f * 1.6); osc(c, d, t + .09, f * 1.3, 'sine', .2, .12, .004, f * 2.1) },
  // Notificações: a mesma assinatura de três notas, uma tranquila e outra mais viva.
  aviso: (c, d, t) => { marimba(c, d, t, 72, .34); marimba(c, d, t + .14, 79, .34); marimba(c, d, t + .28, 76, .3); sino(c, d, t + .42, 84, .2, 1.1) },
  chama: (c, d, t) => { sopro(c, d, t, .3, .14, 350, 2400); [74, 74, 81].forEach((n, i) => marimba(c, d, t + .2 + i * .12, n, .34)); sino(c, d, t + .56, 86, .2, 1) },
}
const TOQUE = { certo: 'sim', errado: 'nao', medalha: 'forte', fim: 'forte', sequencia: 'forte', cutuca: 'leve' }
export function som(nome, v, espera = 0) {
  if (nome === 'certo') faisca(v)
  if (cfg.vibra !== false && TOQUE[nome] && !espera) try { N.toque?.(TOQUE[nome]) } catch { /* aparelho sem vibração */ }
  if (['fim', 'medalha', 'refazer'].includes(nome)) som.fim = Date.now()
  toca((c, d) => SONS[nome](c, d, c.currentTime + (performance.now() - nasceu < 500 ? .16 : .01) + espera, Number.isFinite(v) ? v : undefined))
}
// Ao sair do app o áudio fecha; ao voltar, o próximo som abre um novo. Assim nunca sobra um mudo.
document.addEventListener('visibilitychange', () => { if (document.hidden) solta() })
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(t, () => { if (cx && cx.state !== 'running' && cx.state !== 'closed') cx.resume().catch(() => 0) }, { capture: true, passive: true })
// O áudio abre no primeiro toque em qualquer lugar do app, antes de haver o que tocar.
document.addEventListener('pointerdown', acordaSom, { capture: true, passive: true })
