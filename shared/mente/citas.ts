/** Los versículos que cierran la partida en los juegos que no salen de un versículo (`datos/citas-<lengua>.json`), al pie de la letra. */
import type { Lengua } from "./base";

const TODAS: Partial<Record<Lengua, Record<string, string>>> = {};
let ultima: Lengua = "es";
export function ponCitas(l: Lengua, crudo: unknown) {
  TODAS[l] ??= crudo as Record<string, string>;
  ultima = l;
}
/** En la lengua que se cargó para jugar. `ref`, como en la Biblia en español: el traductor la pone en su lengua. */
export function citaDe(ref: string | undefined): { t: string; ref: string } | undefined {
  const t = ref && TODAS[ultima]?.[ref];
  return t ? { t, ref } : undefined;
}
