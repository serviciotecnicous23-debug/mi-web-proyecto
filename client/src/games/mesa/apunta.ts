/**
 * Cómo apunta el otro en una partida en línea (el pool): lo que llega por la red queda aquí para que la pantalla del juego lo dibuje,
 * y por aquí sale lo mío. La pantalla llama siempre a `mandaApunta`, esté en línea o no.
 */
import { useSyncExternalStore } from "react";

/** `de`: el asiento que apunta. `d`: los números enteros que manda su pantalla. */
export type Apunta = { de: number; d: number[] };

let actual: Apunta | null = null;
const oyentes = new Set<() => void>();
const ver = () => actual;
const alCambiar = (f: () => void) => (oyentes.add(f), () => void oyentes.delete(f));
function poner(a: Apunta | null) {
  if (a === actual) return;
  actual = a;
  for (const f of oyentes) f();
}

export const llegoApunta = (de: number, d: number[]) => poner({ de, d });
export const olvidaApunta = () => poner(null);
export const useApunta = (): Apunta | null => useSyncExternalStore(alCambiar, ver, ver);

let envia: ((d: number[]) => void) | null = null;
/** La conexión (conexion.ts) dice por dónde sale; devuelve cómo quitarlo al cerrarse. */
export function ponerMandaApunta(f: (d: number[]) => void): () => void {
  envia = f;
  return () => void (envia === f && (envia = null));
}
/** Sin conexión en línea no hace nada. */
export const mandaApunta = (d: number[]) => envia?.(d);
