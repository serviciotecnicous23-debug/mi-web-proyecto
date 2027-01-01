// «Así se juega»: la primera vez que el alumno se encuentra con una forma de jugar se le explica en grande, paso a paso
// (y la puede volver a ver con el botón de ayuda). Así nadie pierde estrellas por no entender la mecánica, que fue lo
// que le pasó a Luis con «coloca en cada recuadro». (31-dic) La explica su compañero, en una frase y en su propio renglón:
// nunca encima de los pasos.
import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import {
  Blocks,
  BookOpen,
  Briefcase,
  CalendarRange,
  ChevronsUp,
  Clapperboard,
  DoorOpen,
  Droplets,
  Flame,
  Gauge,
  Gift,
  KeyRound,
  LayoutGrid,
  Link2,
  ListOrdered,
  MapPin,
  MessageCircle,
  MoveHorizontal,
  Network,
  PencilLine,
  PenLine,
  Route,
  Scale,
  Search,
  SearchX,
  ShieldQuestion,
  ShipWheel,
  Signpost,
  SpellCheck,
  SquareDashed,
  TextCursorInput,
  Timer,
  Trophy,
  Footprints,
  Grid3x3,
  HandGrab,
  Puzzle,
  Shuffle,
  Zap,
} from "lucide-react";
import { CONSIGNA_PIEZA, NOMBRE_FORMATO, NOMBRE_MODALIDAD, NOMBRE_PIEZA, type ItemVista, type Modalidad } from "@shared/practicas";
import { GloboTutor } from "./tutor";

/** La clave de la forma de jugar de una actividad (las piezas de una sola forma usan su pieza). */
export function claveForma(v: ItemVista): string {
  return v.formato === "normal" || (v.pieza === "linea" && v.formato === "lista") ? `pieza:${v.pieza}` : v.formato;
}

/** El nombre de la forma de jugar (la etiqueta de arriba de la actividad). */
export function nombreForma(v: ItemVista): string {
  return v.formato === "normal" || (v.pieza === "linea" && v.formato === "lista") ? NOMBRE_PIEZA[v.pieza] : NOMBRE_FORMATO[v.formato];
}

