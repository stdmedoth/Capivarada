// Raio-X: lê as últimas partidas, descobre onde a pessoa mais perde pontos e leva à lição e aos puzzles certos.
import { db, cfg, setCfg, put } from '../store.js'
import { esc } from '../render.js'
import { Board, Chess } from '../board.js'
import { analisa } from '../analise.js'
import { boneco } from '../elenco.js'
import { som } from '../som.js'
import { temas } from '../../tools/temas.mjs'
import { ab } from '../aber/catalogo.js'

const V0 = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }, uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
/** O que dá errado, com a aula e os puzzles que corrigem. */
export const CATS = {
  solta: { t: 'Peças soltas', f: 'Você deixou uma peça para ser capturada de graça ou por outra de menor valor.', d: 'Antes de soltar a peça, veja o que ela deixou de defender e quem ataca a casa nova.', l: ['fund:4:0', 'fund:4:1', 'fund:4:7'], z: 'solta' },
  tatica: { t: 'Táticas do rival', f: 'O rival tinha um golpe em dois ou três lances, e o seu lance permitiu.', d: 'Olhe os xeques e as capturas do rival antes de olhar os seus.', l: ['fund:7:0', 'fund:7:5', 'fund:8:0', 'fund:9:0'], z: 'garfo' },
  perdida: { t: 'Chances que passaram', f: 'Havia um golpe a seu favor, e você jogou outra coisa.', d: 'Em todo lance, confira nesta ordem: xeques, capturas e ameaças.', l: ['fund:4:8', 'fund:7:6', 'fund:16:1'], z: 'curto' },
  mate: { t: 'Mates sofridos', f: 'O seu lance deixou o rival com mate forçado.', d: 'Se há dama e torre rivais perto do seu rei, pare e conte as casas de fuga.', l: ['fund:6:0', 'fund:6:1', 'fund:13:0'], z: 'mate' },
  abertura: { t: 'Erros na abertura', f: 'Você já saiu pior dos primeiros dez lances.', d: 'Centro, peças menores e roque. O resto espera.', l: ['fund:10:0', 'fund:10:1', 'fund:10:3'], z: 'abertura' },
  final: { t: 'Erros no final', f: 'Com poucas peças no tabuleiro, um lance mudou o resultado.', d: 'No final, o rei trabalha. Leve-o para o centro antes de correr com os peões.', l: ['fund:15:0', 'fund:15:2', 'fund:15:3'], z: 'final' },
  plano: { t: 'Lances sem plano', f: 'Não havia golpe nenhum, mas o lance piorou muito a sua posição.', d: 'Sem saber o que fazer? Melhore a sua pior peça.', l: ['fund:12:10', 'fund:12:5', 'fund:13:6'], z: 'quieto' },
  ganha: { t: 'Vitórias que escaparam', f: 'Você chegou a uma posição ganha e não venceu.', d: 'Com vantagem, troque peças e corte o contra-ataque antes de buscar mais.', l: ['fund:16:5', 'fund:15:4', 'fund:15:9'], z: 'final' },
  tempo: { t: 'Relógio', f: 'O seu tempo acabou.', d: 'Gaste tempo só quando a posição muda de rumo e guarde um minuto para o final.', l: ['fund:16:4', 'fund:16:0'], z: 'm1' },
}
// Erros específicos: [nome, o que fazer, lição, puzzles]. Vêm contados no relatório, e o estudo sai dos que mais se repetem.
const T = {
  garfoN: ['Garfo de cavalo', 'Antes de jogar, veja as casas em que um cavalo atacaria duas peças ao mesmo tempo.', 'fund:7:0', 'garfoN'], garfoP: ['Garfo de peão', 'Duas peças lado a lado, com um peão à frente, pedem cuidado.', 'fund:7:2', 'garfo'], garfoQ: ['Ataque duplo da dama', 'A dama ataca em oito direções. Procure peças soltas em linhas diferentes.', 'fund:7:3', 'garfoQ'], garfoO: ['Garfo de torre, bispo ou rei', 'Duas peças na mesma linha ou diagonal podem cair juntas.', 'fund:7:4', 'garfo'],
  cravada: ['Cravada', 'Peça na frente do rei ou da dama, na mesma linha, não defende nada.', 'fund:8:0', 'cravada'], espeto: ['Espeto', 'Rei ou dama na mesma linha de uma peça sua é convite para o espeto.', 'fund:8:4', 'espeto'], descoberto: ['Ataque descoberto', 'Olhe também a peça de trás, e não só a que se move.', 'fund:9:0', 'descoberto'], duplo: ['Xeque duplo', 'No xeque duplo só o rei se mexe, e o resto cai.', 'fund:9:2', 'duplo'],
  presa: ['Peça presa', 'Antes de entrar no campo rival, veja por onde a peça volta.', 'fund:9:8', 'presa'], defensor: ['Defensor removido', 'Se uma peça segura outra, pergunte o que acontece se ela for trocada.', 'fund:9:3', 'defensor'], desvio: ['Desvio', 'Peça que cuida de duas coisas pode ser arrastada para longe de uma.', 'fund:9:4', 'desvio'], atracao: ['Atração', 'Desconfie do sacrifício que puxa o rei ou a dama.', 'fund:9:5', 'atracao'], promocao: ['Promoção', 'Peão na sexta ou na sétima vale mais que o material diz.', 'fund:12:0', 'promocao'],
  troca: ['Sequência de trocas', 'Conte a troca até o fim: quem toma por último e o que sobra.', 'fund:4:1', 'medio'],
}
export const SUBS = {
  solta: { casa: ['Pôs a peça em casa atacada', 'Antes de soltar a peça, conte quem ataca a casa nova.', 'fund:4:1', 'solta'], largou: ['Tirou a defesa de outra peça', 'A peça que você move estava segurando alguém? Olhe isso antes.', 'fund:4:4', 'solta'], ameaca: ['Não viu que a peça já estava atacada', 'Pergunte sempre: o que o último lance dele ameaça?', 'fund:4:7', 'solta'], linha: ['Abriu o caminho até a peça', 'Mover uma peça abre linhas. Veja o que ficou atrás dela.', 'fund:8:5', 'linha'], troca: ['Capturou e perdeu na troca', 'Antes de capturar, conte atacantes e defensores.', 'fund:4:2', 'solta'] },
  tatica: T,
  perdida: { ...T, mate1: ['Mate em um que você não viu', 'Olhe todos os xeques antes de qualquer outro lance.', 'fund:2:4', 'm1'], mate: ['Mate forçado que você não viu', 'Com o rei rival exposto, calcule os xeques até o fim.', 'fund:6:11', 'm2'], graca: ['Peça de graça que você não tomou', 'Em todo lance, veja se o rival deixou algo sem defesa.', 'fund:4:0', 'solta'] },
  mate: { corredor: ['Mate do corredor', 'Abra uma casa para o rei antes que as torres entrem.', 'fund:6:1', 'corredor'], um: ['Permitiu mate em um', 'Antes de jogar, veja cada xeque que o rival tem.', 'fund:2:9', 'm1'], peoes: ['Abriu os peões do roque', 'Os peões à frente do rei só avançam com motivo.', 'fund:13:0', 'ataque'], centro: ['Rei parado no centro', 'Roque antes do lance dez, ainda mais com o centro aberto.', 'fund:10:2', 'mate'], ataque: ['Ataque que você não parou', 'Troque as peças que atacam, a começar pela dama.', 'fund:13:1', 'mate'] },
  abertura: { roque: ['Deixou o roque para depois', 'Se dá para rocar e nada está pendurado, roque.', 'fund:10:2', 'abertura'], rei: ['Mexeu o rei e perdeu o roque', 'Contra um xeque, prefira tapar com uma peça.', 'fund:1:5', 'abertura'], dama: ['Dama na hora errada', 'A dama sai depois das peças menores.', 'fund:10:5', 'abertura'], ganancia: ['Pegou um peão e ficou para trás', 'Peão de graça na abertura costuma custar tempo. Veja o que ele quer.', 'fund:11:9', 'abertura'], repetiu: ['Moveu a mesma peça de novo', 'Cada lance, uma peça nova. Só repita se ganhar algo.', 'fund:10:3', 'abertura'], flanco: ['Peão da borda ou do roque', 'Peão da ponta não desenvolve ninguém e abre buracos.', 'fund:10:7', 'abertura'], centro: ['Largou o centro', 'Dispute e4, d4, e5 e d5 com um peão.', 'fund:10:0', 'abertura'], desenv: ['Esqueceu de desenvolver', 'Cavalos e bispos na rua antes de qualquer plano.', 'fund:10:1', 'abertura'], outro: ['Saiu da ideia da abertura', 'Fora do livro, volte ao básico: centro, peças e roque.', 'fund:10:9', 'abertura'] },
  final: { rei: ['Rei parado', 'No final, o rei é peça de ataque. Leve-o para o centro.', 'fund:15:0', 'final'], reiErr: ['Rei na casa errada', 'De frente para o outro rei, conte de quem é a oposição.', 'fund:15:2', 'final'], reiFoi: ['Rei saiu na hora errada', 'Antes de mover o rei, veja que peão ou peça ele deixa.', 'fund:15:3', 'final'], peaoNao: ['Peão que precisava andar', 'Peão passado tem pressa. Avance quando o rei dele está longe.', 'fund:12:0', 'final'], peaoSim: ['Peão avançado cedo demais', 'O rei vai na frente, e o peão vem depois.', 'fund:15:3', 'final'], peaoErr: ['Avançou o peão errado', 'Avance primeiro o peão que não tem rival na frente.', 'fund:15:8', 'final'], torre: ['Torre passiva', 'Torre atrás do peão passado, ou dando xeques de longe.', 'fund:15:6', 'final'], troca: ['Troca que piorou o final', 'Antes de trocar, pergunte se o final de peões que sobra é bom.', 'fund:12:11', 'final'], captura: ['Captura que faltou', 'Com poucas peças, cada peão conta. Olhe todas as capturas.', 'fund:4:8', 'final'], afogou: ['Afogou o rival', 'Com vantagem, veja se o rei dele tem casa antes de jogar.', 'fund:3:5', 'final'], outro: ['Peça longe da ação', 'Aproxime a peça dos peões que decidem.', 'fund:12:10', 'final'] },
  plano: { rei: ['Enfraqueceu o próprio rei', 'Não avance os peões do roque sem necessidade.', 'fund:13:0', 'defesa'], troca: ['Troca ruim', 'Só troque se a sua peça for pior que a dele.', 'fund:12:11', 'quieto'], captura: ['Captura que faltou', 'Olhe as capturas mesmo em posição calma.', 'fund:4:8', 'curto'], ruptura: ['Ruptura que faltou', 'Sem linhas abertas, quem rompe com peão manda no jogo.', 'fund:13:2', 'quieto'], peao: ['Avanço de peão sem volta', 'Peão não anda para trás. Veja que casa ele deixa fraca.', 'fund:12:3', 'quieto'], recuo: ['Recuou sem precisar', 'Antes de recuar, veja se dá para defender com outra peça.', 'fund:4:6', 'quieto'], peca: ['Peça no lugar errado', 'Escolha a sua pior peça e dê a ela uma casa melhor.', 'fund:12:10', 'quieto'] },
  ganha: { lance: ['Entregou em um lance só', 'Ganhando, o perigo é a pressa. Confira cada lance como se estivesse perdendo.', 'fund:16:0', 'defesa'], poucos: ['Deixou escapar aos poucos', 'Troque peças e simplifique, em vez de esperar o rival errar.', 'fund:16:5', 'final'], afogou: ['Afogou o rival', 'Deixe sempre uma casa para o rei dele até o mate.', 'fund:3:5', 'mate'], repet: ['Deixou repetir a posição', 'Se você está ganhando, mude o lance na segunda repetição.', 'fund:3:2', 'final'], relogio: ['O tempo acabou antes', 'Com vantagem, jogue lances simples e rápidos.', 'fund:16:4', 'm1'] },
  tempo: { ganho: ['Com a posição ganha', 'Você jogou melhor e perdeu no relógio. Guarde um minuto para o final.', 'fund:16:4', 'm1'], igual: ['Com a partida igual', 'Não gaste mais de um minuto em lance que não muda o rumo.', 'fund:16:0', 'm1'], pior: ['Já em posição pior', 'O tempo foi embora tentando se defender. O problema começou antes.', 'fund:16:6', 'defesa'] },
}
/** Em que finais os erros acontecem. */
const FINAIS = { peoes: ['Finais de peões', 'fund:15:2'], torres: ['Finais de torres', 'fund:15:6'], damas: ['Finais de damas', 'finais:3:3'], opostos: ['Bispos de cores opostas', 'fund:15:7'], menores: ['Cavalos e bispos', 'fund:12:8'], mistos: ['Peças diferentes', 'fund:15:0'] }
const PECA = { n: ['cavalo', 'cavalos'], b: ['bispo', 'bispos'], r: ['torre', 'torres'], q: ['dama', 'damas'] }, VRX = 2
/** Quanto material o lado que joga ganha seguindo a linha. */
export function ganho(fen, pv, n = 5) { const c = new Chess(fen), eu = c.turn(); let s = 0; for (const u of String(pv || '').split(' ').filter(Boolean).slice(0, n)) { let m; try { m = c.move(uci(u)) } catch { break } const v = V0[m.captured] || 0; s += (m.color === eu ? 1 : -1) * (v + (m.promotion ? V0[m.promotion] - 1 : 0)) } return s }
const outro = c => c === 'w' ? 'b' : 'w', LINHA = 'abcdefgh'
/** Final de quê: decide que teoria serve. */
function tipoFinal(c) { const L = c.board().flat().filter(x => x && !'pk'.includes(x.type)), t = [...new Set(L.map(x => x.type))].sort().join(''); if (!L.length) return 'peoes'; if (t === 'r') return 'torres'; if (t === 'q') return 'damas'; if (t === 'b' && L.length === 2 && L[0].color !== L[1].color) { const e = q => (LINHA.indexOf(q[0]) + +q[1]) % 2; return e(L[0].square) !== e(L[1].square) ? 'opostos' : 'menores' } return /^b?n?$/.test(t) ? 'menores' : 'mistos' }
/** Nome do golpe, pelo que acontece no tabuleiro. f: antes do erro; m: erro e resposta, em uci. */
export function golpe(f, m) {
  const L = m.split(' ').filter(Boolean), n = L.length % 2 ? L.length - 1 : L.length; let T; try { T = temas(f, L.slice(0, n).join(' ')) } catch { return 'troca' }
  if (T.includes('garfo')) { const c = new Chess(f); let q; for (const u of L.slice(0, n)) { const x = c.move(uci(u)); if (x.color !== new Chess(f).turn() && !q) q = x.piece } return 'garfo' + (q === 'n' ? 'N' : q === 'p' ? 'P' : q === 'q' ? 'Q' : 'O') }
  return ['duplo', 'descoberto', 'cravada', 'espeto', 'presa', 'defensor', 'desvio', 'atracao', 'promocao'].find(t => T.includes(t)) || 'troca'
}
const avanco = (x, eu) => eu === 'w' ? x.to[1] - x.from[1] : x.from[1] - x.to[1]
/** O erro específico dentro da categoria. h: lance jogado; s: o melhor; r: resposta do rival. */
function detalhe(k, o) {
  const { a, d, h, s, r, i, eu, pvEu, pvEle, Fant, uAnt, mateEm } = o, ele = outro(eu), casaRei = c => c.findPiece({ type: 'k', color: eu })[0], casaH = eu === 'w' ? '1' : '8'
  if (k === 'solta') { const t = r.slice(2, 4); if (t === h.to) return h.captured ? 'troca' : 'casa'; if (a.attackers(t, eu).includes(h.from)) return 'largou'; return a.attackers(t, ele).length ? 'ameaca' : 'linha' }
  if (k === 'tatica') return golpe(o.fen, o.uh + ' ' + pvEle)
  if (k === 'perdida') { if (mateEm > 0) return mateEm === 1 ? 'mate1' : 'mate'; const c = s?.captured, livre = c && c !== 'p' && !a.attackers(s.to, ele).length; return livre ? 'graca' : Fant ? golpe(Fant, uAnt + ' ' + pvEu) : 'troca' }
  if (k === 'mate') {
    const c = new Chess(d.fen()); let u; for (const m of pvEle.split(' ').filter(Boolean)) { try { u = c.move(uci(m)) } catch { break } } const rei = casaRei(c)
    if (c.isCheckmate() && 'rq'.includes(u.piece) && rei[1] === casaH && u.to[1] === casaH) return 'corredor'
    if (mateEm === -1) return 'um'
    const q = casaRei(a); if (h.piece === 'p' && Math.abs(LINHA.indexOf(h.from[0]) - LINHA.indexOf(q[0])) < 2) return 'peoes'
    return 'de'.includes(q[0]) && i < 50 ? 'centro' : 'ataque'
  }
  const cap = !!h.captured, scap = !!s?.captured, sP = s?.piece, home = q => q[1] === casaH
  if (k === 'abertura') {
    if (/^O/.test(s?.san || '')) return 'roque'; if (h.piece === 'k' && !/^O/.test(h.san)) return 'rei'; if (h.piece === 'q') return 'dama'; if (cap && h.captured === 'p') return 'ganancia'
    if ('nb'.includes(h.piece) && !home(h.from) && !cap) return 'repetiu'; if (h.piece === 'p' && 'abfgh'.includes(h.from[0])) return 'flanco'; if (sP === 'p' && 'cde'.includes(s.from[0])) return 'centro'; return s && 'nb'.includes(sP) && home(s.from) ? 'desenv' : 'outro'
  }
  if (k === 'final') {
    if (d.isStalemate()) return 'afogou'; if (sP === 'k') return h.piece === 'k' ? 'reiErr' : 'rei'; if (h.piece === 'k' && sP !== 'p') return 'reiFoi'
    if (cap && !scap) return 'troca'; if (sP === 'p') return h.piece === 'p' ? 'peaoErr' : 'peaoNao'; if (h.piece === 'p') return 'peaoSim'; if (scap) return 'captura'; return sP === 'r' ? 'torre' : 'outro'
  }
  const q = casaRei(a); if (h.piece === 'p' && !'de'.includes(q[0]) && Math.abs(LINHA.indexOf(h.from[0]) - LINHA.indexOf(q[0])) < 2) return 'rei'
  if (cap && !scap) return 'troca'; if (scap) return 'captura'; if (sP === 'p' && h.piece !== 'p') return 'ruptura'; if (h.piece === 'p') return 'peao'; return avanco(h, eu) < 0 ? 'recuo' : 'peca'
}
/** Classifica cada erro grave da pessoa. E: [categoria, lance, quanto caiu, erro específico, fase, extra, melhor lance]. */
export function classifica(p, an) {
  const M = p.lances.split(' '), c = new Chess(), F = [c.fen()], H = []; for (const m of M) { let x; try { x = c.move(m) } catch { break } H.push(x); F.push(c.fen()) }
  const b = p.eu === 'w', eu = i => b ? an.W[i] : 100 - an.W[i], E = [], mate = i => { const x = String(an.e[i]); return x[0] === 'm' ? (b ? 1 : -1) * +x.slice(1) : 0 }, u = x => x.from + x.to + (x.promotion || '')
  let queda1 = 0
  for (let i = b ? 0 : 1; i < Math.min(an.T.length, H.length); i += 2) {
    const queda = eu(i) - eu(i + 1); if (eu(i) >= 80) queda1 = Math.max(queda1, queda); if (queda < 10 || an.T[i] === 'livro') continue
    let k; const r = an.b[i + 1], d = new Chess(F[i + 1]), a = new Chess(F[i]), np = F[i].split(' ')[0].replace(/[^nbrq]/gi, '').length, ph = np <= 6 ? 'f' : i < 20 ? 'a' : 'm'
    if (mate(i + 1) < 0 && !(mate(i) < 0)) k = 'mate'
    else {
      if (r) { const x = d.get(r.slice(2, 4)), q = d.get(r.slice(0, 2)); if (x && q && V0[x.type] >= 3 && (!d.attackers(r.slice(2, 4), p.eu).length || V0[q.type] < V0[x.type]) && ganho(F[i + 1], an.pv[i + 1], 3) >= 2) k = 'solta' }
      k ||= ganho(F[i + 1], an.pv[i + 1]) >= 2 ? 'tatica' : mate(i) > 0 || ganho(F[i], an.pv[i]) >= 2 ? 'perdida' : ph === 'a' ? 'abertura' : ph === 'f' ? 'final' : 'plano'
    }
    let s = null; try { s = new Chess(F[i]).move(uci(an.b[i])) } catch { /* sem melhor lance */ }
    const sub = detalhe(k, { a, d, h: H[i], uh: u(H[i]), s, r, i, eu: p.eu, fen: F[i], pvEu: an.pv[i] || '', pvEle: an.pv[i + 1] || '', Fant: i ? F[i - 1] : '', uAnt: i ? u(H[i - 1]) : '', mateEm: k === 'mate' ? mate(i + 1) : mate(i) })
    E.push([k, i, Math.round(queda), sub, ph, k === 'solta' ? d.get(r.slice(2, 4)).type : ph === 'f' ? tipoFinal(a) : '', an.b[i] || ''])
  }
  let pico = 0; for (let i = 0; i < an.W.length - 1; i++) pico = Math.max(pico, eu(i))
  const tempo = p.fim === 'tempo' && p.res < 1, fim = eu(an.W.length - 1)
  const g = pico >= 85 && p.res < 1 ? c.isStalemate() ? 'afogou' : tempo ? 'relogio' : c.isThreefoldRepetition() ? 'repet' : queda1 >= 30 ? 'lance' : 'poucos' : 0
  return { v: VRX, E, pr: b ? an.pw : an.pb, cv: (b ? an.cw : an.cb).capivarada, g, tp: tempo ? fim >= 65 ? 'ganho' : fim >= 35 ? 'igual' : 'pior' : 0 }
}
/** Soma várias partidas. Por categoria: jogos, vezes, custo e cada erro específico com os piores exemplos. _f guarda tudo o que houve em cada fase. */
export function soma(L) {
  const r = {}, novo = () => ({ j: 0, n: 0, c: 0, u: '' }), toca = (o, p, c) => { if (o.u !== p.id) { o.j++; o.u = p.id } o.n++; o.c += c }
  const x = (k, p, custo, i = -1, s, extra, melhor) => { const o = r[k] ??= { ...novo(), s: {}, z: {} }; toca(o, p, custo); const y = o.s[s] ??= { ...novo(), ex: [] }; toca(y, p, custo); if (i >= 0) y.ex.push([p.id, i, custo, melhor]); if (extra) o.z[extra] = (o.z[extra] || 0) + 1 }
  const f = { a: { ...novo(), x: {}, z: {} }, f: { ...novo(), x: {}, z: {} } }
  for (const p of L) {
    for (const [k, i, q, s, ph, e, m] of p.rx.E) { x(k, p, q / 100, i, s, k === 'solta' ? e : '', m); const o = f[ph]; if (o) { toca(o, p, q / 100); if (k !== 'abertura' && k !== 'final') { const y = o.x[k + ':' + s] ??= { n: 0, ex: [] }; y.n++; y.ex.push([p.id, i, q, m]) } const z = ph === 'a' ? p.k : k === 'solta' ? '' : e; if (z) o.z[z] = (o.z[z] || 0) + 1 } }
    if (p.rx.g) x('ganha', p, (1 - p.res) * .55, -1, p.rx.g); if (p.rx.tp) x('tempo', p, (1 - p.res) * .55, -1, p.rx.tp)
  }
  const limpa = ({ u, ...o }) => ({ ...o, c: +o.c.toFixed(2) }), piores = L => L.sort((a, b) => b[2] - a[2]).slice(0, 5).map(([id, i, , m]) => [id, i, m])
  for (const o of Object.values(f)) for (const y of Object.values(o.x)) y.ex = piores(y.ex)
  return { ...Object.fromEntries(Object.entries(r).map(([k, o]) => [k, { ...limpa(o), s: Object.fromEntries(Object.entries(o.s).map(([s, y]) => [s, { ...limpa(y), ex: piores(y.ex) }])) }])), _f: { a: limpa(f.a), f: limpa(f.f) } }
}
/** Os erros específicos de uma categoria, do que mais se repete ao mais raro. */
export const especificos = (r, k) => Object.entries(r[k]?.s || {}).filter(([s]) => SUBS[k]?.[s]).sort((a, b) => b[1].n - a[1].n || b[1].c - a[1].c)
export const ordem = r => Object.keys(r || {}).filter(k => CATS[k]).sort((a, b) => r[b].c - r[a].c)

