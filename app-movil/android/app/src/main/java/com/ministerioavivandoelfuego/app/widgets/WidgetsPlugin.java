package com.ministerioavivandoelfuego.app.widgets;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.os.Build;
import android.os.Bundle;
import android.webkit.CookieManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Map;
import org.json.JSONException;
import org.json.JSONObject;

/** Los widgets de la pantalla de inicio, para la web (client/src/lib/app-widgets.ts). */
@CapacitorPlugin(name = "Widgets")
public class WidgetsPlugin extends Plugin {

    /** Lo que van a enseñar. */
    @PluginMethod
    public void poner(PluginCall llamada) {
        try {
            Datos.guardar(getContext(), new JSONObject(llamada.getString("json", "")));
        } catch (JSONException e) {
            llamada.reject("No se entiende lo que llegó");
            return;
        }
        // la sesión, al disco: con la app cerrada, el teléfono pregunta con ella
        CookieManager.getInstance().flush();
        BaseWidget.pintarTodos(getContext());
        llamada.resolve();
    }

    /** Salió de su cuenta. */
    @PluginMethod
    public void borrar(PluginCall llamada) {
        Datos.borrarLoPersonal(getContext());
        BaseWidget.pintar(getContext(), WidgetAcademia.class);
        llamada.resolve();
    }

    /** Cuántos tiene puestos de cada uno, y si este teléfono deja agregarlos desde aquí. */
    @PluginMethod
    public void puestos(PluginCall llamada) {
        JSObject cuantos = new JSObject();
        for (Map.Entry<String, Class<? extends BaseWidget>> uno : BaseWidget.todos().entrySet()) cuantos.put(uno.getKey(), BaseWidget.puestos(getContext(), uno.getValue()).length);
        llamada.resolve(new JSObject().put("puede", sePuedeAgregar()).put("puestos", cuantos));
    }

    /** Le pide a la pantalla de inicio que lo agregue: el teléfono se lo pregunta a la persona. */
    @PluginMethod
    public void anadir(PluginCall llamada) {
        Class<? extends BaseWidget> cual = BaseWidget.todos().get(llamada.getString("cual", ""));
        if (cual == null || !sePuedeAgregar()) {
            llamada.resolve(new JSObject().put("pedido", false));
            return;
        }
        Context contexto = getContext();
        getActivity().runOnUiThread(() -> {
            Bundle muestra = new Bundle();
            try {
                BaseWidget.Forma[] formas = cual.getDeclaredConstructor().newInstance().formas(new Pintor(contexto));
                muestra.putParcelable(AppWidgetManager.EXTRA_APPWIDGET_PREVIEW, formas[formas.length - 1].dibujo);
            } catch (ReflectiveOperationException e) {
                // sin muestra: sale la de siempre
            }
            llamada.resolve(new JSObject().put("pedido", AppWidgetManager.getInstance(contexto).requestPinAppWidget(new ComponentName(contexto, cual), muestra, null)));
        });
    }

    private boolean sePuedeAgregar() {
        AppWidgetManager manda = AppWidgetManager.getInstance(getContext());
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && manda != null && manda.isRequestPinAppWidgetSupported();
    }
}