/** Cómo se juega cada forma (lo que se ve la primera vez): lo que dice de ella el que la explica, en una frase, y sus pasos. */
export const FORMAS: Record<string, { icono: LucideIcon; dice: string; pasos: string[] }> = {
  relampago: { icono: Zap, dice: "Una pregunta, tres respuestas y un solo toque.", pasos: ["Lee la pregunta de la tarjeta.", "Toca la respuesta correcta: solo una de las tres lo es.", "Al instante sabes si acertaste."] },
  banco: { icono: PenLine, dice: "A la frase le faltan palabras: tráelas del banco.", pasos: ["Abajo hay un banco de palabras.", "Toca una palabra y después el espacio de la frase donde va.", "Cuando llenes todos los espacios, toca Comprobar."] },
  elige: { icono: TextCursorInput, dice: "De cada dos palabras, una le da sentido a la frase.", pasos: ["Cada espacio de la frase trae dos palabras.", "Toca la que completa bien la idea.", "Cuando elijas en todos, toca Comprobar."] },
  escribe: { icono: PencilLine, dice: "Aquí no hay opciones: la palabra la escribes tú.", pasos: ["Lee la frase: le faltan palabras.", "Escribe en cada espacio la que falta: te damos su primera letra y una raya por cada letra más.", "Las tildes y las mayúsculas no importan. Después toca Comprobar."] },
  anagrama: { icono: Shuffle, dice: "Las letras se mezclaron: arma la palabra.", pasos: ["Lee la frase: le faltan palabras y vas a llenarlas una por una.", "Las letras de la palabra que falta están revueltas: tócalas en el orden correcto.", "Si te equivocas, toca una letra puesta para quitarla. Después toca Comprobar."] },
  sopa: { icono: Grid3x3, dice: "Hay palabras escondidas entre las letras: encuéntralas.", pasos: ["Busca en la sopa las palabras de la lista: toca la primera letra y después la última (o desliza el dedo).", "Las de la frase, cuando las encuentres, tócalas para ponerlas en su espacio. Ojo: no todas van.", "Si una no aparece, tócala en la lista y te muestro dónde empieza (esa vale la mitad)."] },
  crucigrama: { icono: Puzzle, dice: "Es un crucigrama, y las pistas están en la frase.", pasos: ["Arriba está la frase: cada espacio tiene el número de su palabra en el crucigrama.", "Toca una casilla o un número y escribe: la letra pasa sola a la siguiente.", "Donde dos palabras se cruzan, la letra sirve para las dos. Después toca Comprobar."] },
  adivina: { icono: Droplets, dice: "Adivina la palabra antes de que se acabe el aceite.", pasos: ["La frase tiene un espacio: adivina la palabra que falta.", "Toca las letras: las que están aparecen en su lugar.", "Cada letra que no está gasta una gota de aceite de la lámpara: con 6 se apaga. Las 2 primeras no te bajan la nota."] },
  arma: { icono: Blocks, dice: "La idea se partió en trozos: vuelve a armarla.", pasos: ["La idea de la lección está cortada en trozos revueltos.", "Toca los trozos en el orden en que se leen, del primero al último.", "Si te equivocas, toca un trozo puesto para devolverlo. Después toca Comprobar."] },
  parejas: { icono: Link2, dice: "Cada idea tiene su pareja: ponlas juntas.", pasos: ["A la izquierda hay ideas y a la derecha, lo que les corresponde.", "Toca una idea y después su pareja: quedan con el mismo color y número.", "Cuando unas todas, toca Comprobar."] },
  "elige-pareja": { icono: Link2, dice: "Una idea a la vez: ¿cuál va con ella?", pasos: ["Arriba aparece una idea.", "Toca, de las opciones, la que le corresponde.", "Así con cada pareja, una por una."] },
  carrera: { icono: Gauge, dice: "Es una carrera sin prisa: lo que cuenta es acertar.", pasos: ["Las ideas salen de a una a la pista.", "Abajo están las que les corresponden: toca la que va con la idea de la pista.", "Cada acierto lleva la llama hacia la meta. Si te equivocas, verás la buena y sigues. El tiempo es solo un dato: no cuenta."] },
  recuadros: { icono: LayoutGrid, dice: "Cada frase tiene su grupo: ponla donde va.", pasos: ["Arriba están los recuadros: uno por cada grupo.", "Toca una frase de abajo y después el recuadro del grupo donde va.", "Cuando pongas todas, toca Comprobar."] },
  desliza: { icono: MoveHorizontal, dice: "Las frases pasan una por una: llévalas a su lado.", pasos: ["Debajo de la frase están los dos grupos, uno a cada lado.", "Desliza la frase hacia el lado de su grupo, o toca el botón del grupo.", "Así con cada frase, una por una."] },
  intruso: { icono: SearchX, dice: "Tres van juntas y una se coló: encuéntrala.", pasos: ["Aparecen cuatro frases.", "Tres son del mismo grupo y una no.", "Toca la que no va con las demás."] },
  atrapa: { icono: HandGrab, dice: "Llena la cesta, pero solo con las frases que van.", pasos: ["La cesta dice qué frases van en ella.", "Toca las que son: cada una vuela a la cesta. Las demás, déjalas fuera.", "Si te equivocas, tócala en la cesta y vuelve a su lugar. Después toca Comprobar."] },
  lista: { icono: ListOrdered, dice: "¿Qué va primero y qué va después? Ponlo en orden.", pasos: ["Los pasos están revueltos.", "Arrástralos desde el asa o muévelos con las flechas.", "Cuando estén en orden, toca Comprobar."] },
  escalones: { icono: Footprints, dice: "Vamos subiendo: en cada escalón, lo que sigue.", pasos: ["Vas a armar una escalera, del primer paso al último.", "En cada escalón, toca lo que va ahí.", "Cada escalón queda puesto y sigues con el próximo."] },
  "donde-va": { icono: SquareDashed, dice: "Un paso se perdió: ayúdalo a volver a su lugar.", pasos: ["Arriba está un paso que se salió de la lista.", "Abajo está la lista en su orden, con lugares marcados Aquí.", "Toca el lugar donde va ese paso."] },
  "verdad-o-error": { icono: Scale, dice: "Lee con calma y decide: ¿es verdad o es un error?", pasos: ["Lee la afirmación.", "Toca Verdad o Error (o desliza: a la derecha es verdad, a la izquierda es error).", "Vienen una tras otra."] },
  laberinto: { icono: DoorOpen, dice: "Para salir del laberinto, sigue la verdad.", pasos: ["Vas por un laberinto: en cada cruce hay dos puertas, cada una con una frase.", "Entra por la puerta que dice la verdad: tócala.", "Si tocas la del error, se cierra y te mostramos la buena; sigues hasta la salida. Al final verás tu recorrido."] },
  "cual-falsa": { icono: ShieldQuestion, dice: "Son tres frases: fíjate bien cuál se pide.", pasos: ["Aparecen tres frases.", "Fíjate en lo que se pide: la que NO es verdad o la que SÍ lo es.", "Toca esa frase."] },
  frases: { icono: SpellCheck, dice: "Entre estas frases se escondió un error.", pasos: ["Lee todas las frases.", "Una tiene un error.", "Tócala y después toca Comprobar."] },
  detective: { icono: Search, dice: "Hoy investigamos: hay un error en el texto.", pasos: ["Lee el texto completo, como un detective.", "Una de sus frases tiene un error.", "Toca esa frase y después Comprobar."] },
  opciones: { icono: Signpost, dice: "Imagina que te pasa a ti: ¿qué harías?", pasos: ["Lee la situación.", "Elige qué harías o qué dirías.", "Toca Comprobar y verás por qué cada opción es buena o no."] },
  chat: { icono: MessageCircle, dice: "Es como un chat de verdad: ¿qué le respondes?", pasos: ["Alguien te escribió un mensaje.", "Elige la respuesta que le darías.", "Toca Comprobar y verás por qué cada respuesta es buena o no."] },
  texto: { icono: PencilLine, dice: "Cuéntalo como se lo contarías a un amigo.", pasos: ["Lee la pregunta.", "Respóndela con tus palabras, sin copiar.", "Toca Comprobar: verás qué ideas tocaste y una respuesta modelo."] },
  "pieza:linea": { icono: CalendarRange, dice: "Es una línea del tiempo: lo más antiguo va primero.", pasos: ["Los hechos están revueltos.", "Ordénalos del primero al último: arrástralos o usa las flechas.", "Cuando estén en orden, toca Comprobar."] },
  "pieza:mapa-ideas": { icono: Network, dice: "Las ideas se conectan: descubre cómo.", pasos: ["Las ideas van de dos en dos, unidas por una línea.", "Toca «¿Cómo se unen?» y elige lo que une a una con la otra.", "Cuando elijas en todas, toca Comprobar."] },
  lugar: { icono: MapPin, dice: "Vamos al mapa: busca dónde pasó.", pasos: ["Lee la pregunta: habla de algo que pasó en un lugar.", "Toca ese lugar en el mapa: todos llevan su nombre.", "Toca Comprobar. Después viene otra pregunta en el mismo mapa."] },
  "pieza:pasaje": { icono: BookOpen, dice: "La respuesta está en el texto: búscala y tócala.", pasos: ["Lee el pasaje.", "Toca las palabras que responden (te decimos cuántas son).", "Toca Comprobar."] },
  "pieza:escenario": { icono: Clapperboard, dice: "Es una historia, y tú decides qué hacer.", pasos: ["Lee lo que pasa.", "En cada momento, elige qué harías.", "Cada decisión te lleva al momento siguiente."] },
  "pieza:caso": { icono: Briefcase, dice: "Un caso se resuelve paso a paso, sin prisa.", pasos: ["Lee el caso con calma (lo puedes volver a abrir).", "Responde cada paso: elige o escribe.", "Al final verás cómo te fue en el caso completo."] },
};

