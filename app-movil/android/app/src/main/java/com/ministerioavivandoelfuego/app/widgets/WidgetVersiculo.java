package com.ministerioavivandoelfuego.app.widgets;

/** El versículo del día. */
public class WidgetVersiculo extends BaseWidget {

    @Override
    Forma[] formas(Pintor pintor) {
        return new Forma[] {
            new Forma(110, 50, pintor.versiculo(false)),
            new Forma(230, 100, pintor.versiculo(true)),
        };
    }
}
