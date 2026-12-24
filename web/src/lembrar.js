// Lembretes: a tela monta o plano dos próximos dias e o Android só mostra na hora marcada.
import { N, db, cfg, setCfg, shown, myCourses } from './store.js'
import * as S from './sched.js'
import * as P from './pontos.js'
import { esc, text } from './render.js'

/** {n} cartões, {q} "1 cartão" ou "12 cartões", {nome}, {s} dias de sequência, {curso} */
export const FRASES = {
  dia: [
    ['Seus {q} chegaram', 'Eles não mordem. Alguns até são simpáticos.'], ['{q} pedem sua atenção', 'Cinco minutos agora valem uma capivarada a menos depois.'], ['Psiu, {nome}', '{q} para hoje. Dá para matar na fila do pão.'],
    ['Seu cérebro ligou', 'Ele quer rever {q} antes que apague tudo.'], ['Hora da revisão', 'É mais rápido que escolher o que assistir.'], ['O esquecimento está ganhando de 1 a 0', 'Vire o jogo com {q}.'],
    ['Revisar hoje ou reaprender depois?', 'Uma das opções leva cinco minutos.'], ['{q} no forno', 'Estão no ponto. Se passar da hora, queimam.'], ['Pausa para um vídeo de gato?', 'Justo. Mas antes, {q}.'],
    ['Você de amanhã mandou um recado', '"Obrigado por ter revisado ontem." Faça valer: são {q}.'], ['A curva do esquecimento não tira folga', 'Você pode tirar, depois de {q}.'], ['Missão do dia: {q}', 'Esta mensagem não vai se autodestruir. Os cartões, da sua memória, vão.'],
    ['Café, água e {q}', 'A ordem é por sua conta.'], ['Notificação útil do dia', 'Raridade, né? {q} esperam por você.'], ['Seu próximo adversário não descansou', 'Mas você só precisa de {q}.'], ['{nome}, cinco minutinhos?', 'É tudo o que {q} pedem.'],
  ],
  xadrez: [['O tabuleiro está montado', 'As peças já estão se encarando. São {q}.'], ['Seu cavalo está preso na estrebaria', 'Solte-o em um L: {q} para hoje.'], ['A engine perguntou por você', 'Ela disse que não sente nada. Suspeito.'], ['Seu adversário acabou de fazer uma capivarada', 'Pena que você não estava lá. {q} para hoje.'], ['Aquela linha da abertura está escapando', 'Passe por ela antes da próxima partida. São {q}.'], ['O rei ainda não rocou', 'Venha pôr a casa em ordem: {q}.']],
  livre: [['Saiu o problema do dia', 'É um só. Alguém já deve estar tentando.'], ['Um problema, uma chance', 'O problema do dia está no ar.'], ['Agenda limpa, mente afiada', 'Nada vencido hoje. Que tal uma lição nova?'], ['Hoje não tem revisão', 'Tem missão do dia, que vale 30 pontos cada.'], ['Tudo em dia, {nome}', 'Uma lição de {curso} cai bem agora.']],
  risco: [['Sua sequência de {s} dias está por um fio', 'Uma resposta já salva. Uma só.'], ['{s} dias seguidos. Vai deixar para lá?', 'Ainda dá tempo. A chama aceita até uma questão.'], ['Alerta de chama baixa', 'São {s} dias. Traga lenha: qualquer resposta serve.'], ['Últimas horas do dia', 'Sua sequência de {s} dias manda um abraço nervoso.']],
  dois: [['Ontem passou batido', 'Acontece. Hoje são {q}, e começar pelo mais fácil vale.'], ['Seus cartões perguntaram de você', 'Dissemos que você volta hoje. São {q}.']],
  tres: [['Três dias sem você', 'Os cartões começaram a conversar entre si. Está ficando estranho.'], ['Está tudo bem por aí?', 'Por aqui, {q} e muita saudade.']],
  cinco: [['Os cartões fizeram uma reunião', 'A pauta era você. Volte com cinco respostas e fica tudo certo.'], ['Procura-se {nome}', 'Visto pela última vez estudando muito bem.']],
  semana: [['Uma semana!', 'A memória já esqueceu parte, mas reaprender é bem mais rápido. Comece com cinco cartões.'], ['O app juntou poeira', 'Sopre e responda cinco perguntas. Só cinco.']],
  quinze: [['Duas semanas depois', 'Sem bronca. Tem uma lição curtinha esperando e o resto a gente recupera aos poucos.'], ['Recomeçar conta mais que nunca parar', 'Que tal um cartão? Um mesmo.']],
  mes: [['Faz um mês', 'Este é o último lembrete, prometo. Quando quiser voltar, está tudo do jeito que você deixou.']],
}
const TEMA = [[/xadrez/i, 'xadrez']]
const conf = () => ({ on: false, hora: 19, risco: true, ...cfg.lembrete })
const has = () => typeof N.lembretes === 'function'

