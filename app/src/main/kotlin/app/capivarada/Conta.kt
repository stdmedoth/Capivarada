package app.capivarada

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.util.Base64
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.security.SecureRandom

/**
 * Entrada com e-mail e senha ou com Google, pelo Supabase, e acesso aos dados da pessoa.
 * O endereço e a chave pública do projeto ficam em assets/nuvem.json. Vazios, a conta não aparece no app.
 */
class Conta(private val tela: MainActivity, private val cofre: Cofre) {
    class Resposta(val status: Int, val corpo: String)

    private val prefs = tela.getSharedPreferences("conta", Context.MODE_PRIVATE)
    private val url: String
    private val chave: String
    private val comGoogle: Boolean

    init {
        val cfg = try {
            JSONObject(tela.assets.open("nuvem.json").use { it.readBytes() }.toString(Charsets.UTF_8))
        } catch (e: Exception) {
            JSONObject()
        }
        url = cfg.optString("url").trim().trimEnd('/')
        chave = cfg.optString("chave").trim()
        comGoogle = cfg.optString("google", "true") != "false"
    }

    fun ligada(): Boolean = url.startsWith("https://") && chave.isNotEmpty()

    /** O Google aparece se está ligado no servidor. Sem resposta ainda, vale o que se sabia, ou o nuvem.json. */
    fun google(): Boolean = prefs.getBoolean("google", comGoogle)

    /** Pergunta ao servidor se a entrada com Google está ligada e avisa a tela se mudou. */
    fun conferirGoogle() {
        if (!ligada()) return
        Thread {
            val r = http("GET", "$url/auth/v1/settings", "", null)
            val tem = try {
                if (r.status == 200) JSONObject(r.corpo).getJSONObject("external").optBoolean("google") else null
            } catch (e: Exception) {
                null
            }
            if (tem != null && tem != google()) {
                prefs.edit().putBoolean("google", tem).apply()
                tela.js("window.__google && __google()")
            }
        }.start()
    }

    /** {id, email, name} de quem entrou, ou vazio. */
    fun quem(): String = if (cofre.ler(SESSAO).isEmpty()) "" else prefs.getString("quem", "") ?: ""

    /** Abre o Google no navegador. A volta chega em [voltou] pelo endereço app.capivarada://login. */
    fun entrar() {
        val desafio = novoDesafio("segredo")
        val ir = Uri.parse("$url/auth/v1/authorize").buildUpon()
            .appendQueryParameter("provider", "google")
            .appendQueryParameter("redirect_to", VOLTA)
            .appendQueryParameter("code_challenge", desafio)
            .appendQueryParameter("code_challenge_method", "s256")
            .build()
        if (!tela.abrirFora(Intent(Intent.ACTION_VIEW, ir))) avisar(false, "Não achei um navegador para abrir o login.")
    }

    /** Guarda um segredo novo neste aparelho e devolve o desafio que vai no pedido. */
    private fun novoDesafio(nome: String): String {
        val bytes = ByteArray(48)
        SecureRandom().nextBytes(bytes)
        val segredo = b64(bytes)
        prefs.edit().putString(nome, segredo).apply()
        return b64(MessageDigest.getInstance("SHA-256").digest(segredo.toByteArray(Charsets.US_ASCII)))
    }

    /** Entra com e-mail e senha, ou cria a conta. A senha só passa por aqui; nunca é gravada. */
    fun entrarEmail(email: String, senha: String, criar: Boolean) {
        Thread {
            val dados = JSONObject().put("email", email).put("password", senha)
            val volta = Uri.encode(VOLTA)
            val r = http("POST", if (criar) "$url/auth/v1/signup?redirect_to=$volta" else "$url/auth/v1/token?grant_type=password", dados.toString(), null)
            when {
                r.status in 200..299 && guardar(r.corpo) -> avisar(true, "")
                r.status in 200..299 -> tela.js("__confirme()")
                else -> avisar(false, erro(r))
            }
        }.start()
    }

