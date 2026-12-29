// Enfrente a lenda: a pessoa assume a posição de uma partida famosa e joga contra a Stockfish no lugar do campeão.
import { cfg, setCfg, db } from '../store.js'
import { esc } from '../render.js'
import { Chess } from '../board.js'
import { BODIES } from '../content.js'
import { boneco } from '../elenco.js'
import { guia } from '../professores.js'
import { Play } from '../play.js'
import { som } from '../som.js'
import { confetti } from '../fx.js'
import * as P from '../pontos.js'
import { revista } from './revista.js'

/** [capítulo, lance em que a pessoa entra (meio-lances já jogados), nome, contra quem e quando, a tarefa, jeito]. Posições conferidas com a Stockfish 19. */
export const LENDAS = [
  ['lendas:0:1', 18, 'Paul Morphy', 'O duque e o conde, Paris, 1858', 'As pretas atacaram o seu bispo com b5. Recuar é para os outros.'],
  ['lendas:0:2', 42, 'Wilhelm Steinitz', 'Bardeleben, Hastings, 1895', 'O rei preto ficou no meio. Existe um lance que ninguém pode responder capturando.'],
  ['lendas:0:3', 28, 'Emanuel Lasker', 'Bauer, Amsterdã, 1889', 'Os dois bispos miram o roque. Comece o ataque e leve até o fim.'],
  ['lendas:1:0', 72, 'José Raúl Capablanca', 'Tartakower, Nova York, 1924', 'O seu rei vale uma peça. Leve os peões para a vitória.'],
  ['lendas:1:1', 39, 'Aron Nimzowitsch', 'Sämisch, Copenhague, 1923', 'Você entrega uma peça e aperta. No fim, ele não terá o que mexer.'],
  ['lendas:1:2', 18, 'Alexander Alekhine', 'Simultânea na Iugoslávia, 1931', 'Mate em dois. A dama não faz falta.'],
  ['lendas:2:0', 58, 'Mikhail Botvinnik', 'Capablanca, Holanda, 1938', 'A dama preta segura tudo. Tire-a dali.'],
  ['lendas:2:3', 36, 'Mikhail Tal', 'Smyslov, Candidatos, 1959', 'A dama preta entrou perto do seu rei. Ataque primeiro.'],
  ['lendas:2:4', 50, 'Tigran Petrosian', 'Spassky, Mundial de 1966', 'Diziam que ele só defendia. Mostre que não.'],
  ['lendas:2:5', 34, 'Boris Spassky', 'Bronstein, Leningrado, 1960', 'Um Gambito do Rei no ponto de decidir. Não dê tempo.'],
  ['lendas:3:0', 35, 'Bobby Fischer', 'Donald Byrne, Nova York, 1956', 'Você tem 13 anos e acabou de entregar a dama. Agora prove que valeu.'],
  ['lendas:3:1', 46, 'Anatoly Karpov', 'Unzicker, Nice, 1974', 'Não há golpe. Ache quatro lances que apertam aos poucos.', 'plan'],
  ['lendas:3:2', 72, 'Garry Kasparov', 'Topalov, Wijk aan Zee, 1999', 'O rei preto atravessou o tabuleiro inteiro. Termine a caçada.'],
  ['lendas:3:5', 41, 'Viswanathan Anand', 'Aronian, Wijk aan Zee, 2013', 'As suas peças já cercaram o rei branco. Falta o resto.'],
  ['nova:0:0', 0, 'Magnus Carlsen', 'Karjakin, Mundial de 2016', 'O golpe que valeu o título.'],
]
/** O fim da partida, quando a história do capítulo para antes. */
const RESTO = {
  6: 'Qc1+ Kf2 Qc2+ Kg3 Qd3+ Kh4 Qe4+ Kxh5 Qe2+ Kh4 Qe4+ g4 Qe1+ Kh5',
  11: 'Ne8 Bc2 Nc7 Rea1 Qe7 Bb1 Be8 Ne2 Nd8 Nh2 Bg7 f4 f6 f5 g5 Bc2 Bf7 Ng3 Nb7 Bd1 h6 Bh5 Qe8 Qd1 Nd8 Ra3 Kf8 R1a2 Kg8 Ng4 Kf8 Ne3 Kg8 Bxf7+ Nxf7 Qh5 Nd8 Qg6 Kf8 Nh5',
}
/** Posição de partida da lenda i, tirada do próprio capítulo. */
export function posicao(i) {
  const [k, n, , , tarefa, jeito] = LENDAS[i], b = BODIES.get('b:' + k)
  if (!n) { const q = b.practice[0]; return { fen: q.fen, side: q.side, moves: q.moves, tarefa } }
  const d = b.sections.find(s => s.demo?.moves).demo, L = d.moves.flatMap(x => String(x).trim().split(/\s+/)).filter(Boolean), c = new Chess(); let m; L.slice(0, n).forEach(x => m = c.move(x)); return { fen: c.fen(), side: c.turn(), last: [m.from, m.to], moves: [...L.slice(n), ...(RESTO[i]?.split(' ') || [])], tarefa, jeito }
}
export function lendas(U) {
  const { V, A, after, $, ic, I, btnIc, go, draw, top, pl } = U
  revista(U)
  const semana = () => { const x = new Date(P.dia() + 'T12:00'); return Math.floor((x - new Date('2026-01-05T12:00')) / 6048e5) }
  U.lendaSemana = () => ((semana() % LENDAS.length) + LENDAS.length) % LENDAS.length
  const livre = i => U.premium() || i === U.lendaSemana() || !!cfg.lend?.[i], venci = i => cfg.lend?.[i]?.ok, prof = i => { const [c, u, j] = LENDAS[i][0].split(':'); return guia({ builtin: true, id: 'c:' + c }, +u, +j) }
  U.lendaDoCapitulo = lid => LENDAS.findIndex(x => 'b:' + x[0] === lid)
  const linha = i => { const [, , n, q] = LENDAS[i], ok = venci(i), l = livre(i); return `<button class="resume lendR" style="--c:${ok ? '#62D292' : '#FFC445'}" data-a="lenda" data-v="${i}"><span class="lendC">${boneco(prof(i), { cab: 1 })}</span><span><b>${esc(n)}</b><small>${esc(q)}</small></span>${ok ? ic(I.check, 22) : l ? '' : ic(I.cadeado, 20)}</button>` }
  V.lendas = () => { const s = U.lendaSemana(), n = LENDAS.filter((_, i) => venci(i)).length; return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Enfrente a lenda</h2></div><main class="form"><p class="sub">Você entra no lugar do campeão, na hora da decisão. Do outro lado, a Stockfish.${n ? ` Você já venceu ${n} de ${LENDAS.length}.` : ''}</p><section class="sub"><h2>Lenda da semana</h2>${linha(s)}</section><section class="sub"><h2>Coleção</h2>${LENDAS.map((_, i) => i).filter(i => i !== s).map(linha).join('')}</section></main>` }
  V.lenda = v => {
    const [k, , n, q, t] = LENDAS[v.i], x = posicao(v.i), r = v.res, venceu = r && !r.gave && r.sug > 1, so = n.split(' ').at(-1)
    return `<div class="bar">${btnIc('back', 'x', 'Fechar')}<h2>${esc(n)}</h2></div><article class="face chess">${r ? `<p class="tag">${venceu ? `Você jogou como ${esc(so)}.` : r.gave ? 'Fica para a próxima.' : 'Chegou lá, com tropeços.'}${v.mo ? ` +${v.mo} moedas` : ''}</p>${U.lendaRevista(v, x, so)}` : `<p class="tag">${esc(q)}</p><div class="qProf"><span class="busto">${boneco(prof(v.i), { cab: 1 })}</span><div class="q">${esc(t)}</div></div><div id="pl"></div>`}</article>
    <footer class="foot">${r ? `<button class="ghost" data-a="lendDeNovo">Jogar de novo</button><button class="cta" data-a="lendCap" data-v="b:${k}">Ler a história</button>` : ''}</footer>`
  }
  after.lenda = v => {
    const x = posicao(v.i), ex = { type: 'endgame', front: x.tarefa, fen: x.fen, side: x.side, goal: x.jeito || 'win', n: 4, ate: 6 }
    if (v.res) { v.mostra = d => U.lendaMostra(v, x, LENDAS[v.i][2].split(' ').at(-1), d); return v.mostra() }
    new Play($('#pl'), ex, r => { if (top() !== v || v.res) return; v.res = r; const ok = !r.gave && r.sug > 1; setCfg({ lend: { ...cfg.lend, [v.i]: { ok: ok || !!cfg.lend?.[v.i]?.ok, t: Date.now() } } }); P.hit('Xadrez', ok, 'treino'); if (ok) { v.mo = P.moeda('le:' + v.i, 20) ? 20 : 0; som('medalha', 2); confetti(true); U.conquistas?.() } else som('refazer'); setTimeout(() => top() === v && draw(), 350) })
  }
  U.lendaCard = () => { const i = U.lendaSemana(); return venci(i) ? '' : `<button class="resume lendR" style="--c:#FFC445" data-a="lenda" data-v="${i}"><span class="lendC">${boneco(prof(i), { cab: 1 })}</span><span><b>Lenda da semana: ${esc(LENDAS[i][2])}</b><small>Jogue no lugar dele, contra a Stockfish</small></span></button>` }
  U.lendaEntrada = () => `<button class="histB" data-a="lendas"><span>${['teo', 'havana', 'leo'].map(q => boneco(q, { cab: 1 })).join('')}</span><b>Enfrente a lenda</b><small>${LENDAS.length} posições famosas para você decidir</small></button>`
  Object.assign(A, {
    lendas: () => go('lendas'), lenda: i => { i = +i; if (!livre(i)) return U.vende('A coleção de lendas', `No gratuito, você joga uma lenda por semana. No Premium, as ${LENDAS.length} ficam abertas.`, prof(i)); go('lenda', { i }) },
    lendDeNovo: () => { const v = top(); v.res = null; v.mo = 0; draw(true) }, lendCap: lid => U.aula(lid),
  })
  void [db, pl]
}
