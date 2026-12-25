// Formato dos cursos de história: cada capítulo é uma pessoa. Só fatos conhecidos e públicos.
import { Chess } from '../board.js'
import { D } from '../teoria/base.js'
import { U as unidade, K } from '../cursos/base.js'
const q = (front, options, back = '') => ({ type: 'choice', front, options, correct: 0, back })
/** Uma parte do capítulo: título, texto e a pergunta que vem logo depois (a primeira opção é a certa). */
export const P = (title, text, front, options, back) => ({ title, text, diagram: '', ...(front ? { check: q(front, options, back) } : {}) })
/** Partida para ver: "lances | comentário", uma linha por passo. */
export const J = (title, ask, txt, side) => D(title, ask, txt, { side })
/** Ache o golpe: a posição sai da própria partida, depois de n lances. */
export const G = (front, partida, n, quantos, back, side = 'w') => { const L = partida.trim().split('\n').flatMap(x => x.split('|')[0].trim().split(/\s+/)), c = new Chess(); L.slice(0, n).forEach(m => c.move(m)); return { type: 'chess', front, back, fen: c.fen(), side, moves: L.slice(n, n + quantos) } }
export const F = (front, back, fen, side, moves) => ({ type: 'chess', front, back, fen, side, moves })
/** Capítulo: nome, resumo, partes, golpes, o que fica, cartões [pergunta, resposta]. */
export const C = (title, goal, sections, practice, recap, cards) => ({ title, goal, body: { curta: true, historia: true, sections, practice, quiz: [], cards: cards.map(([front, back]) => ({ type: 'basic', front, back })), gen: [], bridge: '', example: null, recap } })
export const U = unidade, curso = o => K({ chess: true, area: 'Xadrez', sub: 'História', ...o })
