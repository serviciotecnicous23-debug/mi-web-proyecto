package com.ministerioavivandoelfuego.app.widgets;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import com.ministerioavivandoelfuego.carro.AvisoDeSonido;

/** Cambió lo que suena, o tocaron la pausa en el widget de la radio. */
public class ReceptorSonido extends BroadcastReceiver {

    static final String PAUSAR = "com.ministerioavivandoelfuego.app.PAUSAR";

    @Override
    public void onReceive(Context contexto, Intent aviso) {
        if (PAUSAR.equals(aviso.getAction())) AvisoDeSonido.pausar();
        if (BaseWidget.puestos(contexto, WidgetRadio.class).length == 0) return;
        Context app = contexto.getApplicationContext();
        AvisoDeSonido sonido = AvisoDeSonido.leer(app);
        if (sonido.suena()) Portada.pedir(sonido.imagen, () -> BaseWidget.pintar(app, WidgetRadio.class));
        BaseWidget.pintar(app, WidgetRadio.class);
    }
}
