package app.capivarada

import android.content.Intent
import android.net.Uri
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClient.BillingResponseCode
import com.android.billingclient.api.BillingClient.ProductType
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.PurchasesUpdatedListener
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import org.json.JSONArray
import org.json.JSONObject

/**
 * Assinatura pela Play Store. Aqui só se mostra o preço e se abre a compra.
 * Quem libera o Premium é o servidor, depois de conferir a compra com o Google (nuvem/funcoes/assinatura.ts).
 */
class Loja(private val tela: MainActivity) : PurchasesUpdatedListener {
    private var cliente: BillingClient? = null
    private var produto: ProductDetails? = null
    private val fila = ArrayList<(Int) -> Unit>()

    /** Chama [fazer] com a loja aberta. O número é o código de resposta do Google; 0 é tudo certo. */
    private fun abrir(fazer: (Int) -> Unit) = tela.runOnUiThread {
        val c = cliente
        if (c != null && c.isReady) {
            fazer(BillingResponseCode.OK)
            return@runOnUiThread
        }
        fila.add(fazer)
        if (fila.size > 1) return@runOnUiThread
        val novo = c ?: BillingClient.newBuilder(tela)
            .setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build()
            .also { cliente = it }
        novo.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(r: BillingResult) = soltar(r.responseCode)
            override fun onBillingServiceDisconnected() = soltar(BillingResponseCode.SERVICE_DISCONNECTED)
        })
    }

    private fun soltar(codigo: Int) = tela.runOnUiThread {
        val esperando = ArrayList(fila)
        fila.clear()
        esperando.forEach { it(codigo) }
    }

    fun planos() = abrir { codigo ->
        val c = cliente
        if (codigo != BillingResponseCode.OK || c == null) {
            dizer("planos", JSONObject().put("erro", codigo))
            return@abrir
        }
        val item = QueryProductDetailsParams.Product.newBuilder().setProductId(PRODUTO).setProductType(ProductType.SUBS).build()
        c.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(listOf(item)).build()) { r, achados ->
            val p = achados.productDetailsList.firstOrNull()
            tela.runOnUiThread { produto = p }
            if (r.responseCode != BillingResponseCode.OK) dizer("planos", JSONObject().put("erro", r.responseCode))
            else dizer("planos", JSONObject().put("lista", p?.let { lista(it) } ?: JSONArray()))
        }
    }

    /** Uma linha por plano básico. Se a pessoa tem direito a uma oferta, como dias grátis, ela vem no lugar do preço cheio. */
    private fun lista(p: ProductDetails): JSONArray {
        val saida = JSONArray()
        for ((plano, ofertas) in p.subscriptionOfferDetails.orEmpty().groupBy { it.basePlanId }) {
            val o = ofertas.firstOrNull { it.offerId != null } ?: ofertas.first()
            val fases = o.pricingPhases.pricingPhaseList
            val cheio = fases.last()
            val j = JSONObject().put("plano", plano).put("preco", cheio.formattedPrice).put("micros", cheio.priceAmountMicros).put("periodo", cheio.billingPeriod)
            fases.firstOrNull { it.priceAmountMicros == 0L }?.let { j.put("gratis", it.billingPeriod) }
            fases.firstOrNull { it.priceAmountMicros in 1 until cheio.priceAmountMicros }?.let { j.put("comeca", it.formattedPrice).put("vezes", it.billingCycleCount).put("comecaPeriodo", it.billingPeriod) }
            saida.put(j)
        }
        return saida
    }

    fun comprar(plano: String, dono: String) = abrir { codigo ->
        val c = cliente
        val p = produto
        val ofertas = p?.subscriptionOfferDetails.orEmpty().filter { it.basePlanId == plano }
        val oferta = ofertas.firstOrNull { it.offerId != null } ?: ofertas.firstOrNull()
        if (codigo != BillingResponseCode.OK || c == null || p == null || oferta == null) {
            dizer("erro", JSONObject().put("codigo", if (codigo != BillingResponseCode.OK) codigo else BillingResponseCode.ITEM_UNAVAILABLE))
            return@abrir
        }
        val item = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(p).setOfferToken(oferta.offerToken).build()
        val pedido = BillingFlowParams.newBuilder().setProductDetailsParamsList(listOf(item)).setObfuscatedAccountId(dono).build()
        val r = c.launchBillingFlow(tela, pedido)
        if (r.responseCode != BillingResponseCode.OK) dizer("erro", JSONObject().put("codigo", r.responseCode))
    }

    override fun onPurchasesUpdated(r: BillingResult, compras: List<Purchase>?) {
        if (r.responseCode == BillingResponseCode.OK && compras != null) dizer("compra", JSONObject().put("lista", resumo(compras)))
        else dizer("erro", JSONObject().put("codigo", r.responseCode))
    }

    fun compras() = abrir { codigo ->
        val c = cliente
        if (codigo != BillingResponseCode.OK || c == null) {
            dizer("compras", JSONObject().put("erro", codigo))
            return@abrir
        }
        c.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(ProductType.SUBS).build()) { r, lista ->
            if (r.responseCode == BillingResponseCode.OK) dizer("compras", JSONObject().put("lista", resumo(lista)))
            else dizer("compras", JSONObject().put("erro", r.responseCode))
        }
    }

    private fun resumo(lista: List<Purchase>) = JSONArray().also { a ->
        for (p in lista) a.put(
            JSONObject().put("token", p.purchaseToken)
                .put("paga", p.purchaseState == Purchase.PurchaseState.PURCHASED)
                .put("vista", p.isAcknowledged)
                .put("dono", p.accountIdentifiers?.obfuscatedAccountId ?: "")
        )
    }

    fun gerir() {
        val ir = Uri.parse("https://play.google.com/store/account/subscriptions").buildUpon()
            .appendQueryParameter("sku", PRODUTO).appendQueryParameter("package", tela.packageName).build()
        tela.runOnUiThread { tela.abrirFora(Intent(Intent.ACTION_VIEW, ir)) }
    }

    fun fechar() {
        fila.clear()
        cliente?.endConnection()
        cliente = null
    }

    private fun dizer(o_que: String, dados: JSONObject) = tela.js("window.__loja && __loja('$o_que',$dados)")

    private companion object {
        /** O mesmo código da assinatura criada no Play Console. */
        const val PRODUTO = "premium"
    }
}
