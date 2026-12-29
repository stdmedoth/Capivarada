package app.capivarada

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.graphics.Color
import android.media.AudioManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.WindowInsets
import android.view.WindowManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout

class MainActivity : Activity() {
    private lateinit var web: WebView
    private var escolha: ValueCallback<Array<Uri>>? = null
    private var aSalvar: String? = null
    private lateinit var ponte: Ponte

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(estado: Bundle?) {
        super.onCreate(estado)
        // Dentro do app, as teclas de volume mexem no som do app, e não no toque do telefone.
        volumeControlStream = AudioManager.STREAM_MUSIC
        web = WebView(this)
        web.setBackgroundColor(Color.TRANSPARENT)
        web.overScrollMode = View.OVER_SCROLL_NEVER
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.textZoom = 100
        // Sem isto o WebView segura o som até um toque.
        web.settings.mediaPlaybackRequiresUserGesture = false
        ponte = Ponte(this)
        web.addJavascriptInterface(ponte, "Native")

        web.webViewClient = object : WebViewClient() {
            // Volta do login que chegou com o app fechado: espera a tela existir para avisar.
            override fun onPageFinished(view: WebView, url: String) {
                val volta = intent?.data
                intent?.data = null
                ponte.conta.voltou(volta)
                convite(volta)
                Convite.daLoja(applicationContext) { js("__convite('$it')") }
                veioDoAviso(intent)
            }

            // Com pouca memória, o Android pode encerrar a página. Sem isto o app fecharia junto: aqui ele só recarrega.
            override fun onRenderProcessGone(view: WebView, detalhe: RenderProcessGoneDetail): Boolean {
                if (!isFinishing) recreate()
                return true
            }

            // Links dentro de cartões abrem no navegador; nada de fora carrega aqui dentro.
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                if (uri.scheme == "https" || uri.scheme == "http") abrir(Intent(Intent.ACTION_VIEW, uri))
                return true
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                view: WebView,
                retorno: ValueCallback<Array<Uri>>,
                params: FileChooserParams
            ): Boolean {
                escolha?.onReceiveValue(null)
                escolha = retorno
                val tipo = params.acceptTypes.singleOrNull()?.takeIf { it.startsWith("image/") } ?: "*/*"
                val pedir = Intent(Intent.ACTION_GET_CONTENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(tipo)
                if (!abrir(pedir, ESCOLHER)) {
                    escolha = null
                    return false
                }
                return true
            }
        }
        val moldura = FrameLayout(this)
        moldura.addView(web, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        // A partir do Android 15 o app ocupa a tela toda: a moldura reserva o espaço das barras, do recorte e do teclado.
        if (Build.VERSION.SDK_INT >= 35) moldura.setOnApplyWindowInsetsListener { v, i ->
            val m = i.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout() or WindowInsets.Type.ime())
            v.setPadding(m.left, m.top, m.right, m.bottom)
            WindowInsets.CONSUMED
        }
        setContentView(moldura)
        web.loadUrl("file:///android_asset/index.html")
    }

    override fun onNewIntent(novo: Intent) {
        super.onNewIntent(novo)
        ponte.conta.voltou(novo.data)
        convite(novo.data)
        veioDoAviso(novo)
    }

    private fun convite(uri: Uri?) {
        Convite.doLink(uri)?.let { js("__convite('$it')") }
        Convite.doPuzzle(uri)?.let { js("__puzzle('$it')") }
    }

    fun escolherContatos(tipo: String) = runOnUiThread {
        if (Contatos.pedidos(tipo).none { abrir(it, CONTATOS) }) js("__contatos(null)")
    }

    /** Tocou no lembrete: abre direto na revisão. A ação é apagada para não repetir quando a tela recarrega. */
    private fun veioDoAviso(pedido: Intent?) {
        if (pedido?.action != "app.capivarada.ESTUDAR") return
        pedido.action = Intent.ACTION_MAIN
        js("__abrir('estudar')")
    }

