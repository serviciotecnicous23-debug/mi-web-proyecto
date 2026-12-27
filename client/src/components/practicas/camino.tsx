// El camino de estrellas de una materia (7-dic; rediseñado el 24-dic por pedido de Luis: «ese sistema devuélvelo y
// mejóralo en cuanto a diseño»). Una tarjeta con el color de su nivel: la cabecera con su paisaje y quién la enseña, lo que
// lleva (estrellas, nota de prácticas y práctica final), y el sendero con una parada por lección: el botón con su número,
// su mejor nota en el anillo, sus tres estrellas, cuántos puntos faltan para otra y qué se hace ahí. Al fondo, siempre a la
// vista aunque esté cerrada, la práctica final. Después, la clasificación de la materia. Sale en «Practicar» (la materia
// que se elija: camino-materias.tsx) y en la página de la materia. (8-dic) Lo que subió desde la última visita se nota:
// los anillos y los números suben desde lo que vio y sale "+13" en la parada. Los estilos, en camino.css.
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { animate, motion, useReducedMotion } from "motion/react";
import { ArrowDown, BookOpen, Check, ChevronDown, Crown, Flame, Info, Lock, RotateCcw, Star, Trophy, User } from "lucide-react";
import { PRACTICAS, notaParaOtraEstrella, type CaminoMateria } from "@shared/practicas";
import { nombreLogro } from "@shared/academia-logros";
import { useCamino } from "./api";
import { ChipNivel } from "./resultado";
import { noLlego } from "@/components/academia/api";
import { LlamaViva } from "./escena";
import { FotoPersonaje, TituloPersonaje, VerPersonaje } from "@/components/academia/personaje2d";
import { MedallaLogro } from "@/components/academia/logros";
import { FotoActor, useCompanero } from "@/components/academia/actor";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import type { IdAnimal } from "@/components/academia/actor/elenco";
import "./camino.css";

type Parada = CaminoMateria["paradas"][number];
type MateriaCamino = CaminoMateria["materia"];

/** Alto de cada parada del sendero y dónde queda el centro de su botón y el de la llama de la práctica final (en píxeles:
 *  el dibujo del camino se arma con ellos; los tamaños, en camino.css). */
const ALTO = 134;
const CENTRO = ALTO / 2 - 7;
const CENTRO_FINAL = 56;

/** El ancho de una caja, al día (el sendero se dibuja en píxeles para que la línea no se deforme). Con una ref de
 *  función: la caja aparece cuando llegan los datos, no al montar. */
function useAncho(): [(el: HTMLElement | null) => void, number] {
  const [ancho, setAncho] = useState(0);
  const vigia = useRef<ResizeObserver | null>(null);
  const ref = useCallback((el: HTMLElement | null) => {
    vigia.current?.disconnect();
    vigia.current = null;
    if (!el) return;
    setAncho(el.clientWidth);
    vigia.current = new ResizeObserver(([e]) => setAncho(Math.round(e.contentRect.width)));
    vigia.current.observe(el);
  }, []);
  useEffect(() => () => vigia.current?.disconnect(), []);
  return [ref, ancho];
}

