// Las piezas del motor de prácticas, como las usa el alumno en el teléfono: todo se hace con un dedo (tocar una cosa y
// luego su lugar; en ordenar, también arrastrar) y, al comprobar, cada pieza marca lo que quedó bien y lo que no.
// Cada pieza avisa su respuesta con `alCambiar` (null mientras está incompleta); las que se responden con un toque
// (verdad o error) la envían sola con `alEnviar`.
import { useEffect, useRef, useState } from "react";
import { Reorder, motion, useDragControls, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, Check, GripVertical, Hand, Mic, Minus, Quote, Square } from "lucide-react";
import type { Devolucion, Formato, ItemVista, RespuestaPractica } from "@shared/practicas";
import { useDictado } from "./dictado";
import { sonarMicro } from "./sonido";

/** La vista de una forma de jugar. */
export type VistaDe<F extends Formato> = Extract<ItemVista, { formato: F }>;
/** La vista de una pieza que se juega de una sola forma (o cuyas formas comparten la vista). */
export type VistaPieza<P extends ItemVista["pieza"]> = Extract<ItemVista, { pieza: P }>;

export type PropsPieza<V extends ItemVista> = {
  vista: V;
  /** La corrección del paso (de la forma de esta pieza), después de comprobar. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  correccion: any;
  devolucion: Devolucion | null;
  bloqueado: boolean;
  alCambiar: (r: RespuestaPractica | null) => void;
  alEnviar: (r: RespuestaPractica) => void;
  /** (la memoria) Seguir enseguida, sin esperar, mientras se ven dos cartas que no van juntas. */
  alSeguir?: () => void;
};

/** Los colores de las parejas (siempre con su número: el color nunca va solo). */
export const COLORES_PAREJA = [
  "border-ac-oro bg-ac-oro/15",
  "border-ac-info-b bg-ac-info-f",
  "border-ac-pri bg-ac-pri-suave",
  "border-teal-500 bg-teal-500/15",
  "border-pink-500 bg-pink-500/15",
  "border-lime-600 bg-lime-500/15",
];

