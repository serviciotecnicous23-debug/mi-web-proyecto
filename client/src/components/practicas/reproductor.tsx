// El reproductor de prácticas: una actividad por pantalla, a pantalla completa en el teléfono, con la llama de avance,
// los puntos y la devolución de cada respuesta (por qué, la frase de la lección y su cita). Cada actividad llega con su
// forma de jugar (shared/practicas.ts, `FORMATOS`) y cada intento con su modalidad (el camino de la llama, la escalera,
// la racha, el reloj, el concurso, la ruleta, las cajas o la sala de escape): así ninguna práctica es igual a la
// anterior. La primera vez de cada forma se explica sola. Al terminar muestra el resultado con sus estrellas.
// (6-dic) La escena viva (./escena): brasas de fondo que crecen con la racha, la llama de la barra que cambia de color,
// chispas que salen de donde tocó al acertar, una sacudida suave y una viñeta al fallar, el «+N» que sube, el mapa del
// camino en la portada y la cuenta 3-2-1 de «Contra el reloj».
// (6-dic, tarde) Nada se pierde sin señal: cada respuesta lleva su clave y se reenvía sola al volver la conexión (el
// servidor no la cuenta dos veces); si una actividad no se puede dibujar, se vuelve a armar sin tumbar la práctica. La
// última actividad se anuncia, y lo que falló se junta para repasarlo en el resultado.
// (12-dic) El compañero de práctica (./companero): el personaje del alumno lo acompaña de pie en la esquina de abajo y
// reacciona a cada respuesta, a las rachas, a la última y a la pista.
// (17-dic) El repaso con el tutor (modo «tutor», ./tutor): sin portada; antes de cada actividad, la ficha del tutor (qué
// se falló, cuándo, qué se eligió y su consejo); el tutor acompaña con sus frases, la pista es su ayuda y el final es el
// suyo (lo corregido y los puntos del tutor, que decide el servidor). Arriba no se cuentan puntos de práctica.
// (31-dic) La segunda oportunidad (./segunda): al terminar la práctica de una lección, con la nota ya guardada, lo que se
// falló vuelve antes del resultado. Cada vuelta la juega este mismo reproductor, montado aparte (`segunda`), sin puntos.
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ErrorInfo, type ReactNode, type RefObject } from "react";
import { avisarFallo } from "@/lib/fallos";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, motion, useAnimate, useIsPresent, useReducedMotion } from "motion/react";
import { BookOpen, ChevronDown, ChevronLeft, CircleHelp, Crown, Flag, MessageCircle, Flame, Lightbulb, Loader2, Play, RefreshCw, ShipWheel, Timer, Volume2, VolumeX, WifiOff } from "lucide-react";
import {
  DESAFIOS, ESCAPE, GAJOS_RULETA, NOMBRE_MODO, PRACTICAS, escalonDe, escapa, gajoRuleta, premioCaja, premioDe, puntosCaja, puntosDesafio, salioBien,
  type Devolucion, type Formato, type IntentoVista, type ItemVista, type Modalidad, type ParteLeccion, type RespuestaPractica, type ResultadoPractica,
} from "@shared/practicas";
import { useConfirmar } from "@/components/confirmar";
import { cambiarCompanero, companeroActivo, useAsomarse, type Reaccion } from "./companero";
import { ALTO_ESCENA, ElegirCompanero, EscenaPractica } from "./escena-actores";
import { Actor, ELENCO, guardarCompanero, useCompanero, tieneDibujo, type IdActor } from "@/components/academia/actor";
import { Personaje2D } from "@/components/academia/personaje2d";
import { useVentanaEntera } from "@/components/academia/ventana-entera";
import { claveRespuesta, conReintentos, pedirPista, responder, responderSegunda, terminarIntento } from "./api";
import { cambiarSonido, sonarBien, sonarCuenta, sonarInicio, sonarMal, sonarMedio, sonarRacha, sonarUltima, sonidoActivo } from "./sonido";
import { Chispas, FondoDeBrasas, LlamaViva, Seguidas, TONO_CHISPAS, nivelDeRacha, type ChispasRef } from "./escena";
import { Clasifica, Completa, EncuentraError, Explica, Relaciona, Relampago, Situacion, Verdad, Ordena as OrdenaLista, type PropsPieza } from "./piezas";
import { Chat, CualFalsa, Desliza, Detective, DondeVa, EligePalabra, EligePareja, Escalones, Escribela, Intruso } from "./formas";
import { Caso, Escenario, Linea, MapaIdeas, Pasaje } from "./piezas-avanzadas";
import { EnElMapa } from "./en-el-mapa";
import { Adivina, Anagrama, ArmaLaFrase, Atrapalas, Carrera, Crucigrama, Laberinto, Sopa } from "./dinamicas";
import { AsiSeJuega, claveForma, iconoForma, nombreForma, TarjetaModalidad, useFormasVistas } from "./asi-se-juega";
import { Candado, CajasDeArriba, CandadoDeArriba, ConcursoDeArriba, EscaleraDePremios, PantallaCajas, PantallaRuleta, RuletaDeArriba, TiraModalidad, type Tira } from "./modalidades";
import { Resultado, type FalloRepaso } from "./resultado";
import { DICHOS_SEGUNDA, LoCorregido, PortadaSegunda, vueltaDe, type Repasadas, type Vuelta } from "./segunda";
import { FichaDelTutor, FiguraTutor, useTutor } from "./tutor";
import { ResultadoDelTutor } from "./tutor-resultado";
import { DICHOS_TUTOR, corregida } from "@shared/academia-tutor";

/** Las formas que se responden solas con un toque (no muestran «Comprobar»). */
const SOLAS = new Set<Formato>(["relampago", "elige-pareja", "desliza", "intruso", "escalones", "donde-va", "verdad-o-error", "cual-falsa", "adivina", "laberinto", "carrera"]);
/** Las que llevan su tiempo y no van contra el reloj (buscar en la sopa, escribir el crucigrama, leer las frases de la cesta). */
const SIN_RELOJ = new Set<Formato>(["texto", "sopa", "crucigrama", "atrapa", "adivina", "laberinto", "carrera"]);
/** (18-dic) Las que necesitan la pantalla: con ellas la escena de arriba es más baja. */
const COMPACTAS = new Set<Formato>(["sopa", "crucigrama", "laberinto", "carrera", "atrapa", "texto", "banco", "escribe", "anagrama", "arma", "adivina", "chat", "opciones", "detective", "frases", "parejas", "recuadros", "lista", "desliza", "donde-va", "escalones"]);
const PIEZAS_COMPACTAS = new Set<string>(["mapa", "mapa-ideas", "pasaje", "escenario", "caso", "linea"]);
/** Lo que ocupa la escena de los personajes, con su margen de arriba: la alta y la baja. */
const ESCENA_ALTA = ALTO_ESCENA.alta + 12;
const ESCENA_BAJA = ALTO_ESCENA.baja + 12;
/** El alto de quien explica «Así se juega». */
const ALTO_EXPLICA = 104;
/** Las que siguen solas de un paso al otro (sin el panel de la devolución) y no cambian de pantalla entre pasos. */
const CALLADAS = new Set<Formato>(["adivina", "laberinto", "carrera"]);
/** Las que no cambian de pantalla entre un paso y otro: las que siguen solas y el mapa, que se queda en su sitio. */
const MISMA_PANTALLA = new Set<Formato>([...CALLADAS, "lugar"]);

/** Dónde queda algo dentro de la zona que se desliza (sin contar lo que se mueve al entrar). */
const altoEn = (zona: HTMLElement, de: HTMLElement) => {
  let y = 0;
  for (let e: Element | null = de; e instanceof HTMLElement && !e.contains(zona); e = e.offsetParent) y += e.offsetTop;
  return y;
};
/**
 * Desde dónde se ve cada pantalla: desde arriba. La del mapa, desde donde quepan la pregunta y el mapa entero (si no caben
 * los dos, manda la pregunta): en un teléfono, con las barras del navegador, el mapa quedaba escondido a medias. `alto`: el
 * que tendrá la zona cuando la escena termine de acomodarse.
 */
function inicioDe(zona: HTMLElement, alto = zona.clientHeight): number {
  const mapa = zona.querySelector<HTMLElement>("[data-ver-entero]"), pregunta = zona.querySelector<HTMLElement>(".ac-pregunta");
  if (!mapa || !pregunta) return 0;
  return Math.max(0, Math.min(altoEn(zona, mapa) + mapa.offsetHeight + 12 - alto, altoEn(zona, pregunta) - 10));
}

/** La modalidad «Contra el reloj»: segundos para el premio y puntos que da. */
const RELOJ_SEGUNDOS = 20;
const RELOJ_PREMIO = 5;
/** La modalidad «Escalera de fuego»: escalones hasta la cima y el premio de llegar. */
const ESCALONES = 5;
const ESCALERA_PREMIO = 25;
/** La modalidad «Racha encendida»: el multiplicador según los aciertos seguidos. */
const multiplicador = (seguidas: number) => (seguidas >= 6 ? 3 : seguidas >= 3 ? 2 : 1);

/**
 * Cuánto se espera antes de seguir sola al paso siguiente: una letra de «Adivina la palabra», poco. En el laberinto y la
 * carrera, un acierto se ve un momento y un error, lo que se tarda en leer la buena (de 1,8 a 4,5 segundos).
 */
function esperaCallada(vista: ItemVista | null, d: Devolucion): number {
  if (vista?.formato === "adivina") return 280;
  if (vista?.formato === "laberinto" || vista?.formato === "carrera") {
    if (d.bien) return 900;
    const k = (d.correccion as { correcta?: number } | null)?.correcta ?? -1;
    const texto = vista.formato === "laberinto" ? (vista.puertas[k] ?? "") : `${vista.idea} ${vista.opciones[k] ?? ""}`;
    return Math.min(4500, Math.max(1800, 1100 + texto.split(/\s+/).filter(Boolean).length * 110));
  }
  return 1150;
}

// (cada forma recibe su vista ya del tipo que le toca: el `switch` elige por `formato`)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function Pieza(props: Omit<PropsPieza<any>, "vista" | "correccion"> & { vista: ItemVista; correccion: any }) {
  const v = props.vista;
  const p = props as any;
  switch (v.formato) {
    case "relampago":
      return <Relampago {...p} />;
    case "banco":
      return <Completa {...p} />;
    case "elige":
      return <EligePalabra {...p} />;
    case "escribe":
      return <Escribela {...p} />;
    case "parejas":
      return <Relaciona {...p} />;
    case "elige-pareja":
      return <EligePareja {...p} />;
    case "recuadros":
      return <Clasifica {...p} />;
    case "desliza":
      return <Desliza {...p} />;
    case "intruso":
      return <Intruso {...p} />;
    case "escalones":
      return <Escalones {...p} />;
    case "donde-va":
      return <DondeVa {...p} />;
    case "verdad-o-error":
      return <Verdad {...p} />;
    case "cual-falsa":
      return <CualFalsa {...p} />;
    case "frases":
      return <EncuentraError {...p} />;
    case "detective":
      return <Detective {...p} />;
    case "opciones":
      return <Situacion {...p} />;
    case "chat":
      return <Chat {...p} />;
    case "texto":
      return <Explica {...p} />;
    case "anagrama":
      return <Anagrama {...p} />;
    case "sopa":
      return <Sopa {...p} />;
    case "crucigrama":
      return <Crucigrama {...p} />;
    case "arma":
      return <ArmaLaFrase {...p} />;
    case "atrapa":
      return <Atrapalas {...p} />;
    case "adivina":
      return <Adivina {...p} />;
    case "laberinto":
      return <Laberinto {...p} />;
    case "carrera":
      return <Carrera {...p} />;
    default:
      break;
  }
  switch (v.pieza) {
    case "ordena":
      return (
        <div data-testid="pieza-ordena">
          <p className="ac-pregunta mb-4">{v.consigna}</p>
          {v.formato === "lista" && (
            <OrdenaLista items={v.pasos} correcto={props.correccion?.correcto ?? null} bloqueado={props.bloqueado} alCambiar={(orden) => props.alCambiar({ pieza: "ordena", orden })} />
          )}
        </div>
      );
    case "linea":
      return <Linea {...p} />;
    case "mapa-ideas":
      return <MapaIdeas {...p} />;
    case "mapa":
      return <EnElMapa {...p} />;
    case "pasaje":
      return <Pasaje {...p} />;
    case "escenario":
      return <Escenario {...p} />;
    case "caso":
      return <Caso {...p} />;
    default:
      return null;
  }
}

