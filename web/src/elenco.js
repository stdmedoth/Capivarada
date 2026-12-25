// O elenco do Capivarada. As partes de cada personagem vêm de elenco.json; aqui entram rosto, braços e humor.
// Humores: ok, feliz, triste, pensa, dorme. O movimento fica todo no CSS (só transform e opacity).
import P from './elenco.json'
const K = '#171B3D'
const T = (d, s = K, w = 5) => `<path d="${d}" stroke="${s}" stroke-width="${w}"/>`, F = (d, f) => `<path d="${d}" fill="${f}" stroke="none"/>`, O = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="none"/>`

function olho([x, y], r, h, k, pele, lado) {
  if (h === 'feliz') return T(`M${x - r * .9} ${y + r * .3}Q${x} ${y - r * 1.1} ${x + r * .9} ${y + r * .3}`, K, 4.5)
  if (h === 'dorme') return T(`M${x - r * .9} ${y}Q${x} ${y + r * .9} ${x + r * .9} ${y}`, K, 4.5)
  if (k === 'a') { const v = h === 'triste' ? 3 : 0; return O(x, y, r, r * 1.08, '#fff') + `<g class="b-iris">${O(x, y + v, r * .55, r * .6, K) + O(x + r * .2, y + v - r * .22, r * .17, r * .17, '#fff')}</g>` + (h === 'triste' ? F(`M${x - r * 1.15} ${y - r * 1.2}H${x + r * 1.15}V${y - (lado > 0 ? r * .05 : r * .75)}L${x - r * 1.15} ${y - (lado > 0 ? r * .75 : r * .05)}Z`, pele) : '') }
  return `<g class="b-iris">${O(x, y, r * .62, r * .85, K) + O(x + r * .18, y - r * .3, r * .2, r * .2, '#fff')}</g>`
}
const testa = ([x, y], r, h, c, w, lado) => {
  if (h === 'triste') return T(`M${x - r} ${y - r * (lado > 0 ? 1.85 : 1.25)}L${x + r} ${y - r * (lado > 0 ? 1.25 : 1.85)}`, c, w)
  const u = h === 'feliz' ? -5 : h === 'pensa' && lado > 0 ? -6 : 0; return T(`M${x - 11} ${y - 15 + u}Q${x} ${y - 22 + u} ${x + 11} ${y - 15 + u}`, c, w)
}
function boca([x, y, w, c], h, clara) {
  if (h === 'feliz') return `<g class="b-boca">${F(`M${x - w} ${y - 3}H${x + w}Q${x + w} ${y + w * 1.15} ${x} ${y + w * 1.15}Q${x - w} ${y + w * 1.15} ${x - w} ${y - 3}Z`, K) + O(x, y + w * .78, w * .5, w * .26, '#FF7A5C')}</g>`
  if (h === 'dorme') return `<g class="b-boca">${O(x, y + 3, 4.5, 5.5, clara || c)}</g>`
  return T(h === 'triste' ? `M${x - w * .8} ${y + 6}Q${x} ${y - 5} ${x + w * .8} ${y + 6}` : h === 'pensa' ? `M${x - w * .4} ${y + 3}L${x + w * .7} ${y}` : `M${x - w} ${y}Q${x} ${y + w * .8} ${x + w} ${y}`, clara || c)
}
/** O que a Capi leva na cabeça: um peão com o treino em dia, a coroa a partir de 7 dias seguidos. */
const pilha = n => n < 1 ? '' : `<g class="b-ficha" style="--i:1">${n < 7 ? '<path d="M120-4a15 15 0 0 1 10 26h5v8h-7q2 11 10 17h-36q8-6 10-17h-7v-8h5a15 15 0 0 1 10-26z" fill="#FFF3DC" stroke="#171B3D" stroke-width="4"/><path d="M98 47h44v9H98z" fill="#E9CFA0" stroke="#171B3D" stroke-width="4"/>' : '<path d="M88 52l-7-36 20 15 19-27 19 27 20-15-7 36z" fill="#FFC445" stroke="#171B3D" stroke-width="4"/><circle cx="120" cy="38" r="5" fill="#FF7A5C" stroke="none"/><circle cx="81" cy="14" r="5" fill="#FFC445" stroke="#171B3D" stroke-width="3"/><circle cx="120" cy="2" r="5" fill="#FFC445" stroke="#171B3D" stroke-width="3"/><circle cx="159" cy="14" r="5" fill="#FFC445" stroke="#171B3D" stroke-width="3"/>'}</g>`

const PECA = (q, x, y) => `<g class="pecaM"><use href="#${q}" width="40" height="40" transform="translate(${x - 38} ${y - 66}) scale(1.9)"/></g>`
/** Desenha um personagem. o: { h: humor, n: dias seguidos da Capi, cab: só a cabeça, peca: peça de xadrez na mão, cls, nome } */
export function boneco(id, o = {}) {
  const p = P[id] || P.capi, h = o.h || 'ok', [cx, cy] = p.cab || [120, 152], cab = `class="b-cab" style="transform-origin:${cx}px ${cy}px"`
  let bracos = '', frente = o.peca && !p.bc ? `<g class="pecaM"><use href="#${o.peca}" width="40" height="40" transform="translate(178 182) scale(2.3)"/></g>` : ''
  if (p.bc && !o.cab) {
    const [l, r, c, mao, y = 176] = p.bc, w = p.ac ? 20 : 22, M = (x, y) => p.ac ? '' : O(x, y, 13, 13, mao)
    const baixo = T(`M${l} ${y}Q${l - 20} ${y + 22} ${l - 13} ${y + 48}`, c, w) + M(l - 13, y + 50), alto = T(`M${l} ${y}Q${l - 34} ${y - 6} ${l - 36} ${y - 44}`, c, w) + M(l - 36, y - 46), queixo = T(`M${l} ${y + 10}Q${l - 30} ${y + 34} ${l + 24} ${y + 8}`, c, w) + M(l + 28, y + 6)
    const esq = `<g class="b-esq" style="transform-origin:${l}px ${y}px">${h === 'feliz' ? alto : h === 'pensa' ? queixo : baixo}</g>`
    const dir = `<g class="b-dir" style="transform-origin:${r}px ${y}px">${o.peca || p.pr ? T(`M${r} ${y}Q${r + 20} ${y + 30} 199 ${y + 8}`, c, w) + `<g class="b-obj">${o.peca ? PECA(o.peca, 199, y) : p.pr}</g>` + O(199, y + 6, 13, 13, mao) : h === 'feliz' ? T(`M${r} ${y}Q${r + 34} ${y - 6} ${r + 36} ${y - 44}`, c, w) : T(`M${r} ${y}Q${r + 20} ${y + 22} ${r + 13} ${y + 48}`, c, w)}</g>`
    if (h === 'pensa') { bracos = dir; frente = esq } else bracos = esq + dir
  }
  const e = p.o, um = e.length < 2, rosto = p.ros + `<g class="b-olhos" style="transform-origin:${cx}px ${e[0][1]}px">${e.map((q, i) => olho(q, p.er, h, p.ek, p.pele, um || i ? 1 : -1)).join('')}</g>`
    + (p.br ? `<g class="b-testa">${e.map((q, i) => testa(q, p.er, h, p.br, p.bw, i ? 1 : -1)).join('')}</g>` : h === 'ok' ? p.lid || '' : h === 'triste' && !um ? e.map((q, i) => testa(q, p.er, h, K, 4.5, i ? 1 : -1)).join('') : '')
  const b = p.bo ? boca(p.bo, h, p.bcl) : '', ex = h === 'feliz' && p.ef || p.ex || ''
  const cabeca = `<g ${cab}>${rosto}${p.nz || ''}${p.bs ? '' : b}${p.hf || ''}${ex}${p.bs ? b : ''}${p.pilha && !o.cab ? pilha(o.n ?? 3) : ''}</g>`
  const tras = p.hb ? `<g ${cab}>${p.hb}</g>` : ''
  const corpo = o.cab ? `${tras}${p.cor}${cabeca}` : `<ellipse class="b-som" cx="120" cy="272" rx="62" ry="7" fill="#171B3D" opacity=".14" stroke="none"/><g class="b-tudo">${p.rb ? `<g class="b-rabo">${p.rb}</g>` : ''}${p.per}<g class="b-ar">${tras}${p.ac ? p.cor + bracos : bracos + p.cor}${cabeca}${frente}</g></g>${h === 'dorme' ? '<g class="b-z"><path d="M186 40h16l-16 18h16M212 16h11l-11 13h11" stroke="#171B3D" stroke-width="4.5"/></g>' : ''}`
  const seed = [...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 40 / 10
  return `<svg class="bon h-${h} ${o.cls || ''}" style="--d:-${seed}s" viewBox="${o.cab ? (id === 'bola' ? '12 58 148 184' : id === 'tuca' ? '40 34 200 150' : '42 6 156 180') : '0 0 240 280'}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${o.nome ? `role="img" aria-label="${o.nome}"` : 'aria-hidden="true"'}>${corpo}</svg>`
}

