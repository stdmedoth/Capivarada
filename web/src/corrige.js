// Correção de respostas escritas, no aparelho: acha as ideias-chave da resposta modelo e pontua pelo que foi dito.
import { db } from './store.js'
import { text } from './render.js'

const limpa = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const STOP = new Set(('a o as os um uma uns umas de do da dos das em no na nos nas por para com sem que se e ou ao aos mais menos muito muita como quando onde porque pois isso esse essa este esta isto ele ela eles elas seu sua seus suas dele dela sao ser esta estao tem foi nao sim ja so tambem ate entre sobre cada qual quem todo toda todos todas outro outra outros outras mesmo mesma entao assim ainda depois antes pode podem fica ficam faz fazem vale pela pelo pelas pelos demais nada tudo tanto nunca sempre deve devem sendo seria havia houve existe existem coisa coisas parte partes exemplo caso casos forma formas jeito meio lugar vez vezes dois duas tres quatro alem mesmos enquanto apenas somente quase logo bem mal grande grandes pequeno pequena nesse nessa neste nesta aquele aquela qualquer quais cujo cuja sob apos desde contra durante precisa precisam usa usam usar ter dar fazer dizer passa passam vira viram torna tornam continua sobra algum alguma alguns algumas maior maiores menor menores cerca supoe obriga obrigar custa custar efeito causa causar acontece ocorre permite permitir serve servir leva levar ficou sendo porque quer dizer significa chama chamado exemplo segundo').split(' '))
const raiz = w => w.replace(/(coes|cao)$/, 'c').slice(0, Math.max(4, Math.min(6, w.length - 2)))
const GRUPOS = 'aumenta cresce sobe eleva amplia|diminui reduz cai baixa abaixa decresce encolhe|rapido veloz depressa|devagar lento|calor termica quente|frio gelado|dinheiro capital recursos|patrao dono empregador|escravizado escravo escravidao|trabalhador operario trabalhadores|governo estado|liberdade livre|igual igualdade mesmo|diferente diferenca distinto|causa provoca gera produz origina|impede evita bloqueia previne|protege defende protecao|energia energetico|forca intensidade|perto proximo proxima|longe distante|destroi quebra rompe|junta une liga conecta|separa divide|comeca inicia inicio|termina acaba fim final|luta conflito guerra disputa|povo populacao pessoas gente|pobre pobreza pobres|rico riqueza elite ricos|terra solo|agua umidade hidrica|imita copia reproduz|muda altera modifica transforma varia mudanca|constante fixo invariavel|soma adiciona acrescenta|subtrai retira tira remove|crianca infancia|mulher mulheres feminino|homem homens masculino|lei leis norma normas regra regras'.split('|').map(g => g.split(' ').map(raiz))
const SIN = new Map(); GRUPOS.forEach((g, i) => g.forEach(r => SIN.set(r, 'g' + i)))
const OPOSTO = [['g0', 'g1', 'aumenta', 'diminui'], ['g2', 'g3', 'é rápido', 'é lento'], ['g4', 'g5', 'é quente', 'é frio'], ['g19', 'g20', 'é perto', 'é longe']]
const chave = r => SIN.get(r) || r
const palavras = s => (String(s).match(/[\p{L}]+(?:-[\p{L}]+)*|\d+(?:[.,]\d+)?/gu) || [])
const conta = w => /^\d/.test(w) || (limpa(w).length > 3 && !STOP.has(limpa(w)) && !limpa(w).endsWith('mente'))
function perto(a, b) { if (a === b) return true; if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++ } else { if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++ } } } return e + (a.length - i) + (b.length - j) <= 1 }
let DF, DN = 0
/** Quanto cada palavra é rara nos cartões da pessoa: as raras costumam ser as ideias, as comuns, só ligação. */
function raridade(k) { if (!DF || db.cards.size > DN * 1.2) { DF = new Map(); DN = db.cards.size; for (const c of db.cards.values()) if (c.back) for (const x of new Set(palavras(c.back).filter(conta).map(w => chave(raiz(limpa(w)))))) DF.set(x, (DF.get(x) || 0) + 1) } return Math.log((DN + 20) / ((DF.get(k) || 0) + 2)) }

