// Depois de "Enfrente a lenda": a sua partida e a do campeão no mesmo tabuleiro, lance a lance, com o que o computador acha de cada uma.
import { esc } from '../render.js'
import { Board, Chess } from '../board.js'
import { evaluate } from '../engine.js'
import { chance, TIPO } from '../analise.js'
import { explica } from '../explica.js'
import { NOTAS } from './lendas-notas.js'

const uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }), RUIM = ['impreciso', 'erro', 'capivarada'], SELO = { melhor: '★', bom: '✓', impreciso: '?!', erro: '?', capivarada: '??' }
/** Uma linha: posições, lances e, quando já se sabe, a avaliação de cada posição (W: chance das brancas; b: o melhor lance). */
const linha = (fen, sans) => { const c = new Chess(fen), F = [fen], M = []; for (const s of sans) { try { M.push(c.move(s)) } catch { break } F.push(c.fen()) } return { F, M, S: M.map(m => m.san), W: [], e: [], b: [] } }
const nota = (L, k, cp, mate, b) => { L.W[k] = chance(cp ?? 0, mate); L.e[k] = mate != null ? 'm' + mate : cp ?? 0; L.b[k] = b || '' }
const fim = (L, k) => { const c = new Chess(L.F[k]); if (!c.isGameOver()) return false; const w = c.turn() === 'w'; nota(L, k, 0, c.isCheckmate() ? w ? -1 : 1 : null); return true }
/** Julgamento do lance que leva da posição k à k + 1. Nulo enquanto o computador não chegou lá. */
const tipo = (L, k) => { if (L.W[k] == null || L.W[k + 1] == null) return null; const w = L.M[k].color === 'w', d = (L.W[k] - L.W[k + 1]) * (w ? 1 : -1); return L.M[k].lan === L.b[k] || d < .8 ? 'melhor' : d >= 15 ? 'capivarada' : d >= 10 ? 'erro' : d >= 5 ? 'impreciso' : 'bom' }

