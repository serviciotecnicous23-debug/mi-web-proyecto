/**
 * El marco de las escenas en 3D que acompañan a una pregunta (el campamento y el libro): llenan a quien las contiene, no se tocan y
 * se dibujan detrás de lo demás. Mientras llega el 3D, o si el aparato no puede con él, queda su dibujo quieto.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTheme } from "@/components/ThemeProvider";
import type { Aire, Escena, Orillas } from "@/games/mesa3d/escena";
import "./escenario.css";

export interface Vista<D> {
  /** Lo que cambió en la partida. `primera`: al abrir, sin animar. */
  pon(d: D, primera: boolean): void;
  noche(si: boolean, ms: number): void;
  encuadra(o: Orillas, ms: number): void;
  suelta(): void;
}
export type Obra<D> = { AIRE: Aire; crea: (e: Escena) => Vista<D> & { lista: Promise<unknown> } };
/** Lo que tapa la pantalla en cada orilla, en píxeles: la escena se acomoda en lo que queda libre. */
export type Tapa = Partial<Orillas>;
/** El modo oscuro de la web es la noche; se puede fijar con `noche`. */
export const useNoche = (fija?: boolean) => (useTheme().resolvedTheme === "dark" ? fija ?? true : fija ?? false);

/** El dibujo quieto es la foto que pone `escenario.css` y lo que traiga `children`; `alMedir` dice cuánto mide mientras no hay 3D, para que se acomode. */
export function Escenario<D>({ nombre, carga, dato, noche, tapa, alMedir, children }: { nombre: string; carga: () => Promise<Obra<D>>; dato: D; noche: boolean; tapa?: Tapa; alMedir?: (ancho: number, alto: number) => void; children?: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null), vista = useRef<Vista<D> | null>(null), ahora = useRef({ dato, noche, tapa });
  const [lista, setLista] = useState(false);
  ahora.current = { dato, noche, tapa };
  const orillas = (): Orillas => ({ arriba: 0, abajo: 0, lados: 0, ...ahora.current.tapa });
  const pide = useRef<(ms: number) => void>(() => {});

  useEffect(() => {
    let vivo = true, suelta = () => {};
    const quieto = new ResizeObserver(([x]) => !vista.current && alMedir?.(x.contentRect.width, x.contentRect.height));
    quieto.observe(raiz.current!);
    void Promise.all([import("@/games/mesa3d/escena"), carga()]).then(([{ Escena, hay3D }, obra]) => {
      const r = raiz.current;
      if (!vivo || !r || !hay3D()) return;
      // el lienzo es nuevo cada vez: uno que ya soltó su contexto no se puede volver a usar
      const c = document.createElement("canvas");
      c.setAttribute("aria-hidden", "true");
      let e: Escena | undefined, v: ReturnType<typeof obra.crea> | undefined;
      try {
        e = new Escena(c, obra.AIRE);
        v = obra.crea(e);
      } catch (error) {
        console.error(error);
        e?.suelta();
        return;
      }
      const es = e, vi = v;
      r.append(c);
      let puesta = false;
      const mide = () => {
        const { width, height } = r.getBoundingClientRect();
        if (width < 10 || height < 10) return;
        es.mide(width, height);
        vi.encuadra(orillas(), 0);
        if (puesta) return;
        puesta = true;
        vi.noche(ahora.current.noche, 0);
        vi.pon(ahora.current.dato, true);
        vista.current = vi;
        void vi.lista.then(() => vivo && (es.pide(), setLista(true)));
      };
      const ro = new ResizeObserver(mide);
      ro.observe(r);
      mide();
      pide.current = (ms) => puesta && vi.encuadra(orillas(), ms);
      suelta = () => {
        vista.current = null;
        pide.current = () => {};
        ro.disconnect();
        vi.suelta();
        es.suelta();
        c.remove();
      };
    }).catch((error) => console.error(error));
    return () => {
      vivo = false;
      quieto.disconnect();
      suelta();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => vista.current?.pon(dato, false), [dato]);
  useEffect(() => vista.current?.noche(noche, 1400), [noche]);
  useEffect(() => pide.current(600), [tapa?.arriba, tapa?.abajo, tapa?.lados]);

  return (
    <div ref={raiz} className="ps-escena" data-escena={nombre} data-noche={noche || undefined} data-lista={lista || undefined} aria-hidden="true">
      <div className="ps-quieta">{children}</div>
    </div>
  );
}
