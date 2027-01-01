// El compañero de práctica (12-dic, docs/academia-practicas-comparativa.md; vivo en 2D desde el 17-dic,
// docs/academia-personajes-vivos.md): el personaje de estudio del alumno lo acompaña en cada práctica. Se para en la
// esquina de abajo, sobre la hoja de la respuesta o el botón «Comprobar», y reacciona a lo que pasa:
// - saluda al empezar;
// - con cada actividad nueva la presenta (explica) y después mira atento mientras el alumno responde;
// - al acertar se alegra, asiente o levanta el pulgar; acertar después de fallar lo aplaude;
// - celebra las rachas: a las 3 con su propio gesto si es de fiesta, a las 5 con confeti y a las 10 baila;
// - al fallar corrige con cariño mientras la hoja explica, y si falla otra vez lo anima;
// - si alguien se queda mucho rato, piensa con él y le recuerda que hay una pista;
// - al tocarlo da un consejo de la forma de actividad que no dice la respuesta (cómo encararla, nunca qué contestar).
// Lo que dice sale en un globo corto; con la hoja de la respuesta abierta, baja a su esquina (sin tapar la corrección) y
// lo que dice va dentro de la hoja (`alDecir`). Solo acompaña: no da ni quita nada, porque eso lo decide el servidor. Se
// puede quitar desde la portada de la práctica, y la elección se recuerda en este equipo.
// (17-dic) En el repaso con el tutor (docs/academia-tutor.md) el compañero es el tutor: dice sus propias frases
// (`dichos`), lleva su nombre (`etiqueta`) y cada acierto es una corrección que celebra (`corrige`).
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { Personaje2D, estadoDeGesto, type Estado } from "@/components/academia/personaje2d";
import type { Aspecto } from "@shared/academia-personaje";
import type { Formato, Pieza } from "@shared/practicas";

export type TipoReaccion = "inicio" | "pregunta" | "bien" | "medio" | "mal" | "ultima" | "pista" | "espera" | "toque";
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
  /** La primera vez (en sus primeras prácticas): que sepa que se le puede tocar. */
  tocame: ["Si necesitas un consejo, tócame."],
  /** Al tocarlo con la hoja de la respuesta abierta (ya no hace falta un consejo). */
  toqueHoja: ["¡Aquí estoy contigo!", "¡Vamos por la siguiente!", "Cada actividad te hace más fuerte."],
} as const satisfies Record<string, readonly string[]>;

/** Las frases de quien acompaña: las del compañero, o las del tutor, que puede cambiar las que quiera. */
export type BancoDichos = { [K in keyof typeof DICHOS]: readonly string[] };

/**
 * Los consejos al tocarlo: cómo encarar cada clase de actividad, sin decir nunca qué contestar (no miran la actividad,
 * solo su forma). Frases enteras y sin género, como los dichos.
 */
export const CONSEJOS: Record<Pieza, readonly string[]> = {
  tarjetas: ["Lee la frase entera antes de decidir.", "Piensa en la lección, no en lo que suena bien."],
  completa: ["Lee la frase completa: el resto te orienta.", "Busca la palabra que le da sentido a todo."],
  relaciona: ["Empieza por las parejas más claras.", "Lo que queda al final se une más fácil."],
  clasifica: ["¿Qué tienen en común los de cada grupo?", "Empieza por lo que tengas más claro."],
  ordena: ["Busca primero lo del principio y lo del final.", "Piensa qué tiene que pasar antes de cada cosa."],
  verdad: ["Busca la palabra que cambia el sentido.", "Una sola parte falsa hace falsa toda la frase."],
  error: ["Lee despacio: el error suele ser un detalle.", "Compara cada parte con la lección."],
  situacion: ["¿Qué haría quien vive lo que enseña la lección?", "Descarta primero lo que no ayuda."],
  explica: ["Explícalo con tus palabras, como a un amigo.", "Di primero la idea principal y luego un ejemplo."],
  linea: ["Ubica primero lo más antiguo y lo último.", "Piensa qué tuvo que pasar antes de cada cosa."],
  "mapa-ideas": ["Empieza por la idea central.", "Une cada idea con la que la explica."],
  mapa: ["Recuerda qué pasó en cada lugar.", "Descarta primero los lugares que no van."],
  pasaje: ["Lee el pasaje con la pregunta en mente.", "Está en el texto: búscalo con calma."],
  escenario: ["Imagina la escena antes de responder.", "¿Qué enseña la lección para un momento así?"],
  caso: ["Lee el caso entero antes de responder.", "¿Qué enseña la lección para un momento así?"],
};

