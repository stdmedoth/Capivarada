package app.capivarada

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/** Guarda a sessão da conta cifrada com uma chave que nunca sai do Android Keystore. */
class Cofre(ctx: Context) {
    private val prefs = ctx.getSharedPreferences("cofre", Context.MODE_PRIVATE)

    fun guardar(nome: String, valor: String) {
        if (valor.isEmpty()) {
            prefs.edit().remove(nome).apply()
            return
        }
        val cifra = Cipher.getInstance("AES/GCM/NoPadding")
        cifra.init(Cipher.ENCRYPT_MODE, chave())
        val dados = cifra.iv + cifra.doFinal(valor.toByteArray(Charsets.UTF_8))
        prefs.edit().putString(nome, Base64.encodeToString(dados, Base64.NO_WRAP)).apply()
    }

    /** Vazio se não há chave, ou se ela veio de um backup de outro aparelho e não pode ser aberta. */
    fun ler(nome: String): String {
        val texto = prefs.getString(nome, null) ?: return ""
        return try {
            val dados = Base64.decode(texto, Base64.NO_WRAP)
            val cifra = Cipher.getInstance("AES/GCM/NoPadding")
            cifra.init(Cipher.DECRYPT_MODE, chave(), GCMParameterSpec(128, dados, 0, 12))
            String(cifra.doFinal(dados, 12, dados.size - 12), Charsets.UTF_8)
        } catch (e: Exception) {
            ""
        }
    }

    private fun chave(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore")
        ks.load(null)
        (ks.getKey("capivarada", null) as? SecretKey)?.let { return it }
        val gerador = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        gerador.init(
            KeyGenParameterSpec.Builder("capivarada", KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .build()
        )
        return gerador.generateKey()
    }
}
