// Banco de problemas. Os do app vêm junto; os do Lichess (CC0) são separados por dificuldade em arquivos, se o APK foi montado com eles.
import { N } from '../store.js'
import { Chess } from '../board.js'
import { PROPRIOS } from './proprios.js'
export const TEMAS = { mate: ['Todos os mates', 'Terminar a partida'], m1: ['Mate em 1', 'Reconhecer a figura'], m2: ['Mate em 2', 'Forçar a resposta'], m3: ['Mate em 3 ou mais', 'Calcular até o fim'], corredor: ['Mate do corredor', 'A última fila'], sufocado: ['Mate sufocado', 'O cavalo contra o rei preso'], garfo: ['Garfo', 'Uma peça, dois alvos'], garfoN: ['Garfo de cavalo', 'O salto que ataca dois'], garfoP: ['Garfo de peão', 'O peão ataca dois'], garfoQ: ['Ataque duplo da dama', 'Duas linhas de uma vez'], cravada: ['Cravada', 'A peça que não pode sair'], espeto: ['Espeto', 'O maior sai, o menor cai'], descoberto: ['Ataque descoberto', 'Abrir a linha de outra'], duplo: ['Xeque duplo', 'Só o rei responde'], sac: ['Sacrifício', 'Entregar para ganhar mais'], solta: ['Peça solta', 'Ver o que ficou sem defesa'], defensor: ['Remover o defensor', 'Tirar quem segura'], desvio: ['Desvio', 'Arrastar a peça do posto'], atracao: ['Atração', 'Puxar para a casa ruim'], presa: ['Peça presa', 'Caçar quem não tem saída'], quieto: ['Lance tranquilo', 'Sem xeque nem captura'], promocao: ['Promoção', 'O peão chega lá'], ataque: ['Ataque ao rei', 'Derrubar o roque'], defesa: ['Defesa', 'Achar o único lance'], abertura: ['Na abertura', 'Até o lance 12'], meio: ['Meio-jogo', ''], final: ['Finais', 'Poucas peças'], curto: ['Um lance', ''], medio: ['Dois lances', ''], longo: ['Três ou mais', ''] }
export const FASES = ['abertura', 'meio', 'final', 'curto', 'medio', 'longo']
const F = 100, cache = new Map()
let IDX // { faixas: { "900": n }, total, temas: { garfo: n } } dos arquivos do Lichess
const linha = (l, i, o) => { const [f, m, r, t, id] = l.split('|'); return { id: id || o + i, f, m, r: +r, t: t.split(' ') } }
let P0; const proprios = () => P0 ??= PROPRIOS.split('\n').map((l, i) => linha(l, i, 'p'))
const texto = b => new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)))
export function indice() { if (IDX !== undefined) return IDX; try { const b = N.asset('pz/indice.json'); IDX = b ? JSON.parse(texto(b)) : null } catch { IDX = null } return IDX }
export const quantos = () => (indice()?.total || 0) + proprios().length
export const doTema = t => (indice()?.temas?.[t] || 0) + proprios().filter(p => tem(p, t)).length
/** O garfo é de que peça? O lance certo é dela, e ela mesma captura em seguida. */
const quemGarfa = p => { const L = p.m.split(' '), s = L[1]?.slice(0, 2), y = s && p.f.split(' ')[0].split('/')[8 - s[1]]; if (!y || !L[3]?.startsWith(L[1].slice(2, 4))) return ''; return y.replace(/\d/g, d => '.'.repeat(+d))[s.charCodeAt(0) - 97]?.toUpperCase() }
const tem = (p, t) => t === 'm3' ? p.t.some(x => /^m[345]$/.test(x)) : /^garfo./.test(t) ? p.t.includes('garfo') && quemGarfa(p) === t[5] : p.t.includes(t)
function faixa(k) { if (cache.has(k)) return cache.get(k); let L = []; if (indice()?.faixas[k]) try { L = texto(N.asset(`pz/${k}.txt`)).split('\n').filter(Boolean).map((l, i) => linha(l, i, 'l' + k + '-')) } catch { /* arquivo faltando */ } cache.set(k, L); if (cache.size > 6) cache.delete(cache.keys().next().value); return L }
/** Um problema perto da dificuldade pedida, do tema pedido, que não esteja em vistos. */
export function sorteia(r, { tema = '', vistos = new Set(), acaso = Math.random } = {}) {
  const max = 2900, c = Math.round(Math.max(400, Math.min(max, r)) / F) * F
  for (let d = 0; d <= 25; d++) { const ks = d ? [c - d * F, c + d * F] : [c], L = ks.flatMap(k => [...faixa(k), ...proprios().filter(p => Math.round(p.r / F) * F === k)]).filter(p => (!tema || tem(p, tema)) && !vistos.has(p.id)); if (L.length >= (d < 2 ? 3 : 1)) return L[Math.floor(acaso() * L.length)] }
  return vistos.size ? sorteia(r, { tema, acaso }) : proprios()[0]
}
/** Pronto para o tabuleiro: posição do problema, lances em notação, e o erro do adversário para animar. */
export function prepara(p) {
  const c = new Chess(p.f.split(' ').length > 5 ? p.f : p.f.replace(/ (\d+)$/, ' 0 $1')), L = p.m.split(' '), u = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }), f0 = c.fen(); let erro = null
  if (L[0] !== '-') erro = c.move(u(L[0]))
  const fen = c.fen(), side = c.turn(), moves = L.slice(1).map(m => c.move(u(m)).san), mate = moves.at(-1).endsWith('#'), w = side === 'w'
  return { type: 'chess', pid: p.id, r: p.r, t: p.t, f0, erro: erro?.san, erroSq: erro && [erro.from, erro.to], fen, side, moves, front: `${w ? 'Brancas' : 'Pretas'} jogam e ${mate ? `dão mate em ${Math.ceil(moves.length / 2)}` : p.t.includes('defesa') ? 'se salvam' : 'ganham'}` }
}
/** Código curto para mandar um problema a alguém, e a volta. */
/** de: { s: segundos, nome } põe junto o tempo de quem desafia. Versões antigas do app ignoram essa parte. */
export const codigo = (p, de) => btoa(`${p.f}|${p.m}|${p.r}|${p.t.join(' ')}${de ? `|~${de.s}~${encodeURIComponent(de.nome.slice(0, 16))}` : ''}`).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
export function deCodigo(s) {
  try {
    const cru = atob(s.trim().replace(/^.*#p=/s, '').replace(/-/g, '+').replace(/_/g, '/')), p = linha(cru, 0, 'x'), d = /^~(\d{1,4})~(.*)$/.exec(cru.split('|')[4] || '')
    if (!p.r || !p.t.every(t => t in TEMAS || /^m\d$/.test(t) || t === 'linha')) return null; prepara(p); let nome = ''; try { nome = d ? decodeURIComponent(d[2]).replace(/[<>&"]/g, '').slice(0, 16) : '' } catch { /* sem nome */ }
    return { ...p, id: 'x' + s.trim().replace(/^.*#p=/s, '').slice(0, 12), ...(d ? { des: { s: Math.max(1, +d[1]), nome: nome || 'um amigo' } } : {}) }
  } catch { return null }
}
