// O porquê de cada golpe de abertura: onde está o erro, o que o golpe faz e o que se ganha com ele.
// Peças, casas e contas saem da posição. O que só a engine sabe (o lance certo, a ameaça, o fim das trocas) vem de fatos.js.
import { Chess } from 'chess.js'
import { ataca, crava, explica } from '../explica.js'
import { FATOS } from './fatos.js'
const N = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' }, V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }
const fem = t => 'rq'.includes(t), o = t => (fem(t) ? 'a ' : 'o ') + N[t], um = t => (fem(t) ? 'uma ' : 'um ') + N[t], Mai = s => s[0].toUpperCase() + s.slice(1)
const lista = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L.at(-1), outro = c => c === 'w' ? 'b' : 'w'
export const num = (i, s) => `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${s}`
const pecas = c => c.board().flat().filter(Boolean)
const joga = (c, L) => { const x = new Chess(c.fen()), H = []; for (const s of L) H.push(x.move(s)); return [x, H] }
const conta = (c, cor) => { const n = { p: 0, n: 0, b: 0, r: 0, q: 0 }; for (const p of pecas(c)) if (p.color === cor && p.type !== 'k') n[p.type]++; return n }
const muitos = (t, n) => n === 1 ? t === 'q' ? 'a dama' : um(t) : `${n === 2 ? fem(t) ? 'duas' : 'dois' : fem(t) ? ['três', 'quatro', 'cinco', 'seis'][n - 3] : ['três', 'quatro', 'cinco', 'seis'][n - 3]} ${{ p: 'peões', n: 'cavalos', b: 'bispos', r: 'torres', q: 'damas' }[t]}`
/** O saldo de peças entre duas posições, do lado de quem castiga: o que levou e o que entregou. */
function saldo(a, z, eu) {
  const ele = outro(eu), A = conta(a, ele), B = conta(z, ele), C = conta(a, eu), D = conta(z, eu), W = {}, Y = {}
  for (const t of 'qrbnp') { W[t] = A[t] - B[t]; Y[t] = C[t] - D[t] }
  const vira = (X, O) => { for (const t of 'qrbn') while (X[t] < 0) { X[t]++; O[t]++; if (X.p > 0) X.p--; else O.p-- } } // promoção conta como peça ganha
  vira(Y, W); vira(W, Y); for (const X of [W, Y]) if (X.p < 0) { (X === W ? Y : W).p -= X.p; X.p = 0 }
  for (const t of 'qrbnp') { const k = Math.min(W[t], Y[t]); W[t] -= k; Y[t] -= k }
  for (const [s, t] of ['bn', 'nb']) { const k = Math.min(W[s], Y[t]); W[s] -= k; Y[t] -= k }
  const v = X => 'qrbnp'.split('').reduce((n, t) => n + X[t] * V[t], 0), txt = X => lista('qrbnp'.split('').filter(t => X[t] > 0).map(t => muitos(t, X[t])))
  return { d: v(W) - v(Y), leva: txt(W), da: txt(Y) }
}
/** O alvo não tem para onde ir: toda casa dele perde a peça. */
function presa(d, s) {
  const p = d.get(s); if (!p || p.type === 'k' || p.type === 'p' || d.turn() !== p.color) return false
  const eu = outro(p.color), cai = (x, t) => { const At = x.attackers(t, eu); return At.length && (!x.attackers(t, p.color).length || At.some(a => V[x.get(a).type] < V[p.type])) }
  if (!cai(d, s)) return false
  return d.moves({ square: s, verbose: true }).every(m => { if (m.captured && V[m.captured] >= V[p.type]) return false; const x = new Chess(d.fen()); x.move(m); return cai(x, m.to) })
}
/** O que o lance faz contra o rival, em frases curtas. */
function motivos(fen, san, nos, antes) {
  const c = new Chess(fen), d = new Chess(fen), m = d.move(san), eu = m.color, ele = outro(eu), F = [], solto = s => !d.attackers(s, ele).length, al = s => `${o(d.get(s).type)} de ${s}`
  if (d.isCheckmate()) { const ap = 'qrbnp'.includes(m.piece) && d.attackers(m.to, eu).filter(s => s !== m.to)[0], k = pecas(d).find(p => p.type === 'k' && p.color === ele).square, perto = Math.max(Math.abs(k.charCodeAt(0) - m.to.charCodeAt(0)), Math.abs(k[1] - m.to[1])) === 1; return { mate: true, F: [`É xeque-mate: o rei de ${k} não tem casa${ap && perto && m.piece !== 'n' ? `, e ${al(ap)} protege ${o(m.promotion || m.piece)}` : ''}.`] } }
  if (m.promotion) F.push(`O peão chega ao fim e vira ${N[m.promotion]}.`)
  // Linha que se abriu atrás da peça que saiu.
  for (const p of pecas(d)) if (p.color === eu && 'rbq'.includes(p.type) && p.square !== m.to) { const antes = new Set(ataca(c, p.square)), t = ataca(d, p.square).find(s => { const q = d.get(s); return !antes.has(s) && q?.color === ele && (V[q.type] > V[p.type] || q.type !== 'p' && solto(s)) }); if (t) { F.push(d.get(t).type === 'k' ? `Quando ${o(m.piece)} sai, ${o(p.type)} de ${p.square} dá xeque descoberto.` : `Quando ${o(m.piece)} sai, ${o(p.type)} de ${p.square} passa a atacar ${al(t)}.`); break } }
  const tp = m.promotion || m.piece, A = ataca(d, m.to).filter(s => d.get(s)?.color === ele), R = A.filter(s => d.get(s).type === 'k'), T = A.filter(s => { const q = d.get(s).type; return q !== 'k' && (V[q] > V[tp] || q !== 'p' && solto(s)) }).sort((x, y) => V[d.get(y).type] - V[d.get(x).type]), P = A.filter(s => d.get(s).type === 'p' && solto(s) && !T.includes(s))
  const cr = tp !== 'p' && crava(d, m.to), ja = cr && m.piece !== 'p' && crava(c, m.from)?.[0] === cr[0]
  if (m.captured) { const def = c.attackers(m.to, ele).length; F.push(antes?.captured && antes.to === m.to ? `${Mai(o(m.piece))} retoma em ${m.to}.` : `${Mai(o(m.piece))} captura ${o(m.captured)} de ${m.to}${def ? '' : ', que ninguém defendia'}.`) }
  if (R.length && T.length) F.push(`É um garfo: xeque no rei e ataque a ${fem(d.get(T[0]).type) ? 'à' : 'ao'} ${N[d.get(T[0]).type]} de ${T[0]}.`.replace('ataque a ao', 'ataque ao').replace('ataque a à', 'ataque à'))
  else if (T.length > 1) F.push(`Ataca ${lista(T.slice(0, 2).map(al))} ao mesmo tempo, e só dá para salvar um deles.`)
  else if (cr && !ja) F.push(`Crava ${o(cr[1])} de ${cr[0]}: se sair, expõe ${cr[2] === 'k' ? 'o rei' : 'a dama'}.`)
  else if (T.length) F.push(presa(d, T[0]) ? `Ataca ${al(T[0])}, que não tem casa segura para fugir.` : R.length ? '' : `Ataca ${al(T[0])}${P.length ? ` e o peão de ${P[0]}` : ''}.`)
  else if (R.length) F.push(`Dá xeque${P.length && !d.attackers(m.to, ele).length ? ` e ataca o peão de ${P[0]}` : ''}: ${nos ? 'ele é' : 'você é'} obrigado a responder.`)
  if (d.inCheck() && !R.length && !F.some(x => /xeque/.test(x))) F.push('Dá xeque.')
  return { F: F.filter(Boolean), alvo: T[0], T, m, d, so: R.length && !T.length && !m.captured }
}
/** Por que o lance é um erro, olhando o que ele deixou para trás. */
function porQueErra(b0, erro, R, f, retoma, T) {
  const a = new Chess(b0.fen()), m = a.move(erro), ele = m.color, eu = outro(ele), F = [], [, H] = joga(a, R), g = H[0], caps = H.filter(h => h.color === eu && h.captured).map(h => h.to)
  const cruza = (s, t, x) => { const f0 = s.charCodeAt(0), r0 = +s[1], df = Math.sign(t.charCodeAt(0) - f0), dr = Math.sign(t[1] - r0); for (let i = 1; i < 8; i++) { const q = String.fromCharCode(f0 + df * i) + (r0 + dr * i); if (q === x) return true; if (q === t) return false } return false }
  // Abriu uma linha contra si mesmo.
  const rei = pecas(a).find(p => p.type === 'k' && p.color === ele).square
  if ('rbq'.includes(g.piece) && g.from !== m.from && cruza(g.from, g.to, m.from)) F.push(`Ao sair de ${m.from}, ${o(m.piece)} abre o caminho ${fem(g.piece) ? 'da' : 'do'} ${N[g.piece]} até ${g.to}.`)
  // Largou algo que defendia.
  const L = [...new Set([g.to, ...caps.slice(0, 2)])].find(s => s !== m.to && s !== m.from && ataca(b0, m.from).includes(s) && !ataca(a, m.to).includes(s) && (b0.get(s)?.color === ele || s === g.to))
  if (L && !F.length) F.push(`Em ${m.from}, ${o(m.piece)} vigiava ${b0.get(L)?.color === ele ? `${o(b0.get(L).type)} de ${L}` : `a casa ${L}`}. Agora não vigia mais.`)
  // Fechou a volta da própria peça.
  const at = ataca((() => { const x = new Chess(a.fen()); x.move(g); return x })(), g.to).filter(s => a.get(s)?.color === ele && !'pk'.includes(a.get(s).type) && s !== m.to)
  const n = (x, s) => ataca(x, s).filter(t => x.get(t)?.color !== ele).length, fechou = at.find(s => b0.get(s)?.type === a.get(s).type && n(b0, s) > n(a, s))
  if (fechou && !F.length) { const x = new Chess(a.fen()); x.move(g); F.push(`O lance tira casas ${fem(a.get(fechou).type) ? 'da própria' : 'do próprio'} ${N[a.get(fechou).type]} de ${fechou}, que fica ${presa(x, fechou) ? 'sem saída' : 'com menos saídas'}.`) }
  const alcance = g.to === m.to || caps[0] === m.to || T.includes(m.to)
  const vira = !F.length && alcance && m.piece !== 'k'; if (vira) F.push(g.to === m.to ? `Em ${m.to}, ${o(m.piece)} pode ser capturad${fem(m.piece) ? 'a' : 'o'} com vantagem.` : `Em ${m.to}, ${o(m.piece)} vira alvo de ${g.san}.`)
  if (m.captured === 'p' && F.length < 2 && !retoma) F.push(f.p && !vira ? `Leva um peão, mas não vê que ${g.san} já era uma ameaça.` : `Leva um peão, mas permite ${g.san}.`)
  if (f.p && F.length < 2 && !vira && !/já era/.test(F.join())) F.push(`${g.san} já era uma ameaça, e o lance não faz nada contra ela.`)
  if (!F.length && m.piece === 'k') F.push('O rei perde o direito ao roque e fica exposto.')
  if (!F.length) F.push(`O lance não responde a ${g.san}.`)
  return F.slice(0, 2).join(' ')
}
/** Quem ficou melhor quando o material não explica tudo. nos: quem castiga é a pessoa. */
function posicional(z, eu, nos, Hs) {
  const ele = outro(eu), P = pecas(z), F = [], k = P.find(p => p.type === 'k' && p.color === ele).square, damas = P.some(p => p.type === 'q' && p.color === eu)
  const roque = c => Hs.some(h => h.color === c && /^O-O/.test(h.san)), dir = z.getCastlingRights(ele), semR = !dir.k && !dir.q && !roque(ele)
  if (semR && damas && 'cdef'.includes(k[0])) F.push(`${nos ? 'o rei dele' : 'o seu rei'} fica no meio do tabuleiro, sem poder rocar`)
  else if (semR && damas) F.push(`${nos ? 'o rei dele' : 'o seu rei'} fica exposto, sem o roque`)
  else if (roque(eu) && !roque(ele)) F.push(nos ? 'o seu rei já rocou, e o dele ainda não' : 'o rei dele já rocou, e o seu ainda não')
  const casa = { w: { n: ['b1', 'g1'], b: ['c1', 'f1'] }, b: { n: ['b8', 'g8'], b: ['c8', 'f8'] } }, para = c => P.filter(p => p.color === c && casa[c][p.type]?.includes(p.square)).length, pe = para(ele), pm = para(eu)
  if (pe - pm >= 2) F.push(`${nos ? 'ele ainda tem' : 'você ainda tem'} ${pe} peças paradas na casa inicial, e ${nos ? 'você' : 'ele'} ${pm ? `só ${pm}` : 'nenhuma'}`)
  const av = P.find(p => p.color === eu && p.type === 'p' && (eu === 'w' ? +p.square[1] >= 6 : +p.square[1] <= 3)); if (av) F.push(`${nos ? 'o seu' : 'o'} peão de ${av.square} aperta a posição ${nos ? 'dele' : 'sua'}`)
  const alvo = P.filter(p => p.color === ele && !'kp'.includes(p.type) && z.attackers(p.square, eu).length && (!z.attackers(p.square, ele).length || z.attackers(p.square, eu).some(a => V[z.get(a).type] < V[p.type]))); if (alvo.length) F.unshift(`${nos ? o(alvo[0].type) + ' dele' : (fem(alvo[0].type) ? 'a sua ' : 'o seu ') + N[alvo[0].type]} de ${alvo[0].square} está atacad${fem(alvo[0].type) ? 'a' : 'o'}`)
  const col = c => { const n = {}; P.forEach(p => { if (p.type === 'p' && p.color === c) n[p.square[0]] = (n[p.square[0]] || 0) + 1 }); return n }, ce = col(ele), dob = Object.keys(ce).find(x => ce[x] > 1); if (dob && !Object.values(col(eu)).some(x => x > 1)) F.push(`${nos ? 'os peões dele' : 'os seus peões'} da coluna ${dob} ficam dobrados`)
  const bi = c => P.filter(p => p.color === c && p.type === 'b').length; if (bi(eu) === 2 && bi(ele) < 2) F.push(`${nos ? 'você' : 'ele'} fica com os dois bispos`)
  const esp = c => P.filter(p => p.color === c && p.type === 'p' && 'cdef'.includes(p.square[0]) && (c === 'w' ? +p.square[1] >= 4 : +p.square[1] <= 5)).length; if (esp(eu) > esp(ele)) F.push(`${nos ? 'você' : 'ele'} manda no centro`)
  return F
}
const memo = new Map()
/** Tudo o que se diz de um golpe: { erro, parece, golpe, ganho, curto, certo, gan (lance), errI }. l.e: a pessoa é quem erraria. */
export function porque(l) {
  if (memo.has(l.id)) return memo.get(l.id)
  const nos = !l.e, f = FATOS[l.id] || {}, [b0, H0] = joga(new Chess(), l.m.slice(0, l.i)), erro = l.e || l.m[l.i], R = l.e ? l.c : l.m.slice(l.i + 1), [d, [me]] = joga(b0, [erro]), eu = outro(me.color)
  const M = motivos(d.fen(), R[0], nos, me), [z0, H1] = joga(d, R), [z, H2] = joga(z0, z0.isGameOver() ? [] : f.q || []), H = [...H1, ...H2], g = H[0]
  // O golpe
  const G = [...M.F]; let r = H[1]
  if (!M.mate) {
    if (r?.captured && r.to === g.to && V[g.piece] > (g.captured ? V[g.captured] : 0) && H[2]) { const s = motivos(joga(d, R.slice(0, 2))[0].fen(), H[2].san, nos, r); G.splice(1, 9, `É um sacrifício. Se ${nos ? 'ele' : 'você'} captura, vem ${H[2].san}. ${s.F.at(-1) || ''}`.trim()) }
    else if (M.so && H[2]) { const s = motivos(joga(d, R.slice(0, 2))[0].fen(), H[2].san, nos, r); G.push(`Depois de ${r.san}, vem ${H[2].san}. ${s.F[0] || ''}`.trim()) }
    else if (f.t && !(V[g.captured] >= 5) && !/xeque/.test(G.join(' ')) && f.t[0] !== H[2]?.san?.replace(/[+#]/, '') && !(M.alvo && f.t[0].includes('x' + M.alvo))) G.push(`A ameaça é ${f.t[0]}${f.t[1] === 'mate' ? /#/.test(f.t[0]) ? ', com mate' : ', com ataque de mate' : ''}.`)
  }
  if (!G.length) G.push(explica(d.fen(), R[0], me))
  // O resultado
  const S = saldo(b0, z, eu), mate = z.isCheckmate(), forca = l.v === 'mate' || f.f >= 9000 || f.v >= 29000, quem = nos ? 'Você' : 'Ele', X = []; let curto
  const pts = f.f > 150 ? `Na análise, ${nos ? 'você' : 'ele'} fica uns ${Math.min(9, Math.max(2, Math.round(f.f / 100)))} pontos à frente.` : ''
  if (mate) { X.push(f.v < 9000 ? `${nos ? 'Se ele cair em tudo, você' : 'Se você continuar caindo, ele'} dá xeque-mate em ${H.at(-1).to}. Mesmo com a melhor defesa, ${quem.toLowerCase()} fica ${f.v < 160 ? 'melhor' : `uns ${Math.min(9, Math.round(f.v / 100))} pontos à frente`}.` : `${quem} dá xeque-mate em ${H.at(-1).to}.`); curto = nos ? 'Termina em mate' : 'Leva mate' }
  else {
    const usa = H2.length ? ' no fim das trocas' : ''
    if (S.d >= 1) { X.push(nos ? `Você ganha ${S.leva}${S.da ? ` em troca de ${S.da}` : ''}${usa}.` : `Você perde ${S.leva}${S.da ? ` e só recebe ${S.da}` : ''}${usa}.`); curto = `${nos ? 'Ganha' : 'Perde'} ${S.leva}${S.da ? ` por ${S.da}` : ''}` }
    else if (S.d <= -1) X.push(nos ? `Você entrega ${S.da}${S.leva ? ` por ${S.leva}` : ''}, mas o ataque vale mais.` : `Ele entrega ${S.da}${S.leva ? ` por ${S.leva}` : ''}, mas o ataque dele vale mais.`)
    else X.push('O material fica quase igual. A diferença está na posição.')
    if (forca) { X.push(nos ? 'E há mate forçado depois disso.' : 'E depois disso ele tem mate forçado.'); curto = nos ? 'Mate forçado' : 'Leva mate forçado' }
    else if (S.d < 3) { const Q = posicional(z, eu, nos, [...H0, me, ...H]).slice(0, 2); if (Q.length) X.push((S.d >= 1 ? 'Além disso, ' + Q[0] : Mai(Q[0])) + '.' + (Q[1] ? ` ${Mai(Q[1])}.` : '')); curto ||= Q[0] && !/centro|dobrados|aperta/.test(Q[0]) ? Mai(Q[0]) : nos ? 'Você fica bem melhor' : 'Você fica bem pior'; X.push(pts.trim()) }
  }
  const O = { errI: l.i, erro: num(l.i, erro), golpe: num(l.i + 1, R[0]), parece: explica(b0.fen(), erro, H0.at(-1)), porErro: porQueErra(b0, erro, R, f, H0.at(-1)?.captured && H0.at(-1).to === me.to, M.T || []), porGolpe: l.pq ? `${l.pq} ${M.mate || /ataca|xeque|crava|mate|sacrif/i.test(l.pq) ? '' : G.filter(x => !/^É um sac/.test(x)).slice(0, 1).join(' ')}`.trim() : G.slice(0, 3).join(' '), ganho: X.filter(Boolean).join(' '), curto, melhor: f.b && f.b !== erro ? f.b : '' }
  if (l.e) {
    const ok = l.m[l.i], [s0] = joga(b0, [ok]); let v; try { v = new Chess(s0.fen()).move(R[0]) } catch { /* já não dá */ }
    const [w, rep] = f.r || []
    O.certo = num(l.i, ok); O.porCerto = `${explica(b0.fen(), ok, H0.at(-1))} ${!v && H[0].to === me.to ? me.piece === 'p' ? `Sem a troca em ${me.to}, o golpe não existe.` : `Assim você não entrega ${o(me.piece)}.` : !v ? `Agora ${num(l.i + 1, R[0])} nem é possível.` : w >= 120 ? `Se ele tentar ${R[0]} mesmo assim, você responde ${rep} e fica melhor.` : w >= -60 ? `Agora ${R[0]} não funciona: você responde ${rep} e está tudo em ordem.` : f.s >= -80 ? 'A posição segue equilibrada.' : 'Ele ainda fica um pouco melhor, mas você continua no jogo.'}`.trim()
  }
  memo.set(l.id, O); return O
}
