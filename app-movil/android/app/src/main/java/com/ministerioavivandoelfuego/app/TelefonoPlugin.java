package com.ministerioavivandoelfuego.app;

import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.MimeTypeMap;
import android.webkit.URLUtil;
import android.webkit.WebView;
import androidx.annotation.RequiresApi;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Lo que el teléfono hace por la página: compartir, guardar en Descargas, bajar un archivo del servidor e imprimir.
 * La página lo usa desde {@code client/src/lib/app-puente.tsx}, donde también están los avisos (en su idioma).
 */
@CapacitorPlugin(name = "Telefono")
public class TelefonoPlugin extends Plugin {

    private Drawable fondo;
    /** Hay un video a pantalla completa. */
    private boolean cine;

    @Override
    public void load() {
        WebView web = getBridge().getWebView();
        // Lo que se descarga por cualquier camino (también un informe que se abre en otra ventana).
        web.setDownloadListener((url, agente, disposicion, tipo, largo) -> {
            JSObject aviso = new JSObject();
            if (URLUtil.isNetworkUrl(url)) {
                String nombre = NombreDeArchivo.delServidor(disposicion);
                bajar(url, NombreDeArchivo.limpio(nombre == null ? URLUtil.guessFileName(url, disposicion, tipo) : nombre, tipo), tipo);
            } else {
                // Lo creó la propia página (blob: o data:): solo ella lo puede leer.
                aviso.put("url", url);
                aviso.put("nombre", NombreDeArchivo.limpio("", tipo));
            }
            notifyListeners("descarga", aviso);
        });
    }

    /** La web ya tiene algo que ver: se quita el emblema del inicio. */
    @PluginMethod
    public void lista(PluginCall call) {
        if (getActivity() instanceof MainActivity principal) principal.seVe();
        call.resolve();
    }

    /**
     * Los colores de detrás de la hora y de los botones de abajo. Solo se notan donde la página no llega hasta ahí (una
     * vista web anterior a la 140, como en Android 9); Capacitor pone ahí el del teléfono, no el del tema de la web.
     */
    @PluginMethod
    public void fondo(PluginCall call) {
        try {
            String arriba = call.getString("color", "");
            fondo = new Fondo(Color.parseColor(arriba), Color.parseColor(call.getString("abajo", arriba)));
        } catch (IllegalArgumentException e) {
            call.reject("No es un color", e);
            return;
        }
        ponerFondo();
        call.resolve();
    }

    /** Con un video a pantalla completa, detrás todo es negro: la franja de la cámara no se queda del color de la página. */
    void cine(boolean abierto) {
        cine = abierto;
        ponerFondo();
    }

    private void ponerFondo() {
        Drawable cual = cine ? new ColorDrawable(Color.BLACK) : fondo;
        if (cual == null) return;
        getBridge().getWebView().post(() -> {
            View ventana = getActivity().getWindow().getDecorView();
            int izquierda = ventana.getPaddingLeft();
            int arriba = ventana.getPaddingTop();
            int derecha = ventana.getPaddingRight();
            int abajo = ventana.getPaddingBottom();
            ventana.setBackground(cual);
            // Al cambiarle el fondo, Android le borra a la ventana el sitio de la hora y de los botones (lo pone SystemBars de
            // Capacitor cuando la vista web es anterior a la 140): la cabecera quedaba debajo del reloj.
            ventana.setPadding(izquierda, arriba, derecha, abajo);
            ventana.requestApplyInsets();
        });
    }

    /** Media pantalla de cada color: la página tapa el centro y solo asoman las orillas. */
    private static final class Fondo extends Drawable {

        private final Paint arriba = new Paint();
        private final Paint abajo = new Paint();

        Fondo(int colorArriba, int colorAbajo) {
            arriba.setColor(colorArriba);
            abajo.setColor(colorAbajo);
        }

        @Override
        public void draw(Canvas lienzo) {
            Rect zona = getBounds();
            lienzo.drawRect(zona.left, zona.top, zona.right, zona.centerY(), arriba);
            lienzo.drawRect(zona.left, zona.centerY(), zona.right, zona.bottom, abajo);
        }

        @Override
        public void setAlpha(int transparencia) {}

        @Override
        public void setColorFilter(ColorFilter filtro) {}

        @Override
        public int getOpacity() {
            return PixelFormat.OPAQUE;
        }
    }

    /** Al girar el teléfono, Capacitor vuelve a poner el suyo. */
    @Override
    protected void handleOnConfigurationChanged(Configuration ajustes) {
        super.handleOnConfigurationChanged(ajustes);
        ponerFondo();
    }

