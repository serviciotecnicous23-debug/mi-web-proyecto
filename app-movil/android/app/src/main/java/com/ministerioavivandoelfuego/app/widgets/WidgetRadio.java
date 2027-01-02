package com.ministerioavivandoelfuego.app.widgets;

import com.ministerioavivandoelfuego.app.R;

/** Escuchar y pausar la radio, y qué está sonando. */
public class WidgetRadio extends BaseWidget {

    @Override
    Forma[] formas(Pintor pintor) {
        float letra = pintor.letra;
        return new Forma[] {
            new Forma(110, 40, pintor.radio(R.layout.widget_radio, Pintor.SIN_TEXTO)),
            new Forma(110, 75 + 37 * letra, pintor.radio(R.layout.widget_radio_chico, Pintor.CON_SOBRE)),
            new Forma(110, 75 + 56 * letra, pintor.radio(R.layout.widget_radio_chico, Pintor.ENTERO)),
            new Forma(210, 16 + 23 * letra, pintor.radio(R.layout.widget_radio, Pintor.SOLO_TITULO)),
            new Forma(210, 19 + 37 * letra, pintor.radio(R.layout.widget_radio, Pintor.CON_SOBRE)),
            new Forma(210, 19 + 55 * letra, pintor.radio(R.layout.widget_radio, Pintor.ENTERO)),
            new Forma(250, Math.max(106, 19 + 74 * letra), pintor.radio(R.layout.widget_radio_alto, Pintor.ENTERO)),
        };
    }
}
