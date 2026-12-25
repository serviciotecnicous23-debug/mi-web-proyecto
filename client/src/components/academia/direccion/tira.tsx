/** Las tiras de botones del panel: en el teléfono se desplazan con el dedo, sin la barra, y la activa queda a la vista. */
import { useEffect, useRef, type ComponentProps } from "react";

/** En el teléfono y en la tableta, sin la barra de desplazamiento; en la computadora se deja, para quien usa el ratón. */
export const SIN_BARRA = "max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden pointer-coarse:[scrollbar-width:none] pointer-coarse:[&::-webkit-scrollbar]:hidden";

/** Las pestañas de una página del panel. `activa`: la que se ve; la suya lleva aria-current="page". */
export function TiraPestanas({ activa, className = "", children, ...resto }: ComponentProps<"nav"> & { activa: string }) {
  const caja = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = caja.current;
    const pestana = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !pestana) return;
    const n = nav.getBoundingClientRect();
    const p = pestana.getBoundingClientRect();
    nav.scrollLeft += p.left - n.left - (n.width - p.width) / 2;
  }, [activa]);
  return <nav ref={caja} className={`pa-tira -mx-4 px-4 overflow-x-auto ${SIN_BARRA} ${className}`} {...resto}>{children}</nav>;
}
