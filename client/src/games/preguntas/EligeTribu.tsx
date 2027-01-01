/** En la espera de «Las doce tribus»: cuántas juegan y en cuál va cada quien. La usan la sala de afuera y la de la ciudad. */
import { TRIBUS, TRIBUS_EQUIPOS, type SalaVista } from "@shared/juegos-grupo";
import { AYUDAS } from "@shared/tribus";
import { Fichas } from "@/games/mesa/fichas";
import { Cara } from "@/games/templo/mesa/vida";
import { Emblema } from "./Emblema";
import { estilo } from "./piezas";
import "./preguntas.css";

export function TribusDeLaSala({ sala, ocupado, hacer }: { sala: SalaVista; ocupado?: boolean; hacer: (ruta: string, body?: unknown) => void }) {
  const yo = sala.miembros.find((m) => m.yo);
  return (
    <section className="jq-elige" aria-labelledby="jq-tribus">
      {sala.soyAnfitrion && <Fichas titulo="Cuántas tribus" valores={Array.from({ length: TRIBUS.maxEquipos - TRIBUS.minEquipos + 1 }, (_, i) => String(i + TRIBUS.minEquipos)).map((n) => ({ id: n, nombre: n }))} elegido={String(sala.tribus)} elegir={(n) => hacer("juego", { tribus: Number(n) })} />}
      <b id="jq-tribus">Elige tu tribu</b>
      <div>
        {TRIBUS_EQUIPOS.slice(0, sala.tribus).map((x, n) => {
          const dentro = sala.miembros.filter((m) => m.equipo === n), mia = yo?.equipo === n;
          return (
            <button key={x.id} type="button" disabled={ocupado} aria-pressed={mia} onClick={() => hacer("tribu", { tribu: mia ? null : n })} style={estilo({ "--c": x.color })} data-testid={`juegos-tribu-${n}`}>
              <Emblema id={x.id} tam={64} />
              <span><b>{x.nombre}</b><small>{AYUDAS[x.ayuda].nombre}</small></span>
              <span className="jq-suyos">{dentro.length ? dentro.slice(0, 5).map((m) => <Cara key={m.pj} nombre={m.nombre} n={m.pj} tam={28} />) : <small>Nadie todavía</small>}</span>
            </button>
          );
        })}
      </div>
      <p>Quien no elija va a la que tenga menos gente.</p>
    </section>
  );
}
