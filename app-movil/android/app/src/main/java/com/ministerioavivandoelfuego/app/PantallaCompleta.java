package com.ministerioavivandoelfuego.app;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebChromeClient;
import com.getcapacitor.PluginHandle;

/** El video a pantalla completa (YouTube, las prédicas): Capacitor lo cierra apenas se abre; aquí se ve y gira con el teléfono. */
final class PantallaCompleta extends BridgeWebChromeClient {

    private final Bridge puente;
    private final Activity actividad;
    private FrameLayout marco;
    private CustomViewCallback alCerrar;
    private int giroDeAntes;

    PantallaCompleta(Bridge puente) {
        super(puente);
        this.puente = puente;
        actividad = puente.getActivity();
    }

    private void cine(boolean abierto) {
        PluginHandle telefono = puente.getPlugin("Telefono");
        if (telefono != null && telefono.getInstance() instanceof TelefonoPlugin suyo) suyo.cine(abierto);
    }

    private WindowInsetsControllerCompat barras() {
        return WindowCompat.getInsetsController(actividad.getWindow(), actividad.getWindow().getDecorView());
    }

    @Override
    public void onShowCustomView(View video, CustomViewCallback aviso) {
        if (marco != null) {
            aviso.onCustomViewHidden();
            return;
        }
        marco = new FrameLayout(actividad);
        marco.setBackgroundColor(Color.BLACK);
        marco.setKeepScreenOn(true);
        marco.addView(video, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        alCerrar = aviso;
        giroDeAntes = actividad.getRequestedOrientation();
        ((ViewGroup) actividad.getWindow().getDecorView()).addView(
            marco,
            new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        );
        barras().setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        barras().hide(WindowInsetsCompat.Type.systemBars());
        cine(true);
        actividad.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR);
    }

    @Override
    public void onHideCustomView() {
        salir();
    }

    /** Cierra el video si está a pantalla completa; dice si había uno. */
    boolean salir() {
        if (marco == null) return false;
        ((ViewGroup) actividad.getWindow().getDecorView()).removeView(marco);
        marco.removeAllViews();
        marco = null;
        barras().show(WindowInsetsCompat.Type.systemBars());
        cine(false);
        actividad.setRequestedOrientation(giroDeAntes);
        CustomViewCallback aviso = alCerrar;
        alCerrar = null;
        if (aviso != null) aviso.onCustomViewHidden();
        return true;
    }
}
