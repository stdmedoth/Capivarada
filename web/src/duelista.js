// Duelista do Capivarada: um corpo articulado, com cabelo, roupa e pele trocáveis, e movimentos por poses.
// Tudo é vetor. Cada parte gira na própria articulação, então qualquer combinação usa os mesmos movimentos.
const PELES = ['#FFE3CF', '#FBD0AE', '#EDB88B', '#D99C6C', '#BC7A48', '#955A35', '#6E4228', '#4E2F20']
const CORES_CABELO = ['#231A22', '#4A2C1E', '#7A4526', '#A5562A', '#E3B04B', '#F0DCA8', '#B9BDC9', '#E0567A', '#8A5BD6', '#3D5BD6', '#1F9D8A']
const CORES_ROUPA = ['#FF7A5C', '#E0453E', '#E0567A', '#8A5BD6', '#3D5BD6', '#2FA8C9', '#1F9D68', '#8DB63A', '#FFC445', '#8C5A3A', '#EDE7DA', '#2A2F57']
const CORES_CALCA = ['#39456F', '#23284A', '#6B7488', '#B59B73', '#6E4632', '#4F6B4A', '#E9E4DA', '#A63E4E']
const CORES_OLHO = ['#1B1D3A', '#6B3F22', '#3F7D4E', '#3A78C2', '#B07A1E', '#6E6A86']
const CABELOS = { topete: 'Topete', curto: 'Curtinho', cacheado: 'Cacheado', black: 'Black power', ondulado: 'Ondulado', longo: 'Longo', chanel: 'Chanel', rabo: 'Rabo de cavalo', coque: 'Coque', trancas: 'Tranças', dreads: 'Dreads', moicano: 'Moicano', lenco: 'Lenço', careca: 'Careca' }
const ROUPAS = { moletom: 'Moletom', camiseta: 'Camiseta', vestido: 'Vestido', flanela: 'Camisa xadrez', regata: 'Regata de time', college: 'Jaqueta college', jaleco: 'Jaleco', terno: 'Terno', quimono: 'Quimono', duelista: 'Traje de duelista', astronauta: 'Astronauta', armadura: 'Armadura', mago: 'Mago' }
const ESTAMPAS = { peao: 'Peão', raio: 'Raio', torre: 'Torre', coracao: 'Coração', estrela: 'Estrela', cavalo: 'Cavalo', coroa: 'Coroa', listras: 'Listras', nada: 'Lisa' }
const ACESSORIOS = { nada: 'Nenhum', oculos: 'Óculos', faixa: 'Faixa', laco: 'Laço', fone: 'Fone', escuros: 'Óculos escuros', tapa: 'Tapa-olho' }
const BARBAS = { nada: 'Nenhuma', bigode: 'Bigode', cavanhaque: 'Cavanhaque', barba: 'Barba' }
const DETALHES = { nada: 'Nenhum', cilios: 'Cílios', sardas: 'Sardas', pinta: 'Pinta', curativo: 'Curativo' }
const ENTRADAS = { salto: 'Queda heroica', corrida: 'Correndo', giro: 'Pirueta', raio: 'Relâmpago' }
const DERROTAS = { aceno: 'Bom perdedor', tombo: 'Tombo', drama: 'Dramático' }
/** Reações: o movimento e a figura do balão. A ordem é o número que vai para o rival: só acrescentar no fim. */
const REACOES = { oi: ['Oi!', 'waving-hand'], vem: ['Vem!', 'high-voltage'], risada: ['Risada', 'face-with-tears-of-joy'], uau: ['Uau', 'astonished-face'], palmas: ['Palmas', 'party-popper'], respeito: ['Respeito', 'folded-hands'], medo: ['Que medo', 'anxious-face-with-sweat'], ginga: ['Dancinha', 'musical-notes'] }
const VITORIAS = { pulo: 'Pulo', reverencia: 'Reverência', danca: 'Dança', mortal: 'Mortal' }
/** Roupas que aceitam estampa, e as que deixam escolher a calça. */
const COM_ESTAMPA = ['moletom', 'camiseta'], COM_CALCA = ['moletom', 'camiseta', 'flanela', 'regata', 'college', 'jaleco']
const PADRAO = { pele: 3, cab: 'topete', corCab: 1, roupa: 'moletom', corRoupa: 4, estampa: 'peao', calca: 0, acess: 'nada', corAc: 0, barba: 'nada', olho: 0, detalhe: 'nada', ent: 'salto', vit: 'pulo', der: 'aceno' }

