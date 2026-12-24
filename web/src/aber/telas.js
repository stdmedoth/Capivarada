// Aberturas: catálogo, página de cada uma, treino das linhas e o repertório da pessoa.
import { db, cfg, setCfg, put, del } from '../store.js'
import { ABERTAS, ab, N_LINHAS, nomePos } from './catalogo.js'
import { esc } from '../render.js'
import { Board, Chess, START, lineText } from '../board.js'
import { evaluate } from '../engine.js'
import { explica } from '../explica.js'
import { som } from '../som.js'
import { confetti } from '../fx.js'
import { falar } from '../voz.js'
import { boneco } from '../elenco.js'
import * as S from '../sched.js'
import * as P from '../pontos.js'

export const REP = 'd:rep', NIV = ['', 'Fácil', 'Média', 'Teórica']
/** Uma linha pela id: "najdorf:3" ou "najdorf:x1". */
export function linha(id) { const [k, i] = id.split(':'), a = ab(k); if (!a) return null; const l = i[0] === 'x' ? a.golpes.find(x => x.id === id) : a.linhas.find(x => x.id === id); return l && { a, l, golpe: i[0] === 'x' } }
/** Nome de uma linha matadora: o erro que ela castiga. */
export const nomeGolpe = l => `Castigar ${Math.floor(l.i / 2) + 1}${l.i % 2 ? '…' : '.'} ${l.m[l.i]}`

