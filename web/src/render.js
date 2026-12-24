import DOMPurify from 'dompurify'
import { N } from './store.js'

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const TAG = /<\/?(div|p|br|b|i|u|em|strong|span|img|ul|ol|li|table|thead|tbody|tr|td|th|sub|sup|font|h[1-6]|a|hr|code|pre|blockquote|small|center)\b[^>]*>/i
const BLOCK = /<(?!img\b)\/?[a-z][a-z0-9]*\b[^>]*>/i
const plain = h => h.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')

DOMPurify.addHook('afterSanitizeAttributes', el => {
  if (el.tagName === 'IMG') {
    const s = el.getAttribute('src') || ''
    if (!s.startsWith('data:')) { let n = s; try { n = decodeURIComponent(s) } catch {} el.setAttribute('src', N.mediaGet(n) || N.mediaGet(s) || 'data:,'); el.setAttribute('alt', el.getAttribute('alt') || 'imagem') }
  }
  // Baralhos importados trazem cores e fontes próprias que quebram o tema.
  el.removeAttribute('style'); el.removeAttribute('color'); el.removeAttribute('class'); el.removeAttribute('id')
})

/** Listas com "- " e tabelas com "|", só em texto puro (já escapado). */
function blocks(s) {
  const out = []
  let run = [], kind = ''
  const flush = () => {
    if (kind === 'ul') out.push('<ul>' + run.map(l => `<li>${l.replace(/^\s*[-•]\s+/, '')}</li>`).join('') + '</ul>')
    else if (kind === 'table') {
      const rows = run.filter(l => !/^\s*\|[\s:|-]+\|\s*$/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()))
      out.push('<div><table>' + rows.map((r, i) => `<tr>${r.map(c => i || rows.length < 2 ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('') + '</table></div>')
    }
    run = []; kind = ''
  }
  for (const l of s.split(/\r?\n/)) {
    const k = /^\s*[-•]\s+\S/.test(l) ? 'ul' : /^\s*\|.+\|\s*$/.test(l) ? 'table' : ''
    if (k !== kind) flush()
    if (k) { kind = k; run.push(l) } else out.push(l)
  }
  flush()
  return out.join('\n').replace(/\n*(<ul>.*?<\/ul>|<div><table>.*?<\/table><\/div>)\n*/g, '$1')
}

const drop = (s, keep) => s.replace(/\uE000(\d+)\uE001/g, (m, i) => keep[i])

/** Texto de cartão (puro, HTML, **negrito**, `código`) para HTML seguro. */
export function rich(src) {
  const keep = [], hold = h => `\uE000${keep.push(h) - 1}\uE001`
  const isHtml = TAG.test(src ?? '')
  let s = String(src ?? '')
  s = s.replace(/\[sound:([^\]]+)\]/g, (m, n) => { const d = N.mediaGet(n); return d ? hold(`<audio controls src="${esc(d)}"></audio>`) : '' })
  if (!isHtml) s = esc(s)
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/(?<![*\w\\])\*(?![\s*])([^*\n]+?)(?<![\s*])\*(?![*\w])/g, '<i>$1</i>').replace(/`([^`\n]+)`/g, '<code>$1</code>')
  if (!isHtml) s = blocks(s)
  if (!isHtml || !BLOCK.test(String(src))) s = s.replace(/\r?\n/g, '<br>')
  s = DOMPurify.sanitize(s, { FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'video', 'svg', 'math'], ALLOW_DATA_ATTR: false })
  return drop(s, keep)
}
export const text = src => plain(String(src ?? '').replace(/\[sound:[^\]]+\]/g, '').replace(/<img[^>]*>/gi, '[imagem]').replace(/<(div|p|li)\b/gi, ' <$1')).replace(/\s+/g, ' ').trim()
/** Uma linha para listas e títulos: sem HTML, imagens nem blocos. */
export function line(src) {
  return esc(text(unCloze(src)).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1'))
}
/** Acha as lacunas {{cN::texto::dica}} contando chaves. */
function clozes(src) {
  const s = String(src ?? ''), out = [], re = /\{\{c(\d+)::/g
  for (let m; (m = re.exec(s));) {
    let i = re.lastIndex, d = 0, end = -1, hint = -1
    for (; i < s.length; i++) {
      if (s[i] === '\\') { i++; continue }
      if (s[i] === '{') d++
      else if (s[i] === '}') { if (d) d--; else if (s[i + 1] === '}') { end = i; break } }
      else if (!d && hint < 0 && s.startsWith('::', i)) hint = i
    }
    if (end < 0) continue
    const cut = hint < 0 ? end : hint
    out.push({ at: m.index, end: end + 2, n: +m[1], body: s.slice(re.lastIndex, cut), hint: hint < 0 ? '' : s.slice(hint + 2, end) })
    re.lastIndex = end + 2
  }
  return out
}
const swap = (src, fn) => { const s = String(src ?? ''); let o = '', p = 0; for (const c of clozes(s)) { o += s.slice(p, c.at); o += fn(c, o); p = c.end } return o + s.slice(p) }
export const clozeOrds = s => [...new Set(clozes(s).map(c => c.n))].sort((a, b) => a - b)
export function cloze(src, ord, open) {
  const s = swap(src, c => c.n !== ord ? c.body : open ? `\uE100${c.body}\uE101` : `\uE100${c.hint || '…'}\uE101`)
  return rich(s).replace(/\uE100/g, `<mark class="${open ? 'open' : 'gap'}">`).replace(/\uE101/g, '</mark>')
}
export const clozeText = (src, ord) => clozes(src).filter(c => c.n === ord).map(c => c.body).join(', ')
export const unCloze = src => swap(src, c => c.body)

/** Comparação sem IA: ignora maiúsculas, acentos e pontuação. */
const norm = s => text(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9α-ω+\-/=^<>%]+/g, ' ').trim()
export const same = (a, b) => { const x = norm(a), y = norm(b); return x !== '' && x === y }

