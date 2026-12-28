// En el inicio del panel: quién entró hoy, quién está ahora y cuánto tiempo ha estado cada persona. Lleva a Personas → Actividad.
import { Activity, ChevronRight } from "lucide-react";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { diaDeLaSede } from "@shared/visitas";
import { tiempoDe } from "@shared/ratos";
import "../miembros/miembros.css";
import { useActividad } from "./api-actividad";
import { FilaActiva } from "./piezas-actividad";

const CUANTAS = 4;

export function QuienEntroHoy({ alVer, alVerTodo }: { alVer: (id: number) => void; alVerTodo: () => void }) {
  const hoy = diaDeLaSede();
  const { data: a, error } = useActividad({ desde: hoy, hasta: hoy });
  if (!a) return error ? null : <div className="h-40 animate-pulse rounded-[20px] bg-[var(--ac-sup-2)] motion-reduce:animate-none" role="status" aria-label="Mirando quién entró hoy" />;
  const n = a.personas.length;
  const enLinea = new Map(a.ahora.map((p) => [p.id, p]));
  // primero quien está ahora; después, quien más tiempo ha estado
  const primeras = [...a.personas].sort((x, y) => Number(enLinea.has(y.id)) - Number(enLinea.has(x.id))).slice(0, CUANTAS);
  const tope = Math.max(0, ...a.personas.map((p) => p.segundos));
  return (
    <section className="ps-tarjeta ra-hoy" aria-label="Quién entró hoy" data-testid="quien-entro-hoy">
      <TituloCuenta icono={Activity} nota={<button type="button" className="ig-enlace" onClick={alVerTodo} data-testid="hoy-ver-todo">Ver todo <ChevronRight aria-hidden="true" /></button>}>Quién entró hoy</TituloCuenta>
      <p className="ra-frase">
        {n === 0 ? "Hoy todavía no ha entrado nadie con su cuenta." : <><span><b>{n === 1 ? "1 persona" : `${n} personas`}</b>{a.series.tiempo.total > 0 && <>{" · "}<b>{tiempoDe(a.series.tiempo.total)}</b>{n > 1 ? " entre todas" : ""}</>}</span></>}
        {a.ahora.length > 0 && <span className="ra-viva"><i aria-hidden="true" />{a.ahora.length === 1 ? "1 está ahora" : `${a.ahora.length} están ahora`}</span>}
      </p>
      {n > 0 && <ul>{primeras.map((p) => <FilaActiva key={p.id} p={p} unDia tope={tope} enLinea={enLinea.get(p.id)} alVer={alVer} />)}</ul>}
      {n > CUANTAS && <button type="button" className="ig-mas" onClick={alVerTodo}>{`Ver a las ${n}`} <ChevronRight aria-hidden="true" /></button>}
    </section>
  );
}
