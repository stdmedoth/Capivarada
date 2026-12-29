// Jogar contra pessoas. O servidor guarda os lances e o relógio; a tela pergunta por novidades uma vez por segundo.
import { cfg } from './store.js'
import { esc } from './render.js'
import { Partida } from './partida.js'
import { cara, meuVisual } from './loja.js'
import { deCodigo, deNome } from './duelista.js'
import { TEMPOS } from './jogar.js'
import { som } from './som.js'
import { boneco } from './elenco.js'
import { entrada } from './entrada.js'

export function online(U) {
  const { V, A, after, $, ic, I, btnIc, go, back, draw, top, toast, fail, sheet, closeSheet } = U
  const rpc = (f, o = {}) => U.cloudCall('POST', 'rpc/' + f, o), pode = () => U.liberado() && !!cfg.social?.apelido
  let info = null, lido = 0, vaga = null // vaga: partida em espera
  const ler = async () => { if (!pode() || Date.now() - lido < 15000) return; lido = Date.now(); try { info = await rpc('minha_partida'); if (top().s === 'jogar') draw() } catch { /* sem rede */ } }
  U.onlineBox = () => {
    ler(); if (U.menor()) return ''
    if (!U.cloudOn()) return `<section class="block"><h2>Jogar online</h2><p>Este APK foi montado sem o endereço do servidor. Com ele ligado, você joga contra pessoas daqui.</p></section>`
    if (U.signed() && !U.podeConta()) return U.faltaIdade()
    if (!pode()) return `<section class="block"><h2>Jogar online</h2><p>${U.signed() ? 'Escolha um apelido para os outros verem.' : 'Entre na sua conta para jogar contra pessoas.'}</p><button class="cta wide" data-a="${U.signed() ? 'priv' : 'login'}">${U.signed() ? 'Escolher apelido' : 'Entrar ou criar conta'}</button></section>`
    return `<section class="block online"><h2>Jogar online${info?.r ? ` <em>${info.r}</em>` : ''}</h2>${info?.jogo ? '<button class="cta wide" data-a="onVolta">Voltar para a partida</button>' : ''}<div class="tempos">${Object.entries(TEMPOS).filter(([k]) => k !== 'livre').map(([k, t]) => `<button data-a="onProcura" data-v="${k}"><b>${t[0].replace(' min', '').replace(' s', '')}</b><small>${t[1] < 480 ? 'Blitz' : 'Rápida'}</small></button>`).join('')}</div>${info?.esperando ? `<p class="tip">${info.esperando === 1 ? 'Uma pessoa esperando' : info.esperando + ' pessoas esperando'} agora.</p>` : ''}<div class="row two"><button class="soft" data-a="onAmigo">Criar código</button><button class="soft" data-a="onCodigo">Usar código</button></div></section>`
  }
  /** Repete f enquanto a tela v estiver aberta. */
  const ciclo = (v, ms, f, saiu) => { let ocupado = false; const t = setInterval(async () => { if (top() !== v || v.parou) { clearInterval(t); return top() !== v && saiu?.() } if (ocupado || document.hidden && v.s === 'procura') return; ocupado = true; try { await f(); v.falhas = 0 } catch { v.falhas = (v.falhas || 0) + 1 } ocupado = false }, ms); return t }
  // ---------- esperar ----------
  V.procura = v => `<div class="bar">${btnIc('back', 'x', 'Cancelar')}<h2></h2></div><main class="form salaEspera">${boneco('capi', { h: 'pensa' })}<div class="centro"><h1>${v.g.codigo ? 'Mande o código' : 'Procurando rival'}</h1><p>${v.g.codigo ? 'Quem digitar em Jogar, Usar código, entra direto.' : `${TEMPOS[v.k][0]}. Quanto mais tempo passa, mais longe do seu rating eu procuro.`}</p>${v.g.codigo ? `<b class="codigoP">${v.g.codigo.toUpperCase()}</b><button class="cta wide" data-a="onManda">Enviar convite</button>` : '<span class="pontos"><i></i><i></i><i></i></span>'}</div></main>`
  after.procura = v => { if (v.liga) return; v.liga = 1; ciclo(v, 2000, async () => { const [seg, acr] = v.k.split('+').map(Number); let g = await rpc('partida_estado', { qual: v.g.id }); if (!g && !v.g.codigo || g?.estado === 'espera' && !g.codigo && ++v.voltas % 3 === 0) { const h = await rpc('partida_procurar', { seg, acr }); if (h) { v.g = h; g = h } } if (top() !== v) return; if (g?.estado === 'jogo') { v.parou = v.achou = true; back(); abre(g) } }, () => { if (!v.achou) rpc('partida_acao', { qual: v.g.id, o: 'cancelar' }).catch(() => 0) }); v.voltas = 0 }
  const procura = async (k, amigo) => { const [seg, acr] = k.split('+').map(Number); try { const g = await rpc('partida_procurar', { seg, acr, amigo: !!amigo }); if (!g) return toast('Sua conta não pode jogar agora.', true); g.estado === 'jogo' ? abre(g) : go('procura', { g, k }) } catch (e) { fail(e) } }
  // ---------- jogar ----------
  const pessoa = (g, q) => { const x = g[q] || {}; return [`${x.apelido ? '@' + x.apelido : 'Rival'} (${x.r ?? '?'})`, cara(q === g.eu ? meuVisual() : x.boneco ? deCodigo(x.boneco) : deNome(x.apelido || 'rival'))] }
  const visual = (g, q) => { const x = g[q] || {}; return x.boneco ? deCodigo(x.boneco) : deNome(x.apelido || 'rival') }
  function abre(g) { if (!g.n) { const e = g.eu === 'w' ? 'b' : 'w', x = q => `${q === 'w' ? 'Brancas' : 'Pretas'}, ${g[q]?.r ?? '?'}`; entrada({ eu: g.eu, nomes: [g[g.eu]?.apelido ? '@' + g[g.eu].apelido : 'Você', g[e]?.apelido ? '@' + g[e].apelido : 'Rival'], subs: [x(g.eu), x(e)], vis: visual(g, e) }) } else som('medalha', 1); const v = { tipo: 'online', titulo: '', monta: () => monta(top(), g) }; go('mesa', v) }
  function monta(v, g0) {
    let g = g0, enviando = false, viuFim = false; const ele = g.eu === 'w' ? 'b' : 'w', [nw, cw] = pessoa(g, 'w'), [nb, cb] = pessoa(g, 'b')
    const j = U.monta(v, { eu: g.eu, nomes: { w: nw, b: nb }, caras: { w: cw, b: cb }, palco: { vis: visual(g, ele), aoReagir: i => rpc('partida_acao', { qual: g.id, o: 'r' + i }).catch(() => 0) }, relogio: g.base ? [g.base * 1000, g.mais * 1000] : null, semBandeira: true,
      botoes: () => g.empate === ele ? '<button class="cta" data-a="onEmpate">Aceitar empate</button><button class="soft" data-a="onRecusa">Recusar</button>' : `<button class="soft" data-a="onEmpate" ${g.empate === g.eu ? 'disabled' : ''}>${g.empate === g.eu ? 'Empate oferecido' : 'Empate'}</button><button class="soft" data-a="jDesiste">Desistir</button>`,
      aoJogar: m => envia(m), aoFim: () => {} }), p = j.P
    j.acao = async o => { try { const r = await rpc('partida_acao', { qual: g.id, o }); if (r) chega(r) } catch (e) { fail(e) } }; j.desiste = () => j.acao('desistir'); j.g = () => g
    // O fim é sempre o do servidor: evita que os dois lados vejam resultados diferentes.
    p.termina = () => { p.b.active = false }
    const acerta = () => { if (!p.t) return; p.t = { w: g.w_ms, b: g.b_ms }; p.anda = g.estado === 'jogo' && g.n > 1 ? Date.now() : 0 }
    async function envia(m, vez = 0) {
      enviando = true; const n = p.H.length - 1, f = m.san.endsWith('#') ? ['mate', p.eu] : p.c.isStalemate() ? ['afogamento', '='] : p.c.isInsufficientMaterial() ? ['material', '='] : p.c.isThreefoldRepetition() ? ['repetição', '='] : p.c.isDrawByFiftyMoves() ? ['50 lances', '='] : [null, null]
      try { const r = await rpc('partida_lance', { qual: g.id, quantos: n, lance: m.lan, m: f[0], r: f[1] }); enviando = false; if (r) chega(r) } catch (e) { if (vez < 6 && !p.morta) return setTimeout(() => envia(m, vez + 1), 1200); enviando = false; fail(e) }
    }
    function chega(r) {
      if (p.morta || r.id !== g.id || r.n < g.n) return; const era = g; g = r; const L = r.lances.split(' ').filter(Boolean)
      for (let i = p.H.length; i < L.length; i++) if (!p.aplica(L[i])) { p.para(); return p.cartela('<div class="fimI"><h2>Partida interrompida</h2><p>O outro aparelho mandou um lance impossível.</p><button class="cta wide" data-a="jSai">Fechar</button></div>') }
      const re = r.reac?.[ele]; if (re && re[1] > (p.rn ?? 0)) { if (p.rn != null && !cfg.semReacao) p.palco.chega(re[0]) } p.rn = re?.[1] || 0
      acerta(); if (era.empate !== r.empate) { if (r.empate === ele) { som('meio'); toast(`${pessoa(g, ele)[0]} oferece empate`) } p.pinta() }
      $('.v-mesa .bar h2') && ($('.v-mesa .bar h2').textContent = r.ausente ? 'O rival perdeu a conexão…' : '')
      if (r.estado === 'fim' && !viuFim) { viuFim = true; p.acabou = { r: r.res, m: r.motivo }; clearInterval(p.tic); p.b.active = false; p.pinta(); const nota = r.motivo === 'sumiu' ? '' : '', d = r.d; U.fechaPartida(j, { r: r.res, m: r.motivo === 'sumiu' ? 'abandono' : r.motivo }, { rival: r[ele]?.apelido || 'Rival', rr: r[ele]?.r, r: r[r.eu]?.r, nota, extra: d ? `<p class="ptsend">${d > 0 ? '+' : ''}${d} no rating</p>` : '', revanche: () => { j.acao('revanche'); const b = $('.fimP .cta'); if (b) { b.disabled = true; b.textContent = 'Esperando o rival…' } } }) }
      if (r.quer === ele && !r.proxima && era.quer !== ele) { const b = $('.fimP .cta'); if (b && !b.disabled) b.textContent = 'Aceitar revanche'; toast('O rival quer revanche') }
      if (r.proxima && !v.parou) { v.parou = true; rpc('partida_estado', { qual: r.proxima }).then(x => { if (!x || top() !== v) return; p.para(); back(); abre(x) }, fail) }
    }
    g.lances.split(' ').filter(Boolean).forEach(l => p.aplica(l)); acerta(); p.pinta()
    let pula = 0, quietoDesde = Date.now(), nAntes = -1
    ciclo(v, 1000, async () => { if (enviando) return; if (p.H.length !== nAntes) { nAntes = p.H.length; quietoDesde = Date.now(); pula = 0 } if (pula-- > 0) return; const parada = Date.now() - quietoDesde; pula = g.estado !== 'jogo' ? 2 : p.vez === p.eu ? 2 : parada > 40000 ? 2 : parada > 15000 ? 1 : 0; const r = await rpc('partida_estado', { qual: g.id }); if (r && !enviando) chega(r); if (v.falhas === 0 && v.caiu) { v.caiu = 0; toast('Conexão de volta') } }); j.aoSair = () => { v.parou = true; lido = 0 }
  }
  Object.assign(A, {
    onProcura: k => procura(k), onVolta: () => abre(info.jogo), onAmigo: () => sheet(`<h2>Jogar com um amigo</h2><p>Escolha o ritmo. Não vale rating.</p><div class="tempos">${[...Object.entries(TEMPOS).filter(([k]) => k !== 'livre'), ['0+0', ['Sem relógio']]].map(([k, t]) => `<button data-a="onCria" data-v="${k}"><b>${t[0]}</b></button>`).join('')}</div>`),
    onCria: k => { closeSheet(); procura(k, true) }, onManda: () => U.fora(`Bora uma partida de xadrez no Capivarada? Abra Jogar, toque em Usar código e digite ${top().g.codigo.toUpperCase()}`),
    onCodigo: () => sheet('<h2>Entrar com código</h2><label class="fld"><span>Código da partida</span><input id="onc" maxlength="8" autocapitalize="characters" autocomplete="off"></label><button class="cta wide" data-a="onEntra">Entrar</button>'),
    onEntra: async () => { const c = $('#onc').value.trim(); if (!/^[0-9a-f]{6}$/i.test(c)) return toast('São 6 letras e números.', true); try { const g = await rpc('partida_entrar', { cod: c }); if (!g) return toast('Esse código não vale mais, ou é seu.', true); closeSheet(); abre(g) } catch (e) { fail(e) } },
    onEmpate: () => U.partidaAberta()?.acao('empate'), onRecusa: () => U.partidaAberta()?.acao('recusar'),
  })
  void [ic, I, esc, Partida, vaga]
}
