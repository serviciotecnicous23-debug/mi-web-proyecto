package com.ministerioavivandoelfuego.app.widgets;

/** Lo que viene y lo que está en vivo. */
public class WidgetViene extends BaseWidget {

    @Override
    Forma[] formas(Pintor pintor) {
        return new Forma[] {
            new Forma(110, 50, pintor.viene(1, false)),
            new Forma(110, 92, pintor.viene(1, true)),
            new Forma(110, 140, pintor.viene(2, true)),
            new Forma(110, 188, pintor.viene(3, true)),
        };
    }
}
