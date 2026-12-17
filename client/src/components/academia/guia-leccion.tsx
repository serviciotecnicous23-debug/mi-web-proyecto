// El compañero en la lección (17-dic, docs/academia-personajes-vivos.md): el mismo personaje de estudio que acompaña las
// prácticas aparece en la lección como parte de la página (no flota encima de la lectura).
// - Arriba saluda; mientras suena la lección en voz alta, lee con el alumno (con su libro), y en pausa mira atento.
// - Al tocarlo da un consejo para leer y estudiar (nunca respuestas del repaso).
// - Al terminar la lección lo celebra, justo antes de «Lo que sigue».
// Solo acompaña: no da ni quita nada. Se quita igual que en las prácticas («Practicar sin mi compañero»).
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Aspecto } from "@shared/academia-personaje";
import { Personaje2D, type Estado } from "@/components/academia/personaje2d";
import { companeroActivo, elegirDicho } from "@/components/practicas/companero";
import type { EstadoLectura } from "@/components/academia/lectura";

/** Lo que dice en la lección: frases enteras y sin género (como los dichos de las prácticas), para que se traduzcan. */
export const DICHOS_LECCION = {
  hola: ["¡Hola! Leamos juntos esta lección.", "¡Qué bueno verte! Vamos a aprender.", "Lee con calma: aquí estoy contigo."],
  leyendo: ["Te acompaño mientras escuchas.", "Escucha con calma, sin prisa."],
  pausa: ["Cuando quieras, seguimos.", "Una pausa también ayuda a entender."],
  consejos: [
    "Si algo no se entiende, léelo otra vez.",
    "Marca lo importante y guárdalo en tu cuaderno.",
    "Al final viene el repaso: fíjate en las ideas clave.",
    "Busca los versículos en tu Biblia mientras lees.",
    "Puedes escuchar la lección con el botón de arriba.",
  ],
  fin: ["¡Lección terminada! Ahora, a practicar.", "¡Muy bien! Lo que sigue te espera abajo."],
} as const satisfies Record<string, readonly string[]>;

function useAspectoCompanero(activo: boolean): Aspecto | null {
  const [conCompanero] = useState(companeroActivo);
  const { data } = useQuery<{ aspecto: Aspecto | null } | null>({ queryKey: ["/api/academia/aspecto"], staleTime: 5 * 60_000, enabled: activo && conCompanero });
  return activo && conCompanero ? (data?.aspecto ?? null) : null;
}

/** El globo de lo que dice, a la derecha del personaje. */
function Globo({ texto, k }: { texto: string; k: number }) {
  const quieto = !!useReducedMotion();
  return (
    <AnimatePresence mode="wait">
      <motion.p
        key={k}
        initial={quieto ? { opacity: 0 } : { opacity: 0, scale: 0.7, x: -10 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
        className="relative mb-6 min-w-0 origin-bottom-left rounded-2xl rounded-bl-sm border border-amber-300/70 bg-card px-3 py-2 text-[14px] font-semibold leading-snug shadow-sm"
        aria-live="polite"
        data-testid="guia-globo"
      >
        {texto}
      </motion.p>
    </AnimatePresence>
  );
}

/** Arriba de la lección: saluda, lee con el alumno cuando suena la lección y al tocarlo da un consejo. */
export function GuiaLeccion({ activo, lectura }: { activo: boolean; lectura: EstadoLectura }) {
  const aspecto = useAspectoCompanero(activo);
  const [dicho, setDicho] = useState<{ texto: string; k: number }>(() => ({ texto: elegirDicho(DICHOS_LECCION.hola, null), k: 0 }));
  const [gesto, setGesto] = useState<{ estado: Estado; n: number } | null>(null);
  const ultimo = useRef<{ texto: string; toque: number }>({ texto: dicho.texto, toque: 0 });
  // saluda al aparecer
  useEffect(() => {
    if (aspecto) setGesto({ estado: "saluda", n: 1 });
  }, [!!aspecto]); // eslint-disable-line react-hooks/exhaustive-deps
  // lo que dice cambia con la lectura en voz alta
  useEffect(() => {
    if (lectura === "parado") return;
    const texto = elegirDicho(lectura === "leyendo" ? DICHOS_LECCION.leyendo : DICHOS_LECCION.pausa, ultimo.current.texto);
    ultimo.current.texto = texto;
    setDicho((d) => ({ texto, k: d.k + 1 }));
  }, [lectura]);
  if (!aspecto) return null;
  const tocar = () => {
    const ahora = Date.now();
    if (ahora - ultimo.current.toque < 900) return;
    ultimo.current.toque = ahora;
    const texto = elegirDicho(DICHOS_LECCION.consejos, ultimo.current.texto);
    ultimo.current.texto = texto;
    setDicho((d) => ({ texto, k: d.k + 1 }));
    setGesto((g) => ({ estado: (["asiente", "pulgar", "feliz"] as const)[(g?.n ?? 0) % 3], n: (g?.n ?? 0) + 1 }));
  };
  const estado: Estado = lectura === "leyendo" ? "lee" : lectura === "pausa" ? "atento" : "reposo";
  return (
    <div className="mb-5 flex items-end gap-1" data-testid="guia-leccion">
      <button
        type="button"
        onClick={tocar}
        className="shrink-0 rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500 [-webkit-tap-highlight-color:transparent]"
        aria-label="Tu compañero de estudio: tócalo y te da un consejo"
        data-testid="guia-tocar"
      >
        <Personaje2D aspecto={aspecto} alto={112} encuadre="medio" vivo acompana sinFondo estado={estado} reaccion={gesto} etiqueta="Tu compañero de estudio" />
      </button>
      <Globo texto={dicho.texto} k={dicho.k} />
    </div>
  );
}

/** Al terminar la lección: lo celebra (cuando se ve en la pantalla) antes de «Lo que sigue». */
export function GuiaFinLeccion({ activo }: { activo: boolean }) {
  const aspecto = useAspectoCompanero(activo);
  const [texto] = useState(() => elegirDicho(DICHOS_LECCION.fin, null));
  const [fiesta, setFiesta] = useState<{ estado: Estado; n: number } | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = caja.current;
    if (!aspecto || !el || fiesta) return;
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          setFiesta({ estado: "celebra", n: 1 });
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [aspecto, fiesta]);
  if (!aspecto) return null;
  return (
    <div ref={caja} className="mt-6 flex items-end gap-1" data-testid="guia-fin">
      <div className="shrink-0">
        <Personaje2D aspecto={aspecto} alto={124} encuadre="cuerpo" vivo acompana sinFondo estado="atento" reaccion={fiesta} etiqueta="Tu compañero de estudio celebra" />
      </div>
      <Globo texto={texto} k={0} />
    </div>
  );
}
