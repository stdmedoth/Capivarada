// Minhas partidas: contas ligadas, filtros, estatísticas, análise e o tabuleiro livre.
import { db, cfg, setCfg, put, del, newDeck } from './store.js'
import { esc } from './render.js'
import { Board, Chess, START, lineText, goodFen, parseLine } from './board.js'
import { variasLinhas, desiste } from './engine.js'
import { score, pvText } from './play.js'
import { explica } from './explica.js'
import { ritmoCC, busca, dePgn, RITMO } from './rede.js'
import { analisa, TIPO, chance } from './analise.js'
import { ab, reconhece, nomePos } from './aber/catalogo.js'
import { boneco } from './elenco.js'
import { som } from './som.js'
import * as S from './sched.js'
import * as P from './pontos.js'

const SITE = { chesscom: 'Chess.com', lichess: 'Lichess', app: 'Aqui no app', pgn: 'PGN' }, num = v => Math.round(v).toLocaleString('pt-BR')
const uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
export const DECK_ERROS = 'd:erros'
/** Um erro da partida como exercício: achar um lance melhor naquela posição. */
export function exercicio(p, i, a = p.an) {
  const M = p.lances.split(' '), c = new Chess(); M.slice(0, i).forEach(m => c.move(m)); let bom = ''; try { bom = new Chess(c.fen()).move(uci(a.b[i])).san } catch { return null }
  return { type: 'endgame', goal: 'plan', n: 1, front: `Contra ${p.rival}, você jogou ${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${M[i]}. Ache um lance melhor.`, jogado: M[i], bom, fen: c.fen(), side: p.eu, back: `O melhor era **${bom}**. ${explica(c.fen(), bom, null)}`, ref: p.id, lance: i }
}