const mexe = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('') }
const D = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`
const C = (x, y, r, f, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`, EL = (x, y, a, b, f, x2 = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${x2}/>`
const G = (n, o, s) => `<g data-p="${n}" style="transform-origin:${o}px">${s}</g>`.replace(/(\d+) (\d+)px/, '$1px $2px')
const TINTA = '#1B1D3A'
let serie = 0
/** Completa e confere um visual: peça desconhecida, de outra versão do app, vira a padrão. */
const limpo = v => { const o = { ...PADRAO, ...v }, em = (k, O) => { if (!(o[k] in O)) o[k] = PADRAO[k] }, n = (k, L) => { if (!(Number.isInteger(o[k]) && o[k] >= 0 && o[k] < L.length)) o[k] = PADRAO[k] }; em('cab', CABELOS); em('roupa', ROUPAS); em('estampa', ESTAMPAS); em('acess', ACESSORIOS); em('barba', BARBAS); em('detalhe', DETALHES); em('vit', VITORIAS); em('ent', ENTRADAS); em('der', DERROTAS); n('pele', PELES); n('corCab', CORES_CABELO); n('corRoupa', CORES_ROUPA); n('calca', CORES_CALCA); n('corAc', CORES_ROUPA); n('olho', CORES_OLHO); return o }

// ---------- cabelos: parte de trás e parte da frente ----------
const nuvem = (cx, cy, rx, ry, n, r) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return `<circle cx="${(cx + rx * Math.cos(a)).toFixed(1)}" cy="${(cy + ry * Math.sin(a)).toFixed(1)}" r="${r}"/>` }).join('')
const CAB = {
  topete: c => { const e = mexe(c, -.22), l = mexe(c, .2); return {
    tras: D('M82 104 Q74 66 96 54 H164 Q186 66 178 104 Q176 118 172 122 H88 Q84 118 82 104Z', e),
    frente: D('M84 104 Q82 94 86 84 Q78 66 88 54 Q86 38 108 36 Q118 20 146 24 Q176 22 182 50 Q190 66 176 86 Q178 96 176 104 Q170 98 169 82 Q160 74 158 66 Q140 80 116 72 Q104 70 95 78 Q91 92 91 98 Q88 104 84 104Z', c) + D('M88 54 Q96 60 112 56 Q136 50 150 34 Q152 52 170 60 Q162 64 158 66 Q140 80 116 72 Q104 70 95 78 Q86 66 88 54Z', l, 'opacity=".34"') + L('M108 37 Q116 46 134 42 M146 25 Q150 32 148 40 M92 58 Q104 66 122 62', l, 3.2, 'opacity=".75"') } },
  longo: c => { const e = mexe(c, -.24), l = mexe(c, .2); return {
    tras: D('M130 28 Q72 28 74 96 Q76 128 70 158 Q64 190 76 214 Q84 210 88 202 Q92 214 102 218 Q108 208 110 198 H150 Q152 208 158 218 Q168 214 172 202 Q176 210 184 214 Q196 190 190 158 Q184 128 186 96 Q188 28 130 28Z', e) + L('M80 118 Q78 160 84 196 M180 118 Q182 160 176 196 M94 140 Q90 176 100 206 M166 140 Q170 176 160 206', mexe(c, -.38), 3.5, 'opacity=".55"'),
    frente: D('M130 30 Q76 30 76 98 Q77 122 82 138 Q92 122 91 98 Q92 86 98 78 Q124 78 142 54 Q150 74 168 82 Q170 92 169 98 Q168 122 178 138 Q183 122 184 98 Q184 30 130 30Z', c) + L('M136 38 Q116 40 100 60 M128 34 Q104 34 90 58 M150 44 Q166 52 174 74', l, 3.4, 'opacity=".75"') + L('M142 54 Q146 44 142 32', e, 3) } },
  black: c => { const e = mexe(c, -.2), l = mexe(c, .17), a = (x, y, s = 1) => `M${x - 5 * s} ${y + 2} q${5 * s} ${-7 * s} ${10 * s} 0`; return {
    tras: `<g fill="${e}">${nuvem(130, 84, 56, 52, 15, 19)}${EL(130, 84, 62, 58, e)}</g>`,
    frente: `<g fill="${c}">${nuvem(130, 48, 47, 21, 14, 13)}${EL(130, 46, 50, 22, c)}</g>` + D('M83 106 Q74 74 88 50 H172 Q186 74 177 106 Q171 100 171 88 Q170 72 154 65 Q130 58 106 65 Q90 72 89 88 Q89 100 83 106Z', c) + L([a(98, 38), a(118, 28, 1.1), a(140, 29), a(160, 38), a(86, 56, .9), a(108, 49), a(130, 43, 1.1), a(152, 50), a(174, 58, .9)].join(' '), l, 3.2, 'opacity=".8"') } },
}

const TOPO = 'M84 102 Q79 44 130 42 Q181 44 176 102 Q171 98 170 86 Q166 71 150 67 Q130 62 110 67 Q94 71 90 86 Q89 98 84 102Z'
/** Trança: gomos alternados, afinando para a ponta, com um anel no fim. */
const tranca = (x, y, x2, y2, n, w, c, l, anel) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), k = 1 - t * .32; return `<ellipse cx="${(x + (x2 - x) * t + (i % 2 ? 1.300 : -1.300)).toFixed(1)}" cy="${(y + (y2 - y) * t).toFixed(1)}" rx="${(w * k).toFixed(1)}" ry="${((y2 - y) / n * .72).toFixed(1)}" fill="${i % 2 ? c : l}" transform="rotate(${i % 2 ? 24 : -24} ${(x + (x2 - x) * t).toFixed(1)} ${(y + (y2 - y) * t).toFixed(1)})"/>` }).join('') + (anel ? `<rect x="${x2 - 4.500}" y="${y2 - 1}" width="9" height="6" rx="2.500" fill="${anel}"/>` : '')
Object.assign(CAB, {
  careca: () => ({ tras: '', frente: L('M108 60 Q118 53 132 54', '#fff', 5, 'opacity=".35"') }),
  curto: c => { const e = mexe(c, -.2), l = mexe(c, .22); return {
    tras: '', frente: D('M85 112 Q80 44 130 43 Q180 44 175 112 Q171 104 170 88 Q166 73 150 69 Q130 64 110 69 Q94 73 90 88 Q89 104 85 112Z', c, 'opacity=".55"') + D('M88 88 Q84 45 130 43 Q176 45 172 88 Q166 73 150 69 Q130 64 110 69 Q94 73 88 88Z', c) + L('M104 52 Q116 47 130 47 M142 48 Q154 50 161 57 M98 62l5-5 M160 66l-4-5', l, 3, 'opacity=".6"') + L('M96 80 Q100 72 110 69', e, 2.500, 'opacity=".6"') } },
  cacheado: c => { const e = mexe(c, -.22), l = mexe(c, .2), B = [[92, 74, 14], [100, 56, 16], [118, 44, 17], [139, 42, 17], [158, 52, 16], [169, 70, 14], [112, 64, 13], [130, 60, 13], [149, 65, 12], [88, 94, 10], [173, 92, 10]]; return {
    tras: `<g fill="${e}">${nuvem(130, 90, 47, 43, 13, 16)}${EL(130, 90, 50, 46, e)}</g>`,
    frente: D('M88 82 Q88 48 130 46 Q172 48 172 82 Q150 72 130 72 Q108 72 88 82Z', c) + B.map(([x, y, q]) => C(x, y, q, c)).join('') + B.slice(0, 9).map(([x, y, q]) => L(`M${x - q * .5} ${y + q * .28} a${q * .55} ${q * .55} 0 1 1 ${q * .8} ${q * .2}`, l, 3, 'opacity=".62"')).join('') } },
  ondulado: c => { const e = mexe(c, -.24), l = mexe(c, .2); return {
    tras: D('M130 29 Q74 29 76 92 Q64 112 74 130 Q64 148 78 164 Q74 178 92 180 Q100 174 104 164 H156 Q160 174 168 180 Q186 178 182 164 Q196 148 186 130 Q196 112 184 92 Q186 29 130 29Z', e),
    frente: D('M112 36 Q76 44 78 92 Q68 110 80 126 Q74 140 86 150 Q96 134 90 118 Q98 104 92 88 Q104 82 112 62 Q134 84 168 84 Q162 104 171 118 Q165 134 175 150 Q187 140 180 126 Q192 110 183 92 Q186 40 146 32 Q126 28 112 36Z', c) + L('M114 40 Q118 58 140 68 M126 35 Q136 52 162 62 M106 46 Q90 58 88 78 M150 38 Q168 44 175 64', l, 3.400, 'opacity=".72"') } },
  chanel: c => { const e = mexe(c, -.24), l = mexe(c, .22); return {
    tras: D('M130 28 Q72 28 75 94 Q69 130 74 158 Q90 170 106 163 H154 Q170 170 186 158 Q191 130 185 94 Q188 28 130 28Z', e),
    frente: D('M130 30 Q76 30 77 96 Q72 128 77 152 Q91 150 94 134 Q92 110 93 82 L104 80 L107 74 L111 80 H129 L132 73 L136 80 H156 L159 75 L162 80 L167 82 Q168 110 166 134 Q169 150 183 152 Q188 128 183 96 Q184 30 130 30Z', c) + L('M94 56 Q108 40 130 39 M146 41 Q164 47 172 64 M85 100 Q82 122 84 140', l, 3.600, 'opacity=".7"') } },
  rabo: c => { const e = mexe(c, -.22), l = mexe(c, .2); return {
    tras: D('M100 46 Q62 34 48 74 Q36 108 48 138 Q54 160 40 176 Q70 176 78 146 Q86 116 80 90 Q88 70 104 62Z', c) + L('M88 52 Q62 60 60 100 Q60 130 60 158 M80 62 Q72 84 72 112', l, 3.400, 'opacity=".6"') + D('M82 104 Q76 44 130 42 Q184 44 178 104 Q176 116 172 120 H88 Q84 116 82 104Z', e) + `<rect x="85" y="44" width="16" height="21" rx="7" fill="#FFC445" transform="rotate(38 93 54)"/>`,
    frente: D('M84 104 Q78 40 132 39 Q184 42 176 104 Q170 98 169 82 Q150 82 140 62 Q122 82 92 84 Q90 98 84 104Z', c) + L('M136 44 Q112 46 97 62 M140 62 Q144 50 138 40 M150 47 Q166 56 171 74', l, 3.400, 'opacity=".72"') } },
  coque: c => { const e = mexe(c, -.22), l = mexe(c, .2); return {
    tras: C(130, 24, 22, e) + C(130, 22, 20, c) + L('M118 20 Q128 8 142 18 M120 30 Q132 22 144 28', l, 3.200, 'opacity=".7"') + `<rect x="116" y="38" width="28" height="9" rx="4.500" fill="#FF7A5C"/>` + D('M82 106 Q78 44 130 42 Q182 44 178 106 Q174 116 170 118 H90 Q86 116 82 106Z', e),
    frente: D(TOPO, c) + L('M128 45 Q104 48 94 72 M130 45 V64 M133 45 Q156 48 166 72 M124 46 Q112 54 108 66 M138 46 Q150 54 153 67', l, 2.800, 'opacity=".55"') + L('M88 96 Q82 112 88 126 M172 96 Q178 112 173 124', c, 4.500) } },
  trancas: c => { const e = mexe(c, -.24), l = mexe(c, .11), A = '#FFC445'; return {
    tras: D('M82 100 Q78 40 130 38 Q182 40 178 100 L172 130 H88Z', e) + [[82, 72], [92, 84], [103, 97], [157, 163], [168, 176], [178, 188]].map(([x, x2], i) => tranca(x, 100, x2, 206 - (i % 2) * 12, 13, 7, e, mexe(c, -.08), A)).join(''),
    frente: D(TOPO, c) + L('M130 42 V63 M113 45 Q106 54 103 68 M147 45 Q154 54 157 68 M98 54 Q91 64 90 80 M162 54 Q169 64 170 80', e, 2.600) + L('M121 45 Q115 54 113 64 M139 45 Q145 54 147 64', l, 2.600, 'opacity=".6"') + tranca(85, 92, 78, 186, 12, 6.500, c, l, A) + tranca(175, 92, 182, 186, 12, 6.500, c, l, A) } },
  dreads: c => { const e = mexe(c, -.24), l = mexe(c, .18), F = (d, k, w) => L(d, k, w) + L(d, l, w, 'stroke-dasharray="2.500 11" opacity=".4"'); return {
    tras: D('M82 104 Q76 36 130 34 Q184 36 178 104 L172 126 H88Z', e) + ['M84 92 Q66 128 74 166', 'M92 104 Q80 140 90 176', 'M176 92 Q194 128 186 166', 'M168 104 Q180 140 170 176', 'M104 112 Q98 146 106 178', 'M156 112 Q162 146 154 178'].map(d => F(d, e, 13)).join(''),
    frente: D('M84 102 Q76 38 130 36 Q184 38 176 102 Q171 96 170 86 Q160 72 130 72 Q100 72 90 86 Q89 96 84 102Z', c) + ['M104 44 Q90 60 92 84', 'M120 39 Q108 54 108 74', 'M138 39 Q144 54 146 73', 'M154 43 Q168 58 168 84', 'M92 74 Q78 100 82 130', 'M170 74 Q184 100 179 130'].map(d => F(d, c, 11.500)).join('') + D('M86 66 Q128 42 174 66 L172 76 Q130 54 88 76Z', '#FF7A5C') } },
  moicano: c => { const e = mexe(c, -.24), l = mexe(c, .22); return {
    tras: D('M108 60 L96 26 L112 34 L112 6 L128 24 L140 0 L148 26 L166 14 L160 40 L172 40 L156 66Z', e),
    frente: D(TOPO, c, 'opacity=".32"') + D('M108 72 L100 40 L114 46 L114 14 L129 34 L142 8 L148 36 L164 24 L158 48 L168 50 Q160 62 154 74 Q144 66 131 66 Q118 66 108 72Z', c) + L('M118 26 L121 52 M141 20 L139 50 M158 34 L152 54', l, 3.600, 'opacity=".75"') } },
  lenco: c => { const e = mexe(c, -.2), l = mexe(c, .2); return {
    tras: D('M130 28 Q72 28 74 100 Q72 150 84 178 H176 Q188 150 186 100 Q188 28 130 28Z', e),
    frente: `<path d="M130 28 Q74 28 76 100 Q76 146 92 164 Q84 178 92 190 Q132 206 170 188 Q178 176 168 164 Q184 146 184 100 Q186 28 130 28Z M131 62 Q168 62 168 100 Q168 148 131 150 Q93 148 93 100 Q93 62 131 62Z" fill="${c}" fill-rule="evenodd"/>` + L('M92 60 Q104 42 130 40 M150 43 Q170 52 175 78', l, 3.600, 'opacity=".65"') + L('M94 164 Q132 184 168 164 M90 180 Q124 196 160 176 M96 60 Q88 80 88 104', e, 3.400, 'opacity=".75"') } },
})
/** Onde a coroa e o fone encostam em cada cabelo. */
const ALTO = { topete: -9, longo: -5, black: -19, curto: 1, cacheado: -10, ondulado: -5, chanel: -5, rabo: 0, coque: 0, trancas: 0, dreads: -3, moicano: 4, lenco: -5, careca: 6 }

// ---------- estampas ----------
const EST = {
  nada: () => '', peao: f => PEAO(130, 200, .86, f), listras: f => L('M88 192H172M87 206H173M87 220H173', f, 6),
  raio: f => D('M136 183 L118 205 H129 L124 222 L143 199 H132Z', f), coracao: f => D('M130 219 Q110 205 112 194 Q115 184 125 188 Q129 190 130 194 Q131 190 135 188 Q145 184 148 194 Q150 205 130 219Z', f),
  estrela: f => D('M130 183 L135.500 195 L148.500 196.500 L139 205.500 L141.500 218.500 L130 212 L118.500 218.500 L121 205.500 L111.500 196.500 L124.500 195Z', f),
  torre: f => D('M114 184h7v5h5v-5h8v5h5v-5h7v11l-5 4v12l5 5v4h-32v-4l5-5v-12l-5-4z', f),
  cavalo: (f, m) => `<g ${m}>${D('M127 184l2-4 5 4q13 4 13 21v15h-29q0-9 9-16q-5 1-9 4l-5 1-4-5 9-14q3-5 9-6z', f)}</g>`, coroa: f => D('M113 191l8 9 9-14 9 14 8-9-4 21h-26z M117 215h26v5h-26z', f),
}

// ---------- roupas ----------
const TORSO = 'M91 190 Q90 168 112 165 H148 Q170 168 169 190 L173 236 Q174 249 161 249 H99 Q86 249 87 236Z'
const PEAO = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -15a7 7 0 0 1 4.600 12.300q1 7 5.400 11.700h-20q4.400-4.700 5.400-11.700A7 7 0 0 1 0-15zM-11 11h22v5h-22z" fill="${f}"/></g>`
const ROU = {
  moletom: (c, esp, o) => { const claro = o.corRoupa === 10, tinta = claro ? '#2A2F57' : '#FFF7EA', e = mexe(c, -.17), m = mexe(c, -.3), b = '#FFF7EA'; return { manga: c, punho: e, tenis: '#FFFFFF', sola: c,
    atras: D('M92 178 Q84 142 130 142 Q176 142 168 178Z', m),
    torso: D(TORSO, c) + D('M108 249 L112 216 Q113 211 118 211 H142 Q147 211 148 216 L152 249Z', e, 'opacity=".55"') + D('M87.500 234 H172.500 L173 238 Q174 249 161 249 H99 Q86 249 87 238Z', e) + L('M100 237v9M110 237v9M120 237v9M130 237v9M140 237v9M150 237v9M160 237v9', m, 2, 'opacity=".5"') + (o.estampa === 'listras' ? `<g opacity=".9">${L('M88 190H172M87 201H173', tinta, 6)}</g>` : EST[o.estampa](tinta, esp)),
    gola: D('M100 164 Q104 160 112 159 Q130 176 148 159 Q156 160 160 164 Q152 184 130 187 Q108 184 100 164Z', e) + L('M118 181 Q117 192 119 200 M142 181 Q143 192 141 197', b, 3.2) } },
  college: (c, esp, o) => { const e = mexe(c, -.2), b = '#FFF3DC', s = '#E9DBBD'; return { manga: b, punho: c, listra: b, tenis: c, sola: '#FFFFFF',
    atras: D('M100 172 Q98 152 130 152 Q162 152 160 172Z', e),
    torso: D(TORSO, '#FFFFFF') + D('M91 190 Q90 168 112 165 L122 172 L124 249 H99 Q86 249 87 236Z', c) + D('M169 190 Q170 168 148 165 L138 172 L136 249 H161 Q174 249 173 236Z', c) + D('M87.500 235 H124 V249 H99 Q86 249 87 238Z M172.500 235 H136 V249 H161 Q174 249 173 238Z', e) + L('M89 242H123M137 242H171', b, 2.6) + [186, 203, 220].map(y => C(140.500, y, 2.700, b)).join('') + `<path d="M101 189h6.500v15h8v6h-14.500z" fill="${b}" stroke="${e}" stroke-width="1.600" ${esp ? 'transform="matrix(-1 0 0 1 216.500 0)"' : ''}/>` + L('M125 180v66', s, 1.500, 'opacity=".6"'),
    gola: D('M104 163 Q110 158 115 158 Q130 170 145 158 Q150 158 156 163 L141 183 L130 174 L119 183Z', e) + L('M109 164 Q116 172 121 177 M151 164 Q144 172 139 177', b, 2.4) } },
  duelista: c => { const e = mexe(c, -.22), n = '#262B50', n2 = '#1C2040', o = '#F2B93B', o2 = '#C98A1C'; return { manga: n, punho: o, luva: '#F6F1E4', calca: n2, barra: n2, tenis: '#5A3825', sola: '#3E2618', bota: true,
    capa: D('M98 168 Q74 206 66 276 Q82 270 92 280 Q104 270 116 281 Q130 271 144 281 Q156 270 168 280 Q178 270 194 276 Q186 206 162 168Z', c) + D('M98 168 Q74 206 66 276 Q82 270 92 280 Q92 214 110 172Z', e, 'opacity=".55"') + L('M116 281 Q114 230 122 186 M144 281 Q146 230 138 186 M168 280 Q168 224 154 180', e, 3, 'opacity=".7"'),
    atras: D('M100 170 Q96 148 130 148 Q164 148 160 170Z', e),
    torso: D(TORSO, n) + D('M121 172 H139 L142 249 H118Z', n2) + L('M121 174 L118 248 M139 174 L142 248', o, 2.6) + [186, 200, 214].map(y => L(`M122 ${y}H138`, o, 2.6)).join('') + D('M88 224 H172 L173 236 H87Z', '#6E4428') + `<rect x="120" y="221" width="20" height="18" rx="4" fill="${o}"/><rect x="125" y="226" width="10" height="8" rx="2" fill="#6E4428"/>` + D('M87 236 H173 Q174 249 161 249 H99 Q86 249 87 236Z', n2),
    gola: D('M95 176 Q92 158 108 156 Q130 178 152 156 Q168 158 165 176 Q150 168 130 187 Q110 168 95 176Z', c) + D('M95 176 Q92 158 108 156 Q118 170 130 178 V187 Q110 168 95 176Z', e, 'opacity=".5"') + C(130, 181, 7.500, o) + C(130, 181, 3.600, '#E0567A') + L('M126.500 177.500a4.500 4.500 0 0 1 3-1.800', '#fff', 1.600, 'opacity=".8"') } },
}

const ABA = 'M87.500 234 H172.500 L173 238 Q174 249 161 249 H99 Q86 249 87 238Z'
Object.assign(ROU, {
  camiseta: (c, esp, o) => { const e = mexe(c, -.17), t = o.corRoupa === 10 ? '#2A2F57' : '#FFF7EA'; return { manga: c, curta: true, tenis: c, sola: '#FFFFFF', atras: '',
    torso: D(TORSO, c) + EST[o.estampa](t, esp) + L('M89 241H171', e, 3, 'opacity=".7"'), gola: D('M106 163 Q112 159 116 158 Q130 172 145 158 Q149 159 154 163 Q147 181 130 181 Q113 181 106 163Z', e) } },
  vestido: c => { const e = mexe(c, -.18), l = mexe(c, .28), m = mexe(c, -.32); return { manga: c, curta: true, pernaNua: true, meia: '#FFFFFF', tenis: m, sola: mexe(m, -.3), atras: '',
    saia: D('M90 226 H170 Q182 254 194 274 Q178 284 164 279 Q148 287 130 280 Q112 287 96 279 Q82 284 66 274 Q78 254 90 226Z', c) + L('M104 236 Q100 258 92 277 M122 238 Q121 260 118 280 M140 238 Q141 260 146 280 M156 236 Q161 258 169 277', e, 3, 'opacity=".6"') + L('M68 273 Q82 283 96 278 Q112 286 130 279 Q148 286 164 278 Q178 283 192 273', l, 4),
    torso: D('M91 190 Q90 168 112 165 H148 Q170 168 169 190 L167 230 Q150 236 130 236 Q110 236 93 230Z', c) + [[108, 200], [124, 194], [141, 202], [155, 194], [114, 216], [148, 217], [131, 212]].map(([x, y]) => C(x, y, 2.600, l)).join('') + D('M92 222 Q130 232 168 222 L168 233 Q130 243 92 233Z', m) + D('M130 232 l-13-6v12z M130 232 l13-6v12z', m) + C(130, 232, 3.600, l),
    gola: D('M104 164 Q110 159 116 158 Q130 172 145 158 Q151 159 156 164 Q152 184 137 182 Q131 180 130 174 Q129 180 123 182 Q108 184 104 164Z', '#FFFFFF') } },
  flanela: c => { const e = mexe(c, -.3), l = mexe(c, .45), b = '#FFFFFF', X = (d, k, w) => L(d, k, w, 'opacity=".55"'); return { manga: c, punho: e, listra: l, quadro: e, tenis: '#6E4632', sola: '#F1E4C8', atras: D('M100 172 Q98 154 130 154 Q162 154 160 172Z', e),
    torso: D(TORSO, b) + L('M118 172V246M142 172V246', '#DFE3EE', 2) + `<g>${D('M91 190 Q90 168 112 165 L120 172 L116 249 H99 Q86 249 87 236Z', c)}${D('M169 190 Q170 168 148 165 L140 172 L144 249 H161 Q174 249 173 236Z', c)}${X('M98 172V248M110 170V248M150 170V248M162 172V248', e, 6)}${X('M89 188H118M88 208H117M88 228H116M142 188H171M143 208H172M144 228H172', e, 6)}${X('M104 170V248M156 170V248M89 198H118M88 218H117M142 198H172M143 218H172', l, 1.800)}</g>` + [190, 208, 226].map(y => C(147, y, 2.200, l)).join(''),
    gola: D('M102 163 Q110 157 116 157 Q124 168 128 172 L113 186Z', c) + D('M158 163 Q150 157 144 157 Q136 168 132 172 L147 186Z', c) + L('M102 163 L113 186 L128 172 M158 163 L147 186 L132 172', e, 2.200) } },
  regata: (c, esp) => { const e = mexe(c, -.22), b = '#FFFFFF'; return { nua: true, tenis: c, sola: b, atras: '',
    torso: D('M100 166 H112 Q116 184 130 184 Q144 184 148 166 H160 Q158 184 170 200 L173 236 Q174 249 161 249 H99 Q86 249 87 236 L90 200 Q102 184 100 166Z', c) + L('M100 167 Q102 184 90 200 M160 167 Q158 184 170 200', b, 4) + `<g ${esp}>${L('M117 203 L123 198 V226 M133 199 H147 L137 226', b, 5.500)}</g>` + D('M87.500 238 H94 L98 200 L91 196Z M172.500 238 H166 L162 200 L169 196Z', e),
    gola: L('M111 165 Q116 185 130 185 Q144 185 149 165', b, 4.500) } },
  jaleco: c => { const b = '#FFFFFF', s = '#D5DBEA', d = '#B4BDD3'; return { manga: b, punho: s, tenis: '#FFFFFF', sola: c, atras: D('M102 172 Q100 154 130 154 Q160 154 158 172Z', s),
    saia: D('M88 228 H120 L112 284 Q92 286 82 280Z', b) + D('M172 228 H140 L148 284 Q168 286 178 280Z', b) + L('M112 284 Q92 286 82 280 M148 284 Q168 286 178 280', s, 3.500),
    torso: D(TORSO, c) + D('M117 172 H143 V249 H117Z', mexe(c, .12)) + D('M91 190 Q90 168 112 165 L122 176 L119 249 H99 Q86 249 87 236Z', b) + D('M169 190 Q170 168 148 165 L138 176 L141 249 H161 Q174 249 173 236Z', b) + D('M146 194 h18 v16 q0 4-4 4 h-10 q-4 0-4-4Z', '#F0F3FA') + L('M146 195H164', d, 2.400) + L('M152 188v12', '#E0453E', 3.500) + L('M158 189v11', '#3D5BD6', 3.500) + L('M96 224 H112 M148 224 H165', d, 3) + [206, 222, 238].map(y => C(143.500, y, 2.300, d)).join(''),
    gola: D('M102 163 Q110 157 116 157 L128 190 L120 200 L103 180 L110 176Z', b) + D('M158 163 Q150 157 144 157 L132 190 L140 200 L157 180 L150 176Z', b) + L('M120 200 L103 180 L110 176 M140 200 L157 180 L150 176', d, 2.400) } },
  terno: c => { const e = mexe(c, -.24), l = mexe(c, .1), g = c === '#E0453E' ? '#FFC445' : '#E0453E'; return { manga: c, punho: '#FFFFFF', calcaFixa: e, tenis: '#2B1D18', sola: '#120C0A', atras: D('M104 170 Q102 154 130 154 Q158 154 156 170Z', '#E6E9F2'),
    torso: D(TORSO, '#FFFFFF') + D('M125 178 h10 l-2.500 8 5 34 -7.500 10 -7.500-10 5-34Z', g) + D('M91 190 Q90 168 112 165 L131 232 L128 249 H99 Q86 249 87 236Z', c) + D('M169 190 Q170 168 148 165 L129 232 L134 249 H161 Q174 249 173 236Z', c) + C(131, 239, 2.800, l) + D('M146 196 l15-2 .6 4.500-15 2Z', '#FFFFFF') + L('M97 224 l15 2 M148 226 l15-2', e, 3),
    gola: D('M104 163 Q109 158 115 157 L129 174 L121 186Z M156 163 Q151 158 145 157 L131 174 L139 186Z', '#FFFFFF') + L('M121 186 L129 174 M139 186 L131 174', '#C9CFDF', 1.800) + D('M102 166 L112 163 L131 232 L104 194 L111 188 L101 184Z M158 166 L148 163 L129 232 L156 194 L149 188 L159 184Z', l) } },
  quimono: c => { const b = '#FBF7EE', s = '#DDD5C4'; return { manga: b, larga: true, punho: c, calcaFixa: b, barraFixa: s, tenis: '#D9B98A', sola: '#8C5A3A', atras: D('M104 170 Q102 154 130 154 Q158 154 156 170Z', s),
    saia: D('M88 236 H172 L176 262 Q152 268 134 262 L128 254 L120 262 Q104 268 84 262Z', b) + L('M134 262 L128 244', s, 2.600),
    torso: D(TORSO, b) + L('M100 206 Q106 214 104 226 M160 204 Q154 214 157 226', s, 2.800) + D('M87 222 Q130 230 173 222 L173.500 237 Q130 244 86.500 237Z', c) + D('M126 228 h12 l2 12 h-15Z', mexe(c, -.2)) + D('M127 240 L116 266 L125 268 L132 242Z M134 240 L144 264 L136 268 L130 242Z', c),
    gola: D('M102 163 Q109 157 115 157 L133 206 L128 226 L119 224Z', s) + D('M158 163 Q151 157 145 157 L108 224 L121 227Z', '#FFFFFF') + L('M158 163 L121 227 M145 157 L108 224', s, 2) } },
  astronauta: c => { const b = '#F5F7FC', s = '#CED6E6', d = '#AEB9D0'; return { manga: b, larga: true, punho: c, luva: '#E3E8F3', calcaFixa: b, barraFixa: c, tenis: '#E3E8F3', sola: '#6B7488', bota: true, botaFio: c,
    capa: `<rect x="82" y="158" width="96" height="78" rx="18" fill="${d}"/><rect x="88" y="164" width="84" height="20" rx="9" fill="${s}"/>`, dura: true, atras: EL(130, 160, 42, 15, d),
    torso: D(TORSO, b) + L('M96 176V244M164 176V244', c, 5) + `<rect x="108" y="190" width="44" height="30" rx="7" fill="${s}"/><rect x="112" y="194" width="20" height="13" rx="3" fill="#23284A"/>` + L('M115 203l4-4 4 3 5-5', '#62D292', 2) + C(140, 199, 3.600, '#E0453E') + C(140, 211, 3.600, '#FFC445') + L('M113 213H130', d, 3) + L('M88 234 Q130 242 172 234', s, 4),
    gola: `<ellipse cx="130" cy="165" rx="38" ry="12" fill="${s}"/><ellipse cx="130" cy="162" rx="31" ry="8" fill="${d}"/>` + L('M93 167 Q130 186 167 167', c, 4) } },
  armadura: c => { const m = '#C5CEDF', l = '#E6ECF6', s = '#93A0BA', o = '#F2B93B'; return { manga: s, ombro: (x, d) => D(`M${x - 17} 188 Q${x - 18} 168 ${x} 167 Q${x + 18} 168 ${x + 17} 188 Q${x} 196 ${x - 17} 188Z`, m) + L(`M${x - 16} 187 Q${x} 195 ${x + 16} 187`, o, 3) + L(`M${x - 9 * d} 176 Q${x - 4 * d} 171 ${x + 3 * d} 171`, '#fff', 3, 'opacity=".8"'), punho: m, luva: s, calcaFixa: s, barraFixa: m, tenis: m, sola: '#66728E', bota: true, botaFio: o,
    capa: D('M100 170 Q80 206 74 268 Q92 276 104 268 Q118 278 130 270 Q142 278 156 268 Q168 276 186 268 Q180 206 160 170Z', c) + L('M104 268 Q104 220 116 184 M156 268 Q156 220 144 184 M130 270V190', mexe(c, -.25), 3, 'opacity=".7"'), atras: D('M100 172 Q98 150 130 150 Q162 150 160 172Z', s),
    torso: D(TORSO, m) + D('M130 170 V212 Q108 214 97 200 Q92 180 110 169Z', l) + L('M130 172V214 M95 200 Q112 217 130 214 Q148 217 165 200', s, 3) + D('M130 182 l9 7 v10 q-2 8-9 12 q-7-4-9-12 v-10Z', c, `stroke="${o}" stroke-width="2.400"`) + D('M92 220 H168 L172 236 H88Z', s) + L('M94 228H166', l, 2.500) + D('M87 236 H173 L170 252 L156 247 L144 256 L130 248 L116 256 L104 247 L90 252Z', m) + L('M87 237H173', o, 3.500),
    gola: D('M100 168 Q98 154 114 154 Q130 166 146 154 Q162 154 160 168 Q146 182 130 182 Q114 182 100 168Z', l) + L('M100 168 Q114 182 130 182 Q146 182 160 168', o, 3) } },
  mago: c => { const e = mexe(c, -.24), o = '#F2B93B', ES = (x, y, q) => D(`M${x} ${y - q} L${x + q * .3} ${y - q * .3} L${x + q} ${y} L${x + q * .3} ${y + q * .3} L${x} ${y + q} L${x - q * .3} ${y + q * .3} L${x - q} ${y} L${x - q * .3} ${y - q * .3}Z`, '#FFE08A'); return { manga: c, larga: true, punho: o, calcaFixa: e, barraFixa: e, tenis: '#6E4632', sola: '#3E2618', atras: D('M88 184 Q78 140 130 140 Q182 140 172 184Z', e),
    saia: D('M88 226 H172 Q182 258 190 288 Q160 300 130 300 Q100 300 70 288 Q78 258 88 226Z', c) + D('M122 226 H138 L146 299 Q130 301 114 299Z', e) + L('M71 287 Q100 299 130 299 Q160 299 189 287', o, 5) + L('M98 238 Q94 264 88 290 M162 238 Q166 264 172 290', e, 3, 'opacity=".6"') + ES(100, 262, 7) + ES(163, 254, 5.500) + ES(158, 280, 6.500) + ES(92, 280, 4.500),
    torso: D(TORSO, c) + D('M121 172 H139 L141 249 H119Z', e) + ES(104, 200, 6.500) + ES(156, 212, 5) + ES(108, 218, 4) + D('M87.500 226 Q130 236 172.500 226 L173 236 Q130 246 87 236Z', o) + C(130, 235.500, 7, '#8A5BD6') + C(130, 235.500, 7, 'none', 'stroke="#C98A1C" stroke-width="2.400"') + C(128, 233, 2, '#fff', 'opacity=".8"'),
    gola: D('M94 180 Q88 156 110 155 Q130 176 150 155 Q172 156 166 180 Q148 172 130 196 Q112 172 94 180Z', e) + L('M95 179 Q112 172 130 195 Q148 172 165 179', o, 3.500) } },
})

// ---------- acessórios ----------
const ACE = {
  nada: () => '',
  oculos: c => `<circle cx="116" cy="105" r="15.500" fill="#fff" fill-opacity=".16" stroke="${c}" stroke-width="4.500"/><circle cx="150" cy="105" r="15.500" fill="#fff" fill-opacity=".16" stroke="${c}" stroke-width="4.500"/>` + L('M131.500 103q1.500-3 3 0M100.500 102L87 99M165.500 102L174 100', c, 4),
  escuros: c => D('M98 95 H168 Q169 119 153 119 Q138 119 135 103 H131 Q128 119 113 119 Q98 119 98 95Z', '#171B3D') + L('M98 95.500H168M98 96L86 98M168 96L174 98', c, 5) + L('M106 113L114 100M143 113L151 100', '#fff', 3.500, 'opacity=".45"'),
  faixa: c => D('M85 84 Q130 62 175 84 L174 97 Q130 75 86 97Z', c) + L('M87 92 Q130 70 173 92', '#fff', 2.600, 'opacity=".55"'),
  laco: (c, y) => { const e = mexe(c, -.24); return `<g transform="translate(94 ${50 + y * .55}) rotate(-24)">${D('M0 0 Q-20-19-26-7 Q-29 8-23 13 Q-13 15 0 0Z M0 0 Q20-19 26-7 Q29 8 23 13 Q13 15 0 0Z', c)}${L('M-6 0 Q-14-3-19-1 M6 0 Q14-3 19-1', e, 3)}<rect x="-6" y="-7" width="12" height="14" rx="5" fill="${e}"/></g>` },
  fone: (c, y) => { const e = mexe(c, -.24), t = 36 + y; return L(`M83 104 Q74 ${t} 130 ${t - 2} Q186 ${t} 177 104`, '#23284A', 7) + L(`M96 ${t + 17} Q108 ${t + 1} 130 ${t} Q152 ${t + 1} 164 ${t + 17}`, c, 4) + `<rect x="72" y="90" width="19" height="34" rx="9" fill="${c}"/><rect x="169" y="90" width="19" height="34" rx="9" fill="${e}"/><rect x="85" y="93" width="8" height="28" rx="4" fill="#23284A"/><rect x="167" y="93" width="8" height="28" rx="4" fill="#23284A"/>` + L('M170 118 Q168 140 150 143', '#23284A', 3.500) + C(149, 143, 4.500, c) },
  tapa: c => L('M86 88 Q126 74 176 118', c, 4.500) + D('M134 92 Q150 86 167 98 Q168 120 151 122 Q134 118 134 92Z', c) + L('M141 98 Q150 94 159 100', '#fff', 2.600, 'opacity=".35"'),
}

// ---------- rosto ----------
let IRIS = ''
const olhoA = (x, y = 104) => EL(x, y, 7.600, 10.200, TINTA) + (IRIS ? `<ellipse cx="${x}" cy="${y + 1.500}" rx="5.600" ry="7" fill="${IRIS}"/>` + EL(x, y + .5, 3, 4, TINTA) : '') + C(x + 2.600, y - 4, 2.700, '#fff') + C(x - 2.200, y + 4.200, 1.300, '#fff', 'opacity=".7"')
const FACES = {
  calmo: s => [`${olhoA(116)}${olhoA(150)}`, L('M107 86 Q115 82 123 85 M143 85 Q151 82 159 86', s, 5), L('M122 131 Q133 139 144 131', TINTA, 4.500)],
  foco: s => [`${olhoA(116)}${olhoA(150)}`, L('M106 85 Q115 85 124 91 M142 91 Q151 85 160 85', s, 5.500), L('M123 134 Q134 137 145 128', TINTA, 4.500)],
  forca: s => [`${olhoA(116)}${olhoA(150)}`, L('M106 84 Q115 85 124 92 M142 92 Q151 85 160 84', s, 6), D('M120 127 H146 Q147 141 133 141 Q119 141 120 127Z', TINTA) + D('M122.500 128.500 H143.500 L142.500 133 H123.500Z', '#fff')],
  feliz: s => [L('M107 107 Q116 93 125 107 M141 107 Q150 93 159 107', TINTA, 5), L('M106 82 Q115 75 124 80 M142 80 Q151 75 160 82', s, 5), D('M117 125 H149 Q150 148 133 148 Q116 148 117 125Z', TINTA) + D('M124 142 Q133 135 142 142 Q139 147.500 133 147.500 Q127 147.500 124 142Z', '#FF7A5C') + D('M119.500 126 H146.500 L146 130 H120Z', '#fff')],
  triste: s => [L('M108 105 Q116 111 124 105 M142 105 Q150 111 158 105', TINTA, 4.600), L('M106 91 Q114 83 123 82 M143 82 Q152 83 160 91', s, 5), L('M124 138 Q133 130 142 138', TINTA, 4.500)],
  baixo: s => [`<g>${EL(116, 106, 7.200, 7.500, TINTA)}${EL(150, 106, 7.200, 7.500, TINTA)}${C(118, 104, 2.100, '#fff')}${C(152, 104, 2.100, '#fff')}</g>`, L('M107 90 Q115 83 124 83 M142 83 Q151 83 159 90', s, 5), L('M125 136 Q133 132 141 135', TINTA, 4.500)],
  sorriso: s => [`${olhoA(116)}${olhoA(150)}`, L('M107 86 Q115 80 124 82 M142 82 Q151 80 159 86', s, 5), L('M119 129 Q133 143 147 129', TINTA, 4.800)],
  uau: s => [EL(116, 104, 9.500, 11.500, '#fff') + EL(150, 104, 9.500, 11.500, '#fff') + C(117, 104, 5.500, TINTA) + C(151, 104, 5.500, TINTA) + C(119, 102, 1.800, '#fff') + C(153, 102, 1.800, '#fff'), L('M106 78 Q115 70 124 75 M142 75 Q151 70 160 78', s, 5), EL(133, 136, 7, 9.500, TINTA)],
  medo: s => [EL(116, 104, 8.500, 10, '#fff') + EL(150, 104, 8.500, 10, '#fff') + C(117, 106, 3.800, TINTA) + C(151, 106, 3.800, TINTA), L('M106 90 Q113 80 123 78 M143 78 Q153 80 160 90', s, 5), L('M120 135 l5-4 5 4 5-4 5 4 5-4', TINTA, 4.200) + D('M170 70 q8 11 0 16 q-8-5 0-16Z', '#58C9DC')],
  ops: s => [`${olhoA(116)}${olhoA(150)}`, L('M106 80 Q115 73 124 78 M142 82 Q151 80 160 86', s, 5), L('M122 134 Q128 130 133 134 Q138 138 144 133', TINTA, 4.500)],
}

/** Desenha um duelista a partir de um visual (veja PADRAO). espelho: vai aparecer virado, então letras e números saem ao contrário. busto: só cabeça e ombros. */
function desenha(vis, { espelho, busto } = {}) {
  const o = limpo(vis), id = 'd' + ++serie, p = PELES[o.pele], ps = mexe(p, -.16), cc = CORES_CABELO[o.corCab], cab = CAB[o.cab](cc)
  const esp = espelho ? 'transform="matrix(-1 0 0 1 260 0)"' : '', espL = espelho ? 'transform="matrix(-1 0 0 1 216.500 0)"' : '', r = ROU[o.roupa](CORES_ROUPA[o.corRoupa], o.roupa === 'college' ? espL : esp, o)
  const sob = o.cab === 'lenco' || o.cab === 'careca' ? (o.pele > 4 ? '#1E1512' : '#3B2A22') : mexe(cc, [4, 5, 6].includes(o.corCab) ? -.35 : -.05), al = ALTO[o.cab], ca = CORES_ROUPA[o.corAc]
  const calca = r.pernaNua ? p : r.calcaFixa || r.calca || CORES_CALCA[o.calca], barra = r.barraFixa || r.barra || mexe(calca, -.22)
  IRIS = o.olho ? CORES_OLHO[o.olho] : ''
  const mao = (x, y, lado) => C(x, y, 12.500, r.luva || p) + EL(x + lado * 9, y - 4, 5, 7.500, r.luva || p, `transform="rotate(${lado * 28} ${x + lado * 9} ${y - 4})"`)
  const tom = { E: k => mexe(k, -.13), D: k => k }, gordo = r.larga ? 4 : 0
  const braco = (n, x, lado) => {
    const m = tom[n](r.manga || p), f = r.nua || r.curta ? tom[n](p) : m, q = (y, k) => L(`M${x - 11 - gordo / 2} ${y}H${x + 11 + gordo / 2}`, k, 4, 'opacity=".55"')
    return G('b' + n, `${x} 183`, (n === 'D' ? L(`M${x - 4} 185V212`, TINTA, 26, 'opacity=".13"') : '') + (r.nua ? L(`M${x} 183V213`, tom[n](p), 21) : (r.curta ? L(`M${x} 196V213`, f, 20.500) : '') + L(r.curta ? `M${x} 183V196` : `M${x} 183V213`, m, 25 + gordo) + (r.curta ? L(`M${x - 11} 207H${x + 11}`, mexe(m, -.2), 3, 'opacity=".7"') : '') + (r.quadro ? q(192, r.quadro) + q(210, r.quadro) : ''))
      + G('a' + n, `${x} 214`, L(`M${x} 214V236`, f, r.nua || r.curta ? 20 : 23.500 + gordo) + (r.quadro ? q(226, r.quadro) : '') + mao(x, 252, lado) + (r.punho && !r.nua ? `<rect x="${x - 13 - gordo / 2}" y="233" width="${26 + gordo}" height="11" rx="4.500" fill="${tom[n](r.punho)}"/>` + (r.listra ? L(`M${x - 11} 238.500H${x + 11}`, r.listra, 2.400) : '') : ''))
      + (r.ombro ? r.ombro(x, 1) : ''))
  }
  const perna = (n, x) => G('p' + n, `${x} 240`, L(`M${x} 242V266`, calca, r.pernaNua ? 20 : 25) + G('j' + n, `${x} 267`, L(`M${x} 267V286`, calca, r.pernaNua ? 19 : 23.500) + (r.pernaNua ? L(`M${x} 280V288`, r.meia, 21, 'stroke-linecap="butt"') : r.bota ? D(`M${x - 13} 274 H${x + 13} V296 H${x - 13}Z`, r.tenis) + L(`M${x - 13} 277H${x + 13}`, r.botaFio || '#F2B93B', 3) : D(`M${x - 12} 284 H${x + 12} V289 H${x - 12}Z`, barra)) + D(`M${x - 13} 304 Q${x - 15} 288 ${x} 288 Q${x + 14} 288 ${x + 21} 298 Q${x + 23} 304 ${x + 18} 304Z`, r.tenis) + D(`M${x - 13.500} 301 H${x + 21.500} Q${x + 22} 307 ${x + 17} 307 H${x - 10} Q${x - 14} 307 ${x - 13.500} 301Z`, r.sola) + (r.bota ? '' : L(`M${x + 1} 293l7-2M${x + 5} 297l7-1.500`, r.tenis === '#FFFFFF' ? '#B9C0D8' : '#fff', 2.200))))
  const cil = o.detalhe === 'cilios' ? L('M108.500 97l-6-4.500M107.500 102l-6.500-1.500M157.500 97l6-4.500M158.500 102l6.500-1.500', TINTA, 3) : ''
  const rostos = Object.entries(FACES).filter(([k]) => !busto || k === 'calmo').map(([k, f]) => { const [a, b, c] = f(sob); return `<g data-f="${k}" ${k === 'calmo' ? '' : 'style="display:none"'}><g class="olhos">${a}${['feliz', 'triste'].includes(k) ? '' : cil}</g>${b}${c}</g>` }).join('')
  const pelo = o.cab === 'careca' || o.cab === 'lenco' ? sob : cc, barba = { nada: '', bigode: D('M133 122 Q126 116 117 121 Q111 125 107 122 Q112 131 123 129 Q130 128 133 125 Q136 128 143 129 Q154 131 159 122 Q155 125 149 121 Q140 116 133 122Z', pelo),
    cavanhaque: D('M133 121 Q122 118 114 126 Q112 144 120 154 Q132 161 146 154 Q153 143 152 126 Q144 118 133 121Z', pelo) + EL(133, 133, 13.500, 8.500, p), barba: D('M86 104 Q86 158 131 160 Q174 158 174 104 Q171 118 162 121 Q150 116 133 119 Q116 116 101 121 Q90 118 86 104Z', pelo) + EL(133, 133, 14.500, 9, p) }[o.barba]
  const det = { sardas: [[98, 116], [104, 121], [110, 117], [155, 117], [161, 121], [166, 116]].map(([x, y]) => C(x, y, 1.900, mexe(p, -.36))).join(''), pinta: C(152, 126, 2.600, '#2B1A14'), curativo: `<g transform="rotate(-22 161 120)"><rect x="150" y="114.500" width="22" height="11" rx="5" fill="#F6D9B4" stroke="#D9AE7C" stroke-width="1.500"/><rect x="157" y="115.500" width="8" height="9" rx="1.500" fill="#E8BC8A"/></g>` }[o.detalhe] || ''
  const coroa = `<g data-p="coroa" style="transform-origin:130px 40px;opacity:0"><g transform="translate(0 ${al})">${D('M98 38 L92 2 L112 20 L130 -8 L148 20 L168 2 L162 38Z', '#FFD45C', 'stroke="#A8690C" stroke-width="6"')}${D('M98 38 L92 2 L112 20 L130 -8 L148 20 L168 2 L162 38Z', '#FFD45C')}${D('M130 -8 L148 20 L168 2 L162 38 H130Z', '#E3A421', 'opacity=".55"')}<rect x="97" y="31" width="66" height="11" rx="4" fill="#E3A421" stroke="#A8690C" stroke-width="2.500"/>${C(112, 36.500, 3.200, '#E0567A')}${C(130, 36.500, 3.800, '#3D5BD6')}${C(148, 36.500, 3.200, '#E0567A')}${C(92, 2, 4.500, '#FFD45C', 'stroke="#A8690C" stroke-width="2.500"')}${C(130, -8, 5, '#FFD45C', 'stroke="#A8690C" stroke-width="2.500"')}${C(168, 2, 4.500, '#FFD45C', 'stroke="#A8690C" stroke-width="2.500"')}</g></g>`
  const cabeca = EL(85, 107, 9.500, 12.500, p) + EL(175, 107, 9.500, 12.500, ps) + D('M86 92 Q86 48 130 48 Q174 48 174 92 V110 Q172 157 131 157 Q88 157 86 110Z', p)
    + `<g clip-path="url(#${id}r)">${o.cab === 'careca' ? '' : D('M80 60 H180 V92 Q170 84 160 80 Q130 86 104 82 Q92 86 86 104 H80Z', ps, 'opacity=".55"')}${D('M166 80 Q168 130 136 160 H180 V80Z', ps, 'opacity=".38"')}</g>`
    + EL(101, 122, 7.500, 4.800, '#FF6B57', `opacity="${o.pele > 5 ? .2 : .26}"`) + EL(163, 122, 6.800, 4.800, '#FF6B57', `opacity="${o.pele > 5 ? .2 : .26}"`) + (o.detalhe === 'curativo' ? '' : det) + barba
    + rostos + L('M134 110 q8 9 -2 10.500', mexe(p, -.34), 4) + (o.detalhe === 'curativo' ? det : '') + G('cabFrente', '130 70', cab.frente) + ACE[o.acess](ca, al) + coroa
  const sombraT = `<g clip-path="url(#${id}t)">${D('M150 160 Q158 206 146 252 H180 V160Z', TINTA, 'opacity=".1"')}${D('M96 160 H164 Q150 186 130 190 Q110 186 96 160Z', TINTA, 'opacity=".13"')}</g>`, pescoco = `<rect x="117" y="146" width="27" height="27" rx="12" fill="${ps}"/>`
  const defs = `<defs><clipPath id="${id}t"><path d="${TORSO}"/></clipPath><clipPath id="${id}r"><path d="M86 92 Q86 48 130 48 Q174 48 174 92 V110 Q172 157 131 157 Q88 157 86 110Z"/></clipPath></defs>`
  if (busto) return `<svg class="busto-d" viewBox="58 14 144 176" preserveAspectRatio="xMidYMin slice" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${defs}${r.capa || ''}${cab.tras}${r.atras}${braco('E', 94, 1)}${r.torso}${sombraT}${pescoco}${r.gola}${cabeca.replace(coroa, '')}${braco('D', 166, -1)}</svg>`
  return `<svg class="duelista" viewBox="0 0 260 320" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${defs}
  <ellipse data-p="sombra" cx="132" cy="306" rx="54" ry="7" fill="${TINTA}" opacity=".16" style="transform-origin:132px 306px"/>
  ${G('raiz', '130 304', G('gira', '130 196', G('corpo', '130 242', (r.capa ? G(r.dura ? 'mochila' : 'capa', '130 170', r.capa) : '') + G('cabTras', '130 158', cab.tras) + r.atras + braco('E', 94, 1)) + perna('E', 114) + perna('D', 147)
    + G('corpo2', '130 242', (r.saia ? G('saia', '130 232', r.saia) : '') + r.torso + sombraT + pescoco + r.gola + '<g data-p="medalha" style="opacity:0"></g>' + G('cabeca', '130 158', cabeca) + braco('E', 94, 1).replace('data-p="bE" style="', 'data-p="bF" style="display:none;').replace('data-p="aE"', 'data-p="aF"') + braco('D', 166, -1))))}</svg>`
}

// ---------- movimentos ----------
// Uma pose: [raiz x, y, giro, escala x, escala y], tronco, cabeça [giro, y], braços [ombro, cotovelo] E e D, pernas [quadril, joelho] E e D.
// Braço para baixo é 0. No lado esquerdo do desenho, abrir é positivo; no direito, negativo.
const N = { r: [0, 0, 0, 1, 1], t: 0, h: [0, 0], E: [15, -13], D: [-15, 13], pE: [3, 0], pD: [-3, 0] }
const pose = o => ({ ...N, ...o })
const P = {
  parado: N, respira: pose({ r: [0, 0, 0, 1.006, .99], h: [1.500, 1.500], E: [18, -15], D: [-18, 15] }),
  alto: pose({ r: [0, -250, -5, .95, 1.07], t: 4, h: [-7, 0], E: [128, 22], D: [-118, -28], pE: [30, -62], pD: [-10, 40] }),
  quase: pose({ r: [0, -36, 0, .95, 1.09], h: [-3, 0], E: [112, 24], D: [-112, -24], pE: [8, -8], pD: [-8, 8] }),
  cai: pose({ r: [0, 13, 0, 1.13, .84], t: 5, h: [11, 9], E: [52, -26], D: [-52, 26], pE: [22, -26], pD: [-22, 26] }),
  sobe: pose({ r: [0, -7, 0, .97, 1.05], h: [-4, -1], E: [20, -60], D: [-20, 60] }),
  guarda: pose({ r: [0, 3, 0, 1.01, .99], t: 4, h: [2, 1], E: [30, -152], D: [-24, 142], pE: [13, -10], pD: [-15, 10] }),
  guarda2: pose({ r: [0, -2, 0, .995, 1.012], t: 2, h: [-1, -1], E: [33, -146], D: [-27, 136], pE: [12, -8], pD: [-14, 8] }),
  recua: pose({ r: [-8, 3, -3, 1, .98], t: -5, h: [-3, 1], E: [34, -150], D: [38, 104], pE: [15, -10], pD: [-14, 12] }),
  aponta: pose({ r: [8, 1, 3, 1.02, .99], t: 7, h: [-4, 0], E: [36, -154], D: [-94, 4], pE: [20, -6], pD: [-20, 16] }),
  agacha: pose({ r: [0, 15, 0, 1.11, .85], t: 7, h: [9, 8], E: [-16, 30], D: [16, -30], pE: [24, -30], pD: [-24, 30] }),
  salto: pose({ r: [0, -76, 5, .96, 1.07], t: -4, h: [-8, -3], E: [152, 20], D: [-152, -20], pE: [26, -66], pD: [-18, 54] }),
  salto2: pose({ r: [0, -70, -6, .96, 1.07], t: 4, h: [6, -3], E: [156, 14], D: [-146, -26], pE: [14, -50], pD: [-28, 70] }),
  festaA: pose({ r: [0, 3, -2, 1.02, .98], t: -3, h: [-6, 1], E: [122, 26], D: [-46, 128], pE: [10, -8], pD: [-10, 8] }),
  festaB: pose({ r: [0, -9, 2, .985, 1.025], t: 3, h: [6, -2], E: [134, 14], D: [-64, 150], pE: [7, 0], pD: [-7, 0] }),
  dancaA: pose({ r: [-9, 3, -4, 1.02, .98], t: -5, h: [8, 1], E: [118, 30], D: [-40, 96], pE: [16, -8], pD: [-4, 10] }),
  dancaB: pose({ r: [9, 3, 4, 1.02, .98], t: 5, h: [-8, 1], E: [40, -96], D: [-118, -30], pE: [4, -10], pD: [-16, 8] }),
  dancaM: pose({ r: [0, -14, 0, .97, 1.04], t: 0, h: [0, -2], E: [76, -40], D: [-76, 40], pE: [8, -14], pD: [-8, 14] }),
  curva1: pose({ r: [0, 1, 0, 1, 1], t: 0, h: [-5, -1], E: [92, 18], D: [-92, -18], pE: [6, 0], pD: [-6, 0] }),
  curva2: pose({ r: [0, 13, 0, 1.03, .92], t: 3, h: [7, 17], E: [70, 26], D: [-28, 118], pE: [12, -14], pD: [-24, 34] }),
  curva3: pose({ r: [0, 15, 0, 1.035, .91], t: 3, h: [9, 19], E: [76, 26], D: [-26, 122], pE: [12, -14], pD: [-24, 34] }),
  gira1: pose({ r: [0, -128, 0, .98, 1.03], g: -140, h: [4, 0], E: [46, -96], D: [-46, 96], pE: [40, -104], pD: [-40, 104] }),
  gira2: pose({ r: [0, -120, 0, .98, 1.03], g: -270, h: [4, 0], E: [50, -92], D: [-50, 92], pE: [38, -96], pD: [-38, 96] }),
  gira3: pose({ r: [0, -30, 0, .97, 1.06], g: -360, E: [110, 20], D: [-110, -20], pE: [6, -6], pD: [-6, 6] }),
  pousa: pose({ r: [0, 15, 0, 1.12, .84], g: -360, t: 4, h: [7, 9], E: [62, -20], D: [-62, 20], pE: [24, -28], pD: [-24, 28] }),
  heroi: pose({ r: [0, -3, 0, .985, 1.02], g: -360, t: -2, h: [-5, -1], E: [142, 16], D: [-142, -16], pE: [14, 0], pD: [-14, 0] }),
  heroi2: pose({ r: [0, 1, 0, 1.005, .99], g: -360, t: 0, h: [-3, 0], E: [136, 22], D: [-136, -22], pE: [14, 0], pD: [-14, 0] }),
  longe: pose({ r: [-210, 0, 6, 1, 1], t: 8, h: [-6, 0], E: [-40, -70], D: [40, 70], pE: [40, -60], pD: [-36, 20] }),
  ...Object.fromEntries([-160, -110, -60, -14].flatMap((x, i) => [['corre' + i, pose({ r: [x, i % 2 ? -10 : 1, 7, i % 2 ? .98 : 1.02, i % 2 ? 1.03 : .97], t: 9, h: [-5, 0], E: i % 2 ? [-46, -84] : [46, -60], D: i % 2 ? [-46, 60] : [46, 84], pE: i % 2 ? [44, -76] : [-34, 10], pD: i % 2 ? [-34, 10] : [44, -76] })]])),
  freia: pose({ r: [12, 4, -11, 1.03, .96], t: -8, h: [7, 1], E: [64, -30], D: [-70, 26], pE: [2, -4], pD: [-26, 6] }),
  longeG: pose({ r: [-220, -10, 0, 1, 1], g: -720, h: [4, 0], E: [130, 20], D: [-130, -20], pE: [26, 0], pD: [-26, 0] }), meioG: pose({ r: [-100, -34, 0, 1, 1], g: -360, h: [0, 0], E: [140, 10], D: [-140, -10], pE: [30, 0], pD: [-30, 0] }),
  chegaG: pose({ r: [0, -8, 0, .98, 1.04], g: 0, E: [120, 10], D: [-120, -10], pE: [16, 0], pD: [-16, 0] }),
  sumido: pose({ r: [0, 0, 0, .02, 1.5], E: [6, 0], D: [-6, 0] }), brota: pose({ r: [0, -6, 0, 1.12, 1.08], h: [-6, -2], E: [104, 30], D: [-104, -30], pE: [18, 0], pD: [-18, 0] }), cruza: pose({ r: [0, 1, 0, 1, 1], t: 0, h: [5, 1], E: [22, -118], D: [-22, 118], pE: [12, 0], pD: [-12, 0] }),
  tonto: pose({ r: [6, 0, 6, 1, 1], t: 4, h: [-9, 0], E: [70, 20], D: [-60, -10], pE: [4, 0], pD: [-2, 0] }), caiT: pose({ r: [70, -30, -84, 1, 1], t: 0, h: [-6, 0], E: [84, 8], D: [-84, -8], pE: [14, 0], pD: [-14, 0] }), caiT2: pose({ r: [84, -44, -78, 1, 1], t: 0, h: [-10, 0], E: [96, 14], D: [-96, -14], pE: [24, -10], pD: [-24, 10] }),
  deitado: pose({ r: [96, -34, -86, 1, 1], t: 0, h: [-3, 0], E: [70, 10], D: [-74, -8], pE: [10, 0], pD: [-12, 0] }), deitado2: pose({ r: [96, -34, -86, 1, 1], t: 0, h: [2, 0], E: [72, 10], D: [-96, -52], pE: [10, 0], pD: [-12, 0] }),
  joelho: pose({ r: [0, 31, 0, 1.02, .99], t: 0, h: [0, 0], E: [146, 18], D: [-146, -18], pE: [36, 74], pD: [-36, -74] }), joelho2: pose({ r: [0, 32, 0, 1.03, .97], t: 2, h: [6, 14], E: [18, -30], D: [-18, 30], pE: [36, 74], pD: [-36, -74] }), joelho3: pose({ r: [0, 32, 0, 1.03, .97], t: 2, h: [5, 11], E: [6, -20], D: [-30, 60], pE: [36, 74], pD: [-36, -74] }),
  chama: pose({ r: [5, 1, 2, 1, 1], t: 5, h: [4, 1], E: [30, -140], D: [-74, 10], pE: [14, -4], pD: [-16, 8] }), chama2: pose({ r: [5, 1, 2, 1, 1], t: 5, h: [1, 0], E: [30, -140], D: [-64, -62], pE: [14, -4], pD: [-16, 8] }),
  ri1: pose({ r: [0, 4, 0, 1.02, .97], t: 3, h: [9, 6], E: [20, -104], D: [-20, 104], pE: [10, -8], pD: [-10, 8] }), ri2: pose({ r: [0, -3, 0, .99, 1.02], t: -3, h: [-7, -1], E: [24, -100], D: [-24, 100], pE: [8, 0], pD: [-8, 0] }),
  palmaA: pose({ r: [0, 1, 0, 1, 1], h: [4, 1], E: [16, -112], D: [-16, 112], pE: [6, 0], pD: [-6, 0] }), palmaB: pose({ r: [0, -2, 0, 1, 1], h: [-3, 0], E: [38, -98], D: [-38, 98], pE: [6, 0], pD: [-6, 0] }),
  uau1: pose({ r: [0, -13, 0, .97, 1.05], h: [-4, -3], E: [40, -150], D: [-40, 150], pE: [10, 0], pD: [-10, 0] }), uau2: pose({ r: [0, 0, 0, 1, 1], h: [-3, 0], E: [36, -154], D: [-36, 154], pE: [6, 0], pD: [-6, 0] }),
  reza: pose({ r: [0, 1, 0, 1, 1], E: [22, -118], D: [-22, 118], pE: [4, 0], pD: [-4, 0] }), reza2: pose({ r: [0, 6, 0, 1.01, .96], t: 0, h: [5, 16], E: [22, -118], D: [-22, 118], pE: [6, -6], pD: [-6, 6] }),
  treme1: pose({ r: [-3, 5, -1, 1, .97], h: [-3, 7], E: [14, -138], D: [-14, 138], pE: [-3, 6], pD: [3, -6] }), treme2: pose({ r: [3, 5, 1, 1, .97], h: [3, 7], E: [17, -136], D: [-17, 136], pE: [-4, 8], pD: [4, -8] }),
  murcha: pose({ r: [0, 7, 0, 1.03, .95], t: 2, h: [8, 15], E: [4, -2], D: [-3, 1], pE: [8, -12], pD: [-8, 12] }),
  murcha2: pose({ r: [0, 9, 0, 1.036, .935], t: 3, h: [5, 18], E: [2, -1], D: [-1, 0], pE: [8, -13], pD: [-8, 13] }),
  suspira: pose({ r: [0, -2, 0, .985, 1.02], t: -4, h: [-8, -3], E: [6, -6], D: [-6, 6] }),
  nuca: pose({ r: [0, 1, 0, 1, 1], t: -3, h: [9, 1], E: [8, -10], D: [-138, -72], pE: [7, 0], pD: [-7, 0] }),
  nuca2: pose({ r: [0, 1, 0, 1, 1], t: -2, h: [6, 1], E: [9, -10], D: [-131, -84], pE: [7, 0], pD: [-7, 0] }),
  acenaA: pose({ r: [0, 0, 0, 1, 1], t: -2, h: [-6, 0], E: [14, -12], D: [-128, -26], pE: [6, 0], pD: [-6, 0] }),
  acenaB: pose({ r: [0, 1, 0, 1, 1], t: -1, h: [-3, 1], E: [15, -13], D: [-128, 24], pE: [6, 0], pD: [-6, 0] }),
  mostra: pose({ r: [0, -2, 0, .99, 1.02], t: -2, h: [-4, -1], E: [40, -96], D: [-84, -70], pE: [12, 0], pD: [-12, 0] }), mostra2: pose({ r: [0, 2, 0, 1.01, .985], t: -1, h: [-2, 1], E: [38, -94], D: [-80, -74], pE: [12, 0], pD: [-12, 0] }),
  olha: pose({ t: 3, h: [-7, 0], E: [8, -8], D: [-8, 8] }),
  ombros: pose({ r: [0, -4, 0, .99, 1.01], t: 0, h: [12, 3], E: [34, 78], D: [-34, -78], pE: [8, 0], pD: [-8, 0] }),
  ombros2: pose({ r: [0, 0, 0, 1.01, .99], t: 0, h: [9, 1], E: [30, 84], D: [-30, -84], pE: [8, 0], pD: [-8, 0] }),
  puxa: pose({ r: [-7, 2, -2, 1, .99], t: -5, h: [2, 1], E: [16, -20], D: [30, 96], pE: [14, -6], pD: [-12, 8] }),
  soco: pose({ r: [16, 0, 3, 1.02, .99], t: 6, h: [-4, 0], E: [16, -20], D: [-88, 0], pE: [18, -4], pD: [-20, 14] }),
}
// [duração até chegar, pose, curva, rosto ao chegar]. "laco" repete depois.
const IO = 'cubic-bezier(.45,0,.55,1)', SAI = 'cubic-bezier(.16,.8,.3,1)', ENT = 'cubic-bezier(.6,0,.9,.5)', MOLA = 'cubic-bezier(.3,1.7,.5,1)'
const GUARDA = [[330, 'guarda2', IO], [330, 'guarda', IO]]
const CENAS = {
  parado: { laco: [[1500, 'respira', IO], [1500, 'parado', IO]] },
  salto: { inicio: 'alto', rosto: 'forca', antes: [[340, 'quase', ENT], [90, 'cai', SAI, 'foco', 'poeira'], [190, 'sobe', SAI], [260, 'guarda', MOLA], [170, 'recua', IO], [170, 'aponta', MOLA, 'forca'], [620, 'aponta', IO], [300, 'guarda', IO, 'foco']], laco: GUARDA },
  corrida: { inicio: 'longe', rosto: 'foco', antes: [[130, 'corre0', 'linear'], [130, 'corre1', 'linear'], [130, 'corre2', 'linear'], [130, 'corre3', 'linear'], [260, 'freia', SAI, 'forca', 'poeira'], [320, 'sobe', MOLA], [240, 'guarda', MOLA, 'foco'], [170, 'recua', IO], [170, 'aponta', MOLA, 'forca'], [480, 'aponta', IO], [280, 'guarda', IO, 'foco']], laco: GUARDA },
  giro: { inicio: 'longeG', rosto: 'foco', antes: [[330, 'meioG', 'linear'], [330, 'chegaG', 'linear', 'feliz'], [90, 'cai', SAI, 0, 'poeira'], [330, 'curva1', MOLA], [420, 'curva1', IO], [320, 'guarda', IO, 'foco']], laco: GUARDA },
  raio: { inicio: 'sumido', rosto: 'foco', frente: true, antes: [[260, 'sumido', 'linear', 0, 'raio'], [190, 'brota', MOLA], [150, 'cai', SAI, 0, 'poeira'], [320, 'cruza', MOLA], [700, 'cruza', IO, 'forca'], [260, 'guarda', IO, 'foco']], laco: GUARDA },
  pulo: { rosto: 'sorriso', antes: [[230, 'agacha', IO], [250, 'salto', SAI, 'feliz', 'coroa'], [250, 'agacha', ENT, 0, 'poeira'], [250, 'salto2', SAI], [250, 'agacha', ENT, 0, 'poeira'], [260, 'festaA', MOLA]], laco: [[300, 'festaB', IO], [300, 'festaA', IO]] },
  danca: { rosto: 'sorriso', antes: [[200, 'agacha', IO], [230, 'dancaM', SAI, 'feliz', 'coroa'], [230, 'dancaA', IO], [190, 'dancaM', SAI], [230, 'dancaB', IO]], laco: [[170, 'dancaM', SAI], [220, 'dancaA', IO], [170, 'dancaM', SAI], [220, 'dancaB', IO]] },
  reverencia: { rosto: 'sorriso', antes: [[340, 'curva1', MOLA, 'feliz', 'coroa'], [420, 'curva2', IO], [820, 'curva3', IO], [460, 'curva1', IO], [280, 'festaA', MOLA]], laco: [[340, 'festaB', IO], [340, 'festaA', IO]] },
  mortal: { rosto: 'foco', antes: [[300, 'agacha', IO], [300, 'gira1', SAI, 'forca'], [170, 'gira2', 'linear'], [240, 'gira3', ENT, 'feliz'], [90, 'pousa', SAI, 0, 'poeira'], [330, 'heroi', MOLA, 0, 'coroa']], laco: [[520, 'heroi2', IO], [520, 'heroi', IO]] },
  aceno: { rosto: 'ops', antes: [[380, 'suspira', IO, 'triste'], [520, 'murcha', IO], [620, 'murcha2', IO], [520, 'murcha', IO], [420, 'olha', IO, 'baixo'], [360, 'nuca', MOLA, 'sorriso'], [200, 'nuca2', IO], [200, 'nuca', IO], [220, 'nuca2', IO], [340, 'acenaA', MOLA]], laco: [[210, 'acenaB', IO], [210, 'acenaA', IO], [210, 'acenaB', IO], [210, 'acenaA', IO], [420, 'parado', IO], [1300, 'respira', IO], [1300, 'parado', IO], [360, 'acenaA', MOLA]] },
  tombo: { rosto: 'ops', antes: [[260, 'tonto', IO], [240, 'recua', IO], [330, 'caiT', ENT, 'triste', 'poeira'], [130, 'caiT2', SAI], [150, 'deitado', ENT], [900, 'deitado', IO], [380, 'deitado2', MOLA, 'sorriso']], laco: [[1400, 'deitado2', IO], [500, 'deitado', IO], [900, 'deitado', IO], [380, 'deitado2', MOLA]] },
  drama: { rosto: 'ops', antes: [[380, 'suspira', IO, 'triste'], [300, 'joelho', ENT, 0, 'poeira'], [900, 'joelho', IO], [460, 'joelho2', IO], [760, 'joelho2', IO, 'baixo'], [420, 'joelho3', IO, 'sorriso']], laco: [[1500, 'joelho2', IO], [1500, 'joelho3', IO]] },
  recebe: { rosto: 'sorriso', antes: [[300, 'curva1', IO, 'calmo'], [420, 'reza2', IO]], laco: [[700, 'reza2', IO], [700, 'reza2', IO]] },
  empate: { rosto: 'ops', antes: [[320, 'ombros', MOLA], [850, 'ombros2', IO], [300, 'olha', IO, 'sorriso'], [260, 'puxa', IO], [200, 'soco', MOLA, 'feliz', 'toque'], [720, 'soco', IO], [380, 'parado', IO, 'sorriso']], laco: [[1500, 'respira', IO], [1500, 'parado', IO]] },
}
/** Movimentos das reações. Começam e terminam na pose em que o personagem estava. */
const x2 = (n, ...L) => Array.from({ length: n }, () => L).flat()
const GESTOS = {
  oi: { rosto: 'sorriso', L: [[260, 'acenaA', MOLA], ...x2(3, [150, 'acenaB', IO], [150, 'acenaA', IO])] },
  vem: { rosto: 'forca', L: [[220, 'chama', MOLA], ...x2(3, [170, 'chama2', IO], [170, 'chama', IO])] },
  risada: { rosto: 'feliz', frente: true, L: [[180, 'ri1', IO], ...x2(5, [120, 'ri2', IO], [120, 'ri1', IO])] },
  uau: { rosto: 'uau', L: [[170, 'uau1', SAI], [160, 'uau2', ENT], [800, 'uau2', IO]] },
  palmas: { rosto: 'feliz', frente: true, L: [[200, 'palmaB', IO], ...x2(5, [100, 'palmaA', ENT], [130, 'palmaB', SAI])] },
  respeito: { rosto: 'calmo', frente: true, L: [[260, 'reza', IO], [380, 'reza2', IO], [560, 'reza2', IO], [340, 'reza', IO]] },
  medo: { rosto: 'medo', frente: true, L: [[180, 'treme1', IO], ...x2(8, [60, 'treme2', 'linear'], [60, 'treme1', 'linear'])] },
  ginga: { rosto: 'feliz', L: x2(2, [170, 'dancaM', SAI], [200, 'dancaA', IO], [170, 'dancaM', SAI], [200, 'dancaB', IO]) },
}
/** Fita no pescoço e medalha no peito. svg é um desenho de 100 por 100. */
const pendura = svg => `<path d="M108 163L130 206L152 163" fill="none" stroke="#1B1D3A" stroke-width="11" stroke-linejoin="round"/><path d="M108 163L130 206L152 163" fill="none" stroke="#FF7A5C" stroke-width="8" stroke-linejoin="round"/>${svg.replace(/<svg [^>]*>/, '<svg viewBox="0 0 100 100" x="104" y="197" width="52" height="52">')}`
const VENCE = new Set(Object.keys(VITORIAS))
const TR = {
  gira: p => `rotate(${p.g || 0}deg)`,
  raiz: p => `translate(${p.r[0]}px,${p.r[1]}px) rotate(${p.r[2]}deg) scale(${p.r[3]},${p.r[4]})`, corpo: p => `rotate(${p.t}deg)`, corpo2: p => `rotate(${p.t}deg)`,
  cabeca: p => `translateY(${p.h[1]}px) rotate(${p.h[0]}deg)`, cabTras: p => `translateY(${p.h[1]}px) rotate(${p.h[0]}deg)`,
  bE: p => `rotate(${p.E[0]}deg)`, aE: p => `rotate(${p.E[1]}deg)`, bF: p => `rotate(${p.E[0]}deg)`, aF: p => `rotate(${p.E[1]}deg)`, bD: p => `rotate(${p.D[0]}deg)`, aD: p => `rotate(${p.D[1]}deg)`,
  pE: p => `rotate(${p.pE[0]}deg)`, jE: p => `rotate(${p.pE[1]}deg)`, pD: p => `rotate(${p.pD[0]}deg)`, jD: p => `rotate(${p.pD[1]}deg)`,
  sombra: p => { const k = p.r[2] < -60 ? 1.5 : Math.max(.45, 1 + p.r[1] / 300); return `translateX(${p.r[2] < -60 ? p.r[0] - 100 : p.r[0]}px) scale(${k * p.r[3]},${k})` },
}
const REPOUSO = { aceno: 'sorriso', tombo: 'sorriso', drama: 'sorriso', empate: 'sorriso', salto: 'foco', corrida: 'foco', giro: 'foco', raio: 'foco' }
class Duelista {
  constructor(el, vis, o = {}) { this.el = el; this.o = o; this.veste(vis) }
  veste(vis) { this.vis = limpo({ ...this.vis, ...vis }); const c = this.cena; this.solta(); this.el.innerHTML = desenha(this.vis, this.o); this.svg = this.el.firstElementChild; this.p = {}; this.svg.querySelectorAll('[data-p]').forEach(e => { this.p[e.dataset.p] = e }); if (this.med) this.medalha(this.med); this.toca(c || 'parado', true) }
  /** Pendura uma medalha, que passa a acompanhar o corpo. */
  medalha(svg) { this.med = svg; this.p.medalha.innerHTML = pendura(svg); this.p.medalha.style.opacity = 1 }
  /** Ergue uma peça de xadrez, emendando no fim da entrada. qual: 'wn', 'bq'… */
  ergue(qual) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', 'translate(166 254) rotate(154)'); g.innerHTML = `<g class="pecaM"><use href="#${qual}" width="40" height="40" transform="translate(-38 -72) scale(1.9)"/></g>`; this.p.aD.append(g)
    return this.roda({ inicio: { giro: 'curva1', raio: 'cruza' }[this.vis.ent] || 'guarda', rosto: 'foco', antes: [[300, 'mostra', MOLA, 'forca'], [420, 'mostra', IO, 'sorriso']], laco: [[520, 'mostra2', IO], [520, 'mostra', IO]] }, 'mostra')
  }
  solta() { clearInterval(this.pisca); (this.t || []).forEach(clearTimeout); (this.an || []).forEach(a => a.cancel()); this.t = []; this.an = [] }
  rosto(k) { this.svg.querySelectorAll('[data-f]').forEach(e => { e.style.display = e.dataset.f === k ? '' : 'none' }) }
  /** Toca uma cena. direto: pula para o trecho que se repete. */
  toca(nome, direto) {
    const v = this.vis; nome = { vitoria: v.vit, derrota: v.der, entrada: v.ent }[nome] || nome; this.base = nome
    return this.roda(CENAS[nome], nome, direto)
  }
  /** Uma reação por cima da cena atual: faz o gesto e volta para o que estava fazendo. */
  reage(nome) {
    const g = GESTOS[nome], base = this.base || 'parado', B = CENAS[base], volta = B.laco.at(-1)[1]; if (!g) return 0
    return this.roda({ inicio: volta, rosto: g.rosto, frente: g.frente, antes: [...g.L, [280, volta, IO, REPOUSO[base] || (VENCE.has(base) ? 'feliz' : 'calmo')]], laco: B.laco, frenteFim: B.frente }, base)
  }
  roda(c, nome, direto) {
    const vence = VENCE.has(nome), tinha = this.p.coroa.style.opacity === '1'; this.solta(); this.p.coroa.style.opacity = vence && tinha ? 1 : 0; this.cena = nome
    const A = direto ? [] : c.antes || [], quieto = document.documentElement.dataset.anim === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches, frente = f => { for (const [k, on] of [['bE', !f], ['bF', f]]) this.p[k].style.display = on ? '' : 'none' }
    frente(!!c.frente && !direto && !quieto)
    const p0 = P[direto ? c.laco.at(-1)[1] : c.inicio || 'parado'], fim = A.length ? P[A.at(-1)[1]] : p0, soma = L => L.reduce((s, x) => s + x[0], 0), dA = soma(A), dL = soma(c.laco)
    this.rosto(direto || quieto ? vence ? 'feliz' : REPOUSO[nome] || 'calmo' : c.rosto || 'calmo')
    if (quieto) { for (const k in TR) if (this.p[k]) this.p[k].style.transform = TR[k](P[c.laco.at(-1)[1]]); this.p.coroa.style.opacity = vence && !this.semCoroa ? 1 : 0; return 0 }
    if (c.frente && !direto) this.t.push(setTimeout(() => frente(!!c.frenteFim), dA - 140))
    const quadros = (L, ini, f, dur) => { let t = 0; const K = [{ offset: 0, transform: f(ini), easing: L[0][2] }]; L.forEach(([ms, q], i) => { t += ms; K.push({ offset: Math.min(1, t / dur), transform: f(P[q]), easing: L[i + 1]?.[2] || 'linear' }) }); return K }
    const move = (e, f, atraso = 0) => { if (A.length) this.an.push(e.animate(quadros(A, p0, f, dA), { duration: dA, delay: atraso, fill: 'both' })); this.an.push(e.animate(quadros(c.laco, fim, f, dL), { duration: dL, delay: dA + atraso, iterations: Infinity, fill: A.length ? 'forwards' : 'both' })) }
    for (const k in TR) if (this.p[k]) move(this.p[k], TR[k], k === 'cabTras' ? 45 : 0)
    // Cabelo e capa chegam um pouco depois do corpo: é o que dá peso ao movimento.
    move(this.p.cabFrente, p => `rotate(${-p.h[0] * .22}deg) scale(1,${1 + (1 - p.r[4]) * -.5 + Math.min(.08, -p.r[1] / 1800)})`, 70)
    if (this.p.capa) move(this.p.capa, p => `rotate(${-p.t * 1.1 - p.r[2]}deg) skewX(${p.t * .9 - p.r[0] * .5}deg) scale(${1 + Math.max(0, -p.r[1]) / 420},${1 - Math.max(0, -p.r[1]) / 520})`, 110)
    if (this.p.saia) move(this.p.saia, p => `skewX(${(p.pE[0] + p.pD[0]) * -.35 - p.t * .5}deg) scale(${1 + (p.pE[0] - p.pD[0] - 6) / 260 + Math.max(0, -p.r[1]) / 900},${1 - Math.max(0, -p.r[1]) / 700})`, 60)
    let t = 0; for (const [ms, , , f, ev] of A) { t += ms; const q = t; if (f) this.t.push(setTimeout(() => this.rosto(f), Math.max(0, q - ms * .5))); if (ev === 'coroa') this.t.push(setTimeout(() => this.coroa(), dA + 60)); else if (ev) this.t.push(setTimeout(() => this.el.dispatchEvent(new CustomEvent(ev, { bubbles: true })), q)) }
    if (direto && vence && !this.semCoroa) this.p.coroa.style.opacity = 1
    this.pisca = setInterval(() => !this.el.isConnected ? this.solta() : this.svg.querySelectorAll('.olhos').forEach(e => { e.style.transformOrigin = '133px 104px'; e.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }], { duration: 150, easing: 'ease-in-out' }) }), 3100 + Math.random() * 1700)
    return dA
  }
  coroa() { if (this.semCoroa) return; const e = this.p.coroa; e.style.opacity = 1; this.an.push(e.animate([{ transform: 'translateY(-150px) rotate(-26deg)', opacity: 0, easing: ENT }, { transform: 'translateY(5px) scale(1.08,.86)', opacity: 1, offset: .5, easing: SAI }, { transform: 'translateY(-13px) rotate(5deg)', offset: .72, easing: ENT }, { transform: 'none', opacity: 1 }], { duration: 620 })) }
}

