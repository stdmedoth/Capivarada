// Primeira abertura: conhece quem joga e termina com o treino montado e a primeira tarefa.
import { cfg, setCfg, db, joined } from './store.js'
import { esc } from './render.js'
import { art } from './art.js'
import { boneco } from './elenco.js'
import { ab } from './aber/catalogo.js'

const NIVEIS = [['Estou começando', 'Ainda aprendendo as regras'], ['Jogo de vez em quando', 'Rating até 1000'], ['Jogo com frequência', 'Rating de 1000 a 1500'], ['Jogo sério', 'Rating acima de 1500']]
const ALVOS = { subir: ['Subir de rating', 'Errar menos e ganhar mais'], aber: ['Dominar aberturas', 'Sair bem de todo começo'], base: ['Aprender do zero', 'Regras, táticas e primeiros mates'], jogo: ['Me divertir', 'Robôs, puzzles e duelos'] }
const ESTILO = { ataque: ['Atacar', 'Linhas abertas e tática'], solido: ['Jogar sólido', 'Pouco risco, bons planos'], facil: ['Pouca teoria', 'Um esquema para tudo'] }
/** Aberturas sugeridas por estilo e nível: uma de brancas, uma contra e4 e uma contra d4. */
const SUG = { ataque: [['italiana', 'italianap', 'gdrp'], ['gviena', 'escandinava', 'benko'], ['smithmorra', 'dragaoacel', 'indiareip'], ['sicaberta', 'najdorf', 'indiareip']], solido: [['italiana', 'carokann', 'gdrp'], ['doiscav', 'carokann', 'eslava'], ['gdrtroc', 'carop', 'eslava'], ['catala', 'berlim', 'nimzo']], facil: [['londres', 'escandinava', 'gdrp'], ['londres', 'carokann', 'velhaindia'], ['londres', 'francesa', 'eslava'], ['londres', 'rubinstein', 'bogo']] }
const TEMPOS = [[5, '5 minutos', 'Leve', 10, 6], [10, '10 minutos', 'Bom para começar', 20, 10], [20, '20 minutos', 'Firme', 40, 15], [40, '40 minutos', 'Intenso', 60, 25]], HORAS = [[8, 'De manhã'], [12, 'No almoço'], [18, 'No fim da tarde'], [21, 'À noite'], [0, 'Sem lembrete']]

