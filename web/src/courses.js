// Cursos com trilha, lições, provas e treino livre no tabuleiro.
import { posicoes } from './teoria/finaisniveis.js'
import { quadro, montaQuadro, temQuadro, tocaCasas, comSetas } from './quadro.js'
import { N, db, cfg, put, del, setCfg, uid, newDeck, cardsOf, joined, myCourses, shown } from './store.js'
import { esc, rich, line, text, same } from './render.js'
import { corrige } from './corrige.js'
import { confetti } from './fx.js'
import { guess, DEF, subArt } from './areas.js'
import { Board } from './board.js'
import { Play } from './play.js'
import { TELA } from './widgets.js'
import { COURSES, BODIES } from './content.js'
import { BANK, THEMES, fromBank } from './bank.js'
import { Chess, lineText } from './board.js'
import { Line } from './line.js'
import { medalArt, art } from './art.js'
import { medalhaDe } from './cerimonia.js'
import { lessonCards, seedCards, syncNative } from './native.js'
import { SEED } from './seed.js'
import * as Q from './lista.js'
import * as FS from './sched.js'
import * as P from './pontos.js'
import { boneco, QUEM } from './elenco.js'
import { guia, guiaAb, DELE, dita, reage, ensina, nomeDe } from './professores.js'
import { som } from './som.js'