export function revista(U) {
  const { A, $, ic, top, pl } = U
  const PASSOS = [['ini', 'Início', 'M7 5v14M18 6l-7 6 7 6'], ['ant', 'Lance anterior', 'M15 5l-7 7 7 7'], ['pro', 'Próximo lance', 'M9 5l7 7-7 7'], ['fim', 'Último lance', 'M17 5v14M6 6l7 6-7 6']]
  const monta = (v, x) => {
    const r = v.res; if (r.rv) return r.rv
    const dele = linha(x.fen, x.moves), eu = linha(x.fen, r.sans), N = NOTAS[v.i]
    dele.F.forEach((_, k) => { if (!fim(dele, k)) { const e = N.e[k]; nota(dele, k, typeof e === 'number' ? e : null, typeof e === 'string' ? +e.slice(1) : null, N.b[k]) } })
    let s = 0; while (s < eu.S.length && eu.S[s] === dele.S[s]) s++ // s: o primeiro lance diferente
    for (let k = 0; k <= s && k < eu.F.length; k++) for (const q of ['W', 'e', 'b']) eu[q][k] = dele[q][k]
    const abre = eu.S.length ? Math.min(s + 1, eu.S.length) : 0
    return r.rv = { eu, dele, s, qual: eu.S.length ? 'eu' : 'dele', i: abre }
  }
  U.lendaRevista = (v, x, nome) => { const R = monta(v, x); return `<div class="seg" role="group" id="lvq">${[['eu', 'Sua partida'], ['dele', `Partida de ${nome}`]].map(([k, l]) => `<button data-a="lvQual" data-v="${k}" ${k === 'eu' && !R.eu.S.length ? 'disabled' : ''}>${esc(l)}</button>`).join('')}</div><div class="evalbar" id="lvb" role="img"><i></i><b></b></div><div id="lvd"></div>
    <div class="passos">${PASSOS.map(([k, l, d]) => `<button data-a="lvAnda" data-v="${k}" aria-label="${l}">${ic(`<path d="${d}"/>`, 22)}</button>`).join('')}</div><div id="lvx" class="expl" aria-live="polite"></div><p class="moves lnc nav" id="lvm"></p><p class="tip" id="lvr"></p>` }
  /** Lances que a pessoa tentou nesta posição e teve de voltar. */
  const tentou = (v, fen, san) => { const T = [...new Set((v.res.log || []).filter(l => l.fen === fen && l.move !== san).map(l => l.move))]; return T.length ? ` Antes você tentou <b>${esc(T.join(', '))}</b>, que estragava a posição.` : '' }
  const erros = (L, lado) => { const T = L.M.map((m, k) => m.color === lado ? tipo(L, k) : 0).filter(t => t !== 0); return { n: T.length, falta: T.some(t => !t), ruim: T.filter(t => RUIM.includes(t)).length } }
  const conta = (quem, L, lado) => { const { n, falta, ruim } = erros(L, lado); return falta ? '' : `${quem}: ${pl(n, 'lance', 'lances')}, ${ruim ? pl(ruim, 'tropeço', 'tropeços') : 'nenhum erro'}.` }
  /** desliza: a peça anda de uma casa à outra, como numa partida. */
  U.lendaMostra = (v, x, nome, desliza) => {
    const R = monta(v, x), L = R[R.qual], O = R[R.qual === 'eu' ? 'dele' : 'eu'], i = R.i = Math.max(0, Math.min(R.i, L.S.length)), k = i - 1, m = L.M[k], lado = x.side, t = m && tipo(L, k), meu = m?.color === lado, por = w => Math.round(lado === 'w' ? w : 100 - w)
    const el = document.createElement('div'); el.id = 'lvd'; $('#lvd').replaceWith(el)
    const b = new Board(el, { fen: L.F[i], flip: lado === 'b', active: false, last: m ? [m.from, m.to] : x.last })
    const racha = m && k === R.s && O.M[k], S = [], best = m && L.b[k] && L.b[k] !== m.lan ? (() => { try { return new Chess(L.F[k]).move(uci(L.b[k])) } catch { return null } })() : null
    if (racha) S.push([O.M[k].from, O.M[k].to, 'v']); const outro = best && t && t !== 'melhor', corrige = outro && (!racha || best.san !== O.S[k])
    if (corrige) S.push([best.from, best.to, 'ok'])
    if (S.length) { b.setas = S; b.draw() }
    if (desliza && m) b.desliza(m.from, m.to)
    const julga = R.qual === 'dele' || meu
    if (t && julga) el.querySelector(`[data-sq=${m.to}]`)?.insertAdjacentHTML('beforeend', `<span class="selo" style="background:${TIPO[t][1]}">${SELO[t]}</span>`)
    // O texto: o que o lance faz, o que o computador acha e, na separação, os dois lado a lado.
    const n0 = +x.fen.split(' ')[5] || 1, w0 = x.fen.split(' ')[1] === 'w', num = j => { const y = j + (w0 ? 0 : 1); return n0 + (y >> 1) + (y % 2 ? '…' : '.') }
    const quer = outro ? ` O computador ${t === 'bom' ? 'preferia, por pouco,' : 'prefere'} <b>${esc(best.san)}</b>.` : ''
    let h = ''
    if (!m) h = `<p class="fala">Aqui começa a decisão. ${R.eu.S.length ? 'Avance com as setas e troque de partida quando quiser: o tabuleiro fica no mesmo lance.' : `Avance com as setas e veja como ${esc(nome)} jogou.`}</p>`
    else {
      const ant = L.M[k - 1], faz = explica(L.F[k], m.san, ant || (x.last && { to: x.last[1] }))
      h = `<p class="fala"><b>${num(k)} ${esc(m.san)}${julga && t ? ': ' + TIPO[t][0].toLowerCase() : ''}.</b> ${esc(faz)}${julga ? quer : ''}${R.qual === 'eu' && meu ? tentou(v, L.F[k], m.san) : ''}</p>`
      let sep = ''
      if (racha && meu) {
        const eu = R.eu, dl = R.dele, T = [tipo(eu, k), tipo(dl, k)], c = [eu.W[k + 1], dl.W[k + 1]].map(w => w == null ? '' : ` (${por(w)}% de chance)`), D = c[0] ? por(eu.W[k + 1]) - por(dl.W[k + 1]) : null
        sep = `<p class="fala"><b>Aqui vocês se separaram.</b> Você jogou <b>${esc(eu.S[k])}</b>${c[0]}; ${esc(nome)}, <b>${esc(dl.S[k])}</b>${c[1]}. ${D == null ? 'O computador está comparando…' : Math.abs(D) <= 2 ? 'Para o computador, os dois valem o mesmo.' : D > 0 ? `O computador fica com o seu lance${RUIM.includes(T[1]) ? `: ${esc(nome)} também errava` : ''}.` : `O computador fica com ${esc(nome)}.`}</p>`
      } else if (racha) sep = `<p class="fala"><b>Aqui a partida mudou.</b> Você jogou como ${esc(nome)} até este ponto, mas o adversário respondeu diferente: <b>${esc(R.eu.S[k])}</b> contra você, <b>${esc(R.dele.S[k])}</b> na partida de verdade.</p>`
      if (sep) h = sep + h.replace('"fala"', '"fala lvS"')
    }
    if (R.eu.S.length && R.s >= R.eu.S.length && R.qual === 'eu' && i === L.S.length) h += `<p class="fala lvS"><b>Você jogou os mesmos lances de ${esc(nome)}.</b>${R.dele.S.length > R.eu.S.length ? ' Veja na partida dele como acabou.' : ''}</p>`
    if (S.length) h += `<p class="lvL">${racha ? `<span><i style="background:#F08A24"></i>${meu ? R.qual === 'eu' ? esc(nome) : 'Você' : R.qual === 'eu' ? 'Na partida de verdade' : 'Na sua partida'}</span>` : ''}${corrige ? '<span><i style="background:var(--ok)"></i>Computador</span>' : ''}</p>`
    $('#lvx').innerHTML = h
    $('#lvm').innerHTML = L.S.map((s, j) => { const y = tipo(L, j), c = RUIM.includes(y) && (R.qual === 'dele' || L.M[j].color === lado); return `${j === 0 || L.M[j].color === 'w' ? `<span>${num(j)}</span>` : ''}<button data-a="lvVai" data-v="${j + 1}" class="${j + 1 === i ? 'on' : ''}${j === R.s && O.S[j] ? ' rach' : ''}" ${c ? `style="--c:${TIPO[y][1]}"` : ''}>${esc(s)}</button>` }).join(' ')
    const box = $('#lvm'), on = box.querySelector('.on'); box.scrollTop = on ? box.scrollTop + on.getBoundingClientRect().top - box.getBoundingClientRect().top - 32 : 0
    if (R.qual === 'dele') R.viu = true
    // Até ser aberta pela primeira vez, a partida do campeão fica em amarelo, para ninguém deixar de ver que ela existe.
    for (const q of $('#lvq').children) { q.setAttribute('aria-pressed', String(q.dataset.v === R.qual)); q.classList.toggle('chama', q.dataset.v === 'dele' && !R.viu) }
    for (const q of document.querySelectorAll('[data-a=lvAnda]')) q.disabled = ['ini', 'ant'].includes(q.dataset.v) ? !i : i === L.S.length
    const W = L.W[i], bar = $('#lvb'); bar.classList.toggle('velha', W == null)
    if (W != null) { bar.firstChild.style.width = (lado === 'w' ? W : 100 - W) + '%'; bar.lastChild.textContent = String(L.e[i])[0] === 'm' ? 'mate' : ((lado === 'w' ? 1 : -1) * L.e[i] / 100).toLocaleString('pt-BR', { signDisplay: 'exceptZero', minimumFractionDigits: 1, maximumFractionDigits: 1 }) }
    bar.classList.toggle('inv', lado === 'b')
    $('#lvr').textContent = [conta(nome, R.dele, lado), R.eu.S.length ? conta('Você', R.eu, lado) || 'O computador está vendo os seus lances…' : ''].filter(Boolean).join(' ')
    calcula(v, x, nome)
  }
  /** A partida do campeão já vem conferida. A da pessoa é vista agora, no aparelho, começando pelo ponto em que ela saiu da linha. */
  async function calcula(v, x, nome) {
    const R = v.res.rv, L = R.eu; if (R.vendo) return; R.vendo = true
    for (let k = 0; k < L.F.length; k++) {
      if (L.W[k] != null) continue
      if (!fim(L, k)) { const e = await evaluate(L.F[k], 500).catch(() => null); if (!e) { R.vendo = false; return } const s = L.F[k].split(' ')[1] === 'w' ? 1 : -1; nota(L, k, e.cp == null ? null : e.cp * s, e.mate == null ? null : e.mate * s, e.best) }
      if (top() !== v || v.res?.rv !== R) { R.vendo = false; return }
      if (R.qual === 'eu' && (R.i === k || R.i === k + 1) || k === L.F.length - 1 || R.i === R.s + 1) U.lendaMostra(v, x, nome)
    }
  }
  const vai = (f) => { const v = top(), R = v.res?.rv; if (!R) return; const i = R.i; f(R); R.i = Math.max(0, Math.min(R.i, R[R.qual].S.length)); v.mostra(R.i === i + 1) }
  Object.assign(A, {
    lvQual: q => vai(R => { R.qual = q }), lvVai: i => vai(R => { R.i = +i }),
    lvAnda: q => vai(R => { R.i = q === 'ini' ? 0 : q === 'fim' ? 99 : R.i + (q === 'pro' ? 1 : -1) }),
  })
}
