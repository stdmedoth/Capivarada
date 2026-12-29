// Pontos, nível, sequência de dias e missões. Tudo sai das linhas de "dias": uma por dia e por aparelho.
import { db, cfg, put, setCfg, uid } from './store.js'
import * as S from './sched.js'

export const VALE = { rev: [10, 3], q: [5, 1], treino: [2, 0], licao: 50, refaz: 10, prova: 150, lista: 100, ouro: 50, renova: 80, meta: 50, missao: 30, problema: 20, linha: 40, partida: 30, corrida: 60, duelo: 40 }
/** Moedas: ganhos e preços. Elas nunca são vendidas nem trocadas entre pessoas, então ficam só no aparelho e na conta. */
export const MOEDA = { licao: 10, problema: 10, missao: 5, salvar: 50, aposta: 50, premio: 100, duelo: { 5: 10, 10: 20, 15: 30 }, fim: 3, oi: 50, convite: 100 }
const CUT = 4 * 36e5, LIMITE = 100
export const dia = (t = Date.now()) => new Date(t - CUT).toLocaleDateString('sv')
const mais = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toLocaleDateString('sv') }
const area = a => String(a || '').trim() || 'Outros', soma = o => Object.values(o || {}).reduce((a, b) => a + b, 0)
/** Quem quiser mostrar pontos na tela se registra aqui. */
export const aviso = { fn: null }
let run = 0, last = 0, foco = 0

const mine = () => { if (!cfg.dev) setCfg({ dev: uid() }); const id = dia() + ':' + cfg.dev; return structuredClone(db.dias.get(id) || { id, d: dia(), x: {}, n: 0, ok: 0, r: 0, tr: 0, li: 0, ls: 0, pv: 0, c: 0, ms: 0, mi: {}, at: 0 }) }
const save = r => { r.at = Date.now(); put('dias', r) }
const add = (r, a, p) => { r.x[a] = Math.max(0, (r.x[a] || 0) + p) }
/** Junta as linhas de um dia, de todos os aparelhos. */
export function doDia(d = dia(), extra) {
  const o = { d, x: {}, n: 0, ok: 0, r: 0, tr: 0, li: 0, ls: 0, pv: 0, tf: 0, pz: 0, jg: 0, an: 0, ln: 0, c: 0, ms: 0, mi: {}, meta: 0, seq: 0 }
  for (const v of db.dias.values()) { const r = extra?.id === v.id ? extra : v; if (r.d === d) junta(o, r) }
  if (extra && !db.dias.has(extra.id) && extra.d === d) junta(o, extra)
  o.xp = soma(o.x); return o
}
function junta(o, r) { for (const a in r.x) o.x[a] = (o.x[a] || 0) + r.x[a]; for (const k of ['n', 'ok', 'r', 'tr', 'li', 'ls', 'pv', 'ms', 'tf', 'pz', 'jg', 'an', 'ln']) o[k] += r[k] || 0; o.c = Math.max(o.c, r.c || 0); Object.assign(o.mi, r.mi); o.meta ||= r.meta; o.seq ||= r.seq }

