import { aparencia, vesteTabuleiro } from './cenario.js'
import { quadro, montaQuadro, temQuadro, tocaCasas } from './quadro.js'
import './style.css'
import { N, db, cfg, load, put, del, setCfg, cardsOf, myDecks, newDeck, dropDeck, uid, exportAll, importBackup } from './store.js'
import * as S from './sched.js'
import { esc, rich, line, text, cloze, clozeOrds, clozeText, unCloze, same } from './render.js'
import { Board, Chess, START, goodFen, parseLine, lineText } from './board.js'
import { SEED } from './seed.js'
import { Play } from './play.js'
import { Line } from './line.js'
import { corrige } from './corrige.js'
import { courses } from './courses.js'
import { org, migrate, areaOf, subOf, splitTopic } from './org.js'
import { me } from './me.js'
import { art } from './art.js'
import { confetti, countUp, calm, onda } from './fx.js'
import { cerimonia } from './cerimonia.js'
import { som } from './som.js'
import { boneco } from './elenco.js'
import { aula } from './aula.js'
import { TELA } from './widgets.js'
import { syncNative, seedCards, curarProntos } from './native.js'
import { cloud } from './cloud.js'
import { social } from './social.js'
import { lembrar } from './lembrar.js'
import * as P from './pontos.js'
import { planos } from './plano.js'
import { conquistas } from './conquistas.js'
import { treino } from './treino.js'
import { voz } from './voz.js'
import { aberturas } from './aber/telas.js'
import { partidas } from './partidas.js'
import { jogar } from './jogar.js'
import { online } from './online.js'
import { puzzles } from './puzzles.js'
import { hoje } from './hoje.js'
import { desafio } from './desafio.js'
import { comeco } from './comeco.js'
import { moedas } from './moedas.js'
import { loja } from './loja.js'
import { conta } from './conta.js'
import { admin } from './admin.js'
import { chamar } from './chamar.js'
import { raiox } from './valor/raiox.js'
import { meta } from './valor/meta.js'
import { resumo } from './valor/resumo.js'
import { conto } from './valor/conto.js'
import { lendas } from './valor/lendas.js'

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), layer = $('#layer')
const COLORS = ['#FF7A5C', '#FFC445', '#62D292', '#58C9DC', '#8FA4FF', '#C2A0FF', '#FF9CC7', '#C6DE58']
const CNAMES = ['coral', 'amarelo', 'verde', 'ciano', 'azul', 'lilás', 'rosa', 'limão']
const col = d => COLORS[d?.color ?? 4] || COLORS[4]
const TYPES = { basic: 'Flashcard', cloze: 'Lacuna', typed: 'Resposta escrita', choice: 'Múltipla escolha', chess: 'Linha de xadrez', endgame: 'Posição contra a engine' }
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`
const deckName = d => esc(d.name.split('::').join(' › '))
const ic = (p, s = 24) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`
const I = {
  tinta: '<path d="M12 3a9 9 0 100 18c1.500 0 2-1 1.600-2.200-.5-1.400.3-2.800 1.900-2.800H18a3 3 0 003-3c0-5.500-4-10-9-10z"/><circle cx="8" cy="10" r="1.200"/><circle cx="12.500" cy="7.500" r="1.200"/><circle cx="16.500" cy="11" r="1.200"/>',
  casa: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', peao: '<circle cx="12" cy="7" r="3.500"/><path d="M9 11h6M10 11c0 4-1 6-3.500 8.500h11C15 17 14 15 14 11M6 20.500h12"/>', cadeado: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>',
  decks: '<path d="M5 9V6h14v3M4 9h16v10H4z"/>', make: '<path d="M12 3l2 6.5L20 12l-6 2.5L12 21l-2-6.5L4 12l6-2.5z"/>',
  path: '<circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="12" r="2.2"/><circle cx="6" cy="19" r="2.2"/><path d="M8.2 5H14a4 4 0 014 4.8M15.8 12H10a4 4 0 00-4 4.8"/>', board: '<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200"/>',
  cup: '<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 14v4M8 20h8"/>',
  mural: '<path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0112 7.200 4.200 4.200 0 0119.500 10c0 5.400-7.500 10-7.500 10z"/>',
  curve: '<path d="M3 4v17h18M6 17c4 0 4-10 7.500-10s3 6 6.500 6"/>',
  chart: '<path d="M5 20v-7M12 20V5M19 20v-11"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', undo: '<path d="M8 5L4 9l4 4M4 9h10a5 5 0 010 10h-3"/>',
  livro: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V19"/>',
  pen: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>', eye: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.5"/>', flip: '<path d="M8 4v16M8 4L5 7M8 4l3 3M16 20V4M16 20l-3-3M16 20l3-3"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4M6 12H5v8h14v-8h-1"/>',
  img: '<path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', file: '<path d="M7 3h7l4 4v14H7zM14 3v4h4"/>',
}
const btnIc = (a, i, label, extra = '') => `<button class="round" data-a="${a}" aria-label="${label}" ${extra}>${ic(I[i])}</button>`

// ---------- navegação ----------
let stack = [{ s: 'home' }]
const top = () => stack.at(-1)
const U = {}
let fx = ''
const go = (s, p = {}) => { top().y = scrollY; stack.push({ s, ...p }); fx = 'fwd'; draw(true) }
const back = () => { if (stack.length > 1) stack.pop(); else stack = [{ s: 'home' }]; fx = 'bk'; draw(true); scrollTo(0, top().y || 0) }
const tab = s => { document.querySelectorAll('.ganho').forEach(x => x.remove()); stack = [{ s }]; fx ||= 'aba'; draw(true) }
window.__back = () => {
  if (layer.innerHTML) { closeSheet(); return true }
  if (U.voltaMesa?.()) return true
  if (stack.length > 1) { back(); return true }
  if (top().s !== 'home') { tab('home'); return true }
  return false
}
const FLOOD = {}; let corAntes = ''
const mq = matchMedia('(prefers-color-scheme: dark)')
const dark = () => cfg.theme === 'dark' || (cfg.theme === 'auto' && mq.matches)
function draw(reset) {
  const v = top()
  document.documentElement.dataset.theme = dark() ? 'dark' : 'light'
  const flood = FLOOD[v.s] ? FLOOD[v.s](v) : v.s === 'review' || v.s === 'deck' ? col(db.decks.get(v.s === 'review' ? R.card?.deckId ?? R.ids[0] : v.id)) : null
  const cor = flood || U.bg(dark()); if (reset && corAntes && corAntes !== cor) onda(corAntes, cor); corAntes = cor
  const barra = !reset || fx === 'deal' ? app.querySelector('.bar .prog i')?.style.width : ''
  document.documentElement.style.setProperty('--flood', flood || 'var(--bg)')
  U.look(dark(), flood); if (U.tabV !== cfg.tabu) { U.tabV = cfg.tabu; vesteTabuleiro() }
  app.className = v.s === 'lista' ? 'v-lesson v-lista' : 'v-' + v.s; app.dataset.fx = calm() ? '' : fx; fx = ''
  app.innerHTML = V[v.s](v) + (['home', 'learn', 'jogar', 'puzzles', 'social', 'stats'].includes(v.s) ? nav(v.s) : '')
  if (reset) scrollTo(0, 0)
  N.bars(flood || U.bg(dark()), !!flood || !dark())
  if (barra && !calm()) { const i = app.querySelector('.bar .prog i'); if (i && i.style.width !== barra) i.animate([{ width: barra }, { width: i.style.width }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }) }
  after[v.s]?.(v); U.cenas?.(v); U.conqFila?.(); U.conviteFila?.(); if (U.pzEspera && cfg.welcomed) { const s = U.pzEspera; U.pzEspera = ''; setTimeout(() => A.pzAbre(s), 300) }
  if (reset) app.querySelectorAll('[data-count]').forEach(countUp)
}
mq.addEventListener('change', () => draw())
const nav = s => `<nav>${[['home', 'casa', 'Hoje'], ['learn', 'livro', 'Aprender'], ['jogar', 'peao', 'Jogar'], ['puzzles', 'target', 'Puzzles'], ['stats', 'chart', 'Você']].map(([k, i, l]) =>
  `<button data-a="tab" data-v="${k}" ${s === k || s === 'social' && k === 'stats' ? 'aria-current="page"' : ''}>${ic(I[i])}<span>${l}</span></button>`).join('')}</nav>`

