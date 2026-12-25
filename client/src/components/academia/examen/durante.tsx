// El examen en curso (25-dic-2026): ocupa toda la pantalla para que nada distraiga ni saque de la página por
// accidente, con cuánto falta y el reloj siempre arriba y el botón siempre abajo. El reloj lo lleva el servidor
// (server/academia-examen.ts): aquí solo se ve, y al llegar a cero se manda lo que haya.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { AlertTriangle, ClipboardPaste, Hourglass, RotateCcw, X } from "lucide-react";
import type { EscritaExamen, MedidaExamen, PasoExamen, PreguntaExamen } from "@shared/academia-base";
import { useBorrador } from "@/components/academia/examen/borrador";
import { ContadorPalabras, contarPalabras } from "@/components/academia/examen/palabras";
import { tonoDe } from "@/components/academia/salon/piezas";
import { useConfirmar } from "@/components/confirmar";
import { useCerrarConAtras } from "@/lib/navegacion";
import "@/components/academia/salon/salon.css";
import "./examen.css";

const LETRAS = ["A", "B", "C", "D", "E", "F"];
/** Desde aquí el reloj late y se avisa a quien usa lector de pantalla. */
const APURO = 10;

/** Cuenta hacia atrás desde `inicial` segundos; avisa una vez al llegar a cero. */
function useReloj(clave: string, inicial: number, alTerminar: () => void) {
  const [quedan, setQuedan] = useState(inicial);
  const fin = useRef(alTerminar);
  fin.current = alTerminar;
  useEffect(() => {
    setQuedan(inicial);
    const hasta = Date.now() + inicial * 1000;
    let avisado = false;
    const t = window.setInterval(() => {
      const s = Math.max(0, Math.round((hasta - Date.now()) / 1000));
      setQuedan(s);
      if (s === 0 && !avisado) {
        avisado = true;
        fin.current();
      }
    }, 250);
    return () => window.clearInterval(t);
  }, [clave, inicial]);
  return quedan;
}

function Reloj({ quedan, total }: { quedan: number; total: number }) {
  const r = 23;
  const c = 2 * Math.PI * r;
  const queda = total ? Math.min(1, quedan / total) : 0;
  const tono = quedan <= APURO ? "mal" : queda < 0.5 ? "casi" : "bien";
  return (
    <div className="ex-reloj" data-tono={tono} data-largo={total >= 120 || undefined} role="timer" aria-label={`Quedan ${quedan} segundos`}>
      <svg viewBox="0 0 52 52" aria-hidden>
        <circle cx="26" cy="26" r={r} />
        <circle cx="26" cy="26" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - queda)} />
      </svg>
      <b>{total >= 120 ? `${Math.floor(quedan / 60)}:${String(quedan % 60).padStart(2, "0")}` : quedan}</b>
      <span className="sr-only" aria-live="assertive">{quedan <= APURO && quedan > 0 ? `Quedan ${APURO} segundos` : ""}</span>
    </div>
  );
}

/** Con el teclado del teléfono abierto, el examen ocupa solo lo que se ve (en el iPhone, lo fijo queda detrás). */
function useLoQueSeVe(): CSSProperties | undefined {
  const [caja, setCaja] = useState<CSSProperties>();
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const medir = () => setCaja(vv.scale === 1 && window.innerHeight - vv.height > 120 ? { height: vv.height, top: vv.offsetTop, bottom: "auto" } : undefined);
    vv.addEventListener("resize", medir);
    vv.addEventListener("scroll", medir);
    return () => {
      vv.removeEventListener("resize", medir);
      vv.removeEventListener("scroll", medir);
    };
  }, []);
  return caja;
}

