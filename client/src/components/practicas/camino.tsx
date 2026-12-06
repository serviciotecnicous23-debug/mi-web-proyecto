// El camino de prácticas de una materia (7-dic, rediseñado): arriba, cómo vas (tu nota de prácticas, tus estrellas y tu
// nivel de fuego) y cómo funciona; después, un sendero con una parada por lección (su mejor nota en un anillo, sus
// estrellas y si ya la dominó) y la práctica final al fondo; al final, los mejores de la materia.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { animate, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Crown, Info, Lock, Star, Trophy } from "lucide-react";
import { PRACTICAS, type CaminoMateria } from "@shared/practicas";
import { useCamino } from "./api";
import { ChipNivel } from "./resultado";
import { LlamaViva } from "./escena";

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
function Numero({ valor }: { valor: number }) {
  const quieto = useReducedMotion();
  const [v, setV] = useState(quieto ? valor : 0);
  useEffect(() => {
    if (quieto) {
      setV(valor);
      return;
    }
    const ctl = animate(0, valor, { duration: 1.1, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => ctl.stop();
  }, [valor, quieto]);
  return <>{v}</>;
}

function Estrellas({ n, chica = false, retraso = 0 }: { n: number; chica?: boolean; retraso?: number }) {
  const quieto = useReducedMotion();
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n} de 3 estrellas`}>
      {[0, 1, 2].map((k) => (
        <motion.span
          key={k}
          initial={quieto || k >= n ? false : { scale: 0, rotate: -40 }}
          whileInView={{ scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 420, damping: 14, delay: retraso + k * 0.12 }}
        >
          <Star className={`${chica ? "w-3.5 h-3.5" : "w-4 h-4"} ${k < n ? "text-amber-500 drop-shadow-[0_1px_2px_rgba(245,158,11,0.5)]" : "text-muted-foreground/25"}`} fill={k < n ? "currentColor" : "none"} />
        </motion.span>
      ))}
    </span>
  );
}

/** Un anillo que se llena hasta la nota, con la marca del 80 (lo que pide dominarla). */
function Anillo({ valor, lado, grosor, tono, pista = true, retraso = 0 }: { valor: number | null; lado: number; grosor: number; tono: string; pista?: boolean; retraso?: number }) {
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
          initial={quieto ? false : { strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - v) }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: retraso }}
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

function Medallon({ p, actual, retraso }: { p: Parada; actual: boolean; retraso: number }) {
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
      {abierta && <Anillo valor={p.mejor} lado={76} grosor={6} tono={tonoDe(p.mejor)} retraso={retraso + 0.2} />}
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

function FilaParada({ p, i, actual }: { p: Parada; i: number; actual: boolean }) {
  const izquierda = i % 2 === 0;
  const abierta = p.existe && p.abierta;
  const contenido = (
    <span className={`grid grid-cols-2 items-center h-full ${izquierda ? "" : "[direction:rtl]"}`}>
      <span className="flex justify-center [direction:ltr]">
        <Medallon p={p} actual={actual} retraso={Math.min(i * 0.06, 0.4)} />
      </span>
      <span className={`[direction:ltr] min-w-0 ${izquierda ? "pr-1" : "pl-1 text-right"}`}>
        <span className="block text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{`Lección ${p.leccion.n}`}</span>
        <span className="block text-[15px] font-bold leading-tight line-clamp-2">{p.leccion.titulo}</span>
        <span className={`flex items-center gap-1.5 mt-1 ${izquierda ? "" : "justify-end"}`}>
          <Estrellas n={p.estrellas} chica retraso={0.3} />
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
function PracticaFinal({ c, actual }: { c: CaminoMateria; actual: boolean }) {
  const quieto = useReducedMotion();
  const m = c.mision;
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
      </motion.span>
      <span className="mt-1 text-[11px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">Práctica final</span>
      <span className="text-lg font-black leading-tight">{m.titulo}</span>
      <span className="flex items-center gap-1.5 mt-1">
        <Estrellas n={m.estrellas} retraso={0.4} />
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

function Resumen({ c }: { c: CaminoMateria }) {
  // (la nota sale desde la primera práctica: antes, un 0 grande no dice nada y desanima)
  const alguna = c.paradas.some((p) => p.mejor != null) || c.mision.mejor != null;
  const nota = alguna ? c.componente : null;
  return (
    <div className="mb-4 rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-rose-950/20 p-4" data-testid="camino-resumen">
      <div className="flex items-center gap-4">
        {nota != null ? (
          <span className="relative w-[92px] h-[92px] shrink-0 flex flex-col items-center justify-center">
            <Anillo valor={nota} lado={92} grosor={9} tono={tonoDe(nota)} />
            <span className="text-[28px] font-black leading-none tabular-nums"><Numero valor={nota} /></span>
            <span className="text-[10px] font-semibold text-muted-foreground">/ 100</span>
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

function Ranking({ r }: { r: NonNullable<CaminoMateria["ranking"]> }) {
  const quieto = useReducedMotion();
  const medalla = ["from-yellow-300 to-amber-500 text-amber-950", "from-slate-200 to-slate-400 text-slate-800", "from-orange-300 to-amber-700 text-amber-50"];
  return (
    <div className="mt-6 rounded-3xl border border-border bg-card p-4" data-testid="camino-ranking">
      <p className="font-bold flex items-center gap-2">
        <Trophy className="w-5 h-5 text-amber-500" /> Los mejores de la materia
      </p>
      <p className="text-xs text-muted-foreground mt-0.5">La suma de las mejores notas de cada práctica.</p>
      <ol className="mt-3 space-y-1.5">
        {r.primeros.map((x, k) => (
          <motion.li
            key={k}
            initial={quieto ? false : { opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: k * 0.07 }}
            className={`flex items-center gap-3 rounded-2xl px-2.5 py-2 ${x.yo ? "bg-amber-500/15 ring-1 ring-amber-500/40" : ""}`}
          >
            <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-black ${k < 3 ? `bg-gradient-to-br ${medalla[k]} shadow` : "bg-muted text-muted-foreground"}`}>{k + 1}</span>
            <span className="flex-1 min-w-0 truncate font-semibold">{x.yo ? "Tú" : x.nombre}</span>
            <span className="font-black tabular-nums">{x.puntos}</span>
          </motion.li>
        ))}
      </ol>
      {r.puesto != null && r.puesto > r.primeros.length && (
        <p className="mt-2 rounded-2xl bg-amber-500/10 px-3 py-2 text-sm font-semibold">{`Tu lugar: ${r.puesto} de ${r.total}`}</p>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        Solo aparecen quienes se dejan ver en el{" "}
        <Link href="/academia/cuadro-de-honor" className="underline font-semibold">
          cuadro de honor
        </Link>
        .
      </p>
    </div>
  );
}

