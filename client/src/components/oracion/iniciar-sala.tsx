// La sala de oración en vivo, para que un líder o maestro la abra cuando no está en vivo (26-dic-2026): lo mismo que el botón
// de LiveRoom (el nombre de la sala, opcional, y se les avisa a todos), con el diseño de la página. Ya en vivo, la sala la
// muestra LiveRoom arriba del muro, con su botón para unirse y el de finalizar.
import { useState } from "react";
import { Radio } from "lucide-react";
import { Campo, Linea, VentanaLado } from "@/components/admin/campos";
import { useStartLiveRoom } from "@/hooks/use-users";

export function IniciarSala() {
  const [abierta, setAbierta] = useState(false);
  const [nombre, setNombre] = useState("");
  const iniciar = useStartLiveRoom();
  return (
    <section className="or-sala-lider" aria-label="Sala de oración en vivo" data-testid="iniciar-sala">
      <i aria-hidden="true"><Radio /></i>
      <div><b>Sala de oración en vivo</b><small>Ábrela cuando quieras orar con los hermanos por video: se les avisa a todos.</small></div>
      <button type="button" className="ps-suave" onClick={() => setAbierta(true)} data-testid="button-iniciar-sala">Iniciar</button>
      {abierta && (
        <VentanaLado
          titulo="Iniciar sala de oración"
          detalle="Se creará una sala de video para la reunión de oración. Todos los usuarios recibirán una notificación."
          icono={Radio}
          alCerrar={() => setAbierta(false)}
          testId="ventana-iniciar-sala"
        >
          {(cerrar) => ({
            cuerpo: (
              <>
                <Campo id="or-sala-nombre" nombre="Nombre de la sala" opcional>
                  <Linea id="or-sala-nombre" valor={nombre} alCambiar={setNombre} tope={100} pista="Sala de oración en vivo" testId="input-sala-nombre" />
                </Campo>
                <div className="ps-tarjeta or-incluye">
                  <p className="or-rotulo">Lo que incluye la sala</p>
                  <ul>
                    <li>Video y audio en tiempo real</li>
                    <li>Chat de texto integrado</li>
                    <li>Compartir pantalla</li>
                    <li>Levantar la mano</li>
                    <li>Sin límite de tiempo y gratis (Jitsi Meet)</li>
                  </ul>
                </div>
              </>
            ),
            pie: (
              <>
                <button type="button" className="ps-suave" onClick={cerrar}>Cancelar</button>
                <button
                  type="button"
                  className="ps-boton"
                  disabled={iniciar.isPending}
                  onClick={() =>
                    iniciar.mutate(
                      { context: "prayer", contextId: "main", title: nombre.trim() || "Sala de oración en vivo" },
                      {
                        onSuccess: () => {
                          cerrar();
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        },
                      },
                    )
                  }
                  data-testid="button-iniciar-sala-ahora"
                >
                  <Radio aria-hidden="true" />{iniciar.isPending ? "Iniciando…" : "Iniciar ahora"}
                </button>
              </>
            ),
          })}
        </VentanaLado>
      )}
    </section>
  );
}
