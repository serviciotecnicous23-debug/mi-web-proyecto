// El compañero de práctica (12-dic, docs/academia-practicas-comparativa.md): el personaje de estudio del alumno lo
// acompaña en cada práctica. Se para en la esquina de abajo, sobre la hoja de la respuesta o el botón «Comprobar», y
// reacciona a lo que pasa:
// - saluda al empezar;
// - asiente al acertar;
// - celebra las rachas: a las 3 con su propio gesto si es de fiesta, a las 5 salta y a las 10 baila;
// - explica con calma al fallar y anima antes de la última;
// - si alguien se queda mucho rato en una actividad, le recuerda que hay una pista.
// Lo que dice sale en un globo corto; con la hoja de la respuesta abierta, baja a su esquina (sin tapar la corrección) y
// lo que dice va dentro de la hoja (`alDecir`). Solo acompaña: no da ni quita nada, porque eso lo decide el servidor. Como en
// Duolingo, la figura pasa de su reposo a la reacción que pide la respuesta. Se puede quitar desde la portada de la
// práctica, y la elección se recuerda en este equipo.
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { Personaje3D } from "@/components/academia/personaje3d";
import type { Aspecto } from "@shared/academia-personaje";

export type TipoReaccion = "inicio" | "bien" | "medio" | "mal" | "ultima" | "pista" | "espera";
export type Reaccion = {
  tipo: TipoReaccion;
  /** Cambia en cada reacción, aunque se repita el tipo. */
  n: number;
  /** Los aciertos seguidos (en «bien»). */
  seguidas?: number;
  /** En «espera»: si todavía puede pedir la pista. */
  conPista?: boolean;
};

const CLAVE = "practicas:companero";

export function companeroActivo(): boolean {
  try {
    return localStorage.getItem(CLAVE) !== "no";
  } catch {
    return true;
  }
}

export function cambiarCompanero(activo: boolean) {
  try {
    localStorage.setItem(CLAVE, activo ? "si" : "no");
  } catch {
    // sin almacenamiento: queda como estaba
  }
}

/** Lo que dice: frases enteras (así se traducen) y sin adjetivos con género, para que valgan para todos. */
export const DICHOS = {
  inicio: ["¡Vamos juntos!", "¡A practicar!", "Tú puedes con esta práctica.", "Lee con calma y adelante."],
  recupera: ["¡Eso es! Ya lo tienes.", "¡Bien! Así se aprende."],
  racha3: ["¡Sigue así!", "¡Vas muy bien!"],
  racha5: ["¡Estás en racha!", "¡Nada te detiene!"],
  racha10: ["¡Qué racha! Sigue con todo.", "¡Increíble! No te detengas."],
  medio: ["¡Casi! Te faltó poco.", "Vas cerca: mira lo que faltó."],
  mal: ["Con calma: así se aprende.", "Mira por qué: la próxima es tuya.", "No pasa nada: lee la explicación.", "Equivocarse también enseña."],
  mal2: ["Respira y vuelve a leer con calma.", "Paso a paso: tú puedes.", "Relee esa parte de la lección si hace falta."],
  ultima: ["¡Ya casi llegas!", "¡Cierra con todo!"],
  pista: ["Buena idea: la pista te guía.", "Lee la pista con calma."],
  espera: ["Tómate tu tiempo.", "Sin prisa: lee otra vez la pregunta."],
  esperaPista: ["Si te atoras, arriba tienes una pista.", "Sin prisa. Si hace falta, pide la pista."],
} as const satisfies Record<string, readonly string[]>;

/** Un banco de frases con las mismas ocasiones que `DICHOS` (el tutor trae el suyo: `DICHOS_TUTOR`). */
export type BancoDichos = Record<keyof typeof DICHOS, readonly string[]>;

/** Los gestos propios que son de fiesta: con ellos celebra la primera racha. */
const DE_FIESTA = new Set(["aplaude", "pulgar", "salto", "alaba"]);

/** El gesto con que reacciona (uno de `PLAN_GESTO`). */
export function gestoDe(r: Reaccion, propio?: string | null): string {
  if (r.tipo === "inicio") return "saluda";
  if (r.tipo === "bien") {
    const s = r.seguidas ?? 1;
    if (s >= 10 && s % 5 === 0) return "baila";
    if (s === 5) return "celebrar";
    if (s === 3) return propio && DE_FIESTA.has(propio) ? propio : "celebrar";
    return "asiente";
  }
  if (r.tipo === "ultima") return "asiente";
  return "explica";
}

/**
 * Las frases que tocan, o null si reacciona sin hablar: un acierto más se celebra solo con el gesto. `antes` es cómo
 * salió la respuesta anterior (acertar después de fallar se celebra; fallar dos veces seguidas pide calma).
 */
export function dichosDe(r: Reaccion, antes: TipoReaccion | null, banco: BancoDichos = DICHOS): readonly string[] | null {
  switch (r.tipo) {
    case "inicio":
      return banco.inicio;
    case "bien": {
      const s = r.seguidas ?? 1;
      if (s >= 10 && s % 5 === 0) return banco.racha10;
      if (s === 5) return banco.racha5;
      if (s === 3) return banco.racha3;
      return antes === "mal" || antes === "medio" ? banco.recupera : null;
    }
    case "medio":
      return banco.medio;
    case "mal":
      return antes === "mal" ? banco.mal2 : banco.mal;
    case "ultima":
      return banco.ultima;
    case "pista":
      return banco.pista;
    case "espera":
      return r.conPista ? banco.esperaPista : banco.espera;
  }
}

