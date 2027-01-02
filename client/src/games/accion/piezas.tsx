/** Lo que llevan todos los juegos de acción encima del lienzo: el marcador, los avisos que vuelan y los relojitos de las ayudas. */
import { useCallback, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { ArrowLeft, Pause } from "lucide-react";
import { t } from "@/idioma/contexto";

export const num = (n: number) => n.toLocaleString("es").replace(/\s/g, ".");
/** Los puntos como en un tablero de luces: seis cifras. */
export const cifras = (n: number) => String(Math.round(n)).padStart(6, "0");

export function Cabeza({ salir, pausar, marcador, children }: { salir: () => void; pausar: () => void; marcador?: Ref<HTMLElement>; children?: ReactNode }) {
  return (
    <div className="ac-cabeza">
      <button type="button" onClick={salir} aria-label="Salir del juego" data-testid="accion-salir"><ArrowLeft aria-hidden="true" /></button>
      {children ?? <b className="ac-puntos" ref={marcador} aria-label="Puntos" translate="no" data-testid="accion-puntos">000000</b>}
      <button type="button" onClick={pausar} aria-label="Pausa" data-testid="accion-pausa"><Pause aria-hidden="true" /></button>
    </div>
  );
}

/** Los avisos que suben y se borran solos («+120»), sin volver a pintar la pantalla. El mismo no sale dos veces seguidas, ni encima de otro. */
export function useVuelan(): [Ref<HTMLDivElement>, (texto: string, x: number, y: number, clase?: string) => void] {
  const capa = useRef<HTMLDivElement>(null);
  const vuela = useCallback((texto: string, x: number, y: number, clase = "") => {
    const c = capa.current;
    if (!c || c.childElementCount > 9) return;
    // nunca debajo del marcador (acostado, el marcador va a un lado)
    const m = c.parentElement?.querySelector("[data-orilla=arriba]");
    if (m && getComputedStyle(m).position !== "absolute") y = Math.max(y, m.getBoundingClientRect().bottom - c.getBoundingClientRect().top + 50);
    const otros = [...c.children] as HTMLElement[], s = document.createElement("span");
    if (otros.some((o) => o.textContent === texto)) return;
    s.className = clase;
    s.textContent = texto;
    c.append(s);
    // los puntos sueltos («+50») sí pueden ir juntos; un letrero sale debajo del que todavía va subiendo
    const letrero = (o: HTMLElement) => o.textContent!.length > 6 || o.className === "grande", cero = c.getBoundingClientRect().top, alto = s.offsetHeight;
    for (const o of letrero(s) ? otros.filter(letrero) : []) {
      const r = o.getBoundingClientRect();
      if (r.bottom - cero > y - alto && r.top - cero < y + alto * 0.3) y = r.bottom - cero + alto * 0.7;
    }
    s.style.top = `${y}px`;
    // (al salir crecen un poco: que tampoco entonces se corten)
    const orilla = s.offsetWidth * 0.56 + 8;
    s.style.left = `${Math.max(orilla, Math.min(c.clientWidth - orilla, x))}px`;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // un «+50» se ve de un vistazo; lo que trae palabras se queda quieto el tiempo de leerlo, y luego se va
    const lee = letrero(s), dura = lee ? Math.min(2100, Math.max(1400, 850 + texto.length * 48)) : 850, arriba = quieto ? "-70%" : lee ? "-150%" : "-190%";
    s.animate([
      { transform: "translate(-50%,-30%) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-70%) scale(1.12)", opacity: 1, offset: 0.2 * (850 / dura) },
      ...(lee ? [{ transform: `translate(-50%,${quieto ? "-70%" : "-95%"}) scale(1)`, opacity: 1, offset: 0.78 }] : []), { transform: `translate(-50%,${arriba}) scale(1)`, opacity: 0 },
    ], { duration: dura, easing: "ease-out" }).onfinish = () => s.remove();
  }, []);
  return [capa, vuela];
}
/** Una ayuda encendida: su pintura y cuánto le queda. */
export function Ayuda({ arte, nombre, queda }: { arte: string; nombre: string; queda: number }) {
  return <span className="ac-ayuda" style={{ "--q": `${Math.round(queda * 100)}%` } as CSSProperties} role="img" aria-label={t(nombre)}><img src={`/arte-juegos/v1/accion/${arte}.webp`} alt="" width={30} height={30} /></span>;
}
/** Un estado de React que solo cambia cuando cambió algo de verdad (se llama en cada cuadro). */
export function useTablero<T extends Record<string, unknown>>(primero: T): [T, (x: T) => void] {
  const [v, setV] = useState(primero);
  const antes = useRef("");
  const pon = useCallback((x: T) => {
    const k = Object.values(x).join();
    if (k !== antes.current) {
      antes.current = k;
      setV(x);
    }
  }, []);
  return [v, pon];
}
