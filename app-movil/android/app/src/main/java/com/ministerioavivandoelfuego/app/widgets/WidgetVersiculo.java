package com.ministerioavivandoelfuego.app.widgets;

/** El versículo del día. */
public class WidgetVersiculo extends BaseWidget {

    @Override
    Forma[] formas(Pintor pintor) {
        // 11 es lo que mide un renglón con la letra más pequeña: el pasaje que ni así cabe termina en «…» y no en un renglón a medias
        int[] angosto = { 1, 3, 5, 6, 7, 8, 9, 10, 12 };
        int[] ancho = { 6, 8, 10, 12 };
        Forma[] formas = new Forma[angosto.length + ancho.length];
        int n = 0;
        for (int renglones : angosto) formas[n++] = new Forma(110, 34 + 18 * pintor.letra + 11 * renglones, pintor.versiculo(false, renglones));
        for (int renglones : ancho) formas[n++] = new Forma(230, 34 + 34 * pintor.letra + 11 * renglones, pintor.versiculo(true, renglones));
        return formas;
    }

    /** Los del mes entero los dejó la web la última vez que se abrió la app. */
    @Override
    boolean conDatos() {
        return false;
    }
}
