// Resumo da semana: o que mudou, em um cartão que dá para mandar aos amigos. Fica pronto no domingo.
import { db, cfg, setCfg } from '../store.js'
import { boneco } from '../elenco.js'
import { segunda, soma7 } from './meta.js'
import * as P from '../pontos.js'

const DIA = 864e5
export function resumo(U) {
  const { V, A, ic, I, btnIc, go, draw, pl } = U
  /** A semana que já dá para contar: a de hoje, se for domingo, ou a anterior. */
  const qual = () => { const h = P.dia(), s = segunda(h); return new Date(h + 'T12:00').getDay() === 0 ? s : soma7(s, -7) }
  /** Guarda o rating de puzzles de cada dia, para saber quanto ele andou. */
  U.fotoRating = () => { if (!cfg.pz?.r) return; const d = P.dia(), o = { ...cfg.rpz, [d]: Math.round(cfg.pz.r) }; if (cfg.rpz?.[d] === o[d]) return; for (const k of Object.keys(o).sort().slice(0, -45)) delete o[k]; setCfg({ rpz: o }) }
  const cap = L => { const M = L.filter(p => p.an || p.rx); return M.length > 2 ? M.reduce((s, p) => s + (p.an ? (p.eu === 'w' ? p.an.cw : p.an.cb).capivarada : p.rx.cv), 0) / M.length : null }
  U.semanaDados = (s = qual()) => {
    const D = Array.from({ length: 7 }, (_, i) => soma7(s, i)), a = +new Date(s + 'T04:00'), z = a + 7 * DIA, dentro = t => t >= a && t < z, pd = P.porDia(), dd = D.map(d => P.doDia(d)), T = U.partidas(), J = T.filter(p => dentro(p.t)), R = {}
    // Rating que mais se mexeu nas contas ligadas. Sem conta, o de puzzles.
    for (const p of J) if (p.r && ['chesscom', 'lichess'].includes(p.fonte)) (R[p.fonte + ':' + p.ritmo] ??= []).push(p)
    const k = Object.keys(R).sort((x, y) => R[y].length - R[x].length)[0]; let rt = null
    if (k) { const antes = T.find(p => p.t < a && p.r && p.fonte + ':' + p.ritmo === k), fim = R[k][0].r, ini = antes?.r ?? R[k].at(-1).r; rt = { d: fim - ini, r: fim, n: U.fonteRating?.(k)?.t || 'rating' } }
    else { const K = Object.keys(cfg.rpz || {}).sort(), ini = K.filter(d => d < s).at(-1) || K.find(d => D.includes(d)), f = K.filter(d => D.includes(d)).at(-1); if (ini && f && ini !== f) rt = { d: cfg.rpz[f] - cfg.rpz[ini], r: cfg.rpz[f], n: 'puzzles' } }
    const c1 = cap(J), c0 = cap(T.filter(p => p.t >= a - 28 * DIA && p.t < a))
    return { s, D, barras: D.map(d => [new Date(d + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'narrow' }), pd[d] || 0]), xp: D.reduce((n, d) => n + (pd[d] || 0), 0), dias: D.filter(d => pd[d]).length, min: Math.round(dd.reduce((n, x) => n + x.ms, 0) / 6e4), pz: dd.reduce((n, x) => n + x.pz, 0), li: dd.reduce((n, x) => n + x.li + x.pv, 0), ln: [...db.cards.values()].filter(x => x.id.startsWith('ab:') && dentro(x.createdAt)).length, md: [...db.medals.values()].filter(m => m.level && dentro(m.g || 0)).length, J: J.length, v: J.filter(p => p.res === 1).length, rt, cap: c1 != null && c0 != null ? [c0, c1] : null }
  }
  const v1 = x => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 }), sinal = n => (n > 0 ? '+' : '') + n
  /** O melhor da semana, em uma frase. */
  const manchete = x => x.rt?.d > 0 ? `Seu rating subiu ${x.rt.d}` : x.cap && x.cap[1] < x.cap[0] - .2 ? 'Você errou menos' : x.md ? `${pl(x.md, 'medalha nova', 'medalhas novas')}` : x.ln ? `${pl(x.ln, 'linha aprendida', 'linhas aprendidas')}` : x.li ? `${pl(x.li, 'lição feita', 'lições feitas')}` : x.dias ? pl(x.dias, 'dia de treino', 'dias de treino') : pl(x.J, 'partida jogada', 'partidas jogadas')
  U.semanaCartaz = () => { const x = U.semanaDados(), N = [...(x.rt && x.rt.d > 0 ? [[sinal(x.rt.d), 'de rating']] : []), ...(x.md ? [[String(x.md), x.md > 1 ? 'medalhas' : 'medalha']] : []), ...(x.ln ? [[String(x.ln), x.ln > 1 ? 'linhas' : 'linha']] : []), ...(x.li ? [[String(x.li), x.li > 1 ? 'lições' : 'lição']] : []), ...(x.pz ? [[String(x.pz), 'puzzles']] : []), [x.xp.toLocaleString('pt-BR'), 'pontos']].slice(0, 3); return { barras: x.barras, numeros: N, titulo: 'Minha semana', sub: manchete(x).replace('Seu rating', 'Meu rating').replace('Você errou', 'Errei'), xp: x.xp } }
  U.resumoNovo = () => { const w = new Date(P.dia() + 'T12:00').getDay(), s = qual(); return w <= 2 && cfg.resv !== s && !!(U.semanaDados(s).dias || U.semanaDados(s).J) }
  V.resumo = () => {
    const x = U.semanaDados(), f = d => new Date(d + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', ''), bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Resumo da semana</h2></div>`
    if (!x.dias && !x.J) return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: 'dorme' })}<p>Nenhum treino entre ${f(x.D[0])} e ${f(x.D[6])}. Treine nesta semana e o resumo sai no domingo.</p></div></main>`
    const li = (n, t, s = '') => `<li><b>${n}</b><span>${t}${s ? `<small>${s}</small>` : ''}</span></li>`
    return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: 'feliz', n: 7 })}<p><b class="manch">${manchete(x)}.</b><br>De ${f(x.D[0])} a ${f(x.D[6])}${x.dias ? `, você treinou em ${pl(x.dias, 'dia', 'dias')}` : ''}.</p></div>
    <section class="block">${!x.xp ? '' : U.colunas(x.barras.map(b => b[1]), 'Pontos por dia na semana')}<ul class="resL">${x.rt ? li(sinal(x.rt.d), `de rating, em ${x.rt.r}`, x.rt.n) : ''}${x.cap ? li(v1(x.cap[1]), 'capivaradas por partida', `Nas quatro semanas antes, eram ${v1(x.cap[0])}`) : ''}${x.J ? li(x.J, x.J > 1 ? 'partidas jogadas' : 'partida jogada', `${pl(x.v, 'vitória', 'vitórias')}`) : ''}${x.ln ? li(x.ln, x.ln > 1 ? 'linhas de abertura aprendidas' : 'linha de abertura aprendida') : ''}${x.li ? li(x.li, x.li > 1 ? 'lições e provas feitas' : 'lição feita') : ''}${x.md ? li(x.md, x.md > 1 ? 'medalhas novas' : 'medalha nova') : ''}${x.pz ? li(x.pz, x.pz > 1 ? 'puzzles resolvidos' : 'puzzle') : ''}${x.min ? li(x.min, x.min > 1 ? 'minutos de treino' : 'minuto de treino') : ''}</ul></section>
    <button class="cta wide" data-a="resManda">${ic(I.share, 20)} Compartilhar</button><section class="block"><h2>Para esta semana</h2><p>${cfg.meta ? 'Sua meta continua valendo. Veja se você está no ritmo.' : 'Marque uma meta: um rating e uma data.'}</p><button class="soft wide" data-a="metaVai">${cfg.meta ? 'Ver minha meta' : 'Marcar uma meta'}</button></section></main>`
  }
  Object.assign(A, { resVai: () => { setCfg({ resv: qual() }); go('resumo') }, resManda: () => U.cartaz('semana', U.semanaCartaz()) })
  void draw
}
