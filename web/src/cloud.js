// Conta e sincronização. O aparelho continua sendo a fonte: tudo funciona sem internet, e a nuvem guarda uma cópia.
import { N, db, cfg, put, del, setCfg, dropUntouched, watch, SHARED } from './store.js'
import { esc } from './render.js'

const KINDS = ['decks', 'cards', 'logs', 'courses', 'lessons', 'medals', 'dias', 'partidas']
const wait = new Map(); let seq = 0
window.__cloud = (id, status, body) => { const w = wait.get(id); wait.delete(id); w?.(status, body) }
const call = (m, path, body) => new Promise((ok, no) => { const id = 'c' + ++seq; wait.set(id, (st, b) => st >= 200 && st < 300 ? ok(b ? JSON.parse(b) : null) : no(new Error(st === 0 ? 'Sem conexão. Tento de novo depois.' : st === 401 ? 'Sua sessão expirou. Entre de novo.' : `O servidor respondeu com erro ${st}.`))); N.cloud(id, m, path, body ? JSON.stringify(body) : '') })

/** Conteúdo pronto em que ninguém mexeu: cada aparelho monta o seu, e a nuvem não precisa guardar. */
const intocado = (k, o) => k === 'cards' ? o.id.startsWith('n:') && (o.hold || o.seed) && !o.fsrs?.last_review : k === 'courses' ? o.builtin && !o.on && !o.joinedAt && !o.units.some(u => u.lessons.some(l => l.done || l.best != null)) : k === 'decks' ? !!(o.off && (o.native || o.seed)) : false
/** Quando algo foi mexido pela última vez, para decidir entre duas versões. */
const age = (k, o) => k === 'cards' ? +new Date(o.fsrs?.last_review || 0) || o.createdAt || 0 : k === 'logs' ? o.t : k === 'medals' || k === 'dias' ? o.at || 0 : k === 'partidas' ? o.anT || o.t || 0 : o.createdAt || 0
/** Progresso não se perde: junta as lições feitas nos dois aparelhos, e as medalhas ficam com o melhor. */
const merge = {
  courses: (a, b) => { const by = new Map(b.units.flatMap(u => u.lessons.map(l => [l.id, l]))); return { ...a, deckId: a.deckId || b.deckId, on: a.on || b.on, units: a.units.map(u => ({ ...u, lessons: u.lessons.map(l => { const o = by.get(l.id); return o ? { ...l, done: l.done || o.done, added: l.added || o.added, ...(l.lida || o.lida ? { lida: true } : l.pag || o.pag ? { pag: Math.max(l.pag || 0, o.pag || 0) } : {}), ...(l.best != null || o.best != null ? { best: Math.max(l.best ?? 0, o.best ?? 0) } : {}) } : l }) })) } },
  dias: (a, b) => Object.values(a.x).reduce((s, v) => s + v, 0) >= Object.values(b.x).reduce((s, v) => s + v, 0) ? a : b,
  medals: (a, b) => { const [x, y] = a.at >= b.at ? [a, b] : [b, a]; return { ...x, best: Math.max(a.best, b.best), level: Math.max(a.level, b.level), seen: { ...y.seen, ...x.seen } } },
}

