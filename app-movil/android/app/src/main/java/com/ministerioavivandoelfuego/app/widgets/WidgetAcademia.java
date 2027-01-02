package com.ministerioavivandoelfuego.app.widgets;

import com.ministerioavivandoelfuego.app.R;

/** El siguiente paso en la academia, lo que lleva de la materia y su racha. */
public class WidgetAcademia extends BaseWidget {

    @Override
    Forma[] formas(Pintor pintor) {
        return new Forma[] {
            new Forma(110, 100, pintor.academia(R.layout.widget_academia_chico)),
            new Forma(230, 112, pintor.academia(R.layout.widget_academia)),
        };
    }
}
