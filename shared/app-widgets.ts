// Lo que enseñan los widgets de la aplicación en la pantalla de inicio del teléfono (1-ene-2027, pedido de Luis;
// docs/widgets-de-la-aplicacion.md). Lo lee también el teléfono (app-movil/android/…/widgets/Datos.java): un nombre que cambie aquí
// deja sin ese dato a las aplicaciones ya instaladas. Se suma, no se cambia.
import type { InicioAcademia } from "./academia-base";
import { rachaVigente, sumarDias } from "./academia-perfil";

export type WidgetDeLaApp = "radio" | "academia" | "versiculo" | "viene" | "accesos";

/** GET /api/app/widgets. Queda a la vista de quien tome el teléfono: sin notas, nombres, correos ni enlaces de reuniones. */
export interface DatosDeWidgets {
  v: 1;
  /** De quién es lo de la academia. Sin sesión, null: el teléfono borra lo que tuviera. */
  cuenta: { id: number } | null;
  academia: AcademiaDelWidget | null;
  /** Lo que viene, lo primero primero. */
  viene: CosaQueViene[];
  /** Una transmisión en vivo de la web o un programa en vivo de la radio. */
  vivo: { que: "transmision" | "radio"; titulo: string; con: string; desde: string | null; ir: string } | null;
}

export interface AcademiaDelWidget {
  paso: InicioAcademia["paso"];
  /** `nivel` 0: es de una especialidad. */
  materia: { titulo: string; nivel: number; hechas: number; lecciones: number } | null;
  leccion: { titulo: string; n: number } | null;
  /** Días de Texas: el último en que estudió, y hasta cuál la racha sigue viva si no vuelve a estudiar. */
  racha: { dias: number; ultima: string; hasta: string } | null;
  ir: string;
}

/** `hasta`: cuando termina (o tres horas después, si no lo dicen). Mientras tanto sigue saliendo. */
export type CosaQueViene = { tipo: "evento" | "oracion"; titulo: string; cuando: string; hasta: string; lugar: string; ir: string };

const DURA = 3 * 3_600_000;
const corto = (x: string | null | undefined, letras: number) => (x ?? "").replace(/\s+/g, " ").trim().slice(0, letras);

export function loQueViene(
  eventos: { title: string; eventDate: Date; eventEndDate?: Date | null; location?: string | null }[],
  oraciones: { title: string; isActive: boolean; scheduledDate: Date | null }[],
  ahora: Date,
): CosaQueViene[] {
  const cosa = (tipo: CosaQueViene["tipo"], titulo: string, cuando: Date, hasta: Date | null | undefined, lugar: string, ir: string): CosaQueViene => ({
    tipo, titulo: corto(titulo, 90), cuando: cuando.toISOString(), hasta: (hasta && hasta > cuando ? hasta : new Date(cuando.getTime() + DURA)).toISOString(), lugar, ir,
  });
  return [
    // un enlace escrito en «Lugar» no sale a la pantalla de inicio
    ...eventos.map((e) => cosa("evento", e.title, e.eventDate, e.eventEndDate, /https?:|www\./i.test(e.location ?? "") ? "" : corto(e.location, 60), "/eventos")),
    ...oraciones.flatMap((o) => (o.isActive && o.scheduledDate ? [cosa("oracion", o.title, o.scheduledDate, null, "", "/oracion")] : [])),
  ]
    .filter((c) => c.hasta > ahora.toISOString())
    .sort((a, b) => a.cuando.localeCompare(b.cuando))
    .slice(0, 3);
}

export function rachaDelWidget(a: { racha: number; fecha: string | null; gracia: string | null } | null, hoy: string): AcademiaDelWidget["racha"] {
  if (!a?.fecha || !rachaVigente(a.racha, a.fecha, hoy, a.gracia)) return null;
  const pasado = sumarDias(a.fecha, 2);
  return { dias: a.racha, ultima: a.fecha, hasta: rachaVigente(a.racha, a.fecha, pasado, a.gracia) ? pasado : sumarDias(a.fecha, 1) };
}
