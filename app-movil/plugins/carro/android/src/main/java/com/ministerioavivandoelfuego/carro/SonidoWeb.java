package com.ministerioavivandoelfuego.carro;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import androidx.annotation.OptIn;
import androidx.media3.common.C;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.PlaybackParameters;
import androidx.media3.common.Player;
import androidx.media3.common.SimpleBasePlayer;
import androidx.media3.common.util.UnstableApi;
import com.google.common.collect.ImmutableList;
import com.google.common.util.concurrent.Futures;
import com.google.common.util.concurrent.ListenableFuture;
import org.json.JSONObject;

/**
 * Lo que suena en la página (la radio, «Escuchar la lección»), visto por el teléfono como un reproductor más. El sonido
 * lo hace la página; esto solo cuenta qué suena y le lleva los botones de la pantalla bloqueada y de los audífonos.
 * Mientras suena, {@link ServicioSonidoWeb} mantiene viva la app con la pantalla apagada.
 *
 * Todo pasa en el hilo principal.
 */
@OptIn(markerClass = UnstableApi.class)
final class SonidoWeb extends SimpleBasePlayer {

    interface Pagina {
        void mandar(String orden);
    }

    /** El mismo salto de los botones de «Escuchar la lección». */
    private static final long SALTO_MS = 10000;
    /** Al parar, el servicio espera un poco: entre una lección y la siguiente no se apaga y se vuelve a encender. */
    private static final long APAGAR_MS = 8000;

    private static SonidoWeb unico;

    static SonidoWeb get(Context contexto) {
        if (unico == null) unico = new SonidoWeb(contexto.getApplicationContext());
        return unico;
    }

    static boolean suenaYa() {
        return unico != null && unico.sonando;
    }

    static void pausarYa() {
        if (suenaYa()) unico.pause();
    }

    private final Context contexto;
    private final Handler h = new Handler(Looper.getMainLooper());
    private Object marco;
    private Pagina pagina;
    private boolean hay;
    private boolean sonando;
    private String titulo = "";
    private String artista = "";
    private String imagen = "";
    private long posicionMs;
    private long duracionMs;
    private float velocidad = 1f;

    private SonidoWeb(Context contexto) {
        super(Looper.getMainLooper());
        this.contexto = contexto;
    }

    /** Un marco de la página cuenta cómo va su sonido. */
    void contar(JSONObject dato, Object quien, Pagina responder) {
        boolean suena = dato.optBoolean("sonando");
        if (!dato.optBoolean("hay")) {
            if (quien.equals(marco)) terminar();
            return;
        }
        // Solo quien empieza a sonar toma el lugar: una pausa de otro marco no se lo quita al que suena.
        if (!suena && !(hay && quien.equals(marco))) return;
        marco = quien;
        pagina = responder;
        hay = true;
        sonando = suena;
        titulo = dato.optString("titulo");
        artista = dato.optString("artista");
        imagen = dato.optString("imagen");
        boolean semovia = seMueve();
        posicionMs = Math.round(dato.optDouble("posicion", 0) * 1000);
        duracionMs = Math.round(dato.optDouble("duracion", 0) * 1000);
        velocidad = (float) Math.max(0.25, Math.min(4, dato.optDouble("velocidad", 1)));
        invalidateState();
        avisar();
        h.removeCallbacksAndMessages(null);
        if (seMueve() != semovia) ServicioSonidoWeb.ponerSaltos(seMueve());
        if (sonando && !ServicioSonidoWeb.encendido()) {
            try {
                contexto.startService(new Intent(contexto, ServicioSonidoWeb.class));
            } catch (IllegalStateException e) {
                // Empezó con la app en segundo plano: Android no deja encender el servicio desde ahí.
            }
        }
    }

    /** Una lección se adelanta y se atrasa; un directo, no. */
    boolean seMueve() {
        return duracionMs > 0;
    }

