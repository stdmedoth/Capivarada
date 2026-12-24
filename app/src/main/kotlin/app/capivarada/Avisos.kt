package app.capivarada

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.media.AudioAttributes
import android.net.Uri
import org.json.JSONArray
import org.json.JSONObject

/**
 * Lembretes de revisão. A tela monta o plano dos próximos dias ([{t, titulo, texto}]) e grava aqui a cada estudo.
 * Só o próximo aviso fica no alarme; ao tocar, ele marca o seguinte. Funciona sem internet e com o app fechado.
 */
object Avisos {
    /** O aviso de teste tem número próprio, para não sumir quando o plano é regravado. */
    const val TESTE = 8
    // O som de um canal não muda depois de criado: para trocar o áudio, troque também o nome do canal.
    private const val CANAL = "revisao_som1"
    private const val CHAMA = "sequencia_som1"
    private val ANTIGOS = listOf("revisao")
    private const val NUMERO = 7
    private const val VALIDADE = 3 * 60 * 60 * 1000L

    fun gravar(ctx: Context, plano: String) {
        prefs(ctx).edit().putString("plano", plano).apply()
        // Quem acabou de abrir o app não precisa mais do aviso que está na barra.
        gerente(ctx).cancel(NUMERO)
        marcar(ctx)
    }

    /** Hora de um aviso, ou celular reiniciado: mostra o que venceu há pouco e marca o próximo. */
    fun conferir(ctx: Context) {
        val agora = System.currentTimeMillis()
        val lista = ler(ctx)
        var vencido: JSONObject? = null
        for (i in 0 until lista.length()) {
            val a = lista.getJSONObject(i)
            val t = a.getLong("t")
            if (t <= agora && t > agora - VALIDADE && t > prefs(ctx).getLong("ultimo", 0)) vencido = a
        }
        if (vencido != null) {
            prefs(ctx).edit().putLong("ultimo", vencido.getLong("t")).apply()
            mostrar(ctx, vencido.optString("titulo"), vencido.optString("texto"), tipo = vencido.optString("tipo"))
        }
        marcar(ctx)
    }

    fun permitido(ctx: Context): Boolean {
        criarCanais(ctx)
        val canal = gerente(ctx).getNotificationChannel(CANAL)
        return gerente(ctx).areNotificationsEnabled() && canal?.importance != NotificationManager.IMPORTANCE_NONE
    }

    fun mostrar(ctx: Context, titulo: String, texto: String, numero: Int = NUMERO, tipo: String = "dia") {
        if (!permitido(ctx)) return
        val abrir = Intent(ctx, MainActivity::class.java)
            .setAction("app.capivarada.ESTUDAR")
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val toque = PendingIntent.getActivity(ctx, 0, abrir, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val aviso = Notification.Builder(ctx, if (tipo == "risco") CHAMA else CANAL)
            .setSmallIcon(R.drawable.ic_aviso)
            .setColor(0xFF3D50D8.toInt())
            .setLargeIcon(BitmapFactory.decodeResource(ctx.resources, retrato(tipo)))
            .setContentTitle(titulo)
            .setContentText(texto)
            .setStyle(Notification.BigTextStyle().bigText(texto))
            .setContentIntent(toque)
            .setAutoCancel(true)
            .build()
        gerente(ctx).notify(numero, aviso)
    }

    private fun marcar(ctx: Context) {
        val alarme = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val pedido = PendingIntent.getBroadcast(
            ctx, 0, Intent(ctx, AvisoReceiver::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        val agora = System.currentTimeMillis()
        val lista = ler(ctx)
        var proximo = Long.MAX_VALUE
        for (i in 0 until lista.length()) {
            val t = lista.getJSONObject(i).getLong("t")
            if (t > agora && t < proximo) proximo = t
        }
        // Sem hora exata: o Android pode atrasar alguns minutos, e assim não é preciso pedir outra permissão.
        if (proximo == Long.MAX_VALUE) alarme.cancel(pedido)
        else alarme.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, proximo, pedido)
    }

    /** A Capi do aviso: animada no dia a dia, apreensiva com a sequência, dormindo quando a pessoa sumiu. */
    private fun retrato(tipo: String): Int = when (tipo) {
        "risco" -> R.drawable.capi_risco
        "tres", "cinco", "semana", "quinze", "mes" -> R.drawable.capi_sono
        else -> R.drawable.capi_dia
    }

    private fun criarCanais(ctx: Context) {
        ANTIGOS.forEach { gerente(ctx).deleteNotificationChannel(it) }
        canal(ctx, CANAL, "Treino do dia", "Avisa quando há treino e revisão esperando", "aviso")
        canal(ctx, CHAMA, "Sequência em risco", "Avisa à noite quando falta treinar para manter a sequência", "chama")
    }

    private fun canal(ctx: Context, id: String, nome: String, descricao: String, som: String) {
        val canal = NotificationChannel(id, nome, NotificationManager.IMPORTANCE_DEFAULT)
        canal.description = descricao
        val uso = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_NOTIFICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        canal.setSound(Uri.parse("android.resource://${ctx.packageName}/raw/$som"), uso)
        gerente(ctx).createNotificationChannel(canal)
    }

    private fun ler(ctx: Context): JSONArray = try {
        JSONArray(prefs(ctx).getString("plano", "[]"))
    } catch (e: Exception) {
        JSONArray("[]")
    }

    private fun gerente(ctx: Context) = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

    private fun prefs(ctx: Context) = ctx.getSharedPreferences("avisos", Context.MODE_PRIVATE)
}

/** Acorda na hora marcada, e também quando o celular liga, o relógio muda ou o app é atualizado. */
class AvisoReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, pedido: Intent) = Avisos.conferir(ctx)
}
