// Meta: um rating e uma data. O gratuito vê a meta andar; o Premium ganha um plano por semana, tirado do Raio-X.
import { db, cfg, setCfg } from '../store.js'
import { esc } from '../render.js'
import { RITMO } from '../rede.js'
import { boneco } from '../elenco.js'
import { som } from '../som.js'
import { confetti } from '../fx.js'
import { CATS } from './raiox.js'
import { TEMAS } from '../puz/banco.js'
import * as P from '../pontos.js'

const DIA = 864e5, SITE = { chesscom: 'Chess.com', lichess: 'Lichess' }
/** Segunda-feira da semana de um dia, em texto. */
export const segunda = (d = P.dia()) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.toLocaleDateString('sv') }
export const soma7 = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return x.toLocaleDateString('sv') }
/** Pontos por mês de um bom ritmo, por faixa. Quanto mais alto o rating, mais custa cada ponto. São estimativas do app. */
const ritmoDe = r => r < 1200 ? 50 : r < 1600 ? 35 : r < 2000 ? 20 : 12, passo = r => r >= 1200 ? 25 : 50
/** Meta que pede treino sem ser fora da realidade. */
export const sugere = (r, meses) => { let x = r; for (let i = 0; i < meses; i++) x += ritmoDe(x) * 1.1; const p = passo(r), L = [0, p, -p, 2 * p].map(d => Math.round(x / p) * p + d).filter(a => a > r); return L.find(a => !folego(r, a, meses)[2]) || L[0] }
/** Juízo honesto sobre a meta: nem fácil demais, nem impossível. */
export const folego = (r, alvo, meses) => {
  const pm = (alvo - r) / meses, q = pm / ritmoDe((r + alvo) / 2)
  return q < .5 ? ['Muito pouco', 'Você chegaria aí quase sem treinar. Dá para querer mais.', 1] : q <= .9 ? ['Tranquilo', 'Dá para chegar treinando quase todo dia.'] : q <= 1.6 ? ['Firme', 'Pede treino todo dia e revisão dos erros.'] : q <= 2.5 ? ['Puxado', 'Poucos sobem tão rápido. Dá para tentar, com treino sério.'] : ['Muito puxado', 'Quase ninguém sobe nesse ritmo. Eu daria mais tempo ou baixaria um pouco.', -1]
}