    /** Ya no suena nada en la página: se quitan los botones del teléfono. */
    void terminar() {
        marco = null;
        pagina = null;
        hay = false;
        sonando = false;
        invalidateState();
        avisar();
        h.removeCallbacksAndMessages(null);
        h.postDelayed(() -> contexto.stopService(new Intent(contexto, ServicioSonidoWeb.class)), APAGAR_MS);
    }

    /** Para los widgets. */
    private void avisar() {
        AvisoDeSonido.contar(contexto, AvisoDeSonido.PAGINA, sonando ? "playing" : hay ? "paused" : "idle", titulo, artista, imagen, !seMueve());
    }

    private void mandar(String orden) {
        if (pagina != null) pagina.mandar(orden);
    }

    @Override
    protected State getState() {
        State.Builder estado = new State.Builder()
            .setPlaybackState(hay ? Player.STATE_READY : Player.STATE_IDLE)
            .setPlayWhenReady(sonando, Player.PLAY_WHEN_READY_CHANGE_REASON_USER_REQUEST)
            .setSeekBackIncrementMs(SALTO_MS)
            .setSeekForwardIncrementMs(SALTO_MS);
        Player.Commands.Builder ordenes = new Player.Commands.Builder().addAll(
            Player.COMMAND_PLAY_PAUSE,
            Player.COMMAND_PREPARE,
            Player.COMMAND_STOP,
            Player.COMMAND_GET_CURRENT_MEDIA_ITEM,
            Player.COMMAND_GET_TIMELINE,
            Player.COMMAND_GET_METADATA
        );
        if (hay) {
            boolean seMueve = seMueve();
            MediaMetadata ficha = new MediaMetadata.Builder()
                .setTitle(titulo)
                .setArtist(artista)
                .setArtworkUri(imagen.isEmpty() ? null : Uri.parse(imagen))
                .build();
            estado
                .setPlaylist(
                    ImmutableList.of(
                        new MediaItemData.Builder("web")
                            .setMediaItem(new MediaItem.Builder().setMediaId("web").setMediaMetadata(ficha).build())
                            .setMediaMetadata(ficha)
                            .setDurationUs(seMueve ? duracionMs * 1000 : C.TIME_UNSET)
                            .setIsSeekable(seMueve)
                            .build()
                    )
                )
                .setCurrentMediaItemIndex(0)
                .setPlaybackParameters(new PlaybackParameters(velocidad))
                .setContentPositionMs(sonando && seMueve ? PositionSupplier.getExtrapolating(posicionMs, velocidad) : PositionSupplier.getConstant(posicionMs));
            if (seMueve) ordenes.addAll(Player.COMMAND_SEEK_IN_CURRENT_MEDIA_ITEM, Player.COMMAND_SEEK_BACK, Player.COMMAND_SEEK_FORWARD);
        }
        return estado.setAvailableCommands(ordenes.build()).build();
    }

    @Override
    protected ListenableFuture<?> handleSetPlayWhenReady(boolean tocar) {
        posicionMs = getCurrentPosition();
        sonando = tocar;
        avisar();
        mandar(tocar ? "tocar" : "pausa");
        return Futures.immediateVoidFuture();
    }

    @Override
    protected ListenableFuture<?> handleSeek(int elemento, long destinoMs, int orden) {
        if (destinoMs != C.TIME_UNSET) {
            posicionMs = Math.max(0, duracionMs > 0 ? Math.min(destinoMs, duracionMs) : destinoMs);
            mandar("ir:" + posicionMs / 1000.0);
        }
        return Futures.immediateVoidFuture();
    }

    @Override
    protected ListenableFuture<?> handlePrepare() {
        return Futures.immediateVoidFuture();
    }

    @Override
    protected ListenableFuture<?> handleStop() {
        mandar("pausa");
        hay = false;
        sonando = false;
        h.post(this::terminar);
        return Futures.immediateVoidFuture();
    }
}
