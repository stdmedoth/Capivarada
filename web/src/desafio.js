// Desafios: problema do dia, de um curso; duelo, de um a cinco cursos; e corrida da semana, de um tema. As perguntas saem de um sorteio com semente,
// então todo mundo recebe as mesmas, com os mesmos números, sem que o servidor precise conhecê-las.
import { quadro, montaQuadro, temQuadro, tocaCasas } from './quadro.js'
import { cfg, setCfg, myCourses, joined, db } from './store.js'
import { moedinha } from './moedas.js'
import { cara, meuVisual, tenho } from './loja.js'
import { Duelista, deCodigo, deNome, paraCodigo, REACOES } from './duelista.js'
import { fig } from './figuras.js'
import { esc, rich, line, text } from './render.js'
import { COURSES } from './content.js'
import { TB } from './tatbanco.js'
import { Board } from './board.js'
import { Line } from './line.js'
import { art } from './art.js'
import { avatarDe } from './me.js'
import { boneco } from './elenco.js'
import { som } from './som.js'
import { confetti } from './fx.js'
import * as P from './pontos.js'

/** tema: [nome, cursos de onde saem as perguntas, ilustração, cor, área dos pontos]. Um tema novo entra no fim. */
export const TEMAS = {
  xadrez: ['Táticas', ['tat'], 'alvo', 1, 'Xadrez'], finais: ['Finais', ['fin1', 'fin2', 'fin3', 'finais'], 'rei', 4, 'Xadrez'], regras: ['Fundamentos', ['fund'], 'pawn', 2, 'Xadrez'],
}
const CORRIDA = 10, PENA = 20

const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0 }
const sorteio = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
/** Roda f com o acaso preso à semente. Tudo aqui é síncrono, então ninguém mais percebe a troca. */
const com = (semente, f) => { const real = Math.random; Math.random = sorteio(semente); try { return f() } finally { Math.random = real } }
const cod = L => hash(L.join('|')).toString(36).padStart(5, '0')
const mix = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])
const T = k => COURSES.find(([x]) => x === k)?.[1]

const memo = {}
// Fora da lição, estas perguntas ficariam sem o que veio antes ou sem a figura.
const DEPENDE = /\b(anterior(es)?|acima|desta lição|da lição|do exemplo|deste exemplo|do texto|no texto)\b/i, SEMFIG = /\b(nest[ae] (posição|gráfico|figura|mapa)|no (diagrama|gráfico|mapa|tabuleiro ao lado)|na figura)\b/i
/** Tudo o que pode ser perguntado de um curso: múltipla escolha, exercícios sorteados e táticas. Sempre na mesma ordem. */
function banco(k) {
  if (memo[k]) return memo[k]
  const L = [], ja = new Set(), tipos = {}, c = T(k); if (!c) return memo[k] = []
  if (k === 'tat') for (const t of ['m1', 'garfo', 'linha', 'm2', 'sac', 'quieto', 'm3']) for (const x of TB[t].slice(0, 60)) L.push({ s: t + x[0], t, tat: x, lic: 'b:tat:' + ({ m1: '0:0', m2: '0:1', m3: '0:2', sac: '1:2', quieto: '1:2' }[t] || '1:0'), nome: 'Tática' })
  else for (const u of c.units) u.lessons.forEach((l, j) => {
    const b = l.body, lic = `b:${k}:${u.n}:${j}`; if (!b) return
    for (const q of [...b.quiz || [], ...(b.sections || []).map(s => s.check)]) if (q?.type === 'choice' && q.options?.length > 2 && !DEPENDE.test(text(q.front)) && (q.dia || !SEMFIG.test(text(q.front)))) { const s = q.front + '=' + q.options[q.correct || 0]; if (!ja.has(s)) { ja.add(s); L.push({ s, q, lic, nome: l.title, papel: !!q.paper }) } }
  })
  return memo[k] = L.sort((a, b) => hash(k + a.s) - hash(k + b.s) || (a.s < b.s ? -1 : 1))
}
const ehConta = () => false
function monta(x, semente) {
  if (x.tat) { const [f, m] = x.tat, w = f.split(' ')[1] === 'w'; return { type: 'chess', fen: f + ' 0 1', side: f.split(' ')[1], moves: m.split(' '), front: `${w ? 'Brancas' : 'Pretas'} jogam e ${/^m\d/.test(x.t) ? `dão mate em ${Math.ceil(m.split(' ').length / 2)}` : 'ganham material'}`, back: '' } }
  return x.q
}
/** Problema do dia de um curso: percorre o banco inteiro antes de repetir. */
export function doDia(k, dia) {
  const B = banco(k); if (!B.length) return null
  const exatas = B.filter(ehConta), L = exatas.length >= 30 ? exatas : B, n = Math.floor(new Date(dia + 'T12:00Z') / 864e5), x = L[n % L.length]
  return { ...x, chave: `d.${k}.${cod([x.s])}`, L: [monta(x, hash(k + dia))] }
}
export const versao = t => cod(TEMAS[t][1].flatMap(k => banco(k).map(x => x.s)))
/** Conjunto de n problemas de um tema, dos mais curtos aos mais difíceis quando dá para saber. */
export function conjunto(t, semente, n) {
  const por = TEMAS[t][1].map(k => { const B = banco(k), E = B.filter(ehConta); return E.length >= n ? E : B })
  return com(semente, () => {
    if (t === 'xadrez') { const G = [['m1'], ['garfo', 'linha'], ['m2'], ['sac', 'quieto', 'm3']], q = n > 8 ? [3, 3, 3, 1] : [2, 2, 2, 1]; return G.flatMap((g, i) => mix(por[0].filter(x => g.includes(x.t))).slice(0, q[i])).map((x, i) => monta(x, semente + i)) }
    const F = por.map(mix), L = []; for (let i = 0; L.length < n; i++) { const x = F[i % F.length][Math.floor(i / F.length)]; if (x) L.push(x); else if (i > 200) break }
    return L.map((x, i) => monta(x, semente + i))
  })
}
// Um duelo guarda os cursos em ordem alfabética, como "calc1+emat".
const partes = t => t.split('+'), existe = t => partes(t).every(k => T(k))
const nomeD = t => { const L = partes(t).map(k => T(k)?.title || 'Curso novo'); return L.length < 3 ? L.join(' e ') : `${L[0]} e mais ${L.length - 1}` }
/** Perguntas de um duelo: as mesmas para os dois, cada um em uma ordem, divididas por igual entre os cursos. lado: 0 para quem criou, 1 para o rival. */
export function doDuelo(t, semente, n, lado) {
  return com(semente, () => {
    const F = partes(t).map(k => { const B = banco(k), E = B.filter(ehConta); return k === 'tat' ? [['m1'], ['garfo', 'linha'], ['m2'], ['sac', 'quieto', 'm3']].flatMap((g, i) => mix(B.filter(x => g.includes(x.t))).slice(0, Math.ceil(n * [.4, .3, .2, .1][i]))) : mix(E.length >= n * 1.5 ? E : B) }), L = []
    for (let i = 0; L.length < n && i < n * F.length; i++) { const x = F[i % F.length][Math.floor(i / F.length)]; if (x) L.push(x) }
    const Q = L.map((x, i) => monta(x, semente + i)); return com(semente + 7 + lado, () => mix(Q))
  })
}
export const versaoC = t => cod(partes(t).flatMap(k => banco(k).map(x => x.s))), cabem = t => [5, 10, 15].filter(n => partes(t).reduce((s, k) => s + Math.min(n, banco(k).length), 0) >= n)
const segunda = d => { const x = new Date(d + 'T12:00Z'); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); return x.toISOString().slice(0, 10) }
export const tempo = ms => { const s = ms / 1000; return s < 60 ? `${s.toFixed(1).replace('.', ',')} s` : `${Math.floor(s / 60)}min${String(Math.floor(s % 60)).padStart(2, '0')}` }

