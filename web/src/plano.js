// Plano gratuito e premium. As regras vêm do servidor, onde o administrador as define. O preço e a cobrança são da Play Store.
import { N, db, cfg, setCfg, myCourses } from './store.js'
import * as P from './pontos.js'
import { esc } from './render.js'
import { art } from './art.js'
import { som } from './som.js'
import { confetti } from './fx.js'
import { boneco } from './elenco.js'

const DIA = 864e5, dt = t => new Date(t).toLocaleDateString('pt-BR')
export function planos(U) {
  const { V, A, after, btnIc, go, back, draw, top, toast, fail, sheet, closeSheet, pl } = U
  const Z = () => cfg.plano || {}, C = () => Z().config
  /** Sem conta ligada, sem regras baixadas ou com a cobrança desligada, tudo é livre. */
  const vale = () => { try { return U.cloudOn() && !!C()?.cobrar } catch { return false } }
  /** Offline, o premium vale até vencer; sem falar com o servidor, no máximo 30 dias. */
  /** Três dias de presente, depois do primeiro Raio-X. Fica no aparelho e na conta, e vale uma vez. */
  const presente = () => { const g = cfg.gift; return !!g && Date.now() < g.ate && Date.now() > g.de - DIA }
  U.podePresente = () => vale() && !cfg.gift && !!C()?.dias_teste && !premium() && !!U.rx?.()
  const premium = () => { const z = Z(); return !vale() || presente() || (U.signed() && z.tipo && z.tipo !== 'gratuito' && Date.now() < Math.min(z.ate ?? Infinity, (z.em || 0) + 30 * DIA)) }
  const lim = k => { const v = C()?.[k]; return premium() || v == null ? Infinity : v }
  const cursos = () => myCourses().filter(c => c.builtin).length
  U.premium = premium
  U.precosPlanejados = [{ plano: 'mensal', preco: 'R$ 16,90', micros: 169e5, periodo: 'P1M' }, { plano: 'anual', preco: 'R$ 99,90', micros: 999e5, periodo: 'P1Y' }]
  let indo = 0
  U.planoSync = async () => {
    if (!U.cloudOn() || indo) return; indo = 1
    try { const antes = JSON.stringify([premium(), Z().admin, C()]); const z = U.signed() ? await U.cloudCall('POST', 'rpc/meu_plano', {}) : { config: await U.cloudCall('POST', 'rpc/config_publica', {}) }; if (z) setCfg({ plano: { ...z, em: Date.now() } }, true); if (antes !== JSON.stringify([premium(), Z().admin, C()]) && ['home', 'set', 'profile', 'premium'].includes(top().s)) draw(); confereCompra() } catch (e) { console.warn(e) } finally { indo = 0 }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - (Z().em || 0) > 18e5) U.planoSync() })

  U.politica = () => { try { const p = N.pagina?.(); return p ? p.replace(/\/?$/, '/') + 'privacidade/' : '' } catch { return '' } }
  // ---------- Play Store ----------
  // O app abre a compra; o servidor confere com o Google e só então libera o Premium.
  const L = { planos: null, erro: null, pronta: null, motivo: '', vendo: 0, busca: 0 }
  const naTela = () => top().s === 'premium' ? draw() : top().s === 'admin' && U.lojaPinta?.()
  const funcao = o => U.cloudCall('POST', 'fn/assinatura', o)
  U.lojaEstado = () => L
  U.lojaVer = async () => {
    if (N.lojaPlanos) N.lojaPlanos(); else { L.planos = []; L.erro = 3 }
    if (U.signed()) try { const r = await funcao({ acao: 'pronta' }); L.pronta = !!r?.ok; L.motivo = r?.motivo || '' } catch (e) { L.pronta = false; L.motivo = /erro 404/.test(e.message) ? 'sem_funcao' : /conex/i.test(e.message) ? 'rede' : 'erro' }
    naTela()
  }
  const FALHA = { outra_conta: ['Assinatura de outra conta', 'Esta assinatura da Play Store já está ligada a outra conta do Capivarada. Entre naquela conta para usar.'], pendente: ['Pagamento pendente', 'A Play Store ainda está esperando o pagamento. Assim que ele cair, o Premium entra sozinho.'], suspensa: ['Pagamento recusado', 'A Play Store não conseguiu cobrar. Atualize a forma de pagamento por lá para voltar ao Premium.'], nada: ['Nenhuma assinatura encontrada', 'Confira se a Play Store deste celular está na mesma conta do Google em que você assinou.'] }
  /** modo: 'compra' (acabou de pagar), 'restaura' (pediu para procurar) ou '' (conferência silenciosa). */
  async function confirma(tokens, modo) {
    if (L.vendo) return; L.vendo = 1; if (modo) naTela()
    try {
      const antes = premium(), r = await funcao({ acao: 'conferir', tokens }); if (!r?.ok) throw new Error(r?.motivo || 'erro')
      L.vendo = 0; indo = 0; L.busca = Date.now(); await U.planoSync(); if (modo || antes !== premium()) draw()
      if (r.resultado === 'ativa') { if (modo) { som('medalha', 1); confetti(true); sheet(`<div class="ganhou"><span class="quemb grande">${boneco('capi', { h: 'feliz', n: 7 })}</span><h2>Você é Premium</h2><p>Tudo aberto, sem limite. Bom treino!</p></div><button class="cta wide" data-a="closeSheet">Começar</button>`) } }
      else if (modo) { const [h, t] = FALHA[r.resultado] || FALHA.nada; sheet(`<h2>${h}</h2><p>${t}</p><button class="cta wide" data-a="closeSheet">Entendi</button>`) }
    } catch (e) {
      L.vendo = 0; console.warn(e); if (!modo) return; naTela()
      sheet(modo === 'compra' ? '<h2>Falta só confirmar</h2><p>Sua compra foi feita, mas não consegui confirmar agora. Tento de novo sozinho quando você abrir o app. Se não der certo em 3 dias, o Google devolve o dinheiro.</p><button class="cta wide" data-a="lojaRestaura">Tentar de novo</button><button class="ghost" data-a="closeSheet">Fechar</button>' : '<h2>Não consegui conferir</h2><p>Veja sua conexão e tente de novo em alguns minutos.</p><button class="cta wide" data-a="closeSheet">Entendi</button>')
    }
  }
  /** De tempos em tempos: compra feita e não confirmada, renovação, cancelamento e reembolso. */
  function confereCompra() {
    const z = Z(), c = z.compra; if (!U.signed() || Date.now() - L.busca < 36e5 * 6 && !(c?.renova && Date.now() > c.vence && Date.now() - L.busca > 3e5)) return
    if (!vale() && !c) return
    L.busca = Date.now(); L.modo = ''; N.lojaCompras ? N.lojaCompras() : velha() && confirma([], '')
  }
  const velha = () => { const c = Z().compra; return !!c && c.estado !== 'vencida' && (Date.now() - c.visto > 72e6 || Date.now() > c.vence) }
  window.__loja = (q, d) => {
    if (q === 'planos') { L.planos = d.lista || []; L.erro = d.erro ?? null; naTela() }
    else if (q === 'compra') { const P = d.lista.filter(x => x.paga).map(x => x.token); P.length ? confirma(P, 'compra') : sheet(`<h2>${FALHA.pendente[0]}</h2><p>${FALHA.pendente[1]}</p><button class="cta wide" data-a="closeSheet">Entendi</button>`) }
    else if (q === 'compras') {
      const modo = L.modo; L.modo = ''; if (d.erro != null && modo) return toast('Não consegui falar com a Play Store.', true)
      const P = (d.lista || []).filter(x => x.paga), minhas = P.filter(x => !x.dono || !Z().dono || x.dono === Z().dono)
      if (modo) confirma(P.map(x => x.token), modo); else if (minhas.some(x => !x.vista) || minhas.length && !(premium() && Z().tipo === 'assinatura') || velha()) confirma(minhas.map(x => x.token), '')
    } else if (q === 'erro' && d.codigo !== 1) {
      if (d.codigo === 7) { L.modo = 'restaura'; return N.lojaCompras() }
      toast({ 2: 'A Play Store está sem conexão. Tente de novo.', 12: 'A Play Store está sem conexão. Tente de novo.', '-1': 'A Play Store fechou. Tente de novo.', 3: 'A Play Store não está disponível neste celular.', 4: 'Esta assinatura não está disponível para você agora.' }[d.codigo] || 'A compra não foi concluída. Nada foi cobrado.', true)
    }
  }

  // ---------- vidas ----------
  // Errar em lição, prova ou lista custa uma vida. Elas voltam com o tempo, e revisar também devolve.
  const CARTOES = 10
  const vd = () => {
    const max = lim('limite_vidas'); if (max === Infinity) return { n: Infinity, max }
    const H = (C().horas_vida || 4) * 36e5, now = Date.now(), v = { g: 0, t: now, r: 0, ...cfg.vidas }
    if (v.t > now) v.t = now
    const k = Math.floor((now - v.t) / H); v.g = Math.max(0, v.g - k); v.t += k * H; if (!v.g) v.t = now; v.g = Math.min(v.g, max)
    return { ...v, n: max - v.g, max, falta: v.g ? v.t + H - now : 0 }
  }
  const guarda = ({ g, t, r }) => setCfg({ vidas: { g, t, r } }, true)
  const espera = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m < 60 ? pl(m, 'minuto', 'minutos') : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` }
  U.vidas = vd
  U.errou = () => { const v = vd(); if (v.n > 0 && v.n < Infinity) guarda({ ...v, g: v.g + 1 }) }
  U.devolveVida = () => { const v = vd(); if (v.n < v.max) guarda({ ...v, g: v.g - 1 }) }
  U.revisou = () => { const v = vd(); if (v.n >= v.max) return; const r = (v.r || 0) + 1; if (r < CARTOES) return guarda({ ...v, r }); guarda({ ...v, g: v.g - 1, r: 0 }); toast('Você recuperou uma vida') }
  U.vidaTag = () => { const v = vd(); return v.max === Infinity ? '' : `<button class="vida ${v.n ? '' : 'zero'}" data-a="vidasVer" aria-label="${pl(v.n, 'vida', 'vidas')}">${art('vida')}<b>${v.n}</b></button>` }
  const testavel = () => !premium() && !U.menor() && C()?.dias_teste && !Z().teste_usado
  const botaoPremium = () => testavel() ? `<button class="cta wide" data-a="${U.signed() ? 'testar' : 'login'}">Testar o Premium grátis por ${pl(C().dias_teste, 'dia', 'dias')}</button><p class="tip">Vidas sem limite. Sem cartão e sem cobrança no fim.</p>` : '<button class="cta wide" data-a="premium">Ver o Premium</button>'
  const folha = () => {
    const v = vd(), falta = CARTOES - (v.r || 0), rev = [...db.cards.values()].some(c => !c.hold)
    sheet(`<div class="ganhou"><div class="fila">${Array.from({ length: Math.min(v.max, 10) }, (_, i) => `<span class="${i < v.n ? '' : 'foi'}">${art('vida')}</span>`).join('')}</div><h2>${v.n ? `Você tem ${v.n} de ${pl(v.max, 'vida', 'vidas')}` : 'Suas vidas acabaram'}</h2><p>${v.n === v.max ? 'Cada erro em lição, prova ou desafio gasta uma. Revisar cartões não gasta.' : `A próxima volta em ${espera(v.falta)}. ${v.n ? 'Revisar cartões não gasta vida.' : 'Sua lição fica guardada enquanto o app estiver aberto.'}`}</p></div>${v.n === v.max ? '' : rev ? `<button class="${v.n ? 'cta wide' : 'soft wide'}" data-a="vidaRever">Revisar ${pl(falta, 'cartão', 'cartões')} e ganhar uma vida</button>` : ''}${botaoPremium()}<button class="ghost" data-a="closeSheet">${v.n ? 'Fechar' : 'Agora não'}</button>`)
    return false
  }
  U.temVida = () => vd().n > 0 || folha()

  const barrar = (h, t, extra = '') => { sheet(`<h2>${h}</h2><p>${t}</p><button class="cta wide" data-a="premium">Ver o Premium</button>${extra}<button class="ghost" data-a="closeSheet">Agora não</button>`); return false }
  /** Depois da primeira medalha, e uma vez só, a próxima etapa: o Raio-X, ou o Premium para quem já o fez. */
  U.depoisDaMedalha = () => { if (premium() || cfg.ofMed || document.querySelector('#layer .sheet')) return; setCfg({ ofMed: 1 }); setTimeout(() => { if (document.querySelector('#layer .sheet, #layer .cerim')) return; U.rx() ? U.vende('Você está evoluindo', 'Quer um plano por semana, montado com os erros das suas partidas?') : sheet(`<div class="ganhou"><span class="quemb grande">${boneco('capi', { h: 'feliz' })}</span><h2>Primeira medalha</h2><p>Agora posso olhar suas partidas e dizer o que treinar primeiro. O Raio-X é grátis.</p></div><button class="cta wide" data-a="raioxVai">Fazer o Raio-X</button><button class="ghost" data-a="closeSheet">Agora não</button>`) }, 600) }
  // ---------- limites do xadrez ----------
  U.livreLinha = i => i < lim('gratis_linhas'); U.livreGolpe = () => lim('gratis_linhas') === Infinity
  U.barraLinha = () => barrar('Linha do Premium', `O gratuito traz ${pl(lim('gratis_linhas'), 'linha', 'linhas')} de cada abertura. No Premium, todas abrem, com as linhas matadoras.`)
  U.restaPuzzle = () => Math.max(0, lim('limite_puzzles') - P.doDia().pz)
  U.podePuzzle = () => U.restaPuzzle() > 0 || barrar('Você resolveu os de hoje', `O gratuito inclui ${pl(lim('limite_puzzles'), 'puzzle', 'puzzles')} por dia. Amanhã tem mais, e os que você errou continuam nas revisões.`)
  U.usouPuzzle = () => {}
  U.podeAnalise = () => P.doDia().an < lim('limite_analises') || barrar('A análise de hoje já foi', `O gratuito inclui ${pl(lim('limite_analises'), 'análise', 'análises')} de partida por dia. O tabuleiro livre continua aberto.`)
  U.usouAnalise = () => P.marca('an')
  /** Em Fundamentos e nos finais, só as primeiras unidades são do gratuito. No curso às cegas, que tem seis, o dobro: um terço dele. */
  const livres = c => c.id === 'c:cegas' ? lim('gratis_unidades') * 2 : /^c:(fund|fin)/.test(c.id) ? lim('gratis_unidades') : Infinity
  U.podeUnidade = (c, i) => i < livres(c)
  U.barraUnidade = c => { const n = livres(c); return barrar('Esta parte é do Premium', `${n === 1 ? 'No gratuito você faz a primeira parte inteira.' : n ? `No gratuito você faz as ${n} primeiras partes inteiras.` : 'Este curso faz parte do Premium.'} O Premium abre o curso todo.`) }
  U.podeCurso = quieto => cursos() < lim('limite_cursos') || !quieto && barrar('Limite de cursos do plano gratuito', `Você já está em ${pl(cursos(), 'curso', 'cursos')}, e o gratuito permite ${lim('limite_cursos')}. Saia de um deles, sem perder o progresso, ou passe para o Premium.`)
  U.podeTarefa = () => {
    if (cursos() > lim('limite_cursos')) return barrar('Escolha seus cursos', `No plano gratuito você estuda até ${pl(lim('limite_cursos'), 'curso', 'cursos')} por vez, e está em ${cursos()}. Saia dos outros para continuar. O progresso deles fica guardado.`, '<button class="soft" data-a="tab" data-v="learn">Ver meus cursos</button>')
    if (vd().n <= 0) return folha()
    const f = P.doDia().tf, n = lim('limite_tarefas'); return f < n || barrar('Você completou as tarefas de hoje', `O gratuito inclui ${pl(n, 'lição, prova ou desafio', 'lições, provas ou desafios')} por dia. Amanhã tem mais, e suas revisões continuam liberadas.`)
  }
  U.podeRever = quieto => { const n = lim('limite_revisoes'); if (P.doDia().r < n) return true; const f = () => barrar('Você completou as revisões de hoje', `O gratuito inclui ${pl(n, 'cartão', 'cartões')} por dia. O que faltou fica para amanhã.`); quieto ? setTimeout(f, 700) : f(); return false }
  U.usoLinha = () => { if (premium()) return ''; const t = lim('limite_tarefas'), f = P.doDia().tf, v = vd(); return `<button class="uso" data-a="premium"><span>Plano gratuito${v.max < Infinity ? `: ${v.n} de ${pl(v.max, 'vida', 'vidas')}${v.falta ? `, mais uma em ${espera(v.falta)}` : ''}` : t < Infinity ? `: ${Math.min(f, t)} de ${t} tarefas hoje` : ''}</span><b>Premium</b></button>` }
  /** O plano que vale agora: o presente só aparece para quem não tem outro. */
  const zona = () => { const z = Z(); return presente() && !(U.signed() && z.tipo && z.tipo !== 'gratuito' && Date.now() < (z.ate ?? Infinity)) ? { ...z, tipo: 'presente', ate: cfg.gift.ate } : z }
  const NOME = { assinatura: 'Premium', cortesia: 'Premium, cortesia', teste: 'Teste do Premium', presente: 'Premium de presente', gratuito: 'Plano gratuito' }
  U.planoLinha = () => {
    if (!vale() && !Z().admin) return ''
    const z = zona(), p = premium(), falta = z.ate ? Math.ceil((z.ate - Date.now()) / DIA) : 0
    return `${vale() ? `<section class="block plano ${p ? 'sim' : ''}"><div><h2>${NOME[p ? z.tipo : 'gratuito']}</h2><p>${p ? (z.ate ? `Vai até ${dt(z.ate)}${falta <= 3 ? `, ${falta <= 1 ? 'último dia' : `faltam ${falta} dias`}` : ''}.` : 'Sem data para acabar.') : vd().max < Infinity ? 'Cada erro gasta uma vida.' : 'Com alguns limites.'}</p></div><button class="${p && !['teste', 'presente'].includes(z.tipo) ? 'soft' : 'cta'}" data-a="premium">${p && !['teste', 'presente'].includes(z.tipo) ? 'Detalhes' : 'Ver o Premium'}</button></section>` : ''}${z.admin ? '<button class="soft lead" data-a="admin">Administração</button>' : ''}`
  }

  const dia = n => n == null ? 'Sem limite' : n
  V.premium = v => {
    const z = zona(), c = C(), p = premium(), logado = U.signed()
    const bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<span></span></div>`
    if (!vale()) return `${bar}<header class="hero"><h1>Tudo liberado</h1><p class="sub">Este app está sem limites agora. Aproveite.</p></header>`
    const assina = p && !['teste', 'presente'].includes(z.tipo), testa = !p && c.dias_teste && !z.teste_usado && !U.menor(), dias = pl(c.dias_teste, 'dia', 'dias')
    const lin = (t, a, b = 'Sem limite', s = '') => `<li><span>${t}${s ? `<small>${s}</small>` : ''}</span><em>${a}</em><b>${b}</b></li>`
    return `${bar}<header class="premH"><span>${boneco('capi', { h: 'feliz', n: 7 })}</span><h1>${assina ? 'Você é Premium' : 'Um treino feito para você'}</h1><p>${p ? (z.ate ? `${z.tipo === 'teste' ? 'Seu teste vai' : z.tipo === 'presente' ? 'Seu presente vai' : 'Seu acesso vai'} até ${dt(z.ate)}.` : 'Seu acesso não tem data para acabar.') : c.limite_vidas != null ? 'Erre quantas vezes precisar. No Premium, as vidas não acabam.' : (U.fraquezas?.().length ? 'Você já viu onde perde pontos. Aqui está o plano para corrigir, semana a semana.' : 'Um plano feito das suas partidas, com todas as linhas, lições e puzzles abertos.')}</p></header><main class="form">
    ${testa ? `<div class="testaP"><button class="cta wide" data-a="${logado ? 'testar' : 'login'}">Testar grátis por ${dias}</button><p class="tip">Sem cartão. No fim, você volta sozinho para o gratuito.</p></div>` : ''}
    ${U.menor() ? '<section class="block"><p>O Premium precisa de uma conta, que não está disponível para você agora. A parte gratuita continua aberta.</p></section>' : venda()}
    <section class="block"><ul class="compP"><li class="cab"><span></span><em>Grátis</em><b>Premium</b></li>${lin('Raio-X do seu jogo', 'A maior fraqueza', 'Completo', 'com exemplos das suas partidas')}${lin('Puzzles das suas partidas', '1 por dia', 'Todos')}${lin('Plano da semana', 'Não', 'Sim', 'um foco novo toda segunda')}${lin('Antes e depois', 'O principal', 'Completo', 'o que melhorou no seu jogo')}${lin('Partida explicada', '1 por semana', 'Todas', 'pelo professor')}${lin('Enfrente a lenda', '1 por semana', 'Todas')}${c.limite_vidas != null ? lin('Vidas', c.limite_vidas, undefined, `no grátis, uma volta a cada ${c.horas_vida || 4}h`) : ''}${lin('Puzzles', c.limite_puzzles ?? 'Livre', 'Livre', 'por dia')}${lin('Análises de partida', c.limite_analises ?? 'Livre', 'Livre', 'por dia')}${lin('Linhas', c.gratis_linhas ?? 'Todas', 'Todas', 'em cada abertura')}${lin('Linhas matadoras', c.gratis_linhas == null ? 'Sim' : 'Não', 'Sim')}${lin('Fundamentos e finais', c.gratis_unidades == null ? 'Tudo' : pl(c.gratis_unidades, 'parte', 'partes'), 'Tudo', c.gratis_unidades == null ? '' : 'de cada curso')}${lin('Xadrez às cegas', c.gratis_unidades == null ? 'Tudo' : pl(c.gratis_unidades * 2, 'parte', 'partes'), 'Tudo', c.gratis_unidades == null ? '' : 'de seis; jogar às cegas é livre')}${lin('História do xadrez', 'Tudo', 'Tudo')}${lin('Robôs e partidas online', 'Sim', 'Sim')}</ul></section></main>`
  }
  const TEMPO = { P1W: ['por semana', '1 semana'], P1M: ['por mês', '1 mês'], P3M: ['a cada 3 meses', '3 meses'], P6M: ['a cada 6 meses', '6 meses'], P1Y: ['por ano', '1 ano'] }, MESES = { P1M: 1, P3M: 3, P6M: 6, P1Y: 12 }
  const prazo = p => { const m = /^P(\d+)([DWMY])$/.exec(p); return m ? pl(+m[1], ...{ D: ['dia', 'dias'], W: ['semana', 'semanas'], M: ['mês', 'meses'], Y: ['ano', 'anos'] }[m[2]]) : p }
  function venda() {
    const z = Z(), x = z.compra, gerir = t => `<button class="soft wide" data-a="lojaGerir">${t}</button>`
    if (L.vendo) return '<section class="block"><h2>Confirmando sua compra</h2><p>Só um instante.</p></section>'
    if (premium() && z.tipo === 'assinatura') return `<section class="block"><h2>Sua assinatura</h2><p>${x?.estado === 'carencia' ? 'A Play Store não conseguiu cobrar a renovação. Atualize a forma de pagamento para não perder o Premium.' : x?.renova ? `Renova sozinha em ${dt(z.ate)}.` : `Está cancelada. Você usa o Premium até ${dt(z.ate)}, sem nova cobrança.`}</p>${gerir(x?.estado === 'carencia' ? 'Atualizar pagamento' : x?.renova ? 'Mudar ou cancelar na Play Store' : 'Ver na Play Store')}</section>`
    if (premium() && z.tipo === 'cortesia') return ''
    if (x?.estado === 'suspensa') return `<section class="block"><h2>${FALHA.suspensa[0]}</h2><p>${FALHA.suspensa[1]}</p>${gerir('Abrir a Play Store')}<button class="ghost" data-a="lojaRestaura">Já atualizei, conferir</button></section>`
    const vem = t => `<p class="empty">${t}</p>`
    const previa = !!z.admin && L.planos !== null && !L.planos.length
    if (!previa) {
    if (L.planos === null || U.signed() && L.pronta === null) return vem('Abrindo a Play Store…')
    if (U.signed() && !L.pronta) return vem(L.motivo === 'rede' ? 'Sem conexão. Tente de novo mais tarde.' : 'A assinatura abre em breve.')
    if (!L.planos.length) return vem(L.erro === 2 || L.erro === 12 || L.erro === -1 ? 'Sem conexão com a Play Store. Tente de novo mais tarde.' : 'A assinatura só aparece no app instalado pela Play Store.')
    }
    // O administrador vê a vitrine com os preços planejados enquanto a loja não responde.
    const O = [...(previa ? U.precosPlanejados : L.planos)].sort((a, b) => (MESES[a.periodo] || 0) - (MESES[b.periodo] || 0)), mes = O.find(o => o.periodo === 'P1M')
    const sel = O.find(o => o.plano === top().plano) || O.find(o => o.periodo === 'P1Y') || O[0], testa = !premium() && C().dias_teste && !Z().teste_usado
    const real = v => 'R$ ' + v.toFixed(2).replace('.', ',')
    const cartao = o => {
      const m = MESES[o.periodo], cheio = mes && m > 1 ? mes.micros * m : 0, corta = cheio > o.micros, br = /^R\$/.test(o.preco), menos = corta ? Math.floor(100 - o.micros / cheio * 100) : 0
      const oferta = o.gratis ? `${prazo(o.gratis)} grátis antes da primeira cobrança` : o.comeca ? `${esc(o.comeca)} ${o.vezes > 1 ? `nas ${o.vezes} primeiras cobranças` : 'na primeira cobrança'}` : ''
      return `<button role="radio" aria-checked="${o === sel}" class="${corta ? 'corta' : ''}" data-a="planoSel" data-v="${esc(o.plano)}">${corta ? `<em class="selo">${menos}% mais barato</em>` : ''}<i></i><span><b>${{ P1M: 'Mensal', P1Y: 'Anual' }[o.periodo] || 'A cada ' + prazo(o.periodo)}</b><small>${oferta || (corta && br ? `${real(o.micros / 1e6 / m)} por mês` : 'Cancele quando quiser')}</small></span><span class="val">${corta && br ? `<s aria-label="${m} meses no mensal: ${real(cheio / 1e6)}">${real(cheio / 1e6)}</s>` : ''}<b>${esc(o.preco)}</b><small>${TEMPO[o.periodo]?.[0] || 'a cada ' + prazo(o.periodo)}</small></span>${corta && br ? `<span class="poupa">Você economiza <b>${real((cheio - o.micros) / 1e6)}</b><small>${m} meses no plano mensal custam ${real(cheio / 1e6)}.</small></span>` : ''}</button>` }
    return `<section class="block"><h2>${testa ? 'Ou assine agora' : 'Escolha seu plano'}</h2>${previa ? '<p class="tip">Prévia: só você, administrador, vê isto agora. Os preços reais virão da Play Store.</p>' : ''}<div class="precP" role="radiogroup" aria-label="Planos">${[...O].reverse().map(cartao).join('')}</div><button class="${testa ? 'soft' : 'cta'} wide" data-a="assinar" data-v="${esc(sel.plano)}">Assinar por ${esc(sel.preco)} ${TEMPO[sel.periodo]?.[0] || 'a cada ' + prazo(sel.periodo)}</button><p class="tip">A Play Store cobra e renova sozinha pelo mesmo período, até você cancelar por lá.</p><button class="ghost" data-a="lojaRestaura">Já assinei, restaurar</button></section>`
  }
  after.premium = v => { if (!v.lido) { v.lido = 1; U.planoSync(); if (vale()) U.lojaVer() } }
  const rpc = (f, o = {}) => U.cloudCall('POST', 'rpc/' + f, o), vai = f => async v => { try { await f(v) } catch (e) { fail(e) } }
  Object.assign(A, {
    vidasVer: folha, vidaRever: () => { const n = CARTOES - (vd().r || 0); closeSheet(); const ids = Object.values(U.paraHoje()).reduce((s, x) => s + x.n, 0); ids ? A.study('*') : A.trMix(n) },
    premium: () => { closeSheet(); if (top().s !== 'premium') go('premium') },
    testar: vai(async () => { closeSheet(); const r = await rpc('comecar_teste'); await U.planoSync(); draw(); toast({ ok: 'Teste ativo. Bons estudos!', usado: 'Esta conta já usou o teste.', ja_premium: 'Você já é Premium.', fechado: 'O teste não está disponível agora.', entrar: 'Entre na sua conta.' }[r], r !== 'ok') }),
    assinar: q => { if (!L.planos?.length) return toast('É só uma prévia. A compra funciona no app da Play Store.')
      if (!U.signed()) return A.login(); if (!Z().dono) { toast('Um instante, preparando.'); return U.planoSync() } N.lojaComprar(q, Z().dono) },
    planoSel: q => { top().plano = q; draw() },
    lojaRestaura: () => { closeSheet(); if (!U.signed()) return A.login(); if (!N.lojaCompras) return toast('A Play Store não está disponível aqui.', true); L.modo = 'restaura'; N.lojaCompras() }, lojaGerir: () => N.lojaGerir?.(), politica: () => N.site(U.politica()),
  })
  // ---------- presente ----------
  A.gifVer = () => sheet(`<div class="ganhou"><span class="quemb grande">${boneco('capi', { h: 'feliz', n: 7 })}</span><h2>3 dias de Premium, de presente</h2><p>Abra o relatório completo, refaça os seus próprios erros e treine sem limite. Sem cartão e sem conta: depois de 3 dias, volta sozinho para o gratuito.</p></div><button class="cta wide" data-a="gifAbre">Começar meus 3 dias</button><button class="ghost" data-a="closeSheet">Guardar para depois</button>`)
  A.gifAbre = () => { if (!U.podePresente()) return closeSheet(); const de = Date.now(); setCfg({ gift: { de, ate: de + 3 * DIA } }); closeSheet(); som('medalha', 2); confetti(true); draw(); toast(`Aproveite até ${new Date(de + 3 * DIA).toLocaleDateString('pt-BR', { weekday: 'long' })}`); U.rxAmplia() }
  A.gifFim = () => { setCfg({ gift: { ...cfg.gift, fim: 1 } }); A.premium() }
  U.presenteCard = () => { const g = cfg.gift, c = (a, t, s) => `<button class="resume" style="--c:#FFC445" data-a="${a}"><i>${art('spark')}</i><span><b>${t}</b><small>${s}</small></span></button>`
    if (U.podePresente()) return c('gifVer', 'Um presente para você', '3 dias de Premium, sem cartão'); if (!g || !vale()) return ''
    if (presente()) { const h = Math.ceil((g.ate - Date.now()) / 36e5); return zona().tipo !== 'presente' || h > 30 ? '' : c('premium', h > 1 ? `Seu presente acaba em ${h} horas` : 'Última hora do seu presente', 'Veja como continuar') }
    return !premium() && !g.fim && Date.now() < g.ate + 6 * DIA ? c('gifFim', 'Seus 3 dias acabaram', 'Veja o que continua aberto no Premium') : '' }
  void back
}
