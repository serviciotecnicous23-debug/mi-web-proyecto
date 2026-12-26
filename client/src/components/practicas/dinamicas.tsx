// Las dinámicas del catálogo de Luis (26-nov): el mismo contenido de la lección, jugado como anagrama, sopa de letras,
// crucigrama, «Arma la frase», «Adivina la palabra», memoria, «¡Atrápalas!», «Globos» y (4-dic) «Laberinto» y «Carrera
// de asociaciones». Todo se hace con un dedo y está pensado primero para el teléfono (375 de ancho). Adivina la palabra,
// la memoria, el laberinto y la carrera envían solas con `alEnviar`; las demás avisan su respuesta con `alCambiar` (null
// mientras está incompleta) y piden «Comprobar». Lo que comparten está en partes.tsx y sus estilos, en practicas.css.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, DoorOpen, Droplet, Flag, Flame, Footprints, Lock, RotateCcw, Timer, Undo2 } from "lucide-react";
import { Avance, Espacio, Frase, Idea, Marca, OpcionesDeUnToque, SignoError } from "./partes";
import type { PropsPieza, VistaDe } from "./piezas";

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
      <Avance paso={vista.paso} pasos={vista.pasos}>{`Palabra ${vista.paso + 1} de ${vista.pasos}`}</Avance>
      <Frase
        partes={vista.partes}
        hueco={(h) =>
          h < vista.hueco ? (
            <Espacio texto={vista.hechas[h]} estado="hecho" />
          ) : h === vista.hueco ? (
            <Espacio texto={c?.bien ? c.correcta : palabra || "?"} estado={c?.bien ? "bien" : puestas.length ? "lleno" : "activo"} correcta={c && !c.bien ? c.correcta : null} />
          ) : (
            <Espacio texto="…" estado="vacio" />
          )
        }
      />
      <div className="mt-5 grid justify-center gap-1.5" style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, ${lado}px))` }} role="group" aria-label="Tu palabra" translate="no">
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
              className="fj-casilla"
              data-estado={c ? (c.bien ? "bien" : "mal") : lleno ? "lleno" : undefined}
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
          <div className="mt-6 flex flex-wrap justify-center gap-2" role="group" aria-label="Letras para tocar" translate="no">
            {vista.letras.map((l, k) => (
              <motion.button
                key={k}
                type="button"
                whileTap={{ scale: 0.9 }}
                disabled={usadas.has(k)}
                onClick={() => !usadas.has(k) && setPuestas([...puestas, k])}
                className={`fj-tecla w-12 !h-12 transition-opacity ${usadas.has(k) ? "opacity-0 pointer-events-none" : ""}`}
                aria-label={`Letra ${l}`}
                data-testid={`letra-${k}`}
              >
                {l}
              </motion.button>
            ))}
          </div>
          <div className="mt-3 flex justify-center min-h-11">
            {puestas.length > 0 && (
              <button type="button" onClick={() => setPuestas([])} className="inline-flex items-center gap-1.5 px-3 text-[14px] font-bold text-ac-pri-texto" data-testid="anagrama-otra-vez" data-fijo>
                <RotateCcw className="w-4 h-4" aria-hidden /> Empezar de nuevo
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- sopa de letras

// (los tonos de los niveles, que se leen en claro y en oscuro; cada palabra lleva además su marca)
const COLORES_TRAZO = ["var(--ac-n3)", "var(--ac-n1)", "var(--ac-n4)", "var(--ac-n2)", "var(--ac-n5)", "var(--ac-fuego)"];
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
    ? [...c.elegidas.filter((x) => x.bien && x.trazo.length === 4).map((x) => ({ t: x.trazo, color: "var(--ac-bien-b)" })), ...c.faltan.map((x) => ({ t: x.trazo, color: "var(--ac-pri)", punteada: true }))]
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
        animate={nueva === i && !quieto ? { scale: [1, 1.18, 1] } : { scale: 1 }}
        transition={{ duration: 0.45 }}
        className="fj-buscada"
        data-estado={c ? (ok ? "bien" : "falto") : ok ? "hallada" : undefined}
        data-puesta={enFrase >= 0 || undefined}
        style={color ? { borderColor: color, backgroundColor: `color-mix(in oklab, ${color} 13%, var(--ac-sup))` } : undefined}
        aria-label={ok ? (enFrase >= 0 ? `${p.texto}: está en el espacio ${enFrase + 1} de la frase. Toca para quitarla.` : p.grupo === "frase" && !c ? `${p.texto}: encontrada. Toca para ponerla en la frase.` : `${p.texto}: encontrada.`) : `${p.texto}: por encontrar.`}
        data-testid={`palabra-${i}`}
        data-hallada={ok ? "si" : "no"}
      >
        {ok && <Check className="w-4 h-4" strokeWidth={3} style={color ? { color } : undefined} aria-hidden />}
        <span>{p.texto.toLocaleUpperCase("es")}</span>
        {enFrase >= 0 && <b>{enFrase + 1}</b>}
        {conAyuda && <span className="text-[12px] font-bold text-ac-texto-2" title="Con ayuda: vale la mitad">½</span>}
      </motion.button>
    );
  };

  return (
    <div data-testid="pieza-sopa">
      <Frase
        chica
        partes={vista.partes}
        hueco={(h) => {
          if (c) {
            if (c.marcas && c.dadas) {
              const ok = !!c.marcas[h];
              return <Espacio texto={c.dadas[h] ?? ""} estado="bien" correcta={ok ? null : c.palabras[h]} />;
            }
            const w = c.palabras[h];
            return <Espacio texto={w} estado={halladasAlCorregir!.has(enLetrasSopa(w)) ? "hecho" : "lleno"} />;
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
              <Espacio texto={i != null ? palabras[i].texto : ""} estado={i != null ? "lleno" : activo ? "activo" : "vacio"} numero={String(h + 1)} />
            </button>
          );
        }}
      />
      {deFrase.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-[13px] leading-[18px] font-bold text-ac-texto-2">{deFrase.length > vista.buscar ? `Para la frase: van ${vista.buscar} de ${deFrase.length}` : "Para la frase"}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Palabras para la frase" translate="no">
            {deFrase.map(chip)}
          </div>
        </div>
      )}
      {deLeccion.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-[13px] leading-[18px] font-bold text-ac-texto-2">Más palabras clave</p>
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
            className="mt-3 rounded-2xl bg-ac-info-f p-3 flex items-center gap-3"
            data-testid="sopa-ayuda"
          >
            <p className="flex-1 text-sm leading-snug">{`¿No encuentras ${palabras[ofrecer].texto.toLocaleUpperCase("es")}? Te muestro dónde empieza (esa vale la mitad).`}</p>
            <button type="button" onClick={() => ayudar(ofrecer)} className="shrink-0 h-11 px-4 rounded-full bg-ac-info-t text-ac-info-f text-[14px] font-bold" data-testid="sopa-ayudame">
              Muéstrame
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-3 flex items-center gap-2" aria-live="polite">
        <div className="flex-1 h-2 rounded-full bg-ac-sup-2 overflow-hidden">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-[#9161DA] to-ac-bien-b" animate={{ width: `${palabras.length ? (encontradas / palabras.length) * 100 : 0}%` }} transition={{ duration: quieto ? 0 : 0.4 }} />
        </div>
        <span className="text-[13px] font-bold tabular-nums text-ac-texto-2" data-testid="sopa-cuenta">{`Encontraste ${encontradas} de ${palabras.length}`}</span>
      </div>
      <div
        ref={caja}
        className="fj-tablero relative mx-auto mt-2.5 w-full max-w-[360px] aspect-square select-none touch-none"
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
              style={{ stroke: l.color }}
              strokeOpacity={l.punteada ? 0.6 : 0.4}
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
                  className={`relative flex items-center justify-center ${letra} font-bold ${marcada ? "text-ac-pri-texto " : brilla ? "text-ac-info-t " : ""}`}
                  data-testid={`celda-${r}-${k}`}
                >
                  {marcada && <span className="absolute inset-[3px] rounded-full bg-ac-pri-suave ring-2 ring-ac-pri" aria-hidden />}
                  {brilla && !marcada && <span className={`absolute inset-[2px] rounded-full bg-ac-info-f ring-2 ring-ac-info-b ${quieto ? "" : "animate-pulse"}`} aria-hidden />}
                  <span className="relative">{l}</span>
                </div>
              );
            }),
          )}
        </div>
      </div>
      {aviso && !bloqueado && (
        <p className="mt-2.5 text-center text-[14px] leading-5 font-bold text-ac-pri-texto" role="status">
          {aviso}
        </p>
      )}
      {!c && (
        <p className="fj-ayuda">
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
  const palabraDe = (p: number, falta = "") => Array.from({ length: vista.palabras[p].largo }, (_, j) => letras[celdaDe(p, j)] ?? falta).join("");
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

  // (al corregir, el tablero queda resuelto: la letra buena de cada casilla, en verde si la puso y en coral si no)
  const buenas = new Map<string, string>();
  if (c) c.correctas.forEach((w, p) => [...enLetrasSopa(w)].forEach((l, j) => j < (vista.palabras[p]?.largo ?? 0) && buenas.set(celdaDe(p, j), l)));
  const lado = Math.min(42, Math.floor(338 / vista.columnas));
  const flecha = (p: number) => `${vista.palabras[p].n}${vista.palabras[p].dir === "h" ? "→" : "↓"}`;
  const enSel = new Set(Array.from({ length: vista.palabras[sel]?.largo ?? 0 }, (_, j) => celdaDe(sel, j)));
  const inicios = new Map<string, number>();
  for (const w of vista.palabras) inicios.set(`${w.fila},${w.col}`, w.n);
  return (
    <div data-testid="pieza-crucigrama">
      <Frase
        chica
        partes={vista.partes}
        hueco={(h) => {
          const p = vista.palabras.findIndex((w) => w.hueco === h);
          if (p < 0) return <Espacio texto="" estado="vacio" />;
          return (
            <button type="button" onClick={() => !bloqueado && elegir(p)} className="align-middle" aria-label={`Palabra ${flecha(p)}`}>
              <Espacio texto={c?.marcas[p] ? c.correctas[p] : palabraDe(p) ? palabraDe(p, c ? "" : "·") : ""} estado={c ? "bien" : p === sel ? "activo" : palabraDe(p) ? "lleno" : "vacio"} numero={flecha(p)} correcta={c && !c.marcas[p] ? c.correctas[p] : null} />
            </button>
          );
        }}
      />
      <div className="mt-4 mx-auto grid w-full" style={{ gridTemplateColumns: `repeat(${vista.columnas}, 1fr)`, gridTemplateRows: `repeat(${vista.filas}, 1fr)`, maxWidth: lado * vista.columnas, aspectRatio: `${vista.columnas} / ${vista.filas}` }} role="grid" aria-label="Crucigrama" translate="no">
        {Array.from({ length: vista.filas * vista.columnas }, (_, i) => {
          const f = Math.floor(i / vista.columnas);
          const col = i % vista.columnas;
          const k = `${f},${col}`;
          const en = casillas.get(k);
          if (!en) return <div key={k} />;
          const buena = buenas.get(k);
          const tono = c ? (enLetrasSopa(letras[k] ?? "") === buena ? "bien" : "mal") : enSel.has(k) ? "toca" : undefined;
          return (
            <div key={k} className="relative p-[1px] min-w-0 min-h-0" role="gridcell">
              {inicios.has(k) && <span className="absolute top-[3px] left-[5px] z-10 text-[10px] font-extrabold leading-none text-ac-pri-texto pointer-events-none">{inicios.get(k)}</span>}
              <input
                ref={(el) => {
                  if (el) refs.current.set(k, el);
                  else refs.current.delete(k);
                }}
                value={c ? (buena ?? "") : (letras[k] ?? "")}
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
                className="fj-cruce"
                data-estado={tono}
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
              className="fj-buscada"
              data-estado={p === sel ? "toca" : undefined}
              data-testid={`palabra-cruce-${p}`}
              data-fijo
            >
              {flecha(p)} · {w.largo} letras
            </button>
          ))}
        </div>
      )}
      {!c && <p className="fj-ayuda">Toca una casilla o un número y escribe: la letra pasa sola a la siguiente. Las tildes no importan.</p>}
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
  const quieto = useReducedMotion();
  const c = correccion?.formato === "arma" ? (correccion as { correcto: number[]; texto: string }) : null;
  const todoBien = !!c && puestos.every((k, pos) => c.correcto[pos] === k);
  return (
    <div data-testid="pieza-arma">
      <div className="fj-mesa min-h-[124px] p-3 flex flex-wrap gap-x-2 gap-y-1.5 content-start" role="group" aria-label="Tu frase">
        {puestos.length === 0 && <p className="self-center px-1 text-[15px] leading-[22px] text-ac-texto-2">Toca abajo el trozo con que empieza la idea, y después los demás en orden.</p>}
        {puestos.map((k, pos) => {
          const ok = c ? c.correcto[pos] === k : null;
          return (
            <motion.button
              layoutId={quieto ? undefined : `trozo-${k}`}
              key={k}
              type="button"
              disabled={bloqueado}
              onClick={() => setPuestos(puestos.filter((x) => x !== k))}
              className="fj-ficha !min-h-10 !px-3 !py-1.5 text-left"
              data-estado={ok === true ? "bien" : ok === false ? "mal" : "elegida"}
              aria-label={`${pos + 1}: ${vista.trozos[k]}${bloqueado ? "" : ". Toca para devolverlo."}`}
              data-testid={`puesto-${pos}`}
            >
              {vista.trozos[k]}
            </motion.button>
          );
        })}
      </div>
      {c && !todoBien && (
        <div className="fj-buena mt-3.5">
          <p data-fijo>Así se lee</p>
          <p className="text-[16px] leading-[23px] font-semibold">{c.texto}</p>
        </div>
      )}
      {!bloqueado && (
        <div className="mt-4 grid gap-1.5" role="group" aria-label="Trozos para tocar">
          {vista.trozos.map((t, k) =>
            puestos.includes(k) ? null : (
              <motion.button layoutId={quieto ? undefined : `trozo-${k}`} key={k} type="button" whileTap={{ scale: 0.97 }} onClick={() => setPuestos([...puestos, k])} className="fj-ficha" data-larga data-testid={`trozo-${k}`}>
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
const letraDeCartas = (cartas: string[]) => (Math.max(0, ...cartas.map((t) => t.length)) > 60 ? "!text-[14px] !leading-[19px]" : "");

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
      <Avance paso={vista.paso + (c?.par ? 1 : 0)} pasos={vista.pasos}>{`Parejas encontradas: ${vista.paso + (c?.par ? 1 : 0)} de ${vista.pasos}`}</Avance>
      <div className="grid grid-cols-2 gap-2.5">
        {vista.cartas.map((texto, i) => {
          const hallada = vista.descubiertas.includes(i);
          const abierta = hallada || abiertas.includes(i);
          const enJuego = !!c && c.cartas.includes(i);
          const estado = enJuego ? (c!.par ? "bien" : "mal") : hallada ? "bien" : undefined;
          return (
            <motion.button
              key={i}
              type="button"
              onClick={() => tocar(i)}
              aria-label={abierta ? (hallada ? `${texto} (pareja encontrada)` : texto) : `Carta ${i + 1}, tapada`}
              aria-pressed={abierta}
              className="relative grid min-h-[88px] rounded-[18px] text-left"
              animate={quieto ? undefined : { x: enJuego && !c!.par ? [0, -6, 6, -4, 4, 0] : 0 }}
              transition={{ x: { duration: 0.4 } }}
              data-testid={`carta-${i}`}
            >
              {/* (el alto de todas: las frases de todas las cartas, invisibles, una encima de otra) */}
              <span aria-hidden className="invisible grid col-start-1 row-start-1">
                {vista.cartas.map((t, k) => (
                  <span key={k} className={`fj-cara !static col-start-1 row-start-1 ${letra}`}>
                    {t}
                  </span>
                ))}
              </span>
              <AnimatePresence initial={false} mode="wait">
                {abierta ? (
                  <motion.span
                    key="cara"
                    {...voltear}
                    className={`fj-cara ${letra}`}
                    data-estado={estado}
                    data-testid={`cara-${i}`}
                  >
                    {texto}
                  </motion.span>
                ) : (
                  <motion.span
                    key="dorso"
                    {...voltear}
                    className="fj-dorso"
                    aria-hidden
                  >
                    <Flame className="w-8 h-8" fill="currentColor" fillOpacity={0.35} />
                  </motion.span>
                )}
              </AnimatePresence>
              {/* (la marca de las encontradas va en la esquina: no le quita lugar a la frase) */}
              {hallada && (
                <span className="fj-esquina !left-auto -right-1.5" aria-hidden>
                  <Marca ok />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
      {c && !c.par && (
        <p className="mt-3.5 text-center text-[15px] leading-[21px] font-bold text-ac-mal-t" role="status">
          No van juntas. Recuerda dónde está cada una{alSeguir ? " (toca otra carta para seguir)" : ""}.
        </p>
      )}
      {c && c.par && vista.paso < vista.pasos && (
        <p className="mt-3.5 text-center text-[15px] leading-[21px] font-bold text-ac-bien-t" role="status" data-fijo>
          ¡Pareja!
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- la cesta: ¡atrápalas! (y globos, de antes)

/** Lo que se dice de cada frase al corregir (`dentro`: la puso en la cesta). */
type NotasCesta = { dentroMal: string; fueraMal: string; fueraBien: string };

/**
 * «¡Atrápalas!» (26-dic-2026): las frases caen y se quedan, sin prisa. Se tocan las que van y vuelan a la cesta; si una
 * no era, se toca en la cesta y vuelve a la lista. (Antes pasaban de a una y había que alcanzarlas: contaba más la
 * rapidez que saber la lección, y por eso casi todos usaban la lista de «sin prisa».)
 */
function Cesta({ rotulo, nombre, frases, correccion, explicas, notas, bloqueado, prueba, alCambiar }: {
  rotulo: string;
  nombre: string;
  frases: string[];
  /** Las que iban y las que se pusieron, después de comprobar. */
  correccion: { van: boolean[]; puestas: number[] } | null;
  explicas?: string[];
  notas: NotasCesta;
  bloqueado: boolean;
  prueba: string;
  alCambiar: (dentro: number[]) => void;
}) {
  const quieto = useReducedMotion();
  const asa = useId();
  const [dentro, setDentro] = useState<number[]>([]);
  // (la caída es solo al llegar: la que se devuelve de la cesta vuela a su lugar)
  const cayeron = useRef(false);
  useEffect(() => {
    const t = window.setTimeout(() => (cayeron.current = true), 900);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    alCambiar(dentro);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dentro]);
  const c = correccion;
  const enCesta = c ? c.puestas : dentro;
  const fuera = frases.map((_, d) => d).filter((d) => !enCesta.includes(d));
  const id = (d: number) => (quieto ? undefined : `${asa}-${d}`);
  return (
    <>
      <div className="fj-cesta" data-testid="cesta">
        <span className="fj-cesta-asa" aria-hidden />
        <div className="fj-cesta-borde">
          <span>
            <small data-fijo>{rotulo}</small>
            <strong>{nombre}</strong>
          </span>
          <motion.b key={enCesta.length} initial={quieto || !enCesta.length ? false : { scale: 1.35 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 16 }} className="fj-cesta-cuenta" aria-live="polite">
            {enCesta.length}
          </motion.b>
        </div>
        <div className="fj-cesta-fondo">
          {enCesta.length === 0 && (
            <p className="fj-cesta-vacia" data-fijo>
              {c ? "Quedó vacía" : "Toca abajo las que van aquí"}
            </p>
          )}
          {enCesta.map((d) => {
            const ok = c ? c.van[d] : null;
            return (
              <motion.button
                key={d}
                layoutId={id(d)}
                type="button"
                disabled={bloqueado}
                onClick={() => setDentro(dentro.filter((x) => x !== d))}
                className="fj-nota"
                data-estado={ok === true ? "bien" : ok === false ? "mal" : undefined}
                aria-label={bloqueado ? undefined : `${frases[d]}. Toca para sacarla.`}
                data-testid={`${prueba}-${d}`}
              >
                <span>
                  {frases[d]}
                  {ok === false && <small data-fijo>{notas.dentroMal}</small>}
                  {c && explicas?.[d] && <small className="!font-medium">{explicas[d]}</small>}
                </span>
                {ok == null ? <Undo2 className="w-4 h-4 mt-[2px] shrink-0 opacity-50" aria-hidden /> : <Marca ok={ok} />}
              </motion.button>
            );
          })}
        </div>
      </div>
      <div className="mt-4 grid gap-2.5" role="group" aria-label="Frases">
        {fuera.map((d, pos) => {
          const ok = c ? !c.van[d] : null;
          return (
            <motion.button
              key={d}
              layoutId={id(d)}
              initial={quieto || cayeron.current || c ? false : { opacity: 0, y: -70, rotate: pos % 2 ? 3 : -3 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 22, delay: cayeron.current || c ? 0 : 0.08 + (fuera.length - 1 - pos) * 0.07 }}
              whileTap={bloqueado ? undefined : { scale: 0.97 }}
              type="button"
              disabled={bloqueado}
              onClick={() => setDentro([...dentro, d])}
              className="ac-opcion"
              data-denso
              data-estado={ok === true ? "bien" : ok === false ? "mal" : "normal"}
              data-testid={`${prueba}-${d}`}
            >
              <span className="flex-1 min-w-0">
                {frases[d]}
                {ok != null && (
                  <span className="block mt-0.5 text-[13px] leading-[18px]" data-fijo>
                    {ok ? notas.fueraBien : notas.fueraMal}
                  </span>
                )}
                {c && explicas?.[d] && <span className="block mt-0.5 text-[13px] leading-[18px] font-medium">{explicas[d]}</span>}
              </span>
              {ok != null && <Marca ok={ok} />}
            </motion.button>
          );
        })}
      </div>
    </>
  );
}

/** «¡Atrápalas!»: en la cesta van solo las frases del grupo que se pide. */
export function Atrapalas({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"atrapa">>) {
  const c = correccion?.formato === "atrapa" ? (correccion as { deGrupo: boolean[]; atrapadas: number[] }) : null;
  return (
    <div data-testid="pieza-atrapa">
      <Cesta
        rotulo="Atrapa solo las que son:"
        nombre={vista.grupo}
        frases={vista.frases}
        correccion={c && { van: c.deGrupo, puestas: c.atrapadas }}
        notas={{ dentroMal: "No era de este grupo", fueraMal: "Se te escapó: sí iba en la cesta", fueraBien: "Bien que la dejaste fuera" }}
        bloqueado={bloqueado}
        prueba="atrapa"
        alCambiar={(dentro) => alCambiar(dentro.length ? { pieza: "clasifica", atrapadas: dentro } : null)}
      />
    </div>
  );
}

/** «Globos» (retirada el 6-dic; queda para terminar los intentos de antes): las que dicen la verdad, a la cesta. */
export function Globos({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"globos">>) {
  const c = correccion?.formato === "globos" ? (correccion as { verdaderas: boolean[]; reventadas: number[]; explicas: string[] }) : null;
  return (
    <div data-testid="pieza-globos">
      <Cesta
        rotulo="Atrapa solo las que dicen la verdad"
        nombre=""
        frases={vista.frases}
        correccion={c && { van: c.verdaderas, puestas: c.reventadas }}
        explicas={c?.explicas}
        notas={{ dentroMal: "Es un error.", fueraMal: "Es verdad.", fueraBien: "Es un error." }}
        bloqueado={bloqueado}
        prueba="globo"
        alCambiar={(dentro) => alCambiar(dentro.length ? { pieza: "verdad", reventadas: dentro } : null)}
      />
    </div>
  );
}

// ---------------------------------------------------------------- adivina la palabra

const ALFABETO = [..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"];
/** Una letra para comparar: en mayúscula y sin tilde (la ñ queda). */
const sinTilde = (s: string) => s.normalize("NFD").replace(/[̀́̈]/g, "").normalize("NFC").toUpperCase();

/** La lámpara de barro: la llama se achica con cada gota gastada y, sin aceite, queda un hilo de humo. */
function LamparaDeAceite({ quedan, total }: { quedan: number; total: number }) {
  const quieto = useReducedMotion();
  const barro = useId();
  const fuego = useId();
  const fuerza = quedan ? 0.5 + (0.5 * quedan) / total : 0;
  return (
    <svg viewBox="0 0 112 78" className="w-[104px] h-auto shrink-0" aria-hidden>
      <defs>
        <linearGradient id={barro} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2a36a" />
          <stop offset="1" stopColor="#a65f2e" />
        </linearGradient>
        <linearGradient id={fuego} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffda70" />
          <stop offset="0.55" stopColor="#ff8a24" />
          <stop offset="1" stopColor="#de431d" />
        </linearGradient>
      </defs>
      <circle cx="13" cy="50" r="8" fill="none" stroke="#a65f2e" strokeWidth="5.5" />
      <path d="M14 48c0-10 14-16 34-16 13 0 22 3 30 6 8 2.6 13 .8 18-1.6 4-1.6 6.4.8 5.4 4.8-2.4 9-10.4 15-20.4 19-7 4.4-16 7.8-33 7.8-21 0-34-7-34-20z" fill={`url(#${barro})`} />
      <ellipse cx="46" cy="38.5" rx="15" ry="4.6" fill="#7a431d" />
      <ellipse cx="46" cy="39.4" rx={quedan ? 5 + (9 * quedan) / total : 0} ry={quedan ? 3 : 0} fill="#ffcf6b" />
      <path d="M22 55c14 6 40 6 54 0" fill="none" stroke="#7a431d" strokeOpacity="0.45" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0.5 6" />
      <ellipse cx="47" cy="69.5" rx="20" ry="3.6" fill="#8a4d22" />
      <ellipse cx="95" cy="37.5" rx="4.6" ry="2.6" fill="#4d2a10" />
      {quedan > 0 ? (
        <g transform={`translate(95 37) scale(${fuerza})`}>
          <motion.g animate={quieto ? undefined : { rotate: [-3, 4, -2, 3, -3], scaleY: [1, 1.07, 0.97, 1.05, 1] }} transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }} style={{ originX: "50%", originY: "100%", transformBox: "fill-box" }}>
            <path d="M0 0c-8.4 0-11.6-6-11.6-11.6C-11.6-21-3.4-25.500-1-36c7.600 5.800 12.600 14.600 12.600 23.600C11.600-5 7.600 0 0 0z" fill={`url(#${fuego})`} />
            <path d="M.3-2.600c-3.800 0-5.300-2.900-5.300-5.600 0-4.300 3.800-6.600 5-11.400 3.300 2.900 5.700 7.100 5.700 11.200C5.700-5.200 4-2.600.3-2.600z" fill="#fff1b8" />
          </motion.g>
        </g>
      ) : (
        <path d="M95 32c-5-5 5-8 0-13s4-8 0-12" fill="none" stroke="var(--ac-tenue)" strokeOpacity="0.6" strokeWidth="2.6" strokeLinecap="round" />
      )}
    </svg>
  );
}