/** Quantos cartões esperam em um momento futuro, se nada for estudado até lá. */
function espera(ate) { let n = 0, novos = 0; for (const c of db.cards.values()) { if (c.hold || !shown(db.decks.get(c.deckId))) continue; if (c.fsrs.state === 0) novos++; else if (+new Date(c.fsrs.due) <= ate) n++ } return n + Math.min(novos, cfg.newTotal ?? 20) }
export function plano(now = Date.now()) {
  const L = [], c = conf(); if (!c.on) return L
  const nome = String(cfg.profile?.name || '').split(' ')[0], seq = P.sequencia(), cursos = myCourses(), curso = cursos.find(x => x.id === cfg.lastCourse) || cursos[0]
  if (!cursos.length && ![...db.decks.values()].some(shown)) return L
  const d0 = Math.floor((now - S.dayStart(now)) / 864e5), at = (i, h) => { const d = new Date(S.dayStart(now)); d.setDate(d.getDate() + i + d0); d.setHours(h, 0, 0, 0); return +d }
  const temas = TEMA.filter(([r]) => cursos.some(x => r.test(x.title + ' ' + (x.area || '')))).map(t => t[1])
  const semNome = f => !nome && f.join().includes('{nome}'), usadas = new Set()
  const diz = (k, t, extra = {}) => {
    const n = espera(t), base = k === 'dia' && !n ? 'livre' : k, dd = Math.floor(t / 864e5), pool = (base === 'dia' && temas.length && dd % 3 === 0 ? FRASES[temas[dd % temas.length]] : FRASES[base]).filter(f => !semNome(f) && (curso || !f.join().includes('{curso}')) && (n || !f.join().includes('{q}')))
    let f = pool[dd % pool.length]; for (let i = 0; usadas.has(f) && i < pool.length; i++) f = pool[(dd + i) % pool.length]; if (!f) return; usadas.add(f)
    const v = { q: n === 1 ? '1 cartão' : `${n > 99 ? 'mais de 99' : n} cartões`, nome, s: seq.now, curso: curso ? text(curso.title) : '', ...extra }, g = s => s.replace(/\{(\w+)\}/g, (_, x) => v[x])
    L.push({ t, titulo: g(f[0]).replace(/^./, x => x.toUpperCase()), texto: g(f[1]), tipo: k })
  }
  const push = (i, k) => { const t = at(i, c.hora); if (t > now + 6e4) diz(k, t) }
  if (!seq.hoje) { push(0, 'dia'); if (c.risco && seq.now > 1 && c.hora < 21) { const t = at(0, 21) + 30 * 6e4; if (t > now + 6e4) diz('risco', t) } }
  // A partir daqui, supondo que a pessoa não volte. Cada dia de estudo refaz o plano.
  const b = seq.hoje ? 0 : -1; push(1, 'dia'); if (seq.hoje && c.risco && seq.now > 1 && c.hora < 21) diz('risco', at(1, 21) + 30 * 6e4)
  for (const [i, k] of [[2, 'dois'], [3, 'tres'], [5, 'cinco'], [7, 'semana'], [15, 'quinze'], [30, 'mes']]) if (i + b > 1) push(i + b, k)
  return L.sort((x, y) => x.t - y.t)
}