/** Uma resposta. Devolve o necessário para desfazer. */
export function hit(a, ok, kind, meta, f) {
  const r = mine(), antes = structuredClone(r), run0 = run, now = Date.now(), L = []; a = area(a)
  const vazio = kind === 'treino' && doDia().tr >= LIMITE
  const [bom, ruim] = VALE[kind], p = vazio ? 0 : f != null ? Math.round(ruim + (bom - ruim) * f) : ok ? bom : ruim // f: acerto parcial, de 0 a 1
  if (!doDia().n) { const s = sequencia().now + 1, b = 5 * Math.min(10, s); if (s > 1 && !doDia().seq) { r.seq = 1; add(r, 'Bônus', b); L.push([`${s} dias seguidos`, b]) } }
  r.n++; if (ok) r.ok++; if (kind === 'rev') r.r++; if (kind === 'treino') r.tr++
  if (last && now - last < 3e5) { r.ms += Math.min(9e4, now - last); foco += now - last } else foco = 0 // foco: tempo seguido, sem parar 5 minutos
  r.fc = Math.max(r.fc || 0, foco); last = now; const h = new Date().getHours(); if (h >= 4 && h < 7) r.cedo = 1; if (h >= 23 || h < 4) r.tarde = 1
  if (p) add(r, a, p)
  run = ok ? run + 1 : 0; r.c = Math.max(r.c, run)
  const c = vazio ? 0 : run === 5 ? 5 : run === 10 ? 10 : run && run % 10 === 0 ? 15 : 0
  if (c) { add(r, a, c); L.push([`${run} acertos seguidos`, c]) }
  if (meta && kind === 'rev') { const d = doDia(dia(), r); if (d.r >= meta && !d.meta) { r.meta = 1; add(r, 'Bônus', VALE.meta); L.push(['Meta do dia cumprida', VALE.meta]) } }
  L.push(...cumpridas(r)); save(r); aviso.fn?.(ok || f ? p : 0, L)
  return () => { run = run0; const cur = mine(); if (cur.id !== antes.id) return; put('dias', { ...antes, at: Date.now() }) }
}
/** Algo concluído: licao, prova, lista, ouro, renova ou refaz. */
export function feito(a, kind) {
  const r = mine(), p = VALE[kind]; add(r, area(a), p); if (['licao', 'prova', 'refaz'].includes(kind)) r.tf = (r.tf || 0) + 1; if (kind === 'licao') r.li++; if (kind === 'prova') r.pv++; if (kind === 'linha') r.ln = (r.ln || 0) + 1
  const L = cumpridas(r); save(r); aviso.fn?.(p, L); return p
}
/** Conta algo do dia: pz (puzzle), jg (partida), an (análise). */
export function marca(k) { const r = mine(); r[k] = (r[k] || 0) + 1; const L = cumpridas(r); save(r); if (L.length) aviso.fn?.(0, L) }
export function listaFeita() { const r = mine(); r.ls++; r.tf = (r.tf || 0) + 1; const L = cumpridas(r); save(r); if (L.length) aviso.fn?.(0, L) }

// ---------- missões ----------
const M = {
  n30: ['Responda 30 perguntas', 30, d => d.n], ok25: ['Acerte 25 respostas', 25, d => d.ok], pt150: ['Ganhe 150 pontos', 150, d => d.xp],
  c10: ['Acerte 10 seguidas', 10, d => d.c], t10: ['Estude por 10 minutos', 10, d => Math.floor(d.ms / 6e4)], c7: ['Acerte 7 seguidas', 7, d => d.c],
  li1: ['Conclua uma lição', 1, d => d.li + d.pv], ls1: ['Faça um desafio da medalha', 1, d => d.ls], pz5: ['Resolva 5 puzzles', 5, d => d.pz], jg1: ['Jogue uma partida', 1, d => d.jg], ln1: ['Aprenda uma linha de abertura', 1, d => d.ln],
}
const seed = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return (h ^ (h >>> 13)) >>> 0 }
/** Missão de outra pessoa, pelo código. */
export const missaoTxt = k => M[k]?.[0]
export function missoes(extra) {
  const d = doDia(dia(), extra), h = seed(d.d)
  const G = [['n30', 'ok25', 'pt150'], ['c10', 't10', 'c7'], ['li1', 'jg1', 'ln1', 'pz5']]
  return G.map((g, i) => { const k = g[(h >>> (i * 5)) % g.length], [t, alvo, f] = M[k]; return { k, t, alvo, tem: Math.min(alvo, f(d)), ok: !!d.mi[k] || f(d) >= alvo, paga: !!d.mi[k] } })
}
function cumpridas(r) { const L = []; for (const m of missoes(r)) if (m.ok && !m.paga) { r.mi[m.k] = 1; (r.mc ??= {})['mi:' + r.d + ':' + m.k] = MOEDA.missao; add(r, 'Bônus', VALE.missao); L.push([`Missão: ${m.t[0].toLowerCase() + m.t.slice(1)}`, VALE.missao]) } return L }