    @PluginMethod
    public void descargar(PluginCall call) {
        String url = call.getString("url", "");
        if (!URLUtil.isNetworkUrl(url)) {
            call.reject("No es una dirección de internet");
            return;
        }
        String nombre = call.getString("nombre", "");
        try {
            bajar(url, NombreDeArchivo.limpio(nombre.isEmpty() ? URLUtil.guessFileName(url, null, null) : nombre, null), null);
            call.resolve();
        } catch (RuntimeException e) {
            call.reject("No se pudo descargar", e);
        }
    }

    /** Lo baja el gestor de descargas del teléfono, con la sesión de la persona, y avisa al terminar. */
    private void bajar(String url, String nombre, String tipo) {
        DownloadManager.Request pedido = new DownloadManager.Request(Uri.parse(url));
        String sesion = CookieManager.getInstance().getCookie(url);
        if (sesion != null) pedido.addRequestHeader("Cookie", sesion);
        pedido.setTitle(nombre);
        if (tipo != null && !tipo.isEmpty()) pedido.setMimeType(tipo);
        pedido.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) pedido.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, nombre);
        else pedido.setDestinationInExternalFilesDir(getContext(), Environment.DIRECTORY_DOWNLOADS, nombre);
        ((DownloadManager) getContext().getSystemService(Context.DOWNLOAD_SERVICE)).enqueue(pedido);
    }

    @PluginMethod
    public void guardar(PluginCall call) {
        String tipo = call.getString("tipo", "");
        String nombre = NombreDeArchivo.limpio(call.getString("nombre", ""), tipo);
        try {
            byte[] datos = Base64.decode(call.getString("base64", ""), Base64.DEFAULT);
            tipo = tipoDe(nombre, tipo);
            Uri uri = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ? enDescargas(nombre, tipo, datos) : enUnTelefonoViejo(nombre, tipo, datos);
            JSObject hecho = new JSObject();
            hecho.put("uri", uri.toString());
            call.resolve(hecho);
        } catch (IOException | RuntimeException e) {
            call.reject("No se pudo guardar", e);
        }
    }

    @RequiresApi(Build.VERSION_CODES.Q)
    private Uri enDescargas(String nombre, String tipo, byte[] datos) throws IOException {
        ContentResolver archivos = getContext().getContentResolver();
        ContentValues ficha = new ContentValues();
        ficha.put(MediaStore.Downloads.DISPLAY_NAME, nombre);
        ficha.put(MediaStore.Downloads.MIME_TYPE, tipo);
        ficha.put(MediaStore.Downloads.IS_PENDING, 1);
        Uri uri = archivos.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, ficha);
        if (uri == null) throw new IOException("El teléfono no dio sitio");
        try (OutputStream salida = archivos.openOutputStream(uri)) {
            if (salida == null) throw new IOException("El teléfono no dio sitio");
            salida.write(datos);
        } catch (IOException e) {
            archivos.delete(uri, null, null);
            throw e;
        }
        ficha.clear();
        ficha.put(MediaStore.Downloads.IS_PENDING, 0);
        archivos.update(uri, ficha, null, null);
        return uri;
    }

    /** Hasta Android 9, escribir en Descargas pide un permiso: se guarda en la carpeta de la aplicación y sale en la lista de Descargas. */
    @SuppressWarnings("deprecation")
    private Uri enUnTelefonoViejo(String nombre, String tipo, byte[] datos) throws IOException {
        File archivo = new File(getContext().getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), nombre);
        try (FileOutputStream salida = new FileOutputStream(archivo)) {
            salida.write(datos);
        }
        ((DownloadManager) getContext().getSystemService(Context.DOWNLOAD_SERVICE)).addCompletedDownload(
            nombre, nombre, true, tipo, archivo.getAbsolutePath(), Math.max(1, datos.length), true
        );
        return uriDe(archivo);
    }

    /** Abre algo que se acaba de guardar. */
    @PluginMethod
    public void abrir(PluginCall call) {
        Uri uri = Uri.parse(call.getString("uri", ""));
        if (!ContentResolver.SCHEME_CONTENT.equals(uri.getScheme())) {
            call.reject("No es un archivo guardado aquí");
            return;
        }
        String tipo = getContext().getContentResolver().getType(uri);
        Intent ver = new Intent(Intent.ACTION_VIEW)
            .setDataAndType(uri, tipo == null ? call.getString("tipo", "*/*") : tipo)
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try {
            getActivity().startActivity(ver);
            call.resolve();
        } catch (ActivityNotFoundException e) {
            call.reject("No hay con qué abrirlo", e);
        }
    }

    @PluginMethod
    public void compartir(PluginCall call) {
        try {
            ArrayList<Uri> uris = new ArrayList<>();
            String tipo = null;
            JSArray archivos = call.getArray("archivos", new JSArray());
            File carpeta = carpetaParaCompartir();
            for (int i = 0; i < archivos.length(); i++) {
                JSONObject a = archivos.getJSONObject(i);
                String nombre = NombreDeArchivo.limpio(a.optString("nombre"), a.optString("tipo"));
                File archivo = new File(carpeta, nombre);
                try (FileOutputStream salida = new FileOutputStream(archivo)) {
                    salida.write(Base64.decode(a.optString("base64"), Base64.DEFAULT));
                }
                uris.add(uriDe(archivo));
                String suyo = tipoDe(nombre, a.optString("tipo"));
                tipo = tipo == null || tipo.equals(suyo) ? suyo : "*/*";
            }
            String titulo = call.getString("titulo", "");
            String texto = call.getString("texto", "");
            String url = call.getString("url", "");
            String mensaje = url.isEmpty() || texto.contains(url) ? texto : texto.isEmpty() ? url : texto + "\n" + url;

            Intent enviar = new Intent(uris.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND);
            enviar.setType(tipo == null ? "text/plain" : tipo);
            if (!mensaje.isEmpty()) enviar.putExtra(Intent.EXTRA_TEXT, mensaje);
            if (!titulo.isEmpty()) {
                enviar.putExtra(Intent.EXTRA_SUBJECT, titulo);
                enviar.putExtra(Intent.EXTRA_TITLE, titulo);
            }
            if (!uris.isEmpty()) {
                if (uris.size() == 1) enviar.putExtra(Intent.EXTRA_STREAM, uris.get(0));
                else enviar.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris);
                ClipData vista = ClipData.newUri(getContext().getContentResolver(), titulo, uris.get(0));
                for (int i = 1; i < uris.size(); i++) vista.addItem(new ClipData.Item(uris.get(i)));
                enviar.setClipData(vista);
                enviar.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            }
            getActivity().startActivity(Intent.createChooser(enviar, null));
            call.resolve();
        } catch (IOException | JSONException | RuntimeException e) {
            call.reject("No se pudo compartir", e);
        }
    }

    /** Vacía al empezar: lo que se compartió antes ya no hace falta. */
    private File carpetaParaCompartir() throws IOException {
        File carpeta = new File(getContext().getCacheDir(), "compartir");
        File[] viejos = carpeta.listFiles();
        if (viejos != null) for (File viejo : viejos) viejo.delete();
        if (!carpeta.isDirectory() && !carpeta.mkdirs()) throw new IOException("Sin carpeta");
        return carpeta;
    }

    private Uri uriDe(File archivo) {
        return FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", archivo);
    }

    private static String tipoDe(String nombre, String tipo) {
        if (tipo != null && !tipo.isEmpty()) return tipo.split(";")[0].trim();
        int punto = nombre.lastIndexOf('.');
        String porNombre = punto < 0 ? null : MimeTypeMap.getSingleton().getMimeTypeFromExtension(nombre.substring(punto + 1).toLowerCase(Locale.ROOT));
        return porNombre == null ? "application/octet-stream" : porNombre;
    }

    /** Imprime la página tal como se ve al imprimir (sus reglas de impresión); termina cuando se cierra la ventana de imprimir. */
    @PluginMethod
    public void imprimir(PluginCall call) {
        String nombre = NombreDeArchivo.limpio(call.getString("nombre", ""), null);
        getActivity().runOnUiThread(() -> {
            PrintDocumentAdapter hoja = getBridge().getWebView().createPrintDocumentAdapter(nombre);
            PrintManager impresoras = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
            if (impresoras == null) {
                call.reject("Este teléfono no imprime");
                return;
            }
            impresoras.print(
                nombre,
                new PrintDocumentAdapter() {
                    @Override
                    public void onStart() {
                        hoja.onStart();
                    }

                    @Override
                    public void onLayout(PrintAttributes antes, PrintAttributes ahora, CancellationSignal cancelar, LayoutResultCallback listo, Bundle extras) {
                        hoja.onLayout(antes, ahora, cancelar, listo, extras);
                    }

                    @Override
                    public void onWrite(PageRange[] paginas, ParcelFileDescriptor destino, CancellationSignal cancelar, WriteResultCallback listo) {
                        hoja.onWrite(paginas, destino, cancelar, listo);
                    }

                    @Override
                    public void onFinish() {
                        hoja.onFinish();
                        call.resolve();
                    }
                },
                new PrintAttributes.Builder().build()
            );
        });
    }
}
