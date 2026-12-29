// Idade: só é perguntada quando alguém vai abrir uma conta. Sem conta, nada é enviado, e o app serve a qualquer idade.
import { cfg, setCfg } from './store.js'
/** Idade mínima para conta, ranking, mural e partidas com outras pessoas. */
const MINIMA = 16
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export function idade(U) {
  const { V, A, after, $, btnIc, go, back, sheet, closeSheet, toast, top } = U
  const hoje = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth() }
  /** A pessoa já disse a idade, e ainda é cedo para ter conta. Quando chega o mês certo, abre sozinho. */
  U.menor = () => !!cfg.livre && hoje() < cfg.livre
  U.podeConta = () => cfg.adulto === true || !!cfg.livre && !U.menor()
  const AVISO = '<p>Você treina sem conta: lições, aberturas, puzzles, robôs e análise funcionam igual. Seu progresso fica guardado neste celular.</p>'
  U.semConta = (t = 'A conta não está disponível para você agora') => sheet(`<h2>${t}</h2>${AVISO}<button class="cta wide" data-a="closeSheet">Entendi</button>`)
  /** Conta que já existia, de quem ainda não tem idade para ter uma. O estudo continua no celular. */
  U.contaNova = () => sheet(`<h2>Sua conta precisa ser encerrada</h2>${AVISO}<p>O que está guardado na internet é apagado.</p><button class="cta wide" data-a="contaExcluir">Encerrar a conta</button><button class="ghost" data-a="closeSheet">Agora não</button>`)
  U.faltaIdade = () => '<section class="block"><h2>Falta dizer sua idade</h2><p>Jogar com outras pessoas, ranking e amigos têm idade mínima. Diga quando você nasceu para continuar.</p><button class="cta wide" data-a="idPede">Continuar</button></section>'
  // A pergunta não diz qual idade é preciso ter, para não sugerir a resposta.
  V.idade = () => `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Antes de entrar</h2></div><main class="form"><section class="block"><label class="fld"><span>Quando você nasceu?</span><input id="nasc" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="mês/ano" aria-describedby="nascT"></label><p class="tip" id="nascT">A resposta fica só neste celular.</p><button class="cta wide" data-a="idVai">Continuar</button></section></main>`
  after.idade = () => $('#nasc')?.focus()
  document.addEventListener('input', e => { if (e.target.id !== 'nasc') return; const d = e.target.value.replace(/\D/g, '').slice(0, 6), apaga = e.inputType?.startsWith('delete'); e.target.value = d.length > 2 || d.length === 2 && !apaga ? `${d.slice(0, 2)}/${d.slice(2)}` : d })
  const le = () => { const m = /^(\d\d)\/(\d{4})$/.exec($('#nasc')?.value || ''); if (!m) return null; const n = +m[2] * 12 + +m[1] - 1; return +m[1] >= 1 && +m[1] <= 12 && n <= hoje() && n > hoje() - 115 * 12 ? n : null }
  let N0 = null
  Object.assign(A, {
    idPede: () => { closeSheet(); go('idade') },
    idVai: () => { N0 = le(); if (N0 == null) return toast('Escreva o mês e o ano, como 05/1999.', true); sheet(`<h2>${MES[N0 % 12]} de ${Math.floor(N0 / 12)}</h2><p>Você nasceu nesta data?</p><button class="cta wide" data-a="idSim">Sim</button><button class="ghost" data-a="closeSheet">Corrigir</button>`) },
    idSim: () => {
      if (N0 == null) return; const abre = N0 + MINIMA * 12 + 1; N0 = null; closeSheet() // o mês seguinte ao aniversário: o dia não é perguntado
      if (hoje() >= abre) { setCfg({ adulto: true }, true); if (top().s === 'idade') back(); return U.signed() ? U.idadeSim() : A.login() }
      setCfg({ livre: abre, convite: null }, true); if (top().s === 'idade') back(); U.signed() ? U.contaNova() : U.semConta()
    },
  })
}
