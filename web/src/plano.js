// Plano gratuito e premium. As regras e os preços vêm do servidor, onde o administrador os define.
import { N, db, cfg, setCfg, myCourses } from './store.js'
import * as P from './pontos.js'
import { esc } from './render.js'
import { art } from './art.js'

export const reais = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const DIA = 864e5, dt = t => new Date(t).toLocaleDateString('pt-BR')
export function planos(U) {
  const { V, A, after, btnIc, go, back, draw, top, toast, fail, sheet, closeSheet, pl } = U
  const Z = () => cfg.plano || {}, C = () => Z().config
  /** Sem conta ligada, sem regras baixadas ou com a cobrança desligada, tudo é livre. */
  const vale = () => { try { return U.cloudOn() && !!C()?.cobrar } catch { return false } }
  /** Offline, o premium vale até vencer; sem falar com o servidor, no máximo 30 dias. */
  const premium = () => { const z = Z(); return !vale() || (U.signed() && z.tipo && z.tipo !== 'gratuito' && Date.now() < Math.min(z.ate ?? Infinity, (z.em || 0) + 30 * DIA)) }
  const lim = k => { const v = C()?.[k]; return premium() || v == null ? Infinity : v }
  const cursos = () => myCourses().filter(c => c.builtin).length
  U.premium = premium
  let indo = 0
  U.planoSync = async () => {
    if (!U.cloudOn() || indo) return; indo = 1
    try { const antes = JSON.stringify([premium(), Z().admin, C()]); const z = U.signed() ? await U.cloudCall('POST', 'rpc/meu_plano', {}) : { config: await U.cloudCall('POST', 'rpc/config_publica', {}) }; if (z) setCfg({ plano: { ...z, em: Date.now() } }, true); if (antes !== JSON.stringify([premium(), Z().admin, C()]) && ['home', 'set', 'profile', 'premium'].includes(top().s)) draw() } catch (e) { console.warn(e) } finally { indo = 0 }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - (Z().em || 0) > 18e5) U.planoSync() })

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
  const testavel = () => !premium() && C()?.dias_teste && !Z().teste_usado
  const botaoPremium = () => testavel() ? `<button class="cta wide" data-a="${U.signed() ? 'testar' : 'login'}">Testar o Premium grátis por ${pl(C().dias_teste, 'dia', 'dias')}</button><p class="tip">Vidas sem limite. Sem cartão e sem cobrança no fim.</p>` : '<button class="cta wide" data-a="premium">Ver o Premium</button>'
  const folha = () => {
    const v = vd(), falta = CARTOES - (v.r || 0), rev = [...db.cards.values()].some(c => !c.hold)
    sheet(`<div class="ganhou"><div class="fila">${Array.from({ length: Math.min(v.max, 10) }, (_, i) => `<span class="${i < v.n ? '' : 'foi'}">${art('vida')}</span>`).join('')}</div><h2>${v.n ? `Você tem ${v.n} de ${pl(v.max, 'vida', 'vidas')}` : 'Suas vidas acabaram'}</h2><p>${v.n === v.max ? 'Cada erro em lição, prova ou lista gasta uma. Revisar cartões não gasta.' : `A próxima volta em ${espera(v.falta)}. ${v.n ? 'Revisar cartões não gasta vida.' : 'Sua lição fica guardada enquanto o app estiver aberto.'}`}</p></div>${v.n === v.max ? '' : rev ? `<button class="${v.n ? 'cta wide' : 'soft wide'}" data-a="vidaRever">Revisar ${pl(falta, 'cartão', 'cartões')} e ganhar uma vida</button>` : ''}${botaoPremium()}<button class="ghost" data-a="closeSheet">${v.n ? 'Fechar' : 'Agora não'}</button>`)
    return false
  }
  U.temVida = () => vd().n > 0 || folha()

  const barrar = (h, t, extra = '') => { sheet(`<h2>${h}</h2><p>${t}</p><button class="cta wide" data-a="premium">Ver o Premium</button>${extra}<button class="ghost" data-a="closeSheet">Agora não</button>`); return false }
  // ---------- limites do xadrez ----------
  U.livreLinha = i => i < lim('gratis_linhas'); U.livreGolpe = () => lim('gratis_linhas') === Infinity
  U.barraLinha = () => barrar('Linha do Premium', `O gratuito traz ${pl(lim('gratis_linhas'), 'linha', 'linhas')} de cada abertura. No Premium, todas abrem, com as linhas matadoras.`)
  U.restaPuzzle = () => Math.max(0, lim('limite_puzzles') - P.doDia().pz)
  U.podePuzzle = () => U.restaPuzzle() > 0 || barrar('Você resolveu os de hoje', `O gratuito inclui ${pl(lim('limite_puzzles'), 'puzzle', 'puzzles')} por dia. Amanhã tem mais, e os que você errou continuam nas revisões.`)
  U.usouPuzzle = () => {}
  U.podeAnalise = () => P.doDia().an < lim('limite_analises') || barrar('A análise de hoje já foi', `O gratuito inclui ${pl(lim('limite_analises'), 'análise', 'análises')} de partida por dia. O tabuleiro livre continua aberto.`)
  U.usouAnalise = () => P.marca('an')
  /** Em Fundamentos e nos finais, só as primeiras unidades são do gratuito. */
  U.podeUnidade = (c, i) => !/^c:(fund|fin)/.test(c.id) || i < lim('gratis_unidades')
  U.barraUnidade = () => barrar('Esta parte é do Premium', 'No gratuito você faz a primeira unidade inteira. O Premium abre o curso todo.')
  U.podeCurso = quieto => cursos() < lim('limite_cursos') || !quieto && barrar('Limite de cursos do plano gratuito', `Você já está em ${pl(cursos(), 'curso', 'cursos')}, e o gratuito permite ${lim('limite_cursos')}. Saia de um deles, sem perder o progresso, ou passe para o Premium.`)
  U.podeTarefa = () => {
    if (cursos() > lim('limite_cursos')) return barrar('Escolha seus cursos', `No plano gratuito você estuda até ${pl(lim('limite_cursos'), 'curso', 'cursos')} por vez, e está em ${cursos()}. Saia dos outros para continuar. O progresso deles fica guardado.`, '<button class="soft" data-a="tab" data-v="learn">Ver meus cursos</button>')
    if (vd().n <= 0) return folha()
    const f = P.doDia().tf, n = lim('limite_tarefas'); return f < n || barrar('Você completou as tarefas de hoje', `O gratuito inclui ${pl(n, 'lição, prova ou lista', 'lições, provas ou listas')} por dia. Amanhã tem mais, e suas revisões continuam liberadas.`)
  }
  U.podeRever = quieto => { const n = lim('limite_revisoes'); if (P.doDia().r < n) return true; const f = () => barrar('Você completou as revisões de hoje', `O gratuito inclui ${pl(n, 'cartão', 'cartões')} por dia. O que faltou fica para amanhã.`); quieto ? setTimeout(f, 700) : f(); return false }
  U.usoLinha = () => { if (premium()) return ''; const t = lim('limite_tarefas'), f = P.doDia().tf, v = vd(); return `<button class="uso" data-a="premium"><span>Plano gratuito${v.max < Infinity ? `: ${v.n} de ${pl(v.max, 'vida', 'vidas')}${v.falta ? `, mais uma em ${espera(v.falta)}` : ''}` : t < Infinity ? `: ${Math.min(f, t)} de ${t} tarefas hoje` : ''}</span><b>Premium</b></button>` }
  const NOME = { assinatura: 'Premium', cortesia: 'Premium, cortesia', teste: 'Teste do Premium', gratuito: 'Plano gratuito' }
  U.planoLinha = () => {
    if (!vale() && !Z().admin) return ''
    const z = Z(), p = premium(), falta = z.ate ? Math.ceil((z.ate - Date.now()) / DIA) : 0
    return `${vale() ? `<section class="block plano ${p ? 'sim' : ''}"><div><h2>${NOME[p ? z.tipo : 'gratuito']}</h2><p>${p ? (z.ate ? `Vai até ${dt(z.ate)}${falta <= 3 ? `, ${falta <= 1 ? 'último dia' : `faltam ${falta} dias`}` : ''}.` : 'Sem data para acabar.') : vd().max < Infinity ? 'Cada erro gasta uma vida.' : 'Com alguns limites.'}</p></div><button class="${p && z.tipo !== 'teste' ? 'soft' : 'cta'}" data-a="premium">${p && z.tipo !== 'teste' ? 'Detalhes' : 'Ver o Premium'}</button></section>` : ''}${z.admin ? '<button class="soft lead" data-a="admin">Administração</button>' : ''}`
  }

  const dia = n => n == null ? 'Sem limite' : n
  V.premium = v => {
    const z = Z(), c = C(), p = premium(), logado = U.signed(), ped = z.pedido
    const bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<span></span></div>`
    if (!vale()) return `${bar}<header class="hero"><h1>Tudo liberado</h1><p class="sub">Este app está sem limites agora. Aproveite.</p></header>`
    const vende = c.preco_mes || c.preco_ano, ano = c.preco_ano && c.preco_mes ? Math.round(100 - c.preco_ano / (c.preco_mes * 12) * 100) : 0
    return `${bar}<header class="hero"><h1>${p && z.tipo !== 'teste' ? 'Você é Premium' : 'Treine sem limite'}</h1><p class="sub">${p ? (z.ate ? `${z.tipo === 'teste' ? 'Seu teste vai' : 'Seu acesso vai'} até ${dt(z.ate)}.` : 'Seu acesso não tem data para acabar.') : c.limite_vidas != null ? 'Erre quantas vezes precisar. No Premium, as vidas não acabam.' : 'Todas as aberturas, todos os cursos, puzzles e análises à vontade.'}</p></header><main class="form">
    <section class="block"><table class="compara"><tr><td></td><th>Gratuito</th><th>Premium</th></tr>${c.limite_vidas != null ? `<tr><td>Vidas</td><td>${c.limite_vidas}, uma volta a cada ${c.horas_vida || 4}h</td><td>Sem limite</td></tr>` : ''}<tr><td>Linhas por abertura</td><td>${c.gratis_linhas ?? 'Todas'}</td><td>Todas, e as matadoras</td></tr><tr><td>Fundamentos e finais</td><td>${c.gratis_unidades == null ? 'Tudo' : pl(c.gratis_unidades, 'unidade', 'unidades')}</td><td>Tudo</td></tr><tr><td>Puzzles por dia</td><td>${dia(c.limite_puzzles)}</td><td>Sem limite</td></tr><tr><td>Análises de partida por dia</td><td>${dia(c.limite_analises)}</td><td>Sem limite</td></tr><tr><td>Robôs, online e lembretes</td><td>Sim</td><td>Sim</td></tr></table></section>
    ${!p && c.dias_teste && !z.teste_usado ? `<button class="cta wide" data-a="${logado ? 'testar' : 'login'}">Testar grátis por ${pl(c.dias_teste, 'dia', 'dias')}</button><p class="tip">Sem pagamento e sem cobrança no fim. Depois, você volta sozinho para o gratuito.</p>` : ''}
    ${ped?.estado === 'aberto' ? `<section class="block"><h2>Pagamento em análise</h2><p>Pedido <b>${esc(ped.codigo)}</b>, ${reais(ped.valor)}. Assim que o pagamento for conferido, o Premium entra sozinho.</p>${pagar(c, ped)}<button class="soft" data-a="planoRe">Já foi aprovado? Conferir</button><button class="ghost" data-a="desistir">Cancelar pedido</button></section>`
      : vende ? `<section class="block"><h2>${p && z.tipo === 'assinatura' ? 'Renovar' : 'Assinar'}</h2>${ped?.estado === 'recusado' ? '<p class="note">Não encontramos o pagamento do último pedido. Se você pagou, faça um novo e escreva o nome de quem pagou.</p>' : ''}<div class="precos">${c.preco_mes ? `<button data-a="assinar" data-v="mes"><b>${reais(c.preco_mes)}</b><span>por 1 mês</span></button>` : ''}${c.preco_ano ? `<button data-a="assinar" data-v="ano"><b>${reais(c.preco_ano)}</b><span>por 1 ano${ano > 0 ? `, ${ano}% menos` : ''}</span></button>` : ''}</div><p class="tip">Não renova sozinho. ${p && z.tipo === 'assinatura' ? 'O período novo soma ao que você já tem.' : 'Quando acabar, você decide se continua.'}</p></section>` : p ? '' : '<p class="empty">A assinatura abre em breve.</p>'}</main>`
  }
  const pagar = (c, ped) => `${c.pagamento ? `<div class="pix"><p>${esc(c.pagamento).replace(/\n/g, '<br>')}</p><button class="soft" data-a="copiaPix">Copiar</button></div>` : ''}${c.link ? '<button class="cta wide" data-a="irPagar">Abrir página de pagamento</button>' : ''}<p class="tip">Escreva o código ${esc(ped.codigo)} na descrição do pagamento.</p>`
  after.premium = v => { if (!v.lido) { v.lido = 1; U.planoSync() } }
  const rpc = (f, o = {}) => U.cloudCall('POST', 'rpc/' + f, o), vai = f => async v => { try { await f(v) } catch (e) { fail(e) } }
  Object.assign(A, {
    vidasVer: folha, vidaRever: () => { const n = CARTOES - (vd().r || 0); closeSheet(); const ids = Object.values(U.paraHoje()).reduce((s, x) => s + x.n, 0); ids ? A.study('*') : A.trMix(n) },
    premium: () => { closeSheet(); if (top().s !== 'premium') go('premium') }, planoRe: vai(async () => { indo = 0; await U.planoSync(); draw(); toast(premium() ? 'Premium ativo' : 'Ainda em análise') }),
    testar: vai(async () => { closeSheet(); const r = await rpc('comecar_teste'); await U.planoSync(); draw(); toast({ ok: 'Teste ativo. Bons estudos!', usado: 'Esta conta já usou o teste.', ja_premium: 'Você já é Premium.', fechado: 'O teste não está disponível agora.', entrar: 'Entre na sua conta.' }[r], r !== 'ok') }),
    assinar: q => { if (!U.signed()) return A.login(); const c = C(); sheet(`<h2>Premium por ${q === 'ano' ? '1 ano' : '1 mês'}: ${reais(q === 'ano' ? c.preco_ano : c.preco_mes)}</h2><label class="fld"><span>Nome de quem vai pagar</span><input id="pnome" maxlength="80" autocomplete="name"></label><p class="tip">Usamos o nome só para achar seu pagamento.</p><button class="cta wide" data-a="assinar2" data-v="${q}">Continuar</button><button class="ghost" data-a="closeSheet">Cancelar</button>`) },
    assinar2: vai(async q => { const n = document.querySelector('#pnome').value.trim(); if (!n) return toast('Escreva o nome de quem vai pagar.', true); closeSheet(); const r = await rpc('pedir_assinatura', { qual: q, recado: n }); if (!r?.startsWith('ok')) return toast('A assinatura não está disponível agora.', true); await U.planoSync(); draw(true) }),
    desistir: vai(async () => { await rpc('cancelar_pedido'); await U.planoSync(); draw() }), copiaPix: () => { N.copiar(C().pagamento); toast('Copiado') }, irPagar: () => N.site(C().link),
  })
  void back
}
