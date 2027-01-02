/**
 * Los letreros de las mesas que cuentan lo que pasa por actos (relato.ts): uno a la vez, con tiempo de leerlo. Si se juntan varios, los
 * chicos («no puede mover») dejan pasar a los grandes («se comió una ficha»). No tapan la mesa para el dedo: un toque ahí también apura.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./carrera.css";

export type Aviso = { titulo: ReactNode; sub?: ReactNode; /** Un momento grande. */ grande?: boolean; /** El color de quien lo hizo. */ color?: string; /** Por lo menos cuánto se queda, en milisegundos. */ ms?: number };

export function useLetrero() {
  const [va, setVa] = useState<(Aviso & { n: number }) | null>(null);
  const cola = useRef<Aviso[]>([]), n = useRef(0), dice = useRef(false), caja = useRef<HTMLDivElement>(null);
  const sigue = useCallback(() => {
    const x = cola.current.shift();
    dice.current = !!x;
    setVa(x ? { ...x, n: ++n.current } : null);
  }, []);
  const di = useCallback((x: Aviso) => {
    cola.current = [...cola.current.filter((y) => y.grande), x].slice(-2);
    if (!dice.current) sigue();
  }, [sigue]);
  useEffect(() => {
    if (!va) return;
    // unos 45 milisegundos por letra, contadas como salen en la lengua de la página
    const t = setTimeout(sigue, Math.max(va.ms ?? 0, va.grande ? 2400 : 1700, 500 + 45 * (caja.current?.textContent?.length ?? 0)));
    return () => clearTimeout(t);
  }, [va, sigue]);
  const letrero = (
    <div ref={caja} className="m3-dice" role="status" data-testid="mesa-letrero">
      {va && (va.grande
        ? <p key={va.n} className="m3-cuento" style={{ "--suyo": va.color } as CSSProperties}><b>{va.titulo}</b>{va.sub && <small>{va.sub}</small>}</p>
        : <p key={va.n} className="m3-pista">{va.titulo}</p>)}
    </div>
  );
  return { di, letrero };
}
