import { fsrs, createEmptyCard, Rating, State } from 'ts-fsrs'
import { db, shown, cfg, put, del, uid } from './store.js'

const DAY = 864e5, CUT = 4 * 36e5 // o dia de estudo vira às 4h
export const dayStart = (t = Date.now()) => {
  const d = new Date(t - CUT); d.setHours(0, 0, 0, 0)
  d.setHours(4)
  return d.getTime()
}
export const dayAdd = (start, n) => { const d = new Date(start); d.setDate(d.getDate() + n); return d.getTime() }
export const AHEAD = 20 * 6e4

export const fresh = () => createEmptyCard(new Date())
const due = c => new Date(c.fsrs.due).getTime()
const revive = f => ({ ...f, due: new Date(f.due), last_review: f.last_review ? new Date(f.last_review) : undefined })

export function preview(card, now = new Date()) {
  const r = fsrs({ request_retention: cfg.retention, enable_fuzz: true }).repeat(revive(card.fsrs), now)
  return [1, 2, 3, 4].map(g => r[g].card)
}
export function answer(shown, rating, next, ms) {
  const card = db.cards.get(shown.id) || shown // o sorteado na tela não substitui o cartão guardado
  const before = card.fsrs
  const log = { id: uid(), cardId: card.id, deckId: card.deckId, t: Date.now(), rating, state: before.state, ms }
  put('cards', { ...card, fsrs: JSON.parse(JSON.stringify(next)) })
  put('logs', log)
  return () => {
    const cur = db.cards.get(card.id)
    if (cur) put('cards', { ...cur, fsrs: before })
    del('logs', log.id)
  }
}

function newToday() {
  const s = dayStart(), n = {}
  for (const l of db.logs.values()) if (l.t >= s && l.state === State.New) n[l.deckId] = (n[l.deckId] || 0) + 1
  return n
}
/** Separa o que há para hoje em cada baralho: { deckId: {novos, aprendendo, revisar} } */
export function today(filter, cap, everything) {
  const end = dayAdd(dayStart(), 1), now = Date.now(), done = newToday(), out = {}
  for (const [d, k] of db.decks) if (shown(k) || everything) out[d] = { fresh: [], learn: [], review: [], total: 0, soon: 0 }
  for (const c of db.cards.values()) {
    const o = out[c.deckId]
    if (!o || (filter && !filter(c))) continue
    o.total++
    if (c.hold) { o.held = (o.held || 0) + 1; continue } // espera a lição terminar
    const s = c.fsrs.state
    if (s === State.New) o.fresh.push(c)
    else if (s === State.Review) { if (due(c) < end) o.review.push(c) }
    else if (due(c) <= now + AHEAD) o.learn.push(c)
    else if (due(c) < end) o.soon++
  }
  for (const [id, o] of Object.entries(out)) {
    o.fresh.sort((a, b) => a.createdAt - b.createdAt)
    o.fresh = o.fresh.slice(0, Math.max(0, cfg.newPerDay - (done[id] || 0)))
  }
  // Ao juntar baralhos, os novos do dia são divididos entre eles, um de cada vez.
  if (cap) {
    let left = Math.max(0, (cfg.newTotal ?? 20) - Object.values(done).reduce((a, b) => a + b, 0)), L = Object.values(out), take = new Map(L.map(o => [o, 0])), more = true
    while (left && more) { more = false; for (const o of L) if (left && take.get(o) < o.fresh.length) { take.set(o, take.get(o) + 1); left--; more = true } }
    for (const o of L) o.fresh = o.fresh.slice(0, take.get(o))
  }
  for (const o of Object.values(out)) o.n = o.fresh.length + o.learn.length + o.review.length
  return out
}
/** Próximo cartão: aprendizado vencido, depois revisões com novos no meio, depois aprendizado adiantado. */
export function pick(deckIds, turn, lastId, filter) {
  const t = today(filter, deckIds.length > 1, deckIds.length === 1), now = Date.now()
  const all = k => deckIds.flatMap(d => t[d]?.[k] || [])
  const learn = all('learn').sort((a, b) => due(a) - due(b)), rev = all('review'), nw = all('fresh')
  const left = learn.length + rev.length + nw.length
  const ready = learn.find(c => due(c) <= now && c.id !== lastId)
  let card = ready
  // Cartão novo primeiro é mostrado, depois perguntado: até três apresentados de cada vez.
  if (!card && nw.length && (!rev.length || turn % 4 === 3)) { const ver = nw.filter(apresentar), vistos = nw.filter(c => !apresentar(c)).sort((a, b) => (a.visto || 0) - (b.visto || 0)), esperando = vistos.filter(c => c.visto).length; card = ver.length && (esperando < 3 || !vistos.length) ? ver[0] : vistos.find(c => c.id !== lastId) || ver[0] || vistos[0] }
  if (!card && rev.length) card = rev.sort((a, b) => due(a) - due(b) || (a.id < b.id ? -1 : 1))[0]
  if (!card) card = learn.find(c => c.id !== lastId) || learn[0]
  return { card, left, soon: deckIds.reduce((s, d) => s + (t[d]?.soon || 0), 0) }
}

/** Cartão pronto que a pessoa ainda não leu. Linhas de xadrez são demonstradas na lição. */
export const apresentar = c => cfg.apresenta !== false && c.fsrs.state === State.New && !c.visto && c.id.startsWith('n:') && !['chess', 'endgame'].includes(c.type)

export function span(to, from = Date.now()) {
  const m = (new Date(to).getTime() - from) / 6e4
  if (m < 60) return Math.max(1, Math.round(m)) + ' min'
  if (m < 1440) return Math.round(m / 60) + ' h'
  const d = Math.round(m / 1440), f = x => (x < 10 ? x.toFixed(1).replace(/\.0$/, '').replace('.', ',') : Math.round(x))
  if (d < 31) return d + (d === 1 ? ' dia' : ' dias')
  if (d < 365) { const v = f(d / 30.4); return v + (v === '1' ? ' mês' : ' meses') }
  const y = f(d / 365); return y + (y === '1' ? ' ano' : ' anos')
}

export function stats() {
  const t0 = dayStart(), days = {}
  let ok = 0, n30 = 0
  for (const l of db.logs.values()) {
    const s = dayStart(l.t)
    days[s] = (days[s] || 0) + 1
    if (l.state === State.Review && l.t > t0 - 30 * DAY) { n30++; if (l.rating > 1) ok++ }
  }
  let streak = 0
  for (let i = days[t0] ? 0 : -1; days[dayAdd(t0, i)]; i--) streak++
  const fore = Array(14).fill(0), kinds = { guardado: 0, novo: 0, aprendendo: 0, jovem: 0, maduro: 0 }
  for (const c of db.cards.values()) {
    if (!shown(db.decks.get(c.deckId))) continue
    const f = c.fsrs
    if (c.hold) { kinds.guardado++; continue }
    if (f.state === State.New) { kinds.novo++; continue }
    if (f.state !== State.Review) kinds.aprendendo++
    else if (f.scheduled_days >= 21) kinds.maduro++
    else kinds.jovem++
    let i = 0; const at = due(c)
    while (i < 14 && at >= dayAdd(t0, i + 1)) i++
    if (i < 14) fore[i]++
  }
  return { t0, days, streak, today: days[t0] || 0, retention: n30 ? ok / n30 : null, n30, fore, kinds }
}
export { Rating, State }
