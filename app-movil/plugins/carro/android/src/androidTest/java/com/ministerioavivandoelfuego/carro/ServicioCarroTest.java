package com.ministerioavivandoelfuego.carro;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.junit.Assert.fail;

import android.app.NotificationManager;
import android.content.ComponentName;
import android.content.Context;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.SystemClock;
import android.service.notification.StatusBarNotification;
import androidx.core.content.ContextCompat;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.session.LibraryResult;
import androidx.media3.session.MediaBrowser;
import androidx.media3.session.MediaConstants;
import androidx.media3.session.SessionToken;
import androidx.test.core.app.ApplicationProvider;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import com.google.common.collect.ImmutableList;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.FutureTask;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Se conecta al servicio igual que Android Auto (un MediaBrowser): recorre las carpetas, pide la radio
 * por voz y la hace sonar de verdad, y la detiene desde fuera (necesita internet: usa la radio, el catálogo
 * del carro y las lecciones reales de la web).
 */
@RunWith(AndroidJUnit4.class)
public class ServicioCarroTest {
    /** El catálogo del carro de la web, el mismo que pide la app (sin sesión trae las lecciones públicas). */
    private static final String CATALOGO_VIVO = "https://ministerioavivandoelfuego.com/api/carro/catalogo";

    private HandlerThread hilo;
    private Handler enHiloDelNavegador;
    private MediaBrowser navegador;

    /** Lo que le pasa al reproductor durante la prueba: sale en el mensaje si algo no pasa. */
    private final List<String> sucesos = new CopyOnWriteArrayList<>();

    private final Player.Listener vigia = new Player.Listener() {
        @Override
        public void onPlaybackStateChanged(int estado) {
            if (estado == Player.STATE_BUFFERING) sucesos.add("cargando");
            else if (estado == Player.STATE_READY) sucesos.add("listo");
            else if (estado == Player.STATE_IDLE) sucesos.add("detenido");
        }

        @Override
        public void onPlayerError(PlaybackException error) {
            sucesos.add("error " + error.getErrorCodeName());
        }
    };

    @Before
    public void conectar() throws Exception {
        hilo = new HandlerThread("prueba-carro");
        hilo.start();
        enHiloDelNavegador = new Handler(hilo.getLooper());
        Context contexto = ApplicationProvider.getApplicationContext();
        SessionToken token = new SessionToken(contexto, new ComponentName(contexto, ServicioCarro.class));
        navegador = en(() -> new MediaBrowser.Builder(contexto, token).setApplicationLooper(hilo.getLooper()).buildAsync())
            .get(30, TimeUnit.SECONDS);
        en(() -> {
            navegador.addListener(vigia);
            return null;
        });
    }

    @After
    public void soltar() throws Exception {
        if (navegador != null) {
            en(() -> {
                // Se detiene SIN vaciar la lista. Con la lista vacía Media3 quita la notificación; si la prueba siguiente
                // la vuelve a poner enseguida, System UI (Android 14) aún está revisando la vieja y, al descartarla
                // (MediaDataManager.dismissMediaData), manda «stop» a la sesión, que ya está sonando otra cosa: así
                // se cortaba la radio a los 2 s de empezar (CI del 11 y 12 de diciembre). Cada prueba pone su propio audio.
                navegador.pause();
                navegador.stop();
                navegador.release();
                return null;
            });
        }
        hilo.quitSafely();
    }

    /** Media3 exige usar el navegador desde su propio hilo. */
    private <T> T en(Callable<T> tarea) throws Exception {
        FutureTask<T> futura = new FutureTask<>(tarea);
        enHiloDelNavegador.post(futura);
        return futura.get(30, TimeUnit.SECONDS);
    }

    private void esperar(int segundos, String que, Callable<Boolean> condicion) throws Exception {
        long hasta = SystemClock.elapsedRealtime() + segundos * 1000L;
        while (SystemClock.elapsedRealtime() < hasta) {
            if (Boolean.TRUE.equals(en(condicion))) return;
            Thread.sleep(250);
        }
        fail("No pasó en " + segundos + " s: " + que + " · " + diagnostico());
    }

    /** Cómo estaba el reproductor cuando algo no pasó y lo que le pasó antes (para entender el fallo desde el informe). */
    private String diagnostico() {
        String antes = " · sucesos: " + sucesos;
        try {
            return en(() -> "estado=" + navegador.getPlaybackState() + " quiere=" + navegador.getPlayWhenReady()
                + " error=" + navegador.getPlayerError() + " foto=" + navegador.getSessionExtras().getString(ServicioCarro.CLAVE_ESTADO))
                + antes;
        } catch (Exception e) {
            return "sin diagnóstico: " + e + antes;
        }
    }

