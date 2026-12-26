// Aba Treinar: uma porta por matéria, todas do mesmo tamanho, mais os treinos que misturam tudo.
import { db, cfg, setCfg, cardsOf, myCourses, myDecks } from './store.js'
import { esc, rich, line } from './render.js'
import { Board, Chess, START, lineText } from './board.js'
import { Line } from './line.js'
import { SEED } from './seed.js'
import { TB } from './tatbanco.js'
import { FINAISN, TREINO, posicoes } from './teoria/finaisniveis.js'
import { DEF } from './areas.js'
import { art } from './art.js'
import { boneco } from './elenco.js'
import { som } from './som.js'
import { confetti } from './fx.js'
import * as P from './pontos.js'
import * as Q from './lista.js'

const mix = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])
const TEMAS = { m1: ['Mate em 1', 'Reconhecer a figura'], m2: ['Mate em 2', 'Forçar a resposta'], m3: ['Mate em 3 ou mais', 'Calcular até o fim'], garfo: ['Garfo e ataque duplo', 'Uma peça, dois alvos'], sac: ['Sacrifício', 'Entregar para ganhar mais'], linha: ['Linhas', 'Cravada, espeto e descoberta'], quieto: ['Lance tranquilo', 'Sem xeque nem captura'], solta: ['Peça solta', 'Ver o que ficou sem defesa'] }
// Os problemas do baralho também entram no treino.
const DO_BARALHO = { 'Mates::Em 1 lance': 'm1', 'Mates::Em 2 lances': 'm2', 'Mates::Em 3 lances': 'm3', 'Ganho de material::Garfo': 'garfo', 'Ganho de material::Lance tranquilo': 'quieto' }
for (const c of SEED.find(d => d.key === 'tat').cards) { const k = DO_BARALHO[c.topic]; if (k && !TB[k].some(t => t[0].split(' ')[0] === c.fen.split(' ')[0])) TB[k].push([c.fen.split(' ').slice(0, 4).join(' '), c.moves.join(' '), c.moves.join(' '), 0]) }
const AB = SEED.find(d => d.key === 'abert').cards.filter(c => c.type === 'chess' && c.fen === START)
const nomeAb = c => c.front.replace(/<[^>]+>/g, '').trim()

