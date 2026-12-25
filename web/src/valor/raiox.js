// Raio-X: lê as últimas partidas, descobre onde a pessoa mais perde pontos e leva à lição e aos puzzles certos.
import { db, cfg, setCfg, put } from '../store.js'
import { esc } from '../render.js'
import { Board, Chess } from '../board.js'
import { analisa } from '../analise.js'
import { boneco } from '../elenco.js'
import { som } from '../som.js'

const V0 = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }, uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
/** O que dá errado, com a aula e os puzzles que corrigem. */
export const CATS = {
  solta: { t: 'Peças soltas', f: 'Você deixou uma peça para ser capturada de graça ou por outra de menor valor.', d: 'Antes de soltar a peça, veja o que ela deixou de defender e quem ataca a casa nova.', l: ['fund:4:0', 'fund:4:1', 'fund:4:7'], z: 'solta' },
  tatica: { t: 'Táticas do rival', f: 'O rival tinha um golpe em dois ou três lances, e o seu lance permitiu.', d: 'Olhe os xeques e as capturas do rival antes de olhar os seus.', l: ['fund:7:0', 'fund:7:5', 'fund:8:0', 'fund:9:0'], z: 'garfo' },
  perdida: { t: 'Chances que passaram', f: 'Havia um golpe a seu favor, e você jogou outra coisa.', d: 'Em todo lance, confira nesta ordem: xeques, capturas e ameaças.', l: ['fund:4:8', 'fund:7:6', 'fund:16:1'], z: 'curto' },
  mate: { t: 'Mates sofridos', f: 'O seu lance deixou o rival com mate forçado.', d: 'Se há dama e torre rivais perto do seu rei, pare e conte as casas de fuga.', l: ['fund:6:0', 'fund:6:1', 'fund:13:0'], z: 'mate' },
  abertura: { t: 'Erros na abertura', f: 'Você já saiu pior dos primeiros dez lances.', d: 'Centro, peças menores e roque. O resto espera.', l: ['fund:10:0', 'fund:10:1', 'fund:10:3'], z: 'abertura' },
  final: { t: 'Erros no final', f: 'Com poucas peças no tabuleiro, um lance mudou o resultado.', d: 'No final, o rei trabalha. Leve-o para o centro antes de correr com os peões.', l: ['fund:15:0', 'fund:15:2', 'fund:15:3'], z: 'final' },
  plano: { t: 'Lances sem plano', f: 'Não havia golpe nenhum, mas o lance piorou muito a sua posição.', d: 'Sem saber o que fazer? Melhore a sua pior peça.', l: ['fund:12:10', 'fund:12:5', 'fund:13:6'], z: 'quieto' },
  ganha: { t: 'Vitórias que escaparam', f: 'Você chegou a uma posição ganha e não venceu.', d: 'Com vantagem, troque peças e corte o contra-ataque antes de buscar mais.', l: ['fund:16:5', 'fund:15:4', 'fund:15:9'], z: 'final' },
  tempo: { t: 'Relógio', f: 'O seu tempo acabou.', d: 'Gaste tempo só quando a posição muda de rumo e guarde um minuto para o final.', l: ['fund:16:4', 'fund:16:0'], z: 'm1' },
}
/** Quanto material o lado que joga ganha seguindo a linha. */
function ganho(fen, pv, n = 5) { const c = new Chess(fen), eu = c.turn(); let s = 0; for (const u of String(pv || '').split(' ').filter(Boolean).slice(0, n)) { let m; try { m = c.move(uci(u)) } catch { break } const v = V0[m.captured] || 0; s += (m.color === eu ? 1 : -1) * (v + (m.promotion ? V0[m.promotion] - 1 : 0)) } return s }
/** Classifica cada erro grave da pessoa. Devolve [[categoria, lance, quanto caiu]], a precisão e o que houve no jogo. */
export function classifica(p, an) {
  const M = p.lances.split(' '), c = new Chess(), F = [c.fen()]; for (const m of M) { try { c.move(m) } catch { break } F.push(c.fen()) }
  const b = p.eu === 'w', eu = i => b ? an.W[i] : 100 - an.W[i], E = [], mate = i => { const x = String(an.e[i]); return x[0] === 'm' ? (b ? 1 : -1) * +x.slice(1) : 0 }
  for (let i = b ? 0 : 1; i < an.T.length; i += 2) {
    const queda = eu(i) - eu(i + 1); if (queda < 10 || an.T[i] === 'livro') continue
    let k; const r = an.b[i + 1]
    if (mate(i + 1) < 0 && !(mate(i) < 0)) k = 'mate'
    else {
      if (r) { const x = new Chess(F[i + 1]), a = x.get(r.slice(2, 4)), q = x.get(r.slice(0, 2)); if (a && q && V0[a.type] >= 3 && (!x.attackers(r.slice(2, 4), p.eu).length || V0[q.type] < V0[a.type]) && ganho(F[i + 1], an.pv[i + 1], 3) >= 2) k = 'solta' }
      k ||= ganho(F[i + 1], an.pv[i + 1]) >= 2 ? 'tatica' : mate(i) > 0 || ganho(F[i], an.pv[i]) >= 2 ? 'perdida' : i < 20 ? 'abertura' : F[i].split(' ')[0].replace(/[^nbrq]/gi, '').length <= 6 ? 'final' : 'plano'
    }
    E.push([k, i, Math.round(queda)])
  }
  let pico = 0; for (let i = 0; i < an.W.length - 1; i++) pico = Math.max(pico, eu(i))
  return { v: 1, E, pr: b ? an.pw : an.pb, cv: (b ? an.cw : an.cb).capivarada, g: pico >= 85 && p.res < 1 ? 1 : 0, tp: p.fim === 'tempo' && p.res < 1 ? 1 : 0 }
}
/** Soma várias partidas: por categoria, em quantos jogos, quantas vezes, quanto custou e o pior exemplo. */
export function soma(L) {
  const r = {}, x = (k, p, custo, i = -1) => { const o = r[k] ??= { j: 0, n: 0, c: 0, ex: null, m: 0, u: '' }; if (o.u !== p.id) { o.j++; o.u = p.id } o.n++; o.c += custo; if (i >= 0 && custo > o.m) { o.m = custo; o.ex = [p.id, i] } }
  for (const p of L) { for (const [k, i, q] of p.rx.E) x(k, p, q / 100, i); if (p.rx.g) x('ganha', p, (1 - p.res) * .55); if (p.rx.tp) x('tempo', p, (1 - p.res) * .55) }
  return Object.fromEntries(Object.entries(r).map(([k, { u, m, ...o }]) => [k, { ...o, c: +o.c.toFixed(2) }]))
}
export const ordem = r => Object.keys(r || {}).filter(k => CATS[k]).sort((a, b) => r[b].c - r[a].c)