export function CaminoPracticas({ materiaId }: { materiaId: string }) {
  const q = useCamino(materiaId);
  const [caja, ancho] = useAncho();
  const c = q.data;
  if (!c || !c.paradas.some((p) => p.existe)) return null;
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
      <Resumen c={c} />
      <ComoFunciona c={c} />
      {c.reto && (
        <div className="mb-4 rounded-2xl border-2 border-amber-500/60 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/40 dark:to-yellow-950/20 px-4 py-3" data-testid="camino-reto">
          <p className="font-bold flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-600" /> {`Puntos extra: ${c.reto.extra} de ${c.reto.posible}`}
          </p>
          <p className="text-sm text-muted-foreground mt-0.5">
            {c.reto.posible === 0
              ? "Tu nota ya es 100."
              : `Dominaste ${c.reto.dominadas} de ${c.reto.lecciones} retos. Cada reto de dominio (90 o más, sin pistas) completa su parte de lo que te falta para 100: entra a la práctica de cada lección.`}
          </p>
        </div>
      )}
      <div className="relative rounded-3xl border border-border bg-gradient-to-b from-amber-50/70 via-transparent to-orange-50/50 dark:from-amber-950/25 dark:to-orange-950/20 px-2 py-3 overflow-hidden">
        <ol ref={caja} className="relative">
          <Sendero ancho={ancho} n={n} hechas={hechas} />
          {c.paradas.map((p, i) => (
            <FilaParada key={p.leccion.id} p={p} i={i} actual={i === k} />
          ))}
          <PracticaFinal c={c} actual={finalActual} />
        </ol>
      </div>
      {c.ranking && c.ranking.primeros.length > 0 && <Ranking r={c.ranking} />}
    </section>
  );
}
