package com.ministerioavivandoelfuego.app.widgets;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Shader;
import android.os.Handler;
import android.os.Looper;
import java.io.BufferedInputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** La portada de lo que suena, pequeña y con las esquinas redondas. Se guarda la última. Siempre en el hilo principal. */
final class Portada {

    private static final int LADO = 256;
    private static final ExecutorService RED = Executors.newSingleThreadExecutor();
    private static String direccion = "";
    private static Bitmap dibujo;

    private Portada() {}

    /** La de esa dirección, si ya llegó. */
    static Bitmap ya(String de) {
        return de.equals(direccion) ? dibujo : null;
    }

    /** La baja una sola vez (la app está sonando: Android no la cierra a mitad) y avisa cuando llega. */
    static void pedir(String de, Runnable alLlegar) {
        if (!de.startsWith("https://") || de.equals(direccion)) return;
        direccion = de;
        dibujo = null;
        RED.execute(() -> {
            Bitmap llego = bajar(de);
            new Handler(Looper.getMainLooper()).post(() -> {
                if (!de.equals(direccion)) return;
                if (llego == null) {
                    direccion = ""; // otra vez, con la próxima canción
                    return;
                }
                dibujo = llego;
                alLlegar.run();
            });
        });
    }

    private static Bitmap bajar(String de) {
        HttpURLConnection conexion = null;
        try {
            conexion = (HttpURLConnection) new URL(de).openConnection();
            conexion.setConnectTimeout(8000);
            conexion.setReadTimeout(8000);
            if (conexion.getResponseCode() != 200 || conexion.getContentLength() > 4 * 1024 * 1024) return null;
            try (InputStream entrada = new BufferedInputStream(conexion.getInputStream())) {
                Bitmap entera = BitmapFactory.decodeStream(entrada);
                return entera == null ? null : redonda(entera);
            }
        } catch (Exception | OutOfMemoryError e) {
            return null;
        } finally {
            if (conexion != null) conexion.disconnect();
        }
    }

    static Bitmap redonda(Bitmap entera) {
        int lado = Math.min(entera.getWidth(), entera.getHeight());
        Bitmap cuadrada = Bitmap.createBitmap(entera, (entera.getWidth() - lado) / 2, (entera.getHeight() - lado) / 2, lado, lado);
        Bitmap chica = Bitmap.createScaledBitmap(cuadrada, LADO, LADO, true);
        Bitmap salida = Bitmap.createBitmap(LADO, LADO, Bitmap.Config.ARGB_8888);
        Paint pincel = new Paint(Paint.ANTI_ALIAS_FLAG);
        pincel.setShader(new BitmapShader(chica, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP));
        new Canvas(salida).drawRoundRect(0, 0, LADO, LADO, LADO * 0.18f, LADO * 0.18f, pincel);
        return salida;
    }
}
