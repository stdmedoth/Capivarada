// Desafios da medalha: 10 perguntas sorteadas sobre uma lição, uma linha de abertura ou um assunto de baralho.
// É o único jeito de ganhar medalha. As fontes de cada lição estão em banca/.
import { db, put, cardsOf, joined, shown } from './store.js'
import * as S from './sched.js'
import { text } from './render.js'
import { BODIES } from './content.js'
import { BANK, fromBank } from './bank.js'
import { lessonCards } from './native.js'
import { fontes, desafioLinha, provaAbertura } from './banca/index.js'
import { ab, nomeLinha, todasL } from './aber/catalogo.js'

export const PASS = .8, GOLD = .95
const GAP = [3, 10, 30, 90, 180]
const mix = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])
const kid = x => text(x.front).slice(0, 120) + (x.perg || '') + (x.lances?.join(' ') || x.fen || x.dia || '') + (x.options ? '|' + text(x.options[x.correct || 0]).slice(0, 60) : '')
const OBJ = ['choice', 'endgame', 'chess', 'estrela', 'lance', 'casa', 'cego', 'lcego']
const THEME = { '0:0': 'kpk', '0:1': 'kpk', '0:2': 'kpk', '1:0': 'freeze', '1:1': 'freeze', '1:2': 'escape', '2:0': 'pawns', '2:1': 'pawns', '3:0': 'mate', '3:1': 'rook', '3:2': 'rook', '3:3': 'queen' }

