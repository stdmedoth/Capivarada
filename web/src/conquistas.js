// Conquistas: marcos que ficam para sempre. Saem só dos dados de estudo, então valem também para quem já usava o app.
import { db, cfg, setCfg, myCourses } from './store.js'
import * as P from './pontos.js'
import { fig, figSvg } from './figuras.js'
import { rich, esc, line } from './render.js'
import { confetti } from './fx.js'
import { som } from './som.js'
import { boneco } from './elenco.js'

/** chave: [nome, como se ganha, figura, categoria (1 bronze, 2 prata, 3 ouro, 4 rara), quanto tem, alvo]. As chaves não mudam nunca. */
const M = d => d / 6e4
export const CONQ = {
  li1: ['Primeiro passo', 'Conclua sua primeira lição', 'footprints', 1, e => e.li, 1],
  li10: ['Pegou o jeito', 'Conclua 10 lições', 'books', 1, e => e.li, 10], li50: ['Meia centena', 'Conclua 50 lições', 'graduation-cap', 2, e => e.li, 50], li150: ['Biblioteca viva', 'Conclua 150 lições', 'classical-building', 3, e => e.li, 150],
  f15: ['Aquecimento', 'Estude 15 minutos seguidos', 'hot-beverage', 1, e => M(e.foco), 15], f30: ['Meia hora de foco', 'Estude 30 minutos seguidos', 'bullseye', 2, e => M(e.foco), 30], f60: ['Mergulho profundo', 'Estude 60 minutos seguidos', 'diving-mask', 3, e => M(e.foco), 60],
  d300: ['Dia cheio', 'Faça 300 pontos em um dia', 'sun', 1, e => e.dia, 300], d800: ['Dia de glória', 'Faça 800 pontos em um dia', 'rocket', 2, e => e.dia, 800], d1500: ['Fora da curva', 'Faça 1.500 pontos em um dia', 'ringed-planet', 4, e => e.dia, 1500],
  s3: ['Fagulha', 'Estude 3 dias seguidos', 'candle', 1, e => e.seq, 3], s7: ['Semana acesa', 'Estude 7 dias seguidos', 'fire', 1, e => e.seq, 7], s14: ['Quinzena firme', 'Estude 14 dias seguidos', 'shield', 2, e => e.seq, 14], s30: ['Um mês sem falhar', 'Estude 30 dias seguidos', 'crescent-moon', 3, e => e.seq, 30], s100: ['Cem dias', 'Estude 100 dias seguidos', 'hundred-points', 4, e => e.seq, 100], s365: ['Volta ao Sol', 'Estude 365 dias seguidos', 'globe-showing-americas', 4, e => e.seq, 365],
  c10: ['Mão quente', 'Acerte 10 seguidas', 'bow-and-arrow', 1, e => e.comb, 10], c25: ['Imparável', 'Acerte 25 seguidas', 'high-voltage', 2, e => e.comb, 25], c50: ['Precisão cirúrgica', 'Acerte 50 seguidas', 'gem-stone', 4, e => e.comb, 50],
  r100: ['Cem respostas', 'Responda 100 perguntas', 'pencil', 1, e => e.n, 100], r1000: ['Mil respostas', 'Responda 1.000 perguntas', 'brain', 2, e => e.n, 1000], r5000: ['Cinco mil', 'Responda 5.000 perguntas', 'mountain', 3, e => e.n, 5000],
  x5k: ['Cinco mil pontos', 'Some 5.000 pontos', 'coin', 1, e => e.xp, 5e3], x25k: ['Cofre cheio', 'Some 25.000 pontos', 'money-bag', 2, e => e.xp, 25e3], x100k: ['Realeza', 'Some 100.000 pontos', 'crown', 4, e => e.xp, 1e5],
  pv1: ['Passou', 'Passe em uma prova', 'memo', 1, e => e.pv, 1], pv5: ['Veterano de provas', 'Passe em 5 provas', 'triangular-flag', 2, e => e.pv, 5], pvx: ['Gabarito', 'Faça 100% em uma prova', 'trophy', 3, e => e.pvx, 1],
  ou1: ['Brilho próprio', 'Ganhe uma medalha de ouro', 'star', 1, e => e.ouro, 1], ou10: ['Constelação', 'Ganhe 10 medalhas de ouro', 'milky-way', 3, e => e.ouro, 10],
  cu1: ['Fim da trilha', 'Conclua um curso inteiro', 'chequered-flag', 3, e => e.cursos, 1], cu3: ['Polímata', 'Conclua 3 cursos', 'telescope', 4, e => e.cursos, 3],
  ab1: ['Primeira linha', 'Aprenda uma linha de abertura', 'open-book', 1, e => e.linhas, 1], ab25: ['Repertório próprio', 'Aprenda 25 linhas', 'books', 2, e => e.linhas, 25], ab100: ['Enciclopédia', 'Aprenda 100 linhas', 'classical-building', 4, e => e.linhas, 100], rb1: ['Primeira vitória', 'Vença um robô', 'robot', 1, e => e.robos, 1], rb5: ['Caçador de robôs', 'Vença 5 robôs diferentes', 'trophy', 3, e => e.robos, 5], so15: ['Sobrevivente', 'Faça 15 na sobrevivência', 'shield', 2, e => e.sobre, 15], pz100: ['Cem puzzles', 'Acerte 100 puzzles', 'bullseye', 2, e => e.pzok, 100], an10: ['Detetive', 'Analise 10 partidas', 'magnifying-glass-tilted-left', 2, e => e.anal, 10], mi3: ['Missão dada', 'Cumpra as 3 missões do dia', 'scroll', 1, e => e.mis, 3],
  cedo: ['Antes do galo', 'Estude antes das 7 da manhã', 'rooster', 1, e => e.cedo, 1], tarde: ['Coruja', 'Estude depois das 11 da noite', 'night-with-stars', 1, e => e.tarde, 1], fds: ['Sem folga', 'Estude no sábado e no domingo', 'camping', 1, e => e.fds, 2],
  volta: ['De volta', 'Retorne depois de uma semana longe', 'people-hugging', 2, e => e.volta, 1],
  ta10: ['Olho de tigre', 'Resolva 10 táticas em 3 minutos', 'chess-pawn', 2, e => e.tat, 10], ta20: ['Relâmpago de Riga', 'Resolva 20 táticas em 3 minutos', 'crossed-swords', 4, e => e.tat, 20],
  pd1: ['Problema do dia', 'Resolva um problema do dia', 'puzzle-piece', 1, e => e.pd, 1], pd10: ['Cliente fiel', 'Resolva 10 problemas do dia', 'calendar', 2, e => e.pd, 10], pd50: ['Quebra-cabeça vivo', 'Resolva 50 problemas do dia', 'brain', 3, e => e.pd, 50],
  co1: ['Na pista', 'Termine uma corrida da semana', 'chequered-flag', 1, e => e.co, 1], du1: ['Primeiro duelo', 'Vença um duelo', 'crossed-swords', 1, e => e.dv, 1], du10: ['Duelista', 'Vença 10 duelos', 'shield', 3, e => e.dv, 10],
  cg1: ['De olhos fechados', 'Vença um robô às cegas', 'crescent-moon', 3, e => e.cegas, 1],
  comp: ['Mão amiga', 'Compartilhe uma lição', 'handshake', 1, e => e.comp, 1],
}
const NIV = ['', 'Bronze', 'Prata', 'Ouro', 'Rara']
const soma = o => Object.values(o || {}).reduce((a, b) => a + b, 0)
function estado() {
  const D = [...db.dias.values()], L = myCourses().flatMap(c => c.units.flatMap(u => u.lessons)), r = P.recordes(), dias = [...P.sequencia().ativos].sort(), S = new Set(dias), T = db.medals ? [...db.medals.values()] : []
  const por = {}; for (const x of D) { const o = por[x.d] ??= { a: new Set(), m: {} }; for (const a in x.x) if (a !== 'Bônus' && x.x[a]) o.a.add(a); Object.assign(o.m, x.mi) }
  const dt = d => new Date(d + 'T12:00:00'), max = (f, z = 0) => D.reduce((m, x) => Math.max(m, f(x) || 0), z)
  return {
    linhas: [...db.cards.keys()].filter(k => k.startsWith('ab:')).length, robos: Object.values(cfg.bots || {}).filter(x => x[0]).length, sobre: cfg.rec?.sobre || 0, cegas: (cfg.rec?.cegas?.disco?.v || 0) + (cfg.rec?.cegas?.total?.v || 0), pzok: cfg.pz?.ok || 0, anal: [...db.partidas.values()].filter(p => p.an).length,
    li: L.filter(l => l.done && l.kind !== 'prova').length, pv: L.filter(l => l.done && l.kind === 'prova').length, pvx: L.some(l => l.kind === 'prova' && l.done && l.best >= .999) ? 1 : 0,
    foco: max(x => x.fc), dia: r.dia, seq: r.sequencia, comb: r.seguidas, n: D.reduce((s, x) => s + x.n, 0), xp: P.total(), ouro: T.filter(m => m.level > 1).length,
    cursos: myCourses().filter(c => { const A = c.units.flatMap(u => u.lessons); return A.length > 3 && A.every(l => l.done) }).length,
    areas: Math.max(0, ...Object.values(por).map(o => o.a.size)), mis: Math.max(0, ...Object.values(por).map(o => soma(o.m))), cedo: max(x => x.cedo), tarde: max(x => x.tarde),
    fds: dias.some(d => dt(d).getDay() === 6 && S.has(new Date(+dt(d) + 864e5).toLocaleDateString('sv'))) ? 2 : dias.some(d => dt(d).getDay() % 6 === 0) ? 1 : 0,
    volta: dias.some((d, i) => i && dt(d) - dt(dias[i - 1]) >= 7.5 * 864e5) ? 1 : 0, tat: cfg.rec?.tat || 0, comp: cfg.comp ? 1 : 0, pd: cfg.desn?.pd || 0, co: cfg.desn?.co || 0, dv: cfg.desn?.dv || 0,
  }
}
const RAIO = Array.from({ length: 12 }, (_, i) => `<path d="M50 50L${(50 + 60 * Math.cos(i * Math.PI / 6 - .09)).toFixed(1)} ${(50 + 60 * Math.sin(i * Math.PI / 6 - .09)).toFixed(1)}L${(50 + 60 * Math.cos(i * Math.PI / 6 + .09)).toFixed(1)} ${(50 + 60 * Math.sin(i * Math.PI / 6 + .09)).toFixed(1)}Z"/>`).join('')
const FORMA = { 1: '<circle cx="50" cy="50" r="42"/>', 2: '<path d="M50 6l38 22v44L50 94 12 72V28z"/>', 3: '<path d="M50 4l13 12 17-3 4 17 15 9-7 16 7 16-15 9-4 17-17-3-13 12-13-12-17 3-4-17-15-9 7-16-7-16 15-9 4-17 17 3z" transform="translate(4 0) scale(.92)"/>', 4: '<path d="M50 5c12 9 26 10 38 8 2 32-4 62-38 82C16 75 10 45 12 13c12 2 26 1 38-8z"/>' }
/** Desenho da medalha. on: conquistada. */
export const medalha = (k, on = true, cls = '') => { const [, , f, t] = CONQ[k]; return `<span class="conq t${t} ${on ? '' : 'off'} ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true"><g class="cf">${FORMA[t]}</g><g class="cr">${RAIO}</g><g class="cb">${FORMA[t].replace('<circle', '<circle transform="translate(9 9) scale(.82)"').replace(/<path(?=[^>]*transform)/, '<path data-x').replace('<path d', '<path transform="translate(9 9) scale(.82)" d')}</g></svg>${fig(f)}</span>` }

