package app.capivarada

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.database.Cursor
import android.database.MatrixCursor
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.provider.OpenableColumns
import java.io.File
import java.io.FileNotFoundException

/**
 * Empresta o cartão de compartilhar para o app que a pessoa escolher (WhatsApp, Instagram...).
 * Só existe uma imagem por vez, só de leitura, e só o app escolhido recebe a permissão.
 */
class Cartoes : ContentProvider() {
    override fun onCreate(): Boolean = true

    override fun getType(uri: Uri): String = "image/png"

    override fun openFile(uri: Uri, modo: String): ParcelFileDescriptor {
        val f = arquivo(uri) ?: throw FileNotFoundException()
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY)
    }

    override fun query(uri: Uri, colunas: Array<String>?, filtro: String?, valores: Array<String>?, ordem: String?): Cursor? {
        val f = arquivo(uri) ?: return null
        val quais = colunas ?: arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE)
        val c = MatrixCursor(quais)
        c.addRow(quais.map {
            when (it) {
                OpenableColumns.DISPLAY_NAME -> "capivarada.png"
                OpenableColumns.SIZE -> f.length()
                else -> null
            }
        }.toTypedArray())
        return c
    }

    private fun arquivo(uri: Uri): File? {
        val nome = uri.lastPathSegment ?: return null
        if (!NOME.matches(nome)) return null
        return File(pasta(context ?: return null), nome).takeIf { it.exists() }
    }

    override fun insert(uri: Uri, valores: ContentValues?): Uri? = null
    override fun update(uri: Uri, valores: ContentValues?, filtro: String?, args: Array<String>?): Int = 0
    override fun delete(uri: Uri, filtro: String?, args: Array<String>?): Int = 0

    companion object {
        private val NOME = Regex("cartao-[0-9]+\\.png")

        private fun pasta(c: Context) = File(c.cacheDir, "cartoes").apply { mkdirs() }

        /** Nome novo a cada vez: alguns apps guardam a imagem antiga pelo endereço. */
        fun guardar(c: Context, bytes: ByteArray): Uri {
            val dir = pasta(c)
            dir.listFiles()?.sortedByDescending { it.name }?.drop(2)?.forEach { it.delete() }
            val nome = "cartao-${System.currentTimeMillis()}.png"
            File(dir, nome).writeBytes(bytes)
            return Uri.parse("content://${c.packageName}.cartoes/$nome")
        }
    }
}
