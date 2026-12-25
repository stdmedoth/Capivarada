// Telas organizadas por área e subárea: início, área, baralho por assunto; e a migração dos dados antigos.
import { boneco } from './elenco.js'
import * as P0 from './pontos.js'
import { N, db, cfg, put, setCfg, cardsOf, myCourses, myDecks, joined, shown } from './store.js'
import * as S from './sched.js'
import { esc, line, text } from './render.js'
import { guess, DEF, subArt } from './areas.js'
import { art, ART } from './art.js'
import { SEED } from './seed.js'
const TOPICS = ['Com as brancas', 'Com as pretas']
import { COURSES, BODIES } from './content.js'
import { medalArt } from './art.js'
import * as Q from './lista.js'

const norm = s => String(s || '').trim()
export const areaOf = x => norm(x.area) || 'Outros', subOf = x => norm(x.sub) || 'Geral'
export const splitTopic = t => { const p = norm(t).split('::').map(s => s.trim()).filter(Boolean); return p.length > 1 ? [p[0], p.slice(1).join(' › ')] : ['', p[0] || ''] }
export function meta(area) {
  const m = cfg.areas?.[area] || {}, d = DEF[area] || [[...area].reduce((a, c) => a + c.charCodeAt(0), 0) % 8, 'book']
  return { color: m.color ?? d[0], art: m.art ?? d[1] }
}

/** Uma vez só: dá área, subárea e assunto ao que foi criado nas versões anteriores. */
export function migrate(addCards) {
  if (cfg.schema >= 2) return
  const same = (a, b) => norm(a).replace(/\s+/g, ' ') === norm(b).replace(/\s+/g, ' ')
  for (const s of SEED) {
    const d = [...db.decks.values()].find(x => x.name === s.name && !x.area)
    if (!d) continue
    put('decks', { ...d, area: s.area, sub: s.sub })
    const have = cardsOf(d.id)
    put('cards', have.filter(c => !c.topic).flatMap(c => { const m = s.cards.find(x => same(x.front, c.front)); return m ? [{ ...c, topic: m.topic }] : [] }))
    if (d.seed) addCards(s.cards.filter(x => !have.some(c => same(c.front, x.front))).map(x => ({ ...x, deckId: d.id, seed: true })))
  }
  for (const c of db.courses.values()) {
    if (!c.area) { const def = COURSES.find(([k]) => c.id === 'c:' + k || (c.builtin && c.title === COURSES.find(([q]) => q === k)[1].title))?.[1]; put('courses', { ...c, ...(def ? { area: def.area, sub: def.sub } : guess(c.title, c.desc)) }) }
    const d = db.decks.get(c.deckId); if (!d) continue
    const now = db.courses.get(c.id), where = new Map()
    if (!d.area) put('decks', { ...d, area: now.area, sub: now.sub })
    for (const u of c.units) for (const l of u.lessons) { const b = db.lessons.get(l.id)?.body || BODIES.get(l.id); if (b) for (const x of [...b.cards, ...b.practice, ...b.quiz, ...b.sections.map(q => q.check).filter(Boolean)]) where.set(norm(x.front) + (x.fen || ''), `${u.title}::${l.title}`) }
    put('cards', cardsOf(d.id).filter(k => !k.topic).flatMap(k => { const t = where.get(norm(k.front) + (k.fen || '')) || (k.paper ? 'Exercícios de papel::Números sorteados' : ''); return t ? [{ ...k, topic: t }] : [] }))
  }
  put('decks', [...db.decks.values()].filter(d => !d.area).map(d => ({ ...d, ...guess(d.name) })))
  setCfg({ schema: 2 })
}

