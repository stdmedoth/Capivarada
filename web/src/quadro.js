// O que aparece junto da pergunta: tabuleiro com as casas citadas marcadas e a legenda das peças.
import { Board } from './board.js'
import { text } from './render.js'
const CASA = /(?<![A-Za-z0-9])[KQRBN]?x?([a-h][1-8])(?![0-9])/g
/** Casas citadas em um texto. */
export const casas = s => [...new Set([...text(s || '').matchAll(CASA)].map(m => m[1]))]
const LETRA = /(?<![A-Za-z0-9])([KQRBN])x?[a-h]?[1-8]?x?[a-h][1-8]/, NOME = { K: 'rei', Q: 'dama', R: 'torre', B: 'bispo', N: 'cavalo' }
/** Diz o que é cada letra de peça usada na pergunta. */
const letras = q => { const t = [q.front, ...q.options || []].map(text).join(' '), u = [...new Set([...t.matchAll(new RegExp(LETRA, 'g'))].map(m => m[1]))]; return u.length ? `<p class="letras">${u.map(x => `<b>${x}</b> é ${x === 'Q' || x === 'R' ? 'a' : 'o'} ${NOME[x]}`).join(', ')}.</p>` : '' }
export const temQuadro = q => !!q.dia
export const quadro = q => `${q.dia ? `<div id="dg"></div>${q.semVez ? '' : `<p class="vezT">Vez das ${q.dia.split(' ')[1] === 'b' ? 'pretas' : 'brancas'}</p>`}` : ''}${q.dia && !['endgame', 'chess'].includes(q.type) ? letras(q) : ''}`
/** Monta o tabuleiro e o que foi citado. feito: já respondeu, então as casas da resposta aparecem em verde. */
export function montaQuadro(q, feito, root = document) {
  const d = root.querySelector('#dg'); let b
  if (q.dia && d) { b = new Board(d, { fen: q.dia, flip: !!q.flip, active: false, marca: casas(q.front.replace(/\{\{c\d+::(.*?)\}\}/g, feito ? '$1' : '')), certa: feito ? casas(q.options ? q.options[q.correct || 0] : q.type === 'cloze' ? '' : q.back) : [] }) }
  return b
}
/** Setas desenhadas pela lição, como o W do cavalo. */
export const comSetas = (b, s) => { if (s.setas) { b.setas = s.setas; b.draw() } return b }
/** No texto perto de um tabuleiro, cada nome de casa vira um botão que acende a casa. */
export function tocaCasas(root, board) {
  if (!root || !board) return
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('button,.board') ? 2 : 1 }), N = []; while (w.nextNode()) N.push(w.currentNode)
  for (const n of N) { const s = n.data; CASA.lastIndex = 0; if (!CASA.test(s)) continue; CASA.lastIndex = 0; const f = document.createDocumentFragment(); let i = 0; for (const m of s.matchAll(CASA)) { f.append(s.slice(i, m.index)); const b = document.createElement('button'); b.type = 'button'; b.className = 'casaT'; b.textContent = m[0]; b.setAttribute('aria-label', `Mostrar ${m[1]} no tabuleiro`); b.onclick = e => { e.stopPropagation(); board.acende(m[1]) }; f.append(b); i = m.index + m[0].length } f.append(s.slice(i)); n.replaceWith(f) }
}
