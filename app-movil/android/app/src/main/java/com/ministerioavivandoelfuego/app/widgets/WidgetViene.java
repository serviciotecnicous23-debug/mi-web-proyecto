package com.ministerioavivandoelfuego.app.widgets;

/** Lo que viene y lo que está en vivo. */
public class WidgetViene extends BaseWidget {

    @Override
    Forma[] formas(Pintor pintor) {
        float cabeza = 24 + 19 * pintor.letra;
        float fila = 6 + Math.max(42, 38 * pintor.letra);
        return new Forma[] {
            new Forma(110, 2 + fila, pintor.viene(1, false)),
            new Forma(110, cabeza + fila, pintor.viene(1, true)),
            new Forma(110, cabeza + 2 * fila, pintor.viene(2, true)),
            new Forma(110, cabeza + 3 * fila, pintor.viene(3, true)),
        };
    }
}