/** O que o passo da aparência muda. */
const VIS = ['duelista', 'cen', 'tom', 'tabu']
export function comeco(U) {
  const { V, A, after, btnIc, go, draw, top, tab, toast } = U
  let F
  const novo = () => ({ nome: cfg.profile?.name || '', nivel: cfg.alvo?.nivel ?? null, alvo: cfg.alvo?.alvo || '', estilo: cfg.alvo?.estilo || '', min: cfg.alvo?.min || 0, hora: null, fora: new Set() })
  const passos = () => ['oi', 'nome', 'visual', 'nivel', 'alvo', 'estilo', 'contas', ...(U.rxPronto() ? ['raiox'] : []), 'tempo', ...(U.temLembrete?.() ? ['hora'] : []), 'plano']
  const op = (a, v, t, s, on) => `<button class="opc" data-a="${a}" data-v="${v}" aria-pressed="${!!on}"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`, fala = (t, h = 'ok') => `<div class="falaC"><span class="quemb">${boneco('capi', { h })}</span><h1>${t}</h1></div>`
  const sug = () => SUG[F.estilo || 'solido'][F.nivel ?? 1].map(ab).filter(Boolean)
  V.comeco = v => {
    F ??= novo(); const L = passos(), i = L.indexOf(v.p), n = esc(F.nome), bar = i ? `<div class="bar">${btnIc('back', 'back', 'Voltar')}<div class="prog"><i style="width:${i / (L.length - 1) * 100}%"></i></div></div>` : ''
    const pe = (t, ok = true, extra = '') => `<div class="dock flat"><button class="cta wide" data-a="obVai" ${ok ? '' : 'disabled'}>${t}</button>${extra}</div>`, tela = (h, b, p) => `${bar}<main class="form ob">${h}${b}</main>${p}`
    if (v.p === 'oi') return `<main class="form ob oi"><div class="falaC alto"><span class="quemb grande">${boneco('capi', { h: 'feliz' })}</span><h1>Oi, eu sou a Capi</h1><p>Todo mundo faz capivarada no xadrez. Aqui, cada uma vira aula.</p></div><ul class="trio"><li style="--c:#FFC445">${art('cavalo')}<span><b>Aberturas que você joga</b><small>Com o motivo de cada lance.</small></span></li><li style="--c:#62D292">${art('alvo')}<span><b>Puzzles no seu nível</b><small>E os que você errar voltam.</small></span></li><li style="--c:#8FA4FF"><svg class="art" viewBox="0 0 40 40" aria-hidden="true"><use href="#wk"/></svg><span><b>Robôs que jogam como gente</b><small>E análise das suas partidas.</small></span></li></ul></main>${pe('Começar', true, `<button class="ghost" data-a="${U.cloudOn() ? 'obConta' : 'obPula'}">${U.cloudOn() ? 'Já tenho conta' : 'Pular e ver o app'}</button>`)}`
    if (v.p === 'nome') return tela(fala('Como posso te chamar?'), `<label class="fld"><span>Seu nome</span><input id="obnome" maxlength="40" autocomplete="given-name" value="${n}"></label>`, pe('Continuar', true, '<button class="ghost" data-a="obPula">Pular e ver o app</button>'))
    if (v.p === 'visual') { F.vis0 ??= Object.fromEntries(VIS.map(k => [k, cfg[k]])); return tela(fala('Deixe do seu jeito', 'feliz'), `<section class="block visOb">${U.visualBox(['duelista', 'tabuleiro', 'cenario', 'cor'])}</section>`, pe('Continuar', true, '<button class="ghost" data-a="obPadrao">Pular e usar o padrão</button>')) }
    if (v.p === 'nivel') return tela(fala('Como está seu xadrez?', 'pensa'), `<div class="opcs">${NIVEIS.map(([t, s], k) => op('obNivel', k, t, s, F.nivel === k)).join('')}</div><p class="tip">Rating é a sua pontuação no Chess.com ou no Lichess. Não sabe a sua? Escolha pelo quanto você joga.</p>`, pe('Continuar', F.nivel != null))
    if (v.p === 'alvo') return tela(fala(n ? `O que você quer, ${n}?` : 'O que você quer?'), `<div class="opcs">${Object.entries(ALVOS).map(([k, [t, s]]) => op('obAlvo', k, t, s, F.alvo === k)).join('')}</div>`, pe('Continuar', F.alvo))
    if (v.p === 'estilo') return tela(fala('Que jogo combina com você?', 'pensa'), `<div class="opcs">${Object.entries(ESTILO).map(([k, [t, s]]) => op('obEstilo', k, t, s, F.estilo === k)).join('')}</div>`, pe('Continuar', F.estilo))
    if (v.p === 'contas') return tela(fala('Você joga em algum site?', 'feliz'), `<p class="sub">Com suas partidas, eu descubro o que você joga e onde erra. Dá para ligar os dois, ou nenhum.</p>${U.contasBox()}`, pe(U.importando() ? 'Buscando suas partidas…' : U.rxPronto() ? 'Ver onde eu erro' : 'Continuar', !U.importando()))
    if (v.p === 'raiox') return tela(fala(U.rxLendo() ? 'Deixa eu olhar suas partidas' : 'É aqui que você perde pontos', U.rxLendo() ? 'pensa' : 'ok'), U.rxComeco(), pe(U.rxLendo() ? 'Seguir enquanto eu leio' : 'Continuar'))
    if (v.p === 'tempo') return tela(fala('Quanto tempo por dia?'), `<p class="sub">Pouco todo dia funciona melhor que muito de vez em quando.</p><div class="opcs">${TEMPOS.map(([m, t, s]) => op('obMin', m, t, s, F.min === m)).join('')}</div>`, pe('Continuar', F.min))
    if (v.p === 'hora') return tela(fala('Quando eu te chamo?', 'feliz'), `<p class="sub">Um aviso por dia, só se houver treino.</p><div class="opcs">${HORAS.map(([h, t]) => op('obHora', h, t, h ? `Às ${h}h` : '', F.hora === h)).join('')}</div>`, pe('Continuar', F.hora != null))
    const m = TEMPOS.find(t => t[0] === F.min) || TEMPOS[1]
    return tela(fala(n ? `Seu treino está pronto, ${n}` : 'Seu treino está pronto', 'feliz'), `<section class="block"><h2>Aberturas para começar</h2>${sug().map(a => `<label class="chk"><input type="checkbox" data-ob="${a.k}" ${F.fora.has(a.k) ? '' : 'checked'}> <span><b>${esc(a.nome)}</b><small>${a.lado === 'w' ? 'De brancas' : 'De pretas'}. ${esc(a.ideia)}</small></span></label>`).join('')}</section>${U.fraquezas().length ? `<section class="block"><h2>Seu foco</h2><p>${U.nomeFraqueza(U.fraquezas()[0])}. Os seus próprios erros entram no treino como puzzles.</p></section>` : ''}<section class="block"><h2>Todo dia</h2><p>Rever o que está na hora, 5 puzzles e uma coisa nova. ${m[1]}${F.hora ? `, às ${F.hora}h` : ''}.</p>${F.nivel < 2 ? '<p class="tip">Também abri os Fundamentos para você: lições de dois minutos.</p>' : ''}</section>`, pe(F.nivel ? 'Aprender a primeira linha' : 'Fazer a primeira lição', true, '<button class="ghost" data-a="obFim">Só olhar o app</button>'))
  }
  after.comeco = v => { if (v.p !== 'raiox') return; U.rxRoda(); after.raiox(v) }
  document.addEventListener('change', e => { const k = e.target.dataset?.ob; if (k) e.target.checked ? F.fora.delete(k) : F.fora.add(k) })
  document.addEventListener('input', e => { if (e.target.id === 'obnome') F.nome = e.target.value.trim() })
  const entra = k => { if (!joined(db.courses.get('c:' + k))) U.join('c:' + k) }
  function salva() {
    const m = TEMPOS.find(t => t[0] === F.min) || TEMPOS[1], R = sug().filter(a => !F.fora.has(a.k)).map(a => a.k)
    setCfg({ welcomed: true, pick: false, goal: m[3], newPerDay: m[4], rep: [...new Set([...(cfg.rep || []), ...R])], alvo: { alvo: F.alvo, nivel: F.nivel ?? 1, estilo: F.estilo, min: F.min }, profile: { ...cfg.profile, ...(F.nome ? { name: F.nome } : {}) } })
    entra('fund'); if (F.nivel > 0) entra(['fin1', 'fin2', 'fin3', 'fin4'][F.nivel]); if (F.hora) U.ligaLembrete(F.hora); else if (F.hora === 0) setCfg({ lembrete: { ...cfg.lembrete, on: false } })
    const x = { nivel: F.nivel, k: R[0] }; F = null; return x
  }
  U.welcome = () => { if (cfg.welcomed) return; if (!cfg.pick) return setCfg({ welcomed: true }); go('comeco', { p: 'oi' }) }
  Object.assign(A, {
    obVai: () => { const v = top(), L = passos(), i = L.indexOf(v.p); if (v.p !== 'plano') return go('comeco', { p: L[i + 1] }); const x = salva(); tab(x.nivel ? 'home' : 'learn'); if (x.nivel && x.k) { go('abertura', { k: x.k }); A.linha(x.k + ':0') } else { A.cursoVai('fund'); const c = U.courseInfo(db.courses.get('c:fund')).next; if (c) A.lesson(c.l.id) } },
    obPadrao: () => { if (F.vis0) setCfg(F.vis0); U.vestir(); A.obVai() },
    obNivel: k => { F.nivel = +k; F.fora.clear(); draw() }, obAlvo: k => { F.alvo = k; draw() }, obEstilo: k => { F.estilo = k; F.fora.clear(); draw() }, obMin: m => { F.min = +m; draw() }, obHora: h => { F.hora = +h; draw() },
    obFim: () => { salva(); tab('home'); toast('Tudo pronto') }, obDeNovo: () => { F = novo(); go('comeco', { p: 'nivel' }) },
    obPula: () => { setCfg({ welcomed: true, pick: false, ...(F?.nome ? { profile: { ...cfg.profile, name: F.nome } } : {}) }); entra('fund'); F = null; tab('home') }, obConta: () => { setCfg({ welcomed: true, pick: false }); F = null; tab('home'); A.login() },
  })
}
