// Partidas públicas do Chess.com e do Lichess, só pelo nome de usuário. Nenhuma senha passa por aqui.
import { N } from './store.js'
const espera = new Map(); let n = 0
window.__rede = (id, st, corpo) => { const f = espera.get(id); espera.delete(id); f?.(st, corpo) }
const pega = url => new Promise((ok, no) => {
  const id = 'r' + ++n, t = setTimeout(() => window.__rede(id, 0, ''), 45000)
  espera.set(id, (st, c) => { clearTimeout(t); st >= 200 && st < 300 ? ok(c) : no(new Error(st === 404 ? 'Não achei esse usuário. Confira o nome.' : st === 429 ? 'O site pediu para esperar um pouco. Tente em um minuto.' : st === 0 ? window.__PREVIA ? 'Esta prévia não pode falar com outros sites. No app funciona; aqui, use Colar ou abrir PGN.' : 'Sem conexão com o site.' : `O site respondeu com erro ${st}.`)) })
  try { N.rede(id, url) } catch { window.__rede(id, 0, '') }
})
/** Às vezes chega uma página de aviso no lugar dos dados. */
const js = t => { try { return JSON.parse(t) } catch { throw new Error('O site respondeu algo que não entendi. Tente de novo em alguns minutos.') } }
const limpa = pgn => { let s = pgn.replace(/^\s*\[[^\]]*\]\s*$/gm, ' ').replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' '); for (let p = ''; p !== s;) { p = s; s = s.replace(/\([^()]*\)/g, ' ') } return s.replace(/\d+\s*\.+/g, ' ').replace(/\$\d+/g, ' ').split(/\s+/).filter(t => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)).map(t => t.replace(/[!?]+$/, '')).join(' ') }
const tag = (pgn, k) => new RegExp(`\\[${k}\\s+"([^"]*)"\\]`, 'i').exec(pgn)?.[1] || ''
/** Ritmo pelo tempo: base em segundos mais 40 vezes o acréscimo. */
export const ritmo = tc => { const m = /^(\d+)(?:\+(\d+))?/.exec(tc || ''); if (!m || /\//.test(tc)) return 'diaria'; const s = +m[1] + 40 * (+m[2] || 0); return s < 180 ? 'bullet' : s < 480 ? 'blitz' : s < 1500 ? 'rapida' : 'classica' }
/** O Chess.com corta em outros pontos: 5 min + 5 s é blitz lá e rápida no Lichess, e tudo a partir de 10 min é rápida. Cada ritmo tem o seu rating, então vale a regra do site. */
export const ritmoCC = tc => { const m = /^(\d+)(?:\+(\d+))?$/.exec(tc || ''); if (!m) return 'diaria'; const s = +m[1] + 40 * (+m[2] || 0); return s < 180 ? 'bullet' : s < 600 ? 'blitz' : 'rapida' }
export const RITMO = { bullet: 'Bullet', blitz: 'Blitz', rapida: 'Rápida', classica: 'Clássica', diaria: 'Diária', livre: 'Sem relógio' }
const FIM = { checkmated: 'mate', resigned: 'abandono', timeout: 'tempo', abandoned: 'abandono', stalemate: 'afogamento', agreed: 'acordo', repetition: 'repetição', insufficient: 'material', '50move': '50 lances', timevsinsufficient: 'tempo', mate: 'mate', resign: 'abandono', outoftime: 'tempo', draw: 'empate' }

async function chesscom(nome, max, desde, passo) {
  const u = encodeURIComponent(nome.toLowerCase()), arq = js(await pega(`https://api.chess.com/pub/player/${u}/games/archives`)).archives || [], O = []
  for (const url of arq.reverse()) {
    if (O.length >= max) break
    const J = (js(await pega(url.replace('http:', 'https:'))).games || []).reverse(); let velho = false
    for (const g of J) {
      if (g.rules !== 'chess' || !g.pgn || O.length >= max) continue
      const t = g.end_time * 1000; if (t <= desde) { velho = true; break }
      const w = g.white.username.toLowerCase() === nome.toLowerCase(), eu = w ? g.white : g.black, ele = w ? g.black : g.white
      if (tag(g.pgn, 'FEN')) continue
      O.push({ id: 'cc:' + (g.uuid || g.url.split('/').pop()), fonte: 'chesscom', eu: w ? 'w' : 'b', nome: eu.username, rival: ele.username, r: eu.rating, rr: ele.rating, res: eu.result === 'win' ? 1 : ele.result === 'win' ? 0 : .5, fim: FIM[eu.result === 'win' ? ele.result : eu.result] || '', t, tc: g.time_control, ritmo: { daily: 'diaria', bullet: 'bullet', blitz: 'blitz', rapid: 'rapida' }[g.time_class] || ritmoCC(g.time_control), url: g.url, lances: limpa(g.pgn), ...(g.accuracies ? { prec: w ? g.accuracies.white : g.accuracies.black } : {}) })
    }
    passo?.(O.length); if (velho) break
  }
  return O
}
async function lichess(nome, max, desde, passo) {
  const c = await pega(`https://lichess.org/api/games/user/${encodeURIComponent(nome)}?max=${max}&moves=true&opening=false&clocks=false&evals=false&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence${desde ? `&since=${desde + 1}` : ''}`), O = []
  for (const l of c.split('\n')) { if (!l.trim()) continue; const g = js(l); if (g.variant !== 'standard' || !g.moves || g.initialFen) continue
    const P = g.players, w = P.white.user?.name.toLowerCase() === nome.toLowerCase(), eu = w ? P.white : P.black, ele = w ? P.black : P.white
    O.push({ id: 'li:' + g.id, fonte: 'lichess', eu: w ? 'w' : 'b', nome: eu.user?.name || nome, rival: ele.user?.name || (ele.aiLevel ? `Stockfish nível ${ele.aiLevel}` : 'Anônimo'), r: eu.rating || 0, rr: ele.rating || 0, res: !g.winner ? .5 : g.winner === (w ? 'white' : 'black') ? 1 : 0, fim: FIM[g.status] || '', t: g.lastMoveAt || g.createdAt, tc: g.clock ? `${g.clock.initial}+${g.clock.increment}` : '', ritmo: g.clock ? ritmo(`${g.clock.initial}+${g.clock.increment}`) : 'diaria', url: 'https://lichess.org/' + g.id, lances: g.moves }) }
  passo?.(O.length); return O
}
/** Partidas novas de uma conta, da mais recente para a mais antiga. */
export const busca = (fonte, nome, { max = 200, desde = 0, passo } = {}) => (fonte === 'chesscom' ? chesscom : lichess)(nome, max, desde, passo)
/** Um arquivo PGN com uma ou mais partidas. eu: nome de quem está usando o app, para saber o lado. */
export function dePgn(txt, eu = []) {
  const B = txt.split(/(?=^\[Event\s)/m).filter(x => x.trim()), L = B.length ? B : [txt]
  return L.map(p => { const w = tag(p, 'White'), b = tag(p, 'Black'), r = tag(p, 'Result'), souB = eu.some(n => n && b.toLowerCase() === n.toLowerCase()), lado = souB ? 'b' : 'w', tw = r === '1-0' ? 1 : r === '0-1' ? 0 : .5, tc = tag(p, 'TimeControl'), d = tag(p, 'UTCDate') || tag(p, 'Date'), lances = limpa(p); let h = 7; for (const x of lances + w + b + d) h = Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0
    return { id: 'pgn:' + h.toString(36) + lances.length, fonte: 'pgn', eu: lado, nome: souB ? b : w, rival: (souB ? w : b) || 'Adversário', r: +tag(p, souB ? 'BlackElo' : 'WhiteElo') || 0, rr: +tag(p, souB ? 'WhiteElo' : 'BlackElo') || 0, res: souB ? 1 - tw : tw, fim: '', t: +new Date(d.replace(/\./g, '-')) || Date.now(), tc, ritmo: tc ? ritmo(tc) : 'classica', url: tag(p, 'Site').startsWith('http') ? tag(p, 'Site') : '', lances } }).filter(p => p.lances)
}