export function aberturas(U) {
  const { V, A, after, FLOOD, $, ic, I, btnIc, go, back, draw, top, toast, sheet, closeSheet, pl, seg, COLORS } = U
  const cor = a => a.lado === 'w' ? COLORS[1] : COLORS[4], cid = id => 'ab:' + id, sabe = id => db.cards.has(cid(id))
  const feitas = a => a.linhas.filter(l => sabe(l.id)).length + a.golpes.filter(l => sabe(l.id)).length, total = a => a.linhas.length + a.golpes.length
  const rep = () => cfg.rep || [], noRep = k => rep().includes(k)
  U.linhasFeitas = () => { let n = 0; for (const c of db.cards.keys()) if (c.startsWith('ab:')) n++; return n }
  U.repertorio = () => rep().map(ab).filter(Boolean)
  const deck = () => db.decks.get(REP) || (put('decks', { id: REP, name: 'Repertório', color: 1, createdAt: Date.now(), area: 'Xadrez', sub: 'Aberturas', native: true }), db.decks.get(REP))
  U.proxLinha = () => { for (const a of U.repertorio()) { const l = a.linhas.find((l, i) => !sabe(l.id) && U.livreLinha(i)); if (l) return { a, l } } return null }
  const entra = k => { if (!noRep(k)) setCfg({ rep: [...rep(), k] }) }

  const anel = a => `<i style="--c:${cor(a)};--p:${feitas(a) / total(a)}" class="ring"></i>`
  const fila = a => `<button class="drow" data-a="aber" data-v="${a.k}">${anel(a)}<span><b>${esc(a.nome)}</b><small>${esc(lineText(START, a.base))}</small></span><em>${feitas(a) ? `${feitas(a)}/${total(a)}` : ''}</em></button>`
  U.filaAb = fila
  // ---------- catálogo ----------
  const plano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const lista = v => {
    const q = plano(v.q || '').trim(), L = ABERTAS.filter(a => (v.f === 'meu' ? noRep(a.k) || feitas(a) : !v.f || a.lado === v.f) && (!v.n || a.niv === +v.n) && (!q || q.split(/\s+/).every(w => plano(`${a.nome} ${a.base.join(' ')} ${a.linhas.map(l => l.n).join(' ')}`).includes(w))))
    if (!L.length) return `<p class="empty">${v.f === 'meu' && !q ? 'Seu repertório está vazio. Abra uma abertura e toque em Pôr no meu repertório.' : 'Nada com esse nome. Tente parte dele, ou os lances: e4 c5.'}</p>`
    return [...new Set(L.map(a => a.grupo))].map(g => `<section class="sub"><h2>${esc(g)}</h2>${L.filter(a => a.grupo === g).map(fila).join('')}</section>`).join('')
  }
  V.aberturas = v => `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Aberturas</h2></div><main class="form"><p class="sub">${ABERTAS.length} aberturas e ${N_LINHAS} linhas, cada lance com explicação.</p>
    <button class="line" data-a="planoAb">${ic(I.path)} Montar plano com as minhas partidas</button>
    <input type="search" id="abq" placeholder="Buscar: siciliana, londres, e4 c5" value="${esc(v.q || '')}" aria-label="Buscar abertura">
    <div class="scroll">${seg('abF', [['', 'Todas'], ['w', 'De brancas'], ['b', 'De pretas'], ['meu', 'Meu repertório']], v.f || '')}</div><div class="scroll">${seg('abN', [['', 'Qualquer nível'], [1, 'Fáceis'], [2, 'Médias'], [3, 'Teóricas']], v.n || '')}</div>
    <section class="paper solto" id="abl">${lista(v)}</section></main>`
  document.addEventListener('input', e => { if (e.target.id !== 'abq') return; const v = top(); v.q = e.target.value; $('#abl').innerHTML = lista(v) })

  // ---------- uma abertura ----------
  FLOOD.abertura = FLOOD.linha = v => cor(ab(v.k) || linha(v.id).a)
  const estado = id => { const c = db.cards.get(cid(id)); if (!c) return ''; return +new Date(c.fsrs.due) <= Date.now() ? 'rever' : 'ok' }
  /** Os lances que vêm logo depois da posição da abertura, numerados. */
  const trecho = (m, de) => m.slice(de, de + 5).map((x, j) => { const n = de + j; return n % 2 ? j ? x : `${(n + 1) / 2}… ${x}` : `${n / 2 + 1}. ${x}` }).join(' ')
  const li = (a, l, i, golpe) => { const e = estado(l.id), livre = golpe ? U.livreGolpe(i) : U.livreLinha(i); return `<div class="nrow"><button class="node ${e ? 'ok' : ''} ${livre ? '' : 'fechada'}" data-a="linha" data-v="${l.id}"><i>${e ? ic(I.check, 20) : livre ? '' : ic(I.cadeado, 17)}</i><span><b>${esc(golpe ? nomeGolpe(l) : l.n)}</b><small>${golpe ? (l.v === 'mate' ? 'Termina em mate' : `Você ganha cerca de ${Math.round(l.v / 100)} pontos`) : esc(trecho(l.m, a.base.length)) + '…'}${e === 'rever' ? '. Hora de rever' : ''}</small></span></button></div>` }
  V.abertura = v => {
    const a = ab(v.k), px = a.linhas.find((l, i) => !sabe(l.id) && U.livreLinha(i)) || a.golpes.find((l, i) => !sabe(l.id) && U.livreGolpe(i)), due = [...a.linhas, ...a.golpes].filter(l => estado(l.id) === 'rever').length
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<span></span>${btnIc('abAnalisa', 'eye', 'Abrir no tabuleiro de análise')}</div>
    <header class="dk"><p class="crumb">${a.lado === 'w' ? 'Você joga de brancas' : 'Você joga de pretas'}. ${NIV[a.niv]}</p><h1>${esc(a.nome)}</h1><div class="prog big" role="progressbar" aria-label="Linhas aprendidas" aria-valuenow="${Math.round(feitas(a) / total(a) * 100)}"><i style="width:${feitas(a) / total(a) * 100}%"></i></div>
    ${due ? `<button class="cta" data-a="abRever">Rever ${pl(due, 'linha', 'linhas')}</button>` : px ? `<button class="cta" data-a="linha" data-v="${px.id}">${feitas(a) ? 'Aprender a próxima linha' : 'Aprender a primeira linha'}</button>` : feitas(a) < total(a) ? '<button class="cta" data-a="premium">Liberar todas as linhas</button>' : '<p class="sub">Você já aprendeu todas. Elas voltam na hora de rever.</p>'}
    <button class="ghost" data-a="abRep">${noRep(a.k) ? 'Tirar do meu repertório' : 'Pôr no meu repertório'}</button></header>
    <section class="paper trail"><div id="abd"></div><p class="moves">${esc(lineText(START, a.base))}</p>
    <div class="duasC"><div><h2>A ideia</h2><p>${esc(a.ideia)}</p></div><div><h2>O plano</h2><p>${esc(a.plano)}</p></div></div>
    <div class="unit"><div><h2>Linhas</h2><p>As respostas que você mais vai encontrar.</p></div></div>${a.linhas.map((l, i) => li(a, l, i)).join('')}
    ${a.golpes.length ? `<div class="unit"><div><h2>Linhas matadoras</h2><p>Erros naturais do adversário, e como puni-los.</p></div></div>${a.golpes.map((l, i) => li(a, l, i, true)).join('')}` : ''}
    <button class="soft" data-a="abJoga">${ic(I.board, 20)} Jogar esta abertura contra um robô</button></section>`
  }
  after.abertura = v => { const a = ab(v.k), c = new Chess(); let m; a.base.forEach(x => m = c.move(x)); new Board($('#abd'), { fen: c.fen(), flip: a.lado === 'b', active: false, last: [m.from, m.to] }) }

  // ---------- treino de uma linha ----------
  // modo "ver": a pessoa joga guiada, com a explicação de cada lance. modo "cor": de memória; o livro mostra a explicação.
  let T = null
  const SOM = '<path d="M4 10v4h4l5 4V6l-5 4zM16 9a4 4 0 010 6"/>'
  V.linha = v => {
    const { a, l, golpe } = linha(v.id), nome = golpe ? nomeGolpe(l) : l.n, t = T?.id === v.id ? T : null
    if (t?.fim) return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<div class="prog"><i style="width:100%"></i></div></div><div class="end"><span class="quemb grande entra">${boneco('morphy', { h: t.fim === 'boa' ? 'feliz' : 'pensa' })}</span><h1>${t.fim === 'ver' ? 'Agora de memória' : t.fim === 'boa' ? 'Linha aprendida' : 'Quase lá'}</h1><p>${t.fim === 'ver' ? 'Mesma linha, sem setas. Se travar, toque no livro.' : t.fim === 'boa' ? `${t.nova ? 'Ela entrou nas suas revisões e volta amanhã.' : 'Mais uma volta sem ferrugem.'} ${t.err ? `Você teve ${pl(Math.ceil(t.err), 'tropeço', 'tropeços')}.` : 'Sem nenhum erro.'}` : `Foram ${Math.ceil(t.err)} erros. Mais uma passada resolve.`}</p>${t.pts ? `<p class="ptsend">+${t.pts} pontos</p>` : ''}
      <button class="cta" data-a="${t.fim === 'boa' ? 'abProx' : 'abCor'}">${t.fim === 'ver' ? 'Jogar de memória' : t.fim === 'boa' ? 'Continuar' : 'Tentar de novo'}</button><button class="ghost left" data-a="${t.fim === 'boa' ? 'abAnalisaL' : 'abVer'}">${t.fim === 'boa' ? 'Ver no tabuleiro de análise' : 'Ver a explicação de novo'}</button><button class="ghost left" data-a="back">Voltar à abertura</button></div>`
    return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<div class="prog"><i id="abp"></i></div><button class="round ${t?.livro || t?.modo === 'ver' ? 'aceso' : ''}" data-a="abLivro" aria-label="Explicação dos lances" aria-pressed="${!!(t?.livro || t?.modo === 'ver')}">${ic(I.livro)}</button></div>
    <article class="face chess linhaT"><div class="q">${esc(nome)}</div><div id="abb"></div><div id="abx" class="expl" aria-live="polite"></div><p class="moves" id="abm"></p></article><footer class="foot"><button class="ghost" data-a="abDica">Dica</button><button class="soft" data-a="abNao">Mostrar o lance</button></footer>`
  }
  after.linha = v => {
    if (!T || T.id !== v.id) T = novo(v.id, v.modo || (sabe(v.id) ? 'cor' : 'ver'))
    if (T.fim) return
    const t = T, { a, l } = t, c = new Chess(); let m; l.m.slice(0, t.i).forEach(x => m = c.move(x))
    t.b = new Board($('#abb'), { fen: c.fen(), flip: a.lado === 'b', active: false, last: m && [m.from, m.to], blind: false, onMove: x => joga(t, x) }); mostra(t); segue(t)
  }
  const novo = (id, modo) => { const x = linha(id); return { id, ...x, modo, i: 0, err: 0, tent: 0, livro: false, ult: '' } }
  const vez = t => t.i % 2 === 0 ? 'w' : 'b'
  /** Escreve a explicação do último lance e, no modo guiado, a do próximo. */
  function mostra(t, aviso) {
    if (T !== t || !$('#abx')) return
    const { l, a } = t, c = new Chess(), H = []; l.m.slice(0, t.i).forEach(x => { const f = c.fen(), ant = H.at(-1)?.m; H.push({ f, m: c.move(x), ant }) })
    const n = i => `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${l.m[i]}`, u = H.at(-1), guiado = t.modo === 'ver' || t.livro, minha = vez(t) === a.lado && t.i < l.m.length
    const px = guiado && minha && explica(c.fen(), l.m[t.i], u?.m)
    const erro = t.golpe && t.i === l.i + 1 ? `<p class="fala"><b>${n(t.i - 1)}</b> é um erro. ${l.v === 'mate' ? 'Dá para forçar o mate.' : 'Veja como castigar.'}</p>` : ''
    t.ult = [u && explica(u.f, u.m.san, u.ant), px].filter(Boolean).join(' ')
    $('#abx').innerHTML = `${aviso ? `<p class="fala av">${esc(aviso)}</p>` : ''}${guiado ? `${u && vez(t) === a.lado && !erro ? `<p class="fala dele"><b>${n(t.i - 1)}</b> ${esc(explica(u.f, u.m.san, u.ant))}</p>` : erro}${px ? `<p class="fala"><b>${n(t.i)}</b> ${esc(px)}</p>` : ''}` : aviso ? '' : erro || `<p class="fala">${minha ? 'Sua vez. Que lance vem agora?' : '&nbsp;'}</p>`}`
    $('#abm').textContent = lineText(START, l.m, t.i) || '\u00a0'; $('#abp').style.width = t.i / l.m.length * 100 + '%'
    if (guiado && minha && t.b) { const x = new Chess(c.fen()).move(l.m[t.i]); t.b.setas = t.modo === 'ver' ? [[x.from, x.to]] : null; t.b.draw() }
    if (cfg.ouvir && guiado && px) falar(px)
  }
  function segue(t) {
    if (T !== t) return
    if (t.i >= t.l.m.length) return acaba(t)
    if (vez(t) === t.a.lado) { t.b.active = true; return }
    t.b.active = false
    // Chega depressa ao ponto onde a linha começa a se separar.
    setTimeout(() => { if (T !== t || top().s !== 'linha' || !t.b.el.isConnected) return; t.b.play(t.l.m[t.i++]); som('passo'); mostra(t); segue(t) }, t.i < t.a.base.length - 1 ? 330 : 560)
  }
  function joga(t, m) {
    const quer = t.l.m[t.i]
    if (m.san === quer) { t.b.play(m.san); t.b.active = false; t.i++; t.tent = 0; som('passo'); mostra(t); return segue(t) }
    t.tent++; if (t.modo === 'cor') { t.err++; som('errado') }
    const el = t.b.el, fen = t.b.chess.fen(); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); t.b.draw()
    if (t.tent > 1 || t.modo === 'ver') { t.b.hint = new Chess(fen).move(quer).from; t.b.draw(); return mostra(t, `${m.san} não é desta linha. Mexa a peça destacada.`) }
    mostra(t, `Conferindo ${m.san}…`)
    // Diz se o lance da pessoa é bom em si, para ela não aprender que só existe um caminho.
    const c = new Chess(fen); c.move(m.san); const i = t.i
    Promise.all([evaluate(fen, 250), evaluate(c.fen(), 250)]).then(([x, y]) => { if (T !== t || t.i !== i || t.tent !== 1) return; const d = x.x - (1 - y.x); mostra(t, d < .05 ? `${m.san} também é bom, mas esta linha segue outro caminho.` : d < .13 ? `${m.san} é jogável, só que perde um pouco da vantagem. Tente outro.` : `${m.san} é um erro aqui${y.pv.length ? `: a resposta é ${new Chess(c.fen()).move({ from: y.best.slice(0, 2), to: y.best.slice(2, 4), promotion: y.best[4] }).san}` : ''}. Tente outro.`) }).catch(() => T === t && mostra(t, `${m.san} não é o lance desta linha. Tente outro.`))
  }
  function acaba(t) {
    setTimeout(() => {
      if (T !== t || top().s !== 'linha') return
      if (t.modo === 'ver') { t.fim = 'ver'; som('meio') }
      else if (t.err <= Math.max(1, Math.floor(t.l.m.length / 8))) {
        const id = cid(t.id), c = db.cards.get(id); t.fim = 'boa'; t.nova = !c; entra(t.a.k)
        if (!c) { const d = deck(); if (d.off) { const { off, ...x } = d; put('decks', x) } put('cards', { id, deckId: REP, type: 'chess', front: `**${t.a.nome}**\n\n${t.golpe ? nomeGolpe(t.l) : t.l.n}`, back: t.golpe ? `O erro foi ${lineText(START, t.l.m, t.l.i + 1).split(' ').slice(-2).join(' ')}. ${t.a.ideia}` : `${t.a.ideia} **Plano:** ${t.a.plano}`, fen: START, side: t.a.lado, moves: t.l.m, livro: true, topic: `${t.a.lado === 'w' ? 'Com as brancas' : 'Com as pretas'}::${t.a.nome}`, createdAt: Date.now(), fsrs: S.fresh(), visto: Date.now() }); const n = db.cards.get(id); S.answer(n, t.err ? 3 : 4, S.preview(n)[t.err ? 2 : 3], 0); t.pts = P.feito('Xadrez', 'linha'); P.moeda('ab:' + t.id, 5) }
        else { if (+new Date(c.fsrs.due) <= Date.now()) { const g = t.err ? 2 : 3; S.answer(c, g, S.preview(c)[g - 1], 0); P.hit('Xadrez', true, 'rev', cfg.goal || 20) } else P.hit('Xadrez', true, 'treino') }
        som('fim'); if (!t.err) confetti(false); U.replan(); U.conquistas?.()
      } else { t.fim = 'mal'; som('refazer') }
      draw(true)
    }, 500)
  }
  U.linhaErro = id => db.cards.get(cid(id))?.fsrs?.lapses || 0

  // ---------- plano a partir das partidas ----------
  V.planoAb = () => {
    const J = [...db.partidas.values()].filter(p => p.fonte !== 'app' && p.lances), by = {}
    for (const p of J) { if (!p.k) continue; const o = by[p.k] ??= { n: 0, pt: 0 }; o.n++; o.pt += p.res }
    const bloco = lado => { const n = J.filter(p => p.eu === lado).length, L = Object.entries(by).map(([k, o]) => ({ a: ab(k), ...o })).filter(o => o.a?.lado === lado && o.n >= Math.max(2, n * .03)).sort((x, y) => y.n * (1.2 - y.pt / y.n) - x.n * (1.2 - x.pt / x.n)).slice(0, 6); return L.length ? `<section class="block"><h2>${lado === 'w' ? 'De brancas' : 'De pretas'}</h2>${L.map(o => `<label class="chk"><input type="checkbox" data-pab="${o.a.k}" ${esc2.has(o.a.k) ? '' : 'checked'}> <span><b>${esc(o.a.nome)}</b><small>${pl(o.n, 'partida', 'partidas')}, ${Math.round(o.pt / o.n * 100)}% dos pontos</small></span></label>`).join('')}</section>` : '' }
    const h = bloco('w') + bloco('b')
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Plano de aberturas</h2></div><main class="form">${U.contasBox(true)}${J.length ? h ? `<p class="sub">Vindo de ${pl(J.length, 'partida sua', 'partidas suas')}. No topo está o que você mais joga e onde mais perde pontos.</p>${h}<button class="cta wide" data-a="pabOk">Pôr no meu repertório</button>` : '<p class="empty">Suas partidas ainda não repetem aberturas o bastante. Importe mais algumas.</p>' : '<p class="empty">Conecte uma conta para eu ver o que você joga de verdade. Dá para ligar o Chess.com e o Lichess ao mesmo tempo.</p>'}</main>`
  }
  const esc2 = new Set(); document.addEventListener('change', e => { const k = e.target.dataset?.pab; if (k) e.target.checked ? esc2.delete(k) : esc2.add(k) })

  Object.assign(A, {
    aberturas: v => go('aberturas', { f: v || '' }), abF: f => { top().f = f; draw() }, abN: n => { top().n = n; draw() }, aber: k => go('abertura', { k }),
    abRep: () => { const { k } = top(); if (noRep(k)) setCfg({ rep: rep().filter(x => x !== k) }); else { entra(k); toast('Está no seu repertório. A próxima linha aparece no treino de hoje.') } draw() },
    linha: id => { const x = linha(id), i = (x.golpe ? x.a.golpes : x.a.linhas).findIndex(l => l.id === id); if (!(x.golpe ? U.livreGolpe(i) : U.livreLinha(i))) return U.barraLinha(); T = null; go('linha', { id }) },
    abRever: () => { const a = ab(top().k), l = [...a.linhas, ...a.golpes].find(l => estado(l.id) === 'rever'); T = null; go('linha', { id: l.id, modo: 'cor' }) },
    abCor: () => { T = novo(T.id, 'cor'); draw(true) }, abVer: () => { T = novo(T.id, 'ver'); draw(true) }, abLivro: () => { if (!T) return; if (T.modo === 'ver') return toast('Nesta passada a explicação fica sempre aberta.'); T.livro = !T.livro; draw() },
    abDica: () => { if (!T?.b.active) return; if (T.modo === 'cor') T.err += .5; T.b.hint = new Chess(T.b.chess.fen()).move(T.l.m[T.i]).from; T.b.draw() },
    abNao: () => { const t = T; if (!t?.b.active) return; if (t.modo === 'cor') t.err++; const m = new Chess(t.b.chess.fen()).move(t.l.m[t.i]); joga(t, m) },
    abProx: () => { const { a } = T, v = top(); T = null; const px = a.linhas.find((l, i) => !sabe(l.id) && U.livreLinha(i)); back(); if (v.dia) return; if (px && top().s === 'abertura') draw(true) },
    abAnalisa: () => A.analisar({ moves: ab(top().k).base, flip: ab(top().k).lado === 'b' }), abAnalisaL: () => { const { l, a } = T; A.analisar({ moves: l.m, flip: a.lado === 'b' }) }, abJoga: () => U.jogaAbertura(ab(top().k)),
    planoAb: () => go('planoAb'), pabOk: () => { const K = [...document.querySelectorAll('[data-pab]:checked')].map(e => e.dataset.pab); if (!K.length) return toast('Marque pelo menos uma.', true); setCfg({ rep: [...new Set([...K, ...rep()])] }); back(); go('aberturas', { f: 'meu' }); toast(`${pl(K.length, 'abertura entrou', 'aberturas entraram')} no repertório`) },
  })
  void [del, sheet, closeSheet, nomePos]
}
