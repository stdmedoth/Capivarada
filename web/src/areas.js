// Categorias: área > subárea > baralho ou curso > assuntos.
/** Tudo aqui é xadrez: o nome só escolhe a prateleira. */
export const guess = (name, extra = '') => ({ area: 'Xadrez', sub: (SUB.find(([r]) => r.test(name)) || SUB.find(([r]) => r.test(extra)))?.[1] || 'Geral' })
const SUB = [[/abert|defesa|gambito|sicilian/i, 'Aberturas'], [/final|finais|mate/i, 'Finais'], [/t[áa]tic|puzzle/i, 'Tática'], [/partida|capivarada/i, 'Partidas']]
export const DEF = { Xadrez: [1, 'pawn'], Outros: [5, 'spark'] }
const SUBART = [[/cegas/i, 'olho'], [/golpes/i, 'spark'], [/abert/i, 'cavalo'], [/final|finais/i, 'rei'], [/t[áa]t|puzzle/i, 'alvo'], [/partida/i, 'relogio'], [/fund/i, 'pawn']]
export const subArt = (sub, area) => SUBART.find(([r]) => r.test(sub))?.[1] || DEF[area]?.[1] || 'book'