export function lembrar(U) {
  const { A, V, draw, toast, sheet, closeSheet, seg, start, top } = U
  let tm = 0
  U.replan = () => { if (!has()) return; clearTimeout(tm); tm = setTimeout(() => { try { N.lembretes(JSON.stringify(plano())) } catch (e) { console.warn(e) } }, 400) }
  const set = o => { setCfg({ lembrete: { ...conf(), ...o } }); U.replan() }
  U.lembreteBox = () => { const c = conf(), st = has() ? N.avisoEstado() : 'nao'; return `<section class="block" id="lemb"><h2>Lembretes</h2>${!has() ? '<p class="tip">Disponíveis no app instalado no celular.</p>' : `<label class="chk"><input type="checkbox" data-l="on" ${c.on && st === 'sim' ? 'checked' : ''}> Avisar quando for hora de revisar</label>${c.on && st !== 'sim' ? '<p class="tip">As notificações do Capivarada estão bloqueadas no Android.</p><button class="soft" data-a="lembAjustes">Abrir ajustes do Android</button>' : ''}${c.on && st === 'sim' ? `<label class="fld"><span>Horário</span><select data-l="hora">${Array.from({ length: 17 }, (_, i) => i + 6).map(h => `<option value="${h}" ${h === c.hora ? 'selected' : ''}>${h}h</option>`).join('')}</select></label><label class="chk"><input type="checkbox" data-l="risco" ${c.risco ? 'checked' : ''}> Avisar às 21h30 se a sequência estiver em risco</label><button class="soft" data-a="lembTeste">Mandar um de teste</button><p class="tip">Se você sumir, os avisos vão ficando mais raros e param depois de um mês.</p>` : ''}`}</section>` }
  const liga = () => { set({ on: true }); if (N.avisoEstado() !== 'sim') N.avisoPedir(); else pronto(true) }
  U.temLembrete = has; U.ligaLembrete = hora => { setCfg({ convidado: true }); set({ on: true, hora }); if (N.avisoEstado() !== 'sim') N.avisoPedir() }
  const pronto = ok => { closeSheet(); if (ok) { U.replan(); toast(`Combinado. Aviso você às ${conf().hora}h`) } else toast('Sem a permissão, os lembretes não aparecem.', true); if (top().s === 'set') draw() }
  window.__aviso = pronto
  /** Um convite só, depois da primeira conquista. */
  U.convite = () => { if (!has() || cfg.lembrete || cfg.convidado) return; const v = top(), tenta = () => { if (top() !== v || !document.querySelector('.end') || cfg.convidado) return; if (document.querySelector('.sheet')) return setTimeout(tenta, 900); setCfg({ convidado: true }); sheet(`<h2>Quer que eu te lembre?</h2><p>A repetição espaçada só funciona se você voltar no dia certo. Mando um aviso curto quando houver revisão, e você escolhe o horário.</p><label class="fld"><span>Horário</span><select id="lhora">${[7, 9, 12, 15, 18, 19, 20, 21].map(h => `<option value="${h}" ${h === 19 ? 'selected' : ''}>${h}h</option>`).join('')}</select></label><button class="cta wide" data-a="lembSim">Pode avisar</button><button class="ghost" data-a="lembNao">Agora não</button>`) }; setTimeout(tenta, 1600) }
  Object.assign(A, {
    lembSim: () => { setCfg({ lembrete: { ...conf(), hora: +document.querySelector('#lhora').value } }); liga() }, lembNao: () => { setCfg({ lembrete: { ...conf(), on: false } }); closeSheet() },
    lembTeste: () => { const f = FRASES.dia[Math.floor(Math.random() * FRASES.dia.length)], g = s => s.replace('{q}', '12 cartões').replace('{nome}', cfg.profile?.name?.split(' ')[0] || 'você'); N.avisoTeste(g(f[0]), g(f[1])) }, lembAjustes: () => N.avisoAjustes(),
  })
  document.addEventListener('change', e => { const k = e.target.dataset?.l; if (!k) return; if (k === 'on') { if (e.target.checked) liga(); else { set({ on: false }); draw() } } else set({ [k]: k === 'hora' ? +e.target.value : e.target.checked }) })
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(tm); if (has()) try { N.lembretes(JSON.stringify(plano())) } catch {} } })
  window.__abrir = q => { if (q !== 'estudar' || top().s !== 'home') return; const t = S.today(null, true), ids = Object.keys(t).filter(d => t[d].n); if (ids.length) start(ids) }
  void V; void esc; void seg
}
