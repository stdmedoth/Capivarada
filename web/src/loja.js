// Meu duelista: montar o personagem, comprar peças com moedas e escolher os movimentos.
import { fundo, cenaDe, cenaAgora } from './cenario.js'
import { cfg, setCfg } from './store.js'
import { esc } from './render.js'
import * as Dq from './duelista.js'
import { moedinha } from './moedas.js'
import { som } from './som.js'
import { confetti } from './fx.js'
import * as P from './pontos.js'

/** O que custa moedas. O que não está aqui é de todo mundo: ninguém paga para se parecer consigo mesmo. */
const PRECO = {
  roupa: { regata: 80, college: 120, jaleco: 120, terno: 180, quimono: 180, duelista: 300, astronauta: 400, armadura: 450, mago: 500 },
  acess: { faixa: 50, laco: 50, fone: 100, escuros: 100, tapa: 120 },
  ent: { giro: 120, raio: 250 }, vit: { reverencia: 100, danca: 180, mortal: 350 }, der: { tombo: 100, drama: 150 }, rea: { medo: 60, ginga: 120 },
}
const LISTA = { roupa: Dq.ROUPAS, acess: Dq.ACESSORIOS, ent: Dq.ENTRADAS, vit: Dq.VITORIAS, der: Dq.DERROTAS, rea: Object.fromEntries(Object.entries(Dq.REACOES).map(([k, r]) => [k, r[0]])) }
const chave = (k, v) => `lj:${k}:${v}`
export const tenho = (k, v) => !PRECO[k]?.[v] || chave(k, v) in P.livro()
export const meuVisual = () => ({ ...(cfg.duelista ? Dq.deCodigo(cfg.duelista) : Dq.deNome(cfg.social?.apelido || cfg.profile?.name || cfg.dev || 'capi')), cen: cenaAgora(), tom: cfg.tom || 'dia', eu: true })
/** Rosto redondo, para listas e placares. */
export const cara = (v, cls = '') => `<span class="avatar rosto ${cls}" ${v.eu ? 'data-eu' : ''}>${cenaDe(v)}${Dq.desenha(v, { busto: true })}</span>`

