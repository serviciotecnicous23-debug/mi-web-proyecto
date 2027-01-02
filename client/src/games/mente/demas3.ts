/** Lo que comparten los finales de Trigo, Familias, Panes y Cordón. */
import { useEffect, useRef } from "react";

/**
 * La escena del final, que cada tablero cuenta a su manera: dura `ms`, o hasta que alguien toca la pantalla. Al terminar avisa para que
 * salga el resultado (la partida oye «mn-salta-final»). El primer momento no se salta: es el toque de la última jugada.
 */
export function useCierre(va: boolean, ms: number, acaba: () => void) {
  const f = useRef(acaba);
  f.current = acaba;
  useEffect(() => {
    if (!va) return;
    const desde = performance.now();
    let hecho = false;
    const ya = () => {
      if (hecho) return;
      hecho = true;
      f.current();
      dispatchEvent(new Event("mn-salta-final"));
    };
    const toca = (ev: Event) => { if (performance.now() - desde > 900 && !(ev.target as Element).closest?.(".mn-arriba")) ya(); };
    const id = setTimeout(ya, ms);
    addEventListener("pointerdown", toca, true);
    addEventListener("keydown", toca, true);
    return () => {
      clearTimeout(id);
      removeEventListener("pointerdown", toca, true);
      removeEventListener("keydown", toca, true);
    };
  }, [va, ms]);
}
