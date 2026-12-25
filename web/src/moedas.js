// Moedas: o cofre, a sequência salva e a aposta da semana.
import { cfg } from './store.js'
import { art } from './art.js'
import { som } from './som.js'
import { confetti, moedasVoam } from './fx.js'
import * as P from './pontos.js'

export const moedinha = '<svg class="moeda" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.500" fill="#FFC445" stroke="#171B3D" stroke-width="1.800"/><circle cx="12" cy="12" r="6" fill="none" stroke="#171B3D" stroke-width="1.300" opacity=".45"/><path d="M9.300 15.600h5.400M10 15.300c.8-1 1.200-2 1.200-3.400h1.600c0 1.400.4 2.400 1.200 3.400zM12 7.900a1.700 1.700 0 100 3.400 1.700 1.700 0 000-3.400z" fill="#171B3D" stroke="#171B3D" stroke-width=".9" stroke-linejoin="round"/></svg>'

export function moedas(U) {
  const { V, A, btnIc, go, draw, toast, sheet, closeSheet, pl } = U, M = P.MOEDA
  const quer = (n, falta) => `${pl(n, 'moeda', 'moedas')}${falta > 0 ? `. Faltam ${falta}` : ''}`
  P.aviso.moeda = n => setTimeout(() => moedasVoam(n, moedinha), 250)
  U.moedasOi = () => P.moeda('oi', M.oi)
  U.cofreTag = () => `<button class="cofre" data-a="cofre" aria-label="${pl(P.moedas(), 'moeda', 'moedas')}">${moedinha}<b>${P.moedas()}</b></button>`
  /** Aparece no início só quando ontem ficou em branco e havia uma sequência. */
  U.salvaCard = () => { const s = P.salvavel(); return !s || s.usados > 1 || P.moedas() < M.salvar ? '' : `<button class="resume" style="--c:#FFC445" data-a="salvaVer"><i>${moedinha}</i><span><b>Recuperar sua sequência</b><small>Ontem passou em branco. Por ${M.salvar} moedas, você volta a ${pl(s.n, 'dia', 'dias')}</small></span></button>` }
  const NOME = { oi: 'Boas-vindas', li: 'Lição concluída', pd: 'Problema do dia', mi: 'Missão cumprida', du: 'Duelo', sv: 'Sequência recuperada', ap: 'Aposta da semana', ag: 'Aposta ganha', lj: 'Peça do duelista', cv: 'Amigo novo' }
  V.cofre = () => {
    const n = P.moedas(), s = P.salvavel(), a = P.aposta(), vale = P.apostaVale(a), L = P.extrato().slice(0, 12), usados = s?.usados || 0
    const dt = d => new Date(d + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '')
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Moedas</h2></div><main class="form"><div class="saldo">${moedinha}<b>${n.toLocaleString('pt-BR')}</b></div><button class="cta wide" data-a="loja">Gastar no meu duelista</button>
    <section class="block"><h2>Aposta da semana</h2>${vale ? `<p>Estude 7 dias seguidos e receba ${M.premio} moedas.${a.dias[a.hoje] === 0 ? ' Hoje ainda falta.' : ''}</p><div class="sete">${a.dias.map((x, i) => `<i class="${x > 0 ? 'ok' : i === a.hoje ? 'hoje' : ''}">${x > 0 ? '✓' : i + 1}</i>`).join('')}</div>` : `<p>${a && !a.paga ? 'A última não deu: faltou um dia. ' : ''}Aposte ${M.aposta} moedas em você. Se estudar 7 dias seguidos, recebe ${M.premio}. Se pular um dia, perde as ${M.aposta}. O protetor de sequência não vale aqui.</p><button class="cta wide" data-a="apostaJa" ${n < M.aposta ? 'disabled' : ''}>Apostar ${quer(M.aposta, M.aposta - n)}</button>`}</section>
    <section class="block"><h2>Recuperar a sequência</h2>${s ? usados > 1 ? '<p>Você já recuperou 2 dias neste mês. No próximo dá de novo.</p>' : `<p>Ontem passou em branco. Você volta a ${pl(s.n, 'dia seguido', 'dias seguidos')}.</p><button class="cta wide" data-a="salvaJa" ${n < M.salvar ? 'disabled' : ''}>Recuperar por ${quer(M.salvar, M.salvar - n)}</button>` : `<p>Se um dia passar em branco, você compra ele de volta no dia seguinte por ${M.salvar} moedas, até 2 vezes por mês.</p>`}</section>
    <section class="block"><h2>Como ganhar</h2><table class="compara ganhos"><tr><td>Lição nova ou prova</td><td>${M.licao}</td></tr><tr><td>Problema do dia resolvido</td><td>${M.problema}</td></tr><tr><td>Missão do dia</td><td>${M.missao}</td></tr><tr><td>Vencer um duelo de 5, 10 ou 15 perguntas</td><td>${Object.values(M.duelo).join(', ')}</td></tr><tr><td>Terminar um duelo sem vencer</td><td>${M.fim}</td></tr><tr><td>Trazer alguém novo, que conclui a primeira lição</td><td>${M.convite}</td></tr></table><p class="tip">Empate vale metade. Os 5 primeiros duelos vencidos no dia pagam o prêmio inteiro, e os outros pagam ${M.fim}. Moedas não são vendidas.</p></section>
    ${L.length ? `<section class="block"><h2>Últimas</h2>${L.map(([d, k, v]) => `<div class="lanc"><span>${NOME[k.split(':')[0]] || 'Moedas'}<small>${dt(d)}</small></span><b class="${v < 0 ? 'sai' : ''}">${v > 0 ? '+' : '−'}${Math.abs(v)}</b></div>`).join('')}</section>` : ''}</main>`
  }
  const antes = U.conquistas
  U.conquistas = ja => { antes(ja); if (P.confereAposta()) U.quando(() => { som('medalha', 3, .1); confetti(true); toast(`Você venceu a aposta da semana: ${M.premio} moedas`) }) }
  Object.assign(A, {
    cofre: () => go('cofre'),
    salvaVer: () => { const s = P.salvavel(); if (s) sheet(`<h2>Recuperar ${pl(s.n, 'dia', 'dias')} de sequência?</h2><p>Custa ${M.salvar} moedas, e você tem ${P.moedas()}. Dá para fazer isso 2 vezes por mês.</p><button class="cta wide" data-a="salvaJa">Recuperar por ${M.salvar} moedas</button><button class="ghost" data-a="closeSheet">Agora não</button>`) },
    salvaJa: () => { closeSheet(); if (P.salvar()) { som('fim'); confetti(); toast(`Sequência de volta: ${pl(P.sequencia().now, 'dia', 'dias')}`); U.replan() } else toast('Não deu para recuperar.', true); draw() },
    apostaJa: () => { if (P.apostar()) { som('certo'); toast('Aposta feita. Estude hoje para começar') } else toast('Não deu para apostar agora.', true); draw() },
  })
  void [cfg, art]
}
