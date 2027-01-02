package com.ministerioavivandoelfuego.app.widgets;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.webkit.CookieManager;
import com.ministerioavivandoelfuego.carro.Http;
import org.json.JSONObject;

/** Con la app cerrada, el teléfono pide lo de los widgets a la web (server/app-widgets.ts) con la misma sesión, cuando hay conexión. */
public class Traer extends JobService {

    static final String SITIO = "https://ministerioavivandoelfuego.com";
    private static final String DIRECCION = SITIO + "/api/app/widgets";
    private static final int NUMERO = 7301;

    static void pronto(Context contexto) {
        JobScheduler agenda = contexto.getSystemService(JobScheduler.class);
        if (agenda.getPendingJob(NUMERO) != null) return; // ya está pedido: los otros widgets lo aprovechan
        JobInfo tarea = new JobInfo.Builder(NUMERO, new ComponentName(contexto, Traer.class))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setBackoffCriteria(10 * 60_000L, JobInfo.BACKOFF_POLICY_LINEAR)
            .build();
        agenda.schedule(tarea);
    }

    @Override
    public boolean onStartJob(JobParameters tarea) {
        String galletas;
        try {
            galletas = CookieManager.getInstance().getCookie(DIRECCION); // en el hilo principal, como pide la vista web
        } catch (RuntimeException e) {
            return false; // el teléfono está actualizando la vista web: la próxima vez
        }
        new Thread(() -> jobFinished(tarea, !traer(galletas))).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters tarea) {
        return true;
    }

    private boolean traer(String galletas) {
        try {
            String json = Http.traer(DIRECCION, galletas, 15000);
            if (json == null) return false; // sin señal o la web reiniciándose: queda lo que había
            Datos.guardar(this, Datos.juntar(Datos.leer(this), new JSONObject(json)));
            BaseWidget.pintarTodos(this);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
