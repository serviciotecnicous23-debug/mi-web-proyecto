// El índice de una materia (25-dic-2026): una píldora por parte, con cómo va, que se queda arriba al bajar. Al tocarla
// baja hasta esa parte, y mientras se lee se enciende la que se está viendo. Los pasos y su estado son los del camino
// para aprobar (shared/academia-ruta.ts).
import { useEffect, useRef, useState } from "react";
import { BookMarked, CheckCircle2, Lock, type LucideIcon } from "lucide-react";
import type { ClavePaso, RutaMateria } from "@shared/academia-ruta";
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

/** La parte que se está viendo: la última que ya pasó por debajo del índice. */
function useParteALaVista(partes: string[]): string | null {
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
  }, [lista]);
  return cual;
}

function Pildora({ ancla, nombre, icono: Icono, estado, toca, viendo }: { ancla: string; nombre: string; icono: LucideIcon; estado?: string; toca?: boolean; viendo: boolean }) {
  return (
    <a
      href={`#${ancla}`}
      aria-current={viendo ? "location" : undefined}
      data-estado={estado}
      data-toca={(toca && !viendo) || undefined}
      data-testid={`ir-a-${ancla}`}
      onClick={(e) => {
        e.preventDefault();
        const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById(ancla)?.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
      }}
    >
      {estado === "hecho" ? <CheckCircle2 aria-hidden /> : estado === "cerrado" ? <Lock aria-hidden /> : <Icono aria-hidden />}
      <span>{nombre}</span>
      {estado && <span className="sr-only">{estado === "hecho" ? "Hecho" : estado === "cerrado" ? "Cerrado" : "Abierto"}</span>}
    </a>
  );
}

export function IndiceMateria({ ruta }: { ruta: RutaMateria }) {
  const viendo = useParteALaVista([...ruta.pasos.map((p) => ANCLA_PASO[p.clave]), "sobre"]);
  const fila = useRef<HTMLDivElement>(null);
  // la que se enciende queda a la vista en la fila
  useEffect(() => {
    const f = fila.current;
    const a = f?.querySelector<HTMLElement>("[aria-current]");
    if (f && a && f.scrollWidth > f.clientWidth) f.scrollTo({ left: a.offsetLeft - (f.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
  }, [viendo]);
  return (
    <nav className="mt-indice" aria-label="Las partes de la materia" data-testid="materia-indice">
      <div ref={fila}>
        {ruta.pasos.map((p) => (
          <Pildora
            key={p.clave}
            ancla={ANCLA_PASO[p.clave]}
            nombre={NOMBRE[p.clave]}
            icono={ICONO_PASO[p.clave]}
            // (el camino de estrellas siempre se puede ver y repetir, aunque la práctica que sigue espere su lección)
            estado={p.clave === "practicas" && p.estado === "cerrado" ? "abierto" : p.estado}
            toca={p.clave === ruta.siguiente?.clave}
            viendo={viendo === ANCLA_PASO[p.clave]}
          />
        ))}
        <Pildora ancla="sobre" nombre="Sobre la materia" icono={BookMarked} viendo={viendo === "sobre"} />
      </div>
    </nav>
  );
}
