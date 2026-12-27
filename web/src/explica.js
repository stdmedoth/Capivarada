// O que cada lance faz, em uma ou duas frases. Lê a posição de verdade: nada aqui é decorado por abertura.
import { Chess } from 'chess.js'
const N = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' }, V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }
const o = t => 'rq'.includes(t) ? 'a ' + N[t] : 'o ' + N[t]
const xy = s => [s.charCodeAt(0) - 97, +s[1] - 1], sq = (x, y) => x < 0 || y < 0 || x > 7 || y > 7 ? null : 'abcdefgh'[x] + (y + 1)
const RET = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIA = [[1, 1], [1, -1], [-1, 1], [-1, -1]], DIR = { r: RET, b: DIA, q: [...RET, ...DIA] }
const no = t => 'rq'.includes(t) ? 'na ' + N[t] : 'no ' + N[t]
const lista = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L.at(-1), Mai = s => s[0].toUpperCase() + s.slice(1)
/** Casas que a peça em s ataca. */
export function ataca(c, s) {
  const p = c.get(s), [x, y] = xy(s); if (!p) return []
  if (p.type === 'p') { const d = p.color === 'w' ? 1 : -1; return [sq(x - 1, y + d), sq(x + 1, y + d)].filter(Boolean) }
  if (p.type === 'n') return [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]].map(([a, b]) => sq(x + a, y + b)).filter(Boolean)
  if (p.type === 'k') return DIR.q.map(([a, b]) => sq(x + a, y + b)).filter(Boolean)
  const O = []; for (const [a, b] of DIR[p.type]) for (let i = 1; i < 8; i++) { const t = sq(x + a * i, y + b * i); if (!t) break; O.push(t); if (c.get(t)) break } return O
}
/** Peça adversária cravada por quem está em s: [casa, o que há atrás]. */
export function crava(c, s) { const p = c.get(s), [x, y] = xy(s); if (!DIR[p.type]) return null; for (const [a, b] of DIR[p.type]) { let f = null; for (let i = 1; i < 8; i++) { const t = sq(x + a * i, y + b * i); if (!t) break; const q = c.get(t); if (!q) continue; if (q.color === p.color) break; if (!f) { f = [t, q.type]; continue } if ((q.type === 'k' || q.type === 'q') && f[1] !== 'p' && f[1] !== 'q' && f[1] !== 'k') return [...f, q.type]; break } } return null }
const casaIni = (p, s, cor) => { const r = cor === 'w' ? '1' : '8'; return s[1] === r && { n: 'bg', b: 'cf', r: 'ah', q: 'd', k: 'e' }[p]?.includes(s[0]) }
const colAberta = (c, f, cor) => { let meu = 0, dele = 0; for (let r = 1; r < 9; r++) { const p = c.get(f + r); if (p?.type === 'p') p.color === cor ? meu++ : dele++ } return meu ? '' : dele ? 'semiaberta' : 'aberta' }

