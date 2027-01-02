package com.ministerioavivandoelfuego.app.widgets;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.text.format.DateFormat;
import android.view.Gravity;
import android.view.View;
import android.widget.RemoteViews;
import com.ministerioavivandoelfuego.app.MainActivity;
import com.ministerioavivandoelfuego.app.R;
import com.ministerioavivandoelfuego.carro.AvisoDeSonido;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** Pone lo guardado en las pantallas de los widgets, en la lengua de la persona (que puede no ser la del teléfono). */
final class Pintor {

    /** Lo que está en vivo cambia solo: si se supo hace más, no se dice. */
    private static final long EN_VIVO_MS = 60 * 60_000L;
    private static final int BANDERAS = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
    private static final int[] NIVELES = {
        R.drawable.w_fondo_nivel_0, R.drawable.w_fondo_nivel_1, R.drawable.w_fondo_nivel_2,
        R.drawable.w_fondo_nivel_3, R.drawable.w_fondo_nivel_4, R.drawable.w_fondo_nivel_5,
    };

    /** Cuánto cabe en el de la radio: la portada y el botón, y además el título, lo que va encima y el detalle. */
    static final int SIN_TEXTO = 0;
    static final int SOLO_TITULO = 1;
    static final int CON_SOBRE = 2;
    static final int ENTERO = 3;

    private static final float LETRA_GRANDE = 1.05f;
    /** Cuánto agrandó la letra en su teléfono (1 si no la tocó): los renglones piden ese alto. */
    final float letra;

    private final Context app;
    private final Context textos;
    private final Locale fechas;
    private final AvisoDeSonido sonido;
    private final JSONObject datos;
    private final JSONObject vivo;
    private final long ahora;

    Pintor(Context contexto) {
        this(contexto, AvisoDeSonido.leer(contexto), System.currentTimeMillis());
    }

    /** Con otro sonido y otra hora, para las pruebas. */
    Pintor(Context contexto, AvisoDeSonido sonido, long ahora) {
        app = contexto;
        this.sonido = sonido;
        this.ahora = ahora;
        datos = Datos.leer(contexto);
        vivo = Datos.edad(contexto) < EN_VIVO_MS ? datos.optJSONObject("vivo") : null;
        Configuration como = new Configuration(contexto.getResources().getConfiguration());
        letra = Math.max(1, como.fontScale);
        String lengua = Datos.texto(datos, "lengua");
        if (!lengua.isEmpty()) como.setLocale(Locale.forLanguageTag(lengua));
        textos = contexto.createConfigurationContext(como);
        // Android no conoce el criollo haitiano: la hora va como en el francés de Haití, y los nombres de los días los trae la app.
        fechas = "ht".equals(lengua) ? new Locale("fr", "HT") : textos.getResources().getConfiguration().getLocales().get(0);
    }

    // ---- la radio

