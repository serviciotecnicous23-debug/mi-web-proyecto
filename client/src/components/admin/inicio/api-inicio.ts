// Los datos del inicio del panel de administración (server/admin-resumen.ts).
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { InicioAdmin, Periodo, ResumenGeneral } from "@shared/admin-resumen";

async function leer<T>(url: string): Promise<T> {
  const r = await fetch(url, { credentials: "include" });
  const d = await r.json().catch(() => null);
  if (!r.ok) throw new Error(d?.message || (r.status === 429 ? "Hiciste muchas cosas seguidas. Espera un minuto." : "No se pudieron cargar los datos."));
  return d as T;
}

/** Las medidas de un periodo. Al cambiar de periodo se siguen viendo las de antes mientras llegan las nuevas. */
export function useResumenGeneral(periodo: Periodo) {
  return useQuery<ResumenGeneral, Error>({ queryKey: ["admin", "resumen", periodo], queryFn: () => leer(`/api/admin/resumen?dias=${periodo}`), placeholderData: keepPreviousData, staleTime: 60_000 });
}

/** Lo último que pasó, lo que viene, de dónde son las cuentas y cómo está la web. */
export function useInicioAdmin() {
  return useQuery<InicioAdmin, Error>({ queryKey: ["admin", "inicio"], queryFn: () => leer("/api/admin/inicio"), staleTime: 60_000 });
}
