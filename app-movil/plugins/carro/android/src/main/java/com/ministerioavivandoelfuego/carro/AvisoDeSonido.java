package com.ministerioavivandoelfuego.carro;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.text.TextUtils;
import androidx.annotation.MainThread;

/**
 * Lo que está sonando, para los widgets de la pantalla de inicio. Lo cuentan el reproductor (ServicioCarro) y la página
 * (SonidoWeb); se guarda y, solo cuando cambia algo que se ve, se avisa dentro de la propia app con {@link #CAMBIO}.
 */
public final class AvisoDeSonido {
    /** El aviso. Lo recibe quien lo declare en su manifiesto, aunque la app esté cerrada; no sale de la app. */
    public static final String CAMBIO = "com.ministerioavivandoelfuego.carro.CAMBIO";
    static final String REPRODUCTOR = "reproductor";
    static final String PAGINA = "pagina";

    /** Los mismos de {@link ServicioCarro#foto}: playing, connecting, buffering, reconnecting, offline, paused o idle. */
    public final String estado;
    public final String titulo;
    public final String artista;
    public final String imagen;
    public final boolean enVivo;

    public AvisoDeSonido(String estado, String titulo, String artista, String imagen, boolean enVivo) {
        this.estado = estado;
        this.titulo = titulo;
        this.artista = artista;
        this.imagen = imagen;
        this.enVivo = enVivo;
    }

    /** Suena, o está intentando sonar: el botón que toca es el de pausa. */
    public boolean suena() {
        return quiereSonar(estado);
    }

    static boolean quiereSonar(String estado) {
        return !"paused".equals(estado) && !"idle".equals(estado);
    }

    /** Lo último que contó esta vez que se abrió la app. No se guarda: si Android la cierra sonando, al volver hay que contarlo otra vez. */
    private static volatile String ultimo = "";

    private static SharedPreferences caja(Context contexto) {
        return contexto.getSharedPreferences("carro.sonido", Context.MODE_PRIVATE);
    }

    static void contar(Context contexto, String quien, String estado, String titulo, String artista, String imagen, boolean enVivo) {
        SharedPreferences caja = caja(contexto);
        // La pausa de uno no apaga lo que está sonando en el otro.
        if (!quiereSonar(estado) && !quien.equals(caja.getString("quien", quien))) return;
        String esto = TextUtils.join("\n", new String[] { quien, estado, titulo, artista, imagen, String.valueOf(enVivo) });
        if (esto.equals(ultimo)) return;
        ultimo = esto;
        caja.edit()
            .putString("quien", quien)
            .putString("estado", estado)
            .putString("titulo", titulo)
            .putString("artista", artista)
            .putString("imagen", imagen)
            .putBoolean("enVivo", enVivo)
            .apply();
        contexto.sendBroadcast(new Intent(CAMBIO).setPackage(contexto.getPackageName()));
    }

    /** Cómo va ahora; en el hilo principal, el del reproductor. Si Android cerró la app mientras sonaba, lo guardado ya no vale: está en pausa. */
    @MainThread
    public static AvisoDeSonido leer(Context contexto) {
        SharedPreferences caja = caja(contexto);
        String estado = caja.getString("estado", "idle");
        if (quiereSonar(estado) && !ServicioCarro.suenaYa() && !SonidoWeb.suenaYa()) estado = "paused";
        return new AvisoDeSonido(estado, caja.getString("titulo", ""), caja.getString("artista", ""), caja.getString("imagen", ""), caja.getBoolean("enVivo", false));
    }

    /** El botón de escuchar de un widget: la radio en vivo, aunque la app esté cerrada. Va con PendingIntent.getForegroundService. */
    public static Intent ponerLaRadio(Context contexto) {
        return new Intent(ServicioCarro.ORDEN_RADIO).setClass(contexto, ServicioCarro.class);
    }

    /** El botón de pausa de un widget: calla lo que esté sonando, el reproductor o la página. En el hilo principal. */
    public static void pausar() {
        ServicioCarro.pausarYa();
        SonidoWeb.pausarYa();
    }
}
