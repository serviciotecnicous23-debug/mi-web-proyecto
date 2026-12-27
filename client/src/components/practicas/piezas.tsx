// Las piezas del motor de prácticas, como las usa el alumno en el teléfono: todo se hace con un dedo (tocar una cosa y
// luego su lugar; en ordenar, también arrastrar) y, al comprobar, cada pieza marca lo que quedó bien y lo que no.
// Cada pieza avisa su respuesta con `alCambiar` (null mientras está incompleta); las que se responden con un toque
// (verdad o error) la envían sola con `alEnviar`. Lo que comparten (la opción, el avance, la frase con espacios) está en
// partes.tsx y sus estilos, en practicas.css.
import { useEffect, useRef, useState } from "react";
import { Reorder, motion, useDragControls, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, Check, GripVertical, Hand, Mic, Quote, Square } from "lucide-react";
import type { Devolucion, Formato, ItemVista, RespuestaPractica } from "@shared/practicas";
import { useDictado } from "./dictado";
import { Avance, EnEspacio, Frase, Marca, OpcionesDeUnToque, SignoError, type EstadoOpcion } from "./partes";
import { sonarMicro } from "./sonido";

export { Marca, SignoError };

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
  /** (el laberinto y la carrera) Seguir enseguida, sin esperar, mientras se ve la buena. */
  alSeguir?: () => void;
};

// ---------------------------------------------------------------- relámpago (las tarjetas de la lección)

/**
 * «Relámpago»: la pregunta de cada tarjeta con tres respuestas (la suya y las de otras tarjetas). Antes el alumno
 * volteaba la tarjeta y se calificaba solo («lo sabía»), lo que confundía al comienzo y dejaba hacer trampa.
 */