/** El marco: arriba salir, el avance y el reloj; en medio la pregunta; abajo, su botón. */
function Marco({ clave, hechas, total, parteB, reloj, nota, error, alReintentar, alSalir, pie, children }: {
  clave: string; hechas: number; total: number; /** Desde qué parte de la barra empieza la parte escrita (0 a 1). */ parteB: number | null;
  reloj: ReactNode; nota?: ReactNode; error: string | null; alReintentar: () => void; alSalir: () => void; pie: ReactNode; children: ReactNode;
}) {
  const quieto = useReducedMotion();
  const zona = useRef<HTMLDivElement>(null);
  // cada pregunta empieza arriba, y el lector de pantalla la lee
  useLayoutEffect(() => {
    zona.current?.scrollTo({ top: 0 });
    zona.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [clave]);
  return (
    <>
      <header className="ex-arriba">
        <button type="button" className="ex-salir" onClick={alSalir} aria-label="Salir del examen" data-testid="examen-salir"><X aria-hidden /></button>
        <div className="ex-avance" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={hechas} aria-label={`Llevas ${hechas} de ${total}`}>
          <i style={{ width: `${Math.max(3, (100 * hechas) / Math.max(1, total))}%` }} />
          {parteB != null && <b style={{ left: `${100 * parteB}%` }} aria-hidden />}
        </div>
        {reloj}
      </header>
      <div className="ex-zona" ref={zona}>
        <motion.div key={clave} className="ex-hoja" initial={quieto ? false : { opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} transition={{ type: "spring", stiffness: 420, damping: 34 }}>
          {nota}
          {children}
        </motion.div>
      </div>
      <footer className="ex-abajo">
        {error && (
          <div className="ex-error" role="alert">
            <AlertTriangle aria-hidden />
            <span>{error}</span>
            <button type="button" onClick={alReintentar} data-testid="examen-reintentar"><RotateCcw aria-hidden /> <span>Intentar otra vez</span></button>
          </div>
        )}
        {pie}
      </footer>
    </>
  );
}

type DelMarco = Omit<Parameters<typeof Marco>[0], "clave" | "hechas" | "total" | "parteB" | "reloj" | "pie" | "children">;

function Objetiva({ p, medida, ocupado, alResponder, marco }: { p: PreguntaExamen; medida: MedidaExamen; ocupado: boolean; alResponder: (k: number) => void; marco: DelMarco }) {
  const [elegida, setElegida] = useState<number | null>(null);
  useEffect(() => setElegida(null), [p.id]);
  const quedan = useReloj(p.id, p.quedan, () => alResponder(-1));
  const total = p.de + medida.escritas;
  // en la computadora: A, B, C, D (o 1, 2, 3, 4) eligen y Enter responde
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (ocupado || ev.metaKey || ev.ctrlKey || ev.altKey || document.querySelector('[role="alertdialog"]')) return;
      const letra = "abcdef".indexOf(ev.key.toLowerCase());
      const k = ev.key.length === 1 ? (letra >= 0 ? letra : Number(ev.key) - 1) : -1;
      if (k >= 0 && k < p.opciones.length) return setElegida(k);
      if (ev.key !== "Enter" || elegida == null) return;
      const boton = (ev.target as HTMLElement | null)?.closest?.("button");
      if (boton && boton.dataset.opcion !== String(elegida)) return;
      ev.preventDefault();
      alResponder(elegida);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });
  return (
    <Marco
      {...marco}
      clave={p.id}
      hechas={p.n - 1}
      total={total}
      parteB={medida.escritas ? p.de / total : null}
      reloj={<Reloj quedan={quedan} total={p.segundos} />}
      pie={
        <button type="button" className="ac-btn" disabled={elegida == null || ocupado} onClick={() => elegida != null && alResponder(elegida)} data-testid="examen-responder">
          {ocupado ? "Guardando…" : elegida == null ? "Elige una respuesta" : "Responder"}
        </button>
      }
    >
      <div data-testid="examen-objetiva">
        <p className="ex-cual">{medida.escritas > 0 && <><span>Parte A</span> · </>}<span>{`Pregunta ${p.n} de ${p.de}`}</span></p>
        <h1 className="ac-pregunta" id="examen-pregunta" tabIndex={-1} data-solo-fijos data-testid="examen-pregunta">{p.texto}</h1>
        <div className="ex-opciones" role="radiogroup" aria-labelledby="examen-pregunta" data-solo-fijos>
          {p.opciones.map((op, k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={elegida === k}
              className="ac-opcion"
              data-estado={elegida === k ? "elegida" : "normal"}
              data-opcion={k}
              disabled={ocupado}
              onClick={() => setElegida(k)}
            >
              <span className="ac-letra" aria-hidden>{LETRAS[k]}</span>
              <span>{op}</span>
            </button>
          ))}
        </div>
        {p.n === 1 && <p className="ex-nota">Sabrás si acertaste al terminar. Si se acaba el tiempo, la pregunta queda sin responder.</p>}
      </div>
    </Marco>
  );
}

