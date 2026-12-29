// Ranking, amigos e perfil público. Só sai do aparelho o que a pessoa liberou.
import { N, db, cfg, setCfg, myCourses } from './store.js'
import * as P from './pontos.js'
import * as S from './sched.js'
import * as Q from './lista.js'
import { esc, line } from './render.js'
import { COURSES } from './content.js'
import { avatarDe } from './me.js'
import { areaOf } from './org.js'
import { CONQ, medalha } from './conquistas.js'
import { fig } from './figuras.js'
import { rich } from './render.js'
import { boneco } from './elenco.js'
import { som } from './som.js'
import { desenha, deCodigo, deNome } from './duelista.js'
import { cara, meuVisual } from './loja.js'

const AREAS = ['Xadrez', 'Outros']
/** Nome de categoria criado pela pessoa não vai para a nuvem: conta como Outros. */
const conhecida = a => a === 'Bônus' || AREAS.includes(a) ? a : 'Outros'
export const GRITOS = ['Bora estudar!', 'Mandou bem!', 'Que sequência!', 'Já te alcanço!', 'Senti falta da disputa', 'Boa sorte no torneio!']
/** Reações do mural. A ordem é o número guardado na nuvem: só acrescentar no fim. */
export const REACOES = [['fire', 'Pegou fogo'], ['brain', 'Mente brilhante'], ['rocket', 'Decolou'], ['flexed-biceps', 'Força!'], ['party-popper', 'Festa!'], ['crown', 'Realeza'], ['chess-pawn', 'Belo lance'], ['light-bulb', 'Quero aprender']]
/** Frases de quem compartilha uma lição. Mesma regra: só acrescentar no fim. */
export const FRASES = ['Acabei de fazer esta. Recomendo!', 'Esta mudou meu jeito de ver o assunto.', 'Difícil, mas vale a pena.', 'Rápida e boa para hoje.', 'Quero ver você gabaritar esta.', 'Bora treinar juntos?', 'Aparece em toda partida!', 'Lembrei de você.']
const MOSTRA = { conquistas: ['Conquistas', 'Os marcos que você já alcançou'], cursos: ['Cursos', 'Em quais você está e quanto já fez'], stats: ['Estatísticas', 'Respostas, acertos, lições e medalhas'], recordes: ['Recordes', 'Maior sequência, melhor dia e acertos seguidos'], uso: ['Uso', 'Pontos por dia, semana e mês'] }
const num = v => (+v || 0).toLocaleString('pt-BR')

