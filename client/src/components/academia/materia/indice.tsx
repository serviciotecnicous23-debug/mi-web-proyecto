// El índice de una materia o de una lección (25-dic-2026): una píldora por parte, con cómo va, que se queda arriba al
// bajar (en la computadora, la lección lo lleva al lado). Al tocarla baja hasta esa parte, y mientras se lee se enciende
// la que se está viendo. En la materia, los pasos y su estado son los del camino para aprobar (shared/academia-ruta.ts).
import { useEffect, useRef, useState, type RefObject } from "react";
import { BookMarked, CheckCircle2, Lock, type LucideIcon } from "lucide-react";
import type { ClavePaso, EstadoPaso, RutaMateria } from "@shared/academia-ruta";
import { ICONO_PASO } from "@/components/academia/ruta-materia";

/** La parte de la página de cada paso (son las mismas anclas a las que llevan el salón y las prácticas). */
export const ANCLA_PASO: Record<ClavePaso, string> = {
  lecciones: "lecciones",
  practicas: "practicas",
  final: "practica-final",
  versiculo: "versiculo",
  minis: "mini-pruebas",
  breve: "escrito",
  examen: "examen",
};

const NOMBRE: Record<ClavePaso, string> = {
  lecciones: "Lecciones",
  practicas: "Prácticas",
  final: "Práctica final",
  versiculo: "Versículo",
  minis: "Mini pruebas",
  breve: "Escrito breve",
  examen: "Examen final",
};

export type ParteIndice = {
  ancla: string;
  nombre: string;
  icono: LucideIcon;
  estado?: EstadoPaso;
  toca?: boolean;
  /** Junto al nombre (el reloj de lo que falta para abrirla). */
  dato?: string;
};

const quieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Baja hasta una parte de la página (sin animación para quien la prefiere quieta). */
export function bajarA(ancla: string) {
  document.getElementById(ancla)?.scrollIntoView({ behavior: quieto() ? "auto" : "smooth", block: "start" });
}

/** Si algo quedó más abajo de lo que se ve (o detrás de la barra del teléfono), sube la página lo justo para verlo. */
export function asomar(el: HTMLElement | null | undefined) {
  if (!el) return;
  const falta = el.getBoundingClientRect().bottom - (window.innerHeight - (window.innerWidth < 768 ? 88 : 24));
  if (falta > 0) window.scrollBy({ top: falta, behavior: quieto() ? "auto" : "smooth" });
}

/** La parte que se está viendo: la última que ya pasó por debajo del índice. Con `lee`, también cuánto se leyó de ella. */
function useParteALaVista(partes: string[], nav: RefObject<HTMLElement | null>, lee?: string): string | null {
  const [cual, setCual] = useState<string | null>(null);
  const lista = partes.join(" ");
  useEffect(() => {
    let turno = 0;
    const mirar = () => {
      turno = 0;
      let ahora: string | null = null;
      for (const id of lista.split(" ")) {
        // (una parte que todavía carga no tiene alto: no cuenta)
        const r = document.getElementById(id)?.getBoundingClientRect();
        if (r && r.height > 0 && r.top <= 190) ahora = id;
      }
      setCual(ahora);
      const t = lee ? document.getElementById(lee)?.getBoundingClientRect() : null;
      if (t && nav.current) {
        const leido = (140 - t.top) / Math.max(1, t.height - window.innerHeight * 0.55);
        nav.current.style.setProperty("--leido", String(Math.min(1, Math.max(0, leido))));
      }
    };
    const pedir = () => {
      if (!turno) turno = requestAnimationFrame(mirar);
    };
    mirar();
    // (las partes van llegando y empujan a las de abajo)
    const crece = new ResizeObserver(pedir);
    crece.observe(document.body);
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      cancelAnimationFrame(turno);
      crece.disconnect();
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
    };
  }, [lista, lee, nav]);
  return cual;
}

function Pildora({ p, viendo }: { p: ParteIndice; viendo: boolean }) {
  const Icono = p.icono;
  return (
    <a
      href={`#${p.ancla}`}
      aria-current={viendo ? "location" : undefined}
      data-estado={p.estado}
      data-toca={(p.toca && !viendo) || undefined}
      data-testid={`ir-a-${p.ancla}`}
      onClick={(e) => {
        e.preventDefault();
        bajarA(p.ancla);
      }}
    >
      <i aria-hidden>{p.estado === "hecho" ? <CheckCircle2 /> : p.estado === "cerrado" ? <Lock /> : <Icono />}</i>
      <span>{p.nombre}</span>
      {p.dato && <small>{p.dato}</small>}
      {p.estado && <span className="sr-only">{p.estado === "hecho" ? "Hecho" : p.estado === "cerrado" ? "Cerrado" : "Abierto"}</span>}
    </a>
  );
}

export function Indice({ partes, etiqueta, lee, suelto = false, alVer, testId }: {
  partes: ParteIndice[]; etiqueta: string; /** La parte que se lee: una línea enseña cuánto lleva. */ lee?: string; /** No se queda arriba (mientras suena la voz, ese lugar es del reproductor). */ suelto?: boolean; /** Avisa cuál se está viendo. */ alVer?: (ancla: string | null) => void; testId: string;
}) {
  const nav = useRef<HTMLElement>(null);
  const fila = useRef<HTMLDivElement>(null);
  const viendo = useParteALaVista(partes.map((p) => p.ancla), nav, lee);
  useEffect(() => alVer?.(viendo), [viendo, alVer]);
  // la que se enciende queda a la vista en la fila
  useEffect(() => {
    const f = fila.current;
    const a = f?.querySelector<HTMLElement>("[aria-current]");
    if (f && a && f.scrollWidth > f.clientWidth) f.scrollTo({ left: a.offsetLeft - (f.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
  }, [viendo]);
  return (
    <nav ref={nav} className="mt-indice" aria-label={etiqueta} data-lee={lee ? "" : undefined} data-suelto={suelto || undefined} data-testid={testId}>
      <div ref={fila}>
        {partes.map((p) => <Pildora key={p.ancla} p={p} viendo={viendo === p.ancla} />)}
      </div>
    </nav>
  );
}

export function IndiceMateria({ ruta }: { ruta: RutaMateria }) {
  return (
    <Indice
      testId="materia-indice"
      etiqueta="Las partes de la materia"
      partes={[
        ...ruta.pasos.map((p) => ({
          ancla: ANCLA_PASO[p.clave],
          nombre: NOMBRE[p.clave],
          icono: ICONO_PASO[p.clave],
          // (el camino de estrellas siempre se puede ver y repetir, aunque la práctica que sigue espere su lección)
          estado: p.clave === "practicas" && p.estado === "cerrado" ? ("abierto" as const) : p.estado,
          toca: p.clave === ruta.siguiente?.clave,
        })),
        { ancla: "sobre", nombre: "Sobre la materia", icono: BookMarked },
      ]}
    />
  );
}
