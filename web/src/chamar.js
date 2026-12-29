// Trazer gente: convites por link, contatos e QR, cartões para as redes e o aceite do outro lado.
// Regra da casa: nada sai sem a pessoa apertar enviar, e o app nunca pede isso no meio do estudo.
import qrcode from 'qrcode-generator'
import { N, db, cfg, setCfg } from './store.js'
import { esc, line } from './render.js'
import { CONQ, medalhaSvg } from './conquistas.js'
import { moedinha } from './moedas.js'
import { cara, meuVisual } from './loja.js'
import { desenha, deCodigo, deNome, paraCurto } from './duelista.js'
import { pinta } from './cartaz.js'
import { som } from './som.js'
import { confetti } from './fx.js'
import * as P from './pontos.js'

const COD = /^[2-9a-z]{8}$/, DIA = 864e5
/** "Conclua sua primeira lição" vira "Concluí minha primeira lição". */
const EU = { Conclua: 'Concluí', Estude: 'Estudei', Faça: 'Fiz', Acerte: 'Acertei', Responda: 'Respondi', Some: 'Somei', Passe: 'Passei', Ganhe: 'Ganhei', Cumpra: 'Cumpri', Retorne: 'Voltei', Resolva: 'Resolvi', Termine: 'Terminei', Vença: 'Venci', Compartilhe: 'Compartilhei' }
const naMinha = t => t.replace(/^\S+/, p => EU[p] || p).replace(' sua ', ' minha ')
/** Telefone como o WhatsApp pede: país, DDD e número. Sem DDD, vazio. */
export const zap = t => { const d = t.replace(/\D/g, ''); if (/^\s*\+/.test(t)) return d; if (d.startsWith('00')) return d.slice(2); const s = d.replace(/^0/, ''); return s.length === 10 || s.length === 11 ? '55' + s : s.length > 11 ? s : '' }

