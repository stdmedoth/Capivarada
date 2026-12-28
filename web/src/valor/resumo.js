// Resumo da semana: o que mudou, em um cartão que dá para mandar aos amigos. Fica pronto no domingo.
import { db, cfg, setCfg } from '../store.js'
import { esc } from '../render.js'
import { boneco } from '../elenco.js'
import { RITMO } from '../rede.js'
import { soma, SUBS, CATS, especificos } from './raiox.js'
import { segunda, soma7 } from './meta.js'
import * as P from '../pontos.js'

const DIA = 864e5
export function resumo(U) {
  const { V, A, after, ic, I, btnIc, go, draw, top, pl } = U
  /** A semana que já dá para contar: a de hoje, se for domingo, ou a anterior. */
  const qual = () => { const h = P.dia(), s = segunda(h); return new Date(h + 'T12:00').getDay() === 0 ? s : soma7(s, -7) }
  /** Guarda o rating de puzzles de cada dia, para saber quanto ele andou. */
  U.fotoRating = () => { if (!cfg.pz?.r) return; const d = P.dia(), o = { ...cfg.rpz, [d]: Math.round(cfg.pz.r) }; if (cfg.rpz?.[d] === o[d]) return; for (const k of Object.keys(o).sort().slice(0, -45)) delete o[k]; setCfg({ rpz: o }) }
  const media = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : null, SITE = { chesscom: 'Chess.com', lichess: 'Lichess' }, ONDE = { ...SITE, app: 'Capivarada', pgn: 'PGN' }
  const capi = p => p.an ? (p.eu === 'w' ? p.an.cw : p.an.cb).capivarada : p.rx?.cv, prec = p => p.an ? (p.eu === 'w' ? p.an.pw : p.an.pb) : p.rx?.pr ?? p.prec
  /** O retrato de um grupo de partidas. */
  const retrato = J => { const v = J.filter(p => p.res === 1).length, e = J.filter(p => p.res === .5).length, P1 = J.map(prec).filter(x => x != null), C = J.map(capi).filter(x => x != null); return { n: J.length, v, e, d: J.length - v - e, ap: J.length ? Math.round((v + e / 2) / J.length * 100) : null, pr: P1.length > 1 ? Math.round(media(P1)) : null, cv: C.length > 1 ? media(C) : null } }
  /** De onde dá para ver a semana: os lugares com partida nela e as contas ligadas. Com um só, não há o que escolher. */
  const lugares = (s = qual()) => { const a = +new Date(s + 'T04:00'), z = a + 7 * DIA, F = new Set(Object.keys(cfg.contas || {})); for (const p of U.partidas()) if (p.t >= a && p.t < z) F.add(p.fonte); const L = Object.keys(ONDE).filter(k => F.has(k)); return L.length > 1 ? L : [] }
  /** O lugar escolhido, ou vazio para tudo junto. */
  const onde = () => lugares().includes(cfg.resf) ? cfg.resf : ''
  const robo = p => p.fonte === 'app' && p.via === 'robo'
  /** `f` limita a um lugar. O treino feito aqui só conta em "Tudo" e em "Capivarada". */
  U.semanaDados = (s = qual(), f = '') => {
    const D = Array.from({ length: 7 }, (_, i) => soma7(s, i)), a = +new Date(s + 'T04:00'), z = a + 7 * DIA, dentro = t => t >= a && t < z, pd = P.porDia(), dd = D.map(d => P.doDia(d)), T = f ? U.partidas().filter(p => p.fonte === f) : U.partidas(), aqui = !f || f === 'app', so = n => aqui ? n : 0, J = T.filter(p => dentro(p.t)), R = {}, letra = d => new Date(d + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'narrow' })
    // Rating de cada conta e ritmo que teve partida na semana, do mais jogado ao menos.
    for (const p of J) if (p.r && SITE[p.fonte]) (R[p.fonte + ':' + p.ritmo] ??= []).push(p)
    const rts = Object.entries(R).sort((x, y) => y[1].length - x[1].length).map(([k, L]) => { const antes = T.find(p => p.t < a && p.r && p.fonte + ':' + p.ritmo === k), V = [...(antes ? [antes.r] : []), ...L.slice().reverse().map(p => p.r)]; const hoje = T.find(p => p.r && p.fonte + ':' + p.ritmo === k); return { d: V.at(-1) - V[0], r: V.at(-1), de: V[0], ja: hoje.r, V, j: L.length, n: `${SITE[L[0].fonte]}, ${RITMO[L[0].ritmo]?.toLowerCase() || L[0].ritmo}` } })
    let rt = rts[0] || null
    const K = Object.keys(cfg.rpz || {}).sort(), ini = K.filter(d => d < s).at(-1) || K.find(d => D.includes(d)), ult = K.filter(d => D.includes(d)).at(-1), rpz = aqui && ini && ult && ini !== ult ? { d: cfg.rpz[ult] - cfg.rpz[ini], r: cfg.rpz[ult], n: 'Puzzles daqui', V: K.filter(d => d >= ini && d <= ult).map(d => cfg.rpz[d]) } : null
    if (rpz) rts.push(rpz); rt ||= rpz
    const jd = D.map(d => J.filter(p => P.dia(p.t) === d).length), at = retrato(J), an = retrato(T.filter(p => p.t >= a - 7 * DIA && p.t < a)), mes = retrato(T.filter(p => p.t >= a - 28 * DIA && p.t < a))
    let seq = 0, melhorSeq = 0; for (const p of J.slice().reverse()) { seq = p.res === 1 ? seq + 1 : 0; melhorSeq = Math.max(melhorSeq, seq) }
    const vit = J.filter(p => p.res === 1 && p.rr).sort((x, y) => robo(x) - robo(y) || y.rr - x.rr)[0], cer = J.filter(p => p.n >= 20 && prec(p) != null).sort((x, y) => robo(x) - robo(y) || prec(y) - prec(x))[0], dor = J.filter(p => p.res === 0 && capi(p)).sort((x, y) => capi(y) - capi(x))[0] || J.find(p => p.res === 0 && p.n >= 20)
    const O = {}; for (const p of J) if (p.ab) { const nm = p.ab.split(':')[0], o = O[nm] ??= { t: nm, k: p.k, n: 0, p: 0, eu: p.eu }; o.n++; o.p += p.res }
    const lidas = J.filter(p => p.rx?.E), er = lidas.length ? soma(lidas) : null, erros = er ? Object.keys(SUBS).filter(k => k !== 'ganha' && k !== 'tempo').flatMap(k => especificos(er, k).map(([x, y]) => ({ t: SUBS[k][x][0], c: CATS[k].t, n: y.n, l: 'b:' + SUBS[k][x][2] }))).sort((x, y) => y.n - x.n).slice(0, 3) : []
    return { s, D, pontosD: D.map(d => [letra(d), pd[d] || 0]), jogosD: D.map((d, i) => [letra(d), jd[i]]), aqui, xp: so(D.reduce((n, d) => n + (pd[d] || 0), 0)), dias: so(D.filter(d => pd[d]).length), diasJ: jd.filter(Boolean).length, min: so(Math.round(dd.reduce((n, x) => n + x.ms, 0) / 6e4)), pz: so(dd.reduce((n, x) => n + x.pz, 0)), li: so(dd.reduce((n, x) => n + x.li + x.pv, 0)), ln: so([...db.cards.values()].filter(x => x.id.startsWith('ab:') && dentro(x.createdAt)).length), md: so([...db.medals.values()].filter(m => m.level && dentro(m.g || 0)).length), J: J.length, L: J, at, an, mes, rt, rts, melhorSeq, vit, cer, dor, ab: Object.values(O).sort((x, y) => y.n - x.n).slice(0, 4), erros }
  }
  const v1 = x => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 }), sinal = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n)
  /** O melhor da semana, em uma frase. */
  const manchete = x => x.rt?.d > 0 ? `Seu rating subiu ${x.rt.d}` : x.at.cv != null && x.mes.cv != null && x.at.cv < x.mes.cv - .3 ? 'Você errou menos' : x.melhorSeq > 2 ? `${x.melhorSeq} vitórias seguidas` : x.md ? pl(x.md, 'medalha nova', 'medalhas novas') : x.at.v ? pl(x.at.v, 'vitória na semana', 'vitórias na semana') : x.ln ? pl(x.ln, 'linha aprendida', 'linhas aprendidas') : x.li ? pl(x.li, 'lição feita', 'lições feitas') : x.J ? pl(x.J, 'partida jogada', 'partidas jogadas') : pl(x.dias, 'dia de treino', 'dias de treino')
  /** O cartão só leva o que é bom e diferente de zero: até seis números. */
  U.semanaCartaz = () => {
    const w = onde(), x = U.semanaDados(qual(), w), N = [], p = (n, a, b) => n && N.push([String(n), n === 1 ? a : b])
    if (x.rt?.d > 0) N.push([sinal(x.rt.d), 'de rating']); p(x.at.v, 'vitória', 'vitórias'); p(x.J, 'partida', 'partidas'); if (x.at.pr >= 50) N.push([x.at.pr + '%', 'de precisão']); if (x.vit) N.push([String(x.vit.rr), 'melhor vitória']); if (x.melhorSeq > 2) N.push([String(x.melhorSeq), 'vitórias seguidas'])
    p(x.md, 'medalha', 'medalhas'); p(x.ln, 'linha nova', 'linhas novas'); p(x.li, 'lição', 'lições'); p(x.pz, 'puzzle', 'puzzles'); if (x.xp) N.push([x.xp.toLocaleString('pt-BR'), 'pontos'])
    const jogos = x.J >= 1 && x.dias <= x.diasJ; return { barras: jogos ? x.jogosD : x.pontosD, eixo: jogos ? 'Partidas por dia' : 'Pontos por dia', numeros: N.slice(0, N.length > 3 ? N.length > 5 ? 6 : 3 * Math.floor(N.length / 3) : 3), titulo: 'Minha semana', sub: manchete(x).replace('Seu rating', 'Meu rating').replace('Você errou', 'Errei') + (w ? w === 'pgn' ? ', em PGN' : ` no ${ONDE[w]}` : '') }
  }
  U.resumoNovo = () => { const w = new Date(P.dia() + 'T12:00').getDay(), s = qual(); return w <= 2 && cfg.resv !== s && !!(U.semanaDados(s).dias || U.semanaDados(s).J) }
  V.resumo = () => {
    const w = onde(), LG = lugares(), x = U.semanaDados(qual(), w), f = d => new Date(d + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', ''), bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Resumo da semana</h2></div>`, filtro = LG.length ? `<div class="scroll resF">${U.seg('resOnde', [['', 'Tudo'], ...LG.map(k => [k, ONDE[k]])], w)}</div>` : ''
    if (w && !x.J && !x.dias) return `${bar}<main class="form">${filtro}<div class="falou">${boneco('capi', { h: 'dorme' })}<p>Nenhuma partida ${w === 'pgn' ? 'em PGN' : 'no ' + ONDE[w]} de ${f(x.D[0])} a ${f(x.D[6])}.</p></div></main>`
    if (!x.dias && !x.J) return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: 'dorme' })}<p>Nenhum treino entre ${f(x.D[0])} e ${f(x.D[6])}. Treine nesta semana e o resumo sai no domingo.</p></div></main>`
    const dif = (a, b, un = '', bom = 1) => a == null || b == null || Math.abs(a - b) < .05 ? '' : `<em class="${(a - b) * bom > 0 ? 'sobe' : 'desce1'}">${a > b ? '+' : '−'}${v1(Math.abs(a - b))}${un}</em>`, num = (n, t, d = '') => `<div><b>${n}</b><span>${t}</span>${d}</div>`
    const jogo = (p, t, s) => p ? `<button class="resJ" data-a="partida" data-v="${esc(p.id)}"><span><b>${t}</b><small>${s}</small></span>${ic(I.back, 20)}</button>` : '', quem = p => `${esc(p.rival)}${p.rr ? ` (${p.rr})` : ''}${robo(p) ? ', robô daqui' : !w && LG.length ? `, ${p.fonte === 'pgn' ? 'em PGN' : 'no ' + ONDE[p.fonte]}` : ''}`
    const barras = B => { const m = Math.max(1, ...B.map(b => b[1])); return `<div class="resB">${B.map(([d, n]) => `<div><b>${n || ''}</b><i style="height:${n ? Math.max(6, n / m * 74) : 3}px" class="${n ? '' : 'nada'}"></i><small>${d}</small></div>`).join('')}</div>` }
    const curva = V => { if (V.length < 2) return ''; const a = Math.min(...V), b = Math.max(...V), h = b - a || 1; return `<svg class="curva" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><polyline points="${V.map((y, i) => `${i / (V.length - 1) * 100},${31 - (y - a) / h * 28}`).join(' ')}"/></svg>` }
    const t = x.at, falta = U.rxFalta(x.L).length, treino = [[x.min, 'minuto', 'minutos'], [x.pz, 'puzzle', 'puzzles'], [x.li, 'lição', 'lições'], [x.ln, 'linha nova', 'linhas novas'], [x.md, 'medalha', 'medalhas'], [x.xp, 'ponto', 'pontos']].filter(y => y[0])
    return `${bar}<main class="form">${filtro}<div class="falou">${boneco('capi', { h: 'feliz', n: 7 })}<p><b class="manch">${manchete(x)}.</b><br>De ${f(x.D[0])} a ${f(x.D[6])}.${x.diasJ ? ` Você jogou em ${pl(x.diasJ, 'dia', 'dias')}.` : ''}</p></div>
    ${x.rts.length ? `<section class="block"><h2>Rating de agora</h2>${x.rts.map(y => `<div class="resR"><span><b>${y.ja ?? y.r}</b><small>${y.n}${y.ja != null && (y.ja !== y.r || y.d) ? `<br>Na semana: de ${y.de} a ${y.r}` : ''}</small></span>${curva(y.V)}<em class="${y.d > 0 ? 'sobe' : y.d < 0 ? 'desce1' : ''}">${y.d ? sinal(y.d) : 'igual'}</em></div>`).join('')}<p class="tip">O número colorido mostra quanto mudou na semana do resumo.</p></section>` : ''}
    ${x.J ? `<section class="block"><h2>${pl(x.J, 'partida', 'partidas')}</h2><div class="ved" role="img" aria-label="${t.v} vitórias, ${t.e} empates e ${t.d} derrotas">${[[t.v, 'v'], [t.e, 'e'], [t.d, 'd']].map(([n, k]) => n ? `<i class="${k}" style="flex:${n}">${n}</i>` : '').join('')}</div><p class="tip">${[[t.v, 'vitória', 'vitórias'], [t.e, 'empate', 'empates'], [t.d, 'derrota', 'derrotas']].filter(y => y[0]).map(y => pl(...y)).join(', ')}.</p>
    <div class="resN">${num(t.ap + '%', 'aproveitamento', x.an.n ? dif(t.ap, x.an.ap) : '')}${t.pr != null ? num(t.pr + '%', 'precisão', dif(t.pr, x.an.pr)) : ''}${t.cv != null ? num(v1(t.cv), 'capivaradas por jogo', dif(t.cv, x.an.cv, '', -1)) : ''}${x.melhorSeq > 1 ? num(x.melhorSeq, 'vitórias seguidas') : ''}</div>${x.an.n && (dif(t.ap, x.an.ap) || dif(t.pr, x.an.pr) || dif(t.cv, x.an.cv)) ? '<p class="tip">Os números coloridos comparam com a semana anterior.</p>' : ''}
    <h3 class="resH">Partidas por dia</h3>${barras(x.jogosD)}</section>
    <section class="block"><h2>Para rever</h2>${jogo(x.vit, 'Sua melhor vitória', `Contra ${x.vit ? quem(x.vit) : ''}`)}${x.cer && x.cer !== x.vit ? jogo(x.cer, 'A mais precisa', `${Math.round(prec(x.cer))}% contra ${quem(x.cer)}`) : ''}${jogo(x.dor, 'A que mais ensina', x.dor ? `Derrota para ${quem(x.dor)}${capi(x.dor) ? `, com ${pl(capi(x.dor), 'capivarada', 'capivaradas')}` : ''}` : '')}</section>
    <section class="block"><h2>O que mais errou</h2>${falta ? `<div class="prog big"><i id="resP" style="width:${(x.J - falta) / x.J * 100}%"></i></div><p class="tip" id="resT">Lendo as partidas da semana…</p>` : x.erros.length ? x.erros.map(e => `<button class="resJ" data-a="rxLic" data-v="${e.l}"><i class="resQ">${e.n}</i><span><b>${e.t}</b><small>Estudar: ${esc(U.nomeLicao(e.l))}</small></span>${ic(I.back, 20)}</button>`).join('') : '<p>Nenhum erro grave nestas partidas. Semana limpa.</p>'}</section>
    ${x.ab.length ? `<section class="block"><h2>Aberturas da semana</h2>${x.ab.map(o => `<div class="resA"><span><b>${esc(o.t)}</b><small>${pl(o.n, 'partida', 'partidas')}</small></span><em class="${o.p / o.n > .5 ? 'sobe' : o.p / o.n < .5 ? 'desce1' : ''}">${v1(o.p)} de ${o.n}</em></div>`).join('')}</section>` : ''}` : ''}
    ${x.aqui ? `<section class="block"><h2>Treino no app</h2>${treino.length ? `${x.dias > 1 ? `<h3 class="resH">Pontos por dia</h3>${barras(x.pontosD)}` : ''}<div class="resN">${treino.map(([n, a, b]) => num(n.toLocaleString('pt-BR'), n === 1 ? a : b)).join('')}</div>` : `<p>Você jogou, mas não treinou aqui nesta semana.${x.erros[0] ? ` Comece pelo erro que mais se repetiu: ${x.erros[0].t.toLowerCase()}.` : ' Dez minutos por dia já mudam o resumo.'}</p><button class="soft wide" data-a="tab" data-v="home">Treinar agora</button>`}</section>` : ''}
    <button class="cta wide" data-a="resManda">${ic(I.share, 20)} Compartilhar</button><button class="soft wide" data-a="metaVai">${cfg.meta ? 'Ver minha meta' : 'Marcar uma meta'}</button></main>`
  }
  // As partidas da semana são lidas sozinhas quando a tela abre, para mostrar precisão e erros.
  let lendo = null
  after.resumo = v => {
    document.querySelector('.resF [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    const L = U.rxFalta(U.semanaDados(qual(), onde()).L).filter(p => p.lances && p.n >= 16); if (lendo || !L.length) return
    const me = lendo = {}, daqui = () => top() === v
    U.lePartidas(L.slice(0, 20), (i, n) => { const e = document.querySelector('#resP'); if (e) { e.style.width = i / n * 100 + '%'; document.querySelector('#resT').textContent = `Lendo as partidas da semana: ${i} de ${n}` } }, () => me.para || !daqui()).then(ok => { lendo = null; if ((ok || me.para) && daqui()) draw() }).catch(() => { lendo = null })
  }
  Object.assign(A, { resOnde: k => { if (k === onde()) return; if (lendo) lendo.para = true; setCfg({ resf: k }); draw() }, resVai: () => { setCfg({ resv: qual() }); go('resumo') }, resManda: () => U.cartaz('semana', U.semanaCartaz()) })
}
