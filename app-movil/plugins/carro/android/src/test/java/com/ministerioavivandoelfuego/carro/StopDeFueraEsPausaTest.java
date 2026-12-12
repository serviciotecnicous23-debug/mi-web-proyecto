package com.ministerioavivandoelfuego.carro;

import static org.junit.Assert.assertEquals;

import androidx.media3.common.Player;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;
import org.junit.Test;

/** El «stop» que llega por la sesión (System UI, el carro, los audífonos, Android Auto) es una pausa. */
public class StopDeFueraEsPausaTest {

    /** Un reproductor de mentira que solo anota lo que le piden. */
    private static Player anotador(List<String> pedidos) {
        return (Player) Proxy.newProxyInstance(Player.class.getClassLoader(), new Class<?>[] {Player.class}, (yo, metodo, args) -> {
            pedidos.add(metodo.getName());
            Class<?> tipo = metodo.getReturnType();
            if (tipo == boolean.class) return false;
            if (tipo == int.class) return 0;
            if (tipo == long.class) return 0L;
            if (tipo == float.class) return 0f;
            if (tipo == double.class) return 0d;
            return null;
        });
    }

    @Test
    public void unStopPausaAntesDeDetener() {
        List<String> pedidos = new ArrayList<>();
        new ServicioCarro.StopDeFueraEsPausa(anotador(pedidos)).stop();
        // Primero la pausa: si se detuviera antes, la app vería «connecting» por un instante.
        assertEquals(List.of("pause", "stop"), pedidos);
    }

    @Test
    public void loDemasPasaComoLlega() {
        List<String> pedidos = new ArrayList<>();
        Player jugador = new ServicioCarro.StopDeFueraEsPausa(anotador(pedidos));
        jugador.prepare();
        jugador.play();
        jugador.pause();
        assertEquals(List.of("prepare", "play", "pause"), pedidos);
    }
}