/** { verdict, nota 0 a 1, comment, tem, falta } ou null quando não há o que comparar. */
export function corrige(front, back, given) {
  const P = new Set(palavras(text(front)).map(w => chave(raiz(limpa(w))))), fortes = new Set([...String(back).matchAll(/\*\*([^*]+)\*\*/g)].flatMap(m => palavras(m[1])).map(w => chave(raiz(limpa(w)))))
  const M = new Map()
  for (const w of palavras(text(back))) { if (!conta(w)) continue; const k = /^\d/.test(w) ? w.replace(',', '.') : chave(raiz(limpa(w))); if (!M.has(k)) M.set(k, { k, w: w.toLowerCase(), p: raridade(k) * (fortes.has(k) ? 1.8 : 1) * (/^\d/.test(w) ? 1.2 : 1) }) }
  let I = [...M.values()].filter(x => !P.has(x.k)); if (!I.length) I = [...M.values()]
  if (!I.length) return null
  if (I.length > 4) { const n = Math.min(6, Math.max(3, Math.ceil(I.length * .5))), corte = [...I].sort((a, b) => b.p - a.p)[n - 1].p; I = I.filter(x => x.p >= corte).slice(0, n) }
  const G = palavras(given).map(w => ({ r: raiz(limpa(w)), l: limpa(w), n: w.replace(',', '.') })), Gk = new Set(G.map(g => chave(g.r)))
  const tem = [], falta = []; let s = 0, t = 0
  for (const x of I) { const ok = /^\d/.test(x.k) ? G.some(g => g.n === x.k) : Gk.has(x.k) || G.some(g => perto(limpa(x.w), g.l)); t += x.p; if (ok) { s += x.p; tem.push(x.w) } else falta.push(x.w) }
  let nota = s / t, contra = ''
  const sim = z => /^\s*(sim|n[aã]o)\b/i.exec(text(z))?.[1].toLowerCase()[0], a = sim(back), b = sim(given)
  if (a && b && a !== b) { nota = Math.min(nota, .2); contra = `A resposta é "${a === 's' ? 'sim' : 'não'}", e você disse o contrário.` }
  const Bk = new Set(palavras(text(back)).map(w => chave(raiz(limpa(w)))))
  for (const [x, y, nx, ny] of OPOSTO) for (const [p, q, np, nq] of [[x, y, nx, ny], [y, x, ny, nx]]) if (Bk.has(p) && !Bk.has(q) && Gk.has(q) && !Gk.has(p)) { nota = Math.min(nota, .3); contra = `Você inverteu o sentido: a resposta diz que ${np}, e não que ${nq}.` }
  const verdict = nota >= .65 ? 'certo' : nota >= .22 ? 'parcial' : 'errado', L = z => z.length < 2 ? z.join('') : z.slice(0, -1).join(', ') + ' e ' + z.at(-1)
  if (verdict === 'certo') nota = falta.length ? Math.max(nota, .85) : 1
  const comment = contra ? contra : verdict === 'certo' ? (falta.length ? `Você acertou o principal. Para ficar completa, faltou citar ${L(falta.slice(0, 3))}.` : 'Você falou de todas as ideias principais.') : verdict === 'parcial' ? `Você falou de ${L(tem)}. Não levou tudo porque faltou ${L(falta.slice(0, 4))}.` : tem.length ? `Você citou ${L(tem)}, mas faltou o principal: ${L(falta.slice(0, 4))}.` : `Sua resposta não trouxe as ideias esperadas: ${L(falta.slice(0, 4))}.`
  return { verdict, nota, comment, tem, falta, auto: true }
}
