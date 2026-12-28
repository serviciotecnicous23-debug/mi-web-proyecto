/** El botón del sonido y la ventana para elegir el tema, iguales en todos los juegos. */
import { useSyncExternalStore } from "react";
import * as Ventana from "@radix-ui/react-dialog";
import { Check, Volume2, VolumeX, X } from "lucide-react";
import { TEMAS, TODO } from "@shared/mente/temas";
import { tf } from "@/idioma/contexto";
import { oirSonidoMesa, ponerSonidoMesa, sonidoMesaApagado } from "@/games/templo/mesa/mesa-sonido";
import { temasHechos } from "./guardado";

export function Sonido() {
  const si = !useSyncExternalStore(oirSonidoMesa, sonidoMesaApagado);
  return <button type="button" onClick={() => ponerSonidoMesa(!si)} aria-pressed={si} data-testid="mente-sonido">{si ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />} {si ? "Con sonido" : "Sin sonido"}</button>;
}

export function EligeTema({ juego, elegido, elegir, cerrar }: { juego: string; elegido: string; elegir: (id: string) => void; cerrar: () => void }) {
  const ya = temasHechos(juego);
  return (
    <Ventana.Root open onOpenChange={(si) => !si && cerrar()}>
      <Ventana.Portal>
        <Ventana.Overlay className="cj-fondo" />
        <Ventana.Content className="cj-hoja mn-temas" aria-describedby={undefined} data-testid="mente-temas">
          <header><Ventana.Title>Elige el tema</Ventana.Title><p>{ya.length ? tf("Has terminado {0} de {1}", ya.length, TEMAS.length) : tf("Hay {0} para descubrir", TEMAS.length)}</p></header>
          <ul className="cj-desliza">
            {[{ id: TODO, nombre: "De todo un poco", arte: "arca" }, ...TEMAS].map((x) => (
              <li key={x.id}><button type="button" aria-pressed={x.id === elegido} onClick={() => elegir(x.id)}><img src={`/arte-juegos/v1/mesa/lo-${x.arte}.webp`} alt="" width={64} height={64} loading="lazy" /><span>{x.nombre}</span>{ya.includes(x.id) && <Check role="img" aria-label="Terminado" />}</button></li>
            ))}
          </ul>
          <Ventana.Close className="cj-cerrar" aria-label="Cerrar"><X aria-hidden="true" /></Ventana.Close>
        </Ventana.Content>
      </Ventana.Portal>
    </Ventana.Root>
  );
}
