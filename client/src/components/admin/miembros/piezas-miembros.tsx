// Cómo se dice cuándo vino una persona y qué día toca hablarle.
import { hacePocoMas, haceTanto, lapsoDe } from "@shared/miembros";
import { masDias } from "@shared/admin-resumen";
import { diaDeLaSede } from "@shared/visitas";
import "./miembros.css";

/** «hoy», «3 d», «2 sem», en una lista. */
export function CuandoVino({ iso }: { iso: string | null | undefined }) {
  if (!iso) return <span className="mi-cuando" title="Sin visitas anotadas"><span aria-hidden="true">—</span><span className="sr-only">Sin visitas anotadas</span></span>;
  return (
    <time className="mi-cuando" data-lapso={lapsoDe(iso)} dateTime={iso} title={`Vino por última vez el ${new Date(iso).toLocaleString("es", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}`}>
      <span className="sr-only">{`Vino ${haceTanto(iso)}`}</span><span aria-hidden="true">{hacePocoMas(iso)}</span>
    </time>
  );
}

/** Un día AAAA-MM-DD, escrito: «8 de enero». */
export const diaEscrito = (dia: string, opciones: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { ...opciones, timeZone: "UTC" });

/** Para cuándo es un recordatorio: «hoy», «desde ayer», «desde el 20 de diciembre», «mañana», «el 8 de enero». */
export function diaPara(dia: string, hoy = diaDeLaSede()): string {
  if (dia === hoy) return "hoy";
  if (dia < hoy) return dia === masDias(hoy, -1) ? "desde ayer" : `desde el ${diaEscrito(dia)}`;
  return dia === masDias(hoy, 1) ? "mañana" : `el ${diaEscrito(dia)}`;
}