/** La consigna que va arriba de la actividad (las formas que ya la muestran adentro no la repiten). */
const ADENTRO = new Set<string>(["relampago", "escalones", "cual-falsa", "opciones", "chat", "texto"]);
function consignaArriba(v: ItemVista): string | null {
  if (ADENTRO.has(v.formato)) return null;
  if ((v.pieza === "ordena" && v.formato === "lista") || v.pieza === "escenario" || v.pieza === "caso") return null;
  // (en «¡Atrápalas!» arriba va la pregunta de la lección; lo que hay que hacer lo dice la cesta)
  if (v.formato === "atrapa") return v.pregunta ?? v.consigna;
  if (v.formato === "lugar") return v.pregunta;
  return v.consigna;
}

/** Lo que se preguntó en un paso (para el repaso de lo que falló): la pregunta, la frase o la consigna. */
function preguntaDe(v: ItemVista): string {
  switch (v.formato) {
    case "relampago":
    case "opciones":
    case "chat":
    case "texto":
    case "lugar":
      return v.pregunta;
    case "elige-pareja":
    case "carrera":
      return v.idea;
    case "desliza":
      return v.frase;
    case "verdad-o-error":
      return v.afirmacion;
    default:
      break;
  }
  if (v.pieza === "escenario") return v.escena.pregunta;
  if (v.pieza === "caso") return v.actual.pregunta;
  if (v.pieza === "clasifica" && v.formato === "atrapa" && v.pregunta) return v.pregunta;
  return v.consigna;
}

/** Lo que pone en situación a la pregunta de la tarjeta (sin esto, «¿Qué le respondes?» no se entiende solo). */
function contextoDe(v: ItemVista): string | null {
  if (v.pieza === "situacion") return v.caso;
  if (v.pieza === "escenario") return v.situacion;
  return null;
}

/**
 * Si una actividad no se puede dibujar (un dato raro, un teléfono viejo), no se cae la práctica entera: se ofrece
 * armarla otra vez (lo respondido ya está guardado).
 */
class BarreraPieza extends Component<{ children: ReactNode; alReintentar: () => void }, { fallo: boolean }> {
  state = { fallo: false };
  static getDerivedStateFromError() {
    return { fallo: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[prácticas] una actividad no se pudo dibujar:", error, info.componentStack);
    avisarFallo("parte", error);
  }
  render() {
    if (!this.state.fallo) return this.props.children;
    return (
      <div className="ac-tarjeta p-5 text-center" role="alert" data-testid="pieza-fallo">
        <p className="ac-h-tarjeta">Esta actividad no se pudo mostrar.</p>
        <p className="mt-1 text-[15px] leading-[22px] text-ac-texto-2">Lo que ya respondiste está guardado.</p>
        <button
          type="button"
          onClick={() => {
            this.setState({ fallo: false });
            this.props.alReintentar();
          }}
          className="ac-btn mt-3 px-5"
        >
          <RefreshCw className="w-4 h-4" /> Cargarla otra vez
        </button>
      </div>
    );
  }
}

/**
 * (27-dic) «Hay más abajo»: si el corte de la pantalla cae justo entre dos respuestas, la que falta no se echa de menos. Un toque
 * baja, y se va al llegar al final. (Con un lector de pantalla o con el teclado ya se llega a todo: para ellos no existe.)
 * `zona`: lo que se desliza; `final`: la marca de dónde termina; `alDeslizar`: si está fuera de la zona, el dedo que empieza a
 * deslizar justo encima (y la rueda del ratón) también la mueve.
 */
function HayMas({ zona, final, alPie = false, alTocar, alDeslizar }: { zona: RefObject<HTMLElement | null>; final: RefObject<HTMLElement | null>; alPie?: boolean; alTocar: () => void; alDeslizar?: (dy: number) => void }) {
  const [sigue, setSigue] = useState(false);
  // (recién tocada, se queda un momento con los toques de su sitio aunque ya no se vea: con dos toques seguidos, el segundo
  // caía en la respuesta que acababa de subir)
  const [recien, setRecien] = useState(0);
  useEffect(() => {
    if (!recien) return;
    const t = window.setTimeout(() => setRecien(0), 900);
    return () => window.clearTimeout(t);
  }, [recien]);
  const dedo = useRef(0);
  const boton = useRef<HTMLButtonElement>(null);
  // (la rueda del ratón encima de ella. Con `preventDefault`: a veces el navegador ya mueve la actividad y correría el doble)
  useEffect(() => {
    const b = boton.current;
    if (!b || !alDeslizar) return;
    const rueda = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      alDeslizar(e.deltaY);
    };
    b.addEventListener("wheel", rueda, { passive: false });
    return () => b.removeEventListener("wheel", rueda);
  }, [alDeslizar]);
  useEffect(() => {
    if (!zona.current || !final.current) return;
    // (la actividad termina con un margen vacío que no hace falta ver. En la hoja de la corrección no lo hay, y el botón pegado
    // al pie tapa ese pedazo)
    const pie = zona.current.querySelector<HTMLElement>(".fj-pie-hoja");
    const margen = pie ? 2 - pie.offsetHeight : 14;
    const ojo = new IntersectionObserver((avisos) => setSigue(!avisos[avisos.length - 1].isIntersecting), { root: zona.current, rootMargin: ["0px", "0px", margen + "px"].join(" ") });
    ojo.observe(final.current);
    return () => ojo.disconnect();
  }, [zona, final]);
  return (
    <div className="fj-mas" data-ver={sigue || undefined} data-recien={!!recien || undefined} data-al-pie={alPie || undefined} aria-hidden data-testid="hay-mas">
      {/* (sin quitarle el foco a lo que lo tenga) */}
      <button
        ref={boton}
        type="button"
        tabIndex={-1}
        onMouseDown={(e) => e.preventDefault()}
        onTouchStart={(e) => {
          dedo.current = e.touches[0].clientY;
        }}
        onTouchMove={(e) => {
          const y = e.touches[0].clientY;
          alDeslizar?.(dedo.current - y);
          dedo.current = y;
        }}
        onClick={() => {
          if (!sigue) return;
          setRecien((k) => k + 1);
          alTocar();
        }}
      >
        <span>
          Hay más abajo <ChevronDown aria-hidden />
        </span>
      </button>
    </div>
  );
}

/** El aviso de la conexión: sin señal (la respuesta espera y se envía sola) o reintentando. */
function AvisoConexion({ estado }: { estado: "sin-red" | "reintentando" }) {
  const quieto = useReducedMotion();
  return (
    <motion.div
      initial={quieto ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={quieto ? undefined : { opacity: 0, y: -8 }}
      className="mb-3 rounded-2xl border border-ac-pri/50 bg-ac-pri-suave  px-3 py-2 text-[14px] flex items-center gap-2.5 text-ac-pri-texto "
      role="status"
      data-testid="aviso-conexion"
    >
      {estado === "sin-red" ? <WifiOff className="w-5 h-5 shrink-0 text-ac-pri-texto" /> : <RefreshCw className="w-5 h-5 shrink-0 text-ac-pri-texto animate-spin" />}
      <span className="leading-snug">
        {estado === "sin-red" ? "Sin señal. Tu respuesta no se pierde: se envía sola cuando vuelva la conexión." : "Se cortó la conexión. Enviando otra vez…"}
      </span>
    </motion.div>
  );
}

// ---------------------------------------------------------------- lo que se ve de la modalidad arriba

function RelojDeArriba({ inicio, parado }: { inicio: number | null; parado: boolean }) {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    setAhora(Date.now());
    if (inicio == null || parado) return;
    const t = window.setInterval(() => setAhora(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [inicio, parado]);
  const pasados = inicio == null ? 0 : Math.max(0, (ahora - inicio) / 1000);
  const quedan = Math.max(0, Math.min(RELOJ_SEGUNDOS, Math.ceil(RELOJ_SEGUNDOS - pasados)));
  const fraccion = quedan / RELOJ_SEGUNDOS;
  const color = quedan === 0 ? "text-ac-texto-2" : quedan <= 5 ? "text-ac-mal-t" : "text-ac-pri-texto";
  const r = 13;
  const c = 2 * Math.PI * r;
  return (
    <span className={`relative w-9 h-9 shrink-0 flex items-center justify-center ${color}`} aria-label={quedan > 0 ? `Quedan ${quedan} segundos para el premio` : "Se acabó el tiempo del premio"} data-testid="reloj">
      <svg viewBox="0 0 32 32" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden>
        <circle cx="16" cy="16" r={r} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth="3" />
        <circle cx="16" cy="16" r={r} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - fraccion)} />
      </svg>
      {quedan > 0 ? <span className="text-[13px] font-extrabold tabular-nums">{quedan}</span> : <Timer className="w-4 h-4" />}
    </span>
  );
}

function EscaleraDeArriba({ escalon }: { escalon: number }) {
  const quieto = useReducedMotion();
  return (
    <span className="flex items-end gap-[3px] h-7 shrink-0" aria-label={`Escalón ${escalon} de ${ESCALONES}`} data-testid="escalera">
      {Array.from({ length: ESCALONES }, (_, k) => (
        <motion.span
          key={k}
          initial={false}
          animate={{ scale: !quieto && k === escalon - 1 ? [1, 1.25, 1] : 1 }}
          className={`w-[7px] rounded-sm ${k < escalon ? "bg-gradient-to-t from-[#de431d] via-[#ff8a24] to-[#ffda70]" : "bg-ac-texto/15"}`}
          style={{ height: `${8 + k * 4.5}px` }}
        />
      ))}
    </span>
  );
}

function RachaDeArriba({ seguidas }: { seguidas: number }) {
  const x = multiplicador(seguidas);
  return (
    <span
      className={`shrink-0 h-7 px-2 rounded-full flex items-center gap-0.5 text-[13px] font-extrabold tabular-nums ${x === 3 ? "bg-[linear-gradient(135deg,#ffda70,#ff8a24,#de431d)] text-[#3a1500]" : x === 2 ? "bg-ac-pri text-white" : "bg-ac-texto/10 text-ac-texto-2"}`}
      aria-label={`Racha de ${seguidas}: tus puntos valen por ${x}`}
      data-testid="racha"
    >
      <Flame className="w-3.5 h-3.5" fill="currentColor" fillOpacity={0.35} />×{x}
    </span>
  );
}

// ---------------------------------------------------------------- la devolución

/** La frase de apoyo resaltada dentro de su párrafo (si está tal cual; si no, el párrafo solo). */
function conFrase(texto: string, frase: string): ReactNode {
  const f = frase.trim().replace(/[.;:]+$/, "");
  const i = f.length >= 12 ? texto.toLowerCase().indexOf(f.toLowerCase()) : -1;
  if (i < 0) return texto;
  return (
    <>
      {texto.slice(0, i)}
      <mark className="rounded bg-ac-pri-suave/80  text-inherit px-0.5">{texto.slice(i, i + f.length)}</mark>
      {texto.slice(i + f.length)}
    </>
  );
}

/** Falló otra vez el mismo objetivo: le ofrece releer justo esa parte de la lección (se abre al tocar). */
function Releer({ parte, frase }: { parte: ParteLeccion; frase: string }) {
  const [abierta, setAbierta] = useState(false);
  if (!abierta)
    return (
      <button
        type="button"
        onClick={() => setAbierta(true)}
        className="mt-2 w-full min-h-12 rounded-[14px] bg-ac-sup/75 shadow-[inset_0_0_0_1.5px_currentColor] px-3 py-2 text-[15px] leading-[21px] font-bold flex items-center justify-center gap-2"
        data-testid="releer"
      >
        <BookOpen className="w-4 h-4 shrink-0" /> Esto ya te costó antes: relee esa parte de la lección
      </button>
    );
  return (
    <div className="mt-2 rounded-[14px] bg-ac-sup/80 px-3.5 py-3" data-testid="releer-parte">
      <p className="text-[14px] leading-[20px] font-bold flex items-center gap-1.5">
        <BookOpen className="w-4 h-4 shrink-0" /> {parte.titulo ?? "De la lección"}
      </p>
      {parte.textos.map((t, i) => (
        <p key={i} className="mt-1.5 font-ac-lectura text-[16px] leading-[25px] text-ac-texto" data-solo-fijos>
          {conFrase(t, frase)}
        </p>
      ))}
    </div>
  );
}

/**
 * La insignia de la devolución: un círculo que se dibuja solo y, adentro, la marca de bien, una media luna (casi) o
 * un libro abierto (a repasar: sin castigo, se vuelve a la lección).
 */
