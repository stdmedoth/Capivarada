// Junta cada pergunta ao seu contexto (enunciado completo, tabuleiro, desenho ou conversa), para ela fazer sentido fora da lição.
import { CONTEXTO } from './contexto.js'
const norm = s => String(s || '').trim().replace(/\s+/g, ' ')
/** Assinatura antiga do cartão: mantém o mesmo id, e com ele o progresso, quando o enunciado melhora. */
export const assina = c => c.k0 || (norm(c.front)) + '|' + (c.fen || c.dia || '') + '|' + (c.moves || []).join(' ')
/** Guarda a posição. Um "-" no fim diz que não importa de quem é a vez. */
const tab = (o, d, onde) => { const p = d.split(' '); o[onde] = p.slice(0, 6).join(' '); if (p.length > 6) o.semVez = 1 }
const feitas = new WeakSet()
export const usadas = new Set()
export function liga(k, q) {
  if (!q?.front || feitas.has(q)) return; feitas.add(q)
  const C = CONTEXTO[k]; if (!C || ['endgame', 'chess'].includes(q.type)) return
  let m = ''; for (const p in C) if (p.length > m.length && q.front.startsWith(p)) m = p
  if (!m) return
  usadas.add(k + '|' + m); const x = C[m]; q.k0 = assina(q); if (x.f) q.front = x.f
  if (x.d) tab(q, x.d, 'dia')
}
export function ligaCurso(k, c) {
  for (const u of c.units) u.lessons.forEach((l, j) => { const b = l.body; if (!b) return
    // Trecho da aula que cita casas e não tinha tabuleiro: ganha o seu, ou o do trecho anterior.
    const T = CONTEXTO[`${k}:${u.n}:${j}`] || {}; let ant = ''
    for (const s of b.sections || []) { const t = T[s.title]; if (t && !s.demo) { usadas.add(`${k}:${u.n}:${j}|${s.title}`); if (t.d === '=') s.diagram = ant; else tab(s, t.d, 'diagram') } if (s.diagram) ant = s.diagram }
    for (const s of b.sections || []) if (s.check) { liga(k, s.check) }
    for (const q of [...b.quiz || [], ...b.cards || [], ...b.practice || [], ...b.more || []]) liga(k, q) })
}
