// Dados em memória, espelhados no SQLite do Android pela ponte Native.
import { guess } from './areas.js'
export const N = window.Native
export const db = { decks: new Map(), cards: new Map(), logs: new Map(), courses: new Map(), lessons: new Map(), medals: new Map(), dias: new Map(), partidas: new Map() }
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export const defaults = {
  id: 's', newPerDay: 15, newTotal: 20, retention: 0.9, theme: 'auto', blind: false, elo: 1800,
  seeded: false,
}
export let cfg = { ...defaults }
/** Ajustes que acompanham a pessoa em outro aparelho. */
export const SHARED = ['cen', 'nota', 'limpo', 'tom', 'tabu', 'conq', 'rec', 'comp', 'tatAt', 'profile', 'goal', 'palette', 'texture', 'anim', 'areas', 'theme', 'newPerDay', 'newTotal', 'retention', 'elo', 'lastCourse', 'bankAt', 'welcomed', 'social', 'alvo', 'des', 'desn', 'duv', 'duelista', 'veio', 'chamaFora', 'contas', 'rep', 'pz', 'bots', 'tema', 'rx', 'meta', 'sem', 'lend', 'rpz', 'cto', 'meus', 'adb', 'adv', 'gift']

/** Um registro estragado não pode impedir o app de abrir: ele fica de fora, e o resto entra. */
const le = k => { const s = N.loadAll(k); try { return JSON.parse(s) } catch (e) { console.warn(k, e); const O = []; let ini = -1, n = 0, dentro = false
  for (let i = 1; i < s.length; i++) { const c = s[i]; if (dentro) { if (c === '\\') i++; else if (c === '"') dentro = false } else if (c === '"') dentro = true; else if (c === '{') { if (!n++) ini = i } else if (c === '}' && n && !--n) { try { O.push(JSON.parse(s.slice(ini, i + 1))) } catch { /* fica de fora */ } } }
  return O } }
export function load() {
  for (const k of Object.keys(db)) {
    db[k].clear()
    for (const o of le(k)) if (o?.id) db[k].set(o.id, o)
  }
  cfg = { ...defaults, ...(le('cfg')[0] || {}) }
}
/** Grava no banco do aparelho. Se faltar espaço, avisa em vez de parar no meio: o que está na tela continua valendo. */
const grava = (kind, pares) => { try { N.putMany(kind, JSON.stringify(pares)) } catch (e) { console.warn(e); watch.falhou?.() } }
/** Quem quiser saber do que mudou (a sincronização) se registra aqui. */
export const watch = { fn: null }
export function put(kind, objs, quiet) {
  objs = [].concat(objs)
  if (!objs.length) return
  if (!quiet) watch.fn?.(kind, objs.map(o => o.id), false)
  for (const o of objs) db[kind].set(o.id, o)
  grava(kind, objs.map(o => [o.id, JSON.stringify(o)]))
}
export function del(kind, ids, quiet) {
  ids = [].concat(ids)
  if (!ids.length) return
  if (!quiet) watch.fn?.(kind, ids, true)
  for (const id of ids) db[kind].delete(id)
  N.del(kind, JSON.stringify(ids))
}
export function setCfg(patch, quiet) {
  if (!quiet && Object.keys(patch).some(k => SHARED.includes(k))) watch.fn?.('cfg', ['s'], false)
  Object.assign(cfg, patch)
  grava('cfg', [['s', JSON.stringify(cfg)]])
}
/** Curso em que a pessoa entrou, e baralho que ela quer ver. Os de fora ficam só no catálogo. */
export const joined = c => !!c && (c.on || !c.builtin), shown = d => !!d && !d.off
export const myCourses = () => [...db.courses.values()].filter(joined), myDecks = () => [...db.decks.values()].filter(shown)
export const cardsOf = deckId => [...db.cards.values()].filter(c => c.deckId === deckId)

export function newDeck(name, color, cat) {
  const used = db.decks.size
  const d = { id: uid(), name: name.trim(), color: color ?? used % 8, createdAt: Date.now() + used, ...(cat?.area ? { area: cat.area, sub: cat.sub || 'Geral' } : guess(name)) }
  put('decks', d)
  return d
}
export function dropDeck(id) {
  const ids = cardsOf(id).map(c => c.id)
  const gone = new Set(ids)
  del('logs', [...db.logs.values()].filter(l => gone.has(l.cardId)).map(l => l.id))
  del('cards', ids)
  del('decks', id)
}

const imgNames = c => [c.front, c.back, ...(c.options || [])].join(' ').matchAll(/(?:src=["']?|\[sound:)([^"'>\]]+)/g)
export function exportAll() {
  const media = {}
  const pic = cfg.profile?.photo; if (pic) { const d = N.mediaGet(pic); if (d) media[pic] = d.split(',')[1] }
  for (const c of db.cards.values()) for (const m of imgNames(c)) {
    if (!(m[1] in media)) { const d = N.mediaGet(m[1]); if (d) media[m[1]] = d.split(',')[1] }
  }
  return JSON.stringify({
    app: 'capivarada', v: 1, cfg,
    decks: [...db.decks.values()], cards: [...db.cards.values()], logs: [...db.logs.values()], courses: [...db.courses.values()], lessons: [...db.lessons.values()], medals: [...db.medals.values()], dias: [...db.dias.values()], partidas: [...db.partidas.values()], media,
  })
}
/** Tira baralhos e cursos prontos em que ninguém mexeu, para não repetir os que vêm de outro aparelho. */
export function dropUntouched(kept = new Set(), withCourses = true) {
  const used = new Set([...db.logs.values()].map(l => l.deckId))
  for (const d of [...db.decks.values()]) if (d.seed && !kept.has(d.id) && !used.has(d.id) && cardsOf(d.id).every(c => c.seed)) dropDeck(d.id)
  if (withCourses) for (const c of [...db.courses.values()]) if (c.builtin && !used.has(c.deckId) && !c.units.some(u => u.lessons.some(l => l.done || l.best != null))) {
    if (db.decks.get(c.deckId)?.native && !kept.has(c.deckId)) dropDeck(c.deckId)
    del('lessons', c.units.flatMap(u => u.lessons.map(l => l.id))); del('courses', c.id)
  }
}
export function importBackup(o) {
  if (o?.app !== 'capivarada' || !Array.isArray(o.decks) || !Array.isArray(o.cards)) throw new Error('Este arquivo não é um backup do Capivarada.')
  // Numa instalação nova, o conteúdo pronto ainda intocado dá lugar ao do backup.
  dropUntouched(new Set(o.decks.map(d => d.id)), !!o.courses?.length)
  for (const [n, b] of Object.entries(o.media || {})) N.mediaPut(n, b)
  put('decks', o.decks); put('cards', o.cards); put('logs', o.logs || [])
  put('courses', o.courses || []); put('lessons', o.lessons || []); put('medals', o.medals || []); put('dias', o.dias || []); put('partidas', o.partidas || [])
  // Do backup voltam perfil, aparência e categorias; o que é deste aparelho fica.
  const keep = {}; for (const k of SHARED) if (o.cfg?.[k] != null) keep[k] = o.cfg[k]
  setCfg({ ...keep, builtins: [...new Set([...(cfg.builtins || []), ...(o.cfg?.builtins || [])])], schema: 1, native: o.cfg?.native || 0, xp0: !!o.dias?.length })
  return o.cards.length
}
