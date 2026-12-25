// Perfil e aparência. Tudo fica no aparelho, em cfg, pronto para sincronizar quando houver login.
import { N, cfg, setCfg, db, myCourses } from './store.js'
import * as S from './sched.js'
import { esc } from './render.js'
import { art, medalArt, TEX, texture } from './art.js'
import { calm } from './fx.js'
import * as P0 from './pontos.js'
import { som } from './som.js'
import { cara, meuVisual } from './loja.js'

const PALS = { nevoa: ['Névoa', '#EAEEF7', '#12152E'], menta: ['Menta', '#E3F2EA', '#0F211C'], lavanda: ['Lavanda', '#EFE9F9', '#1B1430'], rosa: ['Alvorada', '#FBEAEE', '#26141C'], areia: ['Praia', '#F4F0E2', '#1F1C12'] }
const AV = [['pawn', 1], ['cavalo', 3], ['torre', 2], ['rei', 0], ['alvo', 4], ['relogio', 5], ['book', 6], ['spark', 7], ['cavalo', 0], ['rei', 1], ['heart', 0], ['gear', 3]]
/** Avatar de outra pessoa, pelo número. */
export const avatarDe = (i, cls = '') => { const [k, c] = AV[i] || AV[0]; return `<span class="avatar ${cls}" style="--c:${['#FF7A5C', '#FFC445', '#62D292', '#58C9DC', '#8FA4FF', '#C2A0FF', '#FF9CC7', '#C6DE58'][c]}">${art(k)}</span>` }
export function me(U) {
  const { V, A, $, ic, I, btnIc, go, draw, seg, pl, COLORS, toast, fail, sheet, closeSheet, pickPhoto } = U
  const P = () => cfg.profile || {}
  const avatar = (cls = '') => { if (!P().photo && (P().duo ?? P().avatar == null)) return cara(meuVisual(), cls); const p = P(), [k, c] = AV[p.avatar ?? 0] || AV[0], src = p.photo && N.mediaGet(p.photo); return `<span class="avatar ${cls}" style="--c:${COLORS[c]}">${src ? `<img src="${src}" alt="">` : art(k)}</span>` }
  /** Entrada para o perfil, no alto de Você. */
  U.meuCartao = () => `<button class="meuC" data-a="profile">${avatar()}<span><b>${esc(P().name) || 'Meu perfil'}</b><small>${P().name ? 'Ver perfil, duelista e aparência' : 'Seu nome, duelista e aparência'}</small></span>${ic('<path d="M9 5l7 7-7 7"/>', 20)}</button>`
  const goal = () => cfg.goal || 20
  U.greet = () => {
    const h = new Date().getHours(), s = S.stats(), q = P0.sequencia(), g = Math.min(1, s.today / goal()), n = P().name, sauda = h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'
    return `<div class="greet"><button data-a="profile" aria-label="Abrir perfil. ${s.today} de ${goal()} cartões da meta de hoje" class="me" style="--p:${g}">${avatar()}</button>${n ? `<span class="ola"><small>${sauda}</small><b>${esc(n)}</b></span>` : `<span class="ola"><b>${sauda}</b></span>`}
      ${q.now ? `<span class="flame ${q.hoje ? '' : 'off'}" title="${pl(q.now, 'dia seguido', 'dias seguidos')}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z" fill="#FF7A5C" stroke="var(--text)" stroke-width="1.6" stroke-linejoin="round"/></svg>${q.now}<span class="vh"> dias seguidos${q.hoje ? '' : ', falta estudar hoje'}</span></span>` : ''}${U.cofreTag()}${btnIc('cfgOpen', 'gear', 'Ajustes')}</div>`
  }
  /** Pontos de hoje e missões, no início. */
  U.hoje = () => { const d = P0.doDia(), M = P0.missoes(), f = M.filter(m => m.ok).length, n = P0.nivel(); return `<section class="hoje"><button class="hh" data-a="missoes" aria-expanded="${!cfg.fechaMis}"><span><b>${d.xp.toLocaleString('pt-BR')} ${d.xp === 1 ? 'ponto' : 'pontos'} hoje</b><small>Nível ${n.n}, ${n.t.toLowerCase()}. ${f === 3 ? 'Missões cumpridas' : `${f} de 3 missões`}</small></span>${ic('<path d="M6 9l6 6 6-6"/>', 20)}</button>${cfg.fechaMis ? '' : `<ul>${M.map(m => `<li class="${m.ok ? 'ok' : ''}"><i>${m.ok ? ic(I.check, 16) : ''}</i><span>${m.t}<u><s style="width:${m.tem / m.alvo * 100}%"></s></u></span><small>${m.ok ? '+30' : `${m.tem}/${m.alvo}`}</small></li>`).join('')}</ul>`}${U.usoLinha()}</section>` }
  A.missoes = () => { setCfg({ fechaMis: !cfg.fechaMis }); draw() }
  /** Aplica paleta, textura e nível de animação. flood é a cor da tela, se houver. */
  U.look = (dark, flood) => {
    const r = document.documentElement
    r.dataset.pal = cfg.palette || 'nevoa'; r.dataset.anim = calm() ? 'off' : cfg.anim || 'full'
    r.style.setProperty('--tex', texture(cfg.texture || 'liso', dark && !flood)); r.style.setProperty('--texc', texture(cfg.texture || 'liso', false))
  }
  U.bg = dark => (PALS[cfg.palette] || PALS.nevoa)[dark ? 2 : 1]
  /** Estante de medalhas. */
  const shelf = () => { const M = [...db.medals.values()].filter(m => m.level), g = M.filter(m => m.level > 1).length, p = M.length - g; return `<section class="shelf"><div>${medalArt(g ? 2 : 0)}<b>${g}</b><small>de ouro</small></div><div>${medalArt(p ? 1 : 0)}<b>${p}</b><small>de prata</small></div><p>${M.length ? 'Cada uma é uma lição ou linha de abertura que você domina.' : 'Termine uma lição ou uma linha de abertura e faça o desafio de 10 perguntas para ganhar a primeira.'}</p></section>` }
  V.profile = () => {
    const s = S.stats(), p = P(), done = myCourses().reduce((a, c) => a + c.units.reduce((b, u) => b + u.lessons.filter(l => l.done).length, 0), 0)
    return `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>Perfil</h2></div><main class="form">
    <section class="card-me">${avatar('xl')}<div><b>${esc(p.name) || 'Seu nome'}</b><p>${pl(P0.sequencia().now, 'dia seguido', 'dias seguidos')}, ${pl(Object.values(s.days).reduce((a, b) => a + b, 0), 'resposta', 'respostas')} e ${pl(done, 'lição concluída', 'lições concluídas')}</p></div></section>
    <div class="fld avBox"><span>Avatar</span><div class="avs">${`<button class="duo" data-a="avDuo" aria-pressed="${!p.photo && !!(p.duo ?? p.avatar == null)}" aria-label="Meu duelista">${cara(meuVisual())}</button>`}${AV.map(([k, c], i) => `<button data-a="av" data-v="${i}" aria-pressed="${!p.photo && !p.duo && i === p.avatar}" aria-label="Avatar ${i + 1}" style="--c:${COLORS[c]}">${art(k)}</button>`).join('')}</div><button class="mini" data-a="avPhoto">${ic(I.img, 18)} Usar uma foto</button></div>
    ${U.palcoDuo()}${U.account ? U.account() : ''}${U.conqBox()}${shelf()}
    <button class="soft" data-a="obDeNovo">Refazer meu plano de treino</button>
    <label class="fld"><span>Como quer ser chamado</span><input data-me="name" value="${esc(p.name || '')}" placeholder="João" maxlength="40"></label>
    <div class="fld"><span>Meta diária de cartões</span>${seg('goal', [[10, '10'], [20, '20'], [40, '40'], [60, '60'], [100, '100']], goal())}</div>
    <div class="fld"><span>Paleta</span><div class="pals">${Object.entries(PALS).map(([k, [n, a, b]]) => `<button data-a="pal" data-v="${k}" aria-pressed="${k === (cfg.palette || 'nevoa')}"><i style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></i>${n}</button>`).join('')}</div></div>
    <div class="fld"><span>Textura do fundo</span><div class="pals">${Object.entries(TEX).map(([k, [n]]) => `<button data-a="tex" data-v="${k}" aria-pressed="${k === (cfg.texture || 'liso')}"><i style="background:#FFC445 ${texture(k, false)}"></i>${n}</button>`).join('')}</div></div>
    ${U.escolhas.tabuleiro()}${U.escolhas.cenario()}${U.escolhas.cor()}
    <div class="fld"><span>Animações</span>${seg('anim', [['full', 'Todas'], ['soft', 'Suaves'], ['off', 'Desligadas']], cfg.anim || 'full')}</div>
    <div class="fld"><span>Cartão novo</span>${seg('apresenta', [['sim', 'Mostrar antes'], ['nao', 'Perguntar direto']], cfg.apresenta === false ? 'nao' : 'sim')}<p class="tip">Mostrar antes: você lê a resposta uma vez, e a pergunta vem um pouco depois.</p></div>
    <div class="fld"><span>Sons</span>${seg('som', [['on', 'Ligados'], ['low', 'Baixos'], ['off', 'Desligados']], cfg.som || 'on')}<label class="chk"><input type="checkbox" data-vib ${cfg.vibra === false ? '' : 'checked'}> Vibrar de leve nas respostas</label><p class="tip">Seguem o volume de mídia do celular.</p></div>
    <p class="tip">${U.signed?.() ? 'Perfil, cartões e medalhas acompanham sua conta.' : 'Seu perfil fica guardado neste aparelho e entra no backup.'}</p>${U.politica() ? `<button class="line" data-a="politica">Política de privacidade</button>` : ''}</main>`
  }
  const set = o => setCfg({ profile: { ...P(), ...o } })
  Object.assign(A, {
    profile: () => go('profile'), cfgOpen: () => go('set'), 
    av: v => { set({ avatar: +v, photo: null, duo: false }); draw() }, avDuo: () => { set({ photo: null, duo: true }); draw() }, goal: v => { setCfg({ goal: +v }); draw() }, pal: v => { setCfg({ palette: v }); draw() }, tex: v => { setCfg({ texture: v }); draw() }, anim: v => { setCfg({ anim: v }); draw() },
    som: v => { setCfg({ som: v }); draw(); som('certo', 3) },
    avPhoto: async () => { try { const n = await pickPhoto(); if (n) { set({ photo: n }); draw() } } catch (e) { fail(e) } },
  })
  document.addEventListener('change', e => { if ('vib' in e.target.dataset) { setCfg({ vibra: e.target.checked }); if (e.target.checked) som('certo', 1) } })
  document.addEventListener('input', e => { if (e.target.dataset.me) set({ [e.target.dataset.me]: e.target.value.trim() }) })
  void toast
}
