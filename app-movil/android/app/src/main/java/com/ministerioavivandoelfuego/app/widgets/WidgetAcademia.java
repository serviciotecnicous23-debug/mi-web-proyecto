package com.ministerioavivandoelfuego.app.widgets;

import com.ministerioavivandoelfuego.app.R;

/** El siguiente paso en la academia, lo que lleva de la materia y su racha. */
public class WidgetAcademia extends BaseWidget {

    @Override
    Forma[] formas(Pintor pintor) {
        float letra = pintor.letra;
        return new Forma[] {
            new Forma(110, 27 + 61 * letra, pintor.academia(R.layout.widget_academia_chico, true)),
            new Forma(110, 42 + 75 * letra, pintor.academia(R.layout.widget_academia_chico, false)),
            new Forma(230, 35 + 76 * letra, pintor.academia(R.layout.widget_academia, true)),
            new Forma(230, 49 + 76 * letra, pintor.academia(R.layout.widget_academia, false)),
        };
    }
}
