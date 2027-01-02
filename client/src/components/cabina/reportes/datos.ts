// De dónde salen los reportes: lo que guarda la web (server/cabina-reportes.ts) y lo que solo sabe la emisora, que se le pide a
// la Cabina que tiene este marco dentro.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { filasRecibidas, pedazosDeHistorial, transmisionesRecibidas, type Fila, type Transmision } from "@shared/cabina-reportes-radio";
import type { HechaGuardada, ListaDeProgramas, ReporteDePrograma, ResumenDeOyentes } from "@shared/cabina-reportes";
import type { Fechas } from "@shared/informe";
import { guardarArchivo, leer, pedir } from "@/components/admin/miembros/api-miembros";
import { enLaCabina, origenDeLaRadio } from "@/lib/incrustado";

const RUTA = "/api/radio/cabina";
export const CLAVE = [RUTA, "reportes"] as const;
const enUrl = (f: Fechas) => `desde=${f.desde}&hasta=${f.hasta}`;

export const useProgramas = (f: Fechas | null, activo = true) =>
  useQuery<ListaDeProgramas, Error>({ queryKey: [...CLAVE, "programas", f?.desde, f?.hasta], queryFn: () => leer(`${RUTA}/programas?${enUrl(f!)}`), enabled: !!f && activo, staleTime: 15_000, refetchInterval: 60_000, placeholderData: (x) => x });
export const useReporte = (clave: string, activo = true) =>
  useQuery<ReporteDePrograma, Error>({ queryKey: [...CLAVE, "programa", clave], queryFn: () => leer(`${RUTA}/programas/${clave}`), enabled: activo, staleTime: 15_000, retry: 1, refetchInterval: (q) => (q.state.data?.ahora ? 30_000 : false) });
export const useOyentes = (f: Fechas | null) =>
  useQuery<ResumenDeOyentes, Error>({ queryKey: [...CLAVE, "oyentes", f?.desde, f?.hasta], queryFn: () => leer(`${RUTA}/oyentes?${enUrl(f!)}`), enabled: !!f, staleTime: 15_000, refetchInterval: 45_000, placeholderData: (x) => x });
export const useHechas = (f: Fechas | null) =>
  useQuery<{ hechos: HechaGuardada[] }, Error>({ queryKey: [...CLAVE, "hechos", f?.desde, f?.hasta], queryFn: () => leer(`${RUTA}/hechos?${enUrl(f!)}`), enabled: !!f, staleTime: 15_000, placeholderData: (x) => x });

export const borrarPrograma = (clave: string) => pedir("DELETE", `${RUTA}/programas/${clave}`);
export const bajarExcel = async (clave: string) => guardarArchivo(await pedir("GET", `${RUTA}/programas/${clave}/excel`), "programa.xlsx");

// ---------------------------------------------------------------- lo que se le pide a la Cabina

export type MotivoDeCabina = "cerrada" | "red" | "no";
export class NoTrajo extends Error {
  constructor(public motivo: MotivoDeCabina) {
    super(motivo === "cerrada" ? "Para ver esto, entra a tu emisora en la Cabina." : motivo === "red" ? "La emisora no contestó. Prueba otra vez." : "La emisora no dio ese dato.");
  }
}
const ESPERA = 20_000;
let cuenta = 0;
export function pedirALaCabina(que: "historial" | "transmisiones" | "oir", datos?: object): Promise<unknown> {
  const origen = enLaCabina() ? origenDeLaRadio() : null;
  if (!origen) return Promise.reject(new NoTrajo("no"));
  const id = `rp${Date.now().toString(36)}-${++cuenta}`;
  return new Promise((listo, fallo) => {
    const acabar = () => {
      window.removeEventListener("message", oir);
      clearTimeout(tarde);
    };
    const oir = (e: MessageEvent) => {
      const m = e.data;
      if (e.origin !== origen || e.source !== window.parent || m?.af !== "cabina" || m.tipo !== "trae" || m.id !== id) return;
      acabar();
      if (m.ok === true) listo(m.datos);
      else fallo(new NoTrajo(m.motivo === "cerrada" || m.motivo === "red" ? m.motivo : "no"));
    };
    const tarde = setTimeout(() => {
      acabar();
      fallo(new NoTrajo("red"));
    }, ESPERA);
    window.addEventListener("message", oir);
    window.parent.postMessage({ af: "reportes", tipo: "pide", id, que, ...(datos ? { datos } : {}) }, origen);
  });
}

/** Las que salieron en vivo, según la emisora (solo dentro de la Cabina). */
export const useTransmisiones = () =>
  useQuery<Transmision[], Error>({ queryKey: [...CLAVE, "transmisiones"], queryFn: async () => transmisionesRecibidas(await pedirALaCabina("transmisiones")), enabled: enLaCabina(), staleTime: 60_000, retry: 1 });

/** Lo que sonó entre esos segundos de época, pedido de a una semana. */
export async function historialEntre(desde: number, hasta: number): Promise<Fila[]> {
  const filas: Fila[] = [];
  for (const p of pedazosDeHistorial(desde, hasta)) filas.push(...filasRecibidas(await pedirALaCabina("historial", p)));
  return filas.sort((a, b) => a.cuando - b.cuando);
}
export function useHistorial(desde: number, hasta: number, activo = true) {
  // (de a horas enteras, para no pedirlo otra vez cada segundo)
  const [de, a] = useMemo(() => [Math.floor(desde / 3600) * 3600, Math.ceil(hasta / 3600) * 3600], [desde, hasta]);
  return useQuery<Fila[], Error>({ queryKey: [...CLAVE, "historial", de, a], queryFn: () => historialEntre(de, a), enabled: enLaCabina() && activo && de > 0, staleTime: 5 * 60_000, retry: 1 });
}
