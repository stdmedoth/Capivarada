// Entrar com e-mail e senha ou com Google.
import { N } from './store.js'
import { esc } from './render.js'
export function conta(U) {
  const { V, A, btnIc, go, back, draw, top, toast, seg, sheet, closeSheet } = U
  let F = { modo: 'entrar', email: '' }
  const google = () => { try { return N.google ? N.google() : true } catch { return true } }
  V.conta = () => F.conf ? `<div class="bar">${btnIc('back', 'back', 'Voltar')}<span></span></div><header class="hero"><h1>Confira seu e-mail</h1><p class="sub">Mandamos um link para <b>${esc(F.email)}</b>. Toque nele para confirmar e depois entre com sua senha. Se já existir uma conta com esse e-mail, basta entrar.</p></header><button class="cta" data-a="jaConf">Já confirmei</button>`
    : `<div class="bar">${btnIc('back', 'back', 'Voltar')}<h2>${F.modo === 'criar' ? 'Criar conta' : 'Entrar'}</h2></div><main class="form">${google() ? '<button class="cta wide google" data-a="loginG"><b aria-hidden="true">G</b> Continuar com Google</button><p class="tip ou">ou use seu e-mail</p>' : ''}${seg('cModo', [['entrar', 'Já tenho conta'], ['criar', 'Criar conta']], F.modo)}
    <section class="block"><label class="fld"><span>E-mail</span><input data-k="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" value="${esc(F.email)}"></label><label class="fld"><span>Senha</span><input data-k="senha" type="password" autocomplete="${F.modo === 'criar' ? 'new-password' : 'current-password'}"></label>${F.modo === 'criar' ? '<p class="tip">Pelo menos 8 caracteres.</p>' : ''}<button class="cta wide" data-a="cVai" ${F.busy ? 'disabled' : ''}>${F.busy ? 'Um momento…' : F.modo === 'criar' ? 'Criar conta' : 'Entrar'}</button>${F.modo === 'criar' ? '' : '<button class="ghost" data-a="cEsqueci">Esqueci a senha</button>'}</section>
    <p class="tip">Seu progresso e suas estatísticas de uso ficam guardados na conta, e quem administra o app pode vê-los para cuidar da plataforma. Você pode excluir tudo quando quiser em Perfil.${U.politica() ? ' <button class="mini" data-a="politica">Ler a política de privacidade</button>' : ''}</p></main>`
  const senha = () => document.querySelector('[data-k=senha]')?.value || '', solta = () => { F.busy = false; if (top().s === 'conta') { const s = senha(); draw(); const i = document.querySelector('[data-k=senha]'); if (i) i.value = s } }
  const bom = e => /^\S+@\S+\.\S+$/.test(e)
  Object.assign(A, {
    login: () => { if (U.menor()) return U.semConta(); if (!U.podeConta()) { closeSheet(); return go('idade') } closeSheet(); F = { modo: 'entrar', email: F.email }; if (top().s !== 'conta') go('conta'); try { N.conferirGoogle?.() } catch { /* app antigo */ } }, loginG: () => N.login(), cModo: v => { F.modo = v; draw() }, jaConf: () => { F.conf = false; F.modo = 'entrar'; draw() },
    cVai: () => { const s = senha(); if (!bom(F.email)) return toast('Confira o e-mail digitado.', true); if (F.modo === 'criar' && s.length < 8) return toast('Use pelo menos 8 caracteres na senha.', true); if (!s) return toast('Digite a senha.', true); F.busy = true; N.entrarEmail(F.email, s, F.modo === 'criar'); solta() },
    cEsqueci: () => { if (!bom(F.email)) return toast('Escreva seu e-mail primeiro.', true); N.recuperar(F.email) },
    cNova: () => { const s = document.querySelector('#nsenha').value; if (s.length < 8) return toast('Use pelo menos 8 caracteres na senha.', true); N.novaSenha(s) },
  })
  U.entrou = () => { F.busy = false; F.conf = false; if (top().s === 'conta') back(); U.planoSync() }
  const login = window.__login; window.__login = (ok, msg) => { if (!ok) solta(); login(ok, msg) }
  window.__google = () => { if (top().s === 'conta' && !F.busy) solta() }
  window.__confirme = () => { F.busy = false; F.conf = true; if (top().s === 'conta') draw(true) }
  window.__recuperar = (ok, msg) => ok ? sheet(`<h2>Link enviado</h2><p>Se houver uma conta com ${esc(F.email)}, chega um link para criar outra senha. Abra-o neste mesmo celular.</p><button class="cta wide" data-a="closeSheet">Entendi</button>`) : toast(msg, true)
  window.__novaSenha = () => sheet('<h2>Crie sua senha nova</h2><label class="fld"><span>Senha nova</span><input id="nsenha" type="password" autocomplete="new-password"></label><button class="cta wide" data-a="cNova">Salvar senha</button>')
  window.__senha = (ok, msg) => { if (ok) closeSheet(); toast(ok ? 'Senha trocada' : msg, !ok) }
  document.addEventListener('input', e => { if (e.target.dataset.k === 'email') F.email = e.target.value.trim() })
}
