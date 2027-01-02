package com.ministerioavivandoelfuego.app.widgets;

import android.content.Context;
import android.content.SharedPreferences;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Lo que enseñan los widgets, guardado en el teléfono. Lo deja la web en la lengua de la persona (WidgetsPlugin) y, con la app
 * cerrada, lo renueva el teléfono (Traer). Sus nombres son los de shared/app-widgets.ts.
 */
final class Datos {

    /** Pasado este rato, se vuelven a pedir. */
    private static final long VIEJO_MS = 25 * 60_000L;

    private Datos() {}

    private static SharedPreferences caja(Context contexto) {
        return contexto.getSharedPreferences("widgets", Context.MODE_PRIVATE);
    }

    static JSONObject leer(Context contexto) {
        try {
            return new JSONObject(caja(contexto).getString("datos", "{}"));
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    /** Hace cuánto se supo, en milisegundos. */
    static long edad(Context contexto) {
        long hace = System.currentTimeMillis() - caja(contexto).getLong("cuando", 0);
        return hace < 0 ? Long.MAX_VALUE : hace;
    }

    static boolean viejos(Context contexto) {
        return edad(contexto) > VIEJO_MS;
    }

    static synchronized void guardar(Context contexto, JSONObject datos) {
        caja(contexto).edit().putString("datos", datos.toString()).putLong("cuando", System.currentTimeMillis()).apply();
    }

    /** Salió de su cuenta: lo suyo se va de la pantalla de inicio; lo que es de todos se queda. */
    static synchronized void borrarLoPersonal(Context contexto) {
        JSONObject datos = leer(contexto);
        datos.remove("cuenta");
        datos.remove("academia");
        caja(contexto).edit().putString("datos", datos.toString()).apply();
    }

    /** Lo que contestó la web, si mientras tanto no salió de su cuenta ni entró con otra; dice si valió. */
    static synchronized boolean renovar(Context contexto, JSONObject antes, JSONObject nuevo) throws JSONException {
        JSONObject ahora = leer(contexto);
        if (!cuenta(antes).equals(cuenta(ahora))) return false;
        guardar(contexto, juntar(ahora, nuevo));
        return true;
    }

    /** El número de la cuenta de la que se enseña algo, o vacío. */
    static String cuenta(JSONObject datos) {
        return texto(datos.optJSONObject("cuenta"), "id");
    }

    /**
     * ¿Se pregunta con su sesión? Solo si los widgets enseñan algo suyo, o si todavía no se sabe: cada pregunta alarga la sesión, y la
     * de quien entró sin «Recordarme» tiene que acabarse.
     */
    static boolean conSesion(JSONObject datos) {
        return !datos.has("v") || !cuenta(datos).isEmpty();
    }

    /**
     * Lo nuevo del servidor, con lo que él no sabe: la lengua, los versículos y, mientras sea la misma página de la academia, los
     * títulos ya traducidos.
     */
    static JSONObject juntar(JSONObject antes, JSONObject nuevo) throws JSONException {
        JSONObject datos = new JSONObject(nuevo.toString());
        for (String suyo : new String[] { "lengua", "versos" }) {
            if (!datos.has(suyo) && antes.has(suyo)) datos.put(suyo, antes.get(suyo));
        }
        JSONObject vieja = antes.optJSONObject("academia");
        JSONObject academia = datos.optJSONObject("academia");
        if (vieja == null || academia == null || !texto(vieja, "ir").equals(texto(academia, "ir"))) return datos;
        for (String parte : new String[] { "materia", "leccion" }) {
            JSONObject de = vieja.optJSONObject(parte);
            JSONObject a = academia.optJSONObject(parte);
            if (de != null && a != null && !texto(de, "titulo").isEmpty()) a.put("titulo", texto(de, "titulo"));
        }
        return datos;
    }

    /** El día en Texas, como lo cuenta la academia para la racha: «2027-01-31». */
    static String diaDeTexas(long instante) {
        SimpleDateFormat dia = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
        dia.setTimeZone(TimeZone.getTimeZone("America/Chicago"));
        return dia.format(new Date(instante));
    }

    /** El 1 de enero es el 1, en el calendario del teléfono: con él se escoge el versículo, igual que en la web. */
    static int diaDelAno(long instante) {
        Calendar dia = Calendar.getInstance();
        dia.setTimeInMillis(instante);
        return dia.get(Calendar.DAY_OF_YEAR);
    }

    /** Cuántos días del calendario hay del uno al otro: de esta noche a mañana temprano, uno. */
    static int diasEntre(long desde, long hasta) {
        return (int) Math.round((mediodia(hasta) - mediodia(desde)) / 86_400_000.0);
    }

    private static long mediodia(long instante) {
        Calendar dia = Calendar.getInstance();
        dia.setTimeInMillis(instante);
        dia.set(Calendar.HOUR_OF_DAY, 12);
        dia.set(Calendar.MINUTE, 0);
        dia.set(Calendar.SECOND, 0);
        dia.set(Calendar.MILLISECOND, 0);
        return dia.getTimeInMillis();
    }

    /** «2027-01-31T01:00:00.000Z», como lo manda la web; 0 si no se entiende. */
    static long instante(String iso) {
        SimpleDateFormat fecha = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.ROOT);
        fecha.setTimeZone(TimeZone.getTimeZone("UTC"));
        try {
            return fecha.parse(iso).getTime();
        } catch (ParseException e) {
            return 0;
        }
    }

    /** El texto, o vacío (optString escribe «null» cuando el dato viene nulo). */
    static String texto(JSONObject objeto, String clave) {
        return objeto == null || objeto.isNull(clave) ? "" : objeto.optString(clave);
    }
}