    private static List<String> ids(List<MediaItem> items) {
        List<String> ids = new ArrayList<>();
        for (MediaItem item : items) ids.add(item.mediaId);
        return ids;
    }

    /**
     * El audio de una lección pública tal como lo da hoy el catálogo vivo de la web. No se escribe fijo: el nombre
     * del archivo lleva un código que cambia cada vez que se graba otra vez la voz ({@code n1-biblia-1-<código>.m4a})
     * y el viejo se borra, así que un día daba 404 y la prueba fallaba sin que el carro tuviera nada malo.
     */
    private static String audioDeUnaLeccionPublica() {
        String json = null;
        for (int intento = 1; json == null && intento <= 3; intento++) {
            if (intento > 1) SystemClock.sleep(3000);
            json = Http.traer(CATALOGO_VIVO, null, 20000);
        }
        assertNotNull("No respondió el catálogo vivo: " + CATALOGO_VIVO, json);
        Catalogo vivo = Catalogo.desde(json);
        assertNotNull("No se pudo leer el catálogo vivo: " + CATALOGO_VIVO, vivo);
        Catalogo.Nodo leccion = vivo.buscar("leccion:n1-biblia-1");
        if (leccion == null || !leccion.esArchivo()) {
            leccion = null;
            for (Catalogo.Nodo nodo : vivo.queSuenan()) {
                if (nodo.esArchivo() && nodo.id.startsWith("leccion:")) {
                    leccion = nodo;
                    break;
                }
            }
        }
        assertNotNull("El catálogo vivo no trae ninguna lección pública con voz: " + CATALOGO_VIVO, leccion);
        return leccion.audio.urls.get(0);
    }

