/**
 * Mi avance en cada juego (shared/mesa/avance.ts). Con cuenta lo lleva el servidor, que repite cada partida antes de contarla
 * (server/juego-avance.ts). Sin cuenta queda en este aparato, y sus partidas esperan aquí: al entrar con una cuenta se mandan
 * a comprobar para pasarlas a ella. Igual si se cortó la conexión.
 */
import { useEffect, useSyncExternalStore } from "react";
import { NUEVO, sumar, type Avance, type Ganancia } from "@shared/mesa/avance";
import { CAMINOS } from "@shared/mesa/caminos";
import { rejuega } from "@shared/mesa/hechos";
import type { PartidaJugada } from "@shared/mesa/repetir";
import { useAuth } from "@/hooks/use-auth";

type Espera = { u: number | null; juego: string; partida: PartidaJugada; capitulo?: number };
type Local = { a: Record<string, Avance>; espera: Espera[] };
const CLAVE = "mesa-camino-v1";
function lee(): Local {
  try {
    return { a: {}, espera: [], ...(JSON.parse(localStorage.getItem(CLAVE) || "{}") as Partial<Local>) };
  } catch {
    return { a: {}, espera: [] };
  }
}
const guarda = (x: Local) => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(x));
  } catch {
    /* sin espacio: dura lo que dure la página */
  }
};

let v: Record<string, Avance> = lee().a;
let carga: { uid: number | null; p: Promise<void> } | null = null;
const oyen = new Set<() => void>();
const pon = (juego: string, a: Avance) => {
  v = { ...v, [juego]: a };
  oyen.forEach((f) => f());
};
/** El día en Texas, como lo cuenta el servidor: ahí cambian las misiones. */
export const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date());

async function manda(ruta: string, cuerpo: unknown): Promise<{ avance: Avance; gana: Ganancia | null } | "no-vale" | null> {
  const r = await fetch(`/api/mesa/avance/${ruta}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) }).catch(() => null);
  return r?.ok ? await r.json() : r?.status === 400 ? "no-vale" : null;
}
export function cargarAvance(uid: number | null): Promise<void> {
  if (carga?.uid === uid) return carga.p;
  const p = (async () => {
    if (uid === null) v = lee().a;
    else {
      const r = await fetch("/api/mesa/avance", { credentials: "include" }).catch(() => null);
      if (!r?.ok) return void (carga = null);
      v = await r.json();
    }
    oyen.forEach((f) => f());
    if (uid === null) return;
    const l = lee(), mias = l.espera.filter((x) => x.u === null || x.u === uid);
    if (!mias.length && !Object.keys(l.a).length) return;
    guarda({ a: {}, espera: l.espera.filter((x) => !mias.includes(x)) });
    for (const x of mias) {
      const r = await manda(`${x.juego}/partida`, { partida: x.partida, capitulo: x.capitulo });
      if (r === null) guarda({ ...lee(), espera: [...lee().espera, x] });
      else if (r !== "no-vale") pon(x.juego, r.avance);
    }
  })();
  carga = { uid, p };
  return p;
}
export function useMiCuenta(): number | null | undefined {
  const { user, isLoading } = useAuth();
  return isLoading ? undefined : (user?.id ?? null);
}
export function useAvance(juego: string): Avance {
  const uid = useMiCuenta();
  useEffect(() => {
    if (uid !== undefined) void cargarAvance(uid);
  }, [uid]);
  return useSyncExternalStore((f) => (oyen.add(f), () => void oyen.delete(f)), () => v[juego]) ?? NUEVO;
}
/** Terminó una partida: lo que se ganó, o null si no cuenta. `partida` null: fue en una sala, y ya la contó el servidor. */
export async function anotarPartida(uid: number | null, juego: string, partida: PartidaJugada | null, capitulo?: number): Promise<Ganancia | null> {
  await cargarAvance(uid);
  if (uid !== null) {
    const r = await manda(partida ? `${juego}/partida` : `${juego}/en-linea`, partida ? { partida, capitulo } : {});
    if (r === "no-vale") return null;
    if (r) return pon(juego, r.avance), r.gana;
  }
  const r = partida && rejuega(juego, partida);
  if (!r) return null;
  const { a, g } = sumar(juego, CAMINOS[juego], v[juego] ?? null, r.h, { dia: hoy(), nivel: partida.nivel, capitulo });
  const l = lee();
  pon(juego, a);
  guarda({ a: uid === null ? { ...l.a, [juego]: a } : l.a, espera: [...l.espera, { u: uid, juego, partida, capitulo }].slice(-30) });
  return g;
}
