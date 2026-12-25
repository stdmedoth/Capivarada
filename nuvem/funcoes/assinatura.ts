// Assinatura pela Play Store. Cole este arquivo inteiro numa Edge Function do Supabase chamada "assinatura".
// O app manda o recibo da compra, esta função pergunta ao Google se ele vale, guarda a resposta no banco e libera o Premium.
// Segredo necessário: GOOGLE_CONTA, com o conteúdo do arquivo JSON da conta de serviço. O passo a passo está em nuvem/LOGIN.md.
const PACOTE = 'app.capivarada', PRODUTO = 'premium'
const env = (k: string) => Deno.env.get(k) ?? ''
const URL_BASE = env('SUPABASE_URL')
const chaveDe = (lista: string, antiga: string) => {
  try { const o = JSON.parse(env(lista)); const v = o.default ?? Object.values(o)[0]; if (v) return String(v) } catch { /* projeto com as chaves antigas */ }
  return env(antiga)
}
const PUBLICA = chaveDe('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY'), SECRETA = chaveDe('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY')
const diz = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } })
class Falha extends Error { constructor(public motivo: string, detalhe = '') { super(motivo + (detalhe ? ': ' + detalhe : '')) } }

// ---------- Google ----------
const b64 = (b: Uint8Array | string) => { const u = typeof b === 'string' ? new TextEncoder().encode(b) : b; let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
let passe = { valor: '', ate: 0 }
async function acesso(): Promise<string> {
  if (Date.now() < passe.ate) return passe.valor
  if (!env('GOOGLE_CONTA')) throw new Falha('sem_chave')
  let corpo: string
  try {
    const c = JSON.parse(env('GOOGLE_CONTA')), agora = Math.floor(Date.now() / 1000)
    const der = Uint8Array.from(atob(c.private_key.replace(/-----[^-]+-----|\s/g, '')), (x) => x.charCodeAt(0))
    const k = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
    const texto = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: c.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3600 }))
    corpo = texto + '.' + b64(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, new TextEncoder().encode(texto))))
  } catch (e) { throw new Falha('chave_ruim', String(e)) }
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: corpo }) }), t = await r.text()
  if (!r.ok) throw new Falha(r.status < 500 ? 'chave_ruim' : 'google_fora', t.slice(0, 200))
  const j = JSON.parse(t); passe = { valor: j.access_token, ate: Date.now() + (j.expires_in - 120) * 1000 }; return passe.valor
}
const loja = async (caminho: string, o: RequestInit = {}) => fetch(`https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACOTE}/purchases/${caminho}`, { ...o, headers: { Authorization: 'Bearer ' + await acesso(), 'Content-Type': 'application/json' } })

const ESTADO: Record<string, string> = { ACTIVE: 'ativa', CANCELED: 'cancelada', IN_GRACE_PERIOD: 'carencia', ON_HOLD: 'suspensa', PAUSED: 'pausada', PENDING: 'pendente', EXPIRED: 'vencida', PENDING_PURCHASE_CANCELED: 'vencida' }
/** O que o Google diz de um recibo; null se ele não existe. */
async function recibo(token: string) {
  const r = await loja('subscriptionsv2/tokens/' + encodeURIComponent(token)), t = await r.text()
  if (r.ok) return JSON.parse(t)
  if (r.status === 401 || r.status === 403) throw new Falha('sem_permissao', t.slice(0, 300))
  if (r.status === 404 && /applicationNotFound|No application was found/i.test(t)) throw new Falha('sem_app')
  if (r.status === 400 || r.status === 404 || r.status === 410) return null
  throw new Falha('google_fora', r.status + ' ' + t.slice(0, 200))
}