let tId
function toast(m, bad) {
  const t = $('#toast'); t.textContent = m; t.className = 'on' + (bad ? ' bad' : '')
  clearTimeout(tId); tId = setTimeout(() => t.className = '', bad ? 6000 : 2600)
}
function sheet(html) { layer.innerHTML = `<div class="veil" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true">${html}</div>`; const i = $('.sheet input', layer); if (i && !i.value) i.focus() }
/** A folha desce ao fechar. O que desce é uma cópia sem botões: a de verdade sai na hora. */
const closeSheet = () => {
  const s = $('.sheet', layer), v = $('.veil', layer)
  if (s && !calm() && !document.hidden) { const y = s.scrollTop, g = document.createElement('div'); g.className = 'desce'; g.setAttribute('aria-hidden', 'true'); g.inert = true; if (v) g.append(v); s.querySelectorAll('[id],[data-a],[data-q]').forEach(e => { e.removeAttribute('id'); e.removeAttribute('data-a'); e.removeAttribute('data-q') }); s.className = 'folha'; g.append(s); document.body.append(g); s.scrollTop = y; setTimeout(() => g.remove(), 230) }
  layer.innerHTML = ''
}
const seg = (a, list, cur) => `<div class="seg" role="group">${list.map(([k, l]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${String(k) === String(cur)}">${l}</button>`).join('')}</div>`

// ---------- telas ----------
const V = {}, after = {}
const front = c => c.type === 'cloze' ? text(unCloze(c.front)) : text(c.front)

// ---------- estudo ----------
let R = { ids: [] }
function start(ids, cram, filter, max) {
  if (!cram && !U.podeRever()) return
  if (cram && !filter && ids.flatMap(cardsOf).every(c => c.hold)) return U.aula(ids.flatMap(cardsOf)[0]?.lesson)
  const queue = cram ? ids.flatMap(cardsOf).filter(filter || (c => !c.hold)).map(c => [Math.random(), c.id]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, max || 1e9) : null
  R = { ids, cram, filter, queue, done: 0, turn: 0, undo: [], right: 0, p0: P.total() }
  nextCard()
  go('review')
}
function nextCard() {
  const last = R.card?.id
  Object.assign(R, { shown: false, discorda: false, given: '', verdict: null, sug: 0, picked: null, busy: false, more: null, t: Date.now(), ch: null, key: {} })
  if (R.cram) { while (R.queue.length && !db.cards.has(R.queue[0])) R.queue.shift(); R.card = db.cards.get(R.queue[0]); R.left = R.queue.length }
  else { const p = S.pick(R.ids, R.turn, last, R.filter); R.card = p.card; R.left = p.left; R.soon = p.soon }
  if (R.card && !R.cram) R.next = S.preview(R.card)
  R.novo = !!R.card && !R.cram && S.apresentar(R.card)
  const c = R.card
  if (c?.type === 'choice') R.order = c.options.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1])
  R.pl = R.wg = null; R.tocou = R.disse = R.soou = 0
  if (c?.type === 'chess') R.ch = {}
}
/** Som da resposta, uma vez por cartão. sug: 1 errou, 2 quase, 3 certo. */
function soa(sug) { if (R.soou || !sug) return; R.soou = 1; R.run = sug > 2 ? (R.run || 0) + 1 : 0; som(sug > 2 ? 'certo' : sug > 1 ? 'meio' : 'errado', R.run) }
const faceQ = c => c.type === 'cloze' ? cloze(c.front, c.ord, R.shown) : rich(c.front)
V.review = () => {
  const c = R.card
  if (!c) {
    const again = R.soon && !R.cram
    return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<span></span>${R.undo.length ? btnIc('undo', 'undo', 'Desfazer') : ''}</div>
    <div class="end">${R.done ? U.trophy() : `<span class="quemb grande">${boneco('capi', { h: 'dorme', n: P.sequencia().now })}</span>`}<h1>${R.done ? 'Sessão concluída' : 'Nada para agora'}</h1><p>${R.cram ? `Você praticou ${pl(R.done, 'cartão', 'cartões')} e acertou ${R.right} de primeira.` : R.done ? pl(R.done, 'resposta registrada.', 'respostas registradas.') : ''}${R.done && P.total() > R.p0 ? ` Você ganhou <b>${P.total() - R.p0} pontos</b>.` : ''}${again ? ` ${pl(R.soon, 'cartão ainda volta', 'cartões ainda voltam')} hoje.` : ''}</p><button class="cta" data-a="back">Concluir</button></div>`
  }
  const pct = R.done / Math.max(1, R.done + R.left) * 100
  if (R.novo) return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<div class="prog"><i style="width:${pct}%"></i></div></div><article class="face novo"><p class="tag">${ic(I.eye, 18)} Cartão novo</p>${U.ficha(c)}${U.temTeoria(c.lesson) ? `<button class="mini" data-a="teoria" data-v="${esc(c.lesson)}">${ic(I.path, 18)} Ver a aula deste assunto</button>` : ''}</article><footer class="foot"><button class="cta wide" data-a="entendi">Entendi. Pode perguntar depois</button></footer>`
  return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<div class="prog" role="progressbar" aria-label="Progresso" aria-valuenow="${Math.round(pct)}"><i style="width:${pct}%"></i></div>${R.undo.length ? btnIc('undo', 'undo', 'Desfazer') : ''}${btnIc('editCard', 'pen', 'Editar cartão', `data-v="${c.id}"`)}</div>
  ${c.type === 'endgame' ? posFace(c) : c.type === 'chess' ? chessFace(c) : `<article class="face">${splitTopic(c.topic)[1] ? `<p class="tag">${line(splitTopic(c.topic)[1])}</p>` : ''}<div class="q">${faceQ(c)}</div>${mid(c)}${R.shown ? answerFace(c) : U.temTeoria(c.lesson) ? `<button class="mini" data-a="revTeoria" data-v="${esc(c.lesson)}">${ic(I.path, 18)} Não lembro disso, ver a teoria</button>` : ''}</article>`}
  <footer class="foot">${foot(c)}</footer>`
}
function mid(c) {
  if (c.type === 'typed') return quadro(c) + (R.shown
    ? (R.given ? `<div class="given"><b>Você escreveu</b><p>${esc(R.given)}</p></div>` : '')
    : `<textarea id="given" rows="3" placeholder="Escreva sua resposta" aria-label="Sua resposta" ${R.busy ? 'disabled' : ''}>${esc(R.given)}</textarea>`)
  if (c.type === 'choice') return `${quadro(c)}<div class="opts">${R.order.map(i => `<button data-a="pick" data-v="${i}" ${R.shown ? 'disabled' : ''} class="${R.shown ? (i === c.correct ? 'ok' : i === R.picked ? 'no' : '') : ''}">${rich(c.options[i])}${R.shown && i === c.correct ? '<em>certa</em>' : R.shown && i === R.picked ? '<em>sua resposta</em>' : ''}</button>`).join('')}</div>`
  return TELA[c.type] ? '<div id="wg"></div>' : quadro(c)
}
function answerFace(c) {
  const v = R.verdict, aula = U.temTeoria(c.lesson) ? `<button class="mini" data-a="revTeoria" data-v="${esc(c.lesson)}">${ic(I.path, 18)} Rever a teoria</button>` : ''
  if (!aula && !v && !c.back.trim() && c.type !== 'chess') return ''
  return `<div class="a">${v ? `<div class="verdict ${v.verdict}"><b>${{ certo: 'Certo', parcial: 'Quase', errado: 'Ainda não' }[v.verdict]}${v.nota != null && v.verdict !== 'errado' ? `, ${Math.round(v.nota * 100)}%` : ''}</b><p>${rich(v.comment)}</p></div>` : ''}
    ${text(c.back) || /<img|\[sound/.test(c.back) ? `<div class="body">${c.type === 'typed' ? '<b class="lab">Resposta modelo</b>' : ''}${rich(c.back)}</div>` : ''}
    ${c.type === 'chess' ? `<button class="mini" data-a="goOn">${ic(I.board, 18)} Continuar contra a engine</button>` : ''}${aula}</div>`
}
function foot(c) {
  if (!R.shown) {
    if (c.type === 'typed') return `<button class="ghost" data-a="show">Não sei</button><button class="cta" data-a="check" ${R.busy ? 'disabled' : ''}>${R.busy ? 'Corrigindo…' : 'Conferir'}</button>`
    if (c.type === 'choice') return '<button class="ghost" data-a="pick" data-v="-1">Não sei</button>'
    if (c.type === 'endgame') return ''
    if (TELA[c.type]) return '<button class="ghost" data-a="wgGive">Não sei</button>'
    if (c.type === 'chess') return ''
    return `<button class="cta wide" data-a="show">Mostrar resposta</button>`
  }
  // O app sabe se foi certo: não pergunta. Só cartão de virar depende da pessoa.
  if (!R.discorda && R.sug && !['basic', 'cloze'].includes(c.type)) return `<button class="ghost" data-a="${R.verdict ? 'discordo' : 'facil'}" ${R.verdict || (R.sug > 2 && !R.cram) ? '' : 'hidden'}>${R.verdict ? 'Discordo da correção' : 'Foi fácil'}</button><button class="cta" data-a="segue">Continuar</button>`
  if (R.cram) return `<button class="ghost" data-a="cramAns data-v="0">Errei</button><button class="cta" data-a="cramAns" data-v="1">Acertei</button>`
  return `<div class="grades">${['Errei', 'Difícil', 'Bom', 'Fácil'].map((l, i) => `<button data-a="grade" data-v="${i + 1}" class="${R.sug === i + 1 ? 'sug' : ''}"><b>${l}</b><small>${S.span(R.next[i].due)}</small></button>`).join('')}</div>`
}
function chessFace(c) {
  return `<article class="face chess"><div class="q">${rich(c.front)}</div><div id="bd"></div>
  ${R.shown ? '' : `<button class="mini" data-a="blind" aria-pressed="${cfg.blind}">${ic(I.eye, 18)} ${cfg.blind ? 'Mostrar peças' : 'Jogar às cegas'}</button>`}
  ${R.shown ? answerFace(c) : ''}</article>`
}
const posFace = c => `<article class="face chess"><div class="q">${rich(c.front)}</div><div id="pl"></div>${R.shown ? answerFace(c) : ''}</article>`
/** Tabuleiro parado com o fim da partida jogada. */
const showEnd = (el, ex, r) => { el.innerHTML = `<div></div><p class="turn good">${esc(r.msg)}</p><p class="moves">${esc(lineText(ex.fen, r.sans)) || '&nbsp;'}</p>`; new Board(el.firstChild, { fen: r.fen, flip: ex.side === 'b', active: false, last: r.last }) }
after.review = () => {
  const c = R.card
  if (R.novo) return U.fichaPronta(c)
  if (c && temQuadro(c)) tocaCasas($('.face'), montaQuadro(c, R.shown))
  if (TELA[c?.type]) new TELA[c.type]($('#wg'), c, (pt, r) => { if (R.card !== c || R.shown) return; Object.assign(R, { wg: r, sug: pt === 1 ? 3 : pt ? 2 : 1, shown: true }); soa(R.sug); draw() }, R.shown ? R.wg || {} : null)
  if (c?.type === 'endgame') {
    if (R.pl) showEnd($('#pl'), c, R.pl)
    else new Play($('#pl'), c, r => { if (R.card !== c) return; R.pl = r; R.sug = r.sug; R.shown = true; soa(R.sug); setTimeout(() => top().s === 'review' && draw(), 350) })
  }
  if (c?.type === 'chess') new Line($('#bd'), c, pt => { if (R.card !== c) return; R.sug = pt === 1 ? 3 : pt ? 2 : 1; R.shown = true; soa(R.sug); setTimeout(() => R.card === c && top().s === 'review' && draw(), 250) }, { est: R.ch, blind: cfg.blind })
}
function advance() { R.done++; R.turn++; nextCard(); if (!R.cram && R.card && !U.podeRever(true)) R.card = null; fx = 'deal'; draw(true); if (!R.card && !R.party) { R.party = true; som('fim', 0, .3); confetti(R.done > 9); if (R.done > 4) U.convite() } }

