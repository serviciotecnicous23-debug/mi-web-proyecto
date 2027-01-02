// Lo común de las cuatro partes de los reportes: las fechas, las tarjetas de «no hay nada todavía» y de «algo falló», y lo que
// se recuerda al volver de un reporte a la lista.
import type { ReactNode } from "react";
import { ExternalLink, RefreshCw, type LucideIcon } from "lucide-react";
import { masDias } from "@shared/admin-resumen";
import type { Fechas } from "@shared/informe";
import { DEFAULT_AZURACAST_STATION_URL } from "@shared/radio";
import { useFechasCon } from "@/components/admin/informe/elegir-fechas";
import "@/components/admin/informe/informe.css";
import "@/components/admin/miembros/filtros";

export type Plazo = "hoy" | "semana" | "mes" | "todo";
const NOMBRES: Record<Plazo, string> = { hoy: "Hoy", semana: "7 días", mes: "30 días", todo: "Todo" };
const DESDE_SIEMPRE = "2026-01-01";
const fechasDe = (p: Plazo, hoy: string): Fechas => ({ desde: p === "todo" ? DESDE_SIEMPRE : masDias(hoy, p === "hoy" ? 0 : p === "semana" ? -6 : -29), hasta: hoy });

/** Lo que se estaba viendo (se pierde al cerrar la página). */
export const recuerdo: { parte?: string; plazos: Record<string, Plazo> } = { plazos: {} };

export function usePlazos(parte: string, alEmpezar: Plazo, cuales: readonly Plazo[] = ["hoy", "semana", "mes", "todo"]) {
  const r = useFechasCon<Plazo>({ lista: cuales.map((id) => ({ id, texto: NOMBRES[id] })), fechasDe }, recuerdo.plazos[parte] ?? alEmpezar);
  if (r.plazo !== "fechas") recuerdo.plazos[parte] = r.plazo;
  return { plazo: r.plazo as Plazo, fechas: r.fechas, mandos: r.mandos };
}

export function Vacio({ icono: Icono, titulo, children, testId }: { icono: LucideIcon; titulo: string; children?: ReactNode; testId?: string }) {
  return (
    <div className="ps-tarjeta rp-vacio" data-testid={testId}>
      <i aria-hidden="true"><Icono /></i>
      <h3>{titulo}</h3>
      {children}
    </div>
  );
}

export function Fallo({ error, alProbar }: { error: Error; alProbar: () => void }) {
  return (
    <div className="ps-tarjeta space-y-3 text-center" role="alert">
      <p className="text-sm">{error.message}</p>
      <button type="button" className="ps-suave rp-b mx-auto px-4!" onClick={alProbar}><RefreshCw aria-hidden="true" />Probar otra vez</button>
    </div>
  );
}

export const AbrirLaCabina = ({ texto = "Abrir la Cabina" }: { texto?: string }) => (
  <a className="ps-boton rp-b mx-auto px-5!" href={`${DEFAULT_AZURACAST_STATION_URL}/dj`} data-testid="reportes-abrir-cabina"><ExternalLink aria-hidden="true" />{texto}</a>
);

export const cuantos = (n: number, uno: string, varios: string) => `${n.toLocaleString("es-US")} ${n === 1 ? uno : varios}`;