export function chamar(U) {
  const { V, A, after, btnIc, ic, I, go, draw, top, toast, fail, sheet, closeSheet, seg, pl } = U
  const eu = () => cfg.social?.apelido, online = () => U.liberado() && !!eu(), rpc = (f, o = {}) => U.cloudCall('POST', 'rpc/' + f, o)
  const pagina = () => { try { return N.pagina?.() || '' } catch { return '' } }

  // ---------- links ----------
  const cods = {}
  const codigo = async (tipo, trocar = false) => { if (!online()) return ''; const k = tipo + eu(); if (!trocar && cods[k]) return cods[k]; return cods[k] = await rpc('convite_meu', { qual: tipo, trocar }) || '' }
  /** O visual e o apelido vão depois do #, que não chega a nenhum servidor. */
  const doConvite = () => pagina().replace(/\/?$/, '/convite/')
  const monta = (cod, resto = '') => pagina() && (cod ? `${doConvite()}#${cod}.${eu()}.${paraCurto(meuVisual())}${resto}` : pagina())
  const link = async tipo => { try { return monta(await codigo(tipo)) } catch { return monta('') } }
  const linkDuelo = d => monta(d.codigo, `.${d.tema}.${d.total}`)
  const com = (t, l) => l ? `${t} ${l}` : t.replace(/:$/, '.')
  U.foraLink = async t => U.fora(com(t, await link('aberto')))
  const chamado = 'Estou estudando no Capivarada e queria você comigo. É grátis:'

  // ---------- cartões para as redes ----------
  let K = null
  /** tipo: conq {k}, duelo ou desafio (o próprio duelo), semana. */
  U.cartaz = async (tipo, d = {}) => {
    const vis = meuVisual(), o = { eu: vis }; let texto, l
    if (tipo === 'conq') { const [n, como, , t] = CONQ[d.k]; Object.assign(o, { titulo: n, sub: naMinha(como), cor: ['#FFB79F', '#A9D3F5', '#FFC445', '#C2A0FF'][t - 1], medalha: medalhaSvg(d.k) }); texto = `${naMinha(como)} no Capivarada e ganhei a medalha “${n}”. Estude comigo:` }
    if (tipo === 'duelo') { const [a, b] = [d.meu[0], d.dele[0]]; Object.assign(o, { titulo: 'Venci o duelo', sub: U.nomeDuelo(d.tema), cor: '#FFC445', cor2: '#8FA4FF', ele: U.rivalV(d.rival), placar: [a, b] }); texto = `Venci um duelo de ${U.nomeDuelo(d.tema)} por ${a} a ${b} no Capivarada. Acha que me vence?` }
    if (tipo === 'desafio') { Object.assign(o, { titulo: 'Você aceita?', sub: `${U.nomeDuelo(d.tema)}, ${d.total} perguntas`, cor: '#FF9C84', cor2: '#8FA4FF' }); texto = `Te desafio em ${U.nomeDuelo(d.tema)}: ${d.total} perguntas, as mesmas para nós dois. O convite vale 7 dias:`; l = linkDuelo(d) }
    if (tipo === 'semana' && d.barras) { Object.assign(o, { titulo: d.titulo, sub: d.sub, cor: '#8FE0B4', barras: d.barras, eixo: d.eixo, numeros: d.numeros }); texto = d.antes ? `${d.sub} nas minhas partidas, treinando no Capivarada. Treine comigo:` : `${d.sub} nesta semana, treinando no Capivarada. Treine comigo:` } else if (tipo === 'semana') { const s = P.janela(7), L = P.ultimos(7), q = P.sequencia().now; Object.assign(o, { titulo: 'Minha semana', sub: `${pl(L.filter(x => x[1]).length, 'dia', 'dias')} de estudo em 7`, cor: '#8FE0B4', barras: L.map(([dia, v]) => [new Date(dia + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'narrow' }), v]), numeros: [[s.xp.toLocaleString('pt-BR'), 'pontos'], ...(s.min ? [[String(s.min), s.min === 1 ? 'minuto' : 'minutos']] : []), [String(q), q === 1 ? 'dia seguido' : 'dias seguidos']] }); texto = `Fiz ${s.xp.toLocaleString('pt-BR')} pontos no Capivarada nesta semana. Estude comigo:` }
    if (tipo === 'medalha') { if (d.conq) return U.cartaz('conq', { k: d.conq }); Object.assign(o, { titulo: d.titulo, sub: d.curso && d.curso !== d.sub ? `${d.sub}, em ${d.curso}` : d.sub, cor: d.cor, medalha: d.medalha, quem: d.quem }); texto = `Ganhei ${d.ouro ? 'ouro' : 'prata'} em “${d.sub}” no Capivarada, com ${d.nota}% de acerto. Estude comigo:` }
    const eu0 = K = { tipo, o, f: tipo === 'desafio' ? 'post' : 'story', img: {}, texto }
    folha(); try { eu0.l = l ?? await link('aberto'); await gera(eu0) } catch (e) { if (K === eu0) { closeSheet(); fail(e) } }
  }
  const gera = async k => { const f = k.f; k.img[f] ??= await pinta(k.tipo, k.o, f); if (K === k && k.f === f && document.querySelector('.cartazF')) folha() }
  const folha = () => { const i = K.img[K.f]; sheet(`<h2>${K.tipo === 'desafio' ? 'Mandar o desafio' : 'Compartilhar'}</h2><div class="cartazF ${K.f}">${i ? `<img src="${i}" alt="Prévia da imagem">` : '<p>Montando a imagem…</p>'}</div>${seg('chFormato', [['story', 'Stories e status'], ['post', 'Publicação']], K.f)}<button class="cta wide" data-a="chManda" ${i ? '' : 'disabled'}>${ic(I.share, 20)} ${K.tipo === 'desafio' ? 'Escolher para quem' : 'Compartilhar'}</button><button class="ghost" data-a="chTexto">Mandar só o texto${K.l ? ' com o link' : ''}</button><button class="ghost" data-a="closeSheet">Agora não</button>`); if (folha.foi === K) document.querySelector('.sheet').style.animation = 'none'; folha.foi = K }

  // ---------- tela de chamar ----------
  let gente = [], vieram = null
  const TEM = () => typeof N.contatos === 'function'
  const pessoa = (g, i) => `<li class="contato"><span><b>${esc(g.n)}</b><small>${g.achou ? `Já está aqui, como @${esc(g.achou.apelido)}` : g.foi ? 'Conversa aberta' : g.t.length ? esc(g.t[0]) : 'Sem telefone'}</small></span>${g.achou ? g.achou.laco === 'nenhum' || g.achou.laco === 'recebido' ? `<button class="join" data-a="chAdd" data-v="${i}">${g.achou.laco === 'recebido' ? 'Aceitar' : 'Adicionar'}</button>` : `<em>${g.achou.laco === 'amigo' ? 'Amigos' : 'Pedido enviado'}</em>` : g.t.length ? `${zap(g.t[0]) ? `<button class="join" data-a="chZap" data-v="${i}">WhatsApp</button>` : ''}<button class="soft" data-a="chSms" data-v="${i}">SMS</button>` : '<button class="soft" data-a="chLink">Link</button>'}</li>`
  V.chama = () => {
    const bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Chamar amigos</h2></div>`, M = P.MOEDA.convite, oi = `<section class="convida"><div class="dq">${desenha(meuVisual())}</div><div><h1>Estudar junto dura mais</h1><p>${online() ? `Quem é novo e conclui a primeira lição ganha ${moedinha} ${M}, e você também.` : 'Mande o app para alguém que ia gostar.'}</p></div></section>`
    if (!online()) return `${bar}<main class="form">${oi}<button class="cta wide" data-a="chLink">Mandar o link do app</button>${!U.cloudOn() || U.menor() ? '' : `<section class="block"><h2>Com conta, o convite vale mais</h2><p>${U.signed() ? 'Escolha um apelido' : 'Entre e escolha um apelido'} para a pessoa já chegar como sua amiga, para duelar com ela e para os dois ganharem moedas.</p><button class="cta wide" data-a="${U.signed() ? 'priv' : 'login'}">${U.signed() ? 'Escolher apelido' : 'Entrar ou criar conta'}</button></section>`}</main>`
    const pagos = (vieram || []).filter(x => x.valeu).length
    return `${bar}<main class="form">${oi}<button class="cta wide" data-a="chLink">${ic(I.share, 20)} Mandar meu link</button><div class="row two"><button class="soft" data-a="chQr">Mostrar QR</button><button class="soft" data-a="chCopia">Copiar link</button></div>
    ${TEM() ? `<section class="block"><h2>Dos seus contatos</h2><p>O Android abre a sua lista, e o app só vê quem você tocar. Nenhuma mensagem sai sem você apertar enviar.</p>${gente.length ? `<ol class="rank">${gente.map(pessoa).join('')}</ol>` : ''}<div class="row two"><button class="soft" data-a="chContato" data-v="fone">${gente.length ? 'Escolher mais' : 'Convidar por telefone'}</button><button class="soft" data-a="chContato" data-v="email">Achar por e-mail</button></div><label class="chk"><input type="checkbox" data-acha ${cfg.acha ? 'checked' : ''}> <span><b>Deixar que me achem também</b><small>Quem tem seu e-mail nos contatos vê seu apelido. O e-mail não aparece.</small></span></label></section>` : ''}
    <section class="block"><h2>Desafiar para um duelo</h2><p>Você escolhe os cursos e manda o link. Quem não tem o app instala e joga contra você.</p><button class="soft" data-a="dNovo">Criar um duelo</button></section>
    ${vieram?.length ? `<section class="block"><h2>Vieram por você</h2><ol class="rank">${vieram.map(x => `<li><button data-a="pessoa" data-v="${esc(x.apelido)}">${cara(x.boneco ? deCodigo(x.boneco) : deNome(x.apelido))}<b>@${esc(x.apelido)}<small>${x.valeu ? 'Concluiu a primeira lição' : 'Falta a primeira lição'}</small></b>${x.paga ? `<em>${moedinha} ${M}</em>` : ''}</button></li>`).join('')}</ol>${pagos > 9 ? '<p class="tip">As moedas valem para até 10 pessoas por mês.</p>' : ''}</section>` : ''}
    <section class="block"><h2>Recebeu um convite?</h2><label class="fld"><span>Código de 8 letras e números</span><input id="chcod" maxlength="120" autocapitalize="none" autocomplete="off" spellcheck="false"></label><button class="soft" data-a="chCodigo">Abrir convite</button></section>
    <button class="mini" data-a="chTroca">Trocar meu link</button></main>`
  }
  after.chama = v => { if (online() && !v.leu) { v.leu = 1; lerVieram().then(() => top() === v && draw()).catch(() => 0) } }
  document.addEventListener('change', async e => { if (!('acha' in e.target.dataset)) return; const sim = e.target.checked; try { await rpc('achar_por_email', { sim }); setCfg({ acha: sim }, true) } catch (x) { e.target.checked = !sim; fail(x) } })
  window.__contatos = async L => {
    if (!L) return toast('Não consegui abrir seus contatos.', true); if (!L.length) return
    const novos = []; for (const p of L) { const g = gente.find(x => x.n === p.n); if (g) { g.t = [...new Set([...g.t, ...p.t])]; g.e = [...new Set([...g.e, ...p.e])] } else novos.push(p) } gente = [...novos, ...gente]
    if (top().s === 'chama') draw()
    const H = [...new Set(L.flatMap(p => p.e))]; if (!H.length || !online()) return
    try { const R = await rpc('achar_contatos', { quais: H.slice(0, 100) }) || []; for (const g of gente) g.achou ??= R.find(r => g.e.includes(r.h)); if (top().s === 'chama') draw(); if (!R.length && L.every(p => !p.t.length)) toast(`${L.length === 1 ? 'Esta pessoa não está' : 'Ninguém está'} no app com esse e-mail, ou não deixou ser achada.`) } catch (e) { fail(e) }
  }
  const conversa = por => async i => { const g = gente[i], l = await link('amigo'), t = com(`Oi! ${chamado}`, l), n = por === 'zap' ? zap(g.t[0]) : g.t[0]; if (N.mensagem(por, n, t) === false) return toast(por === 'zap' ? 'Não consegui abrir o WhatsApp.' : 'Não achei um app de mensagens.', true); g.foi = 1; if (top().s === 'chama') draw() }

  /** Uma sugestão no início, para quem já criou o hábito e estuda sozinho. Fechou, volta uma única vez, 30 dias depois. */
  U.chamaCard = () => { const [n, t] = cfg.chamaFora || [0, 0]; return online() && cfg.nAm === 0 && P.sequencia().now >= 3 && n < 2 && Date.now() - t > 30 * DIA ? `<div class="chamaC"><button class="resume" style="--c:#C2A0FF" data-a="chama"><i class="dq">${desenha(meuVisual(), { busto: true })}</i><span><b>Estudar junto dura mais</b><small>Chame alguém, e os dois ganham ${P.MOEDA.convite} moedas</small></span></button>${btnIc('chFora', 'x', 'Não mostrar')}</div>` : '' }

  // ---------- do outro lado: aceitar ----------
  const espera = () => cfg.convite && Date.now() - cfg.convite.t < 30 * DIA ? cfg.convite : null
  let mostrou = '', C = null
  const passo = () => !U.cloudOn() || U.menor() ? '' : !U.signed() ? 'conta' : !eu() || !U.podeConta() ? 'apelido' : 'pronto'
  window.__convite = c => { if (!COD.test(c)) return; setCfg({ convite: { c, t: Date.now() } }, true); mostrou = ''; C = null; if (cfg.seeded) U.conviteFila() }
  /** Espera uma tela calma: não entra por cima da apresentação nem de uma lição. */
  const calma = () => !document.querySelector('#layer').innerHTML && ['home', 'learn', 'jogar', 'puzzles', 'social', 'stats', 'duelos', 'chama', 'profile'].includes(top().s)
  U.conviteFila = () => {
    const e = espera(), p = passo(); if (!e || !p || e.adiou === p || mostrou === p || !calma()) return
    mostrou = p; setTimeout(() => calma() ? convite() : mostrou = '', 350)
  }
  const convite = async () => {
    const e = espera(), p = passo(), nao = '<button class="ghost" data-a="chDepois">Agora não</button>'; if (!e) return
    if (p === 'conta') return sheet(`<h2>Alguém chamou você</h2><p>Entre ou crie uma conta grátis para aceitar o convite. Ele fica guardado enquanto isso.</p><button class="cta wide" data-a="login">Entrar ou criar conta</button>${nao}`)
    if (p === 'apelido') return sheet(`<h2>Falta um apelido</h2><p>É por ele que os amigos veem você no Capivarada. Depois disso, o convite abre.</p><button class="cta wide" data-a="chApelido">Escolher apelido</button>${nao}`)
    try { C = await rpc('convite_ver', { cod: e.c }) } catch (x) { mostrou = ''; return fail(x) }
    if (!C || C.duelo && !C.duelo.vago && !C.duelo.sou) { setCfg({ convite: null }, true); return toast(C ? 'Este duelo já tem rival ou passou do prazo.' : 'Este convite não vale mais.', true) }
    if (C.meu) { setCfg({ convite: null }, true); return toast('Este convite é seu. Mande para outra pessoa.') }
    if (!C.duelo && C.laco === 'amigo') { setCfg({ convite: null }, true); return toast(`Você e @${C.apelido} já são amigos`) }
    const q = '@' + esc(C.apelido), d = C.duelo; som('cutuca')
    sheet(`<div class="ganhou"><div class="dq convitD">${desenha(C.boneco ? deCodigo(C.boneco) : deNome(C.apelido))}</div><h2>${d ? `${q} desafiou você` : `${q} chamou você`}</h2><p>${d ? `${line(U.nomeDuelo(d.tema))}, ${d.total} perguntas, as mesmas para os dois. ${d.jogou ? 'A outra parte já jogou.' : ''} Aceitando, vocês também viram amigos.` : C.tipo === 'aberto' ? 'Aceitando, vai um pedido de amizade. Amigos veem os pontos um do outro e podem duelar.' : 'Aceitando, vocês viram amigos: um vê os pontos do outro, e dá para duelar.'}</p></div><button class="cta wide" data-a="chAceita">${d ? 'Aceitar o duelo' : 'Aceitar'}</button>${nao}`)
  }
  U.conviteBox = () => espera() && !U.menor() ? '<section class="block"><h2>Você tem um convite</h2><button class="cta wide" data-a="chVer">Abrir convite</button></section>' : ''

  // ---------- recompensas ----------
  const lerVieram = async () => { vieram = await rpc('meus_convidados') || []; const L = P.livro(), novos = vieram.filter(x => x.paga && !('cv:' + x.cod in L)); for (const x of novos) P.moeda('cv:' + x.cod, P.MOEDA.convite); if (novos.length) { som('medalha', 2, .1); toast(`${novos.length === 1 ? '@' + novos[0].apelido + ' concluiu' : novos.length + ' amigos concluíram'} a primeira lição: ${novos.length * P.MOEDA.convite} moedas para você`) } }
  const fiz = () => [...db.courses.values()].some(c => c.units.some(u => u.lessons.some(l => l.done)))
  let ocupado = false
  const confere = async () => { if (cfg.veio !== 'espera' || ocupado || !online() || !fiz()) return; ocupado = true; try { const r = await rpc('convite_valeu'); setCfg({ veio: 'ok' }); if (r && P.moeda('cv:eu', P.MOEDA.convite)) { confetti(); toast(`Primeira lição feita: ${P.MOEDA.convite} moedas pelo convite`) } } catch { /* tenta de novo na próxima lição */ } ocupado = false }
  U.conviteSync = () => { U.conviteFila(); if (online()) { confere(); lerVieram().catch(() => 0) } }
  const antes = U.conquistas; U.conquistas = ja => { antes(ja); confere() }

  // ---------- posições, problemas e partidas ----------
  U.manda = t => U.fora(t); U.site = u => { try { N.site(u) } catch { window.open(u, '_blank', 'noopener') } }
  U.linkPz = c => { const p = pagina(); return p ? `${doConvite()}#p=${c}` : `No Capivarada, abra Puzzles e cole este código:\n#p=${c}` }
  /** Imagem de um tabuleiro, pronta para mandar. */
  U.cartazPos = async o => { try { const d = await pinta('pos', { cor: '#FFC445', ...o }, 'post'); sheet(`<img class="cartazP" src="${d}" alt="${esc(o.titulo)}"><button class="cta wide" data-a="posManda">Enviar imagem</button><button class="soft" data-a="posTexto">Só o texto</button>`); P0 = [d, o.texto] } catch (e) { fail(e) } }
  let P0; Object.assign(A, { posManda: () => { if (N.compartilharImagem?.(P0[0].split(',')[1], P0[1]) === false) toast('Não consegui abrir a imagem.', true) }, posTexto: () => U.fora(P0[1]) })
  const vai = f => async v => { try { await f(v) } catch (e) { fail(e) } }
  Object.assign(A, {
    chama: () => { closeSheet(); go('chama') }, chFora: () => { setCfg({ chamaFora: [(cfg.chamaFora?.[0] || 0) + 1, Date.now()] }); draw() },
    chLink: async () => U.fora(com(chamado, await link(online() ? 'amigo' : 'aberto'))),
    chCopia: async () => { const l = await link('amigo'); if (!l) return toast('Esta versão do app não tem página de convite.', true); N.copiar(l); toast('Link copiado') },
    chQr: async () => { const l = await link('amigo'); if (!l) return toast('Esta versão do app não tem página de convite.', true); const q = qrcode(0, 'M'); q.addData(l); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; sheet(`<div class="ganhou"><h2>Aponte a câmera</h2><svg class="qr" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR do meu convite"><rect x="-3" y="-3" width="${n + 6}" height="${n + 6}" fill="#fff"/><path d="${d}" fill="#171B3D" shape-rendering="crispEdges"/></svg><p>Quem ler já chega como amigo de @${esc(eu())}.</p></div><button class="cta wide" data-a="closeSheet">Pronto</button>`) },
    chTroca: () => sheet('<h2>Trocar seu link?</h2><p>O link e o QR antigos param de valer. Quem já virou seu amigo continua.</p><button class="cta wide" data-a="chTroca2">Trocar</button><button class="ghost" data-a="closeSheet">Cancelar</button>'),
    chTroca2: vai(async () => { closeSheet(); await codigo('amigo', true); toast('Link novo pronto') }),
    chContato: t => N.contatos(t), chZap: conversa('zap'), chSms: conversa('sms'),
    chAdd: vai(async i => { const g = gente[i], r = await rpc('pedir_amizade', { alvo: g.achou.apelido }); g.achou.laco = r === 'amigo' ? 'amigo' : 'enviado'; toast(r === 'amigo' ? 'Agora vocês são amigos' : 'Pedido enviado'); draw() }),
    chCodigo: () => { const t = document.querySelector('#chcod').value.trim(), c = (t.split('#')[1] || t).split('.')[0].toLowerCase(); if (!COD.test(c)) return toast('Confira o código: são 8 letras e números.', true); window.__convite(c) },
    chDepois: () => { closeSheet(); if (cfg.convite) setCfg({ convite: { ...cfg.convite, adiou: passo() } }, true) }, chVer: () => convite(), chApelido: () => { closeSheet(); A.priv() },
    chAceita: vai(async () => {
      const e = espera(); closeSheet(); if (!e) return; const r = await rpc('convite_aceitar', { cod: e.c }); if (r.erro) { if (r.erro === 'saiu') setCfg({ convite: null }, true); return toast(r.erro === 'saiu' ? 'Este convite não vale mais.' : 'Não deu para aceitar agora.', true) }
      setCfg({ convite: null, nAm: (cfg.nAm || 0) + (r.laco === 'amigo' ? 1 : 0) }, true); if (r.novo) setCfg({ veio: 'espera' }); U.sobeBoneco(); U.recarregaRede?.()
      if (r.duelo) return U.abreDuelo(r.duelo)
      som('medalha', 1); confetti(); toast(r.laco === 'amigo' ? `Você e @${C.apelido} agora são amigos` : `Pedido enviado para @${C.apelido}`); draw(); confere()
    }),
    chFormato: f => { K.f = f; folha(); gera(K).catch(fail) }, chManda: () => { if (N.compartilharImagem?.(K.img[K.f].split(',')[1], com(K.texto, K.l)) === false) toast('Não consegui abrir a imagem. Tente mandar só o texto.', true) }, chTexto: () => U.fora(com(K.texto, K.l)),
    chSemana: () => A.resVai(), chVenci: () => U.cartaz('duelo', top().d), chDuelo: () => U.cartaz('desafio', top().d),
  })
}