function Insignia({ tono }: { tono: "bien" | "medio" | "mal" }) {
  const quieto = useReducedMotion();
  const color = tono === "bien" ? "var(--ac-bien-b)" : tono === "medio" ? "var(--ac-casi-b)" : "var(--ac-mal-b)";
  const trazo = (retraso: number) =>
    quieto
      ? { initial: false as const }
      : { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { duration: 0.42, delay: retraso, ease: "easeOut" as const } };
  const aparece = quieto ? { initial: false as const } : { initial: { opacity: 0, scale: 0.4 }, animate: { opacity: 1, scale: 1 }, transition: { delay: 0.3, type: "spring" as const, stiffness: 420, damping: 15 } };
  return (
    <motion.span
      className="relative w-11 h-11 shrink-0"
      initial={quieto ? false : { scale: 0.5, rotate: -25 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 16 }}
      aria-hidden
      data-testid={`insignia-${tono}`}
    >
      <svg viewBox="0 0 44 44" className="w-full h-full">
        <circle cx="22" cy="22" r="20.5" fill={color} fillOpacity={0.16} />
        <motion.circle cx="22" cy="22" r="18" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" transform="rotate(-90 22 22)" {...trazo(0)} />
        {tono === "bien" && <motion.path d="M13.5 22.5l5.8 5.8 11.2-12" fill="none" stroke={color} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" {...trazo(0.28)} />}
        {tono === "medio" && <motion.path d="M22 11a11 11 0 0 1 0 22z" fill={color} style={{ transformOrigin: "22px 22px" }} {...aparece} />}
      </svg>
      {tono === "mal" && (
        <motion.span className="absolute inset-0 flex items-center justify-center font-ac-titulo text-[24px] font-extrabold leading-none" style={{ color }} {...aparece}>
          !
        </motion.span>
      )}
    </motion.span>
  );
}

function Devolucion_({
  d,
  alSeguir,
  ultimo,
  extra = null,
  tituloBien = null,
  tituloMedio = null,
  boton = null,
  tonoActividad = false,
  dicho = null,
}: {
  d: Devolucion;
  alSeguir: () => void;
  ultimo: boolean;
  /** Lo que cuenta la modalidad al terminar la actividad (la escalera de premios, el candado…). */
  extra?: ReactNode;
  /** El título cuando salió bien (el concurso: «¡Respuesta correcta!»). */
  tituloBien?: string | null;
  /** (17-dic) El título cuando salió a medias pero ya vale (con el tutor, de 80 a 99 queda corregida). */
  tituloMedio?: string | null;
  boton?: string | null;
  /** El laberinto y la carrera terminan con el panel de toda la actividad: el tono es el de toda la actividad. */
  tonoActividad?: boolean;
  /** (12-dic) Lo que dice el compañero de práctica, que está de pie en la esquina de la hoja. */
  dicho?: string | null;
}) {
  const quieto = useReducedMotion();
  // (al salir baja por encima, sin ocupar sitio: la actividad que entra tiene ya todo su alto y no da un brinco al final)
  const saliendo = !useIsPresent();
  // (27-dic) el botón toma el foco sin correr la hoja: una explicación larga se lee desde su título, y el botón queda al pie
  const continuar = useRef<HTMLButtonElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const final = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!saliendo) continuar.current?.focus({ preventScroll: true });
  }, [saliendo]);
  const deTodo = tonoActividad && d.terminada && d.puntajeActividad != null;
  const puntaje = deTodo ? d.puntajeActividad! : d.puntaje;
  const tono = (deTodo ? puntaje >= 0.999 : d.bien) ? "bien" : puntaje >= 0.5 ? "medio" : "mal";
  const titulo = tono === "bien" ? (tituloBien ?? ["¡Excelente!", "¡Muy bien!", "¡Así es!"][Math.floor(puntaje * 10) % 3]) : tono === "medio" ? (tituloMedio ?? "¡Estuviste cerca!") : "Sigamos aprendiendo";
  const fondo = tono === "bien" ? "bg-ac-bien-f" : tono === "medio" ? "bg-ac-casi-f" : "bg-ac-mal-f";
  const cls =
    tono === "bien"
      ? "border-ac-bien-b text-ac-bien-t"
      : tono === "medio"
        ? "border-ac-casi-b text-ac-casi-t"
        : "border-ac-mal-b text-ac-mal-t";
  const error = d.correccion.pieza === "completa" && "error" in d.correccion ? d.correccion.error : null;
  return (
    <motion.div
      ref={hoja}
      initial={quieto ? false : { y: "100%" }}
      animate={{ y: 0 }}
      exit={quieto ? undefined : { y: "100%" }}
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
      className={`${saliendo ? "absolute inset-x-0 bottom-0" : ""} border-t-2 rounded-t-[24px] shadow-[0_-6px_18px_#0000001f] ${fondo} ${cls} px-4 pt-4 max-h-[55vh] supports-[height:1svh]:max-h-[55svh] min-h-[156px] overflow-y-auto scroll-pb-24`}
      role="status"
      data-testid="devolucion"
    >
      <div className="max-w-xl mx-auto">
        <div className="flex items-center gap-3">
          <Insignia tono={tono} />
          <motion.p
            initial={quieto ? false : { opacity: 0, scale: 0.8, x: -6 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 480, damping: 17, delay: 0.1 }}
            className="font-ac-titulo text-[21px] leading-[26px] font-extrabold origin-left"
            data-testid="devolucion-titulo"
          >
            {titulo}
          </motion.p>
        </div>
        {dicho && (
          <motion.p
            key={dicho}
            initial={quieto ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-1 pr-16 text-[14px] font-semibold italic opacity-80 flex items-start gap-1.5"
            data-testid="devolucion-dicho"
          >
            <MessageCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> {dicho}
          </motion.p>
        )}
        {/* (si acertó, lo que ganó en la modalidad va primero; si no, primero se aprende) */}
        {tono === "bien" && extra}
        {/* (lo que explica la devolución es contenido de la lección: se queda en español; ver SOLO_FIJOS) */}
        {error && (
          <p className="mt-1.5 ac-texto text-ac-texto" data-solo-fijos>
            {error}
          </p>
        )}
        {d.explica && (
          <p className="mt-1.5 ac-texto text-ac-texto" data-solo-fijos>
            {d.explica}
          </p>
        )}
        {d.apoyo && (
          <div className="mt-2.5 rounded-2xl bg-ac-sup/70 border border-current/15 px-3 py-2">
            <p className="text-[13px] leading-[18px] font-bold opacity-85 flex items-center gap-1.5"><BookOpen className="w-4 h-4" /> Lo dice la lección</p>
            {/* (la frase de la lección a veces es un pedazo que empieza en minúscula: la mayúscula va con el estilo,
                así el texto queda igual y el traductor lo sigue encontrando en el catálogo) */}
            <p className="font-ac-lectura text-[16px] leading-[25px] text-ac-texto first-letter:uppercase" data-solo-fijos>
              {d.apoyo}
            </p>
            {d.ref && <p className="text-[12px] font-semibold mt-1 opacity-80">{d.ref}</p>}
          </div>
        )}
        {d.releer && <Releer key={`${d.releer.bloque}:${d.apoyo}`} parte={d.releer} frase={d.apoyo} />}
        {tono !== "bien" && extra}
        <i ref={final} className="fj-final" aria-hidden />
        <div className={`fj-pie-hoja ${fondo}`}>
          <HayMas
            zona={hoja}
            final={final}
            alTocar={() => {
              const h = hoja.current;
              if (!h) return;
              // (lo que se lee de una vez, menos un renglón: ninguno se salta, tampoco con el teléfono acostado)
              const deUnaVez = h.clientHeight - (h.querySelector<HTMLElement>(".fj-pie-hoja")?.offsetHeight ?? 0) - 45;
              h.scrollBy({ top: Math.max(40, Math.min(h.clientHeight * 0.6, deUnaVez)), behavior: quieto ? "auto" : "smooth" });
            }}
          />
          {/* (mientras la hoja se va, su botón ya no responde: con dos Enter seguidos se saltaba un paso) */}
          <button ref={continuar} type="button" onClick={saliendo ? undefined : alSeguir} className="ac-btn w-full min-h-[54px] text-[17px]" data-testid="continuar">
            {boton ?? (d.siguiente ? "Siguiente" : ultimo ? "Ver mi resultado" : "Continuar")}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------- los puntos de más de la modalidad (en este teléfono)

const leerBono = (clave: string) => {
  try {
    return Math.max(0, Number(sessionStorage.getItem(clave)) || 0);
  } catch {
    return 0;
  }
};
const guardarBono = (clave: string, valor: number) => {
  try {
    sessionStorage.setItem(clave, String(valor));
  } catch {
    /* (sin almacenamiento: los puntos de más solo se ven mientras dura la práctica) */
  }
};

// ---------------------------------------------------------------- el reproductor

export function Reproductor({
  intento,
  alSalir,
  alOtraVez,
  alSeguir,
  segunda,
}: {
  intento: IntentoVista;
  alSalir: () => void;
  alOtraVez?: () => void;
  /** El enlace «siguiente» del resultado (la página de la práctica final sale por aquí). */
  alSeguir?: (href: string) => void;
  /** (31-dic) Juega una vuelta de la segunda oportunidad (la pone este mismo reproductor al terminar la práctica). */
  segunda?: Vuelta;
}) {
  const quieto = useReducedMotion();
  const { pedir: confirmar, ventana } = useConfirmar();
  // (9-dic) el botón atrás del teléfono cierra la práctica en vez de sacar de la página; si ya respondió algo, pregunta
  // antes, como «Salir» (lo respondido queda guardado). `cerrarYa` cierra una sola vez.
  const cerrarYa = useCerrarConAtras(alSalir, () => quiereSalir());
  const modalidad: Modalidad = intento.modalidad ?? "camino";
  /** (17-dic) El repaso con el tutor. */
  const esTutor = intento.modo === "tutor";
  /** Lo que se responde ya se había fallado: con el tutor y en la segunda oportunidad. */
  const corrige = esTutor || !!segunda;
  const tutor = useTutor();
  const claveBono = `academia:bono:${intento.id}`;
  const [vistas, setVistas] = useState<ItemVista[]>(() => intento.items.map((i) => i.vista));
  const [hechas, setHechas] = useState<boolean[]>(() => intento.items.map((i) => i.hecha));
  const [n, setN] = useState(() => {
    const k = intento.items.findIndex((i) => !i.hecha);
    return k < 0 ? intento.items.length : k;
  });
  const [paso, setPaso] = useState(0);
  const [respuesta, setRespuesta] = useState<RespuestaPractica | null>(null);
  const [devolucion, setDevolucion] = useState<Devolucion | null>(null);
  /** «Adivina la palabra» entre letra y letra, y el laberinto y la carrera entre un paso y otro: la devolución no abre su panel y se sigue sola. */
  const [callada, setCallada] = useState(false);
  /** Si no se pudo enviar lo de una forma que envía sola (una letra, una puerta…), se vuelve a armar para jugarla otra vez. */
  const [reintento, setReintento] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [pista, setPista] = useState<string | null>(null);
  const [puntos, setPuntos] = useState(() => (intento.puntos ?? 0) + leerBono(claveBono));
  const [seguidas, setSeguidas] = useState(0);
  /** (la escalera de fuego) El escalón en que va. */
  const [escalonFuego, setEscalonFuego] = useState(0);
  const [inicio, setInicio] = useState<number | null>(null);
  const [festejo, setFestejo] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoPractica | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sonido, setSonido] = useState(sonidoActivo());
  const [ayuda, setAyuda] = useState<"primera" | "ver" | null>(null);
  /** (6-dic) Sin señal o reintentando el envío (la respuesta espera y se envía sola). */
  const [conexion, setConexion] = useState<"sin-red" | "reintentando" | null>(null);
  /** (6-dic) Lo que salió mal o a medias en esta vuelta: se repasa en el resultado. */
  const [fallos, setFallos] = useState<FalloRepaso[]>([]);
  /** (6-dic) El anuncio de la última actividad (una vez por intento). */
  const [anuncioUltima, setAnuncioUltima] = useState(false);
  const yaAnuncio = useRef(!!segunda);
  // ---- la escena (18-dic): la llama (o el tutor) y el compañero que eligió el alumno reaccionan a lo que pasa (no dan
  // ni quitan nada; ./escena-actores)
  const [conCompanero, setConCompanero] = useState(companeroActivo);
  const [reaccion, setReaccion] = useState<Reaccion | null>(null);
  const reaccionar = (tipo: Reaccion["tipo"], extra: Omit<Reaccion, "tipo" | "n"> = {}) => setReaccion((r) => ({ ...extra, tipo, n: (r?.n ?? 0) + 1 }));
  /** (31-dic) Al tocar una ficha, una letra o una palabra, el compañero se asoma (con cada actividad, el freno empieza de nuevo). */
  const [asomo, asomarse] = useAsomarse(n);
  const elegido = useCompanero();
  const actorCompanero: IdActor | null = conCompanero ? elegido : null;
  /** Con el tutor, él es quien presenta y enseña (Bernabé, o el personaje del alumno si lo eligió como tutor). */
  const tutorPintado = esTutor && tutor.esBernabe && tieneDibujo("bernabe");
  const anfitrion: IdActor = tutorPintado ? "bernabe" : "llama";
  const saludo = useRef(false);
  // ---- la escena viva (6-dic)
  const chispas = useRef<ChispasRef>(null);
  /** Lo que se sacude suave cuando la respuesta sale mal. */
  const [escena, animarEscena] = useAnimate<HTMLDivElement>();
  /** El borde de la pantalla que se enciende un momento: rojo al fallar, de fuego en las rachas. */
  const [vineta, setVineta] = useState<{ k: number; tono: "mal" | "racha" } | null>(null);
  /** El «+N» que sube junto a los puntos. */
  const [ganados, setGanados] = useState<{ k: number; n: number } | null>(null);
  /** (contra el reloj) La cuenta 3, 2, 1 antes de empezar (0 es «¡Ya!»). */
  const [cuenta, setCuenta] = useState<number | null>(null);
  /** Dónde tocó por última vez (las chispas del acierto salen de ahí). */
  const toque = useRef<{ x: number; y: number; t: number } | null>(null);
  /** Lo que se ve al final: aciertos, respuestas, la mejor racha y el tiempo (solo si hizo toda la práctica de una vez). */
  const [marca, setMarca] = useState({ aciertos: 0, respuestas: 0, mejorRacha: 0 });
  const [enteroAqui] = useState(() => intento.items.every((i) => !i.hecha));
  const desde = useRef<number | null>(null);
  const [fin, setFin] = useState<number | null>(null);
  // ---- la segunda oportunidad (31-dic): la vuelta que se está jugando y cómo salió cada una; y, en la vuelta, las respuestas
  // que lleva la actividad (el servidor no las guarda: las recibe todas cada vez)
  const [vuelta, setVuelta] = useState<ReturnType<typeof vueltaDe>>(null);
  const [repasadas, setRepasadas] = useState<Repasadas>({});
  const dadas = useRef<RespuestaPractica[]>([]);
  /** Algo de la práctica de la lección no salió: al terminar viene la segunda oportunidad, no el resultado (es solo para el botón). */
  const faltaCorregir = useRef(!segunda && intento.modo === "cuenta" && intento.items.some((i) => i.hecha && i.pieza !== "explica" && !corregida(i.puntaje)));
  const { conocida, conocer } = useFormasVistas();
  const total = intento.items.length;
  // cada intento empieza con su portada (qué se juega y con qué modalidad), si no se empezó todavía (el repaso con el
  // tutor no: su primera ficha es la portada)
  const [portada, setPortada] = useState(() => !esTutor && intento.items.every((i) => !i.hecha));
  // ---- las modalidades que cuentan por actividad: el concurso, la ruleta, las cajas y la sala de escape (4-dic)
  /** Cómo le fue en cada actividad terminada (0 a 1; al retomar, lo que dice el servidor). */
  const [resultados, setResultados] = useState<(number | null)[]>(() => intento.items.map((i) => (i.hecha ? (i.puntaje ?? null) : null)));
  /** El orden en que se terminaron (el escalón del concurso depende del orden). */
  const [completadas, setCompletadas] = useState<number[]>(() => intento.items.flatMap((i, k) => (i.hecha ? [k] : [])));
  /** (abre las cajas) Eligiendo la próxima caja. */
  const [eligiendo, setEligiendo] = useState(() => modalidad === "cajas" && intento.items.some((i) => !i.hecha));
  /** (la ruleta) Las actividades cuya ruleta ya se giró (al volver a entrar, se gira otra vez y cae en lo mismo). */
  const [giradas, setGiradas] = useState<number[]>([]);
  /** Lo que cuenta la modalidad al terminar la actividad (va en el panel de la devolución). */
  const [tira, setTira] = useState<Tira | null>(null);
  /** Los puntos de la actividad en juego (los ×2 de la ruleta y de las cajas los doblan). */
  const puntosDeEsta = useRef(0);
  const enRuleta = modalidad === "ruleta" && !portada && !resultado && n < total && !giradas.includes(n);
  /** (el tutor) Las actividades cuya ficha ya se leyó (al volver a entrar, se ve otra vez). */
  const [fichasLeidas, setFichasLeidas] = useState<number[]>([]);
  const fichaTutor = esTutor && n < total ? (intento.items[n]?.tutor ?? null) : null;
  const enFicha = !!fichaTutor && !portada && !resultado && paso === 0 && !fichasLeidas.includes(n);
  const zona = useRef<HTMLDivElement>(null);
  const vista = n < total && !eligiendo && !enRuleta && !enFicha ? vistas[n] : null;
  const enJuego = !portada && !resultado && !!vista;
  // (escribir con sus palabras no va contra el reloj: nadie escribe 15 palabras en 20 segundos)
  const sinReloj = !!vista && (SIN_RELOJ.has(vista.formato) || vista.pieza === "caso");
  // («Adivina la palabra» no cambia de pantalla entre letras de la misma palabra, ni el laberinto entre cruces, ni la
  // carrera entre parejas, ni el mapa entre preguntas)
  const clavePaso = vista && MISMA_PANTALLA.has(vista.formato) ? vista.formato : paso;
  // lo que llevan las modalidades por actividad
  const escalon = useMemo(() => escalonDe(completadas.map((k) => resultados[k] ?? 0), total), [completadas, resultados, total]);
  const encendidas = useMemo(() => completadas.filter((k) => salioBien(resultados[k])).length, [completadas, resultados]);

  // las formas de jugar distintas de este intento (para la portada)
  const formas = useMemo(() => new Set(intento.items.map((i) => claveForma(i.vista))).size, [intento.items]);

  // la zona se corre despacio con `animate`, y no con el desplazamiento suave del navegador: ese sigue por su cuenta aunque ya
  // haya otra pantalla, y la actividad nueva podía empezar corrida. Se detiene al seguir, y si el alumno toca la zona
  const viaje = useRef<{ stop: () => void } | null>(null);
  const parar = useCallback(() => viaje.current?.stop(), []);
  const llevar = (caja: HTMLElement, a: number) => {
    const top = Math.max(0, Math.min(a, caja.scrollHeight - caja.clientHeight));
    parar();
    if (quieto) caja.scrollTop = top;
    else viaje.current = animate(caja.scrollTop, top, { duration: 0.38, ease: [0.4, 0, 0.2, 1], onUpdate: (y) => { caja.scrollTop = y; } });
  };

  // con la devolución abierta, la corrección se acerca a la vista: el mapa entero, las ideas de lo que escribió, lo elegido
  // junto con lo que era (si caben los dos en lo que queda de pantalla) o, si no, lo primero que quedó mal
  useEffect(() => {
    if (!devolucion) return;
    const t = window.setTimeout(() => {
      const caja = zona.current;
      if (!caja) return;
      const z = caja.getBoundingClientRect();
      const lados = (de: Element[]) => de.map((x) => x.getBoundingClientRect()).reduce((s, r) => ({ top: Math.min(s.top, r.top), bottom: Math.max(s.bottom, r.bottom) }), { top: Infinity, bottom: -Infinity });
      const ideas = caja.querySelector("[data-ver]");
      const marcados = [...caja.querySelectorAll("[data-estado='mal'], [data-estado='cerrada'], [data-estado='bien'], [data-estado='abierta']")];
      if (!ideas && !marcados.length) return;
      const mover = (top: number) => { if (top) llevar(caja, caja.scrollTop + top); };
      // (un mapa que cabe, o casi, se ve entero, en medio de lo que queda de pantalla)
      const entero = caja.querySelector("[data-ver-entero]")?.getBoundingClientRect();
      if (entero && entero.height <= z.height + 24) return mover(entero.top - z.top - (z.height - entero.height) / 2);
      let r = lados(ideas ? [ideas] : marcados);
      // (no caben juntos: lo que la pieza pide ver primero —en un mapa, el lugar que era— o lo primero que quedó mal; y si
      // todo salió bien, se queda donde está)
      if (!ideas && r.bottom - r.top > z.height - 20) {
        const malo = caja.querySelector("[data-ver-primero]") ?? caja.querySelector("[data-estado='mal'], [data-estado='cerrada']");
        if (!malo) return;
        r = lados([malo]);
      }
      mover(ideas || r.bottom - r.top > z.height - 20 ? r.top - z.top - 10 : r.bottom + 10 > z.bottom ? r.bottom + 10 - z.bottom : r.top - 10 < z.top ? r.top - 10 - z.top : 0);
    }, 480);
    return () => {
      window.clearTimeout(t);
      parar();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devolucion, quieto]);

  // cada pantalla empieza en su sitio (la corrección de la anterior pudo dejar la zona corrida): las de aparte, al cambiar,
  // y cada actividad, al entrar
  const aparte = resultado ? "final" : portada ? "portada" : eligiendo ? "cajas" : enFicha || enRuleta ? n : null;
  const alInicio = useCallback((caja?: HTMLElement | null) => {
    if (!caja) return;
    parar();
    caja.scrollTop = inicioDe(caja);
  }, [parar]);
  useLayoutEffect(() => alInicio(zona.current), [aparte, alInicio]);
  /**
   * (26-dic) Los personajes nunca le quitan sitio a la respuesta. Cada actividad se mide antes de que se vea: si no cabe junto
   * con ellos, usa también su sitio (`data-ocupa`, practicas.css); si cabe justa, la escena es la más baja. En una misma
   * actividad la escena solo puede achicarse, nunca volver: así nada va y viene. (Un iPhone de 844 de alto deja libres 664 en
   * el navegador y 783 en la aplicación.)
   */
  const [cabeAlta, setCabeAlta] = useState(true);
  const cajaEscena = useRef<HTMLDivElement>(null);
  const final = useRef<HTMLElement>(null);
  const cabe = useRef({ n: "", escena: 2 }); // 2, la alta; 1, la baja; 0, ninguna
  const acomodar = useCallback((caja: HTMLElement, actividad: HTMLElement): number => {
    const n = actividad.dataset.actividad ?? "";
    const libre = caja.clientHeight + (cajaEscena.current?.offsetHeight ?? 0);
    const sobra = libre - altoEn(caja, actividad) - actividad.offsetHeight - 8;
    const escena = Math.min(cabe.current.n === n ? cabe.current.escena : 2, sobra >= ESCENA_ALTA ? 2 : sobra >= ESCENA_BAJA ? 1 : 0);
    cabe.current = { n, escena };
    actividad.toggleAttribute("data-ocupa", !escena);
    setCabeAlta(escena === 2);
    return escena && cajaEscena.current ? libre - ESCENA_BAJA : libre;
  }, []);
  // El `ResizeObserver` avisa justo antes de pintar, con la traducción ya puesta, y otra vez si después llegan las letras.
  // Deja de mirar cuando el alumno toca la actividad: desde ahí nada se le mueve debajo del dedo
  const ojo = useRef<ResizeObserver | null>(null);
  const porMedir = useRef<(() => void) | null>(null);
  const tocada = useRef(false);
  const alEntrar = useCallback((actividad: HTMLDivElement | null) => {
    ojo.current?.disconnect();
    porMedir.current = null;
    // (la zona, desde la actividad: al retomar una práctica aparecen a la vez y `zona` todavía está vacía)
    const caja = actividad?.closest<HTMLElement>("[data-zona-practica]");
    if (!actividad || !caja) return;
    parar();
    tocada.current = false;
    const mide = () => {
      porMedir.current = null;
      const alto = acomodar(caja, actividad);
      if (!tocada.current) caja.scrollTop = inicioDe(caja, alto);
    };
    porMedir.current = mide;
    ojo.current = new ResizeObserver(mide);
    ojo.current.observe(actividad);
  }, [acomodar, parar]);
  const tocar = useCallback(() => {
    parar();
    // (la rueda del ratón todavía andando puede llegar antes que el primer aviso: se mide ahí mismo)
    porMedir.current?.();
    tocada.current = true;
    ojo.current?.disconnect();
  }, [parar]);
  // (se abre el teclado, o el teléfono gira: se decide otra vez; con la corrección abierta, en el paso que sigue)
  useEffect(() => {
    const medir = () => {
      const caja = zona.current, actividad = caja?.querySelector<HTMLElement>("[data-actividad]");
      cabe.current.n = "";
      if (caja && actividad && !devolucion) acomodar(caja, actividad);
    };
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [acomodar, devolucion]);
  // (también crece al pedir la pista y, en las que siguen en la misma pantalla, con el paso nuevo. Con la corrección abierta
  // no se mide: su hoja ocupa parte de la pantalla)
  useLayoutEffect(() => {
    if (devolucion) return ojo.current?.disconnect();
    const actividad = zona.current?.querySelector<HTMLElement>("[data-actividad]");
    if (actividad && (pista || (paso && vista && MISMA_PANTALLA.has(vista.formato)))) ojo.current?.observe(actividad);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso, pista, devolucion]);
  // y en el mapa, que sigue en la misma pantalla, la pregunta que toca ahora y el mapa vuelven a quedar a la vista, también
  // al llegar la pista, que lo empuja hacia abajo. (Las
  // otras que no cambian de pantalla —una letra, un cruce— se quedan donde las dejó el alumno: si subieran, se le iría el
  // teclado de debajo del dedo)
  useEffect(() => {
    const caja = zona.current;
    if (!(paso || pista) || !caja?.querySelector("[data-ver-entero]")) return;
    const top = inicioDe(caja);
    if (Math.abs(top - caja.scrollTop) > 1) llevar(caja, top);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso, pista]);

  const marco = useVentanaEntera();
  // (al cerrarse la segunda oportunidad, el teclado y el lector de pantalla vuelven a esta ventana)
  useEffect(() => {
    if (resultado && !vuelta) marco.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vuelta]);

  // la primera vez de cada forma de jugar, se explica sola (no encima de la ruleta ni de las cajas)
  useEffect(() => {
    if (!enJuego || !vista) return;
    if (!conocida(claveForma(vista))) setAyuda("primera");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, portada, resultado, enJuego]);

  // (6-dic) la última actividad se anuncia: «¡La última!», con su soplo y más brasas (una vez por intento)
  useEffect(() => {
    if (!enJuego || yaAnuncio.current || total < 3 || paso !== 0) return;
    const ultima = modalidad === "cajas" ? hechas.every((h, k) => h || k === n) : n + 1 >= total;
    if (!ultima) return;
    yaAnuncio.current = true;
    sonarUltima();
    setAnuncioUltima(true);
  }, [enJuego, n, paso, hechas, total, modalidad]);
  // (el compañero anima después del anuncio grande, no encima)
  useEffect(() => {
    if (!anuncioUltima) return;
    const t = window.setTimeout(() => reaccionar("ultima"), 1600);
    return () => window.clearTimeout(t);
  }, [anuncioUltima]);
  // el compañero saluda al abrir la práctica (una vez, y no detrás de «Así se juega»)
  useEffect(() => {
    if (saludo.current || resultado || ayuda || enFicha) return;
    const t = window.setTimeout(() => {
      saludo.current = true;
      reaccionar("inicio");
    }, 700);
    return () => window.clearTimeout(t);
  }, [resultado, ayuda, enFicha]);
  // (17-dic) con cada actividad nueva el compañero la presenta y después mira atento cómo responde (después del saludo;
  // con el tutor, después de su ficha)
  useEffect(() => {
    if (!enJuego || devolucion || !saludo.current || ayuda || enFicha) return;
    const t = window.setTimeout(() => reaccionar("pregunta"), 380);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enJuego, n, clavePaso, ayuda, enFicha]);
  // si se queda mucho rato en una actividad, el compañero le recuerda que no hay prisa (y la pista, si la puede pedir)
  useEffect(() => {
    if (!enJuego || devolucion) return;
    const t = window.setTimeout(() => reaccionar("espera", { conPista: intento.pistas && !pista }), 45_000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enJuego, devolucion, n, clavePaso, pista]);
  useEffect(() => {
    if (!anuncioUltima) return;
    const t = window.setTimeout(() => setAnuncioUltima(false), 1500);
    return () => window.clearTimeout(t);
  }, [anuncioUltima]);

  // los puntos de cada actividad empiezan de cero (los ×2 de la ruleta y de las cajas doblan los de la actividad)
  useEffect(() => {
    puntosDeEsta.current = 0;
  }, [n]);

  // el reloj de la modalidad: corre desde que se ve el paso (con la explicación abierta, no)
  useEffect(() => {
    if (portada || ayuda || resultado || n >= total) {
      setInicio(null);
      return;
    }
    setInicio(Date.now());
  }, [n, paso, portada, ayuda, resultado, total]);

  const cerrarAyuda = () => {
    if (vista) conocer(claveForma(vista));
    setAyuda(null);
  };

  const terminar = useCallback(async () => {
    setFin((f) => f ?? Date.now());
    setEnviando(true);
    setError(null);
    try {
      const r = await conReintentos(() => terminarIntento(intento.id), setConexion);
      setResultado(r);
      setVuelta(vueltaDe(intento, r.segunda, 1));
    } catch (e: any) {
      setError(e?.message || "No se pudo guardar. Revisa tu conexión e inténtalo otra vez.");
    } finally {
      setEnviando(false);
    }
  }, [intento]);

  // al volver a un intento ya respondido entero, se va directo al resultado
  useEffect(() => {
    if (n >= total && !resultado && !enviando) void terminar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const festejar = (texto: string) => {
    setFestejo(texto);
    window.setTimeout(() => setFestejo((f) => (f === texto ? null : f)), 1700);
  };

  /** Las chispas de un acierto: salen de donde tocó (si fue hace un momento), si no del botón «Comprobar» o del centro. */
  const estallar = (fuerza: number, nivel: number) => {
    let x = window.innerWidth / 2;
    let y = window.innerHeight * 0.45;
    const t = toque.current;
    if (t && Date.now() - t.t < 4000) {
      x = t.x;
      y = t.y;
    } else {
      const b = document.querySelector<HTMLElement>('[data-testid="comprobar"]')?.getBoundingClientRect();
      if (b && b.width) {
        x = b.left + b.width / 2;
        y = b.top + b.height / 2;
      }
    }
    chispas.current?.estallar(x, y, fuerza, TONO_CHISPAS[nivel]);
  };

  /** Una sacudida suave de la actividad (la respuesta salió mal: sin castigo, solo se nota). */
  const sacudir = () => {
    if (quieto || !escena.current) return;
    void animarEscena(escena.current, { x: [0, -9, 8, -6, 4, -2, 0] }, { duration: 0.42, ease: "easeInOut" });
  };

  /** Empezar desde la portada: «Contra el reloj» cuenta 3, 2, 1; las demás se encienden con un soplo y chispas. */
  const empezar = (boton?: HTMLElement | null) => {
    if (modalidad === "reloj") {
      setCuenta(3);
      return;
    }
    sonarInicio();
    const b = boton?.getBoundingClientRect();
    if (b) chispas.current?.estallar(b.left + b.width / 2, b.top + b.height / 2, 0.6, 30);
    desde.current = Date.now();
    setPortada(false);
  };
  const arrancar = () => {
    setCuenta(null);
    desde.current = Date.now();
    setPortada(false);
  };

  /**
   * (27-dic) Dos toques seguidos no hacen dos cosas: cuando cambia lo que hay debajo del dedo (sale la corrección, entra otra
   * actividad, se cierra «Así se juega»), los toques de ese instante no cuentan. Sin esto, el segundo toque en «Continuar»
   * contestaba la actividad siguiente, y el segundo en «Comprobar» cerraba la corrección sin leerla.
   */
  const sinToques = useRef(0);
  const conHoja = !!devolucion && !callada;
  useLayoutEffect(() => {
    sinToques.current = performance.now() + (conHoja ? 450 : 650);
  }, [n, clavePaso, conHoja, portada, eligiendo, enRuleta, enFicha, ayuda, resultado, vuelta, cuenta == null]);

  // la cuenta 3, 2, 1, «¡Ya!» (un toque la salta)
  useEffect(() => {
    if (cuenta == null) return;
    sonarCuenta(cuenta === 0);
    const t = window.setTimeout(() => (cuenta > 0 ? setCuenta(cuenta - 1) : arrancar()), cuenta > 0 ? 720 : 480);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cuenta]);

  const enviar = async (r: RespuestaPractica) => {
    if (enviando || devolucion) return;
    const rapido = inicio != null && Date.now() - inicio <= RELOJ_SEGUNDOS * 1000;
    setEnviando(true);
    setError(null);
    // (la misma clave en todos los reenvíos: el servidor no la cuenta dos veces)
    const clave = claveRespuesta(n, paso);
    try {
      const d = await conReintentos(() => (segunda ? responderSegunda(intento.id, intento.items[n].n, segunda.k, [...dadas.current, r]) : responder(intento.id, n, r, clave)), setConexion);
      if (segunda) {
        dadas.current = d.terminada ? [] : [...dadas.current, r];
        if (d.terminada) segunda.alResponder(intento.items[n].n, corregida(d.puntajeActividad));
      } else if (d.terminada && intento.modo === "cuenta" && vista?.pieza !== "explica" && !corregida(d.puntajeActividad)) faltaCorregir.current = true;
      // (una letra de «Adivina la palabra» que no está no es un error: es parte del juego)
      const letra = !!d.siguiente && vista?.formato === "adivina" && !(d.correccion as { palabra?: string | null }).palabra;
      // (entre cruce y cruce del laberinto y entre pareja y pareja de la carrera tampoco se abre el panel: el error sí
      // cuenta, pero se ve en la misma pantalla y sigue sola)
      const pasoCallado = !!d.siguiente && (vista?.formato === "laberinto" || vista?.formato === "carrera");
      setCallada(letra || pasoCallado);
      setDevolucion(d);
      // lo que salió mal o a medias se junta para repasarlo al final (las letras sueltas no)
      if (!d.bien && !letra && vista && (d.explica || d.apoyo)) {
        const f: FalloRepaso = {
          clave: `${n}.${paso}`,
          forma: nombreForma(vista),
          pregunta: preguntaDe(vista),
          contexto: contextoDe(vista),
          explica: d.explica,
          apoyo: d.apoyo,
          ref: d.ref,
          medio: d.puntaje >= 0.5,
        };
        setFallos((fs) => (fs.some((x) => x.clave === f.clave) ? fs : [...fs, f]));
      }
      // los puntos: los del paso y, según la modalidad, los de más (nunca cambian la nota)
      const base = letra ? (d.bien ? 2 : 0) : Math.round(d.puntaje * 10);
      // (en la segunda oportunidad no hay racha)
      const s = d.bien ? (segunda ? 1 : seguidas + 1) : letra ? seguidas : 0;
      setSeguidas(s);
      // lo que se oye y se ve: el acierto sube de tono con la racha y suelta chispas; el error sacude suave (sin castigo)
      const nivel = nivelDeRacha(s);
      if (d.bien) {
        sonarBien(s);
        estallar(letra ? 0.18 : 0.32 + 0.17 * nivel, nivel);
      } else if (d.puntaje >= 0.5 || letra) sonarMedio();
      else {
        sonarMal();
        sacudir();
        if (!quieto) setVineta({ k: Date.now(), tono: "mal" });
      }
      if (d.bien && (s === 3 || s === 5 || s === 10)) {
        sonarRacha(s);
        if (!quieto) setVineta({ k: Date.now() + 1, tono: "racha" });
      }
      // el compañero reacciona a cada respuesta (a las letras sueltas, solo si hacen racha)
      if (!letra || (d.bien && (s === 3 || s === 5 || s === 10))) reaccionar(d.bien ? "bien" : d.puntaje >= 0.5 ? "medio" : "mal", { seguidas: s });
      // (las letras de «Adivina la palabra» no son respuestas: solo cuentan para la racha)
      setMarca((m) =>
        letra
          ? { ...m, mejorRacha: Math.max(m.mejorRacha, s) }
          : { aciertos: m.aciertos + (d.bien ? 1 : 0), respuestas: m.respuestas + 1, mejorRacha: Math.max(m.mejorRacha, s) },
      );
      let bono = 0;
      let aviso: string | null = null;
      if (modalidad === "racha" && d.bien) {
        bono += base * (multiplicador(s) - 1);
        if (s === 3) aviso = "¡Racha! Tus puntos valen ×2";
        else if (s === 6) aviso = "¡Racha de fuego! Tus puntos valen ×3";
      }
      if (modalidad === "reloj" && d.bien && rapido && !sinReloj) {
        bono += RELOJ_PREMIO;
        aviso = `¡Rápido! +${RELOJ_PREMIO}`;
      }
      if (modalidad === "escalera") {
        const e = d.bien ? escalonFuego + 1 : d.puntaje >= 0.5 || letra ? escalonFuego : Math.max(0, escalonFuego - 1);
        if (e >= ESCALONES) {
          bono += ESCALERA_PREMIO;
          aviso = `¡Llegaste a la cima! +${ESCALERA_PREMIO}`;
          setEscalonFuego(0);
        } else setEscalonFuego(e);
      }
      // el concurso, la ruleta, las cajas y la sala de escape cuentan al terminar cada actividad (solo puntos)
      puntosDeEsta.current += base;
      if (d.terminada && (modalidad === "concurso" || modalidad === "ruleta" || modalidad === "cajas" || modalidad === "escape")) {
        const p = d.puntajeActividad ?? 0;
        const res = [...resultados];
        res[n] = p;
        const orden = [...completadas.filter((k) => k !== n), n];
        setResultados(res);
        setCompletadas(orden);
        // (la última del intento: el premio del concurso y la puerta de la sala de escape)
        const fin = hechas.every((h, k) => h || k === n);
        if (modalidad === "concurso") {
          const ahora = escalonDe(orden.map((k) => res[k] ?? 0), total);
          const final = fin ? premioDe(ahora, total) : null;
          if (final) {
            bono += final;
            aviso = `¡Te llevas ${final} puntos!`;
          } else if (ahora > escalon) aviso = `¡Subes a ${premioDe(ahora, total)}!`;
          setTira({ tipo: "concurso", antes: escalon, ahora, total, final });
        } else if (modalidad === "ruleta") {
          const clave = GAJOS_RULETA[gajoRuleta(intento.id, n)];
          const gano = puntosDesafio(clave, p, puntosDeEsta.current);
          if (gano) {
            bono += gano;
            aviso = `¡Desafío cumplido! +${gano}`;
          }
          setTira({ tipo: "ruleta", clave, gano });
        } else if (modalidad === "cajas") {
          const caja = premioCaja(intento.id, n, total);
          const gano = puntosCaja(caja, p, puntosDeEsta.current);
          if (gano) {
            bono += gano;
            aviso = `¡Premio! +${gano}`;
          }
          setTira({ tipo: "cajas", caja, gano, n });
        } else {
          const luces = orden.filter((k) => salioBien(res[k])).length;
          const final = fin ? escapa(luces, total) : null;
          if (final) {
            bono += ESCAPE.premio;
            aviso = `¡Escapaste! +${ESCAPE.premio}`;
          } else if (salioBien(p) && !fin) aviso = "¡Un número más!";
          setTira({ tipo: "escape", encendidas: luces, total, nueva: salioBien(p), final });
        }
      }
      if (!aviso && d.bien && (s === 3 || s === 5 || s === 10)) aviso = `¡${s} seguidas!`;
      // (el tutor y la segunda oportunidad) la actividad que se había fallado ahora salió bien: se festeja (los puntos del
      // tutor los da el servidor al final)
      if (corrige && d.terminada && corregida(d.puntajeActividad)) aviso = "¡Corregida!";
      // (en el repaso con el tutor no hay puntos de práctica: los del tutor los da el servidor al terminar. En la segunda
      // oportunidad, de ninguna clase)
      if (!corrige) {
        setPuntos((p) => p + base + bono);
        if (base + bono > 0) setGanados({ k: Date.now(), n: base + bono });
      }
      if (bono) guardarBono(claveBono, leerBono(claveBono) + bono);
      if (aviso) festejar(aviso);
    } catch (e: any) {
      setError(e?.message || "No se pudo enviar. Revisa tu conexión e inténtalo otra vez.");
      if (vista && SOLAS.has(vista.formato)) setReintento((x) => x + 1);
    } finally {
      setEnviando(false);
    }
  };

  const seguir = () => {
    if (!devolucion) return;
    const d = devolucion;
    setCallada(false);
    setDevolucion(null);
    setRespuesta(null);
    setPista(null);
    setTira(null);
    if (d.siguiente) {
      const vs = [...vistas];
      vs[n] = d.siguiente;
      setVistas(vs);
      setPaso((p) => p + 1);
      return;
    }
    const hs = [...hechas];
    hs[n] = true;
    setHechas(hs);
    setPaso(0);
    if (modalidad === "cajas") {
      // (abre las cajas: se vuelve a las cajas hasta abrirlas todas; el orden lo eligió el alumno)
      if (hs.every(Boolean)) {
        setN(total);
        void terminar();
      } else setEligiendo(true);
      return;
    }
    if (n + 1 < total) setN(n + 1);
    else if (segunda) segunda.alTerminar();
    else {
      setN(total);
      void terminar();
    }
  };

  /** Un toque en la actividad. (Las que se responden con un solo toque no: ahí ya reaccionan a cómo salió. Y al escribir una respuesta larga, tampoco) */
  const alTocarFicha = (e: { target: EventTarget }) => {
    if (devolucion || enviando || !vista || (SOLAS.has(vista.formato) && vista.formato !== "adivina")) return;
    if ((e.target as Element).closest?.("button, input, [role=button], [role=grid]")) asomarse();
  };

  // las que siguen solas entre un paso y otro (con un momento para ver cómo salió)
  useEffect(() => {
    if (!devolucion || !callada) return;
    const t = window.setTimeout(seguir, esperaCallada(vista, devolucion));
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devolucion, callada]);

  const abrirCaja = (k: number) => {
    setN(k);
    setPaso(0);
    setEligiendo(false);
  };

  /** Al tocar «Salir» o el botón atrás: true si se puede cerrar ya; si hay respuestas, pregunta antes. */
  const quiereSalir = (): boolean => {
    // (con «Así se juega» abierta, el botón atrás cierra solo la explicación)
    if (ayuda) {
      cerrarAyuda();
      return false;
    }
    // (en la segunda oportunidad no hay nada que perder: la nota ya está guardada, y al salir se ve el resultado)
    if (segunda || resultado || portada || ((n === 0 || modalidad === "cajas") && !devolucion && paso === 0 && hechas.every((h) => !h))) return true;
    confirmar({
      titulo: "¿Salir de la práctica?",
      detalle: "Lo que ya respondiste queda guardado: puedes seguir hoy desde donde quedaste.",
      boton: "Salir",
      accion: () => cerrarYa(),
    });
    return false;
  };
  const salir = () => {
    if (quiereSalir()) cerrarYa();
  };
  // ir a otra página desde el resultado: la práctica se cierra y la página nueva toma el lugar de su entrada del historial
  const irDesdeResultado = (href: string, comoSalida: boolean) =>
    cerrarYa(() => {
      if (comoSalida && alSeguir) return alSeguir(href);
      if (comoSalida) alSalir();
      irDesdeCapa(href);
    });

  const progreso = useMemo(() => {
    const hechasN = hechas.filter(Boolean).length;
    const parcial = vista && "pasos" in vista && typeof (vista as any).pasos === "number" && (vista as any).pasos > 0 ? (vista as any).paso / (vista as any).pasos : 0;
    return Math.min(1, (hechasN + (devolucion && !devolucion.siguiente ? 1 : parcial)) / Math.max(1, total));
  }, [hechas, vista, devolucion, total]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      // (el botón que se usó ya no está: el tabulador sigue en esta ventana, no en la página que quedó tapada)
      if (e.key === "Tab" && document.activeElement === document.body) marco.current?.focus({ preventScroll: true });
      if (ayuda || e.key !== "Enter" || e.shiftKey || (e.target as HTMLElement)?.tagName === "TEXTAREA" || (e.target as HTMLElement)?.tagName === "BUTTON") return;
      if (devolucion) {
        e.preventDefault();
        seguir();
      } else if (respuesta && vista && !SOLAS.has(vista.formato)) {
        e.preventDefault();
        void enviar(respuesta);
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  const item = n < total ? intento.items[n] : null;
  const IconoForma = vista ? iconoForma(vista) : null;
  // (frases enteras, no armadas por pedazos: así el traductor las encuentra completas en cada lengua)
  const nLeccion = intento.leccion?.n;
  const etiquetaModo =
    intento.modo === "mision"
      ? `Práctica final · ${intento.materia.titulo}`
      : intento.modo === "reto"
        ? nLeccion != null
          ? `Lección ${nLeccion} · Reto de dominio`
          : "Reto de dominio"
        : intento.modo === "cuenta"
          ? nLeccion != null
            ? `Lección ${nLeccion} · Cuenta para tu nota`
            : "Cuenta para tu nota"
          : nLeccion != null
            ? `${NOMBRE_MODO[intento.modo]} · Lección ${nLeccion}`
            : NOMBRE_MODO[intento.modo];
  // lo que logró en la modalidad (se ve en el resultado, junto a los puntos)
  const logro =
    modalidad === "concurso"
      ? premioDe(escalon, total)
        ? `Premio del concurso: ${premioDe(escalon, total)} puntos`
        : "El concurso terminó sin premio"
      : modalidad === "ruleta"
        ? `Desafíos cumplidos: ${completadas.filter((k) => salioBien(resultados[k])).length} de ${total}`
        : modalidad === "cajas"
          ? `Cajas con premio: ${completadas.filter((k) => salioBien(resultados[k])).length} de ${total}`
          : modalidad === "escape"
            ? escapa(encendidas, total)
              ? "¡Escapaste de la sala!"
              : `Casi: la puerta siguió cerrada (${encendidas} de ${total} números)`
            : null;
  // (la ruleta: el desafío de la actividad en juego)
  const claveDesafio = modalidad === "ruleta" && enJuego ? GAJOS_RULETA[gajoRuleta(intento.id, n)] : null;
  const ultimaActividad = modalidad === "cajas" ? hechas.every((h, k) => h || k === n) : n + 1 >= total;
  // las brasas del fondo: pocas al empezar, más con cada acierto seguido y muchas si dominó
  const intensidad = resultado ? (resultado.puntaje >= PRACTICAS.domina ? 1 : 0.3) : portada ? 0.3 : Math.min(1, 0.1 + seguidas * 0.09 + (enJuego && ultimaActividad && total > 2 ? 0.25 : 0));
  const nivelLlama = nivelDeRacha(seguidas);
  // la escena con los personajes: en la portada más grande; en los juegos que necesitan la pantalla, más baja, y también
  // al corregir algo que no salió (así la corrección queda a la vista encima de la hoja) o si la actividad cabe justa
  const verEscena = !resultado && cuenta == null && !enFicha;
  const escenaCompacta = portada
    ? !!segunda && !cabeAlta
    : eligiendo || enRuleta || (!!devolucion && !devolucion.bien) || (!!vista && (!cabeAlta || COMPACTAS.has(vista.formato) || PIEZAS_COMPACTAS.has(vista.pieza)));
  const marcaFinal =
    enteroAqui && desde.current != null && fin != null && marca.respuestas > 0 ? { ...marca, segundos: Math.max(1, Math.round((fin - desde.current) / 1000)) } : null;
  if (vuelta) {
    const sigue = vueltaDe(intento, resultado?.segunda, vuelta.k + 1, repasadas);
    return (
      <Reproductor
        key={vuelta.k}
        intento={{ ...intento, items: vuelta.items, modalidad: "camino", pistas: false }}
        alSalir={() => setVuelta(null)}
        segunda={{ k: vuelta.k, otra: !!sigue, alResponder: (k, bien) => setRepasadas((x) => ({ ...x, [k]: bien })), alTerminar: () => setVuelta(sigue) }}
      />
    );
  }
  const contenido = (
    <div
      ref={marco}
      tabIndex={-1}
      className="fixed inset-0 z-50 bg-ac-fondo text-ac-texto font-ac-ui flex flex-col isolate outline-none"
      role="dialog"
      aria-modal="true"
      aria-label={segunda ? "Segunda oportunidad" : intento.titulo}
      data-testid="reproductor"
      data-modalidad={modalidad}
      data-segunda={segunda?.k}
      onPointerDownCapture={(e) => {
        toque.current = { x: e.clientX, y: e.clientY, t: Date.now() };
      }}
      onClickCapture={(e) => {
        if (performance.now() < sinToques.current) e.stopPropagation();
      }}
    >
      <FondoDeBrasas intensidad={intensidad} />
      {/* arriba: salir, la llama de avance, la modalidad, la racha y los puntos. (27-dic) En el teléfono caben todos desde
          320 px, también con tres cifras: la barra cede sitio y la bocina queda en su margen */}
      <div className="shrink-0 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
        <div className="max-w-xl mx-auto flex items-center gap-1.5 min-[420px]:gap-2">
          <button type="button" onClick={salir} className="ac-btn-sec !min-h-0 h-10 !mb-[3px] shrink-0 !pl-2 !pr-3 !gap-1 !text-[14px] !text-ac-texto" aria-label={segunda ? "Salir del repaso" : "Salir de la práctica"} data-testid="salir-practica">
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            <span>Salir</span>
          </button>
          <div className="flex-1 min-w-[40px] relative h-3 rounded-full bg-ac-sup-2 ring-1 ring-ac-borde/60 overflow-visible" role="progressbar" aria-valuenow={Math.round(progreso * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Avance">
            <motion.div
              className={`absolute inset-y-0 left-0 rounded-full overflow-hidden bg-gradient-to-r ${nivelLlama >= 3 ? "from-[#FFDA70] via-[#FF8A24] to-ac-info-b" : nivelLlama >= 1 ? "from-[#FFDA70] via-[#FF8A24] to-[#DE431D]" : "from-[#9161DA] to-ac-pri"}`}
              initial={false}
              animate={{ width: `${Math.max(4, progreso * 100)}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            >
              {/* el brillo que recorre la barra */}
              {!quieto && (
                <motion.span
                  className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  initial={{ x: "-120%" }}
                  animate={{ x: "320%" }}
                  transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }}
                  aria-hidden
                />
              )}
            </motion.div>
            <motion.span className="absolute -top-[7px]" initial={false} animate={{ left: `calc(${Math.max(4, progreso * 100)}% - 14px)` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} aria-hidden>
              <LlamaViva nivel={nivelLlama} className="w-7 h-7" />
            </motion.span>
          </div>
          {!portada && !resultado && modalidad === "reloj" && !sinReloj && <RelojDeArriba inicio={inicio} parado={!!devolucion || enviando} />}
          {!portada && !resultado && modalidad === "escalera" && <EscaleraDeArriba escalon={escalonFuego} />}
          {!portada && !resultado && modalidad === "racha" && <RachaDeArriba seguidas={seguidas} />}
          {!portada && !resultado && modalidad === "concurso" && <ConcursoDeArriba total={total} escalon={escalon} />}
          {!portada && !resultado && modalidad === "ruleta" && <RuletaDeArriba clave={claveDesafio} />}
          {!portada && !resultado && modalidad === "cajas" && <CajasDeArriba abiertas={hechas.filter(Boolean).length} total={total} />}
          {!portada && !resultado && modalidad === "escape" && <CandadoDeArriba encendidas={encendidas} total={total} />}
          {!portada && !resultado && modalidad !== "racha" && <Seguidas n={seguidas} cede={modalidad !== "camino"} />}
          <span className={`relative shrink-0 ${corrige ? "hidden" : ""}`}>
            <motion.span key={puntos} initial={quieto ? false : { scale: 1.35 }} animate={{ scale: 1 }} className="block min-w-[32px] min-[420px]:min-w-[40px] text-right font-extrabold text-[16px] text-ac-fuego tabular-nums" aria-label={`${puntos} puntos`} data-testid="puntos">
              {puntos}
            </motion.span>
            {/* el «+N» que sube */}
            <AnimatePresence>
              {ganados && !quieto && (
                <motion.span
                  key={ganados.k}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: [0, 1, 1, 0], y: -24 }}
                  transition={{ duration: 1.1, times: [0, 0.15, 0.7, 1], ease: "easeOut" }}
                  onAnimationComplete={() => setGanados((g) => (g?.k === ganados.k ? null : g))}
                  className="pointer-events-none absolute right-0 top-0 text-sm font-extrabold text-ac-fuego drop-shadow tabular-nums"
                  aria-hidden
                  data-testid="ganados"
                >
                  +{ganados.n}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
          <button
            type="button"
            onClick={() => {
              cambiarSonido(!sonido);
              setSonido(!sonido);
            }}
            className="w-9 h-9 -mr-2 min-[420px]:mr-0 shrink-0 rounded-full flex items-center justify-center text-ac-tenue hover:bg-ac-sup-2"
            aria-label={sonido ? "Silenciar los sonidos" : "Activar los sonidos"}
          >
            {sonido ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* (18-dic) la escena: la llama (o el tutor) y el compañero, en su rincón de la biblioteca */}
      {verEscena && (
        <div ref={cajaEscena} className="fj-escena shrink-0 px-4 pt-3">
          <div className="max-w-xl mx-auto">
            <EscenaPractica
              anfitrion={anfitrion}
              companero={actorCompanero}
              reaccion={reaccion}
              asomo={asomo}
              pieza={vista?.pieza ?? null}
              formato={vista?.formato ?? null}
              tocable={!(vista && CALLADAS.has(vista.formato))}
              compacta={escenaCompacta}
              grande={portada && !segunda}
              dichos={esTutor ? DICHOS_TUTOR : segunda ? DICHOS_SEGUNDA : undefined}
              todoLoDice={esTutor ? "anfitrion" : undefined}
              corrige={corrige}
              nombreAnfitrion={esTutor ? (tutor.esBernabe ? "Bernabé, tu tutor" : "Tu tutor") : undefined}
              dibujarAnfitrion={
                esTutor && !tutorPintado
                  ? (p) => <Personaje2D aspecto={tutor.aspecto} alto={p.alto} encuadre="medio" vivo acompana sinFondo estado={p.estado} reaccion={p.reaccion} etiqueta={tutor.esBernabe ? "Bernabé, tu tutor" : "Tu tutor"} />
                  : undefined
              }
            />
          </div>
        </div>
      )}

      {/* en medio: la actividad */}
      <div className="relative flex-1 min-h-0 flex flex-col">
      <div ref={zona} className="flex-1 overflow-y-auto overscroll-contain" data-zona-practica="" onClickCapture={tocar} onPointerDown={tocar} onTouchMove={tocar} onWheel={tocar} onKeyDown={tocar}>
        <div ref={escena} className="max-w-xl mx-auto px-4 pt-4 pb-6">
          {intento.prueba && <p className="mb-3 rounded-xl bg-ac-info-f/60 border border-ac-info-b/30 px-3 py-2 text-xs text-ac-info-t ">Vista de la Administración: pruebas la práctica y nada cuenta.</p>}
          <AnimatePresence>{conexion && <AvisoConexion key="conexion" estado={conexion} />}</AnimatePresence>
          {portada && segunda ? (
            // (se mide como una actividad: en un teléfono bajito, que su nota ya está guardada se lee antes que nada)
            <div ref={alEntrar} data-actividad="portada">
              <PortadaSegunda k={segunda.k} items={intento.items} />
            </div>
          ) : portada && !resultado ? (
            <motion.div initial={quieto ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center pt-4" data-testid="portada-practica">
              {/* (18-dic) la llama y el compañero saludan arriba, en la escena; aquí, de qué se trata */}
              <span className={`ac-chip ${intento.modo === "reto" ? "!border-ac-oro/60 !text-ac-casi-t" : "!text-ac-pri-texto"}`}>
                {intento.modo === "mision" ? <Flag className="w-4 h-4" aria-hidden /> : intento.modo === "reto" ? <Crown className="w-4 h-4" aria-hidden /> : <Flame className="w-4 h-4 text-ac-fuego" fill="currentColor" fillOpacity={0.3} aria-hidden />}
                {etiquetaModo}
              </span>
              <h2 className="mt-3 ac-h-pantalla">{intento.titulo}</h2>
              {(intento.modo === "mision" || intento.modo === "reto") && <p className="mt-2 ac-texto text-ac-texto-2 max-w-md mx-auto">{intento.subtitulo}</p>}
              <p className="mt-2 text-sm font-semibold text-ac-texto-2">
                {total === 1
                  ? "1 actividad"
                  : intento.modo === "mision"
                    ? formas > 1
                      ? `${total} actividades · ${formas} formas de jugar de todas las lecciones`
                      : `${total} actividades de todas las lecciones`
                    : formas > 1
                      ? `${total} actividades · ${formas} formas de jugar`
                      : (
                        // (como texto de la página y no como plantilla: «actividades» sola sí entra en los catálogos)
                        <>{total} actividades</>
                      )}
              </p>
              {intento.modo === "mision" && (
                <p className="mt-1 text-[13px] text-ac-tenue">Trae de cada lección lo que más te cuesta. Vale tu mejor intento.</p>
              )}
              {/* el mapa del camino: una parada por actividad, con su forma de jugar, hasta la llama de la meta
                  (en «Abre las cajas» no: lo que hay en cada caja es sorpresa) */}
              {modalidad !== "cajas" && total > 1 && (
                <div className="mt-4 [container-type:inline-size]" data-testid="mapa-camino">
                  {/* (cabe entero en cualquier teléfono: las paradas se achican y, si son muchas, van en dos filas) */}
                  <ol
                    className="flex flex-wrap items-center justify-center gap-y-2 py-1"
                    aria-label="El camino de esta práctica"
                    style={{ "--lado": `min(36px, calc((100cqi - ${total > 9 ? 0 : 52}px) / ${total > 9 ? Math.ceil((total + 1) / 2) : total} - 8px))` } as CSSProperties}
                  >
                    {intento.items.map((it, k) => {
                      const Icono = iconoForma(it.vista);
                      return (
                        <li key={k} className="flex items-center">
                          {k > 0 && <motion.span className="w-2 h-0.5 rounded-full bg-ac-borde-f origin-left" initial={quieto ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.12 + k * 0.05 }} aria-hidden />}
                          <motion.span
                            initial={quieto ? false : { scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 420, damping: 17, delay: 0.15 + k * 0.05 }}
                            className="w-[var(--lado)] h-[var(--lado)] rounded-full bg-ac-pri-suave text-ac-pri-texto ring-1 ring-ac-borde-f flex items-center justify-center"
                            role="img"
                            aria-label={nombreForma(it.vista)}
                            title={nombreForma(it.vista)}
                          >
                            <Icono className="w-[46%] h-[46%]" />
                          </motion.span>
                        </li>
                      );
                    })}
                    <li className="flex items-center">
                      <span className="w-2 h-0.5 rounded-full bg-ac-borde-f" aria-hidden />
                      <motion.span
                        initial={quieto ? false : { scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.2 + total * 0.05 }}
                        className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FFDA70]/35 to-[#DE431D]/25 ring-2 ring-ac-fuego/70 flex items-center justify-center"
                        role="img"
                        aria-label="La meta"
                        title="La meta"
                      >
                        <LlamaViva nivel={intento.modo === "reto" ? 3 : 1} className="w-7 h-7" />
                      </motion.span>
                    </li>
                  </ol>
                </div>
              )}
              {intento.modo === "cuenta" && !intento.prueba && <p className="mt-1 text-sm text-ac-tenue">Vale tu mejor intento: la puedes repetir cuando quieras.</p>}
              {intento.modo !== "reto" && (
                <TarjetaModalidad modalidad={modalidad}>
                  {modalidad === "concurso" ? <EscaleraDePremios total={total} escalon={0} /> : modalidad === "escape" ? <Candado intentoId={intento.id} total={total} encendidas={0} /> : null}
                </TarjetaModalidad>
              )}
              {/* (18-dic) con quién practica: uno de los animales, o sin compañero (la llama siempre está) */}
              {!esTutor && (
                <ElegirCompanero
                  className="mt-5"
                  elegido={conCompanero ? elegido : null}
                  alElegir={(id) => {
                    cambiarCompanero(!!id);
                    setConCompanero(!!id);
                    if (id) guardarCompanero(id);
                  }}
                />
              )}
            </motion.div>
          ) : resultado && esTutor ? (
            <ResultadoDelTutor
              r={resultado}
              aspecto={tutor.aspecto}
              esBernabe={tutor.esBernabe}
              fallos={fallos}
              alEstallar={(x, y, fuerza, tono) => chispas.current?.estallar(x, y, fuerza, tono)}
              alSalir={() => cerrarYa()}
              alOtraVez={alOtraVez}
              alIr={irDesdeResultado}
            />
          ) : resultado ? (
            <Resultado
              r={resultado}
              intento={intento}
              puntos={puntos}
              logro={logro}
              marca={marcaFinal}
              fallos={fallos}
              corregido={<LoCorregido de={resultado.segunda?.length ?? 0} repasadas={repasadas} />}
              alEstallar={(x, y, fuerza, tono) => chispas.current?.estallar(x, y, fuerza, tono)}
              alSalir={() => cerrarYa()}
              alOtraVez={alOtraVez}
              alIr={irDesdeResultado}
            />
          ) : eligiendo ? (
            <motion.div key="cajas" initial={quieto ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <PantallaCajas intento={intento} hechas={hechas} resultados={resultados} alAbrir={abrirCaja} alEstallar={(x, y) => chispas.current?.estallar(x, y, 0.55, TONO_CHISPAS[0])} />
            </motion.div>
          ) : enFicha && fichaTutor ? (
            <FichaDelTutor
              key={`ficha-${n}`}
              ficha={fichaTutor}
              n={n}
              total={total}
              aspecto={tutor.aspecto}
              esBernabe={tutor.esBernabe}
              alSeguir={() => {
                // (lo que dijo el tutor en la actividad anterior no se repite al volver: empieza callado)
                setReaccion(null);
                setFichasLeidas((f) => [...f, n]);
              }}
            />
          ) : enRuleta ? (
            <PantallaRuleta key={`ruleta-${n}`} intentoId={intento.id} n={n} total={total} alJugar={() => setGiradas((g) => [...g, n])} />
          ) : vista && item ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${n}-${clavePaso}`}
                ref={alEntrar}
                data-actividad={n}
                initial={quieto ? false : { opacity: 0, x: 36, scale: 0.97 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={quieto ? undefined : { opacity: 0, x: -36, scale: 0.97, transition: { duration: 0.14 } }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              >
                <div className="flex items-center gap-2 mb-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setAyuda("ver")}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-ac-pri-suave text-ac-pri-texto pl-2.5 pr-2 h-8 text-[13px] font-bold"
                    aria-label={`${nombreForma(vista)}: ver cómo se juega`}
                    data-testid="forma"
                  >
                    {IconoForma && <IconoForma className="w-3.5 h-3.5" />}
                    {nombreForma(vista)}
                    <CircleHelp className="w-3.5 h-3.5 opacity-70" />
                  </button>
                  <span className="shrink-0 text-xs text-ac-texto-2">{modalidad === "cajas" ? `Caja ${n + 1}` : `${n + 1}/${total}`}</span>
                  {item.leccion && <span className="text-xs text-ac-texto-2 truncate">· {item.leccion}</span>}
                </div>
                {claveDesafio && (
                  <p
                    className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] leading-[18px] font-bold ${claveDesafio === "oro" ? "bg-[linear-gradient(135deg,#ffe9a3,#e5a11a)] text-[#3a1500]" : "bg-ac-pri-suave text-ac-pri-texto "}`}
                    data-testid="desafio-actividad"
                  >
                    <ShipWheel className="w-3.5 h-3.5 shrink-0" /> {claveDesafio === "oro" ? DESAFIOS.oro.breve : `Desafío: ${DESAFIOS[claveDesafio].breve}`}
                  </p>
                )}
                {consignaArriba(vista) && (
                  <motion.p key={consignaArriba(vista)} initial={quieto || paso === 0 || !MISMA_PANTALLA.has(vista.formato) ? false : { opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.24 }} className="ac-pregunta mb-4" data-solo-fijos>
                    {consignaArriba(vista)}
                  </motion.p>
                )}
                {intento.pistas && !devolucion && (
                  <div className="mb-3">
                    {pista ? (
                      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-ac-pri-suave px-3.5 py-2.5">
                        <p className="text-[13px] leading-[18px] font-bold text-ac-pri-texto flex items-center gap-1.5">
                          <Lightbulb className="w-4 h-4" /> {esTutor ? "La ayuda de tu tutor: lo dice la lección" : "Pista: lo dice la lección"}
                        </p>
                        <p className="mt-0.5 font-ac-lectura text-[16px] leading-[25px] first-letter:uppercase" data-solo-fijos>
                          {pista}
                        </p>
                      </motion.div>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            setPista((await pedirPista(intento.id, n)).apoyo);
                            reaccionar("pista");
                          } catch (e: any) {
                            setError(e?.message || "No se pudo traer la pista.");
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ac-pri-texto  hover:underline"
                        data-testid="pista"
                      >
                        <Lightbulb className="w-4 h-4 shrink-0" />
                        {/* (un solo bloque de texto: así lo de entre paréntesis sigue en la misma línea y no hace otra columna) */}
                        <span className="text-left">
                          {esTutor ? (
                            <>
                              Pedir ayuda a tu tutor<span className="font-normal text-ac-texto-2"> (con ayuda vale hasta 2 puntos)</span>
                            </>
                          ) : (
                            <>
                              Ver una pista{intento.modo === "cuenta" && <span className="font-normal text-ac-texto-2"> (esta actividad valdrá la mitad)</span>}
                            </>
                          )}
                        </span>
                      </button>
                    )}
                  </div>
                )}
                {/* la actividad: su contenido queda en español y solo se traducen sus textos fijos (ver SOLO_FIJOS) */}
                <div data-solo-fijos onClick={alTocarFicha} onInput={alTocarFicha}>
                  <BarreraPieza key={`${n}-${clavePaso}`} alReintentar={() => setReintento((x) => x + 1)}>
                    <Pieza
                      key={`${n}-${clavePaso}-${reintento}`}
                      vista={vista}
                      correccion={devolucion?.correccion ?? null}
                      devolucion={devolucion}
                      bloqueado={!!devolucion || enviando}
                      alCambiar={setRespuesta}
                      alEnviar={(r) => void enviar(r)}
                      alSeguir={devolucion && callada ? seguir : undefined}
                    />
                  </BarreraPieza>
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-ac-texto-2 gap-3">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p>Guardando tu práctica…</p>
            </div>
          )}
          {error && (
            <div className="mt-4 rounded-xl border border-ac-mal-b/40 bg-ac-mal-f/60 px-3 py-2 text-sm" role="alert">
              {error}
              {n >= total && !resultado && (
                <button type="button" onClick={() => void terminar()} className="ml-2 font-semibold underline">Intentar otra vez</button>
              )}
            </div>
          )}
          <i ref={final} className="fj-final" aria-hidden />
        </div>
      </div>
      {vista && !portada && !resultado && !eligiendo && !enFicha && !enRuleta && (!devolucion || callada) && (
        <HayMas
          zona={zona}
          final={final}
          alPie={SOLAS.has(vista.formato)}
          alTocar={() => {
            tocar();
            const caja = zona.current;
            // (con el teléfono acostado baja menos: ningún renglón se salta)
            if (caja) llevar(caja, caja.scrollTop + Math.min(caja.clientHeight * 0.7, caja.clientHeight - 85));
          }}
          alDeslizar={(dy) => {
            tocar();
            zona.current?.scrollBy(0, dy);
          }}
        />
      )}
      </div>

      {/* abajo: empezar, comprobar o la devolución. (26-dic) «Empezar» va donde después están «Comprobar» y «Continuar»: siempre
          a la vista. Está aparte de ellos para que se quite en el mismo momento en que entra la actividad, que se mide antes de verse */}
      {portada && !resultado && (
        <div className="shrink-0 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="max-w-xl mx-auto">
            <button
              type="button"
              onClick={(e) => empezar(e.currentTarget)}
              disabled={cuenta != null}
              className="ac-btn w-full min-h-[56px] text-[17px]"
              data-testid="empezar-portada"
            >
              <Play className="w-5 h-5" fill="currentColor" aria-hidden /> {segunda ? "Repasar ahora" : intento.modo === "mision" ? "Empezar la práctica final" : "Empezar"}
            </button>
            {segunda && (
              <button type="button" onClick={salir} className="mt-1 w-full h-11 rounded-2xl font-semibold text-ac-texto-2 hover:bg-ac-sup-2" data-testid="segunda-saltar">
                Ver mi resultado
              </button>
            )}
          </div>
        </div>
      )}
      <AnimatePresence initial={false}>
        {devolucion && callada ? null : devolucion ? (
          <Devolucion_
            key="d"
            d={devolucion}
            alSeguir={seguir}
            ultimo={ultimaActividad}
            extra={tira && devolucion.terminada ? <TiraModalidad tira={tira} intentoId={intento.id} /> : null}
            tituloBien={tira?.tipo === "concurso" && tira.ahora > tira.antes ? "¡Respuesta correcta!" : null}
            tituloMedio={corrige && devolucion.terminada && corregida(devolucion.puntajeActividad) ? "Corregida: mira el detalle que faltó" : null}
            boton={modalidad === "cajas" && !devolucion.siguiente && !ultimaActividad ? "Volver a las cajas" : (segunda?.otra || faltaCorregir.current) && !devolucion.siguiente ? "Continuar" : null}
            tonoActividad={vista?.formato === "laberinto" || vista?.formato === "carrera"}
          />
        ) : vista && !resultado && !portada && !SOLAS.has(vista.formato) ? (
          <motion.div key="c" initial={false} className="shrink-0 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="max-w-xl mx-auto">
              <button
                type="button"
                disabled={!respuesta || enviando}
                onClick={() => respuesta && void enviar(respuesta)}
                className="ac-btn w-full min-h-[56px] text-[17px]"
                data-testid="comprobar"
              >
                {enviando ? (conexion === "sin-red" ? "Esperando la señal…" : "Revisando…") : "Comprobar"}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* el festejo de los aciertos seguidos y de los premios de la modalidad */}
      <AnimatePresence>
        {festejo && (
          <motion.div
            key={festejo}
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="pointer-events-none fixed left-1/2 top-24 -translate-x-1/2 z-[80] rounded-full bg-[linear-gradient(135deg,#ffda70,#ff8a24,#de431d)] text-[#3a1500] px-5 py-2 font-extrabold text-lg shadow-xl flex items-center gap-2 whitespace-nowrap"
            aria-live="polite"
          >
            <Flame className="w-5 h-5" fill="currentColor" /> {festejo}
          </motion.div>
        )}
      </AnimatePresence>

      {/* (6-dic) el anuncio de la última actividad */}
      <AnimatePresence>
        {anuncioUltima && (
          <motion.div
            key="ultima"
            className="pointer-events-none fixed inset-x-0 top-[30%] z-[75] flex justify-center"
            initial={quieto ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={quieto ? { opacity: 0 } : { opacity: 0, scale: 1.25, y: -30 }}
            transition={{ type: "spring", stiffness: 380, damping: 16 }}
            aria-live="polite"
            data-testid="anuncio-ultima"
          >
            <span className="rounded-3xl bg-[linear-gradient(135deg,#ffda70,#ff8a24,#de431d)] text-[#3a1500] px-7 py-3.5 shadow-[0_18px_50px_-10px_rgba(222,67,29,0.6)] flex items-center gap-2.5">
              <LlamaViva nivel={3} className="w-9 h-9" />
              <span className="text-left leading-tight">
                <span className="block font-ac-titulo text-[28px] font-extrabold">¡La última!</span>
                <span className="block text-sm font-semibold opacity-85">Termina con todo</span>
              </span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* el borde que se enciende un momento: rojo al fallar, de fuego en las rachas */}
      {vineta && (
        <motion.div
          key={vineta.k}
          className="pointer-events-none absolute inset-0 z-[60]"
          style={{ boxShadow: vineta.tono === "mal" ? "inset 0 0 110px 8px rgba(244,63,94,0.42)" : "inset 0 0 130px 14px rgba(251,146,60,0.5)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: vineta.tono === "mal" ? 0.65 : 0.95, times: [0, 0.3, 1] }}
          onAnimationComplete={() => setVineta((v) => (v?.k === vineta.k ? null : v))}
          aria-hidden
          data-testid={`vineta-${vineta.tono}`}
        />
      )}

      {/* (contra el reloj) la cuenta 3, 2, 1 antes de empezar: un toque la salta */}
      <AnimatePresence>
        {cuenta != null && (
          <motion.button
            type="button"
            key="cuenta"
            onClick={arrancar}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[70] flex flex-col items-center justify-center bg-ac-fondo/85 backdrop-blur-sm"
            aria-label="Saltar la cuenta y empezar"
            data-testid="cuenta"
          >
            <span className="relative flex items-center justify-center w-48 h-48">
              <Timer className="absolute inset-0 m-auto w-48 h-48 text-ac-pri-texto/10" aria-hidden />
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={cuenta}
                  initial={quieto ? { opacity: 0 } : { scale: 2.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={quieto ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                  className="font-ac-titulo text-[110px] font-extrabold leading-none tabular-nums bg-gradient-to-b from-[#ff8a24] to-[#de431d] bg-clip-text text-transparent"
                  aria-live="assertive"
                >
                  {cuenta > 0 ? cuenta : "¡Ya!"}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="mt-4 text-sm text-ac-texto-2">Toca para empezar ya</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* la explicación de la forma de jugar (sola la primera vez; después, con el botón de la etiqueta) */}
      <AnimatePresence>
        {ayuda && vista && !portada && !resultado && (
          <AsiSeJuega
            key="ayuda"
            vista={vista}
            primera={ayuda === "primera"}
            figura={
              esTutor
                ? <FiguraTutor aspecto={tutor.aspecto} esBernabe={tutor.esBernabe} alto={ALTO_EXPLICA} estado="explica" />
                : <Actor id={actorCompanero ?? anfitrion} alto={ALTO_EXPLICA} estado="explica" etiqueta={actorCompanero ? `${ELENCO[actorCompanero].nombre}, tu compañero de práctica` : undefined} />
            }
            alCerrar={cerrarAyuda}
          />
        )}
      </AnimatePresence>
      {ventana}
      <Chispas ref={chispas} />
    </div>
  );
  return createPortal(contenido, document.body);
}
