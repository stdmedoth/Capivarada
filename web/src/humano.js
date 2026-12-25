// Um adversário que joga como gente: abre com lances conhecidos, prefere lances naturais e erra do jeito que se erra em cada nível.
import { Chess } from './board.js'
import { variasLinhas } from './engine.js'
import { doLivro } from './aber/catalogo.js'
/** Robôs: força, jeito de jogar e quem são. */
export const ROBOS = {
  capi: [400, 'calmo', 'Está aprendendo junto. Esquece peças no caminho.'], mico: [600, 'agudo', 'Adora xeque, mesmo quando não serve.'], tuca: [800, 'natural', 'Desenvolve direitinho e se perde na tática.'], bola: [1000, 'calmo', 'Fecha-se na defesa e espera seu erro.'],
  gil: [1200, 'agudo', 'Sacrifica primeiro e pensa depois.'], nina: [1400, 'natural', 'Conhece as aberturas e gosta de colunas abertas.'], raul: [1600, 'calmo', 'Lê a posição duas vezes. Troca peças quando está melhor.'], dora: [1800, 'agudo', 'Mistura tudo no centro e vê o que explode.'],
  caio: [2000, 'natural', 'Quase não entrega nada. Você vai precisar de um plano.'], pinta: [2300, 'agudo', 'Ataca no escuro e raramente erra o bote.'],
}
const V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
/** Quanto um lance "salta aos olhos": capturas, xeques e centro atraem; recuos se escondem. */
const natural = (m, jeito) => { let n = 0; if (m.captured) n += .5 + V[m.captured] * .12; if (m.san.includes('+')) n += jeito === 'agudo' ? .9 : .4; if (m.san.startsWith('O-O')) n += .6; if ('de'.includes(m.to[0]) && '45'.includes(m.to[1])) n += .25; const up = m.color === 'w' ? 1 : -1, d = (m.to[1] - m.from[1]) * up; if (d < 0) n -= .35; if (jeito === 'agudo' && d > 0) n += .15; if (jeito === 'calmo' && !m.captured && d <= 1) n += .12; return n }
/**
 * Como cada força joga. n e nos: quantos lances considera e quanto calcula. T: quanto aceita perder num lance comum.
 * lim: a maior perda que deixa passar sem estar distraído. cego: chance de se distrair. gosto: peso do jeito de jogar.
 * As perdas são medidas em "u": perto do empate, 1 peão vale .5; com muita vantagem, um pouco menos.
 */
const perfil = (e, jeito) => { const h = Math.max(0, 1 - (e - 400) / 1900), f = Math.max(-.1, Math.min(1, (e + ({ agudo: 50, calmo: -90 }[jeito] || 0) * h - 400) / 1900)); /* em nível baixo, atacar custa caro e ficar quieto ajuda: a conta compensa isso */ return { n: Math.round(14 - 6 * f), nos: Math.round(700 * 32 ** f), T: T0 * (T1 / T0) ** f, lim: 2.2 * .19 ** f, cego: C0 * (C1 / C0) ** f, gosto: .3 * (1 - f) + .1 } }
const T0 = 1.15, T1 = .115, C0 = .42, C1 = .015
/** Avaliação numa escala que não achata quando alguém está muito na frente: quem está perdendo continua jogando a sério. */
const valor = e => e.mate != null ? (e.mate > 0 ? 6 - Math.min(20, e.mate) * .05 : -6 + Math.min(20, -e.mate) * .05) : Math.asinh((e.cp || 0) / 200)
/** Escolhe o lance. hist: lances em san desde o início, ou null se a partida começou de outra posição. */
export async function lanceHumano(fen, elo, { jeito = 'natural', hist = null, acaso = Math.random, info = {} } = {}) {
  const c = new Chess(fen), M = c.moves({ verbose: true }); if (!M.length) return null
  if (hist && hist.length < 6 + elo / 250) { const L = Object.entries(doLivro(hist)); if (L.length && acaso() < .92) { let r = acaso() * L.reduce((s, [, n]) => s + n, 0); for (const [s, n] of L) if ((r -= n) <= 0) return c.move(s).lan } }
  const p = perfil(elo, jeito), R = await variasLinhas(fen, Math.min(M.length, p.n), 'nodes ' + p.nos); if (!R.length) return M[0].lan
  info.x = info.meu = R[0].x
  const por = new Map(M.map(m => [m.lan, m])), melhor = valor(R[0]), distraido = acaso() < p.cego
  if (R[0].mate === 1 && !distraido) return R[0].best
  const L = R.map(e => ({ e, m: por.get(e.best), d: melhor - valor(e) })).filter(x => x.m)
  // Distraído: joga o que salta aos olhos. O iniciante pode largar qualquer peça; o forte, no máximo, perde um pouco.
  if (distraido) {
    if (elo < 900 && acaso() < .5) return M.map(m => [natural(m, jeito) + acaso() * .8, m]).sort((a, b) => b[0] - a[0])[0][1].lan
    const X = L.filter(x => x.d < p.lim * 1.6).map(x => [natural(x.m, jeito) + acaso() * .8 - x.d * .3, x]).sort((a, b) => b[0] - a[0])[0][1]; info.meu = X.e.x; return X.e.best
  }
  const B = L.filter(x => x.d <= p.lim), W = B.map(x => Math.exp(-x.d / p.T + natural(x.m, jeito) * p.gosto)); let r = acaso() * W.reduce((a, b) => a + b, 0)
  for (let i = 0; i < B.length; i++) if ((r -= W[i]) <= 0) { info.meu = B[i].e.x; return B[i].e.best }
  return R[0].best
}
/** Pausa de quem pensa, em milésimos: maior no meio-jogo e nos momentos tensos. */
export const pausa = (n, elo, acaso = Math.random) => Math.round((n < 8 ? 350 : 650) + acaso() * (n < 8 ? 450 : 1300) * (elo > 1500 ? 1.2 : 1))