export function raiox(U) {
  const { V, A, after, $, ic, I, btnIc, go, draw, top, toast, fail, pl, sheet } = U, MES = 30 * 864e5
  const elegiveis = () => U.partidas().filter(p => p.lances && p.n >= 16 && (p.eu === 'w' || p.eu === 'b')), quantas = () => U.premium() ? 30 : 10, MIN = 5
  U.rx = () => cfg.rx?.r ? cfg.rx : null
  /** As fraquezas em ordem. Sem Raio-X, nada. */
  U.fraquezas = () => U.rx() ? ordem(cfg.rx.r) : []
  U.rxPronto = () => elegiveis().length >= MIN
  /** A lição da maior fraqueza é aberta também no gratuito: mostrar o problema e trancar a cura seria maldade. */
  U.licaoLivre = lid => { const k = U.fraquezas()[0]; return !!k && 'b:' + CATS[k].l[0] === lid }
  U.licaoDe = k => { const L = CATS[k].l.map(x => 'b:' + x), feita = id => { for (const c of db.courses.values()) for (const u of c.units) for (const l of u.lessons) if (l.id === id) return l.done; return false }; return L.find(x => !feita(x)) || L[0] }
  U.nomeLicao = id => { for (const c of db.courses.values()) for (const u of c.units) for (const l of u.lessons) if (l.id === id) return l.title; return '' }
  const espera = () => { const r = U.rx(); if (!r || U.premium()) return 0; return Math.max(0, Math.ceil((r.t + MES - Date.now()) / 864e5)) }
  const novas = () => { const r = U.rx(); return r ? elegiveis().filter(p => p.t > r.ate).length : 0 }

  let X = null // leitura em andamento
  async function roda() {
    if (X) return; const L = elegiveis().slice(0, quantas()), me = X = { n: L.length, i: 0, f: 0 }; draw(true)
    try {
      for (const p0 of L) {
        const p = db.partidas.get(p0.id); if (!p) continue
        if (p.rx?.v !== 1) { const an = p.an || await analisa(p.lances, { ms: 45, para: () => X !== me, passo: (f, t) => { me.f = f / t; pinta() } }); if (!an) return; put('partidas', { ...db.partidas.get(p.id), rx: classifica(p, an) }) }
        me.i++; me.f = 0; pinta()
      }
      const F = L.map(p => db.partidas.get(p.id)).filter(p => p?.rx), r = soma(F), a = cfg.rx, prs = F.map(p => p.rx.pr).filter(x => x != null)
      const h = [...(a?.h || []), ...(a?.r ? [{ t: a.t, n: a.n, r: Object.fromEntries(Object.entries(a.r).map(([k, o]) => [k, o.j])) }] : [])].slice(-11)
      setCfg({ rx: { t: Date.now(), ate: Math.max(...F.map(p => p.t)), n: F.length, r, h, pr: prs.length ? Math.round(prs.reduce((x, y) => x + y, 0) / prs.length) : null } })
      som('fim'); X = null; if (top().s === 'raiox') draw(true); else toast('Seu Raio-X está pronto')
    } catch (e) { fail(e) } finally { if (X === me) { X = null; if (top().s === 'raiox') draw() } }
  }
  const pinta = () => { const e = $('#rxp'); if (!e || !X) return; const q = (X.i + X.f) / X.n; e.style.width = q * 100 + '%'; $('#rxt').textContent = `Partida ${Math.min(X.n, X.i + 1)} de ${X.n}` }
  const compara = k => { const r = U.rx(), a = r.h?.at(-1); if (!a) return ''; const antes = (a.r[k] || 0) / a.n, ja = (r.r[k]?.j || 0) / r.n, d = Math.round((ja - antes) * 100); return Math.abs(d) < 5 ? 'Igual ao Raio-X anterior.' : d < 0 ? `Melhorou: era ${Math.round(antes * 100)}% das partidas, agora ${Math.round(ja * 100)}%.` : `Aumentou: era ${Math.round(antes * 100)}% das partidas, agora ${Math.round(ja * 100)}%.` }
  const corpo = k => { const o = U.rx().r[k], c = CATS[k], lid = U.licaoDe(k); return `<p>${c.f}</p>${o.ex && db.partidas.has(o.ex[0]) ? `<div class="rxB" data-rx="${esc(o.ex[0])}|${o.ex[1]}"></div><p class="tip" data-rxl></p>` : ''}<p><b>O que fazer:</b> ${c.d}</p>${compara(k) ? `<p class="tip">${compara(k)}</p>` : ''}<button class="cta wide" data-a="rxLic" data-v="${lid}">Estudar: ${esc(U.nomeLicao(lid))}</button><button class="soft wide" data-a="pzTema" data-v="${c.z}">Treinar puzzles deste tipo</button>` }
  /** O que a pessoa já faz bem: categorias que quase não aparecem. */
  const bem = r => [['tempo', 'Você quase não perde no relógio'], ['mate', 'Seu rei quase não leva mate'], ['ganha', 'Quando fica ganho, você ganha'], ['abertura', 'Você sai bem da abertura'], ['solta', 'Você quase não deixa peça solta']].filter(([k]) => (r.r[k]?.j || 0) <= r.n * .1).slice(0, 2).map(x => x[1])

  V.raiox = v => {
    const r = U.rx(), bar = `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Raio-X</h2></div>`, E = elegiveis().length
    if (X) return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: 'pensa' })}<p id="rxt">Partida ${Math.min(X.n, X.i + 1)} de ${X.n}</p></div><section class="block"><div class="prog big"><i id="rxp" style="width:${(X.i + X.f) / X.n * 100}%"></i></div><p class="tip">Leva um ou dois minutos. Pode usar o resto do app enquanto isso.</p></section></main>`
    if (!r || v.refaz) return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: E >= MIN ? 'feliz' : 'pensa' })}<p>Eu leio suas partidas e digo onde você mais perde pontos. Depois, mostro como corrigir.</p></div>${E >= MIN ? `<section class="block"><h2>${pl(Math.min(E, quantas()), 'partida', 'partidas')} para ler</h2><p>São as mais recentes. A leitura é feita no seu aparelho.</p><button class="cta wide" data-a="rxVai">Fazer meu Raio-X</button></section>` : `<section class="block"><h2>Faltam partidas</h2><p>Preciso de pelo menos ${MIN}, e você tem ${E}. Ligue sua conta de lá ou jogue aqui no app.</p><button class="soft wide" data-a="tab" data-v="jogar">Jogar agora</button></section>${U.contasBox()}`}</main>`
    const L = ordem(r.r), K = L[0], livre = U.premium(), B = bem(r), max = r.r[K]?.c || 1
    if (!K) return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: 'feliz' })}<p>Li ${pl(r.n, 'partida', 'partidas')} e não achei nenhum erro grave. Raro e bonito.</p></div>${refaz()}</main>`
    return `${bar}<main class="form"><div class="falou">${boneco('capi', { h: 'pensa' })}<p>Em ${r.n} partidas, isto aconteceu em <b>${r.r[K].j}</b>. É onde você mais perde pontos.</p></div>
    <section class="block rx1"><h2>${CATS[K].t}</h2>${corpo(K)}</section>
    ${L.length > 1 ? `<section class="block"><h2>${livre ? 'O resto do relatório' : 'O que mais eu achei'}</h2>${L.slice(1, 6).map((k, i) => livre ? `<details class="rxD" ${v.ab === k ? 'open' : ''} data-k="${k}"><summary><span>${CATS[k].t}<small>${r.r[k].j} de ${r.n} partidas</small></span><u><i style="width:${Math.max(6, r.r[k].c / max * 100)}%"></i></u></summary><div class="rxC">${corpo(k)}</div></details>` : `<button class="rxT" data-a="rxTranca"><span>${ic(I.cadeado, 18)} ${i + 2}ª fraqueza<small>${r.r[k].j} de ${r.n} partidas</small></span><u><i style="width:${Math.max(6, r.r[k].c / max * 100)}%"></i></u></button>`).join('')}${livre ? '' : '<button class="cta wide" data-a="rxTranca">Ver o relatório completo</button>'}</section>` : ''}
    ${B.length || r.pr != null ? `<section class="block"><h2>O que já vai bem</h2>${B.map(t => `<p class="rxOk">${ic(I.check, 20)} ${t}</p>`).join('')}${r.pr != null ? `<p class="tip">Precisão média nestas partidas: ${r.pr}%.</p>` : ''}</section>` : ''}
    ${cfg.meta ? '' : `<button class="resume" style="--c:#62D292" data-a="metaVai"><i>${ic(I.path, 22)}</i><span><b>Transformar isto em um plano</b><small>Escolha um rating e uma data</small></span></button>`}${refaz()}</main>`
  }
  const refaz = () => { const n = novas(), f = espera(); return `<p class="tip">Feito em ${new Date(U.rx().t).toLocaleDateString('pt-BR')}. ${f ? `No gratuito, dá para refazer em ${pl(f, 'dia', 'dias')}.` : n ? `${pl(n, 'partida nova', 'partidas novas')} desde então.` : 'Jogue mais algumas antes de refazer.'}</p>${f || !n ? '' : '<button class="soft wide" data-a="rxVai">Refazer o Raio-X</button>'}` }
  const exemplos = () => document.querySelectorAll('[data-rx]').forEach(e => {
    if (e.classList.contains('board') || e.closest('details:not([open])')) return
    const [id, i] = e.dataset.rx.split('|'), p = db.partidas.get(id); if (!p) return; const M = p.lances.split(' '), c = new Chess(); M.slice(0, +i).forEach(m => c.move(m)); const fen = c.fen(), m = c.move(M[+i])
    new Board(e, { fen, flip: p.eu === 'b', active: false, setas: [[m.from, m.to, 'no']] }); const t = e.parentElement.querySelector('[data-rxl]'); t.textContent = `Contra ${p.rival}, você jogou ${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${m.san}. Foi o seu erro mais caro deste tipo.`
  })
  after.raiox = v => { exemplos(); document.querySelectorAll('.rxD').forEach(d => d.addEventListener('toggle', () => { if (d.open) { v.ab = d.dataset.k; exemplos() } })) }
  Object.assign(A, {
    raioxVai: () => go('raiox'), rxVai: () => { if (espera()) return U.vende('Raio-X todo mês', `No gratuito, o Raio-X sai uma vez a cada 30 dias. No Premium, você refaz quando quiser e compara com o anterior.`); top().refaz = 0; roda() },
    rxTranca: () => U.vende('O relatório completo', `Achei mais ${pl(Math.min(5, U.fraquezas().length - 1), 'ponto fraco', 'pontos fracos')} nas suas partidas. No Premium, cada um vem com um exemplo seu, a lição e os puzzles, e o relatório compara mês a mês.`),
    rxLic: lid => U.aula(lid),
  })
  /** Convite para o Premium ligado ao que a pessoa acabou de ver. */
  U.vende = (t, p, quem = 'capi') => sheet(`<div class="ganhou"><span class="quemb grande">${boneco(quem, { h: 'feliz' })}</span><h2>${t}</h2><p>${p}</p></div><button class="cta wide" data-a="premium">Ver o Premium</button><button class="ghost" data-a="closeSheet">Agora não</button>`)
  void toast
}
