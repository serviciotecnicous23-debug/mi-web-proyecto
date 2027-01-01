/** Un número que no salta de golpe: cuenta hasta el nuevo y da un brinco si subió. Quien lo usa le pone la etiqueta para el lector de pantalla. */
import { useEffect, useRef, useState } from "react";
import { quieto } from "./chispa";

export function Sube({ n, de, ms = 520, como = String }: { n: number; /** De dónde empieza a contar la primera vez. */ de?: number; ms?: number; como?: (n: number) => string }) {
  const [v, pon] = useState(de ?? n), va = useRef(de ?? n), caja = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const a = va.current;
    if (a === n) return;
    if (quieto()) return pon((va.current = n));
    const t0 = performance.now();
    let id = 0;
    const paso = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      pon((va.current = Math.round(a + (n - a) * (1 - (1 - k) ** 3))));
      if (k < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    if (n > a) caja.current?.animate({ scale: [1, 1.28, 0.96, 1] }, { duration: 420, easing: "ease-out" });
    return () => cancelAnimationFrame(id);
  }, [n, ms]);
  return <span ref={caja} style={{ display: "inline-block" }}>{como(v)}</span>;
}