    /**
     * Pone el catálogo de la prueba (el de fábrica de assets/capacitor.config.json) con ese audio en sus lecciones,
     * por el mismo camino que usa la página de la app (Carro.ponerCatalogo).
     */
    private static void ponerLasLeccionesCon(String audio) throws Exception {
        Context contexto = ApplicationProvider.getApplicationContext();
        JSONObject catalogo = catalogoDeFabrica(contexto);
        JSONArray raiz = catalogo.getJSONArray("raiz");
        for (int i = 0; i < raiz.length(); i++) {
            JSONObject carpeta = raiz.getJSONObject(i);
            if (!"academia".equals(carpeta.getString("id"))) continue;
            JSONArray lecciones = carpeta.getJSONArray("hijos");
            for (int j = 0; j < lecciones.length(); j++) {
                lecciones.getJSONObject(j).getJSONObject("audio").put("urls", new JSONArray().put(audio));
            }
        }
        FuenteCatalogo fuente = FuenteCatalogo.get(contexto);
        assertTrue("El catálogo de la prueba no sirve", fuente.poner(catalogo.toString()));
        // poner() lo aplica en el hilo principal; esto corre detrás, con el catálogo ya puesto.
        AtomicReference<String> puesto = new AtomicReference<>();
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            Catalogo.Nodo leccion = fuente.actual().buscar("leccion:biblia-1");
            puesto.set(leccion != null && leccion.audio != null ? leccion.audio.urls.get(0) : null);
        });
        assertEquals(audio, puesto.get());
    }

    private static JSONObject catalogoDeFabrica(Context contexto) throws Exception {
        try (InputStream entrada = contexto.getAssets().open("capacitor.config.json")) {
            ByteArrayOutputStream salida = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int leidos;
            while ((leidos = entrada.read(buffer)) != -1) salida.write(buffer, 0, leidos);
            return new JSONObject(new String(salida.toByteArray(), StandardCharsets.UTF_8))
                .getJSONObject("plugins").getJSONObject("Carro").getJSONObject("catalogo");
        }
    }

    @Test
    public void androidAutoVeLasCarpetasYLoQueSuena() throws Exception {
        LibraryResult<MediaItem> raiz = en(() -> navegador.getLibraryRoot(null)).get(30, TimeUnit.SECONDS);
        assertEquals(LibraryResult.RESULT_SUCCESS, raiz.resultCode);
        assertNotNull(raiz.value);
        assertEquals(ServicioCarro.RAIZ, raiz.value.mediaId);
        assertNotNull(raiz.params);
        assertEquals(MediaConstants.EXTRAS_VALUE_CONTENT_STYLE_LIST_ITEM,
            raiz.params.extras.getInt(MediaConstants.EXTRAS_KEY_CONTENT_STYLE_PLAYABLE));

        LibraryResult<ImmutableList<MediaItem>> pestanas = en(() -> navegador.getChildren(ServicioCarro.RAIZ, 0, 100, null))
            .get(30, TimeUnit.SECONDS);
        assertNotNull(pestanas.value);
        assertEquals(List.of("radio", "academia"), ids(pestanas.value));
        MediaMetadata radio = pestanas.value.get(0).mediaMetadata;
        assertEquals(Boolean.TRUE, radio.isBrowsable);
        assertEquals(Boolean.FALSE, radio.isPlayable);
        assertEquals(Integer.valueOf(MediaMetadata.MEDIA_TYPE_FOLDER_RADIO_STATIONS), radio.mediaType);
        // Android Auto solo dibuja carátulas del propio teléfono en las listas.
        assertNotNull(radio.artworkUri);
        assertEquals("android.resource", radio.artworkUri.getScheme());

        LibraryResult<ImmutableList<MediaItem>> directos = en(() -> navegador.getChildren("radio", 0, 100, null))
            .get(30, TimeUnit.SECONDS);
        assertNotNull(directos.value);
        assertEquals(List.of("radio:normal"), ids(directos.value));
        assertEquals(Boolean.TRUE, directos.value.get(0).mediaMetadata.isPlayable);
        assertEquals(Integer.valueOf(MediaMetadata.MEDIA_TYPE_RADIO_STATION), directos.value.get(0).mediaMetadata.mediaType);

        LibraryResult<ImmutableList<MediaItem>> lecciones = en(() -> navegador.getChildren("academia", 0, 1, null))
            .get(30, TimeUnit.SECONDS);
        assertNotNull(lecciones.value);
        // Va por páginas: de una en una.
        assertEquals(List.of("leccion:biblia-1"), ids(lecciones.value));

        LibraryResult<ImmutableList<MediaItem>> nada = en(() -> navegador.getChildren("no-existe", 0, 10, null))
            .get(30, TimeUnit.SECONDS);
        assertTrue(nada.resultCode != LibraryResult.RESULT_SUCCESS);
    }

    @Test
    public void porVozSuenaLaRadioYLlegaLaCancionSinCortar() throws Exception {
        en(() -> {
            navegador.setMediaItem(new MediaItem.Builder()
                .setRequestMetadata(new MediaItem.RequestMetadata.Builder().setSearchQuery("pon la radio de Avivando el Fuego").build())
                .build());
            navegador.prepare();
            navegador.play();
            return null;
        });
        esperar(45, "la radio suena", () -> navegador.isPlaying());
        assertEquals("radio:normal", en(() -> navegador.getCurrentMediaItem().mediaId));

        // AzuraCast cuenta qué suena: el título cambia al de la canción y el audio sigue.
        esperar(45, "llega la canción", () -> {
            CharSequence titulo = navegador.getMediaMetadata().title;
            return titulo != null && !"Radio en vivo".contentEquals(titulo);
        });
        Thread.sleep(2000);
        // La radio en vivo llega por internet: a veces se queda cargando un instante, o se cae y el servicio la
        // reconecta (si no avanza en 12 s). Lo que importa es que el cambio de datos no la detenga: se le da un rato
        // antes de darla por cortada, y si no vuelve, el mensaje cuenta lo que le pasó al reproductor («detenido» sin
        // error y sin volver a «cargando» es un «stop» que llegó de fuera: el servicio solo la detiene para volver a
        // prepararla en el acto).
        esperar(30, "sigue sonando después de cambiar los datos", () -> navegador.isPlaying());
        assertEquals("radio:normal", en(() -> navegador.getCurrentMediaItem().mediaId));

        // La foto que la app lee de la sesión dice lo mismo (llega por su lado: se le da un momento).
        esperar(10, "la foto de la sesión dice que suena la radio", () -> {
            String foto = navegador.getSessionExtras().getString(ServicioCarro.CLAVE_ESTADO);
            if (foto == null) return false;
            JSONObject estado = new JSONObject(foto);
            return "playing".equals(estado.optString("estado")) && "radio:normal".equals(estado.optString("id"))
                && estado.optBoolean("enVivo");
        });
    }

    @Test
    public void unaLeccionSuenaConSuColaYSePuedeAdelantar() throws Exception {
        String audio = audioDeUnaLeccionPublica();
        ponerLasLeccionesCon(audio);
        en(() -> {
            navegador.setMediaItem(new MediaItem.Builder().setMediaId("leccion:biblia-1").build());
            navegador.prepare();
            navegador.play();
            return null;
        });
        esperar(45, "la lección suena (" + audio + ")", () -> navegador.isPlaying());
        // La cola son las lecciones de la carpeta: se puede pasar a la siguiente.
        assertEquals(Integer.valueOf(2), en(() -> navegador.getMediaItemCount()));
        assertTrue(en(() -> navegador.getDuration() > 60000));
        en(() -> {
            navegador.seekTo(60000);
            return null;
        });
        esperar(20, "adelanta un minuto", () -> navegador.getCurrentPosition() >= 59000);
        assertTrue(en(() -> navegador.hasNextMediaItem()));
    }

    /** El estado que la app lee en la foto de la sesión (se llama en el hilo del navegador). */
    private String estadoDeLaFoto() throws Exception {
        String foto = navegador.getSessionExtras().getString(ServicioCarro.CLAVE_ESTADO);
        return foto == null ? null : new JSONObject(foto).optString("estado");
    }

    /**
     * Un «stop» de fuera es una pausa. Lo mandan System UI (al descartar el reproductor), el botón de parar del carro o
     * de los audífonos y Android Auto, y llega por la sesión igual que el de este navegador. Antes la foto se quedaba en
     * «connecting» para siempre: la app y el carro decían «Conectando…» sin que nada conectara.
     * Va después de la prueba de la radio (JUnit las ordena por el hash del nombre). Si fuera antes, la radio quedaría
     * con la canción ya leída y aquella prueba esperaría a que cambie la canción.
     */
    @Test
    public void unStopDeFueraPausaLaRadioYNoQuedaConectando() throws Exception {
        en(() -> {
            navegador.setMediaItem(new MediaItem.Builder().setMediaId("radio:normal").build());
            navegador.prepare();
            navegador.play();
            return null;
        });
        esperar(45, "la radio suena", () -> navegador.isPlaying());

        en(() -> {
            navegador.stop();
            return null;
        });
        esperar(10, "después del stop de fuera la foto dice «paused» y ya no quiere sonar", () -> "paused".equals(estadoDeLaFoto())
            && !navegador.getPlayWhenReady() && navegador.getPlaybackState() == Player.STATE_IDLE);

        // Se queda en pausa: no vuelve a sonar sola ni se pone a reconectar. Como ya no quiere sonar, tampoco arranca
        // cuando vuelve la red.
        Thread.sleep(3000);
        if (!"paused".equals(en(this::estadoDeLaFoto)) || en(() -> navegador.getPlayWhenReady())) {
            fail("Volvió a sonar o a conectar sola después del stop de fuera · " + diagnostico());
        }

        // Al darle play otra vez vuelve a sonar: se prepara de nuevo, en el momento actual del directo.
        en(() -> {
            navegador.play();
            return null;
        });
        esperar(45, "vuelve a sonar al darle play", () -> navegador.isPlaying());
        esperar(10, "la foto dice que suena otra vez", () -> "playing".equals(estadoDeLaFoto()));
    }

    /** Los botones del widget de la radio: suena sin que nadie elija nada en la app, y se calla desde el mismo widget. */
    @Test
    public void elWidgetPoneLaRadioYLaCalla() throws Exception {
        Context contexto = ApplicationProvider.getApplicationContext();
        // dos toques seguidos, como quien cree que no le hizo caso
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            ContextCompat.startForegroundService(contexto, AvisoDeSonido.ponerLaRadio(contexto));
            ContextCompat.startForegroundService(contexto, AvisoDeSonido.ponerLaRadio(contexto));
        });
        esperar(40, "el widget pone la radio",
            () -> navegador.isPlaying() && navegador.getCurrentMediaItem() != null && navegador.getCurrentMediaItem().mediaId.startsWith("radio:"));
        assertTrue("el widget tiene que enseñar que suena", sonidoParaLosWidgets().suena());
        esperar(20, "el aviso con sus botones", ServicioCarroTest::avisoConBotones);
        // otra vez «escuchar» cuando ya suena (otra app la calló un momento): el aviso no se queda sin el botón de pausa
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> ContextCompat.startForegroundService(contexto, AvisoDeSonido.ponerLaRadio(contexto)));
        SystemClock.sleep(3000);
        esperar(10, "el aviso sigue con sus botones", ServicioCarroTest::avisoConBotones);
        InstrumentationRegistry.getInstrumentation().runOnMainSync(AvisoDeSonido::pausar);
        esperar(10, "el widget la calla", () -> !navegador.getPlayWhenReady());
        assertFalse("el widget tiene que enseñar la pausa", sonidoParaLosWidgets().suena());
    }

    private static boolean avisoConBotones() {
        for (StatusBarNotification aviso : ApplicationProvider.getApplicationContext().getSystemService(NotificationManager.class).getActiveNotifications()) {
            if (aviso.getNotification().actions != null && aviso.getNotification().actions.length > 0) return true;
        }
        return false;
    }

    private static AvisoDeSonido sonidoParaLosWidgets() {
        AtomicReference<AvisoDeSonido> sonido = new AtomicReference<>();
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> sonido.set(AvisoDeSonido.leer(ApplicationProvider.getApplicationContext())));
        return sonido.get();
    }
}