/** "Quem ganha?": uma posição do banco, já julgada pela engine. */
function judge(theme) {
  const R = Object.keys(BANK[theme]).filter(k => BANK[theme][k]?.length), k = R[Math.floor(Math.random() * R.length)], L = BANK[theme][k], fen = L[Math.floor(Math.random() * L.length)], me = fen.split(' ')[1] === 'w' ? 'brancas' : 'pretas', you = me === 'brancas' ? 'pretas' : 'brancas'
  const o = { win: `Vitória das ${me}`, draw: 'Empate' }
  return { type: 'choice', front: `As ${me} jogam. Com o melhor jogo dos dois lados, o resultado é:`, dia: fen.split(' ').length > 4 ? fen : fen + ' - 0 1', options: [o[k], ...Object.values(o).filter(x => x !== o[k]), `Vitória das ${you}`], correct: 0, back: k === 'win' ? `As ${me} ganham, conferido com a engine. Procure o plano e jogue a posição em Treinar.` : 'A defesa segura, conferido com a engine.' }
}
/** Transforma um flashcard em múltipla escolha, com respostas de outros cartões do mesmo baralho. */
function asChoice(c, deck) {
  const kind = s => (/\$/.test(s) ? 1 : 0) + (/^\d/.test(s) ? 2 : 0), ok = s => s && s.length < 160 && !/<img|\[sound/.test(s)
  if (c.type !== 'basic' || !ok(c.back)) return null
  const L = mix(deck.filter(x => x.type === 'basic' && x.id !== c.id && ok(x.back) && text(x.back) !== text(c.back))).sort((a, b) => (kind(a.back) !== kind(c.back)) - (kind(b.back) !== kind(c.back)) || Math.abs(a.back.length - c.back.length) - Math.abs(b.back.length - c.back.length))
  const out = []; for (const x of L) if (!out.includes(x.back.trim())) { out.push(x.back.trim()); if (out.length === 3) break }
  return out.length === 3 ? { type: 'choice', front: c.front, options: [c.back.trim(), ...out], correct: 0, back: '', ...(c.dia ? { dia: c.dia, semVez: c.semVez } : {}), ...(c.img ? { img: c.img } : {}) } : null
}

export const lessonKey = lid => 'l:' + lid, topicKey = (deckId, topic) => `t:${deckId}|${topic}`
/** O que se sabe de uma lista: de onde tira questões, nome, cor e baralho para os erros. */
export function source(key) {
  if (key.startsWith('A:')) { const a = ab(key.slice(2)); return a ? { key, prova: a, a, title: 'Prova final: ' + a.nome, sub: a.nome, color: a.lado === 'w' ? 1 : 4, pool: [] } : null }
  if (key.startsWith('a:')) { const id = key.slice(2), [k, i] = id.split(':'), a = ab(k), golpe = i?.[0] === 'x', l = a && todasL(a).find(x => x.id === id); return l ? { key, a, linha: { a, l, golpe }, title: nomeLinha(l), sub: a.nome, color: a.lado === 'w' ? 1 : 4, pool: [] } : null }
  if (key.startsWith('l:')) {
    const lid = key.slice(2); for (const c of db.courses.values()) for (const u of c.units) for (const l of u.lessons) if (l.id === lid) {
      const b = db.lessons.get(lid)?.body || BODIES.get(lid); if (!b || l.kind === 'prova') return null
      const m = /^b:finais:(\d:\d)$/.exec(lid)
      const r = { key, title: l.title, course: c, unit: u, color: c.color, deckId: c.deckId, topic: `${u.title}::${l.title}`, theme: m && THEME[m[1]], fontes: BODIES.has(lid) ? fontes(lid, b) : [], pool: [...b.quiz, ...b.sections.map(s => s.check).filter(Boolean), ...(BODIES.has(lid) ? lessonCards(lid) : [...b.cards, ...b.practice])].filter(x => OBJ.includes(x.type) ) }
      if (!r.fontes.length && r.pool.length < 10 && c.deckId) { const all = cardsOf(c.deckId); for (const x of mix(all.filter(x => x.lesson === lid))) { if (r.pool.length >= 12) break; const y = asChoice(x, all); if (y) r.pool.push(y) } }
      return r
    }
    return null
  }
  const [deckId, ...t] = key.slice(2).split('|'), topic = t.join('|'), d = db.decks.get(deckId); if (!d) return null
  const all = cardsOf(deckId), mine = all.filter(c => (c.topic || '').trim() === topic), pool = mine.filter(c => OBJ.includes(c.type))
  if (pool.length < 10) for (const c of mix(mine)) { if (pool.length >= 12) break; const q = asChoice(c, all); if (q) pool.push(q) }
  return { key, fontes: [], title: topic.split('::').at(-1), color: d.color, deckId, topic, pool }
}
const size = s => s.a ? 10 : s.pool.length + (s.theme ? 10 : 0) + s.fontes?.length * 6
export const canList = key => { const s = source(key); return !!s && size(s) >= 3 }
/** A lição tem desafio? As prontas sempre têm. */
export const temDesafio = lid => BODIES.has(lid) || canList(lessonKey(lid))
export const medal = key => db.medals.get(key)
/** none, silver, gold; due diz se está na hora de renovar. */
export const status = key => { const m = medal(key); return { level: m?.level || 0, due: !!m?.due && m.due <= Date.now(), best: m?.best, tries: m?.tries || 0, at: m?.due } }

/** Monta o desafio: 10 perguntas sorteadas, ou 6 para renovar. Metade ou mais vem das fontes da lição, e o que a pessoa viu há menos tempo fica por último. */
export function build(key) {
  const s = source(key), m = medal(key), seen = m?.seen || {}, N = m?.level && m.due <= Date.now() ? 6 : 10
  if (s.prova) { const feita = l => db.cards.has('ab:' + l.id); return provaAbertura({ ...s.prova, golpes: s.prova.golpes.filter(feita), evita: s.prova.evita.filter(feita) }) }
  if (s.linha) return desafioLinha(s.linha.a, s.linha.l, s.linha.golpe, N)
  const out = [], used = new Set(), ditas = new Set(); let folga = 1; const push = x => { const k = kid(x); if (used.has(k) || x.teo && (ditas.has(x.teo) || ditas.size > 3 && folga) || x.type === 'endgame' && out.filter(y => y.type === 'endgame').length > 4) return false; used.add(k); if (x.teo) ditas.add(x.teo); out.push(x); return true }
  const novas = L => mix(L).sort((a, b) => (seen[kid(a)] || 0) - (seen[kid(b)] || 0)), G = s.fontes.map(f => { const L = f(s.fontes.length > 1 ? 7 : 11); return L[0]?.teo ? L : novas(L) })
  if (s.theme) { G.push(Array.from({ length: 3 }, () => BANK[s.theme].win?.length && BANK[s.theme].draw?.length ? judge(s.theme) : null).filter(Boolean)); for (const k of ['win', 'draw']) if (BANK[s.theme][k]?.length) G.push(novas(fromBank(s.theme, k, 12, Math.floor(Math.random() * 500)))) }
  // Uma de cada fonte por vez. As perguntas da própria lição entram junto, mas no máximo três: ela já respondeu a essas.
  const minhas = novas(s.pool); let mi = 0; const fila = G.map(L => L.slice())
  for (let v = 0; out.length < N && (fila.some(L => L.length) || mi < minhas.length); v++) {
    if (mi < minhas.length && (v < 3 || !fila.some(L => L.length))) push(minhas[mi++])
    for (const L of fila) { while (L.length && out.length < N) if (push(L.shift())) break }
  }
  // Sem posições bastantes, completa com mais teoria.
  folga = 0; for (const L of G) for (const x of L) if (out.length < N) push(x)
  const rank = x => x.type === 'endgame' ? 3 : x.type === 'choice' ? 1 : 2
  return out.slice(0, N).map(x => [rank(x) + Math.random() * 1.2, x]).sort((a, b) => a[0] - b[0]).map(({ 1: { teo, ...x } }) => x)
}
/** Registra a nota e marca quando a lista volta. */
export function record(key, r, list) {
  const m = medal(key) || { id: key, best: 0, tries: 0, level: 0, step: 0, hist: [], seen: {} }, ok = r >= PASS, now = Date.now(), renew = m.level && m.due <= now
  const first = ok && !m.level, up = r >= GOLD && m.level < 2
  if (ok) { if (!m.level || renew) m.step = Math.min(GAP.length, m.step + 1) } else m.step = Math.max(0, m.step - 1)
  const next = { ...m, tries: m.tries + 1, best: Math.max(m.best, r), last: r, level: ok ? Math.max(m.level, r >= GOLD ? 2 : 1) : m.level, at: now, ...(first || up ? { g: now } : {}), hist: [...m.hist, { t: now, r }].slice(-20), seen: { ...m.seen, ...Object.fromEntries(list.map(x => [kid(x), now])) } }
  // Uma boa nota fora de hora não adia nem adianta a renovação.
  if (ok ? !m.level || renew : true) next.due = ok ? S.dayAdd(S.dayStart(), GAP[Math.max(0, next.step - 1)]) : m.level && !renew ? m.due : S.dayAdd(S.dayStart(), 1)
  if (/^a:/i.test(key)) delete next.due // a linha já volta sozinha nas revisões
  put('medals', next)
  return { ok, first, up, renew: renew && ok, next }
}
/** Medalha sem lista própria: a da prova, que já é o desafio da unidade. Só sobe. */
export function concede(key, level, best = 1) {
  const m = medal(key) || { id: key, best: 0, tries: 0, level: 0, step: 0, hist: [], seen: {} }, first = level > 0 && !m.level, up = level > m.level
  if (up || !medal(key) && best) put('medals', { ...m, level: Math.max(m.level, level), best: Math.max(m.best, best), tries: Math.max(1, m.tries), at: Date.now(), ...(up ? { g: Date.now() } : {}), ...(up && m.due && !m.level ? { due: undefined } : {}) })
  return { first, up, level: Math.max(m.level, level) }
}
/** Nível que uma nota vale. */
export const nivel = r => r >= GOLD ? 2 : r >= PASS ? 1 : 0
/** Listas marcadas para hoje: renovar medalha ou tentar de novo a que ficou abaixo da nota. */
export const dueLists = () => [...db.medals.values()].filter(m => m.due <= Date.now()).sort((a, b) => a.due - b.due).map(m => source(m.id)).filter(s => s && (s.course ? joined(s.course) : shown(db.decks.get(s.deckId))))
export const count = c => { const L = c.units.flatMap(u => u.lessons); return [L.filter(l => medal(lessonKey(l.id))?.level).length, L.length] }