export function Relampago({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"relampago">>) {
  const quieto = useReducedMotion();
  return (
    <div data-testid="pieza-relampago">
      <Avance paso={vista.paso} pasos={vista.pasos}>{`Pregunta ${vista.paso + 1} de ${vista.pasos}`}</Avance>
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
      <OpcionesDeUnToque opciones={vista.opciones} correcta={correccion ? correccion.correcta : null} bloqueado={bloqueado} alElegir={(k) => alEnviar({ pieza: "tarjetas", opcion: k })} />
    </div>
  );
}

// ---------------------------------------------------------------- completa la idea

/** «Completa la idea»: se toca una palabra del banco y vuela a su espacio (y se devuelve tocándola en la frase). */
export function Completa({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"banco">>) {
  const quieto = useReducedMotion();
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
      <Frase
        partes={vista.partes}
        hueco={(h) => {
          const k = llenos[h];
          const marca: boolean | null = correccion ? correccion.marcas[h] : null;
          const estado = marca === true ? "bien" : marca === false ? "mal" : k != null ? "lleno" : activo === h ? "activo" : "vacio";
          return (
            <motion.button
              key={k ?? "vacio"}
              layoutId={k != null && !quieto ? `banco-${k}` : undefined}
              type="button"
              onClick={() => quitar(h)}
              className="fj-espacio"
              data-estado={estado}
              aria-label={k != null ? `Hueco ${h + 1}: ${vista.banco[k]}. Toca para quitar.` : `Hueco ${h + 1}, vacío`}
              data-testid={`hueco-${h}`}
            >
              <EnEspacio texto={k != null ? vista.banco[k] : ""} correcta={marca === false ? correccion.correctas[h] : null} />
            </motion.button>
          );
        }}
      />
      {!bloqueado && (
        <div className="flex flex-wrap gap-2.5 mt-6 justify-center" role="group" aria-label="Palabras para elegir">
          {vista.banco.map((w, k) =>
            // (la palabra que ya está en la frase deja su lugar: las demás no se mueven de donde estaban)
            usados.has(k) ? (
              <span key={k} className="fj-ficha fj-lugar" aria-hidden>
                {w}
              </span>
            ) : (
              <motion.button key={k} layoutId={quieto ? undefined : `banco-${k}`} type="button" whileTap={{ scale: 0.94 }} onClick={() => poner(k)} className="fj-ficha" data-testid={`palabra-${k}`}>
                {w}
              </motion.button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- relaciona

/** «Relaciona»: cada idea trae su número; al unirla, su pareja recibe el mismo número y el mismo color. */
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
  /** Lo que lleva la esquina de cada tarjeta: su número y, al corregir, si quedó bien. */
  const esquina = (de: number, ok: boolean | null) =>
    ok != null ? (
      <span className="fj-esquina">
        <Marca ok={ok} />
      </span>
    ) : (
      <span className="fj-esquina fj-numero" aria-hidden>
        {de + 1}
      </span>
    );
  return (
    <div className="grid grid-cols-2 gap-x-3.5" data-testid="pieza-relaciona">
      <div className="grid content-start gap-3" role="group" aria-label="Ideas">
        {vista.izquierda.map((t, i) => {
          const ok: boolean | null = correccion ? correccion.marcas[i] : null;
          const estado: EstadoOpcion = ok === true ? "bien" : ok === false ? "mal" : izq === i ? "elegida" : "normal";
          return (
            <motion.button
              key={i}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => elegirIzq(i)}
              className={`ac-opcion ${ok == null && pares[i] != null && izq !== i ? "fj-tono" : ""}`}
              data-tono={i % 6}
              data-denso
              data-estado={estado}
              aria-pressed={izq === i}
              data-testid={`izq-${i}`}
            >
              {esquina(i, ok)}
              <span className="flex-1 min-w-0 font-bold">{t}</span>
            </motion.button>
          );
        })}
      </div>
      <div className="grid content-start gap-3" role="group" aria-label="Lo que les corresponde">
        {vista.derecha.map((t, j) => {
          const de = pares.indexOf(j);
          const correctaDe = correccion ? correccion.correctas.indexOf(j) : -1;
          const ok: boolean | null = correccion && de >= 0 ? correccion.marcas[de] : null;
          return (
            <motion.button
              key={j}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => elegirDer(j)}
              className={`ac-opcion ${ok == null && de >= 0 ? "fj-tono" : ""}`}
              data-tono={de >= 0 ? de % 6 : undefined}
              data-denso
              data-estado={ok === true ? "bien" : ok === false ? "mal" : "normal"}
              data-testid={`der-${j}`}
            >
              {de >= 0 && esquina(de, ok)}
              <span className="flex-1 min-w-0">
                {t}
                {correccion && ok === false && correctaDe >= 0 && (
                  <span className="block mt-1.5 text-[13px] leading-[18px] font-bold text-ac-bien-t">
                    <span data-fijo>Va con:</span> {vista.izquierda[correctaDe]}
                  </span>
                )}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- clasifica (recuadros)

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
  const ficha = (k: number) => {
    const ok: boolean | null = correccion ? correccion.marcas[k] : null;
    return (
      <motion.button
        key={k}
        layoutId={quieto ? undefined : `frase-${k}`}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (bloqueado) return;
          // (con otra frase elegida, tocar una que ya está en su recuadro es tocar ese recuadro)
          const g = grupoDe[k];
          if (sel != null && sel !== k && g != null && grupoDe[sel] !== g) return llevar(g);
          setSel(sel === k ? null : k);
        }}
        className="ac-opcion"
        data-denso
        data-estado={ok === true ? "bien" : ok === false ? "mal" : sel === k ? "elegida" : "normal"}
        aria-pressed={sel === k}
        data-testid={`frase-${k}`}
      >
        <span className="flex-1 min-w-0">
          {vista.frases[k]}
          {correccion && ok === false && (
            <span className="block mt-1 text-[13px] leading-[18px] font-bold text-ac-bien-t">
              <span data-fijo>Va en:</span> {vista.grupos[correccion.correctas[k]]}
            </span>
          )}
          {correccion && correccion.explicas[k] && <span className="block mt-1 text-[13px] leading-[18px] font-medium text-ac-texto-2">{correccion.explicas[k]}</span>}
        </span>
        {ok != null && <Marca ok={ok} />}
      </motion.button>
    );
  };
  const sueltas = grupoDe.map((g, k) => (g == null ? k : -1)).filter((k) => k >= 0);
  const enciende = sel != null && !bloqueado;
  // (dos grupos van uno al lado del otro solo si sus frases son cortas: en el teléfono, media pantalla no alcanza)
  const enColumnas = vista.grupos.length === 2 && vista.frases.every((f) => f.length <= 24) && !correccion;
  return (
    <div data-testid="pieza-clasifica">
      <div className={`grid gap-2.5 ${enColumnas ? "grid-cols-2" : "grid-cols-1"}`}>
        {vista.grupos.map((g, gi) => {
          const suyas = grupoDe.map((x, k) => (x === gi ? k : -1)).filter((k) => k >= 0);
          return (
            <motion.div
              key={gi}
              role="button"
              tabIndex={0}
              onClick={() => llevar(gi)}
              onKeyDown={(e) => e.target === e.currentTarget && (e.key === "Enter" || e.key === " ") && llevar(gi)}
              animate={enciende && !quieto ? { scale: [1, 1.015, 1] } : { scale: 1 }}
              transition={enciende ? { repeat: Infinity, duration: 1.4 } : undefined}
              className="fj-grupo fj-tono"
              data-tono={gi % 6}
              data-llama={enciende || undefined}
              aria-label={`Recuadro: ${g}`}
              data-testid={`grupo-${gi}`}
            >
              <p>
                {g} <small>{suyas.length}</small>
              </p>
              <div className="px-2.5 pb-2.5 pt-0.5 flex flex-col gap-1.5 flex-1">
                {suyas.map((k) => ficha(k))}
                {enciende && (
                  <p className="fj-aqui">
                    <Hand aria-hidden /> <span data-fijo>Toca aquí para ponerla</span>
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
      {!correccion && (
        <p className="fj-ahora" aria-live="polite">
          <Hand aria-hidden />
          <span data-fijo>
            {sueltas.length
              ? sel == null
                ? `1. Toca una frase · 2. Toca su recuadro (quedan ${sueltas.length})`
                : "Ahora toca el recuadro donde va esa frase."
              : "Todas están en su recuadro. Si quieres cambiar una, tócala y elige otro recuadro."}
          </span>
        </p>
      )}
      {sueltas.length > 0 && (
        <div className="grid gap-2" role="group" aria-label="Frases por llevar">
          {sueltas.map((k) => ficha(k))}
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
      className="fj-fila"
      data-estado={estado === true ? "bien" : estado === false ? "mal" : undefined}
      data-linea={linea || undefined}
      whileDrag={{ scale: 1.03, boxShadow: "0 14px 30px -8px rgba(43,26,64,0.4)", zIndex: 5 }}
      data-testid={`orden-${id}`}
    >
      <button
        type="button"
        className="touch-none w-10 self-stretch flex items-center justify-center text-ac-tenue disabled:hidden"
        onPointerDown={(e) => !bloqueado && controles.start(e)}
        disabled={bloqueado}
        aria-label="Arrastrar"
        data-fijo
      >
        <GripVertical className="w-5 h-5" />
      </button>
      <span className="fj-numero" aria-hidden>
        {n + 1}
      </span>
      <span className="flex-1 min-w-0 py-2.5">
        {texto}
        {fecha && <span className="block mt-0.5 text-[13px] leading-[18px] font-bold text-ac-pri-texto">{fecha}</span>}
      </span>
      {estado != null ? (
        <span className="px-1.5">
          <Marca ok={estado} />
        </span>
      ) : (
        <span className="flex flex-col self-stretch justify-center">
          <button type="button" onClick={() => mover(-1)} disabled={bloqueado || n === 0} className="fj-mover" aria-label="Subir" data-fijo>
            <ArrowUp />
          </button>
          <button type="button" onClick={() => mover(1)} disabled={bloqueado || n === total - 1} className="fj-mover" aria-label="Bajar" data-fijo>
            <ArrowDown />
          </button>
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
    <div>
      <Reorder.Group axis="y" values={orden} onReorder={(o) => !bloqueado && setOrden(o)} className={linea ? "fj-filas fj-hilo" : "fj-filas"}>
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
        <div className="fj-buena mt-4">
          <p data-fijo>El orden correcto</p>
          <ol className="grid gap-1.5">
            {correcto.map((id, pos) => (
              <li key={id} className="flex items-start gap-2.5">
                <span className="fj-numero !w-[22px] !h-[22px] !text-[12px]" aria-hidden>
                  {pos + 1}
                </span>
                <span className="flex-1 min-w-0">
                  {items[id]}
                  {fechas && <span className="text-[13px] font-semibold text-ac-texto-2"> · {fechas[id]}</span>}
                </span>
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
    <div data-testid="pieza-verdad">
      <Avance paso={vista.paso} pasos={vista.pasos}>{`Afirmación ${vista.paso + 1} de ${vista.pasos}`}</Avance>
      <motion.div
        key={vista.afirmacion}
        drag={bloqueado || quieto ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.6}
        onDragEnd={(_, info) => {
          if (info.offset.x > 110) enviar(true);
          else if (info.offset.x < -110) enviar(false);
        }}
        initial={quieto ? false : { opacity: 0, scale: 0.94, y: 16 }}
        animate={ok === false && !quieto ? { opacity: 1, scale: 1, y: 0, x: [0, -10, 10, -6, 6, 0] } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className="fj-carta"
        data-estado={ok === true ? "bien" : ok === false ? "mal" : undefined}
        data-suelta={(!bloqueado && !quieto) || undefined}
      >
        <p>{vista.afirmacion}</p>
        {correccion && (
          <p className="mt-3 inline-flex items-center justify-center gap-2 text-[15px] leading-5 font-bold">
            {correccion.verdad ? <Check className="w-5 h-5" strokeWidth={3} aria-hidden /> : <SignoError className="w-5 h-5" />}
            <span data-fijo>{correccion.verdad ? "Es verdad." : "Es un error."}</span>
          </p>
        )}
      </motion.div>
      <div className="grid grid-cols-2 gap-3 mt-4">
        <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={() => enviar(false)} disabled={bloqueado} className="fj-lado fj-tono !text-[17px]" data-tono="mal" data-elegido={elegida === false || undefined} data-testid="verdad-error">
          <SignoError className="w-5 h-5" /> <span data-fijo>Error</span>
        </motion.button>
        <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={() => enviar(true)} disabled={bloqueado} className="fj-lado fj-tono !text-[17px]" data-tono="bien" data-elegido={elegida === true || undefined} data-testid="verdad-verdad">
          <Check strokeWidth={3} /> <span data-fijo>Verdad</span>
        </motion.button>
      </div>
      {!bloqueado && !quieto && <p className="fj-ayuda">También puedes deslizar: a la derecha es verdad, a la izquierda es un error.</p>}
    </div>
  );
}

// ---------------------------------------------------------------- encuentra el error

/** «Encuentra el error»: al corregir, la que tenía el error queda en verde (era la que había que tocar), con lo que debería decir. */
export function EncuentraError({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"error">>) {
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    alCambiar(sel == null ? null : { pieza: "error", frase: sel });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);
  return (
    <div className="grid gap-2.5" role="radiogroup" aria-label="Frases" data-testid="pieza-error">
      {vista.frases.map((f, k) => {
        const esMalo = correccion ? correccion.malo === k : false;
        const estado: EstadoOpcion = correccion ? (esMalo ? "bien" : sel === k ? "mal" : "apagada") : sel === k ? "elegida" : "normal";
        return (
          <motion.button key={k} type="button" role="radio" aria-checked={sel === k} whileTap={{ scale: 0.98 }} onClick={() => !bloqueado && setSel(k)} className="ac-opcion !items-start" data-estado={estado} data-testid={`frase-${k}`}>
            {estado === "bien" ? <Marca ok grande /> : estado === "mal" ? <Marca ok={false} grande /> : <span className="ac-letra -mt-[3px]" aria-hidden>{String.fromCharCode(65 + k)}</span>}
            <span className="flex-1 min-w-0">
              <span className={esMalo ? "line-through decoration-2 decoration-ac-mal-b" : ""}>{f}</span>
              {esMalo && (
                <span className="block mt-2 text-[15px] leading-[21px] text-ac-texto">
                  <span className="text-ac-bien-t" data-fijo>
                    Debería decir:
                  </span>{" "}
                  {correccion!.correccion}
                </span>
              )}
              {correccion && !esMalo && sel === k && (
                <span className="block mt-1 text-[13px] leading-[18px]" data-fijo>
                  Esta frase está bien.
                </span>
              )}
            </span>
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
    <div className="grid gap-2.5" role="radiogroup" aria-label="Respuestas">
      {opciones.map((o, k) => {
        const ok = correcta != null ? k === correcta : marcarValor ? marcarValor(k) : null;
        const corregida = correcta != null || (marcarValor && marcarValor(k) != null);
        // (18-dic) como en la maqueta: la letra en su círculo, la elegida en violeta y, al comprobar, la buena en verde
        // y la que eligió mal con su signo de exclamación
        const estado: EstadoOpcion = corregida ? (ok ? "bien" : sel === k ? "mal" : "apagada") : sel === k ? "elegida" : "normal";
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
            {/* (al corregir, el signo toma el lugar de la letra: el texto no se corre) */}
            {estado === "bien" ? <Marca ok grande /> : estado === "mal" ? <Marca ok={false} grande /> : <span className="ac-letra -mt-[3px]" aria-hidden>{String.fromCharCode(65 + k)}</span>}
            <span className="flex-1 min-w-0">
              {o}
              {explicas && <span className="block mt-1.5 text-[14px] font-medium leading-[20px] text-ac-texto-2">{explicas[k]}</span>}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function Situacion({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"situacion">>) {
  return (
    <div data-testid="pieza-situacion">
      <div className="fj-relato mb-4">
        <Quote className="w-5 h-5 mb-1 text-ac-info-t/70" aria-hidden />
        <p>{vista.caso}</p>
      </div>
      <p className="ac-pregunta mb-3.5">{vista.pregunta}</p>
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
  // el medidor: se llena hasta el mínimo (violeta), queda verde entre el mínimo y el máximo y rojo si se pasa
  const lleno = Math.min(1, n / Math.max(1, max));
  const colorMedidor = n > max ? "bg-ac-mal-b" : n >= min ? "bg-ac-bien-b" : "bg-ac-pri";
  return (
    <div data-testid="pieza-explica">
      <p className="ac-pregunta mb-3.5">{pregunta}</p>
      <textarea
        ref={ref}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        disabled={bloqueado}
        rows={correccion ? 3 : 5}
        className="fj-hoja"
        data-oye={dictado.escuchando || undefined}
        placeholder="Escribe aquí con tus palabras…"
        aria-label={pregunta}
        data-testid="explica-texto"
      />
      {dictado.escuchando && dictado.provisorio && (
        <p className="px-1 mt-1.5 text-[15px] italic text-ac-texto-2" aria-live="polite">
          {dictado.provisorio}…
        </p>
      )}
      <div className={correccion ? "hidden" : "mt-2.5 flex items-center gap-3"}>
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
            className={`relative shrink-0 h-11 rounded-full pl-3 pr-4 inline-flex items-center gap-2 text-[14px] font-bold ${dictado.escuchando ? "bg-ac-mal-b text-white" : "bg-ac-pri-suave text-ac-pri-texto"}`}
            aria-pressed={dictado.escuchando}
            data-testid="dictar"
            data-fijo
          >
            {dictado.escuchando && !quieto && (
              <motion.span className="absolute inset-0 rounded-full border-2 border-ac-mal-b" initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 1.35, opacity: 0 }} transition={{ duration: 1.2, repeat: Infinity }} aria-hidden />
            )}
            {dictado.escuchando ? <Square className="w-4 h-4" fill="currentColor" /> : <Mic className="w-5 h-5" />}
            {dictado.escuchando ? "Escuchando… toca para parar" : "Dictar"}
          </button>
        )}
        <div className="flex-1 min-w-0" data-fijo>
          <div className="relative h-2 rounded-full bg-ac-sup-2 overflow-hidden" aria-hidden>
            <motion.div className={`absolute inset-y-0 left-0 rounded-full ${colorMedidor}`} initial={false} animate={{ width: `${lleno * 100}%` }} transition={{ type: "spring", stiffness: 160, damping: 22 }} />
            <span className="absolute inset-y-0 w-0.5 bg-ac-texto/35" style={{ left: `${(min / Math.max(1, max)) * 100}%` }} />
          </div>
          <p className={`text-[13px] leading-[18px] font-semibold mt-1 text-right tabular-nums ${n > max ? "text-ac-mal-t" : n >= min ? "text-ac-bien-t " : "text-ac-texto-2"}`}>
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
        <div className="mt-4 space-y-3.5">
          <div className="flex items-center gap-3" data-ver>
            <span className={`text-[34px] leading-none font-extrabold tabular-nums ${correccion.nota >= 80 ? "text-ac-bien-t" : correccion.nota >= 50 ? "text-ac-casi-t" : "text-ac-mal-t"}`}>{correccion.nota}</span>
            <span className="text-[14px] text-ac-texto-2 leading-tight">de 100: lo que tu respuesta dice de las ideas de la lección</span>
          </div>
          <ul className="space-y-2">
            {correccion.ideas.map((i, k) => (
              <li key={k} className="flex items-start gap-2.5 text-[15px] leading-[21px]">
                <Marca ok={i.ok} medio={i.medio} />
                <span className="pt-px">
                  {i.texto}
                  {!i.ok && i.medio && <span className="ml-1 text-[13px] font-semibold text-ac-casi-t" data-fijo>(a medias)</span>}
                </span>
              </li>
            ))}
          </ul>
          {!!correccion.avisos?.length && (
            <ul className="text-[14px] leading-[20px] font-semibold text-ac-pri-texto space-y-1">
              {correccion.avisos.map((a, k) => (
                <li key={k}>{a}</li>
              ))}
            </ul>
          )}
          <details className="fj-buena" open={correccion.nota < 80}>
            <summary data-fijo>Una buena respuesta</summary>
            <p className="mt-1.5 !text-[15px] !leading-[23px] !font-medium !text-ac-texto">{correccion.modelo}</p>
          </details>
        </div>
      )}
    </div>
  );
}

export function Explica({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"texto">>) {
  return <Escribir pregunta={vista.pregunta} min={vista.min} max={vista.max} correccion={correccion} bloqueado={bloqueado} alCambiar={(t) => alCambiar(t == null ? null : { pieza: "explica", texto: t })} />;
}