export function loja(U) {
  const { V, A, after, btnIc, go, back, draw, top, toast } = U
  const ABAS = [['roupa', 'Roupa'], ['cabelo', 'Cabelo'], ['corpo', 'Rosto'], ['acess', 'Acessórios'], ['mov', 'Movimentos']]
  let D = null
  /** Manda o visual para a nuvem quando muda, para o rival ver. */
  let subindo = false
  U.sobeBoneco = async () => { const m = meuVisual(), c = `${Dq.paraCodigo(m)}.${m.cen}.${m.tom}`; if (subindo || !U.liberado() || !cfg.social?.apelido || cfg.bonUp === cfg.social.apelido + c) return; subindo = true; try { await U.cloudCall('POST', 'rpc/salvar_boneco', { novo: c }); setCfg({ bonUp: cfg.social.apelido + c }, true) } catch { /* tenta de novo na próxima vez */ } subindo = false }
  const cor = (k, L, v) => `<div class="fichas cores">${L.map((c, i) => `<button class="cor" style="--c:${c}" data-a="ljPoe" data-v="${k}|${i}" aria-pressed="${v[k] === i}" aria-label="Cor ${i + 1}"></button>`).join('')}</div>`
  const nomes = (k, O, v) => `<div class="fichas curtas">${Object.entries(O).map(([i, t]) => `<button data-a="ljPoe" data-v="${k}|${i}" aria-pressed="${v[k] === i}" style="--c:#FFC445">${esc(t)}${etiqueta(k, i)}</button>`).join('')}</div>`
  const etiqueta = (k, i) => tenho(k, i) ? '' : `<em class="preco">${moedinha}${PRECO[k][i]}</em>`
  const corte = (s, box) => s.replace('viewBox="0 0 260 320"', `viewBox="${box}"`)
  const pecas = (k, O, v, f) => `<div class="pecas">${Object.entries(O).map(([i, t]) => `<button data-a="ljPoe" data-v="${k}|${i}" aria-pressed="${v[k] === i}">${f(i)}<b>${esc(t)}</b>${etiqueta(k, i)}</button>`).join('')}</div>`
  const bloco = (t, h) => `<div class="fld"><span>${t}</span>${h}</div>`
  V.loja = v => {
    const x = v.x ??= meuVisual(), aba = v.aba || 'roupa', falta = v.quer
    const corpo = {
      roupa: () => pecas('roupa', Dq.ROUPAS, x, i => corte(Dq.desenha({ ...x, roupa: i, acess: 'nada', cab: 'careca' }), '56 157 148 155')) + bloco('Cor da roupa', cor('corRoupa', Dq.CORES_ROUPA, x)) + (Dq.COM_ESTAMPA.includes(x.roupa) ? bloco('Estampa', nomes('estampa', Dq.ESTAMPAS, x)) : '') + (Dq.COM_CALCA.includes(x.roupa) ? bloco('Calça', cor('calca', Dq.CORES_CALCA, x)) : ''),
      cabelo: () => pecas('cab', Dq.CABELOS, x, i => Dq.desenha({ ...x, cab: i, acess: 'nada' }, { busto: true })) + bloco(x.cab === 'lenco' ? 'Cor do lenço' : 'Cor do cabelo', cor('corCab', Dq.CORES_CABELO, x)),
      corpo: () => bloco('Pele', cor('pele', Dq.PELES, x)) + bloco('Cor dos olhos', cor('olho', Dq.CORES_OLHO, x)) + bloco('Detalhe', nomes('detalhe', Dq.DETALHES, x)) + bloco('Barba', nomes('barba', Dq.BARBAS, x)),
      acess: () => pecas('acess', Dq.ACESSORIOS, x, i => Dq.desenha({ ...x, acess: i }, { busto: true })) + (x.acess === 'nada' ? '' : bloco('Cor', cor('corAc', Dq.CORES_ROUPA, x))),
      mov: () => bloco('Entrada no duelo', nomes('ent', Dq.ENTRADAS, x)) + bloco('Quando você ganha', nomes('vit', Dq.VITORIAS, x)) + bloco('Quando você perde', nomes('der', Dq.DERROTAS, x)) + bloco('Reações, para usar no início e no fim do duelo', nomes('rea', LISTA.rea, {})),
    }[aba]()
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Meu duelista</h2>${U.cofreTag()}</div><div class="vestiario">${fundo()}<div class="dq" id="ljD"></div></div><div class="scroll">${U.seg('ljAba', ABAS, aba)}</div><main class="form">${corpo}</main>${falta ? `<div class="dock flat"><button class="cta wide" data-a="ljCompra" ${P.moedas() < PRECO[falta[0]][falta[1]] ? 'disabled' : ''}>${P.moedas() < PRECO[falta[0]][falta[1]] ? `Faltam ${PRECO[falta[0]][falta[1]] - P.moedas()} moedas para ${esc(LISTA[falta[0]][falta[1]])}` : `Comprar ${esc(LISTA[falta[0]][falta[1]])} por ${PRECO[falta[0]][falta[1]]}`}</button></div>` : ''}`
  }
  after.loja = v => { const s = document.querySelector('#ljD'); if (!v.D) { v.D = new Dq.Duelista(document.createElement('div'), v.x); v.D.toca('parado') } D = v.D; s.append(D.el); document.querySelector('.v-loja .seg [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); if (!D.an.length) D.toca(D.base || 'parado', true) }
  const toca = (k, i) => { if (k === 'rea') { D.toca('parado', true); D.reage(i); return balao(D.el.closest('.vestiario'), i) } D.toca({ ent: 'entrada', vit: 'vitoria', der: 'derrota' }[k]) }
  /** Balão com a figura da reação, ao lado da cabeça. */
  const balao = U.balao = (onde, k) => { if (!onde || !Dq.REACOES[k]) return; onde.querySelectorAll('.balaoR').forEach(e => e.remove()); const b = document.createElement('span'); b.className = 'balaoR'; b.innerHTML = U.figura(Dq.REACOES[k][1]); onde.append(b); setTimeout(() => b.remove(), 1900) }
  const guarda = x => { setCfg({ duelista: Dq.paraCodigo(x) }); clearTimeout(guarda.t); guarda.t = setTimeout(U.sobeBoneco, 1500) }
  /** Volta às peças que a pessoa tem, mantendo o resto do que ela escolheu. */
  const soMinhas = x => { const m = meuVisual(), o = { ...x }; for (const k of ['roupa', 'acess', 'ent', 'vit', 'der']) if (!tenho(k, o[k])) o[k] = m[k]; return o }
  /** Montagem rápida, só com o que é de graça, para a primeira abertura. */
  const linha = (k, O, x, f) => `<div class="escV">${Object.entries(O).filter(([i]) => tenho(k, i)).map(([i, t]) => `<button data-a="duRapido" data-v="${k}|${i}" aria-pressed="${x[k] === i}"><i class="miniD">${f(i)}</i><small>${esc(t)}</small></button>`).join('')}</div>`, cores = (k, L, x) => cor(k, L, x).replaceAll('data-a="ljPoe"', 'data-a="duRapido"')
  U.escolhas.duelista = () => { const x = meuVisual(); return `<button class="soft wide" data-a="duSorteia">Sortear um visual</button>${bloco('Cabelo', linha('cab', Dq.CABELOS, x, i => Dq.desenha({ ...x, cab: i, acess: 'nada' }, { busto: true })))}${bloco('Cor do cabelo', cores('corCab', Dq.CORES_CABELO, x))}${bloco('Pele', cores('pele', Dq.PELES, x))}${bloco('Roupa', linha('roupa', Dq.ROUPAS, x, i => corte(Dq.desenha({ ...x, roupa: i, acess: 'nada', cab: 'careca' }), '56 157 148 155')))}${bloco('Cor da roupa', cores('corRoupa', Dq.CORES_ROUPA, x))}<p class="tip">No perfil há mais: rosto, acessórios e movimentos.</p>` }
  const refaz = () => { U.duVeste(); const e = document.querySelector('#visE'); if (!e) return; const r = [...e.querySelectorAll('.escV')].map(q => q.scrollLeft); e.innerHTML = U.escolhas.duelista(); e.querySelectorAll('.escV').forEach((q, i) => { q.scrollLeft = r[i] || 0 }) }
  Object.assign(A, {
    duRapido: s => { const [k, i] = s.split('|'); guarda({ ...meuVisual(), [k]: /^\d+$/.test(i) ? +i : i }); refaz() },
    duSorteia: () => { guarda({ ...Dq.deNome('s' + Math.random()), ent: meuVisual().ent, vit: meuVisual().vit, der: meuVisual().der }); refaz(); som('cutuca', 7) },
    loja: () => go('loja'), ljAba: a => { const v = top(); v.aba = a; draw(true) },
    ljPoe: s => {
      const v = top(), [k, i] = s.split('|'), n = /^\d+$/.test(i) ? +i : i, pago = !tenho(k, n); v.quer = pago ? [k, n] : v.quer && v.quer[0] !== k ? v.quer : null
      if (k !== 'rea') { v.x = { ...soMinhas(v.x), ...(v.quer && v.quer[0] !== k && v.quer[0] !== 'rea' ? { [v.quer[0]]: v.quer[1] } : {}), [k]: n }; D.veste(v.x); guarda(soMinhas(v.x)) }
      const y = scrollY; draw(); scrollTo(0, y); if (['ent', 'vit', 'der', 'rea'].includes(k)) toca(k, n)
    },
    ljCompra: () => { const v = top(), [k, i] = v.quer, n = PRECO[k][i]; if (!P.moeda(chave(k, i), -n)) return toast('Faltam moedas.', true); v.quer = null; if (k !== 'rea') guarda(v.x); som('medalha', 2); confetti(); toast(`${LISTA[k][i]} é seu`); draw(); if (['ent', 'vit', 'der', 'rea'].includes(k)) toca(k, i); else { D.toca('vitoria'); setTimeout(() => D && top().s === 'loja' && D.toca('parado', true), 3200) } },
  })
  void back
}
