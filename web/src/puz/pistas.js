// O que a Capi pode dizer em cada momento de um puzzle. Cada frase só sai quando é verdade para o lance que a pessoa precisa achar.
import { Chess } from '../board.js'

const VALE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }, memo = new WeakMap()
/** Peças que a peça da casa `de` ataca, contando só o que incomoda: o rei, algo de mais valor ou algo sem defesa. */
const alvos = (c, de) => { const p = c.get(de), o = p.color === 'w' ? 'b' : 'w'; return c.board().flat().filter(x => x && x.color === o && c.attackers(x.square, p.color).includes(de) && (x.type === 'k' || VALE[x.type] > VALE[p.type] || x.type !== 'p' && !c.isAttacked(x.square, o))).length }
/** O lance já existia antes do último lance do adversário? Se não existia, foi ele que abriu a chance. */
const abriu = (q, m) => { if (!q.erro) return false; if (q.erroSq?.[1] === m.to) return true; try { const f = q.f0.split(' '); f[1] = q.side; f[3] = '-'; return !new Chess(f.join(' ')).moves({ verbose: true }).some(x => x.from === m.from && x.to === m.to) } catch { return false } }
/** Cada lance da solução que cabe à pessoa, com o que dá para afirmar sobre ele. */
function passos(q) {
  if (memo.has(q)) return memo.get(q)
  const c = new Chess(q.fen), S = []
  q.moves.forEach((s, i) => {
    const emXeque = c.isCheck(), nCap = c.moves({ verbose: true }).filter(m => m.captured).length, m = c.move(s)
    if (i % 2) return
    const o = m.color === 'w' ? 'b' : 'w'
    S[i] = { m, emXeque, nCap, xeque: /[+#]$/.test(m.san), mate: m.san.endsWith('#'), captura: !!m.captured, solta: !!m.captured && m.captured !== 'p' && !c.isAttacked(m.to, o), garfo: alvos(c, m.to) > 1, promove: !!m.promotion, quase: m.piece === 'p' && /[27]$/.test(m.to), abriu: !i && abriu(q, m) }
  })
  memo.set(q, S); return S
}
const passo = (q, i) => { const S = passos(q); return S[i] || S[i - 1] || S[0] }

/** Conversa de graça, ao tocar na Capi: aponta para onde olhar, sem dizer o lance. */
export function pistas(q, i = 0) {
  const p = passo(q, i), L = []
  if (p.emXeque) L.push('Seu rei está em xeque. Quais são as saídas?')
  if (p.xeque) L.push('Comece pelos xeques. Um deles é forte.')
  if (p.captura) L.push('Olhe as capturas, uma por uma.')
  if (p.solta) L.push('Qual peça dele está sem defesa?')
  if (q.moves.at(-1).endsWith('#')) L.push('O rei dele tem para onde fugir?')
  if (p.promove || p.quase) L.push('Tem um peão perto do fim. Ele ajuda?')
  if (p.abriu) L.push(`Ele jogou ${q.erro}. O que mudou com esse lance?`)
  if (!p.xeque && !p.captura) L.push('Nem todo lance forte é xeque ou captura.')
  return L
}
const ERRO = ['Quase. O que ele responderia depois disso?', 'Esse não. Tente outra ideia.', 'Boa tentativa, mas existe uma resposta.']
/** Depois de um lance errado. */
export function consolo(q, i = 0) {
  const p = passo(q, i), L = [...ERRO]
  if (p.xeque && p.captura) L.push('Calma. Olhe de novo os xeques e as capturas.'); else if (p.xeque) L.push('Calma. Olhe de novo os xeques.'); else if (p.captura) L.push('Calma. Olhe de novo as capturas.')
  if (p.abriu) L.push('Esse não. O que o último lance dele mudou?')
  return L
}
/** A dica de cada tema, do mais específico ao mais geral. */
const DICAS = [
  ['sufocado', 'O rei dele está cercado pelas próprias peças. Quem dá xeque pulando por cima?'], ['corredor', 'Olhe a última fila. O rei dele tem para onde sair?'], ['duplo', 'Uma peça só pode dar dois xeques de uma vez se abrir a linha de outra.'],
  ['garfo'], ['cravada', 'Tem uma cravada aqui: uma peça que não pode sair, porque atrás dela há algo maior.'], ['espeto', 'Ataque a peça maior. Quando ela sair, o que fica atrás?'],
  ['descoberto', 'Uma peça sua está na frente de outra. O que acontece se ela sair com ameaça?'], ['atracao', 'Existe uma casa ruim para o rei ou a dama dele. Como puxar para lá?'], ['desvio', 'Uma peça dele cuida de duas coisas. Obrigue ela a escolher.'],
  ['defensor', 'Quem segura a posição dele? Tire essa peça do caminho.'], ['presa', 'Uma peça dele quase não tem casa para fugir. Feche a porta.'], ['solta', 'Conte os defensores. Uma peça dele está sem nenhum, ou quase.'],
  ['promocao', 'Tem um peão perto do fim. O que falta para ele passar?'], ['quieto'], ['defesa', 'Primeiro veja o que ele ameaça. Só um lance segura tudo.'],
  ['m1', 'É mate em um. Teste cada xeque e veja se o rei tem fuga.'], ['mate'], ['sac', 'Pode valer a pena entregar material. O que você ganha em troca?'], ['ataque', 'O roque dele tem um ponto fraco. Quantas peças suas chegam lá?'],
]
/** A dica pedida no botão. Do segundo lance em diante, o tema já passou: vale o que o lance da vez pede. */
export function dicaDe(q, i = 0) {
  if (i > 0) return pistas(q, i)[0]
  const S = passos(q), p = S[0]
  for (const [t, d] of DICAS) {
    if (!q.t.includes(t)) continue
    if (d) return d
    if (t === 'garfo') { if (p.garfo) return 'Procure uma casa de onde uma peça sua ataca duas ao mesmo tempo.'; if (S.some(x => x?.garfo)) return 'Tem um garfo aqui, mas ele não vem no primeiro lance. Prepare.' }
    if (t === 'quieto' && !p.xeque && !p.captura) return 'Aqui não é xeque nem captura. Procure o lance calmo que cria uma ameaça.'
    if (t === 'mate') return p.xeque ? 'Tem mate. Comece pelos xeques que deixam poucas respostas.' : 'Tem mate, mas o primeiro lance não é xeque. Tire as fugas do rei.'
  }
  return pistas(q, 0)[0]
}
