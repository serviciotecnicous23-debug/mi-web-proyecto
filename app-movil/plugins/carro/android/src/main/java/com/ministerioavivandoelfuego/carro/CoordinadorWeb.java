package com.ministerioavivandoelfuego.carro;

import android.content.Context;
import android.webkit.WebView;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArrayList;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Para la app del ministerio, cuya página (la web) también tiene audio: la radio en un marco y
 * «Escuchar la lección».
 *
 * Nunca deben sonar dos cosas a la vez:
 * - si empieza a sonar algo en la página (en cualquier marco), se pausa el reproductor nativo;
 * - si empieza el nativo (desde Android Auto o la notificación), se pausa todo lo de la página.
 *
 * Y lo que suena en la página sigue sonando con la pantalla apagada, con sus botones en la pantalla
 * bloqueada, como en el navegador: el guion se lo cuenta a {@link SonidoWeb}.
 */
final class CoordinadorWeb {
    static final String NOMBRE = "carroWeb";

    /**
     * Se pone en cada marco antes de que cargue la página. Lo prueba pruebas/guion-web.test.mjs.
     *
     * La vista web de Android no trae {@code navigator.mediaSession}: aquí se pone uno, y las páginas que
     * cuentan lo que suena (título, imagen, botones) lo cuentan igual que en el navegador. Los sonidos
     * cortos (un acierto, un toque) y la música del juego no dicen qué son: no salen en el teléfono.
     */
    static final String GUION = """
        (function () {
          if (window.__carroWeb || typeof carroWeb === 'undefined') return;
          window.__carroWeb = true;
          // La página de la radio trae «Instalar app»: dentro de una app sobra, y esta clase suya lo quita.
          document.addEventListener('DOMContentLoaded', function () {
            if (location.hostname.indexOf('radio.') === 0) document.documentElement.classList.add('af-standalone');
          });
          var medios = [], seguidos = new WeakSet(), actual = null, acciones = {}, ultimo = '';
          var mandar = function (texto) { try { carroWeb.postMessage(texto); } catch (e) {} };

          var sesion = navigator.mediaSession;
          if (!sesion) {
            var datos = null, estado = 'none';
            sesion = {
              setActionHandler: function () {},
              setPositionState: function () {},
              get metadata() { return datos; },
              set metadata(d) { datos = d; contar(); },
              get playbackState() { return estado; },
              set playbackState(e) { if (e !== estado) { estado = e; contar(); } }
            };
            if (!window.MediaMetadata) {
              window.MediaMetadata = function (d) {
                d = d || {};
                this.title = d.title || ''; this.artist = d.artist || ''; this.album = d.album || ''; this.artwork = d.artwork || [];
              };
            }
            try { Object.defineProperty(navigator, 'mediaSession', { value: sesion, configurable: true }); } catch (e) {}
          }
          var ponerAccion = sesion.setActionHandler;
          sesion.setActionHandler = function (accion, hacer) {
            if (hacer) acciones[accion] = hacer; else delete acciones[accion];
            return ponerAccion.call(sesion, accion, hacer);
          };

          var directo = function (el) { return el.duration === Infinity; };
          var contar = function () {
            var d = sesion.metadata, dato = { hay: false };
            if (actual && d && !actual.ended) {
              var fotos = d.artwork || [], foto = fotos.length ? fotos[fotos.length - 1].src : '';
              var largo = actual.duration > 0 && !directo(actual) ? actual.duration : 0;
              dato = {
                hay: true, sonando: !actual.paused || sesion.playbackState === 'playing',
                titulo: d.title || '', artista: d.artist || '', imagen: foto ? new URL(foto, location.href).href : '',
                posicion: largo ? actual.currentTime : 0, duracion: largo, velocidad: actual.playbackRate || 1
              };
            }
            var texto = JSON.stringify(dato);
            if (texto === ultimo) return;
            ultimo = texto;
            mandar(texto);
          };

          var seguir = function (el) {
            if (!el || seguidos.has(el)) return;
            seguidos.add(el);
            if (medios.push(el) > 60) medios.shift();
            ['playing', 'pause', 'ended', 'emptied', 'seeked', 'ratechange', 'durationchange'].forEach(function (evento) {
              el.addEventListener(evento, function () {
                if (evento === 'playing' && !el.muted && (directo(el) || el.duration >= 20)) actual = el;
                if (el === actual) setTimeout(contar, 0); // después de que la página ponga lo suyo
              });
            });
          };
          var avisar = function (el) {
            seguir(el);
            if (!el || !(el.duration < 20)) mandar('play');
          };
          var tocar = HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play = function () { avisar(this); return tocar.apply(this, arguments); };
          document.addEventListener('play', function (e) { avisar(e.target); }, true);
          window.addEventListener('pagehide', function () { ultimo = ''; mandar('{"hay":false}'); });

          carroWeb.addEventListener('message', function (e) {
            var orden = String(e.data);
            if (orden === 'pausar') {
              medios.forEach(function (m) { try { m.pause(); } catch (x) {} });
              document.querySelectorAll('audio,video').forEach(function (m) { try { m.pause(); } catch (x) {} });
              return;
            }
            if (!actual) return;
            if (orden === 'tocar') {
              if (acciones.play) acciones.play({ action: 'play' }); else actual.play();
            } else if (orden === 'pausa') {
              if (acciones.pause) acciones.pause({ action: 'pause' }); else actual.pause();
            } else if (orden.indexOf('ir:') === 0) {
              var segundo = Number(orden.slice(3));
              if (acciones.seekto) acciones.seekto({ action: 'seekto', seekTime: segundo }); else actual.currentTime = segundo;
            }
          });
        })();
        """;

    private final List<JavaScriptReplyProxy> marcos = new CopyOnWriteArrayList<>();
    private final Context contexto;

    CoordinadorWeb(WebView pagina, Set<String> origenes, Runnable alSonarLaWeb) {
        Set<String> reglas = origenes.isEmpty() ? Collections.singleton("*") : origenes;
        contexto = pagina.getContext();
        try {
            if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
                WebViewCompat.addWebMessageListener(pagina, NOMBRE, reglas, (vista, mensaje, origen, esPrincipal, respuesta) -> {
                    String dato = mensaje.getData();
                    if (dato == null) return;
                    if (!marcos.contains(respuesta)) marcos.add(respuesta);
                    if ("play".equals(dato)) alSonarLaWeb.run();
                    else if (dato.startsWith("{")) contar(dato, respuesta);
                });
            }
            if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
                WebViewCompat.addDocumentStartJavaScript(pagina, GUION, reglas);
            }
        } catch (RuntimeException ignorado) {
            // Un WebView muy viejo: sin coordinar (cada uno con su botón de pausa).
        }
    }

    private void contar(String dato, JavaScriptReplyProxy marco) {
        try {
            SonidoWeb.get(contexto).contar(new JSONObject(dato), marco, orden -> mandar(marco, orden));
        } catch (JSONException ignorado) {
            // No es del guion.
        }
    }

    private void mandar(JavaScriptReplyProxy marco, String orden) {
        try {
            marco.postMessage(orden);
        } catch (RuntimeException e) {
            marcos.remove(marco); // ese marco ya no está
        }
    }

    /** Empezó a sonar lo nativo: se pausa todo lo que sonaba en la página. */
    void pausarWeb() {
        for (JavaScriptReplyProxy marco : marcos) mandar(marco, "pausar");
        SonidoWeb.get(contexto).terminar();
    }
}
