// Aba Puzzles: um rating próprio, temas, sobrevivência, corrida e os que a pessoa errou.
import { icone } from './icones.js'
import { db, cfg, setCfg, put } from './store.js'
import { esc } from './render.js'
import { Board, Chess, lineText } from './board.js'
import { Line } from './line.js'
import { sorteia, prepara, TEMAS, FASES, quantos, doTema, codigo, deCodigo, indice } from './puz/banco.js'
import { explica } from './explica.js'
import { boneco } from './elenco.js'
import { som } from './som.js'
import { confetti } from './fx.js'
import * as P from './pontos.js'
import { Dupla } from './puz/dupla.js'
import { dicaDe } from './puz/pistas.js'

const DECK = 'd:pz'
export function puzzles(U) {
  const { V, A, after, $, ic, I, btnIc, go, back, draw, top, toast, sheet, closeSheet, pl, addCards } = U
  const Z = () => ({ r: 0, n: 0, ok: 0, h: [], v: [], ...cfg.pz }), grava = o => setCfg({ pz: { ...Z(), ...o } })
  /** Rating inicial: o que a pessoa disse no começo, ou o da conta ligada. */
  const inicial = () => { const p = U.partidas().find(p => p.r); return Math.max(500, Math.min(2200, p ? p.r + 150 : [600, 1000, 1400, 1800][cfg.alvo?.nivel ?? 1])) }
  U.ratingPz = () => Math.round(Z().r || inicial())
  // ---------- tempo ----------
  // tp: os últimos puzzles, [segundos, acertou, dificuldade]. tt: por tema, [soma dos segundos, quantos], só dos resolvidos.
  const rel = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, dito = s => (s = Math.max(1, Math.round(s))) < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`
  const meio = L => { const o = L.slice().sort((a, b) => a - b), n = o.length; return n ? n % 2 ? o[n >> 1] : (o[n / 2 - 1] + o[n / 2]) / 2 : null }
  /** Tempo típico para resolver: o do meio, para um puzzle esquecido aberto não estragar a conta. */
  const tipico = (z = Z(), r) => { const L = (z.tp || []).filter(x => x[1] && (!r || Math.abs(x[2] - r) <= 150)); return L.length >= 5 ? meio(L.map(x => x[0])) : null }
  /** A pressa atrapalha? Compara os acertos no terço mais rápido com os do resto. */
  const pressa = z => { const L = (z.tp || []).slice().sort((a, b) => a[0] - b[0]); if (L.length < 24) return null; const k = Math.floor(L.length / 3), ac = M => Math.round(M.filter(x => x[1]).length / M.length * 100); return { s: L[k][0], a: ac(L.slice(0, k)), b: ac(L.slice(k)) } }
  const tempos = z => {
    const L = z.tp || [], B = L.filter(x => x[1]), t = tipico(z); if (t == null) return `<section class="block"><h2>Seu tempo</h2><p>${B.length ? `Resolva mais ${5 - B.length} para ver quanto tempo você leva em cada puzzle.` : 'O relógio de cada puzzle aparece ao lado da pergunta. Depois de cinco resolvidos, seu tempo fica aqui.'}</p></section>`
    const p = pressa(z), rec = B.slice(-20), antes = B.slice(-60, -20), d = antes.length > 9 ? Math.round(meio(rec.map(x => x[0])) - meio(antes.map(x => x[0]))) : 0, TT = Object.entries(z.tt || {}).filter(([k, x]) => TEMAS[k] && x[1] > 2).map(([k, x]) => [k, x[0] / x[1]]).sort((a, b) => a[1] - b[1])
    return `<section class="block"><h2>Seu tempo</h2><div class="resN"><div><b>${dito(t)}</b><span>para resolver, em geral</span></div><div><b>${dito(Math.min(...B.map(x => x[0])))}</b><span>o mais rápido</span></div>${TT.length > 1 ? `<div><b>${dito(TT[0][1])}</b><span>em ${TEMAS[TT[0][0]][0].toLowerCase()}, o tema mais rápido</span></div><div><b>${dito(TT.at(-1)[1])}</b><span>em ${TEMAS[TT.at(-1)[0]][0].toLowerCase()}, o mais demorado</span></div>` : ''}</div>${Math.abs(d) > 1 ? `<p>${d < 0 ? `Nos últimos 20 você foi ${dito(-d)} mais rápido que antes.` : `Nos últimos 20 você levou ${dito(d)} a mais que antes.`}</p>` : ''}${p ? `<p>${p.b - p.a >= 12 ? `Quando responde em menos de ${dito(p.s)}, você acerta ${p.a}%. Com mais calma, ${p.b}%.` : p.a - p.b >= 12 ? `Suas respostas rápidas são as melhores: ${p.a}% de acerto em menos de ${dito(p.s)}.` : `Você acerta quase o mesmo rápido ou devagar: ${p.a}% e ${p.b}%.`}</p>` : ''}</section>`
  }
  let X = null // { modo, tema, q, p, est, feito, n, ok, erros, seq, d }

  const cartao = (a, v, t, s, n = '', i = '') => `<button class="tr" data-a="${a}" data-v="${esc(v)}">${i && icone(i)}<b>${t}</b><small>${s}</small>${n !== '' ? `<em>${n}</em>` : ''}</button>`
  V.puzzles = () => {
    const z = Z(), rec = cfg.rec || {}, er = [...db.cards.values()].filter(c => c.deckId === DECK && +new Date(c.fsrs.due) <= Date.now()).length, h = z.h.slice(-30), mi = Math.min(...h), ma = Math.max(...h), rest = U.restaPuzzle()
    return `<header class="hero sm comduo"><h1>Puzzles</h1><button class="dq" data-a="duMexe" data-cena="parado" aria-label="Seu duelista"></button></header><main class="form">
    <section class="block pzR"><div><small>Seu rating</small><b data-count="${U.ratingPz()}">${U.ratingPz()}</b></div>${h.length > 2 ? `<svg class="graf" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="${h.map((x, i) => `${i ? 'L' : 'M'}${i / (h.length - 1) * 200} ${55 - (x - mi) / Math.max(1, ma - mi) * 50}`).join('')}"/></svg>` : ''}<button class="cta wide" data-a="pzVai">Resolver</button>${rest < Infinity ? `<p class="tip">${rest ? `Restam ${rest} hoje no plano gratuito.` : 'Os de hoje acabaram. Amanhã tem mais.'}</p>` : ''}</section>
    ${U.meuCard()}<div class="trs ilus">${cartao('pzSobre', '', 'Sobrevivência', 'Ficam mais difíceis. Três erros encerram', rec.sobre || '', 'sobre')}${cartao('trCorrida', '', 'Corrida de 3 minutos', 'Quantos você resolve?', rec.tat || '', 'corrida')}${cartao('dDias', '', 'Problema do dia', 'Igual para todo mundo', '', 'dia')}${cartao('pzCegas', '', 'Às cegas', 'Veja a posição e resolva sem as peças', '', 'cegas')}${er ? cartao('pzErros', '', 'Meus erros', 'Voltaram para você acertar', er, 'erros') : ''}</div>
    ${tempos(z)}
    <section class="block"><h2>Por tema</h2><div class="trs dentro">${Object.entries(TEMAS).filter(([k]) => !FASES.includes(k)).map(([k, [t, s]]) => [k, t, s, doTema(k)]).filter(x => x[3] > 4).map(([k, t, s]) => { const a = z.t?.[k]; return cartao('pzTema', k, t, s, a?.[1] ? `${Math.round(a[0] / a[1] * 100)}%` : '') }).join('')}</div></section>
    <section class="block"><h2>Por fase e tamanho</h2><div class="chips">${FASES.filter(k => doTema(k) > 4).map(k => `<button class="soft" data-a="pzTema" data-v="${k}">${TEMAS[k][0]}</button>`).join('')}</div></section>
    <button class="line" data-a="pzRecebi">${ic(I.share)} Abrir um problema que me mandaram</button><p class="tip legal">${quantos().toLocaleString('pt-BR')} problemas no aparelho${indice() ? ', a maior parte do acervo aberto do Lichess' : ''}. Tudo funciona sem internet.</p></main>`
  }
  // ---------- sessão ----------
  const alvoR = () => X.modo === 'sobre' ? 500 + X.ok * 45 : U.ratingPz() + (X.tema ? -50 : 0) + (Math.random() - .5) * 160
  /** Puzzle tirado de uma partida da pessoa leva a pergunta e a história dele. */
  const prep = p => { const q = prepara(p); return p.meu ? Object.assign(q, { meu: p.meu, front: p.front, folga: p.folga }) : q }
  const prox = () => { X.p = X.modo === 'meus' ? U.meuProx(X.filt) : sorteia(alvoR(), { tema: X.tema, vistos: new Set(Z().v) }); X.q = prep(X.p); X.est = {}; X.feito = X.treino = false; X.ms = 0; X.anim = !X.q.erro }
  const comeca = o => { X = { n: 0, ok: 0, erros: 0, seq: 0, p0: P.total(), ...o }; if (o.p) { X.p = o.p; X.q = prep(o.p); X.est = {}; X.ms = 0; X.anim = !X.q.erro } else prox(); go('pz') }
  const pode = () => X.modo === 'sobre' || X.modo === 'erros' || X.modo === 'meus' || X.unico || U.podePuzzle()
  V.pz = v => {
    if (!X) return `<div class="bar">${btnIc('back', 'x', 'Fechar')}</div>`
    const { q } = X
    if (X.fim) return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<span></span></div><div class="end"><span class="quemb grande entra">${boneco('capi', { h: X.rec ? 'feliz' : 'pensa' })}</span><h1>${X.ok} ${X.ok === 1 ? 'resolvido' : 'resolvidos'}</h1><p>${X.rec ? 'Seu novo recorde!' : `Seu recorde é ${cfg.rec?.sobre || 0}.`} O último estava em ${X.q.r}.${X.nT ? ` Você levou, em média, ${dito(X.sT / X.nT)} em cada um.` : ''}${P.total() > X.p0 ? ` Você ganhou <b>${P.total() - X.p0} pontos</b>.` : ''}</p><button class="cta" data-a="pzSobre">Mais uma</button><button class="ghost left" data-a="back">Concluir</button></div>`
    const d = X.d, temas = q.t.filter(t => TEMAS[t] && !FASES.includes(t) && t !== 'mate').map(t => TEMAS[t][0])
    return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<h2>${X.treino ? 'Sem valer pontos' : X.modo === 'sobre' ? `${X.ok}` : X.tema ? TEMAS[X.tema][0] : q.meu ? 'Da sua partida' : X.p.des ? `Desafio de ${esc(X.p.des.nome)}` : X.unico ? 'Problema recebido' : X.modo === 'erros' ? 'Meus erros' : `Rating ${U.ratingPz()}${X.feito && d ? ` <em class="${d > 0 ? 'sobe' : 'desce1'}">${d > 0 ? '+' : '−'}${Math.abs(d)}</em>` : ''}`}</h2>${X.modo === 'sobre' ? `<span class="vidas" aria-label="${3 - X.erros} vidas">${'♥'.repeat(3 - X.erros)}</span>` : ''}${X.seq > 2 ? `<b class="rel">${X.seq} seguidos</b>` : ''}${btnIc('visual', 'tinta', 'Aparência')}${btnIc('pzManda', 'share', 'Compartilhar o problema')}</div>
    <article class="face chess"><div class="pzQ"><div class="q">${esc(q.front)}</div><b class="pzT" role="timer" aria-label="Tempo neste puzzle"><svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></svg><span id="pzT">${rel((X.ms || 0) / 1000)}</span>${X.p.des ? `<small>de ${rel(X.p.des.s)}</small>` : ''}</b></div><div id="pzb" class="duoL"><div class="pb0"></div><p class="turn"></p></div>${X.feito ? `<div id="duo" class="festaP"></div><div class="a"><p class="pzres ${X.bom ? 'bom' : 'mau'}"><b>${X.bom ? 'Resolvido' : 'Não foi desta vez'}</b>${d ? `<span>${d > 0 ? '+' : ''}${d}</span>` : ''}</p><div class="body"><p class="soLimpo">${fraseT()}</p><p>${q.meu ? `Na partida, você jogou <b>${esc(q.meu.jogou)}</b>${temas.length ? `. Tema: ${temas.join(', ').toLowerCase()}` : ''}.` : `Dificuldade ${q.r}${temas.length ? `. ${temas.join(', ')}` : ''}.`}</p><p>${esc(porque(q))}</p></div><div class="row two"><button class="mini" data-a="pzAnalisa">${ic(I.eye, 18)} Analisar</button><button class="mini" data-a="ouvePz">${ic(I.board, 18)} Jogar daqui</button></div>${q.meu ? `<button class="mini" data-a="partida" data-v="${esc(q.meu.id)}">${ic(I.file, 18)} Ver a partida</button>` : ''}${X.bom && !X.treino && X.modo !== 'cegas' ? `<button class="soft wide" data-a="pzDesafia">${ic(I.share, 20)} ${X.p.des ? 'Devolver o desafio' : 'Desafiar um amigo'}</button>` : ''}</div>` : '<div id="duo"></div>'}</article>
    <footer class="foot">${X.feito ? `${X.modo === 'sobre' ? '' : '<button class="soft" data-a="pzDeNovo">Tentar de novo</button>'}<button class="cta${X.modo === 'sobre' ? ' wide' : ''}" data-a="pzMais">${X.unico ? 'Concluir' : 'Próximo'}</button>` : '<button class="soft" data-a="pzDica">Dica</button><button class="soft" data-a="pzSolu">Ver solução</button><button class="soft" data-a="' + (X.treino ? 'pzMais' : 'pzPula') + '">' + (X.treino && X.unico ? 'Concluir' : 'Pular') + '</button>'}</footer>`
  }
  const treinoT = () => X.bom ? `Agora sem erro, em ${dito(Math.max(1, Math.floor(X.ms / 1000)))}. Não valeu pontos.` : 'Esta tentativa não valeu pontos.'
  const fraseT = () => { if (X.treino) return treinoT(); const s = Math.max(1, Math.floor((X.ms || 0) / 1000)), de = X.p.des, t = X.q.meu ? null : X.tip; const ele = de?.nome.replace(/^./, x => x.toUpperCase()); if (de) return !X.bom ? `${ele} resolveu em ${dito(de.s)}. Ponto para lá.` : s < de.s ? `Você ganhou: ${dito(s)} contra ${dito(de.s)} de ${de.nome}.` : s === de.s ? `Empate em ${dito(s)} com ${de.nome}.` : `${ele} foi melhor no tempo: ${dito(de.s)} contra ${dito(s)}.`
    const a = X.bom ? `Você resolveu em ${dito(s)}` : `Você ficou ${dito(s)} neste`; return t == null || X.modo === 'cegas' ? `${a}.` : `${a}. ${Math.abs(s - t) <= Math.max(2, t * .15) ? 'É o seu tempo normal' : s < t ? `Mais rápido que o seu normal, ${dito(t)}` : `O seu normal é ${dito(t)}`} nesta dificuldade.` }
  /** O relógio só anda com o puzzle na tela: para no segundo plano e em outras telas. */
  let tique = null
  /** Depois da comemoração, a tela desce devagar até a explicação. Qualquer toque da pessoa interrompe. */
  const desce = () => {
    const me = X, q = X.q, E = document.scrollingElement; let vivo = true; const para = () => { vivo = false; for (const n of ['pointerdown', 'wheel', 'keydown']) removeEventListener(n, para) }
    for (const n of ['pointerdown', 'wheel', 'keydown']) addEventListener(n, para, { passive: true })
    setTimeout(() => {
      const r = $('.pz .pzres, .face .pzres'); if (!vivo || X !== me || me.q !== q || me.fim || top().s !== 'pz' || !r || $('#layer .sheet')) return para()
      const de = E.scrollTop, ate = Math.min(E.scrollHeight - E.clientHeight, de + r.getBoundingClientRect().top - 90), D = ate - de; if (D < 8) return para()
      if (document.documentElement.dataset.anim === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) { E.scrollTop = ate; return para() }
      const dur = Math.min(1500, 900 + D * 1.6); let t0 = null
      requestAnimationFrame(function f(t) { if (!vivo || X !== me || me.q !== q || top().s !== 'pz') return para(); t0 ??= t; const k = Math.min(1, (t - t0) / dur), s = -(Math.cos(Math.PI * k) - 1) / 2; E.scrollTo(0, de + D * s); if (k < 1) requestAnimationFrame(f); else para() })
    }, 1000)
  }
  /** A dupla é uma só durante a sessão: ela passa de um puzzle para o outro sem entrar de novo em cena. */
  const dupla = () => {
    const e = $('#duo'); if (!e) return; const D = X.dupla
    if (D) { D.raiz.classList.toggle('festaP', X.feito); e.replaceWith(D.raiz); D.volta() } else { e.className = `palcoM duoP ${e.className}`; e.removeAttribute('id'); X.dupla = new Dupla(e) }
    const d = X.dupla; Dupla.atual = d; const me = X; d.onde = () => me.est.i || 0; if (d.q !== X.q) d.novo(X.q)
    // Resolvido, o palco fica no mesmo lugar, e os detalhes entram embaixo dele.
    if (X.feito) d.raiz.style.height = (d.alto || 150) + 'px'; else { d.raiz.style.height = '' }
    if (X.feito && !X.festa) { X.festa = true; desce(); d.fecha(X.bom, X.est.res?.pt > 0, X.treino ? 0 : X.seq, fraseT()) }
  }
  const relogio = () => { clearInterval(tique); if (X.feito) return; const me = X, q = X.q; let u = performance.now(); tique = setInterval(() => { const a = performance.now(), d = a - u; u = a; if (X !== me || me.q !== q || me.feito) return clearInterval(tique); if (document.hidden || top().s !== 'pz' || me.linha?.est === me.est && me.linha.ocupado) return; me.ms += Math.min(d, 1000); const e = $('#pzT'), t = rel(me.ms / 1000); if (e && e.textContent !== t) e.textContent = t; if (me.modo !== 'cegas') me.dupla?.tempo(me.ms / 1000) }, 200) }
  const porque = q => { const c = new Chess(q.fen), a = q.erro && new Chess(q.f0).move(q.erro); void c; return `${q.moves[0]}: ${explica(q.fen, q.moves[0], a || null).replace(/^./, x => x.toLowerCase())}${q.moves.length > 2 ? ` A linha: ${lineText(q.fen, q.moves)}.` : ''}` }
  after.pz = v => {
    if (!X || X.fim) return; dupla(); const me = X, q = X.q, abre = () => { if (X === me && me.q === q && top().s === 'pz') { const e = document.createElement('div'); e.id = 'pzb'; e.className = me.feito ? 'duoL fim' : 'duoL'; $('#pzb').replaceWith(e); me.linha = new Line(e, { ...q, livro: false }, pt => { if (X === me && !me.feito) fecha(pt) }, { est: me.est, blind: me.modo === 'cegas' && !me.feito, aviso: k => { const t = k === 'dica' && cfg.limpo && dicaDe(q, me.est.i); if (t) { me.est.msg = t; $('.duoL .turn').textContent = t } me.dupla?.aviso(k) } }); relogio(); if (me.modo === 'cegas' && !me.feito) cega() } }
    if (X.anim || X.feito) return abre()
    // Primeiro a posição de antes, depois o erro do adversário.
    const b = new Board($('#pzb .pb0'), { fen: q.f0, flip: q.side === 'b', active: false }); setTimeout(() => { if (X !== me || me.q !== q || !b.el.isConnected) return; b.play(q.erro); som('passo'); me.anim = true; setTimeout(abre, 330) }, 480)
  }
  /** Às cegas: dez segundos para olhar e as peças somem. */
  const cega = () => { const e = $('#pzb .board'); if (!e || X.viu) return; X.viu = true; e.classList.remove('blind'); const s = $('#pzb .turn'); let n = 10; const me = X, q = X.q, t = setInterval(() => { if (X !== me || me.q !== q || !e.isConnected) return clearInterval(t); s.textContent = `Memorize: ${--n}`; if (n <= 0) { clearInterval(t); s.textContent = 'Agora sem ver. Toque nas casas.'; e.classList.add('blind') } }, 1000) }
  function fecha(pt) {
    // Tentativa repetida: mostra o resultado e não grava nada. Rating, pontos, sequência, tempo e limite do dia são os da primeira vez.
    if (X.treino) { X.feito = true; X.bom = pt >= 1; X.d = 0; X.viu = X.festa = false; if (X.dupla) X.dupla.alto = X.dupla.raiz.clientHeight; som(X.bom ? 'certo' : pt ? 'meio' : 'errado'); const me = X, q = X.q; setTimeout(() => X === me && me.q === q && top().s === 'pz' && draw(), 260); return }
    const bom = pt >= 1, z = Z(), q = X.q; X.feito = true; X.bom = bom; X.n++; X.viu = false; X.seq = bom ? X.seq + 1 : 0; X.d = 0; X.festa = false; if (X.dupla) X.dupla.alto = X.dupla.raiz.clientHeight
    const conta = !X.unico && !q.meu && !['sobre', 'erros'].includes(X.modo), id = q.pid, o = { v: [...z.v, id].slice(-600), n: z.n + 1, ok: z.ok + (bom ? 1 : 0) }
    if (conta && X.modo !== 'cegas') { const r = z.r || inicial(), K = z.n < 20 ? 48 : z.n < 80 ? 26 : 16, e = 1 / (1 + 10 ** ((q.r - r) / 400)), r2 = Math.max(400, Math.round(r + K * (X.tema ? .5 : 1) * ((bom ? 1 : pt * .5) - e))); X.d = r2 - Math.round(r); o.r = r2; o.h = [...z.h, r2].slice(-60) }
    // Pulado ou com a solução aberta não conta no tempo.
    X.tip = tipico(z, q.r) ?? tipico(z)
    if (!(X.est.err >= 9) && X.ms > 0) { const s = Math.max(1, Math.floor(Math.min(X.ms, 9e5) / 1000)); X.sT = (X.sT || 0) + s; X.nT = (X.nT || 0) + 1; if (X.modo !== 'cegas' && !q.meu) { o.tp = [...(z.tp || []), [s, bom ? 1 : 0, q.r]].slice(-200); if (bom) { o.tt = { ...z.tt }; for (const k of q.t) if (TEMAS[k] && !FASES.includes(k)) { const y = o.tt[k] || [0, 0]; o.tt[k] = [y[0] + s, y[1] + 1] } } } }
    if (q.meu) U.meuFeito(id); if (X.tema && !q.meu) { const t = z.t?.[X.tema] || [0, 0]; o.t = { ...z.t, [X.tema]: [t[0] + (bom ? 1 : 0), t[1] + 1] } }
    grava(o); U.fotoRating?.(); U.usouPuzzle(X); P.hit('Xadrez', pt >= .5, 'treino', 0, pt); P.marca('pz'); som(bom ? 'certo' : pt ? 'meio' : 'errado', X.seq)
    // O que foi errado às cegas volta às cegas, com um tempo para guardar a posição. É um cartão à parte do puzzle comum.
    const cg = X.modo === 'cegas', cid = (cg ? 'pzc:' : 'pz:') + id
    if (!bom && !db.cards.has(cid) && !X.unico) { if (!db.decks.has(DECK)) put('decks', { id: DECK, name: 'Puzzles que errei', color: 0, createdAt: Date.now(), area: 'Xadrez', sub: 'Tática', native: true }); addCards([{ id: cid, deckId: DECK, ...(cg ? { type: 'lcego', ver: 12 } : { type: 'chess' }), front: cg ? `Guarde a posição. ${q.front} **sem ver as peças**.` : q.front, back: porque(q), fen: q.fen, f0: q.f0, erro: q.erro, erroSq: q.erroSq, side: q.side, moves: q.moves, ...(q.folga ? { folga: q.folga } : {}), topic: cg ? 'Às cegas' : q.t.map(t => TEMAS[t]?.[0]).find(Boolean) || 'Tática', visto: Date.now() }]) }
    if (X.modo === 'sobre') { if (bom) X.ok++; else X.erros++; if (X.erros >= 3) setTimeout(() => { if (!X) return; X.fim = true; X.rec = X.ok > (cfg.rec?.sobre || 0); if (X.rec) { setCfg({ rec: { ...cfg.rec, sobre: X.ok } }); confetti(true); som('fim') } if (top().s === 'pz') draw(true) }, 900) }
    U.conquistas?.(); const me = X; setTimeout(() => X === me && !me.fim && top().s === 'pz' && draw(), 260)
  }
  // Link de problema aberto com o app instalado.
  // O nome só vai junto no desafio de quem disse ter idade para conta.
  const quemSou = () => !U.podeConta() ? '' : (cfg.profile?.name || cfg.social?.apelido || '').trim().split(/\s+/)[0] || ''
  A.pzDesafia = () => { const s = Math.max(1, Math.floor((X.ms || 0) / 1000)), c = codigo(X.p, { s, nome: quemSou() }); U.manda(`Resolvi este puzzle em ${dito(s)}. ${prepara(X.p).front}. E você?\n\n${U.linkPz(c)}`) }
  /** Os seus erros como treino. v: 'categoria|erro' ou vazio, para todos. */
  A.pzMeus = v => { const f = v || ''; if (U.meuPode(f)) { closeSheet(); comeca({ modo: 'meus', filt: f }) } }
  /** O treino do dia começa por um lance de uma partida da própria pessoa. */
  A.pzDia = k => { const p = U.meuDoDia(); if (!U.podePuzzle()) return; comeca({ modo: k ? 'tema' : 'livre', ...(k ? { tema: k } : {}), ...(p ? { p } : {}) }) }
  window.__puzzle = s => { if (cfg.welcomed) A.pzAbre(s); else U.pzEspera = s }
  const texto = p => `${prepara(p).front}. Consegue achar?\n\n${U.linkPz(codigo(p))}`
  Object.assign(A, {
    pzVai: () => { if (U.podePuzzle()) comeca({ modo: 'livre' }) }, pzTema: k => { if (U.podePuzzle()) comeca({ modo: 'tema', tema: k }) }, pzSobre: () => { if (!U.podePuzzle()) return; if (top().s === 'pz') back(); comeca({ modo: 'sobre' }) }, pzCegas: () => { if (U.podePuzzle()) comeca({ modo: 'cegas', tema: 'curto' }) }, pzErros: () => U.start([DECK]),
    pzDeNovo: () => { if (!X?.feito || X.fim || X.modo === 'sobre') return; X.q = prep(X.p); X.est = {}; X.feito = X.viu = false; X.treino = true; X.ms = 0; X.anim = !X.q.erro; draw(true) },
    pzMais: () => { if (X.unico) return back(); if (X.fim) return; if (X.modo === 'meus' && !U.meuPode(X.filt, true)) return; if (!pode()) return; prox(); draw(true) }, pzDica: () => { if (!X.feito && !X.est.res && X.linha?.est === X.est) X.linha.hint() }, pzSolu: () => { if (!X.feito && !X.est.res && X.linha?.est === X.est) X.linha.give() }, pzPula: () => { if (X.est.res) return; X.est.err = 9; fecha(0); X.est.res = { pt: 0, msg: 'Veja a solução com as setas.' }; X.est.i = X.q.moves.length },
    pzAnalisa: () => A.analisar({ fen: X.q.fen, moves: X.q.moves, flip: X.q.side === 'b' }), ouvePz: () => go('play', { list: [{ type: 'endgame', front: 'Jogue a partir daqui', fen: X.q.fen, side: X.q.side, goal: 'free' }], i: 0 }),
    pzManda: () => { const { p, q } = X; sheet('<h2>Mandar este problema</h2><button class="cta wide" data-a="pzImg">Enviar a imagem</button><button class="soft" data-a="pzTxt">Enviar o link</button>'); X.manda = { p, q } },
    pzTxt: () => { const { p } = X.manda; closeSheet(); U.manda(texto(p)) }, pzImg: () => { const { p, q } = X.manda; closeSheet(); U.cartazPos({ fen: q.fen, flip: q.side === 'b', last: q.erroSq, titulo: 'Consegue resolver?', sub: q.front, texto: texto(p) }) },
    pzRecebi: () => sheet('<h2>Problema recebido</h2><p>Cole o link ou o código.</p><textarea id="pzc" rows="3"></textarea><button class="cta wide" data-a="pzAbre">Abrir</button>'),
    pzAbre: s => { const p = deCodigo(s || $('#pzc').value); if (!p) return toast('Não reconheci esse código. Copie a mensagem inteira.', true); closeSheet(); comeca({ modo: 'livre', unico: true, p }) },
  })
}
