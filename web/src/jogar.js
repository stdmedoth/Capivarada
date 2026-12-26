// Aba Jogar: robôs, amigo ao lado e pessoas pela internet. Toda partida fica guardada em Minhas partidas.
import { icone, tabPartidas } from './icones.js'
import { db, cfg, setCfg, put } from './store.js'
import { esc } from './render.js'
import { Chess, START, lineText, miniTab } from './board.js'
import { POP } from './aber/telas.js'
import { Partida } from './partida.js'
import { ROBOS, lanceHumano, pausa } from './humano.js'
import { weakMove, evaluate, pronta, aquece } from './engine.js'
import { QUEM, boneco } from './elenco.js'
import { ABERTAS, ab, reconhece } from './aber/catalogo.js'
import { cara, meuVisual } from './loja.js'
import { ritmo } from './rede.js'
import { som, acordaSom } from './som.js'
import { confetti } from './fx.js'
import { Palco, maquina } from './palco.js'
import { fundo } from './cenario.js'
import { entrada } from './entrada.js'
import { deNome } from './duelista.js'
import * as P from './pontos.js'

export const TEMPOS = { livre: ['Sem relógio', 0, 0], '180+2': ['3 min + 2 s', 180, 2], '300+0': ['5 min', 300, 0], '600+0': ['10 min', 600, 0], '900+10': ['15 min + 10 s', 900, 10] }
const MOTIVO = { mate: 'xeque-mate', tempo: 'tempo esgotado', abandono: 'desistência', acordo: 'acordo', afogamento: 'afogamento', material: 'falta de material', repetição: 'repetição', '50 lances': 'regra dos 50 lances' }

