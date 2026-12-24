// Listas de fixação: uma por seção de curso ou assunto de baralho, com nota, medalha e volta programada.
import { db, put, cardsOf, joined, shown } from './store.js'
import * as S from './sched.js'
import { text } from './render.js'
import { BODIES } from './content.js'
import { BANK, fromBank } from './bank.js'
import { lessonCards } from './native.js'

export const PASS = .8, GOLD = .95
const GAP = [3, 10, 30, 90, 180]
const mix = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])
const kid = x => text(x.front).slice(0, 120) + (x.fen || x.dia || '')
const OBJ = ['choice', 'endgame', 'chess', 'estrela', 'lance']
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
  if (key.startsWith('l:')) {
    const lid = key.slice(2); for (const c of db.courses.values()) for (const u of c.units) for (const l of u.lessons) if (l.id === lid) {
      const b = db.lessons.get(lid)?.body || BODIES.get(lid); if (!b || l.kind === 'prova') return null
      const m = /^b:finais:(\d:\d)$/.exec(lid)
      const r = { key, title: l.title, course: c, unit: u, color: c.color, deckId: c.deckId, topic: `${u.title}::${l.title}`, theme: m && THEME[m[1]], pool: [...b.quiz, ...b.sections.map(s => s.check).filter(Boolean), ...(BODIES.has(lid) ? lessonCards(lid) : [...b.cards, ...b.practice])].filter(x => OBJ.includes(x.type) ) }
      if (r.pool.length < 10 && c.deckId) { const all = cardsOf(c.deckId); for (const x of mix(all.filter(x => x.lesson === lid))) { if (r.pool.length >= 12) break; const y = asChoice(x, all); if (y) r.pool.push(y) } }
      return r
    }
    return null
  }
  const [deckId, ...t] = key.slice(2).split('|'), topic = t.join('|'), d = db.decks.get(deckId); if (!d) return null
  const all = cardsOf(deckId), mine = all.filter(c => (c.topic || '').trim() === topic), pool = mine.filter(c => OBJ.includes(c.type))
  if (pool.length < 10) for (const c of mix(mine)) { if (pool.length >= 12) break; const q = asChoice(c, all); if (q) pool.push(q) }
  return { key, title: topic.split('::').at(-1), color: d.color, deckId, topic, pool }
}
const size = s => s.pool.length + (s.theme ? 10 : 0)
export const canList = key => { const s = source(key); return !!s && size(s) >= 3 }
export const medal = key => db.medals.get(key)
/** none, silver, gold; due diz se está na hora de renovar. */
export const status = key => { const m = medal(key); return { level: m?.level || 0, due: !!m?.due && m.due <= Date.now(), best: m?.best, tries: m?.tries || 0, at: m?.due } }

/** Monta a lista: parte com números novos, parte das questões vistas há mais tempo, da ideia para a conta. */
export function build(key) {
  const s = source(key), m = medal(key), seen = m?.seen || {}, N = m?.level && m.due <= Date.now() ? 6 : 10
  const out = [], used = new Set(), push = x => { const k = kid(x); if (used.has(k)) return false; used.add(k); out.push(x); return true }
  const old = mix(s.pool).sort((a, b) => (seen[kid(a)] || 0) - (seen[kid(b)] || 0))
  if (s.theme) { for (let i = 0, t = 0; BANK[s.theme].win?.length && BANK[s.theme].draw?.length && i < Math.round(N * .3) && t < 30; t++) if (push(judge(s.theme))) i++; const n = Math.floor(Date.now() / 1000) % 997; for (const k of ['win', 'draw']) if (BANK[s.theme][k]?.length) for (const x of fromBank(s.theme, k, 2, n)) push(x) }
  for (const x of old) { if (out.length >= N) break; push(x) }
  const rank = x => x.type === 'endgame' ? 3 : x.type === 'chess' ? 2 : 1
  return out.slice(0, N).map(x => [rank(x) + Math.random() * .9, x]).sort((a, b) => a[0] - b[0]).map(x => x[1])
}
/** Registra a nota e marca quando a lista volta. */
export function record(key, r, list) {
  const m = medal(key) || { id: key, best: 0, tries: 0, level: 0, step: 0, hist: [], seen: {} }, ok = r >= PASS, now = Date.now(), renew = m.level && m.due <= now
  const first = ok && !m.level, up = r >= GOLD && m.level < 2
  if (ok) { if (!m.level || renew) m.step = Math.min(GAP.length, m.step + 1) } else m.step = Math.max(0, m.step - 1)
  const next = { ...m, tries: m.tries + 1, best: Math.max(m.best, r), last: r, level: ok ? Math.max(m.level, r >= GOLD ? 2 : 1) : m.level, at: now, hist: [...m.hist, { t: now, r }].slice(-20), seen: { ...m.seen, ...Object.fromEntries(list.map(x => [kid(x), now])) } }
  // Uma boa nota fora de hora não adia nem adianta a renovação.
  if (ok ? !m.level || renew : true) next.due = ok ? S.dayAdd(S.dayStart(), GAP[Math.max(0, next.step - 1)]) : m.level && !renew ? m.due : S.dayAdd(S.dayStart(), 1)
  put('medals', next)
  return { ok, first, up, renew: renew && ok, next }
}
/** Listas marcadas para hoje: renovar medalha ou tentar de novo a que ficou abaixo da nota. */
export const dueLists = () => [...db.medals.values()].filter(m => m.due <= Date.now()).sort((a, b) => a.due - b.due).map(m => source(m.id)).filter(s => s && (s.course ? joined(s.course) : shown(db.decks.get(s.deckId))))
export const count = c => { const L = c.units.flatMap(u => u.lessons).filter(l => l.kind !== 'prova'); return [L.filter(l => medal(lessonKey(l.id))?.level).length, L.length] }