// ---------- sequência ----------
/** A cada 7 dias seguidos você ganha um protetor, até 2. Ele cobre um dia sem estudo. */
export function sequencia(fora) {
  const A = new Set(); for (const r of db.dias.values()) if (r.n || soma(r.x)) A.add(r.d); for (const l of db.logs.values()) A.add(dia(l.t))
  const hoje = dia(), salvos = new Set(), pago = new Set([...Object.keys(livro()).filter(k => k.startsWith('sv:')).map(k => k.slice(3)), ...(fora || [])]); let now = 0, best = 0, prot = 0
  if (A.size) for (let d = [...A].sort()[0]; d <= hoje; d = mais(d, 1)) {
    if (A.has(d)) { now++; if (now % 7 === 0) prot = Math.min(2, prot + 1); best = Math.max(best, now) }
    else if (d < hoje) { if (now && pago.has(d)) salvos.add(d); else if (prot && now) { prot--; salvos.add(d) } else { now = 0 } }
  }
  return { now, best, prot, hoje: A.has(hoje), salvos, ativos: A }
}

// ---------- moedas ----------
// Cada ganho ou gasto tem uma chave única e fica na linha do dia. Juntar aparelhos nunca conta o mesmo ganho duas vezes.
export function livro() { const o = {}; for (const r of db.dias.values()) if (r.mc) for (const k in r.mc) o[k] ??= r.mc[k]; return o }
export const moedas = () => Object.values(livro()).reduce((a, b) => a + b, 0)
/** Lança uma vez só. Devolve false se já existia ou se falta saldo. */
export function moeda(k, n) { const L = livro(); if (k in L || (n < 0 && Object.values(L).reduce((a, b) => a + b, 0) + n < 0)) return false; const r = mine(); (r.mc ??= {})[k] = n; save(r); if (n > 0 && k !== 'oi') aviso.moeda?.(n); return true }
export const extrato = () => [...db.dias.values()].sort((a, b) => (a.d < b.d ? 1 : -1)).flatMap(r => Object.entries(r.mc || {}).reverse().map(([k, n]) => [r.d, k, n]))
/** Dia de ontem perdido, que ainda dá para comprar de volta. n: sequência que volta. */
export function salvavel() {
  const hoje = dia(), ontem = mais(hoje, -1), s = sequencia(); if (s.ativos.has(ontem) || s.salvos.has(ontem)) return null
  const n = sequencia([ontem]).now; if (n - s.now < 2) return null
  return { n, ontem, usados: Object.keys(livro()).filter(k => k.startsWith('sv:' + hoje.slice(0, 7))).length }
}
export const salvar = () => { const s = salvavel(); return !!s && s.usados < 2 && moeda('sv:' + s.ontem, -MOEDA.salvar) }
/** Aposta da semana: estudar 7 dias seguidos a partir do primeiro. Protetor não conta, só estudo. */
export function aposta() {
  const L = livro(), d0 = Object.keys(L).filter(k => k.startsWith('ap:')).map(k => k.slice(3)).sort().at(-1); if (!d0) return null
  const A = sequencia().ativos, hoje = dia(), D = Array.from({ length: 7 }, (_, i) => mais(d0, i))
  return { d0, dias: D.map(d => A.has(d) ? 1 : d < hoje ? -1 : 0), hoje: D.indexOf(hoje), paga: ('ag:' + d0) in L, fim: D[6] }
}
export const apostaVale = a => !!a && !a.paga && !a.dias.includes(-1)
export function apostar() { const a = aposta(); if (apostaVale(a)) return false; const h = dia(); return moeda('ap:' + (a && a.paga && a.fim >= h ? mais(a.fim, 1) : h), -MOEDA.aposta) }
export function confereAposta() { const a = aposta(); return !!a && !a.paga && a.dias.every(x => x > 0) && moeda('ag:' + a.d0, MOEDA.premio) }