/** Un número que sube contando hasta su valor (como la nota al terminar una práctica). */
function Numero({ valor, desde = 0 }: { valor: number; desde?: number }) {
  const quieto = useReducedMotion();
  const [v, setV] = useState(quieto ? valor : desde);
  useEffect(() => {
    if (quieto) {
      setV(valor);
      return;
    }
    const ctl = animate(desde, valor, { duration: desde ? 1.6 : 1.1, delay: desde ? 0.5 : 0, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => ctl.stop();
  }, [valor, desde, quieto]);
  return <>{v}</>;
}

/** Una estrella: dorada si la ganó, apagada si todavía no. */
export function Estrella({ llena, tam = 18 }: { llena: boolean; tam?: number }) {
  const forma = "M12 2.6l2.75 5.75 6.3.85-4.6 4.4 1.15 6.25L12 16.8l-5.6 3.05 1.15-6.25-4.6-4.4 6.3-.85z";
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" strokeLinejoin="round" className="overflow-visible" aria-hidden>
      <path d={forma} fill="none" stroke="var(--ac-sup)" strokeWidth={6} />
      <path
        d={forma}
        style={llena ? { fill: "#fbbd2c", stroke: "#b36f0c" } : { fill: "color-mix(in oklab, var(--ac-borde) 62%, var(--ac-sup))", stroke: "color-mix(in oklab, var(--ac-borde-f) 70%, var(--ac-sup))" }}
        strokeWidth={1.7}
      />
      {llena && <path d="M12 4.9l1.75 3.7 1 .5-2.75 1.2-4.6-.3 2.9-.9z" fill="#fff6c9" opacity={0.85} />}
    </svg>
  );
}

/** Las tres estrellas, en arco (debajo del botón de cada parada) o en fila; las que ganó desde la última visita (de
 *  `antes` en adelante) llegan después, más grandes y con brillo. */
function Estrellas({ n, arco = false, tam = 20, retraso = 0, antes }: { n: number; arco?: boolean; tam?: number; retraso?: number; antes?: number }) {
  const quieto = useReducedMotion();
  const nueva = (k: number) => antes != null && k >= antes && k < n;
  return (
    <span className={arco ? "ce-arco" : "inline-flex items-center"} role="img" aria-label={`${n} de 3 estrellas`}>
      {[0, 1, 2].map((k) => (
        <span key={k}>
          <motion.span
            className="flex"
            initial={quieto || k >= n ? false : nueva(k) ? { scale: 0, rotate: -120 } : { scale: 0, rotate: -40 }}
            whileInView={nueva(k) ? { scale: [0, 1.8, 1], rotate: 0 } : { scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={nueva(k) ? { duration: 0.7, delay: retraso + 1.2 + k * 0.25 } : { type: "spring", stiffness: 420, damping: 14, delay: retraso + k * 0.12 }}
          >
            <Estrella llena={k < n} tam={tam} />
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Un anillo que se llena hasta la nota, con la marca del 80 (lo que pide dominarla). */
function Anillo({ valor, lado, grosor, tono, pista = true, retraso = 0, desde }: { valor: number | null; lado: number; grosor: number; tono: string; pista?: boolean; retraso?: number; desde?: number | null }) {
  const quieto = useReducedMotion();
  const r = (lado - grosor) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, valor ?? 0)) / 100;
  const marca = (PRACTICAS.domina / 100) * 2 * Math.PI - Math.PI / 2;
  return (
    <svg width={lado} height={lado} viewBox={`0 0 ${lado} ${lado}`} className="absolute inset-0 -rotate-90" aria-hidden>
      <circle cx={lado / 2} cy={lado / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={grosor} />
      {valor != null && (
        <motion.circle
          cx={lado / 2}
          cy={lado / 2}
          r={r}
          fill="none"
          strokeWidth={grosor}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={quieto ? false : { strokeDashoffset: c * (1 - Math.max(0, Math.min(100, desde ?? 0)) / 100) }}
          whileInView={{ strokeDashoffset: c * (1 - v) }}
          viewport={{ once: true }}
          transition={{ duration: desde ? 1.6 : 1.1, ease: [0.16, 1, 0.3, 1], delay: retraso + (desde ? 0.5 : 0) }}
          style={quieto ? { stroke: tono, strokeDashoffset: c * (1 - v) } : { stroke: tono }}
        />
      )}
      {pista && (
        <circle
          cx={lado / 2 + r * Math.cos(marca + Math.PI / 2)}
          cy={lado / 2 + r * Math.sin(marca + Math.PI / 2)}
          r={grosor / 2.4}
          className="fill-background stroke-foreground/40"
          strokeWidth={1.2}
        />
      )}
    </svg>
  );
}

/** El color de una parada según su mejor nota (18-dic): el del nivel de la materia (--camino, que pone la sección) y la
 *  perfecta en oro, como los premios. */
function tonoDe(mejor: number | null): string {
  return mejor != null && mejor >= 100 ? "var(--ac-oro)" : "var(--camino)";
}

/**
 * (8-dic) Lo que el alumno vio la última vez en el camino de una materia, para que se note lo que subió: la mejor de cada
 * lección (por su id), la de la final ("mision") y su nota de prácticas ("nota"). Se guarda en el navegador.
 */
type Visto = Record<string, number>;
const claveVisto = (id: string) => `avivando:camino:${id}`;
function estrellasDeNota(n: number | null): number {
  return n == null ? 0 : n >= 100 ? 3 : n >= PRACTICAS.domina ? 2 : 1;
}

/** Lee lo que vio la última vez (una sola vez por materia, también con el doble efecto del modo estricto) y guarda lo de
 *  ahora para la próxima. Hasta leerlo el camino no se dibuja: así los anillos arrancan desde lo que vio. */
function useVisto(c: CaminoMateria | undefined): { listo: boolean; visto: Visto | null } {
  const leidos = useRef(new Map<string, Visto | null>());
  const [, setVuelta] = useState(0);
  const id = c?.materia.id;
  useEffect(() => {
    if (!c || !id) return;
    if (!leidos.current.has(id)) {
      let v: unknown = null;
      try {
        v = JSON.parse(localStorage.getItem(claveVisto(id)) ?? "null");
      } catch {
        v = null;
      }
      leidos.current.set(id, v && typeof v === "object" ? (v as Visto) : null);
      setVuelta((x) => x + 1);
    }
    const ahora: Visto = {};
    for (const p of c.paradas) if (p.mejor != null) ahora[p.leccion.id] = p.mejor;
    if (c.mision.mejor != null) ahora.mision = c.mision.mejor;
    if (c.componente != null) ahora.nota = c.componente;
    try {
      localStorage.setItem(claveVisto(id), JSON.stringify(ahora));
    } catch {
      /* sin almacenamiento: no se nota lo que subió, nada más */
    }
  }, [c, id]);
  return { listo: !!id && leidos.current.has(id), visto: id ? (leidos.current.get(id) ?? null) : null };
}

/** Lo que subió una nota desde la última visita: "+13" (o "Nueva" si es la primera vez que la hace). */
function Subio({ antes, ahora, className = "" }: { antes: number | null | undefined; ahora: number | null; className?: string }) {
  const quieto = useReducedMotion();
  if (antes === undefined || ahora == null || (antes != null && ahora <= antes)) return null;
  return (
    <motion.span
      className={`pointer-events-none absolute z-10 rounded-full bg-ac-bien-b text-white text-[11px] font-black px-1.5 py-0.5 shadow-md whitespace-nowrap ${className}`}
      initial={quieto ? false : { scale: 0, y: 6 }}
      whileInView={{ scale: [0, 1.25, 1], y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 1.1 }}
      data-testid="subio"
    >
      {antes == null ? "Nueva" : `+${ahora - antes}`}
    </motion.span>
  );
}

/** Cómo va una parada: cerrada, sin hacer, con su primera estrella, dominada (80) o perfecta (100). */
type Estado = "cerrada" | "nueva" | "empezada" | "dominada" | "perfecta";
function comoVa(p: Parada): Estado {
  if (!p.existe || !p.abierta) return "cerrada";
  if (p.mejor == null) return "nueva";
  return p.mejor >= 100 ? "perfecta" : p.mejor >= PRACTICAS.domina ? "dominada" : "empezada";
}

function Medallon({ p, estado, actual, retraso, antes, companero }: { p: Parada; estado: Estado; actual: boolean; retraso: number; antes?: number | null; companero?: IdAnimal }) {
  const quieto = useReducedMotion();
  return (
    <motion.span
      className="ce-med"
      data-estado={estado}
      data-actual={actual ? "si" : "no"}
      initial={quieto ? false : { scale: 0.6, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 260, damping: 16, delay: retraso }}
    >
      {actual && !quieto && (
        <motion.span
          className="absolute inset-1.5 rounded-full bg-ac-fuego/40"
          animate={{ scale: [1, 1.32, 1], opacity: [0.7, 0, 0.7] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
          aria-hidden
        />
      )}
      {estado !== "cerrada" && !actual && <Anillo valor={p.mejor} lado={88} grosor={6} tono={tonoDe(p.mejor)} retraso={retraso + 0.2} desde={antes} />}
      <Subio antes={antes} ahora={p.mejor} className="-top-1 -right-2" />
      {/* (18-dic) tu compañero de estudio te espera en la lección que te toca */}
      {actual && companero && (
        <motion.span
          className="absolute -top-3 -left-5 z-20 flex rounded-full ring-2 ring-ac-sup shadow-md"
          initial={quieto ? false : { scale: 0, rotate: -20 }}
          animate={quieto ? undefined : { scale: 1, rotate: 0, y: [0, -3, 0] }}
          transition={quieto ? undefined : { scale: { type: "spring", stiffness: 320, damping: 14, delay: retraso + 0.4 }, rotate: { delay: retraso + 0.4 }, y: { duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 1.2 } }}
          aria-hidden
          data-testid="camino-companero"
        >
          <FotoActor id={companero} tam={40} pose="feliz" />
        </motion.span>
      )}
      {p.reto != null && p.reto >= PRACTICAS.retoDomina && (
        <span className="absolute top-0 right-0 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ffe9a3,#e5a11a)] text-[#3a1500] shadow ring-2 ring-ac-sup" title="Reto de dominio dominado">
          <Crown className="w-4 h-4" />
        </span>
      )}
      <span className="ce-boton">
        {estado === "cerrada" ? <Lock className="w-6 h-6" aria-hidden /> : p.leccion.n}
        {estado === "perfecta" && !quieto && (
          <motion.span
            className="absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent skew-x-[-20deg]"
            animate={{ left: ["-60%", "160%"] }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }}
            aria-hidden
          />
        )}
      </span>
      <Estrellas n={p.estrellas} arco tam={21} retraso={0.3} antes={antes === undefined ? undefined : estrellasDeNota(antes)} />
    </motion.span>
  );
}

/** Lo que dice cada parada: qué falta para otra estrella o cómo se abre. */
function DicePar({ p, estado }: { p: Parada; estado: Estado }) {
  if (estado === "cerrada") return <span className="ce-estado">{p.existe ? "Se abre al terminarla" : "Práctica en preparación"}</span>;
  if (p.aMedias) return <span className="ce-estado">{`Vas en ${p.aMedias.hechas} de ${p.aMedias.de}`}</span>;
  if (p.mejor == null) return <span className="ce-estado">Gana hasta 3 estrellas</span>;
  const otra = notaParaOtraEstrella(p.mejor);
  return otra == null ? <span className="ce-estado" data-tono="bien">¡Perfecta!</span> : <span className="ce-estado">{`Otra estrella con ${otra}`}</span>;
}

/** El botón de cada parada: hacerla, repetirla, ganar los puntos extra o leer la lección que la abre. */
function Pastilla({ estado, actual, conReto, aMedias }: { estado: Estado; actual: boolean; conReto: boolean; aMedias: boolean }) {
  if (estado === "cerrada") return <span className="ce-pastilla"><BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden /> Leer la lección</span>;
  if (aMedias) return <span className="ce-pastilla" data-tono={actual || estado !== "nueva" ? "fuego" : undefined}>Seguir la práctica</span>;
  if (estado === "nueva") return <span className="ce-pastilla" data-tono={actual ? "fuego" : undefined}>Hacer la práctica</span>;
  if (conReto) return <span className="ce-pastilla"><Crown className="h-3.5 w-3.5 shrink-0" aria-hidden /> Puntos extra</span>;
  return <span className="ce-pastilla"><RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden /> Repetir</span>;
}

function FilaParada({ c, p, i, actual, porLeer, visto, companero }: { c: CaminoMateria; p: Parada; i: number; actual: boolean; porLeer: boolean; visto: Visto | null; companero?: IdAnimal }) {
  // (lo que vio la última vez: undefined si es su primera visita al camino, y entonces no hay "+")
  const antes = visto ? (visto[p.leccion.id] ?? null) : undefined;
  const estado = comoVa(p);
  // (con la materia aprobada, el reto de dominio de cada lección da puntos extra mientras no lo domine)
  const conReto = !!c.reto && c.reto.posible > c.reto.extra && (p.reto ?? 0) < PRACTICAS.retoDomina;
  const href = estado !== "cerrada" ? `/academia/practica/${p.leccion.id}` : porLeer ? `/academia/leccion/${p.leccion.id}` : null;
  const lado = i % 2 === 0 ? "izq" : "der";
  const contenido = (
    <>
      <span className="flex justify-center">
        <Medallon p={p} estado={estado} actual={actual} retraso={Math.min(i * 0.06, 0.4)} antes={antes} companero={companero} />
      </span>
      <span className="ce-texto">
        <span className="ce-num">{`Lección ${p.leccion.n}`}</span>
        {p.mejor != null && <span className="ml-1.5 text-[13px] font-black tabular-nums" aria-label={`Tu mejor nota: ${p.mejor}`}>{p.mejor}</span>}
        <span className="ce-leccion">{p.leccion.titulo}</span>
        <DicePar p={p} estado={estado} />
        {href && <Pastilla estado={estado} actual={actual} conReto={conReto} aMedias={!!p.aMedias} />}
      </span>
    </>
  );
  return (
    <li style={{ height: ALTO }}>
      {href ? (
        <Link href={href} className="ce-parada" data-lado={lado} data-testid={`parada-${p.leccion.n}`}>
          {contenido}
        </Link>
      ) : (
        <div className="ce-parada" data-lado={lado} data-testid={`parada-${p.leccion.n}`}>
          {contenido}
        </div>
      )}
    </li>
  );
}

/**
 * La meta del camino: la práctica final, el repaso de todas. (24-dic, Luis: «no lo veo») Se ve siempre: cerrada, dice
 * cuántas lecciones faltan y cuáles; abierta, su botón; hecha, su nota, sus estrellas y cómo ganar otra.
 */
function PracticaFinal({ c, actual, visto }: { c: CaminoMateria; actual: boolean; visto: Visto | null }) {
  const quieto = useReducedMotion();
  const m = c.mision;
  const antes = visto ? (visto.mision ?? null) : undefined;
  const faltan = c.paradas.filter((p) => !p.leccion.completada).length;
  const otra = m.mejor == null ? null : notaParaOtraEstrella(m.mejor);
  return (
    <li id="practica-final" className="ce-meta scroll-mt-[calc(var(--app-nav-h)+1rem)]" data-cerrada={m.abierta ? "no" : "si"} data-testid={m.abierta ? "mision-abierta" : "mision-cerrada"}>
      <motion.span
        className="ce-llama"
        initial={quieto ? false : { scale: 0.5, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
      >
        {m.abierta && !quieto && (
          <motion.span
            className="absolute inset-2 rotate-45 rounded-[34px] bg-ac-fuego/50 blur-md"
            animate={{ opacity: actual ? [0.5, 1, 0.5] : [0.3, 0.6, 0.3], scale: actual ? [1, 1.14, 1] : 1 }}
            transition={{ duration: 2.4, repeat: Infinity }}
            aria-hidden
          />
        )}
        <i aria-hidden />
        <span className="relative">{m.abierta ? <LlamaViva nivel={Math.max(1, m.estrellas)} className="w-12 h-12" /> : <Lock className="w-9 h-9 text-[#6d5c44]" aria-hidden />}</span>
        <Subio antes={antes} ahora={m.mejor} className="top-0 -right-3" />
      </motion.span>
      <p className="mt-3 text-[12px] font-bold uppercase tracking-widest text-[#ffe9b8]">Práctica final</p>
      <h3 className="font-ac-titulo text-[22px] font-extrabold leading-tight">{m.titulo}</h3>
      <span className="mt-1.5 flex items-center justify-center gap-2">
        <Estrellas n={m.estrellas} tam={26} retraso={0.4} antes={antes === undefined ? undefined : estrellasDeNota(antes)} />
        {m.mejor != null && <b className="text-lg font-black tabular-nums">{m.mejor}</b>}
      </span>
      <p className="mx-auto mt-2 max-w-[300px] text-[14px] leading-snug text-white/90">Es el repaso de todas las prácticas: mezcla las lecciones y empieza por lo que más te cuesta.</p>
      {m.abierta ? (
        <>
          <Link href={`/academia/practicar/mision/${c.materia.id}`} className="ac-btn ac-btn-fuego mt-4 w-full max-w-[290px]" data-testid="mision-hacer">
            {m.mejor == null || m.aMedias ? <Flame className="h-5 w-5 shrink-0" aria-hidden /> : <RotateCcw className="h-4 w-4 shrink-0" aria-hidden />}
            <span>{m.aMedias ? "Seguir la práctica final" : m.mejor == null ? "Hacer la práctica final" : "Repetir la práctica final"}</span>
          </Link>
          {m.aMedias && <p className="mt-2 text-[13px] font-semibold text-white/90">{`Vas en ${m.aMedias.hechas} de ${m.aMedias.de}`}</p>}
          {!m.aMedias && otra != null && <p className="mt-2 text-[13px] font-semibold text-white/90">{`Otra estrella con ${otra}`}</p>}
        </>
      ) : (
        <>
          <p className="mt-3 text-[15px] font-bold" data-testid="mision-falta">
            {!c.completa ? "Se abre cuando todas las lecciones tengan su práctica." : faltan === 1 ? "Te falta 1 lección para abrirla" : `Te faltan ${faltan} lecciones para abrirla`}
          </p>
          <span className="ce-lecciones" aria-hidden>
            {c.paradas.map((p) => (
              <i key={p.leccion.id} data-hecha={p.leccion.completada ? "si" : "no"}>{p.leccion.completada ? <Check className="h-3.5 w-3.5" strokeWidth={3.5} /> : p.leccion.n}</i>
            ))}
          </span>
        </>
      )}
      {(m.obligatoria || m.cuenta) && (
        <span className="mt-4 flex flex-wrap justify-center gap-1.5">
          {m.cuenta && <span className="ce-chip">Cuenta en tu nota</span>}
          {m.obligatoria && <span className="ce-chip">{m.mejor == null ? "Obligatoria para el examen" : "Lista para el examen"}</span>}
        </span>
      )}
    </li>
  );
}

/** El sendero de piedras que une las paradas; encima, en dorado, el tramo ya recorrido (de la primera parada a la última
 *  hecha seguida, y hasta la final si ya la hizo), que se va pintando al verlo. */
function Sendero({ ancho, n, hechas }: { ancho: number; n: number; hechas: number }) {
  const quieto = useReducedMotion();
  const id = `sendero-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  if (!ancho) return null;
  const pts = Array.from({ length: n }, (_, i) => [i % 2 === 0 ? ancho * 0.25 : ancho * 0.75, ALTO * i + CENTRO]);
  pts.push([ancho / 2, ALTO * n + CENTRO_FINAL]);
  // (el trazo se arma con piezas sueltas: no es texto para traducir)
  const trazo = (q: number[][]) => {
    const partes: (string | number)[] = ["M", q[0][0], q[0][1]];
    for (let i = 1; i < q.length; i++) {
      const [x0, y0] = q[i - 1];
      const [x1, y1] = q[i];
      const m = (y1 - y0) / 2;
      partes.push("C", x0, y0 + m, x1, y1 - m, x1, y1);
    }
    return partes.join(" ");
  };
  const d = trazo(pts);
  const hecho = hechas >= 2 ? trazo(pts.slice(0, hechas)) : null;
  const alto = ALTO * n + CENTRO_FINAL;
  const piedras = { fill: "none", strokeWidth: 12, strokeLinecap: "round", strokeDasharray: "0.1 20" } as const;
  return (
    <svg className="absolute inset-x-0 top-0 pointer-events-none overflow-visible" width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} aria-hidden>
      <path d={d} fill="none" strokeWidth={24} strokeLinecap="round" style={{ stroke: "color-mix(in oklab, var(--camino) 13%, var(--ac-sup))" }} />
      <path d={d} {...piedras} style={{ stroke: "color-mix(in oklab, var(--camino) 30%, var(--ac-borde))" }} />
      {hecho && (
        <>
          <mask id={id} maskUnits="userSpaceOnUse" x={0} y={-20} width={ancho} height={alto + 40}>
            <motion.path
              d={hecho}
              fill="none"
              stroke="#fff"
              strokeWidth={26}
              strokeLinecap="round"
              initial={quieto ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 + 0.35 * hechas, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            />
          </mask>
          <g mask={`url(#${id})`}>
            <path d={d} fill="none" strokeWidth={24} strokeLinecap="round" stroke="#fbbd2c" strokeOpacity={0.28} />
            <path d={d} {...piedras} stroke="#eda21a" />
          </g>
        </>
      )}
    </svg>
  );
}

/** Cómo funciona el camino: para qué es cada práctica, la final, las estrellas y la nota. */
function ComoFunciona({ c }: { c: CaminoMateria }) {
  const puntos: string[] = [
    c.aprobada
      ? "Ya aprobaste la materia: practica cuando quieras para no olvidar. Tu nota no baja, y con el reto de dominio de cada lección puedes subirla."
      : "Cada lección tiene su práctica. Hazla al terminar la lección: la puedes repetir cuando quieras y vale tu mejor intento.",
    `Con ${PRACTICAS.domina} o más la dominas: el puntito de cada anillo marca el ${PRACTICAS.domina}. Las estrellas: una al hacerla, dos con ${PRACTICAS.domina} o más y tres con todo bien (100).`,
    c.mision.obligatoria
      ? "La práctica final se abre al terminar las lecciones: mezcla todas, con lo que más te cuesta de cada una. Es obligatoria para el examen final, porque repasar todo mezclado antes del examen es lo que más ayuda a recordarlo."
      : "La práctica final se abre al terminar las lecciones: mezcla todas, con lo que más te cuesta de cada una. Es el mejor repaso antes del examen.",
  ];
  if (c.cuentaEnNota && !c.aprobada)
    puntos.push(
      c.pesoPracticas != null
        ? `Tu nota de prácticas es el promedio de tus mejores notas (las lecciones y la final, que cuenta como una más) y vale el ${c.pesoPracticas} % de la nota de la materia.`
        : "Tu nota de prácticas es el promedio de tus mejores notas (las lecciones y la final, que cuenta como una más).",
    );
  return (
    <details className="group mt-3 rounded-2xl border border-ac-borde bg-ac-sup" data-testid="camino-como-funciona">
      <summary className="flex items-center gap-2 px-4 py-3 cursor-pointer list-none font-bold text-[15px]">
        <Info className="w-4 h-4 text-ac-info-b shrink-0" />
        <span className="flex-1">¿Cómo funciona el camino?</span>
        <ChevronDown className="w-4 h-4 text-ac-texto-2 transition-transform group-open:rotate-180" />
      </summary>
      <ol className="px-4 pb-4 space-y-2.5">
        {puntos.map((t, k) => (
          <li key={k} className="flex gap-2.5 text-sm leading-snug">
            <span className="w-6 h-6 shrink-0 rounded-full bg-ac-pri-suave text-ac-pri-texto text-xs font-black flex items-center justify-center">{k + 1}</span>
            <span className="text-ac-texto-2">{t}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}

/** Dónde está la materia en el plan, para su cabecera. */
const lugarDe = (m: MateriaCamino) => (m.nivel ? `Nivel ${m.nivel} · Materia ${m.orden}` : `Especialidad · ${m.especialidadNombre ?? m.orden}`);

/** La cabecera de la materia elegida: su lugar, su nombre y quién la enseña, sobre las colinas y con su color. */
function Cabecera({ m }: { m: MateriaCamino }) {
  return (
    <div className="ce-cabeza">
      <div className="min-w-0">
        <p className="ce-lugar">{lugarDe(m)}</p>
        <h3 className="ce-titulo">{m.titulo}</h3>
      </div>
      <span className="ce-maestro"><FotoMaestro materia={m} tam={62} /></span>
    </div>
  );
}

/** Lo que lleva en la materia: sus estrellas, su nota de prácticas y cómo va la práctica final (al tocarla, baja a ella). */
function Datos({ c, visto }: { c: CaminoMateria; visto: Visto | null }) {
  const nota = c.componente != null && (c.paradas.some((p) => p.mejor != null) || c.mision.mejor != null) ? c.componente : null;
  const antes = visto ? (visto.nota ?? null) : undefined;
  const leidas = c.paradas.filter((p) => p.leccion.completada).length;
  const bajar = () => document.getElementById("practica-final")?.scrollIntoView({ behavior: "smooth", block: "center" });
  return (
    <div className="ce-datos" data-testid="camino-resumen">
      <div className="ce-dato">
        <b><Estrella llena={c.estrellas > 0} tam={22} /> <Numero valor={c.estrellas} /></b>
        <span>{`de ${c.posibles} estrellas`}</span>
      </div>
      <div className="ce-dato">
        {c.reto ? (
          <>
            <b><Numero valor={c.reto.nota} /></b>
            <span>tu nota de la materia</span>
          </>
        ) : nota != null ? (
          <>
            <b className="relative">
              <Numero valor={nota} desde={antes != null && antes < nota ? antes : 0} />
              {antes != null && <Subio antes={antes} ahora={nota} className="-top-1 left-full" />}
            </b>
            <span>{c.pesoPracticas != null && !c.aprobada ? `en prácticas: el ${c.pesoPracticas} % de tu nota` : "en prácticas"}</span>
          </>
        ) : (
          <>
            <b aria-hidden>–</b>
            <span>{c.cuentaEnNota && !c.aprobada ? "tu nota sale con la primera" : "son un repaso: no cambian tu nota"}</span>
          </>
        )}
      </div>
      <button type="button" className="ce-dato" onClick={bajar} data-testid="camino-ir-final">
        <b>
          {c.mision.mejor != null ? <Numero valor={c.mision.mejor} /> : c.mision.abierta ? <Flame className="h-6 w-6 text-ac-fuego" fill="currentColor" aria-hidden /> : <><Lock className="h-4 w-4 text-ac-texto-2" aria-hidden /> <span className="sr-only">Cerrada: </span>{`${leidas}/${c.paradas.length}`}</>}
        </b>
        <span>{c.mision.mejor != null ? "práctica final" : c.mision.abierta ? "práctica final: ¡ya se abrió!" : "lecciones para la práctica final"}</span>
      </button>
    </div>
  );
}

/** Con la materia aprobada: cuántos puntos extra puede ganar todavía y cómo. */
function PuntosExtra({ c }: { c: CaminoMateria }) {
  if (!c.reto) return null;
  const quedan = Math.max(0, c.reto.posible - c.reto.extra);
  return (
    <div className="ce-extra" data-testid="camino-reto">
      <Crown aria-hidden />
      <div className="min-w-0 text-sm leading-snug">
        <p className="text-[15px] font-bold">{quedan === 0 ? "Tu nota ya es 100." : quedan === 1 ? "Puedes ganar 1 punto extra" : `Puedes ganar hasta ${quedan} puntos extra`}</p>
        <p className="mt-0.5 text-ac-texto-2">
          {quedan === 0
            ? "Repite las prácticas cuando quieras para no olvidar."
            : `Entra a cada práctica y haz su reto de dominio: con ${PRACTICAS.retoDomina} o más, sin pistas, sube tu nota de la materia. Dominaste ${c.reto.dominadas} de ${c.reto.lecciones}.`}
        </p>
      </div>
    </div>
  );
}

const MEDALLA = ["from-[#ffe48a] to-[#e5a11a] text-[#3a1500]", "from-[#eef0f5] to-[#aab1c2] text-[#2a2f3d]", "from-[#f0b37c] to-[#b56a31] text-[#3a1500]"];

/**
 * (8-dic) La clasificación de la materia: todos los que la estudian, por la suma de sus mejores notas (Luis no quiere
 * "los mejores": que nadie se sienta fuera). Se ven los 10 primeros y el alumno con los que tiene cerca; "Ver a todos"
 * abre la lista entera.
 */
function Clasificacion({ r, corta = false }: { r: NonNullable<CaminoMateria["clasificacion"]>; /** Los tres primeros y él; los demás, al pedirlos. */ corta?: boolean }) {
  const quieto = useReducedMotion();
  const [todos, setTodos] = useState(false);
  // (9-dic) al tocar a alguien se ve su personaje 3D grande, con lo que lleva puesto y su vitrina
  const [viendo, setViendo] = useState<number | null>(null);
  const visto = viendo !== null ? r.filas[viendo] : null;
  const k = r.filas.findIndex((x) => x.yo);
  const [de, cerca] = corta ? [3, 0] : [10, 1];
  const ver = r.filas.map((x, i) => ({ x, i })).filter(({ i }) => todos || i < de || (k >= de && Math.abs(i - k) <= cerca));
  return (
    <div className="mt-6 rounded-3xl border border-ac-borde bg-ac-sup p-4" data-testid="camino-clasificacion">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold flex items-center gap-2">
            <Trophy className="w-5 h-5 text-ac-oro shrink-0" /> Clasificación de la materia
          </p>
          <p className="text-xs text-ac-texto-2 mt-0.5">Todos los que estudian esta materia, por la suma de sus mejores notas en cada práctica.</p>
        </div>
        {r.puesto != null && (
          <span className="shrink-0 rounded-2xl bg-ac-oro/15 px-3 py-1.5 text-center" data-testid="clasificacion-lugar">
            <span className="block text-[10px] font-bold uppercase tracking-wide text-ac-casi-t ">Tu lugar</span>
            <span className="block text-base font-black tabular-nums leading-tight">{`${r.puesto} de ${r.total}`}</span>
          </span>
        )}
      </div>
      <ol className="mt-3 space-y-1">
        {ver.map(({ x, i }, j) => (
          <motion.li
            key={i}
            initial={quieto ? false : { opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: Math.min(j, 10) * 0.05 }}
            className={`${j > 0 && ver[j - 1].i !== i - 1 ? "mt-3 pt-3 border-t border-dashed border-ac-borde" : ""}`}
          >
            <button
              type="button"
              onClick={() => setViendo(i)}
              disabled={x.oculto && !x.yo}
              aria-label={x.oculto && !x.yo ? undefined : `Ver el personaje de ${x.yo ? "ti" : x.nombre}`}
              className={`w-full text-left flex items-center gap-2 min-[400px]:gap-3 rounded-2xl px-1.5 min-[400px]:px-2.5 py-2 enabled:hover:bg-ac-sup-2/60 transition ${x.yo ? "bg-ac-pri-suave/60 ring-1 ring-ac-pri/40" : ""}`}
              data-testid="clasificacion-fila"
            >
              <span
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-black tabular-nums ${
                  x.puesto <= 3 && x.puntos > 0 ? `bg-gradient-to-br ${MEDALLA[x.puesto - 1]} shadow` : "bg-ac-sup-2 text-ac-texto-2"
                }`}
              >
                {x.puesto}
              </span>
              {x.oculto && !x.yo ? (
                <span className="w-9 h-9 shrink-0 rounded-full bg-ac-sup-2 flex items-center justify-center" aria-hidden>
                  <User className="w-4 h-4 text-ac-texto-2" />
                </span>
              ) : (
                <FotoPersonaje aspecto={x.aspecto} nombre={x.nombre} tam={36} />
              )}
              <span className="flex-1 min-w-0">
                {/* (27-dic) el nombre se lee entero: en el teléfono las estrellas van debajo de los puntos y le dejan ese ancho */}
                <span className={`line-clamp-3 leading-tight wrap-anywhere max-[340px]:text-sm ${x.oculto ? "italic text-ac-texto-2" : "font-semibold"}`}>
                  {x.yo ? "Tú" : x.oculto ? "Estudiante de la academia" : x.nombre}
                </span>
                {(!x.oculto || x.yo) && <TituloPersonaje aspecto={x.aspecto} className="text-[10px]" />}
              </span>
              <span className="flex shrink-0 flex-col-reverse items-end sm:flex-row sm:items-center sm:gap-3">
                {x.estrellas > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-ac-casi-t tabular-nums">
                    <Star className="w-3.5 h-3.5" fill="currentColor" />
                    {x.estrellas}
                  </span>
                )}
                <span className={`text-right font-black tabular-nums leading-tight sm:w-12 ${x.puntos ? "" : "text-ac-texto-2/60"}`}>{x.puntos}</span>
              </span>
            </button>
          </motion.li>
        ))}
      </ol>
      {r.filas.length > ver.length && (
        <button type="button" onClick={() => setTodos(true)} className="mt-3 w-full h-10 rounded-2xl border border-ac-borde text-sm font-bold" data-testid="clasificacion-todos">
          {`Ver a todos (${r.total})`}
        </button>
      )}
      <p className="mt-3 text-xs text-ac-texto-2">
        Quien prefiere no mostrar su nombre en el{" "}
        <Link href="/academia/cuadro-de-honor" className="underline font-semibold">
          cuadro de honor
        </Link>{" "}
        aparece como «Estudiante de la academia».
      </p>
      <Link href="/academia/cuadro-de-honor?tab=practicas" className="mt-2 inline-flex items-center gap-1 py-2 -my-1 text-sm font-semibold text-ac-pri-texto hover:underline" data-testid="clasificacion-todas">
        <Trophy className="w-4 h-4" /> Ver la clasificación de todas las prácticas
      </Link>
      {visto && (
        <VerPersonaje
          aspecto={visto.aspecto}
          nombre={visto.yo ? "Tu personaje" : visto.nombre}
          propio={visto.yo}
          detalle={`Puesto ${visto.puesto} de ${r.total} · ${visto.puntos} puntos`}
          alCerrar={() => setViendo(null)}
          pie={
            <>
              {(visto.vitrina?.length ?? 0) > 0 && (
                <>
                  <p className="mt-3 text-xs font-bold uppercase tracking-wide text-ac-texto-2">{visto.yo ? "Tu vitrina" : "Su vitrina"}</p>
                  <div className="mt-1.5 flex gap-2">
                    {visto.vitrina!.map((v) => (
                      <span key={v.id} className="flex w-20 flex-col items-center text-center">
                        <MedallaLogro id={v.id} rango={v.rango} tam={42} />
                        <span className="mt-1 text-[10px] font-bold leading-tight line-clamp-2">{nombreLogro(v.id, v.rango)}</span>
                      </span>
                    ))}
                  </div>
                </>
              )}
              {(visto.logros ?? 0) > 0 && <p className="mt-2 text-sm text-ac-texto-2">{visto.logros === 1 ? "1 logro ganado" : `${visto.logros} logros ganados`}</p>}
            </>
          }
        />
      )}
    </div>
  );
}

/** Mientras llega el camino de la materia elegida: su cabecera ya puesta y el lugar de las paradas, para que nada salte. */
function Esperando({ m }: { m: MateriaCamino }) {
  return (
    <div className="ce-tarjeta" data-testid="camino-esperando" aria-busy="true">
      <Cabecera m={m} />
      <div className="ce-datos" style={{ minHeight: 78 }} aria-hidden />
      <div className="flex flex-col gap-14 px-10 py-8" style={{ minHeight: 900 }} aria-hidden>
        {[0, 1, 2, 3, 4].map((k) => (
          <span key={k} className={`h-16 w-16 animate-pulse rounded-full bg-ac-sup-2 ${k % 2 ? "ml-auto" : ""}`} />
        ))}
      </div>
    </div>
  );
}

/**
 * El camino de una materia. En la página de la materia va con su título (`titulo`) y «¿Cómo funciona?», y sin repetir su
 * portada; en «Practicar» (`previa`: la
 * materia elegida, para poner su cabecera mientras carga) va debajo de las materias para elegir, que ya lo presentan.
 */
export function CaminoPracticas({ materiaId, previa, titulo, siPractico = false }: {
  materiaId: string; previa?: MateriaCamino; titulo?: ReactNode; /** Solo si ya hizo alguna (la materia en la que todavía no se inscribe). */ siPractico?: boolean;
}) {
  const q = useCamino(materiaId);
  const companero = useCompanero();
  const [caja, ancho] = useAncho();
  const c = q.data;
  const { listo, visto } = useVisto(c);
  const nivel = (c?.materia ?? previa)?.nivel ?? undefined;
  // (27-dic) solo si no llegó: con el camino ya en pantalla, un fallo al ponerse al día no lo quita. En la materia se callaba,
  // y con él la práctica final
  if (!c && !q.isLoading && (previa || (!siPractico && noLlego(q)))) {
    return (
      <div className="ce-tarjeta p-6 text-center">
        <p className="font-bold">No se pudo cargar el camino de esta materia</p>
        <button type="button" onClick={() => void q.refetch()} className="ac-btn-sec mt-3">Volver a intentar</button>
      </div>
    );
  }
  if (!c || !listo) return previa ? <div className="ce" data-nivel={nivel}><Esperando m={previa} /></div> : null;
  if (!c.paradas.some((p) => p.existe) || (siPractico && !c.paradas.some((p) => p.mejor != null))) return null;
  const n = c.paradas.length;
  // por dónde va: la primera práctica abierta sin hacer; si están todas, la final
  const k = c.paradas.findIndex((p) => p.existe && p.abierta && p.mejor == null);
  const finalActual = k < 0 && c.mision.abierta && c.mision.mejor == null;
  // (24-dic) la lección que le toca leer: su parada lleva a ella, porque al terminarla se abre su práctica
  const leer = c.inscrito ? c.paradas.findIndex((p) => !p.leccion.completada) : -1;
  // lo recorrido: de la primera parada a la última hecha seguida (y la final, si ya está todo)
  let hechas = 0;
  while (hechas < n && c.paradas[hechas].mejor != null) hechas++;
  if (hechas === n && c.mision.mejor != null) hechas++;
  return (
    // (18-dic) el color del camino es el del nivel de la materia (las especialidades, el violeta de la academia)
    <section id="camino-practicas" className="ce scroll-mt-[calc(var(--app-nav-h)+1rem)]" data-nivel={nivel} data-testid="camino-practicas" aria-label={previa ? `Camino de ${c.materia.titulo}` : undefined}>
      {titulo}
      <div className="ce-tarjeta">
        {previa && <Cabecera m={c.materia} />}
        <Datos c={c} visto={visto} />
        <PuntosExtra c={c} />
        <div className="ce-camino">
          <ol ref={caja} className="relative">
            <Sendero ancho={ancho} n={n} hechas={hechas} />
            {c.paradas.map((p, i) => (
              <FilaParada key={p.leccion.id} c={c} p={p} i={i} actual={i === k} porLeer={i === leer} visto={visto} companero={companero} />
            ))}
            <PracticaFinal c={c} actual={finalActual} visto={visto} />
          </ol>
        </div>
      </div>
      {c.puntosAcademia != null && (
        <div className="mt-3">
          <ChipNivel puntos={c.puntosAcademia} />
        </div>
      )}
      {!previa && <ComoFunciona c={c} />}
      {c.clasificacion && c.clasificacion.filas.length > 0 && <Clasificacion r={c.clasificacion} corta={!previa} />}
    </section>
  );
}

/** En la página de la materia, arriba: cuántas estrellas lleva y el atajo a su camino, que queda más abajo. */
export function AccesoCamino({ materiaId }: { materiaId: string }) {
  const c = useCamino(materiaId).data;
  if (!c || !c.inscrito || !c.paradas.some((p) => p.existe)) return null;
  return (
    <button
      type="button"
      onClick={() => document.getElementById("camino-practicas")?.scrollIntoView({ behavior: "smooth", block: "start" })}
      className="sa-boton"
      data-tono="vidrio"
      data-testid="materia-ir-camino"
    >
      <Star className="fill-[#ffcf52] stroke-[#ffcf52]" aria-hidden />
      <span className="tabular-nums">{`${c.estrellas} de ${c.posibles} estrellas`}</span> · <span>Ver mi camino</span>
      <ArrowDown aria-hidden />
    </button>
  );
}

/** Las estrellas de la práctica de una lección, en su renglón de la página de la materia. */
export function EstrellasDeLeccion({ materiaId, leccionId }: { materiaId: string; leccionId: string }) {
  const c = useCamino(materiaId).data;
  const p = c?.inscrito ? c.paradas.find((x) => x.leccion.id === leccionId) : undefined;
  if (!p?.existe || !p.abierta || p.mejor == null) return null;
  return (
    <span className="mt-1 inline-flex items-center" data-testid={`leccion-estrellas-${leccionId}`}>
      <Estrellas n={p.estrellas} tam={16} />
    </span>
  );
}
