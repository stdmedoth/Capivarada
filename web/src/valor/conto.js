// O professor conta a sua partida em três cenas: onde você estava bem, onde virou e o que treinar.
import { db, cfg, setCfg } from '../store.js'
import { esc } from '../render.js'
import { Board, Chess } from '../board.js'
import { explica } from '../explica.js'
import { ab } from '../aber/catalogo.js'
import { boneco } from '../elenco.js'
import { guiaAb, nomeDe } from '../professores.js'
import { falar, cala } from '../voz.js'
import { CATS, SUBS, classifica } from './raiox.js'
import { segunda } from './meta.js'
import { calm } from '../fx.js'

const uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }), min = s => s.replace(/^./, x => x.toLowerCase()), VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 }
const lista = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L.at(-1)
/** As três cenas, só com o que a análise mostrou. */
export function cenas(p, an = p.an) {
  const M = p.lances.split(' '), c = new Chess(), F = [c.fen()], H = []; for (const m of M) { let r; try { r = c.move(m) } catch { break } H.push(r); F.push(c.fen()) }
  const b = p.eu === 'w', eu = i => Math.round(b ? an.W[i] : 100 - an.W[i]), n = an.T.length, meu = i => (i % 2 === 0) === b, num = i => `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${H[i].san}`, san = i => { try { return new Chess(F[i]).move(uci(an.b[i])) } catch { return null } }
  const mat = i => { let s = 0; for (const x of new Chess(F[i]).board().flat()) if (x && VAL[x.type]) s += (x.color === p.eu ? 1 : -1) * VAL[x.type]; return s }, peso = d => d >= 9 ? 'uma dama a mais' : d >= 5 ? 'uma torre ou mais de vantagem' : d >= 3 ? 'uma peça a mais' : d > 1 ? `${d} peões a mais` : d === 1 ? 'um peão a mais' : ''
  const Q = []; for (let i = 0; i < n; i++) Q.push([i, meu(i) ? eu(i) - eu(i + 1) : eu(i + 1) - eu(i)])
  const M1 = Q.filter(([i]) => meu(i)).sort((x, y) => y[1] - x[1]), pior = M1.find(([i, d]) => d >= 10 && eu(i) >= 40) || M1[0], dele = Q.filter(([i]) => !meu(i)).sort((x, y) => y[1] - x[1])[0]
  const virou = p.res === 1 ? dele : pior, vi = virou && virou[1] >= 10 ? virou[0] : null
  // 1. O melhor momento antes da virada.
  let k = Math.min(n, 12); const ate = vi ?? n; for (let i = 8; i <= ate; i++) if (eu(i) > eu(k) || k > ate) k = i; if (k > ate) k = ate
  const C = [], m1 = peso(mat(k)), por = []; if (m1) por.push(m1)
  const roc = c2 => H.slice(0, k).some(x => x.color === c2 && x.san.startsWith('O-O')); if (roc(p.eu) && !roc(b ? 'b' : 'w')) por.push('o rei seguro, e o rival ainda não tinha rocado')
  const des = q => new Chess(F[k]).board().flat().filter(x => x && x.color === q && 'nb'.includes(x.type) && x.square[1] !== (q === 'w' ? '1' : '8')).length; if (k < 30 && des(p.eu) > des(b ? 'b' : 'w') + 1) por.push('mais peças em jogo')
  const bemI = eu(k) >= 55
  C.push({ t: bemI ? 'Aqui você estava bem' : 'O começo', i: k, x: k ? [[H[k - 1].from, H[k - 1].to]] : [], txt: bemI ? `Depois de ${num(Math.max(0, k - 1))}, sua chance de vencer era de ${eu(k)}%.${por.length ? ` Você tinha ${lista(por)}.` : mat(k) < 0 ? ' E isso com menos material: a atividade das peças compensava.' : ' O material estava igual, mas a posição era melhor para você.'}` : `A partida ficou equilibrada ou difícil desde cedo. O seu melhor momento foi depois de ${num(Math.max(0, k - 1))}, com ${eu(k)}% de chance.` })
  // 2. A virada.
  if (vi == null) C.push({ t: p.res === 1 ? 'Sem susto' : 'Sem uma virada', i: n, x: [], txt: p.res === 1 ? 'Ninguém errou feio de uma vez. Você ganhou somando pequenas vantagens, e isso é jogar bem.' : 'Não houve um lance que decidiu. A partida escapou aos poucos, em lances só um pouco piores.' })
  else { const s = san(vi), h = H[vi]; C.push(meu(vi) ? { t: eu(vi) >= 40 ? 'Aqui virou' : 'Aqui escapou', i: vi, x: [[h.from, h.to, 'no'], ...(s ? [[s.from, s.to, 'ok']] : [])], txt: `Você jogou ${num(vi)}, e sua chance caiu de ${eu(vi)}% para ${eu(vi + 1)}%.${s ? ` O lance era ${s.san}: ${min(explica(F[vi], s.san, H[vi - 1]))}` : ''}` } : { t: 'Aqui você assumiu', i: vi + 1, x: [[h.from, h.to, 'no']], txt: `O rival jogou ${num(vi)} e abriu a porta: sua chance foi de ${eu(vi)}% para ${eu(vi + 1)}%.${H[vi + 1] ? ` Você respondeu ${num(vi + 1)}${an.T[vi + 1] === 'melhor' ? ', o melhor lance.' : ['erro', 'capivarada', 'impreciso'].includes(an.T[vi + 1]) && san(vi + 1) ? `. Havia melhor: ${san(vi + 1).san}.` : '.'}` : ''}` }) }
  // 3. O que treinar: o tipo do pior erro.
  const E = classifica(p, an).E.sort((x, y) => y[2] - x[2]), e = E[0], cat = e?.[0] || (p.fim === 'tempo' && p.res < 1 ? 'tempo' : null), G = E.filter(x => x[0] === cat).length, sub = e && SUBS[cat]?.[e[3]]
  if (!cat) C.push({ t: 'O que treinar', i: n, x: [], txt: 'Você não fez nenhum erro grave. Guarde esta partida e repita o que deu certo.' })
  else {
    // Se o erro mais caro já apareceu na virada, mostra outro do mesmo tipo. Sem outro, joga o lance certo no tabuleiro.
    const outro = e && e[1] === vi ? E.find(x => x[0] === cat && x[1] !== vi) : null, i = (outro || e)?.[1] ?? n, s = e && san(i), h = H[i], joga = e && !outro && i === vi && s
    if (joga) C.push({ t: 'O que treinar', cat, sub: e[3], i, joga: s.san, x: [], txt: `Era para ser assim: ${s.san}. ${CATS[cat].t}: ${min(sub?.[0] || 'erro grave')}. ${sub?.[1] || CATS[cat].d}` })
    else C.push({ t: 'O que treinar', cat, sub: (outro || e)?.[3], i, x: e ? [[h.from, h.to, 'no'], ...(s ? [[s.from, s.to, 'ok']] : [])] : [], txt: `${CATS[cat].t}${G > 1 ? `: aconteceu ${G} vezes nesta partida` : ''}. ${e && i !== vi ? `${outro ? 'Olhe este também:' : 'O caso mais caro foi'} ${num(i)}${s ? `, quando havia ${s.san}` : ''}. ` : ''}${SUBS[cat]?.[(outro || e)?.[3]]?.[1] || CATS[cat].d}` }) }
  const L = C.map(x => ({ ...x, fen: F[x.i] })); L.F = F; L.H = H; return L
}
export function conto(U) {
  const { V, A, after, $, btnIc, go, back, top, ic } = U
  const quem = p => { const a = p.k && ab(p.k); return a ? guiaAb(a) : 'capi' }
  /** Uma por semana no gratuito. A mesma partida pode ser reaberta. */
  const pode = id => { if (U.premium()) return true; const s = segunda(), c = cfg.cto; if (c?.s === s && c.id !== id) { U.vende('Uma história por semana', 'No gratuito, o professor conta uma partida por semana. No Premium, ele conta todas.'); return false } if (c?.s !== s) setCfg({ cto: { s, id } }); return true }
  U.contoLivre = id => U.premium() || cfg.cto?.s !== segunda() || cfg.cto.id === id
  // As três cenas são montadas de uma vez. Trocar de cena só muda o que aparece: a tela não é refeita e nada pula de lugar.
  let K = null, mem = null
  const daqui = id => mem?.id === id ? mem.L : (mem = { id, L: cenas(db.partidas.get(id)) }).L
  const BOT = ['Ver o que mudou', 'O que treinar', 'Concluir']
  V.conto = v => {
    const p = db.partidas.get(v.id), L = daqui(v.id), q = quem(p); v.i ??= 0
    const pilha = (cls, f) => `<div class="pilha ${cls}">${L.map((x, i) => `<div data-c="${i}" class="${i === v.i ? 'on' : ''}" ${i === v.i ? '' : 'inert'}>${f(x, i)}</div>`).join('')}</div>`
    return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<div class="ctoP">${L.map((x, i) => `<button data-a="ctoVai" data-v="${i}" class="${i <= v.i ? 'on' : ''}" aria-label="Momento ${i + 1}: ${esc(x.t)}" aria-current="${i === v.i}"><i></i></button>`).join('')}</div><button class="round" data-a="ctoFala" aria-label="Ouvir">${ic('<path d="M4 10v4h4l5 4V6l-5 4zM16 9a4 4 0 010 6"/>')}</button></div>
    <article class="face chess conto"><div class="ctoH"><p class="tag">Contra ${esc(p.rival)}</p>${pilha('', x => `<h1>${x.t}</h1>`)}</div><div id="ctb"></div><div class="ctoT" aria-live="polite"><div class="profL"><span class="quemb" id="ctq">${boneco(q, { h: cara(p, v.i) })}</span><div class="expl"><p class="fala"><b>${esc(nomeDe(q))}</b></p>${pilha('', x => `<p class="fala">${esc(x.txt)}</p>`)}</div></div>${pilha('ctoB', x => x.cat ? `<button class="soft" data-a="rxLic" data-v="${U.licaoDe(x.cat, x.sub)}">Estudar: ${esc(U.nomeLicao(U.licaoDe(x.cat, x.sub)))}</button><button class="soft" data-a="pzTema" data-v="${SUBS[x.cat]?.[x.sub]?.[3] || CATS[x.cat].z}">Puzzles deste tipo</button>` : '')}</div></article>
    <footer class="foot"><button class="ghost" data-a="ctoAnda" data-v="-1" ${v.i ? '' : 'disabled'}>Voltar</button><button class="cta" data-a="ctoAnda" data-v="1">${BOT[v.i]}</button></footer>`
  }
  const cara = (p, i) => i === 1 && p.res < 1 ? 'pensa' : 'feliz'
  /** Põe no tabuleiro a posição depois de k lances. */
  const poe = (k, desliza) => { const { L, b } = K, m = L.H[k - 1]; b.chess = new Chess(L.F[k]); b.last = m ? [m.from, m.to] : null; b.setas = null; b.draw(); if (desliza && m) b.desliza(m.from, m.to); K.k = k }
  const setas = x => {
    if (!x.joga) { K.b.setas = x.x; return K.b.draw() }
    const vez = K.vez, me = K; setTimeout(() => { if (K !== me || me.vez !== vez || !me.b.el.isConnected) return; const m = me.b.play(x.joga); me.b.setas = [[m.from, m.to, 'ok']]; me.b.el.insertAdjacentHTML('beforeend', me.b.desenhaSetas()) }, calm() ? 0 : 420)
  }
  after.conto = v => {
    const p = db.partidas.get(v.id), L = daqui(v.id), x = L[v.i]
    K = { L, k: x.i, vez: 0, b: new Board($('#ctb'), { fen: x.fen, flip: p.eu === 'b', active: false }) }; poe(x.i); setas(x)
    // Arrastar para o lado também muda de cena.
    const e = $('.conto'); let x0 = null, y0; e.addEventListener('pointerdown', o => { x0 = o.clientX; y0 = o.clientY }); e.addEventListener('pointerup', o => { if (x0 == null) return; const d = o.clientX - x0; x0 = null; if (Math.abs(d) > 60 && Math.abs(d) > 2 * Math.abs(o.clientY - y0)) { const n = v.i + (d < 0 ? 1 : -1); if (n >= 0 && n < L.length) vai(n) } })
  }
  /** Troca de cena no lugar: o texto muda na hora, e o tabuleiro corre os lances até o novo momento. */
  function vai(n) {
    const v = top(), p = db.partidas.get(v.id), x = K.L[n]; if (n === v.i || !x) return
    cala(); v.i = n
    document.querySelectorAll('.v-conto [data-c]').forEach(e => { const on = +e.dataset.c === n; e.classList.toggle('on', on); e.toggleAttribute('inert', !on) })
    document.querySelectorAll('.ctoP button').forEach((e, i) => { e.classList.toggle('on', i <= n); e.setAttribute('aria-current', i === n) })
    $('.v-conto .foot .ghost').disabled = !n; $('.v-conto .foot .cta').textContent = BOT[n]; $('#ctq').innerHTML = boneco(quem(p), { h: cara(p, n) })
    const vez = ++K.vez, me = K, de = K.k, total = Math.abs(x.i - de), dir = x.i > de ? 1 : -1
    if (!total || calm()) { poe(x.i); return setas(x) }
    // No máximo uns 12 quadros: a viagem leva perto de um segundo, seja de 5 ou de 50 lances.
    const salto = Math.max(1, Math.ceil(total / 12)), ms = Math.max(75, Math.min(210, 1000 / Math.ceil(total / salto))); let t0 = 0
    const anda = t => {
      if (K !== me || me.vez !== vez || !me.b.el.isConnected) return
      if (t - t0 >= ms) { t0 = t; const falta = Math.abs(x.i - me.k); if (!falta) return setas(x); poe(me.k + dir * Math.min(falta, salto), dir > 0 && salto === 1) }
      requestAnimationFrame(anda)
    }
    requestAnimationFrame(anda)
  }
  Object.assign(A, { conto: id => { if (pode(id)) go('conto', { id, i: 0 }) }, ctoVai: i => vai(+i), ctoAnda: d => { const v = top(), n = v.i + +d; if (n >= K.L.length) { cala(); return back() } if (n >= 0) vai(n) }, ctoFala: () => { const v = top(), x = daqui(v.id)[v.i]; falar(x.t + '. ' + x.txt) } })
}
