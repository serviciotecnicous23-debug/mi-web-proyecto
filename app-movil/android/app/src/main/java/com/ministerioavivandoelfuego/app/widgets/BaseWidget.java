package com.ministerioavivandoelfuego.app.widgets;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.os.Build;
import android.os.Bundle;
import android.util.SizeF;
import android.widget.RemoteViews;
import java.util.LinkedHashMap;
import java.util.Map;

/** Lo común de los cinco widgets: se dibujan con lo guardado y, si ya es viejo, mandan a pedirlo (Traer). */
public abstract class BaseWidget extends AppWidgetProvider {

    /** Un dibujo y el tamaño (en dp) desde el que cabe. */
    static final class Forma {

        final int ancho;
        final int alto;
        final RemoteViews dibujo;

        Forma(int ancho, int alto, RemoteViews dibujo) {
            this.ancho = ancho;
            this.alto = alto;
            this.dibujo = dibujo;
        }
    }

    /** Del más pequeño al más grande. */
    abstract Forma[] formas(Pintor pintor);

    /** Los cinco, con el nombre que les da la web (shared/app-widgets.ts). */
    static Map<String, Class<? extends BaseWidget>> todos() {
        Map<String, Class<? extends BaseWidget>> todos = new LinkedHashMap<>();
        todos.put("radio", WidgetRadio.class);
        todos.put("academia", WidgetAcademia.class);
        todos.put("versiculo", WidgetVersiculo.class);
        todos.put("viene", WidgetViene.class);
        todos.put("accesos", WidgetAccesos.class);
        return todos;
    }

    static int[] puestos(Context contexto, Class<? extends BaseWidget> cual) {
        return AppWidgetManager.getInstance(contexto).getAppWidgetIds(new ComponentName(contexto, cual));
    }

    /** Dibuja otra vez los de esa clase que la persona tenga puestos. */
    static void pintar(Context contexto, Class<? extends BaseWidget> cual) {
        int[] ids = puestos(contexto, cual);
        if (ids.length == 0) return;
        try {
            BaseWidget widget = cual.getDeclaredConstructor().newInstance();
            widget.pintar(contexto, AppWidgetManager.getInstance(contexto), ids);
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException(e);
        }
    }

    static void pintarTodos(Context contexto) {
        for (Class<? extends BaseWidget> cual : todos().values()) pintar(contexto, cual);
    }

    private void pintar(Context contexto, AppWidgetManager manda, int[] ids) {
        Forma[] formas = formas(new Pintor(contexto));
        for (int id : ids) manda.updateAppWidget(id, elegir(formas, manda.getAppWidgetOptions(id)));
    }

    /** Desde Android 12 van todas y el teléfono pone la que cabe; antes, se escoge aquí. */
    static RemoteViews elegir(Forma[] formas, Bundle medidas) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Map<SizeF, RemoteViews> tamanos = new LinkedHashMap<>();
            for (Forma forma : formas) tamanos.put(new SizeF(forma.ancho, forma.alto), forma.dibujo);
            return new RemoteViews(tamanos);
        }
        // con el teléfono de pie: el ancho menor y el alto mayor
        return laQueCabe(formas, medidas.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250), medidas.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 110)).dibujo;
    }

    /** La misma cuenta de Android 12: de las que caben, la de tamaño más parecido; si no cabe ninguna, la más pequeña. */
    static Forma laQueCabe(Forma[] formas, int ancho, int alto) {
        Forma mejor = formas[0];
        double menos = Double.MAX_VALUE;
        for (Forma forma : formas) {
            double lejos = Math.hypot(ancho - forma.ancho, alto - forma.alto);
            if (forma.ancho > ancho || forma.alto > alto || lejos >= menos) continue;
            mejor = forma;
            menos = lejos;
        }
        return mejor;
    }

    @Override
    public void onUpdate(Context contexto, AppWidgetManager manda, int[] ids) {
        pintar(contexto, manda, ids);
        if (Datos.viejos(contexto)) Traer.pronto(contexto);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context contexto, AppWidgetManager manda, int id, Bundle medidas) {
        pintar(contexto, manda, new int[] { id });
    }
}
