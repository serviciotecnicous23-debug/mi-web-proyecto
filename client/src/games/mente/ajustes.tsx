/** El botón del sonido y la ventana para elegir el tema, iguales en todos los juegos. */
import { useSyncExternalStore } from "react";
import * as Ventana from "@radix-ui/react-dialog";
import { Check, Volume2, VolumeX, X } from "lucide-react";
import { COLORES, CUADROS } from "@shared/mente/cuadros";
import { CON_CUADRO, TEMAS, TODO } from "@shared/mente/temas";
import type { NivelBot } from "@shared/mesa";
import { t, tf } from "@/idioma/contexto";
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

/** Un mosaico ya descubierto, en chiquito. */
const Mini = ({ id }: { id: string }) => {
  const { f } = CUADROS.find((q) => q.id === id)!;
  return <svg className="mn-mini" viewBox={`0 0 ${f[0].length} ${f.length}`} shapeRendering="crispEdges" aria-hidden="true">{f.flatMap((r, y) => [...r].map((c, x) => c !== "." && <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={COLORES[c]} />))}</svg>;
};
/** El mosaico o la pintura que se quiere armar: se toca y se empieza. De los mosaicos no se dice cuál es hasta descubrirlo. */
export function EligeCuadro({ juego, nivel, elegir, cerrar }: { juego: string; nivel: NivelBot; elegir: (id: string) => void; cerrar: () => void }) {
  const todos = CON_CUADRO[juego](nivel), hechos = temasHechos(juego), van = todos.filter((x) => hechos.includes(x.id)).length, tapa = juego === "mosaico";
  return (
    <Ventana.Root open onOpenChange={(si) => !si && cerrar()}>
      <Ventana.Portal>
        <Ventana.Overlay className="cj-fondo" />
        <Ventana.Content className="cj-hoja mn-temas mn-cuadros" aria-describedby={undefined} data-testid="mente-cuadros">
          <header><Ventana.Title>{tapa ? "Elige un mosaico" : "Elige la pintura"}</Ventana.Title><p>{van ? tf("Has terminado {0} de {1}", van, todos.length) : tf("Hay {0} para descubrir", todos.length)}</p></header>
          <ul className="cj-desliza">
            {todos.map((x, i) => {
              const ya = hechos.includes(x.id);
              return <li key={x.id}><button type="button" onClick={() => elegir(x.id)}>{!tapa ? <img src={`/arte-juegos/v1/mente/cuadro-${x.id}-p.webp`} alt="" width={160} height={160} loading="lazy" /> : ya ? <Mini id={x.id} /> : <i aria-hidden="true">?</i>}<span>{tapa && !ya ? tf("Mosaico {0}", i + 1) : t(x.nombre)}</span>{ya && <Check role="img" aria-label="Terminado" />}</button></li>;
            })}
          </ul>
          <Ventana.Close className="cj-cerrar" aria-label="Cerrar"><X aria-hidden="true" /></Ventana.Close>
        </Ventana.Content>
      </Ventana.Portal>
    </Ventana.Root>
  );
}