/** Algunas formas tienen su propio consejo (cómo se juega bien, sin decir qué contestar). */
export const CONSEJOS_FORMA: Partial<Record<Formato, readonly string[]>> = {
  sopa: ["Recorre la sopa fila por fila.", "Busca primero la letra con que empieza."],
  crucigrama: ["Empieza por las palabras más claras.", "Las letras que pones ayudan con las demás."],
  anagrama: ["Prueba primero con la letra del comienzo.", "Di la palabra en voz baja mientras la armas."],
  arma: ["Busca primero quién hace la acción.", "Lee en voz baja cómo va quedando."],
  escribe: ["Cuida las tildes al escribir.", "Escríbela tal como la dice la lección."],
};

/** Los consejos que tocan para una actividad. */
export const consejosDe = (pieza?: Pieza | null, formato?: Formato | null): readonly string[] =>
  (formato && CONSEJOS_FORMA[formato]) || (pieza && CONSEJOS[pieza]) || DICHOS.toqueHoja;

/** Los gestos propios que son de fiesta: con ellos celebra la primera racha. */
const DE_FIESTA = new Set(["aplaude", "pulgar", "salto", "alaba"]);
/** Cómo se alegra de un acierto más (va cambiando para que no se repita). */
const ALEGRIAS: readonly Estado[] = ["feliz", "asiente", "pulgar", "feliz", "asiente"];

/**
 * El gesto con que reacciona (un estado de un momento del personaje 2D), o null si no hace un gesto: con una actividad
 * nueva o con la espera cambia su estado de fondo (lo pone `fondoDe`). `antes` es cómo salió la respuesta anterior.
 */
export function estadoDe(r: Reaccion, antes: TipoReaccion | null = null, propio?: string | null): Estado | null {
  switch (r.tipo) {
    case "inicio":
      return "saluda";
    case "bien": {
      const s = r.seguidas ?? 1;
      if (s >= 10 && s % 5 === 0) return "baila";
      if (s === 5) return "celebra";
      if (s === 3) return propio && DE_FIESTA.has(propio) ? estadoDeGesto(propio) : "aplaude";
      if (antes === "mal" || antes === "medio") return "aplaude";
      return ALEGRIAS[r.n % ALEGRIAS.length];
    }
    case "medio":
      return "anima";
    case "mal":
      return antes === "mal" ? "anima" : "corrige";
    case "ultima":
      return "anima";
    case "pista":
      return "asiente";
    case "toque":
      return (["saluda", "pulgar", "feliz", "asiente"] as const)[r.n % 4];
    case "pregunta":
    case "espera":
      return null;
  }
}

/** Su estado de fondo después de la reacción (al que vuelve cada gesto): presenta la actividad, piensa o mira atento. */
export function fondoDe(r: Reaccion, habla: boolean): Estado {
  if (r.tipo === "pregunta") return "explica";
  if (r.tipo === "espera" || r.tipo === "pista") return "reflexiona";
  return habla ? "conversa" : "atento";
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
    case "pregunta":
    case "toque":
      // (la actividad nueva no habla; el toque lo arma el compañero, que sabe qué actividad hay)
      return null;
  }
}

/** Una frase de la lista, distinta de la última que dijo (si hay de dónde elegir). */
export function elegirDicho(lista: readonly string[], ultimo: string | null, azar = Math.random): string {
  const opciones = lista.length > 1 ? lista.filter((t) => t !== ultimo) : lista;
  return opciones[Math.min(opciones.length - 1, Math.floor(azar() * opciones.length))];
}

