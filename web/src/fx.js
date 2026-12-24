// Animações: confete e contagem. Respeitam a escolha do usuário e do sistema.
import { cfg } from './store.js'
export const calm = () => cfg.anim === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches
export function confetti(big) {
  if (calm()) return
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = innerWidth, H = innerHeight, k = Math.min(2, devicePixelRatio || 1)
  c.className = 'confetti'; c.width = W * k; c.height = H * k; document.body.append(c); g.scale(k, k)
  const C = ['#FF7A5C', '#FFC445', '#62D292', '#58C9DC', '#8FA4FF', '#C2A0FF', '#FF9CC7', '#171B3D'], n = cfg.anim === 'soft' ? 28 : big ? 130 : 70
  const P = Array.from({ length: n }, (_, i) => ({ x: W * (i % 2 ? .08 : .92), y: H * .62, a: (i % 2 ? -1.05 : -2.09) + (Math.random() - .5) * .8, v: 9 + Math.random() * 11, s: 5 + Math.random() * 7, r: Math.random() * 6, w: (Math.random() - .5) * .4, c: C[i % C.length], q: i % 3 }))
  for (const p of P) { p.vx = Math.cos(p.a) * p.v; p.vy = Math.sin(p.a) * p.v }
  let t0 = performance.now(), last = t0
  const step = t => {
    const d = Math.min(2.5, (t - last) / 16.7); last = t; g.clearRect(0, 0, W, H)
    for (const p of P) { p.vy += .32 * d; p.vx *= .985; p.x += p.vx * d; p.y += p.vy * d; p.r += p.w * d; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; if (p.q === 0) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, 7); g.fill() } else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / (p.q === 1 ? 2 : 1.2)); g.restore() }
    t - t0 < 2600 && P.some(p => p.y < H + 20) ? requestAnimationFrame(step) : c.remove()
  }
  requestAnimationFrame(step)
}
/** Onde foi o último toque: os efeitos saem do dedo. */
export const dedo = { x: innerWidth / 2, y: innerHeight * .6, t: 0 }
document.addEventListener('pointerdown', e => { dedo.x = e.clientX; dedo.y = e.clientY; dedo.t = Date.now() }, { passive: true, capture: true })
const solto = (cls, html = '') => { const e = document.createElement('i'); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; document.body.append(e); return e }
/** Faíscas no acerto, mais fortes conforme as seguidas. */
export function faisca(seg = 1) {
  if (calm() || cfg.anim === 'soft' || Date.now() - dedo.t > 1500) return
  const C = ['#FFC445', '#62D292', '#58C9DC', '#FF9CC7'], n = Math.min(16, 7 + seg), r = 46 + Math.min(seg, 8) * 5
  for (let i = 0; i < n; i++) { const e = solto('faisca'), a = i / n * Math.PI * 2 + Math.random() * .5, d = r * (.7 + Math.random() * .6); e.style.cssText = `left:${dedo.x}px;top:${dedo.y}px;background:${C[i % 4]}`; e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(-50%,-50%) translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(1) rotate(${a * 60}deg)`, opacity: 1, offset: .55 }, { transform: `translate(-50%,-50%) translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d * 1.15 + 18}px) scale(0)`, opacity: 0 }], { duration: 560 + Math.random() * 160, easing: 'cubic-bezier(.15,.8,.4,1)' }).onfinish = () => e.remove() }
}
/** A cor da tela nova se abre a partir do toque, por trás do conteúdo. */
export function onda(antes, depois) {
  if (calm() || !antes || antes === depois) return
  document.querySelectorAll('.onda').forEach(e => e.remove()); const h = document.documentElement, e = solto('onda'), R = Math.hypot(Math.max(dedo.x, innerWidth - dedo.x), Math.max(dedo.y, innerHeight - dedo.y)) * 1.05
  h.style.transition = 'none'; h.style.background = antes; e.style.cssText = `left:${dedo.x - R}px;top:${dedo.y - R}px;width:${R * 2}px;height:${R * 2}px;background:${depois}`
  const fim = () => { h.style.background = ''; e.remove(); requestAnimationFrame(() => { h.style.transition = '' }) }, a = e.animate([{ transform: 'scale(.04)' }, { transform: 'scale(1)' }], { duration: cfg.anim === 'soft' ? 200 : 420, easing: 'cubic-bezier(.3,.6,.2,1)' }); a.onfinish = a.oncancel = fim
}
/** Moedas que sobem do toque até o alto da tela. */
export function moedasVoam(n, svg) {
  if (calm()) return
  const alvo = document.querySelector('.cofre')?.getBoundingClientRect(), tx = alvo ? alvo.left + 16 : innerWidth - 50, ty = alvo ? alvo.top + 20 : 34, q = Math.min(6, 2 + Math.floor(n / 10)), x0 = Date.now() - dedo.t < 4000 ? dedo.x : innerWidth / 2, y0 = Date.now() - dedo.t < 4000 ? dedo.y : innerHeight * .6
  for (let i = 0; i < q; i++) { const e = solto('voa', svg), sx = x0 + (Math.random() - .5) * 70, sy = y0 - 20 + (Math.random() - .5) * 50; e.style.cssText = `left:0;top:0`; e.animate([{ transform: `translate(${x0}px,${y0}px) translate(-50%,-50%) scale(.3)`, opacity: 0 }, { transform: `translate(${sx}px,${sy}px) translate(-50%,-50%) scale(1.15)`, opacity: 1, offset: .28, easing: 'cubic-bezier(.6,0,.8,.4)' }, { transform: `translate(${tx}px,${ty}px) translate(-50%,-50%) scale(.6)`, opacity: 1, offset: .94 }, { transform: `translate(${tx}px,${ty}px) translate(-50%,-50%) scale(.2)`, opacity: 0 }], { duration: 820, delay: i * 70, fill: 'both' }).onfinish = () => e.remove() }
}
export function countUp(el) {
  const to = +el.dataset.count; if (calm() || !(to > 1)) return
  const t0 = performance.now(), T = 500, f = t => { const k = Math.min(1, (t - t0) / T); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(f) }
  requestAnimationFrame(f)
}