    /** Manda o e-mail com o link para criar outra senha. O link só funciona aberto neste aparelho. */
    fun recuperar(email: String) {
        val dados = JSONObject().put("email", email).put("code_challenge", novoDesafio("segredo_senha")).put("code_challenge_method", "s256")
        Thread {
            val r = http("POST", "$url/auth/v1/recover?redirect_to=${Uri.encode(VOLTA_SENHA)}", dados.toString(), null)
            tela.js("__recuperar(${r.status in 200..299},${JSONObject.quote(if (r.status in 200..299) "" else erro(r))})")
        }.start()
    }

    fun novaSenha(senha: String) {
        Thread {
            val token = acesso(false)
            val r = if (token == null) Resposta(401, "") else http("PUT", "$url/auth/v1/user", JSONObject().put("password", senha).toString(), token)
            tela.js("__senha(${r.status == 200},${JSONObject.quote(if (r.status == 200) "" else erro(r))})")
        }.start()
    }

    private fun erro(r: Resposta): String {
        val codigo = try {
            JSONObject(r.corpo).let { it.optString("error_code").ifEmpty { it.optString("code") } }
        } catch (e: Exception) {
            ""
        }
        return when {
            r.status == 0 -> "Sem conexão. Tente de novo."
            codigo == "invalid_credentials" -> "E-mail ou senha não conferem."
            codigo == "email_not_confirmed" -> "Confirme seu e-mail pelo link que enviamos e tente de novo."
            codigo == "user_already_exists" || codigo == "email_exists" -> "Este e-mail já tem conta. Toque em Entrar."
            codigo == "weak_password" -> "Senha fraca. Use pelo menos 8 caracteres, com letras e números."
            codigo == "same_password" -> "A senha nova precisa ser diferente da atual."
            codigo == "email_address_invalid" || codigo == "validation_failed" -> "Confira o e-mail digitado."
            codigo == "email_address_not_authorized" -> "O envio de e-mails do app ainda não foi configurado."
            codigo == "signup_disabled" || codigo == "email_provider_disabled" -> "O cadastro por e-mail está desligado."
            r.status == 429 -> "Muitas tentativas. Espere alguns minutos."
            else -> "Não deu certo (erro ${r.status})."
        }
    }

    /** Trata a volta do navegador. Só vale com o segredo que ficou neste aparelho. */
    fun voltou(uri: Uri?) {
        if (uri == null || !ligada() || uri.scheme != "app.capivarada" || uri.host != "login") return
        val senha = uri.path == "/senha"
        val codigo = uri.getQueryParameter("code")
        // Link de confirmação de cadastro: o e-mail já foi confirmado no servidor. Nada que veio no link vira sessão.
        val resto = uri.fragment ?: ""
        if (codigo == null && "type=signup" in resto) {
            avisar(false, "E-mail confirmado. Agora entre com sua senha.")
            return
        }
        if (codigo == null && "error_code=otp_expired" in resto) {
            avisar(false, "Esse link venceu ou já foi usado. Peça outro.")
            return
        }
        val nome = if (senha) "segredo_senha" else "segredo"
        val segredo = prefs.getString(nome, null)
        if (segredo == null) {
            if (senha) avisar(false, "Abra o link no mesmo celular em que você pediu a senha nova.")
            return
        }
        prefs.edit().remove(nome).apply()
        if (codigo == null) {
            val motivo = uri.getQueryParameter("error_description")
            avisar(false, if (motivo == null || uri.getQueryParameter("error") == "access_denied") "O login foi cancelado." else "O login não deu certo: $motivo")
            return
        }
        Thread {
            val pedido = JSONObject().put("auth_code", codigo).put("code_verifier", segredo)
            val r = http("POST", "$url/auth/v1/token?grant_type=pkce", pedido.toString(), null)
            val ok = r.status == 200 && guardar(r.corpo)
            if (ok && senha) tela.js("__novaSenha()")
            avisar(ok, if (ok) "" else if (r.status == 0) "Sem conexão para concluir o login." else "Não consegui concluir o login.")
        }.start()
    }