export function treino(U) {
  const { V, A, after, ic, I, btnIc, go, back, draw, top, toast, start, seg, pl } = U
  const erros = () => [...db.cards.values()].filter(c => !c.hold && (c.fsrs?.lapses || 0) > 0 && db.decks.has(c.deckId))
  /** Pratica cartões de uma lista. Se a pessoa ainda não teve aula de nenhum, oferece a aula antes. */
  const pratica = (ids, f, max = 15) => {
    const L = ids.flatMap(cardsOf).filter(f || (() => true)), livres = L.filter(c => !c.hold)
    if (livres.length) return start(ids, true, c => !c.hold && (!f || f(c)), max)
    if (!L.length) return toast('Ainda não há cartões aqui.')
    const abre = () => start(ids, true, f || (() => true), max), lic = L[0].lesson; if (!lic || U.antes(lic, abre)) abre()
  }

  // ---------- sessão ----------
  let X = null
  const abre = (L, o = {}) => { X = { L, i: 0, ok: 0, p0: P.total(), run: 0, erros: 0, ...o }; prepara(); go('sessao'); if (X.fim) { const me = X; const t = setInterval(() => { if (X !== me || top().s !== 'sessao' || X.end) return clearInterval(t); const f = Math.max(0, me.fim - Date.now()), e = document.querySelector('#rel'); if (e) e.textContent = `${Math.floor(f / 6e4)}:${String(Math.floor(f / 1e3) % 60).padStart(2, '0')}`; if (!f) { acaba(); draw(true) } }, 250) } }
  const acaba = () => { X.end = true; if (X.corrida) { const era = cfg.rec?.tat || 0; X.rec = X.ok > era; if (X.rec) setCfg({ rec: { ...cfg.rec, tat: X.ok } }) } if (X.ok && (X.rec || !X.corrida && X.ok >= X.L.length * .8)) { som('fim', 0, .2); confetti(true) } U.conquistas?.() }
  const fez = pt => { X.feito = true; X.n = (X.n || 0) + 1; X.ok += pt >= (X.corrida ? 1 : .5) ? 1 : 0; X.run = pt >= 1 ? X.run + 1 : 0; if (pt < .5) X.erros++; som(pt >= 1 ? 'certo' : pt ? 'meio' : 'errado', X.run); P.hit('Xadrez', pt >= .5, 'treino', 0, pt); const e = X.L[X.i]; if (e.tema && !X.corrida) setCfg({ tatAt: { ...cfg.tatAt, [e.tema]: (cfg.tatAt?.[e.tema] || 0) + 1 } }) }
  V.sessao = () => {
    if (!X) return ''
    const e = X.L[X.i], bar = `<div class="bar">${btnIc('back', 'x', 'Fechar')}${X.fim && !X.end ? `<b id="rel" class="rel">3:00</b><span class="vidas" aria-label="${3 - X.erros} vidas">${'♥'.repeat(Math.max(0, 3 - X.erros))}</span><b class="rel">${X.ok}</b>` : `<div class="prog"><i style="width:${(X.end ? 1 : X.i / X.L.length) * 100}%"></i></div>`}</div>`
    if (X.end || !e) return `${bar}<div class="end"><span class="quemb grande">${boneco('teo', { h: X.ok ? 'feliz' : 'pensa' })}</span><h1>${X.corrida ? `${X.ok} em 3 minutos` : 'Treino concluído'}</h1><p>${X.corrida ? (X.rec ? 'Novo recorde!' : `Seu recorde é ${cfg.rec?.tat || 0}.`) : `Você resolveu ${X.ok} de ${X.n || 0}.`}${P.total() > X.p0 ? ` Você ganhou <b>${P.total() - X.p0} pontos</b>.` : ''}</p><button class="cta" data-a="sesDeNovo">Mais uma rodada</button><button class="ghost left" data-a="back">Concluir</button></div>`
    const mid = e.type === 'choice' ? `<div id="dg"></div><p class="moves">${esc(e.lances || '')}</p><div class="opts">${X.ordem.map(i => `<button data-a="sesPick" data-v="${i}" ${X.feito ? 'disabled' : ''} class="${X.feito ? (i === 0 ? 'ok' : i === X.pick ? 'no' : '') : ''}">${rich(e.options[i])}</button>`).join('')}</div>` : '<div id="pl"></div>'
    return `${bar}<article class="face chess"><div class="q">${rich(e.front)}</div>${mid}${X.feito && e.back ? `<div class="a"><div class="body">${rich(e.back)}</div></div>` : ''}</article><footer class="foot">${X.feito ? `<button class="cta wide" data-a="sesVai">${X.i + 1 < X.L.length ? 'Próxima' : 'Concluir'}</button>` : '<button class="ghost" data-a="sesPula">Pular</button>'}</footer>`
  }
  after.sessao = () => {
    const e = X && !X.end && X.L[X.i], i = X?.i, me = X; if (!e) return
    if (e.type === 'choice') new Board(document.querySelector('#dg'), { fen: e.dia, flip: e.side === 'b', active: false })
    else new Line(document.querySelector('#pl'), e, pt => { if (X !== me || X.i !== i || X.feito) return; fez(pt); if (X.corrida) { if (X.erros >= 3) acaba(); setTimeout(() => X === me && top().s === 'sessao' && (X.end ? draw(true) : pt ? A.sesVai() : draw()), pt ? 700 : 300) } else setTimeout(() => X === me && top().s === 'sessao' && draw(), 300) }, { est: X.est ??= {}, seco: !!X.corrida })
  }
  const prepara = () => { const e = X.L[X.i]; X.feito = false; X.est = {}; X.pick = null; X.ordem = e?.type === 'choice' ? mix(e.options.map((_, i) => i)) : null }

  const tatica = (k, t) => { const [f, m, p, cp] = t, fen = f + ' 0 1', side = f.split(' ')[1]; return { type: 'chess', tema: k, fen, side, moves: m.split(' '), front: `${side === 'w' ? 'Brancas' : 'Pretas'} jogam e ${{ m1: 'dão mate em 1', m2: 'dão mate em 2', m3: 'dão mate em ' + Math.ceil(m.split(' ').length / 2) }[k] || 'ganham material'}`, back: `**${TEMAS[k][0]}.** ${/^m\d/.test(k) ? `${lineText(fen, m.split(' '))}` : `Uma continuação: ${lineText(fen, p.split(' '))}.${cp ? ` A vantagem chega a cerca de ${(cp / 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} peões.` : ''}`}` } }
  const PRE = { m1: '0:0', m2: '0:1', m3: '0:2', garfo: '1:0', solta: '1:1', sac: '1:2', linha: '1:0', quieto: '1:2' }
  Object.assign(A, {
    trMix: n => pratica(myDecks().map(d => d.id), c => !c.hold, +n), trErros: () => { const S = new Set(erros().map(c => c.id)); start(myDecks().map(d => d.id), true, c => S.has(c.id), 15) },
    trDeck: id => pratica([id]),
    trTat: k => { const lic = 'b:tat:' + PRE[k], vai = () => { const n = (cfg.tatAt?.[k] || 0) % TB[k].length; abre(Array.from({ length: Math.min(8, TB[k].length) }, (_, i) => tatica(k, TB[k][(n + i) % TB[k].length])), { de: ['trTat', k] }) }; if (U.antes(lic, vai, 'Quer ver a aula deste tema?')) vai() },
    trCorrida: () => { const F = (ks, n) => mix(ks.flatMap(k => (TB[k] || []).map(t => [k, t]))).slice(0, n), L = [...F(['m1'], 8), ...F(['garfo', 'solta', 'm1'], 10), ...F(['m2', 'linha'], 15), ...F(['m2', 'm3', 'sac', 'quieto'], 40)].map(([k, t]) => tatica(k, t)); abre(L, { corrida: true, fim: Date.now() + 18e4, de: ['trCorrida', ''] }) },
    trFin: k => { const vai = () => go('play', { list: mix(TREINO[k]).slice(0, 6).flatMap(([m, g, d]) => posicoes(m, g, 1, Math.random() * 12 | 0, d)), i: 0 }); if (U.antes(`b:${k}:0:0`, vai, 'Quer ver as aulas antes?')) vai() },
    trAb: m => {
      let L
      if (m === 'plano') { const c = mix(AB)[0], ch = new Chess(); c.moves.forEach(x => ch.move(x)); return go('play', { list: [{ type: 'endgame', front: `**${nomeAb(c)}**\n\n${c.back}`, fen: ch.fen(), side: c.side, goal: 'plan' }], i: 0 }) }
      if (m === 'nome') L = mix(AB).slice(0, 8).map(c => { const ch = new Chess(), k = Math.min(c.moves.length, 8); c.moves.slice(0, k).forEach(x => ch.move(x)); const pre = c.moves.slice(0, k).join(' '), base = nomeAb(c).split(/[,:]/)[0], O = [...new Set(mix(AB.filter(x => x.moves.slice(0, k).join(' ') !== pre).map(x => nomeAb(x).split(/[,:]/)[0])))].filter(x => x.split(' ')[0] !== base.split(' ')[0]).filter((x, i, L) => L.findIndex(y => y.split(' ')[0] === x.split(' ')[0]) === i).slice(0, 3); return { type: 'choice', front: 'Que abertura é esta?', dia: ch.fen(), side: c.side, lances: lineText(START, c.moves, k), options: [base, ...O], back: `**${nomeAb(c)}.** ${c.back}` } })
      else if (m === 'meio') L = mix(AB.filter(c => c.moves.length >= 10)).slice(0, 6).map(c => { const ch = new Chess(); let k = 6; if ((k % 2 === 0) !== (c.side === 'w')) k++; c.moves.slice(0, k).forEach(x => ch.move(x)); return { type: 'chess', livro: true, front: `**${nomeAb(c)}**\n\nJá foi jogado: ${lineText(START, c.moves, k)}`, fen: ch.fen(), side: c.side, moves: c.moves.slice(k, k + 7), back: c.back } })
      else L = mix(AB.filter(c => c.side === m)).slice(0, 6).map(c => ({ ...c, front: `**${nomeAb(c)}**` }))
      const vai = () => { abre(L, { de: ['trAb', m] }) }; if (U.antes('b:abert:0:0', vai, 'Quer ver a aula de aberturas antes?')) vai()
    },
    sesPick: v => { if (X.feito) return; X.pick = +v; fez(+v === 0 ? 1 : 0); draw() }, sesPula: () => { X.erros += X.corrida ? 1 : 0; X.n = (X.n || 0) + 1; if (X.corrida && X.erros >= 3) { acaba(); return draw(true) } A.sesVai() },
    sesVai: () => { if (++X.i >= X.L.length) { X.i = X.L.length - 1; acaba() } else prepara(); draw(true) }, sesDeNovo: () => { const [a, v] = X.de; back(); A[a](v) },
  })
  void [seg, myCourses, DEF, art, line, Q, ic, I]
}