// ---------- código curto do visual, para a nuvem ----------
const ORDEM = ['pele', 'cab', 'corCab', 'roupa', 'corRoupa', 'estampa', 'calca', 'acess', 'corAc', 'barba', 'olho', 'detalhe', 'ent', 'vit', 'der']
const paraCodigo = v => { const o = limpo(v); return ORDEM.map(k => o[k]).join('.') }
// Na nuvem, o cenário e a cor dele vêm depois das peças do visual. Versões antigas do app ignoram essa parte.
const deCodigo = c => { const L = String(c || '').split('.'); const [cen, tom] = L.slice(ORDEM.length); return { ...limpo(Object.fromEntries(L.slice(0, ORDEM.length).map((x, i) => [ORDEM[i], /^\d+$/.test(x) ? +x : x]))), ...(cen ? { cen, tom } : {}) } }
/** Visual de quem ainda não montou o seu: sempre o mesmo para o mesmo nome, só com peças gratuitas. */
const deNome = nome => { let h = 2166136261; for (const c of String(nome)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const n = q => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; return h % q }, C = Object.keys(CABELOS).filter(k => k !== 'careca' && k !== 'lenco'); return limpo({ pele: n(PELES.length), cab: C[n(C.length)], corCab: n(5), roupa: ['moletom', 'camiseta', 'flanela'][n(3)], corRoupa: n(10), estampa: Object.keys(ESTAMPAS)[n(8)], calca: n(5), acess: n(4) ? 'nada' : 'oculos', corAc: 11 }) }
/** Mesmo visual em 15 letras, para caber em um link. Por isso as listas do topo só crescem no fim. */
const NOMES = { cab: CABELOS, roupa: ROUPAS, estampa: ESTAMPAS, acess: ACESSORIOS, barba: BARBAS, detalhe: DETALHES, ent: ENTRADAS, vit: VITORIAS, der: DERROTAS }
const paraCurto = v => { const o = limpo(v); return ORDEM.map(k => (NOMES[k] ? Object.keys(NOMES[k]).indexOf(o[k]) : o[k]).toString(36)).join('') }
const deCurto = s => limpo(Object.fromEntries([...String(s || '')].slice(0, ORDEM.length).map((c, i) => { const k = ORDEM[i], n = parseInt(c, 36); return [k, NOMES[k] ? Object.keys(NOMES[k])[n] : n] })))
/** Desenho parado em uma pose, como texto SVG, para imagens. */
const foto = (vis, pose, { espelho, coroa, rosto = 'calmo', sombra, medalha } = {}) => {
  const e = document.createElement('div'); e.innerHTML = desenha(vis, { espelho }); const s = e.firstElementChild
  s.querySelectorAll('[data-p]').forEach(g => { const k = g.dataset.p; if (TR[k]) g.style.transform = TR[k](P[pose]); if (k === 'coroa') g.style.opacity = coroa ? 1 : 0; if (k === 'sombra' && sombra === false) g.remove() })
  if (medalha) { const m = s.querySelector('[data-p=medalha]'); m.innerHTML = pendura(medalha); m.style.opacity = 1 }
  s.querySelectorAll('[data-f]').forEach(g => { g.style.display = g.dataset.f === rosto ? '' : 'none' })
  s.setAttribute('viewBox', '-70 -80 400 400'); s.setAttribute('width', 1000); s.setAttribute('height', 1000)
  return new XMLSerializer().serializeToString(s)
}
export { paraCurto, deCurto, foto, PELES, CORES_CABELO, CORES_ROUPA, CORES_CALCA, CORES_OLHO, CABELOS, ROUPAS, ESTAMPAS, ACESSORIOS, BARBAS, DETALHES, ENTRADAS, VITORIAS, DERROTAS, REACOES, COM_ESTAMPA, COM_CALCA, PADRAO, desenha, Duelista, paraCodigo, deCodigo, deNome }
