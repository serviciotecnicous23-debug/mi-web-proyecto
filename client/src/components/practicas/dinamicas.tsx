// Las dinámicas del catálogo de Luis (26-nov): el mismo contenido de la lección, jugado como anagrama, sopa de letras,
// crucigrama, «Arma la frase», «Adivina la palabra», memoria, «¡Atrápalas!», «Globos» y (4-dic) «Laberinto» y «Carrera
// de asociaciones». Todo se hace con un dedo y está pensado primero para el teléfono (375 de ancho). Adivina la palabra,
// la memoria, ¡Atrápalas!, Globos, el laberinto y la carrera envían solas con `alEnviar`; las demás avisan su respuesta
// con `alCambiar` (null mientras está incompleta) y piden «Comprobar».
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Balloon, Check, DoorClosed, DoorOpen, Droplet, Flag, Flame, Footprints, HandGrab, Lock, RotateCcw, Timer, X } from "lucide-react";
import { Marca, type PropsPieza, type VistaDe } from "./piezas";

const bien = "border-emerald-500 bg-emerald-500/12 text-emerald-900 dark:text-emerald-100";
const mal = "border-rose-500 bg-rose-500/12 text-rose-900 dark:text-rose-100";

type Partes = (string | { hueco: number })[];

/** La frase con sus espacios: la puntuación que sigue a un espacio va pegada a él (no queda sola al comienzo de la línea). */
function Frase({ partes, hueco, compacta = false }: { partes: Partes; hueco: (h: number) => ReactNode; compacta?: boolean }) {
  return (
    <p className={compacta ? "text-[16px] leading-[2.2] font-medium" : "text-lg leading-[2.5] font-medium"}>
      {partes.map((p, idx) => {
        if (typeof p === "string") {
          const antes = partes[idx - 1];
          return <span key={idx}>{antes && typeof antes !== "string" ? p.replace(/^[,.;:!?)»]+/, "") : p}</span>;
        }
        const sig = partes[idx + 1];
        const pegada = typeof sig === "string" ? (sig.match(/^[,.;:!?)»]+/)?.[0] ?? "") : "";
        return (
          <span key={idx} className="whitespace-nowrap">
            {hueco(p.hueco)}
            {pegada}
          </span>
        );
      })}
    </p>
  );
}

type EstadoEspacio = "vacio" | "activo" | "lleno" | "hecho" | "falto";

