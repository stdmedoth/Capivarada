package app.capivarada

import android.content.Context
import android.net.Uri
import com.android.installreferrer.api.InstallReferrerClient
import com.android.installreferrer.api.InstallReferrerStateListener

/** Código de quem convidou, por dois caminhos: o link aberto com o app instalado, ou a Play Store depois de instalar. */
object Convite {
    private val CODIGO = Regex("[2-9a-z]{8}")
    private val PUZZLE = Regex("[A-Za-z0-9_-]{40,900}")

    fun doLink(uri: Uri?): String? {
        if (uri == null || uri.scheme != "app.capivarada" || uri.host != "convite") return null
        return uri.lastPathSegment?.takeIf { CODIGO.matches(it) }
    }

    /** Problema que alguém mandou. A tela confere o conteúdo antes de abrir. */
    fun doPuzzle(uri: Uri?): String? {
        if (uri == null || uri.scheme != "app.capivarada" || uri.host != "puzzle") return null
        return uri.lastPathSegment?.takeIf { PUZZLE.matches(it) }
    }

    /** A Play Store guarda o que veio no link da loja. Pergunta uma vez só, na primeira abertura. */
    fun daLoja(contexto: Context, chegou: (String) -> Unit) {
        val prefs = contexto.getSharedPreferences("convite", Context.MODE_PRIVATE)
        if (prefs.getBoolean("lido", false)) return
        try {
            val loja = InstallReferrerClient.newBuilder(contexto).build()
            loja.startConnection(object : InstallReferrerStateListener {
                override fun onInstallReferrerSetupFinished(resposta: Int) {
                    try {
                        if (resposta == InstallReferrerClient.InstallReferrerResponse.OK) {
                            Regex("convite[=-]([2-9a-z]{8})").find(Uri.decode(loja.installReferrer.installReferrer ?: ""))?.let { chegou(it.groupValues[1]) }
                        }
                        if (resposta != InstallReferrerClient.InstallReferrerResponse.SERVICE_UNAVAILABLE) prefs.edit().putBoolean("lido", true).apply()
                        loja.endConnection()
                    } catch (e: Exception) {
                        // Sem Play Store ou com ela ocupada: o convite ainda pode vir pelo link.
                    }
                }

                override fun onInstallReferrerServiceDisconnected() = Unit
            })
        } catch (e: Exception) {
            // Mesmo caso: o app abre normalmente.
        }
    }
}
