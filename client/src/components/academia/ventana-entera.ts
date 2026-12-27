// Lo que comparten las ventanas que ocupan toda la pantalla (la práctica y el examen). La página de atrás se queda quieta, y el
// teclado y el lector de pantalla entran en la ventana (si no, siguen en la página, que quedó tapada) y vuelven al salir.
import { useEffect, useRef } from "react";

/** La referencia va en la ventana, con `tabIndex={-1}` y sin recuadro (`outline-none`). */
export function useVentanaEntera() {
  const ventana = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const antes = document.body.style.overflow;
    const de = document.activeElement;
    document.body.style.overflow = "hidden";
    if (!ventana.current?.contains(de)) ventana.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = antes;
      const pagina = document.getElementById("main-content");
      if (pagina?.contains(document.activeElement)) return; // ya tiene su sitio (el veredicto del examen lo toma)
      // (el botón que la abrió se apaga mientras abre, y al salir puede ser otro: entonces, al contenido de la página)
      const a = de instanceof HTMLElement && de !== document.body && de.isConnected ? de : pagina;
      a?.focus({ preventScroll: true });
    };
  }, []);
  return ventana;
}