/** fen antes do lance, san, lance anterior (objeto do chess.js, se houver). Devolve texto simples. */
export function explica(fen, san, ant) {
  const a = new Chess(fen); let m; const c = new Chess(fen); try { m = c.move(san) } catch { return '' }
  const eu = m.color, ele = eu === 'w' ? 'b' : 'w', F = [], p = m.piece, up = eu === 'w' ? 1 : -1, R = [], fila = eu === 'w' ? +m.to[1] : 9 - m.to[1]
  if (c.isCheckmate()) return 'Xeque-mate.'
  if (m.san.startsWith('O-O')) return m.san.startsWith('O-O-O') ? 'Roque grande: o rei sai do centro e a torre já cai na coluna d.' : 'Roque: o rei vai para um lugar seguro e a torre entra no jogo.'
  const at = ataca(c, m.to), A = at.map(s => [s, c.get(s)]).filter(([, q]) => q?.color === ele), def = s => c.attackers(s, ele).length, eraAtacada = p !== 'p' && a.attackers(m.from, ele).filter(s => V[a.get(s).type] < V[p] || !a.attackers(m.from, eu).length).length > 0
  // Captura
  if (m.captured) {
    if (m.isEnPassant()) F.push('Captura en passant.')
    else if (ant?.captured && ant.to === m.to) F.push(`Retoma em ${m.to}${p === 'p' && 'cdef'.includes(m.to[0]) && Math.abs(xy(m.to)[0] - 3.5) < Math.abs(xy(m.from)[0] - 3.5) ? ', com o peão indo para o centro' : ''}.`)
    else if (!a.attackers(m.to, ele).length) F.push(`Toma ${o(m.captured)} de ${m.to}, que estava sem defesa.`)
    else if (V[m.captured] > V[p]) F.push(`Toma ${o(m.captured)} de ${m.to} com uma peça de menor valor.`)
    else if (V[m.captured] === V[p] || p === 'b' && m.captured === 'n' || p === 'n' && m.captured === 'b') F.push(p === 'p' ? `Captura em ${m.to} e abre linhas.` : p === m.captured ? `Troca ${'rq'.includes(p) ? 'as ' + N[p] + 's' : 'os ' + N[p] + 's'}.` : `Troca o ${N[p]} pelo ${N[m.captured]} de ${m.to}.`)
    else F.push(`Toma o ${N[m.captured]} de ${m.to}${V[p] > 2 && def(m.to) ? ', entregando material pela iniciativa' : ''}.`)
  }
  if (c.inCheck()) F.push(m.captured ? 'E dá xeque.' : 'Dá xeque, e o adversário é obrigado a responder.')
  if (m.promotion) F.push(`O peão vira ${N[m.promotion]}.`)
  const alvo = A.filter(([s, q]) => q.type !== 'k' && (V[q.type] > V[p] || !def(s))).sort((x, y) => V[y[1].type] - V[x[1].type]), cr = p !== 'p' && crava(c, m.to), crJa = cr && crava(a, m.from)?.[0] === cr[0]
  if (p === 'p') {
    const exp = A.filter(([, q]) => 'nbrq'.includes(q.type)), pp = A.filter(([, q]) => q.type === 'p')
    if (exp.length > 1) R.push(`Garfo de peão: ataca ${lista(exp.map(([s, q]) => `${o(q.type)} de ${s}`))}.`)
    else if (exp.length) R.push(`Ataca ${o(exp[0][1].type)} de ${exp[0][0]} e ganha tempo.`)
    if (!m.captured) {
      const f = m.to[0], duas = Math.abs(m.to[1] - m.from[1]) === 2
      if ('de'.includes(f) && fila === 4 && !exp.length) R.push(pp.length ? `Disputa o centro e desafia o peão de ${pp[0][0]}.` : duas ? `Ocupa o centro${f === 'e' ? ' e abre caminho para o bispo e a dama' : ' e abre caminho para o bispo'}.` : 'Avança no centro.')
      else if ('de'.includes(f) && fila === 5 && !exp.length) R.push(pp.length ? `Rompe o centro e força uma decisão em ${pp[0][0]}.` : `Ganha espaço${f === 'e' ? ` e tira a casa f${eu === 'w' ? 6 : 3} do cavalo` : ' no centro'}.`)
      else if (f === 'c' && fila === 5 && !pp.length && !exp.length) R.push('Ganha espaço na ala da dama.')
      else if ('cf'.includes(f) && fila >= 4 && !exp.length) R.push(pp.length ? `Ataca pela lateral o peão de ${pp[0][0]}.` : `Controla ${f === 'c' ? 'd' : 'e'}${eu === 'w' ? 5 : 4} sem ocupar o centro com ${f === 'c' ? 'o peão d' : 'o peão e'}.`)
      else if ('bg'.includes(f) && fila === 3) { const s = f + (eu === 'w' ? 2 : 7); R.push(c.get((f === 'g' ? 'f' : 'c') + (eu === 'w' ? 1 : 8))?.type === 'b' ? `Prepara o fianqueto: o bispo vai para ${s}, na grande diagonal.` : `Reforça ${f === 'g' ? 'o roque' : 'a ala da dama'}.`) }
      else if ('ah'.includes(f) && fila === 3) { const g = f === 'h' ? 'g' : 'b', s = g + (eu === 'w' ? 4 : 5); if (!exp.length) R.push(`Tira a casa ${s} das peças adversárias${f === 'a' && c.get('b' + (eu === 'w' ? 2 : 7))?.type === 'p' ? ` e prepara b${eu === 'w' ? 4 : 5}` : ''}.`) }
      else if ('cdef'.includes(f) && fila === 3) { const ap = at.filter(s => c.get(s)?.color === eu && 'de'.includes(s[0])), viz = 'cdef'.includes(f) ? sq(xy(m.to)[0] + (f < 'e' ? 1 : -1), xy(m.to)[1] + up) : null, bi = f === 'd' ? 'c' : f === 'e' ? 'f' : null, bs = bi && c.get(bi + (eu === 'w' ? 1 : 8))?.type === 'b'; R.push(ap.length ? `Apoia ${lista(ap.map(s => `${c.get(s).type === 'p' ? 'o peão' : o(c.get(s).type)} de ${s}`))}${bs ? ' e abre a diagonal do bispo' : ''}.` : bs ? `Abre a diagonal do bispo de ${bi}${eu === 'w' ? 1 : 8}.` : `Prepara ${viz} com apoio.`) }
      else if ('abgh'.includes(f) && fila >= 4 && !exp.length) R.push(`Ganha espaço na ala ${f < 'e' ? 'da dama' : 'do rei'}.`)
      if (!R.length) R.push(pp.length ? `Pressiona o peão de ${pp[0][0]}.` : fila >= 6 ? 'Avança em direção à promoção.' : 'Ganha espaço.')
    }
  } else {
    const des = casaIni(p, m.from, eu) && 'nb'.includes(p)
    if (cr && !crJa) R.push(`Crava ${o(cr[1])} de ${cr[0]} ${cr[2] === 'k' ? 'no rei' : 'na dama'}.`)
    if (alvo.length > 1 && !m.captured) R.push(`Ataca ${lista(alvo.slice(0, 2).map(([s, q]) => `${o(q.type)} de ${s}`))} ao mesmo tempo.`)
    else if (alvo.length && !(cr && cr[0] === alvo[0][0])) R.push(`Ataca ${o(alvo[0][1].type)} de ${alvo[0][0]}.`)
    const igual = A.filter(([s, q]) => 'nbr'.includes(q.type) && V[q.type] >= V[p] && s !== cr?.[0] && !alvo.some(x => x[0] === s))
    if (!R.length && igual.length && !m.captured && p !== 'q') R.push(`Pressiona ${o(igual[0][1].type)} de ${igual[0][0]}.`)
    // Desfez uma cravada: antes, um deslizante deles prendia uma peça nossa.
    const pres = b => b.board().flat().filter(q => q && q.color === ele && DIR[q.type]).map(q => crava(b, q.square)?.[0]).filter(Boolean), solta = pres(a).find(s => !pres(c).includes(s) && s !== m.from)
    if (solta && !m.captured && !a.inCheck()) R.push(`Desfaz a cravada ${no(c.get(solta).type)} de ${solta}.`)
    const f7 = eu === 'w' ? 'f7' : 'f2', cen = at.filter(s => ['e4', 'd4', 'e5', 'd5'].includes(s))
    if (des && !R.length) R.push(p === 'b' ? ('bg'.includes(m.to[0]) && fila === 2 ? 'O bispo assume a grande diagonal.' : at.includes(f7) ? `Desenvolve o bispo de olho em ${f7}, o ponto mais fraco.` : `Desenvolve o bispo${cen.length ? ` e controla ${lista(cen)}` : ' e libera a primeira fila'}.`) : `Desenvolve o cavalo${cen.length ? ` e controla ${lista(cen)}` : ''}.`)
    else if (des && R.length === 1) R[0] = R[0].replace(/^(\w)/, x => x.toLowerCase()).replace(/^/, `Desenvolve ${o(p)}: `)
    if (eraAtacada && !m.captured && !c.inCheck()) R.unshift(`${Mai(o(p))} estava atacad${'rq'.includes(p) ? 'a' : 'o'} em ${m.from} e sai para ${m.to}.`)
    if (p === 'r' && !m.captured) { const k = colAberta(c, m.to[0], eu); if (k) R.push(`Ocupa a coluna ${m.to[0]}, ${k}.`); else if (!R.length) { const [x] = xy(m.to), pr = [...Array(8)].map((_, i) => sq(x, i)).find(s => { const q = c.get(s); return q?.color === eu && q.type === 'p' }); R.push(pr ? `Apoia o peão de ${pr} por trás.` : 'Melhora a torre.') } }
    if (p === 'k' && !R.length && !m.captured) R.push(a.inCheck() ? 'O rei sai do xeque.' : 'O rei procura uma casa melhor.')
    // Defendeu algo que estava caindo?
    if (R.length < 2 && !m.captured) { const sal = at.filter(s => { const q = c.get(s); return q?.color === eu && q.type !== 'k' && c.attackers(s, ele).length && a.attackers(s, eu).length < a.attackers(s, ele).length }); if (sal.length && !R.some(x => /por trás/.test(x))) R.push(`Defende ${o(c.get(sal[0]).type)} de ${sal[0]}.`) }
    if (a.inCheck() && !m.captured && p !== 'k' && !R.some(x => /xeque/.test(x))) R.unshift('Bloqueia o xeque.')
    if (!R.length && !m.captured && ['e4', 'd4', 'e5', 'd5'].includes(m.to) && p !== 'k') R.push(`Ocupa ${m.to}, no centro do tabuleiro.`)
    if (!R.length && !m.captured) R.push(p === 'q' ? (cen.length ? `Centraliza a pressão da dama em ${lista(cen.slice(0, 2))}.` : casaIni('q', m.from, eu) ? 'Tira a dama da primeira fila e aproxima as torres.' : 'Reposiciona a dama.') : cen.length ? `Leva ${o(p)} para uma casa mais ativa, com controle de ${lista(cen.slice(0, 2))}.` : `Reposiciona ${o(p)}, a caminho de uma casa melhor.`)
  }
  return [...F, ...R].slice(0, F.length > 1 ? 2 : Math.max(2, F.length)).join(' ')
}
