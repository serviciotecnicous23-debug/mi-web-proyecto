// Lo que comparten la portada de la Biblia, los planes y el club: cómo va cada plan, su anillo de avance y la semana con lectura.
import type { ReactNode } from "react";
import { CalendarClock, Check, CircleCheckBig, Clock, Footprints, type LucideIcon } from "lucide-react";
import { useIdioma } from "@/idioma/contexto";
import { addDays, type ClubSummary } from "@shared/club";
import { IDIOMA_ORIGINAL } from "@shared/idioma";
import type { EstadoPlan, VistaPlan } from "@shared/lectura";

export const fechaLarga = (f: string) => new Date(`${f}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "long" });

const ESTADOS: Record<EstadoPlan, [LucideIcon, "bien" | "falta" | "normal"]> = {
  completo: [CircleCheckBig, "bien"], "listo-hoy": [Check, "bien"], "al-dia": [Check, "bien"], atrasado: [Clock, "falta"], "por-empezar": [CalendarClock, "normal"], "a-su-ritmo": [Footprints, "normal"],
};
export function ChipDePlan({ v }: { v: VistaPlan }) {
  const [Icono, tono] = ESTADOS[v.estado];
  return (
    <span className="bi-chip" data-tono={tono}>
      <Icono aria-hidden="true" />
      {v.estado === "completo" ? "Terminado" : v.estado === "listo-hoy" ? "Listo por hoy" : v.estado === "al-dia" ? "Vas al día" : v.estado === "por-empezar" ? "Por empezar" : v.estado === "a-su-ritmo" ? "A tu ritmo" : v.atraso === 1 ? "Te falta 1 capítulo" : `Te faltan ${v.atraso} capítulos`}
    </span>
  );
}

/** Lo leído del plan, en un anillo. */
export function Anillo({ v, tam = 52 }: { v: VistaPlan; tam?: number }) {
  const pct = v.total ? Math.floor((100 * v.hechos) / v.total) : 0;
  const r = tam / 2 - 4;
  const largo = 2 * Math.PI * r;
  return (
    <span className="bi-anillo" style={{ width: tam, height: tam }} role="img" aria-label={`Vas por el ${pct} %`}>
      <svg viewBox={`0 0 ${tam} ${tam}`} aria-hidden="true">
        <circle cx={tam / 2} cy={tam / 2} r={r} />
        {v.hechos > 0 && <circle cx={tam / 2} cy={tam / 2} r={r} strokeDasharray={`${Math.max(0.02, v.hechos / v.total) * largo} ${largo}`} data-lleno="" />}
      </svg>
      <b aria-hidden="true">{pct}<small>%</small></b>
    </span>
  );
}

const LETRA_DIA = ["D", "L", "M", "M", "J", "V", "S"];
/** Los últimos siete días, con los que tuvieron lectura encendidos; a la izquierda, lo que se quiera decir. */
export function Semana({ s, children, clase = "bi-semana" }: { s: ClubSummary; children: ReactNode; /** El inicio la viste con sus estilos. */ clase?: string }) {
  const { info } = useIdioma();
  const letra = (i: number) => {
    const f = new Date(`${addDays(s.today, i - 6)}T12:00:00Z`);
    // en otra lengua la inicial la da el navegador: una letra sola no se puede buscar en el catálogo
    return info.codigo === IDIOMA_ORIGINAL ? LETRA_DIA[f.getUTCDay()] : f.toLocaleDateString(info.locale, { weekday: "narrow", timeZone: "UTC" });
  };
  return (
    <div className={clase}>
      <p>{children}</p>
      <ol role="img" aria-label={`Días que leíste en la última semana: ${s.streak.last7.filter(Boolean).length} de 7`}>{s.streak.last7.map((si, i) => <li key={i} data-si={si || undefined} data-hoy={i === 6 || undefined}>{letra(i)}</li>)}</ol>
    </div>
  );
}
