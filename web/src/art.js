// Ilustrações originais, em traço, na cor da tinta do app.
const f = (d, x = '') => `<path d="${d}" ${x}/>`, W = 'fill="#fff" fill-opacity=".55"', K = 'fill="#171B3D"'
export const ART = {
  pawn: f('M26 86h44M31 86c0-9 9-13 11-29h12c2 16 11 20 11 29z', W) + f('M37 57h22') + `<circle cx="48" cy="33" r="14" ${W}/>` + f('M40 29a9 9 0 016-6') + f('M10 86h8v-8h-8zM78 86h8v-8h-8zM18 78h8M70 78h8', 'stroke-opacity=".45"'),
  cavalo: f('M26 86h46c2-16-1-25-6-33 8-6 8-22-2-33-6-6-13-9-20-9l-3-7-7 11c-9 5-15 15-17 26l-5 9c-1 4 3 8 7 7l12-6c4 3 9 3 13 0-2 14-16 16-18 35z', W) + f('M46 28h.1', 'stroke-width="6"') + f('M20 86h58'),
  rei: f('M48 6v16M40 13h16') + f('M48 24c8 0 12 6 10 12 14-8 30 0 28 14-1 9-9 16-16 24H26c-7-8-15-15-16-24-2-14 14-22 28-14-2-6 2-12 10-12z', W) + f('M26 74h44v12H26zM48 40v32'),
  torre: f('M24 86h48M28 86l4-44h32l4 44zM26 14v22h44V14h-10v9h-7v-9H43v9h-7v-9z', W) + f('M34 62h28'),
  alvo: `<circle cx="46" cy="50" r="36" ${W}/><circle cx="46" cy="50" r="22"/><circle cx="46" cy="50" r="8" ${K}/>` + f('M46 50L80 16M72 10v14h14'),
  olho: `<path d="M10 50C24 26 72 26 86 50 72 74 24 74 10 50z" ${W}/><circle cx="48" cy="50" r="11" ${W}/>` + f('M20 80L76 20'),
  relogio: `<circle cx="48" cy="54" r="34" ${W}/>` + f('M48 54V32M48 54l14 9M40 8h16M48 8v12M76 24l6-6'),
  book: f('M48 22C36 12 20 12 8 16v62c12-4 28-4 40 6 12-10 28-10 40-6V16c-12-4-28-4-40 6z', W) + f('M48 22v62M18 30c8-2 14-1 20 2M18 44c8-2 14-1 20 2M58 32c6-3 12-4 20-2M58 46c6-3 12-4 20-2'),
  spark: f('M48 6c4 26 14 36 40 42-26 6-36 16-40 42-4-26-14-36-40-42C34 42 44 32 48 6z', W) + f('M78 8v14M71 15h14M16 74v12M10 80h12'),
  vida: '<path d="M48 83C21 63 10 50 10 34c0-22 28-28 38-7 10-21 38-15 38 7 0 16-11 29-38 49z" style="fill:#FF7A5C"/>',
  heart: f('M48 84C20 64 8 50 8 34c0-24 30-28 40-8 10-20 40-16 40 8 0 16-12 30-40 50z', W) + f('M8 46h22l7-14 12 28 8-14h31'),
  gear: `<circle cx="48" cy="48" r="26" ${W}/><circle cx="48" cy="48" r="10"/>` + f('M48 8v14M48 74v14M8 48h14M74 48h14M20 20l10 10M66 66l10 10M76 20L66 30M30 66L20 76', 'stroke-width="8"'),
}
const RIB = '<path d="M30 6h14l8 22H38zM66 6H52l-8 22h14z" fill="#8FA4FF"/>'
/** Medalha da seção: 0 vazia, 1 prata, 2 ouro. */
export const medalArt = (level, cls = '') => `<svg class="art medalha ${cls}" viewBox="0 0 96 96" aria-hidden="true">${level ? RIB : '<path d="M30 6h14l8 22H38zM66 6H52l-8 22h14z" stroke-opacity=".35"/>'}<circle cx="48" cy="58" r="30" ${level ? `fill="${level > 1 ? '#FFC445' : '#D5DCE8'}"` : 'stroke-dasharray="5 7" stroke-opacity=".5"'}/>${level ? '<circle cx="48" cy="58" r="22" fill="#fff" fill-opacity=".35" stroke-width="2"/><path d="M48 43l4.700 9.800 10.700 1.400-7.800 7.400 1.900 10.600L48 67l-9.500 5.200 1.900-10.600-7.800-7.400 10.700-1.400z" fill="#171B3D" stroke="none"/>' : ''}</svg>`
export const art = (k, cls = '') => `<svg class="art ${cls}" viewBox="0 0 96 96" aria-hidden="true">${ART[k] || ART.book}</svg>`

const svg = (w, h, body) => `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" fill="none" stroke="COR" stroke-width="1.2">${body}</svg>`)}')`
export const TEX = {
  liso: ['Liso', null],
  grade: ['Milimetrado', svg(40, 40, '<path d="M0 .5h40M.5 0v40"/><path d="M0 10h40M0 20h40M0 30h40M10 0v40M20 0v40M30 0v40" stroke-opacity=".4"/>')],
  pontos: ['Pontos', svg(18, 18, '<circle cx="3" cy="3" r="1.500" fill="COR" stroke="none"/>')],
  ondas: ['Ondas', svg(48, 20, '<path d="M0 10c12-12 12 12 24 0s12 12 24 0"/>')],
  topo: ['Relevo', svg(120, 120, '<path d="M0 30c30-20 50 20 80 0s30-10 40 0M0 90c30-20 50 20 80 0s30-10 40 0M60 45c18-8 36 4 30 18s-34 18-46 6 0-18 16-24zM62 53c10-4 20 2 17 9s-18 9-25 3 0-9 8-12z"/>')],
  hexa: ['Hexágonos', svg(56, 97, '<path d="M28 1l27 16v32L28 65 1 49V17zM28 65v32M1 49v0M55 49v0"/>')],
}
export const texture = (k, dark) => { const t = TEX[k]?.[1]; return t ? t.replaceAll('COR', encodeURIComponent(dark ? 'rgba(238,241,255,.10)' : 'rgba(23,27,61,.13)')) : 'none' }