export function meta(U) {
  const { V, A, btnIc, ic, I, go, draw, top, toast, seg, pl, sheet } = U
  /** De onde sai o rating: cada conta e ritmo com partidas, e os puzzles daqui. */
  const fontes = () => { const o = {}; for (const p of U.partidas()) if (p.r && SITE[p.fonte] && p.ritmo !== 'diaria') { const k = p.fonte + ':' + p.ritmo; (o[k] ??= { k, n: 0, r: p.r, t: `${SITE[p.fonte]}, ${RITMO[p.ritmo]?.toLowerCase() || p.ritmo}` }).n++ } return [...Object.values(o).filter(x => x.n > 2).sort((a, b) => b.n - a.n).slice(0, 4), { k: 'pz', r: U.ratingPz(), t: 'Puzzles daqui' }] }
  U.fonteRating = k => fontes().find(x => x.k === k)
  const agora = m => U.fonteRating(m.fonte)?.r ?? m.de
  U.metaDe = () => { const m = cfg.meta; if (!m) return null; const r = agora(m), tot = Math.max(1, m.alvo - m.de), tempo = Math.max(DIA, m.ate - m.t), p = Math.max(0, Math.min(1, (r - m.de) / tot)), esp = Math.max(0, Math.min(1, (Date.now() - m.t) / tempo)); return { ...m, r, p, esp, dias: Math.ceil((m.ate - Date.now()) / DIA), dif: Math.round(r - (m.de + tot * esp)) } }

  // ---------- plano da semana ----------
  const temaN = z => cfg.pz?.t?.[z]?.[1] || 0
  /** Foco da semana: a maior fraqueza volta mais vezes que as outras. Sem Raio-X, o tema em que a pessoa mais erra puzzles. */
  const escolhe = s => {
    const F = U.fraquezas().filter(k => k !== 'tempo'), n = Math.round(new Date(s + 'T12:00') / DIA / 7); if (F.length) return F[[0, 1, 0, 2][n % 4]] || F[0]
    const t = Object.entries(cfg.pz?.t || {}).filter(([, x]) => x[1] > 5).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0]?.[0]; return Object.keys(CATS).find(k => CATS[k].z === t) || 'solta'
  }
  U.semana = () => {
    if (!cfg.meta || !U.premium()) return null
    const s = segunda(); if (cfg.sem?.s !== s) { const foco = escolhe(s); setCfg({ sem: { s, foco, l: U.licaoDe(foco), pz0: temaN(CATS[foco].z), feitas: U.licaoFeita(U.licaoDe(foco)) } }) }
    const x = cfg.sem, c = CATS[x.foco], t0 = +new Date(s + 'T04:00'), pz = Math.min(15, temaN(c.z) - x.pz0), an = [...db.partidas.values()].filter(p => p.anT > t0).length
    return { ...x, c, T: [{ ok: !x.feitas && U.licaoFeita(x.l) || x.reviu, t: `${x.feitas ? 'Rever' : 'Estudar'}: ${U.nomeLicao(x.l)}`, s: 'A aula do seu foco', a: 'semLic', v: x.l }, { ok: pz >= 15, t: `15 puzzles: ${TEMAS[c.z][0].toLowerCase()}`, s: `${Math.max(0, pz)} de 15`, a: 'pzTema', v: c.z }, { ok: an >= 2, t: 'Analisar 2 partidas suas', s: `${Math.min(2, an)} de 2`, a: 'partidas', v: '' }] }
  }
  U.licaoFeita = id => { for (const c of db.courses.values()) for (const u of c.units) for (const l of u.lessons) if (l.id === id) return !!l.done; return false }
  const semanaBox = () => {
    const w = U.semana(); if (!w) return `<section class="block"><h2>Plano da semana</h2><p>Toda segunda, um foco novo tirado dos seus erros: a aula, os puzzles e as partidas para analisar.</p><button class="soft wide" data-a="metaTranca">${ic(I.cadeado, 18)} Abrir com o Premium</button></section>`
    return `<section class="block"><h2>Esta semana: ${w.c.t.toLowerCase()}</h2><div class="passosH dentro">${w.T.map((x, i) => `<button data-a="${x.a}" data-v="${esc(x.v)}" class="${x.ok ? 'ok' : w.T.findIndex(y => !y.ok) === i ? 'agora' : ''}"><i>${x.ok ? ic(I.check, 20) : i + 1}</i><span><b>${esc(x.t)}</b><small>${x.s}</small></span></button>`).join('')}</div>${U.rx() ? '' : '<button class="line" data-a="raioxVai">Fazer o Raio-X para o foco sair das suas partidas</button>'}</section>`
  }

  // ---------- na tela de hoje ----------
  const trilho = m => `<div class="metaT" role="img" aria-label="De ${m.de} a ${m.alvo}. Agora, ${m.r}"><i style="width:${m.p * 100}%"></i><u style="left:${m.esp * 100}%"></u></div><div class="metaN"><span>${m.de}</span><b>${m.r}</b><span>${m.alvo}</span></div>`
  const recado = m => m.r >= m.alvo ? 'Você chegou lá.' : m.dias <= 0 ? 'O prazo acabou. Escolha uma data nova.' : `${m.dif >= 0 ? (m.dif ? `${pl(m.dif, 'ponto', 'pontos')} à frente do ritmo.` : 'No ritmo certo.') : `${pl(-m.dif, 'ponto', 'pontos')} atrás do ritmo.`} ${m.dias > 1 ? 'Faltam' : 'Falta'} ${pl(m.dias, 'dia', 'dias')}.`
  U.metaCard = () => {
    const m = U.metaDe(); if (!m) return ''
    if (m.r >= m.alvo && !cfg.meta.ok) { setCfg({ meta: { ...cfg.meta, ok: Date.now() } }); setTimeout(() => U.quando(() => { som('medalha', 3, .1); confetti(true); sheet(`<div class="ganhou"><span class="quemb grande">${boneco('capi', { h: 'feliz', n: 7 })}</span><h2>Você chegou a ${m.alvo}</h2><p>Saiu de ${m.de} e cumpriu a meta${m.dias > 0 ? ` ${pl(m.dias, 'dia', 'dias')} antes do prazo` : ''}.</p></div><button class="cta wide" data-a="metaNova">Escolher a próxima</button><button class="ghost" data-a="closeSheet">Depois</button>`) }), 700) }
    return `<button class="metaC" data-a="metaVai"><span class="metaH"><b>Meta: ${m.alvo}</b><small>${recado(m)}</small></span>${trilho(m)}</button>`
  }

  /** Lugar fixo, no alto de Você: meta, resumo da semana e Raio-X. */
  U.evolucao = () => {
    const m = U.metaDe(), b = (a, c, i, t, s) => `<button class="resume" style="--c:${c}" data-a="${a}"><i>${ic(i, 22)}</i><span><b>${t}</b><small>${s}</small></span></button>`
    return `<section class="evol">${b(m ? 'metaVai' : 'metaNova', '#62D292', I.path, m ? `Minha meta: ${m.alvo}` : 'Criar minha meta', m ? recado(m) : 'Um rating e uma data')}${b('resVai', '#8FE0B4', I.chart, 'Resumo da semana', 'O que mudou no seu jogo')}${b('raioxVai', '#8FA4FF', I.eye, 'Raio-X do seu jogo', 'Onde você mais perde pontos')}${U.antesLinha(b)}</section>`
  }

  // ---------- tela ----------
  let F = null
  const novo = () => { const L = fontes(), x = L[0]; return { fonte: x.k, alvo: sugere(x.r, 3), meses: 3 } }
  V.meta = v => {
    const bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Minha meta</h2></div>`, m = U.metaDe()
    if (m && !v.muda) return `${bar}<main class="form"><section class="block"><h2>${m.alvo} até ${new Date(m.ate).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</h2>${trilho(m)}<p>${recado(m)}</p><p class="tip">${esc(U.fonteRating(m.fonte)?.t || 'Rating')}. O traço mostra onde você estaria hoje no ritmo certo.</p></section>${semanaBox()}<button class="soft wide" data-a="metaNova">Mudar a meta</button><button class="ghost" data-a="metaTira">Tirar a meta</button></main>`
    F ??= novo(); const L = fontes(), x = L.find(y => y.k === F.fonte) || L[0], pm = Math.round((F.alvo - x.r) / F.meses), [g, d, lado] = folego(x.r, F.alvo, F.meses), p = passo(x.r), sg = sugere(x.r, F.meses), troca = lado && (lado > 0 ? sg > F.alvo : sg < F.alvo)
    return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: lado ? 'pensa' : 'feliz' })}<p>Um número e uma data. O resto eu organizo.</p></div>
    <section class="block">${L.length > 1 ? `<div class="fld"><span>Rating de</span><div class="opcs mini">${L.map(y => `<button class="opc" data-a="metaF" data-v="${y.k}" aria-pressed="${y.k === x.k}"><b>${esc(y.t)}</b><small>Agora: ${y.r}</small></button>`).join('')}</div></div>` : `<p>Seu rating de puzzles hoje é <b>${x.r}</b>. Se ligar o Chess.com ou o Lichess, a meta pode ser o de lá.</p>`}
    <div class="fld"><span>Quero chegar a</span><div class="metaP"><button class="round" data-a="metaA" data-v="${-p}" aria-label="Menos ${p}" ${F.alvo - p <= x.r ? 'disabled' : ''}>−</button><b>${F.alvo}</b><button class="round" data-a="metaA" data-v="${p}" aria-label="Mais ${p}" ${F.alvo >= 3000 ? 'disabled' : ''}>+</button></div></div>
    <div class="fld"><span>Em quanto tempo</span><div class="scroll">${seg('metaM', [[1, '1 mês'], [2, '2 meses'], [3, '3 meses'], [6, '6 meses'], [12, '1 ano']], F.meses)}</div></div>
    <p class="metaG"><b>${g}: cerca de ${pl(pm, 'ponto', 'pontos')} por mês.</b> ${d}</p>${troca ? `<button class="soft wide" data-a="metaSug" data-v="${sg}">Usar ${sg} como meta</button>` : ''}</section><button class="cta wide" data-a="metaOk">Começar</button></main>`
  }
  Object.assign(A, {
    metaVai: () => go('meta'), metaNova: () => { U.closeSheet(); F = null; top().s === 'meta' ? (top().muda = 1, draw(true)) : go('meta', { muda: 1 }) },
    metaF: k => { const r = U.fonteRating(k).r; F.fonte = k; F.alvo = sugere(r, F.meses); draw() }, metaA: n => { F.alvo += +n; draw() }, metaSug: n => { F.alvo = +n; draw() }, metaM: n => { F.meses = +n; draw() },
    metaOk: () => { const x = U.fonteRating(F.fonte), d = new Date(); d.setMonth(d.getMonth() + F.meses); setCfg({ meta: { fonte: x.k, de: x.r, alvo: F.alvo, t: Date.now(), ate: +d } }); F = null; som('fim'); toast('Meta marcada'); top().muda = 0; draw(true) },
    metaTira: () => { setCfg({ meta: null, sem: null }); F = null; U.back(); toast('Meta retirada') },
    metaTranca: () => U.vende('Plano da semana', 'Toda segunda, a Capi escolhe um foco a partir dos seus erros e monta a semana: aula, puzzles e partidas para analisar.'),
    semLic: lid => { if (cfg.sem?.feitas) setCfg({ sem: { ...cfg.sem, reviu: 1 } }); U.aula(lid) },
  })
}
