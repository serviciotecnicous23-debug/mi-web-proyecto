// Lo que piden las pantallas del motor de prácticas al servidor (server/academia-practicas.ts).
import { useQuery } from "@tanstack/react-query";
import {
  REPRODUCTOR,
  type CaminoMateria, type Devolucion, type IntentoVista, type JuegoVista, type MedallaPractica, type PracticaDelDiaResumen, type PracticaLeccionVista, type RespuestaPractica,
  type ResultadoPractica,
} from "@shared/practicas";
import { pedir, type ErrorAcademia } from "@/components/academia/api";

export function usePracticaLeccion(leccionId: string | undefined) {
  return useQuery<PracticaLeccionVista, ErrorAcademia>({
    queryKey: ["practicas", "leccion", leccionId],
    queryFn: () => pedir("GET", `/api/academia/practicas/leccion/${encodeURIComponent(leccionId!)}`),
    enabled: !!leccionId,
    retry: false,
  });
}

export function useCamino(materiaId: string | undefined) {
  return useQuery<CaminoMateria, ErrorAcademia>({
    queryKey: ["practicas", "camino", materiaId],
    queryFn: () => pedir("GET", `/api/academia/practicas/materia/${encodeURIComponent(materiaId!)}`),
    enabled: !!materiaId,
    retry: false,
  });
}

export function useResumenDelDia(activo = true) {
  return useQuery<PracticaDelDiaResumen, ErrorAcademia>({
    queryKey: ["practicas", "dia", "resumen"],
    queryFn: () => pedir("GET", "/api/academia/practicas/dia/resumen"),
    enabled: activo,
    retry: false,
  });
}

export function useMedallas(activo = true) {
  return useQuery<{ medallas: MedallaPractica[]; posibles: number }, ErrorAcademia>({
    queryKey: ["practicas", "medallas"],
    queryFn: () => pedir("GET", "/api/academia/practicas/medallas"),
    enabled: activo,
    retry: false,
  });
}

// (`reproductor`: la versión de este reproductor; el servidor solo le da las formas y modalidades que conoce)
export const empezarLeccion = (leccionId: string) =>
  pedir<IntentoVista>("POST", `/api/academia/practicas/leccion/${encodeURIComponent(leccionId)}/empezar`, { modo: "cuenta", reproductor: REPRODUCTOR });
export const empezarReto = (leccionId: string) =>
  pedir<IntentoVista>("POST", `/api/academia/practicas/leccion/${encodeURIComponent(leccionId)}/reto`, {});
export const empezarMision = (materiaId: string) =>
  pedir<IntentoVista>("POST", `/api/academia/practicas/materia/${encodeURIComponent(materiaId)}/mision`, { reproductor: REPRODUCTOR });
export const practicaDelDia = () => pedir<IntentoVista | { vacio: true; resumen: PracticaDelDiaResumen }>("GET", `/api/academia/practicas/dia?reproductor=${REPRODUCTOR}`);
// (`clave`: la de esta respuesta; si se reenvía porque se cortó la señal, el servidor devuelve la misma devolución)
export const responder = (intento: number, n: number, respuesta: RespuestaPractica, clave?: string) =>
  pedir<Devolucion>("POST", `/api/academia/practicas/intento/${intento}/responder`, { n, respuesta, ...(clave ? { clave } : {}) });

/** Una clave nueva para una respuesta (la misma en todos sus reenvíos). */
export const claveRespuesta = (n: number, paso: number) => `${n}.${paso}.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 8)}`;

/**
 * (6-dic) Sin señal no se pierde nada: si no hay conexión, espera a que vuelva; si se cortó a mitad del envío, lo
 * reintenta tres veces (a 1,2, 2,5 y 5 segundos). Las respuestas llevan su clave, así que reenviarlas no las cuenta dos
 * veces. `alEsperar` avisa qué pasa: "sin-red", "reintentando" o null al seguir.
 */
export async function conReintentos<T>(hacer: () => Promise<T>, alEsperar: (estado: "sin-red" | "reintentando" | null) => void): Promise<T> {
  const esperas = [1200, 2500, 5000];
  for (let k = 0; ; k++) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      alEsperar("sin-red");
      await new Promise<void>((listo) => {
        const volvio = () => {
          window.removeEventListener("online", volvio);
          window.clearInterval(reloj);
          listo();
        };
        window.addEventListener("online", volvio);
        // (algunos teléfonos no avisan cuando vuelve la señal: se prueba cada 15 segundos)
        const reloj = window.setInterval(() => navigator.onLine && volvio(), 15000);
      });
    }
    try {
      const r = await hacer();
      alEsperar(null);
      return r;
    } catch (e: any) {
      if (e?.status !== 0 || k >= esperas.length) {
        alEsperar(null);
        throw e;
      }
      alEsperar("reintentando");
      await new Promise((listo) => window.setTimeout(listo, esperas[k]));
    }
  }
}
export const pedirPista = (intento: number, n: number) => pedir<{ apoyo: string }>("POST", `/api/academia/practicas/intento/${intento}/pista`, { n });
export const terminarIntento = (intento: number) => pedir<ResultadoPractica>("POST", `/api/academia/practicas/intento/${intento}/terminar`, {});
export const cargarJuego = (materia?: string | null) => pedir<JuegoVista>("GET", `/api/academia/practicas/juego${materia ? `?materia=${encodeURIComponent(materia)}` : ""}`);
export const guardarMarca = (juego: "carrera" | "racha", puntos: number, materia?: string | null) =>
  pedir<{ mejor: number; nueva: boolean }>("POST", "/api/academia/practicas/juego/marca", { juego, puntos, materia: materia ?? null });