export const iconoForma = (v: ItemVista): LucideIcon => FORMAS[claveForma(v)]?.icono ?? Zap;
export const ICONO_MODALIDAD: Record<Modalidad, LucideIcon> = { camino: Route, escalera: ChevronsUp, racha: Flame, reloj: Timer, concurso: Trophy, ruleta: ShipWheel, cajas: Gift, escape: KeyRound };

// ---------------------------------------------------------------- lo que ya vio el alumno (en este teléfono)

const CLAVE = "academia:formas-vistas";

function vistas(): Set<string> {
  try {
    const x = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    return new Set(Array.isArray(x) ? x.map(String) : []);
  } catch {
    return new Set();
  }
}

/** Las formas que el alumno ya conoce: la primera vez de cada una se explica sola. */
export function useFormasVistas() {
  const [conocidas, setConocidas] = useState<Set<string>>(vistas);
  const conocer = (clave: string) => {
    const s = new Set(vistas());
    s.add(clave);
    try {
      localStorage.setItem(CLAVE, JSON.stringify([...s]));
    } catch {
      /* (sin almacenamiento: se vuelve a explicar la próxima vez) */
    }
    setConocidas(s);
  };
  return { conocida: (clave: string) => conocidas.has(clave), conocer };
}

// ---------------------------------------------------------------- la ventana

