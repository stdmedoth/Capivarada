// Conteúdo que vem no app: mantém cursos e baralhos em dia sem mexer no progresso nem trazer de volta o que foi apagado.
import { db, cfg, put, setCfg, cardsOf, shown } from './store.js'
import { COURSES, BODIES } from './content.js'
import { SEED, MORE } from './seed.js'
import { assina, liga } from './liga.js'

export const NATIVE = 1
/** Código curto e fixo de um texto: o mesmo cartão tem o mesmo id em qualquer aparelho. */
const hash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const ch of s) { const c = ch.codePointAt(0); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return ((b >>> 0) * 1048576 + (a >>> 12)).toString(36) }
const sig = assina
export const nid = (scope, c) => `n:${scope}:${hash(sig(c))}`

/** Todos os cartões de uma lição pronta. */
export function lessonCards(lid) {
  const b = BODIES.get(lid); if (!b) return []
  return [...b.cards, ...(b.more || []), ...b.practice]
}

/** only refaz um só curso, para quem volta a entrar depois de apagar. */
export function syncNative(addCards, only) {
  if (!only && cfg.native >= NATIVE) return
  const fresh = L => { const seen = new Set(); return L.filter(c => { if (db.cards.has(c.id) || db.cards.has(c.id + ':1') || seen.has(c.id)) return false; seen.add(c.id); return true }) }
  for (const [k, def] of COURSES) {
    const old = db.courses.get('c:' + k); if (!old || (only && only !== k)) continue
    const was = new Map(old.units.flatMap(u => u.lessons.map(l => [l.id, l])))
    const units = def.units.map(u => ({ title: u.title, goal: u.goal, lessons: u.lessons.map((l, j) => { const id = `b:${k}:${u.n}:${j}`; return { ...(was.get(id) || { done: false }), id, title: l.title, goal: l.goal, kind: l.kind || 'licao', ...(u.opt ? { opt: true } : {}) } }) }))
    // Baralhos prontos que ganharam curso: o curso assume o baralho que já existia, com o estudo feito.
    const antigo = def.deck && !old.deckId && (db.decks.get(def.deck) || [...db.decks.values()].find(d => d.seed && 's:' + MORE[d.name]?.[0] === def.deck))
    let deck = antigo || db.decks.get(old.deckId)
    // Apagou o baralho de um curso já começado: respeita.
    const gone = old.deckId && !deck
    const c = { ...old, title: def.title, desc: def.desc, units, ...(antigo ? { deckId: antigo.id, ...(shown(antigo) ? { on: true } : {}) } : {}) }
    if (!deck && !gone) { deck = { id: def.deck || 'd:' + k, name: def.title, color: old.color ?? def.color, createdAt: Date.now() + db.decks.size, area: old.area || def.area, sub: old.sub || def.sub, native: true, ...(old.on ? {} : { off: true }) }; put('decks', deck, true); c.deckId = deck.id }
    put('courses', c, true)
    if (!deck) continue
    const have = new Map(cardsOf(deck.id).map(x => [sig(x), x])), up = [], add = []
    for (const u of c.units) for (const l of u.lessons) {
      const b = BODIES.get(l.id), first = new Set([...b.cards, ...b.practice].map(sig))
      for (const x of lessonCards(l.id)) {
        const h = have.get(sig(x)); if (h && x.k0 && !h.k0) { up.push({ ...h, ...x, ...(h.lesson ? {} : { lesson: l.id }) }); continue } if (h) { if (!h.lesson) up.push({ ...h, lesson: l.id, ...(def.deck && !l.done && !h.fsrs?.last_review ? { hold: true } : {}) }); continue }
        if (l.added && first.has(sig(x))) continue // já tinha entrado e foi apagado
        add.push({ ...x, id: nid(k, x), deckId: deck.id, topic: x.topic || `${u.title}::${l.title}`, lesson: l.id, ...(def.deck ? { seed: true } : {}), ...(l.added ? {} : { hold: true }) })
      }
    }
    put('cards', up, true); addCards(fresh(add), true)
  }
  if (only) return
  setCfg({ native: NATIVE })
}
/** Baralho pronto que chegou pela conta: monta aqui os cartões que faltam, menos os que a pessoa apagou. */
export function curarProntos(addCards, ids, apagados) {
  for (const s of SEED) { const id = 's:' + s.key; if (!ids.includes(id) || !db.decks.has(id)) continue; const L = [...seedCards(s, id), ], ja = new Set(); addCards(L.filter(c => { if (ja.has(c.id) || apagados.has(c.id) || db.cards.has(c.id) || db.cards.has(c.id + ':1')) return false; ja.add(c.id); return true }), true) }
}
/** Cartões de um baralho de exemplo em instalação nova, com ids fixos. */
export const seedCards = (s, deckId) => s.cards.map(x => (liga(s.key, x), x)).map(x => comLicao(s.key, { ...x, id: nid(s.key, x), deckId, seed: true }))
/** Em que lição cada cartão de um baralho pronto é ensinado. */
const ONDE = {}
function comLicao(k, x) {
  const m = ONDE[k] ??= new Map(COURSES.find(([q]) => q === k)[1].units.flatMap(u => u.lessons.flatMap((l, j) => l.body.cards.map(c => [sig(c), `b:${k}:${u.n}:${j}`])))), lesson = m.get(sig(x)); if (!lesson) return x
  const feita = db.courses.get('c:' + k)?.units.some(u => u.lessons.some(l => l.id === lesson && l.done)); return { ...x, lesson, ...(feita ? {} : { hold: true }) }
}