/** A medalha inteira em um SVG só, para imagens. */
export const medalhaSvg = k => { const [, , f, t] = CONQ[k], [fora, dentro] = [['#C98553', '#EBB68A'], ['#7F93B5', '#C9D6EA'], ['#E09A12', '#FFD869'], ['#5B3FB8', '#B9A0FF']][t - 1]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="800" height="800"><defs><clipPath id="c"><circle cx="50" cy="50" r="38"/></clipPath></defs><g fill="${fora}" stroke="#171B3D" stroke-width="2.500" stroke-linejoin="round">${FORMA[t]}</g><g transform="translate(9 9) scale(.82)" fill="${dentro}">${FORMA[t]}</g><g fill="#fff" opacity=".22" clip-path="url(#c)">${RAIO}</g><g transform="translate(27 27)">${figSvg(f).replace('<svg ', '<svg width="46" height="46" ')}</g></svg>` }

export function conquistas(U) {
  const { V, A, go, back, draw, top, sheet, closeSheet, btnIc, pl } = U
  const tem = () => cfg.conq || {}
  let fila = [], t
  /** Confere o que foi alcançado. Chamado depois das respostas, com um respiro. */
  U.conquistas = (ja) => { clearTimeout(t); t = setTimeout(confere, ja ? 0 : 900) }
  function confere() {
    const e = estado(), tenho = tem(), novas = Object.keys(CONQ).filter(k => !tenho[k] && CONQ[k][4](e) >= CONQ[k][5]); if (!novas.length) return
    const hoje = P.dia(), primeira = !cfg.conq
    setCfg({ conq: { ...tenho, ...Object.fromEntries(novas.map(k => [k, hoje])) } })
    if (primeira && novas.length > 2) { fila.push(novas) } else { fila.push(...novas.map(k => [k])); for (const k of novas) U.publica?.('conquista', k) }
    mostra()
  }
  // Só comemora em telas calmas: no meio de uma pergunta, espera.
  const calma = () => !U.jogando()
  function mostra() {
    if (!fila.length || document.querySelector('#layer').innerHTML || !calma()) return
    const L = fila.shift(), k = L[0]
    // Ouro e rara ganham a cerimônia inteira. As outras, uma folha rápida.
    if (L.length < 2 && CONQ[k][3] > 2) return U.premia({ quem: 'capi', cor: CONQ[k][3] > 3 ? '#C2A0FF' : '#FFC445', medalha: medalhaSvg(k), titulo: CONQ[k][0], sub: CONQ[k][1], ouro: true, conq: k })
    som('medalha', 3, .1); confetti()
    if (L.length > 1) return sheet(`<div class="ganhou"><h2>Você já tem ${L.length} conquistas</h2><div class="estante">${L.slice(0, 9).map(x => medalha(x)).join('')}</div><p>Tudo o que você já estudou contou. Elas ficam no seu perfil.</p></div><button class="cta wide" data-a="conqVer">Ver todas</button><button class="ghost" data-a="closeSheet">Depois</button>`)
    sheet(`<div class="ganhou"><div class="dq comM"></div>${medalha(k, true, 'media')}<h2>${CONQ[k][0]}</h2><p>${CONQ[k][1].replace(/^(\S+)/, 'Conquista: $1').replace(/: (\S)/, (m, c) => ': ' + c.toLowerCase())}.</p><p class="tip">${NIV[CONQ[k][3]]}</p></div><button class="cta wide" data-a="closeSheet">Continuar</button><button class="soft wide" data-a="conqMostra" data-v="${k}">Compartilhar</button>`); U.comMedalha(medalhaSvg(k))
  }
  U.conqFila = () => { if (fila.length) setTimeout(mostra, 500) }
  const quase = () => { const e = estado(), T = tem(); return Object.entries(CONQ).filter(([k]) => !T[k]).map(([k, c]) => [k, Math.min(1, c[4](e) / c[5]), Math.floor(c[4](e))]).sort((a, b) => b[1] - a[1]) }
  /** Bloco do perfil: as últimas e a mais próxima. */
  U.conqBox = () => { const T = Object.entries(tem()).filter(([k]) => CONQ[k]).sort((a, b) => a[1] < b[1] ? 1 : -1), q = quase()[0]; return `<section class="block"><h2>Conquistas <small class="tip">${T.length} de ${Object.keys(CONQ).length}</small></h2>${T.length ? `<div class="estante">${T.slice(0, 4).map(([k]) => `<button data-a="conqAbre" data-v="${k}" aria-label="${CONQ[k][0]}">${medalha(k)}</button>`).join('')}</div>` : ''}${q ? `<p class="tip">A próxima: <b>${CONQ[q[0]][0]}</b>. ${CONQ[q[0]][1]}.</p><div class="prog"><i style="width:${q[1] * 100}%"></i></div>` : ''}<button class="soft" data-a="conqVer">Ver todas</button></section>` }
  V.conq = () => {
    const T = tem(), Q = Object.fromEntries(quase().map(([k, p, n]) => [k, [p, n]]))
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Conquistas</h2></div><main class="form"><div class="falou">${boneco('capi', { h: 'feliz' })}<p>${Object.keys(T).length ? `Você tem ${pl(Object.keys(T).length, 'conquista', 'conquistas')}. ${quase().length ? 'Faltam ' + quase().length + '.' : 'Todas elas!'}` : 'A primeira está a uma lição de distância.'}</p></div>
    ${[1, 2, 3, 4].map(n => `<section class="block"><h2>${NIV[n]}</h2><div class="estante">${Object.entries(CONQ).filter(([, c]) => c[3] === n).map(([k, c]) => `<button data-a="conqAbre" data-v="${k}">${medalha(k, !!T[k])}<b>${c[0]}</b>${T[k] ? '' : `<i class="mini-p"><u style="width:${(Q[k]?.[0] || 0) * 100}%"></u></i>`}</button>`).join('')}</div></section>`).join('')}</main>`
  }
  Object.assign(A, {
    conqVer: () => { closeSheet(); go('conq') },
    conqAbre: k => { const c = CONQ[k], T = tem()[k], q = quase().find(x => x[0] === k); sheet(`<div class="ganhou">${medalha(k, !!T, 'xl')}<h2>${c[0]}</h2><p>${c[1]}.</p>${T ? `<p class="tip">${NIV[c[3]]}, em ${new Date(T + 'T12:00').toLocaleDateString('pt-BR')}</p>` : `<div class="prog"><i style="width:${(q?.[1] || 0) * 100}%"></i></div><p class="tip">${Math.min(q?.[2] || 0, c[5]).toLocaleString('pt-BR')} de ${c[5].toLocaleString('pt-BR')}</p>`}</div>${T ? `<button class="cta wide" data-a="conqMostra" data-v="${k}">Compartilhar</button>` : ''}<button class="ghost" data-a="closeSheet">Fechar</button>`) },
    conqMostra: k => { closeSheet(); U.cartaz('conq', { k }) },
  })
  void [back, draw, esc, line]
}
