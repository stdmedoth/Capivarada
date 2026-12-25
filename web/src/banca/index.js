// De onde saem as 10 perguntas do desafio da medalha. Cada lição tem fontes próprias: bancos de posições,
// frases de teoria, fatos dos capítulos de história e perguntas geradas e conferidas com as regras do jogo.
import { Chess } from 'chess.js'
import { FINPOS } from '../finpos.js'
import { fromBank } from '../bank.js'
import { TB } from '../tatbanco.js'
import { FUNDTAT } from '../fund/taticas.js'
import { PROPRIOS } from '../puz/proprios.js'
import { prepara } from '../puz/banco.js'
import { posicoes, TREINO } from '../teoria/finaisniveis.js'
import { explica, ataca } from '../explica.js'
import { menor, alcance } from '../widgets.js'
import { ab } from '../aber/catalogo.js'
import { TEORIA } from './teoria.js'
import { GENTE } from './gente.js'

const R = n => Math.floor(Math.random() * n), um = L => L[R(L.length)]
export const mix = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])
const ch = (front, certa, erradas, back = '', x = {}) => { const o = [certa, ...new Set(erradas.filter(e => e !== certa))].slice(0, 4).map(String); return o.length === 4 ? { type: 'choice', front, options: o, correct: 0, back, ...x } : null }
const COR = { w: 'brancas', b: 'pretas' }, NOME = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' }, VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 }
const art = t => 'rq'.includes(t) ? 'a ' + NOME[t] : 'o ' + NOME[t], Mai = s => s[0].toUpperCase() + s.slice(1), CASAS = [...'abcdefgh'].flatMap(c => [...'12345678'].map(r => c + r))
const outro = c => c === 'w' ? 'b' : 'w', escura = s => (s.charCodeAt(0) - 97 + +s[1] - 1) % 2 === 0, pecas = c => c.board().flat().filter(Boolean)
const cheia = f => f.split(' ').length > 4 ? f : f + ' 0 1'

