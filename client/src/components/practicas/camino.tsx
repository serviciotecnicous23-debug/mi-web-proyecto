// El camino de prácticas de una materia (7-dic, rediseñado): arriba, cómo vas (tu nota de prácticas, tus estrellas y tu
// nivel de fuego) y cómo funciona; después, un sendero con una parada por lección (su mejor nota en un anillo, sus
// estrellas y si ya la dominó) y la práctica final al fondo; al final, la clasificación de la materia. (8-dic) Lo que
// subió desde la última visita se nota: los anillos y los números suben desde lo que vio y sale "+13" en la parada.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { animate, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Crown, Info, Lock, Star, Trophy, User } from "lucide-react";
import { PRACTICAS, type CaminoMateria } from "@shared/practicas";
import { nombreLogro } from "@shared/academia-logros";
import { useCamino } from "./api";
import { ChipNivel } from "./resultado";
import { LlamaViva } from "./escena";
import { FotoPersonaje, TituloPersonaje, VerPersonaje } from "@/components/academia/personaje2d";
import { MedallaLogro } from "@/components/academia/logros";

type Parada = CaminoMateria["paradas"][number];

/** Alto de cada parada del sendero y de la práctica final (en píxeles: el dibujo del camino se arma con ellos). */
const ALTO = 124;
const ALTO_FINAL = 200;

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

