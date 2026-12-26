// O professor conta a sua partida inteira: cada momento que pesou, na ordem em que aconteceu, e no fim tudo o que vale treinar.
import { db, cfg, setCfg } from '../store.js'
import { esc } from '../render.js'
import { Board, Chess } from '../board.js'
import { explica } from '../explica.js'
import { ab } from '../aber/catalogo.js'
import { boneco } from '../elenco.js'
import { guiaAb, nomeDe } from '../professores.js'
import { falar, cala } from '../voz.js'
import { CATS, SUBS, classifica, ganho, golpe } from './raiox.js'
import { segunda } from './meta.js'
import { saida } from './teoria.js'
import { TEMAS, doTema } from '../puz/banco.js'
import { calm } from '../fx.js'

const uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }), min = s => s.replace(/^./, x => x.toLowerCase()), VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 }
const MAX = 20 // momentos por partida, para uma partida caótica ainda caber em uma leitura
/** O tema de puzzle do erro, e um mais geral quando o banco tem poucos daquele. */
const temaDe = (cat, sub, mate) => { const L = [cat === 'perdida' && mate > 0 ? mate === 1 ? 'm1' : mate === 2 ? 'm2' : 'm3' : SUBS[cat]?.[sub]?.[3], { garfoN: 'garfo', garfoP: 'garfo', garfoQ: 'garfo' }[SUBS[cat]?.[sub]?.[3]], CATS[cat].z, 'curto']; return L.find(z => z && doTema(z) >= 7) || 'curto' }
/** Os erros que valem um momento: todos os graves, mais os mates curtos que passaram mesmo com a partida já ganha. */
function erros(p, an, M) {
  const b = p.eu === 'w', mate = i => { const x = String(an.e[i] ?? ''); return x[0] === 'm' ? (b ? 1 : -1) * +x.slice(1) : 0 }, E = classifica(p, an).E.map(([cat, i, q, sub]) => ({ cat, i, q, sub, m: cat === 'perdida' ? Math.max(0, mate(i)) : 0 }))
  for (let i = b ? 0 : 1; i < an.T.length; i += 2) { const m = mate(i); if (m > 0 && m <= 3 && !(mate(i + 1) > 0) && !/#$/.test(M[i]) && !E.some(e => e.i === i)) E.push({ cat: 'perdida', i, q: 4, sub: m === 1 ? 'mate1' : 'mate', m, leve: true }) }
  const c = new Chess(), F = [c.fen()], U = []; for (const m of M.slice(0, an.T.length)) { const x = c.move(m); U.push(x.from + x.to + (x.promotion || '')); F.push(c.fen()) }
  for (const e of E) {
    if (e.cat === 'perdida') continue; const { i } = e, m = mate(i)
    // Mate curto que passou é o que mais ensina, mesmo que o lance também tenha entregado algo.
    if (m > 0 && m <= 5) { Object.assign(e, { cat: 'perdida', sub: m === 1 ? 'mate1' : 'mate', m }); continue }
    // Entregou algo e, no mesmo lance, deixou passar um golpe: os dois valem estudo.
    if (i && ganho(F[i], an.pv[i]) >= 2) { const g = golpe(F[i - 1], U[i - 1] + ' ' + an.pv[i]); if (g !== 'troca') e.tb = g }
  }
  return E.sort((x, y) => x.i - y.i)
}
/** Onde a pessoa saiu da teoria antes do curso, quando vale mostrar: ela é que saiu, e o lance dela não era tão bom quanto. */
function teoria(p, an) {
  const s = saida(p, cfg.rep || []); if (!s) return null
  if (s.quem !== 'eu' || s.i >= an.T.length) return s
  const b = p.eu === 'w', q = b ? an.W[s.i] - an.W[s.i + 1] : an.W[s.i + 1] - an.W[s.i], t = an.T[s.i]
  return { ...s, q, vale: q >= 3 || !['livro', 'melhor'].includes(t) }
}
/** Tudo o que esta partida pede para treinar, do que mais custou ao que menos custou. */
export function treinos(p, an = p.an) {
  const M = p.lances.split(' '), G = new Map(), T = teoria(p, an)
  for (const e of erros(p, an, M).flatMap(e => e.tb ? [e, { ...e, cat: 'perdida', sub: e.tb, q: e.q / 2 }] : [e])) { const k = e.cat + '|' + e.sub + '|' + Math.min(3, e.m), g = G.get(k) || { cat: e.cat, sub: e.sub, m: e.m, n: 0, c: 0, L: [] }; g.n++; g.c += e.q; g.L.push(Math.floor(e.i / 2) + 1); G.set(k, g) }
  const L = [...G.values()].sort((x, y) => y.c - x.c).slice(0, 8).map(g => ({ ...g, t: nomeErro(g), d: SUBS[g.cat]?.[g.sub]?.[1] || CATS[g.cat].d, z: temaDe(g.cat, g.sub, g.m) }))
  if (p.fim === 'tempo' && p.res < 1) L.push({ cat: 'tempo', sub: 'igual', n: 1, L: [], t: 'O seu tempo acabou', d: CATS.tempo.d, z: 'm1' })
  return { L, T }
}
const nomeErro = ({ cat, sub, m }) => cat === 'perdida' && m > 0 ? `Mate em ${m} que você não viu` : cat === 'perdida' && sub !== 'graca' && SUBS.perdida[sub] ? sub === 'troca' ? 'Troca boa que você não viu' : `${SUBS.perdida[sub][0]} que você não viu` : cat === 'tatica' && sub !== 'troca' ? `${SUBS.tatica[sub]?.[0] || 'Golpe'} do rival` : cat === 'tatica' ? 'Perdeu material na troca' : SUBS[cat]?.[sub]?.[0] || CATS[cat].t
const lista = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L.at(-1)
/** Os momentos da partida, só com o que a análise mostrou. */
export function cenas(p, an = p.an) {
  const M = p.lances.split(' '), c = new Chess(), F = [c.fen()], H = []; for (const m of M) { let r; try { r = c.move(m) } catch { break } H.push(r); F.push(c.fen()) }
  const b = p.eu === 'w', eu = i => Math.round(b ? an.W[i] : 100 - an.W[i]), n = an.T.length, meu = i => (i % 2 === 0) === b, num = i => `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${H[i].san}`, san = i => { try { return new Chess(F[i]).move(uci(an.b[i])) } catch { return null } }
  const mat = i => { let s = 0; for (const x of new Chess(F[i]).board().flat()) if (x && VAL[x.type]) s += (x.color === p.eu ? 1 : -1) * VAL[x.type]; return s }, peso = d => d >= 9 ? 'uma dama a mais' : d >= 5 ? 'uma torre ou mais de vantagem' : d >= 3 ? 'uma peça a mais' : d > 1 ? `${d} peões a mais` : d === 1 ? 'um peão a mais' : ''
  const Q = []; for (let i = 0; i < n; i++) Q.push([i, meu(i) ? eu(i) - eu(i + 1) : eu(i + 1) - eu(i)])
  const M1 = Q.filter(([i]) => meu(i)).sort((x, y) => y[1] - x[1]), pior = M1.find(([i, d]) => d >= 10 && eu(i) >= 40) || M1[0], dele = Q.filter(([i]) => !meu(i)).sort((x, y) => y[1] - x[1])[0]
  const virou = p.res === 1 ? dele : pior, vi = virou && virou[1] >= 10 ? virou[0] : null
  // 1. O melhor momento antes da virada.
  let k = Math.min(n, 12); const ate = vi ?? n; for (let i = 8; i <= ate; i++) if (eu(i) > eu(k) || k > ate) k = i; if (k > ate) k = ate
  const C = [], m1 = peso(mat(k)), por = [], E = erros(p, an, M), T = teoria(p, an); if (m1) por.push(m1)
  const roc = c2 => H.slice(0, k).some(x => x.color === c2 && x.san.startsWith('O-O')); if (roc(p.eu) && !roc(b ? 'b' : 'w')) por.push('o rei seguro, e o rival ainda não tinha rocado')
  const des = q => new Chess(F[k]).board().flat().filter(x => x && x.color === q && 'nb'.includes(x.type) && x.square[1] !== (q === 'w' ? '1' : '8')).length; if (k < 30 && des(p.eu) > des(b ? 'b' : 'w') + 1) por.push('mais peças em jogo')
  const curso = T?.vale ? { k: T.a.k, l: T.l.id, nome: T.a.nome } : null, segue = curso && `No curso ${T.a.nome}, o lance aqui é ${T.san}.`
  const nomeG = g => min(SUBS.tatica[g][0]), golpeTxt = (e, i) => e.leve || e.m ? '' : e.cat === 'perdida' && SUBS.tatica[e.sub] && e.sub !== 'troca' ? ` Tema: ${nomeG(e.sub)}.` : `${e.cat === 'tatica' && e.sub !== 'troca' && san(i + 1) ? ` O golpe do rival era ${san(i + 1).san}: ${nomeG(e.sub)}.` : ''}${e.tb ? ` Também passou um golpe seu: ${nomeG(e.tb)}.` : ''}`
  // 1. Cada erro seu que pesou.
  for (const e of E) {
    const i = e.i, h = H[i], s = san(i), aqui = curso && T.i === i
    C.push({ t: nomeErro(e), i, cat: e.cat, sub: e.sub, z: temaDe(e.cat, e.sub, e.m), q: e.q, ruim: 1, curso: aqui ? curso : null, x: [[h.from, h.to, 'no'], ...(s ? [[s.from, s.to, 'ok']] : [])],
      txt: `${e.leve ? `Você jogou ${num(i)}, mas havia mate em ${e.m}${s ? `, começando por ${s.san}` : ''}. Dava para terminar antes.` : `Você jogou ${num(i)}, e sua chance caiu de ${eu(i)}% para ${eu(i + 1)}%.${s ? e.m > 0 ? ` Havia mate em ${e.m}, começando por ${s.san}.` : ` O lance era ${s.san}: ${min(explica(F[i], s.san, H[i - 1]))}` : ''}`}${golpeTxt(e, i)}${aqui ? ` Foi aqui que você saiu da teoria. ${T.san === s?.san ? `É o lance do curso ${T.a.nome}.` : segue}` : ''}${i === vi && E.length > 1 ? ' Foi este lance que mais mudou a partida.' : ''}` })
  }
  // 2. A saída da teoria, quando ela não foi um erro grave.
  if (curso && !E.some(e => e.i === T.i)) { const h = H[T.i]; let s = null; try { s = new Chess(F[T.i]).move(T.san) } catch { /* outra ordem */ } C.push({ t: 'Aqui você saiu da teoria', i: T.i, q: 9, curso, x: [[h.from, h.to, 'no'], ...(s ? [[s.from, s.to, 'ok']] : [])], txt: `Você jogou ${num(T.i)}. ${segue}${T.q < 3 ? ' O seu lance não estraga nada, mas dali em diante você fica sem o plano da abertura.' : ` O seu lance custou ${Math.round(T.q)} pontos de chance.`}` }) }
  // 3. Os erros do rival que você aproveitou.
  Q.filter(([i, d]) => !meu(i) && d >= 15 && !E.some(e => e.i === i + 1) && H[i + 1]).sort((x, y) => y[1] - x[1]).slice(0, 4).forEach(([i, d]) => C.push({ t: 'O rival errou, e você aproveitou', i: i + 1, q: d / 2, bom: 1, x: [[H[i].from, H[i].to, 'no']], txt: `O rival jogou ${num(i)} e abriu a porta: sua chance foi de ${eu(i)}% para ${eu(i + 1)}%. Você respondeu ${num(i + 1)}${an.T[i + 1] === 'melhor' ? ', o melhor lance.' : '.'}` }))
  // 4. O melhor momento, se não estiver colado em outro.
  if (eu(k) >= 58 && !C.some(x => Math.abs(x.i - k) < 2)) C.push({ t: 'Aqui você estava bem', i: k, q: 8, bom: 1, x: k ? [[H[k - 1].from, H[k - 1].to]] : [], txt: `Depois de ${num(Math.max(0, k - 1))}, sua chance de vencer era de ${eu(k)}%.${por.length ? ` Você tinha ${lista(por)}.` : mat(k) < 0 ? ' E isso com menos material: a atividade das peças compensava.' : ' O material estava igual, mas a posição era melhor para você.'}` })
  if (!E.length) C.push({ t: p.res === 1 ? 'Sem susto' : 'Sem uma virada', i: n, q: 5, bom: 1, x: [], txt: p.res === 1 ? 'Você não cometeu nenhum erro grave. Ganhou somando pequenas vantagens, e isso é jogar bem.' : 'Você não cometeu nenhum erro grave. A partida se decidiu aos poucos, em lances só um pouco melhores ou piores.' })
  if (C.length > MAX) C.sort((x, y) => y.q - x.q).length = MAX
  C.sort((x, y) => x.i - y.i)
  // No fim, tudo o que vale treinar. Sem erro grave, nada de inventar tarefa.
  const R = treinos(p, an); C.push({ t: 'O que treinar', i: n, x: [], fim: 1, R, txt: R.L.length ? `Do que mais custou ao que menos custou: ${R.L.map(x => x.t).join('; ')}.` : 'Você não fez nenhum erro grave. Guarde esta partida e repita o que deu certo.' })
  const L = C.map(x => ({ ...x, fen: F[x.i] })); L.F = F; L.H = H; return L
}
export function conto(U) {
  const { V, A, after, $, btnIc, go, back, top, ic } = U
  const quem = p => { const a = p.k && ab(p.k); return a ? guiaAb(a) : 'capi' }
  /** Uma por semana no gratuito. A mesma partida pode ser reaberta. */
  const pode = id => { if (U.premium()) return true; const s = segunda(), c = cfg.cto; if (c?.s === s && c.id !== id) { U.vende('Uma história por semana', 'No gratuito, o professor conta uma partida por semana. No Premium, ele conta todas.'); return false } if (c?.s !== s) setCfg({ cto: { s, id } }); return true }
  U.contoLivre = id => U.premium() || cfg.cto?.s !== segunda() || cfg.cto.id === id
  // Os momentos são montados de uma vez. Trocar de momento só muda o que aparece: a tela não é refeita e nada pula de lugar.
  let K = null, mem = null
  const daqui = id => { const p = db.partidas.get(id); return mem?.id === id && mem.an === p.an ? mem.L : (mem = { id, an: p.an, L: cenas(p) }).L }
  U.momentos = id => daqui(id).length - 1
  /** O momento que fala do lance i, ou -1. */
  U.momentoEm = (id, i) => daqui(id).findIndex(x => (x.ruim || x.curso) && x.i === i)
  U.rostoProf = p => boneco(quem(p), { cab: 1 })
  const BOT = (i, n) => i === n - 1 ? 'Concluir' : i === n - 2 ? 'O que treinar' : 'Próximo', tag = (p, x) => x.fim ? `Contra ${p.rival}` : `Lance ${Math.max(1, Math.ceil((x.bom ? x.i : x.i + 1) / 2))}, contra ${p.rival}`
  const estuda = (x, so) => { const l = x.cat && U.licaoDe(x.cat, x.sub), n = l && U.nomeLicao(l); return `${x.curso ? `<button class="soft" data-a="ctoCurso" data-v="${esc(x.curso.l)}">Ver no curso: ${esc(x.curso.nome)}</button>` : ''}${n ? `<button class="soft" data-a="rxLic" data-v="${l}">Estudar: ${esc(n)}</button>` : ''}${x.z && !(x.curso && so) ? `<button class="soft" data-a="pzTema" data-v="${x.z}">Puzzles: ${TEMAS[x.z][0].toLowerCase()}</button>` : ''}` }
  /** A lista do que treinar: usada no fim da explicação e na página da partida. */
  U.treinosDe = p => {
    const { L, T } = daqui(p.id).at(-1).R, c = T?.vale && T
    return `${c ? `<div class="trn"><b>${esc(/^Abertura/.test(c.a.nome) ? c.a.nome : 'Abertura: ' + c.a.nome)}</b><p>Você saiu da teoria no lance ${Math.floor(c.i / 2) + 1}, com ${esc(p.lances.split(' ')[c.i])}. O curso segue com ${esc(c.san)}.</p><div><button class="soft" data-a="ctoCurso" data-v="${esc(c.l.id)}">Ver no curso: ${esc(c.l.n || c.a.nome)}</button></div></div>` : ''}${L.map(x => `<div class="trn"><b>${esc(x.t)}</b><p>${x.n > 1 ? `Aconteceu ${x.n} vezes, nos lances ${lista(x.L)}. ` : x.L.length ? `Lance ${x.L[0]}. ` : ''}${esc(x.d)}</p><div>${estuda(x)}</div></div>`).join('')}`
  }
  U.teoriaDe = p => { const { T } = daqui(p.id).at(-1).R; return T && !T.vale && T.i >= 6 && T.quem !== 'eu' ? `Você seguiu o curso ${T.a.nome} até o lance ${Math.ceil(T.i / 2)}. ${T.quem === 'rival' ? 'Quem saiu da teoria foi o rival.' : ''}` : '' }
  V.conto = v => {
    const p = db.partidas.get(v.id), L = daqui(v.id), q = quem(p); v.i ??= 0
    const pilha = (cls, f) => `<div class="pilha ${cls}">${L.map((x, i) => `<div data-c="${i}" class="${i === v.i ? 'on' : ''}" ${i === v.i ? '' : 'inert'}>${f(x, i)}</div>`).join('')}</div>`
    return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<div class="ctoP">${L.map((x, i) => `<button data-a="ctoVai" data-v="${i}" class="${i <= v.i ? 'on' : ''}" aria-label="Momento ${i + 1}: ${esc(x.t)}" aria-current="${i === v.i}"><i></i></button>`).join('')}</div><button class="round" data-a="ctoFala" aria-label="Ouvir">${ic('<path d="M4 10v4h4l5 4V6l-5 4zM16 9a4 4 0 010 6"/>')}</button></div>
    <article class="face chess conto ${L[v.i].fim ? 'fim' : ''}"><div class="ctoH"><p class="tag" id="ctg">${esc(tag(p, L[v.i]))}</p>${pilha('', x => `<h1>${esc(x.t)}</h1>`)}</div><div id="ctb"></div><div class="ctoT" aria-live="polite"><div class="profL"><span class="quemb" id="ctq">${boneco(q, { h: cara(L[v.i]) })}</span><div class="expl"><p class="fala"><b>${esc(nomeDe(q))}</b></p>${pilha('', x => `<p class="fala">${esc(x.txt)}</p>`)}</div></div>${pilha('ctoB', x => estuda(x, 1))}</div><div class="ctoF"><p>${L.at(-1).R.L.length ? 'Do que mais custou ao que menos custou nesta partida.' : esc(L.at(-1).txt)}</p>${U.treinosDe(p)}</div></article>
    <footer class="foot"><button class="ghost" data-a="ctoAnda" data-v="-1" ${v.i ? '' : 'disabled'}>Voltar</button><button class="cta" data-a="ctoAnda" data-v="1">${BOT(v.i, L.length)}</button></footer>`
  }
  const cara = x => x.ruim || x.curso ? 'pensa' : 'feliz'
  /** Põe no tabuleiro a posição depois de k lances. */
  const poe = (k, desliza) => { const { L, b } = K, m = L.H[k - 1]; b.chess = new Chess(L.F[k]); b.last = m ? [m.from, m.to] : null; b.setas = null; b.draw(); if (desliza && m) b.desliza(m.from, m.to); K.k = k }
  const setas = x => {
    if (!x.joga) { K.b.setas = x.x; return K.b.draw() }
    const vez = K.vez, me = K; setTimeout(() => { if (K !== me || me.vez !== vez || !me.b.el.isConnected) return; const m = me.b.play(x.joga); me.b.setas = [[m.from, m.to, 'ok']]; me.b.el.insertAdjacentHTML('beforeend', me.b.desenhaSetas()) }, calm() ? 0 : 420)
  }
  after.conto = v => {
    const p = db.partidas.get(v.id), L = daqui(v.id), x = L[v.i]
    K = { L, k: x.i, vez: 0, b: new Board($('#ctb'), { fen: x.fen, flip: p.eu === 'b', active: false }) }; poe(x.i); setas(x)
    // O tabuleiro cede o que for preciso para o texto mais longo e os botões caberem sem rolar.
    const t = $('#ctb'), cabe = () => { if (!t.isConnected) return removeEventListener('resize', cabe); if (L[top().i]?.fim || innerWidth > innerHeight) return; t.style.width = ''; const sobra = document.scrollingElement.scrollHeight - innerHeight; if (sobra > 0) t.style.width = Math.max(184, t.offsetWidth - sobra) + 'px' }
    cabe(); addEventListener('resize', cabe)
    // Arrastar para o lado também muda de cena.
    const e = $('.conto'); let x0 = null, y0; e.addEventListener('pointerdown', o => { x0 = o.clientX; y0 = o.clientY }); e.addEventListener('pointerup', o => { if (x0 == null) return; const d = o.clientX - x0; x0 = null; if (Math.abs(d) > 60 && Math.abs(d) > 2 * Math.abs(o.clientY - y0)) { const n = v.i + (d < 0 ? 1 : -1); if (n >= 0 && n < L.length) vai(n) } })
  }
  /** Troca de cena no lugar: o texto muda na hora, e o tabuleiro corre os lances até o novo momento. */
  function vai(n) {
    const v = top(), p = db.partidas.get(v.id), x = K.L[n]; if (n === v.i || !x) return
    cala(); v.i = n
    document.querySelectorAll('.v-conto [data-c]').forEach(e => { const on = +e.dataset.c === n; e.classList.toggle('on', on); e.toggleAttribute('inert', !on) })
    document.querySelectorAll('.ctoP button').forEach((e, i) => { e.classList.toggle('on', i <= n); e.setAttribute('aria-current', i === n) })
    $('.v-conto .foot .ghost').disabled = !n; $('.v-conto .foot .cta').textContent = BOT(n, K.L.length); $('#ctq').innerHTML = boneco(quem(p), { h: cara(x) }); $('#ctg').textContent = tag(p, x); $('.conto').classList.toggle('fim', !!x.fim); if (x.fim || scrollY) scrollTo({ top: 0 })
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
  Object.assign(A, { ctoCurso: id => { cala(); A.linhaHoje(id) }, conto: id => { if (pode(id)) go('conto', { id, i: 0 }) }, ctoVai: i => vai(+i), ctoAnda: d => { const v = top(), n = v.i + +d; if (n >= K.L.length) { cala(); return back() } if (n >= 0) vai(n) }, ctoFala: () => { const v = top(), x = daqui(v.id)[v.i]; falar(x.t + '. ' + x.txt) } })
}
