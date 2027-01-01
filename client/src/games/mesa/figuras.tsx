/**
 * La figura con la que cada quien camina por el tablero en «Jubileo» y en «Escaleras de Jacob» (shared/mesa/figuras.ts). Lo que se
 * elige se recuerda en este aparato; en una sala lo ven todos (client/src/games/templo/juegos-red.ts lo avisa).
 */
import { useSyncExternalStore } from "react";
import { FIGURAS, IDS_FIGURA, esFigura } from "@shared/mesa/figuras";
import { t } from "@/idioma/contexto";

const CLAVE = "mesa-figura-v1";
let mia: string | null = null;
try {
  const x = localStorage.getItem(CLAVE);
  if (esFigura(x)) mia = x;
} catch {
  /* sin memoria en este aparato */
}
const oyen = new Set<() => void>();
export const miFigura = () => mia;
export function ponMiFigura(id: string) {
  mia = id;
  try {
    localStorage.setItem(CLAVE, id);
  } catch {
    /* dura lo que dure la página */
  }
  oyen.forEach((f) => f());
}
export const alCambiarFigura = (f: () => void) => (oyen.add(f), () => void oyen.delete(f));
export const useMiFigura = () => useSyncExternalStore(alCambiarFigura, miFigura);
export const retratoFigura = (id: string) => `/arte-juegos/v1/figuras/${id}.webp`;

/** La tira de figuras para elegir una. */
export function ElegirFigura({ titulo, elegida, elegir }: { titulo: string; elegida: string; elegir: (id: string) => void }) {
  return (
    <div className="jm-figuras" role="radiogroup" aria-label={titulo}>
      {IDS_FIGURA.map((id) => (
        <button key={id} type="button" role="radio" aria-checked={id === elegida} aria-label={t(FIGURAS[id].nombre)} onClick={() => elegir(id)} data-testid={`figura-${id}`}>
          <img src={retratoFigura(id)} alt="" width={72} height={72} draggable={false} loading="lazy" />
        </button>
      ))}
    </div>
  );
}
