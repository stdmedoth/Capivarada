package app.capivarada

import android.content.Context
import android.os.Bundle
import android.speech.tts.TextToSpeech
import java.util.Locale

/** Lê as lições com a voz que já vem no Android. Sem internet, se o português estiver instalado. */
class Voz(private val ctx: Context, private val semVoz: () -> Unit) {
    private var tts: TextToSpeech? = null
    private var ligada = false
    private var abrindo = false
    private var espera: (() -> Unit)? = null

    /** A primeira fala liga o serviço e sai assim que ele responde. */
    @Synchronized
    fun falar(texto: String, lingua: String, devagar: Boolean) {
        if (!ligada) {
            espera = { dizer(texto, lingua, devagar) }
            if (!abrindo) {
                abrindo = true
                tts = TextToSpeech(ctx) { r -> abriu(r == TextToSpeech.SUCCESS) }
            }
            return
        }
        dizer(texto, lingua, devagar)
    }

    @Synchronized
    private fun abriu(deu: Boolean) {
        abrindo = false
        ligada = deu
        val fala = espera
        espera = null
        if (deu) fala?.invoke() else semVoz()
    }

    private fun dizer(texto: String, lingua: String, devagar: Boolean) {
        val t = tts ?: return
        val l = Locale.forLanguageTag(lingua)
        if (t.isLanguageAvailable(l) < TextToSpeech.LANG_AVAILABLE) {
            semVoz()
            return
        }
        t.language = l
        t.setSpeechRate(if (devagar) 0.6f else 1f)
        t.speak(texto.take(TextToSpeech.getMaxSpeechInputLength() - 1), TextToSpeech.QUEUE_FLUSH, Bundle(), "fala")
    }

    @Synchronized
    fun calar() {
        espera = null
        tts?.stop()
    }

    @Synchronized
    fun fechar() {
        espera = null
        tts?.shutdown()
        tts = null
        ligada = false
        abrindo = false
    }
}