    fun sair() {
        val token = sessao()?.optString("acesso")
        cofre.guardar(SESSAO, "")
        prefs.edit().remove("quem").apply()
        if (token != null) Thread { http("POST", "$url/auth/v1/logout?scope=local", "{}", token) }.start()
    }

    /** Pede algo ao servidor em nome de quem entrou. [caminho] é relativo a /rest/v1/. Com "fn/" na frente, é uma função do servidor. */
    fun pedir(metodo: String, caminho: String, corpo: String): Resposta {
        if (!ligada()) return Resposta(0, "")
        val destino = if (caminho.startsWith("fn/")) "$url/functions/v1/${caminho.removePrefix("fn/")}" else "$url/rest/v1/$caminho"
        // Limites são públicos e aparecem antes do login.
        if (caminho == "rpc/config_publica") return http(metodo, destino, corpo, null)
        val token = acesso(false) ?: return Resposta(401, "")
        val r = http(metodo, destino, corpo, token)
        if (r.status != 401) return r
        val novo = acesso(true) ?: return r
        return http(metodo, destino, corpo, novo)
    }

    /** Token válido; renova quando falta menos de um minuto. Um pedido por vez, porque cada renovação só vale uma vez. */
    @Synchronized
    private fun acesso(forcar: Boolean): String? {
        val s = sessao() ?: return null
        if (!forcar && s.optLong("vence") - 60 > System.currentTimeMillis() / 1000) return s.optString("acesso")
        val r = http("POST", "$url/auth/v1/token?grant_type=refresh_token", JSONObject().put("refresh_token", s.optString("renovar")).toString(), null)
        if (r.status == 200 && guardar(r.corpo)) return sessao()?.optString("acesso")
        if (r.status in 400..499 && r.status != 429) cofre.guardar(SESSAO, "")
        return null
    }

    private fun sessao(): JSONObject? = cofre.ler(SESSAO).takeIf { it.isNotEmpty() }?.let { JSONObject(it) }

    private fun guardar(corpo: String): Boolean = try {
        val j = JSONObject(corpo)
        val vence = System.currentTimeMillis() / 1000 + j.getLong("expires_in")
        cofre.guardar(SESSAO, JSONObject().put("acesso", j.getString("access_token")).put("renovar", j.getString("refresh_token")).put("vence", vence).toString())
        val u = j.getJSONObject("user")
        val nome = u.optJSONObject("user_metadata")?.optString("full_name") ?: ""
        prefs.edit().putString("quem", JSONObject().put("id", u.getString("id")).put("email", u.optString("email")).put("name", nome).toString()).apply()
        true
    } catch (e: Exception) {
        false
    }

    private fun http(metodo: String, destino: String, corpo: String, token: String?): Resposta = try {
        val c = URL(destino).openConnection() as HttpURLConnection
        c.requestMethod = metodo
        c.connectTimeout = 15000
        c.readTimeout = 40000
        c.setRequestProperty("apikey", chave)
        c.setRequestProperty("Accept", "application/json")
        if (token != null) c.setRequestProperty("Authorization", "Bearer $token")
        if (metodo == "POST" || metodo == "PUT") {
            c.setRequestProperty("Content-Type", "application/json")
            if ("/rest/v1/rpc/" !in destino) c.setRequestProperty("Prefer", "resolution=merge-duplicates,return=minimal")
            c.doOutput = true
            c.outputStream.use { it.write(corpo.toByteArray(Charsets.UTF_8)) }
        }
        val status = c.responseCode
        val texto = (if (status < 400) c.inputStream else c.errorStream)?.use { it.readBytes().toString(Charsets.UTF_8) } ?: ""
        c.disconnect()
        Resposta(status, texto)
    } catch (e: IOException) {
        Resposta(0, "")
    }

    private fun avisar(ok: Boolean, texto: String) = tela.js("__login($ok,${JSONObject.quote(texto)})")

    private fun b64(b: ByteArray): String = Base64.encodeToString(b, Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)

    private companion object {
        const val SESSAO = "sessao"
        const val VOLTA = "app.capivarada://login"
        const val VOLTA_SENHA = "app.capivarada://login/senha"
    }
}