export function partidas(U) {
  const { V, A, after, $, ic, I, btnIc, go, back, draw, top, toast, fail, sheet, closeSheet, seg, pl, addCards, pickFile } = U
  const todas = () => [...db.partidas.values()].sort((a, b) => b.t - a.t), contas = () => cfg.contas || {}
  U.partidas = todas
  U.guardaPartida = p => { const r = reconhece(p.lances.split(' '), p.eu); put('partidas', { ...p, k: r.k, ab: r.nome, eco: r.eco, n: p.lances.split(' ').length }); return db.partidas.get(p.id) }

  // ---------- contas ----------
  let indo = ''; const tem = f => { for (const p of db.partidas.values()) if (p.fonte === f) return true; return false } // aparelho novo: a conta veio, as partidas ainda não
  async function importa(fonte, quieto) {
    const c = contas()[fonte]; if (!c || indo) return 0; indo = fonte; if (!quieto) draw()
    try {
      const L = await busca(fonte, c.nome, { max: c.em ? 300 : 200, desde: tem(fonte) ? c.ate || 0 : 0, passo: n => { const e = $('#imp'); if (e) e.textContent = `${n} partidas…` } }), novas = L.filter(p => !db.partidas.has(p.id))
      if (novas.length) put('partidas', novas.map(p => { const r = reconhece(p.lances.split(' '), p.eu); return { ...p, k: r.k, ab: r.nome, eco: r.eco, n: p.lances.split(' ').length } }))
      const u = L[0]; setCfg({ contas: { ...contas(), [fonte]: { ...contas()[fonte], nome: u?.nome || c.nome, em: Date.now(), ate: Math.max(c.ate || 0, ...L.map(p => p.t)) } } })
      if (!quieto) toast(novas.length ? `${pl(novas.length, 'partida importada', 'partidas importadas')}` : 'Nenhuma partida nova'); return novas.length
    } catch (e) { if (!quieto) fail(e); else console.warn(e); return -1 } finally { indo = ''; if (['partidas', 'planoAb', 'contas', 'home', 'comeco', 'raiox'].includes(top().s) && !U.rxLendo?.()) draw() }
  }
  U.importando = () => !!indo
  /** Ao abrir o app, busca o que foi jogado desde a última vez. */
  /** Partidas do Chess.com guardadas com o corte de ritmo do Lichess misturavam ratings de blitz e de rápida. */
  const acertaRitmo = () => { const L = [...db.partidas.values()].filter(p => p.fonte === 'chesscom' && p.tc && p.ritmo !== 'diaria' && ritmoCC(p.tc) !== p.ritmo && ritmoCC(p.tc) !== 'diaria'); if (L.length) put('partidas', L.map(p => ({ ...p, ritmo: ritmoCC(p.tc) }))); if (cfg.meta?.fonte === 'chesscom:classica') setCfg({ meta: { ...cfg.meta, fonte: 'chesscom:rapida' } }) }
  U.contasSync = async () => { acertaRitmo(); for (const f of ['chesscom', 'lichess']) if (contas()[f] && (Date.now() - (contas()[f].em || 0) > 36e5 || !tem(f))) await importa(f, true); U.rxSegue?.() }
  U.contasBox = curto => { const L = ['chesscom', 'lichess']; return `<section class="block contas">${curto ? '' : '<h2>Suas contas</h2>'}${L.map(f => { const c = contas()[f]; return `<div class="cat"><span class="nome"><b>${SITE[f]}</b><small ${indo === f ? 'id="imp"' : ''}>${indo === f ? 'Buscando…' : c ? `@${esc(c.nome)}, ${pl(todas().filter(p => p.fonte === f).length, 'partida', 'partidas')}` : 'Não ligada'}</small></span>${c ? `<button class="join" data-a="ctaAtual" data-v="${f}" ${indo ? 'disabled' : ''}>Atualizar</button><button class="round" data-a="ctaMenu" data-v="${f}" aria-label="Opções da conta ${SITE[f]}">${ic(I.gear, 20)}</button>` : `<button class="join" data-a="ctaLiga" data-v="${f}">Ligar</button>`}</div>` }).join('')}${curto ? '' : '<p class="tip">Só o nome de usuário. O app lê as partidas públicas e nunca pede sua senha.</p>'}</section>` }

  // ---------- filtros ----------
  const FILT = { res: [['', 'Todas'], ['1', 'Vitórias'], ['0', 'Derrotas'], ['.5', 'Empates']], lado: [['', 'Dois lados'], ['w', 'Brancas'], ['b', 'Pretas']], ritmo: [['', 'Qualquer ritmo'], ...Object.entries(RITMO)], rival: [['', 'Qualquer rival'], ['mais', 'Mais forte que eu'], ['igual', 'Do meu nível'], ['menos', 'Mais fraco']], tam: [['', 'Qualquer duração'], ['curta', 'Até 25 lances'], ['longa', 'Mais de 40']], an: [['', 'Todas'], ['sim', 'Analisadas'], ['nao', 'Sem análise']] }
  const passa = (p, f) => (!f.res || String(p.res) === (f.res === '.5' ? '0.5' : f.res)) && (!f.lado || p.eu === f.lado) && (!f.ritmo || p.ritmo === f.ritmo) && (!f.rival || p.r && p.rr && (f.rival === 'mais' ? p.rr - p.r > 50 : f.rival === 'menos' ? p.r - p.rr > 50 : Math.abs(p.rr - p.r) <= 50)) && (!f.tam || (f.tam === 'curta' ? p.n <= 50 : p.n > 80)) && (!f.an || !!p.an === (f.an === 'sim')) && (!f.q || `${p.rival} ${p.ab} ${p.eco}`.toLowerCase().includes(f.q.toLowerCase())) && (!f.fonte || p.fonte === f.fonte)
  const PRONTOS = [['Derrotas rápidas', { res: '0', tam: 'curta' }], ['Derrotas para mais fracos', { res: '0', rival: 'menos' }], ['Vitórias sobre mais fortes', { res: '1', rival: 'mais' }], ['Ainda sem análise', { an: 'nao' }]]
  const cls = p => p.res === 1 ? 'v' : p.res === 0 ? 'd' : 'e', quando = t => new Date(t).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '')
  const fila = p => { const pr = p.an ? p.eu === 'w' ? p.an.pw : p.an.pb : p.prec, cv = p.an ? (p.eu === 'w' ? p.an.cw : p.an.cb).capivarada : 0; return `<button class="drow part" data-a="partida" data-v="${esc(p.id)}"><i class="rs ${cls(p)}">${{ v: 'V', d: 'D', e: 'E' }[cls(p)]}</i><span><b>${esc(p.rival)}${p.rr ? ` <i class="rr">${p.rr}</i>` : ''}</b><small>${p.eu === 'w' ? 'Brancas' : 'Pretas'}, ${esc(p.ab || 'Sem nome')}. ${Math.ceil(p.n / 2)} lances, ${quando(p.t)}</small></span><em>${pr != null ? `${Math.round(pr)}%` : ''}${cv ? `<small>${pl(cv, 'capivarada', 'capivaradas')}</small>` : ''}</em></button>` }
  U.filaPartida = fila
  const listaP = v => { const L = todas().filter(p => passa(p, v.f)), n = v.max || 40; return L.length ? `<p class="tip">${pl(L.length, 'partida', 'partidas')}, ${Math.round(L.reduce((s, p) => s + p.res, 0) / L.length * 100)}% dos pontos</p>${L.slice(0, n).map(fila).join('')}${L.length > n ? '<button class="line" data-a="ptMais">Mostrar mais</button>' : ''}` : '<p class="empty">Nenhuma partida com esses filtros.</p>' }
  V.partidas = v => {
    v.f ??= {}; const T = todas()
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Minhas partidas</h2>${T.length ? btnIc('ptEstat', 'chart', 'Estatísticas') : ''}</div><main class="form">${U.contasBox(!!T.length)}
    <div class="row two"><button class="soft" data-a="ptPgn">${ic(I.file, 20)} Colar ou abrir PGN</button><button class="soft" data-a="analisar">${ic(I.board, 20)} Tabuleiro livre</button></div>
    ${T.length ? `<button class="resume" style="--c:#8FA4FF" data-a="raioxVai"><i>${ic(I.eye, 22)}</i><span><b>Raio-X do seu jogo</b><small>${U.fraquezas().length ? 'Veja onde você mais perde pontos' : 'Descubra onde você mais perde pontos'}</small></span></button><div class="scroll"><div class="seg">${PRONTOS.map(([n], i) => `<button data-a="ptPronto" data-v="${i}" aria-pressed="${JSON.stringify(PRONTOS[i][1]) === JSON.stringify(v.f)}">${n}</button>`).join('')}</div></div>
    <details ${v.aberto ? 'open' : ''}><summary>Filtros${Object.values(v.f).filter(Boolean).length ? ` (${Object.values(v.f).filter(Boolean).length})` : ''}</summary><div class="filtros">${Object.entries(FILT).map(([k, L]) => `<select data-pf="${k}" aria-label="${L[0][1]}">${L.map(([x, l]) => `<option value="${x}" ${(v.f[k] || '') === x ? 'selected' : ''}>${l}</option>`).join('')}</select>`).join('')}</div></details>
    <input type="search" id="ptq" placeholder="Buscar rival ou abertura" value="${esc(v.f.q || '')}" aria-label="Buscar partida"><section class="paper solto" id="ptl">${listaP(v)}</section>` : `<div class="falou">${boneco('capi', { h: 'pensa' })}<p>Ligue sua conta e eu busco suas últimas 200 partidas. Dá para ligar as duas.</p></div>`}</main>`
  }
  document.addEventListener('input', e => { if (e.target.id === 'ptq') { const v = top(); v.f.q = e.target.value; $('#ptl').innerHTML = listaP(v) } })
  document.addEventListener('change', e => { const k = e.target.dataset?.pf; if (k) { const v = top(); v.f[k] = e.target.value; v.aberto = true; v.max = 0; draw() } })

  // ---------- estatísticas ----------
  const barra = (v, e, d) => { const n = v + e + d || 1; return `<u class="ved" role="img" aria-label="${v} vitórias, ${e} empates, ${d} derrotas"><i class="v" style="width:${v / n * 100}%"></i><i class="e" style="width:${e / n * 100}%"></i><i class="d" style="width:${d / n * 100}%"></i></u>` }
  const junta = (L, f) => { const o = {}; for (const p of L) { const k = f(p); if (!k) continue; const x = o[k] ??= { k, v: 0, e: 0, d: 0, n: 0 }; x[cls(p)]++; x.n++ } return Object.values(o) }
  const pct = x => Math.round((x.v + x.e / 2) / x.n * 100), linhaE = (nome, x, a = '') => `<${a ? 'button data-a="ptVer" data-v="' + esc(a) + '"' : 'div'} class="est"><span><b>${esc(nome)}</b><small>${pl(x.n, 'partida', 'partidas')}</small></span><em>${pct(x)}%</em>${barra(x.v, x.e, x.d)}</${a ? 'button' : 'div'}>`
  U.estatXadrez = () => { const T = todas(); if (!T.length) return ''; const t = junta(T, () => 'x')[0]; return `<section class="block"><h2>Suas partidas</h2>${linhaE('Total', t)}<button class="soft" data-a="ptEstat">Ver aberturas, rivais e ritmos</button></section>` }
  V.ptEstat = v => {
    v.r ??= ''; const T = todas().filter(p => !v.r || p.ritmo === v.r), R = [...new Set(todas().map(p => p.ritmo))], A1 = T.filter(p => p.an), eu = p => p.eu === 'w' ? p.an.cw : p.an.cb, pr = T.map(p => p.an ? p.eu === 'w' ? p.an.pw : p.an.pb : p.prec).filter(x => x != null)
    const rk = T.filter(p => p.r && p.fonte !== 'pgn').slice(0, 60).reverse(), mi = Math.min(...rk.map(p => p.r)), ma = Math.max(...rk.map(p => p.r))
    const ab1 = l => junta(T.filter(p => p.eu === l), p => p.ab?.split(':')[0]).filter(x => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 6), ri = junta(T, p => p.rival).filter(x => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 6), fi = junta(T.filter(p => p.fim), p => p.fim).sort((a, b) => b.n - a.n)
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Estatísticas</h2></div><main class="form">${R.length > 1 ? `<div class="scroll">${seg('ptR', [['', 'Tudo'], ...R.map(k => [k, RITMO[k]])], v.r)}</div>` : ''}
    <section class="block">${T.length ? junta(T, () => 'Total').map(x => linhaE('Total', x)).join('') + junta(T, p => p.eu === 'w' ? 'De brancas' : 'De pretas').map(x => linhaE(x.k, x)).join('') : '<p>Nada neste ritmo.</p>'}<div class="recs"><div><b>${pr.length ? Math.round(pr.reduce((a, b) => a + b, 0) / pr.length) + '%' : '–'}</b><small>precisão média</small></div><div><b>${A1.length ? (A1.reduce((s, p) => s + eu(p).capivarada, 0) / A1.length).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : '–'}</b><small>capivaradas por jogo</small></div><div><b>${num(T.length)}</b><small>partidas</small></div></div></section>
    ${v.r && rk.length > 4 ? `<section class="block"><h2>Rating</h2><svg class="graf" viewBox="0 0 300 90" preserveAspectRatio="none" role="img" aria-label="De ${rk[0].r} a ${rk.at(-1).r}"><path d="${rk.map((p, i) => `${i ? 'L' : 'M'}${(i / (rk.length - 1) * 300).toFixed(1)} ${(84 - (p.r - mi) / Math.max(1, ma - mi) * 78).toFixed(1)}`).join('')}"/></svg><p class="tip">Últimas ${rk.length} partidas: de ${mi} a ${ma}. Agora, ${rk.at(-1).r}.</p></section>` : ''}
    ${['w', 'b'].map(l => { const L = ab1(l); return L.length ? `<section class="block"><h2>Aberturas de ${l === 'w' ? 'brancas' : 'pretas'}</h2>${L.map(x => linhaE(x.k, x, 'q|' + x.k)).join('')}</section>` : '' }).join('')}
    ${ri.length ? `<section class="block"><h2>Rivais</h2>${ri.map(x => linhaE(x.k, x, 'q|' + x.k)).join('')}</section>` : ''}
    ${fi.length ? `<section class="block"><h2>Como terminam</h2>${fi.map(x => linhaE(x.k[0].toUpperCase() + x.k.slice(1), x)).join('')}</section>` : ''}</main>`
  }

  // ---------- uma partida ----------
  let AN = null // análise em andamento: { id, feito, total, para }
  const euDe = p => p.eu === 'w' ? [p.an.pw, p.an.cw] : [p.an.pb, p.an.cb]
  const rec = (p, i) => { const M = p.lances.split(' '), c = new Chess(); let m; M.slice(0, i).forEach(x => m = c.move(x)); return { c, m, M } }
  /** Depois da análise, o professor fica no rodapé, sempre à vista, e um aviso diz o que há mais embaixo. */
  const rodape = p => {
    const m = U.momentos(p.id), t = (U.treinosDe(p).match(/class="trn"/g) || []).length, livre = U.contoLivre(p.id)
    return `${t ? `<button class="maisB" data-a="ptDesce">${pl(t, 'treino para você', 'treinos para você')}${ic('<path d="M6 9l6 6 6-6"/>', 18)}</button>` : ''}<button class="${livre ? 'soft' : 'cta'}" data-a="ptTreina">Treinar erros</button><button class="${livre ? 'cta' : 'soft'} profB" data-a="conto" data-v="${esc(p.id)}"><span>${U.rostoProf(p)}</span><span>O professor explica<small>${pl(m, 'momento', 'momentos')}</small></span></button>`
  }
  /** Enquanto analisa, o andamento fica no rodapé, no lugar do botão que a pessoa tocou: sempre à vista, sem rolar a tela. */
  const quanto = () => Math.round((AN?.f || 0) * 100)
  const andamento = () => `<div class="anda" role="status"><i class="gira" aria-hidden="true"></i><div><b id="ptp">Analisando: ${quanto()}%</b><div class="prog"><i id="ptpi" style="width:${quanto()}%"></i></div></div><button class="ghost" data-a="ptPara">Parar</button></div>`
  V.ptJogo = v => {
    const p = db.partidas.get(v.id); if (!p) return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<span></span></div><p class="empty">Essa partida saiu do aparelho.</p>`
    const n = p.n, a = p.an; v.i ??= a ? 0 : n; const and = AN?.id === p.id
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>${esc(p.rival)}</h2>${btnIc('visual', 'tinta', 'Aparência')}${btnIc('ptMenu', 'share', 'Compartilhar e mais')}</div><article class="face chess partida">
    <p class="tag">${p.res === 1 ? 'Vitória' : p.res === 0 ? 'Derrota' : 'Empate'}${p.fim ? ` por ${p.fim}` : ''}. ${esc(p.ab || '')}</p>
    <div class="evalbar" id="ptb" role="img"><i></i><b></b></div><div id="ptd"></div>
    <div class="passos">${[['ini', 'Início', 'M7 5v14M18 6l-7 6 7 6'], ['ant', 'Lance anterior', 'M15 5l-7 7 7 7'], ['pro', 'Próximo lance', 'M9 5l7 7-7 7'], ['fim', 'Último lance', 'M17 5v14M6 6l7 6-7 6']].map(([k, l, d]) => `<button data-a="ptAnda" data-v="${k}" aria-label="${l}">${ic(`<path d="${d}"/>`, 22)}</button>`).join('')}</div>
    <p class="moves lnc nav" id="ptm"></p>${and ? '' : '<div id="ptl" class="linhasE"></div>'}<div id="ptx" class="expl" aria-live="polite"></div><button class="soft wide" data-a="ptJoga">Jogar daqui contra um robô</button>
    ${a && n >= 16 ? `<button class="resume" style="--c:#FFC445" data-a="conto" data-v="${esc(p.id)}"><i>${ic(I.livro, 22)}</i><span><b>O professor explica</b><small>${U.contoLivre(p.id) ? U.pl(U.momentos(p.id), 'momento que pesou', 'momentos que pesaram') : 'A desta semana já foi. No Premium, todas'}</small></span></button><button class="soft wide" data-a="ptErros">Rever meus erros no tabuleiro</button>` : ''}
    ${a ? `<svg class="graf eva" id="ptg" viewBox="0 0 ${Math.max(1, n)} 100" preserveAspectRatio="none" role="img" aria-label="Vantagem ao longo da partida"><rect width="${n}" height="100" class="pr"/><path class="br" d="M0 100${a.W.map((w, i) => `L${i} ${100 - w}`).join('')}L${n} 100Z"/><line id="ptgl" y1="0" y2="100"/></svg>
    <table class="placarA"><tr><th></th><th>Você</th><th>${esc(p.rival)}</th></tr><tr><td>Precisão</td><td><b>${euDe(p)[0] ?? '–'}%</b></td><td>${(p.eu === 'w' ? a.pb : a.pw) ?? '–'}%</td></tr>${['melhor', 'bom', 'impreciso', 'erro', 'capivarada'].map(k => `<tr><td><i style="background:${TIPO[k][1]}"></i>${TIPO[k][0]}</td><td>${(p.eu === 'w' ? a.cw : a.cb)[k]}</td><td>${(p.eu === 'w' ? a.cb : a.cw)[k]}</td></tr>`).join('')}</table>` : ''}
    ${a && n >= 16 ? (t => t ? `<section class="trnL" id="ptt"><h2>O que treinar</h2>${t}</section>` : '')(U.treinosDe(p)) + (t => t ? `<p class="tip">${esc(t)}</p>` : '')(U.teoriaDe(p)) : ''}</article>
    <footer class="foot">${a && n >= 16 ? rodape(p) : a ? `<button class="soft" data-a="ptErros">Rever meus erros</button><button class="cta" data-a="ptTreina">Treinar meus erros</button>` : and ? andamento() : '<button class="cta wide" data-a="ptAnalisa">Analisar a partida</button>'}</footer>`
  }
  /** Anda na partida trocando só o tabuleiro e o comentário. */
  const ptIr = (v, i) => { v.i = i; const e = document.createElement('div'); e.id = 'ptd'; $('#ptd').replaceWith(e); after.ptJogo(v) }
  after.ptJogo = v => {
    const p = db.partidas.get(v.id); if (!p) return; const { c, m, M } = rec(p, v.i), a = p.an, d = $('#ptd'), i = v.i, t = i && a?.T[i - 1]
    const b = new Board(d, { fen: c.fen(), flip: (p.eu === 'b') !== !!v.gira, active: false, last: m && [m.from, m.to] })
    if (t && t !== 'livro' && m) d.querySelector(`[data-sq=${m.to}]`)?.insertAdjacentHTML('beforeend', `<span class="selo" style="background:${TIPO[t][1]}">${{ melhor: '★', bom: '✓', impreciso: '?!', erro: '?', capivarada: '??' }[t]}</span>`)
    const ruim = ['impreciso', 'erro', 'capivarada'].includes(t); let txt = ''
    if (ruim && a.b[i - 1]) { const f = rec(p, i - 1), x = new Chess(f.c.fen()); let s; try { s = x.move(uci(a.b[i - 1])) } catch { /* sem lance */ } if (s) { b.setas = [[s.from, s.to, 'ok']]; b.draw(); if (t) d.querySelector(`[data-sq=${m.to}]`)?.insertAdjacentHTML('beforeend', `<span class="selo" style="background:${TIPO[t][1]}">${{ impreciso: '?!', erro: '?', capivarada: '??' }[t]}</span>`); txt = `<p class="fala"><b>${TIPO[t][0]}.</b> ${esc(m.san)} derruba ${(i % 2 ? 'w' : 'b') === p.eu ? 'sua chance' : 'a chance do adversário'} de ${Math.round(i % 2 ? a.W[i - 1] : 100 - a.W[i - 1])}% para ${Math.round(i % 2 ? a.W[i] : 100 - a.W[i])}%. Melhor era <b>${esc(s.san)}</b>: ${esc(explica(f.c.fen(), s.san, f.m).replace(/^./, y => y.toLowerCase()))}</p>${a.pv[i - 1] ? `<p class="tip">Segue: ${esc(pvText(f.c.fen(), a.pv[i - 1].split(' '), 5))}</p>` : ''}` } }
    else if (m) { const f = rec(p, i - 1); txt = `<p class="fala"><b>${t ? TIPO[t][0] : lineText(START, M, i).split(' ').slice(i % 2 ? -2 : -1).join(' ')}.</b> ${esc(explica(f.c.fen(), m.san, f.m))}</p>` } else txt = '<p class="fala">Posição inicial. Avance com as setas.</p>'
    $('#ptx').innerHTML = txt; $('#ptm').innerHTML = M.map((x, j) => `${j % 2 ? '' : `<span>${j / 2 + 1}.</span>`}<button data-a="ptVai" data-v="${j + 1}" class="${j + 1 === i ? 'on' : ''}" ${a && ['impreciso', 'erro', 'capivarada'].includes(a.T[j]) ? `style="--c:${TIPO[a.T[j]][1]}"` : ''}>${esc(x)}</button>`).join(' ')
    if (a) { const w = p.eu === 'w' ? a.W[i] : 100 - a.W[i], e = a.e[i]; $('#ptb i').style.width = (p.eu === 'w' ? w : 100 - (100 - w)) + '%'; $('#ptb b').textContent = String(e)[0] === 'm' ? 'mate' : ((p.eu === 'w' ? 1 : -1) * e / 100).toLocaleString('pt-BR', { signDisplay: 'exceptZero', minimumFractionDigits: 1, maximumFractionDigits: 1 }); const l = $('#ptgl'); l.setAttribute('x1', i); l.setAttribute('x2', i); $('#ptg').onclick = ev => { const r = ev.currentTarget.getBoundingClientRect(); v.i = Math.round((ev.clientX - r.left) / r.width * p.n); draw() } } else if (!$('#ptl') || !$('#ptb b').textContent) $('#ptb').hidden = true
    if ($('#ptl')) vivo(v, { fen: c.fen(), prox: i < p.n ? rec(p, i + 1).c.fen() : null, lista: '#ptl', barra: a ? null : '#ptb', a: 'ptLinha', b: ruim ? null : b, fim: c.isGameOver(), preto: p.eu === 'b' })
    const prof = ruim && p.n >= 16 ? U.momentoEm(p.id, i - 1) : -1; if (prof >= 0) $('#ptx').insertAdjacentHTML('beforeend', `<button class="soft" data-a="contoEm" data-v="${prof}">O professor explica este lance</button>`)
    segueLance($('#ptm'))
    // O aviso some quando os treinos já estão na tela.
    const mb = $('.maisB'), tt = $('#ptt'); if (mb && tt && !mb.vigia) { mb.vigia = new IntersectionObserver(([e]) => { mb.classList.toggle('some', e.isIntersecting || e.boundingClientRect.top < 0) }, { rootMargin: '0px 0px -100px 0px' }); mb.vigia.observe(tt) }
  }
  async function roda(p, quieto) {
    if (AN) return toast('Uma análise já está em andamento.'); if (!U.podeAnalise()) return
    const me = AN = { id: p.id }; if (!quieto) draw()
    try {
      const an = await analisa(p.lances, { ms: 130, para: () => AN !== me, passo: (f, t) => { me.f = f / t; const e = $('#ptp'); if (e && AN === me && top().id === p.id) { e.textContent = `Analisando: ${quanto()}%`; $('#ptpi').style.width = quanto() + '%' } } })
      if (an) { const x = { ...db.partidas.get(p.id), an, anT: Date.now() }; put('partidas', x); U.usouAnalise(); P.hit('Xadrez', true, 'treino'); som('fim'); if (top().s === 'ptJogo' && top().id === p.id) { top().i = 0; AN = null; draw(true) } }
    } catch (e) { fail(e) } finally { if (AN === me) AN = null; if (top().s === 'ptJogo' && !db.partidas.get(p.id)?.an) draw() }
  }
  /** Erros da pessoa nesta partida, do mais grave ao menos grave. */
  const erros = p => p.an.T.map((t, i) => [t, i]).filter(([t, i]) => ['capivarada', 'erro'].includes(t) && (i % 2 === 0) === (p.eu === 'w') && p.an.b[i]).sort((a, b) => Math.abs(p.an.W[b[1]] - p.an.W[b[1] + 1]) - Math.abs(p.an.W[a[1]] - p.an.W[a[1] + 1])).slice(0, 6)

  // ---------- tabuleiro de análise ----------
  // As linhas ficam em v: raiz (fen), lances, i. Jogar no meio corta o que vinha depois.
  V.analisar = v => { v.raiz ??= START; v.L ??= []; v.i ??= v.L.length; return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Análise</h2>${btnIc('visual', 'tinta', 'Aparência')}${btnIc('anGira', 'flip', 'Girar o tabuleiro')}${btnIc('anMenu', 'share', 'Copiar, colar e jogar')}</div><article class="face chess partida"><div class="evalbar" id="anb" role="img"><i></i><b></b></div><div id="and"></div>
    <div class="passos">${[['ini', 'Início', 'M7 5v14M18 6l-7 6 7 6'], ['ant', 'Lance anterior', 'M15 5l-7 7 7 7'], ['pro', 'Próximo lance', 'M9 5l7 7-7 7'], ['fim', 'Último lance', 'M17 5v14M6 6l7 6-7 6']].map(([k, l, d]) => `<button data-a="anAnda" data-v="${k}" aria-label="${l}">${ic(`<path d="${d}"/>`, 22)}</button>`).join('')}</div>
    <p class="moves lnc nav" id="anm"></p><p class="tag" id="ann"></p><div id="anl" class="linhasE"></div></article><footer class="foot"><button class="cta wide" data-a="anRobo">Jogar daqui contra um robô</button></footer>` }
  /** A lista de lances anda sozinha para o lance atual ficar na linha do meio. */
  const segueLance = box => { const on = box.querySelector('.on'); if (on) box.scrollTop += on.getBoundingClientRect().top - box.getBoundingClientRect().top - 32; else box.scrollTop = 0 }
  let anP = 0, anT = 0, anH = {} // anH: a partida aberta já percorrida uma vez, com posição, lance e nome da abertura de cada ponto
  const percorre = v => {
    const k = v.raiz + '|' + v.L.join(' '); if (anH.k === k) return anH
    const c = new Chess(v.raiz), F = [c.fen()], M = [null], nomes = ['']; for (const x of v.L) { M.push(c.move(x)); F.push(c.fen()); nomes.push(v.raiz === START && nomePos(c.fen()) || nomes.at(-1)) }
    return anH = { k, F, M, nomes }
  }
  /** Só o que muda ao andar: o resto da tela fica parado. O cálculo espera a pessoa parar em uma posição. */
  /** Os três melhores lances da posição, enquanto a pessoa olha. Quem passeia devagar vê a cada lance; quem corre só vê onde parar.
      O que já foi calculado fica guardado e volta na hora. Os lances da posição anterior ficam apagados até chegarem os novos. */
  const visto = new Map(); let ultToque = 0
  function vivo(v, { fen, prox, lista, barra, a, b, fim, preto, espera }) {
    const eu = ++anP, vale = () => eu === anP && top() === v && !document.hidden && !AN, agora = Date.now(), corre = agora - ultToque < 380; ultToque = agora
    clearTimeout(anT); desiste(); const L = $(lista), B = barra && $(barra); L.classList.add('velha'); B?.classList.add('velha')
    if (fim) { L.innerHTML = '<span></span>'; B?.classList.remove('velha'); return }
    const mostra = R => {
      const e = $(lista); if (!e) return; const s = fen.split(' ')[1] === 'b' !== !!preto, B = barra && $(barra); e.classList.remove('velha')
      if (B) { B.hidden = false; B.classList.remove('velha'); $(barra + ' i').style.width = chance((s ? -1 : 1) * (R[0].cp ?? 0), R[0].mate == null ? null : (s ? -1 : 1) * R[0].mate) + '%'; $(barra + ' b').textContent = score(R[0], s) }
      const h = R.map(x => `<button data-a="${a}" data-v="${x.best}"><b>${score(x, s)}</b><span>${esc(pvText(fen, x.pv, 7))}</span></button>`).join(''); if (e.innerHTML !== h) e.innerHTML = h
      if (b && !b.sel) { b.setas = [[R[0].best.slice(0, 2), R[0].best.slice(2, 4)]]; b.draw() }
    }
    const calcula = async (f, ms) => { const R = await variasLinhas(f, 3, 'movetime ' + ms, vale).catch(() => null); if (!R?.length || !vale()) return null; if (visto.size > 300) visto.delete(visto.keys().next().value); visto.set(f, [ms, R]); return R }
    const ja = visto.get(fen); if (ja) mostra(ja[1])
    anT = setTimeout(async () => {
      for (const ms of [120, 300, 900]) { if (!vale()) return; if ((visto.get(fen)?.[0] || 0) >= ms) continue; const R = await calcula(fen, ms); if (!R) return; mostra(R) }
      if (prox && vale() && !visto.has(prox)) calcula(prox, 150) // o próximo lance já fica pronto
    }, corre ? 350 : espera ?? 100)
  }
  function anPinta(v, espera) {
    const H = percorre(v), fen = H.F[v.i], m = H.M[v.i], c = new Chess(fen), b = v.B, fim = c.isGameOver()
    b.set(fen); b.active = !fim; b.last = m && [m.from, m.to]; b.draw()
    for (const e of document.querySelectorAll('#anm button')) e.classList.toggle('on', +e.dataset.v === v.i)
    segueLance($('#anm'))
    $('#ann').textContent = c.isCheckmate() ? 'Xeque-mate.' : fim ? 'Empate.' : H.nomes[v.i] || `Vez das ${c.turn() === 'w' ? 'brancas' : 'pretas'}`
    vivo(v, { fen, prox: H.F[v.i + 1], lista: '#anl', barra: '#anb', a: 'anJoga', b, fim, espera })
  }
  after.analisar = v => {
    const p = v.raiz.split(' ')
    v.B = new Board($('#and'), { fen: v.raiz, flip: !!v.flip, active: true, onMove: x => { if (v.L[v.i] !== x.san) v.L = [...v.L.slice(0, v.i), x.san]; v.i++; som('passo'); draw() } })
    $('#anm').innerHTML = v.L.map((x, j) => { const k = j + (p[1] === 'b' ? 1 : 0); return `${k % 2 && j ? '' : `<span>${(+p[5] || 1) + Math.floor(k / 2)}${k % 2 ? '…' : '.'}</span>`}<button data-a="anVai" data-v="${j + 1}">${esc(x)}</button>` }).join(' ') || 'Mexa as peças dos dois lados.'
    anPinta(v)
  }
  document.addEventListener('visibilitychange', () => { const v = top(); if (!document.hidden && v.s === 'analisar' && v.B && $('#anl')?.matches('.velha, :empty')) anPinta(v, 300); else if (!document.hidden && v.s === 'ptJogo' && $('#ptl')?.matches('.velha, :empty')) ptIr(v, v.i) })
  const passoDe = (k, i, n) => ({ ini: 0, ant: Math.max(0, i - 1), pro: Math.min(n, i + 1), fim: n })[k]
  document.addEventListener('keydown', e => { if (e.target.matches?.('input,textarea,select')) return; const k = { ArrowLeft: 'ant', ArrowRight: 'pro' }[e.key]; if (k && top().s === 'ptJogo') A.ptAnda(k); else if (k && top().s === 'analisar') A.anAnda(k) })
  const pgnDe = p => `[White "${p.eu === 'w' ? p.nome || 'Eu' : p.rival}"]\n[Black "${p.eu === 'w' ? p.rival : p.nome || 'Eu'}"]\n[Date "${new Date(p.t).toISOString().slice(0, 10).replaceAll('-', '.')}"]\n[Result "${p.res === .5 ? '1/2-1/2' : (p.res === 1) === (p.eu === 'w') ? '1-0' : '0-1'}"]\n\n${lineText(START, p.lances.split(' '))}`

  Object.assign(A, {
    partidas: f => go('partidas', { f: f ? JSON.parse(f) : {} }), partida: id => go('ptJogo', { id }),
    ctaLiga: f => sheet(`<h2>Ligar ${SITE[f]}</h2><p>Escreva seu nome de usuário de lá. As partidas precisam estar públicas, que é o normal.</p><label class="fld"><span>Usuário</span><input id="ctan" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40"></label><button class="cta wide" data-a="ctaOk" data-v="${f}">Buscar minhas partidas</button>`),
    ctaOk: async f => { const n = $('#ctan').value.trim().replace(/^@/, ''); if (!/^[\w-]{2,40}$/.test(n)) return toast('Confira o nome de usuário.', true); closeSheet(); const antes = contas(); setCfg({ contas: { ...antes, [f]: { nome: n } } }); if (await importa(f) < 0 && !todas().some(p => p.fonte === f)) { const { [f]: _, ...o } = contas(); setCfg({ contas: o }); draw() } else if (top().s !== 'comeco' && top().s !== 'raiox' && !cfg.rxOf && !U.rx() && U.rxPronto()) { setCfg({ rxOf: 1 }); sheet(`<div class="ganhou"><span class="quemb grande">${boneco('capi', { h: 'feliz' })}</span><h2>Suas partidas chegaram</h2><p>Quer ver onde você mais perde pontos? Em uns 15 segundos já mostro o principal.</p></div><button class="cta wide" data-a="rxAgora">Fazer o Raio-X</button><button class="ghost" data-a="closeSheet">Agora não</button>`) } },
    ctaAtual: f => importa(f), ctaMenu: f => sheet(`<h2>${SITE[f]}</h2><p>@${esc(contas()[f].nome)}</p><button class="soft" data-a="ctaMais" data-v="${f}">Buscar partidas mais antigas</button><button class="danger" data-a="ctaTira" data-v="${f}">Desligar e tirar as partidas daqui</button><button class="ghost" data-a="closeSheet">Fechar</button>`),
    ctaMais: async f => { closeSheet(); const c = contas()[f]; setCfg({ contas: { ...contas(), [f]: { ...c, ate: 0, em: 0 } } }); indo = ''; const n0 = todas().filter(p => p.fonte === f).length; const L = await busca(f, c.nome, { max: n0 + 300 }).catch(e => (fail(e), [])); const N = L.filter(p => !db.partidas.has(p.id)); N.forEach(U.guardaPartida); setCfg({ contas: { ...contas(), [f]: { ...c, em: Date.now(), ate: Math.max(c.ate || 0, ...L.map(p => p.t)) } } }); draw(); toast(N.length ? `${pl(N.length, 'partida antiga', 'partidas antigas')}` : 'Não há mais antigas') },
    ctaTira: f => { closeSheet(); del('partidas', todas().filter(p => p.fonte === f).map(p => p.id)); const { [f]: _, ...o } = contas(); setCfg({ contas: o }); draw(); toast('Conta desligada') },
    ptPronto: i => { const v = top(), f = PRONTOS[i][1]; v.f = JSON.stringify(v.f) === JSON.stringify(f) ? {} : { ...f }; v.max = 0; draw() }, ptMais: () => { const v = top(); v.max = (v.max || 40) + 60; draw() }, ptEstat: () => go('ptEstat'), ptR: r => { top().r = r; draw() }, ptVer: s => { const q = s.split('|')[1]; go('partidas', { f: { q } }) },
    ptPgn: () => sheet('<h2>Abrir PGN</h2><p>Cole uma ou várias partidas, ou escolha um arquivo.</p><textarea id="pgnt" rows="5" placeholder="1. e4 e5 2. Nf3 Nc6"></textarea><div class="fld"><span>Você jogou de</span>' + `<div class="seg"><button data-a="pgnL" data-v="w" aria-pressed="true">Brancas</button><button data-a="pgnL" data-v="b" aria-pressed="false">Pretas</button></div></div><button class="cta wide" data-a="pgnOk">Abrir</button><button class="soft" data-a="pgnArq">Escolher arquivo</button>`),
    pgnL: (v, el) => el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)),
    pgnArq: async () => { const [f] = await pickFile('.pgn,text/plain'); if (f) $('#pgnt').value = await f.text() },
    pgnOk: () => { const t = $('#pgnt').value.trim(), l = document.querySelector('.sheet [data-a=pgnL][aria-pressed=true]').dataset.v; if (!t) return toast('Cole os lances primeiro.', true); try { const L = dePgn(t, Object.values(contas()).map(c => c.nome)); if (!L.length) throw new Error('Não achei lances nesse texto.'); if (L.length === 1 && l === 'b' && L[0].eu === 'w') Object.assign(L[0], { eu: 'b', rival: L[0].nome || 'Adversário', nome: L[0].rival, r: L[0].rr, rr: L[0].r, res: 1 - L[0].res }); if (L.length === 1) { const p = parseLine(L[0].lances); L[0].lances = p.moves.join(' ') } L.forEach(U.guardaPartida); closeSheet(); L.length === 1 ? go('ptJogo', { id: L[0].id }) : (draw(), toast(`${L.length} partidas guardadas`)) } catch (e) { fail(e) } },
    ptAnda: k => { const v = top(), p = db.partidas.get(v.id), i = passoDe(k, v.i, p.n); if (i !== v.i) ptIr(v, i) }, ptVai: i => ptIr(top(), +i),
    ptAnalisa: () => roda(db.partidas.get(top().id)), ptPara: () => { AN = null; draw() },
    ptErros: () => { const v = top(), p = db.partidas.get(v.id), L = p.an.T.map((t, i) => [t, i]).filter(([t, i]) => ['impreciso', 'erro', 'capivarada'].includes(t) && (i % 2 === 0) === (p.eu === 'w')).map(x => x[1] + 1); if (!L.length) return toast('Nenhum erro seu nesta partida. Raro e bonito.'); v.i = L.find(i => i > v.i) || L[0]; draw() },
    ptTreina: () => { const p = db.partidas.get(top().id), L = erros(p).map(([, i]) => exercicio(p, i)).filter(Boolean); if (!L.length) return toast('Nenhum erro grave seu nesta partida.'); if (!db.decks.has(DECK_ERROS)) put('decks', { id: DECK_ERROS, name: 'Minhas capivaradas', color: 0, createdAt: Date.now(), area: 'Xadrez', sub: 'Partidas', native: true }); const novos = L.filter(x => !db.cards.has(`er:${p.id}:${x.lance}`)); if (novos.length) addCards(novos.map(x => ({ ...x, id: `er:${p.id}:${x.lance}`, deckId: DECK_ERROS, topic: p.ab?.split(':')[0] || 'Outras', visto: Date.now() }))); go('play', { list: L, i: 0 }); if (novos.length) toast(`${pl(novos.length, 'erro virou exercício', 'erros viraram exercícios')} e volta nas revisões`) },
    ptMenu: () => { const p = db.partidas.get(top().id); sheet(`<h2>Esta partida</h2><button class="cta wide" data-a="ptImg">Compartilhar imagem</button><button class="soft" data-a="ptPgnC">Compartilhar PGN</button><button class="soft" data-a="ptAnalise">Abrir no tabuleiro livre</button><button class="soft" data-a="ptJoga">Jogar daqui contra um robô</button><button class="soft" data-a="ptGira">Girar o tabuleiro</button>${p.url ? '<button class="soft" data-a="ptSite">Ver no site</button>' : ''}<button class="danger" data-a="ptApaga">Tirar do aparelho</button>`) },
    ptImg: () => { const v = top(), p = db.partidas.get(v.id), { c, m } = rec(p, v.i); closeSheet(); U.cartazPos({ fen: c.fen(), flip: p.eu === 'b', last: m && [m.from, m.to], titulo: p.res === 1 ? 'Ganhei esta' : p.res === 0 ? 'Aprendi com esta' : 'Empate suado', sub: `${p.nome || 'Eu'} e ${p.rival}`, pe: p.ab || '', texto: pgnDe(p) }) },
    ptPgnC: () => { closeSheet(); U.manda(pgnDe(db.partidas.get(top().id))) }, ptAnalise: () => { const v = top(), p = db.partidas.get(v.id); closeSheet(); go('analisar', { raiz: START, L: p.lances.split(' '), i: v.i, flip: p.eu === 'b' }) },
    ptDesce: () => { const e = $('#ptt'); if (e) scrollTo({ top: scrollY + e.getBoundingClientRect().top - 16, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, contoEm: n => { const id = top().id; A.conto(id); if (top().s === 'conto' && +n) { top().i = +n; draw() } },
    ptLinha: m => { const v = top(), p = db.partidas.get(v.id), f = rec(p, v.i), x = f.c.move(uci(m)).san; go('analisar', { raiz: START, L: [...f.M.slice(0, v.i), x], i: v.i + 1, flip: p.eu === 'b' }) },
    ptJoga: () => { const v = top(), p = db.partidas.get(v.id), M = p.lances.split(' '); closeSheet(); U.jogaDaqui({ san: M.slice(0, v.i || (p.an ? 0 : M.length)), eu: p.eu }) },
    ptGira: () => { closeSheet(); top().gira = !top().gira; draw() }, ptSite: () => { const u = db.partidas.get(top().id).url; closeSheet(); U.site(u) }, ptApaga: () => { const { id } = top(); closeSheet(); del('partidas', id); back(); toast('Partida apagada') },
    analisar: o => { o = o && typeof o === 'object' ? o : {}; go('analisar', { raiz: o.fen || START, L: [...(o.moves || [])], i: (o.moves || []).length, flip: !!o.flip }) },
    anAnda: k => { const v = top(); const i = passoDe(k, v.i, v.L.length); if (i === v.i) return; v.i = i; anPinta(v) }, anVai: i => { const v = top(); v.i = +i; anPinta(v) }, anGira: () => { top().flip = !top().flip; draw() },
    anJoga: m => { const v = top(), c = new Chess(v.raiz); v.L.slice(0, v.i).forEach(x => c.move(x)); const s = c.move(uci(m)).san; v.L = [...v.L.slice(0, v.i), s]; v.i++; draw() },
    anMenu: () => sheet('<h2>Análise</h2><label class="fld"><span>Colar FEN, PGN ou lances</span><textarea id="anin" rows="3"></textarea></label><button class="cta wide" data-a="anCola">Abrir</button><button class="soft" data-a="anRobo">Jogar daqui contra um robô</button><button class="soft" data-a="anImg">Compartilhar a posição</button><button class="soft" data-a="anZera">Voltar ao começo</button>'),
    anCola: () => { const t = $('#anin').value.trim(), v = top(); if (!t) return; try { if (goodFen(t)) Object.assign(v, { raiz: t, L: [], i: 0, flip: t.split(' ')[1] === 'b' }); else { const p = parseLine(t); Object.assign(v, { raiz: p.fen, L: p.moves, i: p.moves.length }) } closeSheet(); draw() } catch (e) { fail(e) } },
    anZera: () => { Object.assign(top(), { raiz: START, L: [], i: 0 }); closeSheet(); draw() }, anRobo: () => { const v = top(); closeSheet(); U.jogaDaqui({ fen: v.raiz, san: v.L.slice(0, v.i), eu: v.flip ? 'b' : 'w' }) },
    anImg: () => { const v = top(), c = new Chess(v.raiz); let m; v.L.slice(0, v.i).forEach(x => m = c.move(x)); closeSheet(); U.cartazPos({ fen: c.fen(), flip: v.flip, last: m && [m.from, m.to], titulo: 'Que lance você faria?', sub: `Vez das ${c.turn() === 'w' ? 'brancas' : 'pretas'}`, texto: c.fen() }) },
  })
  void [newDeck, S, ab]
}
