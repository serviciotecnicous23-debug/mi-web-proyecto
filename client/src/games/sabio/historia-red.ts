/**
 * Hablar con el servidor para jugar una lámpara de «Las siete columnas» (server/sabio-columnas.ts), sumar lo ganado y recordar en
 * este aparato qué preguntas ya salieron, para que no se repitan.
 */
import type { Ganancia } from "@shared/mesa/avance";
import type { FinDeLampara, Implemento, LamparaVista, RespuestaDeLampara } from "@shared/sabio-columnas";
import { anotarPartida, ponAvance } from "@/games/camino/avance-red";

const CLAVE = "sabio-vistas-v1";
function vistas(): string[] {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    return Array.isArray(x) ? x.map(String) : [];
  } catch {
    return [];
  }
}
export function recordar(id: string) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify([id, ...vistas().filter((x) => x !== id)].slice(0, 240)));
  } catch {
    /* sin espacio: puede que alguna se repita */
  }
}

/** `seFue`: el servidor ya no tiene esa lámpara (pasó mucho tiempo): hay que empezarla otra vez. */
export type Dicho<T> = { x: T } | { falla: string; seFue: boolean };
async function pide<T>(ruta: string, cuerpo: unknown): Promise<Dicho<T>> {
  const r = await fetch(`/api/sabio/columnas/${ruta}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) }).catch(() => null);
  const d = await r?.json().catch(() => null);
  if (r?.ok && d) return { x: d as T };
  return { falla: d?.message ?? "No hay conexión. Revisa tu internet e intenta otra vez.", seFue: r?.status === 404 };
}
export const empezar = (k: number, llevo: Implemento[], historia: readonly number[]) => pide<LamparaVista>("empezar", { k, llevo, historia, vistas: vistas() });
export const responder = (id: string, n: number, elegida: number | null) => pide<RespuestaDeLampara>("responder", { id, n, elegida });
/** Pide la pregunta `n`, la que viene (si la petición llega dos veces, es la misma). */
export const seguir = (id: string, n: number) => pide<LamparaVista>("seguir", { id, n });
export const usarImplemento = (id: string, cual: Implemento) => pide<LamparaVista>("implemento", { id, cual });

/** Suma lo que dejó la lámpara: con cuenta ya lo hizo el servidor; sin cuenta, aquí (y su sello espera a que entre). */
export async function cobrar(uid: number | null, k: number, fin: FinDeLampara): Promise<Ganancia | null> {
  if (fin.cuenta) return ponAvance("sabio", fin.cuenta.avance), fin.cuenta.gana;
  return fin.sello ? anotarPartida(uid, "sabio", { sello: fin.sello }, k) : null;
}
