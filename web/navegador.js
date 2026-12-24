// Faz o papel do Android quando o app roda no navegador: guarda no aparelho, busca partidas e fala. Só para testar e demonstrar.
(() => {
  window.__PREVIA = location.protocol !== 'file:'
  const mem = {}; let guarda = null
  try { guarda = window.localStorage; guarda.getItem('x') } catch { guarda = null }
  const ler = t => { if (mem[t]) return mem[t]; let o = {}; try { o = JSON.parse(guarda?.getItem('cv:' + t) || '{}') } catch { /* vazio */ } return mem[t] = o }, tempo = {}
  const grava = t => { clearTimeout(tempo[t]); tempo[t] = setTimeout(() => { try { guarda?.setItem('cv:' + t, JSON.stringify(mem[t])) } catch { /* cheio */ } }, 400) }
  addEventListener('pagehide', () => { for (const t in mem) try { guarda?.setItem('cv:' + t, JSON.stringify(mem[t])) } catch { /* cheio */ } })
  const base = {
    loadAll: t => '[' + Object.values(ler(t)).join(',') + ']', putMany: (t, p) => { const o = ler(t); for (const [k, v] of JSON.parse(p)) o[k] = v; grava(t) }, del: (t, p) => { const o = ler(t); for (const k of JSON.parse(p)) delete o[k]; grava(t) },
    mediaPut: (n, b) => { ler('midia')[n] = 'data:image/jpeg;base64,' + b; grava('midia') }, mediaGet: n => ler('midia')[n] || '', asset: n => window.__ARQ?.[n] || '',
    cloudOn: () => !!window.__nuvem, account: () => window.__quem || '', google: () => false, conferirGoogle() {}, pagina: () => '', codigo: () => '', bars() {}, logout() {}, avisoEstado: () => 'nao',
    site: u => window.open(u, '_blank', 'noopener'), copiar: t => { navigator.clipboard?.writeText(t).catch(() => 0) },
    save: (n, t) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = n; a.click(); setTimeout(() => window.__saved?.(true), 300) },
    compartilharImagem: b => { const a = document.createElement('a'); a.href = 'data:image/png;base64,' + b; a.download = 'capivarada.png'; a.click(); return true },
    rede: (id, u) => { fetch(u, u.includes('lichess.org') ? { headers: { Accept: 'application/x-ndjson' } } : {}).then(async r => window.__rede(id, r.status, await r.text())).catch(() => window.__rede(id, 0, '')) },
    falar: t => { const s = window.speechSynthesis; if (!s) return; s.cancel(); const f = new SpeechSynthesisUtterance(t); f.lang = 'pt-BR'; s.speak(f) }, calar: () => window.speechSynthesis?.cancel(), cloud: (id, m, p, c) => window.__nuvem ? window.__nuvem(id, m, p, c) : setTimeout(() => window.__cloud(id, 0, ''), 0),
  }
  window.Native ??= base
})()
