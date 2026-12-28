// Quién entra a la web, a qué hora y cuánto tiempo está (server/actividad.ts). Con la pantalla abierta se pide otra vez cada
// minuto: así se ve quién está ahora.
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { Actividad, ActividadPersona } from "@shared/actividad";
import type { Fechas } from "@shared/informe";
import { guardarArchivo, leer, pedir } from "../miembros/api-miembros";

const BASE = "/api/admin/actividad";
const CLAVE = ["admin", "actividad"];
const CADA_CUANTO = { staleTime: 30_000, refetchInterval: 60_000 };

/** Todas las personas entre dos días. Con `equipo`, también quienes administran la web. */
export const useActividad = (f: Fechas | null, equipo = false) =>
  useQuery<Actividad, Error>({
    queryKey: [...CLAVE, f?.desde, f?.hasta, equipo], queryFn: () => leer(`${BASE}?desde=${f!.desde}&hasta=${f!.hasta}${equipo ? "&equipo=1" : ""}`),
    enabled: !!f, placeholderData: keepPreviousData, ...CADA_CUANTO,
  });

/** Una persona: cada visita suya y en qué se le va el tiempo. */
export const useActividadDe = (id: number) => useQuery<ActividadPersona, Error>({ queryKey: [...CLAVE, id], queryFn: () => leer(`${BASE}/${id}`), ...CADA_CUANTO });

export const descargarActividad = async (f: Fechas, equipo: boolean) => guardarArchivo(await pedir("POST", `${BASE}/excel`, { ...f, equipo }), "actividad.xlsx");
