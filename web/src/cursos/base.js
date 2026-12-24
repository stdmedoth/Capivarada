// Forma curta de escrever cursos: N é lição, U é unidade (ganha prova automática), K é curso.
import { c, w, k, q, ex } from '../plus/base.js'
export { c, w, k, q, ex }
/** S(título, texto, pergunta, figura) */
export const S = (title, text, check, fig) => ({ title, text, check, diagram: '', fig })
/** N(título, objetivo, ligação, seções, exemplo, o que fica, questões e cartões, exercícios sorteados) */
export function N(title, goal, bridge, sections, example, recap, items, gen = []) {
  const quiz = [], cards = []; for (const x of items) (x.type === 'choice' && quiz.length < 3 ? quiz : cards).push(x)
  return { title, goal, body: { sections, practice: [], quiz, cards: [...quiz.slice(1), ...cards], gen, bridge, example, recap } }
}
export function U(title, goal, lessons) {
  return { title, goal, lessons: [...lessons, { title: 'Prova: ' + title[0].toLowerCase() + title.slice(1), goal: 'Questões misturadas de toda a unidade.', kind: 'prova', body: { auto: true, sections: [], practice: [], quiz: [], cards: [], gen: [...new Set(lessons.flatMap(l => l.body.gen))] } }] }
}
export const K = o => ({ chess: false, level: 'base', ...o })