/** Un espacio de la frase: vacío, con lo que lleva, ya hecho o corregido (con la buena debajo si quedó mal). */
function Espacio({ texto, estado, marca = null, etiqueta, correcta, chico = false }: { texto: string; estado: EstadoEspacio; marca?: boolean | null; etiqueta?: string; correcta?: string | null; chico?: boolean }) {
  const cls =
    marca === true
      ? `${bien} border-solid`
      : marca === false
        ? `${mal} border-solid`
        : estado === "hecho"
          ? "border-emerald-500/60 border-solid bg-emerald-500/10"
          : estado === "falto"
            ? "border-amber-500 border-solid bg-amber-500/15 text-amber-900 dark:text-amber-100"
            : estado === "lleno"
              ? "border-amber-500 border-solid bg-amber-500/15"
              : estado === "activo"
                ? "border-amber-500 bg-amber-500/5"
                : "border-muted-foreground/40";
  return (
    <span className="inline-flex flex-col items-center align-middle mx-0.5">
      <span className={`relative inline-flex items-center justify-center rounded-xl border-2 border-dashed font-semibold ${chico ? "min-w-[52px] h-8 px-2 text-[15px]" : "min-w-[72px] h-10 px-3 text-base"} ${cls}`}>
        {etiqueta && <span className="absolute -top-2.5 -left-2 rounded-full bg-amber-500 text-white text-[11px] font-black leading-none px-1.5 py-1">{etiqueta}</span>}
        {texto || " "}
      </span>
      {correcta && <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 leading-tight -mt-1">{correcta}</span>}
    </span>
  );
}

// ---------------------------------------------------------------- anagrama

/** «Anagrama»: las letras de la palabra que falta, revueltas; se tocan en orden (y se quitan tocando la casilla). */
export function Anagrama({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"anagrama">>) {
  const [puestas, setPuestas] = useState<number[]>([]);
  useEffect(() => setPuestas([]), [vista.hueco]);
  const n = vista.letras.length;
  const palabra = puestas.map((k) => vista.letras[k]).join("");
  useEffect(() => {
    alCambiar(puestas.length === n ? { pieza: "completa", huecos: [palabra] } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puestas]);
  const usadas = new Set(puestas);
  const c = correccion?.formato === "anagrama" ? (correccion as { correcta: string; bien: boolean }) : null;
  // (las casillas: en una fila hasta 8 letras; las palabras largas, en dos filas)
  const columnas = n <= 8 ? n : Math.ceil(n / 2);
  const lado = Math.min(46, Math.floor((330 - (columnas - 1) * 6) / columnas));
  return (
    <div data-testid="pieza-anagrama">
      {vista.pasos > 1 && <p className="text-xs font-semibold text-muted-foreground mb-2" data-fijo>Palabra {vista.paso + 1} de {vista.pasos}</p>}
      <Frase
        partes={vista.partes}
        hueco={(h) =>
          h < vista.hueco ? (
            <Espacio texto={vista.hechas[h]} estado="hecho" />
          ) : h === vista.hueco ? (
            <Espacio texto={c?.bien ? c.correcta : palabra || "?"} estado={puestas.length ? "lleno" : "activo"} marca={c ? c.bien : null} correcta={c && !c.bien ? c.correcta : null} />
          ) : (
            <Espacio texto="…" estado="vacio" />
          )
        }
      />
      <div className="mt-5 grid justify-center gap-1.5" style={{ gridTemplateColumns: `repeat(${columnas}, ${lado}px)` }} aria-label="Tu palabra" translate="no">
        {vista.letras.map((_, i) => {
          const k = puestas[i];
          const lleno = k != null;
          return (
            <button
              key={i}
              type="button"
              disabled={bloqueado || !lleno}
              onClick={() => setPuestas(puestas.filter((_, j) => j !== i))}
              style={{ height: lado + 6 }}
              className={`rounded-xl border-2 text-xl font-black flex items-center justify-center ${c ? (c.bien ? bien : mal) : lleno ? "border-amber-500 bg-amber-500/15" : "border-dashed border-muted-foreground/40"}`}
              aria-label={lleno ? `Letra ${i + 1}: ${vista.letras[k]}. Toca para quitarla.` : `Letra ${i + 1}, vacía`}
              data-testid={`casilla-${i}`}
            >
              {lleno ? vista.letras[k] : ""}
            </button>
          );
        })}
      </div>
      {!bloqueado && (
        <>
          <div className="mt-5 flex flex-wrap justify-center gap-2" role="group" aria-label="Letras para tocar" translate="no">
            {vista.letras.map((l, k) => (
              <motion.button
                key={k}
                type="button"
                whileTap={{ scale: 0.88 }}
                disabled={usadas.has(k)}
                onClick={() => !usadas.has(k) && setPuestas([...puestas, k])}
                className={`w-12 h-12 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-b from-amber-50 to-orange-100 dark:from-amber-900/50 dark:to-orange-950/50 text-xl font-black shadow-sm transition-opacity ${usadas.has(k) ? "opacity-0 pointer-events-none" : ""}`}
                aria-label={`Letra ${l}`}
                data-testid={`letra-${k}`}
              >
                {l}
              </motion.button>
            ))}
          </div>
          {puestas.length > 0 && (
            <div className="mt-3 flex justify-center">
              <button type="button" onClick={() => setPuestas([])} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground" data-testid="anagrama-otra-vez">
                <RotateCcw className="w-4 h-4" /> Empezar de nuevo
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- sopa de letras

const COLORES_TRAZO = ["#f59e0b", "#0ea5e9", "#8b5cf6", "#10b981", "#ec4899", "#14b8a6"];
type Celda = [number, number];
const mismaCelda = (a: Celda | null, b: Celda | null) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
const enLinea = (a: Celda, b: Celda) => {
  const dr = b[0] - a[0];
  const dc = b[1] - a[1];
  return (dr !== 0 || dc !== 0) && (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc));
};
const largoDe = (t: number[]) => Math.max(Math.abs(t[2] - t[0]), Math.abs(t[3] - t[1])) + 1;
function letrasDe(filas: string[], t: number[]): string {
  const dr = Math.sign(t[2] - t[0]);
  const dc = Math.sign(t[3] - t[1]);
  let s = "";
  for (let k = 0; k < largoDe(t); k++) s += filas[t[0] + dr * k]?.[t[1] + dc * k] ?? "";
  return s;
}
function celdasDe(t: number[]): string[] {
  const dr = Math.sign(t[2] - t[0]);
  const dc = Math.sign(t[3] - t[1]);
  return Array.from({ length: largoDe(t) }, (_, k) => `${t[0] + dr * k},${t[1] + dc * k}`);
}

/** Una palabra como va en la sopa: en mayúsculas, sin tildes (la ñ queda) y sin espacios ni signos. */
const enLetrasSopa = (s: string) =>
  s.normalize("NFD").replace(/[̀́̈]/g, "").normalize("NFC").toUpperCase().replace(/[^A-ZÑ]/g, "");
const DIRECCIONES: [number, number][] = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];

/** Dónde está una palabra de la lista en la sopa (para la ayuda; la lista está a la vista, así que no revela nada más). */
function dondeEsta(filas: string[], texto: string): number[] | null {
  const N = filas.length;
  const w = enLetrasSopa(texto);
  for (let r = 0; r < N; r++)
    for (let k = 0; k < N; k++)
      for (const [dr, dc] of DIRECCIONES) {
        const r1 = r + dr * (w.length - 1);
        const k1 = k + dc * (w.length - 1);
        if (r1 < 0 || r1 >= N || k1 < 0 || k1 >= N) continue;
        let ok = true;
        for (let j = 0; j < w.length && ok; j++) if (filas[r + dr * j][k + dc * j] !== w[j]) ok = false;
        if (ok) return [r, k, r1, k1];
      }
  return null;
}

type CorreccionSopa = {
  elegidas: { texto: string; trazo: number[]; bien: boolean }[];
  faltan: { texto: string; trazo: number[] }[];
  palabras: string[];
  marcas?: boolean[];
  dadas?: string[];
  ayudas?: number[];
};

/**
 * (8-dic) «Sopa de letras» para aprender: la lista de palabras está a la vista (las de la frase, las que van y las que
 * no, y otras palabras clave de la lección). Se marca cada una tocando su primera letra y después la última (o
 * deslizando el dedo); las de la frase, ya encontradas, se tocan para ponerlas en su espacio. Si una no aparece, se
 * puede pedir que muestre dónde empieza (esa vale la mitad). Encontrar todas suma y la frase bien completa, más.
 */
export function Sopa({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"sopa">>) {
  const N = vista.filas.length;
  const palabras = vista.palabras ?? [];
  const quieto = useReducedMotion();
  const [halladas, setHalladas] = useState<{ i: number; t: number[] }[]>([]);
  const [puestas, setPuestas] = useState<(number | null)[]>(() => Array.from({ length: vista.buscar }, () => null));
  const [ayudas, setAyudas] = useState<number[]>([]);
  const [pulso, setPulso] = useState<number[] | null>(null);
  const [ofrecer, setOfrecer] = useState<number | null>(null);
  const [nueva, setNueva] = useState<number | null>(null);
  const [inicio, setInicio] = useState<Celda | null>(null);
  const [bajo, setBajo] = useState<Celda | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const abajo = useRef<Celda | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  const llena = puestas.every((x) => x != null);
  useEffect(() => {
    alCambiar(llena ? { pieza: "completa", trazos: halladas.map((h) => h.t), huecos: puestas.map((i) => palabras[i!]?.texto ?? ""), ayudas } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [halladas, puestas, ayudas]);
  useEffect(() => {
    if (!pulso) return;
    const t = setTimeout(() => setPulso(null), 4000);
    return () => clearTimeout(t);
  }, [pulso]);
  useEffect(() => {
    if (nueva == null) return;
    const t = setTimeout(() => setNueva(null), 1400);
    return () => clearTimeout(t);
  }, [nueva]);
  const c = correccion?.formato === "sopa" ? (correccion as CorreccionSopa) : null;

  const hallada = (i: number) => halladas.some((h) => h.i === i);
  const colorDe = (i: number) => COLORES_TRAZO[Math.max(0, halladas.findIndex((h) => h.i === i)) % COLORES_TRAZO.length];
  const celdaEn = (x: number, y: number): Celda | null => {
    const el = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>("[data-celda]");
    if (!el || !caja.current?.contains(el)) return null;
    const [r, k] = el.dataset.celda!.split(",").map(Number);
    return [r, k];
  };
  /** Revisa la palabra de `a` a `b` contra la lista (true si el toque ya se usó, aunque no fuera una de la lista). */
  const marcar = (a: Celda, b: Celda): boolean => {
    if (!enLinea(a, b)) return false;
    const t = [a[0], a[1], b[0], b[1]];
    if (largoDe(t) < 3) {
      setAviso("Las palabras tienen 3 letras o más.");
      return true;
    }
    const letras = letrasDe(vista.filas, t);
    const reves = [...letras].reverse().join("");
    const i = palabras.findIndex((p) => {
      const w = enLetrasSopa(p.texto);
      return w === letras || w === reves;
    });
    if (i < 0) setAviso("Esa no está en la lista. Mira bien las palabras de abajo.");
    else if (hallada(i)) setAviso("Esa palabra ya la encontraste.");
    else {
      setHalladas([...halladas, { i, t }]);
      setNueva(i);
      setOfrecer(null);
      setPulso(null);
      setAviso(null);
    }
    return true;
  };
  const soltar = (fin: Celda | null) => {
    const d = abajo.current;
    abajo.current = null;
    setBajo(null);
    if (!d || bloqueado) return;
    if (fin && !mismaCelda(fin, d)) {
      // (deslizó el dedo de una letra a otra)
      if (!marcar(d, fin)) setAviso("Marca en línea recta: de lado, hacia abajo o en diagonal.");
      setInicio(null);
      return;
    }
    // (tocó una letra: la primera de la palabra o la última)
    if (!inicio) return setInicio(d);
    if (mismaCelda(inicio, d)) return setInicio(null);
    if (marcar(inicio, d)) setInicio(null);
    else setInicio(d);
  };
  /** Tocar una palabra de la lista: si ya la encontró y es de la frase, entra (o sale) de su espacio; si no, la ayuda. */
  const tocarPalabra = (i: number) => {
    if (bloqueado) return;
    if (!hallada(i)) {
      setOfrecer(ofrecer === i ? null : i);
      setAviso(null);
      return;
    }
    setOfrecer(null);
    if (palabras[i].grupo === "leccion") return setAviso("Es una palabra clave para buscar: no va en la frase.");
    const ya = puestas.indexOf(i);
    if (ya >= 0) {
      setPuestas(puestas.map((x, h) => (h === ya ? null : x)));
      return setAviso(null);
    }
    const libre = puestas.indexOf(null);
    if (libre < 0) return setAviso("La frase ya está completa. Toca una palabra de la frase para quitarla.");
    setPuestas(puestas.map((x, h) => (h === libre ? i : x)));
    setAviso(null);
  };
  const ayudar = (i: number) => {
    const t = dondeEsta(vista.filas, palabras[i].texto);
    setOfrecer(null);
    if (!t) return;
    setPulso(t);
    if (!ayudas.includes(i)) setAyudas([...ayudas, i]);
    setAviso("Empieza en la letra que brilla. Sigue la línea hasta el final de la palabra.");
  };

  // lo que se dibuja: las palabras encontradas y, al corregir, las encontradas y las que faltaron
  const lineas: { t: number[]; color: string; punteada?: boolean }[] = c
    ? [...c.elegidas.filter((x) => x.bien && x.trazo.length === 4).map((x) => ({ t: x.trazo, color: "#10b981" })), ...c.faltan.map((x) => ({ t: x.trazo, color: "#f59e0b", punteada: true }))]
    : halladas.map((h) => ({ t: h.t, color: colorDe(h.i) }));
  // (la línea que se va a marcar: del dedo que se desliza, o de la primera letra tocada a la que se está tocando)
  const arrastrando = !!abajo.current && !!bajo && !mismaCelda(abajo.current, bajo);
  const desde = arrastrando ? abajo.current : inicio;
  const vistaPrevia = desde && bajo && !mismaCelda(desde, bajo) && enLinea(desde, bajo) ? new Set(celdasDe([desde[0], desde[1], bajo[0], bajo[1]])) : null;
  const halladasAlCorregir = c ? new Set(c.elegidas.filter((x) => x.bien).map((x) => enLetrasSopa(x.texto))) : null;
  const encontradas = c ? palabras.filter((p) => halladasAlCorregir!.has(enLetrasSopa(p.texto))).length : halladas.length;
  const deFrase = palabras.map((p, i) => ({ p, i })).filter((x) => x.p.grupo === "frase");
  const deLeccion = palabras.map((p, i) => ({ p, i })).filter((x) => x.p.grupo === "leccion");
  const letra = N <= 9 ? "text-[17px]" : N === 10 ? "text-[16px]" : "text-[15px]";
  const fraseHallada = deFrase.some((x) => hallada(x.i));

  const chip = ({ p, i }: { p: { texto: string; grupo: "frase" | "leccion" }; i: number }) => {
    const ok = c ? halladasAlCorregir!.has(enLetrasSopa(p.texto)) : hallada(i);
    const enFrase = !c ? puestas.indexOf(i) : -1;
    const conAyuda = (c?.ayudas ?? ayudas).includes(i);
    const color = !c && ok ? colorDe(i) : undefined;
    return (
      <motion.button
        key={i}
        type="button"
        disabled={bloqueado}
        onClick={() => tocarPalabra(i)}
        animate={nueva === i && !quieto ? { scale: [1, 1.18, 1] } : undefined}
        transition={{ duration: 0.45 }}
        className={`relative h-9 pl-2.5 pr-3 rounded-full border-2 text-[13px] font-black tracking-wide inline-flex items-center gap-1.5 transition-opacity ${
          c ? (ok ? bien : "border-amber-500 bg-amber-500/12 text-amber-900 dark:text-amber-100") : ok ? "bg-card" : "border-dashed border-muted-foreground/45 bg-card"
        } ${enFrase >= 0 ? "opacity-55" : ""}`}
        style={color ? { borderColor: color, backgroundColor: `${color}1f` } : undefined}
        aria-label={ok ? (enFrase >= 0 ? `${p.texto}: está en el espacio ${enFrase + 1} de la frase. Toca para quitarla.` : p.grupo === "frase" && !c ? `${p.texto}: encontrada. Toca para ponerla en la frase.` : `${p.texto}: encontrada.`) : `${p.texto}: por encontrar.`}
        data-testid={`palabra-${i}`}
        data-hallada={ok ? "si" : "no"}
      >
        {ok ? <Check className="w-3.5 h-3.5" style={color ? { color } : undefined} /> : <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" aria-hidden />}
        <span className={enFrase >= 0 ? "line-through decoration-2" : ""}>{p.texto.toLocaleUpperCase("es")}</span>
        {enFrase >= 0 && <span className="rounded-full bg-amber-500 text-white text-[10px] font-black leading-none px-1.5 py-0.5">{enFrase + 1}</span>}
        {conAyuda && <span className="text-[10px] font-bold text-muted-foreground" title="Con ayuda: vale la mitad">½</span>}
      </motion.button>
    );
  };

  return (
    <div data-testid="pieza-sopa">
      <Frase
        compacta
        partes={vista.partes}
        hueco={(h) => {
          if (c) {
            if (c.marcas && c.dadas) {
              const ok = !!c.marcas[h];
              return <Espacio chico texto={c.dadas[h] || "—"} estado="lleno" marca={ok} correcta={ok ? null : c.palabras[h]} />;
            }
            const w = c.palabras[h];
            return <Espacio chico texto={w} estado={halladasAlCorregir!.has(enLetrasSopa(w)) ? "hecho" : "falto"} />;
          }
          const i = puestas[h];
          const activo = i == null && puestas.indexOf(null) === h;
          return (
            <button
              type="button"
              disabled={bloqueado || i == null}
              onClick={() => {
                setPuestas(puestas.map((x, k) => (k === h ? null : x)));
                setAviso(null);
              }}
              className="align-middle"
              aria-label={i == null ? `Espacio ${h + 1}, vacío` : `Espacio ${h + 1}: ${palabras[i].texto}. Toca para quitarla.`}
              data-testid={`espacio-${h}`}
            >
              <Espacio chico texto={i != null ? palabras[i].texto : ""} estado={i != null ? "lleno" : activo ? "activo" : "vacio"} etiqueta={String(h + 1)} />
            </button>
          );
        }}
      />
      {deFrase.length > 0 && (
        <div className="mt-3">
          <p className="text-[11px] font-black uppercase tracking-wider text-muted-foreground mb-1.5">
            {deFrase.length > vista.buscar ? `Para la frase: van ${vista.buscar} de ${deFrase.length}` : "Para la frase"}
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Palabras para la frase" translate="no">
            {deFrase.map(chip)}
          </div>
        </div>
      )}
      {deLeccion.length > 0 && (
        <div className="mt-3">
          <p className="text-[11px] font-black uppercase tracking-wider text-muted-foreground mb-1.5">Más palabras clave</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Más palabras clave" translate="no">
            {deLeccion.map(chip)}
          </div>
        </div>
      )}
      <AnimatePresence>
        {ofrecer != null && !bloqueado && !c && (
          <motion.div
            initial={quieto ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 rounded-2xl border border-sky-500/40 bg-sky-500/10 p-3 flex items-center gap-3"
            data-testid="sopa-ayuda"
          >
            <p className="flex-1 text-sm leading-snug">{`¿No encuentras ${palabras[ofrecer].texto.toLocaleUpperCase("es")}? Te muestro dónde empieza (esa vale la mitad).`}</p>
            <button type="button" onClick={() => ayudar(ofrecer)} className="shrink-0 h-9 px-3 rounded-full bg-sky-600 text-white text-sm font-bold" data-testid="sopa-ayudame">
              Muéstrame
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-3 flex items-center gap-2" aria-live="polite">
        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500" animate={{ width: `${palabras.length ? (encontradas / palabras.length) * 100 : 0}%` }} transition={{ duration: quieto ? 0 : 0.4 }} />
        </div>
        <span className="text-xs font-bold tabular-nums text-muted-foreground" data-testid="sopa-cuenta">{`Encontraste ${encontradas} de ${palabras.length}`}</span>
      </div>
      <div
        ref={caja}
        className="relative mx-auto mt-2 w-full max-w-[360px] aspect-square select-none touch-none rounded-2xl border-2 border-border bg-card"
        onPointerDown={(e) => {
          if (bloqueado) return;
          const k = celdaEn(e.clientX, e.clientY);
          if (!k) return;
          abajo.current = k;
          setBajo(k);
        }}
        onPointerMove={(e) => {
          if (!abajo.current) return;
          const k = celdaEn(e.clientX, e.clientY);
          if (k && !mismaCelda(k, bajo)) setBajo(k);
        }}
        onPointerUp={(e) => soltar(celdaEn(e.clientX, e.clientY) ?? bajo)}
        onPointerCancel={() => {
          abajo.current = null;
          setBajo(null);
        }}
        role="grid"
        aria-label="Sopa de letras"
        translate="no"
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 ${N} ${N}`} aria-hidden>
          {lineas.map((l, i) => (
            <line
              key={i}
              x1={l.t[1] + 0.5}
              y1={l.t[0] + 0.5}
              x2={l.t[3] + 0.5}
              y2={l.t[2] + 0.5}
              stroke={l.color}
              strokeOpacity={l.punteada ? 0.55 : 0.38}
              strokeWidth={0.74}
              strokeLinecap="round"
              strokeDasharray={l.punteada ? "0.25 0.2" : undefined}
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${N}, 1fr)`, gridTemplateRows: `repeat(${N}, 1fr)` }}>
          {vista.filas.flatMap((fila, r) =>
            [...fila].map((l, k) => {
              const marcada = mismaCelda(inicio, [r, k]) || mismaCelda(bajo, [r, k]) || vistaPrevia?.has(`${r},${k}`);
              const brilla = !!pulso && pulso[0] === r && pulso[1] === k;
              return (
                <div
                  key={`${r},${k}`}
                  data-celda={`${r},${k}`}
                  role="gridcell"
                  className={`relative flex items-center justify-center ${letra} font-bold ${marcada ? "text-amber-700 dark:text-amber-300" : brilla ? "text-sky-700 dark:text-sky-300" : ""}`}
                  data-testid={`celda-${r}-${k}`}
                >
                  {marcada && <span className="absolute inset-[3px] rounded-full bg-amber-400/30 ring-2 ring-amber-500" aria-hidden />}
                  {brilla && !marcada && <span className={`absolute inset-[2px] rounded-full bg-sky-400/30 ring-2 ring-sky-500 ${quieto ? "" : "animate-pulse"}`} aria-hidden />}
                  <span className="relative">{l}</span>
                </div>
              );
            }),
          )}
        </div>
      </div>
      {aviso && !bloqueado && (
        <p className="mt-2 text-center text-sm font-semibold text-amber-700 dark:text-amber-300" role="status">
          {aviso}
        </p>
      )}
      {!c && (
        <p className="mt-3 text-center text-xs text-muted-foreground">
          {fraseHallada && !llena ? "Toca las palabras que encontraste para ponerlas en la frase. " : ""}Toca la primera letra y después la última de cada palabra (o desliza el dedo).
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- crucigrama

/**
 * «Crucigrama»: la frase va arriba, con el número de cada palabra en su espacio, y se escribe en las casillas (se pasa
 * sola a la siguiente letra). Una casilla que cruza dos palabras sirve para las dos.
 */
export function Crucigrama({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"crucigrama">>) {
  const casillas = useMemo(() => {
    const m = new Map<string, { p: number; j: number }[]>();
    vista.palabras.forEach((w, p) => {
      for (let j = 0; j < w.largo; j++) {
        const k = `${w.fila + (w.dir === "v" ? j : 0)},${w.col + (w.dir === "h" ? j : 0)}`;
        m.set(k, [...(m.get(k) ?? []), { p, j }]);
      }
    });
    return m;
  }, [vista]);
  const [letras, setLetras] = useState<Record<string, string>>({});
  const [sel, setSel] = useState(0);
  const refs = useRef(new Map<string, HTMLInputElement>());
  const yaEnfocada = useRef(false);
  const celdaDe = (p: number, j: number) => {
    const w = vista.palabras[p];
    return `${w.fila + (w.dir === "v" ? j : 0)},${w.col + (w.dir === "h" ? j : 0)}`;
  };
  const palabraDe = (p: number) => Array.from({ length: vista.palabras[p].largo }, (_, j) => letras[celdaDe(p, j)] ?? "").join("");
  useEffect(() => {
    const todas = vista.palabras.map((_, p) => palabraDe(p));
    alCambiar(todas.every((w, p) => w.length === vista.palabras[p].largo) ? { pieza: "completa", huecos: todas } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letras]);
  const c = correccion && !correccion.formato && Array.isArray(correccion.marcas) ? (correccion as { correctas: string[]; marcas: boolean[] }) : null;
  // la letra de la casilla activa queda seleccionada después de cada cambio (en el iPhone, con setSelectionRange)
  const seleccionar = (el: HTMLInputElement | null | undefined) => el?.setSelectionRange(0, el.value.length);
  useEffect(() => {
    const el = document.activeElement as HTMLInputElement | null;
    if (el && [...refs.current.values()].includes(el)) seleccionar(el);
  }, [letras]);

  const enfocar = (k: string) => {
    const el = refs.current.get(k);
    el?.focus();
    seleccionar(el);
  };
  const elegir = (p: number) => {
    setSel(p);
    const libre = Array.from({ length: vista.palabras[p].largo }, (_, j) => celdaDe(p, j)).find((k) => !letras[k]) ?? celdaDe(p, 0);
    enfocar(libre);
  };
  const escribir = (k: string, valor: string) => {
    // (borrar con el teclado del teléfono deja la casilla vacía)
    if (!valor) return setLetras(({ [k]: _, ...resto }) => resto);
    // (la letra de la casilla activa está siempre seleccionada: lo escrito la reemplaza) varias letras juntas (pegar, o
    // un teclado que manda la palabra entera) se reparten por las casillas que siguen
    const nuevas = [...valor.toLocaleUpperCase("es")].filter((x) => /\p{L}/u.test(x));
    if (!nuevas.length) return;
    const en = casillas.get(k)!;
    const p = en.some((x) => x.p === sel) ? sel : en[0].p;
    const largo = vista.palabras[p].largo;
    let j = en.find((x) => x.p === p)!.j;
    const puestas: Record<string, string> = {};
    for (const l of nuevas) {
      if (j >= largo) break;
      puestas[celdaDe(p, j)] = l;
      j++;
    }
    setLetras((x) => ({ ...x, ...puestas }));
    enfocar(celdaDe(p, Math.min(j, largo - 1)));
  };
  const borrar = (k: string) => {
    if (letras[k]) {
      setLetras(({ [k]: _, ...resto }) => resto);
      return;
    }
    const en = casillas.get(k)!;
    const j = en.find((x) => x.p === sel)?.j;
    if (j) {
      const antes = celdaDe(sel, j - 1);
      setLetras(({ [antes]: _, ...resto }) => resto);
      enfocar(antes);
    }
  };
  const tocar = (k: string) => {
    const ps = casillas.get(k)!.map((x) => x.p);
    if (!ps.includes(sel)) setSel(ps[0]);
    else if (ps.length > 1 && yaEnfocada.current) setSel(ps.find((p) => p !== sel)!);
  };

  const lado = Math.min(40, Math.floor(330 / vista.columnas));
  const flecha = (p: number) => `${vista.palabras[p].n}${vista.palabras[p].dir === "h" ? "→" : "↓"}`;
  const enSel = new Set(Array.from({ length: vista.palabras[sel]?.largo ?? 0 }, (_, j) => celdaDe(sel, j)));
  const inicios = new Map<string, number>();
  for (const w of vista.palabras) inicios.set(`${w.fila},${w.col}`, w.n);
  return (
    <div data-testid="pieza-crucigrama">
      <Frase
        compacta
        partes={vista.partes}
        hueco={(h) => {
          const p = vista.palabras.findIndex((w) => w.hueco === h);
          if (p < 0) return <Espacio chico texto="" estado="vacio" />;
          const marca = c ? c.marcas[p] : null;
          return (
            <button type="button" onClick={() => !bloqueado && elegir(p)} className="align-middle" aria-label={`Palabra ${flecha(p)}`}>
              <Espacio chico texto={palabraDe(p)} estado={p === sel && !c ? "activo" : palabraDe(p) ? "lleno" : "vacio"} etiqueta={flecha(p)} marca={marca} correcta={c && !c.marcas[p] ? c.correctas[p] : null} />
            </button>
          );
        }}
      />
      <div className="mt-4 mx-auto grid" style={{ gridTemplateColumns: `repeat(${vista.columnas}, ${lado}px)`, gridTemplateRows: `repeat(${vista.filas}, ${lado}px)`, width: lado * vista.columnas }} role="grid" aria-label="Crucigrama" translate="no">
        {Array.from({ length: vista.filas * vista.columnas }, (_, i) => {
          const f = Math.floor(i / vista.columnas);
          const col = i % vista.columnas;
          const k = `${f},${col}`;
          const en = casillas.get(k);
          if (!en) return <div key={k} />;
          const malas = c ? en.some((x) => !c.marcas[x.p]) : false;
          const tono = c ? (malas ? "bg-rose-500/15 border-rose-500" : "bg-emerald-500/15 border-emerald-500") : enSel.has(k) ? "bg-amber-100 dark:bg-amber-900/40 border-amber-500" : "bg-card border-foreground/30";
          return (
            <div key={k} className="relative p-[1px]" role="gridcell">
              {inicios.has(k) && <span className="absolute top-0.5 left-1 z-10 text-[9px] font-black leading-none text-amber-700 dark:text-amber-300 pointer-events-none">{inicios.get(k)}</span>}
              <input
                ref={(el) => {
                  if (el) refs.current.set(k, el);
                  else refs.current.delete(k);
                }}
                value={letras[k] ?? ""}
                onChange={(e) => escribir(k, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Backspace") {
                    e.preventDefault();
                    borrar(k);
                  }
                }}
                onPointerDown={(e) => {
                  yaEnfocada.current = document.activeElement === e.currentTarget;
                }}
                onClick={(e) => {
                  tocar(k);
                  seleccionar(e.currentTarget);
                }}
                onFocus={(e) => seleccionar(e.currentTarget)}
                disabled={bloqueado}
                autoCapitalize="characters"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                className={`w-full h-full rounded-md border-2 text-center text-[16px] font-black uppercase caret-transparent focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-100 ${tono}`}
                aria-label={`Casilla de la palabra ${en.map((x) => flecha(x.p)).join(" y ")}`}
                data-testid={`cruce-${f}-${col}`}
              />
            </div>
          );
        })}
      </div>
      {!c && (
        <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Palabras del crucigrama">
          {vista.palabras.map((w, p) => (
            <button
              key={p}
              type="button"
              onClick={() => elegir(p)}
              disabled={bloqueado}
              className={`h-9 px-3 rounded-full border-2 text-sm font-bold ${p === sel ? "border-amber-500 bg-amber-500/15" : "border-border bg-card"}`}
              data-testid={`palabra-cruce-${p}`}
              data-fijo
            >
              {flecha(p)} · {w.largo} letras
            </button>
          ))}
        </div>
      )}
      {!c && <p className="mt-2 text-center text-xs text-muted-foreground">Toca una casilla o un número y escribe: la letra pasa sola a la siguiente. Las tildes no importan.</p>}
    </div>
  );
}

// ---------------------------------------------------------------- arma la frase

/** «Arma la frase»: los trozos de la idea, revueltos; se tocan en el orden en que se leen. */
export function ArmaLaFrase({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"arma">>) {
  const [puestos, setPuestos] = useState<number[]>([]);
  useEffect(() => {
    alCambiar(puestos.length === vista.trozos.length ? { pieza: "completa", orden: puestos } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puestos]);
  const c = correccion?.formato === "arma" ? (correccion as { correcto: number[]; texto: string }) : null;
  const todoBien = !!c && puestos.every((k, pos) => c.correcto[pos] === k);
  return (
    <div data-testid="pieza-arma">
      <div className={`min-h-[120px] rounded-2xl border-2 p-3 flex flex-wrap gap-2 content-start ${c ? "border-transparent bg-muted/40" : "border-dashed border-amber-400/70 bg-amber-50/60 dark:bg-amber-950/20"}`} aria-label="Tu frase">
        {puestos.length === 0 && <p className="text-muted-foreground text-[15px] leading-snug">Toca abajo el trozo con que empieza la idea, y después los demás en orden.</p>}
        {puestos.map((k, pos) => {
          const ok = c ? c.correcto[pos] === k : null;
          return (
            <motion.button
              layout
              key={k}
              type="button"
              disabled={bloqueado}
              onClick={() => setPuestos(puestos.filter((x) => x !== k))}
              className={`text-left rounded-xl border-2 px-3 py-2 text-[16px] font-semibold leading-snug ${ok === true ? bien : ok === false ? mal : "border-amber-500 bg-card"}`}
              aria-label={`${pos + 1}: ${vista.trozos[k]}${bloqueado ? "" : ". Toca para devolverlo."}`}
              data-testid={`puesto-${pos}`}
            >
              {vista.trozos[k]}
            </motion.button>
          );
        })}
      </div>
      {c && !todoBien && (
        <div className="mt-3 rounded-2xl border-2 border-emerald-500/60 bg-emerald-500/10 px-3 py-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-200">Así se lee</p>
          <p className="text-[16px] leading-snug font-medium">{c.texto}</p>
        </div>
      )}
      {!bloqueado && (
        <div className="mt-4 grid gap-2" role="group" aria-label="Trozos para tocar">
          {vista.trozos.map((t, k) =>
            puestos.includes(k) ? null : (
              <motion.button
                layout
                key={k}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setPuestos([...puestos, k])}
                className="text-left rounded-2xl border-2 border-border bg-card hover:border-amber-400/70 px-4 py-3 text-[16px] leading-snug min-h-[52px]"
                data-testid={`trozo-${k}`}
              >
                {t}
              </motion.button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- memoria

/** El tamaño de letra de las cartas: algo menor si alguna frase es larga (que el tablero no crezca de más en el teléfono). */
const letraDeCartas = (cartas: string[]) => (Math.max(0, ...cartas.map((t) => t.length)) > 60 ? "text-[14px]" : "text-[15px]");

/**
 * «Memoria»: las cartas boca abajo; se destapan de a dos y, si van juntas, quedan a la vista.
 * Todas las cartas miden lo que pide la frase más larga (ninguna se sale de su carta y el tamaño no delata nada), y el
 * volteo es plano (sin caras 3D, que algunos teléfonos no tapan bien). Mientras se ven dos que no van juntas, tocar otra
 * carta las tapa enseguida y destapa la que se tocó.
 */
export function Memoria({ vista, correccion, bloqueado, alEnviar, alSeguir }: PropsPieza<VistaDe<"memoria">>) {
  const quieto = useReducedMotion();
  const [abiertas, setAbiertas] = useState<number[]>([]);
  // (lo destapado va también en una referencia: dos toques muy seguidos no se pisan)
  const destapadas = useRef<number[]>([]);
  // (la carta que se tocó mientras se veían dos que no van juntas: se destapa al taparse las otras)
  const pendiente = useRef<number | null>(null);
  // al llegar el paso nuevo (otra pareja o un error), las dos que se destaparon quedan a la vista o se tapan
  const clave = `${vista.descubiertas.join(",")}|${vista.fallos}`;
  useEffect(() => {
    const p = pendiente.current;
    pendiente.current = null;
    const a = p != null && !vista.descubiertas.includes(p) ? [p] : [];
    destapadas.current = a;
    setAbiertas(a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);
  const c = correccion?.formato === "memoria" ? (correccion as { cartas: number[]; par: boolean }) : null;
  const letra = letraDeCartas(vista.cartas);
  const tocar = (i: number) => {
    if (bloqueado) {
      if (c && !c.par && alSeguir) {
        pendiente.current = c.cartas.includes(i) || vista.descubiertas.includes(i) ? null : i;
        alSeguir();
      }
      return;
    }
    const antes = destapadas.current;
    if (antes.length >= 2 || antes.includes(i) || vista.descubiertas.includes(i)) return;
    const a = [...antes, i];
    destapadas.current = a;
    setAbiertas(a);
    if (a.length === 2) alEnviar({ pieza: "relaciona", cartas: a });
  };
  const voltear = quieto ? {} : { initial: { scaleX: 0 }, animate: { scaleX: 1 }, exit: { scaleX: 0 }, transition: { duration: 0.14, ease: "easeOut" as const } };
  return (
    <div data-testid="pieza-memoria">
      <p className="text-xs font-semibold text-muted-foreground mb-3">
        Parejas encontradas: {vista.paso + (c?.par ? 1 : 0)} de {vista.pasos}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        {vista.cartas.map((texto, i) => {
          const hallada = vista.descubiertas.includes(i);
          const abierta = hallada || abiertas.includes(i);
          const enJuego = !!c && c.cartas.includes(i);
          const borde = enJuego ? (c!.par ? "border-emerald-500 bg-emerald-500/12" : "border-rose-500 bg-rose-500/12") : hallada ? "border-emerald-500/60 bg-emerald-500/8" : "border-amber-500 bg-card";
          return (
            <motion.button
              key={i}
              type="button"
              onClick={() => tocar(i)}
              aria-label={abierta ? (hallada ? `${texto} (pareja encontrada)` : texto) : `Carta ${i + 1}, tapada`}
              aria-pressed={abierta}
              className="relative grid min-h-[84px] rounded-2xl text-left"
              animate={quieto ? undefined : { x: enJuego && !c!.par ? [0, -6, 6, -4, 4, 0] : 0 }}
              transition={{ x: { duration: 0.4 } }}
              data-testid={`carta-${i}`}
            >
              {/* (el alto de todas: las frases de todas las cartas, invisibles, una encima de otra) */}
              <span aria-hidden className="invisible grid col-start-1 row-start-1">
                {vista.cartas.map((t, k) => (
                  <span key={k} className={`col-start-1 row-start-1 border-2 border-transparent px-3 py-2 font-semibold leading-snug ${letra}`}>
                    {t}
                  </span>
                ))}
              </span>
              <AnimatePresence initial={false} mode="wait">
                {abierta ? (
                  <motion.span
                    key="cara"
                    {...voltear}
                    className={`absolute inset-0 rounded-2xl border-2 px-3 py-2 flex items-center font-semibold leading-snug ${letra} ${borde}`}
                    data-testid={`cara-${i}`}
                  >
                    {texto}
                  </motion.span>
                ) : (
                  <motion.span
                    key="dorso"
                    {...voltear}
                    className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 text-white flex items-center justify-center shadow-md"
                    aria-hidden
                  >
                    <Flame className="w-7 h-7 opacity-90" fill="currentColor" fillOpacity={0.3} />
                  </motion.span>
                )}
              </AnimatePresence>
              {/* (la marca de las encontradas va en la esquina: no le quita lugar a la frase) */}
              {hallada && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow" aria-hidden>
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
      {c && !c.par && (
        <p className="mt-3 text-center text-sm font-semibold text-rose-700 dark:text-rose-300" role="status">
          No van juntas. Recuerda dónde está cada una{alSeguir ? " (toca otra carta para seguir)" : ""}.
        </p>
      )}
      {c && c.par && vista.paso < vista.pasos && (
        <p className="mt-3 text-center text-sm font-semibold text-emerald-700 dark:text-emerald-300" role="status" data-fijo>
          ¡Pareja!
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- frases que se mueven: ¡atrápalas! y globos

/** Cuánto tarda en cruzar una frase: más si es larga (que se alcance a leer). */
const segundosDeCaida = (texto: string) => Math.min(7, 3.8 + texto.split(/\s+/).length * 0.2);
/** El lugar de cada frase (siempre el mismo para el mismo número, para que no salte de un lado a otro). */
const LUGARES = [50, 42, 58, 46, 54, 40, 60, 48];

/**
 * Las frases que cruzan la pantalla de a una (caen o suben) y se tocan las que se piden. Sin prisa (o con el movimiento
 * reducido del teléfono) se eligen de una lista.
 */
function FrasesQueSeMueven({ frases, sentido, intro, contador, ayudaLista, icono, bloqueado, alTerminar }: {
  frases: string[];
  sentido: "cae" | "sube";
  intro: ReactNode;
  contador: string;
  ayudaLista: string;
  icono: ReactNode;
  bloqueado: boolean;
  alTerminar: (tocadas: number[]) => void;
}) {
  const quieto = useReducedMotion();
  const [estado, setEstado] = useState<"listo" | "jugando" | "fin">("listo");
  const [actual, setActual] = useState(0);
  const [tocadas, setTocadas] = useState<number[]>([]);
  const [tocada, setTocada] = useState<number | null>(null);
  const [sinPrisa, setSinPrisa] = useState(false);
  const cae = sentido === "cae";
  const terminar = (t: number[]) => {
    setEstado("fin");
    alTerminar(t);
  };
  const pasar = (t: number[]) => {
    setTocada(null);
    if (actual + 1 >= frases.length) terminar(t);
    else setActual(actual + 1);
  };
  const tocar = () => {
    if (estado !== "jugando" || tocada != null) return;
    const t = [...tocadas, actual];
    setTocadas(t);
    setTocada(actual);
    window.setTimeout(() => pasar(t), 380);
  };

  if (quieto || sinPrisa)
    return (
      <div>
        <p className="mt-3 text-sm text-muted-foreground">{ayudaLista}</p>
        <div className="mt-2 grid gap-2">
          {frases.map((f, d) => {
            const la = tocadas.includes(d);
            return (
              <button
                key={d}
                type="button"
                disabled={bloqueado || estado === "fin"}
                onClick={() => setTocadas(la ? tocadas.filter((x) => x !== d) : [...tocadas, d])}
                aria-pressed={la}
                className={`text-left rounded-2xl border-2 px-4 py-3 text-[15px] leading-snug min-h-[52px] flex items-center gap-2 ${la ? "border-amber-500 bg-amber-500/15 ring-2 ring-amber-500/40" : "border-border bg-card"}`}
                data-testid={`frase-${d}`}
              >
                <span className="flex-1">{f}</span>
                {la && icono}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          disabled={bloqueado || estado === "fin"}
          onClick={() => terminar(tocadas)}
          className="mt-4 w-full h-12 rounded-2xl font-bold text-[17px] text-white bg-gradient-to-r from-amber-500 to-orange-600 disabled:opacity-60"
          data-testid="arcade-listo"
        >
          {estado === "fin" ? "Revisando…" : "Listo"}
        </button>
      </div>
    );

  return (
    <div
      className={`relative mt-3 h-[340px] overflow-hidden rounded-3xl border-2 border-border ${cae ? "bg-gradient-to-b from-sky-50 to-amber-50 dark:from-sky-950/40 dark:to-amber-950/30" : "bg-gradient-to-t from-amber-50 to-sky-100 dark:from-amber-950/30 dark:to-sky-950/50"}`}
    >
      <style>
        {"@keyframes academia-caer { from { transform: translate(-50%, -130px); } to { transform: translate(-50%, 350px); } } @keyframes academia-subir { from { transform: translate(-50%, 350px); } to { transform: translate(-50%, -170px); } }"}
      </style>
      {estado === "listo" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
          {icono}
          <p className="text-[15px] leading-snug">{intro}</p>
          <button type="button" onClick={() => setEstado("jugando")} disabled={bloqueado} className="h-12 px-8 rounded-2xl font-black text-[17px] text-white bg-gradient-to-r from-amber-500 to-orange-600 shadow-lg shadow-orange-500/25" data-testid="arcade-empezar" data-fijo>
            ¡Empezar!
          </button>
          <button type="button" onClick={() => setSinPrisa(true)} className="text-sm font-semibold text-muted-foreground underline" data-testid="arcade-sin-prisa">
            Prefiero elegirlas sin prisa
          </button>
        </div>
      )}
      {estado === "jugando" && actual < frases.length && (
        <button
          key={actual}
          type="button"
          onClick={tocar}
          onAnimationEnd={() => tocada == null && pasar(tocadas)}
          className={
            cae
              ? `absolute top-0 w-[78%] rounded-2xl border-2 px-3 py-3 text-[15px] font-semibold leading-snug text-left shadow-lg transition-colors ${tocada === actual ? "border-amber-500 bg-amber-400 text-amber-950" : "border-amber-400 bg-card"}`
              : `absolute top-0 w-[74%] rounded-[2.2rem] border-2 px-4 py-4 text-[15px] font-semibold leading-snug text-center shadow-lg transition-all duration-300 ${tocada === actual ? "border-amber-500 bg-amber-300 text-amber-950 opacity-40 scale-125" : "border-sky-400 bg-gradient-to-b from-sky-100 to-sky-200 dark:from-sky-800 dark:to-sky-900"}`
          }
          style={{
            left: `${LUGARES[actual % LUGARES.length]}%`,
            animation: `${cae ? "academia-caer" : "academia-subir"} ${segundosDeCaida(frases[actual])}s linear forwards`,
            animationPlayState: tocada === actual ? "paused" : "running",
          }}
          data-testid={cae ? "cae" : "sube"}
        >
          {!cae && tocada === actual ? <span data-fijo>¡Pop!</span> : frases[actual]}
          {!cae && tocada !== actual && <span aria-hidden className="absolute left-1/2 top-full h-7 w-px bg-sky-500/70" />}
        </button>
      )}
      {estado === "fin" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-[15px] font-semibold text-muted-foreground">Revisando…</p>
        </div>
      )}
      <div className="absolute bottom-0 inset-x-0 px-3 py-2 bg-background/80 backdrop-blur text-xs font-bold flex justify-between" aria-live="polite">
        <span data-fijo>
          Frase {Math.min(actual + 1, frases.length)} de {frases.length}
        </span>
        <span className="text-amber-700 dark:text-amber-300">
          {contador}: {tocadas.length}
        </span>
      </div>
    </div>
  );
}

/** «¡Atrápalas!»: las frases caen y se atrapan con un toque solo las del grupo que se pide. */
export function Atrapalas({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"atrapa">>) {
  const c = correccion?.formato === "atrapa" ? (correccion as { deGrupo: boolean[]; atrapadas: number[] }) : null;
  return (
    <div data-testid="pieza-atrapa">
      <Cartel pregunta={vista.pregunta} grupo={vista.grupo} />
      {c ? (
        <div className="mt-3 grid gap-2">
          {vista.frases.map((f, d) => {
            const era = c.deGrupo[d];
            const la = c.atrapadas.includes(d);
            const ok = era === la;
            const nota = era ? (la ? "La atrapaste" : "Se te escapó") : la ? "No era del grupo" : "Bien que la dejaste pasar";
            return (
              <div key={d} className={`rounded-2xl border-2 px-3 py-2 flex items-start gap-2 ${ok ? bien : mal}`} data-testid={`atrapa-${d}`}>
                <div className="flex-1">
                  <p className="text-[15px] font-semibold leading-snug">{f}</p>
                  <p className="text-xs font-bold opacity-80 mt-0.5">{nota}</p>
                </div>
                <Marca ok={ok} />
              </div>
            );
          })}
        </div>
      ) : (
        <FrasesQueSeMueven
          frases={vista.frases}
          sentido="cae"
          intro={
            <>
              Van a caer {vista.frases.length} frases, una por una. Tócalas para atrapar solo las del grupo <b>{vista.grupo}</b>.
            </>
          }
          contador="Atrapadas"
          ayudaLista="Toca las frases que atraparías; las demás déjalas sin tocar."
          icono={<HandGrab className="w-6 h-6 text-amber-600 shrink-0" />}
          bloqueado={bloqueado}
          alTerminar={(t) => alEnviar({ pieza: "clasifica", atrapadas: t })}
        />
      )}
    </div>
  );
}

function Cartel({ pregunta, grupo }: { pregunta: string | null; grupo: string }) {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white px-4 py-3 shadow-md">
      {pregunta && <p className="text-[13px] opacity-90 leading-snug">{pregunta}</p>}
      <p className="text-[11px] font-bold uppercase tracking-wide opacity-90 mt-0.5 flex items-center gap-1">
        <HandGrab className="w-3.5 h-3.5" /> Atrapa solo las que son
      </p>
      <p className="text-xl font-black leading-tight">{grupo}</p>
    </div>
  );
}

/** «Globos»: suben globos con afirmaciones y se revientan solo las que son verdad (los errores se dejan ir). */
export function Globos({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"globos">>) {
  const c = correccion?.formato === "globos" ? (correccion as { verdaderas: boolean[]; reventadas: number[]; explicas: string[] }) : null;
  return (
    <div data-testid="pieza-globos">
      <div className="rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white px-4 py-3 shadow-md">
        <p className="text-[11px] font-bold uppercase tracking-wide opacity-90 flex items-center gap-1">
          <Balloon className="w-3.5 h-3.5" /> Revienta solo las que dicen la
        </p>
        <p className="text-xl font-black leading-tight" data-fijo>Verdad</p>
      </div>
      {c ? (
        <div className="mt-3 grid gap-2">
          {vista.frases.map((f, d) => {
            const era = c.verdaderas[d];
            const la = c.reventadas.includes(d);
            const ok = era === la;
            const nota = era ? (la ? "Era verdad: bien que la reventaste" : "Era verdad: se te fue") : la ? "Era un error: no había que reventarla" : "Era un error: bien que la dejaste ir";
            return (
              <div key={d} className={`rounded-2xl border-2 px-3 py-2 flex items-start gap-2 ${ok ? bien : mal}`} data-testid={`globo-${d}`}>
                <div className="flex-1">
                  <p className="text-[15px] font-semibold leading-snug">{f}</p>
                  <p className="text-xs font-bold opacity-80 mt-0.5">{nota}</p>
                  {c.explicas[d] && <p className="text-[13px] leading-snug mt-1 opacity-90">{c.explicas[d]}</p>}
                </div>
                <Marca ok={ok} />
              </div>
            );
          })}
        </div>
      ) : (
        <FrasesQueSeMueven
          frases={vista.frases}
          sentido="sube"
          intro={
            <>
              Van a subir {vista.frases.length} globos, uno por uno. Revienta con un toque solo los que dicen la <b data-fijo>verdad</b>; los errores déjalos ir.
            </>
          }
          contador="Reventados"
          ayudaLista="Toca las frases que son verdad; los errores déjalos sin tocar."
          icono={<Balloon className="w-6 h-6 text-sky-600 shrink-0" />}
          bloqueado={bloqueado}
          alTerminar={(t) => alEnviar({ pieza: "verdad", reventadas: t })}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- adivina la palabra

const ALFABETO = [..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"];
/** Una letra para comparar: en mayúscula y sin tilde (la ñ queda). */
const sinTilde = (s: string) => s.normalize("NFD").replace(/[̀́̈]/g, "").normalize("NFC").toUpperCase();

/**
 * «Adivina la palabra» (el ahorcado del catálogo, con una lámpara de aceite): se tocan letras; las que están aparecen en
 * su lugar y cada una que no está gasta una gota. Con 6 gastadas se apaga la lámpara.
 */
export function Adivina({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"adivina">>) {
  const [tocada, setTocada] = useState<string | null>(null);
  useEffect(() => setTocada(null), [vista.dichas.length]);
  const c = correccion?.formato === "adivina" ? (correccion as { letra: string; acierto: boolean; palabra: string | null; resuelta: boolean | null }) : null;
  const dichas = new Set(vista.dichas);
  const aciertos = new Set(vista.patron.filter((x): x is string => !!x).map(sinTilde));
  // (la letra recién tocada, mientras llega el paso nuevo)
  const nueva = !!c && !dichas.has(c.letra);
  if (c && nueva) {
    dichas.add(c.letra);
    if (c.acierto) aciertos.add(c.letra);
  }
  const quedan = Math.max(0, vista.gotas - vista.fallos - (nueva && !c!.acierto ? 1 : 0));
  const final = c?.palabra ?? null;
  const tocar = (l: string) => {
    if (bloqueado || dichas.has(l) || tocada) return;
    setTocada(l);
    alEnviar({ pieza: "completa", letra: l });
  };
  // (en la computadora también se juega con el teclado)
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const l = sinTilde(e.key);
      if (l.length === 1 && ALFABETO.includes(l)) tocar(l);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });
  const letras = final ? [...final] : vista.patron;
  return (
    <div data-testid="pieza-adivina">
      <Frase compacta partes={vista.partes} hueco={() => <Espacio chico texto={final ?? "?"} estado={final ? "lleno" : "activo"} marca={final ? !!c?.resuelta : null} />} />
      <div className="mt-4 flex justify-center gap-1.5 flex-wrap" aria-label="La palabra, letra por letra" translate="no">
        {letras.map((x, k) => (
          <span
            key={k}
            className={`w-9 h-11 rounded-xl border-2 flex items-center justify-center text-xl font-black uppercase ${final ? (c?.resuelta ? bien : mal) : x ? "border-amber-500 bg-amber-500/15" : "border-dashed border-muted-foreground/40"}`}
            data-testid={`letra-palabra-${k}`}
          >
            {x ?? ""}
          </span>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-3" aria-label={`Aceite de la lámpara: ${quedan} de ${vista.gotas} gotas`} data-testid="lampara">
        <Flame
          className={`w-9 h-9 transition-transform ${quedan ? "text-orange-500" : "text-muted-foreground/40"}`}
          style={{ transform: `scale(${quedan ? 0.6 + (0.4 * quedan) / vista.gotas : 0.55})` }}
          fill="currentColor"
          fillOpacity={quedan ? 0.35 : 0}
        />
        <div className="flex gap-1">
          {Array.from({ length: vista.gotas }, (_, k) => (
            <Droplet key={k} className={`w-5 h-5 ${k < quedan ? "text-amber-500" : "text-muted-foreground/30"}`} fill={k < quedan ? "currentColor" : "none"} />
          ))}
        </div>
      </div>
      {!final && (
        <div className="mt-4 grid grid-cols-7 gap-1.5" role="group" aria-label="Letras para tocar" translate="no">
          {ALFABETO.map((l) => {
            const dicha = dichas.has(l);
            const esta = aciertos.has(l);
            return (
              <button
                key={l}
                type="button"
                disabled={bloqueado || dicha}
                onClick={() => tocar(l)}
                className={`h-11 rounded-xl border-2 text-[17px] font-black ${dicha ? (esta ? "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200" : "border-border bg-muted text-muted-foreground line-through") : "border-amber-400/70 bg-card"}`}
                aria-label={dicha ? `${l}: ${esta ? "está en la palabra" : "no está"}` : `Letra ${l}`}
                data-testid={`tecla-${l}`}
              >
                {l}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- laberinto

type Recorrido = { verdadera: string; falsa: string; acierto: boolean; explica: string }[];

/** El camino del laberinto: la entrada, cada cruce (pasado al primer intento o no) y la salida. */
function CaminoDelLaberinto({ pasados, paso, pasos, actual }: { pasados: boolean[]; paso: number; pasos: number; actual: boolean | null }) {
  const quieto = useReducedMotion();
  const estados = Array.from({ length: pasos }, (_, k) => (k < pasados.length ? pasados[k] : k === paso ? actual : null));
  const tramo = (lleno: boolean) => <span aria-hidden className={`flex-1 h-1.5 min-w-[10px] rounded-full ${lleno ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-foreground/12"}`} />;
  const salio = estados.every((x) => x != null);
  return (
    <div className="rounded-2xl border-2 border-border bg-card px-3 py-2.5" role="img" aria-label={`Cruce ${paso + 1} de ${pasos} del laberinto`} data-testid="camino-laberinto">
      <div className="flex items-center gap-1">
        <span className="w-8 h-8 shrink-0 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center" aria-hidden>
          <Footprints className="w-4 h-4" />
        </span>
        {estados.map((x, k) => (
          <span key={k} className="contents">
            {tramo(k <= paso || x != null)}
            <motion.span
              aria-hidden
              initial={false}
              animate={!quieto && k === paso && x == null ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={!quieto && k === paso && x == null ? { duration: 1.4, repeat: Infinity } : undefined}
              className={`w-8 h-8 shrink-0 rounded-full border-2 flex items-center justify-center text-xs font-black ${
                x === true
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : x === false
                    ? "border-rose-500 bg-rose-500 text-white"
                    : k === paso
                      ? "border-amber-500 bg-amber-100 text-orange-600 dark:bg-amber-900/60 dark:text-amber-300"
                      : "border-foreground/20 bg-background text-muted-foreground"
              }`}
            >
              {x === true ? <Check className="w-4 h-4" strokeWidth={3} /> : x === false ? <X className="w-4 h-4" strokeWidth={3} /> : k === paso ? <Flame className="w-4 h-4" fill="currentColor" fillOpacity={0.35} /> : k + 1}
            </motion.span>
          </span>
        ))}
        {tramo(salio)}
        <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center ${salio ? "bg-emerald-600 text-white" : "bg-foreground/10 text-muted-foreground"}`} aria-hidden>
          <DoorOpen className="w-4 h-4" />
        </span>
      </div>
    </div>
  );
}

/**
 * «Laberinto» (4-dic): un camino con cruces; en cada cruce, dos puertas con una frase cada una. Se entra por la que dice
 * la verdad: si toca la del error, esa puerta se cierra (cuenta como error), se ve cuál era la buena y sigue. Cada cruce
 * es un paso que sigue solo, sin el panel; al salir se ve el recorrido con la explicación de cada error.
 */
export function Laberinto({ vista, correccion, bloqueado, alEnviar, alSeguir }: PropsPieza<VistaDe<"laberinto">>) {
  const quieto = useReducedMotion();
  const [elegida, setElegida] = useState<number | null>(null);
  useEffect(() => setElegida(null), [vista.paso]);
  const c = correccion?.formato === "laberinto" ? (correccion as { correcta: number; recorrido: Recorrido | null }) : null;
  const acerto = c ? elegida === c.correcta : null;
  const tocar = (k: number) => {
    if (bloqueado) {
      // (mientras se ve el cruce corregido, tocar una puerta sigue enseguida)
      if (c && alSeguir) alSeguir();
      return;
    }
    if (elegida != null) return;
    setElegida(k);
    alEnviar({ pieza: "verdad", puerta: k });
  };
  return (
    <div data-testid="pieza-laberinto">
      <CaminoDelLaberinto pasados={vista.pasados} paso={vista.paso} pasos={vista.pasos} actual={acerto} />
      <p className="mt-3 mb-2 text-sm font-bold flex items-center gap-1.5">
        <DoorClosed className="w-4 h-4 text-amber-600 shrink-0" /> Cruce {vista.paso + 1} de {vista.pasos}: ¿qué puerta dice la verdad?
      </p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={vista.paso} initial={quieto ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={quieto ? undefined : { opacity: 0, y: -14 }} transition={{ duration: 0.2 }} className="grid grid-cols-2 gap-3">
          {vista.puertas.map((texto, k) => {
            const verdad = c ? k === c.correcta : null;
            const mia = elegida === k;
            const estado = verdad === true ? "abierta" : verdad === false ? (mia ? "cerrada" : "apagada") : mia ? "elegida" : "libre";
            const cls =
              estado === "abierta"
                ? "border-emerald-500 bg-emerald-500/12 text-emerald-950 dark:text-emerald-50"
                : estado === "cerrada"
                  ? "border-rose-500 bg-rose-500/12 text-rose-950 dark:text-rose-50"
                  : estado === "apagada"
                    ? "border-border bg-muted/60 text-muted-foreground"
                    : estado === "elegida"
                      ? "border-amber-500 bg-amber-100 dark:bg-amber-900/50 ring-2 ring-amber-500/40"
                      : "border-amber-400/80 bg-gradient-to-b from-amber-50 to-orange-100/70 dark:from-amber-950/60 dark:to-orange-950/40 hover:border-amber-500";
            const Icono = estado === "abierta" ? DoorOpen : estado === "cerrada" ? Lock : DoorClosed;
            return (
              <motion.button
                key={k}
                type="button"
                onClick={() => tocar(k)}
                whileTap={bloqueado ? undefined : { scale: 0.97 }}
                animate={!quieto && estado === "cerrada" ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                transition={{ x: { duration: 0.4 } }}
                className={`flex flex-col items-stretch rounded-t-[2.25rem] rounded-b-xl border-[3px] px-3 pt-3 pb-3 text-left min-h-[170px] transition-colors ${cls}`}
                aria-label={c ? `${texto} (${verdad ? "la puerta de la verdad" : "un error"})` : `Puerta ${k + 1}: ${texto}`}
                data-testid={`puerta-${k}`}
              >
                <span className="mx-auto mb-2 w-10 h-10 shrink-0 rounded-full bg-background/70 flex items-center justify-center shadow-sm" aria-hidden>
                  <Icono className="w-5 h-5" />
                </span>
                <span className="flex-1 text-[15px] font-semibold leading-snug">{texto}</span>
                {c && (
                  <span className="mt-2 text-xs font-black uppercase tracking-wide" data-fijo>
                    {estado === "abierta" ? "Verdad" : estado === "cerrada" ? "Se cerró: error" : "Error"}
                  </span>
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
      {c && !c.recorrido && (
        <p className={`mt-3 text-center text-sm font-semibold ${acerto ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`} role="status">
          {acerto ? "¡Por aquí! Sigues al próximo cruce." : `Esa puerta se cerró: la verdad estaba en la otra${alSeguir ? " (toca para seguir)" : ""}.`}
        </p>
      )}
      {c?.recorrido && (
        <div className="mt-4 grid gap-2" data-testid="recorrido">
          <p className="text-sm font-bold flex items-center gap-1.5">
            <DoorOpen className="w-4 h-4 text-emerald-600" /> ¡Saliste del laberinto! Tu recorrido:
          </p>
          {c.recorrido.map((r, j) => (
            <div key={j} className={`rounded-2xl border-2 px-3 py-2 ${r.acierto ? bien : mal}`} data-testid={`cruce-${j}`}>
              <p className="text-xs font-black uppercase tracking-wide opacity-80" data-fijo>
                Cruce {j + 1} · {r.acierto ? "pasaste al primer intento" : "te equivocaste de puerta"}
              </p>
              <p className="mt-1 text-[14px] font-semibold leading-snug flex items-start gap-1.5">
                <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" /> <span>{r.verdadera}</span>
              </p>
              <p className="mt-1 text-[14px] leading-snug flex items-start gap-1.5">
                <X className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" /> <span>{r.falsa}</span>
              </p>
              {r.explica && <p className="mt-1 text-[13px] leading-snug opacity-90">{r.explica}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- carrera de asociaciones

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** La pista de la carrera: la llama avanza con cada acierto hasta la meta; el tiempo es solo un dato. */
function PistaDeCarrera({ aciertos, pasos, segundos }: { aciertos: number; pasos: number; segundos: number }) {
  const quieto = useReducedMotion();
  const pct = (100 * Math.min(aciertos, pasos)) / Math.max(1, pasos);
  return (
    <div className="rounded-2xl border-2 border-border bg-card px-3 pt-2.5 pb-2" data-testid="pista-carrera">
      <div className="flex items-center gap-2">
        <div className="relative flex-1 h-8" role="img" aria-label={`La llama lleva ${aciertos} de ${pasos} aciertos`}>
          <span aria-hidden className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2.5 rounded-full bg-foreground/10" />
          <motion.span aria-hidden className="absolute left-0 top-1/2 -translate-y-1/2 h-2.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500" initial={false} animate={{ width: `${pct}%` }} transition={quieto ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }} />
          {Array.from({ length: Math.max(0, pasos - 1) }, (_, k) => (
            <span key={k} aria-hidden className="absolute top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full bg-background" style={{ left: `calc(${((k + 1) * 100) / pasos}% - 1.5px)` }} />
          ))}
          <motion.span aria-hidden className="absolute top-1/2 text-orange-500 drop-shadow" style={{ translateY: "-50%", translateX: "-50%" }} initial={false} animate={{ left: `${pct}%` }} transition={quieto ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }}>
            <Flame className="w-7 h-7" fill="currentColor" fillOpacity={0.35} />
          </motion.span>
        </div>
        <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center ${aciertos >= pasos ? "bg-emerald-600 text-white" : "bg-foreground/10 text-muted-foreground"}`} aria-hidden>
          <Flag className="w-4 h-4" />
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between text-xs font-bold">
        <span>
          Aciertos: {aciertos} de {pasos}
        </span>
        <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums" aria-label={`Tu tiempo: ${reloj(segundos)} (no cuenta para la nota)`}>
          <Timer className="w-3.5 h-3.5" /> {reloj(segundos)}
        </span>
      </div>
    </div>
  );
}

/**
 * «Carrera de asociaciones» (4-dic): las ideas de la izquierda salen de a una a la pista y abajo están las de la derecha
 * que quedan; se toca la que va. Cada acierto hace avanzar la llama; un error cuenta, se ve la buena y sigue (cada idea
 * es un paso que sigue solo, sin el panel). El tiempo se muestra solo como dato: no cuenta para la nota.
 */
export function Carrera({ vista, correccion, bloqueado, alEnviar, alSeguir }: PropsPieza<VistaDe<"carrera">>) {
  const quieto = useReducedMotion();
  const [elegida, setElegida] = useState<number | null>(null);
  useEffect(() => setElegida(null), [vista.paso]);
  const c = correccion?.formato === "carrera" ? (correccion as { correcta: number }) : null;
  const acerto = c ? elegida === c.correcta : null;
  const aciertos = vista.hechas.filter((h) => h.acierto).length + (acerto ? 1 : 0);
  const meta = !!c && vista.paso + 1 >= vista.pasos;
  // (el tiempo, solo como dato: corre mientras dura la carrera)
  const [inicio] = useState(() => Date.now());
  const [ahora, setAhora] = useState(inicio);
  useEffect(() => {
    if (meta) return;
    const t = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [meta]);
  const segundos = Math.max(0, Math.floor((ahora - inicio) / 1000));
  const tocar = (k: number) => {
    if (bloqueado) {
      // (mientras se ve la pareja corregida, tocar sigue enseguida)
      if (c && alSeguir) alSeguir();
      return;
    }
    if (elegida != null) return;
    setElegida(k);
    alEnviar({ pieza: "relaciona", opcion: k });
  };
  const todas = meta && c ? [...vista.hechas, { idea: vista.idea, pareja: vista.opciones[c.correcta] ?? "", acierto: !!acerto }] : [];
  return (
    <div data-testid="pieza-carrera">
      <PistaDeCarrera aciertos={aciertos} pasos={vista.pasos} segundos={segundos} />
      {meta ? (
        <div className="mt-4 grid gap-2" data-testid="carrera-meta">
          <p className="text-sm font-bold flex items-center gap-1.5">
            <Flag className="w-4 h-4 text-emerald-600" /> ¡Llegaste a la meta en {reloj(segundos)}! Tus parejas:
          </p>
          {todas.map((h, j) => (
            <div key={j} className={`rounded-2xl border-2 px-3 py-2 flex items-start gap-2 ${h.acierto ? bien : mal}`} data-testid={`pareja-${j}`}>
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-bold leading-snug">{h.idea}</p>
                <p className="text-[14px] leading-snug mt-0.5"><span data-fijo>va con:</span> {h.pareja}</p>
              </div>
              <Marca ok={h.acierto} />
            </div>
          ))}
        </div>
      ) : (
        <>
          <p className="mt-3 text-xs font-semibold text-muted-foreground" data-fijo>
            Idea {vista.paso + 1} de {vista.pasos}
          </p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={vista.idea}
              initial={quieto ? false : { opacity: 0, x: -48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={quieto ? undefined : { opacity: 0, x: 48 }}
              transition={{ duration: 0.22 }}
              className="mt-1 rounded-3xl border-2 border-violet-400/60 bg-violet-500/10 px-4 py-3"
              data-testid="carrera-idea"
            >
              <p className="text-[11px] font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300">En la pista: ¿qué va con esto?</p>
              <p className="text-xl font-black leading-snug">{vista.idea}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-3 grid gap-2" role="group" aria-label="Las que quedan">
            {vista.opciones.map((o, k) => {
              const cls = c ? (k === c.correcta ? bien : elegida === k ? mal : "border-border bg-card opacity-60") : elegida === k ? "border-amber-500 bg-amber-500/15 ring-2 ring-amber-500/40" : "border-border bg-card hover:border-amber-400/70";
              return (
                <motion.button
                  key={`${vista.paso}-${k}`}
                  type="button"
                  whileTap={bloqueado ? undefined : { scale: 0.97 }}
                  animate={!quieto && c && elegida === k && k !== c.correcta ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                  transition={{ x: { duration: 0.4 } }}
                  onClick={() => tocar(k)}
                  className={`text-left rounded-2xl border-2 px-4 py-3 text-[15px] leading-snug min-h-[52px] flex items-start gap-2 ${cls}`}
                  data-testid={`carrera-opcion-${k}`}
                >
                  <span className="flex-1">{o}</span>
                  {c && k === c.correcta && <Marca ok />}
                  {c && elegida === k && k !== c.correcta && <Marca ok={false} />}
                </motion.button>
              );
            })}
          </div>
          {!c && vista.opciones.length === 1 && <p className="mt-2 text-center text-xs font-semibold text-muted-foreground">Es la última: tócala para llegar a la meta.</p>}
          {c && !acerto && (
            <p className="mt-3 text-center text-sm font-semibold text-rose-700 dark:text-rose-300" role="status">
              No era esa: la buena quedó en verde{alSeguir ? " (toca para seguir)" : ""}.
            </p>
          )}
        </>
      )}
    </div>
  );
}
