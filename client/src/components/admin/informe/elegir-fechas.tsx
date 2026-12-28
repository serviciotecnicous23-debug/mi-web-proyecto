// De qué fechas se mira algo (Reportes, Finanzas y Actividad): los plazos de siempre o dos días escritos a mano.
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { masDias, type Tramo } from "@shared/admin-resumen";
import { MAX_DIAS, PLAZOS, fechasDe, leerFechas, nombreDeFechas, type Fechas, type Grano, type Plazo } from "@shared/informe";
import { diaDeLaSede } from "@shared/visitas";
import { Campo, Linea } from "../campos";

/** Los plazos que se ofrecen y las fechas de cada uno. */
type Plazos<P extends string> = { lista: readonly { id: P | "fechas"; texto: string }[]; fechasDe: (p: P, hoy: string) => Fechas };
const DE_REPORTES: Plazos<Exclude<Plazo, "fechas">> = { lista: PLAZOS, fechasDe };

export const useFechas = (alEmpezar: Exclude<Plazo, "fechas"> = "mes") => useFechasCon(DE_REPORTES, alEmpezar);

/** Las fechas elegidas (`null` mientras falta escribir alguna) y los mandos para cambiarlas. */
export function useFechasCon<P extends string>({ lista, fechasDe }: Plazos<P>, alEmpezar: P) {
  const hoy = diaDeLaSede();
  const [plazo, setPlazo] = useState<P | "fechas">(alEmpezar);
  const [escritas, setEscritas] = useState<Fechas>(() => fechasDe(alEmpezar, hoy));
  const fechas = plazo === "fechas" ? leerFechas(escritas.desde, escritas.hasta, hoy) : fechasDe(plazo, hoy);
  const elegir = (p: P | "fechas") => {
    // «Elegir fechas» empieza en las que ya se estaban viendo
    if (p === "fechas" && fechas) setEscritas(fechas);
    setPlazo(p);
  };
  /** Mirar de un día a otro (como mucho, lo que se puede pedir de una vez). */
  const verEntre = (desde: string, hasta: string) => {
    const tope = masDias(hasta, 1 - MAX_DIAS);
    setEscritas({ desde: desde < tope ? tope : desde, hasta });
    setPlazo("fechas");
  };
  const mandos = (
    <>
      <div className="mi-filtros mb-3!" role="group" aria-label="De qué fechas">
        {lista.map((p) => <button key={p.id} type="button" className="mi-filtro" data-puesto={plazo === p.id || undefined} aria-pressed={plazo === p.id} onClick={() => elegir(p.id)} data-testid={`plazo-${p.id}`}>{p.id === "fechas" && <CalendarDays aria-hidden="true" />}{p.texto}</button>)}
      </div>
      {plazo === "fechas" && (
        <div className="ps-tarjeta">
          <div className="ca-dos">
            <Campo id="informe-desde" nombre="Desde"><Linea id="informe-desde" tipo="date" valor={escritas.desde} alCambiar={(desde) => setEscritas((x) => ({ ...x, desde }))} testId="informe-desde" /></Campo>
            <Campo id="informe-hasta" nombre="Hasta"><Linea id="informe-hasta" tipo="date" valor={escritas.hasta} alCambiar={(hasta) => setEscritas((x) => ({ ...x, hasta }))} testId="informe-hasta" /></Campo>
          </div>
          {!fechas && <p className="mt-2 text-sm text-muted-foreground" role="status">Escribe las dos fechas, que no pasen de hoy.</p>}
        </div>
      )}
    </>
  );
  return { plazo, fechas, enUrl: fechas ? `desde=${fechas.desde}&hasta=${fechas.hasta}` : "", mandos, verEntre };
}

export const conMayuscula = (x: string) => x.replace(/^./, (y) => y.toUpperCase());
export const enFecha = (dia: string, o: Intl.DateTimeFormatOptions) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { ...o, timeZone: "UTC" });

type ConTramos = { tramos: Tramo[]; grano: Grano; hoy: string };
/** Cada tramo en palabras («jueves 18 de diciembre») y como va en el eje («18 dic»). */
export const nombresDeTramos = ({ tramos, grano, hoy }: ConTramos) => tramos.map((t) => (grano === "dia" ? (t.inicio === hoy ? "hoy" : enFecha(t.inicio, { weekday: "long", day: "numeric", month: "long" })) : nombreDeFechas({ desde: t.inicio, hasta: t.fin })));
export const ejeDeTramos = ({ tramos, grano, hoy }: ConTramos) => tramos.map((t) => (grano === "mes" ? enFecha(t.inicio, { month: "short", ...(tramos.length > 12 ? { year: "2-digit" } : {}) }) : t.fin === hoy ? (grano === "dia" ? "hoy" : "esta semana") : enFecha(t.inicio, { day: "numeric", month: "short" })));