// ---------- totais ----------
export const porDia = () => { const o = {}; for (const r of db.dias.values()) o[r.d] = (o[r.d] || 0) + soma(r.x); return o }
export const total = () => [...db.dias.values()].reduce((s, r) => s + soma(r.x), 0)
const precisa = n => 100 * n * (n - 1), TIT = [[1, 'Peão'], [3, 'Peão avançado'], [5, 'Cavalo'], [8, 'Bispo'], [12, 'Torre'], [16, 'Dama'], [20, 'Rei'], [30, 'Lenda']]
export const titulo = n => TIT.filter(t => t[0] <= n).at(-1)[1]
export const nivel = (xp = total()) => { let n = 1; while (precisa(n + 1) <= xp) n++; return { n, t: titulo(n), xp, de: precisa(n), ate: precisa(n + 1), p: (xp - precisa(n)) / (precisa(n + 1) - precisa(n)) } }
export function desde(dias) { const de = mais(dia(), 1 - dias); return [...db.dias.values()].filter(r => r.d >= de) }
export const janela = n => { const L = desde(n); return { xp: L.reduce((s, r) => s + soma(r.x), 0), n: L.reduce((s, r) => s + r.n, 0), min: Math.round(L.reduce((s, r) => s + (r.ms || 0), 0) / 6e4), dias: new Set(L.filter(r => r.n).map(r => r.d)).size } }
export function recordes() { const P = porDia(), D = Object.entries(P).sort((a, b) => b[1] - a[1])[0]; return { sequencia: sequencia().best, dia: D?.[1] || 0, quando: D?.[0] || '', seguidas: Math.max(0, ...[...db.dias.values()].map(r => r.c || 0)) } }
export const ultimos = n => { const P = porDia(); return Array.from({ length: n }, (_, i) => { const d = mais(dia(), i + 1 - n); return [d, P[d] || 0] }) }

/** Quem já estudava antes dos pontos recebe os do histórico, uma vez. */
export function historico(areaDe) {
  if (cfg.xp0) return
  const by = {}, novo = d => by[d] ??= { id: d + ':antes', d, x: {}, n: 0, ok: 0, r: 0, tr: 0, li: 0, ls: 0, pv: 0, c: 0, ms: 0, mi: {}, at: 1 }
  for (const l of db.logs.values()) { const r = novo(dia(l.t)); add(r, areaDe(db.decks.get(l.deckId)), VALE.rev[l.rating > 1 ? 0 : 1]); r.n++; r.r++; if (l.rating > 1) r.ok++; r.ms += Math.min(9e4, l.ms || 0) }
  const d0 = Object.keys(by).sort()[0] || dia()
  for (const c of db.courses.values()) for (const u of c.units) for (const l of u.lessons) if (l.done) { const r = novo(d0); add(r, areaDe(c), l.kind === 'prova' ? VALE.prova : VALE.licao); r[l.kind === 'prova' ? 'pv' : 'li']++ }
  for (const m of db.medals.values()) if (m.level) add(novo(dia(m.at)), 'Outros', VALE.lista)
  for (const r of Object.values(by)) for (const a in r.x) r.x[a] = Math.min(3000, r.x[a])
  put('dias', Object.values(by)); setCfg({ xp0: true })
}
/** Pontos por dia e área, prontos para a nuvem. */
export function linhas(n, conhecida) { const o = {}; for (const r of n ? desde(n) : db.dias.values()) for (const a in r.x) { const k = r.d + '|' + conhecida(a); o[k] = (o[k] || 0) + r.x[a] } return Object.entries(o).map(([k, xp]) => { const [d, a] = k.split('|'); return { dia: d, area: a, xp: Math.min(5000, xp) } }) }
void S
