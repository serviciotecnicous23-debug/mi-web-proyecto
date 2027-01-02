package com.ministerioavivandoelfuego.app;

import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import com.ministerioavivandoelfuego.app.widgets.WidgetsPlugin;
import org.json.JSONObject;

/**
 * La web oficial dentro de la aplicación, con lo que un navegador ya trae y la vista web de Android no:
 * el botón «atrás», el video a pantalla completa y los enlaces del ministerio que se abren aquí.
 * Compartir, guardar e imprimir están en {@link TelefonoPlugin}.
 */
public class MainActivity extends BridgeActivity {

    private static final String SITIO = "ministerioavivandoelfuego.com";
    /** El emblema se queda hasta que la web se ve; con una señal muy lenta, como mucho esto. */
    private static final long INICIO_MS = 6000;

    private PantallaCompleta pantalla;
    private volatile boolean seVe;
    /** La web ya está abierta (no solo pedida): se puede cambiar de página sin recargarla. */
    private boolean abierta;

    @Override
    protected void onCreate(Bundle guardado) {
        long empezo = SystemClock.uptimeMillis();
        SplashScreen.installSplashScreen(this).setKeepOnScreenCondition(() -> !seVe && SystemClock.uptimeMillis() - empezo < INICIO_MS);
        registerPlugin(TelefonoPlugin.class);
        if (AppWidgetManager.getInstance(this) != null) registerPlugin(WidgetsPlugin.class); // un Chromebook no tiene widgets: la web no los ofrece
        super.onCreate(guardado);
        if (bridge == null) { // un teléfono sin vista web: Capacitor ya muestra su aviso
            seVe();
            return;
        }
        bridge.addWebViewListener(
            new WebViewListener() {
                @Override
                public void onPageCommitVisible(WebView web, String url) {
                    abierta = url.startsWith("https://" + SITIO);
                    if (!abierta) seVe(); // la página «sin conexión»
                }

                /** La web avisa cuando ya hay algo que ver (TelefonoPlugin.lista); por si no avisa: */
                @Override
                public void onPageLoaded(WebView web) {
                    web.postDelayed(MainActivity.this::seVe, 2500);
                }

                /** El teléfono se quedó sin memoria y cerró la página: se vuelve a abrir donde iba, en vez de cerrarse la app. */
                @Override
                public boolean onRenderProcessGone(WebView web, RenderProcessGoneDetail detalle) {
                    String donde = web.getUrl();
                    if (donde != null) setIntent(new Intent(Intent.ACTION_VIEW, Uri.parse(donde), MainActivity.this, MainActivity.class));
                    recreate();
                    return true;
                }
            }
        );
        pantalla = new PantallaCompleta(bridge);
        bridge.getWebView().setWebChromeClient(pantalla);
        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    atras();
                }
            }
        );
    }

    /** Ya hay algo que ver: se quita el emblema del inicio. */
    void seVe() {
        seVe = true;
    }

    /** Como en el navegador: cierra el video, vuelve a la página anterior y, en la primera, deja la aplicación en segundo plano. */
    private void atras() {
        if (pantalla.salir()) return;
        WebView web = bridge.getWebView();
        if (web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }

    /** Un enlace del ministerio (de un correo o de un mensaje) abre esa página aquí. También llega al arrancar (BridgeActivity.load). */
    @Override
    protected void onNewIntent(Intent intento) {
        super.onNewIntent(intento);
        Uri enlace = intento == null || !Intent.ACTION_VIEW.equals(intento.getAction()) ? null : intento.getData();
        if (enlace == null || bridge == null || !"https".equals(enlace.getScheme()) || !SITIO.equals(enlace.getHost())) return;
        WebView web = bridge.getWebView();
        if (!abierta) {
            web.loadUrl(enlace.toString());
            return;
        }
        // Cambia de página sin recargar: así la radio no se corta.
        String ruta = enlace.getEncodedPath() == null || enlace.getEncodedPath().isEmpty() ? "/" : enlace.getEncodedPath();
        if (enlace.getEncodedQuery() != null) ruta += "?" + enlace.getEncodedQuery();
        if (enlace.getEncodedFragment() != null) ruta += "#" + enlace.getEncodedFragment();
        web.evaluateJavascript(
            "history.pushState({}, '', " + JSONObject.quote(ruta) + "); dispatchEvent(new PopStateEvent('popstate'));",
            null
        );
    }
}