/** Cuánto se queda el globo: lo que se tarda en leerlo, con un mínimo. */
export const duracionGlobo = (texto: string) => 2300 + texto.length * 45;

/** Cuándo se asomó y cuándo se puede volver a asomar, en la actividad `clave`. */
export type Freno = { clave: unknown; veces: number; hasta: number };

/**
 * (31-dic) El freno de asomarse al tocar una ficha, una letra o una palabra, para no marear: la primera vez, enseguida; después
 * espera cada vez más (3, 6, 12 y 20 segundos). Con otra actividad empieza de nuevo. Da null si todavía no toca.
 */
export function frenoAlTocar(f: Freno, clave: unknown, ahora: number): Freno | null {
  if (f.clave !== clave) return { clave, veces: 1, hasta: ahora + 3000 };
  if (ahora < f.hasta) return null;
  return { clave, veces: f.veces + 1, hasta: ahora + Math.min(20_000, 3000 * 2 ** f.veces) };
}

/** Cuenta las veces que se asoma, y la función que se llama en cada toque (no sabe si lo que se tocó está bien o mal). */
export function useAsomarse(clave: unknown = "") {
  const [veces, setVeces] = useState(0);
  const freno = useRef<Freno>({ clave: null, veces: 0, hasta: 0 });
  const alTocar = () => {
    const f = frenoAlTocar(freno.current, clave, Date.now());
    if (!f) return;
    freno.current = f;
    setVeces((x) => x + 1);
  };
  return [veces, alTocar] as const;
}

const CLAVE_TOCAME = "practicas:companero-tocame";

/** Le avisa que se le puede tocar en sus primeras 3 prácticas (en este equipo). */
function avisarToque(): boolean {
  try {
    const n = Number(localStorage.getItem(CLAVE_TOCAME) ?? 0) || 0;
    if (n >= 3) return false;
    localStorage.setItem(CLAVE_TOCAME, String(n + 1));
    return true;
  } catch {
    return false;
  }
}

