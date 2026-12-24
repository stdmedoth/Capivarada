// Aulas que faltavam, por área. Chave: curso:unidade:lição.
// Em cada arquivo, "## curso:u:l" abre a lição e "# Título" abre uma seção; "# Título @0" diz em que posição ela entra, e "# +0" completa a seção original de número 0.
import { FINAIS } from './finais.js'
import { COMPLETA } from './completa.js'
import { PASSO } from './passo.js'
export const MAIS = {}
for (const T of [FINAIS, COMPLETA, PASSO]) for (const L of T.split(/^## /m).slice(1)) {
  const i = L.indexOf('\n'), k = L.slice(0, i).trim()
  MAIS[k] = (MAIS[k] || []).concat(L.slice(i + 1).split(/^# /m).slice(1).map(s => { const j = s.indexOf('\n'), [, t, at] = /^(.*?)(?: @(\d+))?$/.exec(s.slice(0, j).trim()); return [t, s.slice(j + 1).trim().replace(/!\[\]\((.+?)\)/g, '<img src="$1">'), at == null ? null : +at] }))
}
