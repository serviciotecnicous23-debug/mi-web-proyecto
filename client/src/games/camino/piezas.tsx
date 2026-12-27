/** Las piezas de colección de un juego (shared/mesa/colecciones.ts): cómo se ganan, cuántas llevo y la vitrina en 3D. */
import { Suspense, lazy, useState } from "react";
import { Gem } from "lucide-react";
import { NIVELES_BOT } from "@shared/mesa";
import { JUGADAS_MINIMAS, PIEZAS_POR_DIA, VITRINAS } from "@shared/mesa/colecciones";
import { useVitrina } from "@/games/mesa3d/mis-piezas";
import { t, tf } from "@/idioma/contexto";

const Vitrina = lazy(() => import("@/games/mesa3d/Vitrina").then((m) => ({ default: m.Vitrina })));

export function Piezas({ juego }: { juego: string }) {
  const mia = useVitrina(juego), v = VITRINAS[juego], de = v.piezas.length;
  const [abierta, setAbierta] = useState(false);
  return (
    <section className="cj-piezas">
      <h2>Piezas de colección</h2>
      <p>Cada partida que ganas te da una pieza nueva, y desde ese momento sale a jugar en tu tablero.</p>
      <ul className="cj-reglas">
        <li>Cuentan las partidas que ganas a la computadora o en línea, de {JUGADAS_MINIMAS} jugadas tuyas o más.</li>
        <li>Se ganan en orden: peones, torres, caballos, alfiles, dama y rey. Con las seis cambia también el tablero.</li>
        <li>Puedes ganar hasta {PIEZAS_POR_DIA} al día. Son para lucirlas: no dan ventaja.</li>
        <li>En la vitrina eliges con cuál jugar y cuál quieres juntar.</li>
      </ul>
      <button type="button" className="jg-jugar jm-ya" onClick={() => setAbierta(true)} data-testid="juego-vitrina"><Gem aria-hidden="true" /> Abrir mi vitrina</button>
      <ul>
        {v.colecciones.map((c) => {
          const n = mia.tengo[c.id]?.length ?? 0;
          return (
            <li key={c.id} data-c>
              <b>{c.nombre}</b>
              <p>{c.detalle}</p>
              <span className="cj-barra" aria-hidden="true"><i style={{ width: `${(n / de) * 100}%` }} /></span>
              <small>{tf("{0} de {1} piezas", n, de)} · {c.desde === "facil" ? "En cualquier nivel" : tf("Desde el nivel {0}", t(NIVELES_BOT[c.desde].nombre))}</small>
            </li>
          );
        })}
      </ul>
      {abierta && <Suspense fallback={null}><Vitrina juego={juego} cerrar={() => setAbierta(false)} /></Suspense>}
    </section>
  );
}