    RemoteViews radio(int pantalla, int cuanto) {
        RemoteViews vista = nueva(pantalla);
        // en la pantalla ya dice «Radio» encima: aquí basta el nombre, que así cabe
        String nombre = app.getString(R.string.app_name);
        boolean suena = sonido.suena();
        boolean conPrograma = vivo != null && "radio".equals(Datos.texto(vivo, "que")) && (!suena || sonido.enVivo);
        String titulo;
        String detalle;
        boolean chico = pantalla == R.layout.widget_radio_chico;
        vista.setViewVisibility(R.id.vivo, conPrograma && cuanto >= CON_SOBRE ? View.VISIBLE : View.GONE);
        vista.setTextViewText(R.id.vivo, textos.getString(R.string.w_en_vivo));
        if (suena) {
            vista.setTextViewText(R.id.sobre, textos.getString(comoVa()));
            titulo = sonido.titulo;
            detalle = sonido.artista;
        } else {
            vista.setTextViewText(R.id.sobre, textos.getString(R.string.w_radio_corto));
            titulo = conPrograma ? Datos.texto(vivo, "titulo") : ""; // vacío si el locutor no escribió cuál es
            String con = conPrograma ? Datos.texto(vivo, "con") : "";
            detalle = con.isEmpty() ? textos.getString(R.string.w_radio_siempre) : textos.getString(R.string.w_con, con);
        }
        vista.setTextViewText(R.id.titulo, titulo.isEmpty() ? nombre : titulo);
        vista.setTextViewText(R.id.detalle, detalle);
        vista.setViewVisibility(R.id.detalle, cuanto == ENTERO && !detalle.isEmpty() ? View.VISIBLE : View.GONE);
        vista.setViewVisibility(R.id.sobre, cuanto >= CON_SOBRE && !(conPrograma && chico) ? View.VISIBLE : View.GONE);
        if (chico && cuanto == CON_SOBRE) vista.setInt(R.id.titulo, "setMaxLines", 1);
        if (cuanto == SIN_TEXTO) {
            vista.setViewVisibility(R.id.textos, View.GONE);
            vista.setInt(android.R.id.background, "setGravity", Gravity.CENTER);
            vista.setViewPadding(R.id.portada, 0, 0, puntos(6), 0);
        }
        Bitmap portada = suena ? Portada.ya(sonido.imagen) : null;
        if (portada != null) vista.setImageViewBitmap(R.id.portada, portada);
        else vista.setImageViewResource(R.id.portada, R.drawable.w_portada);
        vista.setImageViewResource(R.id.boton, suena ? R.drawable.w_b_pausa : R.drawable.w_b_tocar);
        vista.setContentDescription(R.id.boton, textos.getString(suena ? R.string.w_pausar : R.string.w_escuchar));
        vista.setOnClickPendingIntent(R.id.boton, suena ? pausar() : tocar());
        vista.setOnClickPendingIntent(android.R.id.background, abrir("/radio"));
        return vista;
    }

    private int comoVa() {
        switch (sonido.estado) {
            case "playing":
                return R.string.w_escuchando;
            case "offline":
                return R.string.w_sin_conexion;
            default:
                return R.string.w_conectando;
        }
    }

    /** Pone la radio sin abrir la app. Es un servicio en primer plano: Android deja empezarlo porque lo toca la persona. */
    private PendingIntent tocar() {
        Intent pon = AvisoDeSonido.ponerLaRadio(app);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return PendingIntent.getService(app, 0, pon, BANDERAS);
        return PendingIntent.getForegroundService(app, 0, pon, BANDERAS);
    }

    private PendingIntent pausar() {
        return PendingIntent.getBroadcast(app, 0, new Intent(ReceptorSonido.PAUSAR).setClass(app, ReceptorSonido.class), BANDERAS);
    }

    // ---- la academia: el mismo siguiente paso del inicio de la web (client/src/components/home/MemberToday.tsx)

