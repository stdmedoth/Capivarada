// Cartões em imagem para as redes: vitória, conquista, semana e desafio. Desenhados no aparelho, em canvas.
import { foto } from './duelista.js'
import { boneco as mestre } from './elenco.js'
import { casas } from './cenario.js'

const INK = '#171B3D', carrega = svg => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Não consegui montar a imagem.')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) })
export const TAM = { story: [1080, 1920], post: [1080, 1350] }

/** o: { titulo, sub, cor, cor2, eu, ele, placar, conq, barras, numeros, rodape } */
export async function pinta(tipo, o, formato) {
  await Promise.all(['700 90px Bricolage', '600 40px Figtree', '500 40px Figtree'].map(f => document.fonts.load(f, 'Aç')))
  const [W, H] = TAM[formato], alto = formato === 'story', c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d'), topo = alto ? 250 : 96, base = H - (alto ? 300 : 120)
  g.fillStyle = o.cor; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'alphabetic'
  /** Texto centrado que diminui até caber em duas linhas. Devolve onde terminou. */
  const texto = (t, y, tam, peso, fonte, larg = W - 150, max = 2, x = W / 2, cor = INK) => {
    let L, s = tam; for (;; s -= 4) { g.font = `${peso} ${s}px ${fonte}`; L = ['']; for (const p of t.split(' ')) { const n = L.at(-1) ? L.at(-1) + ' ' + p : p; if (g.measureText(n).width > larg && L.at(-1)) L.push(p); else L[L.length - 1] = n } if (L.length <= max && L.every(l => g.measureText(l).width <= larg) || s < 30) break }
    // Duas linhas parecidas leem melhor que uma cheia e uma sobra.
    if (L.length === 2) { const P = t.split(' '); let b = [1e9]; for (let i = 1; i < P.length; i++) { const a = P.slice(0, i).join(' '), z = P.slice(i).join(' '), m = Math.max(g.measureText(a).width, g.measureText(z).width); if (m < b[0]) b = [m, a, z] } L = b.slice(1) }
    g.fillStyle = cor; L.forEach((l, i) => g.fillText(l, x, y + s * .8 + i * s * 1.06)); return y + s * .8 + (L.length - 1) * s * 1.06 + s * .3
  }
  const boneco = async (vis, pose, x, chao, tam, op) => { const i = await carrega(foto(vis, pose, op)); g.drawImage(i, x - tam / 2, chao - tam * .965, tam, tam) }
  const placa = (x, y, w, h, r, cor) => { g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }

  if (tipo === 'duelo' || tipo === 'desafio') {
    // O palco do duelo, cortado na diagonal de ponta a ponta.
    g.fillStyle = o.cor2; g.beginPath(); g.moveTo(W * .5 + 130, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(W * .5 - 130, H); g.fill()
    const chao = base - (alto ? 130 : 60), tam = alto ? 880 : 760; g.fillStyle = 'rgb(23 27 61 / .1)'; g.fillRect(0, chao - 30, W, H)
    const meu = tipo === 'duelo'
    await boneco(o.eu, meu ? 'festaA' : 'guarda', W * .27, chao, tam, { coroa: meu, rosto: meu ? 'feliz' : 'forca' })
    if (meu) await boneco(o.ele, 'nuca', W * .75, chao, tam * .9, { espelho: true, rosto: 'sorriso' })
    else { const i = await carrega(foto(o.eu, 'parado', { espelho: true, sombra: false })), t = document.createElement('canvas'); t.width = t.height = tam; const q = t.getContext('2d'); q.translate(tam, 0); q.scale(-1, 1); q.drawImage(i, 0, 0, tam, tam); q.globalCompositeOperation = 'source-in'; q.fillStyle = INK; q.fillRect(0, 0, tam, tam); g.globalAlpha = .82; g.drawImage(t, W * .74 - tam / 2, chao - tam * .965); g.globalAlpha = 1; g.font = `700 ${tam * .3}px Bricolage`; g.fillStyle = '#fff'; g.fillText('?', W * .74, chao - tam * .4) }
    let y = texto(o.titulo, topo, alto ? 136 : 116, 700, 'Bricolage'); y = texto(o.sub, y + 6, 46, 600, 'Figtree')
    if (o.placar) { const w = 400, h = 164, py = y + (alto ? 60 : 22); placa(W / 2 - w / 2, py, w, h, h / 2, INK); g.font = '700 116px Bricolage'; g.fillStyle = '#FFC445'; g.fillText(o.placar[0], W / 2 - 108, py + 123); g.fillStyle = '#fff'; g.fillText(o.placar[1], W / 2 + 108, py + 123); g.font = '600 54px Figtree'; g.fillText('×', W / 2, py + 101) }
  }
  if (tipo === 'conq') {
    const cy = alto ? 590 : 450, R = alto ? 540 : 520
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.translate(W / 2, cy); g.fillStyle = 'rgb(255 255 255 / .28)'; for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-150, -1700); g.lineTo(150, -1700); g.fill() } g.restore()
    g.drawImage(await carrega(o.medalha), W / 2 - R / 2, cy - R / 2, R, R)
    const y = texto(o.titulo, cy + R / 2 + (alto ? 40 : 30), alto ? 124 : 110, 700, 'Bricolage'); texto(o.sub, y + 6, 50, 600, 'Figtree')
    if (alto) await boneco(o.eu, 'festaA', W / 2, base + 30, 480, { rosto: 'feliz', medalha: o.medalha })
  }
  if (tipo === 'medalha') {
    // Você com a medalha no peito, ao lado de quem ensinou.
    const chao = base - (alto ? 90 : 40), tam = alto ? 1060 : 860; g.save(); g.translate(W / 2, chao - tam * .4); g.fillStyle = 'rgb(255 255 255 / .28)'; for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-150, -1800); g.lineTo(150, -1800); g.fill() } g.restore()
    g.fillStyle = 'rgb(23 27 61 / .1)'; g.fillRect(0, chao - 30, W, H)
    const p = await carrega(mestre(o.quem, { h: 'feliz' }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1120" ')), pw = tam * .5; g.drawImage(p, W * .745 - pw / 2, chao - pw * 1.135, pw, pw * 1.1667)
    await boneco(o.eu, 'festaA', W * .36, chao, tam, { rosto: 'feliz', medalha: o.medalha })
    const y = texto(o.titulo, topo, alto ? 124 : 108, 700, 'Bricolage', W - 120, 1); texto(o.sub, y + 6, 46, 600, 'Figtree')
  }
  if (tipo === 'semana') {
    let y = texto(o.titulo, topo, alto ? 136 : 116, 700, 'Bricolage', W - 100, 1); y = texto(o.sub, y + 6, 46, 600, 'Figtree') + (alto ? 60 : 24)
    const L = o.numeros, filas = Math.ceil(L.length / 3), linhaN = alto ? 176 : 146, hb = (alto ? 840 : 660) - (filas - 1) * (alto ? 150 : linhaN), x0 = 70, w = W - 140, n = o.barras.length, passo = (w - 90) / n, m = Math.max(1, ...o.barras.map(b => b[1])), ch = y + hb - (o.eixo ? 134 : 96), tamB = alto ? filas > 1 ? 400 : 470 : filas > 1 ? 270 : 340, max = hb - (alto ? filas > 1 ? 470 : 540 : filas > 1 ? 330 : 400) - (o.eixo ? 26 : 0)
    placa(x0, y, w, hb, 56, '#fff'); await boneco(o.eu, 'festaA', W * .5, ch - max - 16, tamB, { rosto: 'feliz' })
    placa(x0 + 45, ch - max - 26, w - 90, 12, 6, INK)
    o.barras.forEach(([d, v], i) => { const h = v ? Math.max(26, v / m * (max - 20)) : 12, x = x0 + 45 + i * passo; placa(x + 12, ch - h, passo - 24, h, Math.min(22, h / 2), v ? v === m ? '#FF7A5C' : INK : '#D3DAEA'); g.fillStyle = INK; g.font = '600 38px Figtree'; g.fillText(d, x + passo / 2, ch + 58) })
    if (o.eixo) { g.fillStyle = 'rgb(23 27 61 / .62)'; g.font = '600 32px Figtree'; g.fillText(o.eixo, W / 2, y + hb - 30) }
    L.forEach(([a, b], i) => { const r = Math.floor(i / 3), nr = Math.min(3, L.length - r * 3), x = 70 + (W - 140) * (i % 3 + .5) / nr, yy = y + hb + (alto ? 46 : 20) + r * linhaN; g.font = `700 ${alto ? 88 : 70}px Bricolage`; g.fillStyle = INK; g.fillText(a, x, yy + (alto ? 74 : 60)); g.font = `600 ${alto ? 36 : 33}px Figtree`; g.fillText(b, x, yy + (alto ? 124 : 104)) })
  }
  if (tipo === 'pos') {
    let y = texto(o.titulo, topo, alto ? 120 : 100, 700, 'Bricolage', W - 120, 1); y = texto(o.sub, y + 4, 46, 600, 'Figtree') + (alto ? 60 : 26)
    const T = W - 120, q = T / 8, X = 60, F = o.fen.split(' ')[0].split('/').map(l => l.replace(/\d/g, n => '.'.repeat(n))), img = {}
    const folha = document.querySelector('svg:has(#wk)'), casa = (c, r) => o.flip ? [7 - c, r] : [c, 7 - r]
    for (const p of new Set(F.join('').replace(/\./g, ''))) { const id = (p < 'a' ? 'w' : 'b') + p.toLowerCase(), n = folha.querySelector('#' + id); img[p] = await carrega(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 40 40">${n.outerHTML}</svg>`) }
    placa(X - 16, y - 16, T + 32, T + 32, 34, INK)
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const [a, b] = casa(c, r), nome = 'abcdefgh'[c] + (r + 1); g.fillStyle = casas()[(c + r) % 2 ? 0 : 1]; g.fillRect(X + a * q, y + b * q, q + .5, q + .5); if (o.last?.includes(nome)) { g.fillStyle = 'rgb(255 196 69 / .55)'; g.fillRect(X + a * q, y + b * q, q + .5, q + .5) } const p = F[7 - r][c]; if (p !== '.') g.drawImage(img[p], X + a * q, y + b * q, q, q) }
    if (o.pe) texto(o.pe, y + T + 30, 42, 600, 'Figtree', W - 120, 1)
  }
  // Assinatura: igual em todos, para a pessoa reconhecer de longe.
  const py = H - (alto ? 230 : 92); g.font = '700 46px Bricolage'; const t = 'Capivarada', w = g.measureText(t).width; g.fillStyle = INK; placa(W / 2 - w / 2 - 74, py, w + 122, 72, 36, INK)
  g.fillStyle = '#FFC445'; g.save(); g.translate(W / 2 - w / 2 - 26, py + 36); g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 : 20, a = i * Math.PI / 4 - Math.PI / 2; g.lineTo(r * Math.cos(a), r * Math.sin(a)) } g.fill(); g.restore()
  g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(t, W / 2 - w / 2 + 14, py + 51)
  return c.toDataURL('image/png')
}