// ---------- editor ----------
let E = {}
function openEditor(card, deckId, topic) {
  E = card ? { ...card, options: [...(card.options || [])], topic: card.topic || '', moves: [...(card.moves || [])], id: card.id }
    : { deckId, topic: topic || '', type: E.type && !E.id ? E.type : 'basic', front: '', back: '' }
  E.options = E.options?.length ? E.options : ['', '', '', '']
  E.correct ??= 0; E.moves ??= []; E.fen ??= START; E.side ??= 'w'; E.goal ??= 'win'; E.rev = false; E.fenIn = E.fen === START ? '' : E.fen; E.lineIn = lineText(E.fen, E.moves)
  go('edit')
}
const fld = (k, l, ph, rows = 3) => `<label class="fld"><span>${l}</span><textarea data-f="${k}" rows="${rows}" placeholder="${ph}">${esc(E[k])}</textarea></label>`
/** Assunto do cartão, com os que o baralho já tem à mão. */
const topicFld = () => { const L = [...new Set(cardsOf(E.deckId).map(c => c.topic).filter(Boolean))], [g, t] = splitTopic(E.topic); E.tg = g; E.tt = t; return `<div class="fld"><span>Assunto (opcional)</span><div class="row two"><input data-f="tg" value="${esc(g)}" placeholder="Área: Finais" aria-label="Área do assunto"><input data-f="tt" value="${esc(t)}" placeholder="Assunto: Torres" aria-label="Assunto"></div>${L.length ? `<div class="scroll"><div class="seg">${L.map(k => `<button data-a="setTopic" data-v="${esc(k)}" aria-pressed="${k === E.topic}">${line(splitTopic(k)[1])}</button>`).join('')}</div></div>` : ''}</div>` }
V.edit = () => {
  const t = E.type, L = { basic: ['Frente', 'Verso'], cloze: ['Frase', 'Comentário (opcional)'], typed: ['Pergunta', 'Resposta modelo'], choice: ['Pergunta', 'Explicação (opcional)'], chess: ['Título', 'Ideia da linha (opcional)'], endgame: ['Tarefa', 'Ideia da posição (opcional)'] }[t]
  return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>${E.id ? 'Editar cartão' : 'Novo cartão'}</h2><button class="save" data-a="saveCard">Salvar</button></div>
  <main class="form">
  <label class="fld"><span>Baralho</span><select data-f="deckId">${deckOpts(E.deckId)}</select></label>
  ${E.id ? '' : `<div class="scroll">${seg('etype', Object.entries(TYPES), t)}</div>`}
  ${fld('front', L[0], t === 'cloze' ? 'Torre se põe {{c1::atrás}} do peão passado' : t === 'chess' ? 'Siciliana Najdorf' : t === 'endgame' ? 'Ganhe com a maioria na ala da dama' : '', t === 'chess' || t === 'endgame' ? 1 : 3)}
  ${t === 'cloze' ? '<button class="mini" data-a="mkCloze">Transformar a seleção em lacuna</button>' : ''}
  ${t === 'choice' ? `<fieldset class="fld"><legend>Alternativas, marque a certa</legend>${E.options.map((o, i) => `<div class="opt"><input type="radio" name="ok" data-ok="${i}" ${i === E.correct ? 'checked' : ''} aria-label="Alternativa ${i + 1} é a certa"><input data-o="${i}" value="${esc(o)}" placeholder="Alternativa ${i + 1}" aria-label="Alternativa ${i + 1}"></div>`).join('')}</fieldset>` : ''}
  ${t === 'chess' ? `<div class="fld"><span>Jogue a linha no tabuleiro</span><div id="ebd"></div><p class="moves" id="em">${esc(lineText(E.fen, E.moves)) || 'Nenhum lance ainda.'}</p>
    <div class="row two"><button class="soft" data-a="eUndo">${ic(I.undo, 20)} Voltar lance</button><button class="soft" data-a="eFlip">${ic(I.flip, 20)} Girar</button></div></div>
    <div class="fld"><span>Eu treino as</span>${seg('eside', [['w', 'Brancas'], ['b', 'Pretas']], E.side)}</div>
    <details><summary>Colar PGN ou posição (FEN)</summary>${fld('lineIn', 'Lances ou PGN', '1. e4 e5 2. Nf3 Nc6')}${fld('fenIn', 'Posição inicial em FEN', 'Vazio para começar do início', 2)}<button class="soft" data-a="eLoad">Carregar no tabuleiro</button></details>` : ''}
  ${t === 'endgame' ? `${fld('fenIn', 'Posição em FEN, ou os lances até ela', '8/k4p2/3Kp3/8/4P3/8/8/8 w - - 0 1', 2)}<button class="soft" data-a="ePos">Carregar posição</button><div class="fld"><div id="epv"></div></div>
    <div class="fld"><span>Objetivo</span>${seg('egoal', [['win', 'Ganhar'], ['draw', 'Empatar'], ['plan', 'Achar bons lances']], E.goal)}</div><p class="tip">Você joga com quem tem a vez.</p>` : ''}
  ${fld('back', L[1], '')}
  ${t === 'basic' && !E.id ? `<label class="chk"><input type="checkbox" data-f="rev" ${E.rev ? 'checked' : ''}> Criar também o cartão invertido</label>` : ''}
  ${t !== 'chess' && t !== 'endgame' ? `<button class="mini" data-a="addImg">${ic(I.img, 18)} Inserir imagem</button><div class="fld prev"><span>Prévia</span><div id="pv"></div></div>` : ''}
  ${topicFld()}
  ${E.id ? `<button class="danger" data-a="delCard">Apagar cartão</button>` : ''}</main>`
}
const pv = () => { const p = $('#pv'); if (p) p.innerHTML = `<div>${(E.type === 'cloze' ? cloze(E.front, clozeOrds(E.front)[0] ?? 1, false) : rich(E.front)) || '<i>Escreva para ver como fica.</i>'}</div>${E.back.trim() ? `<div class="pb">${rich(E.back)}</div>` : ''}` }
let ebd
after.edit = () => {
  pv()
  if (E.type === 'endgame') new Board($('#epv'), { fen: E.fen, flip: E.fen.split(' ')[1] === 'b', active: false })
  if (E.type !== 'chess') return
  const ch = new Chess(E.fen); E.moves.forEach(m => ch.move(m))
  ebd = new Board($('#ebd'), { fen: ch.fen(), flip: E.flip ?? E.side === 'b', onMove: m => { ebd.play(m.san); E.moves.push(m.san); eText() } })
}
function eText() { E.lineIn = lineText(E.fen, E.moves); $('#em').textContent = E.lineIn || 'Nenhum lance ainda.'; const l = $('[data-f=lineIn]'); if (l) l.value = E.lineIn }
function saveCard() {
  const t = E.type, bad = m => { toast(m, true); return false }
  if (!E.front.trim()) return bad(t === 'chess' ? 'Dê um título à linha.' : 'Escreva a frente do cartão.')
  if ((t === 'basic' || t === 'typed') && !E.back.trim()) return bad('Escreva a resposta.')
  if (t === 'cloze' && !clozeOrds(E.front).length) return bad('Selecione uma palavra e transforme em lacuna.')
  let options = E.options, correct = E.correct
  if (t === 'choice') {
    if (!options[correct]?.trim()) return bad('Preencha a alternativa marcada como certa.')
    const kept = options.map((o, i) => [o.trim(), i]).filter(x => x[0])
    if (kept.length < 2) return bad('Escreva pelo menos duas alternativas.')
    correct = kept.findIndex(x => x[1] === correct); options = kept.map(x => x[0])
  }
  if (t === 'chess') {
    const turn = E.fen.split(' ')[1]
    if (!E.moves.length || (E.moves.length === 1 && turn !== E.side)) return bad('Jogue pelo menos um lance do lado que você treina.')
  }
  if (t === 'endgame' && (E.fen === START || new Chess(E.fen).isGameOver())) return bad('Carregue a posição que você quer treinar.')
  const tt = (E.tt || '').trim(), tg = (E.tg || '').trim(), topic = tt ? (tg ? `${tg}::${tt}` : tt) : tg
  const body = { deckId: E.deckId, topic, type: t, front: E.front.trim(), back: E.back.trim(), ...(t === 'choice' && { options, correct }), ...(t === 'chess' && { fen: E.fen, moves: E.moves, side: E.side }), ...(t === 'endgame' && { fen: E.fen, side: E.fen.split(' ')[1], goal: E.goal, end: E.end || 'auto' }) }
  if (E.id) {
    const old = db.cards.get(E.id)
    if (t === 'cloze') {
      const sib = old.group ? [...db.cards.values()].filter(c => c.group === old.group) : [old], ords = clozeOrds(body.front), group = old.group || uid()
      del('cards', sib.filter(c => !ords.includes(c.ord)).map(c => c.id))
      put('cards', ords.map(o => { const s = sib.find(c => c.ord === o); return s ? { ...s, ...body, group } : mk({ ...body, group, ord: o }) }))
    } else put('cards', { ...old, ...body })
    stack.pop(); toast('Cartão salvo')
    if (top().s === 'review' && R.card?.id === E.id) { if (db.cards.has(E.id)) { const ch = t === 'chess'; R.card = db.cards.get(E.id); if (ch && !R.shown) R.ch = { i: 0, err: 0, tries: 0 }; if (ch && R.shown) R.ch.i = R.card.moves.length; if (t === 'choice') R.order = options.map((_, i) => i) } else nextCard() }
    draw(true)
  } else {
    addCards([body, ...(t === 'basic' && E.rev ? [{ ...body, front: body.back, back: body.front }] : [])])
    const keep = { type: t, deckId: E.deckId, topic, rev: E.rev, side: E.side }
    E = { ...keep, front: '', back: '', options: ['', '', '', ''], correct: 0, moves: [], fen: START, fenIn: '', lineIn: '' }
    draw(true); toast('Cartão salvo'); $('[data-f=front]').focus()
  }
}
let mkN = 0
const mk = b => ({ id: uid(), createdAt: Date.now() + mkN++, fsrs: S.fresh(), ...b })
function addCards(list, quiet) {
  put('cards', list.flatMap(b => { if (b.type !== 'cloze') return [mk(b)]; const group = b.id || uid(); return clozeOrds(b.front).map(ord => mk({ ...b, id: b.id ? `${b.id}:${ord}` : uid(), group, ord })) }), quiet)
}

// ---------- progresso ----------
V.stats = () => {
  const s = S.stats(), W = 17, start = S.dayAdd(s.t0, -(W * 7 - 7) - new Date(s.t0).getDay()), max = Math.max(1, ...s.fore), hot = Math.max(20, ...Object.values(s.days))
  let cells = ''
  for (let i = 0; i < W * 7; i++) { const t = S.dayAdd(start, i), n = s.days[t] || 0; cells += t > s.t0 ? '<i class="off"></i>' : `<i data-l="${n ? Math.min(4, Math.ceil(n / hot * 4)) : 0}" title="${new Date(t).toLocaleDateString('pt-BR')}: ${n}"></i>` }
  const total = Object.values(s.kinds).reduce((a, b) => a + b, 0), KN = { guardado: 'Guardados para as próximas lições', novo: 'Novos', aprendendo: 'Aprendendo', jovem: 'Recentes', maduro: 'Firmes, 3 semanas ou mais' }
  const q = P.sequencia(), se = P.janela(7), me = P.janela(30), max14 = P.ultimos(14)
  return `${U.vocePe('stats')}<header class="hero sm comduo"><div><h1>${q.now ? pl(q.now, 'dia seguido', 'dias seguidos') : 'Comece a sequência hoje'}</h1><p class="sub">${q.hoje ? '' : q.now ? 'Falta estudar hoje para continuar. ' : ''}${q.prot ? `Você tem ${pl(q.prot, 'protetor, que salva', 'protetores, e cada um salva')} um dia sem estudo.` : 'A cada 7 dias seguidos você ganha um protetor, que salva um dia sem estudo.'}</p></div><button class="dq" data-a="duMexe" data-cena="parado" aria-label="Seu duelista"></button></header><main class="form">${U.evolucao()}${U.nivelBox()}${U.estatXadrez()}
  <section class="block"><h2>Pontos</h2>${U.colunas(max14.map(x => x[1]), 'Pontos por dia nas últimas duas semanas')}<div class="recs"><div><b>${P.doDia().xp.toLocaleString('pt-BR')}</b><small>hoje</small></div><div><b>${se.xp.toLocaleString('pt-BR')}</b><small>em 7 dias</small></div><div><b>${me.xp.toLocaleString('pt-BR')}</b><small>em 30 dias</small></div></div><p class="tip">Tempo de estudo: ${pl(se.min, 'minuto', 'minutos')} em 7 dias e ${pl(me.min, 'minuto', 'minutos')} em 30.</p></section>${U.recBox()}
  <details class="block"><summary>Como ganhar pontos</summary><div class="body"><table><tr><td>Revisão no dia certo</td><td>10, ou 3 se errar</td></tr><tr><td>Questão de lição ou lista</td><td>5, ou 1 se errar</td></tr><tr><td>Treino livre</td><td>2 por acerto, até 100 respostas por dia</td></tr><tr><td>5, 10, 20… acertos seguidos</td><td>5, 10 e depois 15</td></tr><tr><td>Lição concluída</td><td>50</td></tr><tr><td>Prova de unidade</td><td>150</td></tr><tr><td>Medalha em lista</td><td>100, mais 50 se for ouro</td></tr><tr><td>Medalha renovada</td><td>80</td></tr><tr><td>Meta diária</td><td>50</td></tr><tr><td>Cada missão do dia</td><td>30</td></tr><tr><td>Sequência</td><td>5 por dia seguido, até 50</td></tr></table></div></details>
  ${s.today || s.retention != null ? `<p class="tip">${s.today ? pl(s.today, 'cartão revisado', 'cartões revisados') + ' hoje.' : ''} ${s.retention != null ? `Você lembrou ${Math.round(s.retention * 100)}% das revisões dos últimos 30 dias.` : ''}</p>` : ''}
  <section class="block"><h2>Últimas ${W} semanas</h2><div class="heat" role="img" aria-label="Respostas por dia nas últimas ${W} semanas">${cells}</div></section>
  <section class="block"><h2>Próximos 14 dias</h2><div class="bars" role="img" aria-label="Revisões previstas por dia: ${s.fore.join(', ')}">${s.fore.map((n, i) => `<div><b>${n || ''}</b><i style="height:${n / max * 100}%"></i><span>${i ? new Date(S.dayAdd(s.t0, i)).getDate() : 'hoje'}</span></div>`).join('')}</div></section>
  <section class="block"><h2>${pl(total, 'cartão', 'cartões')}</h2>${Object.entries(s.kinds).map(([k, n]) => `<div class="kind"><span>${KN[k]}</span><b>${n}</b><i><u style="width:${total ? n / total * 100 : 0}%"></u></i></div>`).join('')}</section></main>`
}

// ---------- ajustes ----------
V.set = () => {
  return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Ajustes</h2></div><main class="form"><button class="soft lead" data-a="profile">${ic(I.gear, 20)} Perfil, cores, animações e sons</button>${U.planoLinha()}${U.lembreteBox()}
  <section class="block"><h2>Estudo</h2>
    <label class="fld"><span>Cartões novos por dia, em cada baralho</span><input type="number" inputmode="numeric" min="0" max="999" data-c="newPerDay" value="${cfg.newPerDay}"></label>
    <label class="fld"><span>Cartões novos por dia, somando tudo</span><input type="number" inputmode="numeric" min="0" max="999" data-c="newTotal" value="${cfg.newTotal}"></label><p class="tip">Vale quando você estuda vários baralhos juntos.</p>
    <div class="fld"><span>Quanto você quer lembrar</span>${seg('ret', [[.8, '80%'], [.85, '85%'], [.9, '90%'], [.95, '95%']], cfg.retention)}<p class="tip">Mais alto traz os cartões de volta mais cedo e aumenta as revisões.</p></div></section>
  <section class="block"><h2>Xadrez</h2><label class="fld"><span>Força da engine no jogo livre</span><select data-c="elo">${[[1400, '1400'], [1600, '1600'], [1800, '1800'], [2000, '2000'], [2300, '2300'], [3000, 'Máxima']].map(([v, l]) => `<option value="${v}" ${+cfg.elo === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label><p class="tip">Nos treinos com objetivo, ela joga sempre com força máxima.</p></section>
  <section class="block"><h2>Aparência</h2>${seg('theme', [['auto', 'Do sistema'], ['light', 'Claro'], ['dark', 'Escuro']], cfg.theme)}</section>
  <section class="block"><h2>Importar e guardar</h2><button class="soft" data-a="import">Importar arquivo</button><p class="tip">Aceita o backup que o próprio app salva (.json). Partidas em PGN entram pela tela Minhas partidas.</p>
    <button class="soft" data-a="export">Salvar backup</button><p class="tip">Tudo fica só neste aparelho. Salve um backup de vez em quando, no Drive por exemplo.</p></section>
  ${U.politica() ? `<button class="line" data-a="politica">${ic(I.file)} Política de privacidade</button>` : ''}
  <p class="tip legal">Peças de xadrez: Cburnett e Rfc1394, Wikimedia Commons, CC BY-SA 3.0. Engine: Stockfish 19, GPL v3. Nomes de aberturas e a maior parte dos problemas: acervo aberto do Lichess, CC0. Figuras: Fluent Emoji, da Microsoft, licença MIT. O Capivarada não tem ligação com o Chess.com nem com o Lichess.</p>${(() => { let r = ''; try { r = N.codigo() } catch {} return r ? `<button class="mini" data-a="verCodigo" data-v="${esc(r)}">Capivarada é software livre, GPL v3. Ver o código</button>` : '' })()}</main>`
}

// ---------- ações ----------
const pickFile = (accept, multi) => new Promise(ok => { const i = $('#file'); i.accept = accept; i.multiple = !!multi; i.value = ''; i.onchange = () => ok([...i.files]); i.click() })
async function shrink(f, max = 1500) {
  const u = URL.createObjectURL(f), im = new Image()
  await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('Não consegui abrir essa imagem.')); im.src = u })
  const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas')
  c.width = im.width * k; c.height = im.height * k
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u)
  return c.toDataURL('image/jpeg', .85).split(',')[1]
}
const fail = e => { console.error(e); toast(e.message || 'Algo deu errado. Tente de novo.', true) }
const deckOpts = cur => { const g = {}; for (const d of myDecks()) (g[`${areaOf(d)} › ${subOf(d)}`] ??= []).push(d); return Object.keys(g).sort().map(k => `<optgroup label="${esc(k)}">${g[k].map(d => `<option value="${d.id}" ${d.id === cur ? 'selected' : ''}>${deckName(d)}</option>`).join('')}</optgroup>`).join('') }
const pickPhoto = async () => { const [f] = await pickFile('image/*'); if (!f) return null; const n = `perfil-${uid()}.jpg`; N.mediaPut(n, await shrink(f, 320)); return n }
const colorRow = cur => `<div class="colors" role="radiogroup" aria-label="Cor">${COLORS.map((c, i) => `<button data-a="color" data-v="${i}" role="radio" aria-checked="${i === cur}" aria-label="${CNAMES[i]}" style="--c:${c}"></button>`).join('')}</div>`
let D = {}
// Baralho que veio com o app, ou que é de um curso do app, só sai da tela: apagar ficaria sem volta.
const doApp = d => d.seed || d.native || [...db.courses.values()].some(c => c.builtin && c.deckId === d.id)
const escondidos = U.escondidos = () => [...db.decks.values()].filter(d => d.off && cardsOf(d.id).length && ![...db.courses.values()].some(c => c.builtin && c.deckId === d.id) && !SEED.some(s => 's:' + s.key === d.id))
const deckSheet = () => sheet(`<h2>${D.id ? 'Editar baralho' : 'Novo baralho'}</h2><label class="fld"><span>Nome</span><input id="dn" value="${esc(D.name)}" placeholder="Finais que eu erro"></label>${U.catFields(D)}${colorRow(D.color)}<button class="cta wide" data-a="saveDeck">${D.id ? 'Salvar' : 'Criar baralho'}</button>${D.id ? '<button class="soft" data-a="hideDeck">Tirar da minha tela</button>' + (doApp(D) ? '' : '<button class="danger" data-a="askDrop">Apagar baralho</button>') : ''}`)


const endOf = c => { const x = new Chess(c.fen); c.moves.forEach(m => x.move(m)); return x.fen() }
/** FEN ou lances (PGN) para a posição final. */
const readPos = t => { t = t.trim(); if (!t) throw new Error('Cole um FEN ou os lances.'); if (goodFen(t)) return t; if (/^[\w/]+ [wb]( |$)/.test(t)) throw new Error('Esse FEN não é uma posição válida.'); const r = parseLine(t); return endOf({ fen: r.fen, moves: r.moves }) }
// Cada ação tem um dono só. Uma vez, "apagar baralho" caiu na de excluir a conta porque os nomes eram iguais.
const A = new Proxy({
  tab: v => tab(v), back, closeSheet,
  deck: id => go('deck', { id }),
  study: v => start(v === '*' ? myDecks().map(d => d.id) : [v]),
  cram: v => start([v], true),
  newDeck: () => { const a = top().s === 'area' ? top().area : 'Xadrez'; D = { name: '', color: db.decks.size % 8, area: a, sub: U.subsOf(a)[0] || 'Geral' }; deckSheet() },
  editDeck: id => { const d = db.decks.get(id); D = { ...d, area: areaOf(d), sub: subOf(d) }; deckSheet() },
  color: v => { D.color = +v; D.name = $('#dn').value; layer.querySelectorAll('.colors button').forEach((b, i) => b.setAttribute('aria-checked', i === D.color)) },
  saveDeck: () => { const name = $('#dn').value.trim(); if (!name) return toast('Dê um nome ao baralho.', true); if (D.id) { put('decks', { ...D, name, ...U.catValue() }); closeSheet(); draw() } else { const d = newDeck(name, D.color, U.catValue()); closeSheet(); go('deck', { id: d.id }) } },
  askDrop: () => sheet(`<h2>Apagar “${deckName(D)}”?</h2><p>${cardsOf(D.id).length ? pl(cardsOf(D.id).length, 'cartão e seu histórico serão apagados', 'cartões e o histórico deles serão apagados') + '. Não dá para desfazer.' : 'Ele está vazio.'}</p><button class="danger solid" data-a="drop">Apagar baralho</button><button class="ghost" data-a="closeSheet">Cancelar</button>`),
  hideDeck: () => { const c = [...db.courses.values()].find(c => c.deckId === D.id && c.builtin); closeSheet(); if (c) return U.askLeave(c.id); put('decks', { ...db.decks.get(D.id), off: true }); tab('home'); toast('Baralho guardado em Escondidos') },
  escondidos: () => sheet(`<h2>Baralhos escondidos</h2><p>Os cartões e o histórico continuam guardados.</p>${escondidos().map(d => `<div class="cat"><span class="nome"><b>${deckName(d)}</b><small>${pl(cardsOf(d.id).length, 'cartão', 'cartões')}</small></span><button class="join" data-a="mostraDeck" data-v="${d.id}">Mostrar</button></div>`).join('')}<button class="ghost" data-a="closeSheet">Fechar</button>`),
  mostraDeck: id => { const { off, ...d } = db.decks.get(id); put('decks', d); closeSheet(); draw(); toast('O baralho voltou para a sua tela') },
  drop: () => { dropDeck(D.id); closeSheet(); tab('home'); toast('Baralho apagado') },
  addCard: id => openEditor(null, id), addIn: k => openEditor(null, top().id, k),
  setTopic: k => { E.topic = k; draw() },
  editCard: id => openEditor(db.cards.get(id)),
  // estudo
  show: () => { fx = 'flip'; R.given = $('#given')?.value ?? ''; R.shown = true; if (R.card.type === 'typed') R.sug = 1; draw() },
  check: () => {
    R.given = $('#given').value.trim()
    if (!R.given) return toast('Escreva algo ou toque em Não sei.', true)
    const c = R.card
    if (same(R.given, c.back)) R.verdict = { verdict: 'certo', comment: 'Igual à resposta modelo.' }
    R.verdict ??= corrige(front(c), c.back, R.given)
    R.sug = { certo: 3, parcial: 2, errado: 1 }[R.verdict?.verdict] || 0
    R.shown = true; soa(R.sug); if (top().s === 'review') draw()
  },
  entendi: () => { const c = db.cards.get(R.card.id); if (c) put('cards', { ...c, visto: Date.now() }); R.turn++; nextCard(); fx = 'deal'; draw(true) },
  pick: v => { R.picked = +v; R.sug = R.picked === R.card.correct ? 3 : 1; R.shown = true; fx = R.picked === R.card.correct ? 'pop' : 'nope'; soa(R.sug); draw() },
  blind: () => { setCfg({ blind: !cfg.blind }); draw() },
  verCodigo: r => N.site('https://github.com/' + r),
  discordo: () => { R.discorda = true; draw() }, facil: () => A.grade(4), segue: () => R.cram ? A.cramAns(R.sug > 1 ? '1' : '0') : A.grade(R.sug),
  grade: v => { const c = R.card; if (!R.shown) return; soa(+v > 1 ? 3 : 1); const un = S.answer(c, +v, R.next[v - 1], Math.min(12e4, Date.now() - R.t)), up = P.hit(areaDe(c.deckId), +v > 1, 'rev', cfg.goal || 20, R.verdict && !R.discorda ? R.verdict.nota : R.sug === 2 && !R.discorda && +v === 2 ? .5 : undefined); U.revisou(); U.replan(); R.undo.push({ fn: () => { un(); up() }, id: c.id }); advance() },
  wgGive: () => { Object.assign(R, { wg: {}, sug: 1, shown: true }); draw() },
  undo: () => { const u = R.undo.pop(); u.fn(); R.done--; R.turn--; nextCard(); if (db.cards.has(u.id)) { const c = db.cards.get(u.id); R.card = c; R.next = S.preview(c); if (c.type === 'choice') R.order = c.options.map((_, i) => i); R.ch = c.type === 'chess' ? {} : null } draw(true) },
  cramAns: v => { soa(v === '1' ? 3 : 1); const id = R.queue.shift(); P.hit(areaDe(db.cards.get(id)?.deckId), v === '1', 'treino'); U.revisou(); if (v === '1') { if (!R.miss?.has(id)) R.right++; R.done++ } else { (R.miss ??= new Set()).add(id); R.queue.push(id) } nextCard(); draw(true) },
  // editor
  etype: v => { E.type = v; draw() },
  eside: v => { E.side = v; E.flip = undefined; draw() },
  eFlip: () => { E.flip = ebd.flip = !ebd.flip; ebd.draw() },
  eUndo: () => { if (E.moves.pop()) { ebd.back(); eText() } },
  eLoad: () => {
    try {
      const f = E.fenIn.trim() || START
      if (!goodFen(f)) throw new Error('Esse FEN não é uma posição válida.')
      const r = parseLine(E.lineIn, f); E.fen = r.fen; E.moves = r.moves; if (!r.moves.length) E.side = E.fen.split(' ')[1]; draw(); toast('Carregado')
    } catch (e) { fail(e) }
  },
  egoal: v => { E.goal = v; draw() },
  ePos: () => { try { E.fen = readPos(E.fenIn); draw(); toast('Posição carregada') } catch (e) { fail(e) } },
  goOn: () => go('play', { list: [{ type: 'endgame', front: 'Continue a partida', fen: endOf(R.card), side: R.card.side, goal: 'free' }], i: 0, col: col(db.decks.get(R.card.deckId)) }),
  mkCloze: () => {
    const t = $('[data-f=front]'), [a, b] = [t.selectionStart, t.selectionEnd]
    if (a === b) return toast('Selecione a palavra na frase primeiro.', true)
    const n = (clozeOrds(t.value).at(-1) || 0) + 1
    t.setRangeText(`{{c${n}::${t.value.slice(a, b)}}}`, a, b, 'end'); E.front = t.value; pv()
  },
  addImg: async () => {
    const t = lastField?.isConnected ? lastField : $('[data-f=front]')
    const [f] = await pickFile('image/*'); if (!f) return
    try { const n = `img-${uid()}.jpg`; N.mediaPut(n, await shrink(f)); t.setRangeText(`<img src="${n}">`, t.selectionStart, t.selectionEnd, 'end'); E[t.dataset.f] = t.value; pv() } catch (e) { fail(e) }
  },
  saveCard,
  delCard: () => sheet(`<h2>Apagar este cartão?</h2><p>Não dá para desfazer.</p><button class="danger solid" data-a="delCard2">Apagar cartão</button><button class="ghost" data-a="closeSheet">Cancelar</button>`),
  delCard2: () => { const id = E.id; del('logs', [...db.logs.values()].filter(l => l.cardId === id).map(l => l.id)); del('cards', id); closeSheet(); stack.pop(); if (top().s === 'review') nextCard(); draw(true); toast('Cartão apagado') },
  // ajustes
  ret: v => { setCfg({ retention: +v }); draw() }, theme: v => { setCfg({ theme: v }); draw() },
  export: () => { N.save(`capivarada-${new Date().toLocaleDateString('sv')}.json`, exportAll()) },
  import: async () => {
    const [f] = await pickFile(''); if (!f) return
    toast('Importando…'); await new Promise(r => setTimeout(r, 60))
    try {
      const m = pl(importBackup(JSON.parse(await f.text())), 'cartão restaurado', 'cartões restaurados')
      U.settle(); tab('home'); toast(m)
    } catch (e) { fail(e) }
  },
}, { set(t, k, v) { if (k in t) console.error('Ação repetida: ' + k); else t[k] = v; return true } })
window.__saved = ok => ok ? toast('Backup salvo') : toast('Não consegui salvar o backup. Tente outra pasta.', true)

let lastField
document.addEventListener('focusin', e => { if (e.target.matches('textarea[data-f]')) lastField = e.target })
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return
  // Um botão da folha que leva a outra tela fecha a folha. Vale para todas, sem cada ação precisar lembrar.
  const folha = b.closest('#layer .sheet'), antes = top(); A[b.dataset.a](b.dataset.v, b)
  if (folha && folha.isConnected && top() !== antes && $('.sheet', layer) === folha) closeSheet()
})
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset
  if (t.id === 'q') { top().q = t.value; $('#list').innerHTML = U.list(top()) }
  else if (t.id === 'given') R.given = t.value
  else if (d.f) { E[d.f] = t.type === 'checkbox' ? t.checked : t.value; if (d.f === 'front' || d.f === 'back') pv(); if (d.f === 'deckId') draw(); if (d.f === 'tg' || d.f === 'tt') E.topic = E.tt ? (E.tg ? E.tg + '::' + E.tt : E.tt) : E.tg }
  else if (d.o) E.options[d.o] = t.value
  else if (d.ok) E.correct = +d.ok
  else if (d.c) setCfg({ [d.c]: d.c === 'elo' ? +t.value : d.c === 'newPerDay' || d.c === 'newTotal' ? Math.max(0, Math.min(999, Math.round(+t.value) || 0)) : t.value })
})
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select')) return
  if (top().s === 'review' && R.card && !layer.innerHTML) {
    if (!R.shown && e.key === ' ' && ['basic', 'cloze'].includes(R.card.type)) { e.preventDefault(); A.show() }
    else if (R.shown && !R.cram && /^[1-4]$/.test(e.key)) A.grade(e.key)
  }
})
document.addEventListener('visibilitychange', () => { if (!document.hidden && ['home', 'deck'].includes(top().s) && !layer.innerHTML) draw() })

U.cartaoAtual = () => top().s === 'review' ? R.card : null
Object.assign(U, { pickFile, joinAdd: addCards, V, after, A, FLOOD, $, app, ic, I, btnIc, go, back, tab, top, draw, toast, fail, sheet, closeSheet, seg, pl, col, COLORS, colorRow, addCards, start, pickPhoto, showEnd, readPos, TYPES: { ...TYPES, estrela: 'Desafio das estrelas', lance: 'Ache o lance' } })
U.trophy = () => `<button class="quemb grande entra" data-a="cutuca" aria-label="Capi">${boneco('capi', { h: 'feliz', n: P.sequencia().now })}</button>`
U.curar = (ids, fora) => curarProntos(addCards, ids, fora)
const areaDe = id => { const d = db.decks.get(id); return d ? areaOf(d) : 'Outros' }
U.areaDe = areaDe
/** Pontos que sobem na tela, e os bônus em um aviso curto. */
P.aviso.fn = (p, L) => { U.conquistas?.(); if (L.length) setTimeout(() => som(L.some(x => /dias seguidos/.test(x[0])) ? 'sequencia' : 'bonus', 0, som.fim > Date.now() - 300 ? 1.7 : .45)); const t = p ? `+${p}` : '', b = L.map(([n, v]) => `${n}: +${v}`); if (!t && !b.length) return; const el = document.createElement('div'); el.className = 'ganho' + (b.length ? ' bonus' : ''); el.setAttribute('role', 'status'); el.innerHTML = `${t ? `<b>${t}</b>` : ''}${b.map(x => `<span>${esc(x)}</span>`).join('')}`; document.querySelectorAll('.ganho').forEach(x => x.remove()); document.body.append(el); setTimeout(() => el.remove(), b.length ? 2600 : 900) }
aparencia(U); me(U); voz(U); aula(U); org(U); lembrar(U); planos(U); courses(U); partidas(U); aberturas(U); jogar(U); online(U); puzzles(U); hoje(U); cloud(U); social(U); treino(U); desafio(U); comeco(U); conquistas(U); moedas(U); loja(U); conta(U); admin(U); chamar(U); cerimonia(U); raiox(U); meta(U); resumo(U); conto(U); lendas(U)
const abrir = () => {
if (!cfg.seeded) {
  SEED.forEach((s, i) => { put('decks', { id: 's:' + s.key, name: s.name, color: s.color, createdAt: Date.now() + i, area: s.area, sub: s.sub, seed: true, off: true }); addCards(seedCards(s, 's:' + s.key)) })
  setCfg({ seeded: true, pick: true })
}
U.paraHoje = () => S.today(null, true)
U.settle = () => { U.seedCourses(); migrate(addCards); U.enrol(); syncNative(addCards); P.historico(o => o ? areaOf(o) : 'Outros') }
U.settle(); U.moedasOi()
draw(true); U.welcome(); U.replan(); U.planoSync(); U.desafioSync(); U.conviteSync(); setTimeout(() => U.contasSync(), 2500)
}
load()
// A primeira abertura monta os cursos e pode levar alguns segundos: mostra a tela antes de começar.
if (cfg.seeded) abrir(); else { app.innerHTML = `<div class="abre">${boneco('capi', { h: 'feliz' })}<h1>Capivarada</h1><p>Arrumando as peças…</p></div>`; setTimeout(abrir, 60) }
