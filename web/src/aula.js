// Ensinar antes de perguntar: ficha do cartão novo, teoria a um toque e a apostila do curso.
import { db, cfg, setCfg, put, joined } from './store.js'
import { quadro, montaQuadro, temQuadro, tocaCasas, comSetas } from './quadro.js'
import { esc, rich, line, text, cloze } from './render.js'
import { BODIES } from './content.js'
import { lineText, Board } from './board.js'

export function aula(U) {
  const { V, A, FLOOD, $, ic, I, btnIc, go, back, top, draw, sheet, closeSheet, COLORS } = U
  const corpo = lid => db.lessons.get(lid)?.body || BODIES.get(lid)
  const achar = lid => { for (const c of db.courses.values()) for (const u of c.units) for (const l of u.lessons) if (l.id === lid) return { c, u, l } }
  U.temTeoria = lid => !!lid && !!corpo(lid)?.sections?.length
  /** Toda a teoria de uma lição em texto corrido. */
  U.quemJoga = fen => `<p class="vezT">Vez das ${fen.split(' ')[1] === 'b' ? 'pretas' : 'brancas'}</p>`
  const teoria = (lid, so) => corpo(lid).sections.map((s, i) => so && !so.includes(i) ? '' : `<section><h3>${line(s.title)}</h3>${s.diagram ? `<div class="demo" data-dia="${i}"></div>${s.semVez ? '' : U.quemJoga(s.diagram)}` : ''}<div class="body">${rich(s.text)}</div>${s.demo ? `<div class="demo" data-demo="${i}"></div><ol class="lances">${s.demo.moves.map((m, j) => `<li><b>${esc(lineText(s.demo.fen, s.demo.moves.slice(0, j + 1).join(' ').split(' ')).split(/(?=\d+\.)/).slice(-Math.max(1, Math.ceil(m.split(' ').length / 2))).join(''))}</b><span>${rich(s.demo.steps[j])}</span></li>`).join('')}</ol>` : ''}${s.cartas || s.falas ? `<div data-voz="${i}"></div>` : ''}</section>`).join('') + ((!so || so.includes('ex')) && corpo(lid).example?.steps && !corpo(lid).example.moves ? `<section><h3>${line(corpo(lid).example.title)}</h3><div class="body">${rich(corpo(lid).example.ask)}</div><ol class="steps">${corpo(lid).example.steps.map((t, i) => `<li><i>${i + 1}</i><div>${rich(t)}</div></li>`).join('')}</ol></section>` : '')
  const montar = (root, lid) => { const S = corpo(lid).sections; root.querySelectorAll('[data-dia]').forEach(e => tocaCasas(e.parentElement.querySelector('.body'), comSetas(new Board(e, { fen: S[e.dataset.dia].diagram, active: false }), S[e.dataset.dia]))); root.querySelectorAll('[data-demo]').forEach(e => { const d = S[e.dataset.demo].demo; const b = new Board(e, { fen: d.fen, flip: d.flip, active: false }); d.moves.join(' ').split(' ').forEach(m => b.play(m)) }) }

  const raizes = t => new Set((text(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z]{4,}|\d+/g) || []).map(w => w.slice(0, 6)))
  /** As partes da aula que respondem a esta pergunta: a mais parecida e, se empatar por pouco, a segunda. */
  U.partes = (lid, q) => {
    const b = corpo(lid), S = b.sections
    const tab = ['endgame', 'chess'].includes(q.type), L = S.map((s, i) => [i, raizes([s.title, s.title, s.text, s.demo?.steps.join(' ')].join(' '))]); if (b.example?.steps && !b.example.moves) L.push(['ex', raizes([b.example.title, b.example.ask, b.example.steps.join(' ')].join(' '))])
    if (tab) { const d = S.findIndex(s => s.demo), t = S.findIndex(s => s.diagram); return [...new Set([t, d].filter(i => i >= 0))] }
    const df = {}; for (const [, r] of L) for (const w of r) df[w] = (df[w] || 0) + 1
    const certa = raizes(q.options ? q.options[q.correct] : q.type === 'cloze' ? '' : q.back), frente = raizes(q.front.replace(/\{\{c\d+::(.*?)\}\}/g, '$1')), porque = raizes(q.options ? q.back : '')
    const N = L.map(([i, r]) => { let n = 0; for (const w of certa) if (r.has(w)) n += 3 / df[w]; for (const w of frente) if (r.has(w)) n += 1.6 / df[w]; for (const w of porque) if (r.has(w)) n += 1 / df[w]; return [n, i] }).sort((a, b) => b[0] - a[0])
    if (!N.length || N[0][0] < .5) return null
    const k = [N[0][1]]; if (N[1] && N[1][0] > N[0][0] * .75) k.push(N[1][1]); return k.sort((a, b) => a === 'ex' ? 1 : b === 'ex' ? -1 : a - b)
  }

  /** Ficha de estudo: o cartão com a resposta à mostra. */
  U.ficha = c => {
    const certa = c.type === 'choice' ? c.options?.[c.correct] : c.type === 'cloze' ? '' : c.back, resto = c.type === 'choice' || c.type === 'cloze' ? c.back : TIPO.has(c.type) ? '' : ''
    return `<div class="ficha"><div class="q">${c.type === 'cloze' ? cloze(c.front, c.ord, true) : rich(c.front)}</div>${TIPO.has(c.type) ? '' : quadro(c)}${certa ? `<div class="certa"><b>Resposta</b><div class="body">${rich(certa)}</div></div>` : ''}${resto && text(resto) !== text(certa || '') ? `<div class="body">${rich(resto)}</div>` : ''}</div>`
  }
  const TIPO = new Set(['estrela', 'lance', 'casa', 'cego', 'lcego'])
  U.fichaPronta = c => { if (temQuadro(c)) tocaCasas($('.face'), montaQuadro(c, true)) }

  /** Leva à lição, ou pergunta antes quando a pessoa tenta pular a aula. */
  U.aula = lid => { const a = achar(lid); if (!a) return; if (!joined(a.c)) return go('course', { id: a.c.id }); while (['deck', 'review', 'lista'].includes(top().s)) back(); go('course', { id: a.c.id }); A.lesson(lid) }
  U.antes = (lid, mesmo, titulo) => {
    const a = achar(lid); if (!a || a.l.done || !U.temTeoria(lid) || cfg.livre?.includes(lid)) return true
    U.pular = () => { setCfg({ livre: [...(cfg.livre || []), lid].slice(-400) }); mesmo() }
    sheet(`<h2>${titulo || 'Primeiro a aula'}</h2><p>Você ainda não estudou <b>${line(a.l.title)}</b>. A lição explica tudo o que é perguntado aqui.</p><button class="cta wide" data-a="aulaDe" data-v="${esc(lid)}">Estudar a lição</button><button class="soft" data-a="teoria" data-v="${esc(lid)}">Ler só a teoria</button><button class="ghost" data-a="pularAula">Já sei. Quero ser testado</button>`); return false
  }
  // ---------- apostila ----------
  FLOOD.apostila = v => COLORS[db.courses.get(v.id).color] || COLORS[4]
  V.apostila = v => {
    const c = db.courses.get(v.id)
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Teoria</h2></div><section class="paper apostila"><h1>${line(c.title)}</h1><p class="tip">Tudo o que o curso ensina, para ler antes ou consultar depois.</p>${c.units.map((u, i) => `<h2>${i + 1}. ${line(u.title)}</h2>${u.lessons.filter(l => U.temTeoria(l.id)).map(l => `<div class="capit ${v.aberta === l.id ? 'on' : ''}"><button data-a="capitulo" data-v="${esc(l.id)}" aria-expanded="${v.aberta === l.id}"><span>${line(l.title)}</span>${ic('<path d="M9 6l6 6-6 6"/>', 20)}</button>${v.aberta === l.id ? `<div class="teoria" id="teo">${U.profDe(l.id)}${teoria(l.id)}<button class="cta" data-a="lesson" data-v="${esc(l.id)}">${l.done ? 'Refazer a lição' : 'Praticar esta lição'}</button></div>` : ''}</div>`).join('')}`).join('')}</section>`
  }
  U.after.apostila = v => { if (v.aberta && $('#teo')) montar($('#teo'), v.aberta) }
  Object.assign(A, {
    teoria: lid => { const a = achar(lid); sheet(`<h2>${a ? line(a.l.title) : 'Teoria'}</h2><div class="teoria scroll">${U.profDe(lid)}${teoria(lid)}</div><button class="cta wide" data-a="closeSheet">Voltar</button>`); montar(document.querySelector('.sheet .teoria'), lid) },
    revTeoria: lid => { const q = U.perguntaAtual?.() || U.cartaoAtual?.(), so = q?.front && U.partes(lid, q); if (!so?.length) return A.teoria(lid); sheet(`<h2>Sobre esta pergunta</h2><div class="teoria scroll">${U.profDe(lid)}${teoria(lid, so)}</div><button class="cta wide" data-a="closeSheet">Voltar à pergunta</button><button class="ghost" data-a="teoria" data-v="${esc(lid)}">Ver a aula inteira</button>`); montar(document.querySelector('.sheet .teoria'), lid) },
    aulaDe: lid => { closeSheet(); U.aula(lid) }, pularAula: () => { closeSheet(); U.pular?.() },
    apostila: id => go('apostila', { id }), capitulo: l => { const v = top(); v.aberta = v.aberta === l ? null : l; draw(); if (v.aberta) document.querySelector('.capit.on')?.scrollIntoView({ block: 'start' }) },
    apresenta: v => { setCfg({ apresenta: v === 'sim' }); draw() },
  })
  void put
}
