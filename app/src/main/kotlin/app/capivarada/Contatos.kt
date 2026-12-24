package app.capivarada

import android.content.ContentResolver
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.ContactsContract
import org.json.JSONArray
import org.json.JSONObject
import java.security.MessageDigest

/**
 * Contatos sem pedir acesso à agenda: quem abre a lista é o próprio Android, e o app recebe só quem a pessoa tocou.
 * Do Android 17 em diante dá para marcar vários. Antes disso, um de cada vez.
 */
object Contatos {
    private const val TELEFONE = ContactsContract.CommonDataKinds.Phone.CONTENT_ITEM_TYPE
    private const val EMAIL = ContactsContract.CommonDataKinds.Email.CONTENT_ITEM_TYPE

    fun pedidos(tipo: String): List<Intent> {
        val antigo = Intent(Intent.ACTION_PICK, if (tipo == "email") ContactsContract.CommonDataKinds.Email.CONTENT_URI else ContactsContract.CommonDataKinds.Phone.CONTENT_URI)
        return listOfNotNull(novo(), antigo)
    }

    /** O app compila para o Android 16, então os nomes do seletor novo são lidos do sistema na hora. */
    private fun novo(): Intent? {
        if (Build.VERSION.SDK_INT < 37) return null
        return try {
            val c = Class.forName("android.provider.ContactsPickerSessionContract")
            fun nome(k: String) = c.getField(k).get(null) as String
            Intent(nome("ACTION_PICK_CONTACTS"))
                .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                .putExtra(nome("EXTRA_PICK_CONTACTS_SELECTION_LIMIT"), 50)
                .putStringArrayListExtra(nome("EXTRA_PICK_CONTACTS_REQUESTED_DATA_FIELDS"), arrayListOf(TELEFONE, EMAIL))
        } catch (e: Exception) {
            null
        }
    }

    /** [{n: nome, t: [telefones], e: [e-mails embaralhados]}]. O e-mail em si não sai daqui. */
    fun ler(resolver: ContentResolver, uri: Uri): JSONArray {
        val gente = LinkedHashMap<String, JSONObject>()
        val colunas = arrayOf(
            ContactsContract.Data.LOOKUP_KEY,
            ContactsContract.Data.DISPLAY_NAME_PRIMARY,
            ContactsContract.Data.MIMETYPE,
            ContactsContract.Data.DATA1
        )
        resolver.query(uri, colunas, null, null, null)?.use { c ->
            while (c.moveToNext()) {
                val valor = c.getString(3) ?: continue
                val p = gente.getOrPut(c.getString(0) ?: valor) {
                    JSONObject().put("n", c.getString(1) ?: valor).put("t", JSONArray()).put("e", JSONArray())
                }
                when (c.getString(2)) {
                    TELEFONE -> p.getJSONArray("t").put(valor)
                    EMAIL -> p.getJSONArray("e").put(embaralhar(valor))
                }
            }
        }
        return JSONArray(gente.values)
    }

    private fun embaralhar(email: String): String =
        MessageDigest.getInstance("SHA-256").digest(email.trim().lowercase().toByteArray(Charsets.UTF_8))
            .joinToString("") { "%02x".format(it) }
}
