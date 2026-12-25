// Las herramientas de lectura de una lección (entrega 3 del «cableado» de la academia):
// - «Escuchar la lección»: si la lección tiene su narración grabada con la voz de la academia (escuchar.tsx), suena
//   esa; si no, la lee la voz en español del teléfono o la computadora (la API de voz del navegador, sin costo ni
//   servidor), párrafo por párrafo, resaltando el que va leyendo; con pausa, detener y velocidad.
// - El tamaño de la letra (A más chica y más grande), que se recuerda en este aparato.
// Lee los bloques marcados con data-bloque (los mismos que usa el cuaderno), en el orden de la página. En reposo es un
// renglón con su botón grande; mientras suena, se queda arriba (estilos: leccion/leccion.css, `le-voz`).
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import { announcePlay } from "@/components/media/player-store";
import { useToast } from "@/hooks/use-toast";
import { trozosDeLectura } from "@shared/lectura-voz";
import type { NarracionVista } from "@shared/narracion";
import { EscucharGrabada } from "./escuchar";
import { resaltar } from "./resaltar";

const TAMANOS = [1, 1.1, 1.2, 1.35] as const;
const VELOCIDADES = [0.85, 1, 1.15, 1.3] as const;
const CLAVE_TAMANO = "academia:tamano-letra";
const CLAVE_VELOCIDAD = "academia:velocidad-voz";

const leer = (clave: string, lista: readonly number[], porDefecto: number) => {
  try {
    const v = Number(localStorage.getItem(clave));
    return lista.includes(v) ? v : porDefecto;
  } catch {
    return porDefecto;
  }
};
const guardar = (clave: string, v: number) => {
  try {
    localStorage.setItem(clave, String(v));
  } catch {
    // (sin almacenamiento: vale para esta visita)
  }
};

/** El tamaño de la letra de las lecciones (1 = normal), recordado en este aparato. */
export function useTamanoLetra(): [number, (n: number) => void] {
  const [tamano, setTamano] = useState(() => leer(CLAVE_TAMANO, TAMANOS, 1));
  const cambiar = useCallback((n: number) => {
    setTamano(n);
    guardar(CLAVE_TAMANO, n);
  }, []);
  return [tamano, cambiar];
}

/** La voz en español que mejor suena: primero las naturales (en línea), después las de América. */
function vozEspanol(): SpeechSynthesisVoice | null {
  const es = window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith("es"));
  const puntos = (v: SpeechSynthesisVoice) => (/natural|online|neural|premium|enhanced/i.test(v.name) ? 0 : 2) + (/es[-_](us|mx|419|co|ar|cl|pe|ve)/i.test(v.lang) ? 0 : 1);
  return es.sort((a, b) => puntos(a) - puntos(b))[0] ?? null;
}

export type EstadoLectura = "parado" | "leyendo" | "pausa";
type Estado = EstadoLectura;

/**
 * La barra de lectura de la lección: escuchar (con pausa, detener y velocidad) y el tamaño de la letra.
 * `contenedor`: donde están los bloques con data-bloque. `narracion`: la grabación con la voz de la academia (si la
 * lección la tiene); mientras suena, la barra queda fija arriba de la lectura.
 */