    /** `justa`: en poca altura va sin la barra y con menos margen, para que el título salga entero. */
    RemoteViews academia(int pantalla, boolean justa) {
        RemoteViews vista = nueva(pantalla);
        JSONObject academia = datos.optJSONObject("academia");
        JSONObject materia = academia == null ? null : academia.optJSONObject("materia");
        String sobre = textos.getString(R.string.w_casa);
        String titulo;
        String detalle;
        String boton;
        boolean conBarra = false;
        int nivel = 0;
        if (academia == null) {
            titulo = textos.getString(R.string.w_entra);
            detalle = textos.getString(R.string.w_entra_idea);
            boton = textos.getString(R.string.w_entrar);
        } else if ("inscribirse".equals(Datos.texto(academia, "paso"))) {
            titulo = textos.getString(R.string.w_inscribete);
            detalle = textos.getString(R.string.w_inscribete_idea);
            boton = textos.getString(R.string.w_inscribirme);
        } else {
            if (materia != null) nivel = Math.max(0, Math.min(NIVELES.length - 1, materia.optInt("nivel")));
            String suMateria = materia == null ? textos.getString(R.string.w_academia) : Datos.texto(materia, "titulo");
            if ("elegir".equals(Datos.texto(academia, "paso"))) {
                sobre = textos.getString(R.string.w_elegir);
                titulo = suMateria;
                detalle = textos.getString(R.string.w_elegir_idea);
                boton = textos.getString(R.string.w_ver_materia);
            } else {
                JSONObject leccion = academia.optJSONObject("leccion");
                int hechas = materia == null ? 0 : materia.optInt("hechas");
                int lecciones = materia == null ? 0 : materia.optInt("lecciones");
                sobre = suMateria;
                titulo = leccion == null ? textos.getString(R.string.w_examen) : textos.getString(R.string.w_leccion, leccion.optInt("n"), Datos.texto(leccion, "titulo"));
                detalle = lecciones == 0 ? "" : pantalla == R.layout.widget_academia ? textos.getString(R.string.w_avance, hechas, lecciones) : hechas + "/" + lecciones;
                boton = textos.getString(leccion == null ? R.string.w_ir_materia : hechas > 0 ? R.string.w_seguir : R.string.w_empezar);
                conBarra = lecciones > 0 && !justa;
                if (conBarra) vista.setProgressBar(R.id.barra, lecciones, hechas, false);
            }
        }
        boolean grande = pantalla == R.layout.widget_academia;
        JSONObject racha = academia == null ? null : academia.optJSONObject("racha");
        String hoy = Datos.diaDeTexas(ahora);
        // Si no volvió a estudiar y ya se le pasó el día, la racha se acabó aunque el teléfono no haya podido preguntar.
        boolean viva = racha != null && racha.optInt("dias") > 0 && hoy.compareTo(Datos.texto(racha, "hasta")) <= 0;
        if (viva) {
            String dias = textos.getResources().getQuantityString(R.plurals.w_racha, racha.optInt("dias"), racha.optInt("dias"));
            vista.setTextViewText(R.id.racha, !grande && letra > LETRA_GRANDE ? String.valueOf(racha.optInt("dias")) : dias);
            vista.setContentDescription(R.id.racha, textos.getString(R.string.w_racha_de, dias));
        }
        if (viva && grande && hoy.equals(Datos.texto(racha, "ultima"))) detalle = unir(textos.getString(R.string.w_racha_hoy), detalle);
        vista.setViewVisibility(R.id.racha, viva ? View.VISIBLE : View.GONE);
        vista.setViewVisibility(R.id.barra, conBarra ? View.VISIBLE : View.GONE);
        vista.setInt(android.R.id.background, "setBackgroundResource", NIVELES[nivel]);
        if (justa) vista.setViewPadding(android.R.id.background, puntos(grande ? 14 : 12), puntos(grande ? 10 : 8), puntos(grande ? 14 : 12), puntos(grande ? 10 : 8));
        if (justa) vista.setInt(R.id.titulo, "setMaxLines", 2);
        vista.setTextViewText(R.id.sobre, sobre);
        vista.setTextViewText(R.id.titulo, titulo);
        vista.setTextViewText(R.id.detalle, detalle);
        if (grande) vista.setTextViewText(R.id.boton, boton);
        else vista.setInt(R.id.detalle, "setMaxLines", viva || conBarra || justa ? 1 : 2); // sin racha ni barra hay sitio para la frase entera
        String ir = Datos.texto(academia, "ir");
        vista.setOnClickPendingIntent(android.R.id.background, abrir(ir.isEmpty() ? "/academia" : ir));
        return vista;
    }

    // ---- el versículo del día: el mismo de la portada de la web (shared/verso-del-dia.ts)

    RemoteViews versiculo(boolean conTitulo, int renglones) {
        RemoteViews vista = nueva(R.layout.widget_versiculo);
        vista.setInt(R.id.titulo, "setMaxLines", renglones);
        vista.setViewVisibility(R.id.cabeza, conTitulo ? View.VISIBLE : View.GONE);
        JSONArray versos = datos.optJSONArray("versos");
        JSONObject verso = versos == null || versos.length() == 0 ? null : versos.optJSONObject(Datos.diaDelAno(ahora) % versos.length());
        vista.setTextViewText(R.id.sobre, textos.getString(R.string.w_versiculo));
        vista.setTextViewText(R.id.titulo, verso == null ? textos.getString(R.string.w_verso) : Datos.texto(verso, "texto"));
        vista.setTextViewText(R.id.detalle, verso == null ? textos.getString(R.string.w_verso_cita) : Datos.texto(verso, "cita"));
        vista.setOnClickPendingIntent(android.R.id.background, abrir(verso == null ? "/biblioteca?libro=Josu%C3%A9&cap=1&v=9" : Datos.texto(verso, "ir")));
        return vista;
    }

