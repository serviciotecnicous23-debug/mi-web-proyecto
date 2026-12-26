// Las piezas que estrenan los niveles siguientes (el motor ya las tiene listas): la línea del tiempo, el mapa de
// ideas, el mapa bíblico, marcar en el pasaje, el escenario ministerial y el caso de estudio.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, Link2, MapPin } from "lucide-react";
import type { RespuestaPractica } from "@shared/practicas";
import { Avance } from "./partes";
import { Escribir, Opciones, Ordena, type PropsPieza, type VistaPieza } from "./piezas";


// ---------------------------------------------------------------- línea del tiempo

export function Linea({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"linea">>) {
  return (
    <div data-testid="pieza-linea">
      <Ordena items={vista.eventos} correcto={correccion ? correccion.correcto : null} fechas={correccion ? correccion.fechas : null} bloqueado={bloqueado} alCambiar={(orden) => alCambiar({ pieza: "linea", orden })} linea />
    </div>
  );
}

// ---------------------------------------------------------------- mapa de ideas

/** El ancho que tiene una caja, al día (para elegir entre el mapa y la lista según el lugar que haya). */
function useAncho<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [ancho, setAncho] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setAncho(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setAncho(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, ancho] as const;
}

/** Desde este ancho se dibuja el mapa; más angosto (el teléfono), las uniones van en lista y las ideas nunca se montan. */
const ANCHO_MAPA = 520;

export function MapaIdeas({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"mapa-ideas">>) {
  const [elegidas, setElegidas] = useState<(number | null)[]>(() => vista.enlaces.map(() => null));
  const [abierto, setAbierto] = useState<number | null>(null);
  const elegir = useRef<HTMLDivElement>(null);
  const [caja, ancho] = useAncho<HTMLDivElement>();
  const lienzo = useRef<HTMLDivElement>(null);
  // (si en este mapa algo se monta, va en lista: nunca se muestra una idea tapada)
  const [seMonta, setSeMonta] = useState(false);
  // (mientras no se mide, la lista: es la que siempre se lee bien)
  const comoMapa = ancho >= ANCHO_MAPA && !seMonta;
  useLayoutEffect(() => {
    if (!comoMapa || !lienzo.current) return;
    const cajas = Array.from(lienzo.current.children)
      .filter((h) => h.tagName.toLowerCase() !== "svg")
      .map((h) => h.getBoundingClientRect());
    for (let i = 0; i < cajas.length; i++)
      for (let j = i + 1; j < cajas.length; j++) {
        const a = cajas[i];
        const b = cajas[j];
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) {
          setSeMonta(true);
          return;
        }
      }
  }, [comoMapa, ancho, elegidas, correccion]);
  useEffect(() => {
    alCambiar(elegidas.every((x) => x != null) ? { pieza: "mapa-ideas", relaciones: elegidas as number[] } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elegidas]);
  // (las opciones quedan debajo: al tocar una unión, la pantalla baja hasta ellas)
  useEffect(() => {
    if (abierto != null) elegir.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [abierto]);
  const nodo = (id: string) => vista.nodos.find((n) => n.id === id)!;
  // (una idea puesta muy a un lado se salía del lienzo: su centro queda donde cabe entera)
  const enX = (x: number, margen: number) => `${Math.max(margen, Math.min(100 - margen, x))}%`;
  const elegirRelacion = (i: number, k: number) => {
    const nuevas = [...elegidas];
    nuevas[i] = k;
    setElegidas(nuevas);
    const sig = nuevas.findIndex((x) => x == null);
    setAbierto(sig < 0 ? null : sig);
  };
  const opciones = (i: number) => (
    <div ref={elegir} className="mt-3" data-testid="mapa-elegir">
      {comoMapa && (
        <p className="fj-ahora" data-fijo>
          {`¿Cómo se une «${nodo(vista.enlaces[i].de).texto}» con «${nodo(vista.enlaces[i].a).texto}»?`}
        </p>
      )}
      <div className="grid gap-2" role="radiogroup" aria-label="Respuestas">
        {vista.relaciones.map((r, k) => (
          <button key={k} type="button" role="radio" aria-checked={elegidas[i] === k} onClick={() => elegirRelacion(i, k)} className="ac-opcion" data-denso data-estado={elegidas[i] === k ? "elegida" : "normal"} data-testid={`relacion-${k}`}>
            {r}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div data-testid="pieza-mapa-ideas" ref={caja}>
      {!comoMapa ? (
        // en el teléfono, cada unión es una tarjeta: una idea, cómo se une y la otra idea, de arriba abajo
        <div className="grid gap-3" data-testid="mapa-lista">
          {vista.enlaces.map((e, i) => {
            const ok: boolean | null = correccion ? correccion.marcas[i] : null;
            const k = elegidas[i];
            const abre = abierto === i && !bloqueado;
            return (
              <div key={i} className="fj-union" data-estado={ok === true ? "bien" : ok === false ? "mal" : abre ? "abierta" : undefined}>
                <p className="fj-union-idea">{nodo(e.de).texto}</p>
                <button type="button" onClick={() => !bloqueado && setAbierto(abierto === i ? null : i)} className="fj-union-lazo" data-vacio={k == null || undefined} aria-expanded={abre} data-testid={`enlace-${i}`}>
                  <Link2 aria-hidden />
                  {k != null ? <span>{vista.relaciones[k]}</span> : <span data-fijo>¿Cómo se unen?</span>}
                </button>
                {correccion && ok === false && (
                  <p className="fj-union-buena">
                    <span data-fijo>Se unen así:</span> {vista.relaciones[correccion.correctas[i]]}
                  </p>
                )}
                {abre && opciones(i)}
                <p className="fj-union-idea">{nodo(e.a).texto}</p>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div ref={lienzo} className="fj-tablero relative w-full aspect-[4/3] overflow-hidden">
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              {vista.enlaces.map((e, i) => {
                const a = nodo(e.de);
                const b = nodo(e.a);
                return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeOpacity={0.35} strokeWidth={0.6} vectorEffect="non-scaling-stroke" />;
              })}
            </svg>
            {vista.nodos.map((n) => (
              <div key={n.id} className="fj-union-idea absolute -translate-x-1/2 -translate-y-1/2 w-max max-w-[30%] !text-[14px] !leading-[18px]" style={{ left: enX(n.x, 15), top: `${Math.max(8, Math.min(92, n.y))}%` }}>
                {n.texto}
              </div>
            ))}
            {vista.enlaces.map((e, i) => {
              const a = nodo(e.de);
              const b = nodo(e.a);
              const ok = correccion ? correccion.marcas[i] : null;
              const k = elegidas[i];
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => !bloqueado && setAbierto(abierto === i ? null : i)}
                  className="fj-buscada !absolute -translate-x-1/2 -translate-y-1/2 w-max max-w-[30%] !min-h-9 !px-3 !py-1.5 !text-[13px] !leading-[17px] !tracking-normal flex-col !gap-0"
                  data-estado={ok === true ? "bien" : ok === false ? "mal" : k != null ? "toca" : undefined}
                  style={{ left: enX((a.x + b.x) / 2, 15), top: `${(a.y + b.y) / 2}%` }}
                  data-testid={`enlace-${i}`}
                >
                  {k != null ? vista.relaciones[k] : "¿?"}
                  {correccion && ok === false && <span className="block text-ac-bien-t">{vista.relaciones[correccion.correctas[i]]}</span>}
                </button>
              );
            })}
          </div>
          {abierto != null && !bloqueado && opciones(abierto)}
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- mapa bíblico

export function Mapa({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"mapa">>) {
  const [punto, setPunto] = useState<{ x: number; y: number } | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => setPunto(null), [vista.lugar, vista.paso]);
  const tocar = (e: React.PointerEvent) => {
    if (bloqueado || !caja.current) return;
    const r = caja.current.getBoundingClientRect();
    const p = { x: Math.round(((e.clientX - r.left) / r.width) * 1000) / 10, y: Math.round(((e.clientY - r.top) / r.height) * 1000) / 10 };
    setPunto(p);
    alCambiar({ pieza: "mapa", ...p });
  };
  return (
    <div data-testid="pieza-mapa">
      <p className="text-lg font-bold mb-2 flex items-center gap-2"><MapPin className="w-5 h-5 text-ac-pri-texto" /> <span data-fijo>Toca:</span> {vista.lugar}</p>
      <p className="text-xs text-ac-texto-2 mb-2" data-fijo>Lugar {vista.paso + 1} de {vista.pasos}</p>
      <div ref={caja} onPointerUp={tocar} className="relative w-full rounded-3xl border-2 border-ac-borde overflow-hidden touch-manipulation cursor-crosshair">
        <img src={vista.imagen} alt={vista.alt} className="w-full h-auto block select-none pointer-events-none" draggable={false} />
        {punto && (
          <span className={`absolute -translate-x-1/2 -translate-y-full ${correccion ? (correccion.bien ? "text-ac-bien-t" : "text-ac-mal-t") : "text-ac-pri-texto"}`} style={{ left: `${punto.x}%`, top: `${punto.y}%` }} aria-hidden>
            <MapPin className="w-8 h-8 drop-shadow" fill="currentColor" fillOpacity={0.25} />
          </span>
        )}
        {correccion && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-4 border-ac-bien-b bg-ac-bien-f" style={{ left: `${correccion.x}%`, top: `${correccion.y}%` }} aria-label={`${vista.lugar} está aquí`} />
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- marca en el pasaje

export function Pasaje({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"pasaje">>) {
  const [sel, setSel] = useState<Set<number>>(new Set());
  useEffect(() => {
    alCambiar(sel.size ? { pieza: "pasaje", palabras: [...sel].sort((a, b) => a - b) } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);
  const correctas = new Set(correccion?.correctas ?? []);
  return (
    <div data-testid="pieza-pasaje">
      <div className="fj-papel !text-[19px] !leading-[37px]">
        <p className="fj-papel-t">
          <BookOpen aria-hidden /> {vista.ref}
        </p>
        <p>
          {vista.palabras.map((w, k) => {
            const marcada = sel.has(k);
            const estado = correccion ? (correctas.has(k) ? (marcada ? "bien" : "falto") : marcada ? "mal" : "nada") : marcada ? "elegida" : undefined;
            return (
              <span key={k}>
                <button
                  type="button"
                  onClick={() => {
                    if (bloqueado) return;
                    const s = new Set(sel);
                    if (s.has(k)) s.delete(k);
                    else s.add(k);
                    setSel(s);
                  }}
                  className="fj-palabra"
                  data-estado={estado}
                  aria-pressed={marcada}
                  data-testid={`palabra-${k}`}
                >
                  {w}
                </button>{" "}
              </span>
            );
          })}
        </p>
      </div>
      {!correccion && (
        <p className="fj-ahora" aria-live="polite">
          <span className="fj-numero !w-auto min-w-6 !px-2 tabular-nums" data-lleno={sel.size >= vista.cuantas || undefined} aria-hidden>
            {sel.size}/{vista.cuantas}
          </span>
          <span className="pt-0.5" data-fijo>
            {vista.cuantas === 1 ? "Marca 1 palabra." : `Marca ${vista.cuantas} palabras.`}
          </span>
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- escenario ministerial

const VALOR: Record<0 | 1 | 2, { texto: string; cls: string }> = {
  2: { texto: "La mejor decisión", cls: "bg-ac-bien-f text-ac-bien-t" },
  1: { texto: "Aceptable, pero había una mejor", cls: "bg-ac-casi-f text-ac-casi-t" },
  0: { texto: "No era lo apropiado", cls: "bg-ac-mal-f text-ac-mal-t" },
};

export function Escenario({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"escenario">>) {
  const quieto = useReducedMotion();
  return (
    <div data-testid="pieza-escenario">
      {vista.paso === 0 && <p className="mb-3 text-[15px] leading-[22px] text-ac-texto-2">{vista.situacion}</p>}
      <motion.div key={vista.escena.id} initial={quieto ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="fj-relato mb-4">
        <p>{vista.escena.narra}</p>
      </motion.div>
      <p className="ac-pregunta mb-3.5">{vista.escena.pregunta}</p>
      {correccion && (
        <p className={`mb-3.5 inline-block rounded-full px-3.5 py-1.5 text-[14px] leading-[18px] font-bold ${VALOR[correccion.valor as 0 | 1 | 2].cls}`} data-fijo>
          {VALOR[correccion.valor as 0 | 1 | 2].texto}
        </p>
      )}
      <Opciones
        opciones={vista.escena.opciones}
        correcta={correccion ? correccion.mejor : null}
        explicas={correccion ? correccion.explicas : null}
        bloqueado={bloqueado}
        alElegir={(k) => alCambiar({ pieza: "escenario", opcion: k })}
      />
    </div>
  );
}

// ---------------------------------------------------------------- caso de estudio

export function Caso({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"caso">>) {
  const [abierto, setAbierto] = useState(vista.paso === 0);
  useEffect(() => setAbierto(vista.paso === 0), [vista.paso]);
  const actual = vista.actual;
  return (
    <div data-testid="pieza-caso">
      <details open={abierto} onToggle={(e) => setAbierto((e.target as HTMLDetailsElement).open)} className="fj-relato mb-4">
        <summary className="cursor-pointer ac-h-tarjeta">{vista.titulo}</summary>
        <div className="mt-2.5 space-y-2.5">
          {vista.relato.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </details>
      <Avance paso={vista.paso} pasos={vista.pasos}>{`Paso ${vista.paso + 1} de ${vista.pasos}`}</Avance>
      {actual.tipo === "situacion" ? (
        <>
          <p className="ac-pregunta mb-3.5">{actual.pregunta}</p>
          <Opciones
            opciones={actual.opciones}
            correcta={correccion?.correcta ?? null}
            explicas={correccion?.explicas ?? null}
            bloqueado={bloqueado}
            alElegir={(k) => alCambiar({ pieza: "caso", opcion: k } as RespuestaPractica)}
          />
        </>
      ) : (
        <Escribir
          pregunta={actual.pregunta}
          min={actual.min}
          max={actual.max}
          correccion={correccion && correccion.nota != null ? { nota: correccion.nota, ideas: correccion.ideas ?? [], modelo: correccion.modelo ?? "" } : null}
          bloqueado={bloqueado}
          alCambiar={(t) => alCambiar(t == null ? null : ({ pieza: "caso", texto: t } as RespuestaPractica))}
        />
      )}
    </div>
  );
}