export function raiox(U) {
  const { V, A, after, $, ic, I, btnIc, go, draw, top, toast, fail, pl, sheet } = U, MES = 30 * 864e5
  const elegiveis = () => U.partidas().filter(p => p.lances && p.n >= 16 && (p.eu === 'w' || p.eu === 'b')), quantas = () => U.premium() ? 50 : 20, MIN = 5
  U.rx = () => cfg.rx?.v === VRX && cfg.rx.r ? cfg.rx : null
  /** As fraquezas em ordem. Sem Raio-X, nada. */
  U.fraquezas = () => U.rx() ? ordem(cfg.rx.r) : []
  U.nomeFraqueza = k => CATS[k].t
  U.rxPronto = () => elegiveis().length >= MIN
  /** A lição da maior fraqueza é aberta também no gratuito: mostrar o problema e trancar a cura seria maldade. */
  U.licaoLivre = lid => { const k = U.fraquezas()[0]; if (!k) return false; const s = especificos(cfg.rx.r, k)[0]; return 'b:' + (s ? SUBS[k][s[0]][2] : CATS[k].l[0]) === lid }
  U.licaoDe = (k, s) => { if (s && SUBS[k]?.[s]) return 'b:' + SUBS[k][s][2]; const L = [...new Set([...(U.rx() ? especificos(cfg.rx.r, k).map(([x]) => SUBS[k][x][2]) : []), ...CATS[k].l])].map(x => 'b:' + x), feita = id => { for (const c of db.courses.values()) for (const u of c.units) for (const l of u.lessons) if (l.id === id) return l.done; return false }; return L.find(x => !feita(x)) || L[0] }
  U.nomeLicao = id => { for (const c of db.courses.values()) for (const u of c.units) for (const l of u.lessons) if (l.id === id) return l.title; return '' }
  const espera = () => { const r = U.rx(); if (!r || U.premium()) return 0; return Math.max(0, Math.ceil((r.t + MES - Date.now()) / 864e5)) }
  const novas = () => { const r = U.rx(); return r ? elegiveis().filter(p => p.t > r.ate).length : 0 }

  // ---------- leitura ----------
  // Fase 1: as 5 mais recentes, com a pessoa olhando, uns 15 segundos. Fase 2: o resto, aos poucos, e só quando ela não está pensando em um lance.
  let X = null, NV = false // leitura em andamento: { n, alvo, i, f, fase, ach, pior }
  const RAPIDO = 5, dorme = ms => new Promise(r => setTimeout(r, ms)), ocupado = () => document.hidden || !!U.pensando?.(), livre = async vale => { while (ocupado()) { await dorme(1500); if (!vale()) return false } return vale() }
  const nomeSub = (k, s) => { const x = SUBS[k]?.[s]; return !x ? CATS[k].t : k === 'tatica' ? 'Sofreu: ' + x[0].toLowerCase() : k === 'perdida' && T[s] ? 'Deixou passar: ' + x[0].toLowerCase() : x[0] }
  /** Guarda o resultado. falta: quantas partidas ainda serão lidas (0 quando está completo). */
  const conta = (L, falta) => {
    const F = L.map(p => db.partidas.get(p.id)).filter(p => p?.rx?.v === VRX), r = soma(F), a = cfg.rx, prs = F.map(p => p.rx.pr).filter(x => x != null); if (!F.length) return
    const h = a?.falta ? a.h || [] : [...(a?.h || []), ...(a?.r ? [{ t: a.t, n: a.n, r: Object.fromEntries(Object.entries(a.r).filter(([k]) => k[0] !== '_').map(([k, o]) => [k, o.j])) }] : [])].slice(-11), ate = Math.max(...F.map(p => p.t))
    setCfg({ rx: { v: VRX, t: Date.now(), ate, n: F.length, r, h, falta, pr: prs.length ? Math.round(prs.reduce((x, y) => x + y, 0) / prs.length) : null }, ...(!falta && !cfg.adb ? { adb: ate } : {}) })
  }
  const naTela = () => ['raiox', 'comeco'].includes(top().s)
  async function roda(fundo) {
    if (X) return; const L = elegiveis().slice(0, quantas()), primeira = !U.rx(), me = X = { n: L.length, alvo: Math.min(RAPIDO, L.length), i: 0, f: 0, fase: primeira && !fundo ? 1 : 2, ach: [], pior: null }, vale = () => X === me; if (naTela()) draw(true)
    try {
      for (const p0 of L) {
        if (me.fase === 2 && !await livre(vale)) return
        const p = db.partidas.get(p0.id); if (!p) { me.i++; continue }
        if (p.rx?.v !== VRX) {
          let an = p.an
          while (!an) { an = await analisa(p.lances, { ms: 45, para: () => !vale() || me.fase === 2 && ocupado(), passo: (f, t) => { me.f = f / t; pinta() } }); if (!vale() || !an && !await livre(vale)) return }
          put('partidas', { ...db.partidas.get(p.id), rx: classifica(p, an) })
        }
        me.i++; me.f = 0; if (me.fase === 1) achou(db.partidas.get(p.id)); pinta()
        if (me.fase === 1 && me.i >= me.alvo) { conta(L.slice(0, me.i), L.length - me.i); if (!U.jogando()) som('fim'); if (me.i >= L.length) break; me.fase = 2; if (naTela()) draw(true); else U.quando(() => toast('A primeira parte do seu Raio-X está pronta')) }
      }
      conta(L, 0); X = null; if (me.amplia) return U.rxAmplia()
      const e = $('#rxf'); if (e) e.innerHTML = '<button class="cta wide" data-a="rxVer">Raio-X completo pronto. Ver</button>'; else if (naTela()) draw(); else if (primeira || fundo) U.quando(() => toast('Seu Raio-X completo está pronto'))
      if (['home', 'puzzles', 'stats'].includes(top().s) && !$('#layer .sheet')) draw()
    } catch (e) { me.fase === 1 ? fail(e) : console.warn(e) } finally { if (vale()) { X = null; if (naTela()) draw() } }
  }
  /** Fechou o app no meio: continua sozinho de onde parou. Depois, lê as partidas novas para o antes e depois. */
  U.rxSegue = async () => {
    if (cfg.rx?.v === VRX && cfg.rx.falta) return roda(true)
    if (U.rx() && !cfg.adb) setCfg({ adb: cfg.rx.ate }); if (!cfg.adb || NV || X) return; NV = true
    try { for (const p0 of elegiveis().slice(0, 40)) { if (p0.t <= cfg.adb) break; if (!await livre(() => !X)) return; const p = db.partidas.get(p0.id); if (!p || p.rx?.v === VRX) continue; const an = p.an || await analisa(p.lances, { ms: 45, para: () => !!X || ocupado() }); if (an) put('partidas', { ...db.partidas.get(p.id), rx: classifica(p, an) }) } } catch (e) { console.warn(e) } finally { NV = false }
  }
  /** O Premium lê mais partidas: completa sem recomeçar. */
  U.rxAmplia = () => { const r = U.rx(); if (!r) return; if (X) { X.amplia = true; return } const n = Math.min(elegiveis().length, quantas()); if (n > r.n) { setCfg({ rx: { ...cfg.rx, falta: n - r.n } }); roda(true) } }
  /** O pior erro de cada partida lida aparece na hora, e o pior de todos vai para o tabuleiro. */
  const achou = p => { const e = p.rx.E.filter(x => x[6]).sort((a, b) => b[2] - a[2])[0]; if (e) { X.ach.push({ t: nomeSub(e[0], e[3]), s: `Contra ${p.rival}, lance ${Math.floor(e[1] / 2) + 1}` }); if (!X.pior || e[2] > X.pior.q) X.pior = { q: e[2], d: [p.id, e[1], e[6]].join('|') } } else X.ach.push({ ok: 1, t: 'Partida limpa', s: `Contra ${p.rival}, nenhum erro grave` }); const v = $('#rxv'); if (v) { v.innerHTML = vivos(); exemplos() } }
  const vivos = () => `${X.pior ? `<div class="rxVivo"><div class="rxB" data-rx="${esc(X.pior.d)}"></div><p class="tip" data-rxl></p></div>` : ''}${X.ach.slice().reverse().map((a, i) => `<p class="rxA ${a.ok ? 'ok' : ''} ${i ? '' : 'novo'}">${ic(a.ok ? I.check : I.eye, 20)}<span><b>${esc(a.t)}</b><small>${esc(a.s)}</small></span></p>`).join('')}`
  const aoVivo = () => `<section class="block"><div class="prog big"><i id="rxp" style="width:${(X.i + X.f) / X.alvo * 100}%"></i></div><p class="tip"><span id="rxt">Partida ${Math.min(X.alvo, X.i + 1)} de ${X.alvo}</span>. Leva uns 15 segundos, no seu aparelho.</p><div id="rxv">${vivos()}</div></section>`
  U.rxLendo = () => X?.fase === 1; U.rxRoda = () => { if (!X && !U.rx() && U.rxPronto()) roda() }
  /** O Raio-X da primeira abertura: o achado principal, com um lance de verdade. */
  U.rxComeco = () => {
    if (U.rxLendo()) return aoVivo(); const r = U.rx(); if (!r) return ''; const O = ordem(r.r).filter(k => especificos(r.r, k).some(([, y]) => y.ex.length)), conc = O.find(k => k !== 'plano'), K = conc && r.r[conc].c >= r.r[O[0]].c * .5 ? conc : O[0]; if (!K) return '<section class="block"><p>Nenhum erro grave nestas partidas. Raro e bonito.</p></section>'
    const [s, y] = especificos(r.r, K).find(([, z]) => z.ex.length); return `<section class="block rx1"><h2>${CATS[K].t}</h2><p>${CATS[K].f}</p><div class="rxC"><div class="rxB" data-rx="${esc(y.ex[0].join('|'))}"></div><div class="rxN"><p class="tip" data-rxl></p></div><p>${SUBS[K][s][1]}</p></div><p class="tip">${r.falta ? `Primeira impressão, com ${r.n} partidas. Leio as outras ${r.falta} enquanto você usa o app.` : `Li ${pl(r.n, 'partida', 'partidas')}.`} O relatório fica em Você, Progresso.</p></section>`
  }
  /** Lê poucas partidas, em segundo plano, para o resumo da semana. */
  U.lePartidas = async (L, passo, para) => { let i = 0; for (const p0 of L) { while (X) { if (para()) return false; await dorme(700) } if (para()) return false; const p = db.partidas.get(p0.id); if (p && p.rx?.v !== VRX) { const an = p.an || await analisa(p.lances, { ms: 45, para }); if (!an) return false; put('partidas', { ...db.partidas.get(p.id), rx: classifica(p, an) }) } passo(++i, L.length) } return true }
  U.rxFalta = L => L.filter(p => p.rx?.v !== VRX)
  const pinta = () => { const e = $('#rxp'); if (!e || !X) return; const n = X.fase === 1 ? X.alvo : X.n; e.style.width = Math.min(1, (X.i + X.f) / n) * 100 + '%'; const t = $('#rxt'); if (t) t.textContent = `Partida ${Math.min(n, X.i + 1)} de ${n}` }
  const compara = k => { const r = U.rx(), a = r.h?.at(-1); if (!a) return ''; const antes = (a.r[k] || 0) / a.n, ja = (r.r[k]?.j || 0) / r.n, d = Math.round((ja - antes) * 100); return Math.abs(d) < 5 ? 'Igual ao Raio-X anterior.' : d < 0 ? `Melhorou: era ${Math.round(antes * 100)}% das partidas, agora ${Math.round(ja * 100)}%.` : `Aumentou: era ${Math.round(antes * 100)}% das partidas, agora ${Math.round(ja * 100)}%.` }
  const feita = id => U.licaoFeita(id), vezes = n => pl(n, 'vez', 'vezes')
  /** Uma categoria inteira: os erros específicos contados, o estudo na ordem certa e onde eles acontecem. */
  const corpo = (k, v) => {
    const r = U.rx().r, o = r[k], c = CATS[k], fase = k === 'final' ? r._f.f : k === 'abertura' ? r._f.a : null
    // Final e abertura somam também as peças soltas e os golpes que aconteceram nessa fase.
    const L = [...especificos(r, k).map(([s, y]) => ({ id: s, k, s, n: y.n, ex: y.ex, t: SUBS[k][s][0], d: SUBS[k][s][1], l: 'b:' + SUBS[k][s][2], z: SUBS[k][s][3] })), ...Object.entries(fase?.x || {}).map(([q, y]) => { const [a, b] = q.split(':'), x = SUBS[a]?.[b]; return x && { id: q, n: y.n, ex: y.ex, t: nomeSub(a, b), k: a, s: b, d: x[1], l: 'b:' + x[2], z: x[3] } }).filter(Boolean)].sort((a, b) => b.n - a.n)
    const tot = L.reduce((s, x) => s + x.n, 0), max = L[0]?.n || 1, A1 = v.sub?.[k] === undefined ? L[0]?.id : v.sub[k], jogos = fase ? fase.j : o.j, solo = k === 'ganha' || k === 'tempo'
    const est = []; for (const x of L) if (!est.some(y => y.l === x.l)) est.push(x); const E3 = est.slice(0, 3)
    const linha = x => { const ab1 = x.id === A1, i = v.exi?.[k + x.id] || 0, e = x.ex.filter(y => db.partidas.has(y[0])); return `<div class="rxS ${ab1 ? 'on' : ''}"><button data-a="rxSub" data-v="${k}|${x.id}" aria-expanded="${ab1}"><span>${x.t}</span><b>${x.n}</b><u><i style="width:${Math.max(5, x.n / max * 100)}%"></i></u></button>${ab1 ? `<div class="rxC">${e.length ? `<div class="rxB" data-rx="${esc(e[Math.min(i, e.length - 1)].join('|'))}"></div><div class="rxN">${e.length > 1 ? `<button class="round" data-a="rxEx" data-v="${k}|${x.id}|-1" aria-label="Exemplo anterior" ${i ? '' : 'disabled'}>${ic(I.back, 20)}</button>` : ''}<p class="tip" data-rxl></p>${e.length > 1 ? `<button class="round vira" data-a="rxEx" data-v="${k}|${x.id}|1" aria-label="Próximo exemplo" ${i < e.length - 1 ? '' : 'disabled'}>${ic(I.back, 20)}</button>` : ''}</div>` : ''}<p>${x.d}</p><button class="soft wide" data-a="rxLic" data-v="${x.l}">Estudar: ${esc(U.nomeLicao(x.l))}</button>${U.meusN?.(x.k, x.s) ? `<button class="soft wide" data-a="pzMeus" data-v="${x.k}|${x.s}">Refazer os meus lances (${U.meusN(x.k, x.s)})</button>` : ''}<button class="soft wide" data-a="pzTema" data-v="${x.z}">Treinar puzzles deste tipo</button></div>` : ''}</div>` }
    // Onde acontece: tipo de final, abertura ou peça.
    const Z = Object.entries((k === 'final' || k === 'abertura' ? fase.z : o.z) || {}).sort((a, b) => b[1] - a[1]).slice(0, 5)
    const onde = !Z.length ? '' : k === 'solta' ? `<p class="tip">Peças perdidas: ${Z.map(([t, n]) => `${n} ${PECA[t][n > 1 ? 1 : 0]}`).join(', ')}.</p>` : `<div class="rxO"><h3>${k === 'final' ? 'Em que finais' : 'Em que aberturas'}</h3>${Z.map(([t, n]) => { const f = k === 'final' ? FINAIS[t] : [ab(t)?.nome, t]; return f?.[0] ? `<button data-a="${k === 'final' ? 'rxLic' : 'aber'}" data-v="${k === 'final' ? 'b:' + f[1] : f[1]}"><span>${esc(f[0])}<small>${k === 'final' ? 'Estudar: ' + esc(U.nomeLicao('b:' + f[1])) : 'Ver as linhas'}</small></span><b>${n}</b></button>` : '' }).join('')}</div>`
    return `<p>${solo ? `Aconteceu em <b>${pl(jogos, 'partida', 'partidas')}</b> de ${U.rx().n}.` : `<b>${pl(tot, 'erro grave', 'erros graves')}</b> em ${pl(jogos, 'partida', 'partidas')} de ${U.rx().n}.`} ${fase ? '' : c.f}</p>${compara(k) ? `<p class="tip">${compara(k)}</p>` : ''}
    <div class="rxL"><h3>${solo ? 'Como aconteceu' : 'O que mais se repete'}</h3>${L.map(linha).join('')}</div>${onde}
    ${L.length > 1 ? `<div class="rxE"><h3>Estude nesta ordem</h3>${E3.map((x, i) => `<button data-a="rxLic" data-v="${x.l}"><i>${feita(x.l) ? ic(I.check, 18) : i + 1}</i><span><b>${esc(U.nomeLicao(x.l))}</b><small>${x.t}: ${vezes(x.n)}${feita(x.l) ? '. Você já fez, vale rever' : ''}</small></span></button>`).join('')}</div>` : ''}`
  }
  /** O que a pessoa já faz bem: categorias que quase não aparecem. */
  const bem = r => [['tempo', 'Você quase não perde no relógio'], ['mate', 'Seu rei quase não leva mate'], ['ganha', 'Quando fica ganho, você ganha'], ['abertura', 'Você sai bem da abertura'], ['solta', 'Você quase não deixa peça solta']].filter(([k]) => (r.r[k]?.j || 0) <= r.n * .1).slice(0, 2).map(x => x[1])

  V.raiox = v => {
    const r = U.rx(), bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Raio-X</h2></div>`, E = elegiveis().length
    if (U.rxLendo()) return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: 'pensa' })}<p>Lendo suas partidas. O que eu achar aparece aqui.</p></div>${aoVivo()}</main>`
    if (!r) return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: E >= MIN ? 'feliz' : 'pensa' })}<p>${cfg.rx && !r ? 'O Raio-X ficou mais detalhado: agora ele conta cada tipo de erro. Vou ler suas partidas de novo.' : 'Eu leio suas partidas, conto cada tipo de erro e digo o que estudar primeiro.'}</p></div>${E >= MIN ? `<section class="block"><h2>${pl(Math.min(E, quantas()), 'partida', 'partidas')} para ler</h2><p>Em uns 15 segundos você já vê a primeira parte. O resto eu leio enquanto você usa o app.</p><button class="cta wide" data-a="rxVai">Fazer meu Raio-X</button></section>` : `<section class="block"><h2>Faltam partidas</h2><p>Preciso de pelo menos ${MIN}, e você tem ${E}. Ligue sua conta de lá ou jogue aqui no app.</p><button class="soft wide" data-a="tab" data-v="jogar">Jogar agora</button></section>${U.contasBox()}`}</main>`
    // Enquanto o resto é lido, uma faixa mostra o andamento. O que está na tela não muda sozinho.
    const faixa = X || r.falta ? `<section class="block rxF" id="rxf"><div class="prog big"><i id="rxp" style="width:${X ? (X.i + X.f) / X.n * 100 : r.n / (r.n + r.falta) * 100}%"></i></div><p class="tip">Lendo mais partidas. Pode usar o app: eu paro quando você joga e continuo depois.</p></section>` : ''
    const L = ordem(r.r), K = L[0], livre = U.premium(), dadiva = U.podePresente?.(), B = bem(r), max = r.r[K]?.c || 1
    if (!K) return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: 'feliz' })}<p>Li ${pl(r.n, 'partida', 'partidas')} e não achei nenhum erro grave. Raro e bonito.</p></div>${faixa}${refaz()}</main>`
    return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: 'pensa' })}<p>${r.falta ? `Primeira impressão, com ${pl(r.n, 'partida', 'partidas')}. Você perde mais pontos com` : `Li ${r.n} partidas. É aqui que você mais perde pontos:`} <b>${CATS[K].t.toLowerCase()}</b>.</p></div>${faixa}
    <section class="block rx1"><h2>${CATS[K].t}</h2>${corpo(K, v)}</section>
    ${L.length > 1 ? `<section class="block"><h2>${livre ? 'O resto do relatório' : 'O que mais eu achei'}</h2>${L.slice(1).map((k, i) => livre ? `<button class="rxT" data-a="rxCat" data-v="${k}"><span>${CATS[k].t}<small>${resumoK(k)}</small></span><u><i style="width:${Math.max(6, r.r[k].c / max * 100)}%"></i></u></button>` : `<button class="rxT" data-a="rxTranca"><span>${ic(I.cadeado, 18)} ${i + 2}ª fraqueza<small>${r.r[k].j} de ${r.n} partidas</small></span><u><i style="width:${Math.max(6, r.r[k].c / max * 100)}%"></i></u></button>`).join('')}${livre ? '' : `<button class="cta wide" data-a="rxTranca">${dadiva ? 'Abrir tudo: 3 dias de presente' : 'Ver o relatório completo'}</button>`}</section>` : ''}
    ${B.length || r.pr != null ? `<section class="block"><h2>O que já vai bem</h2>${B.map(t => `<p class="rxOk">${ic(I.check, 20)} ${t}</p>`).join('')}${r.pr != null ? `<p class="tip">Precisão média nestas partidas: ${r.pr}%.</p>` : ''}</section>` : ''}
    ${cfg.meta ? '' : `<button class="resume" style="--c:#62D292" data-a="metaVai"><i>${ic(I.path, 22)}</i><span><b>Transformar isto em um plano</b><small>Escolha um rating e uma data</small></span></button>`}${refaz()}</main>`
  }
  /** O erro que mais se repete na categoria, em uma linha. */
  const resumoK = k => { const [s, y] = especificos(U.rx().r, k)[0] || []; return s ? `${SUBS[k][s][0]}: ${vezes(y.n)}` : `${U.rx().r[k].j} de ${U.rx().n} partidas` }
  V.rxCat = v => `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Raio-X</h2></div><main class="form"><section class="block rx1"><h2>${CATS[v.k].t}</h2>${corpo(v.k, v)}</section></main>`
  const refaz = () => { if (X || U.rx().falta) return ''; const n = novas(), f = espera(); return `<p class="tip">Feito em ${new Date(U.rx().t).toLocaleDateString('pt-BR')}. ${f ? `No gratuito, dá para refazer em ${pl(f, 'dia', 'dias')}.` : n ? `${pl(n, 'partida nova', 'partidas novas')} desde então.` : 'Jogue mais algumas antes de refazer.'}</p>${f || !n ? '' : '<button class="soft wide" data-a="rxVai">Refazer o Raio-X</button>'}` }
  const exemplos = () => document.querySelectorAll('[data-rx]').forEach(e => {
    const [id, i, melhor] = e.dataset.rx.split('|'), p = db.partidas.get(id); if (!p) return; const M = p.lances.split(' '), c = new Chess(); M.slice(0, +i).forEach(m => c.move(m)); const fen = c.fen(); let s = null; try { s = new Chess(fen).move(uci(melhor)) } catch { /* sem melhor lance */ } const m = c.move(M[+i])
    new Board(e, { fen, flip: p.eu === 'b', active: false, setas: [[m.from, m.to, 'no'], ...(s && s.lan !== m.lan ? [[s.from, s.to, 'ok']] : [])] }); e.parentElement.querySelector('[data-rxl]').textContent = `Contra ${p.rival}, você jogou ${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${m.san}.${s ? ` Melhor era ${s.san}.` : ''}`
  })
  after.raiox = after.rxCat = exemplos
  Object.assign(A, {
    raioxVai: () => go('raiox'), rxVai: () => { if (espera()) return U.vende('Raio-X todo mês', `No gratuito, o Raio-X sai uma vez a cada 30 dias. No Premium, você refaz quando quiser e compara com o anterior.`); roda() }, rxVer: () => draw(true), rxAgora: () => { if (top().s !== 'raiox') go('raiox'); if (!U.rx()) roda() },
    rxTranca: () => U.podePresente?.() ? A.gifVer() : U.vende('O relatório completo', `Achei mais ${pl(Math.min(5, U.fraquezas().length - 1), 'ponto fraco', 'pontos fracos')} nas suas partidas. No Premium, cada um vem com os erros contados, os exemplos das suas partidas e o que estudar primeiro, e o relatório compara mês a mês.`),
    rxCat: k => go('rxCat', { k }), rxSub: x => { const v = top(), [k, s] = x.split('|'), L = document.querySelector(`[data-v="${x}"]`).getAttribute('aria-expanded') === 'true'; v.sub = { ...v.sub, [k]: L ? '' : s }; draw() },
    rxEx: x => { const v = top(), [k, s, d] = x.split('|'); v.exi = { ...v.exi, [k + s]: Math.max(0, (v.exi?.[k + s] || 0) + +d) }; draw() },
    rxLic: lid => U.aula(lid),
  })
  /** Convite para o Premium ligado ao que a pessoa acabou de ver. */
  U.vende = (t, p, quem = 'capi') => sheet(`<div class="ganhou"><span class="quemb grande">${boneco(quem, { h: 'feliz' })}</span><h2>${t}</h2><p>${p}</p></div><button class="cta wide" data-a="premium">Ver o Premium</button><button class="ghost" data-a="closeSheet">Agora não</button>`)
  void toast
}