// ---------- bancos ----------
const tarefa = (fen, m) => { fen = cheia(fen); const moves = m.split(' '), s = fen.split(' ')[1], mate = moves.at(-1).endsWith('#'); return { type: 'chess', front: `${s === 'w' ? 'Brancas' : 'Pretas'} jogam e ${mate ? `dão mate em ${Math.ceil(moves.length / 2)}` : 'ganham'}`, back: '', fen, side: s, moves } }
let P0; const PZ = () => P0 ??= PROPRIOS.split('\n').map(l => { const [f, m, r, t] = l.split('|'); return { f, m, r: +r, t: t.split(' ') } }).sort((a, b) => a.r - b.r)
const puro = ({ front, fen, side, moves }) => ({ type: 'chess', front, back: '', fen, side, moves })
/** Peça que joga um lance em notação. */
const quem = s => /^[KQRBN]/.test(s) ? s[0] : s.startsWith('O') ? 'K' : 'P'
const F = {
  /** Problemas de um tema: das lições, das partidas geradas e do banco, os mais fáceis primeiro. so = peças do primeiro (ou do último) lance. */
  tat: (tema, { so, fim, ate = 60, xeque } = {}) => n => {
    const ok = x => x && (!so || so.includes(quem(x.moves[0]))) && (!fim || fim.includes(quem(x.moves.at(-1)))) && (!xeque || /[+#]$/.test(x.moves[0]))
    const L = tema.split(' ').flatMap(t => [...(FUNDTAT[t] || []), ...(TB[t] || [])].map(x => tarefa(x[0], x[1])))
    const Z = tema.split(' ').flatMap(t => PZ().filter(p => p.t.includes(t)).slice(0, so || fim || xeque ? 400 : ate))
    const out = mix(L.filter(ok)).slice(0, n); for (const p of mix(Z)) { if (out.length >= n * 2) break; const x = puro(prepara(p)); if (ok(x)) out.push(x) }
    return mix(out).slice(0, n)
  },
  /** Finais para jogar contra a engine. */
  fin: (tema, alvo) => n => posicoes(tema, alvo, n, R(500)), bank: (tema, alvo) => n => fromBank(tema, alvo, n, R(500)),
  teo: k => n => teoria(k, n), gen: (g, ...a) => n => { const O = [], v = new Set(); for (let i = 0; i < n * 60 && O.length < n; i++) { const x = GER[g](...a), k = x && x.front + (x.fen || x.dia || '') + (x.options?.[0] || ''); if (x && !v.has(k)) { v.add(k); O.push(x) } } return O },
  /** Posições de uma abertura, de linhas sorteadas. */
  ab: (ks, golpe) => n => { const O = []; for (let i = 0; i < 40 && O.length < n; i++) { const a = ab(um(ks.split(' '))), L = golpe && a.golpes.length ? a.golpes : a.linhas, l = um(L), T = perguntas(a, l, L === a.golpes).filter(x => x.type === 'chess' && !O.some(y => y.fen === x.fen)); if (T.length) O.push(um(T.slice(1).length ? T.slice(1) : T)) } return O },
}

// ---------- teoria ----------
let T0; const TE = () => T0 ??= Object.fromEntries(TEORIA.trim().split(/^# /m).filter(Boolean).map(b => { const [h, ...L] = b.trim().split('\n'), [k, t] = h.split(' | '); return [k, { t, sim: L.filter(x => x[0] === '+').map(x => x.slice(2)), nao: L.filter(x => x[0] === '-').map(x => x.slice(2)) }] }))
/** Primeiro uma de cada tipo, para a resposta de uma não entregar a outra. */
function teoria(k, n) {
  const { t, sim, nao } = TE()[k], S = mix(sim), N = mix(nao), O = []
  for (let i = 0; i < 3; i++) O.push(ch(`Sobre ${t}: qual frase está **certa**?`, S[i], mix(nao), '', { teo: S[i] }), ch(`Sobre ${t}: qual frase está **errada**?`, N[i], mix(sim), 'As outras três estão certas.', { teo: N[i] }))
  return O.slice(0, n)
}

// ---------- história ----------
let G0; const GE = () => G0 ??= GENTE.trim().split('\n').map(l => { const [k, nome, f] = l.split(' | '); return { k, c: k.split(':')[0], nome, f: f.split(' ; ') } })
const ELAS = new Set(['lendas:1:3', 'lendas:2:1', 'lendas:2:2', 'lendas:3:3', 'nova:1:0'])
function gente(k, n) {
  const EU = GE().filter(x => x.k === k); if (!EU.length) return []
  const c = k.split(':')[0], O = GE().filter(x => x.k !== k && (ELAS.has(k) ? ELAS.has(x.k) : x.c === c && !ELAS.has(x.k))), out = []
  const de = eu => [...EU.filter(x => x !== eu), ...O]
  for (const [eu, f] of mix(EU.flatMap(e => e.f.map(f => [e, f])))) out.push(ch(`Qual destas frases é sobre **${eu.nome}**?`, Mai(f) + '.', mix(de(eu)).map(o => Mai(um(o.f)) + '.'), '', { teo: f }))
  for (let i = 0; i < 3; i++) { const eu = um(EU), x = um(de(eu)), f = um(x.f); out.splice(1 + i * 2, 0, ch(`Qual destas frases **não** é sobre **${eu.nome}**?`, Mai(f) + '.', mix(eu.f).map(x => Mai(x) + '.'), `Essa é sobre ${x.nome}.`, { teo: f })) }
  return out.filter(Boolean).slice(0, n)
}
/** Lances das partidas mostradas no capítulo. */
function partida(body, n) {
  const O = []
  for (const s of body.sections) if (s.demo?.moves) {
    const L = s.demo.moves.flatMap(x => String(x).trim().split(/\s+/)).filter(Boolean), c = new Chess(s.demo.fen); let i = 0; const X = []
    try { for (const m of L) { const fen = c.fen(), side = c.turn(), r = c.move(m); X.push({ i: i++, fen, side, san: r.san }) } } catch { /* partida com variação */ }
    const eu = X.at(-1)?.side; for (const x of X) if (x.side === eu && x.i > 14 || x.i > X.length - 8 && x.side === eu) O.push({ type: 'chess', front: `Desta partida da lição: qual foi o lance das ${COR[x.side]}?`, back: '', fen: x.fen, side: x.side, moves: [x.san], livro: true, forte: /[x+#]/.test(x.san) })
  }
  const A = mix(O.filter(x => x.forte)), B = mix(O.filter(x => !x.forte)); return [...A, ...B].slice(0, n).map(({ forte, ...x }) => x)
}

// ---------- uma linha de abertura ----------
const num = (m, i) => `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${m[i]}`
/** Tudo o que dá para perguntar sobre uma linha, sempre com posições dela mesma. */
export function perguntas(a, l, golpe) {
  const m = l.m, c = new Chess(), X = [], b = a.base.length, nome = golpe ? `Castigar ${num(m, l.i)}` : l.n, T = [], I = [], RR = [], Z = []
  let ant; m.forEach((san, i) => { const fen = c.fen(), legais = c.moves(), side = c.turn(), r = c.move(san); X.push({ i, fen, san, side, legais, depois: c.fen(), ex: explica(fen, san, ant) }); ant = r })
  const flip = a.lado === 'b', meu = X.filter(x => x.side === a.lado), dele = X.filter(x => x.side !== a.lado)
  for (const x of meu.slice().reverse()) if (x.i > 1) T.push({ type: 'chess', front: `${golpe ? x.i > l.i ? 'Castigue o erro' : a.nome : nome}: ${x.i ? `depois de ${num(m, x.i - 1)}, ` : ''}qual é o seu lance?`, back: x.ex, fen: x.fen, side: x.side, moves: [x.san], livro: true })
  // Opções erradas que enganam: lances das outras variantes que também são possíveis aqui.
  const irmas = [...new Set([...a.linhas, ...a.golpes].flatMap(x => x.m))].filter(s => !m.includes(s)), engana = L => [...mix(L.filter(s => irmas.includes(s))), ...mix(L.filter(s => !m.includes(s)))]
  const EX = [...new Set(X.map(x => x.ex).filter(Boolean))]
  for (const x of X) if (x.i >= Math.min(b - 1, 4) && x.ex) I.push(ch(`O que faz o lance **${num(m, x.i)}** nesta variante?`, x.ex, mix(EX), '', { dia: x.depois, semVez: true, flip }))
  for (const x of dele) if (x.i >= Math.min(b, 5) && !(golpe && x.i === l.i)) RR.push(ch(`Que lance ${flip ? 'as brancas jogam' : 'as pretas jogam'} agora, nesta variante?`, x.san, engana(x.legais), x.ex, { dia: x.fen, flip }))
  if (golpe) Z.push(ch('Qual lance do rival foi o erro que esta linha castiga?', num(m, l.i), mix(dele.filter(x => x.i !== l.i && x.i > 1)).map(x => num(m, x.i)), 'É esse lance que dá a você a vantagem.', { dia: X[l.i].depois, semVez: true, flip }))
  else if (a.linhas.length > 3) Z.push(ch('Que variante é esta?', l.n, mix(a.linhas.filter(x => x !== l && x.n !== l.n)).map(x => x.n), a.nome + '.', { dia: X.at(-1).depois, semVez: true, flip }))
  const k = X.length - 1; Z.push(ch('Qual destes lances **não** aparece nesta variante?', um(irmas) || um(X[k].legais.filter(s => !m.includes(s))), mix(m.slice(2)), ''))
  return [...T, ...[...mix(I), ...mix(RR), ...Z].filter(Boolean)]
}
/** As 10 do desafio de uma linha: 5 lances para achar no tabuleiro e o resto sobre os lances dela. */
export function desafioLinha(a, l, golpe, N = 10) {
  const P = perguntas(a, l, golpe), T = P.filter(x => x.type === 'chess'), Q = P.filter(x => x.type !== 'chess'), tipo = p => Q.filter(x => x.front.startsWith(p)), I = tipo('O que faz'), RR = tipo('Que lance'), Z = Q.filter(x => !I.includes(x) && !RR.includes(x))
  const nt = Math.min(5, T.length), O = mix(T.slice(0, 6)).slice(0, nt), resto = [...I.slice(0, 1), ...RR.slice(0, 1), ...mix(Z).slice(0, 1), ...I.slice(1, 2), ...RR.slice(1), ...I.slice(2), ...T.filter(x => !O.includes(x)), ...Z]
  for (const x of resto) { if (O.length >= N) break; if (!O.includes(x)) O.push(x) }
  return mix(O)
}

export const N_PROVA = 15
/** Prova final de uma abertura: perguntas de todas as linhas, uma volta por linha antes de repetir. Pelo menos 8 são no tabuleiro. */
export function provaAbertura(a, N = N_PROVA) {
  const X = mix([...a.linhas.map(l => [l]), ...a.golpes.map(l => [l, true])]).map(([l, golpe]) => {
    const nome = golpe ? `Castigar ${num(l.m, l.i)}` : l.n, P = perguntas(a, l, golpe).filter(x => x.type === 'chess' || x.dia).map(x => x.type === 'chess' || x.front.startsWith('Que variante') || x.front.startsWith('Qual lance do rival') ? x : { ...x, front: `**${nome}**: ${x.front.replace(', nesta variante?', '?').replace(' nesta variante?', '?')}` })
    // As posições mais fundas da linha primeiro: o começo é igual em todas.
    const T = P.filter(x => x.type === 'chess'), Q = P.filter(x => x.type !== 'chess'); return { T: [...mix(T.slice(0, 3)), ...T.slice(3)], Q: mix(Q) }
  }), O = [], vistas = new Set()
  const tira = L => { while (L.length) { const x = L.shift(), k = (x.fen || x.dia) + (x.type === 'chess' ? '' : x.front.replace(/^.*?: /, '')); if (!vistas.has(k)) { vistas.add(k); return x } } }
  const meta = Math.ceil(N * .55); let n = 0
  for (let v = 0; O.length < N && v < 40; v++) for (const { T, Q } of X) { if (O.length >= N) break; const x = n < meta && (O.length % 2 === 0 || N - O.length <= meta - n) ? tira(T) || tira(Q) : tira(Q) || tira(T); if (x) { O.push(x); if (x.type === 'chess') n++ } }
  return mix(O)
}

// ---------- perguntas geradas ----------
const posicao = () => { const p = um(PZ().slice(0, 1500)); try { return new Chess(prepara(p).fen) } catch { return null } }
const vazio = (ps, vez = 'w', extra = '- -') => { const b = {}; for (const [s, p] of ps) { if (b[s]) return null; b[s] = p } const f = [8, 7, 6, 5, 4, 3, 2, 1].map(r => [...'abcdefgh'].map(c => b[c + r] || '1').join('').replace(/1+/g, x => x.length)).join('/'); try { const c = new Chess(`${f} ${vez} ${extra} 0 1`); return c.isAttacked(pecas(c).find(p => p.type === 'k' && p.color !== vez).square, vez) ? null : c } catch { return null } }
const lance = (front, c, aceita, back = '') => aceita.length ? { type: 'lance', front, back, fen: c.fen(), side: c.turn(), aceita } : null
const XE = []
const emXeque = () => { if (XE.length > 90) return new Chess(um(XE)); const p = um(PZ().slice(0, 1500)), c = new Chess(cheia(p.f)), O = []; for (const m of p.m.split(' ')) { if (m === '-') continue; c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); if (c.inCheck() && !c.isCheckmate()) O.push(c.fen()) } if (!O.length) return null; const f = um(O); XE.push(f); return new Chess(f) }
/** Peças de uma cor que estão atacadas e sem nenhuma defesa. */
const soltas = (c, cor) => pecas(c).filter(p => p.color === cor && p.type !== 'k' && c.isAttacked(p.square, outro(cor)) && !c.attackers(p.square, cor).length)
const peoes = c => pecas(c).filter(p => p.type === 'p'), col = s => s.charCodeAt(0)
const passado = (c, p) => !peoes(c).some(q => q.color !== p.color && Math.abs(col(q.square) - col(p.square)) < 2 && (p.color === 'w' ? q.square[1] > p.square[1] : q.square[1] < p.square[1]))
const isolado = (c, p) => !peoes(c).some(q => q.color === p.color && Math.abs(col(q.square) - col(p.square)) === 1)
const dobrado = (c, p) => peoes(c).some(q => q.color === p.color && q.square !== p.square && q.square[0] === p.square[0])
const TIPOP = { passado: [passado, 'é um peão passado'], isolado: [isolado, 'é um peão isolado'], dobrado: [dobrado, 'é um peão dobrado'] }
const NP = { R: 'A torre', B: 'O bispo', Q: 'A dama', K: 'O rei', N: 'O cavalo' }
const GER = {
  cor: () => { const e = R(2), [A, B] = [CASAS.filter(escura), CASAS.filter(s => !escura(s))]; return e ? ch('Sem olhar o tabuleiro: qual destas casas é **escura**?', um(A), mix(B)) : ch('Sem olhar o tabuleiro: qual destas casas é **clara**?', um(B), mix(A)) },
  diag: () => { const s = um(CASAS), D = alcance('B', s); return ch(`Qual casa está na mesma diagonal de **${s}**?`, um(D), mix(CASAS.filter(x => x !== s && !D.includes(x)))) },
  anda: P => { const s = um(CASAS), D = alcance(P, s); return ch(`${NP[P]} está em **${s}**, com o tabuleiro vazio. Para qual casa ${'RQ'.includes(P) ? 'ela' : 'ele'} vai em um lance?`, um(D), mix(CASAS.filter(x => x !== s && !D.includes(x) && Math.abs(col(x) - col(s)) < 4 && Math.abs(x[1] - s[1]) < 4))) },
  estrela: (P, k = 3) => { const L = mix(CASAS), q = { type: 'estrela', front: `Leve ${P === 'R' || P === 'Q' ? NP[P].replace('A', 'a') : NP[P].replace('O', 'o')} até as estrelas no menor número de lances.`, peca: P, casa: L[0], alvos: L.slice(1, 1 + k), muro: P === 'N' ? L.slice(5, 7) : L.slice(5, 11), back: '' }; const n = menor(q); q.front += ` São ${k}.`; return n >= k && n < (P === 'K' ? 12 : 9) ? { ...q, fen: q.casa + q.alvos } : null },
  cavalo: () => { const [a, b] = mix(CASAS), n = menor({ peca: 'N', casa: a, alvos: [b], muro: [] }); return n > 1 ? ch(`Quantos lances, no mínimo, o cavalo leva de **${a}** a **${b}**?`, n, [n - 1, n + 1, n + 2]) : null },
  ini: () => { const s = um([...'abcdefgh']) + um(['1', '8']), t = 'rnbqkbnr'['abcdefgh'.indexOf(s[0])]; return ch(`No começo da partida, que peça fica em **${s}**?`, Mai(NOME[t]), mix(['r', 'n', 'b', 'q', 'k']).map(x => Mai(NOME[x]))) },
  valor: () => { const L = mix(['q', 'r', 'b', 'n', 'p']).slice(0, 3), q = L.map(t => t === 'q' ? 1 : 1 + R(t === 'p' ? 4 : 2)), n = L.reduce((s, t, i) => s + VAL[t] * q[i], 0), nm = (t, k) => k > 1 ? `${['', '', 'rn'.includes(t) && t === 'r' ? 'duas' : 'dois', 'três', 'quatro'][k]} ${t === 'p' ? 'peões' : NOME[t] + 's'}` : `${'rq'.includes(t) ? 'uma' : 'um'} ${NOME[t]}`, P = L.map((t, i) => nm(t, q[i])); return ch(`Quantos pontos valem juntos ${P[0]}, ${P[1]} e ${P[2]}?`, n, mix([n - 2, n - 1, n + 1, n + 2])) },
  notacao: () => { const c = posicao(), L = c?.moves({ verbose: true }).filter(m => !m.promotion && !m.isKingsideCastle() && !m.isQueensideCastle() && !/^[NRQB][a-h1-8]x?[a-h]/.test(m.san)); if (!L?.length) return null; const cap = L.filter(m => m.captured || /[+#]/.test(m.san)), m = um(cap.length && R(3) ? cap : L), s = m.san, lim = s.replace(/[+#]/, ''), D = m.piece === 'p' ? [m.captured ? lim[0] + lim.slice(2) + 'x' : 'P' + lim, m.captured ? 'P' + lim.slice(1) : m.from + 'x' + m.to, 'N' + (m.captured ? 'x' : '') + m.to, lim + (/[+#]/.test(s) ? '' : '+')] : [um([...'NBRQK'].filter(x => x !== s[0])) + s.slice(1), m.captured ? s.replace('x', '') : s[0] + 'x' + s.slice(1), /[+#]/.test(s) ? lim : s + '+', lim[0] + m.from]; return ch(`${Mai(art(m.piece))} de **${m.from}** vai para **${m.to}**. Como se escreve esse lance?`, s, mix(D), 'O x marca captura, o + marca xeque e o # marca mate.', { dia: c.fen() }) },
  xeque: () => { const c = posicao(), A = c?.moves().filter(s => s.endsWith('+')); return A && A.length && A.length < 3 && !c.moves().some(s => s.endsWith('#')) ? lance('Ache um lance que dá xeque.', c, A) : null },
  nxeques: () => { const c = posicao(); if (!c) return null; const n = c.moves().filter(s => /[+#]$/.test(s)).length; return n > 1 && n < 7 ? ch(`Quantos lances diferentes das ${COR[c.turn()]} dão xeque nesta posição?`, n, mix([n - 1, n + 1, n + 2]), '', { dia: c.fen() }) : null },
  ncapturas: () => { const c = posicao(); if (!c || c.inCheck()) return null; const n = c.moves().filter(s => s.includes('x')).length; return n > 1 && n < 7 ? ch(`Quantas capturas as ${COR[c.turn()]} têm nesta posição?`, n, mix([n - 1, n + 1, n + 2]), '', { dia: c.fen() }) : null },
  sair: tipo => { const c = emXeque(); if (!c) return null; const L = c.moves({ verbose: true }), por = { fugir: L.filter(m => m.piece === 'k' && !m.captured), capturar: L.filter(m => m.piece !== 'k' && m.captured), bloquear: L.filter(m => m.piece !== 'k' && !m.captured) }; if (L.some(m => m.piece === 'k' && m.captured) || !por[tipo].length || por[tipo].length === L.length || L.length < 3) return null; return lance({ fugir: 'O rei está em xeque. Saia dele **fugindo** com o rei.', capturar: 'O rei está em xeque. **Capture** a peça que dá o xeque.', bloquear: 'O rei está em xeque. **Bloqueie** a linha do ataque.' }[tipo], c, por[tipo].map(m => m.san)) },
  nsaidas: () => { const c = emXeque(); if (!c) return null; const n = c.moves().length; return n < 8 ? ch(`O rei das ${COR[c.turn()]} está em xeque. Quantos lances legais existem?`, n, mix([n - 1, n + 1, n + 2]), '', { dia: c.fen() }) : null },
  peao: () => { const c = posicao(), A = c?.moves({ verbose: true }).filter(m => m.piece === 'p' && m.captured).map(m => m.san); return A?.length && A.length < 3 && !c.inCheck() ? lance('Capture uma peça ou um peão **com um peão**.', c, A) : null },
  peaoVai: () => { const f = R(8), r = 2 + R(5), w = R(2), s = 'abcdefgh'[f] + (w ? r : 9 - r), d = w ? 1 : -1, l = +s[1], v = 'abcdefgh'[f + (f ? -1 : 1)]; return R(2) || r === 2 ? ch(`Peão ${w ? 'branco' : 'preto'} em **${s}**, caminho livre e nada para capturar. Quais casas ele alcança?`, r === 2 ? `${s[0]}${l + d} e ${s[0]}${l + 2 * d}` : `Só ${s[0]}${l + d}`, [r === 2 ? `Só ${s[0]}${l + d}` : `${s[0]}${l + d} e ${s[0]}${l + 2 * d}`, `Só ${v}${l + d}`, `${v}${l + d} e ${s[0]}${l + d}`]) : ch(`Peão ${w ? 'branco' : 'preto'} em **${s}**. Em qual destas casas ele pode capturar?`, v + (l + d), [s[0] + (l + d), v + l, v + (l - d)]) },
  promove: () => { const f = um([...'abcdefgh']), g = um([...'abcdefgh'].filter(x => Math.abs(col(x) - col(f)) === 1)), L = mix(CASAS), c = vazio([[f + 7, 'P'], [f + 8, um(['r', 'n', 'b'])], [g + 8, um(['r', 'n', 'b', 'q'])], [L[0], 'K'], [L[1], 'k'], [L[2], 'p']].filter(([s, p]) => !'pP'.includes(p) || !'18'.includes(s[1]))); if (!c || c.inCheck()) return null; const A = c.moves({ verbose: true }).filter(m => m.promotion === 'q').map(m => m.san); return A.length === 1 ? lance('O caminho está fechado. Mesmo assim, promova o peão a dama.', c, A, 'O peão captura na diagonal e promove no mesmo lance.') : null },
  promoSegura: () => { const f = R(7), a = 'abcdefgh'[f], b = 'abcdefgh'[f + 1], L = mix(CASAS), c = vazio([[a + 7, 'P'], [b + 8, um(['r', 'n', 'b'])], [L[0], 'K'], [L[1], 'k'], [L[2], um(['r', 'b', 'n'])]]); if (!c || c.inCheck()) return null; const Q = c.moves({ verbose: true }).filter(m => m.promotion === 'q'), S = Q.filter(m => { const d = new Chess(c.fen()); d.move(m.san); return !d.moves({ verbose: true }).some(x => x.to === m.to) }); return Q.length === 2 && S.length === 1 ? lance('Promova a dama em uma casa onde ela **não** possa ser capturada.', c, [S[0].san]) : null },
  passant: () => { const f = 1 + R(6), w = R(2), L = 'abcdefgh', d = f + (R(2) || -1), [r5, r7, r6] = w ? [5, 7, 6] : [4, 2, 3], K = mix(CASAS.filter(x => x !== L[d] + r6 && x !== L[d] + r7)), c = vazio([[L[f] + r5, w ? 'P' : 'p'], [L[d] + r5, w ? 'p' : 'P'], [K[0], 'K'], [K[1], 'k'], [K[2], w ? 'n' : 'N']], w ? 'w' : 'b', `- ${L[d] + r6}`); if (!c || c.inCheck()) return null; const m = c.moves({ verbose: true }).find(x => x.isEnPassant()); if (!m) return null; return R(2) ? lance(`O peão ${w ? 'preto' : 'branco'} acabou de ir de ${L[d]}${r7} para ${L[d]}${r5}. Capture en passant.`, c, [m.san]) : ch(`O peão ${w ? 'preto' : 'branco'} acabou de ir de ${L[d]}${r7} para ${L[d]}${r5}. Na captura en passant, em que casa o seu peão termina?`, L[d] + r6, [L[d] + r5, L[f] + r6, L[d] + r7], 'O peão passa para a casa que o outro pulou.', { dia: c.fen() }) },
  passantNao: () => { const w = R(2), f = 1 + R(6), L = 'abcdefgh', d = f + (R(2) || -1), r = w ? 5 : 4, r7 = w ? 7 : 2, C = R(3), quem = w ? 'branco' : 'preto', dele = w ? 'preto' : 'branco', o = ['Sim, neste lance', 'Não: já passou um lance', 'Não: ele não andou duas casas', 'Sim, quando quiser']; const t = [`acabou de ir de ${L[d]}${r7} para ${L[d]}${r}`, `foi de ${L[d]}${r7} para ${L[d]}${r}, e depois os dois lados fizeram outro lance`, `acabou de ir de ${L[d]}${w ? 6 : 3} para ${L[d]}${r}`][C]; return ch(`Seu peão ${quem} está em ${L[f]}${r}. O peão ${dele} ${t}. Dá para capturar en passant?`, o[C], o) },
  roque: () => { const P = um(['r', 'b', 'n', 'q']), L = mix(CASAS.filter(s => s[1] > 2)), c = vazio([['e1', 'K'], ['a1', 'R'], ['h1', 'R'], ['a8', 'k'], [L[0], P], ...(R(2) ? [[um(['b1', 'g1', 'd1']), 'N']] : [])], 'w', 'KQ -'); if (!c) return null; const S = c.moves(), p = S.includes('O-O'), g = S.includes('O-O-O'), o = ['Dos dois lados', 'Só o pequeno', 'Só o grande', 'Nenhum']; return ch('Rei e torres brancas ainda não se moveram. Que roque é possível agora?', o[p && g ? 0 : p ? 1 : g ? 2 : 3], o, 'O rei não pode estar em xeque, passar por casa atacada nem parar em uma. E o caminho até a torre precisa estar livre.', { dia: c.fen() }) },
  afoga: () => { const L = mix(CASAS), k = um(CASAS.filter(s => /[ah]|[18]/.test(s))), c = vazio([[L.find(s => s !== k && Math.max(Math.abs(col(s) - col(k)), Math.abs(s[1] - k[1])) === 2 + R(2)), 'K'], [L[1], 'Q'], [k, 'k'], ...(R(2) ? [[L[2], 'P']].filter(([s]) => !'18'.includes(s[1])) : [])]); if (!c || c.inCheck()) return null; const M = c.moves().filter(s => s[0] === 'Q').map(s => { c.move(s); const e = c.isStalemate(); c.undo(); return [s, e] }), A = M.filter(x => x[1]), B = M.filter(x => !x[1] && x[0][0] === 'Q'); return A.length ? ch('As brancas estão ganhando. Qual destes lances **afoga** o rei preto e joga a vitória fora?', um(A)[0], mix(B).map(x => x[0]), 'O rei preto fica sem lances e sem estar em xeque: empate.', { dia: c.fen() }) : null },
  solta: () => { const c = posicao(); if (!c) return null; const cor = outro(c.turn()), S = soltas(c, cor), O = pecas(c).filter(p => p.color === cor && p.type !== 'k' && !S.includes(p)); return S.length === 1 ? ch(`Qual peça ou peão das ${COR[cor]} está atacado e **sem nenhuma defesa**?`, S[0].square, mix(O).map(p => p.square), '', { dia: c.fen() }) : null },
  minhaSolta: () => { const c = posicao(); if (!c || c.inCheck()) return null; const cor = c.turn(), S = soltas(c, cor), O = pecas(c).filter(p => p.color === cor && p.type !== 'k' && !S.includes(p)); return S.length === 1 ? ch(`O que o rival ameaça? Ache a peça ou o peão das ${COR[cor]} que está atacado e sem defesa.`, S[0].square, mix(O).map(p => p.square), '', { dia: c.fen() }) : null },
  foge: () => { const c = posicao(); if (!c || c.inCheck()) return null; const S = soltas(c, c.turn()).filter(p => p.type !== 'p'); if (S.length !== 1) return null; const A = c.moves({ verbose: true }).filter(m => { if (m.from !== S[0].square) return false; const d = new Chess(c.fen()); d.move(m.san); return !d.isAttacked(m.to, d.turn()) }).map(m => m.san); return A.length && A.length < 7 ? lance(`${Mai(art(S[0].type))} de ${S[0].square} está em perigo. Leve-${'rq'.includes(S[0].type) ? 'a' : 'o'} para uma casa segura.`, c, A) : null },
  protege: () => { const c = posicao(); if (!c || c.inCheck()) return null; const cor = c.turn(), S = soltas(c, cor).filter(p => p.type !== 'q'); if (S.length !== 1) return null; const A = c.moves({ verbose: true }).filter(m => { if (m.from === S[0].square || m.captured) return false; const d = new Chess(c.fen()); d.move(m.san); return d.attackers(S[0].square, cor).length && !(d.isAttacked(m.to, d.turn()) && !d.attackers(m.to, cor).length) }).map(m => m.san); return A.length && A.length < 7 ? lance(`${Mai(art(S[0].type))} de ${S[0].square} está sem defesa. **Proteja** sem ${'r'.includes(S[0].type) ? 'movê-la' : 'movê-lo'}.`, c, A) : null },
  conta: () => { const c = posicao(); if (!c) return null; const cor = um(['w', 'b']), C = CASAS.filter(s => { const n = c.attackers(s, cor).length; return n > 1 && n < 5 }); if (!C.length) return null; const s = um(C), n = c.attackers(s, cor).length; return ch(`Quantas peças e peões das ${COR[cor]} atacam ou defendem a casa **${s}**?`, n, mix([n - 1, n + 1, n + 2]), `São: ${c.attackers(s, cor).join(', ')}.`, { dia: c.fen(), semVez: true }) },
  peca: (k) => { const c = posicao(); if (!c) return null; const [f, t] = TIPOP[k], A = peoes(c).filter(p => f(c, p)), B = peoes(c).filter(p => !f(c, p)); return A.length && B.length > 2 ? ch(`Qual destes ${t}?`, um(A).square, mix(B).map(p => p.square), '', { dia: c.fen(), semVez: true }) : null },
  coluna: () => { const c = posicao(); if (!c) return null; const ab = [...'abcdefgh'].filter(f => !peoes(c).some(p => p.square[0] === f)), fe = [...'abcdefgh'].filter(f => !ab.includes(f)); return ab.length && fe.length > 2 ? ch('Qual destas colunas está **aberta**?', 'Coluna ' + um(ab), mix(fe).map(f => 'Coluna ' + f), 'Coluna aberta não tem nenhum peão.', { dia: c.fen(), semVez: true }) : null },
  posto: () => { const c = posicao(); if (!c) return null; const w = um(['w', 'b']), d = w === 'w' ? 1 : -1, P = peoes(c), bom = s => { const x = col(s), y = +s[1]; return P.some(p => p.color === w && Math.abs(col(p.square) - x) === 1 && +p.square[1] === y - d) && !P.some(p => p.color !== w && Math.abs(col(p.square) - x) === 1 && (p.square[1] - y) * d > 0) }, Z = CASAS.filter(s => (w === 'w' ? '56' : '34').includes(s[1]) && c.get(s)?.type !== 'p'), A = Z.filter(bom), B = Z.filter(s => !bom(s)); return A.length && B.length > 2 ? ch(`Qual destas casas é um posto avançado para um cavalo das ${COR[w]}: protegida por peão e fora do alcance dos peões rivais?`, um(A), mix(B), '', { dia: c.fen(), semVez: true }) : null },
  cega: n => { const c = posicao(); if (!c) return null; const f = c.fen(), M = []; for (let i = 0; i < n; i++) { const L = c.moves(), k = um(L.filter(s => /x/.test(s)).length && R(2) ? L.filter(s => /x/.test(s)) : L); if (!k) return null; M.push([c.move(k), k]) } const alvo = um([...M.map(m => m[0].to), M[0][0].from]), p = c.get(alvo), nm = p ? `${Mai(NOME[p.type])} das ${COR[p.color]}` : 'Nada: ficou vazia', O = mix(['p', 'n', 'b', 'r', 'q', 'k'].flatMap(t => ['w', 'b'].map(q => `${Mai(NOME[t])} das ${COR[q]}`))); return ch(`Imagine, sem mover: **${M.map(m => m[1]).join(' ')}**. O que haverá em **${alvo}**?`, nm, [...(p ? ['Nada: ficou vazia'] : []), ...O], '', { dia: f }) },
  xadrezCego: () => { const a = ab(um(['italiana', 'ruy', 'francesa', 'carokann', 'gdr', 'najdorf', 'londres', 'eslava'])), l = um(a.linhas), n = 7 + R(3), c = new Chess(); l.m.slice(0, n).forEach(m => c.move(m)); const cor = um(['w', 'b']), P = peoes(c).filter(p => p.color === cor && 'cdef'.includes(p.square[0])), S = new Set(P.map(p => p.square)), V = [...'cdef'].flatMap(f => [2, 3, 4, 5, 6, 7].map(r => f + r)).filter(s => !S.has(s)), t = l.m.slice(0, n).map((m, i) => i % 2 ? m : `${i / 2 + 1}. ${m}`).join(' '); return P.length ? ch(`Sem tabuleiro, acompanhe: **${t}**. Em qual casa há um peão das ${COR[cor]}?`, um(P).square, mix(V)) : null },
}

// ---------- o que cada lição usa ----------
const { tat, fin, bank, teo, gen, ab: abq } = F
const g = gen, MATE = p => [tat('m1', { fim: p }), tat('m2', { fim: p })]
const M = {
  // 1. tabuleiro e peças
  '0:0': [g('cor'), g('diag'), g('ini')], '0:1': [g('anda', 'R'), g('estrela', 'R')], '0:2': [g('anda', 'B'), g('estrela', 'B', 2), g('diag')], '0:3': [g('anda', 'Q'), g('estrela', 'Q', 4)], '0:4': [g('anda', 'K'), g('estrela', 'K', 2)], '0:5': [g('anda', 'N'), g('estrela', 'N', 2), g('cavalo')],
  '0:6': [g('peaoVai'), g('peao'), teo('peao')], '0:7': [g('ini'), g('cor')], '0:8': [g('valor'), g('ncapturas')], '0:9': [g('ncapturas'), g('peao'), tat('solta')],
  '1:0': [g('promove'), g('promoSegura'), tat('promocao')], '1:1': [teo('subpromo'), g('promoSegura'), g('afoga')], '1:2': [g('passant'), g('passantNao')], '1:3': [g('roque')], '1:4': [g('roque')], '1:5': [g('roque')], '1:6': [g('notacao')],
  '2:0': [g('xeque'), g('nxeques')], '2:1': [g('sair', 'fugir'), g('nsaidas')], '2:2': [g('sair', 'bloquear'), g('nsaidas')], '2:3': [g('sair', 'capturar'), g('nsaidas')], '2:4': [tat('m1')], '2:5': [tat('m1', { fim: 'Q' }), fin('dama', 'win')], '2:6': [fin('escada', 'win'), teo('mates'), tat('m1', { fim: 'R' })], '2:7': [fin('torre', 'win'), teo('mates'), tat('m1', { fim: 'R' })], '2:8': MATE('PNB'), '2:9': [tat('m1'), g('nsaidas'), g('nxeques')],
  '3:0': [g('afoga'), teo('afog')], '3:1': [teo('insuf'), teo('material')], '3:2': [teo('repet'), teo('perpetuo')], '3:3': [teo('perpetuo'), g('nxeques'), teo('repet')], '3:4': [teo('acordo'), teo('insuf')], '3:5': [g('afoga'), fin('dama', 'win'), teo('afog')],
  '4:0': [g('solta'), tat('solta')], '4:1': [g('conta')], '4:2': [teo('troca'), g('conta'), g('valor')], '4:3': [g('foge'), g('minhaSolta')], '4:4': [g('protege'), g('conta')], '4:5': [g('sair', 'bloquear'), g('sair', 'capturar')], '4:6': [teo('defesadupla'), g('foge'), g('protege')], '4:7': [g('minhaSolta'), g('foge')], '4:8': [g('nxeques'), g('ncapturas'), tat('m1 solta')], '4:9': [g('foge'), g('minhaSolta'), teo('damaespera')],
  '5:0': [g('cor')], '5:1': [g('diag'), g('anda', 'B')], '5:2': [g('cavalo'), g('anda', 'N')], '5:3': [g('xadrezCego')], '5:4': [g('cega', 1)], '5:5': [g('cega', 3)],
  '6:0': [tat('corredor'), tat('m2', { fim: 'RQ' })], '6:1': [teo('respiro'), tat('corredor'), tat('m1', { fim: 'R' })], '6:2': MATE('N'), '6:3': MATE('NQ'), '6:4': MATE('RN'), '6:5': MATE('RN'), '6:6': MATE('B'), '6:7': MATE('RB'), '6:8': MATE('Q'), '6:9': [teo('pastor'), tat('m1', { fim: 'Q' }), abq('italiana doiscavp')], '6:10': [tat('m1'), tat('m2')], '6:11': [tat('m2')],
  '7:0': [tat('garfo', { so: 'N' })], '7:1': [g('cor'), g('cavalo'), tat('garfo', { so: 'N' })], '7:2': [tat('garfo', { so: 'P' }), g('peao')], '7:3': [tat('garfo', { so: 'Q' })], '7:4': [tat('garfo', { so: 'RBK' })], '7:5': [g('foge'), tat('garfo')], '7:6': [tat('garfo duplo')],
  '8:0': [tat('cravada')], '8:1': [tat('cravada')], '8:2': [tat('cravada')], '8:3': [tat('cravada'), g('foge')], '8:4': [tat('espeto')], '8:5': [tat('espeto linha')], '8:6': [tat('cravada espeto linha')],
  '9:0': [tat('descoberto')], '9:1': [tat('descoberto', { xeque: 1 }), tat('duplo descoberto')], '9:2': [tat('duplo'), tat('descoberto', { xeque: 1 })], '9:3': [tat('defensor desvio')], '9:4': [tat('desvio')], '9:5': [tat('atracao')], '9:6': [tat('desvio defensor')], '9:7': [tat('quieto')], '9:8': [tat('presa')], '9:9': [tat('sac')], '9:10': [tat('garfo cravada descoberto desvio sac')],
  '10:0': [teo('centro'), abq('italiana gdr ruy')], '10:1': [teo('desenvolver'), abq('italiana escocesa quatrocav')], '10:2': [teo('rocar'), abq('italiana ruy'), g('roque')], '10:3': [teo('repetir'), abq('italiana escocesa', 1)], '10:4': [teo('f7'), abq('figado evans', 1)], '10:5': [teo('damaespera'), abq('escandb')], '10:6': [teo('conectar'), abq('gdr londres')], '10:7': [teo('peoesab'), g('peca', 'isolado'), g('peca', 'dobrado')], '10:8': [teo('abfech'), abq('escocesa gdr')], '10:9': [teo('sairlivro'), abq('italiana caroclas philidorb', 1)], '10:10': [teo('armad'), abq('italiana philidorb petrovb letaob', 1)],
  '11:0': [teo('pastor'), abq('italiana doiscavp'), tat('m1', { fim: 'Q' })], '11:1': [teo('louco'), tat('m1', { fim: 'Q' })], '11:2': [teo('legal'), abq('philidorb italiana', 1)], '11:3': [teo('arca'), abq('ruymorphy')], '11:4': [teo('elefante'), abq('gdrp', 1)], '11:5': [teo('laskeralbin'), abq('albin', 1)], '11:6': [teo('englund'), abq('englundb')], '11:7': [teo('vara'), abq('berlim')], '11:8': [teo('b5c6'), abq('escandb')], '11:9': [teo('naocair'), abq('petrovb letaob elefanteb', 1)],
  '12:0': [teo('passado'), g('peca', 'passado')], '12:1': [teo('isolado'), g('peca', 'isolado')], '12:2': [teo('dobrados'), g('peca', 'dobrado')], '12:3': [teo('atrasado'), g('peca', 'isolado')], '12:4': [teo('corrente'), abq('francavb')], '12:5': [teo('colaberta'), g('coluna')], '12:6': [teo('dobrartorres'), g('coluna'), tat('m2', { fim: 'R' })], '12:7': [teo('posto'), g('posto')], '12:8': [teo('bombispo'), abq('francav')], '12:9': [teo('parbispos'), tat('m2', { fim: 'B' }), g('diag')], '12:10': [teo('piorpeca'), tat('quieto')], '12:11': [teo('trocarnao'), teo('troca'), g('valor')], '12:12': [teo('espaco'), abq('francavb caroav')], '12:13': [teo('atacarrei'), tat('m2 sac')],
  '13:0': [teo('calma'), g('nsaidas'), g('minhaSolta')], '13:1': [teo('trocaatac'), g('sair', 'capturar')], '13:2': [teo('contracentro'), abq('dragao indiareip')], '13:3': [teo('devolver'), g('foge')], '13:4': [teo('h7'), tat('sac', { so: 'B' })], '13:5': [teo('fortaleza'), bank('minor', 'draw')], '13:6': [teo('profilaxia'), g('minhaSolta'), tat('quieto')],
  '14:0': [teo('carlsbad'), abq('gdrtroc')], '14:1': [teo('corrfranc'), abq('francavb francav')], '14:2': [teo('sicab'), abq('sicaberta classicasic')], '14:3': [teo('indiarei'), abq('indiareip irdclas')], '14:4': [teo('iqp'), abq('alapin tarrasch caropanov')], '14:5': [teo('opostos'), abq('dragaob dragao')],
  '15:0': [teo('reiativo'), fin('reiativo', 'win')], '15:1': [teo('quadrado'), bank('pawns', 'win')], '15:2': [teo('oposicao'), bank('kpk', 'draw'), bank('kpk', 'win')], '15:3': [teo('reifrente'), bank('kpk', 'win')], '15:4': [fin('dama', 'win'), g('afoga'), teo('mates')], '15:5': [fin('torre', 'win'), teo('mates')], '15:6': [teo('atrastorre'), bank('rook', 'win')], '15:7': [teo('boc'), fin('boc', 'draw')], '15:8': [teo('doispeoes'), fin('dois', 'win')], '15:9': [teo('naodesistir'), bank('rook', 'draw'), g('afoga')],
  '16:0': [teo('rotina'), g('minhaSolta'), g('nxeques')], '16:1': [teo('candidatos'), tat('quieto')], '16:2': [teo('calcular'), g('cega', 3), tat('m2')], '16:3': [teo('porque'), g('minhaSolta'), tat('solta')], '16:4': [teo('tempo'), tat('m1')], '16:5': [teo('vantagem'), bank('rook', 'win'), g('afoga')], '16:6': [teo('desvantagem'), bank('rook', 'draw')], '16:7': [teo('analisar'), g('solta'), tat('defensor')], '16:8': [teo('estudar'), tat('garfo')], '16:9': [teo('formatura'), tat('garfo cravada m2 sac')],
}
const OUT = {
  'finais:0:0': [teo('quadrado')], 'finais:0:1': [teo('oposicao')], 'finais:0:2': [teo('chave'), teo('ptorre')], 'finais:1:0': [teo('freeze')], 'finais:1:1': [teo('freeze')], 'finais:1:2': [teo('escape')], 'finais:2:0': [teo('zug')], 'finais:2:1': [teo('ruptura')], 'finais:3:0': [teo('mates')], 'finais:3:1': [teo('philidor')], 'finais:3:2': [teo('lucena')], 'finais:3:3': [teo('dxp'), teo('bispoerr')],
  'abert:0:0': [teo('querab'), abq('italiana gdr')], 'abert:1:0': [teo('italiana'), abq('italiana giuoco italianap')], 'abert:1:1': [teo('evans'), abq('evans figado doiscav doiscavp')], 'abert:1:2': [teo('ruy'), abq('ruy ruytrocas ruyfech ruymorphy')], 'abert:1:3': [teo('escocesa'), abq('escocesa gescoces escocesap')], 'abert:1:4': [teo('e4e5'), abq('italianap doiscavp ruymorphy berlim escocesap')],
  'abert:2:0': [teo('siciliana'), abq('sicaberta classicasic')], 'abert:2:1': [teo('najdorf'), abq('najdorf najdorfb')], 'abert:2:2': [teo('dragao'), abq('dragao dragaob sveshnikov')], 'abert:3:0': [teo('francesa'), abq('francesa francav winawer')], 'abert:3:1': [teo('carokann'), abq('carokann caroavp caroclas')], 'abert:3:2': [teo('escandi'), abq('escandinava alekhine pirc')], 'abert:4:0': [teo('gdama'), abq('gdr gdrp gdaceitop')], 'abert:4:1': [teo('eslava'), abq('eslava londres catala')], 'abert:4:2': [teo('indias'), abq('nimzo indiareip grunfeld')],
  'tat:0:0': [tat('m1')], 'tat:0:1': [tat('m2')], 'tat:0:2': [tat('m3')], 'tat:1:0': [tat('garfo duplo')], 'tat:1:1': [tat('cravada espeto solta')], 'tat:1:2': [tat('descoberto quieto')],
}
const TEO_FIN = { escada: 'mates', dama: 'mates', torre: 'mates', dxb: 'dxb', dxc: 'dxc', reiativo: 'reiativo', bxp: 'bxp', cxp: 'cxp', txp: 'txp', txp_e: 'txp', dobr: 'dobrfinal', quad: 'quadrado', bspo: 'bispoerr', bspw: 'bispoerr', cavh: 'cxp', boc: 'boc', boc2: 'boc', lucena: 'lucena', phil: 'philidor', corte: 'corte', dp6: 'dxp', dp7: 'dxp', dp7e: 'dxp', dois: 'doispeoes', rupt: 'ruptura', flanq: 'flanqueio', t2p: 't2p', bb: 'bb', pt_e: 'ptorre', pt_g: 'ptorre', kpk: 'oposicao', freeze: 'freeze', escape: 'escape', pawns: 'zug', rook: 'corte', queen: 'dxp', minor: 'bispoerr', mate: 'mates' }
const TEO_LIC = { 'fin1:0:3': 'afog', 'fin2:0:0': 'material', 'fin3:0:1': 'reifrente', 'fin3:0:2': 'raposa', 'fin4:0:3': 'afog', 'fin5:0:2': 'zug', 'fin5:1:1': 'setima', 'fin4:0:5': 'raposa' }
/** Fontes de uma lição pronta: lista de funções que devolvem n perguntas cada. */
export function fontes(lid, body) {
  const k = lid.replace(/^b:/, ''), c = k.split(':')[0]
  if (c === 'fund') return M[k.slice(5)] || []
  if (OUT[k]) return OUT[k]
  if (c === 'lendas' || c === 'nova') return [n => gente(k, n + 4), n => partida(body, n)]
  if (TREINO[c]) { const tem = body.practice.map(p => p.goal), t = TREINO[c].filter(x => x[2] === body.practice[0]?.back); return [TEO_LIC[k] || t[0] && TEO_FIN[t[0][0]] ? teo(TEO_LIC[k] || TEO_FIN[t[0][0]]) : () => [], ...t.map(x => fin(x[0], x[1]))].filter(() => tem) }
  return []
}
void ataca