/** El signo del error: un signo de exclamación (nada con forma de cruz, ni una equis). */
export function SignoError({ className = "w-4 h-4", strokeWidth = 3 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" aria-hidden>
      <path d="M12 4.5v10" />
      <circle cx="12" cy="19.5" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

const bien = "border-ac-bien-b bg-ac-bien-f text-ac-bien-t ";
const mal = "border-ac-mal-b bg-ac-mal-f text-ac-mal-t ";
const elegido = "border-ac-pri bg-ac-pri-suave ring-2 ring-ac-pri/40";
const base = "border-ac-borde bg-ac-sup hover:border-ac-borde-f";

export function Marca({ ok, medio = false }: { ok: boolean; medio?: boolean }) {
  if (!ok && medio)
    return (
      <span className="inline-flex w-6 h-6 shrink-0 items-center justify-center rounded-full bg-ac-casi-b text-white" aria-label="A medias" data-fijo><Minus className="w-4 h-4" /></span>
    );
  return ok ? (
    <span className="inline-flex w-6 h-6 shrink-0 items-center justify-center rounded-full bg-ac-bien-b text-white" aria-label="Bien" data-fijo><Check className="w-4 h-4" /></span>
  ) : (
    <span className="inline-flex w-6 h-6 shrink-0 items-center justify-center rounded-full bg-ac-mal-b text-white" aria-label="No" data-fijo><SignoError className="w-4 h-4" /></span>
  );
}

// ---------------------------------------------------------------- relámpago (las tarjetas de la lección)

/**
 * «Relámpago»: la pregunta de cada tarjeta con tres respuestas (la suya y las de otras tarjetas). Antes el alumno
 * volteaba la tarjeta y se calificaba solo («lo sabía»), lo que confundía al comienzo y dejaba hacer trampa.
 */
export function Relampago({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"relampago">>) {
  const quieto = useReducedMotion();
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => setSel(null), [vista.pregunta]);
  return (
    <div data-testid="pieza-relampago">
      <p className="ac-etiqueta text-ac-tenue mb-1.5">Pregunta {vista.paso + 1} de {vista.pasos}</p>
      {/* (18-dic) la pregunta grande, como en la maqueta, y las respuestas con su letra */}
      <motion.p
        key={vista.pregunta}
        initial={quieto ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="ac-pregunta mb-4"
      >
        {vista.pregunta}
      </motion.p>
      <div className="grid gap-2.5" role="radiogroup" aria-label="Respuestas">
        {vista.opciones.map((o, k) => {
          const estado = correccion ? (k === correccion.correcta ? "bien" : sel === k ? "mal" : "apagada") : sel === k ? "elegida" : "normal";
          return (
            <motion.button
              key={k}
              type="button"
              role="radio"
              aria-checked={sel === k}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                if (bloqueado) return;
                setSel(k);
                alEnviar({ pieza: "tarjetas", opcion: k });
              }}
              className="ac-opcion"
              data-estado={estado}
              data-testid={`opcion-${k}`}
            >
              <span className="ac-letra" aria-hidden>
                {String.fromCharCode(65 + k)}
              </span>
              <span className="flex-1 min-w-0">{o}</span>
              {estado === "bien" && <Marca ok />}
              {estado === "mal" && <Marca ok={false} />}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- completa la idea

export function Completa({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"banco">>) {
  const huecos = vista.partes.filter((p) => typeof p !== "string").length;
  const [llenos, setLlenos] = useState<(number | null)[]>(() => Array(huecos).fill(null));
  const [activo, setActivo] = useState(0);
  useEffect(() => {
    alCambiar(llenos.every((x) => x != null) ? { pieza: "completa", huecos: llenos.map((k) => vista.banco[k!]) } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [llenos]);
  const usados = new Set(llenos.filter((x) => x != null) as number[]);
  const poner = (k: number) => {
    if (bloqueado || usados.has(k)) return;
    const destino = llenos[activo] == null ? activo : llenos.findIndex((x) => x == null);
    if (destino < 0) return;
    const nuevos = [...llenos];
    nuevos[destino] = k;
    setLlenos(nuevos);
    const sig = nuevos.findIndex((x) => x == null);
    setActivo(sig < 0 ? destino : sig);
  };
  const quitar = (h: number) => {
    if (bloqueado) return;
    if (llenos[h] == null) return setActivo(h);
    const nuevos = [...llenos];
    nuevos[h] = null;
    setLlenos(nuevos);
    setActivo(h);
  };
  return (
    <div data-testid="pieza-completa">
      <p className="text-lg leading-[2.4] font-medium">
        {vista.partes.map((p, idx) => {
          // la puntuación que sigue a un hueco va pegada a él (si no, la coma queda sola al comienzo de la línea)
          if (typeof p === "string") {
            const antes = vista.partes[idx - 1];
            const texto = antes && typeof antes !== "string" ? p.replace(/^[,.;:!?)»]+/, "") : p;
            return <span key={idx}>{texto}</span>;
          }
          const sig = vista.partes[idx + 1];
          const pegada = typeof sig === "string" ? (sig.match(/^[,.;:!?)»]+/)?.[0] ?? "") : "";
          const h = p.hueco;
          const k = llenos[h];
          const marca = correccion ? correccion.marcas[h] : null;
          const hueco = (
            <span key={idx} className="inline-flex flex-col items-center align-middle mx-0.5">
              <motion.button
                type="button"
                layout
                onClick={() => quitar(h)}
                className={`min-w-[84px] h-10 px-3 rounded-xl border-2 border-dashed text-base font-semibold transition-colors ${
                  marca === true ? bien + " border-solid" : marca === false ? mal + " border-solid" : k != null ? "border-ac-pri border-solid bg-ac-pri-suave" : activo === h ? "border-ac-pri bg-ac-pri-suave/60" : "border-muted-foreground/40"
                }`}
                aria-label={k != null ? `Hueco ${h + 1}: ${vista.banco[k]}. Toca para quitar.` : `Hueco ${h + 1}, vacío`}
                data-testid={`hueco-${h}`}
              >
                {k != null ? vista.banco[k] : " "}
              </motion.button>
              {correccion && marca === false && <span className="text-xs font-semibold text-ac-bien-t  leading-tight -mt-1">{correccion.correctas[h]}</span>}
            </span>
          );
          return pegada ? (
            <span key={idx} className="whitespace-nowrap">
              {hueco}
              {pegada}
            </span>
          ) : (
            hueco
          );
        })}
      </p>
      {!bloqueado && (
        <div className="flex flex-wrap gap-2 mt-6 justify-center" role="group" aria-label="Palabras para elegir">
          {vista.banco.map((w, k) => (
            <motion.button
              key={k}
              type="button"
              layout
              whileTap={{ scale: 0.94 }}
              onClick={() => poner(k)}
              disabled={usados.has(k)}
              className={`h-11 px-4 rounded-xl border-2 text-base font-semibold shadow-sm transition-opacity ${usados.has(k) ? "opacity-0 pointer-events-none" : "border-ac-borde bg-ac-sup"}`}
              data-testid={`palabra-${k}`}
            >
              {w}
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- relaciona

export function Relaciona({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"parejas">>) {
  const n = vista.izquierda.length;
  const [pares, setPares] = useState<(number | null)[]>(() => Array(n).fill(null));
  const [izq, setIzq] = useState<number | null>(0);
  useEffect(() => {
    alCambiar(pares.every((x) => x != null) ? { pieza: "relaciona", pares: pares as number[] } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pares]);
  const elegirIzq = (i: number) => {
    if (bloqueado) return;
    setIzq(i);
  };
  const elegirDer = (j: number) => {
    if (bloqueado) return;
    const i = izq ?? pares.findIndex((x) => x == null);
    if (i < 0) return;
    const nuevos = pares.map((x) => (x === j ? null : x));
    nuevos[i] = nuevos[i] === j ? null : j;
    setPares(nuevos);
    const sig = nuevos.findIndex((x) => x == null);
    setIzq(sig < 0 ? null : sig);
  };
  const colorDe = (i: number) => COLORES_PAREJA[i % COLORES_PAREJA.length];
  return (
    <div className="grid grid-cols-2 gap-3" data-testid="pieza-relaciona">
      <div className="space-y-2" role="group" aria-label="Ideas">
        {vista.izquierda.map((t, i) => {
          const ok = correccion ? correccion.marcas[i] : null;
          return (
            <motion.button
              key={i}
              type="button"
              layout
              whileTap={{ scale: 0.97 }}
              onClick={() => elegirIzq(i)}
              className={`w-full min-h-[56px] text-left rounded-2xl border-2 px-3 py-2 text-[15px] font-semibold flex items-center gap-2 ${
                ok === true ? bien : ok === false ? mal : pares[i] != null ? colorDe(i) : izq === i ? elegido : base
              }`}
              data-testid={`izq-${i}`}
            >
              {pares[i] != null && <span className="w-6 h-6 shrink-0 rounded-full bg-ac-texto/80 text-background text-xs flex items-center justify-center">{i + 1}</span>}
              <span className="flex-1">{t}</span>
              {ok != null && <Marca ok={ok} />}
            </motion.button>
          );
        })}
      </div>
      <div className="space-y-2" role="group" aria-label="Lo que les corresponde">
        {vista.derecha.map((t, j) => {
          const de = pares.indexOf(j);
          const correctaDe = correccion ? correccion.correctas.indexOf(j) : -1;
          const ok = correccion && de >= 0 ? correccion.marcas[de] : null;
          return (
            <motion.button
              key={j}
              type="button"
              layout
              whileTap={{ scale: 0.97 }}
              onClick={() => elegirDer(j)}
              className={`w-full min-h-[56px] text-left rounded-2xl border-2 px-3 py-2 text-[14px] leading-snug flex items-center gap-2 ${ok === true ? bien : ok === false ? mal : de >= 0 ? colorDe(de) : base}`}
              data-testid={`der-${j}`}
            >
              {de >= 0 && <span className="w-6 h-6 shrink-0 rounded-full bg-ac-texto/80 text-background text-xs flex items-center justify-center">{de + 1}</span>}
              <span className="flex-1">
                {t}
                {correccion && ok === false && correctaDe >= 0 && <span className="block text-xs font-semibold text-ac-bien-t  mt-1"><span data-fijo>Va con:</span> {vista.izquierda[correctaDe]}</span>}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- clasifica (recuadros)

/** Los colores de los grupos (siempre con su nombre: el color nunca va solo). */
const COLORES_GRUPO = [
  { caja: "border-ac-info-b/70 bg-ac-info-f/60", titulo: "bg-ac-info-b text-white" },
  { caja: "border-violet-400/70 bg-violet-500/5", titulo: "bg-violet-500 text-white" },
  { caja: "border-teal-400/70 bg-teal-500/5", titulo: "bg-teal-600 text-white" },
];

/**
 * «Clasifica»: los recuadros de los grupos van arriba, cada uno con su color y su nombre, y las frases por llevar
 * debajo. Se toca una frase (queda marcada) y después el recuadro donde va; los recuadros se encienden mientras hay una
 * frase marcada. (Luis no entendía «a qué correspondía qué cosa»: ahora se ve qué tocar en cada momento.)
 */
export function Clasifica({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"recuadros">>) {
  const quieto = useReducedMotion();
  const [grupoDe, setGrupoDe] = useState<(number | null)[]>(() => Array(vista.frases.length).fill(null));
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    alCambiar(grupoDe.every((g) => g != null) ? { pieza: "clasifica", grupos: grupoDe as number[] } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grupoDe]);
  const llevar = (g: number) => {
    if (bloqueado || sel == null) return;
    const nuevos = [...grupoDe];
    nuevos[sel] = g;
    setGrupoDe(nuevos);
    setSel(null);
  };
  const ficha = (k: number, enGrupo: boolean) => {
    const ok = correccion ? correccion.marcas[k] : null;
    return (
      <motion.button
        key={k}
        layoutId={quieto ? undefined : `frase-${k}`}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (!bloqueado) setSel(sel === k ? null : k);
        }}
        className={`text-left rounded-xl border-2 px-3 py-2 leading-snug flex items-start gap-2 ${enGrupo ? "text-[14px]" : "text-[15px]"} ${
          ok === true ? bien : ok === false ? mal : sel === k ? elegido : "border-ac-borde bg-ac-sup"
        }`}
        aria-pressed={sel === k}
        data-testid={`frase-${k}`}
      >
        <span className="flex-1">
          {vista.frases[k]}
          {correccion && ok === false && <span className="block text-xs font-semibold text-ac-bien-t  mt-1"><span data-fijo>Va en:</span> {vista.grupos[correccion.correctas[k]]}</span>}
          {correccion && correccion.explicas[k] && <span className="block text-xs text-ac-texto-2 mt-1">{correccion.explicas[k]}</span>}
        </span>
        {ok != null && <Marca ok={ok} />}
      </motion.button>
    );
  };
  const sueltas = grupoDe.map((g, k) => (g == null ? k : -1)).filter((k) => k >= 0);
  const enciende = sel != null && !bloqueado;
  return (
    <div data-testid="pieza-clasifica">
      <div className={`grid gap-2.5 ${vista.grupos.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
        {vista.grupos.map((g, gi) => {
          const color = COLORES_GRUPO[gi % COLORES_GRUPO.length];
          return (
            <motion.div
              key={gi}
              role="button"
              tabIndex={0}
              onClick={() => llevar(gi)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && llevar(gi)}
              animate={enciende && !quieto ? { scale: [1, 1.02, 1] } : { scale: 1 }}
              transition={enciende ? { repeat: Infinity, duration: 1.4 } : undefined}
              className={`rounded-2xl border-2 overflow-hidden min-h-[110px] flex flex-col ${color.caja} ${enciende ? "ring-2 ring-ac-pri/70 cursor-pointer" : ""}`}
              aria-label={`Recuadro: ${g}`}
              data-testid={`grupo-${gi}`}
            >
              <p className={`px-3 py-1.5 text-[13px] font-bold leading-tight ${color.titulo}`}>{g}</p>
              <div className="p-2 flex flex-col gap-1.5 flex-1">
                {grupoDe.map((x, k) => (x === gi ? ficha(k, true) : null))}
                {enciende && <p className="text-[12px] font-semibold text-ac-pri-texto  flex items-center gap-1 mt-auto"><Hand className="w-3.5 h-3.5" /> Toca aquí para ponerla</p>}
              </div>
            </motion.div>
          );
        })}
      </div>
      {!correccion && (
        <p className="text-sm font-semibold mt-4 mb-2">
          {sueltas.length
            ? sel == null
              ? `1. Toca una frase · 2. Toca su recuadro (quedan ${sueltas.length})`
              : "Ahora toca el recuadro donde va esa frase."
            : "Todas están en su recuadro. Si quieres cambiar una, tócala y elige otro recuadro."}
        </p>
      )}
      {sueltas.length > 0 && (
        <div className="flex flex-col gap-2" role="group" aria-label="Frases por llevar">
          {sueltas.map((k) => ficha(k, false))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- ordena (y la línea del tiempo)

function FilaOrden({ id, texto, n, total, mover, bloqueado, estado, fecha, linea }: { id: number; texto: string; n: number; total: number; mover: (d: -1 | 1) => void; bloqueado: boolean; estado: boolean | null; fecha?: string; linea?: boolean }) {
  const controles = useDragControls();
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controles}
      className={`relative flex items-center gap-2 rounded-2xl border-2 pl-1 pr-2 py-2 bg-ac-sup select-none ${estado === true ? bien : estado === false ? mal : "border-ac-borde"} ${linea ? "ml-6" : ""}`}
      whileDrag={{ scale: 1.03, boxShadow: "0 12px 28px rgba(0,0,0,0.18)" }}
      data-testid={`orden-${id}`}
    >
      {linea && <span className="absolute -left-[22px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-ac-pri bg-ac-fondo" aria-hidden />}
      <button
        type="button"
        className="touch-none w-9 h-11 flex items-center justify-center text-ac-texto-2 disabled:opacity-30"
        onPointerDown={(e) => !bloqueado && controles.start(e)}
        disabled={bloqueado}
        aria-label="Arrastrar"
      >
        <GripVertical className="w-5 h-5" />
      </button>
      <span className="w-7 h-7 shrink-0 rounded-full bg-ac-pri-suave text-ac-pri-texto  text-sm font-bold flex items-center justify-center">{n + 1}</span>
      <span className="flex-1 text-[15px] leading-snug font-medium">
        {texto}
        {fecha && <span className="block text-xs font-semibold text-ac-pri-texto  mt-0.5">{fecha}</span>}
      </span>
      {estado != null ? (
        <Marca ok={estado} />
      ) : (
        <span className="flex flex-col">
          <button type="button" onClick={() => mover(-1)} disabled={bloqueado || n === 0} className="w-8 h-6 flex items-center justify-center disabled:opacity-20" aria-label="Subir" data-fijo><ArrowUp className="w-4 h-4" /></button>
          <button type="button" onClick={() => mover(1)} disabled={bloqueado || n === total - 1} className="w-8 h-6 flex items-center justify-center disabled:opacity-20" aria-label="Bajar" data-fijo><ArrowDown className="w-4 h-4" /></button>
        </span>
      )}
    </Reorder.Item>
  );
}

export function Ordena({ items, correcto, fechas, bloqueado, alCambiar, linea }: { items: string[]; correcto: number[] | null; fechas?: string[] | null; bloqueado: boolean; alCambiar: (orden: number[]) => void; linea?: boolean }) {
  const [orden, setOrden] = useState<number[]>(() => items.map((_, i) => i));
  useEffect(() => {
    alCambiar(orden);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orden]);
  const mover = (pos: number, d: -1 | 1) => {
    const o = [...orden];
    const j = pos + d;
    if (j < 0 || j >= o.length) return;
    [o[pos], o[j]] = [o[j], o[pos]];
    setOrden(o);
  };
  return (
    <div className={linea ? "relative" : ""}>
      {linea && <span className="absolute left-[7px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-amber-400 to-orange-600 rounded-full" aria-hidden />}
      <Reorder.Group axis="y" values={orden} onReorder={(o) => !bloqueado && setOrden(o)} className="flex flex-col gap-2">
        {orden.map((id, pos) => (
          <FilaOrden
            key={id}
            id={id}
            texto={items[id]}
            n={pos}
            total={orden.length}
            mover={(d) => mover(pos, d)}
            bloqueado={bloqueado}
            estado={correcto ? correcto[pos] === id : null}
            fecha={correcto && fechas ? fechas[id] : undefined}
            linea={linea}
          />
        ))}
      </Reorder.Group>
      {correcto && correcto.some((id, pos) => orden[pos] !== id) && (
        <div className="mt-4 rounded-2xl border border-ac-bien-b/40 bg-ac-bien-f/60 p-3">
          <p className="text-sm font-bold text-ac-bien-t  mb-1.5">El orden correcto</p>
          <ol className="space-y-1 text-sm list-decimal pl-5">
            {correcto.map((id) => (
              <li key={id}>
                {items[id]}
                {fechas && <span className="text-xs text-ac-texto-2"> · {fechas[id]}</span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- ¿verdad o error?

export function Verdad({ vista, correccion, devolucion, bloqueado, alEnviar }: PropsPieza<VistaDe<"verdad-o-error">>) {
  const quieto = useReducedMotion();
  const [elegida, setElegida] = useState<boolean | null>(null);
  useEffect(() => setElegida(null), [vista.afirmacion]);
  const enviar = (v: boolean) => {
    if (bloqueado) return;
    setElegida(v);
    alEnviar({ pieza: "verdad", verdad: v });
  };
  const ok = devolucion ? devolucion.bien : null;
  return (
    <div className="flex flex-col items-center" data-testid="pieza-verdad">
      <p className="text-xs font-semibold text-ac-texto-2 mb-3">Afirmación {vista.paso + 1} de {vista.pasos}</p>
      <motion.div
        key={vista.afirmacion}
        drag={bloqueado || quieto ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.6}
        onDragEnd={(_, info) => {
          if (info.offset.x > 110) enviar(true);
          else if (info.offset.x < -110) enviar(false);
        }}
        initial={quieto ? false : { opacity: 0, scale: 0.92, y: 16 }}
        animate={ok === false && !quieto ? { opacity: 1, scale: 1, y: 0, x: [0, -10, 10, -6, 6, 0] } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className={`w-full min-h-[180px] rounded-3xl border-2 p-6 flex flex-col justify-center cursor-grab active:cursor-grabbing ${ok === true ? bien : ok === false ? mal : "border-ac-pri/60 bg-ac-sup-el"}`}
      >
        <Quote className="w-6 h-6 text-ac-pri-texto/60 mb-2" aria-hidden />
        <p className="text-xl font-semibold leading-snug">{vista.afirmacion}</p>
        {correccion && (
          <p className="mt-4 text-sm font-bold">{correccion.verdad ? "Es verdad." : "Es un error."}</p>
        )}
      </motion.div>
      {!bloqueado && !quieto && <p className="text-xs text-ac-texto-2 mt-2">También puedes deslizar: a la derecha es verdad, a la izquierda es un error.</p>}
      <div className="grid grid-cols-2 gap-3 w-full mt-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => enviar(false)}
          disabled={bloqueado}
          className={`h-14 rounded-2xl border-2 font-bold text-lg flex items-center justify-center gap-2 ${elegida === false ? "border-ac-mal-b bg-ac-mal-f" : "border-ac-mal-b/70 text-ac-mal-t "} disabled:opacity-70`}
          data-testid="verdad-error"
        >
          <SignoError className="w-5 h-5" /> <span data-fijo>Error</span>
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => enviar(true)}
          disabled={bloqueado}
          className={`h-14 rounded-2xl border-2 font-bold text-lg flex items-center justify-center gap-2 ${elegida === true ? "border-ac-bien-b bg-ac-bien-f" : "border-ac-bien-b/70 text-ac-bien-t "} disabled:opacity-70`}
          data-testid="verdad-verdad"
        >
          <Check className="w-5 h-5" /> <span data-fijo>Verdad</span>
        </motion.button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- encuentra el error

export function EncuentraError({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"error">>) {
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    alCambiar(sel == null ? null : { pieza: "error", frase: sel });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);
  return (
    <div className="flex flex-col gap-2" role="radiogroup" aria-label="Frases" data-testid="pieza-error">
      {vista.frases.map((f, k) => {
        const esMalo = correccion ? correccion.malo === k : false;
        const cls = correccion ? (esMalo ? mal : sel === k ? "border-ac-borde opacity-80" : "border-ac-borde bg-ac-sup") : sel === k ? elegido : base;
        return (
          <motion.button
            key={k}
            type="button"
            role="radio"
            aria-checked={sel === k}
            whileTap={{ scale: 0.98 }}
            onClick={() => !bloqueado && setSel(k)}
            className={`text-left rounded-2xl border-2 px-4 py-3 text-[15px] leading-snug ${cls}`}
            data-testid={`frase-${k}`}
          >
            <span className={esMalo ? "line-through decoration-ac-mal-b/70" : ""}>{f}</span>
            {esMalo && <span className="block mt-2 text-sm font-semibold text-ac-bien-t  no-underline">Debería decir: {correccion!.correccion}</span>}
            {correccion && !esMalo && sel === k && <span className="block mt-1 text-xs font-semibold text-ac-texto-2">Esta frase está bien.</span>}
          </motion.button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- situación (y los pasos de un caso)

export function Opciones({ opciones, correcta, explicas, bloqueado, alElegir, marcarValor }: { opciones: string[]; correcta: number | null; explicas: string[] | null; bloqueado: boolean; alElegir: (k: number) => void; marcarValor?: (k: number) => boolean | null }) {
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => setSel(null), [opciones.join("|")]);
  return (
    <div className="flex flex-col gap-2.5" role="radiogroup">
      {opciones.map((o, k) => {
        const ok = correcta != null ? k === correcta : marcarValor ? marcarValor(k) : null;
        const corregida = correcta != null || (marcarValor && marcarValor(k) != null);
        // (18-dic) como en la maqueta: la letra en su círculo, la elegida en violeta y, al comprobar, la buena en verde
        // y la que eligió mal con su signo de exclamación
        const estado = corregida ? (ok ? "bien" : sel === k ? "mal" : "apagada") : sel === k ? "elegida" : "normal";
        return (
          <motion.button
            key={k}
            type="button"
            role="radio"
            aria-checked={sel === k}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              if (bloqueado) return;
              setSel(k);
              alElegir(k);
            }}
            disabled={bloqueado && !corregida}
            className="ac-opcion !items-start"
            data-estado={estado}
            data-testid={`opcion-${k}`}
          >
            <span className="ac-letra mt-[-2px]" aria-hidden>
              {String.fromCharCode(65 + k)}
            </span>
            <span className="flex-1 min-w-0">
              {o}
              {explicas && <span className="block mt-1.5 text-[14px] font-medium leading-[20px] text-ac-texto-2">{explicas[k]}</span>}
            </span>
            {estado === "bien" && <Marca ok />}
            {estado === "mal" && <Marca ok={false} />}
          </motion.button>
        );
      })}
    </div>
  );
}

export function Situacion({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"situacion">>) {
  return (
    <div data-testid="pieza-situacion">
      <div className="rounded-3xl bg-gradient-to-br from-ac-info-f to-indigo-50  dark:to-indigo-950/30 border border-ac-info-b/50  p-4 mb-4">
        <Quote className="w-5 h-5 text-ac-info-t/70 mb-1" aria-hidden />
        <p className="font-ac-lectura text-[17px] leading-[27px]">{vista.caso}</p>
      </div>
      <p className="ac-pregunta mb-3">{vista.pregunta}</p>
      <Opciones opciones={vista.opciones} correcta={correccion ? correccion.correcta : null} explicas={correccion ? correccion.explicas : null} bloqueado={bloqueado} alElegir={(k) => alCambiar({ pieza: "situacion", opcion: k })} />
    </div>
  );
}

// ---------------------------------------------------------------- explícalo con tus palabras

export const contarPalabras = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export function Escribir({ pregunta, min, max, correccion, bloqueado, alCambiar }: { pregunta: string; min: number; max: number; correccion: { nota: number; ideas: { texto: string; ok: boolean; medio?: boolean }[]; avisos?: string[]; modelo: string } | null; bloqueado: boolean; alCambiar: (texto: string | null) => void }) {
  const quieto = useReducedMotion();
  const [texto, setTexto] = useState("");
  const n = contarPalabras(texto);
  const ref = useRef<HTMLTextAreaElement>(null);
  // (6-dic) el dictado: lo que dice queda escrito al final de lo que ya escribió
  const dictado = useDictado((frase) =>
    setTexto((t) => {
      const antes = t.trimEnd();
      // con mayúscula al empezar y después de un punto (el reconocedor la escribe casi siempre en minúscula)
      const f = !antes || /[.!?¡¿…]$/.test(antes) ? frase.charAt(0).toUpperCase() + frase.slice(1) : frase;
      return antes ? `${antes} ${f}` : f;
    }),
  );
  useEffect(() => {
    if (bloqueado && dictado.escuchando) dictado.parar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bloqueado]);
  useEffect(() => {
    alCambiar(n >= 5 ? texto : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto]);
  // el medidor: se llena hasta el mínimo (ámbar), queda verde entre el mínimo y el máximo y rojo si se pasa
  const lleno = Math.min(1, n / Math.max(1, max));
  const colorMedidor = n > max ? "bg-ac-mal-b" : n >= min ? "bg-ac-bien-b" : "bg-ac-pri";
  return (
    <div data-testid="pieza-explica">
      <p className="ac-pregunta mb-3">{pregunta}</p>
      <div className="relative">
        <textarea
          ref={ref}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          disabled={bloqueado}
          rows={5}
          className={`w-full rounded-2xl border-2 bg-ac-sup p-4 text-[16px] leading-relaxed focus:outline-none focus:border-ac-pri disabled:opacity-90 ${dictado.escuchando ? "border-ac-mal-b" : "border-ac-borde"}`}
          placeholder="Escribe aquí con tus palabras…"
          aria-label={pregunta}
          data-testid="explica-texto"
        />
        {dictado.escuchando && dictado.provisorio && (
          <p className="px-1 -mt-1 mb-1 text-[14px] italic text-ac-texto-2" aria-live="polite">
            {dictado.provisorio}…
          </p>
        )}
      </div>
      <div className="mt-1.5 flex items-center gap-3">
        {dictado.disponible && !bloqueado && (
          <button
            type="button"
            onClick={() => {
              if (dictado.escuchando) {
                sonarMicro(false);
                dictado.parar();
              } else {
                sonarMicro(true);
                dictado.empezar();
              }
            }}
            className={`relative shrink-0 h-11 rounded-full pl-3 pr-4 inline-flex items-center gap-2 text-[14px] font-bold ${
              dictado.escuchando ? "bg-ac-mal-b text-white" : "border-2 border-ac-borde bg-ac-sup text-ac-texto hover:border-ac-pri"
            }`}
            aria-pressed={dictado.escuchando}
            data-testid="dictar"
            data-fijo
          >
            {dictado.escuchando && !quieto && (
              <motion.span className="absolute inset-0 rounded-full border-2 border-ac-mal-b" initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 1.35, opacity: 0 }} transition={{ duration: 1.2, repeat: Infinity }} aria-hidden />
            )}
            {dictado.escuchando ? <Square className="w-4 h-4" fill="currentColor" /> : <Mic className="w-5 h-5 text-ac-pri-texto" />}
            {dictado.escuchando ? "Escuchando… toca para parar" : "Dictar"}
          </button>
        )}
        <div className="flex-1 min-w-0" data-fijo>
          <div className="relative h-2 rounded-full bg-ac-texto/10 overflow-hidden" aria-hidden>
            <motion.div className={`absolute inset-y-0 left-0 rounded-full ${colorMedidor}`} initial={false} animate={{ width: `${lleno * 100}%` }} transition={{ type: "spring", stiffness: 160, damping: 22 }} />
            <span className="absolute inset-y-0 w-0.5 bg-ac-texto/35" style={{ left: `${(min / Math.max(1, max)) * 100}%` }} />
          </div>
          <p className={`text-xs mt-1 text-right ${n > max ? "text-ac-mal-t" : n >= min ? "text-ac-bien-t " : "text-ac-texto-2"}`}>
            {n} {n === 1 ? "palabra" : "palabras"} (de {min} a {max})
          </p>
        </div>
      </div>
      {dictado.aviso && (
        <p className="mt-1 text-[13px] font-semibold text-ac-pri-texto " role="status">
          {dictado.aviso}
        </p>
      )}
      {correccion && (
        <div className="mt-3 space-y-3">
          <div className="flex items-center gap-3">
            <span className={`text-3xl font-black ${correccion.nota >= 80 ? "text-ac-bien-t" : correccion.nota >= 50 ? "text-ac-pri-texto" : "text-ac-mal-t"}`}>{correccion.nota}</span>
            <span className="text-sm text-ac-texto-2 leading-tight">de 100: lo que tu respuesta dice de las ideas de la lección</span>
          </div>
          <ul className="space-y-1.5">
            {correccion.ideas.map((i, k) => (
              <li key={k} className="flex items-start gap-2 text-[15px]">
                <Marca ok={i.ok} medio={i.medio} />
                <span>
                  {i.texto}
                  {!i.ok && i.medio && <span className="ml-1 text-xs font-semibold text-ac-pri-texto " data-fijo>(a medias)</span>}
                </span>
              </li>
            ))}
          </ul>
          {!!correccion.avisos?.length && (
            <ul className="text-sm text-ac-pri-texto  space-y-1">
              {correccion.avisos.map((a, k) => (
                <li key={k}>{a}</li>
              ))}
            </ul>
          )}
          <details className="rounded-2xl border border-ac-borde p-3" open={correccion.nota < 80}>
            <summary className="font-semibold text-sm cursor-pointer">Una buena respuesta</summary>
            <p className="mt-2 text-[15px] leading-relaxed">{correccion.modelo}</p>
          </details>
        </div>
      )}
    </div>
  );
}

export function Explica({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"texto">>) {
  return <Escribir pregunta={vista.pregunta} min={vista.min} max={vista.max} correccion={correccion} bloqueado={bloqueado} alCambiar={(t) => alCambiar(t == null ? null : { pieza: "explica", texto: t })} />;
}