export function cloud(U) {
  const { V, A, draw, top, toast, fail, sheet, closeSheet, ic, I, go } = U
  const on = () => { try { return !!N.cloudOn?.() } catch { return false } }
  let velho = false, who = null, busy = false, timer = 0
  const dirty = new Map() // "tipo|id" -> { k, id, t, del }
  const read = () => { try { who = on() ? JSON.parse(N.account() || 'null') : null } catch { who = null } }
  const keep = list => N.putMany('mudou', JSON.stringify(list.map(d => [`${d.k}|${d.id}`, JSON.stringify(d)])))
  U.signed = () => !!who; U.cloudOn = on; U.cloudCall = call
  read()
  if (on()) for (const d of JSON.parse(N.loadAll('mudou') || '[]')) dirty.set(`${d.k}|${d.id}`, d)

  const mark = (k, ids, gone, t = Date.now()) => { const L = ids.map(id => ({ k, id, t, ...(gone ? { del: 1 } : {}) })); L.forEach(d => dirty.set(`${d.k}|${d.id}`, d)); keep(L) }
  watch.fn = (k, ids, gone) => { if (!who || !cfg.account) return; mark(k, ids, gone); clearTimeout(timer); timer = setTimeout(() => sync(true), 20000) }

  const shared = () => Object.fromEntries(SHARED.filter(k => cfg[k] != null).map(k => [k, cfg[k]]))
  const pack = d => { const o = d.k === 'cfg' ? shared() : db[d.k].get(d.id); return { tipo: d.k, id: d.id, quando: d.t, apagado: !!d.del || !o, dados: d.del || !o ? null : JSON.stringify(o) } }

  async function pull() {
    const since = cfg.syncAt || '', q = `itens?select=tipo,id,dados,quando,apagado,mudou${since ? '&mudou=gte.' + encodeURIComponent(since) : ''}&order=mudou,tipo,id&limit=1000&offset=`
    let last = since, n = 0; const prontos = [], fora = new Set()
    for (let at = 0; ; at += 1000) {
      const rows = await call('GET', q + at), ups = {}, gone = {}
      for (const r of rows) {
        if (r.mudou > last) last = r.mudou
        if (r.tipo === 'cards' && r.apagado) fora.add(r.id); if (r.tipo === 'decks' && !r.apagado && r.id.startsWith('s:') && !db.decks.has(r.id)) prontos.push(r.id)
        const key = `${r.tipo}|${r.id}`, mine = dirty.get(key), here = r.tipo === 'cfg' ? null : db[r.tipo]?.get(r.id)
        if (r.tipo === 'cfg') { if (!mine || mine.t < r.quando) { setCfg(JSON.parse(r.dados || '{}'), true); dirty.delete(key); n++ } continue }
        if (!KINDS.includes(r.tipo)) continue
        if (mine && merge[r.tipo] && !r.apagado && !mine.del && here) { (ups[r.tipo] ??= []).push(merge[r.tipo](here, JSON.parse(r.dados))); n++; continue } // segue marcado: vai junto na ida
        if (mine && mine.t >= r.quando) continue
        if (mine) { dirty.delete(key); N.del('mudou', JSON.stringify([key])) }
        if (r.apagado) { if (here) { (gone[r.tipo] ??= []).push(r.id); n++ } } else if (!here || JSON.stringify(here) !== r.dados) { (ups[r.tipo] ??= []).push(JSON.parse(r.dados)); n++ }
      }
      for (const k in ups) put(k, ups[k], true)
      for (const k in gone) del(k, gone[k], true)
      if (rows.length < 1000) break
    }
    if (prontos.length) U.curar(prontos, fora)
    // Uma folga curta cobre gravações que terminaram fora de ordem no servidor.
    if (last) setCfg({ syncAt: new Date(new Date(last).getTime() - 5000).toISOString() }, true)
    return n
  }
  async function push() {
    const pula = new Set()
    for (;;) {
      // Um banco criado antes dos pontos recusa as linhas de "dias": o resto sobe assim mesmo.
      const all = [...dirty.values()].filter(d => !pula.has(d.k)), k = all[0]?.k === 'dias', L = all.filter(d => (d.k === 'dias') === k).slice(0, 300); if (!L.length) break
      try { await call('POST', 'itens?on_conflict=dono,tipo,id', L.map(pack)) } catch (e) { if (k && /erro 4/.test(e.message)) { pula.add('dias'); velho = true; continue } throw e }
      const done = L.filter(d => dirty.get(`${d.k}|${d.id}`) === d).map(d => `${d.k}|${d.id}`)
      done.forEach(k => dirty.delete(k)); N.del('mudou', JSON.stringify(done))
    }
  }
  async function sync(quiet) {
    if (busy || !who || !cfg.account) return
    busy = true; clearTimeout(timer); if (top().s === 'profile') draw()
    try { const n = await pull(); await push(); setCfg({ syncedAt: Date.now() }, true); if (!velho) U.pushPoints?.().catch(e => console.warn(e)); if (n && ['home', 'learn', 'area', 'stats', 'social'].includes(top().s)) draw(); if (!quiet) toast('Tudo sincronizado') } catch (e) { quiet ? console.warn(e) : fail(e); if (dirty.size) timer = setTimeout(() => sync(true), 120000) }
    busy = false; if (top().s === 'profile') draw()
  }
  /** Primeira entrada neste aparelho: o que é exemplo intocado sai, e o resto se junta ao que já está na conta. */
  async function join() {
    busy = true; draw()
    try {
      const some = await call('GET', 'itens?select=id&limit=1')
      const mine = [...db.courses.values()].filter(c => c.builtin && c.on).map(c => c.id)
      if (some.length) dropUntouched()
      setCfg({ account: who.id, syncAt: '' }, true)
      for (const k of KINDS) { const by = new Map(); for (const o of db[k].values()) { if (intocado(k, o)) continue; const t = age(k, o); by.has(t) ? by.get(t).push(o.id) : by.set(t, [o.id]) } const L = []; for (const [t, ids] of by) for (const id of ids) { const d = { k, id, t }; dirty.set(`${k}|${id}`, d); L.push(d) } if (L.length) keep(L) }
      mark('cfg', ['s'], false, some.length ? 1 : Date.now())
      busy = false; await sync(true); setCfg({ native: 0, builtins: [] }, true); U.settle(); for (const id of mine) if (!db.courses.get(id)?.on) U.join(id); toast(`Conta conectada: ${who.email || who.name || ''}`)
    } catch (e) { fail(e) }
    busy = false; if (!['priv', 'pessoa', 'lesson', 'lista', 'review'].includes(top().s)) draw() // não redesenha por baixo do dedo de quem já foi adiante
  }
  window.__login = (ok, msg) => {
    if (!ok) return toast(msg || 'Não consegui entrar.', true)
    read(); if (!who) return
    U.entrou?.()
    if (cfg.account && cfg.account !== who.id) return sheet(`<h2>Este aparelho tem dados de outra conta</h2><p>Para entrar com ${esc(who.email || 'esta conta')}, os baralhos daqui saem do aparelho. O que já foi sincronizado continua guardado na outra conta.</p><button class="danger solid" data-a="swapAcc">Trocar de conta</button><button class="ghost" data-a="logout">Cancelar</button>`)
    join()
  }

  U.account = () => {
    if (!on()) return ''
    if (!who) return `<section class="block acc"><h2>Conta</h2><p>Entre para guardar seu progresso e continuar em outro celular.</p><button class="cta wide" data-a="login">Entrar ou criar conta</button></section>`
    const left = [...dirty.values()].filter(d => !velho || d.k !== 'dias').length
    return `${U.planoLinha()}<section class="block acc"><h2>Conta</h2><p><b>${esc(who.name || '')}</b> ${esc(who.email || '')}</p><p class="tip">${busy ? 'Sincronizando…' : left ? `${left} ${left === 1 ? 'mudança espera' : 'mudanças esperam'} para subir.` : cfg.syncedAt ? 'Sincronizado em ' + new Date(cfg.syncedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : ''} Imagens que você pôs nos cartões ainda ficam só neste aparelho.</p>
      <div class="row two"><button class="soft" data-a="syncNow" ${busy ? 'disabled' : ''}>Sincronizar</button><button class="soft" data-a="logout">Sair</button></div><button class="mini" data-a="contaExcluir">Excluir minha conta</button></section>`
  }
  Object.assign(A, {
    syncNow: () => sync(),
    logout: () => { N.logout(); who = null; setCfg({ plano: null }, true); U.socialReset?.(); closeSheet(); draw(); toast('Você saiu. Seus cartões continuam neste aparelho.') },
    swapAcc: () => { closeSheet(); for (const k of KINDS) del(k, [...db[k].keys()], true); N.del('mudou', JSON.stringify([...dirty.keys()])); dirty.clear(); setCfg({ plano: null, account: null, syncAt: '', native: 0, builtins: [], coursesSeeded: false, profile: null, social: null, ptsUp: false, vitUp: null, xp0: true }, true); join() },
    contaExcluir: () => sheet(`<h2>Excluir sua conta?</h2><p>Tudo o que está na nuvem é apagado para sempre, inclusive seu perfil no ranking. O que está neste aparelho continua aqui.</p>${cfg.plano?.compra?.renova ? '<p><b>Sua assinatura não acaba junto.</b> Cancele antes na Play Store, senão a cobrança continua.</p><button class="soft" data-a="lojaGerir">Abrir a Play Store</button>' : ''}<button class="danger solid" data-a="contaExcluirSim">Excluir conta</button><button class="ghost" data-a="closeSheet">Cancelar</button>`),
    contaExcluirSim: async () => { closeSheet(); try { await call('POST', 'rpc/apagar_conta', {}); N.logout(); who = null; setCfg({ plano: null }, true); N.del('mudou', JSON.stringify([...dirty.keys()])); dirty.clear(); setCfg({ account: null, syncAt: '', social: null, ptsUp: false, vitUp: null }, true); U.socialReset?.(); draw(); toast('Conta excluída') } catch (e) { fail(e) } },
  })
  // Ao sair do app, sobe o que falta. Ao voltar, ou quando a internet volta, busca o que mudou em outro aparelho.
  document.addEventListener('visibilitychange', () => { if (document.hidden ? dirty.size : Date.now() - (cfg.syncedAt || 0) > 60000) sync(true) })
  addEventListener('online', () => sync(true))
  if (who && cfg.account === who.id) setTimeout(() => sync(true), 1500)
  void V; void ic; void I; void go
}
