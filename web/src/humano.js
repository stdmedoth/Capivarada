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
/** Número de linhas olhadas, nós de cálculo e temperatura por força. */
const perfil = e => { const f = Math.max(0, Math.min(1, (e - 400) / 1900)); return { n: Math.round(12 - 7 * f), nos: Math.round(350 * 60 ** f), T: .15 * (1 - f) ** 1.5 + .008, cego: .2 * (1 - f) ** 1.7, gosto: .05 * (1 - f) + .008 } }
/** Escolhe o lance. hist: lances em san desde o início, ou null se a partida começou de outra posição. */
export async function lanceHumano(fen, elo, { jeito = 'natural', hist = null, acaso = Math.random, info = {} } = {}) {
  const c = new Chess(fen), M = c.moves({ verbose: true }); if (!M.length) return null
  if (hist && hist.length < 6 + elo / 250) { const L = Object.entries(doLivro(hist)); if (L.length && acaso() < .92) { let r = acaso() * L.reduce((s, [, n]) => s + n, 0); for (const [s, n] of L) if ((r -= n) <= 0) return c.move(s).lan } }
  const p = perfil(elo), R = await variasLinhas(fen, Math.min(M.length, p.n), 'nodes ' + p.nos); if (!R.length) return M[0].lan
  info.x = info.meu = R[0].x
  const por = new Map(M.map(m => [m.lan, m])), melhor = R[0].x, mateJa = R[0].mate === 1
  if (mateJa && acaso() > p.cego * .6) return R[0].best
  // De vez em quando a pessoa nem vê o melhor lance.
  let L = R.map(e => ({ e, m: por.get(e.best) })).filter(x => x.m); if (L.length > 1 && acaso() < p.cego) L = L.slice(1)
  // Iniciante também joga o que a engine nem lista: um lance natural qualquer.
  if (acaso() < p.cego * .55) { const X = M.map(m => [natural(m, jeito) + acaso() * .8, m]).sort((a, b) => b[0] - a[0]); return X[0][1].lan }
  const W = L.map(({ e, m }) => Math.exp((e.x - melhor + natural(m, jeito) * p.gosto) / p.T)); let r = acaso() * W.reduce((a, b) => a + b, 0)
  for (let i = 0; i < L.length; i++) if ((r -= W[i]) <= 0) { info.meu = L[i].e.x; return L[i].e.best }
  return R[0].best
}
/** Pausa de quem pensa, em milésimos: maior no meio-jogo e nos momentos tensos. */
export const pausa = (n, elo, acaso = Math.random) => Math.round((n < 8 ? 350 : 650) + acaso() * (n < 8 ? 450 : 1300) * (elo > 1500 ? 1.2 : 1))