export function jogar(U) {
  const { V, A, after, FLOOD, $, ic, I, btnIc, go, back, draw, top, toast, sheet, closeSheet, seg, pl, COLORS } = U
  const eloDe = k => ROBOS[k]?.[0] || 3000, placar = k => cfg.bots?.[k] || [0, 0, 0], nomeR = k => QUEM[k][0]
  let J = null // partida aberta: { P: Partida, tipo, ... }
  U.partidaAberta = () => J?.P && !J.P.acabou ? J : null

  // ---------- aba ----------
  /** Minhas partidas, no alto da aba: quem nunca abriu precisa entender para que serve. */
  const partidasCard = () => {
    const L = U.partidas(), u = L[0], R = L.slice(0, 5).reverse()
    return `<button class="meusP" data-a="partidas">${tabPartidas()}<span><b>Minhas partidas</b><small>${u ? `${pl(L.length, 'partida guardada', 'partidas guardadas')}. ${u.res === 1 ? 'Vitória' : u.res === 0 ? 'Derrota' : 'Empate'} contra ${esc(u.rival)} na última.` : 'Traga as suas do Chess.com ou do Lichess, reveja cada lance e descubra onde errou.'}</small>${u ? `<span class="ult5" role="img" aria-label="Últimas partidas: ${R.map(p => p.res === 1 ? 'vitória' : p.res === 0 ? 'derrota' : 'empate').join(', ')}">${R.map(p => `<i class="r${p.res === 1 ? 'v' : p.res === 0 ? 'd' : 'e'}">${p.res === 1 ? 'V' : p.res === 0 ? 'D' : 'E'}</i>`).join('')}</span>` : ''}</span>${ic('<path d="M9 5l7 7-7 7"/>', 22)}</button>`
  }
  V.jogar = () => {
    const E = Object.entries(ROBOS), atual = cfg.robo && ROBOS[cfg.robo] ? cfg.robo : 'tuca'
    return `<header class="hero sm comduo"><h1>Jogar</h1><button class="dq" data-a="duMexe" data-cena="parado" aria-label="Seu duelista"></button></header><main class="form">
    ${U.mesaCard()}${U.onlineBox()}${partidasCard()}
    <section class="block"><h2>Contra os robôs</h2><p class="tip">Eles abrem como gente, gostam de certos lances e erram como se erra naquele nível.</p><div class="robos">${E.map(([k, [e]]) => { const [v] = placar(k); return `<button data-a="robo" data-v="${k}" class="${k === atual ? 'on' : ''}"><span>${boneco(k, { cab: 1 })}</span><b>${esc(nomeR(k).replace(/^(Professor|Seu) /, ''))}</b><small>${e}${v ? ' ✓' : ''}</small></button>` }).join('')}<button data-a="robo" data-v="max"><span class="max">${ic(I.board, 34)}</span><b>Stockfish</b><small>Máxima</small></button></div></section>
    <div class="trs ilus"><button class="tr" data-a="local">${icone('dois')}<b>Dois jogadores aqui</b><small>Um celular, um tabuleiro</small></button><button class="tr" data-a="dDuelos">${icone('duelo')}<b>Duelo de táticas</b><small>Mesmos problemas para os dois</small></button><button class="tr" data-a="lendas">${icone('lenda')}<b>Enfrente a lenda</b><small>Decida no lugar de um campeão</small></button><button class="tr" data-a="trainer">${icone('posicao')}<b>Jogar uma posição</b><small>Cole um FEN ou os lances</small></button><button class="tr" data-a="analisar">${icone('analise')}<b>Tabuleiro de análise</b><small>Com a Stockfish ao lado</small></button></div></main>`
  }
  // ---------- preparar ----------
  let F = { lado: '?', tempo: 'livre', ab: '', cego: '' }
  const CEGO_T = { '': 'Todas as peças à vista.', disco: 'Você vê onde há peças, mas todas parecem iguais.', total: 'O tabuleiro fica vazio. Siga pelos lances escritos.' }
  const folhaR = k => { const [e, , t] = ROBOS[k] || [3000, '', 'A engine sem freio. Serve para apanhar e aprender.'], [v, em, d] = placar(k), n = k === 'max' ? 'Stockfish' : nomeR(k)
    sheet(`<div class="versus">${fundo()}<div class="dq" data-cena="parado"></div>${k === 'max' ? maquina() : boneco(k, { h: 'ok' })}</div><div class="quem"><h2>${esc(n)}</h2><p class="tip">Força ${k === 'max' ? 'máxima' : e}${v + em + d ? `. Contra você: ${pl(d, 'vitória', 'vitórias')}, ${pl(v, 'derrota', 'derrotas')} e ${pl(em, 'empate', 'empates')}` : ''}</p><p>${esc(t)}</p></div>
    <div class="fld"><span>Você joga de</span>${seg('jLado', [['w', 'Brancas'], ['?', 'Sorteio'], ['b', 'Pretas']], F.lado)}</div>${fichaAb(k)}<div class="fld"><span>Relógio</span><div class="scroll">${seg('jTempo', Object.entries(TEMPOS).map(([a, x]) => [a, x[0]]), F.tempo)}</div></div>
    <div class="fld"><span>Comentários do robô</span>${seg('jFalas', [['s', 'Ligados'], ['n', 'Desligados']], cfg.semFalas ? 'n' : 's')}</div>
    <div class="fld"><span>Às cegas</span>${seg('jCego', [['', 'Não'], ['disco', 'Disfarçadas'], ['total', 'Sem peças']], F.cego)}<p class="tip" id="cegoT">${CEGO_T[F.cego]}</p></div>
    <button class="cta wide gruda" data-a="jVai" data-v="${k}">Jogar</button>`); U.cenas(top()); aquece(450); acordaSom() }
  // ---------- escolha da abertura ----------
  const FENS = {}, fenAb = a => FENS[a.k] ??= (() => { const c = new Chess(); a.base.forEach(m => c.move(m)); return c.fen() })()
  const mini = a => miniTab(a ? fenAb(a) : START, a?.lado === 'b')
  /** A abertura na folha do robô: o desenho da posição, o nome e o botão de trocar. */
  const fichaAb = k => { const a = ab(F.ab); return `<div class="fld"><span>Abertura</span><div class="abR"><button data-a="abEsc" data-v="${k}">${mini(a)}<span><b>${a ? esc(a.nome) : 'Qualquer uma'}</b><small>${a ? esc(lineText(START, a.base)) : 'Toque para escolher uma e já começar nela'}</small></span>${a ? '' : `<i class="abS">${ic(I.back, 22)}</i>`}</button>${a ? `<button class="abX" data-a="abTira" data-v="${k}" aria-label="Tirar a abertura">${ic(I.x, 20)}</button>` : ''}</div></div>` }
  /** De volta à folha do robô, com a abertura à vista mesmo em telas baixas. */
  const voltaAb = k => { folhaR(k); $('.abR')?.scrollIntoView({ block: 'center' }) }
  let AE = null // { k: robô, f: aba, q: busca, g: grupos abertos }
  const cartaAb = a => `<button class="abC" data-a="abPoe" data-v="${a.k}" aria-pressed="${F.ab === a.k}">${mini(a)}<b>${esc(a.nome)}</b><small>${esc(lineText(START, a.base))}</small></button>`
  const gradeAb = L => `<div class="abG">${L.map(cartaAb).join('')}</div>`
  const listaAb = () => {
    const q = U.semAcento(AE.q).trim()
    if (q) { const L = ABERTAS.filter(a => q.split(/\s+/).every(w => U.semAcento(`${a.nome} ${a.base.join(' ')}`).includes(w))); return L.length ? gradeAb(L.slice(0, 40)) : '<p class="empty">Nada com esse nome. Tente parte dele, ou os lances: e4 c5.</p>' }
    if (AE.f === 'meu') return gradeAb(U.repertorio())
    if (AE.f === 'pop') return ['w', 'b'].map(l => `<section><h3>${l === 'w' ? 'Para jogar de brancas' : 'Para jogar de pretas'}</h3>${gradeAb([...POP].map(ab).filter(a => a?.lado === l))}</section>`).join('')
    // Lado inteiro: quatro de cada família à vista, as mais jogadas primeiro, e o resto quando a pessoa pedir.
    const L = ABERTAS.filter(a => a.lado === AE.f)
    return [...new Set(L.map(a => a.grupo))].map(g => { const M = L.filter(a => a.grupo === g).sort((x, y) => POP.has(y.k) - POP.has(x.k)), t = g.replace(/^(Brancas|Pretas): /, ''); return `<section><h3>${esc(t[0].toUpperCase() + t.slice(1))}</h3>${gradeAb(AE.g.has(g) ? M : M.slice(0, 4))}${!AE.g.has(g) && M.length > 4 ? `<button class="soft wide" data-a="abMais" data-v="${esc(g)}">Ver as ${M.length}</button>` : ''}</section>` }).join('')
  }
  const pintaAb = () => { $('#abE').innerHTML = listaAb() }
  document.addEventListener('input', e => { if (e.target.id !== 'abEq' || !AE) return; AE.q = e.target.value; $('.abFi').hidden = !!AE.q.trim(); pintaAb(); $('.sheet').scrollTop = 0 })

  // ---------- a partida ----------
  FLOOD.mesa = v => COLORS[4]
  V.mesa = v => `<div class="bar">${btnIc('jSai', 'x', 'Sair')}<h2>${esc(v.titulo || '')}</h2>${btnIc('visual', 'tinta', 'Aparência')}${btnIc('jGira', 'flip', 'Girar o tabuleiro')}</div><article class="face chess mesa" id="mesa"></article>`
  after.mesa = v => { if (J?.v === v && J.P) { $('#mesa').replaceWith(J.P.root); J.P.palco?.volta(); return } v.monta() }
  /** Cria a Partida dentro da tela atual e guarda para redesenhos não a perderem. */
  U.monta = (v, o) => { const r = $('#mesa'); J = { v: top(), tipo: v.tipo, P: null }; J.P = new Partida(r, { depois, aoPre: () => { if (!cfg.vPre) { setCfg({ vPre: 1 }); toast('Pré-lance marcado. Para cancelar, toque no tabuleiro.') } }, ...o }); J.P.palco = new Palco(J.P.$('.palcoM'), { eu: o.eu, ...o.palco }); return J }
  /** Guarda em Minhas partidas e mostra a cartela com revanche. */
  U.fechaPartida = (j, f, { rival, rr = 0, r = 0, revanche, nota = '', extra = '' }) => {
    const p = j.P, eu = p.eu === '*' ? 'w' : p.eu, ganhei = f.r === eu, emp = f.r === '=', id = 'app:' + Date.now().toString(36); if (p.H.length < (j.de ? j.de + 1 : 2)) { p.cartela(`<div class="fimI"><h2>Partida cancelada</h2><p>Nenhum dos dois chegou a jogar.</p><button class="cta wide" data-a="jSai">Fechar</button></div>`); return null }
    const tc = p.relogio ? `${p.relogio[0] / 1000}+${p.relogio[1] / 1000}` : ''
    const x = p.eu === '*' || p.fen !== START || j.livre ? null : U.guardaPartida({ id, fonte: 'app', eu, nome: cfg.profile?.name || 'Você', rival, r, rr, res: emp ? .5 : ganhei ? 1 : 0, fim: f.m, t: Date.now(), tc, ritmo: tc ? ritmo(tc) : 'livre', url: '', lances: p.san.join(' '), via: j.tipo })
    if (p.eu !== '*') { if (!j.livre) { P.hit('Xadrez', ganhei || emp, 'treino'); if (ganhei) P.feito('Xadrez', 'partida'); P.marca('jg'); U.conquistas?.() } som(ganhei ? 'medalha' : emp ? 'fim' : 'refazer'); if (ganhei) confetti(true); U.replan() }
    const t = p.eu === '*' ? emp ? 'Empate' : `${f.r === 'w' ? 'Brancas' : 'Pretas'} vencem` : emp ? 'Empate' : ganhei ? 'Você venceu' : 'Não foi desta vez'
    setTimeout(() => p.vivo && p.cartela(`<div class="fimI ${emp ? '' : ganhei ? 'ganhou' : 'perdeu'}"><h2>${t}</h2><p>Por ${MOTIVO[f.m] || f.m}.${nota ? ' ' + nota : ''}</p>${extra}${revanche ? `<button class="cta wide" data-a="jRevanche">${j.livre ? 'Tentar de novo' : 'Revanche'}</button>` : ''}${p.eu !== '*' && !ganhei && ultimoMeu(p, p.H.length) != null ? `<button class="soft wide" data-a="jRefaz">${j.tipo === 'robo' ? 'Voltar meu último lance' : 'Refazer meu último lance contra um robô'}</button>` : ''}<div class="row two">${x ? `<button class="soft" data-a="jAnalisa" data-v="${x.id}">Analisar</button>` : p.eu !== '*' ? '<button class="soft" data-a="jAnalisaL">Analisar</button>' : ''}<button class="soft" data-pa="fechaCartela">Ver tabuleiro</button></div></div>`), 700)
    p.palco?.acaba(emp ? .5 : ganhei ? 1 : 0); j.revanche = revanche; return x
  }
  // ---------- jogar a partir de uma posição ----------
  /** Quantos lances havia antes do último lance da pessoa, contando até n. null se ela ainda não jogou. */
  const ultimoMeu = (p, n) => { for (let i = Math.min(n, p.H.length) - 1; i >= 0; i--) if (p.H[i].color === p.eu) return i; return null }
  let D = null // { fen, san, eu, bot }
  /** Abre a escolha do robô para continuar daqui. Vale para partida que acabou, partida guardada e análise. */
  U.jogaDaqui = ({ fen = START, san = [], eu, bot }) => {
    const c = new Chess(fen); san.forEach(s => c.move(s)); let voltou = false
    // Partida encerrada nesta posição: volta até a pessoa ter um lance para fazer.
    if (c.isGameOver()) { san = san.slice(); while (san.length) { c.undo(); san.pop(); if (!c.isGameOver() && c.turn() === (eu || c.turn())) break } voltou = true; if (c.isGameOver()) return toast('A partida acabou nesta posição.') }
    D = { fen, san, eu: eu || c.turn(), bot: bot || (cfg.robo && ROBOS[cfg.robo] ? cfg.robo : 'tuca') }
    const n = c.fen().split(' ')[5], vez = c.turn() === 'w' ? 'brancas' : 'pretas'
    sheet(`<h2>Jogar daqui</h2><p>${voltou ? 'A partida tinha acabado, então voltei um pouco. ' : ''}Lance ${n}, vez das ${vez}. É um treino: sem relógio e sem mexer no seu placar.</p><div class="fld"><span>Você joga de</span>${seg('jdLado', [['w', 'Brancas'], ['b', 'Pretas']], D.eu)}</div><div class="fld"><span>Contra quem?</span><div class="robos">${Object.entries(ROBOS).map(([k, [e]]) => `<button data-a="jdVai" data-v="${k}" class="${k === D.bot ? 'on' : ''}"><span>${boneco(k, { cab: 1 })}</span><b>${esc(nomeR(k).replace(/^(Professor|Seu) /, ''))}</b><small>${e}</small></button>`).join('')}<button data-a="jdVai" data-v="max" class="${D.bot === 'max' ? 'on' : ''}"><span class="max">${ic(I.board, 34)}</span><b>Stockfish</b><small>Máxima</small></button></div></div>`); aquece(450); acordaSom()
  }
  const larga = () => { J?.P?.para(); J?.aoSair?.(); J = null }
  const daqui = p => ({ fen: p.fen, san: p.san.slice(0, p.v ?? p.H.length), eu: p.eu === '*' ? null : p.eu, bot: J?.tipo === 'robo' ? J.k : null })
  const depois = () => '<button class="soft" data-a="jDaqui">Jogar daqui</button>'
  const relogioDe = k => k === 'livre' ? null : [TEMPOS[k][1] * 1000, TEMPOS[k][2] * 1000]
  function contraRobo(k, lado, tmp, abre, troca, volta, cego = volta?.cego || '') {
    const eu = lado === '?' ? Math.random() < .5 ? 'w' : 'b' : lado, ele = eu === 'w' ? 'b' : 'w', n = k === 'max' ? 'Stockfish' : nomeR(k), a = ab(abre), meuR = cfg.pz?.r
    const v = { s: 'mesa', tipo: 'robo', titulo: volta?.livre ? `Treino contra ${n}` : a ? a.nome : `Contra ${n}`, monta: () => {
      const j = U.monta(v, { eu, nomes: { [eu]: cfg.profile?.name || 'Você', [ele]: k === 'max' ? n : `${n} (${eloDe(k)})` }, caras: { [eu]: cara(meuVisual()), [ele]: k === 'max' ? ic(I.board, 30) : `<span class="avatar">${boneco(k, { cab: 1 })}</span>` }, palco: { bot: k }, ...(volta?.fen ? { fen: volta.fen } : {}), relogio: relogioDe(tmp), lances: volta ? volta.san : a ? a.base : [], cego,
        botoes: p => `${cego ? '<button class="soft" data-a="jEspia">Espiar</button>' : '<button class="soft" data-a="jDica">Dica</button>'}<button class="soft" data-a="jVolta" ${p.H.length < 2 ? 'disabled' : ''}>Voltar</button><button class="soft" data-a="jDesiste">Desistir</button>`, aoJogar: m => { guardaMesa(j); j.P.palco.meuLance(j.P, m); responde(j) },
        aoFim: f => { if (j.posse) setCfg({ mesa: null }); const c = placar(k), i = f.r === '=' ? 1 : f.r === eu ? 0 : 2; if (!j.ajuda && j.P.H.length > 8) setCfg({ bots: { ...cfg.bots, [k]: c.map((x, q) => x + (q === i)) } }); const nc = cego && !j.livre ? notaCega(j, i) : ''; U.fechaPartida(j, f, { rival: n, rr: k === 'max' ? 0 : eloDe(k), revanche: volta?.livre ? () => { larga(); contraRobo(k, eu, 'livre', '', true, { ...volta, san: volta.livre }) } : () => contraRobo(k, ele, tmp, abre && a.lado === eu ? '' : abre, true, undefined, cego), nota: nc || volta?.livre ? nc || 'Foi um treino, não conta no placar.' : j.ajuda && f.r === eu ? 'Com ajuda, não conta no placar.' : '' }) } })
      j.k = k; j.eu = eu; j.tmp = tmp; j.abre = abre || ''; j.livre = volta?.livre; j.de = volta?.livre?.length || 0; j.fen = volta?.fen; j.cego = cego; j.viu = volta?.viu || 0
      // Um treino nunca toma o lugar de uma partida de verdade que ficou no meio.
      j.posse = !j.livre || !cfg.mesa || !!cfg.mesa.livre
      if (volta) { j.ajuda = volta.ajuda; if (j.P.t && volta.t) { j.P.t = { ...volta.t }; j.P.anda = Date.now() } j.P.pinta(); pronta().catch(() => 0); j.P.palco.uma('oi'); if (j.P.vez !== eu) responde(j); return }
      entrada({ eu, nomes: [cfg.profile?.name || 'Você', n], subs: [eu === 'w' ? 'Brancas' : 'Pretas', `${eu === 'w' ? 'Pretas' : 'Brancas'}, força ${k === 'max' ? 'máxima' : eloDe(k)}`], bot: k, curta: troca }).then(() => { pronta().catch(() => 0); if (j.P.morta) return; j.P.palco.uma('oi'); j.P.palco.acorda(j.P); if (j.P.vez !== eu) responde(j) })
    } }
    if (troca) back(); go('mesa', v)
  }
  /** Fecha a conta de uma partida às cegas: quantas espiadas, e se foi o melhor resultado até aqui. */
  const notaCega = (j, i) => {
    const r = cfg.rec?.cegas || {}, m = r[j.cego] || { v: 0, e: 0, d: 0 }, q = 'ved'[i], bom = i === 0 && !j.ajuda && j.P.H.length > 8, novo = bom && (m.m == null || j.viu < m.m)
    if (!j.ajuda && j.P.H.length > 8) setCfg({ rec: { ...cfg.rec, cegas: { ...r, [j.cego]: { ...m, [q]: m[q] + 1, ...(novo ? { m: j.viu } : {}) } } } })
    return `${j.viu ? `Você espiou ${pl(j.viu, 'vez', 'vezes')}.` : 'Você não espiou nenhuma vez.'}${novo && m.m != null ? ` Seu melhor até aqui: antes eram ${m.m}.` : bom && !novo ? ` Seu recorde é ${m.m}.` : ''}`
  }
  /** A partida contra o robô fica guardada a cada lance: fechar o app, receber uma ligação ou sair não perde nada. */
  const guardaMesa = j => { const p = j.P; if (p.acabou || !j.posse || p.H.length < 2) return; setCfg({ mesa: { k: j.k, ...(j.livre ? { livre: j.livre, fen: j.fen } : {}), eu: j.eu, tmp: j.tmp, abre: j.abre, san: p.san, ajuda: j.ajuda || 0, ...(j.cego ? { cego: j.cego, viu: j.viu } : {}), at: Date.now(), ...(p.t ? { t: { w: Math.max(1000, p.relogioDe('w')), b: Math.max(1000, p.relogioDe('b')) } } : {}) } }) }
  /** O cartão que chama de volta. Aparece em Jogar e em Hoje. */
  U.mesaCard = () => { const m = cfg.mesa; if (!m || !(m.k === 'max' || ROBOS[m.k])) return ''; return `<button class="resume" style="--c:#8FA4FF" data-a="jRetoma"><i>${m.k === 'max' ? ic(I.board, 30) : boneco(m.k, { cab: 1 })}</i><span><b>Continuar a partida${m.cego ? ' às cegas' : ''}</b><small>Contra ${m.k === 'max' ? 'Stockfish' : nomeR(m.k)}, no lance ${(+m.fen?.split(' ')[5] || 1) + Math.floor((m.san.length + (m.fen?.split(' ')[1] === 'b' ? 1 : 0)) / 2)}</small></span></button>` }
  // No relógio, o tempo para enquanto o app está em segundo plano: contra robô, uma ligação não pode custar a partida.
  document.addEventListener('visibilitychange', () => { const j = J, p = j?.P; if (!p || j.tipo !== 'robo' || p.acabou) return; if (document.hidden) { guardaMesa(j); if (p.t && p.anda) { p.t[p.vez] = p.relogioDe(p.vez); p.anda = 0; j.pausa = 1 } } else if (j.pausa) { j.pausa = 0; p.anda = Date.now() } })
  async function responde(j) {
    const p = j.P, n = p.H.length; if (p.acabou || p.eu === p.vez) return
    try {
      const t0 = Date.now(), [e, jeito] = ROBOS[j.k] || [3000, 'natural'], info = {}, pensa = setTimeout(() => p.palco.h === 'ok' && p.palco.humor('pensa'), 700), ev = j.k === 'max' && await evaluate(p.c.fen(), 700); if (ev) info.x = info.meu = ev.x
      const m = ev ? ev.best : await lanceHumano(p.c.fen(), e, { jeito, hist: p.fen === START ? p.san : null, info })
      const falta = pausa(n, e) * (p.t && p.relogioDe(p.vez) < 3e4 ? .25 : 1) - (Date.now() - t0); if (falta > 0) await new Promise(r => setTimeout(r, falta))
      clearTimeout(pensa); if (p.palco.h === 'pensa') p.palco.humor('ok'); if (p.morta || p.acabou || p.H.length !== n) return
      const x = p.aplica(m); if (x && !p.acabou) guardaMesa(j); const r = p.H.length > 5 && p.H.length < 14 && p.fen === START ? reconhece(p.san, p.eu).nome : ''; if (x) p.palco.lanceDele(p, x, { antes: j.x, agora: info.x, abertura: r && r.split(/[:,]/)[0] }); j.x = info.meu
      j.tropecos = 0
    } catch (x) {
      // O robô nunca deixa a pessoa esperando: tenta mais uma vez e, se a engine não abrir, joga um lance qualquer que seja válido.
      console.error(x); if (p.morta || p.acabou || p.H.length !== n) return
      if ((j.tropecos = (j.tropecos || 0) + 1) < 2) return setTimeout(() => !p.morta && p.H.length === n && responde(j), 1200)
      const L = p.c.moves({ verbose: true }), T = L.filter(m => m.captured), m = (T.length ? T : L)[Math.random() * (T.length || L.length) | 0]; if (m && p.aplica(m.san) && !p.acabou) guardaMesa(j)
    }
  }
  U.jogaAbertura = a => { F.ab = a.k; F.lado = a.lado; const r = cfg.pz?.r || 1000, k = Object.entries(ROBOS).sort((x, y) => Math.abs(x[1][0] - r) - Math.abs(y[1][0] - r))[0][0]; folhaR(k) }
  const sai = () => { J?.P?.para(); J?.aoSair?.(); J = null; back() }
  document.addEventListener('keydown', e => { if (e.target.matches?.('input,textarea,select') || top().s !== 'mesa') return; const k = { ArrowLeft: 'ant', ArrowRight: 'pro' }[e.key]; if (k) J?.P?.anda1(k) })
  Object.assign(A, {
    robo: k => { setCfg({ robo: k }); folhaR(k) }, jLado: (l, el) => { F.lado = l; el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)) }, jTempo: (l, el) => { F.tempo = l; el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)) },
    jFalas: (l, el) => { setCfg({ semFalas: l === 'n' }); el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)) },
    plAbre: () => Palco.atual?.bandeja(), plReage: i => Palco.atual?.reage(+i), plToca: () => { const q = Palco.atual; if (!q || q.fim) return; som('cutuca', 5); q.diz('toque', { sempre: true }) },
    jVai: k => { closeSheet(); const x = { ...F }; F.ab = ''; contraRobo(k, x.lado, x.tempo, x.ab, false, undefined, x.cego) },
    abEsc: k => {
      AE = { k, f: U.repertorio().length ? 'meu' : 'pop', q: '', g: new Set() }
      sheet(`<div class="abT"><div class="abH">${btnIc('abVolta', 'back', 'Voltar')}<h2>Escolha a abertura</h2></div><div id="abB"></div><div class="scroll abFi">${seg('abAba', [...(U.repertorio().length ? [['meu', 'Meu repertório']] : []), ['pop', 'Mais jogadas'], ['w', 'De brancas'], ['b', 'De pretas']], AE.f)}</div></div><div id="abE" class="abL"></div>`)
      // A busca entra depois: assim a folha não abre o teclado sozinha.
      $('#abB').innerHTML = '<input type="search" id="abEq" placeholder="Buscar: siciliana, londres, e4 c5" aria-label="Buscar abertura" autocomplete="off">'; pintaAb()
    },
    abAba: (f, el) => { AE.f = f; el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); pintaAb(); $('.sheet').scrollTop = 0 },
    abMais: g => { AE.g.add(g); pintaAb() }, abVolta: () => voltaAb(AE.k), abTira: k => { F.ab = ''; voltaAb(k) },
    abPoe: x => { const a = ab(x); F.ab = x; F.lado = a.lado; voltaAb(AE.k) },
    jCego: (l, el) => { F.cego = l || ''; el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); $('#cegoT').textContent = CEGO_T[F.cego] },
    jEspia: () => { const j = J; if (j?.P?.espia()) { j.viu++; guardaMesa(j) } },
    /** Vem do curso: escolhe o modo e abre a aba Jogar, para a pessoa escolher o robô. */
    cegoJoga: m => { F.cego = m; const r = (cfg.pz?.r || 800) - 200, k = cfg.robo && ROBOS[cfg.robo] ? cfg.robo : Object.entries(ROBOS).sort((x, y) => Math.abs(x[1][0] - r) - Math.abs(y[1][0] - r))[0][0]; folhaR(k) },
    local: () => sheet(`<h2>Dois jogadores aqui</h2><p>Passem o celular a cada lance.</p><div class="fld"><span>Relógio</span><div class="scroll">${seg('jTempo', Object.entries(TEMPOS).map(([a, x]) => [a, x[0]]), F.tempo)}</div></div><button class="cta wide" data-a="localVai">Começar</button>`),
    localVai: () => { closeSheet(); const v = { tipo: 'local', titulo: 'Dois jogadores', monta: () => { const j = U.monta(v, { eu: '*', nomes: { w: 'Brancas', b: 'Pretas' }, palco: { vis: deNome('visita') }, aoJogar: m => { const D = m.color === 'w' ? j.P.palco.Deu : j.P.palco.Dele; if (m.captured && m.captured !== 'p') D.reage(m.captured === 'q' ? 'palmas' : 'ginga'); else if (j.P.c.inCheck()) D.reage('vem') }, relogio: relogioDe(F.tempo), botoes: p => `<button class="soft" data-a="jVolta" ${p.H.length ? '' : 'disabled'}>Voltar</button><button class="soft" data-a="jEmpata">Empate</button><button class="soft" data-a="jDesiste">Desistir</button>`, aoFim: f => U.fechaPartida(j, f, { rival: '', revanche: () => { back(); A.localVai() } }) }); entrada({ eu: 'w', nomes: ['Brancas', 'Pretas'], subs: ['Começam', 'Respondem'], vis: deNome('visita') }) } }; go('mesa', v) },
    jSai: () => { const p = J?.P; if (!p || p.acabou || p.H.length < 2) return sai(); sheet(`<h2>Sair da partida?</h2><p>${J.tipo === 'online' ? 'Conta como desistência.' : J.tipo === 'robo' && J.posse ? 'Ela fica guardada. Para continuar, toque nela em Jogar.' : 'Ela não fica guardada.'}</p><button class="danger solid" data-a="jSaiSim">Sair</button><button class="ghost" data-a="closeSheet">Continuar jogando</button>`) },
    jSaiSim: () => { closeSheet(); if (J?.tipo === 'robo') guardaMesa(J); J?.desiste?.(); sai() }, jRetoma: () => { const m = cfg.mesa; if (!m) return; closeSheet(); contraRobo(m.k, m.eu, m.tmp, m.abre, false, m) }, jGira: () => { const p = J?.P; if (p) { p.b.flip = !p.b.flip; p.b.draw(); const [a, b] = p.root.querySelectorAll('.faixa'), m = p.root.querySelector('.mesaP'); p.root.insertBefore(b, m); m.after(a) } },
    jDica: async () => { const j = J, p = j?.P; if (!p?.minha || j.pensa) return; j.pensa = 1; j.ajuda = 1; const n = p.H.length; const e = await evaluate(p.c.fen(), 500).catch(() => null); j.pensa = 0; if (!e || p.H.length !== n || p.v != null) return; p.b.setas = [[e.best.slice(0, 2), e.best.slice(2, 4), 'ok']]; p.b.draw(); p.palco.diz('dica', { n: p.H.length }) },
    jVolta: () => { const j = J, p = j.P; if (p.acabou) return; if (p.eu === '*') return p.volta(1); if (p.eu !== p.vez) return; j.ajuda = 1; j.x = null; p.volta(2); p.palco.diz('volta', { n: p.H.length + 3 }) },
    jDesiste: () => sheet('<h2>Desistir?</h2><button class="danger solid" data-a="jDesisteSim">Desistir</button><button class="ghost" data-a="closeSheet">Continuar</button>'),
    jDesisteSim: () => { closeSheet(); const p = J.P; if (J.desiste) return J.desiste(); const q = p.eu === '*' ? p.vez : p.eu; p.termina({ r: q === 'w' ? 'b' : 'w', m: 'abandono' }) }, jEmpata: () => J.P.termina({ r: '=', m: 'acordo' }),
    jDaqui: () => { const p = J?.P; if (p) U.jogaDaqui(daqui(p)) },
    jRefaz: () => { const p = J?.P; if (!p) return; const san = p.san.slice(0, ultimoMeu(p, p.H.length)), x = { fen: p.fen, san, eu: p.eu }; if (J.tipo !== 'robo') return U.jogaDaqui(x); D = { ...x, bot: J.k }; A.jdVai(J.k) },
    jdLado: (l, el) => { D.eu = l; el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)) },
    jdVai: k => { const d = D; if (!d) return; D = null; closeSheet(); const deMesa = top().s === 'mesa'; if (deMesa) larga(); contraRobo(k, d.eu, 'livre', '', deMesa, { fen: d.fen === START ? undefined : d.fen, san: d.san, livre: d.san, ajuda: 1 }) },
    jAnalisaL: () => { const p = J?.P; if (!p) return; const v = { raiz: p.fen, L: p.san, i: p.H.length, flip: p.eu === 'b' }; larga(); back(); go('analisar', v) },
    jRevanche: () => { const f = J?.revanche; if (f) f() }, jAnalisa: id => { J?.P?.para(); J?.aoSair?.(); J = null; back(); go('ptJogo', { id }) },
  })
  U.voltaMesa = () => { if (top().s === 'mesa' && J?.P && !J.P.acabou && J.P.H.length > 1) { A.jSai(); return true } if (top().s === 'mesa') { J?.P?.para(); J?.aoSair?.(); J = null } return false }
  void [db, put, Chess, weakMove]
}