    // ---- lo que viene

    /** `caben`: cuántas cosas. En una sola fila del teléfono no cabe el título y se le quita margen. */
    RemoteViews viene(int caben, boolean conTitulo) {
        RemoteViews vista = nueva(R.layout.widget_viene);
        if (!conTitulo) vista.setViewPadding(android.R.id.background, puntos(12), puntos(1), puntos(12), puntos(1));
        vista.setTextViewText(R.id.sobre, textos.getString(R.string.w_viene));
        vista.setViewVisibility(R.id.sobre, conTitulo ? View.VISIBLE : View.GONE);
        vista.setOnClickPendingIntent(android.R.id.background, abrir("/eventos"));
        List<RemoteViews> filas = new ArrayList<>();
        if (vivo != null) filas.add(enVivo());
        JSONArray cosas = datos.optJSONArray("viene");
        for (int i = 0; cosas != null && i < cosas.length(); i++) {
            JSONObject cosa = cosas.optJSONObject(i);
            if (cosa != null && Datos.instante(Datos.texto(cosa, "hasta")) > ahora) filas.add(cosa(cosa));
        }
        boolean nada = filas.isEmpty();
        if (nada) filas.add(fila(textos.getString(R.string.w_pronto), textos.getString(R.string.w_pronto_idea), "/eventos"));
        vista.removeAllViews(R.id.filas);
        boolean apretado = caben == 2 && letra > LETRA_GRANDE; // en ese alto caben cuatro renglones, y no cinco
        for (RemoteViews fila : filas.subList(0, Math.min(caben, filas.size()))) {
            // si sobra sitio, los títulos largos salen enteros
            if (filas.size() < caben) fila.setInt(R.id.titulo, "setMaxLines", filas.size() > 1 ? 2 : !apretado ? 3 : nada ? 4 : 2);
            if (filas.size() == 1 && caben > 1) fila.setInt(R.id.detalle, "setMaxLines", 2);
            if (nada && apretado) fila.setViewVisibility(R.id.detalle, View.GONE);
            vista.addView(R.id.filas, fila);
        }
        return vista;
    }

    private RemoteViews enVivo() {
        String titulo = Datos.texto(vivo, "titulo");
        String con = Datos.texto(vivo, "con");
        String detalle = "radio".equals(Datos.texto(vivo, "que")) ? textos.getString(R.string.w_radio_corto) : "";
        if (!con.isEmpty()) detalle = unir(detalle, textos.getString(R.string.w_con, con));
        RemoteViews fila = fila(titulo.isEmpty() ? textos.getString(R.string.w_transmision) : titulo, detalle, Datos.texto(vivo, "ir"));
        fila.setViewVisibility(R.id.vivo, View.VISIBLE);
        fila.setTextViewText(R.id.vivo, textos.getString(R.string.w_en_vivo));
        return fila;
    }

    private RemoteViews cosa(JSONObject cosa) {
        long cuando = Datos.instante(Datos.texto(cosa, "cuando"));
        String lugar = Datos.texto(cosa, "lugar");
        if (lugar.isEmpty() && "oracion".equals(Datos.texto(cosa, "tipo"))) lugar = textos.getString(R.string.w_oracion);
        RemoteViews fila = fila(Datos.texto(cosa, "titulo"), unir(cuando <= ahora ? textos.getString(R.string.w_ahora) : enLetras(cuando), lugar), Datos.texto(cosa, "ir"));
        fila.setViewVisibility(R.id.fecha, View.VISIBLE);
        fila.setTextViewText(R.id.dia, new SimpleDateFormat("d", fechas).format(new Date(cuando)));
        fila.setTextViewText(R.id.mes, nombre(R.string.w_meses, cuando, Calendar.MONTH, "MMM").replace(".", "").toUpperCase(fechas));
        return fila;
    }

