package com.ministerioavivandoelfuego.app.widgets;

import com.ministerioavivandoelfuego.app.R;

/** La Biblia, la academia, la radio, la oración y los juegos, a un toque. */
public class WidgetAccesos extends BaseWidget {

    @Override
    Forma[] formas(Pintor pintor) {
        return new Forma[] {
            new Forma(110, 40, pintor.accesos(R.layout.widget_accesos_bajo)),
            new Forma(110, 78, pintor.accesos(R.layout.widget_accesos)),
        };
    }

    @Override
    boolean conDatos() {
        return false;
    }
}
