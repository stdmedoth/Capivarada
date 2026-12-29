// Página de quem recebeu um convite. Tudo o que ela sabe vem depois do # do link, então nada é enviado a servidor nenhum.
import './pagina.css'
import qrcode from 'qrcode-generator'
import { Duelista, deCurto, deNome } from '../src/duelista.js'
import { Chess } from 'chess.js'
import PECAS from '../node_modules/cm-chessboard/assets/pieces/standard.svg'

// Problema mandado por alguém: #p=<código>. O tabuleiro mostra a posição depois do erro do adversário.
const problema = (() => { const s = /^#p=([A-Za-z0-9_-]{40,900})$/.exec(location.hash)?.[1]; if (!s) return null; try { const [f, m, r, , de] = atob(s.replace(/-/g, '+').replace(/_/g, '/')).split('|'), c = new Chess(f.split(' ').length > 5 ? f : f.replace(/ (\d+)$/, ' 0 $1')), L = m.split(' '); let u = null; if (L[0] !== '-') u = c.move({ from: L[0].slice(0, 2), to: L[0].slice(2, 4), promotion: L[0][4] }); const w = c.turn() === 'w'; let quem = '', em = 0; const d = /^~(\d{1,4})~(.*)$/.exec(de || ''); if (d) { em = +d[1]; try { quem = decodeURIComponent(d[2]).replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 16) } catch { /* sem nome */ } } return { quem: quem || 'Um amigo', em, s, r: +r || 0, w, b: c.board(), u: u ? [u.from, u.to] : [] } } catch { return null } })()
const [cod0 = '', de0 = '', vis = '', tema = '', n = ''] = (problema ? '' : location.hash.slice(1)).split('.')
const cod = /^[2-9a-z]{8}$/.test(cod0) ? cod0 : '', de = cod && /^[a-z0-9_]{3,20}$/.test(de0) ? '@' + de0 : ''
const cursos = tema.split('+').map(k => Object.hasOwn(TITULOS, k) && TITULOS[k]).filter(Boolean).slice(0, 5), duelo = de && cursos.length && [5, 10, 15].includes(+n)
const lista = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L.at(-1)
const { loja } = document.body.dataset, naLoja = loja === 'true', android = /Android/i.test(navigator.userAgent)
const baixar = naLoja ? `https://play.google.com/store/apps/details?id=app.capivarada${cod ? `&referrer=${encodeURIComponent('convite=' + cod)}` : ''}` : ''
// O Chrome abre o app por intent. Quem está dentro de outro navegador usa o endereço direto.
const rota = problema ? 'puzzle/' + problema.s : 'convite/' + cod
const abrir = /Chrome\//.test(navigator.userAgent) && !/; wv\)|Instagram|FBAN|FBAV/.test(navigator.userAgent) ? `intent://${rota}#Intent;scheme=app.capivarada;package=app.capivarada;S.browser_fallback_url=${encodeURIComponent(baixar || new URL('../', location.href).href)};end` : `app.capivarada://${rota}`
let baixou = false; try { baixou = !!localStorage.baixou } catch { /* navegação privada */ }

const el = document.querySelector('#p')
const tela = () => {
  const passos = `<ol><li>Instale pela Play Store.</li><li>Volte a esta página e toque em ${problema ? '“Resolver no app”' : cod ? '“Abrir meu convite”' : '“Abrir o app”'}.</li></ol>`
  const b1 = `<a class="b ${baixou ? 's' : ''}" data-baixa href="${baixar}">${baixou ? 'Abrir a Play Store' : 'Instalar grátis'}</a>`, b2 = `<a class="b ${baixou ? '' : 's'}" href="${cod || problema ? abrir : 'app.capivarada://convite/'}">${problema ? 'Resolver no app' : !cod ? 'Abrir o app' : baixou ? 'Abrir meu convite' : 'Já tenho o app'}</a>`
  document.querySelector('.acao').innerHTML = android && !naLoja ? `${b2.replace('class="b s"', 'class="b"')}<p>O app chega em breve à Play Store. Por enquanto, este link abre só para quem já tem o Capivarada instalado.</p>` : android ? baixou ? b2 + passos + b1 : b1 + (cod || problema ? b2 : '') : `${matchMedia('(min-width: 700px)').matches ? `${qr()}<p>Aponte a câmera do seu celular Android para continuar por lá.</p>` : '<p>Por enquanto o app é só para Android. Guarde o link ou abra em um celular Android.</p>'}<button class="b s" data-copia>Copiar este link</button>`
}
const qr = () => { const q = qrcode(0, 'M'); q.addData(location.href); q.make(); const m = q.getModuleCount(); let d = ''; for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg class="qr" viewBox="0 0 ${m} ${m}" role="img" aria-label="QR deste convite"><path d="${d}" fill="#171B3D" shape-rendering="crispEdges"/></svg>` }

const tab = p => { const f = p.w ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0]; let d = ''; f.forEach((r, y) => f.forEach((c, x) => { const q = 'abcdefgh'[c] + (8 - r), o = p.b[r][c]; d += `<rect x="${x * 40}" y="${y * 40}" width="40" height="40" fill="${p.u.includes(q) ? '#FFD98A' : (r + c) % 2 ? '#8391CC' : '#E4E9F9'}"/>${o ? `<use href="#${o.color}${o.type}" x="${x * 40}" y="${y * 40}"/>` : ''}` })); return `<svg class="tab" viewBox="0 0 320 320" role="img" aria-label="Posição do problema">${d}</svg>` }
if (problema) document.body.insertAdjacentHTML('beforeend', `<div hidden>${PECAS.replace(/^[\s\S]*?<svg/, '<svg')}</div>`)
el.innerHTML = `${problema ? `<section class="palco um pz"><a class="marca" href="../">Capivarada</a><h1>${problema.em ? `${problema.quem} resolveu em ${problema.em < 60 ? problema.em + ' s' : Math.floor(problema.em / 60) + ' min'}` : 'Consegue resolver?'}</h1><p class="sub">${problema.em ? 'E você? ' : ''}${problema.w ? 'Brancas' : 'Pretas'} jogam.${problema.r ? ` Dificuldade ${problema.r}.` : ''}</p>${tab(problema)}</section>` : `<section class="palco ${duelo ? '' : 'um'}"><a class="marca" href="../">Capivarada</a><h1>${duelo ? 'Você aceita o duelo?' : de ? 'Vem jogar xadrez?' : 'Xadrez de verdade'}</h1><p class="sub">${duelo ? `${lista(cursos)}. ${n}&nbsp;perguntas, as mesmas para os dois.` : de ? `${de} chamou você para o Capivarada.` : 'Aberturas, finais, puzzles e as suas partidas analisadas.'}</p><div class="dois"><div><div data-eu></div>${de ? `<b>${de}</b>` : ''}</div>${duelo ? '<div><div class="vago" data-voce></div><b>Você</b></div>' : ''}</div></section>`}
<section class="acao"></section>
<section class="como"><h2>O que tem lá dentro</h2><div style="--c:#8FA4FF"><i></i><span><h3>Suas partidas viram treino</h3><p>Ligue o Chess.com e o Lichess. O app acha as capivaradas e monta o seu plano de aberturas.</p></span></div><div style="--c:#62D292"><i></i><span><h3>Cada lance explicado</h3><p>166 aberturas, finais contra a engine e lições curtas, do zero ao avançado.</p></span></div><div style="--c:#FF7A5C"><i></i><span><h3>Contra amigos e robôs</h3><p>Partidas com relógio, duelos de puzzles e revanche em um toque. Sem chat.</p></span></div></section>
<footer>Esta página não usa cookies nem rastreia você. <a href="../privacidade/">Privacidade</a> · <a href="../excluir-conta/">Excluir conta</a></footer>`
tela()
if (!problema) {
  const D = new Duelista(document.querySelector('[data-eu]'), vis ? deCurto(vis) : deNome(de0 || 'capivarada'))
  D.toca(duelo ? 'entrada' : 'parado'); if (!duelo) setTimeout(() => D.reage('oi'), 700)
  if (duelo) new Duelista(document.querySelector('[data-voce]'), deNome('vaga')).toca('parado', true)
  document.querySelector('.palco').addEventListener('click', () => D.reage(['oi', 'vem', 'risada', 'uau', 'palmas', 'ginga'][Math.random() * 6 | 0]))
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-baixa]')) { try { localStorage.baixou = 1 } catch { /* tudo bem */ } setTimeout(() => { baixou = true; tela() }, 600) }
  const c = e.target.closest('[data-copia]'); if (c) navigator.clipboard?.writeText(location.href).then(() => { c.textContent = 'Link copiado' }, () => 0)
})
addEventListener('hashchange', () => location.reload())