export function org(U) {
  const { V, A, FLOOD, $, ic, I, btnIc, go, tab, top, draw, toast, fail, sheet, closeSheet, seg, pl, COLORS, TYPES, start, colorRow } = U, courseInfo = c => U.courseInfo(c)
  const DS = myDecks, CS = myCourses, hue = a => COLORS[meta(a).color]
  const uniq = L => [...new Set(L)], order = a => ({ Xadrez: 1, Outros: 9 })[a] ?? 5
  const areas = L => uniq(L.map(areaOf)).sort((a, b) => order(a) - order(b) || a.localeCompare(b, 'pt'))
  const subs = L => uniq(L.map(subOf)).sort((a, b) => (a === 'Geral') - (b === 'Geral') || a.localeCompare(b, 'pt'))
  const allAreas = () => uniq([...areas([...DS(), ...CS()]), 'Xadrez'])
  const subsOf = a => uniq([...subs([...DS(), ...CS()].filter(x => areaOf(x) === a)), ...(a === 'Xadrez' ? ['Aberturas', 'Tática', 'Finais'] : [])])
  U.allAreas = allAreas; U.subsOf = subsOf
  const name = d => esc(d.name.split('::').at(-1))

  /** Pilha de áreas, usada no início (baralhos) e em Cursos. */
  U.areaStack = kind => {
    const L = kind === 'deck' ? DS() : CS(), t = kind === 'deck' ? S.today(null, true) : null
    return `<section class="stack">${areas(L).map(a => {
      const mine = L.filter(x => areaOf(x) === a), n = t ? mine.reduce((s, d) => s + t[d.id].n, 0) : 0, p = t ? null : mine.reduce((s, c) => s + courseInfo(c).pct, 0) / mine.length
      return `<button class="tabcard area" style="--c:${hue(a)}" data-a="area" data-v="${kind}|${esc(a)}"><span class="nm">${esc(a)}</span><span class="mt">${esc(subs(mine).filter(s => s !== 'Geral').join(', ')) || pl(mine.length, kind === 'deck' ? 'baralho' : 'curso', kind === 'deck' ? 'baralhos' : 'cursos')}</span>
      <span class="due">${t ? (n ? `<b>${n}</b> para hoje` : mine.every(d => ![...db.cards.values()].some(c => c.deckId === d.id && !c.hold)) ? 'Comece pela aula' : 'Em dia') : `<b>${Math.round(p * 100)}%</b> em ${pl(mine.length, 'curso', 'cursos')}`}</span>${art(meta(a).art)}</button>` }).join('')}</section>`
  }
  // ---------- área ----------
  FLOOD.area = v => hue(v.area)
  V.area = v => {
    const D = DS().filter(d => areaOf(d) === v.area), C = CS().filter(c => areaOf(c) === v.area), deck = v.kind === 'deck', L = deck ? D : C, t = S.today(), tc = S.today(null, D.length > 1), n = D.reduce((s, d) => s + tc[d.id].n, 0)
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<span></span>${btnIc('editArea', 'pen', 'Editar categoria')}</div>
    <header class="dk withart"><h1>${esc(v.area)}</h1><p class="sub">${pl(D.length, 'baralho', 'baralhos')} e ${pl(C.length, 'curso', 'cursos')}</p>${deck && n ? `<button class="cta" data-a="studyArea">Estudar ${pl(n, 'cartão', 'cartões')}</button>` : ''}${art(meta(v.area).art, 'big')}</header>
    <section class="paper">${seg('areaKind', [['deck', 'Baralhos'], ['course', 'Cursos']], v.kind)}
    ${!L.length ? `<p class="empty">${deck ? 'Nenhum baralho nesta área ainda.' : 'Você ainda não entrou em nenhum curso daqui.'}</p>` : subs(L).map(s => `<section class="sub"><h2>${art(subArt(s, v.area), 'mn')}${esc(s)}</h2>${L.filter(x => subOf(x) === s).sort((a, b) => deck ? t[b.id].n - t[a.id].n || a.createdAt - b.createdAt : b.createdAt - a.createdAt).map(x => {
      if (!deck) { const i = courseInfo(x); return `<button class="drow" data-a="course" data-v="${x.id}"><i style="--c:${COLORS[x.color]};--p:${i.pct}" class="ring"></i><span><b>${line(x.title)}</b><small>${i.next ? 'A seguir: ' + line(i.next.l.title) : 'Concluído'}${i.medals ? `. ${pl(i.medals, 'medalha', 'medalhas')}` : ''}</small></span><em>${Math.round(i.pct * 100)}%</em></button>` }
      const cs = cardsOf(x.id), k = uniq(cs.map(c => norm(c.topic)).filter(Boolean)).length
      return `<button class="drow" data-a="deck" data-v="${x.id}"><i style="--c:${COLORS[x.color]}"></i><span><b>${name(x)}</b><small>${pl(cs.length, 'cartão', 'cartões')}${k ? ` em ${pl(k, 'assunto', 'assuntos')}` : ''}</small></span><em>${t[x.id].n || ''}</em></button>` }).join('')}</section>`).join('')}
    ${deck ? '' : `<button class="line" data-a="catalog" data-v="${esc(v.area)}">${ic(I.plus)} Entrar em outro curso</button>`}${deck ? `<button class="line" data-a="${deck ? 'newDeck' : 'newCourse'}">${ic(I.plus)} ${deck ? 'Novo baralho' : 'Novo curso'} em ${esc(v.area)}</button>` : ''}</section>`
  }

  // ---------- baralho por assunto ----------
  const item = c => `<button class="item" data-a="editCard" data-v="${c.id}"><span><span>${line(c.front) || '(sem texto)'}</span></span><small>${TYPES[c.type]}${c.type === 'cloze' ? ' ' + c.ord : ''}, ${c.hold ? 'espera a lição' : c.fsrs.state === 0 ? 'novo' : new Date(c.fsrs.due) <= Date.now() ? 'para agora' : 'volta em ' + S.span(c.fsrs.due)}</small></button>`
  const some = (L, v, key) => { const max = v.max?.[key] || 40; return L.slice(0, max).map(item).join('') + (L.length > max ? `<button class="line" data-a="more" data-v="${esc(key)}">Mostrar mais ${Math.min(60, L.length - max)}</button>` : '') }
  const firm = L => L.filter(c => c.fsrs.state === 2).length / Math.max(1, L.length)
  /** Lista do assunto: a da lição, quando o assunto vem de um curso. */
  const listKey = (deckId, k, L) => { const l = L.find(c => c.lesson)?.lesson; return l ? Q.lessonKey(l) : Q.topicKey(deckId, k) }
  U.list = v => {
    const q = (v.q || '').toLowerCase(), all = cardsOf(v.id).sort((a, b) => a.createdAt - b.createdAt)
    if (q) { const L = all.filter(c => (text(c.front) + ' ' + text(c.back) + ' ' + norm(c.topic)).toLowerCase().includes(q)); return L.length ? some(L, v, 'q') : '<p class="empty">Nenhum cartão com esse texto.</p>' }
    if (!all.length) return '<p class="empty">Este baralho está vazio. Adicione o primeiro cartão.</p>'
    const by = new Map(); for (const c of all) { const k = norm(c.topic); by.has(k) ? by.get(k).push(c) : by.set(k, [c]) }
    const loose = by.get('') || [], ai = ''
    if (by.size === 1 && loose.length) return ai + some(loose, v, '')
    const groups = new Map(); for (const [k, L] of by) if (k) { const [g, s] = splitTopic(k); if (!groups.has(g)) groups.set(g, []); groups.get(g).push([k, s, L]) }
    if (loose.length) groups.set('Sem assunto', [['', 'Sem assunto', loose]])
    const due = k => S.today(c => c.deckId === v.id && norm(c.topic) === k, false, true)[v.id]?.n || 0
    const rank = T => { const i = TOPICS.indexOf(T[0][0]); return i < 0 ? 999 : i }, R = [...groups].map(([g, T]) => [g, T.sort((a, b) => rank([a]) - rank([b]))]).sort((a, b) => (a[0] === 'Sem assunto') - (b[0] === 'Sem assunto') || rank(a[1]) - rank(b[1]))
    return R.map(([g, T]) => `<section class="sub">${g && g !== 'Sem assunto' ? `<h2>${esc(g)}</h2>` : ''}${T.map(([k, s, L]) => { const open = v.open?.has(k), n = due(k), held = L.filter(c => c.hold).length, lk = k && listKey(v.id, k, L), m = lk ? Q.status(lk) : null; return `<div class="topic ${open ? 'open' : ''}"><button class="trow" data-a="topic" data-v="${esc(k)}" aria-expanded="${!!open}"><span><b>${line(s)}</b><small>${pl(L.length, 'cartão', 'cartões')}${held === L.length ? ', esperando a lição' : ''}</small><u><i style="width:${firm(L) * 100}%"></i></u></span><em>${n || ''}</em>${m?.level ? medalArt(m.level, 'mn' + (m.due ? ' fade' : '')) : ''}${ic('<path d="M9 6l6 6-6 6"/>', 20)}</button>
      ${open ? `<div class="tbody">${lk && held < L.length && Q.canList(lk) ? `<button class="listbtn" data-a="lista" data-v="${esc(lk)}">${medalArt(m.level)}<span><b>Desafio da medalha</b><small>${m.due ? (m.level ? 'Hora de renovar a medalha' : 'Hora de tentar de novo') : m.tries ? `Melhor nota: ${Math.round(m.best * 100)}%` : 'Acerte 80% e ganhe a medalha'}</small></span></button>` : ''}<div class="row two">${held ? `<button class="soft" data-a="aulaDe" data-v="${esc(L.find(c => c.hold).lesson || '')}">Estudar a lição</button><button class="soft" data-a="unhold" data-v="${esc(k)}">Já sei: pôr na agenda</button>` : ''}${n ? `<button class="soft" data-a="studyTopic" data-v="${esc(k)}">Estudar ${n}</button>` : ''}${held < L.length ? `<button class="soft" data-a="cramTopic" data-v="${esc(k)}">Praticar</button>` : ''}<button class="soft" data-a="addIn" data-v="${esc(k)}">${ic(I.plus, 18)} Cartão</button></div>${some(L, v, k)}</div>` : ''}</div>` }).join('')}${g === 'Sem assunto' ? ai : ''}</section>`).join('')
  }
  V.deck = v => {
    const d = db.decks.get(v.id), o = S.today(null, false, true)[v.id], all = cardsOf(v.id)
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<span></span>${btnIc('editDeck', 'pen', 'Editar baralho', `data-v="${d.id}"`)}</div>
    <header class="dk withart"><button class="crumb" data-a="area" data-v="deck|${esc(areaOf(d))}">${esc(areaOf(d))} › ${esc(subOf(d))}</button><h1>${name(d)}</h1>
      <dl><div><dt>Novos</dt><dd>${o.fresh.length}</dd></div><div><dt>Aprendendo</dt><dd>${o.learn.length}</dd></div><div><dt>Revisar</dt><dd>${o.review.length}</dd></div></dl>
      ${o.n ? `<button class="cta" data-a="study" data-v="${d.id}">Estudar ${pl(o.n, 'cartão', 'cartões')}</button>` : all.length ? `<p class="sub">${o.held === all.length ? 'Primeiro a aula: os cartões entram na agenda conforme você termina as lições.' : 'Nada marcado para agora.'}</p>${o.held === all.length && all[0].lesson ? `<button class="cta" data-a="aulaDe" data-v="${esc(all[0].lesson)}">Ir para a primeira aula</button>` : ''}` : ''}${o.held && o.held < all.length ? `<p class="sub">Mais ${o.held} esperam as próximas lições.</p>` : ''}
      ${all.length > (o.held || 0) ? `<button class="ghost" data-a="cram" data-v="${d.id}">Praticar sem mexer na agenda</button>` : ''}${art(subArt(subOf(d), areaOf(d)), 'big')}</header>
    <section class="paper"><div class="row two"><button class="soft" data-a="addCard" data-v="${d.id}">${ic(I.plus, 20)} Cartão</button></div>
      ${all.length > 5 ? `<input type="search" id="q" placeholder="Buscar em ${pl(all.length, 'cartão', 'cartões')}" value="${esc(v.q || '')}" aria-label="Buscar cartões">` : ''}<div id="list">${U.list(v)}</div></section>`
  }

  // ---------- escolher categoria ----------
  /** Campos de área e subárea com sugestões tocáveis; X guarda {area, sub}. */
  let X = {}
  const chips = (key, L, cur) => `<div class="scroll"><div class="seg">${L.map(a => `<button type="button" data-a="pickCat" data-v="${key}|${esc(a)}" aria-pressed="${a === cur}">${esc(a)}</button>`).join('')}</div></div>`
  U.areaOf = areaOf; U.subOf = subOf; U.courseArt = c => art(subArt(subOf(c), areaOf(c)), 'big')
  U.catValue = () => ({ area: norm(X.area) || 'Outros', sub: norm(X.sub) || 'Geral' })
  U.catFields = o => { X = o; return `<div id="cats">${catBody()}</div>` }
  const catBody = () => `<label class="fld"><span>Área</span><input data-cat="area" value="${esc(X.area)}" placeholder="Xadrez"></label>${chips('area', allAreas(), X.area)}<label class="fld"><span>Subárea</span><input data-cat="sub" value="${esc(X.sub)}" placeholder="Finais"></label>${chips('sub', subsOf(X.area), X.sub)}`
  document.addEventListener('input', e => { const k = e.target.dataset.cat; if (k) X[k] = e.target.value })

  let Y = {}
  Object.assign(A, {
    area: v => { const [kind, ...a] = v.split('|'); go('area', { area: a.join('|'), kind }) },
    areaKind: v => { top().kind = v; draw() },
    studyArea: () => start(DS().filter(d => areaOf(d) === top().area).map(d => d.id)),
    pickCat: v => { const [k, ...a] = v.split('|'); X[k] = a.join('|'); if (k === 'area') X.sub = subsOf(X.area)[0] || 'Geral'; $('#cats').innerHTML = catBody() },
    topic: k => { const v = top(); v.open ??= new Set(); v.open.has(k) ? v.open.delete(k) : v.open.add(k); $('#list').innerHTML = U.list(v) },
    more: k => { const v = top(); v.max ??= {}; v.max[k] = (v.max[k] || 40) + 60; $('#list').innerHTML = U.list(v) },
    studyTopic: k => start([top().id], false, c => norm(c.topic) === k), cramTopic: k => start([top().id], true, c => norm(c.topic) === k),
    unhold: k => { const v = top(), now = Date.now(); put('cards', cardsOf(v.id).filter(c => c.hold && norm(c.topic) === k).map((c, i) => { const { hold, ...y } = c; return { ...y, createdAt: now + i } })); draw(); toast('Cartões na agenda') },
    editArea: () => { const a = top().area, m = meta(a); Y = { old: a, ...m }; areaSheet(a) },
    artPick: k => { Y.art = k; Y.name = $('#an').value; Y.color = +($('.colors [aria-checked=true]')?.dataset.v ?? Y.color); areaSheet(Y.name) },
    saveArea: () => {
      const n = $('#an').value.trim(); if (!n) return toast('Dê um nome à área.', true)
      const color = +($('.colors [aria-checked=true]')?.dataset.v ?? Y.color)
      put('decks', [...db.decks.values()].filter(d => areaOf(d) === Y.old).map(d => ({ ...d, area: n }))); put('courses', [...db.courses.values()].filter(c => areaOf(c) === Y.old).map(c => ({ ...c, area: n })))
      setCfg({ areas: { ...cfg.areas, [n]: { color, art: Y.art } } }); top().area = n; closeSheet(); draw()
    },
  })
  const areaSheet = n => sheet(`<h2>Editar área</h2><label class="fld"><span>Nome</span><input id="an" value="${esc(n)}"></label>${colorRow(Y.color)}<div class="arts">${Object.keys(ART).map(k => `<button data-a="artPick" data-v="${k}" aria-pressed="${k === Y.art}" aria-label="Ilustração ${k}">${art(k)}</button>`).join('')}</div><button class="cta wide" data-a="saveArea">Salvar</button>`)
}
