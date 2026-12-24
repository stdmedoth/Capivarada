// Cursos que nasceram dos baralhos prontos: aqui eles ganham aula antes da pergunta.
import { SEED } from '../seed.js'
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const deck = k => SEED.find(s => s.key === k)
/** Cartões de um assunto do baralho. */
export const doTopico = (k, ...t) => deck(k).cards.filter(c => t.includes(c.topic))
/** Linha de abertura do baralho, pelo nome e pelo lado. */
export const linha = (nome, lado = 'w') => { const c = deck('abert').cards.find(c => c.front === nome && c.side === lado); if (!c) throw new Error('linha ' + nome); return c }
/** Demonstração no tabuleiro: "lances | comentário" separados por linha. */
export const D = (title, ask, txt, o = {}) => { const P = txt.trim().split('\n').map(x => x.split('|').map(y => y.trim())); return { title, text: ask, diagram: '', demo: { ask, fen: o.fen || START, moves: P.map(p => p[0]), steps: P.map(p => p[1]), flip: o.side === 'b' }, check: o.check } }
/** Aula: título, objetivo, ligação, seções, perguntas da aula, cartões, o que fica, exercícios sorteados. */
export const A = (title, goal, bridge, sections, quiz, cards, recap, gen = []) => ({ title, goal, body: { sections, practice: [], quiz, cards, gen, bridge, example: null, recap } })