    /** A partir do Android 13 é preciso pedir. Quem já recusou duas vezes só libera pelos ajustes do sistema. */
    fun pedirAviso() = runOnUiThread {
        if (Build.VERSION.SDK_INT >= 33 && !Avisos.permitido(this)) requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), AVISAR)
        else js("__aviso(${Avisos.permitido(this)})")
    }

    fun ajustesDeAviso() = runOnUiThread {
        abrir(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName))
    }

    override fun onRequestPermissionsResult(codigo: Int, permissoes: Array<String>, respostas: IntArray) {
        super.onRequestPermissionsResult(codigo, permissoes, respostas)
        if (codigo == AVISAR) js("__aviso(${Avisos.permitido(this)})")
    }

    fun copiar(texto: String) = runOnUiThread {
        val area = getSystemService(CLIPBOARD_SERVICE) as ClipboardManager
        area.setPrimaryClip(ClipData.newPlainText("Capivarada", texto))
    }

    fun abrirFora(pedido: Intent): Boolean = abrir(pedido)

    fun js(codigo: String) = runOnUiThread { web.evaluateJavascript(codigo, null) }

    fun salvarComo(nome: String, texto: String) = runOnUiThread {
        aSalvar = texto
        val pedir = Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json")
            .putExtra(Intent.EXTRA_TITLE, nome)
        if (!abrir(pedir, SALVAR)) js("__saved(false)")
    }

    fun manterAcesa(sim: Boolean) = runOnUiThread {
        if (sim) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    /** "sim", "nao", "forte" ou "leve". Respeita a opção de toque do Android. */
    fun vibrar(tipo: String) = runOnUiThread {
        val novo = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
        web.performHapticFeedback(
            when (tipo) {
                "sim" -> if (novo) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.VIRTUAL_KEY
                "nao" -> if (novo) HapticFeedbackConstants.REJECT else HapticFeedbackConstants.LONG_PRESS
                "forte" -> HapticFeedbackConstants.LONG_PRESS
                else -> HapticFeedbackConstants.KEYBOARD_TAP
            }
        )
    }

    @Suppress("DEPRECATION")
    fun pintarBarras(cor: String, fundoClaro: Boolean) = runOnUiThread {
        val c = Color.parseColor(cor)
        window.statusBarColor = c
        window.navigationBarColor = c
        window.decorView.setBackgroundColor(c)
        window.decorView.systemUiVisibility =
            if (fundoClaro) View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR else 0
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(codigo: Int, resultado: Int, dados: Intent?) {
        val uri = if (resultado == RESULT_OK) dados?.data else null
        when (codigo) {
            ESCOLHER -> {
                escolha?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
                escolha = null
            }
            CONTATOS -> {
                if (uri == null) return
                Thread {
                    val lista = try {
                        Contatos.ler(contentResolver, uri)
                    } catch (e: Exception) {
                        null
                    }
                    js("__contatos($lista)")
                }.start()
            }
            SALVAR -> {
                val texto = aSalvar
                aSalvar = null
                if (uri == null || texto == null) return
                Thread {
                    val ok = try {
                        contentResolver.openOutputStream(uri)?.use { it.write(texto.toByteArray(Charsets.UTF_8)) } != null
                    } catch (e: Exception) {
                        false
                    }
                    js("__saved($ok)")
                }.start()
            }
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        web.evaluateJavascript("__back()") { tratou -> if (tratou != "true") moveTaskToBack(true) }
    }

    override fun onDestroy() {
        ponte.loja.fechar()
        web.destroy()
        super.onDestroy()
    }

    private fun abrir(intent: Intent, codigo: Int? = null): Boolean = try {
        if (codigo == null) startActivity(intent) else startActivityForResult(intent, codigo)
        true
    } catch (e: ActivityNotFoundException) {
        false
    }

    private companion object {
        const val ESCOLHER = 1
        const val SALVAR = 2
        const val AVISAR = 3
        const val CONTATOS = 5
    }
}