/**
 * «Adivina la palabra» (el ahorcado del catálogo, con una lámpara de aceite): se tocan letras; las que están aparecen en
 * su lugar y cada una que no está gasta una gota. Con 6 gastadas se apaga la lámpara.
 */
export function Adivina({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"adivina">>) {
  const quieto = useReducedMotion();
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
      <Frase chica partes={vista.partes} hueco={() => <Espacio texto={final ?? "?"} estado={final ? (c?.resuelta ? "bien" : "mal") : "activo"} />} />
      <div className="mt-4 flex justify-center gap-1.5 flex-wrap" role="group" aria-label="La palabra, letra por letra" translate="no">
        {letras.map((x, k) => (
          <motion.span key={`${k}-${x ?? ""}`} initial={x && !quieto ? { scale: 0.6 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 460, damping: 18 }} className="fj-casilla w-9 h-11" data-estado={final ? (c?.resuelta ? "bien" : "mal") : x ? "lleno" : undefined} data-testid={`letra-palabra-${k}`}>
            {x ?? ""}
          </motion.span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-center gap-4" role="img" aria-label={`Aceite de la lámpara: ${quedan} de ${vista.gotas} gotas`} data-testid="lampara">
        <LamparaDeAceite quedan={quedan} total={vista.gotas} />
        <span className="grid grid-cols-3 gap-x-1.5 gap-y-1">
          {Array.from({ length: vista.gotas }, (_, k) => (
            <Droplet key={k} className={`w-[22px] h-[22px] ${k < quedan ? "text-ac-oro" : "text-ac-borde-f"}`} fill={k < quedan ? "currentColor" : "none"} aria-hidden />
          ))}
        </span>
      </div>
      {!final && (
        <div className="mt-4 grid grid-cols-7 gap-1.5" role="group" aria-label="Letras para tocar" translate="no">
          {ALFABETO.map((l) => {
            const dicha = dichas.has(l);
            const esta = aciertos.has(l);
            return (
              <motion.button key={l} type="button" whileTap={{ scale: 0.92 }} disabled={bloqueado || dicha} onClick={() => tocar(l)} className="fj-tecla" data-estado={dicha ? (esta ? "bien" : "gastada") : undefined} aria-label={dicha ? `${l}: ${esta ? "está en la palabra" : "no está"}` : `Letra ${l}`} data-testid={`tecla-${l}`}>
                {l}
              </motion.button>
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
  const salio = estados.every((x) => x != null);
  return (
    <div className="fj-camino" role="img" aria-label={`Cruce ${paso + 1} de ${pasos} del laberinto`} data-testid="camino-laberinto">
      <span data-e="toca" aria-hidden>
        <Footprints />
      </span>
      {estados.map((x, k) => (
        <span key={k} className="contents">
          <i data-lleno={k <= paso || x != null || undefined} aria-hidden />
          <motion.span aria-hidden initial={false} animate={!quieto && k === paso && x == null ? { scale: [1, 1.12, 1] } : { scale: 1 }} transition={!quieto && k === paso && x == null ? { duration: 1.4, repeat: Infinity } : undefined} data-e={x === true ? "bien" : x === false ? "mal" : k === paso ? "toca" : undefined}>
            {x === true ? <Check strokeWidth={3} /> : x === false ? <SignoError className="" /> : k === paso ? <Flame fill="currentColor" fillOpacity={0.35} /> : k + 1}
          </motion.span>
        </span>
      ))}
      <i data-lleno={salio || undefined} aria-hidden />
      <span data-e={salio ? "bien" : undefined} aria-hidden>
        <DoorOpen />
      </span>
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
      <p className="ac-pregunta mt-4 mb-3.5" data-fijo>
        {`Cruce ${vista.paso + 1} de ${vista.pasos}: ¿qué puerta dice la verdad?`}
      </p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={vista.paso} initial={quieto ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={quieto ? undefined : { opacity: 0, y: -14 }} transition={{ duration: 0.2 }} className="grid grid-cols-2 gap-3">
          {vista.puertas.map((texto, k) => {
            const verdad = c ? k === c.correcta : null;
            const mia = elegida === k;
            const estado = verdad === true ? "abierta" : verdad === false ? (mia ? "cerrada" : "apagada") : mia ? "elegida" : undefined;
            return (
              <motion.button
                key={k}
                type="button"
                onClick={() => tocar(k)}
                whileTap={bloqueado ? undefined : { scale: 0.97 }}
                animate={!quieto && estado === "cerrada" ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                transition={{ x: { duration: 0.4 } }}
                className="fj-puerta"
                data-estado={estado}
                aria-label={c ? `${texto} (${verdad ? "la puerta de la verdad" : "un error"})` : `Puerta ${k + 1}: ${texto}`}
                data-testid={`puerta-${k}`}
              >
                <span aria-hidden>{estado === "abierta" ? <Check className="w-4 h-4" strokeWidth={3.4} /> : estado === "cerrada" ? <Lock className="w-3.5 h-3.5" strokeWidth={3} /> : k + 1}</span>
                <span className="fj-letrero">
                  <span className="min-w-0 flex-1">{texto}</span>
                </span>
                {c && <small data-fijo>{estado === "abierta" ? "Verdad" : estado === "cerrada" ? "Se cerró: error" : "Error"}</small>}
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
      {c && !c.recorrido && (
        <p className={`mt-3.5 text-center text-[15px] leading-[21px] font-bold ${acerto ? "text-ac-bien-t" : "text-ac-mal-t"}`} role="status">
          {acerto ? "¡Por aquí! Sigues al próximo cruce." : `Esa puerta se cerró: la verdad estaba en la otra${alSeguir ? " (toca para seguir)" : ""}.`}
        </p>
      )}
      {c?.recorrido && (
        <div className="mt-5 grid gap-2.5" data-testid="recorrido">
          <p className="ac-h-tarjeta" data-fijo>
            ¡Saliste del laberinto! Tu recorrido:
          </p>
          {c.recorrido.map((r, j) => (
            <div key={j} className="fj-repaso" data-estado={r.acierto ? "bien" : "mal"} data-testid={`cruce-${j}`}>
              <p>
                <Marca ok={r.acierto} />
                <span data-fijo>{r.acierto ? `Cruce ${j + 1} · pasaste al primer intento` : `Cruce ${j + 1} · te equivocaste de puerta`}</span>
              </p>
              <p>
                <Check className="text-ac-bien-t" strokeWidth={3} aria-hidden /> <span className="font-semibold">{r.verdadera}</span>
              </p>
              <p>
                <SignoError className="text-ac-mal-t" /> <span>{r.falsa}</span>
              </p>
              {r.explica && <p className="text-ac-texto-2">{r.explica}</p>}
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
    <div className="mb-4" data-testid="pista-carrera">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 h-9" role="img" aria-label={`La llama lleva ${aciertos} de ${pasos} aciertos`}>
          <span aria-hidden className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 rounded-full bg-ac-sup-2" />
          <motion.span aria-hidden className="absolute left-0 top-1/2 -translate-y-1/2 h-3 rounded-full bg-[linear-gradient(90deg,#ffda70,#ff8a24,#de431d)]" initial={false} animate={{ width: `${pct}%` }} transition={quieto ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }} />
          {Array.from({ length: Math.max(0, pasos - 1) }, (_, k) => (
            <span key={k} aria-hidden className="absolute top-1/2 -translate-y-1/2 w-[3px] h-3 bg-ac-fondo" style={{ left: `calc(${((k + 1) * 100) / pasos}% - 1.5px)` }} />
          ))}
          <motion.span aria-hidden className="absolute top-1/2 text-ac-fuego drop-shadow" style={{ translateY: "-54%", translateX: "-50%" }} initial={false} animate={{ left: `${Math.max(5, pct)}%` }} transition={quieto ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }}>
            <Flame className="w-8 h-8" fill="currentColor" fillOpacity={0.4} />
          </motion.span>
        </div>
        <span className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center ${aciertos >= pasos ? "bg-ac-bien-b text-white" : "bg-ac-sup-2 text-ac-texto-2"}`} aria-hidden>
          <Flag className="w-[18px] h-[18px]" />
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between text-[13px] leading-[18px] font-bold text-ac-texto-2 tabular-nums">
        <span data-fijo>{`Aciertos: ${aciertos} de ${pasos}`}</span>
        <span className="inline-flex items-center gap-1" aria-label={`Tu tiempo: ${reloj(segundos)} (no cuenta para la nota)`}>
          <Timer className="w-4 h-4" aria-hidden /> {reloj(segundos)}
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
        <div className="grid gap-2.5" data-testid="carrera-meta">
          <p className="ac-h-tarjeta">
            ¡Llegaste a la meta en {reloj(segundos)}! Tus parejas:
          </p>
          {todas.map((h, j) => (
            <div key={j} className="fj-repaso" data-estado={h.acierto ? "bien" : "mal"} data-testid={`pareja-${j}`}>
              <p>
                <Marca ok={h.acierto} />
                <span className="!text-ac-texto">{h.idea}</span>
              </p>
              <p className="!block">
                <span className="text-ac-texto-2" data-fijo>
                  va con:
                </span>{" "}
                <span className="font-semibold">{h.pareja}</span>
              </p>
            </div>
          ))}
        </div>
      ) : (
        <>
          <Avance paso={vista.paso} pasos={vista.pasos}>{`Idea ${vista.paso + 1} de ${vista.pasos}`}</Avance>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={vista.idea} initial={quieto ? false : { opacity: 0, x: -48 }} animate={{ opacity: 1, x: 0 }} exit={quieto ? undefined : { opacity: 0, x: 48 }} transition={{ duration: 0.22 }}>
              <Idea rotulo="En la pista: ¿qué va con esto?" prueba="carrera-idea">
                {vista.idea}
              </Idea>
            </motion.div>
          </AnimatePresence>
          <OpcionesDeUnToque prueba="carrera-opcion" etiqueta="Las que quedan" opciones={vista.opciones} correcta={c ? c.correcta : null} bloqueado={bloqueado && !(c && alSeguir)} alElegir={tocar} fija={elegida} />
          {!c && vista.opciones.length === 1 && <p className="fj-ayuda">Es la última: tócala para llegar a la meta.</p>}
          {c && !acerto && (
            <p className="mt-3.5 text-center text-[15px] leading-[21px] font-bold text-ac-mal-t" role="status">
              No era esa: la buena quedó en verde{alSeguir ? " (toca para seguir)" : ""}.
            </p>
          )}
        </>
      )}
    </div>
  );
}