export function AsiSeJuega({ vista, primera, figura, alCerrar }: {
  vista: ItemVista; primera: boolean; /** (31-dic) Quien la explica: su compañero (la llama, si practica sin él) o su tutor. */ figura: ReactNode; alCerrar: () => void;
}) {
  const quieto = useReducedMotion();
  const forma = FORMAS[claveForma(vista)];
  const Icono = forma?.icono ?? Zap;
  return (
    <motion.div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/45" initial={quieto ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={quieto ? undefined : { opacity: 0 }} onClick={alCerrar}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Así se juega: ${nombreForma(vista)}`}
        initial={quieto ? false : { y: "100%" }}
        animate={{ y: 0 }}
        exit={quieto ? undefined : { y: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[96dvh] w-full flex-col sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-ac-fondo border border-ac-borde px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
        data-testid="asi-se-juega"
      >
        <div className="flex shrink-0 items-center gap-3">
          <span className="w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br from-[#9161DA] to-ac-pri text-white flex items-center justify-center shadow-[0_4px_0_var(--ac-pri-hondo)]">
            <Icono className="w-7 h-7" />
          </span>
          <div>
            <p className="text-[13px] leading-[18px] font-bold text-ac-pri-texto">{primera ? "Nueva forma de jugar" : "Así se juega"}</p>
            <p className="font-ac-titulo text-[24px] leading-[30px] font-extrabold">{nombreForma(vista)}</p>
          </div>
        </div>
        {/* (si no cabe todo, se desliza esta parte: el nombre y el botón siempre quedan a la vista) */}
        <div className="-mx-5 min-h-0 overflow-y-auto overscroll-contain px-5">
          {/* (con el teléfono acostado no sale, como la escena de arriba. La raya: donde se apoya, que el tutor va cortado a la cintura) */}
          <div className="mt-2 flex items-center gap-1.5 border-b-2 border-ac-borde [@media(max-height:519.98px)]:hidden">
            <div className="-ml-2 shrink-0">{figura}</div>
            <GloboTutor cola="izq" className="flex-1" testId="asi-se-juega-globo">{forma?.dice ?? CONSIGNA_PIEZA[vista.pieza]}</GloboTutor>
          </div>
          <ol className="mt-3 space-y-2.5">
            {(forma?.pasos ?? []).map((p, k) => (
              <motion.li key={k} initial={quieto ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: quieto ? 0 : 0.12 + k * 0.12 }} className="flex items-start gap-3">
                <span className="fj-numero mt-px !w-7 !h-7 !text-[14px]">{k + 1}</span>
                <span className="text-[16px] leading-[24px] pt-0.5">{p}</span>
              </motion.li>
            ))}
          </ol>
        </div>
        <button type="button" onClick={alCerrar} autoFocus className="ac-btn mt-5 w-full shrink-0 text-[17px]" data-testid="entendido">
          {primera ? "¡Entendido, a jugar!" : "Entendido"}
        </button>
      </motion.div>
    </motion.div>
  );
}

/** La tarjeta de la modalidad del intento (en la portada); `children`, lo que se ve de ella (la escalera, el candado). */
export function TarjetaModalidad({ modalidad, children }: { modalidad: Modalidad; children?: ReactNode }) {
  const Icono = ICONO_MODALIDAD[modalidad];
  const m = NOMBRE_MODALIDAD[modalidad];
  return (
    <div className="mt-5 mx-auto max-w-sm ac-tarjeta px-4 py-3.5 text-left" data-testid="modalidad">
      <div className="flex items-start gap-3">
        <span className="w-11 h-11 shrink-0 rounded-[14px] bg-gradient-to-br from-[#9161DA] to-ac-pri text-white flex items-center justify-center">
          <Icono className="w-5 h-5" />
        </span>
        <div>
          <p className="text-[13px] leading-[18px] font-bold text-ac-pri-texto">Modalidad de esta vez</p>
          <p className="ac-h-tarjeta">{m.nombre}</p>
          <p className="text-[14px] leading-[20px] text-ac-texto-2 mt-0.5">{m.regla}</p>
        </div>
      </div>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