export function social(U) {
  const { V, A, after, ic, I, btnIc, go, back, draw, top, toast, fail, sheet, closeSheet, seg, pl } = U
  const me = () => cfg.social || {}
  let R = { per: 'semana', area: '', am: false }, rede = null, lista = null, chave = '', mural = null, pessoa = {}, F = null, erro = '', gente = null, carregando = false, denovo = false, vez = 0
  const on = () => U.cloudOn(), dentro = () => !!me().apelido
  const rpc = async (f, o = {}) => { try { return await U.cloudCall('POST', 'rpc/' + f, o) } catch (e) { if (/erro 404/.test(e.message)) throw new Error('O banco da conta ainda não tem a parte social. Rode de novo o arquivo nuvem/banco.sql.'); throw e } }
  U.convidaveis = GRITOS

  /** Só o que está liberado entra aqui. Títulos de cursos criados pela pessoa ficam de fora. */
  function vitrine(show = me().show || {}) {
    const o = {}, all = c => c.units.flatMap(u => u.lessons)
    if (show.cursos) o.cursos = myCourses().filter(c => c.builtin).map(c => ({ k: c.id.slice(2), p: Math.round(100 * all(c).filter(l => l.done).length / all(c).length), m: Q.count(c)[0] }))
    if (show.stats) { const s = S.stats(), M = [...db.medals.values()].filter(m => m.level); o.stats = { n: P.janela(9999).n, acerto: s.retention == null ? null : Math.round(s.retention * 100), licoes: myCourses().reduce((a, c) => a + all(c).filter(l => l.done).length, 0), prata: M.filter(m => m.level === 1).length, ouro: M.filter(m => m.level > 1).length } }
    if (show.recordes) { const r = P.recordes(); o.recordes = { sequencia: r.sequencia, dia: r.dia, seguidas: r.seguidas, agora: P.sequencia().now } }
    if (show.conquistas) o.conquistas = cfg.conq || {}
    if (show.uso) o.uso = { d: P.ultimos(28).map(x => x[1]), semana: P.janela(7), mes: P.janela(30) }
    return o
  }
  const salvar = o => rpc('salvar_perfil', { novo_apelido: o.apelido, novo_avatar: cfg.profile?.avatar ?? 0, novo_quem: o.quem, ranking: o.rank, nova_vitrine: vitrine(o.show) })
  let subindo = 0
  U.pushPoints = async tudo => {
    if (!U.liberado() || !dentro() || subindo) return
    subindo = 1
    try {
      const L = P.linhas(tudo || !cfg.ptsUp ? 0 : 10, conhecida); for (let i = 0; i < L.length; i += 500) await rpc('enviar_pontos', { linhas: L.slice(i, i + 500) })
      const v = JSON.stringify([vitrine(), cfg.profile?.avatar]); if (v !== cfg.vitUp) { await salvar(me()); setCfg({ vitUp: v }, true) }
      const M = P.missoes(), m = JSON.stringify([P.dia(), M.map(x => [x.k, x.tem, x.alvo])]); if (m !== cfg.misUp) { await rpc('salvar_missoes', { quais: M.map(x => [x.k, x.tem, x.alvo]) }); setCfg({ misUp: m }, true) }
      if (M.every(x => x.ok) && cfg.misPub !== P.dia()) { setCfg({ misPub: P.dia() }, true); U.publica('missoes', P.dia().replaceAll('-', '')) }
      setCfg({ ptsUp: true }, true)
    } finally { subindo = 0 }
  }
  // Pedidos de amizade e publicações chegam enquanto o app está aberto: cada entrada na aba confere de novo.
  let velha = false, vista = null
  async function carregar(force) {
    if (!U.liberado()) return
    const k = JSON.stringify([R, top().s === 'social' ? top().tab || '' : '']); if (carregando) { if (force) denovo = true; return } if (!force && chave === k) return
    chave = k; erro = ''; carregando = true; const eu = vez
    try {
      if (!rede || velha) { const x = await rpc('minha_rede'); velha = false; if (eu !== vez) throw 0; rede = x; rede.incentivos.push(...guard.splice(0)); if (cfg.nAm !== rede.amigos.length) setCfg({ nAm: rede.amigos.length }, true); if (!rede.perfil && dentro()) { setCfg({ social: null, ptsUp: false, vitUp: null }) } else if (rede.perfil && !dentro()) setCfg({ social: { apelido: rede.perfil.apelido, quem: rede.perfil.quem, rank: rede.perfil.ranking, mural: me().mural, show: me().show || {} } }); if (rede.incentivos.length) { const i = rede.incentivos; setTimeout(() => sheet(`<h2>${i.length === 1 ? 'Você recebeu um incentivo' : `${i.length} incentivos para você`}</h2><ul class="gritos">${i.slice(0, 8).map(x => `<li><b>@${esc(x.de)}</b><span>${esc(GRITOS[x.qual] || GRITOS[0])}</span></li>`).join('')}</ul><button class="cta wide" data-a="closeSheet">Valeu!</button>`), 300) } }
      if (dentro()) { await U.pushPoints(); const aba = top().s === 'social' ? top().tab || '' : ''; if (!aba) [mural, gente] = await Promise.all([rpc('mural', { antes: 0, so_amigos: false, de: '' }), rpc('gente_hoje').catch(() => [])]); if (aba === 'disp') await U.lerDisputas(true); if (aba === 'rank' || lista) lista = await rpc('ranking', { periodo: R.per, qual_area: R.area, so_amigos: R.am }) }
      if (eu !== vez) throw 0
    } catch (e) { if (e) erro = e.message } // resposta de antes de entrar ou sair não vale mais
    carregando = false; if (denovo || eu !== vez) { denovo = false; rede = lista = null; return carregar(true) }
    if (top().s === 'social') { if (JSON.stringify([R, top().tab || '']) !== k) { chave = ''; draw(); return } draw() }
  }

  // ---------- telas ----------
  const eu = () => { const n = P.nivel(), s = P.sequencia(); return `<section class="block nivel"><div class="nv"><b>${n.n}</b></div><div><h2>${n.t}</h2><p>${num(n.xp)} pontos. Faltam ${num(n.ate - n.xp)} para o nível ${n.n + 1}.</p><div class="prog"><i style="width:${n.p * 100}%"></i></div></div></section>` }
  U.nivelBox = eu
  /** Todo mundo aparece com o duelista. Quem ainda não montou tem um pelo apelido. */
  U.rosto = (x, cls) => cara(x.boneco ? deCodigo(x.boneco) : deNome(x.apelido || 'capi'), cls)
  U.semServidor = () => '<section class="block"><h2>Falta ligar o servidor</h2><p>Este APK foi gerado sem o endereço do servidor. Ranking, mural, amigos e duelos contra pessoas aparecem quando ele for ligado.</p></section>'
  const linha = r => `<li class="${r.eu ? 'eu' : ''}"><button data-a="pessoa" data-v="${esc(r.apelido)}"><i class="pos p${r.posicao}">${r.posicao}</i>${U.rosto(r)}<b>@${esc(r.apelido)}${r.eu ? ' (você)' : ''}</b><em>${num(r.xp)}</em></button></li>`
  V.social = v => {
    if (vista !== v) { vista = v; velha = true; chave = '' }
    const head = `${U.vocePe('social')}<header class="hero sm"><h1>Social</h1>${dentro() && U.signed() ? btnIc('priv', 'gear', 'Privacidade e apelido') : ''}</header><main class="form">`
    if (!on()) return `${head}${eu()}${U.semServidor()}${meuMural()}${recordes()}</main>`
    if (U.menor()) return `${head}${meuMural()}${recordes()}</main>`
    if (!U.signed()) return `${head}${U.conviteBox()}${eu()}<section class="block"><h2>Jogue com outras pessoas</h2><p>Entre com sua conta para aparecer no ranking e acompanhar amigos.</p><button class="cta wide" data-a="login">Entrar ou criar conta</button></section>${meuMural()}${recordes()}</main>`
    if (!U.podeConta()) return `${head}${eu()}${U.faltaIdade()}${meuMural()}${recordes()}</main>`
    if (!dentro()) return `${head}${U.conviteBox()}${eu()}<section class="block"><h2>Jogue com outras pessoas</h2><p>Escolha um apelido e decida o que os outros podem ver. Nada aparece antes disso. Não há conversa nem comentário: só conquistas, lições e reações.</p><button class="cta wide" data-a="priv">Participar</button>${erro ? `<p class="tip">${esc(erro)}</p>` : ''}</section>${recordes()}</main>`
    const n = rede?.pedidos.length
    return `${head}${seg('socTab', [['', 'Mural'], ['disp', 'Disputas'], ['rank', 'Ranking'], ['amigos', `Amigos${n ? ` (${n})` : ''}`]], v.tab || '')}${erro ? `<p class="empty">${esc(erro)}</p><button class="soft" data-a="socRe">Tentar de novo</button>` : v.tab === 'amigos' ? amigos() : v.tab === 'rank' ? ranking() : v.tab === 'disp' ? U.disputasBox() : feed()}</main>`
  }
  const ranking = () => `${seg('rkAm', [['', 'Todo mundo'], ['1', 'Só amigos']], R.am ? '1' : '')}${seg('rkPer', [['semana', 'Semana'], ['mes', 'Mês'], ['tudo', 'Sempre']], R.per)}
    ${!lista ? '<p class="empty">Carregando…</p>' : lista.length ? `<ol class="rank">${lista.map(linha).join('')}</ol>` : `<p class="empty">Ninguém pontuou aqui ainda. A primeira posição está vaga.</p>`}<p class="tip">${R.per === 'semana' ? 'Zera toda segunda-feira. ' : ''}${me().rank ? '' : 'Você só aparece para amigos. Dá para mudar em Privacidade.'}</p>`
  // ---------- mural ----------
  const ha = q => { const m = (Date.now() - new Date(q)) / 6e4; return m < 1 ? 'agora' : m < 60 ? `há ${Math.floor(m)} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : m < 2880 ? 'ontem' : m < 43200 ? `há ${Math.floor(m / 1440)} dias` : new Date(q).toLocaleDateString('pt-BR') }
  const licaoDe = ref => { const [k, u, j] = ref.split(':'), c = COURSES.find(x => x[0] === k)?.[1], l = c?.units.find(x => x.n === +u)?.lessons[+j]; return l && { c, l, lid: 'b:' + ref } }
  const cursoDe = ref => COURSES.find(x => x[0] === ref)?.[1]
  function corpo(p) {
    if (p.tipo === 'conquista') { const c = CONQ[p.ref]; return c && `<button class="pconq" data-a="conqDe" data-v="${p.ref}">${medalha(p.ref, true)}<span><b>${c[0]}</b><small>${c[1]}</small></span></button>` }
    if (p.tipo === 'licao') { const x = licaoDe(p.ref); return x && `<p>${esc(FRASES[p.frase] || FRASES[0])}</p><button class="plic" data-a="abreLic" data-v="${esc(p.ref)}"><span><b>${line(x.l.title)}</b><small>${line(x.c.title)}</small></span>${ic(I.path, 22)}</button>` }
    if (p.tipo === 'curso') { const c = cursoDe(p.ref); return c && `<div class="pconq">${medalha('cu1')}<span><b>Curso concluído</b><small>${line(c.title)}</small></span></div>` }
    if (p.tipo === 'missoes') return `<div class="pconq"><span class="nv ok">${ic(I.check, 26)}</span><span><b>Cumpriu as 3 missões do dia</b><small>${p.eu ? 'Amanhã tem mais' : 'E as suas, já fez?'}</small></span></div>`
    if (p.tipo === 'duelo') { const [t, a, b] = p.ref.split(':'), n = t.split('_').map(k => cursoDe(k)?.title).filter(Boolean).join(' e '); return n && `<div class="pconq"><span class="nv">${+a}<small>×</small>${+b}</span><span><b>Venceu um duelo</b><small>${line(n)}</small></span></div>` }
    if (p.tipo === 'nivel') return `<div class="pconq"><span class="nv"><b>${+p.ref}</b></span><span><b>Chegou ao nível ${+p.ref}</b><small>${P.titulo(+p.ref)}</small></span></div>`
  }
  const post = p => { const b = corpo(p); if (!b) return ''; const N = Object.entries(p.reacoes || {}).filter(([q]) => REACOES[q]).sort((a, z) => z[1] - a[1])
    return `<article class="post ${p.direta ? 'direta' : ''}"><header><button data-a="pessoa" data-v="${esc(p.apelido)}">${U.rosto(p)}<span><b>@${esc(p.apelido)}</b><small>${p.direta ? (p.eu ? `para @${esc(p.alvo || '')}, ` : 'enviou para você, ') : ''}${ha(p.quando)}</small></span></button>${p.eu || p.direta ? btnIc('posApaga', 'x', 'Apagar', `data-v="${p.id}"`) : ''}</header>${b}
    <footer>${N.map(([q, n]) => `<button class="rea ${p.minha === +q ? 'on' : ''}" data-a="reage" data-v="${p.id}|${q}" aria-label="${REACOES[q][1]}, ${n}" aria-pressed="${p.minha === +q}">${fig(REACOES[q][0])}<b>${n}</b></button>`).join('')}${p.eu ? '' : `<button class="rea mais" data-a="reaMais" data-v="${p.id}">${ic(I.plus, 18)} Reagir</button>`}</footer></article>` }
  const anel = m => { const f = (m || []).filter(x => x[1] >= x[2]).length; return [f, (m || []).length || 3] }
  /** Quem está estudando hoje, com o anel das missões. Toque para ver quais são. */
  const hojeG = () => { const eu1 = P.missoes(), ef = eu1.filter(m => m.ok).length, um = (a, r, f, n, v) => `<button data-a="${a}" ${v ? `data-v="${esc(v)}"` : ''}><span class="anel" style="--f:${f / n}">${r}</span><b>${v ? '@' + esc(v) : 'Você'}</b><small>${f} de ${n}</small></button>`; return `<section class="block hojeG"><h2>Missões de hoje</h2><div class="scroll gente">${um('missoesMinhas', cara(meuVisual()), ef, eu1.length)}${(gente || []).map(g => { const [f, n] = anel(g.missoes); return um('missoesDe', U.rosto(g), f, n, g.apelido) }).join('')}</div>${gente && !gente.length ? '<p class="tip">Quando seus amigos estudarem, as missões deles aparecem aqui.</p>' : ''}</section>` }
  const listaM = L => `<ul class="mlista">${L.map(([k, tem, alvo]) => P.missaoTxt(k) ? `<li class="${tem >= alvo ? 'ok' : ''}"><i>${tem >= alvo ? ic(I.check, 16) : ''}</i><span>${P.missaoTxt(k)}<u><s style="width:${Math.min(100, tem / alvo * 100)}%"></s></u></span><small>${Math.min(tem, alvo)}/${alvo}</small></li>` : '').join('')}</ul>`
  const feed = () => { if (!mural) return '<p class="empty">Carregando…</p>'
    const pergunta = me().mural == null ? `<section class="block"><h2>Suas conquistas no mural?</h2><p>Quando você ganhar uma medalha, seus amigos veem e podem reagir. ${me().quem === 'todos' ? 'Seu perfil é aberto, então todo mundo vê.' : 'Só amigos veem.'}</p><div class="row two"><button class="soft" data-a="muralSim" data-v="0">Agora não</button><button class="cta" data-a="muralSim" data-v="1">Publicar</button></div></section>` : ''
    return `${hojeG()}${pergunta}<div class="row two"><button class="soft" data-a="compEscolhe">${ic(I.path, 20)} Mandar lição</button><button class="soft" data-a="conqVer">${ic(I.cup, 20)} Conquistas</button></div>${mural.length ? mural.map(post).join('') + (mural.length % 30 === 0 && !mural.fim ? '<button class="soft" data-a="muralMais">Ver mais antigas</button>' : '') : `<div class="falou">${boneco('capi', { h: 'dorme' })}<p>Tudo quieto por aqui. Conclua uma lição ou chame um amigo para movimentar o mural.</p></div><button class="soft" data-a="chama">Chamar amigos</button>`}` }
  /** Sem conta, o mural mostra só o que é seu. */
  const meuMural = () => { const T = Object.entries(cfg.conq || {}).sort((a, b) => a[1] < b[1] ? 1 : -1).slice(0, 4); return T.length ? `<section class="block"><h2>Suas conquistas</h2><div class="estante">${T.map(([k]) => `<button data-a="conqAbre" data-v="${k}">${medalha(k)}<b>${CONQ[k][0]}</b></button>`).join('')}</div><button class="soft" data-a="conqVer">Ver todas</button></section>` : '' }
  /** Publica sozinho o que a pessoa conquistou, se ela deixou. */
  U.publica = async (tipo, ref) => { if (!U.liberado() || !dentro() || !me().mural) return; try { await rpc('publicar', { qual_tipo: tipo, qual_ref: String(ref), qual_frase: 0, alvo: '' }); mural = null; chave = '' } catch { /* sem rede: a conquista continua no perfil */ } }
  /** Texto para fora do app: WhatsApp e afins. */
  U.recarregaRede = () => reler()
  U.fora = t => { if (N.compartilhar) N.compartilhar(t); else { N.copiar?.(t); toast('Texto copiado') } }
  U.compartilha = lid => {
    const x = licaoDe(lid.slice(2)); if (!x) return toast('Só dá para compartilhar lições dos cursos do app.')
    const soc = U.liberado() && dentro(), am = rede?.amigos || []
    C = { ref: lid.slice(2), frase: C?.frase ?? 0, para: '' }
    // A lista de amigos pode ter mudado: confere uma vez, sem perder incentivos que tenham chegado junto.
    if (soc && !fresca) rpc('minha_rede').then(x => { guard.push(...x.incentivos); rede = { ...x, incentivos: [] }; fresca = true; if (document.querySelector('#compAm') && C.ref === lid.slice(2)) U.compartilha(lid); setTimeout(() => { fresca = false }, 6e4) }, () => {})
    sheet(`<h2>Compartilhar lição</h2><div class="plic"><span><b>${line(x.l.title)}</b><small>${line(x.c.title)}</small></span></div>${soc ? `<div id="compAm"></div><h3>O que dizer</h3><div class="frases">${FRASES.map((f, i) => `<button data-a="compFrase" data-v="${i}" aria-pressed="${i === C.frase}">${f}</button>`).join('')}</div><h3>Para quem</h3><div class="frases">${[['', 'Mural'], ...am.map(a => [a.apelido, '@' + a.apelido])].map(([v, t]) => `<button data-a="compPara" data-v="${esc(v)}" aria-pressed="${v === C.para}">${esc(t)}</button>`).join('')}</div><button class="cta wide" data-a="compVai">Enviar</button>` : '<p>Com uma conta, você manda a lição direto para um amigo dentro do app.</p>'}<button class="ghost" data-a="compFora">Mandar por outro app</button>`)
  }
  let C = null, fresca = false; const guard = []

  const amigos = () => !rede ? '<p class="empty">Carregando…</p>' : `<section class="block"><label class="fld"><span>Adicionar pelo apelido</span><input id="ape" placeholder="joao_silva" autocapitalize="none" autocomplete="off" maxlength="21"></label><button class="soft" data-a="addAm">Enviar pedido</button></section>${U.conviteBox()}<button class="cta wide" data-a="chama">${ic(I.plus, 20)} Chamar amigos</button>
    ${rede.pedidos.length ? `<section class="block"><h2>Pedidos</h2>${rede.pedidos.map(p => `<div class="ped">${U.rosto(p)}<b>@${esc(p.apelido)}</b><button class="soft" data-a="recusar" data-v="${esc(p.apelido)}">Recusar</button><button class="join" data-a="aceitar" data-v="${esc(p.apelido)}">Aceitar</button></div>`).join('')}</section>` : ''}
    ${rede.amigos.length ? `<ol class="rank">${[...rede.amigos].sort((a, b) => b.semana - a.semana).map(a => `<li><button data-a="pessoa" data-v="${esc(a.apelido)}">${U.rosto(a)}<b>@${esc(a.apelido)}<small>${a.missoes ? `${anel(a.missoes)[0]} de ${anel(a.missoes)[1]} missões hoje` : a.hoje ? 'Já estudou hoje' : 'Ainda não estudou hoje'}</small></b><em>${num(a.semana)}</em></button><button class="mini" data-a="gritar" data-v="${esc(a.apelido)}" ${a.dado ? 'disabled' : ''}>${a.dado ? 'Enviado' : 'Incentivar'}</button></li>`).join('')}</ol>` : '<p class="empty">Você ainda não tem amigos aqui. Peça o apelido de alguém e mande um pedido.</p>'}
    ${rede.enviados.length ? `<p class="tip">Esperando resposta de ${rede.enviados.map(a => '@' + esc(a)).join(', ')}.</p>` : ''}${rede.bloqueados.length ? `<section class="block"><h2>Bloqueados</h2>${rede.bloqueados.map(a => `<div class="ped"><b>@${esc(a)}</b><button class="soft" data-a="desbl" data-v="${esc(a)}">Desbloquear</button></div>`).join('')}</section>` : ''}`
  const REC = r => `<div class="recs"><div><b>${num(r.sequencia)}</b><small>dias seguidos</small></div><div><b>${num(r.dia)}</b><small>pontos em um dia</small></div><div><b>${num(r.seguidas)}</b><small>acertos seguidos</small></div></div>`
  const recordes = () => `<section class="block"><h2>Recordes</h2>${REC(P.recordes())}</section>`
  U.recBox = recordes
  after.social = () => { carregar() }

  V.pessoa = v => {
    const p = pessoa[v.a], bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<span></span>${p && p.laco !== 'eu' ? btnIc('pesMenu', 'gear', 'Opções') : ''}</div>`
    if (p === undefined) return `${bar}<p class="empty">Carregando…</p>`
    if (p === null) return `${bar}<p class="empty">Este perfil não está disponível.</p>`
    const w = p.vitrine || {}, n = p.xp != null && P.nivel(+p.xp), T = k => COURSES.find(([x]) => x === k)?.[1].title
    const bt = { nenhum: ['pedirAm', 'Adicionar como amigo'], enviado: ['cancelAm', 'Cancelar pedido'], recebido: ['aceitar', 'Aceitar pedido'], amigo: ['gritar', 'Mandar incentivo'], eu: ['priv', 'Mudar o que aparece'] }[p.laco]
    const vazio = !Object.keys(w).length
    return `${bar}<main class="form"><section class="card-me">${U.rosto(p, 'xl')}<div><b>@${esc(p.apelido)}</b><p>${n ? `${n.t}, nível ${n.n}. ${num(p.xp)} pontos, ${num(p.semana)} nesta semana.` : 'Pontos visíveis só para amigos.'}</p></div></section><button class="cta wide" data-a="${bt[0]}" data-v="${esc(p.apelido)}">${bt[1]}</button>${p.boneco ? `<section class="vitrineD">${desenha(deCodigo(p.boneco))}</section>` : ''}${p.laco === 'amigo' ? `<button class="soft" data-a="dDesafia" data-v="${esc(p.apelido)}">Desafiar para um duelo</button>` : ''}
    ${p.missoes?.length ? `<section class="block"><h2>Missões de hoje</h2>${listaM(p.missoes)}</section>` : ''}${!p.aberto ? '<p class="empty">Este perfil abre só para amigos.</p>' : vazio ? `<p class="empty">${p.laco === 'eu' ? 'Você não liberou nada além dos pontos.' : 'Esta pessoa preferiu mostrar só os pontos.'}</p>` : ''}
    ${w.conquistas && Object.keys(w.conquistas).length ? `<section class="block"><h2>Conquistas</h2><div class="estante">${Object.entries(w.conquistas).filter(([k]) => CONQ[k]).sort((a, b) => a[1] < b[1] ? 1 : -1).slice(0, 12).map(([k]) => `<button data-a="conqDe" data-v="${k}">${medalha(k)}<b>${CONQ[k][0]}</b></button>`).join('')}</div></section>` : ''}
    ${w.recordes ? `<section class="block"><h2>Recordes</h2>${REC(w.recordes)}<p class="tip">Sequência atual: ${pl(+w.recordes.agora || 0, 'dia', 'dias')}.</p></section>` : ''}
    ${w.uso ? `<section class="block"><h2>Uso</h2>${colunas((w.uso.d || []).slice(-28).map(x => +x || 0), 'Pontos por dia nas últimas 4 semanas')}<p class="colsX"><span>há 4 semanas</span><span>pontos por dia</span><span>hoje</span></p><p>Últimos 7 dias: ${num(w.uso.semana?.xp)} pontos em ${pl(+w.uso.semana?.min || 0, 'minuto', 'minutos')}. Últimos 30: ${num(w.uso.mes?.xp)} pontos, com estudo em ${pl(+w.uso.mes?.dias || 0, 'dia', 'dias')}.</p></section>` : ''}
    ${w.stats ? `<section class="block"><h2>Estatísticas</h2><div class="recs"><div><b>${num(w.stats.n)}</b><small>respostas</small></div><div><b>${w.stats.acerto == null ? '-' : num(w.stats.acerto) + '%'}</b><small>lembradas em 30 dias</small></div><div><b>${num(w.stats.licoes)}</b><small>lições</small></div><div><b>${num(w.stats.ouro)}</b><small>medalhas de ouro</small></div><div><b>${num(w.stats.prata)}</b><small>de prata</small></div></div></section>` : ''}
    ${w.cursos?.length ? `<section class="block"><h2>Cursos</h2>${w.cursos.filter(c => T(c.k)).map(c => `<div class="kind"><span>${line(T(c.k))}</span><b>${num(c.p)}%</b><i><u style="width:${Math.max(0, Math.min(100, +c.p || 0))}%"></u></i></div>`).join('')}</section>` : ''}</main>`
  }
  const colunas = (L, rot) => { const m = Math.max(1, ...L); return `<div class="cols" role="img" aria-label="${rot}: ${L.join(', ')}">${L.map(x => `<i style="height:${Math.max(2, x / m * 100)}%" class="${x ? '' : 'z'}"></i>`).join('')}</div>` }
  U.colunas = colunas
  after.pessoa = v => { if (v.a in pessoa) return; rpc('ver_perfil', { alvo: v.a }).then(p => { pessoa[v.a] = p }, e => { pessoa[v.a] = null; fail(e) }).then(() => top() === v && draw()) }

  V.priv = () => {
    F ??= { apelido: me().apelido || '', quem: me().quem || 'amigos', rank: me().rank ?? true, mural: me().mural ?? !dentro(), show: dentro() ? { ...me().show } : { conquistas: true, ...me().show } }
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>${dentro() ? 'Privacidade' : 'Participar'}</h2></div><main class="form">
    <section class="block"><label class="fld"><span>Apelido</span><input data-s="apelido" value="${esc(F.apelido)}" placeholder="joao_silva" maxlength="20" autocapitalize="none" autocomplete="off"></label><p class="tip">De 3 a 20 letras sem acento, números ou _. Não precisa ser seu nome. Seu nome e seu e-mail nunca aparecem.</p></section>
    <section class="block"><h2>Ranking</h2><label class="chk"><input type="checkbox" data-s="rank" ${F.rank ? 'checked' : ''}> Aparecer no ranking para todo mundo</label><p class="tip">Desligado, só seus amigos veem seus pontos.</p></section>
    <section class="block"><h2>Mural</h2><label class="chk"><input type="checkbox" data-s="mural" ${F.mural ? 'checked' : ''}> Publicar minhas conquistas sozinho</label><p class="tip">Quem vê o mural é quem pode abrir seu perfil, na escolha abaixo. As pessoas só reagem com figuras: não há comentários.</p></section>
    <section class="block"><h2>Quem abre meu perfil</h2>${seg('pQuem', [['amigos', 'Só amigos'], ['todos', 'Todo mundo']], F.quem)}</section>
    <section class="block"><h2>O que mostrar no perfil</h2>${Object.entries(MOSTRA).map(([k, [t, d]]) => `<label class="chk"><input type="checkbox" data-sv="${k}" ${F.show[k] ? 'checked' : ''}> <span><b>${t}</b><small>${d}</small></span></label>`).join('')}<p class="tip">O que fica desligado não sai do seu aparelho para o perfil.</p></section>
    <button class="cta wide" data-a="privSave" ${F.busy ? 'disabled' : ''}>${F.busy ? 'Salvando…' : dentro() ? 'Salvar' : 'Participar'}</button>${dentro() ? '<button class="soft" data-a="pessoa" data-v="' + esc(me().apelido) + '">Ver meu perfil como os outros veem</button><button class="danger" data-a="sairSoc">Sair do ranking e apagar meu perfil</button>' : ''}</main>`
  }

  const reler = async () => { vez++; rede = null; lista = null; mural = null; pessoa = {}; await carregar(true) }
  /** O nome do começo do app fica só no aparelho. O apelido, que os outros veem, é pedido uma vez, com a conta já ligada. */
  const sugere = () => { const s = (cfg.profile?.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 20); return s.length > 2 ? s : '' }
  let perguntou = false // a idade, uma vez a cada abertura do app, até a pessoa responder
  const falta = () => on() && U.signed() && (!U.podeConta() ? !perguntou : cfg.account && cfg.syncAt && !cfg.convite && !dentro() && !cfg.pedAp)
  after.home = () => { if (falta()) { clearTimeout(after.home.t); after.home.t = setTimeout(() => {
    if (!falta() || top().s !== 'home' || document.hidden || document.querySelector('#layer .sheet')) return
    // Conta de antes da pergunta de idade: primeiro a idade, depois o apelido.
    if (!U.podeConta()) { perguntou = true; if (U.menor()) return U.contaNova(); return sheet(`<h2>${dentro() ? 'Falta dizer sua idade' : 'Falta escolher seu apelido'}</h2><p>${dentro() ? 'A parte social do Capivarada tem idade mínima.' : 'É por ele que seus amigos encontram você no Capivarada.'} Antes, preciso saber quando você nasceu.</p><button class="cta wide" data-a="idPede">Continuar</button><button class="ghost" data-a="closeSheet">Agora não</button>`) }
    setCfg({ pedAp: true }, true); sheet(`<h2>Escolha seu apelido</h2><p>É por ele que seus amigos encontram você no Capivarada. Seu nome e seu e-mail nunca aparecem.</p><label class="fld"><span>Apelido</span><input id="apn" value="${esc(sugere())}" placeholder="joao_silva" maxlength="20" autocapitalize="none" autocomplete="off" spellcheck="false"></label><p class="tip" id="ape1" role="status">De 3 a 20 letras sem acento, números ou _.</p><label class="chk"><input type="checkbox" id="apr" checked> Aparecer no ranking para todo mundo</label><button class="cta wide" data-a="apFica">Usar este apelido</button><button class="ghost" data-a="closeSheet">Agora não</button><p class="tip">Suas conquistas só aparecem para amigos. Dá para mudar tudo na aba Social.</p>`)
  }, 1500) } }
  const RESP = { enviado: 'Pedido enviado', amigo: 'Agora vocês são amigos', nao_achei: 'Não achei esse apelido.', muitos: 'Há pedidos demais esperando resposta.', entrar: 'Entre no ranking primeiro.' }
  const pedir = async a => { const r = await rpc('pedir_amizade', { alvo: a.replace(/^@/, '').trim().toLowerCase() }); toast(RESP[r], !['enviado', 'amigo'].includes(r)); await reler(); if (top().s === 'pessoa') draw() }
  const marca = (a, v) => document.querySelectorAll(`[data-a=${a}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)))
  const vai = f => async v => { try { await f(v) } catch (e) { fail(e) } }
  Object.assign(A, {
    missoesMinhas: () => sheet(`<h2>Suas missões de hoje</h2>${listaM(P.missoes().map(m => [m.k, m.tem, m.alvo]))}<button class="cta wide" data-a="closeSheet">Vamos lá</button>`),
    missoesDe: a => { const g = gente.find(x => x.apelido === a); if (!g) return; const [f, n] = anel(g.missoes); sheet(`<div class="ganhou">${U.rosto(g, 'xl')}<h2>@${esc(a)}</h2><p>${f === n ? 'Já cumpriu todas hoje.' : `${f} de ${n} missões cumpridas.`}</p></div>${listaM(g.missoes)}${g.amigo ? `<button class="cta wide" data-a="gritar" data-v="${esc(a)}">Mandar incentivo</button>` : ''}<button class="${g.amigo ? 'soft' : 'cta'} wide" data-a="verPes" data-v="${esc(a)}">Ver perfil</button>`) },
    verPes: a => { closeSheet(); go('pessoa', { a }) },
    socTab: v => { top().tab = v; velha = true; chave = ''; draw() }, rkAm: v => { R.am = !!v; lista = null; draw() }, socRe: () => { erro = ''; draw(); reler() }, rkPer: v => { R.per = v; lista = null; draw() }, rkArea: v => { R.area = v; lista = null; const x = document.querySelector('.scroll')?.scrollLeft; draw(); const s = document.querySelector('.scroll'); if (s) s.scrollLeft = x },
    muralSim: vai(async v => { setCfg({ social: { ...me(), mural: v === '1' } }); if (v === '1') { const T = Object.entries(cfg.conq || {}).filter(([k]) => CONQ[k]).sort((a, b) => CONQ[a[0]][3] - CONQ[b[0]][3]).slice(-2); for (const [k] of T) await U.publica('conquista', k); mural = null; await carregar(true) } draw() }),
    muralMais: vai(async () => { const L = await rpc('mural', { antes: mural.at(-1).id, so_amigos: false, de: '' }), y = scrollY; mural.push(...L); if (L.length < 30) mural.fim = true; draw(); scrollTo(0, y) }),
    reaMais: id => sheet(`<h2>Reagir</h2><div class="reas">${REACOES.map(([f, t], i) => `<button data-a="reage" data-v="${id}|${i}">${fig(f)}<small>${t}</small></button>`).join('')}</div>`),
    reage: vai(async v => { const [id, q] = v.split('|').map(Number), p = mural?.find(x => x.id === id); closeSheet(); if (!p || p.eu) return; const tira = p.minha === q, era = structuredClone(p); if (p.minha != null && --p.reacoes[p.minha] < 1) delete p.reacoes[p.minha]; p.minha = tira ? null : q; if (!tira) { p.reacoes[q] = (p.reacoes[q] || 0) + 1; som('cutuca', q) } const y = scrollY; draw(); scrollTo(0, y); try { await rpc('reagir', { alvo: id, qual_reacao: tira ? -1 : q }) } catch (e) { Object.assign(p, era); draw(); throw e } }),
    posApaga: id => sheet(`<h2>Apagar esta publicação?</h2><p>As reações dela somem junto.</p><button class="danger solid" data-a="posApaga2" data-v="${id}">Apagar</button><button class="ghost" data-a="closeSheet">Cancelar</button>`), posApaga2: vai(async id => { closeSheet(); await rpc('apagar_publicacao', { alvo: +id }); mural = mural.filter(x => x.id !== +id); draw() }),
    conqDe: k => sheet(`<div class="ganhou">${medalha(k, true, 'xl')}<h2>${CONQ[k][0]}</h2><p>${CONQ[k][1]}.</p><p class="tip">${cfg.conq?.[k] ? 'Você também tem esta.' : 'Você ainda não tem esta.'}</p></div><button class="cta wide" data-a="closeSheet">Fechar</button>`),
    abreLic: ref => { const x = licaoDe(ref), c = db.courses.get('c:' + ref.split(':')[0]); if (!x) return; sheet(`<h2>${line(x.l.title)}</h2><p>${line(x.c.title)}</p><p>${rich(x.l.goal)}</p><button class="cta wide" data-a="licVai" data-v="${esc(ref)}">${c && (c.on || !c.builtin) ? 'Estudar a lição' : 'Entrar no curso e estudar'}</button><button class="soft" data-a="teoria" data-v="b:${esc(ref)}">Ler só a teoria</button><button class="ghost" data-a="closeSheet">Agora não</button>`) },
    licVai: ref => { closeSheet(); const id = 'c:' + ref.split(':')[0], c = db.courses.get(id); if (!c) return; if (!c.on && c.builtin) A.joinC(id); if (!db.courses.get(id).on) return; go('course', { id }); A.lesson('b:' + ref) },
    compFrase: v => { C.frase = +v; marca('compFrase', v) }, compPara: v => { C.para = v; marca('compPara', v) },
    compVai: vai(async () => { closeSheet(); const r = await rpc('publicar', { qual_tipo: 'licao', qual_ref: C.ref, qual_frase: C.frase, alvo: C.para }); if (r !== 'ok') return toast({ ja: 'Você já compartilhou esta lição há pouco.', muitas: 'Chega por hoje: o limite é 20 por dia.', nao_amigo: 'Vocês precisam ser amigos.' }[r] || 'Não deu para enviar.', true); setCfg({ comp: true }); mural = null; chave = ''; toast(C.para ? `Enviada para @${C.para}` : 'Publicada no mural'); U.conquistas(true); if (top().s === 'social') draw() }),
    compFora: () => { closeSheet(); const x = licaoDe(C.ref); setCfg({ comp: true }); U.conquistas(true); U.foraLink(`${FRASES[C.frase]} “${x.l.title}”, do curso ${x.c.title}, no Capivarada.`) },
    compEscolhe: () => { const L = myCourses().filter(c => c.builtin).flatMap(c => c.units.flatMap(u => u.lessons.filter(l => l.done && l.kind !== 'prova').map(l => ({ c, l })))).reverse().slice(0, 30); sheet(L.length ? `<h2>Qual lição?</h2><div class="scroll escolhe">${L.map(({ c, l }) => `<button class="plic" data-a="compLic" data-v="${esc(l.id)}"><span><b>${line(l.title)}</b><small>${line(c.title)}</small></span></button>`).join('')}</div><button class="ghost" data-a="closeSheet">Cancelar</button>` : '<h2>Primeiro, uma lição</h2><p>Você compartilha lições que já concluiu.</p><button class="cta wide" data-a="closeSheet">Certo</button>') },
    compLic: lid => { closeSheet(); U.compartilha(lid) },
    pessoa: a => go('pessoa', { a }), priv: () => { if (!U.podeConta()) return U.menor() ? U.semConta() : go('idade'); F = null; go('priv') }, pQuem: v => { F.quem = v; draw() },
    apFica: vai(async (_, b) => {
      const i = document.querySelector('#apn'); if (!i || i.disabled) return; const a = i.value.trim().toLowerCase().replace(/^@/, ''), diz = t => { const e = document.querySelector('#ape1'); if (e) { e.textContent = t; e.classList.add('erroT') } }
      if (!/^[a-z0-9_]{3,20}$/.test(a)) return diz('Use de 3 a 20 letras sem acento, números ou _.')
      const o = { apelido: a, quem: 'amigos', rank: document.querySelector('#apr').checked, mural: true, show: { conquistas: true } }; i.disabled = true; let r
      try { r = await salvar(o) } finally { if (i.isConnected) i.disabled = false }
      if (r !== 'ok') return diz(r === 'ocupado' ? 'Esse apelido já tem dono. Tente outro.' : 'Esse apelido não pode ser usado.')
      vez++; setCfg({ social: o, vitUp: null }); closeSheet(); toast(`Pronto, você é @${a}`); await U.pushPoints(true); U.sobeBoneco?.(); reler()
    }),
    privSave: vai(async () => {
      F.apelido = F.apelido.trim().toLowerCase().replace(/^@/, ''); if (!/^[a-z0-9_]{3,20}$/.test(F.apelido)) return toast('Use de 3 a 20 letras sem acento, números ou _.', true)
      const o = { apelido: F.apelido, quem: F.quem, rank: F.rank, mural: F.mural, show: F.show }; F.busy = true; draw(); let r
      try { r = await salvar(o) } finally { F.busy = false; if (top().s === 'priv') draw() }
      if (r !== 'ok') return toast(r === 'ocupado' ? 'Esse apelido já tem dono. Tente outro.' : 'Esse apelido não pode ser usado.', true)
      const novo = !dentro(); vez++; setCfg({ social: o, vitUp: null }); if (novo) await U.pushPoints(true); back(); toast(novo ? 'Tudo pronto' : 'Preferências salvas'); reler()
    }),
    sairSoc: () => sheet('<h2>Sair do ranking?</h2><p>Seu perfil, seus pontos na nuvem e seus amigos são apagados. O progresso de estudo e os pontos deste aparelho continuam.</p><button class="danger solid" data-a="sairSoc2">Sair e apagar</button><button class="ghost" data-a="closeSheet">Cancelar</button>'),
    sairSoc2: vai(async () => { closeSheet(); await rpc('sair_social'); vez++; setCfg({ social: null, ptsUp: false, vitUp: null }); rede = lista = null; pessoa = {}; back(); toast('Perfil apagado') }),
    addAm: vai(async () => { const a = document.querySelector('#ape').value; if (a.trim()) await pedir(a) }), pedirAm: vai(pedir), aceitar: vai(pedir),
    recusar: vai(async a => { await rpc('desfazer_amizade', { alvo: a }); await reler() }), cancelAm: vai(async a => { await rpc('desfazer_amizade', { alvo: a }); toast('Pedido cancelado'); await reler(); draw() }),
    gritar: a => sheet(`<h2>Mandar para @${esc(a)}</h2><div class="plan">${GRITOS.map((g, i) => `<button class="soft" data-a="gritar2" data-v="${i}|${esc(a)}">${g}</button>`).join('')}</div><p class="tip">Um por dia para cada amigo.</p>`),
    gritar2: vai(async v => { const [i, a] = v.split('|'); closeSheet(); const r = await rpc('incentivar', { alvo: a, qual: +i }); toast(r === 'ok' ? 'Incentivo enviado' : r === 'ja' ? 'Você já mandou um hoje.' : 'Vocês precisam ser amigos.', r !== 'ok'); await reler() }),
    pesMenu: () => { const a = top().a, p = pessoa[a]; sheet(`<h2>@${esc(a)}</h2>${p?.laco === 'amigo' ? `<button class="soft" data-a="desAm" data-v="${esc(a)}">Desfazer amizade</button>` : ''}<button class="soft" data-a="denun" data-v="apelido|${esc(a)}">Denunciar apelido ofensivo</button><button class="soft" data-a="denun" data-v="pontos|${esc(a)}">Denunciar pontos suspeitos</button><button class="danger" data-a="bloq" data-v="${esc(a)}">Bloquear</button><p class="tip">Quem você bloqueia não vê você, e você não vê a pessoa.</p>`) },
    desAm: vai(async a => { closeSheet(); await rpc('desfazer_amizade', { alvo: a }); toast('Amizade desfeita'); await reler(); draw() }), denun: vai(async v => { const [m, a] = v.split('|'); closeSheet(); await rpc('denunciar', { alvo: a, por: m }); toast('Denúncia enviada') }),
    bloq: vai(async a => { closeSheet(); await rpc('bloquear', { alvo: a }); back(); toast('Pessoa bloqueada'); await reler() }), desbl: vai(async a => { await rpc('desbloquear', { alvo: a }); toast('Desbloqueada'); await reler() }),
  })
  document.addEventListener('input', e => { const d = e.target.dataset; if (!F) return; if (d.s === 'apelido') F.apelido = e.target.value; else if (d.s === 'rank' || d.s === 'mural') F[d.s] = e.target.checked; else if (d.sv) F.show[d.sv] = e.target.checked })
  U.amigos = () => rede?.amigos || []; U.carregaRede = () => carregar()
  U.socialReset = () => { rede = lista = mural = null; pessoa = {}; chave = '' }
  void areaOf
}
