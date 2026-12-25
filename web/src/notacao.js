// Como os lances aparecem na tela: letras internacionais (Nf3), figuras (♘f3) ou letras em português (Cf3).
// Por dentro o app sempre usa a internacional. A troca é só no texto que aparece, em um lugar só, para nenhuma tela ficar de fora.
import { cfg } from './store.js'

const MAPA = { pt: { K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' }, fig: { K: '♔\uFE0E', Q: '♕\uFE0E', R: '♖\uFE0E', B: '♗\uFE0E', N: '♘\uFE0E' } }
const PECA = /(?<![A-Za-zÀ-ú0-9♔-♟])([KQRBN])(?=[a-h]?[1-8]?x?[a-h][1-8](?![0-9A-Za-zÀ-ú]))/g, PROMO = /(?<=[a-h][18]=)[QRBN]/g
export const troca = (t, m = cfg.nota) => { const M = MAPA[m]; return M ? t.replace(PECA, x => M[x]).replace(PROMO, x => M[x]) : t }

const feito = new WeakMap() // nó de texto -> o que eu escrevi nele, para não trocar duas vezes
/** A lição que ensina as letras, e o ajuste que mostra os exemplos, ficam como estão. */
const ensina = e => { if (e.closest('[data-cru]')) return true; const c = e.closest('.body, .q, .opts, .a'); return !!c && /nota[çc][ãa]o|letras? (do|da|vêm|em)|inglês/i.test(c.textContent) }
function no(n) {
  const t = n.data; if (!t || t.length < 3 || feito.get(n) === t || !/[KQRBN]/.test(t)) return
  const novo = troca(t); if (novo === t) return; const e = n.parentElement; if (!e || /^(TEXTAREA|SCRIPT|STYLE|OPTION)$/.test(e.tagName) || ensina(e)) return
  feito.set(n, novo); n.data = novo
}
function anda(r) { if (r.nodeType === 3) return no(r); if (r.nodeType !== 1 || r.closest?.('svg')) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); while (w.nextNode()) no(w.currentNode) }
let vigia = null
/** Liga ou desliga conforme o ajuste. Na internacional não há custo nenhum. */
export function notacao() {
  vigia?.disconnect(); vigia = null; if (!MAPA[cfg.nota]) return
  vigia = new MutationObserver(L => { for (const m of L) if (m.type === 'characterData') no(m.target); else m.addedNodes.forEach(anda) })
  for (const id of ['app', 'layer', 'toast']) { const e = document.getElementById(id); anda(e); vigia.observe(e, { childList: true, subtree: true, characterData: true }) }
}