    /** «Hoy, 7:00 p. m.», «Mañana, 7:00 p. m.» o «sábado, 7:00 p. m.»: la fecha va en su cuadrito. */
    private String enLetras(long cuando) {
        int faltan = Datos.diasEntre(ahora, cuando);
        String dia = faltan == 0 ? textos.getString(R.string.w_hoy) : faltan == 1 ? textos.getString(R.string.w_manana) : nombre(R.string.w_dias, cuando, Calendar.DAY_OF_WEEK, "EEEE");
        String hora = new SimpleDateFormat(DateFormat.getBestDateTimePattern(fechas, DateFormat.is24HourFormat(app) ? "Hm" : "hma"), fechas).format(new Date(cuando));
        return dia + ", " + hora;
    }

    /** El nombre del día o del mes: los de la app si los trae (criollo haitiano); si no, los de Android. */
    private String nombre(int losNuestros, long cuando, int campo, String formato) {
        String[] nombres = textos.getString(losNuestros).split("\\|");
        Calendar fecha = Calendar.getInstance();
        fecha.setTimeInMillis(cuando);
        int cual = fecha.get(campo) - fecha.getMinimum(campo);
        return cual < nombres.length && !nombres[cual].isEmpty() ? nombres[cual] : new SimpleDateFormat(formato, fechas).format(new Date(cuando));
    }

    private RemoteViews fila(String titulo, String detalle, String ir) {
        RemoteViews fila = nueva(R.layout.widget_viene_fila);
        fila.setTextViewText(R.id.titulo, titulo);
        fila.setTextViewText(R.id.detalle, detalle);
        fila.setOnClickPendingIntent(R.id.fila, abrir(ir));
        return fila;
    }

    // ---- los accesos

    RemoteViews accesos(int pantalla) {
        RemoteViews vista = nueva(pantalla);
        boolean conNombre = pantalla == R.layout.widget_accesos;
        acceso(vista, R.id.a_biblia, conNombre ? R.id.a_biblia_nombre : 0, R.string.w_biblia, "/biblioteca");
        acceso(vista, R.id.a_academia, conNombre ? R.id.a_academia_nombre : 0, R.string.w_academia_corto, "/academia");
        acceso(vista, R.id.a_radio, conNombre ? R.id.a_radio_nombre : 0, R.string.w_radio_corto, "/radio");
        acceso(vista, R.id.a_oracion, conNombre ? R.id.a_oracion_nombre : 0, R.string.w_oracion, "/oracion");
        acceso(vista, R.id.a_juegos, conNombre ? R.id.a_juegos_nombre : 0, R.string.w_juegos, "/juegos");
        return vista;
    }

    private void acceso(RemoteViews vista, int cual, int nombre, int texto, String ir) {
        vista.setContentDescription(cual, textos.getString(texto));
        if (nombre != 0) vista.setTextViewText(nombre, textos.getString(texto));
        vista.setOnClickPendingIntent(cual, abrir(ir));
    }

    // ---- lo común

    private int puntos(int dp) {
        return Math.round(dp * app.getResources().getDisplayMetrics().density);
    }

    private RemoteViews nueva(int pantalla) {
        return new RemoteViews(app.getPackageName(), pantalla);
    }

    private static String unir(String uno, String otro) {
        return uno.isEmpty() ? otro : otro.isEmpty() ? uno : uno + " · " + otro;
    }

    /** Abre esa página en la app; si ya estaba abierta, cambia de página sin cortar la radio (MainActivity.onNewIntent). */
    private PendingIntent abrir(String ruta) {
        Intent ver = new Intent(Intent.ACTION_VIEW, Uri.parse(Traer.SITIO + ruta), app, MainActivity.class);
        return PendingIntent.getActivity(app, 0, ver, BANDERAS);
    }
}
