// Aba Puzzles: um rating próprio, temas, sobrevivência, corrida e os que a pessoa errou.
import { fundo } from './cenario.js'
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

const DECK = 'd:pz'
export function puzzles(U) {
  const { V, A, after, $, ic, I, btnIc, go, back, draw, top, toast, sheet, closeSheet, pl, addCards } = U
  const Z = () => ({ r: 0, n: 0, ok: 0, h: [], v: [], ...cfg.pz }), grava = o => setCfg({ pz: { ...Z(), ...o } })
  /** Rating inicial: o que a pessoa disse no começo, ou o da conta ligada. */
  const inicial = () => { const p = U.partidas().find(p => p.r); return Math.max(500, Math.min(2200, p ? p.r + 150 : [600, 1000, 1400, 1800][cfg.alvo?.nivel ?? 1])) }
  U.ratingPz = () => Math.round(Z().r || inicial())
  let X = null // { modo, tema, q, p, est, feito, n, ok, erros, seq, d }

  const cartao = (a, v, t, s, n = '') => `<button class="tr" data-a="${a}" data-v="${esc(v)}"><b>${t}</b><small>${s}</small>${n !== '' ? `<em>${n}</em>` : ''}</button>`
  V.puzzles = () => {
    const z = Z(), rec = cfg.rec || {}, er = [...db.cards.values()].filter(c => c.deckId === DECK && +new Date(c.fsrs.due) <= Date.now()).length, h = z.h.slice(-30), mi = Math.min(...h), ma = Math.max(...h), rest = U.restaPuzzle()
    return `<header class="hero sm comduo"><h1>Puzzles</h1><button class="dq" data-a="duMexe" data-cena="parado" aria-label="Seu duelista"></button></header><main class="form">
    <section class="block pzR"><div><small>Seu rating</small><b data-count="${U.ratingPz()}">${U.ratingPz()}</b></div>${h.length > 2 ? `<svg class="graf" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="${h.map((x, i) => `${i ? 'L' : 'M'}${i / (h.length - 1) * 200} ${55 - (x - mi) / Math.max(1, ma - mi) * 50}`).join('')}"/></svg>` : ''}<button class="cta wide" data-a="pzVai">Resolver</button>${rest < Infinity ? `<p class="tip">${rest ? `Restam ${rest} hoje no plano gratuito.` : 'Os de hoje acabaram. Amanhã tem mais.'}</p>` : ''}</section>
    <div class="trs">${cartao('pzSobre', '', 'Sobrevivência', 'Ficam mais difíceis. Três erros encerram', rec.sobre || '')}${cartao('trCorrida', '', 'Corrida de 3 minutos', 'Quantos você resolve?', rec.tat || '')}${cartao('dDias', '', 'Problema do dia', 'Igual para todo mundo')}${er ? cartao('pzErros', '', 'Meus erros', 'Voltaram para você acertar', er) : cartao('pzCegas', '', 'Às cegas', 'Veja a posição e resolva sem as peças')}</div>
    <section class="block"><h2>Por tema</h2><div class="trs dentro">${Object.entries(TEMAS).filter(([k]) => !FASES.includes(k)).map(([k, [t, s]]) => [k, t, s, doTema(k)]).filter(x => x[3] > 4).map(([k, t, s]) => { const a = z.t?.[k]; return cartao('pzTema', k, t, s, a?.[1] ? `${Math.round(a[0] / a[1] * 100)}%` : '') }).join('')}</div></section>
    <section class="block"><h2>Por fase e tamanho</h2><div class="chips">${FASES.filter(k => doTema(k) > 4).map(k => `<button class="soft" data-a="pzTema" data-v="${k}">${TEMAS[k][0]}</button>`).join('')}</div></section>
    <button class="line" data-a="pzRecebi">${ic(I.share)} Abrir um problema que me mandaram</button><p class="tip legal">${quantos().toLocaleString('pt-BR')} problemas no aparelho${indice() ? ', a maior parte do acervo aberto do Lichess' : ''}. Tudo funciona sem internet.</p></main>`
  }
  // ---------- sessão ----------
  const alvoR = () => X.modo === 'sobre' ? 500 + X.ok * 45 : U.ratingPz() + (X.tema ? -50 : 0) + (Math.random() - .5) * 160
  const prox = () => { X.p = sorteia(alvoR(), { tema: X.tema, vistos: new Set(Z().v) }); X.q = prepara(X.p); X.est = {}; X.feito = false; X.anim = !X.q.erro }
  const comeca = o => { X = { n: 0, ok: 0, erros: 0, seq: 0, p0: P.total(), ...o }; if (o.p) { X.p = o.p; X.q = prepara(o.p); X.est = {}; X.anim = !X.q.erro } else prox(); go('pz') }
  const pode = () => X.modo === 'sobre' || X.modo === 'erros' || X.unico || U.podePuzzle()
  V.pz = v => {
    if (!X) return `<div class="bar">${btnIc('back', 'x', 'Fechar')}</div>`
    const { q } = X
    if (X.fim) return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<span></span></div><div class="end"><span class="quemb grande entra">${boneco('teo', { h: X.rec ? 'feliz' : 'pensa' })}</span><h1>${X.ok} ${X.ok === 1 ? 'resolvido' : 'resolvidos'}</h1><p>${X.rec ? 'Seu novo recorde!' : `Seu recorde é ${cfg.rec?.sobre || 0}.`} O último estava em ${X.q.r}.${P.total() > X.p0 ? ` Você ganhou <b>${P.total() - X.p0} pontos</b>.` : ''}</p><button class="cta" data-a="pzSobre">Mais uma</button><button class="ghost left" data-a="back">Concluir</button></div>`
    const d = X.d, temas = q.t.filter(t => TEMAS[t] && !FASES.includes(t) && t !== 'mate').map(t => TEMAS[t][0])
    return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<h2>${X.modo === 'sobre' ? `${X.ok}` : X.tema ? TEMAS[X.tema][0] : X.unico ? 'Problema recebido' : X.modo === 'erros' ? 'Meus erros' : `Rating ${U.ratingPz()}`}</h2>${X.modo === 'sobre' ? `<span class="vidas" aria-label="${3 - X.erros} vidas">${'♥'.repeat(3 - X.erros)}</span>` : ''}${X.seq > 2 ? `<b class="rel">${X.seq} seguidos</b>` : ''}${btnIc('visual', 'tinta', 'Aparência')}${btnIc('pzManda', 'share', 'Compartilhar o problema')}</div>
    <article class="face chess"><div class="q">${esc(q.front)}</div><div id="pzb"></div>${X.feito ? `<div class="a"><p class="pzres ${X.bom ? 'bom' : 'mau'}"><span class="dq" data-cena="parado"></span><b>${X.bom ? 'Resolvido' : 'Não foi desta vez'}</b>${d ? `<span>${d > 0 ? '+' : ''}${d}</span>` : ''}</p><div class="body"><p>Dificuldade ${q.r}${temas.length ? `. ${temas.join(', ')}` : ''}.</p><p>${esc(porque(q))}</p></div><div class="row two"><button class="mini" data-a="pzAnalisa">${ic(I.eye, 18)} Analisar</button><button class="mini" data-a="ouvePz">${ic(I.board, 18)} Jogar daqui</button></div></div>` : `<div class="torce">${fundo()}<div class="dq" data-cena="parado"></div></div>`}</article>
    <footer class="foot">${X.feito ? `<button class="cta wide" data-a="pzMais">${X.unico ? 'Concluir' : 'Próximo'}</button>` : '<button class="ghost" data-a="pzPula">Pular</button>'}</footer>`
  }
  const porque = q => { const c = new Chess(q.fen), a = q.erro && new Chess(q.f0).move(q.erro); void c; return `${q.moves[0]}: ${explica(q.fen, q.moves[0], a || null).replace(/^./, x => x.toLowerCase())}${q.moves.length > 2 ? ` A linha: ${lineText(q.fen, q.moves)}.` : ''}` }
  after.pz = v => {
    setTimeout(() => { const tc = $('.torce'); if (tc) tc.classList.toggle('curto', tc.clientHeight < 84) }, 30)
    if (!X || X.fim) return; const me = X, q = X.q, abre = () => { if (X === me && me.q === q && top().s === 'pz') { const e = document.createElement('div'); e.id = 'pzb'; $('#pzb').replaceWith(e); new Line(e, { ...q, livro: false }, pt => { if (X === me && !me.feito) fecha(pt) }, { est: me.est, blind: me.modo === 'cegas' && !me.feito }); if (me.modo === 'cegas' && !me.feito) cega() } }
    if (X.anim || X.feito) return abre()
    // Primeiro a posição de antes, depois o erro do adversário.
    const b = new Board($('#pzb'), { fen: q.f0, flip: q.side === 'b', active: false }); setTimeout(() => { if (X !== me || me.q !== q || !b.el.isConnected) return; b.play(q.erro); som('passo'); me.anim = true; setTimeout(abre, 330) }, 480)
  }
  /** Às cegas: dez segundos para olhar e as peças somem. */
  const cega = () => { const e = $('#pzb .board'); if (!e || X.viu) return; X.viu = true; e.classList.remove('blind'); const s = $('#pzb .turn'); let n = 10; const me = X, q = X.q, t = setInterval(() => { if (X !== me || me.q !== q || !e.isConnected) return clearInterval(t); s.textContent = `Memorize: ${--n}`; if (n <= 0) { clearInterval(t); s.textContent = 'Agora sem ver. Toque nas casas.'; e.classList.add('blind') } }, 1000) }
  function fecha(pt) {
    const bom = pt >= 1, z = Z(), q = X.q; X.feito = true; X.bom = bom; X.n++; X.viu = false; X.seq = bom ? X.seq + 1 : 0; X.d = 0; U.duReage(bom ? X.seq % 5 === 0 ? 'ginga' : 'palmas' : 'uau')
    const conta = !X.unico && !['sobre', 'erros'].includes(X.modo), id = q.pid, o = { v: [...z.v, id].slice(-600), n: z.n + 1, ok: z.ok + (bom ? 1 : 0) }
    if (conta && X.modo !== 'cegas') { const r = z.r || inicial(), K = z.n < 20 ? 48 : z.n < 80 ? 26 : 16, e = 1 / (1 + 10 ** ((q.r - r) / 400)), r2 = Math.max(400, Math.round(r + K * (X.tema ? .5 : 1) * ((bom ? 1 : pt * .5) - e))); X.d = r2 - Math.round(r); o.r = r2; o.h = [...z.h, r2].slice(-60) }
    if (X.tema) { const t = z.t?.[X.tema] || [0, 0]; o.t = { ...z.t, [X.tema]: [t[0] + (bom ? 1 : 0), t[1] + 1] } }
    grava(o); U.fotoRating?.(); U.usouPuzzle(X); P.hit('Xadrez', pt >= .5, 'treino', 0, pt); P.marca('pz'); som(bom ? 'certo' : pt ? 'meio' : 'errado', X.seq)
    if (!bom && !db.cards.has('pz:' + id) && !X.unico) { if (!db.decks.has(DECK)) put('decks', { id: DECK, name: 'Puzzles que errei', color: 0, createdAt: Date.now(), area: 'Xadrez', sub: 'Tática', native: true }); addCards([{ id: 'pz:' + id, deckId: DECK, type: 'chess', front: q.front, back: porque(q), fen: q.fen, side: q.side, moves: q.moves, topic: q.t.map(t => TEMAS[t]?.[0]).find(Boolean) || 'Tática', visto: Date.now() }]) }
    if (X.modo === 'sobre') { if (bom) X.ok++; else X.erros++; if (X.erros >= 3) setTimeout(() => { if (!X) return; X.fim = true; X.rec = X.ok > (cfg.rec?.sobre || 0); if (X.rec) { setCfg({ rec: { ...cfg.rec, sobre: X.ok } }); confetti(true); som('fim') } if (top().s === 'pz') draw(true) }, 900) }
    U.conquistas?.(); const me = X; setTimeout(() => X === me && !me.fim && top().s === 'pz' && draw(), 260)
  }
  // Link de problema aberto com o app instalado.
  window.__puzzle = s => { if (cfg.welcomed) A.pzAbre(s); else U.pzEspera = s }
  const texto = p => `${prepara(p).front}. Consegue achar?\n\n${U.linkPz(codigo(p))}`
  Object.assign(A, {
    pzVai: () => { if (U.podePuzzle()) comeca({ modo: 'livre' }) }, pzTema: k => { if (U.podePuzzle()) comeca({ modo: 'tema', tema: k }) }, pzSobre: () => { if (!U.podePuzzle()) return; if (top().s === 'pz') back(); comeca({ modo: 'sobre' }) }, pzCegas: () => { if (U.podePuzzle()) comeca({ modo: 'cegas', tema: 'curto' }) }, pzErros: () => U.start([DECK]),
    pzMais: () => { if (X.unico) return back(); if (X.fim) return; if (!pode()) return; prox(); draw(true) }, pzPula: () => { if (X.est.res) return; X.est.err = 9; fecha(0); X.est.res = { pt: 0, msg: 'Veja a solução com as setas.' }; X.est.i = X.q.moves.length },
    pzAnalisa: () => A.analisar({ fen: X.q.fen, moves: X.q.moves, flip: X.q.side === 'b' }), ouvePz: () => go('play', { list: [{ type: 'endgame', front: 'Jogue a partir daqui', fen: X.q.fen, side: X.q.side, goal: 'free' }], i: 0 }),
    pzManda: () => { const { p, q } = X; sheet('<h2>Mandar este problema</h2><button class="cta wide" data-a="pzImg">Enviar a imagem</button><button class="soft" data-a="pzTxt">Enviar o link</button>'); X.manda = { p, q } },
    pzTxt: () => { const { p } = X.manda; closeSheet(); U.manda(texto(p)) }, pzImg: () => { const { p, q } = X.manda; closeSheet(); U.cartazPos({ fen: q.fen, flip: q.side === 'b', last: q.erroSq, titulo: 'Consegue resolver?', sub: q.front, texto: texto(p) }) },
    pzRecebi: () => sheet('<h2>Problema recebido</h2><p>Cole o link ou o código.</p><textarea id="pzc" rows="3"></textarea><button class="cta wide" data-a="pzAbre">Abrir</button>'),
    pzAbre: s => { const p = deCodigo(s || $('#pzc').value); if (!p) return toast('Não reconheci esse código. Copie a mensagem inteira.', true); closeSheet(); comeca({ modo: 'livre', unico: true, p }) },
  })
}