// ---------- Banco ----------
async function banco(f: string, o: unknown) {
  const r = await fetch(`${URL_BASE}/rest/v1/rpc/${f}`, { method: 'POST', headers: { apikey: SECRETA, Authorization: 'Bearer ' + SECRETA, 'Content-Type': 'application/json' }, body: JSON.stringify(o) }), t = await r.text()
  if (!r.ok) throw new Falha('banco', r.status + ' ' + t.slice(0, 300)); return t ? JSON.parse(t) : null
}

async function conferir(dono: string, token: string, guardado: boolean): Promise<string> {
  const g = await recibo(token)
  if (!g) { if (guardado) await banco('loja_gravar', { p_dono: dono, p_token: token, p_anterior: null, p_conta: null, p_plano: null, p_estado: 'vencida', p_vence: null, p_renova: false, p_teste: false }); return 'nada' }
  const item = (g.lineItems ?? []).find((x: { productId: string }) => x.productId === PRODUTO); if (!item) return 'nada'
  const estado = ESTADO[String(g.subscriptionState ?? '').replace('SUBSCRIPTION_STATE_', '')] ?? 'vencida'
  const r = await banco('loja_gravar', { p_dono: dono, p_token: token, p_anterior: g.linkedPurchaseToken ?? null, p_conta: g.externalAccountIdentifiers?.obfuscatedExternalAccountId ?? null, p_plano: item.offerDetails?.basePlanId ?? '', p_estado: estado, p_vence: item.expiryTime ?? null, p_renova: !!item.autoRenewingPlan?.autoRenewEnabled, p_teste: 'testPurchase' in g })
  if (r !== 'ok') return r
  const vale = ['ativa', 'cancelada', 'carencia'].includes(estado) && Date.parse(item.expiryTime) > Date.now()
  // Sem esta confirmação em 3 dias, o Google devolve o dinheiro. Só confirma depois de o Premium estar gravado.
  if (vale && g.acknowledgementState !== 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED') {
    const a = await loja(`subscriptions/${PRODUTO}/tokens/${encodeURIComponent(token)}:acknowledge`, { method: 'POST', body: '{}' }), t = await a.text()
    if (!a.ok) throw new Falha('confirmar', a.status + ' ' + t.slice(0, 200))
  }
  return vale ? 'ativa' : estado
}

export async function atende(req: Request): Promise<Response> {
  if (req.method !== 'POST') return diz({ ok: false, motivo: 'metodo' }, 405)
  try {
    const auth = req.headers.get('Authorization') ?? '', q = await fetch(URL_BASE + '/auth/v1/user', { headers: { apikey: PUBLICA, Authorization: auth } })
    if (!q.ok) { await q.body?.cancel(); return diz({ ok: false, motivo: 'entrar' }, q.status >= 500 ? 502 : 401) }
    const eu: string = (await q.json()).id, p = await req.json().catch(() => ({}))
    // Um recibo inventado basta para saber se a chave e a permissão funcionam.
    if (p.acao === 'pronta') { await recibo('conferindo-a-permissao'); return diz({ ok: true }) }
    if (p.acao !== 'conferir') return diz({ ok: false, motivo: 'acao' }, 400)
    const meus: string[] = await banco('loja_recibos', { p_dono: eu }) ?? [], novos = (Array.isArray(p.tokens) ? p.tokens : []).filter((x: unknown) => typeof x === 'string' && x.length > 10 && x.length < 2000).slice(0, 5)
    const R: string[] = []; for (const t of new Set<string>([...novos, ...meus])) R.push(await conferir(eu, t, meus.includes(t)))
    return diz({ ok: true, resultado: ['ativa', 'pendente', 'outra_conta', 'suspensa'].find((x) => R.includes(x)) ?? 'nada' })
  } catch (e) {
    console.error(e); const m = e instanceof Falha ? e.motivo : 'erro'
    return diz({ ok: false, motivo: m }, ['sem_chave', 'chave_ruim', 'sem_permissao', 'sem_app'].includes(m) ? 200 : 502)
  }
}
if (import.meta.main) Deno.serve(atende)
