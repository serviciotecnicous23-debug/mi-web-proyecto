package com.ministerioavivandoelfuego.app.widgets;

import com.ministerioavivandoelfuego.app.R;

/** Escuchar y pausar la radio, y qué está sonando. */
public class WidgetRadio extends BaseWidget {

    @Override
    Forma[] formas(Pintor pintor) {
        return new Forma[] {
            new Forma(110, 100, pintor.radio(R.layout.widget_radio_chico, false)),
            new Forma(180, 40, pintor.radio(R.layout.widget_radio, false)),
            new Forma(180, 70, pintor.radio(R.layout.widget_radio, true)),
            new Forma(250, 106, pintor.radio(R.layout.widget_radio_alto, true)),
        };
    }
}