/** Quem é quem: nome, linha curta e história. Só fatos; as falas na tela são do app. */
export const QUEM = {
  fischer: ['Bobby Fischer', '1943 a 2008, Estados Unidos', 'Campeão mundial em 1972, no duelo contra Boris Spassky em Reykjavik. Estudava aberturas com uma profundidade rara para a época.'],
  tal: ['Mikhail Tal', '1936 a 1992, Letônia', 'O “Mago de Riga” foi campeão mundial em 1960, aos 23 anos. Ficou famoso por sacrificar peças para atacar.'],
  capa: ['José Raúl Capablanca', '1888 a 1942, Cuba', 'Campeão mundial de 1921 a 1927. Passou oito anos sem perder uma partida oficial e jogava finais com uma clareza que se estuda até hoje.'],
  morphy: ['Paul Morphy', '1837 a 1884, Estados Unidos', 'O melhor do mundo por volta de 1858. Suas partidas mostram por que se desenvolvem as peças antes de atacar.'],
  menchik: ['Vera Menchik', '1906 a 1944, Rússia e Reino Unido', 'Primeira campeã mundial de xadrez, em 1927. Defendeu o título em todos os torneios que disputou.'],
  caio: ['Professor Caio', 'Robô de força 2000', 'Óculos redondos e um livro sempre à mão. Gosta de perguntar “e por que esse lance?” antes de responder com o dele.'],
  raul: ['Seu Raul', 'Robô de força 1600', 'Lê a posição duas vezes antes de mexer. Recomenda fazer o mesmo.'],
  dora: ['Dora', 'Robô de força 1800', 'Vive de jaleco. Joga xadrez como quem mistura reagentes: às vezes explode.'],
  nina: ['Nina', 'Robô de força 1400', 'Conhece as aberturas do mundo inteiro e sabe de onde veio cada nome.'],
  gil: ['Gil', 'Robô de força 1200', 'Sacrifica sem vergonha até dar certo. Diz que é assim que se aprende.'],
  capi: ['Capi', 'Capivara, a mascote', 'O maior roedor do mundo. Leva um peão na cabeça quando o treino está em dia, e uma coroa a partir de 7 dias seguidos.'],
  tuca: ['Tuca', 'Tucano-toco', 'O bico é enorme, mas leve, e ajuda a ave a perder calor.'],
  bola: ['Bola', 'Tatu-bola', 'Fecha-se em uma bola quando se sente ameaçado. É do Brasil e está em risco de extinção.'],
  pinta: ['Pinta', 'Onça-pintada', 'O maior felino das Américas. Fica no topo da cadeia alimentar.'],
  mico: ['Mico', 'Mico-leão-dourado', 'Na natureza, só vive na Mata Atlântica do estado do Rio de Janeiro. Está ameaçado de extinção.'],
}
/** Quem conduz cada unidade dos cursos prontos, na ordem das unidades. */
const CURSO = {
  fund: ['capi', 'menchik', 'morphy', 'capa', 'tuca', 'tal', 'mico', 'fischer', 'bola', 'pinta', 'morphy', 'menchik', 'capa', 'tal', 'capa', 'fischer', 'capi'],
  fin1: ['capa', 'menchik'], fin2: ['capa', 'morphy'], fin3: ['menchik', 'capa'], fin4: ['capa', 'tal', 'menchik'], fin5: ['tal', 'capa'], abert: ['morphy', 'tal', 'capa', 'menchik', 'fischer'], tat: ['tal', 'morphy'],
  finais: ['capa', 'tal', 'menchik', 'morphy', 'fischer'],
}
const AREA = [[/./, ['capa', 'tal', 'menchik', 'morphy']]]
/** Professor de uma unidade do curso; n é a posição dela na trilha. */
export function guia(c, n = 0, area = '') {
  if (!c) return 'capi'
  const k = String(c.id).replace(/^c:/, ''), L = c.builtin && CURSO[k] || AREA.find(([r]) => r.test(`${area} ${c.area || ''} ${c.title}`))?.[1] || ['capi']
  return L[n % L.length]
}
const R = {
  sim: ['Isso!', 'Certinho.', 'Boa!', 'É isso aí.', 'Na mosca.', 'Mandou bem.', 'Perfeito.', 'Essa você sabe.'],
  nao: ['Quase. Veja o porquê.', 'Errar aqui sai de graça.', 'Essa volta para você treinar.', 'Tudo bem. Olhe a explicação.', 'Agora fica na memória.'],
  meio: ['Quase lá.', 'Está no caminho.'],
}
let ult = ''
const um = L => { let x; do x = L[Math.floor(Math.random() * L.length)]; while (x === ult && L.length > 1); return ult = x }
/** Frase curta do app para uma resposta. */
export const reacao = (pt, seg) => pt >= 1 && seg >= 3 && (seg % 5 === 0 || seg === 3 || seg === 7) ? `${seg} seguidas!` : um(pt >= 1 ? R.sim : pt > 0 ? R.meio : R.nao)
export const TODOS = Object.keys(P)
