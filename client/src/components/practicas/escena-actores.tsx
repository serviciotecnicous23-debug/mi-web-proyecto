// La escena de la práctica (18-dic, docs/academia-diseno.md y docs/academia-personajes-ilustrados.md): arriba de la
// actividad, en una tarjeta como un rincón de la biblioteca, la llama (o el maestro, o Bernabé en el repaso con el tutor)
// presenta cada actividad y enseña cuando algo sale mal, y el compañero que eligió el alumno (un animal) celebra y anima.
// Los dos reaccionan a lo mismo que antes reaccionaba el compañero (./companero: `estadoDe`, `dichosDe`…):
// - al empezar saludan; con cada actividad nueva la anfitriona la presenta y el compañero mira atento;
// - al acertar el compañero se alegra (y en las rachas celebra o baila) y la anfitriona asiente o celebra con él;
// - al fallar la anfitriona corrige con cariño y el compañero anima; si alguien se queda mucho rato, piensan con él;
// - al tocar a cualquiera de los dos da un consejo de esa forma de actividad, sin decir nunca qué contestar.
// Lo que dicen sale en un globo que apunta a quien habla (y le mueve la boca). Solo acompaña: no da ni quita nada.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Estado } from "@/components/academia/personaje2d";
import { Actor, ELENCO, FotoActor, IDS_ANIMALES, tieneDibujo, type IdActor, type IdAnimal } from "@/components/academia/actor";
import type { Formato, Pieza } from "@shared/practicas";
import { DICHOS, consejosDe, dichosDe, duracionGlobo, elegirDicho, estadoDe, type BancoDichos, type Reaccion, type TipoReaccion } from "./companero";

export type Lado = "anfitrion" | "companero";
type Gesto = { estado: Estado; n: number } | null;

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

/** Lo que mide la escena de una práctica: en la portada, la alta y la baja (`acomodar`, en reproductor.tsx, elige entre estas dos). */
export const ALTO_ESCENA = { portada: 196, alta: 156, baja: 92 };

/** Qué parte de cada figura se ve sobre la mesa (la llama es casi toda cabeza; los animales, de la cabeza a la cadera). */
const PARTE_VISIBLE: Partial<Record<IdActor, number>> = { llama: 0.8, paloma: 0.76, abeja: 0.78, pez: 0.8 };

/**
 * Dónde va cada personaje en la escena: la cabeza arriba (la anfitriona un poco más alta) y el cuerpo hasta la mesa, que
 * tapa lo de abajo (lo que queda debajo del borde no se ve). Devuelve el alto y el ancho de su cuadro y su arriba.
 */
export function encuadreEscena(id: IdActor, alto: number, mesa: number, grande: boolean, escala: number) {
  const ficha = ELENCO[id];
  const cabeza = alto * (escala < 1 ? 0.13 : 0.06);
  const visible = (alto - mesa - cabeza) * (escala < 1 ? 1 : 1);
  if (ficha.corte === "medio") {
    // (los maestros y Bernabé ya están dibujados de la cintura para arriba)
    const hChar = (visible / (grande ? 0.95 : 0.86)) * escala;
    const caja = hChar / 0.95;
    return { alto: Math.round(caja), ancho: Math.round(hChar * 0.95), top: Math.round(cabeza - (1.02 - 0.95) * caja) };
  }
  const parte = Math.min(0.95, (PARTE_VISIBLE[id] ?? 0.7) + (grande ? 0.12 : 0));
  const hChar = (visible / parte) * escala;
  const caja = hChar / 0.84;
  return { alto: Math.round(caja), ancho: Math.round(hChar * 0.86), top: Math.round(cabeza - (0.975 - 0.84) * caja) };
}

/** Quién dice la frase de cada reacción: el compañero anima y celebra; la anfitriona presenta y enseña. */
export function quienDice(r: Reaccion): Lado {
  switch (r.tipo) {
    case "inicio":
    case "bien":
    case "ultima":
      return "companero";
    default:
      return "anfitrion";
  }
}