/** Una frase de la lista, distinta de la última que dijo (si hay de dónde elegir). */
export function elegirDicho(lista: readonly string[], ultimo: string | null, azar = Math.random): string {
  const opciones = lista.length > 1 ? lista.filter((t) => t !== ultimo) : lista;
  return opciones[Math.min(opciones.length - 1, Math.floor(azar() * opciones.length))];
}

/** Cuánto se queda el globo: lo que se tarda en leerlo, con un mínimo. */
export const duracionGlobo = (texto: string) => 2300 + texto.length * 45;

export function Companero({
  aspecto,
  reaccion,
  alto = 112,
  abajo = false,
  alDecir,
  dichos = DICHOS,
  etiqueta = "Tu compañero de práctica",
  corrige = false,
}: {
  aspecto: Aspecto;
  reaccion: Reaccion | null;
  alto?: number;
  /** La hoja de la respuesta está abierta: se achica y baja a su esquina, y no saca el globo. */
  abajo?: boolean;
  /** Lo que acaba de decir (o null si reaccionó sin hablar), para mostrarlo dentro de la hoja. */
  alDecir?: (texto: string | null) => void;
  /** (el tutor, 17-dic) Sus frases, si no son las del compañero. */
  dichos?: BancoDichos;
  /** Cómo lo nombra el lector de pantalla. */
  etiqueta?: string;
  /** (el tutor) Todo lo que se juega ya se había fallado: cada acierto es corregirlo, y se celebra. */
  corrige?: boolean;
}) {
  const quieto = !!useReducedMotion();
  const [gesto, setGesto] = useState<{ id: string; n: number } | null>(null);
  const [globo, setGlobo] = useState<{ texto: string; k: number } | null>(null);
  const [caja, animar] = useAnimate<HTMLDivElement>();
  /** Cómo salió la respuesta anterior y lo último que dijo. */
  const memoria = useRef<{ respuesta: TipoReaccion | null; dicho: string | null }>({ respuesta: null, dicho: null });

  useEffect(() => {
    if (!reaccion) return;
    const m = memoria.current;
    if (!quieto) setGesto({ id: gestoDe(reaccion, aspecto.gesto), n: reaccion.n });
    const lista = dichosDe(reaccion, corrige && reaccion.tipo === "bien" ? "mal" : m.respuesta, dichos);
    if (lista) {
      const texto = elegirDicho(lista, m.dicho);
      m.dicho = texto;
      // (con la hoja de la respuesta abierta lo dice dentro de la hoja; así el globo no reaparece al cerrarla)
      setGlobo(abajo ? null : { texto, k: reaccion.n });
    } else setGlobo(null);
    alDecir?.(lista ? m.dicho : null);
    if (reaccion.tipo === "bien" || reaccion.tipo === "medio" || reaccion.tipo === "mal") m.respuesta = reaccion.tipo;
    // (el saltito o el ladeo también se ven con el retrato, cuando el teléfono no puede con la figura viva)
    const el = caja.current;
    if (quieto || !el) return;
    const s = reaccion.seguidas ?? 1;
    if (reaccion.tipo === "bien") void animar(el, { y: [0, s >= 3 ? -16 : -8, 0] }, { duration: s >= 3 ? 0.55 : 0.4, ease: "easeOut" });
    else if (reaccion.tipo === "mal" || reaccion.tipo === "medio") void animar(el, { rotate: [0, -4, 3, 0] }, { duration: 0.55 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reaccion?.n]);

  // el globo se va solo
  useEffect(() => {
    if (!globo) return;
    const t = window.setTimeout(() => setGlobo((g) => (g?.k === globo.k ? null : g)), duracionGlobo(globo.texto));
    return () => window.clearTimeout(t);
  }, [globo]);

  return (
    <motion.div
      layout="position"
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="pointer-events-none absolute bottom-0 right-1 z-20 flex items-end"
      aria-hidden
      data-testid="companero"
    >
      <AnimatePresence>
        {globo && !abajo && (
          <motion.p
            key={globo.k}
            initial={quieto ? { opacity: 0 } : { opacity: 0, scale: 0.6, x: 14, y: 8 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
            className="relative mb-[58px] -mr-1 max-w-[min(210px,56vw)] origin-bottom-right rounded-2xl rounded-br-sm bg-white px-3 py-2 text-[14px] font-bold leading-snug text-zinc-900 shadow-lg shadow-black/30 ring-1 ring-black/10"
            data-testid="companero-globo"
          >
            {globo.texto}
          </motion.p>
        )}
      </AnimatePresence>
      <motion.div
        initial={quieto ? false : { opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: abajo ? 50 : 0, scale: abajo ? 0.8 : 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        style={{ originX: 1, originY: 1 }}
        className="shrink-0"
      >
        {/* (el piso de luz se desvanece abajo en vez de cortarse en el borde de la figura) */}
        <div ref={caja} className="origin-bottom [mask-image:linear-gradient(to_bottom,black_86%,transparent)]">
          <Personaje3D aspecto={aspecto} alto={alto} vivo acompana sinFondo gesto={gesto} etiqueta={etiqueta} />
        </div>
      </motion.div>
    </motion.div>
  );
}
