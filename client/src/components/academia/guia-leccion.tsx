// La lección con sus personajes (18-dic, docs/academia-personajes-ilustrados.md): el maestro de la materia (o la llama,
// mientras su maestro no tenga dibujo) enseña y el compañero que eligió el alumno lo acompaña, en una escena que es parte
// de la página (no flota encima de la lectura).
// - Arriba saluda; mientras suena la lección en voz alta, lee con el alumno (con su libro), y en pausa mira atento.
// - Al tocarlo da un consejo para leer y estudiar (nunca respuestas del repaso).
// - Al terminar la lección lo celebra, justo antes de «Lo que sigue».
// - (31-dic) Junto al alfabeto griego o hebreo, quien enseña se asoma a mirar la letra o la palabra que se toca.
// Solo acompaña: no da ni quita nada. Se quita igual que en las prácticas («Practicar sin mi compañero»).
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Estado } from "@/components/academia/personaje2d";
import { companeroActivo, duracionGlobo, elegirDicho } from "@/components/practicas/companero";
import { encuadreEscena, lugaresEscena } from "@/components/practicas/lugares-escena";
import { Actor, ELENCO, maestroDe, puedeEnsenar, useCompanero, type IdActor } from "@/components/academia/actor";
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

type Materia = { id: string; titulo: string; especialidad?: string | null };

/** (18-dic) Quién enseña la lección: el maestro de la materia si ya puede enseñar (tiene su reposo), si no la llama. */
function useElenco(materia?: Materia | null) {
  const [conCompanero] = useState(companeroActivo);
  const companero = useCompanero();
  const maestro = materia ? maestroDe(materia) : null;
  const anfitrion: IdActor = maestro && puedeEnsenar(maestro) ? maestro : "llama";
  return { anfitrion, companero: conCompanero ? companero : null };
}

type Dicho = { texto: string; k: number };

