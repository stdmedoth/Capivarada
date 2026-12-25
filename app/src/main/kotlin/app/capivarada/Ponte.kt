package app.capivarada

import android.content.ClipData
import android.content.Intent
import android.net.Uri
import android.speech.tts.TextToSpeech
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.MimeTypeMap
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.security.MessageDigest

/** Tudo que as telas podem pedir ao Android. Aparece para elas como `Native`. */
class Ponte(private val tela: MainActivity) {
    private val banco = Banco(tela)
    private val cofre = Cofre(tela)
    val conta = Conta(tela, cofre)
    val voz = Voz(tela.applicationContext) { tela.js("window.__semVoz?.()") }
    val loja = Loja(tela)
    private val midia = File(tela.filesDir, "midia").apply { mkdirs() }

    @JavascriptInterface
    fun loadAll(tipo: String): String = banco.lerTudo(tipo)

    @JavascriptInterface
    fun putMany(tipo: String, pares: String) = banco.gravar(tipo, pares)

    @JavascriptInterface
    fun del(tipo: String, ids: String) = banco.apagar(tipo, ids)

    @JavascriptInterface
    fun mediaPut(nome: String, b64: String) {
        arquivo(nome).writeBytes(Base64.decode(b64, Base64.DEFAULT))
    }

    @JavascriptInterface
    fun mediaGet(nome: String): String {
        val f = arquivo(nome)
        if (!f.exists()) return ""
        val ext = nome.substringAfterLast('.', "").lowercase()
        val mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext) ?: "application/octet-stream"
        return "data:$mime;base64," + Base64.encodeToString(f.readBytes(), Base64.NO_WRAP)
    }

    /** Entrega o que vai dentro do APK: a engine e os problemas. Vazio se o arquivo não existe. */
    @JavascriptInterface
    fun asset(nome: String): String = try {
        Base64.encodeToString(tela.assets.open(nome).use { it.readBytes() }, Base64.NO_WRAP)
    } catch (e: IOException) {
        ""
    }

    /** Busca as partidas públicas no Chess.com ou no Lichess. A resposta chega em __rede. */
    @JavascriptInterface
    fun rede(pedido: String, endereco: String) {
        Thread {
            val r = Rede.buscar(endereco)
            tela.js("__rede(${JSONObject.quote(pedido)},${r.status},${JSONObject.quote(r.corpo)})")
        }.start()
    }

    @JavascriptInterface
    fun cloudOn(): Boolean = conta.ligada()

    @JavascriptInterface
    fun account(): String = conta.quem()

    @JavascriptInterface
    fun login() = conta.entrar()

    @JavascriptInterface
    fun google(): Boolean = conta.google()

    @JavascriptInterface
    fun conferirGoogle() = conta.conferirGoogle()

    @JavascriptInterface
    fun entrarEmail(email: String, senha: String, criar: Boolean) = conta.entrarEmail(email, senha, criar)

    @JavascriptInterface
    fun recuperar(email: String) = conta.recuperar(email)

    @JavascriptInterface
    fun novaSenha(senha: String) = conta.novaSenha(senha)

    /** Preços da assinatura, com o valor que a Play Store cobra desta pessoa. A resposta chega em __loja('planos'). */
    @JavascriptInterface
    fun lojaPlanos() = loja.planos()

    /** Abre a compra da Play Store. [dono] é um código embaralhado da conta, sem dado pessoal. */
    @JavascriptInterface
    fun lojaComprar(plano: String, dono: String) = loja.comprar(plano, dono)

    /** Compras ativas nesta conta do Google. A resposta chega em __loja('compras'). */
    @JavascriptInterface
    fun lojaCompras() = loja.compras()

    /** Tela da Play Store em que a pessoa cancela ou muda a forma de pagar. */
    @JavascriptInterface
    fun lojaGerir() = loja.gerir()

    /** E-mail de contato do app, ou vazio se não foi configurado. */
    @JavascriptInterface
    fun contato(): String = BuildConfig.CONTATO

    /** Abre o e-mail já escrito para o contato do app. Quem envia é sempre a pessoa. */
    @JavascriptInterface
    fun escrever(assunto: String, texto: String): Boolean {
        val para = "mailto:" + BuildConfig.CONTATO + "?subject=" + Uri.encode(assunto) + "&body=" + Uri.encode(texto)
        return BuildConfig.CONTATO.isNotEmpty() && tela.abrirFora(Intent(Intent.ACTION_SENDTO, Uri.parse(para)))
    }

    /** Versão do app e do Android, para o relato de um problema. */
    @JavascriptInterface
    fun versao(): String = "Capivarada ${BuildConfig.VERSION_NAME}, Android ${android.os.Build.VERSION.RELEASE}, ${android.os.Build.MANUFACTURER} ${android.os.Build.MODEL}"

    /** Abre um site no navegador. */
    @JavascriptInterface
    fun site(endereco: String) {
        if (endereco.startsWith("https://")) tela.abrirFora(Intent(Intent.ACTION_VIEW, Uri.parse(endereco)))
    }

    /** Abre a folha de compartilhar do Android (WhatsApp, e-mail...). */
    @JavascriptInterface
    fun compartilhar(texto: String) {
        val envio = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto)
        tela.abrirFora(Intent.createChooser(envio, null))
    }

    /** Folha de compartilhar com imagem e texto. Chamada fora da tela, porque a imagem é grande. */
    @JavascriptInterface
    fun compartilharImagem(b64: String, texto: String): Boolean = try {
        val uri = Cartoes.guardar(tela.applicationContext, Base64.decode(b64, Base64.DEFAULT))
        val envio = Intent(Intent.ACTION_SEND).setType("image/png")
            .putExtra(Intent.EXTRA_STREAM, uri)
            .putExtra(Intent.EXTRA_TEXT, texto)
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        envio.clipData = ClipData.newRawUri("Capivarada", uri)
        tela.abrirFora(Intent.createChooser(envio, null).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
    } catch (e: Exception) {
        false
    }

    /** Página de convite deste app, ou vazio se o código foi compilado fora do GitHub. */
    @JavascriptInterface
    fun pagina(): String = BuildConfig.PAGINA

    /** Abre a lista de contatos do Android. Quem for tocado chega em __contatos. */
    @JavascriptInterface
    fun contatos(tipo: String) = tela.escolherContatos(tipo)

    /** Abre a conversa já escrita. Quem aperta enviar é sempre a pessoa. */
    @JavascriptInterface
    fun mensagem(por: String, numero: String, texto: String): Boolean {
        val n = numero.filter { it.isDigit() }
        return if (por == "sms") tela.abrirFora(Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:" + Uri.encode(numero))).putExtra("sms_body", texto))
        else tela.abrirFora(Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/$n?text=" + Uri.encode(texto))))
    }

    @JavascriptInterface
    fun copiar(texto: String) = tela.copiar(texto)

    @JavascriptInterface
    fun logout() = conta.sair()

    @JavascriptInterface
    fun cloud(pedido: String, metodo: String, caminho: String, corpo: String) {
        Thread {
            val r = conta.pedir(metodo, caminho, corpo)
            tela.js("__cloud(${JSONObject.quote(pedido)},${r.status},${JSONObject.quote(r.corpo)})")
        }.start()
    }

    /** Dono e nome do repositório de onde saiu este APK. */
    @JavascriptInterface
    fun codigo(): String = BuildConfig.CODIGO

    @JavascriptInterface
    fun falar(texto: String, lingua: String, devagar: Boolean) = voz.falar(texto, lingua, devagar)

    @JavascriptInterface
    fun calar() = voz.calar()

    /** Tela do Android para instalar vozes. */
    @JavascriptInterface
    fun vozInstalar() {
        tela.abrirFora(Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA))
    }

    /** Troca o plano de lembretes. */
    @JavascriptInterface
    fun lembretes(plano: String) = Avisos.gravar(tela.applicationContext, plano)

    /** "sim" quando os avisos podem aparecer. */
    @JavascriptInterface
    fun avisoEstado(): String = if (Avisos.permitido(tela)) "sim" else "nao"

    /** Pede a permissão do Android; a resposta chega em __aviso. */
    @JavascriptInterface
    fun avisoPedir() = tela.pedirAviso()

    @JavascriptInterface
    fun avisoTeste(titulo: String, texto: String) = Avisos.mostrar(tela, titulo, texto, Avisos.TESTE)

    @JavascriptInterface
    fun avisoAjustes() = tela.ajustesDeAviso()

    /** Mantém a tela acesa enquanto há um tabuleiro para pensar. */
    @JavascriptInterface
    fun acesa(sim: Boolean) = tela.manterAcesa(sim)

    /** Toque leve nas respostas. Usa a vibração do sistema, sem permissão extra. */
    @JavascriptInterface
    fun toque(tipo: String) = tela.vibrar(tipo)

    @JavascriptInterface
    fun save(nome: String, texto: String) = tela.salvarComo(nome, texto)

    @JavascriptInterface
    fun bars(cor: String, fundoClaro: Boolean) = tela.pintarBarras(cor, fundoClaro)

    /** O nome vem da tela, então nunca vira caminho direto. */
    private fun arquivo(nome: String): File {
        val hash = MessageDigest.getInstance("SHA-256").digest(nome.toByteArray(Charsets.UTF_8))
        return File(midia, hash.joinToString("") { "%02x".format(it) })
    }
}
