// Áudio das lições: a voz do Android lê o texto, sem internet. No navegador, usa a voz do próprio navegador.
import { N, cfg, setCfg } from './store.js'
import { text } from './render.js'
const P = { K: 'rei', Q: 'dama', R: 'torre', B: 'bispo', N: 'cavalo' }
/** Troca a notação por palavras: "Nxe5+" vira "cavalo toma e5, xeque". */
export const falado = s => text(s).replace(/\bO-O-O\b/g, 'roque grande').replace(/\bO-O\b/g, 'roque').replace(/(?<![A-Za-zÀ-ú])([KQRBN])([a-h]?[1-8]?)(x?)([a-h][1-8])/g, (_, p, o, x, c) => `${P[p]} ${x ? 'toma ' : ''}${c}`).replace(/([a-h])x([a-h][1-8])/g, '$1 toma $2').replace(/([a-h][1-8])=([QRBN])/g, (_, c, p) => `${c} e vira ${P[p]}`).replace(/([a-h][1-8]|roque|dama|torre|bispo|cavalo)#/g, '$1, mate').replace(/([a-h][1-8]|roque|dama|torre|bispo|cavalo)\+/g, '$1, xeque').replace(/(\d+)\.\s/g, '$1, ').replace(/[*_]/g, '')
export const falar = s => { try { N.falar(falado(s).slice(0, 3500), 'pt-BR', false) } catch { /* sem voz neste aparelho */ } }
export const cala = () => { try { N.calar?.() } catch { /* idem */ } }
export function voz(U) {
  const SOM = '<path d="M4 10v4h4l5 4V6l-5 4zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>'
  U.botaoVoz = s => s?.text ? `<button class="mini" data-a="ouve">${U.ic(SOM, 18)} ${cfg.ouvir ? 'Ouvindo as lições. Parar' : 'Ouvir'}</button>` : ''
  let atual = ''
  U.vozDe = s => { atual = s?.text || ''; if (cfg.ouvir && atual) setTimeout(() => falar(s.title + '. ' + atual), 250) }
  // O celular não tem voz em português: explica e leva à tela do Android que instala.
  window.__semVoz = () => { setCfg({ ouvir: false }); U.draw(); U.sheet('<h2>Falta a voz em português</h2><p>O Android lê as lições sem internet, mas a voz precisa ser instalada uma vez.</p><button class="cta wide" data-a="vozInstala">Instalar a voz</button>') }
  U.A.vozInstala = () => { U.closeSheet(); try { N.vozInstalar() } catch { /* só no Android */ } }
  U.A.ouve = () => { setCfg({ ouvir: !cfg.ouvir }); if (cfg.ouvir) falar(atual); else cala(); U.draw() }
}