/** Las estrellas; las que ganó desde la última visita (de `antes` en adelante) llegan después, más grandes y con brillo. */
function Estrellas({ n, chica = false, retraso = 0, antes }: { n: number; chica?: boolean; retraso?: number; antes?: number }) {
  const quieto = useReducedMotion();
  const nueva = (k: number) => antes != null && k >= antes && k < n;
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n} de 3 estrellas`}>
      {[0, 1, 2].map((k) => (
        <motion.span
          key={k}
          initial={quieto || k >= n ? false : nueva(k) ? { scale: 0, rotate: -120 } : { scale: 0, rotate: -40 }}
          whileInView={nueva(k) ? { scale: [0, 1.8, 1], rotate: 0 } : { scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={nueva(k) ? { duration: 0.7, delay: retraso + 1.2 + k * 0.25 } : { type: "spring", stiffness: 420, damping: 14, delay: retraso + k * 0.12 }}
          className={nueva(k) ? "relative rounded-full shadow-[0_0_10px_3px_rgba(250,204,21,0.55)]" : undefined}
        >
          <Star className={`${chica ? "w-3.5 h-3.5" : "w-4 h-4"} ${k < n ? "text-amber-500 drop-shadow-[0_1px_2px_rgba(245,158,11,0.5)]" : "text-muted-foreground/25"}`} fill={k < n ? "currentColor" : "none"} />
        </motion.span>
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
          stroke={tono}
          strokeWidth={grosor}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={quieto ? false : { strokeDashoffset: c * (1 - Math.max(0, Math.min(100, desde ?? 0)) / 100) }}
          whileInView={{ strokeDashoffset: c * (1 - v) }}
          viewport={{ once: true }}
          transition={{ duration: desde ? 1.6 : 1.1, ease: [0.16, 1, 0.3, 1], delay: retraso + (desde ? 0.5 : 0) }}
          style={quieto ? { strokeDashoffset: c * (1 - v) } : undefined}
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

/** El color de una parada según su mejor nota. */
function tonoDe(mejor: number | null): string {
  if (mejor == null) return "#f59e0b";
  if (mejor >= 100) return "#eab308";
  if (mejor >= PRACTICAS.domina) return "#f97316";
  return "#f59e0b";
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
      className={`pointer-events-none absolute z-10 rounded-full bg-emerald-500 text-white text-[11px] font-black px-1.5 py-0.5 shadow-md whitespace-nowrap ${className}`}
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

function Medallon({ p, actual, retraso, antes }: { p: Parada; actual: boolean; retraso: number; antes?: number | null }) {
  const quieto = useReducedMotion();
  const abierta = p.existe && p.abierta;
  const fondo = !abierta
    ? "bg-muted text-muted-foreground"
    : p.mejor == null
      ? "bg-card text-amber-700 dark:text-amber-300 border-2 border-dashed border-amber-400"
      : p.mejor >= 100
        ? "bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-500 text-white"
        : p.mejor >= PRACTICAS.domina
          ? "bg-gradient-to-br from-amber-400 to-orange-600 text-white"
          : "bg-gradient-to-br from-amber-100 to-amber-300 text-amber-900 dark:from-amber-900/70 dark:to-amber-700/70 dark:text-amber-50";
  return (
    <motion.span
      className="relative w-[76px] h-[76px] flex items-center justify-center shrink-0"
      initial={quieto ? false : { scale: 0.6, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 260, damping: 16, delay: retraso }}
    >
      {actual && !quieto && (
        <motion.span
          className="absolute inset-0 rounded-full bg-amber-400/35"
          animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
          aria-hidden
        />
      )}
      {abierta && <Anillo valor={p.mejor} lado={76} grosor={6} tono={tonoDe(p.mejor)} retraso={retraso + 0.2} desde={antes} />}
      <Subio antes={antes} ahora={p.mejor} className="-top-1 -right-2" />
      {p.reto != null && p.reto >= PRACTICAS.retoDomina && (
        <span className="absolute -bottom-0.5 -right-0.5 z-10 w-6 h-6 rounded-full bg-gradient-to-br from-yellow-300 to-amber-600 text-white flex items-center justify-center shadow ring-2 ring-background" title="Reto de dominio dominado">
          <Crown className="w-3.5 h-3.5" />
        </span>
      )}
      <span className={`relative w-[58px] h-[58px] rounded-full flex items-center justify-center text-[22px] font-black shadow-lg overflow-hidden ${fondo}`}>
        {abierta ? p.leccion.n : <Lock className="w-6 h-6" />}
        {p.mejor != null && p.mejor >= 100 && !quieto && (
          <motion.span
            className="absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent skew-x-[-20deg]"
            animate={{ left: ["-60%", "160%"] }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }}
            aria-hidden
          />
        )}
      </span>
    </motion.span>
  );
}

function estadoDe(p: Parada, actual: boolean): string {
  if (!p.existe) return "Práctica en preparación";
  if (!p.abierta) return "Se abre al terminar la lección";
  if (p.mejor == null) return actual ? (p.leccion.n > 1 ? "Sigue aquí" : "Empieza aquí") : "Sin hacer";
  if (p.mejor >= 100) return "Perfecta";
  if (p.mejor >= PRACTICAS.domina) return "Dominada";
  return `Te faltan ${PRACTICAS.domina - p.mejor} para dominarla`;
}

function FilaParada({ p, i, actual, visto }: { p: Parada; i: number; actual: boolean; visto: Visto | null }) {
  // (lo que vio la última vez: undefined si es su primera visita al camino, y entonces no hay "+")
  const antes = visto ? (visto[p.leccion.id] ?? null) : undefined;
  const izquierda = i % 2 === 0;
  const abierta = p.existe && p.abierta;
  const contenido = (
    <span className={`grid grid-cols-2 items-center h-full ${izquierda ? "" : "[direction:rtl]"}`}>
      <span className="flex justify-center [direction:ltr]">
        <Medallon p={p} actual={actual} retraso={Math.min(i * 0.06, 0.4)} antes={antes} />
      </span>
      <span className={`[direction:ltr] min-w-0 ${izquierda ? "pr-1" : "pl-1 text-right"}`}>
        <span className="block text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{`Lección ${p.leccion.n}`}</span>
        <span className="block text-[15px] font-bold leading-tight line-clamp-2">{p.leccion.titulo}</span>
        <span className={`flex items-center gap-1.5 mt-1 ${izquierda ? "" : "justify-end"}`}>
          <Estrellas n={p.estrellas} chica retraso={0.3} antes={antes === undefined ? undefined : estrellasDeNota(antes)} />
          {p.mejor != null && <span className="text-xs font-black tabular-nums text-foreground/80">{p.mejor}</span>}
        </span>
        <span
          className={`block text-xs mt-0.5 font-semibold ${
            actual ? "text-orange-600 dark:text-orange-400" : p.mejor != null && p.mejor >= PRACTICAS.domina ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
          }`}
        >
          {estadoDe(p, actual)}
        </span>
      </span>
    </span>
  );
  return (
    <li style={{ height: ALTO }}>
      {abierta ? (
        <Link
          href={`/academia/practica/${p.leccion.id}`}
          className="block h-full rounded-3xl transition-colors hover:bg-amber-500/5 active:bg-amber-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          data-testid={`parada-${p.leccion.n}`}
        >
          {contenido}
        </Link>
      ) : (
        <div className="h-full" data-testid={`parada-${p.leccion.n}`}>
          {contenido}
        </div>
      )}
    </li>
  );
}

/** La práctica final, al fondo del camino: más grande, con su llama, sus estrellas y para qué sirve. */
function PracticaFinal({ c, actual, visto }: { c: CaminoMateria; actual: boolean; visto: Visto | null }) {
  const quieto = useReducedMotion();
  const m = c.mision;
  const antes = visto ? (visto.mision ?? null) : undefined;
  const caja = (
    <span className="flex flex-col items-center text-center px-3">
      <motion.span
        className="relative w-[104px] h-[104px] flex items-center justify-center"
        initial={quieto ? false : { scale: 0.5, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
      >
        {m.abierta && !quieto && (
          <motion.span
            className="absolute inset-1 rounded-[30px] rotate-45 bg-orange-500/30 blur-md"
            animate={{ opacity: actual ? [0.4, 1, 0.4] : [0.25, 0.5, 0.25], scale: actual ? [1, 1.12, 1] : 1 }}
            transition={{ duration: 2.4, repeat: Infinity }}
            aria-hidden
          />
        )}
        <span
          className={`absolute inset-3 rounded-[26px] rotate-45 shadow-xl ${
            m.abierta ? "bg-gradient-to-br from-amber-400 via-orange-500 to-red-600" : "bg-muted"
          } ${m.estrellas >= 3 ? "ring-4 ring-yellow-300/70" : ""}`}
          aria-hidden
        />
        <span className="relative">{m.abierta ? <LlamaViva nivel={Math.max(1, m.estrellas)} className="w-11 h-11" /> : <Lock className="w-8 h-8 text-muted-foreground" />}</span>
        <Subio antes={antes} ahora={m.mejor} className="top-0 -right-3" />
      </motion.span>
      <span className="mt-1 text-[11px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">Práctica final</span>
      <span className="text-lg font-black leading-tight">{m.titulo}</span>
      <span className="flex items-center gap-1.5 mt-1">
        <Estrellas n={m.estrellas} retraso={0.4} antes={antes === undefined ? undefined : estrellasDeNota(antes)} />
        {m.mejor != null && <span className="text-sm font-black tabular-nums">{m.mejor}</span>}
      </span>
      <span className="text-xs text-muted-foreground mt-1 max-w-[290px]">
        {!m.abierta
          ? c.completa
            ? "Se abre al terminar todas las lecciones."
            : "Se abre cuando todas las lecciones tengan su práctica."
          : m.mejor == null
            ? "Mezcla todas las lecciones, con lo que más te cuesta de cada una."
            : m.mejor >= PRACTICAS.domina
              ? "Dominada. Puedes repetirla cuando quieras: vale la mejor."
              : `Te faltan ${PRACTICAS.domina - m.mejor} para dominarla. Vale la mejor: repítela cuando quieras.`}
      </span>
      {(m.obligatoria || m.cuenta) && (
        <span className="mt-2 inline-flex flex-wrap justify-center gap-1.5">
          {m.obligatoria && (
            <span className="rounded-full bg-orange-500/15 text-orange-700 dark:text-orange-300 px-2.5 py-0.5 text-[11px] font-bold">
              {m.mejor == null ? "Obligatoria para el examen" : "Lista para el examen"}
            </span>
          )}
          {m.cuenta && <span className="rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-200 px-2.5 py-0.5 text-[11px] font-bold">Cuenta en tu nota</span>}
        </span>
      )}
    </span>
  );
  return (
    <li style={{ minHeight: ALTO_FINAL }} className="flex items-start justify-center pt-2 pb-3">
      {m.abierta ? (
        <Link href={`/academia/practicar/mision/${c.materia.id}`} className="block rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500" data-testid="mision-abierta">
          {caja}
        </Link>
      ) : (
        <div data-testid="mision-cerrada">{caja}</div>
      )}
    </li>
  );
}

/** El sendero que une las paradas: gris de fondo y, encima, el tramo ya recorrido en color (de la primera parada a la
 *  última hecha seguida, y hasta la final si ya la hizo), que se dibuja al verlo. */
function Sendero({ ancho, n, hechas }: { ancho: number; n: number; hechas: number }) {
  const quieto = useReducedMotion();
  if (!ancho) return null;
  const pts = Array.from({ length: n }, (_, i) => [i % 2 === 0 ? ancho * 0.25 : ancho * 0.75, ALTO * i + ALTO / 2]);
  pts.push([ancho / 2, ALTO * n + 60]);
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
  const alto = ALTO * n + ALTO_FINAL;
  return (
    <svg className="absolute inset-0 pointer-events-none" width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} aria-hidden>
      <defs>
        <linearGradient id="sendero-fuego" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <path d={d} fill="none" stroke="currentColor" strokeOpacity={0.1} strokeWidth={14} strokeLinecap="round" />
      <path d={d} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={2} strokeDasharray="2 9" strokeLinecap="round" />
      {hecho && (
        <motion.path
          d={hecho}
          fill="none"
          stroke="url(#sendero-fuego)"
          strokeWidth={8}
          strokeLinecap="round"
          initial={quieto ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 + 0.35 * hechas, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        />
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
    <details className="group mb-4 rounded-2xl border border-border bg-card/70 open:bg-card" data-testid="camino-como-funciona">
      <summary className="flex items-center gap-2 px-4 py-3 cursor-pointer list-none font-bold text-[15px]">
        <Info className="w-4 h-4 text-amber-600 shrink-0" />
        <span className="flex-1">¿Cómo funciona el camino?</span>
        <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <ol className="px-4 pb-4 space-y-2.5">
        {puntos.map((t, k) => (
          <li key={k} className="flex gap-2.5 text-sm leading-snug">
            <span className="w-6 h-6 shrink-0 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-black flex items-center justify-center">{k + 1}</span>
            <span className="text-muted-foreground">{t}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}

function Resumen({ c, visto }: { c: CaminoMateria; visto: Visto | null }) {
  // (la nota sale desde la primera práctica: antes, un 0 grande no dice nada y desanima)
  const alguna = c.paradas.some((p) => p.mejor != null) || c.mision.mejor != null;
  const nota = alguna ? c.componente : null;
  const antes = visto ? (visto.nota ?? null) : undefined;
  return (
    <div className="mb-4 rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-rose-950/20 p-4" data-testid="camino-resumen">
      <div className="flex items-center gap-4">
        {nota != null ? (
          <span className="relative w-[92px] h-[92px] shrink-0 flex flex-col items-center justify-center">
            <Anillo valor={nota} lado={92} grosor={9} tono={tonoDe(nota)} desde={antes ?? undefined} />
            <span className="text-[28px] font-black leading-none tabular-nums">
              <Numero valor={nota} desde={antes != null && antes < nota ? antes : 0} />
            </span>
            <span className="text-[10px] font-semibold text-muted-foreground">/ 100</span>
            <Subio antes={antes} ahora={nota} className="-top-1 -right-3" />
          </span>
        ) : (
          <span className="w-[72px] h-[72px] shrink-0 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg">
            <LlamaViva nivel={2} className="w-10 h-10" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">{nota != null ? "Tu nota de prácticas" : "Tus prácticas"}</p>
          {c.pesoPracticas != null && c.cuentaEnNota && !c.aprobada && (
            <p className="text-sm text-muted-foreground leading-snug">
              {nota != null ? `Vale el ${c.pesoPracticas} % de tu nota` : `Tu nota de prácticas sale con la primera y vale el ${c.pesoPracticas} % de tu nota.`}
            </p>
          )}
          {nota != null && c.aprobada && <p className="text-sm text-muted-foreground leading-snug">Si la mejoras, tu nota de la materia también sube.</p>}
          {nota == null && (c.pesoPracticas == null || !c.cuentaEnNota || c.aprobada) && (
            <p className="text-sm text-muted-foreground leading-snug">Cada práctica te da estrellas y puntos de fuego.</p>
          )}
          <p className="mt-1.5 flex items-center gap-1.5 text-sm font-bold">
            <Star className="w-4 h-4 text-amber-500" fill="currentColor" />
            <span className="tabular-nums">{`${c.estrellas} de ${c.posibles} estrellas`}</span>
          </p>
        </div>
      </div>
      {c.puntosAcademia != null && (
        <div className="mt-3">
          <ChipNivel puntos={c.puntosAcademia} />
        </div>
      )}
    </div>
  );
}

const MEDALLA = ["from-yellow-300 to-amber-500 text-amber-950", "from-slate-200 to-slate-400 text-slate-800", "from-orange-300 to-amber-700 text-amber-50"];

/**
 * (8-dic) La clasificación de la materia: todos los que la estudian, por la suma de sus mejores notas (Luis no quiere
 * "los mejores": que nadie se sienta fuera). Se ven los 10 primeros y el alumno con los que tiene cerca; "Ver a todos"
 * abre la lista entera.
 */
function Clasificacion({ r }: { r: NonNullable<CaminoMateria["clasificacion"]> }) {
  const quieto = useReducedMotion();
  const [todos, setTodos] = useState(false);
  // (9-dic) al tocar a alguien se ve su personaje 3D grande, con lo que lleva puesto y su vitrina
  const [viendo, setViendo] = useState<number | null>(null);
  const visto = viendo !== null ? r.filas[viendo] : null;
  const k = r.filas.findIndex((x) => x.yo);
  const ver = r.filas.map((x, i) => ({ x, i })).filter(({ i }) => todos || i < 10 || (k >= 10 && Math.abs(i - k) <= 1));
  return (
    <div className="mt-6 rounded-3xl border border-border bg-card p-4" data-testid="camino-clasificacion">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500 shrink-0" /> Clasificación de la materia
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Todos los que estudian esta materia, por la suma de sus mejores notas en cada práctica.</p>
        </div>
        {r.puesto != null && (
          <span className="shrink-0 rounded-2xl bg-amber-500/15 px-3 py-1.5 text-center" data-testid="clasificacion-lugar">
            <span className="block text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">Tu lugar</span>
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
            className={`${j > 0 && ver[j - 1].i !== i - 1 ? "mt-3 pt-3 border-t border-dashed border-border" : ""}`}
          >
            <button
              type="button"
              onClick={() => setViendo(i)}
              disabled={x.oculto && !x.yo}
              aria-label={x.oculto && !x.yo ? undefined : `Ver el personaje de ${x.yo ? "ti" : x.nombre}`}
              className={`w-full text-left flex items-center gap-3 rounded-2xl px-2.5 py-2 enabled:hover:bg-muted/60 transition ${x.yo ? "bg-amber-500/15 ring-1 ring-amber-500/40" : ""}`}
              data-testid="clasificacion-fila"
            >
              <span
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-black tabular-nums ${
                  x.puesto <= 3 && x.puntos > 0 ? `bg-gradient-to-br ${MEDALLA[x.puesto - 1]} shadow` : "bg-muted text-muted-foreground"
                }`}
              >
                {x.puesto}
              </span>
              {x.oculto && !x.yo ? (
                <span className="w-9 h-9 shrink-0 rounded-full bg-muted flex items-center justify-center" aria-hidden>
                  <User className="w-4 h-4 text-muted-foreground" />
                </span>
              ) : (
                <FotoPersonaje aspecto={x.aspecto} nombre={x.nombre} tam={36} />
              )}
              <span className="flex-1 min-w-0">
                <span className={`block truncate ${x.oculto ? "italic text-muted-foreground" : "font-semibold"}`}>
                  {x.yo ? "Tú" : x.oculto ? "Estudiante de la academia" : x.nombre}
                </span>
                {(!x.oculto || x.yo) && <TituloPersonaje aspecto={x.aspecto} className="text-[10px]" />}
              </span>
              {x.estrellas > 0 && (
                <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600 tabular-nums">
                  <Star className="w-3.5 h-3.5" fill="currentColor" />
                  {x.estrellas}
                </span>
              )}
              <span className={`w-12 text-right font-black tabular-nums ${x.puntos ? "" : "text-muted-foreground/60"}`}>{x.puntos}</span>
            </button>
          </motion.li>
        ))}
      </ol>
      {r.filas.length > ver.length && (
        <button type="button" onClick={() => setTodos(true)} className="mt-3 w-full h-10 rounded-2xl border border-border text-sm font-bold" data-testid="clasificacion-todos">
          {`Ver a todos (${r.total})`}
        </button>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        Quien prefiere no mostrar su nombre en el{" "}
        <Link href="/academia/cuadro-de-honor" className="underline font-semibold">
          cuadro de honor
        </Link>{" "}
        aparece como «Estudiante de la academia».
      </p>
      <Link href="/academia/cuadro-de-honor?tab=practicas" className="mt-2 inline-flex items-center gap-1 py-2 -my-1 text-sm font-semibold text-amber-700 dark:text-amber-300 hover:underline" data-testid="clasificacion-todas">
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
                  <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">{visto.yo ? "Tu vitrina" : "Su vitrina"}</p>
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
              {(visto.logros ?? 0) > 0 && <p className="mt-2 text-sm text-muted-foreground">{visto.logros === 1 ? "1 logro ganado" : `${visto.logros} logros ganados`}</p>}
            </>
          }
        />
      )}
    </div>
  );
}