/** El gesto de la anfitriona (o null si se queda en su estado de fondo). */
export function gestoAnfitrion(r: Reaccion, antes: TipoReaccion | null): Estado | null {
  switch (r.tipo) {
    case "inicio":
      return "saluda";
    case "bien": {
      const s = r.seguidas ?? 1;
      if (s >= 5) return "celebra";
      if (s === 3 || antes === "mal" || antes === "medio") return "aplaude";
      return (["asiente", "feliz", "asiente", "pulgar"] as const)[r.n % 4];
    }
    case "medio":
      return "anima";
    case "mal":
      return antes === "mal" ? "anima" : "corrige";
    case "ultima":
      return "anima";
    case "pista":
      return "asiente";
    default:
      return null;
  }
}

/** El gesto del compañero: el de siempre (`estadoDe`), pero al fallar anima en vez de corregir (eso es de la anfitriona). */
export function gestoCompanero(r: Reaccion, antes: TipoReaccion | null): Estado | null {
  if (r.tipo === "mal") return "anima";
  if (r.tipo === "medio") return "anima";
  return estadoDe(r, antes, null);
}

export function EscenaPractica({
  anfitrion = "llama",
  companero,
  reaccion,
  pieza = null,
  formato = null,
  tocable = true,
  compacta = false,
  dichos,
  todoLoDice,
  corrige = false,
  nombreAnfitrion,
  grande = false,
  dibujarAnfitrion,
}: {
  anfitrion?: IdActor;
  /** El compañero que eligió el alumno (null: practica solo con la anfitriona). */
  companero: IdActor | null;
  reaccion: Reaccion | null;
  /** La actividad de ahora (para el consejo al tocarlos). */
  pieza?: Pieza | null;
  formato?: Formato | null;
  /** Se les puede tocar (en los juegos de toda la pantalla no, para no estorbar). */
  tocable?: boolean;
  /** Más baja, para los juegos que necesitan la pantalla (la sopa, el crucigrama, el laberinto…). */
  compacta?: boolean;
  /** (17-dic) Otras frases (las del tutor); las que no traiga son las de siempre. */
  dichos?: Partial<BancoDichos>;
  /** En el repaso con el tutor él lo dice todo. */
  todoLoDice?: Lado;
  /** Con el tutor todo lo que se responde se había fallado antes: cada acierto es una corrección y se celebra así. */
  corrige?: boolean;
  /** Cómo se llama la anfitriona para el lector de pantalla («Bernabé, tu tutor»). */
  nombreAnfitrion?: string;
  /** Más alta (en la portada, donde saludan). */
  grande?: boolean;
  /** Otra figura para la anfitriona (el tutor que todavía no tiene su dibujo, o el personaje del alumno como tutor). */
  dibujarAnfitrion?: (p: { alto: number; estado: Estado; reaccion: Gesto }) => ReactNode;
}) {
  const banco: BancoDichos = dichos ? { ...DICHOS, ...dichos } : DICHOS;
  const quieto = !!useReducedMotion();
  const [fondoA, setFondoA] = useState<Estado>("reposo");
  const [fondoC, setFondoC] = useState<Estado>("reposo");
  const [gestoA, setGestoA] = useState<Gesto>(null);
  const [gestoC, setGestoC] = useState<Gesto>(null);
  const [globo, setGlobo] = useState<{ texto: string; k: number; lado: Lado } | null>(null);
  /** Cómo salió la respuesta anterior, lo último que se dijo, los toques y si ya avisó que se les puede tocar. */
  const memoria = useRef<{ respuesta: TipoReaccion | null; dicho: string | null; toques: number; ultimoToque: number; aviso: boolean | null }>({
    respuesta: null,
    dicho: null,
    toques: 0,
    ultimoToque: 0,
    aviso: null,
  });
  const vuelta = useRef<number | undefined>(undefined);
  const caja = useRef<HTMLDivElement>(null);
  const conCompanero = !!companero;

  /** Dice algo en el globo (del lado que toca) y después los dos vuelven a mirar atentos. */
  const decir = (texto: string | null, k: number, lado: Lado, despuesA: Estado, despuesC: Estado) => {
    const m = memoria.current;
    if (texto) m.dicho = texto;
    const quien: Lado = lado === "companero" && !conCompanero ? "anfitrion" : lado;
    setGlobo(texto ? { texto, k, lado: quien } : null);
    setFondoA(texto && quien === "anfitrion" && despuesA === "atento" ? "conversa" : despuesA);
    setFondoC(texto && quien === "companero" && despuesC === "atento" ? "conversa" : despuesC);
    window.clearTimeout(vuelta.current);
    vuelta.current = window.setTimeout(
      () => {
        setFondoA("atento");
        setFondoC("atento");
      },
      texto ? duracionGlobo(texto) : despuesA === "explica" ? 1800 : 4000,
    );
  };

  useEffect(() => () => window.clearTimeout(vuelta.current), []);

  useEffect(() => {
    if (!reaccion) return;
    const m = memoria.current;
    const antes = corrige && reaccion.tipo === "bien" ? "mal" : m.respuesta;
    // (si el juego usa toda la pantalla y la escena no se ve, el gesto no se pide: saldría tarde, sobre la pregunta siguiente)
    if (!quieto && caja.current?.offsetParent) {
      const gA = gestoAnfitrion(reaccion, antes);
      const gC = gestoCompanero(reaccion, antes);
      if (gA) setGestoA({ estado: gA, n: reaccion.n });
      if (gC) setGestoC({ estado: gC, n: reaccion.n });
    }
    const lista = dichosDe(reaccion, antes, banco);
    let texto = lista ? elegirDicho(lista, m.dicho) : null;
    let lado: Lado = todoLoDice ?? quienDice(reaccion);
    // (en la primera actividad de sus primeras prácticas el compañero avisa que se le puede tocar; si ese juego usa toda la
    // pantalla y la escena no se ve, lo deja para la siguiente)
    if (reaccion.tipo === "pregunta" && tocable && m.aviso === null && caja.current?.offsetParent) {
      m.aviso = avisarToque();
      if (m.aviso) {
        texto = banco.tocame[0];
        lado = todoLoDice ?? "companero";
      }
    }
    if (reaccion.tipo === "pregunta") decir(texto, reaccion.n, lado, "explica", "atento");
    else if (reaccion.tipo === "pista" || reaccion.tipo === "espera") decir(texto, reaccion.n, lado, "reflexiona", "reflexiona");
    else decir(texto, reaccion.n, lado, "atento", "atento");
    if (reaccion.tipo === "bien" || reaccion.tipo === "medio" || reaccion.tipo === "mal") m.respuesta = reaccion.tipo;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reaccion?.n]);

  // el globo se va solo
  useEffect(() => {
    if (!globo) return;
    const t = window.setTimeout(() => setGlobo((g) => (g?.k === globo.k ? null : g)), duracionGlobo(globo.texto));
    return () => window.clearTimeout(t);
  }, [globo]);

  /** Al tocar a uno: un consejo de esta forma de actividad, con un gesto. */
  const tocar = (lado: Lado) => {
    const m = memoria.current;
    const ahora = Date.now();
    if (ahora - m.ultimoToque < 900) return;
    m.ultimoToque = ahora;
    m.toques += 1;
    const r: Reaccion = { tipo: "toque", n: 1000 + m.toques };
    const g = estadoDe(r);
    if (g && !quieto) (lado === "anfitrion" ? setGestoA : setGestoC)({ estado: g, n: r.n });
    decir(elegirDicho(consejosDe(pieza, formato), m.dicho), r.n, lado, "atento", "atento");
  };

  const alto = grande ? ALTO_ESCENA.portada : compacta ? ALTO_ESCENA.baja : ALTO_ESCENA.alta;
  const mesa = Math.round(alto * (compacta ? 0.15 : 0.17));
  const lugarA = encuadreEscena(anfitrion, alto, mesa, grande, 1);
  const lugarC = companero ? encuadreEscena(companero, alto, mesa, grande, 0.9) : null;
  const nombreA = nombreAnfitrion ?? ELENCO[anfitrion].nombre;
  const nombreC = companero ? `${ELENCO[companero].nombre}, tu compañero de práctica` : "";
  const figura = (lado: Lado) => {
    const id = lado === "anfitrion" ? anfitrion : companero!;
    const l = (lado === "anfitrion" ? lugarA : lugarC)!;
    const actor =
      lado === "anfitrion" && dibujarAnfitrion ? (
        <div style={{ width: l.ancho, height: alto - mesa - l.top + mesa * 0.5 }} className="flex items-end justify-center overflow-hidden">
          {dibujarAnfitrion({ alto: Math.round((alto - mesa) * 0.95), estado: fondoA, reaccion: gestoA })}
        </div>
      ) : (
      <Actor
        id={id}
        alto={l.alto}
        ancho={l.ancho}
        encuadre="cuerpo"
        principal={lado === "anfitrion"}
        espejo={lado === "companero"}
        estado={lado === "anfitrion" ? fondoA : fondoC}
        reaccion={lado === "anfitrion" ? gestoA : gestoC}
        hablando={globo?.lado === lado}
        etiqueta={lado === "anfitrion" ? nombreA : nombreC}
      />
      );
    return tocable ? (
      <button
        type="button"
        onClick={() => tocar(lado)}
        className="pointer-events-auto block rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ac-foco [-webkit-tap-highlight-color:transparent]"
        aria-label={`${lado === "anfitrion" ? nombreA : nombreC}: tócalo y te da un consejo`}
        data-testid={lado === "anfitrion" ? "anfitrion-tocar" : "companero-tocar"}
      >
        {actor}
      </button>
    ) : (
      actor
    );
  };

  return (
    <motion.div
      ref={caja}
      className="ac-escena relative w-full shrink-0"
      initial={false}
      animate={{ height: alto }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      data-testid="escena-practica"
      data-compacta={compacta ? "si" : "no"}
    >
      <div className="ac-escena-luz pointer-events-none absolute inset-0" aria-hidden />
      <motion.div
        className="absolute left-[3%] z-10"
        style={{ top: dibujarAnfitrion ? undefined : lugarA.top, bottom: dibujarAnfitrion ? mesa * 0.5 : undefined }}
        initial={quieto ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        data-testid="anfitrion"
      >
        {figura("anfitrion")}
      </motion.div>
      {companero && (
        <motion.div
          className="absolute right-[3%] z-10"
          style={{ top: lugarC!.top }}
          initial={quieto ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.12 }}
          data-testid="companero"
        >
          {figura("companero")}
        </motion.div>
      )}
      <div className="ac-mesa pointer-events-none absolute inset-x-0 bottom-0 z-20" style={{ height: mesa }} aria-hidden />
      <AnimatePresence>
        {globo && (
          <motion.p
            key={globo.k}
            initial={quieto ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`ac-globo absolute top-2 z-30 ${compacta ? "!py-1.5 !text-[13px] !leading-[18px]" : ""} ${
              globo.lado === "anfitrion" ? "left-[30%] origin-bottom-left" : companero ? "right-[30%] origin-bottom-right" : "left-[30%] origin-bottom-left"
            }`}
            style={{ maxWidth: companero ? "41%" : "62%", ["--cola" as string]: globo.lado === "anfitrion" ? "14px" : "calc(100% - 26px)" }}
            aria-live="polite"
            data-testid="companero-globo"
            data-lado={globo.lado}
          >
            {globo.texto}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/**
 * Con quién practica: los animales que ya tienen su dibujo (los demás llegan después) o «Sin compañero». La elección se
 * guarda en este equipo y vale para todas las prácticas y lecciones.
 */
export function ElegirCompanero({ elegido, alElegir, className = "" }: { elegido: IdAnimal | null; alElegir: (id: IdAnimal | null) => void; className?: string }) {
  const listos = IDS_ANIMALES.filter((a) => tieneDibujo(a));
  if (listos.length === 0) return null;
  return (
    <div className={className} data-testid="elegir-companero">
      <p className="ac-etiqueta uppercase text-ac-tenue">Tu compañero de práctica</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Tu compañero de práctica">
        {listos.map((a) => (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={elegido === a}
            onClick={() => alElegir(a)}
            className={`flex flex-col items-center gap-1 rounded-2xl border-[1.5px] px-2 pt-1.5 pb-1 transition-colors [-webkit-tap-highlight-color:transparent] ${
              elegido === a ? "border-ac-pri bg-ac-pri-suave shadow-[0_3px_0_var(--ac-pri)]" : "border-ac-borde bg-ac-sup shadow-[0_3px_0_var(--ac-borde)] hover:border-ac-borde-f"
            }`}
            data-testid={`companero-${a}`}
          >
            <FotoActor id={a} tam={44} />
            <span className="text-[12px] font-bold leading-none text-ac-texto">{ELENCO[a].nombre}</span>
          </button>
        ))}
        <button
          type="button"
          role="radio"
          aria-checked={elegido === null}
          onClick={() => alElegir(null)}
          className={`flex min-w-[64px] flex-col items-center justify-center gap-1 rounded-2xl border-[1.5px] px-2 pt-1.5 pb-1 text-ac-texto-2 [-webkit-tap-highlight-color:transparent] ${
            elegido === null ? "border-ac-pri bg-ac-pri-suave shadow-[0_3px_0_var(--ac-pri)]" : "border-ac-borde bg-ac-sup shadow-[0_3px_0_var(--ac-borde)] hover:border-ac-borde-f"
          }`}
          data-testid="companero-ninguno"
        >
          <span className="grid h-11 w-11 place-items-center rounded-full bg-ac-sup-2 text-[18px] font-black" aria-hidden>
            –
          </span>
          <span className="text-[12px] font-bold leading-none">Sin compañero</span>
        </button>
      </div>
    </div>
  );
}

/** Lo que dicen al terminar la práctica: frases enteras y sin género, para que se traduzcan. */
export const DICHOS_RESULTADO = {
  festejo: ["¡Qué buen trabajo!", "¡Lo lograste!", "¡Así se aprende!"],
  animo: ["Cada práctica te hace crecer.", "Vamos de nuevo: ya sabes más.", "Lo que repasas hoy se queda contigo."],
} as const satisfies Record<string, readonly string[]>;

/**
 * (18-dic) El resultado de la práctica: la anfitriona y el compañero detrás de la mesa lo celebran (o animan a seguir,
 * si la nota no llegó a 70). Solo acompañan: no dan ni quitan nada.
 */
export function EscenaResultado({ anfitrion = "llama", companero, festejo, dichos = DICHOS_RESULTADO }: {
  anfitrion?: IdActor; companero: IdActor | null; festejo: boolean; dichos?: { festejo: readonly string[]; animo: readonly string[] };
}) {
  const quieto = !!useReducedMotion();
  const alto = 150;
  const mesa = 25;
  const lA = encuadreEscena(anfitrion, alto, mesa, false, 1);
  const lC = companero ? encuadreEscena(companero, alto, mesa, false, 0.9) : null;
  const [texto] = useState(() => elegirDicho(festejo ? dichos.festejo : dichos.animo, null));
  const [gesto, setGesto] = useState<Gesto>(null);
  const [habla, setHabla] = useState(false);
  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setGesto({ estado: festejo ? "celebra" : "anima", n: 1 });
      setHabla(true);
    }, 450);
    const t2 = window.setTimeout(() => setHabla(false), 450 + duracionGlobo(texto) - 600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [festejo, texto]);
  const estado: Estado = festejo ? "feliz" : "atento";
  return (
    <div className="ac-escena relative mx-auto mb-3 w-full max-w-sm" style={{ height: alto }} data-testid="escena-resultado" data-festejo={festejo ? "si" : "no"}>
      <div className="ac-escena-luz pointer-events-none absolute inset-0" aria-hidden />
      <div className="absolute left-[3%] z-10" style={{ top: lA.top }}>
        <Actor id={anfitrion} alto={lA.alto} ancho={lA.ancho} encuadre="cuerpo" principal estado={estado} reaccion={gesto} celebrar={festejo && gesto ? 1 : 0} hablando={habla} etiqueta={ELENCO[anfitrion].nombre} />
      </div>
      {companero && lC && (
        <div className="absolute right-[3%] z-10" style={{ top: lC.top }}>
          <Actor id={companero} alto={lC.alto} ancho={lC.ancho} encuadre="cuerpo" espejo estado={estado} reaccion={gesto} etiqueta={`${ELENCO[companero].nombre}, tu compañero de práctica`} />
        </div>
      )}
      <div className="ac-mesa pointer-events-none absolute inset-x-0 bottom-0 z-20" style={{ height: mesa }} aria-hidden />
      <motion.p
        initial={quieto ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="ac-globo absolute left-[31%] top-2 z-30 origin-bottom-left text-left"
        style={{ maxWidth: companero ? "41%" : "62%", ["--cola" as string]: "14px" }}
        aria-live="polite"
        data-testid="resultado-globo"
      >
        {texto}
      </motion.p>
    </div>
  );
}

/** Antes y después de un examen (25-dic). Los consejos nunca dicen qué contestar. */
export const DICHOS_EXAMEN = {
  hola: ["¡Llegó el momento! Respira y empieza.", "Estudiaste para esto. ¡Con calma!", "Lee cada pregunta despacio: tienes tiempo."],
  aprobado: ["¡Aprobaste! Qué alegría.", "¡Lo lograste! Seguimos aprendiendo."],
  consejos: [
    "Si dudas entre dos, vuelve a leer la pregunta.",
    "Busca un lugar tranquilo antes de empezar.",
    "En la parte escrita, di la idea con tus palabras.",
    "Una pregunta en blanco no suma: elige la mejor.",
  ],
  festejo: ["¡Lo lograste!", "¡Qué buen trabajo!", "¡Se nota lo que estudiaste!"],
  animo: ["Ya sabes qué repasar. ¡Vamos!", "Repasa y vuelve: vas a poder.", "Lo que hoy costó, mañana lo sabes."],
} as const satisfies Record<string, readonly string[]>;

/** El escrito breve de una materia (25-dic): sin reloj, con tus palabras. */
export const DICHOS_ESCRITO = {
  hola: ["Aquí no hay reloj: escribe con calma.", "Cuéntalo como se lo dirías a un amigo.", "Piensa primero, y después escribe."],
  consejos: [
    "Di la idea principal en la primera frase.",
    "Un versículo que lo enseñe hace más fuerte tu respuesta.",
    "Al terminar, léelo en voz alta: se nota lo que falta.",
  ],
} as const satisfies Record<string, readonly string[]>;

/** La prueba diagnóstica (25-dic): antes de hacerla y con su resultado. */
export const DICHOS_DIAGNOSTICO = {
  hola: ["¿Por dónde empezamos? Vamos a verlo.", "Responde lo que sepas: aquí nadie reprueba.", "Con unas pocas preguntas encuentro tu lugar."],
  listo: ["¡Ya sé por dónde te conviene empezar!", "Este es tu lugar. ¡Vamos!"],
  consejos: ["Si no sabes una, elige la que más te suene y sigue.", "No estudies antes: queremos ver lo que ya sabes.", "Esto no cambia tu avance ni tus notas."],
  festejo: ["¡Ya sé por dónde te conviene empezar!", "¡Listo! Mira lo que encontramos."],
  animo: ["¡Ya sé por dónde te conviene empezar!"],
} as const satisfies Record<string, readonly string[]>;

/** Lo que dicen en el salón al recibir al alumno, y los consejos al tocarlos (frases sin género, para traducirlas). */
export const DICHOS_SALON = {
  hola: ["¡Qué bueno verte! ¿Seguimos?", "¡Hola! Hoy también aprendemos juntos.", "¡Qué alegría tenerte de nuevo en el salón!"],
  consejos: [
    "Un poco cada día vale más que mucho de una vez.",
    "Empieza por lo que te toca hoy: está arriba.",
    "Si una práctica cuesta, repásala con calma y vuelve.",
    "Lee la lección antes de practicar: se nota.",
  ],
} as const satisfies Record<string, readonly string[]>;

/** (24-dic) Lo que dicen en «Practicar»: si le toca una práctica, si va al día o si todavía no tiene materias. */
export const DICHOS_PRACTICAR = {
  toca: ["¡Hay una práctica esperándote!", "¿Practicamos juntos? Es un ratito.", "¡Vamos! Esta cuenta en tu nota."],
  alDia: ["¡Vas al día! Así se hace.", "Todo practicado. ¿Seguimos con la lección?", "¡Muy bien! Paso a paso se llega."],
  nuevo: ["Termina una lección y aquí la practicamos.", "Cada lección trae su práctica. ¡Vamos a empezar!"],
  consejos: [
    "Vale tu mejor intento: repite con confianza.",
    "Si fallas, no pasa nada: así se aprende.",
    "Lo que se te pase lo corriges con tu tutor.",
    "Lee la lección antes de practicar: se nota.",
  ],
} as const satisfies Record<string, readonly string[]>;

/** (18-dic) Lo que dicen en el cuadro de honor (sin decir cómo se cuentan los puntos: eso lo explica la página). */
export const DICHOS_HONOR = {
  hola: ["¡Aquí celebramos lo que aprendemos!", "¡Mira cuánto han avanzado todos!", "Cada lección te acerca a tu meta."],
  consejos: [
    "Lo importante es aprender, no correr.",
    "Celebra a los demás: aprendemos juntos.",
    "Un poco cada día te lleva lejos.",
    "Los retos de dominio son para valientes.",
  ],
} as const satisfies Record<string, readonly string[]>;

/** (18-dic) Lo que dicen al abrir la práctica de una lección, antes de empezar (y sus consejos al tocar a la llama). */
export const DICHOS_INICIO = {
  hola: ["¡Vamos a practicar esta lección!", "Empezamos cuando quieras. ¡Te acompaño!", "Juntos sale mejor. ¿Empezamos?"],
  consejos: [
    "Si te trabas, pide una pista.",
    "Lee con calma cada pregunta.",
    "Cada vez se juega distinto: ¡a ver qué sale!",
    "Lo que practicas hoy vuelve en el repaso.",
  ],
} as const satisfies Record<string, readonly string[]>;

/** (25-dic) Lo que dicen al abrir la práctica final. */
export const DICHOS_FINAL = {
  hola: ["¡Llegaste a la práctica final!", "Todas las lecciones juntas. ¡Tú puedes!"],
  consejos: ["Empieza por lo que más te cuesta.", "Si te trabas, vuelve a la lección cuando termines."],
} as const satisfies Record<string, readonly string[]>;

/**
 * (18-dic) El salón: la llama y el compañero elegido reciben al alumno detrás de la mesa; al tocarlos dan un consejo para
 * estudiar. Solo acompañan: no dan ni quitan nada. Con otras frases sirve también en «Practicar».
 */
export function EscenaSalon({
  anfitrion = "llama",
  companero: elegido,
  invitado,
  hola = DICHOS_SALON.hola,
  consejos = DICHOS_SALON.consejos,
  alto = 138,
  className = "",
  testid = "escena-salon",
}: {
  anfitrion?: IdActor;
  companero: IdActor | null;
  /** quien aparece a la derecha en lugar del compañero */
  invitado?: IdActor;
  hola?: readonly string[];
  consejos?: readonly string[];
  alto?: number;
  className?: string;
  testid?: string;
}) {
  const quieto = !!useReducedMotion();
  const companero = invitado ?? elegido;
  const mesa = Math.round(alto / 6);
  const lA = encuadreEscena(anfitrion, alto, mesa, false, 1);
  const lC = companero && companero !== anfitrion ? encuadreEscena(companero, alto, mesa, false, 0.9) : null;
  const [dicho, setDicho] = useState(() => ({ texto: elegirDicho(hola, null), k: 0 }));
  const [gesto, setGesto] = useState<Gesto>(null);
  const [habla, setHabla] = useState(false);
  const toque = useRef(0);
  useEffect(() => {
    const t = window.setTimeout(() => setGesto({ estado: "saluda", n: 1 }), 500);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    setHabla(true);
    const t = window.setTimeout(() => setHabla(false), duracionGlobo(dicho.texto) - 600);
    return () => window.clearTimeout(t);
  }, [dicho.k, dicho.texto]);
  const tocar = () => {
    const ahora = Date.now();
    if (ahora - toque.current < 900) return;
    toque.current = ahora;
    setDicho((d) => ({ texto: elegirDicho(consejos, d.texto), k: d.k + 1 }));
    setGesto((g) => ({ estado: (["pulgar", "explica", "feliz"] as const)[(g?.n ?? 0) % 3], n: (g?.n ?? 0) + 1 }));
  };
  return (
    <div className={`ac-escena relative w-full ${className}`} style={{ height: alto }} data-testid={testid}>
      <div className="ac-escena-luz pointer-events-none absolute inset-0" aria-hidden />
      <div className="absolute left-[3%] z-10" style={{ top: lA.top }}>
        <button
          type="button"
          onClick={tocar}
          className="block rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ac-foco [-webkit-tap-highlight-color:transparent]"
          aria-label={anfitrion === "llama" ? "Pedirle un consejo a la llama" : "Pedirle un consejo"}
          data-testid="salon-llama-tocar"
        >
          <Actor id={anfitrion} alto={lA.alto} ancho={lA.ancho} encuadre="cuerpo" principal estado="atento" reaccion={gesto} hablando={habla} etiqueta={ELENCO[anfitrion].nombre} />
        </button>
      </div>
      {companero && lC && (
        <div className="absolute right-[3%] z-10" style={{ top: lC.top }}>
          <Actor id={companero} alto={lC.alto} ancho={lC.ancho} encuadre="cuerpo" espejo estado="atento" reaccion={gesto} etiqueta={invitado ? ELENCO[invitado].nombre : `${ELENCO[companero].nombre}, tu compañero de estudio`} />
        </div>
      )}
      <div className="ac-mesa pointer-events-none absolute inset-x-0 bottom-0 z-20" style={{ height: mesa }} aria-hidden />
      <AnimatePresence mode="wait">
        <motion.p
          key={dicho.k}
          initial={quieto ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ delay: dicho.k === 0 ? 0.5 : 0, duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="ac-globo absolute left-[31%] top-2 z-30 origin-bottom-left"
          style={{ maxWidth: lC ? "41%" : "62%", ["--cola" as string]: "14px" }}
          aria-live="polite"
          data-testid="salon-globo"
        >
          {dicho.texto}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
