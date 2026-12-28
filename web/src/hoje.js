// Aba Hoje: o treino do dia em três passos, o que mudou desde ontem e os baralhos.
import { db, cfg, setCfg, cardsOf, myDecks, myCourses, joined } from './store.js'
import * as S from './sched.js'
import * as Q from './lista.js'
import * as P from './pontos.js'
import { esc, line } from './render.js'
import { boneco } from './elenco.js'
import { art } from './art.js'
import { som } from './som.js'
import { confetti } from './fx.js'
import { ABERTAS, N_LINHAS } from './aber/catalogo.js'
import { COURSES } from './content.js'
import { N_LICOES } from './fund/curso.js'
import { FINPOS } from './finpos.js'
import { BANK } from './bank.js'

const N_POS = [FINPOS, BANK].reduce((n, B) => n + Object.values(B).reduce((a, x) => a + Object.values(x).reduce((b, l) => b + l.length, 0), 0), 0)
const FINAIS = ['fin1', 'fin2', 'fin3', 'fin4', 'fin5', 'fin6', 'fin7', 'fin8', 'fin9', 'finais'], N_FIN = COURSES.filter(([k]) => FINAIS.includes(k)).reduce((n, [, c]) => n + c.units.reduce((a, u) => a + u.lessons.filter(l => l.kind !== 'prova').length, 0), 0)
export function hoje(U) {
  const { V, A, after, ic, I, btnIc, go, draw, pl, COLORS, seg } = U, META = 5
  const curso = () => { const c = db.courses.get(cfg.lastCourse), C = joined(c) ? c : myCourses().find(c => U.courseInfo(c).next); return C && { c: C, n: U.courseInfo(C).next } }
  /** Quem está começando aprende primeiro as regras e as ideias: as aberturas entram depois de 12 lições dos Fundamentos. */
  const inicio = () => { if (cfg.alvo?.nivel !== 0) return null; const c = db.courses.get('c:fund'); return joined(c) && c.units.reduce((n, u) => n + u.lessons.filter(l => l.done).length, 0) < 12 ? U.courseInfo(c).next : null }
  /** Os três passos: rever, resolver, aprender algo novo. */
  const passos = () => {
    const d = P.doDia(), t = S.today(null, true), due = myDecks().reduce((s, x) => s + (t[x.id]?.n || 0), 0), px = U.proxLinha(), cu = curso(), base = inicio(), novo = d.li + d.ln > 0, w = U.semana(), foco = w && !w.T[1].ok, aula = w && !w.T[0].ok, meu = d.pz < META ? U.meuDoDia() : null
    return [
      { k: 'rever', ok: !due, t: due ? `Rever ${pl(due, 'cartão', 'cartões')}` : d.r ? 'Revisões em dia' : 'Nada para rever hoje', s: 'Linhas, erros e lições na hora de voltar', a: 'study', v: '*' },
      { k: 'pz', ok: d.pz >= META, t: d.pz >= META ? `${d.pz} puzzles resolvidos` : `Resolver ${META} puzzles`, s: d.pz && d.pz < META ? `${d.pz} de ${META}` : meu ? `O primeiro é da sua partida contra ${esc(meu.meu.rival)}` : foco ? `Foco da semana: ${w.c.t.toLowerCase()}` : 'No seu nível', a: meu ? 'pzDia' : foco ? 'pzTema' : 'pzVai', v: foco ? w.c.z : '' },
      aula && !novo ? { k: 'novo', ok: false, t: line(U.nomeLicao(w.l)), s: `Foco da semana: ${w.c.t.toLowerCase()}`, a: 'semLic', v: w.l } : base ? { k: 'novo', ok: novo, t: novo ? 'Você aprendeu algo novo' : line(base.l.title), s: 'Fundamentos, do zero', a: 'baseHoje', v: '' } : px ? { k: 'novo', ok: novo, t: novo ? 'Você aprendeu algo novo' : `Aprender: ${esc(px.l.n)}`, s: esc(px.a.nome), a: 'linhaHoje', v: px.l.id } : cu?.n ? { k: 'novo', ok: novo, t: novo ? 'Você aprendeu algo novo' : line(cu.n.l.title), s: line(cu.c.title), a: 'licaoHoje', v: '' } : { k: 'novo', ok: novo, t: novo ? 'Você aprendeu algo novo' : 'Escolher o que aprender', s: 'Aberturas, fundamentos ou finais', a: 'tab', v: 'learn' },
    ]
  }
  /** A última derrota que ainda pede análise. Ficam de fora as dispensadas no X e as de robô largadas ainda na abertura (até o lance 15). */
  const derrota = () => U.partidas().find(p => p.res === 0 && !p.an && p.t > Date.now() - 4 * 864e5 && !cfg.semUlt?.includes(p.id) && !(p.fonte === 'app' && p.fim === 'abandono' && p.n <= 30))
  V.home = () => {
    const L = passos(), f = L.filter(x => x.ok).length, q = P.sequencia(), due = Q.dueLists(), t = S.today(null, true), D = myDecks().filter(d => cardsOf(d.id).some(c => !c.hold)), ult = derrota()
    if (f === 3 && cfg.treinou !== P.dia()) setTimeout(() => { if (cfg.treinou === P.dia()) return; setCfg({ treinou: P.dia() }); P.feito('Xadrez', 'meta'); confetti(true); som('sequencia', 0, .2) }, 300)
    // Um destaque por vez, do mais urgente ao mais leve.
    const cartao = (a, c, i, t, s) => `<button class="resume" style="--c:${c}" data-a="${a}"><i>${ic(i, 22)}</i><span><b>${t}</b><small>${s}</small></span></button>`
    const dest = U.presenteCard() || (U.resumoNovo() ? cartao('resVai', '#8FE0B4', I.chart, 'Seu resumo da semana', 'Veja o que mudou no seu jogo') : U.antesNovo() ? cartao('antesVai', '#C2A0FF', I.curve, 'Seu antes e depois', 'Veja o que mudou desde o primeiro Raio-X') : !U.rx() && U.rxPronto() ? cartao('raioxVai', '#8FA4FF', I.eye, 'Onde você mais perde pontos?', 'Seu Raio-X começa a sair em 15 segundos') : !cfg.meta && (U.rx() || (cfg.pz?.n || 0) >= 10) ? cartao('metaNova', '#62D292', I.path, 'Marque uma meta', 'Um rating e uma data, com plano para chegar lá')  : P.nivel().n > 1 ? U.lendaCard() : '')
    return `${U.greet()}<header class="hero comcapi"><div><h1>${f === 3 ? 'Treino completo' : f ? `Faltam ${3 - f}` : 'Treino de hoje'}</h1><p class="sub">${f === 3 ? 'Agora é jogar. Amanhã tem outro.' : q.now > 1 && !q.hoje ? `Sua sequência de ${q.now} dias espera por você.` : 'Uns dez minutos, e o dia está feito.'}</p></div><button class="dq" data-a="duMexe" data-cena="parado" aria-label="Seu duelista"></button><button class="quemb" data-a="cutuca" aria-label="Capi, a mascote">${boneco('capi', { h: f === 3 ? 'feliz' : q.now || !q.best ? 'ok' : 'dorme', n: q.now })}</button></header>
      <section class="passosH">${L.map((x, i) => `<button data-a="${x.a}" data-v="${esc(x.v)}" class="${x.ok ? 'ok' : L.findIndex(y => !y.ok) === i ? 'agora' : ''}"><i>${x.ok ? ic(I.check, 20) : i + 1}</i><span><b>${x.t}</b><small>${x.s}</small></span></button>`).join('')}</section>
      ${U.mesaCard()}${U.metaCard()}${U.hoje()}${U.salvaCard()}${dest}${dest && !/data-a="lenda"/.test(dest) ? '' : ult ? `<div class="chamaC"><button class="resume" style="--c:#FF7A5C" data-a="partida" data-v="${esc(ult.id)}"><i>${ic(I.eye, 22)}</i><span><b>O que deu errado contra ${esc(ult.rival)}?</b><small>Analise e transforme os erros em treino</small></span></button>${btnIc('ultFora', 'x', 'Não analisar esta partida')}</div>` : !Object.keys(cfg.contas || {}).length && !cfg.semConta ? `<button class="resume" style="--c:#62D292" data-a="partidas"><i>${ic(I.file, 22)}</i><span><b>Ligar Chess.com ou Lichess</b><small>Para o treino sair das suas partidas</small></span></button>` : ''}
      ${U.duoCard()}${U.desafioCard()}${U.chamaCard()}${due.length ? U.dueRows(due, 2) : ''}
      ${D.length ? `<section class="paper solto"><h2>Meus baralhos</h2>${D.map(d => `<button class="drow" data-a="deck" data-v="${d.id}"><i style="--c:${COLORS[d.color]}"></i><span><b>${esc(d.name)}</b><small>${pl(cardsOf(d.id).filter(c => !c.hold).length, 'cartão', 'cartões')}</small></span><em>${t[d.id]?.n || ''}</em></button>`).join('')}</section>` : ''}<button class="line" data-a="newDeck">${ic(I.plus)} Novo baralho</button>${U.escondidos().length ? `<button class="line" data-a="escondidos">Baralhos escondidos (${U.escondidos().length})</button>` : ''}`
  }
  // ---------- Aprender ----------
  const porta = (a, v, ar, c, t, s) => `<button data-a="${a}" data-v="${v}" style="--c:${COLORS[c]}">${ar.length === 2 ? `<svg class="art" viewBox="0 0 40 40" aria-hidden="true"><use href="#${ar}"/></svg>` : art(ar)}<b>${t}</b><small>${s}</small></button>`, prog = k => { const c = db.courses.get('c:' + k), n = c ? U.courseInfo(c).pct : 0; return n ? ` ${Math.round(n * 100)}%` : '' }
  V.learn = () => {
    const nl = U.linhasFeitas(), R = U.repertorio(), M = myCourses().filter(c => !c.builtin || c.units.some(u => u.lessons.some(l => l.done || l.lida || l.pag)))
    return `<header class="hero sm"><h1>Aprender</h1></header><main class="form"><div class="mats">${porta('aberturas', '', 'wn', 1, 'Aberturas', `${ABERTAS.length} aberturas, ${N_LINHAS} linhas${nl ? `. Você sabe ${nl}` : ''}`)}${porta('cursoVai', 'fund', 'wp', 2, 'Fundamentos', `${N_LICOES} lições curtas${prog('fund')}`)}${porta('finaisT', '', 'wk', 4, 'Finais', `${N_FIN} lições, ${N_POS} posições`)}${porta('cursoVai', 'tat', 'alvo', 0, 'Táticas', `Os padrões, um a um${prog('tat')}`)}${porta('cursoVai', 'cegas', 'olho', 5, 'Xadrez às cegas', `Aprenda a jogar sem ver as peças${prog('cegas')}`)}${porta('cursoVai', 'golpes', 'spark', 3, 'Golpes rápidos', `Pastorzinho e outros${prog('golpes')}`)}</div>
    ${R.length ? `<section class="paper solto"><h2>Meu repertório</h2>${R.map(U.filaAb).join('')}</section>` : `<button class="line" data-a="planoAb">${ic(I.path)} Montar plano com as minhas partidas</button>`}
    ${M.length ? `<section class="block"><h2>Continuar</h2>${U.meusCursos(M)}</section>` : ''}<section class="block hist"><h2>Histórias do xadrez</h2>${[['lendas', 'Lendas do xadrez', 'De Philidor a Anand: 20 vidas'], ['nova', 'Xadrez moderno', 'De Carlsen a Sindarov, o campeão de hoje']].map(([k, t, s], i) => `<button class="histB" data-a="cursoVai" data-v="${k}"><span>${(i ? ['lola', 'veri', 'teo'] : ['leo', 'beto', 'mila']).map(q => boneco(q, { cab: 1 })).join('')}</span><b>${t}</b><small>${s}${prog(k)}</small></button>`).join('')}${U.lendaEntrada()}</section><button class="line" data-a="cursoVai" data-v="abert">${ic(I.livro)} Como pensar na abertura, em 16 lições</button></main>`
  }
  const FN = Object.fromEntries(COURSES), TB = { kpk: 'Rei e peão contra rei', pawns: 'Finais de peões', freeze: 'Um peão segura dois', escape: 'Escapar da trava', rook: 'Torre e peão contra torre', queen: 'Dama contra peão', minor: 'Bispo e peão da torre', mate: 'Mates básicos' }
  V.finaisT = () => `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Finais</h2></div><main class="form"><p class="sub">Aprenda por faixa de rating e jogue cada posição contra a engine. Ela defende com tudo.</p><section class="paper solto"><h2>Lições</h2>${FINAIS.map(k => { const c = db.courses.get('c:' + k), i = U.courseInfo(c); return `<button class="drow" data-a="cursoVai" data-v="${k}"><i class="ring" style="--c:${COLORS[c.color]};--p:${i.pct}"></i><span><b>${line(FN[k].title)}</b><small>${line(FN[k].desc)}</small></span></button>` }).join('')}</section>
    <section class="block"><h2>Jogar posições</h2><div class="trs dentro">${FINAIS.slice(0, 9).map((k, i) => `<button class="tr" data-a="trFin" data-v="${k}"><b>${['Iniciante', '1000 a 1200', '1200 a 1400', '1400 a 1600', '1600 a 1800', '1800 a 2000', '2000 a 2200', 'Mestre', 'Por prazer'][i]}</b><small>Seis sorteadas</small></button>`).join('')}</div></section><section class="block"><h2>Por tema</h2>${Object.entries(TB).map(([k, t]) => `<div class="cat"><span class="nome"><b>${t}</b></span>${['win', 'draw'].filter(g => BANK[k][g]?.length).map(g => `<button class="join in" data-a="tBank" data-v="${k}:${g}">${g === 'win' ? 'Ganhar' : 'Empatar'}</button>`).join('')}</div>`).join('')}<div class="cat"><span class="nome"><b>Mate com bispo e cavalo</b></span><button class="join in" data-a="tBank" data-v="bn:win">Ganhar</button></div></section></main>`
  U.vocePe = s => `${U.menor() ? '' : `<div class="topoV">${seg('vcTab', [['stats', 'Progresso'], ['social', 'Social']], s)}</div>`}${U.meuCartao()}`
  Object.assign(A, {
    ultFora: () => { const p = derrota(); if (p) setCfg({ semUlt: [...(cfg.semUlt || []), p.id].slice(-40) }); draw() },
    vcTab: s => U.tab(s), finaisT: () => go('finaisT'), linhaHoje: id => { const [k] = id.split(':'); go('abertura', { k }); A.linha(id) },
    baseHoje: () => { const x = inicio(); if (!x) return; go('course', { id: 'c:fund' }); A.lesson(x.l.id) },
    licaoHoje: () => { const x = curso(); if (!x) return; go('course', { id: x.c.id }); A.lesson(x.n.l.id) },
    cursoVai: k => { const id = 'c:' + k; if (!joined(db.courses.get(id))) U.join(id); go('course', { id }) },
  })
  void [after, draw]
}