export function CaminoPracticas({ materiaId }: { materiaId: string }) {
  const q = useCamino(materiaId);
  const [caja, ancho] = useAncho();
  const c = q.data;
  const { listo, visto } = useVisto(c);
  if (!c || !c.paradas.some((p) => p.existe) || !listo) return null;
  const n = c.paradas.length;
  // por dónde va: la primera práctica abierta sin hacer; si están todas, la final
  const k = c.paradas.findIndex((p) => p.existe && p.abierta && p.mejor == null);
  const finalActual = k < 0 && c.mision.abierta && c.mision.mejor == null;
  // lo recorrido: de la primera parada a la última hecha seguida (y la final, si ya está todo)
  let hechas = 0;
  while (hechas < n && c.paradas[hechas].mejor != null) hechas++;
  if (hechas === n && c.mision.mejor != null) hechas++;
  return (
    <section id="camino-practicas" className="mb-10 scroll-mt-[calc(var(--app-nav-h)+1rem)]" data-testid="camino-practicas">
      <div className="flex items-end justify-between gap-3 mb-3">
        <h2 className="font-display text-2xl font-bold">Camino de prácticas</h2>
        {c.obligatoria && <span className="rounded-full bg-orange-500/15 text-orange-700 dark:text-orange-300 px-2.5 py-1 text-xs font-bold">Obligatorias</span>}
      </div>
      <Resumen c={c} visto={visto} />
      <ComoFunciona c={c} />
      {c.reto && (
        <div className="mb-4 rounded-2xl border-2 border-amber-500/60 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/40 dark:to-yellow-950/20 px-4 py-3" data-testid="camino-reto">
          <p className="font-bold flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-600 shrink-0" /> {`Tu nota de la materia: ${c.reto.nota}`}
          </p>
          <p className="text-sm mt-0.5">
            {c.reto.extra > 0 ? `${c.reto.base} de tus notas + ${c.reto.extra} extra del reto de dominio.` : `${c.reto.base} de tus notas, todavía sin puntos extra.`}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {c.reto.posible === 0
              ? "Tu nota ya es 100."
              : `Dominaste ${c.reto.dominadas} de ${c.reto.lecciones} retos. Cada reto de dominio (90 o más, sin pistas) completa su parte de lo que te falta para 100, y si sacas más que tu mejor, también sube la nota de la lección. Entra a la práctica de cada lección.`}
          </p>
        </div>
      )}
      <div className="relative rounded-3xl border border-border bg-gradient-to-b from-amber-50/70 via-transparent to-orange-50/50 dark:from-amber-950/25 dark:to-orange-950/20 px-2 py-3 overflow-hidden">
        <ol ref={caja} className="relative">
          <Sendero ancho={ancho} n={n} hechas={hechas} />
          {c.paradas.map((p, i) => (
            <FilaParada key={p.leccion.id} p={p} i={i} actual={i === k} visto={visto} />
          ))}
          <PracticaFinal c={c} actual={finalActual} visto={visto} />
        </ol>
      </div>
      {c.clasificacion && c.clasificacion.filas.length > 0 && <Clasificacion r={c.clasificacion} />}
    </section>
  );
}