export function HerramientasLectura({
  contenedor,
  tamano,
  alCambiarTamano,
  narracion = null,
  leccion,
  alCambiarEstado,
  alCambiarActivo,
  alTerminar,
}: {
  contenedor: RefObject<HTMLElement | null>;
  tamano: number;
  alCambiarTamano: (n: number) => void;
  narracion?: NarracionVista | null;
  leccion?: { id: string; titulo: string; materia: string };
  /** (17-dic) Avisa si está leyendo, en pausa o parada (el compañero de la lección lee con el alumno). */
  alCambiarEstado?: (e: EstadoLectura) => void;
  /** (25-dic) Avisa cuando ocupa el lugar de arriba (suena o está en pausa). */
  alCambiarActivo?: (activo: boolean) => void;
  /** Qué hacer al terminar de escucharla (ir al repaso). */
  alTerminar?: () => void;
}) {
  const { toast } = useToast();
  // la voz grabada, mientras cargue bien; si falla, la del aparato
  const [grabada, setGrabada] = useState(!!narracion && !!leccion);
  const [activo, setActivo] = useState(false);
  useEffect(() => setGrabada(!!narracion && !!leccion), [narracion?.url, leccion?.id]);
  const [soportado, setSoportado] = useState(false);
  const [estado, setEstado] = useState<Estado>("parado");
  useEffect(() => alCambiarEstado?.(estado), [estado]); // eslint-disable-line react-hooks/exhaustive-deps
  const ocupaArriba = activo || estado !== "parado";
  useEffect(() => alCambiarActivo?.(ocupaArriba), [ocupaArriba]); // eslint-disable-line react-hooks/exhaustive-deps
  const [velocidad, setVelocidad] = useState(() => leer(CLAVE_VELOCIDAD, VELOCIDADES, 1));
  const [lugar, setLugar] = useState<{ n: number; de: number } | null>(null);
  // la lectura en curso: los bloques, el que se lee y una marca para cancelar lo que quedó en la cola
  const bloques = useRef<HTMLElement[]>([]);
  const indice = useRef(0);
  const vuelta = useRef(0);
  const velocidadRef = useRef(velocidad);
  velocidadRef.current = velocidad;

  useEffect(() => {
    const hay = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    setSoportado(hay);
    if (!hay) return;
    // algunas voces llegan tarde (Chrome): se piden ya para que estén al tocar «Escuchar»
    window.speechSynthesis.getVoices();
    return () => {
      vuelta.current++;
      window.speechSynthesis.cancel();
      bloques.current.forEach((b) => resaltar(b, false));
    };
  }, []);

  const leerDesde = useCallback((k: number) => {
    const sintesis = window.speechSynthesis;
    const mia = ++vuelta.current;
    sintesis.cancel();
    bloques.current.forEach((b) => resaltar(b, false));
    const lista = bloques.current;
    if (k >= lista.length) {
      setEstado("parado");
      setLugar(null);
      indice.current = 0;
      return;
    }
    indice.current = k;
    const el = lista[k];
    resaltar(el, true);
    const r = el.getBoundingClientRect();
    if (r.top < 80 || r.bottom > window.innerHeight - 80) el.scrollIntoView({ block: "center", behavior: "smooth" });
    setLugar({ n: k + 1, de: lista.length });
    const partes = trozosDeLectura(el.innerText);
    if (!partes.length) {
      leerDesde(k + 1);
      return;
    }
    const voz = vozEspanol();
    partes.forEach((texto, j) => {
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = voz?.lang ?? "es-US";
      if (voz) u.voice = voz;
      u.rate = velocidadRef.current;
      if (j === partes.length - 1) {
        u.onend = () => {
          if (vuelta.current === mia) leerDesde(k + 1);
        };
      }
      u.onerror = (e) => {
        // «interrupted» y «canceled» son de detener o saltar: no es un error del alumno
        if (vuelta.current === mia && e.error !== "interrupted" && e.error !== "canceled") {
          setEstado("parado");
          resaltar(el, false);
        }
      };
      sintesis.speak(u);
    });
  }, []);

  const empezar = () => {
    const caja = contenedor.current;
    if (!caja) return;
    // en el orden de la página: «Para empezar», cada bloque y «La idea clave» (los que tienen texto)
    bloques.current = [...caja.querySelectorAll<HTMLElement>("[data-bloque]")].filter((b) => b.innerText.trim().length > 0);
    if (!bloques.current.length) return;
    announcePlay("lectura");
    setEstado("leyendo");
    leerDesde(estado === "pausa" ? indice.current : 0);
  };
  const pausar = () => {
    // (pausar y seguir no funciona igual en todos los teléfonos: se detiene y después sigue desde el mismo párrafo)
    vuelta.current++;
    window.speechSynthesis.cancel();
    setEstado("pausa");
  };
  const detener = () => {
    vuelta.current++;
    window.speechSynthesis.cancel();
    bloques.current.forEach((b) => resaltar(b, false));
    indice.current = 0;
    setEstado("parado");
    setLugar(null);
  };
  const cambiarVelocidad = () => {
    const i = VELOCIDADES.indexOf(velocidad as (typeof VELOCIDADES)[number]);
    const nueva = VELOCIDADES[(i + 1) % VELOCIDADES.length];
    setVelocidad(nueva);
    velocidadRef.current = nueva;
    guardar(CLAVE_VELOCIDAD, nueva);
    // si está leyendo, el párrafo de ahora sigue con la velocidad nueva
    if (estado === "leyendo") leerDesde(indice.current);
  };
  const iTamano = TAMANOS.indexOf(tamano as (typeof TAMANOS)[number]);
  const alFallar = useCallback(() => {
    setGrabada(false);
    setActivo(false);
    setEstado("parado");
    toast({ title: "No se pudo cargar la voz grabada", description: "Puedes escucharla con la voz de tu aparato." });
  }, [toast]);

  if (grabada && narracion && leccion) {
    return (
      <div className="sa-tarjeta le-voz" data-activa={activo || undefined} role="toolbar" aria-label="Herramientas de lectura" data-testid="herramientas-lectura">
        <EscucharGrabada
          narracion={narracion}
          leccion={leccion}
          contenedor={contenedor}
          velocidad={velocidad}
          alCambiarVelocidad={cambiarVelocidad}
          alCambiarActivo={setActivo}
          alCambiarEstado={setEstado}
          alTerminar={alTerminar}
          alFallar={alFallar}
        />
        {!activo && <TamanoLetra iTamano={iTamano} alCambiarTamano={alCambiarTamano} />}
      </div>
    );
  }

  const leyendo = estado === "leyendo";
  return (
    <div className="sa-tarjeta le-voz" data-activa={estado !== "parado" || undefined} role="toolbar" aria-label="Herramientas de lectura" data-testid="herramientas-lectura">
      {soportado ? (
        <>
          <button type="button" className="le-voz-abrir" onClick={leyendo ? pausar : empezar} data-testid={leyendo ? "lectura-pausar" : "lectura-escuchar"}>
            <i aria-hidden="true">{leyendo ? <Pause /> : estado === "pausa" ? <Play /> : <Volume2 />}</i>
            <span>
              <strong>{leyendo ? "Pausar" : estado === "pausa" ? "Seguir escuchando" : "Escuchar la lección"}</strong>
              <small aria-live="polite" data-testid="lectura-lugar">{lugar ? `Párrafo ${lugar.n} de ${lugar.de}` : "Con la voz de tu aparato"}</small>
            </span>
          </button>
          {estado !== "parado" && (
            <span className="le-mandos">
              <button type="button" onClick={cambiarVelocidad} aria-label={`Velocidad de la voz: ${velocidad}×. Tocar para cambiarla`} data-testid="lectura-velocidad">{String(velocidad).replace(".", ",")}×</button>
              <button type="button" onClick={detener} aria-label="Detener la lectura" data-testid="lectura-detener"><Square aria-hidden="true" /></button>
            </span>
          )}
        </>
      ) : (
        <span className="le-voz-letra">Tamaño de la letra</span>
      )}
      {estado === "parado" && <TamanoLetra iTamano={iTamano} alCambiarTamano={alCambiarTamano} />}
    </div>
  );
}

/** Dos letras, una chica y una grande: se entiende sin leer nada. */
function TamanoLetra({ iTamano, alCambiarTamano }: { iTamano: number; alCambiarTamano: (n: number) => void }) {
  return (
    <span className="le-letra" role="group" aria-label="Tamaño de la letra">
      <button type="button" onClick={() => alCambiarTamano(TAMANOS[Math.max(0, iTamano - 1)])} disabled={iTamano <= 0} aria-label="Letra más pequeña" data-testid="letra-menos">A</button>
      <button type="button" onClick={() => alCambiarTamano(TAMANOS[Math.min(TAMANOS.length - 1, iTamano + 1)])} disabled={iTamano >= TAMANOS.length - 1} aria-label="Letra más grande" data-testid="letra-mas">A</button>
    </span>
  );
}
