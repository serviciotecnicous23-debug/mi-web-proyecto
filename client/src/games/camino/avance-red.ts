/**
 * Mi avance en cada juego (shared/mesa/avance.ts). Con cuenta lo lleva el servidor, que repite cada partida antes de contarla
 * (server/juego-avance.ts). Sin cuenta queda en este aparato, y sus partidas esperan aquí: al entrar con una cuenta se mandan
 * a comprobar para pasarlas a ella. Igual si se cortó la conexión. En la historia de «¿Quién es sabio?» lo que espera no es una
 * partida, sino el sello con que el servidor firmó cada lámpara (server/sello.ts).
 */
import { useEffect, useSyncExternalStore } from "react";
import type { NivelBot } from "@shared/mesa";
import { NUEVO, sumar, type Avance, type Ganancia, type Hechos } from "@shared/mesa/avance";
import { CAMINOS } from "@shared/mesa/caminos";
import { rejuega } from "@shared/mesa/hechos";
import type { PartidaJugada } from "@shared/mesa/repetir";
import { useAuth } from "@/hooks/use-auth";

/** Lo que dejó una partida: ella entera, para repetirla, o el sello del servidor. */
export type Jugada = PartidaJugada | { sello: string };
type Espera = { u: number | null; juego: string; partida: Jugada; capitulo?: number };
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
/** El avance que devolvió otra ruta del servidor (la historia de «¿Quién es sabio?»). */
export const ponAvance = pon;
/** El día en Texas, como lo cuenta el servidor: ahí cambian las misiones. */
export const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date());

async function manda(ruta: string, cuerpo: unknown): Promise<{ avance: Avance; gana: Ganancia | null } | "no-vale" | null> {
  const r = await fetch(`/api/mesa/avance/${ruta}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) }).catch(() => null);
  return r?.ok ? await r.json() : r?.status === 400 ? "no-vale" : null;
}
function hechosDe({ juego, partida, capitulo }: Espera): { h: Hechos; nivel: NivelBot; capitulo?: number } | null {
  if (!("sello" in partida)) {
    const r = rejuega(juego, partida);
    return r && { h: r.h, nivel: partida.nivel, capitulo };
  }
  try {
    const x = JSON.parse(atob(partida.sello.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")));
    return { h: x.h, nivel: x.n, capitulo: x.c ?? undefined };
  } catch {
    return null;
  }
}
/** La suma en este aparato, mientras el servidor no la cuente. */
function sumaAqui(x: Espera): Ganancia | null {
  const r = hechosDe(x);
  if (!r) return null;
  const { a, g } = sumar(x.juego, CAMINOS[x.juego], v[x.juego] ?? null, r.h, { dia: hoy(), nivel: r.nivel, capitulo: r.capitulo });
  pon(x.juego, a);
  return g;
}
export function cargarAvance(uid: number | null): Promise<void> {
  if (carga?.uid === uid) return carga.p;
  const p = (async () => {
    let sinContar = false;
    if (uid === null) v = lee().a;
    else {
      const r = await fetch("/api/mesa/avance", { credentials: "include" }).catch(() => null);
      // la cuenta en revisión todavía no lo guarda en el servidor: se ve lo que va ganando aquí
      sinContar = r?.status === 403;
      if (!r?.ok && !sinContar) return void (carga = null);
      v = sinContar ? {} : await r!.json();
    }
    oyen.forEach((f) => f());
    if (uid === null) return;
    const l = lee(), mias = l.espera.filter((x) => x.u === null || x.u === uid);
    if (!mias.length && !Object.keys(l.a).length) return;
    guarda({ a: {}, espera: l.espera.filter((x) => !mias.includes(x)) });
    for (const x of mias) {
      const r = sinContar ? null : await manda(`${x.juego}/partida`, { partida: x.partida, capitulo: x.capitulo });
      if (r === null) {
        // no se pudo contar todavía (sin conexión, o la cuenta está en revisión): sigue esperando, pero se ve
        guarda({ ...lee(), espera: [...lee().espera, x] });
        sumaAqui(x);
      } else if (r !== "no-vale") pon(x.juego, r.avance);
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
export async function anotarPartida(uid: number | null, juego: string, partida: Jugada | null, capitulo?: number): Promise<Ganancia | null> {
  await cargarAvance(uid);
  if (uid !== null) {
    const r = await manda(partida ? `${juego}/partida` : `${juego}/en-linea`, partida ? { partida, capitulo } : {});
    if (r === "no-vale") return null;
    if (r) return pon(juego, r.avance), r.gana;
  }
  const g = partida && sumaAqui({ u: uid, juego, partida, capitulo });
  if (!g) return null;
  const l = lee();
  // las partidas de acción pesan más: esperan solo las diez últimas
  const con = (x: Espera) => "cinta" in x.partida, espera = [...l.espera, { u: uid, juego, partida, capitulo }].slice(-90), sobran = espera.filter(con).slice(0, -10);
  guarda({ a: uid === null ? { ...l.a, [juego]: v[juego] } : l.a, espera: espera.filter((x) => !sobran.includes(x)) });
  return g;
}
