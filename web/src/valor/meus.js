// O que só este app tem de cada pessoa: puzzles tirados dos erros dela, e a prova de que está errando menos.
import { cfg, setCfg, db } from '../store.js'
import { esc } from '../render.js'
import { Chess } from '../board.js'
import { boneco } from '../elenco.js'
import { TEMAS } from '../puz/banco.js'
import { CATS, SUBS, soma } from './raiox.js'
import * as P from '../pontos.js'

/** Quanto cada tipo de erro rende como puzzle: um golpe que passou vale mais que um lance sem plano. */
const PESO = { perdida: 3, mate: 2, solta: 1.6, tatica: 1.6, final: 1, abertura: .6, plano: .5 }, DIA = 864e5
const u = m => m.from + m.to + (m.promotion || '')

export function meus(U) {
  const { V, A, btnIc, go, draw, top, toast, pl, ic, I } = U
  // ---------- puzzles das suas partidas ----------
  const M = () => ({ v: [], d: '', n: 0, ...cfg.meus }), pid = (p, i) => `m:${p.id}:${i}`, hoje = () => { const m = M(); return m.d === P.dia() ? m.n : 0 }
  /** Os erros que viram puzzle: têm um lance claramente melhor e ainda não foram refeitos. */
  const lista = (f = '') => {
    const [k0, s0] = f.split('|'), ja = new Set(M().v), L = []
    for (const p of db.partidas.values()) if (p.rx?.E && p.lances) for (const [k, i, q, s, , , m] of p.rx.E) {
      if (!m || !PESO[k] || q < (k === 'abertura' || k === 'plano' ? 20 : 12) || k0 && k !== k0 || s0 && s !== s0 || ja.has(pid(p, i))) continue
      L.push({ p, i, k, s, m, n: q * PESO[k] - Math.min(60, (Date.now() - p.t) / DIA / 3) })
    }
    return L.sort((a, b) => b.n - a.n)
  }
  /** Monta o puzzle no mesmo formato do banco: a posição antes do lance do rival, os lances e o tema. */
  const monta = ({ p, i, k, s, m }) => {
    try {
      const L = p.lances.split(' '), c = new Chess(); L.slice(0, Math.max(0, i - 1)).forEach(x => c.move(x)); const f = c.fen(), r = i ? u(c.move(L[i - 1])) : '-', jogou = new Chess(c.fen()).move(L[i]), bom = new Chess(c.fen()).move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); if (u(jogou) === u(bom)) return null
      const z = SUBS[k]?.[s]?.[3], n = `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${jogou.san}`
      return { id: pid(p, i), f, m: `${r} ${m}`, r: U.ratingPz(), t: [z in TEMAS ? z : 'curto'], front: `Contra ${p.rival}. Ache o lance que faltou`, folga: k === 'perdida' || k === 'mate' ? 50 : 80, meu: { id: p.id, i, k, s, jogou: n, rival: p.rival }, viva: !!bom.captured || /[+#]/.test(bom.san) }
    } catch { return null }
  }
  // Entre os 24 mais caros, vêm antes os que têm captura ou xeque: são os que mais parecem puzzle.
  const mem = new Map(), chave = f => `${f}|${P.dia()}|${M().v.at(-1) || ''}|${M().v.length}|${cfg.rx?.t || 0}|${db.partidas.size}`
  const primeiro = f => {
    const c = chave(f); if (mem.has(c)) return mem.get(c); let melhor = null
    for (const x of lista(f).slice(0, 24)) { const p = monta(x); if (!p) continue; const n = x.n + (p.viva ? 30 : 0); if (!melhor || n > melhor.n) melhor = { n, p } }
    if (mem.size > 12) mem.clear(); mem.set(c, melhor?.p || null); return melhor?.p || null
  }
  U.meusN = (k, s) => lista(`${k}|${s}`).length
  U.meuProx = f => primeiro(f)
  U.meuFeito = id => { const m = M(), d = P.dia(); setCfg({ meus: { v: [...m.v.filter(x => x !== id), id].slice(-800), d, n: (m.d === d ? m.n : 0) + 1 } }) }
  /** O de hoje, para o treino do dia. Só o primeiro do dia; no gratuito é o único. */
  U.meuDoDia = () => { if (hoje()) return null; const p = primeiro(''); return p?.viva ? p : null }
  U.meuPode = (f, saindo) => {
    if (!U.premium() && hoje() > 0) { U.podePresente() ? A.gifVer() : U.vende('Seus erros viram treino', 'No gratuito, você refaz um lance das suas partidas por dia. No Premium, todos: os que mais se repetem primeiro.'); return false }
    if (primeiro(f)) return true
    if (saindo) U.back(); toast(U.rx() ? 'Você já refez todos. Partidas novas trazem outros.' : 'Faça o Raio-X para eu achar seus erros.'); return false
  }
  U.meuCard = () => {
    const c = (a, t, s) => `<button class="resume" style="--c:#8FA4FF" data-a="${a}"><i>${ic(I.eye, 22)}</i><span><b>${t}</b><small>${s}</small></span></button>`
    if (!U.rx()) return U.rxPronto() ? c('raioxVai', 'Puzzles das suas partidas', 'Faça o Raio-X e refaça os lances que você errou') : ''
    const n = lista().length; return n ? c('pzMeus', 'Das suas partidas', !U.premium() ? hoje() ? 'O de hoje você já fez. Amanhã tem outro' : 'Um por dia no gratuito' : `${pl(n, 'lance espera', 'lances esperam')} uma segunda chance`) : ''
  }

  // ---------- antes e depois ----------
  // Compara as partidas lidas até o primeiro Raio-X com as que vieram depois.
  const PRECISA = 10
  const dados = () => {
    const G = U.partidas().filter(p => p.rx?.E && p.rx.v === 2), A1 = G.filter(p => p.t <= cfg.adb).slice(0, 50), D = G.filter(p => p.t > cfg.adb).slice(0, 50); if (!cfg.adb || A1.length < 5) return null
    const ra = soma(A1), rd = soma(D), na = A1.length, nd = D.length, med = (L, f) => { const x = L.map(f).filter(v => v != null); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : null }
    const K = Object.keys(CATS).map(k => { const a = (ra[k]?.j || 0) / na, d = nd ? (rd[k]?.j || 0) / nd : 0, m = ((ra[k]?.j || 0) + (rd[k]?.j || 0)) / (na + nd || 1), e = Math.sqrt(m * (1 - m) * (1 / na + 1 / (nd || 1))); return { k, a, d, dif: d - a, z: e ? (d - a) / e : 0 } }).filter(x => x.a > .04 || x.d > .04)
    return { na, nd, K: K.sort((x, y) => x.dif - y.dif), pr: [med(A1, p => p.rx.pr), med(D, p => p.rx.pr)], cv: [med(A1, p => p.rx.cv), med(D, p => p.rx.cv)], falta: Math.max(0, PRECISA - nd) }
  }
  U.antesDados = dados
  const pct = x => Math.round(x * 100), v1 = x => x.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 }), nome = k => CATS[k].t.toLowerCase()
  /** O principal, sem exagero: uma diferença que o acaso explica bem não vira manchete nem ganha cor. */
  const principal = x => { const m = x.K[0], p = x.K.at(-1); return m && m.dif <= -.05 && m.z <= -1.3 ? { bom: 1, x: m } : p && p.dif >= .05 && p.z >= 1.3 ? { bom: 0, x: p } : null }
  U.antesNovo = () => { if (!cfg.adb || cfg.adv === cfg.adb) return false; const x = dados(); return !!x && !x.falta }
  U.antesLinha = b => { if (!cfg.adb) return ''; const x = dados(); if (!x) return ''; const p = !x.falta && principal(x); return b('antesVai', '#C2A0FF', I.curve, 'Antes e depois', x.falta ? `Jogue mais ${pl(x.falta, 'partida', 'partidas')} para comparar` : p ? `${CATS[p.x.k].t}: de ${pct(p.x.a)}% para ${pct(p.x.d)}% das partidas` : 'O que mudou no seu jogo') }
  V.antes = () => {
    const x = dados(), bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Antes e depois</h2></div>`, diz = (h, t) => `<div class="falou">${boneco('capi', { h })}<p>${t}</p></div>`
    if (!x) return `${bar}<main class="form">${diz('pensa', 'Primeiro eu preciso conhecer seu jogo. Faça o Raio-X, e ele vira o seu ponto de partida.')}<button class="cta wide" data-a="raioxVai">Ir para o Raio-X</button></main>`
    if (x.falta) return `${bar}<main class="form">${diz('ok', `Seu ponto de partida está guardado, com ${pl(x.na, 'partida', 'partidas')}. Agora jogue e treine: com ${PRECISA} partidas novas eu mostro o que mudou.`)}<section class="block"><h2>${x.nd} de ${PRECISA} partidas novas</h2><div class="prog big"><i style="width:${x.nd / PRECISA * 100}%"></i></div><p class="tip">Valem as do Chess.com, do Lichess e as jogadas aqui com 8 lances ou mais.</p></section></main>`
    const p = principal(x), livre = U.premium(), L = livre ? x.K : p ? [p.x] : x.K.slice(0, 1), linha = y => `<div class="adL"><h3>${CATS[y.k].t}<em class="${y.z <= -1.3 ? 'sobe' : y.z >= 1.3 ? 'desce1' : ''}">${Math.abs(y.dif) < .05 ? 'igual' : `${y.dif < 0 ? '−' : '+'}${pct(Math.abs(y.dif))} pontos`}</em></h3>${[['Antes', y.a, ''], ['Agora', y.d, 'ja']].map(([t, v, c]) => `<div class="${c}"><span>${t}</span><u><i style="width:${Math.max(2, v * 100)}%"></i></u><b>${pct(v)}%</b></div>`).join('')}</div>`
    const num = (t, [a, d], f, bom) => a == null || d == null ? '' : `<div><b>${f(d)}</b><em class="${Math.abs(d - a) < (bom > 0 ? 3 : .4) ? '' : (d - a) * bom > 0 ? 'sobe' : 'desce1'}">${Math.abs(d - a) < .05 ? '' : `antes ${f(a)}`}</em><span>${t}</span></div>`
    return `${bar}<main class="form">${diz(p?.bom ? 'feliz' : 'pensa', p ? p.bom ? `<b class="manch">Menos ${nome(p.x.k)}.</b><br>Antes, em ${pct(p.x.a)}% das partidas. Agora, em ${pct(p.x.d)}%.` : `<b class="manch">Atenção: ${nome(p.x.k)}.</b><br>Subiu de ${pct(p.x.a)}% para ${pct(p.x.d)}% das partidas. Vale treinar esta semana.` : '<b class="manch">Ainda parecido.</b><br>As diferenças são pequenas, e podem ser só acaso. Continue treinando e volte depois.')}
    <section class="block"><h2>Partidas com cada erro</h2>${L.map(linha).join('')}${livre || x.K.length < 2 ? '' : `<button class="cta wide" data-a="antesTranca">Ver ${pl(x.K.length - 1, 'outra comparação', 'outras comparações')}</button>`}<p class="tip">${pl(x.na, 'partida', 'partidas')} antes e ${x.nd} depois.${x.na < 20 || x.nd < 20 ? ' Com poucas partidas, os números ainda oscilam.' : ''}</p></section>
    ${livre ? `<section class="block"><div class="resN">${num('precisão', x.pr, v => Math.round(v) + '%', 1)}${num('capivaradas por jogo', x.cv, v1, -1)}</div></section>` : ''}
    ${p?.bom ? `<button class="cta wide" data-a="antesManda">${ic(I.share, 20)} Compartilhar</button>` : p ? `<button class="cta wide" data-a="rxLic" data-v="${U.licaoDe(p.x.k)}">Estudar: ${esc(U.nomeLicao(U.licaoDe(p.x.k)))}</button>` : ''}<button class="soft wide" data-a="antesZera">Comparar a partir de hoje</button></main>`
  }
  U.after.antes = () => { const x = dados(); if (x && !x.falta && cfg.adv !== cfg.adb) setCfg({ adv: cfg.adb }) }
  Object.assign(A, {
    antesVai: () => go('antes'), antesTranca: () => U.podePresente() ? A.gifVer() : U.vende('O antes e depois completo', 'No Premium você acompanha todos os tipos de erro, a precisão e as capivaradas, e vê o que o treino mudou no seu jogo.'),
    antesManda: () => { const x = dados(), y = principal(x)?.x; if (!y) return; U.cartaz('semana', { antes: 1, titulo: 'Antes e depois', sub: `Menos ${nome(y.k)}`, barras: [['Antes', pct(y.a)], ['Agora', pct(y.d)]], eixo: '% das partidas', numeros: [[`${pct(y.a)}%`, 'antes'], [`${pct(y.d)}%`, 'agora'], [String(x.nd), 'partidas novas']] }) },
    antesZera: () => U.sheet('<h2>Comparar a partir de hoje?</h2><p>As partidas até agora viram o novo “antes”. A comparação atual sai da tela.</p><button class="cta wide" data-a="antesZeraSim">Usar hoje como ponto de partida</button><button class="ghost" data-a="closeSheet">Cancelar</button>'),
    antesZeraSim: () => { U.closeSheet(); setCfg({ adb: Math.max(cfg.adb, ...U.partidas().filter(p => p.rx?.E).map(p => p.t)) }); draw(); toast('Novo ponto de partida guardado') },
  })
  void top
}