function Escrita({ e, medida, base, ocupado, alEntregar, pedir, marco }: {
  e: EscritaExamen; medida: MedidaExamen; base: string; ocupado: boolean; alEntregar: (texto: string, pegado: boolean, listo: () => void) => void;
  pedir: ReturnType<typeof useConfirmar>["pedir"]; marco: DelMarco;
}) {
  const b = useBorrador(`${base}:${e.id}`, e.quedan);
  const ahora = useRef(b);
  ahora.current = b;
  const quedan = useReloj(e.id, e.quedan, () => alEntregar(ahora.current.texto, ahora.current.pegado, ahora.current.borrar));
  const n = contarPalabras(b.texto);
  const total = medida.objetivas + e.de;
  const entregar = () => {
    const ya = () => alEntregar(ahora.current.texto, ahora.current.pegado, ahora.current.borrar);
    if (n >= e.min) return ya();
    pedir({
      titulo: "Tu respuesta es corta",
      detalle: `Llevas ${n} palabras y se piden al menos ${e.min}. Todavía tienes tiempo para completarla.`,
      boton: "Entregar así",
      cancelar: "Seguir escribiendo",
      tono: "normal",
      accion: ya,
    });
  };
  return (
    <Marco
      {...marco}
      clave={e.id}
      hechas={medida.objetivas + e.n - 1}
      total={total}
      parteB={medida.objetivas / total}
      reloj={<Reloj quedan={quedan} total={e.minutos * 60} />}
      pie={
        <button type="button" className="ac-btn" disabled={ocupado || n < 3} onClick={entregar} data-testid="examen-entregar">
          {ocupado ? "Corrigiendo…" : "Entregar respuesta"}
        </button>
      }
    >
      <div data-testid="examen-escrita">
        <p className="ex-cual">
          <span>Parte B</span> · <span>{e.tipo === "breve" ? "Escrito breve" : e.de > 1 ? `Respuesta escrita ${e.n} de ${e.de}` : "Respuesta escrita"}</span>
        </p>
        <h1 className="ac-pregunta" id="examen-pregunta" tabIndex={-1} data-solo-fijos data-testid="examen-pregunta-escrita">{e.texto}</h1>
        <textarea
          className="ex-texto"
          value={b.texto}
          onChange={(ev) => b.guardar(ev.target.value.slice(0, 3000), b.pegado)}
          onPaste={() => b.guardar(b.texto, true)}
          rows={e.tipo === "breve" ? 10 : 6}
          placeholder="Escribe con tus palabras. Puedes citar versículos (por ejemplo, Efesios 2:8)."
          aria-labelledby="examen-pregunta"
          data-testid="examen-texto"
        />
        <ContadorPalabras n={n} min={e.min} max={e.max} />
        {b.pegado && <p className="ex-pegado"><ClipboardPaste aria-hidden /> <span>Pegaste texto: la Administración lo revisará.</span></p>}
        <p className="ex-nota">Se corrige al instante, idea por idea. Lo que escribes queda guardado en este aparato hasta que lo entregues.</p>
      </div>
    </Marco>
  );
}

export type EnCurso = Exclude<PasoExamen, { paso: "fin" }>;

/** `vencida`: a la pregunta anterior se le acabó el tiempo (se le dice, para que sepa qué pasó). */
export function ExamenEnCurso({ titulo, nivel, base, paso, medida, vencida, ocupado, error, alResponder, alEntregar, alReintentar, alSalir }: {
  titulo: string; nivel: number | null; base: string; paso: EnCurso; medida: MedidaExamen; vencida: boolean; ocupado: boolean; error: string | null;
  alResponder: (k: number) => void; alEntregar: (texto: string, pegado: boolean, listo: () => void) => void; alReintentar: () => void; alSalir: () => void;
}) {
  const { pedir, ventana } = useConfirmar();
  const caja = useLoQueSeVe();
  const quiereSalir = () => {
    pedir({
      titulo: "¿Salir del examen?",
      detalle: "El reloj sigue corriendo: lo que no respondas a tiempo queda sin responder. Puedes volver y seguir en la pregunta que toque.",
      boton: "Salir",
      cancelar: "Seguir en el examen",
      accion: () => cerrarYa(),
    });
    return false;
  };
  const cerrarYa = useCerrarConAtras(alSalir, quiereSalir);
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = antes;
    };
  }, []);
  const marco: DelMarco = {
    error,
    alReintentar,
    alSalir: quiereSalir,
    nota: vencida && <p className="ex-vencida" role="status" data-testid="examen-vencida"><Hourglass aria-hidden /> <span>Se acabó el tiempo de la pregunta anterior: quedó sin responder.</span></p>,
  };
  return createPortal(
    <div className="ex-pantalla sa" data-nivel={tonoDe({ nivel })} style={caja} role="dialog" aria-modal="true" aria-label={titulo} data-testid="examen-en-curso">
      {paso.paso === "objetiva" ? (
        <Objetiva key={paso.pregunta.id} p={paso.pregunta} medida={medida} ocupado={ocupado} alResponder={alResponder} marco={marco} />
      ) : (
        <Escrita key={paso.escrita.id} e={paso.escrita} medida={medida} base={base} ocupado={ocupado} alEntregar={alEntregar} pedir={pedir} marco={marco} />
      )}
      {ventana}
    </div>,
    document.body,
  );
}
