/**
 * Mis piezas de colección (shared/mesa/colecciones.ts): con cuenta las guarda el servidor, que comprueba cada partida; sin
 * cuenta se quedan en este aparato, con sus partidas, y al entrar con una cuenta se mandan a comprobar para pasarlas a ella.
 */
import { useSyncExternalStore } from "react";
import { CLASICA, JUGADAS_MINIMAS, piezaQueToca, type MiVitrina } from "@shared/mesa/colecciones";
import type { PartidaJugada } from "@shared/mesa/repetir";

type Mia = MiVitrina[string];
export type Ganada = { coleccion: string; pieza: string } | null;
const CLAVE = "mesa-vitrina-v1";
const NADA: Mia = { tengo: {}, uso: CLASICA, busco: "" };
type Local = { v: MiVitrina; partidas: { juego: string; p: PartidaJugada }[] };
function lee(): Local {
  try {
    return { v: {}, partidas: [], ...(JSON.parse(localStorage.getItem(CLAVE) || "{}") as Partial<Local>) };
  } catch {
    return { v: {}, partidas: [] };
  }
}
const guarda = (x: Local) => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(x));
  } catch {
    /* sin espacio: dura lo que dure la página */
  }
};

let v: MiVitrina = lee().v;
let conCuenta = false;
let cargada: Promise<void> | null = null;
const oyen = new Set<() => void>();
const pon = (juego: string, m: Mia) => {
  v = { ...v, [juego]: m };
  if (!conCuenta) guarda({ ...lee(), v });
  oyen.forEach((f) => f());
};
const manda = async (metodo: string, ruta: string, cuerpo: unknown) => {
  const r = await fetch(`/api/mesa/vitrina/${ruta}`, { method: metodo, credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
  return r.ok ? ((await r.json()) as Mia & { pieza?: Ganada }) : null;
};
export function cargarVitrina(): Promise<void> {
  cargada ??= (async () => {
    const r = await fetch("/api/mesa/vitrina", { credentials: "include" }).catch(() => null);
    if (!r?.ok) return void (cargada = null);
    conCuenta = true;
    v = (await r.json()) as MiVitrina;
    oyen.forEach((f) => f());
    const { partidas } = lee();
    if (!partidas.length) return;
    guarda({ v: {}, partidas: [] });
    for (const { juego, p } of partidas) {
      const x = await manda("POST", `${juego}/partida`, p).catch(() => null);
      if (x) pon(juego, { tengo: x.tengo, uso: x.uso, busco: x.busco });
    }
  })();
  return cargada;
}
export function useVitrina(juego: string): Mia {
  const x = useSyncExternalStore((f) => (oyen.add(f), void cargarVitrina(), () => void oyen.delete(f)), () => v[juego]);
  return x ?? NADA;
}
/** Con cuál jugar o cuál juntar. */
export async function elegir(juego: string, cambio: { uso?: string; busco?: string }) {
  pon(juego, { ...(v[juego] ?? NADA), ...cambio });
  if (conCuenta) {
    const x = await manda("PUT", juego, cambio).catch(() => null);
    if (x) pon(juego, { tengo: x.tengo, uso: x.uso, busco: x.busco });
  }
}
/** Terminó una partida ganada: la pieza que da (o null). `p` null: fue en línea. */
export async function ganarPieza(juego: string, p: PartidaJugada | null): Promise<Ganada> {
  await cargarVitrina();
  if (conCuenta) {
    const x = await manda("POST", p ? `${juego}/partida` : `${juego}/en-linea`, p ?? {}).catch(() => null);
    if (!x) return null;
    pon(juego, { tengo: x.tengo, uso: x.uso, busco: x.busco });
    return x.pieza ?? null;
  }
  if (!p || p.jugadas.filter(([a]) => a === 0).length < JUGADAS_MINIMAS) return null;
  const m = v[juego] ?? NADA, g = piezaQueToca(juego, m.tengo, m.busco, p.nivel);
  if (!g) return null;
  const l = lee();
  guarda({ ...l, partidas: [...l.partidas, { juego, p }].slice(-30) });
  const tengo = { ...m.tengo, [g.coleccion]: [...(m.tengo[g.coleccion] ?? []), g.pieza] };
  pon(juego, { tengo, busco: g.coleccion, uso: m.uso === CLASICA || tengo[g.coleccion].length === 1 ? g.coleccion : m.uso });
  return g;
}
