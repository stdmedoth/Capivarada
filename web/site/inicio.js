// Página de apresentação. O tabuleiro da abertura é jogável: Mate de Légal, com as respostas das pretas prontas.
import './inicio.css'
import qrcode from 'qrcode-generator'
import { Chess } from 'chess.js'
import { boneco } from '../src/elenco.js'

const $ = s => document.querySelector(s)
// ---------- o golpe ----------
const ANTES = 'e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bh5'.split(' ')
const PASSOS = [
  { certo: 'f3e5', resp: 'Bxd1', depois: 'As pretas capturaram a sua dama. Era o que você queria: agora vem xeque.', dica: 'O cavalo de f3 parece preso: se ele sair, a dama cai. E se você deixar cair?' },
  { certo: 'c4f7', resp: 'Ke7', depois: 'O rei só tinha uma casa. Falta um lance para o mate.', dica: 'O bispo de c4 está de olho em um peão ao lado do rei.' },
  { certo: 'c3d5', depois: 'Xeque-mate! Você entregou a dama e ganhou a partida. É o Mate de Légal, um dos golpes que o app ensina.', dica: 'Falta uma peça entrar no ataque: o cavalo de c3.' },
]
const INICIO = $('#txt').textContent, NOME = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' }
let c, i, sel, ult, dica, trava, vez = 0
const zera = () => { c = new Chess(); let m; for (const x of ANTES) m = c.move(x); i = 0; sel = null; ult = [m.from, m.to]; dica = ''; trava = false; vez++; diz(INICIO); $('[data-dica]').hidden = false; $('[data-de-novo]').hidden = true; capi('pensa'); pinta() }
const diz = t => { $('#txt').textContent = t }, capi = (h, pula) => { const e = $('#capi'); e.innerHTML = boneco('capi', { h }); e.classList.remove('pula'); if (pula) { void e.offsetWidth; e.classList.add('pula') } }
function pinta(foco) {
  const L = sel ? c.moves({ square: sel, verbose: true }).map(m => m.to) : [], mate = c.isCheckmate(); let h = ''
  for (let r = 8; r; r--) for (let f = 0; f < 8; f++) {
    const q = 'abcdefgh'[f] + r, p = c.get(q)
    h += `<button type="button" data-q="${q}" tabindex="${q === (foco || 'f3') ? 0 : -1}" aria-label="${q}${p ? `, ${NOME[p.type]} ${p.color === 'w' ? 'branc' : 'pret'}${'qr'.includes(p.type) ? 'a' : 'o'}` : ''}" class="${(f + r) % 2 ? 'e' : ''} ${ult.includes(q) ? 'u' : ''} ${sel === q ? 's' : ''} ${L.includes(q) ? 'd' : ''} ${dica === q ? 'dica' : ''} ${mate && p?.type === 'k' && p.color === 'b' ? 'mate' : ''}">${p ? `<svg viewBox="0 0 40 40" aria-hidden="true"><use href="#${p.color}${p.type}"/></svg>` : ''}</button>`
  }
  $('#tab').innerHTML = h; if (foco) $(`[data-q=${foco}]`).focus({ preventScroll: true })
}
function toca(q, foco) {
  if (trava || i >= PASSOS.length) return
  if (c.get(q)?.color === 'w') { sel = sel === q ? null : q; return pinta(foco) }
  if (!sel || !c.moves({ square: sel, verbose: true }).some(m => m.to === q)) { sel = null; return pinta(foco) }
  const P = PASSOS[i], de = sel; sel = null; dica = ''
  if (de + q !== P.certo) { const t = $('#tab'); t.classList.remove('treme'); void t.offsetWidth; t.classList.add('treme'); diz(i ? 'Dá para jogar, mas o rei escapa. Procure um lance que continue o ataque.' : 'Esse deixa as pretas escaparem. Olhe de novo: o cavalo de f3 está mesmo preso?'); return pinta(foco) }
  const m = c.move({ from: de, to: q }); ult = [m.from, m.to]; i++
  if (!P.resp) { trava = true; diz(P.depois); capi('feliz', true); $('[data-dica]').hidden = true; $('[data-de-novo]').hidden = false; return pinta(foco) }
  trava = true; capi('ok'); diz(i === 1 ? 'Isso! A dama ficou de graça. E as pretas não resistem…' : 'Xeque! O rei precisa sair.'); pinta(foco)
  const v = vez; setTimeout(() => { if (v !== vez) return; const x = c.move(P.resp); ult = [x.from, x.to]; trava = false; diz(P.depois); pinta(foco) }, 1300)
}
$('#tab').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) toca(b.dataset.q, e.detail ? null : b.dataset.q) })
$('#tab').addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], q = e.target.dataset?.q; if (!d || !q) return; e.preventDefault(); const n = String.fromCharCode(q.charCodeAt(0) + d[0]) + (+q[1] + d[1]), b = $(`[data-q=${n}]`); if (b) { e.target.tabIndex = -1; b.tabIndex = 0; b.focus() } })
$('[data-dica]').addEventListener('click', () => { if (trava) return; diz(PASSOS[i].dica); dica = PASSOS[i].certo.slice(0, 2); pinta() })
$('[data-de-novo]').addEventListener('click', zera)
zera()

// ---------- baixar ----------
const { apk, loja } = document.body.dataset, naLoja = loja === 'true', android = /Android/i.test(navigator.userAgent), url = naLoja ? 'https://play.google.com/store/apps/details?id=app.capivarada' : apk
const qr = () => { const q = qrcode(0, 'M'); q.addData(location.origin + location.pathname); q.make(); const m = q.getModuleCount(); let d = ''; for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg class="qr" viewBox="0 0 ${m} ${m}" role="img" aria-label="Código QR desta página"><path d="${d}" fill="#171B3D" shape-rendering="crispEdges"/></svg>` }
for (const a of document.querySelectorAll('[data-baixa]')) { a.href = android ? url : '#baixar'; a.textContent = naLoja ? 'Instalar pela Play Store' : 'Baixar grátis para Android' }
if (android) { if (!naLoja) $('#acao').insertAdjacentHTML('beforeend', '<p>O app ainda não está na Play Store. Abra o arquivo baixado e toque em Instalar: o Android vai pedir a sua permissão.</p>') }
else $('#acao').innerHTML = `${matchMedia('(min-width: 700px)').matches ? `${qr()}<p>Aponte a câmera do seu celular Android para abrir esta página nele.</p>` : '<p>Por enquanto, só para Android. Abra esta página em um celular Android para baixar.</p>'}<a href="${url}">${naLoja ? 'Ver na Play Store' : 'Baixar o arquivo do app (APK)'}</a>`