export function courses(U) {
  const { V, after, A, FLOOD, $, ic, I, btnIc, go, back, tab, top, draw, toast, fail, sheet, closeSheet, seg, pl, COLORS, addCards, pickFiles, showEnd, readPos, start } = U
  const C = id => db.courses.get(id), color = c => COLORS[c.color] || COLORS[4]
  const all = c => c.units.flatMap(u => u.lessons.map(l => ({ u, l })))
  const next = (c, after) => { const a = all(c), i = after ? a.findIndex(x => x.l.id === after) + 1 : 0; const sk = a.some(x => x.l.done && !x.l.opt), ok = x => !x.l.done && !(sk && x.l.opt); return a.slice(i).find(ok) || a.find(ok) }, save = c => put('courses', c)
  const body = l => db.lessons.get(l.id)?.body || BODIES.get(l.id)
  const pct = c => { const a = all(c); return a.filter(x => x.l.done).length / a.length }
  const on = v => top().s === v || (v === 'lesson' && top().s === 'lista')

  U.courseInfo = c => ({ pct: pct(c), next: next(c), medals: Q.count(c)[0] })
  U.seedCourses = () => ensure()

  /** Cria o curso a partir de um esqueleto; lições prontas já trazem body. */
  function create(def) {
    const bodies = [], id = def.key ? 'c:' + def.key : uid()
    const units = def.units.map((u, i) => ({ title: u.title, goal: u.goal, lessons: u.lessons.map((l, j) => {
      const lid = def.key ? `b:${def.key}:${u.n}:${j}` : uid(); if (l.body && !def.key) bodies.push({ id: lid, courseId: id, body: l.body })
      return { id: lid, title: l.title, goal: l.goal && l.goal[0].toUpperCase() + l.goal.slice(1), kind: l.kind || 'licao', done: false, ...(u.opt ? { opt: true } : {}) }
    }) }))
    const c = { id, title: def.title, desc: def.desc, level: def.level, chess: !!def.chess, ...(def.area ? { area: def.area, sub: def.sub || 'Geral' } : guess(def.title, def.desc)), color: def.color ?? db.courses.size % 8, units, weak: [], createdAt: Date.now() + db.courses.size, builtin: !!def.key, on: !def.key }
    put('courses', c, c.builtin); put('lessons', bodies)
    return c
  }
  function ensure() {
    const got = cfg.builtins || [], miss = COURSES.filter(([k]) => !got.includes(k))
    if (!miss.length) return
    for (const [key, d] of miss) if (!db.courses.has('c:' + key)) create({ ...d, key })
    setCfg({ builtins: COURSES.map(([k]) => k) })
  }

  /** Quem vem de uma versão sem matrícula continua nos cursos que já começou. */
  U.enrol = () => { for (const c of [...db.courses.values()]) if (c.builtin && c.on == null) { const on = all(c).some(x => x.l.done || x.l.added || x.l.best != null), d = db.decks.get(c.deckId); put('courses', { ...c, on }); if (d && !on) put('decks', { ...d, off: true }) } }
  U.join = id => {
    let c = C(id); if (!c) { const k = id.slice(2), def = COURSES.find(([x]) => x === k)?.[1]; if (!def) return; c = create({ ...def, key: k }) }
    if (!db.decks.has(c.deckId)) { const { deckId, ...x } = c; c = x }
    put('courses', { ...c, on: true, joinedAt: Date.now() })
    if (c.builtin && !c.deckId) syncNative(U.joinAdd, id.slice(2))
    const d = db.decks.get(C(id).deckId); if (d?.off) { const { off, ...x } = d; put('decks', x) }
  }
  U.leave = (id, wipe) => { if (wipe) reset(id); const c = C(id), d = db.decks.get(c.deckId); put('courses', { ...c, on: false }); if (d) put('decks', { ...d, off: true }); if (cfg.lastCourse === id) setCfg({ lastCourse: null }) }
  /** Volta ao primeiro dia: lições, notas, medalhas e agenda dos cartões do curso. */
  function reset(id) {
    const c = C(id); all(c).forEach(x => { x.l.done = false; delete x.l.best; if (c.builtin) delete x.l.added }); c.weak = []; save(c)
    del('medals', all(c).map(x => Q.lessonKey(x.l.id)))
    if (c.deckId) put('cards', cardsOf(c.deckId).filter(x => x.lesson).map(x => ({ ...x, fsrs: FS.fresh(), ...(c.builtin ? { hold: true } : {}) })))
  }
  U.askLeave = id => sheet(`<h2>Sair de ${line(C(id).title)}?</h2><p>O curso e os cartões dele somem da sua tela, e as revisões param. Você pode voltar pelo catálogo quando quiser.</p><button class="cta wide" data-a="leaveKeep" data-v="${id}">Sair e guardar o progresso</button><button class="danger" data-a="leaveWipe" data-v="${id}">Sair e zerar o curso</button><button class="ghost" data-a="closeSheet">Cancelar</button>`)

  // ---------- catálogo ----------
  const seedOf = s => db.decks.get('s:' + s.key) || [...db.decks.values()].find(d => d.seed && d.name === s.name)
  const nCards = id => id ? cardsOf(id).length : 0
  const plusBtn = (a, v, on) => `<button class="join ${on ? 'in' : ''}" data-a="${a}" data-v="${v}" aria-pressed="${!!on}">${on ? ic(I.check, 18) + 'Dentro' : 'Entrar'}</button>`
  const plano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  /** Abre a primeira lição de um curso, para quem acabou de montar o plano. */
  U.artDe = k => { const c = C('c:' + k); return subArt(U.subOf(c), U.areaOf(c)) }
  U.primeira = k => { const c = C('c:' + k), x = c && next(c); if (!c) return; go('course', { id: c.id }); if (x) A.lesson(x.l.id) }

  // ---------- lista ----------
  U.meusCursos = L => mine(L)
  const mine = (L = myCourses()) => `<section class="mine">${[...L].sort((a, b) => (b.id === cfg.lastCourse) - (a.id === cfg.lastCourse) || (b.joinedAt || b.createdAt) - (a.joinedAt || a.createdAt)).map(c => { const p = pct(c), n = next(c), [m, t] = Q.count(c); return `<button class="mycourse" style="--c:${color(c)};--p:${p}" data-a="course" data-v="${c.id}">${U.courseArt(c).replace(' big', '')}<span><b>${line(c.title)}</b><small>${n ? 'A seguir: ' + line(n.l.title) : 'Concluído'}</small><u><i></i></u></span><em>${Math.round(p * 100)}%${m ? `<small>${m}/${t} ${medalArt(1, 'mn')}</small>` : ''}</em></button>` }).join('')}</section>`

  // ---------- trilha ----------
  FLOOD.course = FLOOD.lesson = v => color(C(v.id)); FLOOD.play = v => v.col || COLORS[4]
  V.course = v => {
    const c = C(v.id), n = next(c), a = all(c), deck = db.decks.get(c.deckId)
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<span></span>${btnIc('cMenu', 'gear', 'Opções do curso')}</div>
    <header class="dk withart"><button class="crumb" data-a="area" data-v="course|${esc(U.areaOf(c))}">${esc(U.areaOf(c))} › ${esc(U.subOf(c))}</button><h1>${line(c.title)}</h1><p class="sub">${rich(c.desc)}</p><div class="prog big" role="progressbar" aria-label="Progresso do curso" aria-valuenow="${Math.round(pct(c) * 100)}"><i style="width:${pct(c) * 100}%"></i></div>
    ${!joined(c) ? `<button class="cta" data-a="joinGo" data-v="${c.id}">Entrar no curso</button>${a.some(x => x.l.done) ? '<p class="sub">Seu progresso ficou guardado.</p>' : ''}` : n ? `<button class="cta" data-a="lesson" data-v="${n.l.id}">${a.some(x => x.l.done) ? 'Continuar' : 'Começar'}</button>` : '<p class="sub">Você terminou a trilha. Refaça uma prova para conferir.</p>'}<button class="mestra" data-a="cutuca" aria-label="${esc(nomeDe(mestre(c)))}">${boneco(mestre(c), { h: !n ? 'feliz' : 'ok' })}</button>
    ${Q.count(c)[1] ? `<p class="medals">${medalArt(2)}<span><b>${Q.count(c)[0]} de ${Q.count(c)[1]}</b> medalhas</span></p>` : ''}
    <button class="ghost" data-a="apostila" data-v="${c.id}">Consultar toda a teoria</button>${deck && cardsOf(deck.id).length ? `<button class="ghost" data-a="deck" data-v="${deck.id}">Ver os ${cardsOf(deck.id).length} cartões deste curso</button>` : ''}</header>
    <section class="paper trail">
    ${c.units.map((u, i) => `<div class="unit com"><div><h2>${i + 1}. ${line(u.title)}</h2><p>${rich(u.goal)}</p>${mestre(c, u) === 'capi' ? '' : `<small class="com">Com ${esc(nomeDe(mestre(c, u)))}</small>`}</div><button class="busto" data-a="quem" data-v="${mestre(c, u)}" aria-label="Conhecer ${esc(nomeDe(mestre(c, u)))}">${boneco(mestre(c, u), { cab: 1 })}</button></div>${u.lessons.map(l => `${temLeitura(l) ? noLer(l, n?.l === l) : ''}<div class="nrow"><button class="node ${l.done ? 'ok' : ''} ${n?.l === l && (!temLeitura(l) || lida(l)) ? 'now' : ''} ${l.kind}" data-a="${temLeitura(l) ? 'pratica' : 'lesson'}" data-v="${l.id}"><i>${l.done ? ic(I.check, 20) : ''}</i><span><b>${line(l.title)}</b><small>${l.best != null ? `Melhor resultado: ${Math.round(l.best * 100)}%` : l.kind === 'prova' ? 'Passa com 70%' : body(l) ? (temLeitura(l) ? 'Perguntas sobre a teoria acima' : line(l.goal && l.goal[0].toUpperCase() + l.goal.slice(1))) : ''}</small></span></button>${mbtn(l)}</div>`).join('')}`).join('')}
    </section>`
  }

  /** Parada de teoria da trilha, com quanto já foi lido. */
  const noLer = (l, now) => { const [p, n] = partesLidas(l), ok = lida(l); return `<div class="nrow"><button class="node ler ${ok ? 'ok' : ''} ${now && !ok ? 'now' : ''}" data-a="ler" data-v="${l.id}"><i>${ic(ok ? I.check : I.livro, 18)}</i><span><b>Teoria: ${line(l.title)}</b><small>${ok ? 'Lida. Toque para reler.' : p ? `Continue de onde parou: ${p} de ${n} partes lidas` : `${line(l.goal && l.goal[0].toUpperCase() + l.goal.slice(1))} ${pl(n, 'parte', 'partes')} para ler.`}</small></span></button></div>` }

  /** Personagem que conduz o curso ou uma unidade dele. */
  const mestre = (c, u, l) => { const at = c.units.findIndex(x => !x.lessons.every(l => l.done)), n = u ? c.units.findIndex(x => x === u || x.title === u.title) : at; return guia(c, Math.max(0, n), l ? c.units[n].lessons.findIndex(x => x.id === l.id) : undefined) }
  /** Passo de uma partida: o tabuleiro joga os lances um a um, a partir do passo anterior. Tocar nele pula para o fim. */
  let rolo; const lances = x => x.join(' ').split(' ').filter(Boolean)
  const filme = (s, a) => {
    clearTimeout(rolo)
    const n = a.n ?? 0, L = lances(s.moves.slice(0, n + 1)), de = a.rolou === n || matchMedia('(prefers-reduced-motion: reduce)').matches ? L.length : lances(s.moves.slice(0, n)).length
    const el = $('#dg'), b = new Board(el, { fen: s.fen, flip: !!s.flip, active: false }), T = el.nextElementSibling
    const texto = k => { const t = lineText(s.fen, L, k).split(/(?=\b\d+\.)/); T.textContent = (L.length > 20 && t.length > 3 ? '… ' + t.slice(-3).join('') : t.join('')) || '\u00a0' }
    const pula = k => { const c = new Chess(s.fen); let m; for (const x of L.slice(0, k)) m = c.move(x); b.set(c.fen()); b.last = m && [m.from, m.to]; b.draw(); texto(k); if (k === L.length) a.rolou = n }
    pula(de); if (de === L.length) return
    let i = de; const q = L.length - de, ms = q > 24 ? 260 : q > 8 ? 420 : 620
    const vai = () => { if (!el.isConnected) return; b.play(L[i++]); texto(i); som('passo'); if (i < L.length) rolo = setTimeout(vai, ms); else a.rolou = n }
    rolo = setTimeout(vai, 500); el.onclick = () => { if (i < L.length) { clearTimeout(rolo); i = L.length; pula(i) } }
  }
  /** Primeira fala da lição. Nas Lendas, o professor apresenta quem o inspirou. */
  const abre = (c, u, l) => { const k = c.id === 'c:lendas' && `${c.units.indexOf(u)}:${u.lessons.indexOf(l)}`, q = mestre(c, u, l); return k && DELE.has(k) ? `Eu sou ${nomeDe(q)}. Hoje conto a história de verdade: a de ${text(l.title).split(':')[0]}, que me inspirou.` : dita(q, 'oi', l.id, text(l.title)) }
  U.profDe = (lid, h = 'ok') => { for (const c of db.courses.values()) for (const u of c.units) if (u.lessons.some(l => l.id === lid)) { const k = mestre(c, u, u.lessons.find(l => l.id === lid)); return ensina(`<button class="quemb" data-a="cutuca" aria-label="${esc(nomeDe(k))}">${boneco(k, { h })}</button>`, k, dita(k, 'ideia', lid)) } return '' }
  /** Medalha da lição na trilha: abre o desafio. */
  const mbtn = l => { if (l.kind !== 'prova' && !Q.temDesafio(l.id)) return ''; const k = Q.lessonKey(l.id), m = Q.status(k); return `<button class="mbtn ${m.due ? 'due' : ''}" data-a="medalhaL" data-v="${l.id}" aria-label="Medalha de ${esc(text(l.title))}. ${m.level ? (m.due ? 'A renovar' : m.level > 1 ? 'Ouro' : 'Prata') : 'Ainda não ganha'}">${medalArt(m.level)}${m.due ? `<small>${m.level ? 'renovar' : 'refazer'}</small>` : m.level ? `<small>${m.level > 1 ? 'ouro' : 'prata'}</small>` : ''}</button>` }
  /** No fim da lição: o convite para o desafio. No fim da prova, a medalha dela. */
  const premioL = l => {
    const n = Q.status(Q.lessonKey(l.id)).level, p = l.kind === 'prova'
    if (!p && !Q.temDesafio(l.id)) return ''
    return `<div class="toList">${medalArt(n, p && S.end.md.up ? 'win' : '')}<p><b>${n > 1 ? 'Medalha de ouro' : n ? 'Medalha de prata' : p ? 'Faltou pouco para a medalha' : 'Falta a medalha'}</b>${n > 1 ? 'Nota máxima.' : p ? (n ? 'Acerte todas e ela vira ouro.' : 'A prova passa com 70%, e a medalha pede 80%.') : `São 10 perguntas novas sobre esta lição. ${n ? 'Acerte todas e ela vira ouro.' : 'Com 8 certas, a prata. Com 10, o ouro.'}`}</p></div>`
  }
  const querDesafio = l => S.end.pass && l.kind !== 'prova' && Q.temDesafio(l.id) && Q.status(Q.lessonKey(l.id)).level < 2

  // ---------- lição ----------
  /** Prova sorteada a partir de tudo o que a unidade tem, com ao menos uma questão por lição. */
  function autoExam(u, l, c) {
    const mix = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), out = [], used = new Set()
    const P = u.lessons.filter(x => x !== l && body(x)).map(x => { const b = body(x); return mix([...b.quiz, ...b.cards, ...b.sections.map(s => s.check).filter(Boolean), ...(b.curta ? b.practice : [])].filter(q => q.type === 'choice' || b.curta && !b.historia)) }), max = c.id === 'c:abert' ? 15 : 10 // aberturas têm muito conteúdo por unidade
    for (let i = 0; out.length < max && P.some(L => L.length); i++) { const q = P[i % P.length].pop(); if (q && !used.has(q.front)) { used.add(q.front); out.push(q) } }
    // Unidade curta: completa com o banco de cada lição.
    const X = P.length && out.length < max ? u.lessons.filter(x => x !== l && body(x)).map(x => Q.canList(Q.lessonKey(x.id)) ? [...Q.build(Q.lessonKey(x.id)), ...(max > 10 && u.lessons.length < 5 ? Q.build(Q.lessonKey(x.id)) : [])].filter(q => q.type !== 'endgame') : []) : []
    for (let i = 0; out.length < max && X.some(L => L.length); i++) { const q = X[i % X.length].pop(), k = q && q.front + (q.fen || q.dia || '') + (q.options?.[q.correct || 0] || ''); if (q && !used.has(k) && !out.some(x => x.front === q.front && x.options?.[0] === q.options?.[0] && x.fen === q.fen && x.dia === q.dia)) { used.add(k); out.push(q) } }
    return { sections: [], practice: [], quiz: out, cards: [] }
  }
  /** Liga cada parte de teoria acrescentada à pergunta que ela responde, para perguntar logo depois de ensinar. */
  const radicais = t => new Set((text(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z]{4,}|\d+/g) || []).map(w => w.slice(0, 6)))
  function casar(secs, quiz) {
    const m = new Map(), R = secs.map(s => radicais(s.title + ' ' + s.text)), df = {}
    for (const r of R) for (const w of r) df[w] = (df[w] || 0) + 1
    const nota = (q, i) => { const c = radicais(q.options[q.correct]), f = radicais(q.front); let n = 0; for (const w of c) if (R[i].has(w)) n += 3 / df[w]; for (const w of f) if (R[i].has(w)) n += 1 / df[w]; return n }
    for (const q of quiz) {
      if (q.type !== 'choice' || !/[a-zà-ÿ]{4}/i.test(q.options[q.correct].replace(/\$[^$]*\$/g, ''))) continue // conta: fica para o fim, longe do exemplo
      const N = secs.map((s, i) => nota(q, i)), i = N.indexOf(Math.max(...N)), s = secs[i]
      if (s?.extra && N[i] >= 2 && !m.has(s)) m.set(s, q)
    }
    return m
  }
  let S = {}, parada = null // lição interrompida por falta de vidas: volta de onde parou
  /** A lição tem uma parada só de teoria na trilha? Provas, lições curtas e lições sem texto não têm. */
  const emBlocos = (l, b) => !!b.curta
  const temLeitura = l => { const b = body(l); return l.kind !== 'prova' && !!b?.sections?.length && !emBlocos(l, b) }
  const lida = l => l.done || l.lida
  const partesLidas = l => { const b = body(l), n = b.sections.length + (b.example ? 1 : 0); return [Math.min(l.pag || 0, n), n] }
  function build(c, l, ler) {
    const u = c.units.find(x => x.lessons.includes(l)), b = body(l).auto ? autoExam(u, l, c) : body(l), st = [], A = all(c), at = A.findIndex(x => x.l === l), prev = A.slice(0, at).filter(x => x.l.kind !== 'prova' && body(x.l)).at(-1), nx = A[at + 1]
    if (b.bridge) st.push({ k: 'text', abre: 1, title: 'De onde partimos', text: b.bridge + `\n\n**Ao fim desta lição**, você vai ${l.goal[0].toLowerCase() + l.goal.slice(1)}` })
    // Aquece com uma pergunta da lição anterior, para uma puxar a outra.
    if (b.bridge && prev?.l.done) { const L = [...body(prev.l).quiz, ...body(prev.l).sections.map(s => s.check).filter(Boolean)].filter(q => q.type === 'choice'); if (L.length) st.push({ k: 'q', q: L[Math.floor(Math.random() * L.length)], tag: 'Da lição anterior: ' + prev.l.title }) }
    // Toda a aula vem primeiro, e só depois as perguntas. Nas lições curtas, cada ideia é praticada logo depois de aparecer.
    if (b.passos) { for (const p of b.passos) st.push(p.s ? { k: 'text', ...p.s } : p.x ? { k: 'ex', ...p.x } : { k: 'q', q: p.g ? p.g() : p.q }); S = { id: l.id, quem: mestre(c, u, l), abre: abre(c, u, l), steps: st, i: 0, ok: 0, n: 0, wrong: [], a: {}, area: U.areaOf(c), p0: P.total() }; return }
    const blocos = emBlocos(l, b), junto = blocos ? casar(b.sections, b.quiz) : new Map(), depois = []
    if (!blocos) { const w = st.findIndex(x => x.k === 'q'); if (w >= 0) depois.push(...st.splice(w, 1)) }
    for (const s of b.sections) { st.push({ k: 'text', ...s }); if (s.demo) st[st.length - 1] = { k: 'ex', title: s.title, ask: s.demo.ask, steps: s.demo.steps, moves: s.demo.moves, fen: s.demo.fen, flip: s.demo.flip }; if (s.check) (blocos ? st : depois).push({ k: 'q', q: s.check, tag: blocos ? undefined : 'Perguntas' }); if (junto.has(s)) st.push({ k: 'q', q: junto.get(s) }) }
    const usadas = new Set(junto.values())
    if (b.example) st.push({ k: 'ex', ...b.example })
    const vira = st.length; st.push(...depois)
    const bate = q => st.some(x => x.q?.front === q.front && !x.q.fen)
    for (const q of b.quiz.filter(q => blocos || !bate(q))) if (!usadas.has(q)) st.push({ k: 'q', q, tag: l.kind === 'prova' ? 'Prova' : 'Perguntas' })
    for (const p of b.practice) st.push({ k: 'q', q: p, tag: 'No tabuleiro' })
    const quantas = st.length - vira; if (!blocos && l.kind !== 'prova' && b.sections.length && quantas) { if (ler) { st.length = vira; if (b.recap) st.push({ k: 'recap', items: b.recap, fimLer: 1 }) } else st.splice(0, vira) }
    if (b.recap && !ler) st.push({ k: 'recap', items: b.recap, next: nx })
    S = { id: l.id, ler: !!ler, quem: mestre(c, u, l), abre: abre(c, u, l), steps: st, i: ler && !l.lida && l.pag < st.length ? l.pag : 0, ok: 0, n: 0, wrong: [], a: {}, area: U.areaOf(c), p0: P.total() }
  }
  /** O personagem da vez. Só entra em cena na primeira vez em que aparece no passo. */
  const figura = (h, cls = '') => { const k = S.i + (S.end ? 'f' : ''), novo = S.vista !== k; S.vista = k; return `<button class="quemb ${cls} ${novo ? 'entra' : ''}" data-a="cutuca" aria-label="${esc(nomeDe(S.quem))}">${boneco(S.quem, { h })}</button>` }
  const disse = t => `<p class="disse"><b>${esc(nomeDe(S.quem))}</b> ${line(t)}</p>`
  const ans = () => S.a[S.i] ??= { order: S.steps[S.i]?.q?.options?.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]) }
  V.lesson = V.lista = v => {
    const c = v.key ? null : C(v.id), l = c && all(c).find(x => x.l.id === v.lid).l
    const head = p => `<div class="bar">${btnIc('back', 'x', 'Fechar')}<div class="prog"><i style="width:${p}%"></i></div>${S.end ? '' : U.vidaTag()}${S.i > 0 && !S.end ? btnIc('lprev', 'back', 'Passo anterior') : ''}</div>`
    if (S.end && S.list) return listEnd(head)
    if (S.end?.ler) return `${head(100)}<div class="end">${figura('feliz', 'grande')}<h1>Teoria lida</h1>${disse(dita(S.quem, 'foi', S.id))}<p>Agora pratique o que você leu em <b>${line(l.title)}</b>. Em cada pergunta, o botão Rever a teoria mostra só a parte que ajuda a responder.</p><button class="cta" data-a="pratica" data-v="${l.id}">Ir para as perguntas</button><button class="ghost left" data-a="back">Voltar à trilha</button></div>`
    if (S.end) return `${head(100)}<div class="end"><div class="dupla">${figura(S.end.pass ? 'feliz' : 'pensa', 'grande')}<div class="dq" data-a="loja" role="button" aria-label="Abrir meu duelista" data-cena="${S.end.pass ? 'vitoria' : 'aceno'}"></div></div><h1>${S.end.title}</h1>${disse(dita(S.quem, S.end.pass ? 'foi' : 'falta', S.id + S.ok))}${ptsEnd()}<p>${S.end.text}</p>${S.end.cards ? `<p>${pl(S.end.cards, 'cartão entrou', 'cartões entraram')} no baralho “${esc(c.title)}”.</p>` : ''}${S.end.pass ? premioL(l) : ''}${querDesafio(l) ? '<button class="cta" data-a="toList">Fazer o desafio da medalha</button>' : ''}<button class="${querDesafio(l) ? 'ghost left' : 'cta'}" data-a="lnext">${S.end.pass && next(c) ? 'Próxima: ' + line(next(c, l.id).l.title) : 'Voltar à trilha'}</button>${S.end.pass && U.lendaDoCapitulo(l.id) >= 0 ? `<button class="ghost left" data-a="lenda" data-v="${U.lendaDoCapitulo(l.id)}">Jogar no lugar dele</button>` : ''}${S.end.pass && c.builtin && l.kind !== 'prova' ? `<button class="ghost left" data-a="compLic" data-v="${l.id}">Compartilhar esta lição</button>` : ''}${S.end.pass ? '<button class="ghost left" data-a="back">Voltar à trilha</button>' : '<button class="ghost left" data-a="lredo">Refazer agora</button>'}</div>`
    const s = S.steps[S.i], a = ans()
    if (s.k === 'text') return `${head(S.i / S.steps.length * 100)}<article class="face read"><h1>${line(s.title)}</h1>${s.diagram ? `<div id="dg"></div>${s.semVez ? '' : U.quemJoga(s.diagram)}` : ''}${ensina(figura(S.i ? S.i % 3 === 2 ? 'pensa' : 'ok' : 'feliz'), S.quem, S.i ? dita(S.quem, s.diagram ? 'tab' : 'ideia', S.id + S.i) : S.abre, `<div class="body">${rich(s.text)}</div>`)}</article><footer class="foot"><button class="cta wide" data-a="lgo">${s.vez ? 'Começar' : 'Continuar'}</button></footer>`
    if (s.k === 'ex') { const n = a.n ?? 0, last = n >= s.steps.length - 1; return `${head(S.i / S.steps.length * 100)}<article class="face read">${s.moves ? '' : `<p class="tag">${ic(I.pen, 18)} Passo a passo</p>`}<h1>${line(s.title)}</h1>${s.moves ? '<div id="dg"></div><p class="moves">' + '&nbsp;</p>' : ''}${s.moves && n ? `<div class="narra"><button class="busto" data-a="cutuca" aria-label="${esc(nomeDe(S.quem))}">${boneco(S.quem, { cab: 1 })}</button><div class="body">${rich(s.steps[n])}</div></div>` : ensina(figura(n ? 'ok' : 'pensa'), S.quem, S.i ? dita(S.quem, 'passo', S.id + S.i) : S.abre, `${s.moves && n ? '' : `<div class="body">${rich(s.ask)}</div>`}<ol class="steps">${s.steps.slice(0, n + 1).map((t, i) => s.moves && i < n ? '' : `<li class="${i === n ? 'new' : ''}"><i>${i + 1}</i><div>${rich(t)}</div></li>`).join('')}</ol>`)}</article><footer class="foot">${n > 0 && s.moves ? '<button class="ghost" data-a="lstep" data-v="-1">Voltar</button>' : ''}${s.moves && lances([s.moves[n]]).length > 3 ? '<button class="ghost" data-a="lrolo">Rever</button>' : ''}${last ? '' : s.moves ? '' : '<button class="ghost" data-a="lstep" data-v="99">Ver tudo</button>'}<button class="cta" data-a="${last ? 'lgo' : 'lstep'}" data-v="1">${last ? 'Continuar' : s.moves ? 'Próximo' : 'Próximo passo'}</button></footer>` }
    if (s.k === 'recap') return `${head(S.i / S.steps.length * 100)}<article class="face read"><h1>O que fica</h1>${ensina(figura('feliz'), S.quem, dita(S.quem, 'fica', S.id), `<ul class="recap">${s.items.map(t => `<li>${ic(I.check, 20)}<div>${rich(t)}</div></li>`).join('')}</ul>`)}${s.next ? `<div class="nextup"><b>A seguir: ${line(s.next.l.title)}</b><p>${rich(s.next.l.kind === 'prova' ? 'A prova junta tudo o que você viu nesta unidade.' : body(s.next.l)?.bridge || s.next.l.goal)}</p></div>` : ''}</article><footer class="foot"><button class="cta wide" data-a="lgo">${s.fimLer ? 'Terminei de ler' : 'Concluir lição'}</button></footer>`
    const q = s.q
    let mid = '', foot = ''
    if (TELA[q.type]) { mid = '<div id="wg"></div>'; foot = a.done ? `<button class="cta wide" data-a="lgo">Continuar</button>` : '<button class="ghost" data-a="lwgGive">Não sei</button>' } else
    if (q.type === 'endgame' || q.type === 'chess') { mid = '<div id="pl"></div>'; foot = a.done ? `<button class="cta wide" data-a="lgo">Continuar</button>` : `<button class="ghost" data-a="lskip">Pular</button>` }
    else if (q.type === 'choice') {
      mid = `${quadro(q)}<div class="opts">${a.order.map(i => `<button data-a="lpick" data-v="${i}" ${a.done ? 'disabled' : ''} class="${a.done ? (i === q.correct ? 'ok' : i === a.picked ? 'no' : '') : ''}">${rich(q.options[i])}${a.done && i === q.correct ? '<em>certa</em>' : a.done && i === a.picked ? '<em>sua resposta</em>' : ''}</button>`).join('')}</div>`
      foot = a.done ? `<button class="cta wide" data-a="lgo">Continuar</button>` : '<button class="ghost" data-a="lpick" data-v="-1">Não sei</button>'
    } else {
      mid = quadro(q) + (a.shown ? (a.given ? `<div class="given"><b>Você escreveu</b><p>${esc(a.given)}</p></div>` : '') : `<textarea id="lgiven" rows="4" placeholder="Escreva sua resposta" aria-label="Sua resposta" ${a.busy ? 'disabled' : ''}>${esc(a.given || '')}</textarea>`)
      foot = a.done ? `<button class="cta wide" data-a="lgo">Continuar</button>` : a.shown ? `<button class="ghost" data-a="lself" data-v="0">Errei</button><button class="cta" data-a="lself" data-v="1">Acertei</button>` : `<button class="ghost" data-a="lshow">Não sei</button><button class="cta" data-a="lcheck" ${a.busy ? 'disabled' : ''}>${a.busy ? 'Corrigindo…' : 'Conferir'}</button>`
    }
    const vd = a.verdict, solta = !TELA[q.type] && !['endgame', 'chess'].includes(q.type) && !temQuadro(q)
    const aviso = a.dito || (s.tag?.startsWith('Da') ? s.tag : (S.run || 0) >= 3 ? `${S.run} seguidas. Continue assim.` : dita(S.quem, 'perg', S.id + S.i))
    const palco = solta ? `<div class="mestre">${figura(a.done ? a.pt >= .5 ? 'feliz' : 'triste' : 'pensa')}${aviso ? `<p class="dito ${a.done ? a.pt >= 1 ? 'sim' : a.pt > 0 ? '' : 'nao' : ''}" ${a.done ? 'role="status"' : ''}>${line(aviso)}</p>` : ''}</div>` : ''
    return `${head(S.i / S.steps.length * 100)}${palco}<article class="face ${q.type === 'endgame' || q.type === 'chess' ? 'chess' : ''}">${!solta && s.tag && s.tag.startsWith('Da') ? `<p class="tag">${line(s.tag)}</p>` : ''}${S.list ? `<p class="tag count">Questão ${S.i + 1} de ${S.steps.length}</p>` : ''}${solta ? `<div class="q">${rich(q.front)}</div>` : `<div class="qProf"><button class="busto" data-a="quem" data-v="${S.quem}" aria-label="${esc(nomeDe(S.quem))}">${boneco(S.quem, { cab: 1, h: a.done ? a.pt >= .5 ? 'feliz' : 'triste' : 'ok' })}</button><div class="q">${rich(q.front)}</div></div>`}${mid}${rever(v)}${a.done || a.shown ? `<div class="a">${!solta && a.done && a.dito ? `<div class="mestre dentro">${figura(a.pt >= .5 ? 'feliz' : 'triste')}<p class="dito ${a.pt >= 1 ? 'sim' : a.pt > 0 ? '' : 'nao'}" role="status">${line(a.dito)}</p></div>` : ''}${vd ? `<div class="verdict ${vd.verdict}"><b>${{ certo: 'Certo', parcial: 'Quase', errado: 'Ainda não' }[vd.verdict]}${vd.nota != null && vd.verdict !== 'errado' ? `, ${Math.round(vd.nota * 100)}%` : ''}</b><p>${rich(vd.comment)}</p>${a.pt < .85 && a.done ? '<button class="mini" data-a="lconte">Discordo. Minha resposta está certa</button>' : ''}</div>` : ''}${q.back ? `<div class="body">${q.type === 'typed' ? '<b class="lab">Resposta modelo</b>' : ''}${rich(q.back)}</div>` : ''}</div>` : ''}</article><footer class="foot">${foot}</footer>`
  }
  after.lesson = after.lista = v => {
    const c = v.key ? null : C(v.id), l = c && all(c).find(x => x.l.id === v.lid).l
    if (c && S.id !== l.id) { build(c, l, temLeitura(l) && !lida(l)); return draw(true) }
    if (S.end) return
    const s = S.steps[S.i], a = ans(), i = S.i, me = S
    if (s.k === 'text' && s.diagram) tocaCasas($('.face .body'), comSetas(new Board($('#dg'), { fen: s.diagram, flip: !!s.flip, active: false }), s))
    if (s.k === 'q' && temQuadro(s.q)) tocaCasas($('.face'), montaQuadro(s.q, a.done))
    if (s.k === 'ex' && s.moves) { filme(s, a) }
    if (TELA[s.q?.type]) new TELA[s.q.type]($('#wg'), s.q, (pt, r) => { if (S !== me || S.i !== i || a.done) return; a.res = r; if (pt === 'pula') { a.done = true; if (s.q.type === 'jogue') a.pt = 1 } else settle(pt); draw() }, a.done ? a.res || {} : null)
    if (s.q?.type === 'chess') { new Line($('#pl'), s.q, pt => { if (S !== me || S.i !== i) return; settle(pt); setTimeout(() => on('lesson') && S === me && draw(), 350) }, { est: a.ch ??= {} }) }
    if (s.q?.type === 'endgame') {
      if (a.res) showEnd($('#pl'), s.q, a.res)
      else new Play($('#pl'), s.q, r => { if (S !== me || S.i !== i) return; a.res = r; settle(r.sug === 3 ? 1 : r.sug === 2 ? .5 : 0); setTimeout(() => on('lesson') && S === me && draw(), 350) })
    }
  }
  function settle(pt) {
    const a = ans(), q = S.steps[S.i].q
    if (a.done) return
    a.done = true; if (a.verdict && pt < .22) pt = 0; S.n++; S.ok += pt; P.hit(S.area, pt >= .5, 'q', 0, pt); if (pt < .5) { a.vida = 1; U.errou() }
    S.run = pt >= .85 ? (S.run || 0) + 1 : 0; a.pt = pt; a.dito = reage(S.quem, pt >= .85 ? 1 : pt, S.run); som(pt >= .85 ? 'certo' : pt > 0 ? 'meio' : 'errado', S.run)
    if (pt < .85) S.wrong.push(q)
  }
  function finish() {
    const v = top(), c = C(v.id)
    if (S.ler) { const { l } = all(c).find(x => x.l.id === v.lid); l.lida = true; delete l.pag; save(c); S.end = { ler: 1 }; som('fim'); return draw(true) }
    const { l, u } = all(c).find(x => x.l.id === v.lid), r = S.n ? S.ok / S.n : 1, exam = l.kind === 'prova', pass = !exam || r >= .7
    // Os cartões da lição entram uma vez; o que foi errado entra sempre que ainda não existir.
    let deck = db.decks.get(c.deckId)
    if (!deck) { deck = newDeck(c.title, c.color, c); c.deckId = deck.id }
    const kk = x => x.front.trim() + (x.fen || ''), have = new Set(cardsOf(deck.id).map(kk)), b = body(l)
    const vistos = new Set(S.steps.filter(x => x.q).map(x => kk(x.q)))
    const held = cardsOf(deck.id).filter(x => x.hold && x.lesson === l.id), now = Date.now()
    put('cards', held.map((x, i) => { const { hold, ...y } = x; return { ...y, createdAt: now + i, ...(vistos.has(kk(x)) ? { visto: now } : {}) } }))
    const list = [...(l.added ? [] : c.builtin ? lessonCards(l.id) : [...b.cards, ...b.practice]), ...S.wrong].filter(x => { const k = kk(x); if (have.has(k)) return false; have.add(k); return true })
    addCards(list.map(x => ({ ...x, front: x.front.trim(), deckId: deck.id, lesson: l.id, topic: `${u.title}::${l.title}` })))
    c.weak = [...(c.weak || []), ...S.wrong.filter(q => q.type !== 'endgame').map(q => text(q.front).slice(0, 200))].slice(-30)
    const mo = pass && P.moeda('li:' + l.id, P.MOEDA.licao) ? P.MOEDA.licao : 0
    P.feito(S.area, !pass || l.done ? 'refaz' : exam ? 'prova' : 'licao')
    if (pass && !l.done && c.builtin && c.units.every(u => u.lessons.every(x => x === l || x.done))) U.publica?.('curso', c.id.slice(2))
    l.added = true; l.best = Math.max(l.best ?? 0, r); if (pass) l.done = true
    save(c)
    // Terminar a lição libera o desafio, e só ele dá a medalha. A prova já é o desafio da unidade.
    const md = pass && exam ? Q.concede(Q.lessonKey(l.id), Q.nivel(r), r) : { level: 0 }
    S.end = { md, pts: P.total() - S.p0, mo, pass, cards: list.length + held.length, title: exam ? (pass ? 'Unidade concluída' : 'Falta pouco') : 'Lição concluída', text: S.n ? `Você fez ${Math.round(r * 100)}%.${pass ? '' : ' A prova pede 70%. Reveja os pontos que errou e tente de novo.'}${S.wrong.length ? ' O que você errou virou cartão para revisar.' : ''}` : '' }
    som(pass ? 'fim' : 'refazer'); draw(true); if (pass) confetti(exam || !next(c)); U.replan(); if (md.up) U.premia({ quem: S.quem, cor: COLORS[c.color] || COLORS[4], medalha: medalhaDe(S.quem, md.level), titulo: md.level > 1 ? 'Medalha de ouro' : 'Medalha de prata', sub: text(l.title), curso: text(c.title), nota: Math.round(r * 100), ouro: md.level > 1 }); else U.convite()
  }

  // ---------- desafio da medalha ----------
  FLOOD.lista = v => COLORS[v.color] || COLORS[4]
  U.openList = key => {
    const deAb = /^a:/i.test(key), lin = deAb && Q.source(key); if (deAb && !lin) return
    const lic = lin ? null : key.startsWith('l:') ? key.slice(2) : cardsOf(key.slice(2).split('|')[0]).filter(x => (x.topic || '') === key.split('|').slice(1).join('|')).find(x => x.hold)?.lesson
    // No curso às cegas, o desafio é o próprio treino: segue a mesma regra das lições.
    if (lic?.startsWith('b:cegas:')) { const c = C('c:cegas'), i = c.units.findIndex(u => u.lessons.some(l => l.id === lic)); if (!U.podeUnidade(c, i)) return U.barraUnidade(c) }
    if (lic && !U.antes(lic, () => U.openList(key), 'Primeiro a aula, depois o desafio')) return
    if (!U.podeTarefa()) return
    const src = Q.source(key); if (!src) return toast('Esta seção ainda não tem questões suficientes.', true)
    const L = Q.build(key); if (L.length < 3) return toast('Esta seção ainda não tem questões suficientes.', true)
    S = { id: key, quem: lin ? guiaAb(lin.a) : src.course ? mestre(src.course, src.unit, src.unit.lessons.find(l => l.id === lic)) : 'capi', list: src, steps: L.map(q => ({ k: 'q', q })), i: 0, ok: 0, n: 0, wrong: [], a: {}, t: Date.now(), area: lin ? 'Xadrez' : src.course ? U.areaOf(src.course) : U.areaDe(src.deckId), p0: P.total() }
    top().s === 'lista' ? (Object.assign(top(), { key, color: src.color }), draw(true)) : go('lista', { key, color: src.color })
  }
  function finishList() {
    const src = S.list, r = S.ok / S.steps.length, R = Q.record(src.key, r, S.steps.map(x => x.q)), deck = db.decks.get(src.deckId)
    let sent = 0
    if (R.first) P.feito(S.area, 'lista'); if (R.renew) P.feito(S.area, 'renova'); if (R.up) P.feito(S.area, 'ouro'); P.listaFeita(); U.replan()
    if (deck) {
      const mine = new Map(cardsOf(deck.id).map(x => [x.front.trim() + (x.fen || x.dia || ''), x])), add = []
      for (const q of S.wrong) {
        const k = q.front.trim() + (q.fen || q.dia || ''), h = mine.get(k)
        sent++
        if (!h) { add.push({ ...q, front: q.front.trim(), deckId: deck.id, topic: src.topic, ...(src.course ? { lesson: src.key.slice(2) } : {}) }); mine.set(k, q) }
        else if (h.hold) { const { hold, ...y } = h; put('cards', { ...y, createdAt: Date.now() }) }
        else if (h.fsrs?.state === 2) FS.answer(h, 1, FS.preview(h)[0], 0) // volta para reaprender
      }
      addCards(add)
    }
    S.end = { pts: P.total() - S.p0, r, ...R, sent }; if (!R.first && !R.up) som(R.renew ? 'medalha' : R.ok ? 'fim' : 'refazer', R.next.level > 1); draw(true); if (R.first || R.up) U.premia({ quem: S.quem, cor: COLORS[S.list.color] || COLORS[4], medalha: medalhaDe(S.quem, R.next.level), titulo: R.next.level > 1 ? 'Medalha de ouro' : 'Medalha de prata', sub: text(S.list.title), curso: S.list.course ? text(S.list.course.title) : S.list.sub || '', nota: Math.round(r * 100), ouro: R.next.level > 1 }); else if (R.renew) confetti(R.next.level > 1)
  }
  U.perguntaAtual = () => on('lesson') || on('lista') ? S.steps?.[S.i]?.q : null
  /** Teoria a um toque durante a lição e a lista. Na prova, só depois de responder. */
  const rever = v => { if (S.list && !ans().done) return ''; const c = v.key ? null : C(v.id), l = c && all(c).find(x => x.l.id === v.lid).l, lid = l ? l.id : S.list?.course ? S.id.slice(2) : ''; return U.temTeoria(lid) && l?.kind !== 'prova' ? `<button class="mini revt" data-a="revTeoria" data-v="${esc(lid)}">${ic(I.path, 18)} Rever a teoria</button>` : '' }
  const ptsEnd = () => S.end.pts > 0 ? `<p class="ptsend">+<span data-count="${S.end.pts}">${S.end.pts}</span> pontos${S.end.mo ? ` e ${S.end.mo} moedas` : ''}</p>` : ''
  const listEnd = head => {
    const e = S.end, m = e.next, days = m.due ? Math.max(1, Math.round((m.due - FS.dayStart()) / 864e5)) : 0
    return `${head(100)}<div class="end"><div class="podio">${figura(e.ok ? 'feliz' : 'pensa', 'grande')}${medalArt(e.ok ? m.level : 0, 'big ' + (e.first || e.up ? 'win' : ''))}</div><h1>${e.up && m.level > 1 ? 'Medalha de ouro' : e.first ? 'Medalha conquistada' : e.renew ? 'Medalha renovada' : e.ok ? 'Boa nota' : 'Ainda não'}</h1><p><b>${Math.round(e.r * 100)}%</b> em ${esc(text(S.list.title))}. ${e.ok ? (m.level < 2 ? 'Acerte todas e ela vira ouro.' : '') : S.list.prova ? 'A medalha pede 12 de 15.' : 'A medalha pede 8 de 10.'}</p>${ptsEnd()}
    <p>${e.sent ? `${pl(e.sent, 'questão que você errou vai', 'questões que você errou vão')} voltar nas revisões. ` : ''}${m.due && m.due > Date.now() ? `O desafio volta ${days === 1 ? 'amanhã' : `em ${days} dias`}, com outras perguntas.` : S.list.a && !e.ok ? 'As perguntas são sorteadas de novo a cada vez.' : ''}</p>
    <button class="cta" data-a="${e.ok ? 'lclose' : 'lagain'}">${e.ok ? 'Concluir' : 'Tentar de novo'}</button>${S.list.course && next(S.list.course, S.list.key.slice(2)) ? `<button class="ghost left" data-a="lfollow">Seguir para ${line(next(S.list.course, S.list.key.slice(2)).l.title)}</button>` : ''}${e.ok ? '<button class="ghost left" data-a="lagain">' + (S.list.prova ? 'Refazer a prova' : 'Fazer outro desafio') + '</button>' : '<button class="ghost left" data-a="lclose">Voltar</button>'}</div>`
  }

  U.dueRows = (L, n = 3) => L.slice(0, n).map(s => { const m = Q.status(s.key), d = db.decks.get(s.deckId); return `<button class="resume" style="--c:${COLORS[s.color] || COLORS[4]}" data-a="lista" data-v="${esc(s.key)}">${medalArt(m.level)}<span><b>${line(s.title)}</b><small>${m.level ? 'Renovar a medalha' : 'Tentar a medalha de novo'}, ${line(s.course?.title || d?.name || '')}</small></span></button>` }).join('') + (L.length > n ? `<p class="tip">E mais ${L.length - n} em Treinar.</p>` : '')

  // ---------- treino livre ----------
  let T = { pos: '' }
  V.trainer = () => `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Jogar uma posição</h2></div><main class="form">
    <section class="block"><label class="fld"><span>FEN, PGN ou só os lances</span><textarea data-t="pos" rows="3" placeholder="1. e4 e5 2. Nf3 Nc6">${esc(T.pos)}</textarea></label><button class="soft" data-a="tPos">Jogar a partir daqui</button><p class="tip">A engine avalia cada lance. A força dela se muda em Ajustes.</p></section></main>`
  V.play = v => {
    const ex = v.list[v.i], r = v.res
    return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<div class="prog"><i style="width:${(v.i + (r ? 1 : 0)) / v.list.length * 100}%"></i></div></div>
    <article class="face chess"><div class="q">${rich(ex.front)}</div><div id="pl"></div>${r ? `<div class="a">${ex.back ? `<div class="body">${rich(ex.back)}</div>` : ''}${v.saved || ex.ref || ex.goal === 'free' ? '' : `<button class="mini" data-a="pSave">${ic(I.plus, 18)} Guardar como cartão</button>`}</div>` : ''}</article>
    <footer class="foot">${r ? `<button class="ghost" data-a="pAgain">Jogar de novo</button><button class="cta" data-a="pNext">${v.i + 1 < v.list.length ? 'Próxima' : 'Concluir'}</button>` : v.list.length > 1 ? `<button class="ghost" data-a="pNext">Pular</button>` : ''}</footer>`
  }
  after.play = v => { if (v.res) showEnd($('#pl'), v.list[v.i], v.res); else { const i = v.i; new Play($('#pl'), v.list[i], r => { if (top() === v && v.i === i) { v.res = r; if (v.list[i].goal !== 'free') { P.hit('Xadrez', r.sug === 3, 'treino'); som(r.sug === 3 ? 'certo' : r.sug === 2 ? 'meio' : 'errado', 1) } setTimeout(() => top() === v && draw(), 350) } }) } }

  const afterLeave = () => { tab('learn'); toast('Você saiu do curso') }
  // ---------- ações ----------
  Object.assign(A, {
    medalhaL: lid => {
      const c = C(top().id), { l } = all(c).find(x => x.l.id === lid), k = Q.lessonKey(lid), m = Q.status(k), prova = l.kind === 'prova', ls = !prova && l.done
      sheet(`<div class="ganhou">${medalArt(m.level, 'grandeM')}<h2>${line(l.title)}</h2><p>${m.level > 1 ? 'Você tem o ouro.' : m.level ? 'Você tem a prata. Acerte todas e ela vira ouro.' : prova ? 'Acerte 80% da prova para a prata, ou tudo para o ouro.' : `O desafio tem 10 perguntas sobre esta lição, sorteadas a cada vez. Com 8 certas, a prata. Com 10, o ouro.${l.done ? '' : ' Ele abre quando você termina a lição.'}`}${m.best ? ` Sua melhor nota é ${Math.round(m.best * 100)}%.` : ''}</p></div><button class="cta wide" data-a="${ls ? 'lista' : 'lesson'}" data-v="${ls ? esc(k) : lid}">${ls ? (m.due && m.level ? 'Renovar a medalha' : 'Fazer o desafio') : prova ? (l.done ? 'Refazer a prova' : 'Ir para a prova') : 'Fazer a lição'}</button>${ls ? `<button class="soft wide" data-a="lesson" data-v="${lid}">Refazer a lição</button>` : ''}<button class="ghost" data-a="closeSheet">Fechar</button>`)
    },
    course: id => go('course', { id }), catalog: () => tab('learn'),
    joinC: id => { if (joined(C(id))) return U.askLeave(id); if (!U.podeCurso()) return; U.join(id); draw(); toast(`Você entrou em ${text(C(id).title)}`) },
    joinGo: id => { if (!U.podeCurso()) return; U.join(id); draw(true) },
    joinD: k => { const s = SEED.find(x => x.key === k); let d = seedOf(s); if (d && shown(d)) { put('decks', { ...d, off: true }); draw(); return toast('Baralho guardado no catálogo') } if (!d) { d = { id: 's:' + k, name: s.name, color: s.color, createdAt: Date.now(), area: s.area, sub: s.sub, seed: true }; put('decks', d); U.joinAdd(seedCards(s, d.id)) } else { const { off, ...x } = d; put('decks', x) } draw(); toast(`${s.name} está nos seus baralhos`) },
    leaveKeep: id => { U.leave(id); closeSheet(); afterLeave() }, leaveWipe: id => { U.leave(id, true); closeSheet(); afterLeave() }, cLeave: () => U.askLeave(top().id), trainer: () => go('trainer'),
    /** Abre a parada de teoria. Ler não gasta erros nem o limite do dia. */
    ler: lid => { const v = top(), c = C(v.id); if (!joined(c)) return toast('Entre no curso para abrir as lições.'); if (!U.licaoLivre?.(lid) && !U.podeUnidade(c, c.units.findIndex(u => u.lessons.some(l => l.id === lid)))) return U.barraUnidade(c); setCfg({ lastCourse: c.id }); const { l } = all(c).find(x => x.l.id === lid); build(c, l, 1); go('lesson', { id: v.id, lid }) },
    pratica: lid => { if (on('lesson')) back(); A.lesson(lid, null, 1) },
    lesson: (lid, el, direto) => { const v = top(), c = C(v.id); if (!joined(c)) return toast('Entre no curso para abrir as lições.'); if (!U.licaoLivre?.(lid) && !U.podeUnidade(c, c.units.findIndex(u => u.lessons.some(l => l.id === lid)))) return U.barraUnidade(c); { const x = all(c).find(x => x.l.id === lid); if (x && direto !== 1 && body(x.l) && temLeitura(x.l) && !lida(x.l)) return A.ler(lid) } if (!U.podeTarefa()) return; setCfg({ lastCourse: c.id }); const { l, u } = all(c).find(x => x.l.id === lid), falta = l.kind === 'prova' && u.lessons.find(x => x.kind !== 'prova' && !x.done); if (falta && !U.antes(falta.id, () => A.lesson(lid), 'A prova vem depois das aulas')) return; S = parada?.id === lid ? parada : {}; parada = null; if (body(l) && !S.id) build(c, l); go('lesson', { id: v.id, lid }) },
    lgo: () => { if (!S.ler && S.i < S.steps.length - 1 && !U.temVida()) { parada = S; return } if (++S.i >= S.steps.length) return (S.list ? finishList : finish)(); if (S.ler) { const c = C(top().id), { l } = all(c).find(x => x.l.id === S.id); if (!l.lida && S.i > (l.pag || 0)) { l.pag = S.i; save(c) } } draw(true) },
    lrolo: () => { const a = ans(); a.rolou = null; filme(S.steps[S.i], a) },
    lstep: v => { const a = ans(), n = S.steps[S.i].steps.length - 1; a.n = Math.max(0, Math.min(n, (a.n ?? 0) + +v)); if (+v < 0) a.rolou = a.n; draw(); if (!S.steps[S.i].moves) requestAnimationFrame(() => $('.steps .new')?.scrollIntoView({ block: 'center', behavior: 'smooth' })) },
    lista: k => U.openList(k), toList: () => { const v = top(); U.openList(Q.lessonKey(v.lid)) }, lagain: () => U.openList(S.list.key), lclose: () => { back(); if (top().s === 'lesson') back() },
    lfollow: () => { const c = S.list.course, n = next(C(c.id), S.list.key.slice(2)); A.lclose(); if (top().s !== 'course' || top().id !== c.id) go('course', { id: c.id }); A.lesson(n.l.id) },
    cutuca: (v, el) => { const b = el?.querySelector('.bon'); if (!b) return; som('cutuca', b.outerHTML.length); b.classList.remove('pula'); void b.getBoundingClientRect(); b.classList.add('pula'); setTimeout(() => b.classList.remove('pula'), 750) },
    quem: k => { if (!QUEM[k]) return; const [n, d, t] = QUEM[k]; som('cutuca', n.length); sheet(`<div class="quem">${boneco(k, { h: 'feliz' })}<h2>${esc(n)}</h2><p class="tip">${esc(d)}</p><p>${esc(t)}</p></div><button class="cta wide" data-a="closeSheet">Fechar</button>`) },
    lprev: () => { S.i--; draw(true) },
    lwgGive: () => { ans().res = {}; settle(0); draw() },
    lskip: () => { settle(0); A.lgo() },
    lpick: v => { ans().picked = +v; settle(+v === S.steps[S.i].q.correct ? 1 : 0); draw() },
    lshow: () => { const a = ans(); a.given = $('#lgiven').value.trim(); a.shown = true; settle(0); draw() },
    lconte: () => { const a = ans(), q = S.steps[S.i].q; if (a.vida) { a.vida = 0; U.devolveVida() } S.ok += 1 - a.pt; a.pt = 1; S.wrong = S.wrong.filter(x => x !== q); a.verdict = { verdict: 'certo', comment: 'Combinado, contei como certa.' }; a.dito = ''; draw() },
    lself: v => { settle(+v); draw() },
    lcheck: () => {
      const a = ans(), q = S.steps[S.i].q;  a.given = $('#lgiven').value.trim()
      if (!a.given) return toast('Escreva algo ou toque em Não sei.', true)
      if (same(a.given, q.back)) a.verdict = { verdict: 'certo', comment: 'Igual à resposta modelo.' }
      a.verdict ??= corrige(text(q.front), q.back, a.given)
      a.shown = true; if (a.verdict) settle(a.verdict.nota ?? { certo: 1, parcial: .5, errado: 0 }[a.verdict.verdict]); if (on('lesson')) draw()
    },
    lnext: () => { const v = top(), c = C(v.id), n = S.end.pass && next(c, v.lid); back(); if (n) A.lesson(n.l.id) },
    lredo: () => { const v = top(), c = C(v.id); build(c, all(c).find(x => x.l.id === v.lid).l, S.ler); draw(true) },
    cMenu: () => sheet(`<h2>${line(C(top().id).title)}</h2>${U.catFields({ area: U.areaOf(C(top().id)), sub: U.subOf(C(top().id)) })}<button class="cta wide" data-a="cMove">Salvar categoria</button><button class="soft" data-a="cResetAsk">Zerar e recomeçar</button>${C(top().id).builtin ? '<button class="soft" data-a="cLeave">Sair do curso</button>' : '<button class="danger" data-a="cAsk">Apagar curso</button>'}`),
    cMove: () => { const c = C(top().id), k = U.catValue(); put('courses', { ...c, ...k }); const d = db.decks.get(c.deckId); if (d) put('decks', { ...d, ...k }); closeSheet(); draw(); toast('Categoria salva') },
    cResetAsk: () => sheet(`<h2>Zerar o curso?</h2><p>As lições, notas e medalhas voltam ao começo, e os cartões do curso saem da agenda. Não dá para desfazer.</p><button class="danger solid" data-a="cReset">Zerar curso</button><button class="ghost" data-a="closeSheet">Cancelar</button>`),
    cReset: () => { reset(top().id); closeSheet(); draw(true); toast('Curso zerado') },
    cAsk: () => sheet(`<h2>Apagar este curso?</h2><p>As lições e o progresso somem. O baralho com os cartões continua.</p><button class="danger solid" data-a="cDrop">Apagar curso</button><button class="ghost" data-a="closeSheet">Cancelar</button>`),
    cDrop: () => { const c = C(top().id); del('lessons', all(c).map(x => x.l.id)); del('courses', c.id); closeSheet(); tab('learn'); toast('Curso apagado') },
    tBank: v => { const [k, g] = v.split(':'), lic = { kpk: '0:0', freeze: '1:0', escape: '1:2', pawns: '2:0', mate: '3:0', rook: '3:1', queen: '3:3', bn: '4:1' }[k]; if (lic && !U.antes((k === 'bn' ? 'b:fin6:' : 'b:finais:') + lic, () => A.tBank(v), 'Quer ver a teoria deste final?')) return; const n = (cfg.bankAt?.[v] || 0); setCfg({ bankAt: { ...cfg.bankAt, [v]: n + 5 } }); go('play', { list: k === 'bn' ? [...posicoes('bca', g, 1, n), ...posicoes('bcw', g, 2, n), ...posicoes('bcc', g, 2, n)] : fromBank(k, g, 5, n), i: 0 }) },
    tPos: () => { try { const fen = readPos(T.pos); go('play', { list: [{ type: 'endgame', front: 'Jogo livre', fen, side: fen.split(' ')[1], goal: 'free' }], i: 0 }) } catch (e) { fail(e) } },
    pNext: () => { const v = top(); if (v.i + 1 >= v.list.length) return back(); Object.assign(v, { i: v.i + 1, res: null, saved: false }); draw(true) },
    pAgain: () => { Object.assign(top(), { res: null }); draw(true) },
    pSave: () => { const v = top(); const d = [...db.decks.values()].find(x => x.name === 'Xadrez: posições') || newDeck('Xadrez: posições', 4, { area: 'Xadrez', sub: 'Posições' }); addCards([{ ...v.list[v.i], deckId: d.id }]); v.saved = true; draw(); toast('Cartão guardado em Xadrez: posições') },
  })
  document.addEventListener('input', e => { const d = e.target.dataset; if (d.t) T[d.t] = e.target.value; else if (e.target.id === 'lgiven') ans().given = e.target.value })
}
