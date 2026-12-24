package app.capivarada

import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

/** Leitura das partidas públicas. Só fala com os dois sites de xadrez e só lê. */
object Rede {
    class Resposta(val status: Int, val corpo: String)

    private val SITES = setOf("api.chess.com", "lichess.org")

    fun buscar(endereco: String): Resposta {
        val url = try {
            URL(endereco)
        } catch (e: IOException) {
            return Resposta(0, "")
        }
        if (url.protocol != "https" || url.host !in SITES) return Resposta(0, "")
        val c = try {
            url.openConnection() as HttpURLConnection
        } catch (e: IOException) {
            return Resposta(0, "")
        }
        return try {
            c.connectTimeout = 15_000
            // O Lichess entrega as partidas aos poucos, então a espera entre um pedaço e outro é maior.
            c.readTimeout = 60_000
            c.setRequestProperty("User-Agent", "Capivarada/${BuildConfig.VERSION_NAME} (Android)")
            c.setRequestProperty("Accept", if (url.host == "lichess.org") "application/x-ndjson" else "application/json")
            val status = c.responseCode
            val fluxo = if (status in 200..299) c.inputStream else c.errorStream
            Resposta(status, fluxo?.use { it.readBytes().toString(Charsets.UTF_8) } ?: "")
        } catch (e: IOException) {
            Resposta(0, "")
        } finally {
            c.disconnect()
        }
    }
}
