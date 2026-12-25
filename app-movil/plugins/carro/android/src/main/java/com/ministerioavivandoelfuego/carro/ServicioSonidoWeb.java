package com.ministerioavivandoelfuego.carro;

import android.app.PendingIntent;
import android.content.Intent;
import androidx.annotation.Nullable;
import androidx.annotation.OptIn;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.session.CommandButton;
import androidx.media3.session.DefaultMediaNotificationProvider;
import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;
import com.google.common.collect.ImmutableList;

/**
 * Mantiene viva la app mientras suena algo de la página con la pantalla apagada, y pone sus botones en la notificación,
 * en la pantalla bloqueada y en los audífonos. Lo enciende {@link SonidoWeb} cuando la persona le da play.
 */
@OptIn(markerClass = UnstableApi.class)
public class ServicioSonidoWeb extends MediaSessionService {

    /** (El reproductor del carro usa el 1001, el de fábrica.) */
    private static final int NOTIFICACION = 1002;

    @Nullable
    private static ServicioSonidoWeb unico;

    private MediaSession sesion;

    static boolean encendido() {
        return unico != null;
    }

    /** Con los saltos (una lección) o sin ellos (la radio: un directo no se adelanta ni se atrasa). */
    static void ponerSaltos(boolean conSaltos) {
        if (unico != null && unico.sesion != null) unico.sesion.setMediaButtonPreferences(unico.botones(conSaltos));
    }

    private ImmutableList<CommandButton> botones(boolean conSaltos) {
        if (!conSaltos) return ImmutableList.of();
        return ImmutableList.of(
            new CommandButton.Builder(CommandButton.ICON_SKIP_BACK_10)
                .setPlayerCommand(Player.COMMAND_SEEK_BACK)
                .setDisplayName(getString(R.string.sonido_atras))
                .setSlots(CommandButton.SLOT_BACK)
                .build(),
            new CommandButton.Builder(CommandButton.ICON_SKIP_FORWARD_10)
                .setPlayerCommand(Player.COMMAND_SEEK_FORWARD)
                .setDisplayName(getString(R.string.sonido_adelante))
                .setSlots(CommandButton.SLOT_FORWARD)
                .build()
        );
    }

    @Override
    public void onCreate() {
        super.onCreate();
        unico = this;
        setMediaNotificationProvider(new DefaultMediaNotificationProvider.Builder(this).setNotificationId(NOTIFICACION).build());
        MediaSession.Builder constructor = new MediaSession.Builder(this, SonidoWeb.get(this))
            .setId("sonido-web")
            .setMediaButtonPreferences(botones(SonidoWeb.get(this).seMueve()));
        Intent abrir = getPackageManager().getLaunchIntentForPackage(getPackageName());
        if (abrir != null) {
            constructor.setSessionActivity(PendingIntent.getActivity(this, NOTIFICACION, abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        }
        sesion = constructor.build();
        addSession(sesion);
    }

    @Override
    public int onStartCommand(@Nullable Intent intento, int banderas, int id) {
        super.onStartCommand(intento, banderas, id);
        return START_NOT_STICKY; // sin la página no hay nada que volver a encender
    }

    @Nullable
    @Override
    public MediaSession onGetSession(MediaSession.ControllerInfo quien) {
        return sesion;
    }

    /** La persona cerró la app: la página se va con ella. */
    @Override
    public void onTaskRemoved(@Nullable Intent tarea) {
        SonidoWeb.get(this).terminar();
        stopSelf();
    }

    @Override
    public void onDestroy() {
        unico = null;
        if (sesion != null) sesion.release();
        sesion = null;
        super.onDestroy();
    }
}