export function Companero({
  aspecto,
  reaccion,
  alto = 112,
  abajo = false,
  alDecir,
  pieza = null,
  formato = null,
  tocable = true,
  dichos,
  etiqueta = "Tu compañero de práctica",
  etiquetaToque = "Tu compañero de práctica: tócalo y te da un consejo",
  corrige = false,
}: {
  aspecto: Aspecto;
  reaccion: Reaccion | null;
  alto?: number;
  /** La hoja de la respuesta está abierta: se achica y baja a su esquina, y no saca el globo. */
  abajo?: boolean;
  /** Lo que acaba de decir (o null si reaccionó sin hablar), para mostrarlo dentro de la hoja. */
  alDecir?: (texto: string | null) => void;
  /** La actividad de ahora (para el consejo al tocarlo). */
  pieza?: Pieza | null;
  formato?: Formato | null;
  /** Se le puede tocar (en los juegos de toda la pantalla no, para no estorbar). */
  tocable?: boolean;
  /** (17-dic) Otras frases (las del tutor); las que no traiga son las del compañero. */
  dichos?: Partial<BancoDichos>;
  /** Cómo se llama para el lector de pantalla (el tutor: «Bernabé, tu tutor»), y lo que dice su botón (frase entera). */
  etiqueta?: string;
  etiquetaToque?: string;
  /** Con el tutor todo lo que se responde se había fallado antes: cada acierto es una corrección y se celebra así. */
  corrige?: boolean;
}) {
  const banco: BancoDichos = dichos ? { ...DICHOS, ...dichos } : DICHOS;
  const quieto = !!useReducedMotion();
  const [gesto, setGesto] = useState<{ estado: Estado; n: number } | null>(null);
  const [fondo, setFondo] = useState<Estado>("reposo");
  const [globo, setGlobo] = useState<{ texto: string; k: number } | null>(null);
  const [caja, animar] = useAnimate<HTMLDivElement>();
  /** Cómo salió la respuesta anterior, lo último que dijo, los toques y si ya avisó que se le puede tocar. */
  const memoria = useRef<{ respuesta: TipoReaccion | null; dicho: string | null; toques: number; ultimoToque: number; aviso: boolean | null }>({
    respuesta: null,
    dicho: null,
    toques: 0,
    ultimoToque: 0,
    aviso: null,
  });
  const vuelta = useRef<number | undefined>(undefined);

  /** Dice algo (en el globo o dentro de la hoja) y lo acompaña con su cara: habla mientras se lee y después mira atento. */
  const decir = (texto: string | null, k: number, despues: Estado) => {
    const m = memoria.current;
    if (texto) m.dicho = texto;
    setGlobo(texto && !abajo ? { texto, k } : null);
    alDecir?.(texto);
    window.clearTimeout(vuelta.current);
    if (texto) {
      setFondo(despues === "atento" ? "conversa" : despues);
      vuelta.current = window.setTimeout(() => setFondo("atento"), duracionGlobo(texto));
    } else setFondo(despues);
  };

  useEffect(() => () => window.clearTimeout(vuelta.current), []);

  useEffect(() => {
    if (!reaccion) return;
    const m = memoria.current;
    const antes = corrige && reaccion.tipo === "bien" ? "mal" : m.respuesta;
    const g = estadoDe(reaccion, antes, aspecto.gesto);
    if (g && !quieto) setGesto({ estado: g, n: reaccion.n });
    const lista = dichosDe(reaccion, antes, banco);
    let texto = lista ? elegirDicho(lista, m.dicho) : null;
    // (en la primera actividad de sus primeras prácticas avisa que se le puede tocar)
    if (reaccion.tipo === "pregunta" && tocable && m.aviso === null) {
      m.aviso = avisarToque();
      if (m.aviso) texto = m.dicho = banco.tocame[0];
    }
    if (reaccion.tipo === "pregunta") {
      // presenta la actividad un momento y después mira atento cómo responde
      setGlobo(texto ? { texto, k: reaccion.n } : null);
      alDecir?.(null);
      setFondo("explica");
      window.clearTimeout(vuelta.current);
      vuelta.current = window.setTimeout(() => setFondo("atento"), texto ? duracionGlobo(texto) : 1800);
    } else if (reaccion.tipo === "pista" || reaccion.tipo === "espera") {
      // piensa junto con él (con la pista, o con la pregunta) y después vuelve a mirar atento
      decir(texto, reaccion.n, "reflexiona");
      window.clearTimeout(vuelta.current);
      vuelta.current = window.setTimeout(() => setFondo("atento"), texto ? duracionGlobo(texto) + 1500 : 4000);
    } else decir(texto, reaccion.n, fondoDe(reaccion, !!texto));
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

  /** Al tocarlo: un consejo de esta forma de actividad (con la hoja abierta, un ánimo), con un gesto. */
  const tocar = () => {
    const m = memoria.current;
    const ahora = Date.now();
    if (ahora - m.ultimoToque < 900) return;
    m.ultimoToque = ahora;
    m.toques += 1;
    const r: Reaccion = { tipo: "toque", n: 1000 + m.toques };
    const g = estadoDe(r);
    if (g && !quieto) setGesto({ estado: g, n: r.n });
    const lista = abajo ? banco.toqueHoja : consejosDe(pieza, formato);
    decir(elegirDicho(lista, m.dicho), r.n, "atento");
  };

  return (
    <motion.div
      layout="position"
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="pointer-events-none absolute bottom-0 right-1 z-20 flex items-end"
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
            aria-live="polite"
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
          {tocable ? (
            <button
              type="button"
              onClick={tocar}
              className="pointer-events-auto block rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500 [-webkit-tap-highlight-color:transparent]"
              aria-label={etiquetaToque}
              data-testid="companero-tocar"
            >
              <Personaje2D aspecto={aspecto} alto={alto} vivo acompana sinFondo estado={fondo} reaccion={gesto} etiqueta={etiqueta} />
            </button>
          ) : (
            <Personaje2D aspecto={aspecto} alto={alto} vivo acompana sinFondo estado={fondo} reaccion={gesto} etiqueta={etiqueta} />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
