package app.capivarada

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import org.json.JSONArray

/** Cada partida, linha, cartão, revisão e ajuste é uma linha (tipo, id, json). */
class Banco(ctx: Context) : SQLiteOpenHelper(ctx, "capivarada.db", null, 1) {

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE item (tipo TEXT NOT NULL, id TEXT NOT NULL, json TEXT NOT NULL, PRIMARY KEY (tipo, id))")
    }

    override fun onUpgrade(db: SQLiteDatabase, de: Int, para: Int) = Unit

    /** Devolve um array JSON com tudo daquele tipo. */
    fun lerTudo(tipo: String): String {
        val sb = StringBuilder("[")
        readableDatabase.rawQuery("SELECT json FROM item WHERE tipo = ?", arrayOf(tipo)).use { c ->
            while (c.moveToNext()) {
                if (sb.length > 1) sb.append(',')
                sb.append(c.getString(0))
            }
        }
        return sb.append(']').toString()
    }

    /** [pares] é [[id, json], ...]. Grava tudo ou nada. */
    fun gravar(tipo: String, pares: String) {
        val lista = JSONArray(pares)
        val db = writableDatabase
        db.beginTransaction()
        try {
            for (i in 0 until lista.length()) {
                val par = lista.getJSONArray(i)
                val v = ContentValues()
                v.put("tipo", tipo)
                v.put("id", par.getString(0))
                v.put("json", par.getString(1))
                db.insertWithOnConflict("item", null, v, SQLiteDatabase.CONFLICT_REPLACE)
            }
            db.setTransactionSuccessful()
        } finally {
            db.endTransaction()
        }
    }

    fun apagar(tipo: String, ids: String) {
        val lista = JSONArray(ids)
        val db = writableDatabase
        db.beginTransaction()
        try {
            for (i in 0 until lista.length()) {
                db.delete("item", "tipo = ? AND id = ?", arrayOf(tipo, lista.getString(i)))
            }
            db.setTransactionSuccessful()
        } finally {
            db.endTransaction()
        }
    }
}