export function desafio(U) {
  U.figura = k => fig(k)
  const { V, A, after, FLOOD, btnIc, go, back, draw, top, toast, fail, sheet, closeSheet, pl, COLORS } = U
  const rpc = (f, o = {}) => U.cloudCall('POST', 'rpc/' + f, o), online = () => U.liberado() && !!cfg.social?.apelido
  const hoje = () => P.dia(), sem = () => segunda(hoje())
  // ---------- o que já foi feito ----------
  const feito = () => cfg.des || {}, res = (chave, d) => feito()[chave + '@' + d]
  const anota = (chave, d, r) => { const lim = Date.now() - 40 * 864e5; setCfg({ des: { ...Object.fromEntries(Object.entries(feito()).filter(([, v]) => (v.t || 0) > lim)), [chave + '@' + d]: { ...r, t: Date.now() } } }) }
  const conta = k => setCfg({ desn: { ...cfg.desn, [k]: (cfg.desn?.[k] || 0) + 1 } })
  // Partidas em andamento, uma por disputa.
  const meio = k => cfg.desv?.[k], poe = (k, v) => { const { [k]: _, ...o } = cfg.desv || {}, L = Object.entries(o).filter(([, x]) => x.t0 > Date.now() - 8 * 864e5); setCfg({ desv: { ...Object.fromEntries(L), ...(v ? { [k]: v } : {}) } }, true) }
  const chaveC = t => `c.${t}.${versao(t)}`
  const doCurso = () => myCourses().filter(c => c.builtin && c.id.startsWith('c:')).map(c => [c, doDia(c.id.slice(2), hoje())]).filter(x => x[1])
  /** Perguntas erradas das últimas partidas, para rever pela tela de resultado. */
  const erros = {}
  let duelos = null, resumo = {}, rank = {}, lendo = ''
  const suaVez = () => (duelos || []).filter(d => d.meu[0] == null && !d.fim && d.rival).length

  // ---------- entradas ----------
  U.desafioCard = () => {
    const L = doCurso(); if (!L.length) return ''
    const n = L.filter(([, d]) => res(d.chave, hoje())).length, v = suaVez()
    return `<button class="resume" style="--c:#FFC445" data-a="dDias"><i>${art('spark')}</i><span><b>${n === L.length ? 'Problemas do dia feitos' : L.length > 1 ? 'Problemas do dia' : 'Problema do dia'}</b><small>${n === L.length ? 'Amanhã saem outros. Veja quem resolveu.' : L.length > 1 ? `${n} de ${L.length} resolvidos` : line(L[0][0].title)}</small></span></button>${v ? `<button class="resume" style="--c:#FF7A5C" data-a="dDuelos"><i>${art('heart')}</i><span><b>${v === 1 ? 'Sua vez em um duelo' : `Sua vez em ${v} duelos`}</b><small>Responda antes que o prazo acabe</small></span></button>` : ''}`
  }
  /** Quem está fora do social joga do mesmo jeito, só não aparece para ninguém. */
  const convite = o => online() || U.menor() ? '' : !U.cloudOn() ? U.semServidor() : U.signed() && !U.podeConta() ? U.faltaIdade() : `<section class="block"><h2>${o}</h2><p>${U.signed() ? 'Escolha um apelido para participar.' : 'Entre na sua conta e escolha um apelido.'} Só o apelido e o avatar aparecem.</p><button class="cta wide" data-a="${U.signed() ? 'priv' : 'login'}">${U.signed() ? 'Escolher apelido' : 'Entrar ou criar conta'}</button></section>`

  // ---------- disputas dos meus cursos, na aba Social ----------
  let disp = null, dispK = ''
  const meusTemas = () => { const M = new Set(myCourses().map(c => c.id.slice(2))); return Object.keys(TEMAS).filter(t => TEMAS[t][1].some(k => M.has(k)) || t === 'xadrez' && [...M].some(k => /^(fin|abert|tat)/.test(k))) }
  const dezMais = (chave, c) => {
    const r = disp?.[chave], L = r?.lista || []; if (!disp) return '<p class="empty">Carregando…</p>'
    return L.length ? `<ol class="rank">${L.map(x => `<li class="${x.eu ? 'eu' : ''}"><button data-a="pessoa" data-v="${esc(x.apelido)}"><i class="pos p${x.pos}">${x.pos}</i>${U.rosto(x)}<b>@${esc(x.apelido)}${x.eu ? ' (você)' : ''}<small>${c ? `${x.ac} de ${x.de}` : x.primeiro ? 'Resolveu primeiro' : ''}</small></b><em>${tempo(x.ms + (c ? (x.de - x.ac) * PENA * 1000 : 0))}</em></button></li>`).join('')}</ol>` : '<p>Ninguém ainda. O primeiro lugar está vago.</p>'
  }
  U.disputasBox = () => {
    const T1 = meusTemas(), L = doCurso(); if (!T1.length && !L.length) return '<p class="empty">Entre em um curso para ver as disputas dele.</p><button class="soft" data-a="catalog">Ver o catálogo</button>'
    return `${T1.length ? `<h2 class="sep">Corrida da semana</h2>${T1.map(t => { const k = chaveC(t), f = res(k, sem()); return `<section class="block corr" style="--c:${COLORS[TEMAS[t][3]]}"><header>${art(TEMAS[t][2])}<h2>${TEMAS[t][0]}</h2><button class="join" data-a="dAbre" data-v="${k}">${f ? 'Ver' : 'Correr'}</button></header>${dezMais(k, true)}</section>` }).join('')}` : ''}${L.length ? `<h2 class="sep">Problema de hoje</h2>${L.map(([c, d]) => `<section class="block corr" style="--c:${COLORS[c.color] || COLORS[4]}"><header>${art(U.artDe(c.id.slice(2)))}<h2>${line(c.title)}</h2><button class="join" data-a="dAbre" data-v="${d.chave}">${res(d.chave, hoje()) ? 'Ver' : 'Resolver'}</button></header>${dezMais(d.chave, false)}</section>`).join('')}` : ''}`
  }
  U.lerDisputas = async forca => {
    const C = meusTemas().map(chaveC), D = doCurso().map(([, d]) => d.chave), k = C.join() + D.join() + hoje(); if (!forca && dispK === k && disp) return
    dispK = k; const [a, b] = await Promise.all([C.length ? rpc('disputas', { quais: C, qual_dia: sem() }) : {}, D.length ? rpc('disputas', { quais: D, qual_dia: hoje() }) : {}]); disp = { ...a, ...b }
  }

  // ---------- problema do dia ----------
  V.dias = () => {
    const L = doCurso()
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Problemas do dia</h2></div><main class="form"><p class="sub">Um por curso, igual para todo mundo. Vale a primeira resposta, e os próximos saem às 4h.</p><ol class="rank">${L.map(([c, d]) => { const r = res(d.chave, hoje()), s = resumo[d.chave]; return `<li><button data-a="dAbre" data-v="${d.chave}"><i class="selo ${r ? r.ok ? 'ok' : 'no' : ''}" style="--c:${COLORS[c.color] || COLORS[4]}">${r ? r.ok ? '✓' : '×' : ''}</i><b>${line(c.title)}<small>${r ? r.ok ? `Resolvido em ${tempo(r.ms)}` : 'Não foi desta vez' : line(d.nome)}${s?.n ? `. ${pl(s.n, 'pessoa resolveu', 'pessoas resolveram')}, começando por @${esc(s.primeiro)}` : ''}</small></b></button></li>` }).join('')}</ol>${convite('Veja quem resolveu primeiro')}</main>`
  }
  after.dias = () => {
    const K = doCurso().map(([, d]) => d.chave), k = K.join() + hoje() + JSON.stringify(cfg.des || {}).length; if (!online() || lendo === k) return; lendo = k
    rpc('desafio_resumo', { quais: K, qual_dia: hoje() }).then(r => { resumo = r || {}; if (top().s === 'dias') draw() }, () => { lendo = '' })
  }
  const acha = chave => { const k = chave.split('.')[1]; return chave[0] === 'd' ? { ...doDia(k, hoje()), curso: k } : { tema: k, L: conjunto(k, hash(k + sem() + versao(k)), CORRIDA), chave } }
  const quando = chave => chave[0] === 'd' ? hoje() : sem()
  const tabela = (chave, me) => {
    const r = rank[chave + quando(chave)], c = chave[0] === 'c'; if (!online()) return convite(c ? 'Entre na disputa' : 'Veja quem resolveu')
    if (!r) return '<p class="empty">Carregando o ranking…</p>'
    return `<section class="block"><h2>${c ? 'Ranking da semana' : 'Quem já resolveu'}</h2>${r.lista.length ? `<ol class="rank">${r.lista.map(x => `<li class="${x.eu ? 'eu' : ''}"><button data-a="pessoa" data-v="${esc(x.apelido)}"><i class="pos p${x.pos}">${x.pos}</i>${U.rosto(x)}<b>@${esc(x.apelido)}${x.eu ? ' (você)' : ''}<small>${c ? `${x.ac} de ${x.de}` : ''}${x.primeiro ? `${c ? ', a' : 'A'} primeira pessoa a ${c ? 'terminar' : 'resolver'}` : ''}</small></b><em>${tempo(x.ms + (c ? (x.de - x.ac) * PENA * 1000 : 0))}</em></button></li>`).join('')}</ol>` : `<p>${me ? 'Ninguém mais por aqui ainda.' : 'Ninguém ainda. O primeiro lugar está vago.'}</p>`}</section>`
  }
  V.disputa = v => {
    const c = v.chave[0] === 'c', X = v.x ??= acha(v.chave), r = res(v.chave, quando(v.chave)), nome = c ? TEMAS[X.tema][0] : T(X.curso).title, parou = meio(v.chave)
    const bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2></h2></div>`, arte = art(c ? TEMAS[X.tema][2] : U.artDe(X.curso)), tipo = c ? 'Corrida da semana' : 'Problema do dia', q = X.L[0], bom = r && (r.ok || c && r.ac >= CORRIDA / 2), er = erros[v.chave]
    const topo = `<section class="placa ${r ? bom ? 'bom' : 'mau' : ''}"><span class="disco">${r ? c ? `<b>${r.ac}<small>de ${CORRIDA}</small></b>` : `<b>${r.ok ? '✓' : '×'}</b>` : arte}</span><p>${tipo}</p><h1>${line(nome)}</h1>${r ? `<p class="pils">${pilula('', c || r.ok ? tempo(r.ms) : 'Não foi desta vez')}${c && r.ac < CORRIDA ? pilula('', `${tempo(r.ms + (CORRIDA - r.ac) * PENA * 1000)} com os erros`) : ''}${!c && r.ok ? pilula(moedinha, `+${P.MOEDA.problema}`) : ''}</p><p>${c ? 'Toda segunda tem corrida nova.' : r.ok ? 'Amanhã sai outro.' : 'Reveja a explicação e tente o de amanhã.'}</p>${er?.length ? `<button class="soft" data-a="dErros" data-v="${v.chave}">Ver ${pl(er.length, 'pergunta que errei', 'perguntas que errei')}</button>` : ''}` : `<p class="pils">${c ? pilula('', `${CORRIDA} problemas`) + pilula('', `+${PENA} s por erro`) : pilula('', line(X.nome)) + pilula(moedinha, `${P.MOEDA.problema}`)}</p><p>${c ? 'Os mesmos para todo mundo nesta semana. Ganha quem terminar mais rápido.' : 'O relógio começa quando você abrir, e vale a primeira resposta.'}</p><button class="cta wide" data-a="dComeca" data-v="${v.chave}">${parou ? 'Continuar' : 'Começar'}</button>${!c ? `<button class="mini" data-a="aulaDe" data-v="${X.lic}">Ver a aula deste tema antes</button>` : ''}`}</section>`
    const sol = r && !c ? `<section class="block"><h2>O problema</h2><div class="q">${rich(q.front)}</div><p class="note">${q.type === 'chess' ? `Solução: ${esc(q.moves.join(' '))}` : rich(q.options[q.correct || 0])}</p>${q.back ? `<div class="body">${rich(q.back)}</div>` : ''}<button class="mini" data-a="aulaDe" data-v="${X.lic}">Ver a aula deste tema</button></section>` : ''
    return `${bar}<main class="form">${topo}${sol}${tabela(v.chave, r)}</main>`
  }
  FLOOD.disputa = v => { const k = v.chave.split('.')[1]; return v.chave[0] === 'c' ? COLORS[TEMAS[k][3]] : corDe(k) }
  after.disputa = v => { const k = v.chave + quando(v.chave); if (!online() || v.leu) return; v.leu = 1; rpc('desafio_ranking', { qual: v.chave, qual_dia: quando(v.chave) }).then(r => { rank[k] = r; if (top() === v) draw() }, fail) }

  // ---------- corridas ----------
  V.corridas = () => `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Corrida da semana</h2></div><main class="form"><p class="sub">Escolha um tema. A cada segunda, ${CORRIDA} problemas novos para todo mundo.</p><div class="mats">${Object.entries(TEMAS).map(([t, [n, , a, c]]) => { const r = res(chaveC(t), sem()); return `<button data-a="dAbre" data-v="${chaveC(t)}" style="--c:${COLORS[c]}">${art(a)}<b>${n}</b><small>${r ? `${r.ac} de ${CORRIDA} em ${tempo(r.ms)}` : 'Ainda não correu'}</small></button>` }).join('')}</div></main>`

  // ---------- telas de disputa ----------
  /** Repete enquanto a tela estiver aberta e o app na frente. Fora daí não há sinal, e é assim que o servidor sabe que a pessoa saiu. */
  const pulso = (v, ms, f, saiu) => { if (v.pulso) return; let ult = 0, ocupado = false; const passo = typeof ms === 'function' ? ms : () => ms; v.pulso = setInterval(async () => { if (top() !== v) { clearInterval(v.pulso); v.pulso = 0; return saiu?.() } if (document.hidden || ocupado || Date.now() - ult < passo()) return; ult = Date.now(); ocupado = true; try { await f() } catch { /* sem internet: tenta de novo no próximo */ } ocupado = false }, 400) }
  const corDe = t => COLORS[T(partes(t)[0])?.color] || COLORS[4], premio = n => P.MOEDA.duelo[n] || 10
  const pilula = (i, t) => `<span class="pil">${i}${t}</span>`

  // ---------- duelos ----------
  const pts = ([ac, ms]) => ac == null ? -1 : ac * 1e9 - ms
  /** vez, espera, ganhou, perdeu, empate ou nada (ninguém apareceu). */
  const placar = d => {
    if (!d.fim) return d.meu[0] == null ? 'vez' : 'espera'
    if (!d.rival || d.meu[0] == null && d.dele?.[0] == null) return 'nada'
    const x = pts(d.meu) - pts(d.dele || [null]); return x > 0 ? 'ganhou' : x < 0 ? 'perdeu' : 'empate'
  }
  const pagos = () => P.extrato().filter(([d, k, n]) => d === P.dia() && k.startsWith('du:') && n > P.MOEDA.fim).length
  /** Paga cada duelo encerrado uma vez. Os cinco primeiros prêmios do dia são inteiros. */
  const vistas = () => {
    const V0 = cfg.duv || [], N = (duelos || []).filter(d => ['ganhou', 'perdeu', 'empate'].includes(placar(d)) && !V0.includes(d.id)); if (!N.length) return
    setCfg({ duv: [...V0, ...N.map(d => d.id)].slice(-300) })
    for (const d of N) { if (d.meu[0] == null) continue; const p = placar(d), cheio = pagos() < 5; conta('du'); P.moeda('du:' + d.id, p === 'perdeu' || !cheio ? P.MOEDA.fim : p === 'empate' ? premio(d.total) / 2 : premio(d.total)); if (p === 'ganhou') { conta('dv'); U.publica?.('duelo', `${d.tema.replaceAll('+', '_')}:${d.meu[0]}:${d.dele?.[0] ?? 0}:${d.id.slice(0, 6)}`); if (cheio) P.feito(T(partes(d.tema)[0])?.area, 'duelo') } }
    U.conquistas?.()
  }
  const troca = d => { duelos = (duelos || []).some(x => x.id === d.id) ? duelos.map(x => x.id === d.id ? d : x) : [d, ...(duelos || [])]; if (d.fim) vistas() }
  let ultimo = 0
  const lerDuelos = async forca => { if (!online() || !forca && Date.now() - ultimo < 2e4) return; ultimo = Date.now(); try { const r = await rpc('meus_duelos'), antes = JSON.stringify(duelos); duelos = r || []; vistas(); if (antes !== JSON.stringify(duelos) && ['duelos', 'home', 'jogar'].includes(top().s)) draw() } catch (e) { if (top().s === 'duelos') fail(e) } }
  U.lerDuelos = lerDuelos
  const dentro = k => joined(db.courses.get('c:' + k)), faltam = t => partes(t).filter(k => T(k) && !dentro(k)), lista = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L.at(-1), nomes = L => lista(L.map(k => T(k).title)), interroga = '<span class="avatar vazio">?</span>'
  const meusCursos = () => myCourses().filter(c => c.builtin && cabem(c.id.slice(2)).length).map(c => c.id.slice(2))
  let salas = null
  const salaLi = x => { const f = faltam(x.tema); return `<li><button data-a="dEntra" data-v="${x.id}">${cara(doRivalV(x))}<b>${line(nomeD(x.tema))}<small>@${esc(x.apelido)}, ${x.total} perguntas${x.vivo ? '' : ', já jogou'}${f.length ? `. Você não faz ${line(nomes(f))}` : ''}</small></b><em class="vai ${f.length ? 'fraco' : ''}">${x.vivo ? 'Entrar' : 'Responder'}</em></button></li>` }
  V.duelos = () => {
    const bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Duelos</h2></div>`
    if (!online()) return `${bar}<main class="form"><section class="arena vitrine" style="--a:#FFC445;--b:#8FA4FF">${lado('eu', 'Você', '')}<i class="vs">VS</i>${lado('vaga', 'Rival', '')}</section><div class="centro"><h1>Um contra um</h1><p>As mesmas perguntas para os dois. Quem acertar mais leva, e o tempo desempata.</p></div><button class="cta wide" data-a="dNovo">Escolher cursos e jogar</button><button class="soft wide meuD" data-a="loja">${cara(meuVisual())}Montar meu duelista</button>${convite('Para jogar contra pessoas')}</main>`
    const D = duelos || [], S = { vez: 'Sua vez', espera: 'Falta o rival', ganhou: 'Você ganhou', perdeu: 'Você perdeu', empate: 'Empate', nada: 'Ninguém jogou' }, G = [['Sua vez', D.filter(d => placar(d) === 'vez')], ['Esperando o rival', D.filter(d => placar(d) === 'espera')], ['Encerrados', D.filter(d => d.fim).slice(0, 12)]]
    const boas = (salas || []).filter(x => existe(x.tema) && x.versao === versaoC(x.tema)).sort((a, b) => faltam(a.tema).length - faltam(b.tema).length)
    return `${bar}<main class="form"><button class="cta wide" data-a="dNovo">Criar duelo</button><button class="soft wide" data-a="dNovo" data-v="treino">Treinar contra um rival do app</button><button class="soft wide meuD" data-a="loja">${cara(meuVisual())}Montar meu duelista</button>
    <section class="block"><h2>Esperando rival agora</h2>${!salas ? '<p>Procurando…</p>' : boas.length ? `<ol class="rank">${boas.map(salaLi).join('')}</ol>` : '<p>Ninguém neste momento. Crie um duelo, e ele aparece aqui para todo mundo.</p>'}${boas.length ? '' : '<button class="soft" data-a="dNovo">Chamar alguém por link</button>'}</section>
    ${G.map(([t, L]) => L.length ? `<section class="block"><h2>${t}</h2><ol class="rank">${L.map(d => { const p = placar(d), r = d.rival; return `<li><button data-a="dDuelo" data-v="${d.id}">${r ? cara(doRivalV(r)) : interroga}<b>${r ? '@' + esc(r.apelido) : 'Em aberto'}<small>${line(nomeD(d.tema))}. ${S[p]}</small></b><em class="d-${p}">${p === 'vez' ? 'Jogar' : d.meu[0] == null ? '' : d.dele?.[0] != null ? `${d.meu[0]} a ${d.dele[0]}` : `${d.meu[0]} de ${d.total}`}</em></button></li>` }).join('')}</ol></section>` : '').join('')}</main>`
  }
  after.duelos = v => { if (!online()) { encena(v, 'eu', meuVisual(), 'salto'); return encena(v, 'vaga', deNome('vaga'), 'parado') } if (!v.leu) { v.leu = 1; lerDuelos(true); U.carregaRede?.() } const f = async () => { const r = await rpc('lobby'); if (top() !== v) return; const novo = JSON.stringify(r) !== JSON.stringify(salas); salas = r || []; if (novo && !document.querySelector('.sheet')) draw() }; if (!v.pulso) f().catch(() => { salas ??= []; draw() }); pulso(v, 5000, f) }

  const lado = (q, nome, d, cls = '') => `<div class="lado ${cls}"><div class="dq ${q === 'vaga' ? 'vaga' : ''}" data-q="${q}"></div><b>${nome}</b>${d}</div>`
  const doRivalV = r => r?.boneco ? deCodigo(r.boneco) : deNome(r?.apelido || 'rival')
  /** Põe o personagem na arena. Ele fica guardado na tela, então redesenhar não corta o movimento no meio. */
  const encena = (v, q, vis, cena, atraso = 0) => {
    const onde = document.querySelector(`[data-q=${q}]`); if (!onde) return
    let D = v['D' + q]; if (!D) { D = v['D' + q] = new Duelista(document.createElement('div'), vis, { espelho: q !== 'eu' }); D.quer = '' }
    onde.append(D.el)
    if (D.quer !== cena) { D.quer = cena; if (atraso) { D.el.style.visibility = 'hidden'; setTimeout(() => { D.el.style.visibility = ''; D.toca(cena) }, atraso) } else D.toca(cena) } else if (!D.an.length) D.toca(cena, true)
  }
  const NR = Object.keys(REACOES)
  const barra = d => `<div class="reaD" role="group" aria-label="Reações">${NR.map((k, i) => tenho('rea', k) ? `<button data-a="dReage" data-v="${i}" aria-label="${REACOES[k][0]}">${fig(REACOES[k][1])}</button>` : '').join('')}${d.rival ? `<button class="mudo" data-a="dMudo" aria-pressed="${!!cfg.semReacao}">${cfg.semReacao ? 'Ouvir as reações do rival' : 'Silenciar as reações do rival'}</button>` : ''}</div>`
  const chegou = (v, d) => { const [q, n] = d.reacao || [0, 0]; if (n > (v.rn || 0) && !cfg.semReacao && NR[q]) { v.Drival?.reage(NR[q]); U.balao(document.querySelector('[data-q=rival]')?.parentElement, NR[q]) } v.rn = Math.max(v.rn || 0, n) }
  const cont = ([c, e]) => `<span class="cont"><span class="c">✓ ${c}</span><span class="e">× ${e}</span></span>`
  FLOOD.sala = FLOOD.duelo = v => corDe(v.d.tema)
  /** Sala ao vivo: você de um lado, uma vaga do outro. Sair desta tela fecha a sala. */
  V.sala = v => { const d = v.d; return `<div class="bar">${btnIc('back', 'x', 'Fechar a sala')}<h2></h2></div><main class="palcoD"><div class="centro"><h1>${line(nomeD(d.tema))}</h1><p>${d.total} perguntas</p></div><section class="arena" style="--a:#fff;--b:color-mix(in srgb, #fff 45%, var(--flood))">${lado('eu', 'Você', '<small>Pronto</small>')}<i class="vs">VS</i>${lado('vaga', v.morta ? 'Sala fechada' : 'Procurando', v.morta ? '' : '<span class="pontos"><i></i><i></i><i></i></span>', 'vaga')}</section><div class="centro"><p>${v.morta ? 'O app ficou parado, e a sala fechou para não prender ninguém.' : 'Sua sala está na lista de duelos. Assim que alguém entrar, começa.'}</p></div></main><footer class="pe">${v.morta ? '<button class="cta wide" data-a="dReabre">Abrir de novo</button>' : '<button class="cta wide" data-a="dSolta">Jogar agora e deixar em aberto</button><p>Você joga já, e alguém responde em até 2 dias.</p>'}</footer>` }
  after.sala = v => { encena(v, 'eu', meuVisual(), 'parado'); encena(v, 'vaga', deNome('vaga'), 'parado'); pulso(v, 4000, async () => { if (v.morta) return; const d = await rpc('duelo_estado', { qual: v.d.id, certas: 0, erradas: 0 }); if (top() !== v) return; if (!d) { v.morta = true; return draw() } v.d = d; if (d.rival) entra(d) }, () => { if (!v.d.rival && !v.solta) rpc('duelo_apagar', { qual: v.d.id }).catch(() => 0) }) }
  /** Alguém chegou: troca a sala pela arena, sem empilhar telas. */
  const entra = d => { som('medalha', 1); troca(d); const v = top(); if (v.s === 'sala') { v.solta = 1; back() } go('duelo', { d, auto: d.vivo, ate: Date.now() + d.falta }) }
  const pode = d => existe(d.tema) && d.versao === versaoC(d.tema)
  V.duelo = v => {
    const d = v.d, p = placar(d), r = d.rival, n = d.bot ? 'Rival de treino' : r ? '@' + esc(r.apelido) : d.codigo ? 'Seu convidado' : 'Em aberto', fim = !['vez', 'espera'].includes(p), nome = line(nomeD(d.tema)), sem1 = faltam(d.tema)
    const titulo = { vez: v.auto ? 'Prepare-se' : nome, espera: d.codigo ? 'Agora é com quem você chamou' : 'Agora é com o rival', ganhou: 'Você ganhou!', perdeu: 'Não foi desta vez', empate: 'Empate', nada: 'Ninguém jogou' }[p]
    const nota = ([ac, ms]) => ac == null ? '<strong>-</strong><small>não terminou</small>' : `<strong>${ac}</strong><small>${tempo(ms)}</small>`
    const meu = fim || p === 'espera' ? nota(d.meu) : `<small>${v.auto ? 'Pronto' : 'Sua vez'}</small>`, dele = fim ? nota(d.dele || [null]) : d.vivo ? d.jogou ? '<small>Terminou</small>' : d.sumiu ? '<small>Saiu do app</small>' : p === 'espera' ? cont(d.placar) : '<small>Pronto</small>' : d.bot ? '<small>Pronto</small>' : r ? `<small>${d.jogou ? 'Já jogou' : 'Ainda não jogou'}</small>` : `<small>${d.codigo ? 'Ainda não aceitou' : 'Esperando alguém'}</small>`
    const mo = P.livro()['du:' + d.id], er = erros[d.id]
    const texto = { vez: v.auto ? '' : 'As mesmas perguntas para os dois, em ordens diferentes. Quem acertar mais leva, e o tempo desempata.', espera: d.vivo ? d.sumiu ? `${n} saiu do app. Se não voltar em instantes, a vitória é sua.` : `Acompanhe aqui: ${n} ainda está jogando.` : 'O resultado aparece assim que o rival jogar.', ganhou: d.dele?.[0] == null ? 'O rival não terminou a tempo.' : d.meu[0] === d.dele[0] ? 'Mesmo número de acertos. Você foi mais rápido.' : `${pl(d.meu[0] - d.dele[0], 'acerto', 'acertos')} de vantagem.`, perdeu: d.meu[0] == null ? 'Você saiu antes de terminar.' : sem1.length ? `Você ainda não faz ${line(nomes(sem1))}. A primeira lição leva poucos minutos.` : d.meu[0] === d.dele[0] ? 'Mesmo número de acertos. O tempo decidiu.' : 'Reveja o que errou e peça a revanche.', empate: 'Mesmos acertos, mesmo tempo. Isso é raro.', nada: 'O prazo acabou antes de alguém jogar.' }[p]
    const pe = v.auto ? barra(d) : p === 'vez' ? `${!pode(d) ? '<p>Este duelo foi criado em outra versão do app. Atualize para jogar.</p>' : `${sem1.length ? `<p>Você não faz ${line(nomes(sem1))}, então pode ser mais difícil.</p>` : ''}${d.codigo ? '<button class="soft wide" data-a="chDuelo">Mandar o convite de novo</button>' : ''}<button class="cta wide" data-a="dJoga">${meio(d.id) ? 'Continuar' : 'Jogar agora'}</button>`}${!d.aberto || !r ? `<button class="ghost" data-a="dFora">${d.criei ? 'Cancelar duelo' : 'Recusar'}</button>` : ''}`
      : `${d.codigo && !fim ? '<button class="cta wide" data-a="chDuelo">Mandar o convite</button>' : ''}${fim && p !== 'ganhou' && sem1.length ? `<button class="cta wide" data-a="dCurso" data-v="${sem1[0]}">Aprender ${line(T(sem1[0]).title)}</button>` : ''}${fim && r && existe(d.tema) ? `<button class="${p !== 'ganhou' && sem1.length ? 'soft' : 'cta'} wide" data-a="${d.aberto ? 'dOutro' : 'dRevanche'}">${d.aberto ? 'Outro duelo' : 'Revanche'}</button>` : ''}${fim && r && p !== 'nada' ? barra(d) : ''}${er?.length ? `<button class="soft wide" data-a="dErros" data-v="${d.id}">Ver ${pl(er.length, 'pergunta que errei', 'perguntas que errei')}</button>` : ''}<button class="ghost" data-a="back">Fechar</button>`
    return `<div class="bar">${v.auto ? '<span></span>' : btnIc('back', 'back', 'Voltar')}<h2></h2>${p === 'ganhou' && !d.bot && d.dele?.[0] != null ? btnIc('chVenci', 'share', 'Compartilhar vitória') : ''}</div><main class="palcoD ${p}"><div class="centro"><h1>${titulo}</h1><p>${p === 'vez' && !v.auto ? `${d.total} perguntas` : `${nome}, ${d.total} perguntas`}</p></div><section class="arena ${fim ? 'fim' : ''}" style="--a:#fff;--b:color-mix(in srgb, #fff 45%, var(--flood))">${lado('eu', 'Você', meu, p === 'perdeu' ? 'caiu' : '')}<i class="vs">${v.auto ? '<span id="conta">3</span>' : fim ? '×' : 'VS'}</i>${lado(r ? 'rival' : 'vaga', n, dele, p === 'ganhou' ? 'caiu' : '')}</section><div class="centro">${mo ? `<p class="premioM">${moedinha}+${mo}</p>` : p === 'vez' && !d.bot ? `<p class="pils">${pilula(moedinha, `${premio(d.total)} para quem vencer`)}</p>` : ''}${texto ? `<p>${texto}</p>` : ''}</div></main><footer class="pe">${pe}</footer>`
  }
  after.duelo = v => {
    const p = placar(v.d), r = v.d.rival, [ce, cr] = v.auto ? ['entrada', 'entrada'] : { ganhou: ['vitoria', 'derrota'], perdeu: ['derrota', 'vitoria'], empate: ['empate', 'empate'] }[p] || ['parado', 'parado']
    encena(v, 'eu', meuVisual(), ce); encena(v, r ? 'rival' : 'vaga', r ? doRivalV(r) : deNome('vaga'), cr, v.auto && !v.Drival ? 180 : 0)
    if (v.d.fim) { v.fimEm ??= Date.now(); if (!v.viu) { v.viu = 1; const d = v.d; setTimeout(() => top() === v && chegou(v, d), 2600) } }
    if (v.auto) { clearInterval(v.rel); v.rel = setInterval(() => { if (top() !== v) return clearInterval(v.rel); const f = v.ate - Date.now(), e = document.querySelector('#conta'), t = String(Math.min(5, Math.max(1, Math.ceil(f / 1000)))); if (e && e.textContent !== t) { e.textContent = t; som('meio') } if (f <= 0) { clearInterval(v.rel); v.auto = false; A.dJoga() } }, 100) }
    if (v.d.vivo && (!v.d.fim || Date.now() - v.fimEm < 12e4)) pulso(v, () => v.auto || v.d.fim ? 1200 : 2500, async () => { if (v.d.fim && Date.now() - v.fimEm > 12e4) return; const m = meio(v.d.id), d = await rpc('duelo_estado', { qual: v.d.id, certas: m?.ac || v.d.meu[0] || 0, erradas: m?.er.length || 0 }); if (!d || top() !== v) return; if (v.auto || v.viu) chegou(v, d); if (v.auto) return; const era = placar(v.d), mudou = JSON.stringify([d.placar, d.sumiu, d.fim, d.jogou]) !== JSON.stringify([v.d.placar, v.d.sumiu, v.d.fim, v.d.jogou]); v.d = d; if (d.fim) { troca(d); if (placar(d) === 'ganhou' && era !== 'ganhou') { confetti(true); som('fim') } } if (mudou) draw() })
  }

  // ---------- partida ----------
  let X = null
  /** Uma partida interrompida continua de onde parou, com o relógio andando: fechar o app não zera o tempo. */
  const comeca = (k, L, o) => {
    const g = meio(k) || { t0: Date.now(), i: 0, ac: 0, er: [] }
    X = { ...o, k, L, t0: g.t0, i: g.i, ac: g.ac, er: g.er, est: {} }; poe(k, g); ordena(); go('partida')
  }
  const ordena = () => { const q = X.L[X.i]; X.pick = null; X.fez = false; X.est = {}; X.ordem = q.options ? mix(q.options.map((_, i) => i)) : null }
  /** Quanto o rival de treino já fez até agora. */
  const feitoBot = (d, ms) => { const L = d.bot.filter(([t]) => t <= ms), c = L.filter(x => x[1]).length; return [c, L.length - c] }
  const doRival = d => d.bot ? cont(feitoBot(d, Date.now() - X.t0)) : d.jogou ? '<small>Terminou</small>' : d.sumiu ? '<small>Saiu do app</small>' : cont(d.placar)
  V.partida = () => {
    if (!X) return ''; const q = X.L[X.i], certa = q.correct || 0
    const mid = q.type === 'chess' ? '<div id="pl"></div>' : `${quadro(q)}<div class="opts">${X.ordem.map(i => `<button data-a="dPick" data-v="${i}" ${X.fez ? 'disabled' : ''} class="${X.fez ? i === certa ? 'ok' : i === X.pick ? 'no' : '' : ''}">${rich(q.options[i])}</button>`).join('')}</div>`
    return `<div class="bar">${btnIc('back', 'x', 'Sair')}<div class="prog"><i style="width:${X.i / X.L.length * 100}%"></i></div><b class="rel" id="crono">${tempo(Date.now() - X.t0)}</b></div>${X.d ? `<div class="placarV"><span>${cara(meuVisual())}<b>Você</b>${cont([X.ac, X.er.length])}</span>${X.d.vivo || X.d.bot ? `<span>${cara(doRivalV(X.d.rival))}<b>${X.d.bot ? 'Treino' : '@' + esc(X.d.rival.apelido)}</b><span id="rivalp">${doRival(X.d)}</span></span>` : ''}</div>` : ''}<article class="face ${q.type === 'chess' ? 'chess' : ''}">${X.L.length > 1 ? `<p class="tag count">${X.i + 1} de ${X.L.length}</p>` : ''}<div class="q">${rich(q.front)}</div>${mid}</article><footer class="foot">${X.fez ? '' : `<button class="ghost" data-a="dPula">${X.L.length > 1 ? 'Pular, conta como erro' : 'Desistir'}</button>`}</footer>`
  }
  after.partida = () => {
    if (!X) return; const q = X.L[X.i], me = X, i = X.i
    if (q.type === 'chess') new Line(document.querySelector('#pl'), q, pt => { if (X === me && X.i === i && !X.fez) responde(pt >= 1) }, { est: X.est })
    else if (temQuadro(q)) montaQuadro(q, X.fez)
    if (me.d?.vivo) pulso(top(), 2500, async () => { if (X !== me) return; const d = await rpc('duelo_estado', { qual: me.d.id, certas: me.ac, erradas: me.er.length }); if (d && X === me) { me.d = d; const e = document.querySelector('#rivalp'); if (e) e.innerHTML = doRival(d) } })
    clearInterval(me.rel); me.rel = setInterval(() => { const e = document.querySelector('#crono'); if (X !== me || !e) return clearInterval(me.rel); if (!X.fim) e.textContent = tempo(Date.now() - X.t0); if (me.d?.bot && !X.fim) { const h = doRival(me.d), p = document.querySelector('#rivalp'); if (p && p.dataset.h !== h) { p.dataset.h = h; p.innerHTML = h } } }, 100)
  }
  function responde(ok) {
    X.fez = true; if (ok) X.ac++; else X.er.push(X.i); som(ok ? 'certo' : 'errado', ok ? X.ac : 0); P.hit(X.area, ok, 'treino'); const me = X, ultima = X.i + 1 >= X.L.length
    if (ultima) { X.ms = Math.max(X.L.length * 500, Date.now() - X.t0); X.fim = true }
    if (!ultima) poe(X.k, { t0: X.t0, i: X.i + 1, ac: X.ac, er: X.er })
    if (X.d?.vivo) rpc('duelo_estado', { qual: X.d.id, certas: X.ac, erradas: X.er.length }).catch(() => 0) // o rival vê na hora
    if (X.L[X.i].type !== 'chess') draw()
    setTimeout(() => { if (X !== me) return; if (ultima) return acaba(); X.i++; ordena(); if (top().s === 'partida') draw(true) }, ok ? 650 : 1300)
  }
  async function acaba() {
    const x = X; X = null; poe(x.k); if (top().s === 'partida') back()
    if (!x.d && x.ac >= x.L.length * .7) { confetti(x.L.length > 1); som('fim', 0, .15) }
    erros[x.k] = x.L.length > 1 ? x.er.map(i => x.L[i]) : []
    await x.salva(x); U.conquistas?.()
    if (top().s !== 'partida') draw()
  }
  const enviar = async (chave, d, r, de) => { if (!online()) return; try { await rpc('desafio_enviar', { qual: chave, qual_dia: d, ac: r.ac, de, tempo: r.ms }); delete rank[chave + d]; lendo = '' } catch (e) { fail(e); setCfg({ desf: [...(cfg.desf || []), [chave, d, r.ac, de, r.ms]].slice(-20) }, true) } }
  /** O que não subiu por falta de internet tenta de novo na próxima abertura. */
  U.desafioSync = async () => { lerDuelos(); U.sobeBoneco(); const F = cfg.desf || []; if (!online() || !F.length) return; setCfg({ desf: [] }, true); for (const [qual, qual_dia, ac, de, tempo] of F) try { await rpc('desafio_enviar', { qual, qual_dia, ac, de, tempo }) } catch { setCfg({ desf: [...(cfg.desf || []), [qual, qual_dia, ac, de, tempo]] }, true) } }

  let N = {}
  const avisa = d => d.erro && (toast({ entrar: 'Escolha um apelido para duelar.', muitos: 'Você já tem duelos demais em aberto. Jogue os que faltam.', nao_amigo: 'Só dá para desafiar amigos.', saiu: 'Este duelo não está mais disponível.' }[d.erro] || 'Não deu para abrir o duelo.', true), true)
  const escolhe = () => {
    const alvo = top().alvo, L = U.amigos?.() || [], t = [...N.ks].sort().join('+'), C = cabem(t), K = [...new Set([...meusCursos(), ...N.ks])]; if (!C.includes(N.n)) N.n = C.at(-1); const era = document.querySelector('.sheet .curtas') && document.querySelector('.sheet'), y = era?.scrollTop || 0
    const bot = !online() || N.bot
    sheet(`<h2>${bot ? 'Duelo de treino' : 'Novo duelo'}</h2><div class="fld"><span>De quais cursos?</span><div class="fichas curtas">${K.map(k => `<button data-a="dCursoN" data-v="${k}" aria-pressed="${N.ks.has(k)}" style="--c:${corDe(k)}">${line(T(k).title)}</button>`).join('')}</div></div><div class="fld"><span>Quantas perguntas?</span><div class="seg" role="group">${C.map(n => `<button data-a="dTam" data-v="${n}" aria-pressed="${n === N.n}">${n}</button>`).join('')}</div></div>${bot ? '' : `<p class="pils">${pilula(moedinha, `${premio(N.n)} para quem vencer`)}</p>`}${bot ? `<button class="cta wide" data-a="dBot">Começar</button><p class="tip">O rival é do próprio app e se ajusta ao seu nível. Funciona sem internet e não vale moedas.</p>` : alvo ? `<button class="cta wide" data-a="dCria" data-v="${esc(alvo)}">Desafiar @${esc(alvo)}</button>` : `<button class="cta wide" data-a="dCria" data-v="">Abrir uma sala ao vivo</button><p class="tip">Fica na lista de duelos. O rival vê seu apelido e duelista.</p><button class="soft wide" data-a="dLink">Desafiar alguém de fora do app</button><p class="tip">Você manda um link, e a pessoa tem 7 dias para aceitar.</p>${L.length ? `<h3>Ou chame um amigo, com 3 dias para jogar</h3><ol class="rank">${L.map(a => `<li><button data-a="dCria" data-v="${esc(a.apelido)}">${U.rosto(a)}<b>@${esc(a.apelido)}</b></button></li>`).join('')}</ol>` : ''}`}<button class="ghost" data-a="closeSheet">Cancelar</button>`)
    const e = document.querySelector('.sheet'); if (e) { e.scrollTop = y; if (era) e.style.animation = 'none' }
  }
  let ultR = 0
  U.abreDuelo = d => { troca(d); go('duelo', { d }) }; U.nomeDuelo = t => lista(partes(t).filter(k => T(k)).map(k => T(k).title)); U.rivalV = doRivalV
  Object.assign(A, {
    dReage: i => { const v = top(); if (Date.now() - ultR < 900) return; ultR = Date.now(); v.Deu?.reage(NR[i]); U.balao(document.querySelector('[data-q=eu]')?.parentElement, NR[i]); som('cutuca'); if (v.d.bot) return setTimeout(() => { if (top() !== v || cfg.semReacao) return; const k = NR[Math.random() * 6 | 0]; v.Drival?.reage(k); U.balao(document.querySelector('[data-q=rival]')?.parentElement, k) }, 900); rpc('duelo_reagir', { qual: v.d.id, reacao: +i }).catch(() => 0) },
    dMudo: () => { setCfg({ semReacao: !cfg.semReacao }); draw() },
    dDias: () => go('dias'), dCorridas: () => go('corridas'), dDuelos: () => go('duelos'), dAbre: chave => go('disputa', { chave }),
    dComeca: chave => {
      const v = top(), x = v.x, c = chave[0] === 'c', d = quando(chave)
      comeca(chave, x.L, { area: c ? TEMAS[x.tema][4] : T(x.curso).area, salva: async s => { const r = { ok: s.ac === s.L.length, ac: s.ac, ms: s.ms }; anota(chave, d, r); if (c) { conta('co'); P.feito(TEMAS[x.tema][4], 'corrida') } else if (r.ok) { conta('pd'); P.moeda('pd:' + chave + '@' + d, P.MOEDA.problema); P.feito(T(x.curso).area, 'problema') } if (top() === v) draw(true); await enviar(chave, d, r, s.L.length); v.leu = 0; if (top() === v) draw() } })
    },
    dPick: i => { if (X && !X.fez) { X.pick = +i; responde(+i === (X.L[X.i].correct || 0)) } }, dPula: () => { if (X && !X.fez) responde(false) },
    dErros: k => sheet(`<h2>O que você errou</h2>${(erros[k] || []).map(q => `<div class="errei"><div class="q">${rich(q.front)}</div><p class="note">${q.type === 'chess' ? `Solução: ${esc(q.moves.join(' '))}` : rich(q.options[q.correct || 0])}</p>${q.back ? `<div class="body">${rich(q.back)}</div>` : ''}</div>`).join('')}<button class="cta wide" data-a="closeSheet">Entendi</button>`),
    // Criar: cursos, tamanho e contra quem, tudo em uma folha.
    dNovo: v => { const L = meusCursos(); if (!L.length) return sheet('<h2>Entre em um curso primeiro</h2><p>O duelo usa as perguntas dos seus cursos.</p><button class="cta wide" data-a="catalog">Ver o catálogo</button>'); const u = (cfg.lastCourse || '').slice(2); N = { ks: new Set([L.includes(u) ? u : L[0]]), n: 10, bot: v === 'treino' }; escolhe() },
    dCursoN: k => { if (N.ks.has(k)) { if (N.ks.size > 1) N.ks.delete(k) } else if (N.ks.size < 5) N.ks.add(k); else return toast('São no máximo 5 cursos por duelo.', true); escolhe() }, dTam: n => { N.n = +n; escolhe() },
    dCria: async alvo => { U.sobeBoneco();
      const k = [...N.ks].sort().join('+'), n = N.n; closeSheet()
      try {
        const d = await rpc('duelo_criar', { qual_tema: k, qual_versao: versaoC(k), quantas: n, alvo }); if (avisa(d)) return
        if (top().s === 'pessoa') go('duelos'); if (alvo) { troca(d); go('duelo', { d }) } else if (d.rival) entra(d); else go('sala', { d })
      } catch (e) { fail(e) }
    },
    // Rival do app: cada pergunta dele já nasce com o acerto e o tempo. A força sobe quando você ganha.
    dBot: () => {
      const k = [...N.ks].sort().join('+'), f = cfg.botF ?? .65, sem0 = Math.floor(Math.random() * 2e9); let t = 0; const plano = Array.from({ length: N.n }, () => [t += 5000 + Math.random() * 9000 * (1.5 - f), Math.random() < f])
      const vis = deNome('treino' + sem0); closeSheet(); go('duelo', { d: { id: 'bot' + sem0, bot: plano, tema: k, versao: versaoC(k), semente: sem0, total: N.n, criei: true, aberto: true, rival: { apelido: 'treino', boneco: paraCodigo(vis) }, meu: [null, null], dele: null, fim: false, placar: [0, 0] }, auto: true, ate: Date.now() + 4500 })
    },
    dLink: async () => { U.sobeBoneco(); const k = [...N.ks].sort().join('+'), n = N.n; closeSheet(); try { const d = await rpc('duelo_convidar', { qual_tema: k, qual_versao: versaoC(k), quantas: n }); if (avisa(d)) return; troca(d); go('duelo', { d }); U.cartaz('desafio', d) } catch (e) { fail(e) } },
    dEntra: id => { const x = (salas || []).find(x => x.id === id), f = x ? faltam(x.tema) : []; if (!f.length) return A.dEntraJa(id); sheet(`<h2>Você não faz ${line(nomes(f))}</h2><p>Este duelo tem perguntas ${f.length > 1 ? 'desses cursos' : 'desse curso'}. Dá para jogar mesmo assim, só pode ser mais difícil.</p><button class="cta wide" data-a="dEntraJa" data-v="${id}">Jogar mesmo assim</button><button class="soft wide" data-a="dCurso" data-v="${f[0]}">Conhecer o curso${f.length > 1 ? ` de ${line(T(f[0]).title)}` : ''}</button><button class="ghost" data-a="closeSheet">Cancelar</button>`) },
    dEntraJa: async id => { closeSheet(); try { const d = await rpc('duelo_entrar', { qual: id }); if (avisa(d)) { salas = (salas || []).filter(x => x.id !== id); return draw() } entra(d) } catch (e) { fail(e) } },
    dCurso: k => { closeSheet(); go('course', { id: 'c:' + k }) },
    dSolta: async () => { const v = top(); try { const d = await rpc('duelo_soltar', { qual: v.d.id }); if (!d) { const e = await rpc('duelo_estado', { qual: v.d.id, certas: 0, erradas: 0 }); return e?.rival ? entra(e) : (v.morta = true, draw()) } v.solta = 1; troca(d); back(); go('duelo', { d }); A.dJoga() } catch (e) { fail(e) } },
    dReabre: () => { const d = top().d; N = { ks: new Set(partes(d.tema)), n: d.total }; top().solta = 1; back(); A.dCria('') },
    dDuelo: id => { const d = duelos.find(x => x.id === id); go('duelo', { d }) },
    dJoga: () => {
      const v = top(), d = v.d; if (!pode(d)) return
      comeca(d.id, doDuelo(d.tema, d.semente, d.total, d.criei ? 0 : 1), { d, area: T(partes(d.tema)[0]).area, salva: async s => {
        if (d.bot) { const [c] = feitoBot(d, 1e9); v.d = { ...d, meu: [s.ac, s.ms], dele: [c, Math.round(d.bot.at(-1)[0])], fim: true }; const p = placar(v.d); setCfg({ botF: Math.min(.95, Math.max(.35, (cfg.botF ?? .65) + (p === 'ganhou' ? .06 : p === 'perdeu' ? -.06 : 0))) }); if (p === 'ganhou') { confetti(true); som('fim', 0, .15) } if (top() === v) draw(true); return }
        try { const r = await rpc('duelo_enviar', { qual: d.id, ac: s.ac, tempo: Math.max(s.L.length * 500, s.ms) }); if (r) { v.d = r; troca(r); if (placar(r) === 'ganhou') { confetti(true); som('fim', 0, .15) } } else { const r = await rpc('duelo_estado', { qual: d.id, certas: 0, erradas: 0 }); if (r) { v.d = r; troca(r) } toast('O duelo acabou enquanto você estava fora.', true) } }
        catch (e) { fail(e); poe(s.k, { t0: Date.now() - s.ms, i: s.L.length - 1, ac: s.er.includes(s.L.length - 1) ? s.ac : s.ac - 1, er: s.er.filter(i => i < s.L.length - 1) }) }
        if (top() === v) draw(true)
      } })
    },
    dRevanche: () => { const d = top().d; N = { ks: new Set(partes(d.tema)), n: d.total }; back(); A.dCria(d.rival.apelido) }, dOutro: () => { const d = top().d; N = { ks: new Set(partes(d.tema)), n: d.total, bot: !!d.bot }; back(); escolhe() }, dDesafia: a => { closeSheet(); top().alvo = a; A.dNovo() },
    dFora: async () => { const d = top().d; try { await rpc('duelo_apagar', { qual: d.id }); duelos = (duelos || []).filter(x => x.id !== d.id); back() } catch (e) { fail(e) } },
  })
  void [joined, db]
}
