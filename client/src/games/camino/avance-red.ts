/**
 * Mi avance en cada juego (shared/mesa/avance.ts). Con cuenta lo lleva el servidor, que repite cada partida antes de contarla
 * (server/juego-avance.ts). Sin cuenta queda en este aparato, y sus partidas esperan aquí: al entrar con una cuenta se mandan
 * a comprobar para pasarlas a ella. Igual si se cortó la conexión. Ninguna deja de esperar hasta que el servidor contesta: cerrar
 * la página a medio camino no pierde nada. En la historia de «¿Quién es sabio?» lo que espera no es una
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
/** `h` y `dia`: lo que contó al terminar y cuándo. Así se vuelve a sumar aquí sin repetirla: el motor de muchos juegos no se baja hasta jugarlos. */
type Espera = { id?: string; u: number | null; juego: string; partida: Jugada; capitulo?: number; h?: Hechos; dia?: string };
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

/** Lo que contestó el servidor, o con qué número dijo que no (0: no hubo conexión). */
async function manda(ruta: string, cuerpo: unknown): Promise<{ avance: Avance; gana: Ganancia | null } | number> {
  try {
    const r = await fetch(`/api/mesa/avance/${ruta}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
    return r.ok ? await r.json() : r.status;
  } catch {
    return 0;
  }
}
const NO_VALE = 400, /** Tampoco va a contar las demás: sin conexión, sin sesión, cuenta en revisión, o van demasiadas en un minuto. */ LUEGO = [0, 401, 403, 429];
const unId = () => Math.random().toString(36).slice(2);
function hechosDe({ juego, partida, capitulo, h }: Espera): { h: Hechos; nivel: NivelBot; capitulo?: number } | null {
  if (!("sello" in partida)) {
    const x = h ?? rejuega(juego, partida)?.h;
    return x ? { h: x, nivel: partida.nivel, capitulo } : null;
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
  const { a, g } = sumar(x.juego, CAMINOS[x.juego], v[x.juego] ?? null, r.h, { dia: x.dia ?? hoy(), nivel: r.nivel, capitulo: r.capitulo });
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
    // lo que se jugó sin cuenta pasa a esta
    const l = lee(), espera = l.espera.map((x) => (x.u === null || x.u === uid ? { ...x, u: uid, id: x.id ?? unId() } : x)), mias = espera.filter((x) => x.u === uid);
    if (!mias.length && !Object.keys(l.a).length) return;
    guarda({ a: {}, espera });
    for (const x of mias) {
      const r = sinContar ? 0 : await manda(`${x.juego}/partida`, { partida: x.partida, capitulo: x.capitulo });
      if (typeof r === "number" && r !== NO_VALE) {
        // no se pudo contar todavía: sigue esperando, pero se ve
        sinContar ||= LUEGO.includes(r);
        sumaAqui(x);
        continue;
      }
      guarda({ ...lee(), espera: lee().espera.filter((y) => y.id !== x.id) });
      if (typeof r !== "number") pon(x.juego, r.avance);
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
    const pide = () => manda(partida ? `${juego}/partida` : `${juego}/en-linea`, partida ? { partida, capitulo } : {});
    let r = await pide();
    // lo de una sala lo tiene guardado el servidor: si no contestó, se le pregunta otra vez
    if (!partida && typeof r === "number" && r !== NO_VALE) r = await new Promise((x) => setTimeout(x, 1500)).then(pide);
    if (r === NO_VALE) return null;
    if (typeof r !== "number") return pon(juego, r.avance), r.gana;
  }
  const x: Espera | null = partida && { id: unId(), u: uid, juego, partida, capitulo, dia: hoy() };
  if (x) x.h = hechosDe(x)?.h;
  const g = x && sumaAqui(x);
  if (!x || !g) return null;
  const l = lee();
  // las partidas de acción pesan más: esperan solo las diez últimas
  const con = (x: Espera) => "cinta" in x.partida, espera = [...l.espera, x].slice(-90), sobran = espera.filter(con).slice(0, -10);
  guarda({ a: uid === null ? { ...l.a, [juego]: v[juego] } : l.a, espera: espera.filter((x) => !sobran.includes(x)) });
  return g;
}