/** El globo de lo que dice (arriba, entre los dos, apuntando al que enseña). */
function Globo({ texto, k, lugar }: Dicho & { lugar: CSSProperties }) {
  const quieto = !!useReducedMotion();
  return (
    <AnimatePresence mode="wait">
      <motion.p
        key={k}
        initial={quieto ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="ac-globo absolute top-2 z-30 origin-bottom-left"
        style={{ ...lugar, ["--cola" as string]: "14px" }}
        aria-live="polite"
        data-testid="guia-globo"
      >
        {texto}
      </motion.p>
    </AnimatePresence>
  );
}

/** La escena de la lección: el que enseña a la izquierda, el compañero a la derecha y la mesa delante. */
function EscenaGuia({
  anfitrion,
  companero,
  estadoA,
  estadoC,
  gestoA,
  gestoC,
  habla,
  alTocar,
  dicho,
  testId,
}: {
  anfitrion: IdActor;
  companero: IdActor | null;
  estadoA: Estado;
  estadoC: Estado;
  gestoA: { estado: Estado; n: number } | null;
  gestoC: { estado: Estado; n: number } | null;
  habla: boolean;
  alTocar?: () => void;
  dicho: Dicho;
  testId: string;
}) {
  const alto = 150;
  const mesa = 25;
  const lA = encuadreEscena(anfitrion, alto, mesa, false, 1);
  const lC = companero ? encuadreEscena(companero, alto, mesa, false, 0.9) : null;
  const lugares = lugaresEscena(anfitrion, lA, companero, lC);
  const nombre = ELENCO[anfitrion].nombre;
  const figuraA = <Actor id={anfitrion} alto={lA.alto} ancho={lA.ancho} encuadre="cuerpo" principal estado={estadoA} reaccion={gestoA} hablando={habla} etiqueta={nombre} />;
  return (
    <div className="ac-escena relative font-ac-ui" style={{ ...lugares.escena, height: alto }} data-testid={testId}>
      <div className="ac-escena-luz pointer-events-none absolute inset-0" aria-hidden />
      <div className="absolute z-10" style={{ ...lugares.anfitrion, top: lA.top }}>
        {alTocar ? (
          <button
            type="button"
            onClick={alTocar}
            className="block rounded-2xl focus-visible:outline-hidden [-webkit-tap-highlight-color:transparent]"
            aria-label={`${nombre}: tócalo y te da un consejo`}
            data-testid="guia-tocar"
          >
            {figuraA}
          </button>
        ) : (
          figuraA
        )}
      </div>
      {companero && lC && (
        <div className="absolute z-10" style={{ ...lugares.companero, top: lC.top }}>
          <Actor id={companero} alto={lC.alto} ancho={lC.ancho} encuadre="cuerpo" espejo estado={estadoC} reaccion={gestoC} etiqueta={`${ELENCO[companero].nombre}, tu compañero de estudio`} />
        </div>
      )}
      <div className="ac-mesa pointer-events-none absolute inset-x-0 bottom-0 z-20" style={{ height: mesa }} aria-hidden />
      <Globo {...dicho} lugar={lugares.globo.anfitrion} />
    </div>
  );
}

/** Arriba de la lección: saluda, lee con el alumno cuando suena la lección y al tocarlo da un consejo. */
export function GuiaLeccion({ activo, lectura, materia }: { activo: boolean; lectura: EstadoLectura; materia?: Materia | null }) {
  const { anfitrion, companero } = useElenco(materia);
  const [dicho, setDicho] = useState<{ texto: string; k: number }>(() => ({ texto: elegirDicho(DICHOS_LECCION.hola, null), k: 0 }));
  const [gesto, setGesto] = useState<{ estado: Estado; n: number } | null>(null);
  const [gestoC, setGestoC] = useState<{ estado: Estado; n: number } | null>(null);
  const [habla, setHabla] = useState(true);
  const ultimo = useRef<{ texto: string; toque: number }>({ texto: dicho.texto, toque: 0 });
  // saluda al aparecer (los dos)
  useEffect(() => {
    if (!activo) return;
    setGesto({ estado: "saluda", n: 1 });
    setGestoC({ estado: "saluda", n: 1 });
  }, [activo]);
  // habla mientras se lee lo que dijo
  useEffect(() => {
    setHabla(true);
    const t = window.setTimeout(() => setHabla(false), duracionGlobo(dicho.texto) - 600);
    return () => window.clearTimeout(t);
  }, [dicho.k, dicho.texto]);
  // lo que dice cambia con la lectura en voz alta
  useEffect(() => {
    if (lectura === "parado") return;
    const texto = elegirDicho(lectura === "leyendo" ? DICHOS_LECCION.leyendo : DICHOS_LECCION.pausa, ultimo.current.texto);
    ultimo.current.texto = texto;
    setDicho((d) => ({ texto, k: d.k + 1 }));
  }, [lectura]);
  if (!activo) return null;
  const tocar = () => {
    const ahora = Date.now();
    if (ahora - ultimo.current.toque < 900) return;
    ultimo.current.toque = ahora;
    const texto = elegirDicho(DICHOS_LECCION.consejos, ultimo.current.texto);
    ultimo.current.texto = texto;
    setDicho((d) => ({ texto, k: d.k + 1 }));
    setGesto((g) => ({ estado: (["asiente", "pulgar", "feliz"] as const)[(g?.n ?? 0) % 3], n: (g?.n ?? 0) + 1 }));
  };
  // (mientras suena la lección los dos leen; en pausa miran atentos)
  const estado: Estado = lectura === "leyendo" ? "lee" : lectura === "pausa" ? "atento" : "reposo";
  return (
    <EscenaGuia anfitrion={anfitrion} companero={companero} estadoA={estado} estadoC={estado} gestoA={gesto} gestoC={gestoC} habla={habla} alTocar={tocar} dicho={dicho} testId="guia-leccion" />
  );
}

/** Junto al alfabeto (la escena de arriba ya no se ve desde ahí): mira lo que se toca, callado. `asomo` cambia cada vez que toca. */
export function GuiaAlfabeto({ materia, asomo }: { materia: Materia; asomo: number }) {
  const { anfitrion } = useElenco(materia);
  const quieto = !!useReducedMotion();
  return <Actor id={anfitrion} alto={80} encuadre="medio" className="shrink-0" reaccion={asomo && !quieto ? { estado: "asoma", n: asomo } : null} etiqueta={ELENCO[anfitrion].nombre} />;
}

/** Al terminar la lección: lo celebran (cuando se ve en la pantalla) antes de «Lo que sigue». */
export function GuiaFinLeccion({ activo, materia }: { activo: boolean; materia?: Materia | null }) {
  const { anfitrion, companero } = useElenco(materia);
  const [texto] = useState(() => elegirDicho(DICHOS_LECCION.fin, null));
  const [fiesta, setFiesta] = useState<{ estado: Estado; n: number } | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = caja.current;
    if (!activo || !el || fiesta) return;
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
  }, [activo, fiesta]);
  if (!activo) return null;
  return (
    <div ref={caja}>
      <EscenaGuia anfitrion={anfitrion} companero={companero} estadoA="atento" estadoC="atento" gestoA={fiesta} gestoC={fiesta} habla={!!fiesta} dicho={{ texto, k: 0 }} testId="guia-fin" />
    </div>
  );
}
