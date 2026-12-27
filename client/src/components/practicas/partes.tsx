// Lo que comparten las formas de jugar (26-dic-2026), para que todas se vean y se toquen igual: el avance de adentro
// («Pareja 2 de 4»), la opción que se toca, la frase con espacios, la tarjeta de lo que se pregunta y el renglón que dice
// qué hacer ahora. Sus estilos están en practicas.css y salen de la guía de la academia (docs/academia-diseno.md).
import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Minus } from "lucide-react";
import "./practicas.css";

/** El signo del error: un signo de exclamación (nada con forma de cruz, ni una equis). */
export function SignoError({ className = "w-4 h-4", strokeWidth = 3 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" aria-hidden>
      <path d="M12 4.5v10" />
      <circle cx="12" cy="19.5" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Bien, a medias o mal. (`grande`: del tamaño de la letra de una opción, para tomar su lugar al corregir.) */
export function Marca({ ok, medio = false, grande = false }: { ok: boolean; medio?: boolean; grande?: boolean }) {
  const tono = ok ? "bien" : medio ? "casi" : "mal";
  return (
    <span className="fj-marca" data-tono={tono} data-grande={grande || undefined} role="img" aria-label={ok ? "Bien" : medio ? "A medias" : "No"} data-fijo>
      {ok ? <Check strokeWidth={3} /> : medio ? <Minus strokeWidth={3} /> : <SignoError className="" />}
    </span>
  );
}

/**
 * El avance dentro de la actividad: «Ronda 2 de 3» y un tramo por ronda. La frase llega entera ya armada (así el
 * traductor la encuentra completa).
 */
export function Avance({ children, paso, pasos }: { children: string; paso: number; pasos: number }) {
  if (pasos <= 1) return null;
  return (
    <p className="fj-avance">
      <span data-fijo>{children}</span>
      {pasos <= 12 && (
        <i aria-hidden>
          {Array.from({ length: pasos }, (_, k) => (
            <b key={k} data-e={k < paso ? "hecho" : k === paso ? "aqui" : undefined} />
          ))}
        </i>
      )}
    </p>
  );
}

/** Cómo se ve una opción: sin tocar, elegida, bien, a medias, mal o apagada (las que no se eligieron, al corregir). */
export type EstadoOpcion = "normal" | "elegida" | "bien" | "casi" | "mal" | "apagada";

/** El estado de una opción de un solo acierto: la buena queda verde y la elegida, si no era, con su signo. */
export const estadoDe = (k: number, elegida: number | null, correcta: number | null): EstadoOpcion =>
  correcta != null ? (k === correcta ? "bien" : elegida === k ? "mal" : "apagada") : elegida === k ? "elegida" : "normal";

/**
 * Las opciones de un toque (una lista, o en cuadros de dos en dos): al tocar se envía; después de corregir, la buena
 * queda verde y la elegida, si no era, con su signo.
 */
export function OpcionesDeUnToque({ opciones, correcta, bloqueado, alElegir, fija, cuadros = false, prueba = "opcion", etiqueta = "Respuestas" }: {
  opciones: string[];
  correcta: number | null;
  bloqueado: boolean;
  alElegir: (k: number) => void;
  /** La elegida, si la lleva quien las usa (la carrera, donde tocar otra vez solo sirve para seguir). */
  fija?: number | null;
  cuadros?: boolean;
  prueba?: string;
  etiqueta?: string;
}) {
  const quieto = useReducedMotion();
  const [tocada, setSel] = useState<number | null>(null);
  const sel = fija !== undefined ? fija : tocada;
  const clave = opciones.join("|");
  useEffect(() => setSel(null), [clave]);
  return (
    <div className={cuadros ? "grid grid-cols-2 gap-2.5" : "grid gap-2.5"} role="radiogroup" aria-label={etiqueta}>
      {opciones.map((o, k) => {
        const estado = estadoDe(k, sel, correcta);
        return (
          <motion.button
            key={`${clave}-${k}`}
            type="button"
            role="radio"
            aria-checked={sel === k}
            whileTap={{ scale: 0.97 }}
            animate={!quieto && estado === "mal" ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
            transition={{ x: { duration: 0.4 } }}
            onClick={() => {
              if (bloqueado) return;
              setSel(k);
              alElegir(k);
            }}
            className="ac-opcion"
            data-estado={estado}
            data-cuadro={cuadros || undefined}
            data-testid={`${prueba}-${k}`}
          >
            {estado === "bien" ? <Marca ok grande /> : estado === "mal" ? <Marca ok={false} grande /> : <span className="ac-letra" aria-hidden>{String.fromCharCode(65 + k)}</span>}
            <span className={cuadros ? "min-w-0" : "flex-1 min-w-0"}>{o}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

/** Lo que se pregunta, en su tarjeta: el rótulo corto y la idea en grande (`izquierda`: un paso o un hecho más largo). */
export function Idea({ rotulo, icono, children, izquierda = false, prueba }: { rotulo: string; icono?: ReactNode; children: string; izquierda?: boolean; prueba?: string }) {
  const quieto = useReducedMotion();
  return (
    <motion.div
      key={children}
      initial={quieto ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="fj-idea"
      data-lado={izquierda ? "izq" : undefined}
      data-testid={prueba}
    >
      <p className="fj-rotulo">
        {icono}
        <span data-fijo>{rotulo}</span>
      </p>
      <p>{children}</p>
    </motion.div>
  );
}

// ---------------------------------------------------------------- la frase con espacios

export type Partes = (string | { hueco: number })[];

const CIERRA = /^[,.;:!?)»”"]+/;
const ABRE = /[(«“¿¡"]+$/;

/**
 * Una frase con sus espacios: la puntuación que toca a un espacio va pegada a él (si no, el punto o la coma quedan solos
 * al comienzo de la línea siguiente).
 */
export function Frase({ partes, hueco, chica = false }: { partes: Partes; hueco: (h: number) => ReactNode; chica?: boolean }) {
  return (
    <p className="fj-frase" data-chica={chica || undefined}>
      {partes.map((p, idx) => {
        const antes = partes[idx - 1];
        const despues = partes[idx + 1];
        if (typeof p === "string") {
          let t = p;
          if (antes && typeof antes !== "string") t = t.replace(CIERRA, "");
          if (despues && typeof despues !== "string") t = t.replace(ABRE, "");
          return <span key={idx}>{t}</span>;
        }
        return (
          <span key={idx} className="whitespace-nowrap">
            {typeof antes === "string" ? (antes.match(ABRE)?.[0] ?? "") : ""}
            {hueco(p.hueco)}
            {typeof despues === "string" ? (despues.match(CIERRA)?.[0] ?? "") : ""}
          </span>
        );
      })}
    </p>
  );
}

/** Un espacio de la frase: vacío, el que toca llenar, lleno, ya hecho o corregido. */
export type EstadoEspacio = "vacio" | "activo" | "lleno" | "hecho" | "bien" | "mal";

/**
 * Lo que va dentro de un espacio. Si quedó mal, lo que puso va tachado y la buena, al lado: todo en el mismo renglón,
 * para que nada se monte con la línea que sigue.
 */
export function EnEspacio({ texto, correcta, numero }: { texto: string; correcta?: string | null; numero?: string }) {
  return (
    <>
      {numero && <span className="fj-num">{numero}</span>}
      {correcta ? (
        <>
          {texto && <s>{texto}</s>}
          <span>{correcta}</span>
        </>
      ) : (
        texto || " "
      )}
    </>
  );
}

/** Un espacio que no se toca (lo llena la forma de jugar: las letras, la sopa, el crucigrama). */
export function Espacio({ texto, estado, correcta, numero }: { texto: string; estado: EstadoEspacio; correcta?: string | null; numero?: string }) {
  return (
    <span className="fj-espacio" data-estado={correcta ? "mal" : estado}>
      <EnEspacio texto={texto} correcta={correcta} numero={numero} />
    </span>
  );
}
