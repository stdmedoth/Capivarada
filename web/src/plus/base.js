// Reforço das lições prontas: ligação com a anterior, exemplo resolvido em passos, resumo e cartões.
export const c = (front, back) => ({ type: 'basic', front, back })
export const w = (front, back) => ({ type: 'typed', front, back })
export const k = (front, back = '') => ({ type: 'cloze', front, back })
/** Múltipla escolha; a primeira opção é a certa. */
export const q = (front, options, back) => ({ type: 'choice', front, options, correct: 0, back })
/** Exemplo resolvido: cada passo diz o que se faz e por quê. */
export const ex = (title, ask, steps) => ({ title, ask, steps })
/** X(ligação com o que veio antes, exemplo, o que fica, cartões, extras) */
export const X = (bridge, example, recap, cards, more = {}) => ({ bridge, example, recap, cards, ...more })
