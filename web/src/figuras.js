// Figuras coloridas: Fluent Emoji, da Microsoft (MIT). Só as usadas no app.
import F from './figuras.json'
/** Desenho pronto para entrar na tela. O nome nunca vem de fora. */
export const fig = k => F[k] ? `<svg class="figu" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true">${F[k]}</svg>` : ''
export const figSvg = fig
