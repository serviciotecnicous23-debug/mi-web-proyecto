// De la cuenta a la primera materia aprobada: cuántas personas llegan a cada paso (shared/correos.ts). Está en Correos y en
// el inicio del panel; el paso en que se queda más gente va marcado.
import { useMemo } from "react";
import { AlertTriangle, BookMarked, CheckCircle2, GraduationCap, ListChecks, MailPlus, Route, UserPlus, type LucideIcon } from "lucide-react";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { caminoDe, type PersonaCorreo } from "@shared/correos";

const ICONO_PASO: Record<string, LucideIcon> = { cuenta: UserPlus, inscrita: GraduationCap, materia: BookMarked, empezo: ListChecks, aprobo: CheckCircle2 };

export function Camino({ personas, alEscribirles }: { personas: PersonaCorreo[]; alEscribirles?: () => void }) {
  const pasos = useMemo(() => caminoDe(personas), [personas]);
  const faltan = pasos.map((x, i) => (i ? pasos[i - 1].n - x.n : 0));
  const mayor = Math.max(...faltan);
  return (
    <section className="ps-tarjeta" aria-label="El camino de cada persona" data-testid="correos-camino">
      <TituloCuenta icono={Route}>El camino de cada persona</TituloCuenta>
      <ol className="ps-pasos -my-1">
        {pasos.map((x, i) => {
          const Icono = ICONO_PASO[x.id] ?? CheckCircle2;
          const marcado = faltan[i] === mayor && pasos[0].n > 3;
          return (
            <li key={x.id} data-paso={x.id} data-n={x.n}>
              <i aria-hidden="true"><Icono /></i>
              <b>{x.texto}</b>
              <em>{x.n}{i > 0 && <small>{`${x.pct} %`}</small>}</em>
              <span className="pa-barra" aria-hidden="true"><span style={{ width: `${x.pct}%`, minWidth: x.n ? 6 : 0 }} /></span>
              {faltan[i] > 0 && (
                <span className="ps-quedaron" data-tono={marcado ? "mirar" : undefined}>
                  {marcado && <AlertTriangle aria-hidden="true" />}
                  {`${faltan[i] === 1 ? "1 se quedó" : `${faltan[i]} se quedaron`} antes de este paso${marcado ? ": es donde más se quedan" : ""}`}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {alEscribirles && mayor > 0 && (
        <button type="button" className="ps-suave mt-3 h-11! w-full" onClick={alEscribirles} data-testid="camino-escribirles"><MailPlus aria-hidden="true" /> Escribirles el correo que les falta</button>
      )}
    </section>
  );
}
