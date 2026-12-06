// Las modalidades del catálogo de Luis (4-dic): «Concurso de conocimientos», «Ruleta de desafíos», «Abre las cajas» y
// «Sala de escape». Como la escalera, la racha y el reloj, cambian los puntos y cómo se ve el avance, NUNCA la nota, y
// ninguna hace más fácil ni más difícil una actividad. Cuentan por actividad: una actividad sale bien con el 80 %. Las
// reglas (premios, desafíos, cajas y candado) están en shared/practicas.ts; aquí, lo que se ve. Todo con un dedo y
// pensado primero para el teléfono (375 de ancho), con «reducir movimiento».
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { sonarCaja } from "./sonido";
import { DoorClosed, DoorOpen, Gift, KeyRound, Lock, PackageOpen, Play, ShieldCheck, ShipWheel, Sparkles, Trophy } from "lucide-react";
import {
  DESAFIOS, ESCAPE, GAJOS_RULETA, codigoCandado, gajoRuleta, premioCaja, premioDe, premiosConcurso, salioBien, segurosConcurso,
  type ClaveDesafio, type IntentoVista,
} from "@shared/practicas";
import { nombreForma } from "./asi-se-juega";

// ---------------------------------------------------------------- concurso: la escalera de premios

/** La escalera de premios del concurso: un escalón por actividad, el de ahora encendido y los dos seguros marcados. */
export function EscaleraDePremios({ total, escalon }: { total: number; escalon: number }) {
  const quieto = useReducedMotion();
  const premios = premiosConcurso(total);
  const seguros = segurosConcurso(total);
  return (
    <div
      className="flex flex-wrap items-end justify-center gap-1"
      role="img"
      aria-label={`Escalera de premios: ${premios.join(", ")} puntos. Vas en ${escalon ? premioDe(escalon, total) : 0}. Seguros en ${seguros.map((s) => premioDe(s, total)).join(" y ") || "ninguno"}.`}
      data-testid="escalera-premios"
    >
      {premios.map((p, k) => {
        const n = k + 1;
        const aqui = n === escalon;
        const pasado = n < escalon;
        const seguro = seguros.includes(n);
        return (
          <div key={k} className="flex flex-col items-center gap-0.5">
            {seguro ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden /> : <span className="h-3.5" aria-hidden />}
            <motion.span
              initial={false}
              animate={aqui && !quieto ? { boxShadow: ["0 0 0px rgba(251,191,36,0)", "0 0 14px rgba(251,191,36,0.85)", "0 0 4px rgba(251,191,36,0.4)"] } : { boxShadow: "0 0 0px rgba(251,191,36,0)" }}
              transition={aqui && !quieto ? { duration: 1.6, repeat: Infinity, repeatType: "reverse" } : { duration: 0 }}
              className={`w-10 rounded-lg flex items-end justify-center pb-1 text-[12px] font-black tabular-nums ${
                aqui
                  ? "bg-gradient-to-t from-orange-600 to-amber-400 text-white ring-2 ring-amber-300"
                  : pasado
                    ? "bg-amber-500/25 text-amber-900 dark:text-amber-100"
                    : seguro
                      ? "border-2 border-dashed border-emerald-500/60 text-emerald-800 dark:text-emerald-200"
                      : "bg-foreground/8 text-muted-foreground"
              }`}
              style={{ height: 26 + Math.min(k, 11) * 4 }}
            >
              {p}
            </motion.span>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- sala de escape: el candado

/** El candado de la sala de escape: una casilla por actividad; cada acierto enciende un número del código. */
export function Candado({ intentoId, total, encendidas, abierto = false }: { intentoId: number; total: number; encendidas: number; abierto?: boolean }) {
  const quieto = useReducedMotion();
  const codigo = codigoCandado(intentoId, total);
  return (
    <div className="flex flex-col items-center" role="img" aria-label={`Candado: ${encendidas} de ${total} números encendidos${abierto ? ". La puerta se abrió." : ""}`} data-testid="candado">
      <motion.span
        aria-hidden
        initial={false}
        animate={abierto && !quieto ? { y: -6, rotate: -14 } : { y: abierto ? -6 : 0, rotate: abierto ? -14 : 0 }}
        style={{ originX: 0, originY: 1 }}
        className={`block w-14 h-8 rounded-t-full border-[6px] border-b-0 ${abierto ? "border-emerald-500" : "border-zinc-400 dark:border-zinc-500"}`}
      />
      <div className="-mt-0.5 rounded-2xl bg-gradient-to-b from-zinc-700 to-zinc-900 border border-zinc-600 px-2.5 py-2 flex flex-wrap justify-center gap-1.5 max-w-[296px] shadow-md">
        {codigo.map((d, k) => {
          const luz = k < encendidas;
          return (
            <motion.span
              key={k}
              initial={false}
              animate={luz && !quieto ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={{ duration: 0.35 }}
              className={`w-8 h-10 rounded-lg flex items-center justify-center text-lg font-black tabular-nums ${luz ? "bg-amber-400 text-amber-950 shadow-[0_0_12px_rgba(251,191,36,0.75)]" : "bg-zinc-800 text-zinc-500 border border-zinc-600"}`}
            >
              {luz ? d : "•"}
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- lo que se ve arriba (junto a los puntos)

const chip = "shrink-0 h-7 px-2 rounded-full flex items-center gap-1 text-[13px] font-black tabular-nums";

export function ConcursoDeArriba({ total, escalon }: { total: number; escalon: number }) {
  const seguro = escalon > 0 && segurosConcurso(total).includes(escalon);
  const premio = premioDe(escalon, total);
  return (
    <span className={`${chip} ${escalon ? "bg-gradient-to-r from-amber-400 to-orange-500 text-white" : "bg-foreground/10 text-muted-foreground"}`} aria-label={`Premio del concurso: ${premio} puntos${seguro ? ", asegurado" : ""}`} data-testid="concurso">
      <Trophy className="w-3.5 h-3.5" />
      {premio}
      {seguro && <ShieldCheck className="w-3.5 h-3.5" />}
    </span>
  );
}

export function RuletaDeArriba({ clave }: { clave: ClaveDesafio | null }) {
  return (
    <span className={`${chip} ${clave === "oro" ? "bg-gradient-to-r from-yellow-300 to-amber-500 text-amber-950" : clave ? "bg-amber-500 text-white" : "bg-foreground/10 text-muted-foreground"}`} aria-label={clave ? `Desafío: ${DESAFIOS[clave].nombre}` : "Ruleta de desafíos"} data-testid="ruleta-arriba">
      <ShipWheel className="w-3.5 h-3.5" />
      {clave ? DESAFIOS[clave].corto : ""}
    </span>
  );
}

export function CajasDeArriba({ abiertas, total }: { abiertas: number; total: number }) {
  return (
    <span className={`${chip} bg-foreground/10 text-amber-700 dark:text-amber-300`} aria-label={`Cajas abiertas: ${abiertas} de ${total}`} data-testid="cajas-arriba">
      <Gift className="w-3.5 h-3.5" />
      {abiertas}/{total}
    </span>
  );
}

export function CandadoDeArriba({ encendidas, total }: { encendidas: number; total: number }) {
  return (
    <span className={`${chip} bg-zinc-800 text-amber-300 dark:bg-zinc-700`} aria-label={`Candado: ${encendidas} de ${total} números`} data-testid="candado-arriba">
      <KeyRound className="w-3.5 h-3.5" />
      {encendidas}/{total}
    </span>
  );
}

// ---------------------------------------------------------------- ruleta: antes de cada actividad

/** Los colores de cada gajo (los pares un poco más claros, para que dos iguales seguidos se distingan). */
const COLOR_GAJO: Record<ClaveDesafio, [string, string]> = {
  mas5: ["#f59e0b", "#d97706"],
  doble: ["#8b5cf6", "#7c3aed"],
  mas10: ["#0ea5e9", "#0284c7"],
  oro: ["#facc15", "#eab308"],
};
const ANGULO = 360 / GAJOS_RULETA.length;
const punto = (grados: number, r: number) => {
  const a = ((grados - 90) * Math.PI) / 180;
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
};

function Rueda() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-lg" aria-hidden>
      <circle cx="100" cy="100" r="99" fill="#7c2d12" />
      {GAJOS_RULETA.map((g, k) => {
        const [x0, y0] = punto(k * ANGULO, 94);
        const [x1, y1] = punto((k + 1) * ANGULO, 94);
        const [tx, ty] = punto((k + 0.5) * ANGULO, 64);
        // (en la rueda, «Doble» y no «×2»: girado, el × se lee como un +)
        const etiqueta = g === "doble" ? "Doble" : DESAFIOS[g].corto;
        return (
          <g key={k}>
            <path d={`M100,100 L${x0},${y0} A94,94 0 0 1 ${x1},${y1} Z`} fill={COLOR_GAJO[g][k % 2]} stroke="#fff7ed" strokeWidth="1.5" />
            <text x={tx} y={ty} transform={`rotate(${(k + 0.5) * ANGULO}, ${tx}, ${ty})`} textAnchor="middle" dominantBaseline="central" fontSize={g === "doble" ? 14 : g === "oro" ? 15 : 17} fontWeight={900} fill={g === "oro" ? "#713f12" : "#ffffff"}>
              {etiqueta}
            </text>
          </g>
        );
      })}
      <circle cx="100" cy="100" r="22" fill="#fff7ed" stroke="#9a3412" strokeWidth="3" />
    </svg>
  );
}

/**
 * La ruleta de desafíos, antes de cada actividad: se gira con un toque y cae en un desafío de puntos para esa actividad
 * (siempre el mismo para el mismo intento y actividad: volver a entrar no lo cambia). Con «reducir movimiento», sin giro.
 */
export function PantallaRuleta({ intentoId, n, total, alJugar }: { intentoId: number; n: number; total: number; alJugar: () => void }) {
  const quieto = useReducedMotion();
  const gajo = gajoRuleta(intentoId, n);
  const clave = GAJOS_RULETA[gajo];
  const d = DESAFIOS[clave];
  const [estado, setEstado] = useState<"lista" | "girando" | "hecha">("lista");
  // (cinco vueltas y el centro del gajo bajo la flecha, un poco corrido para que no caiga siempre igual)
  const corrido = (((intentoId * 13 + n * 7) % 17) - 8) * 1.5;
  const giro = 360 * 5 + (360 - (gajo + 0.5) * ANGULO) + corrido;
  const girar = () => {
    if (estado !== "lista") return;
    setEstado(quieto ? "hecha" : "girando");
  };
  const oro = clave === "oro";
  return (
    <div className="text-center pt-2" data-testid="pantalla-ruleta">
      <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
        Ruleta de desafíos · Actividad {n + 1} de {total}
      </p>
      <h2 className="mt-1 text-[26px] font-black leading-tight">{estado === "hecha" ? (oro ? "¡Pregunta de oro!" : "¡Te tocó un desafío!") : "Gira la ruleta"}</h2>
      <div className="relative mx-auto mt-4 w-[248px] h-[248px] max-w-full">
        <span aria-hidden className="absolute left-1/2 -top-1 -translate-x-1/2 z-10 w-0 h-0 border-x-[13px] border-x-transparent border-t-[22px] border-t-rose-600 drop-shadow" />
        <motion.div
          className="w-full h-full"
          initial={false}
          animate={{ rotate: estado === "lista" ? 0 : giro }}
          transition={estado === "girando" ? { duration: 2.6, ease: [0.12, 0.62, 0.1, 1] } : { duration: 0 }}
          onAnimationComplete={() => estado === "girando" && setEstado("hecha")}
        >
          <Rueda />
        </motion.div>
        <span aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-orange-700">
          <ShipWheel className="w-6 h-6" />
        </span>
      </div>
      {estado === "hecha" ? (
        <motion.div initial={quieto ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div
            className={`mt-5 mx-auto max-w-sm rounded-2xl border-2 px-4 py-3 text-left flex items-start gap-3 ${oro ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950/40" : "border-amber-400/60 bg-amber-50/70 dark:bg-amber-950/30"}`}
            role="status"
            data-testid="desafio"
          >
            <span className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center text-lg font-black ${oro ? "bg-gradient-to-br from-yellow-300 to-amber-500 text-amber-950" : "bg-amber-500 text-white"}`}>
              {oro ? <Sparkles className="w-6 h-6" /> : d.corto}
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-200">Tu desafío en esta actividad</p>
              <p className="font-black leading-tight">{d.nombre}</p>
              <p className="text-sm text-muted-foreground leading-snug mt-0.5">{d.detalle}</p>
            </div>
          </div>
          <button type="button" onClick={alJugar} autoFocus className="mt-5 h-14 px-8 rounded-2xl font-black text-lg text-white bg-gradient-to-r from-amber-500 to-orange-600 inline-flex items-center gap-2 shadow-lg shadow-orange-500/25" data-testid="ruleta-jugar">
            <Play className="w-5 h-5" fill="currentColor" /> ¡A jugar!
          </button>
        </motion.div>
      ) : (
        <button
          type="button"
          onClick={girar}
          disabled={estado === "girando"}
          className="mt-6 h-14 px-8 rounded-2xl font-black text-lg text-white bg-gradient-to-r from-amber-500 to-orange-600 inline-flex items-center gap-2 shadow-lg shadow-orange-500/25 disabled:opacity-70"
          data-testid="ruleta-girar"
        >
          <ShipWheel className="w-5 h-5" /> {estado === "girando" ? "Girando…" : "Girar la ruleta"}
        </button>
      )}
      <p className="mt-3 text-xs text-muted-foreground">Los desafíos son solo puntos: tu nota no cambia.</p>
    </div>
  );
}

// ---------------------------------------------------------------- abre las cajas: elegir cuál abrir

/** Qué cajas se pueden abrir ahora: el Relámpago va primero y «Explícalo» al final; las demás, en el orden que quiera. */
export function cajasDisponibles(items: IntentoVista["items"], hechas: boolean[]): { abrir: boolean[]; porque: (string | null)[] } {
  const relampago = items.findIndex((it) => it.formato === "relampago");
  const primero = relampago >= 0 && !hechas[relampago];
  const restanOtras = items.some((it, k) => !hechas[k] && it.pieza !== "explica");
  const porque = items.map((it, k) => {
    if (hechas[k]) return null;
    if (primero && k !== relampago) return "Primero el Relámpago";
    if (it.pieza === "explica" && restanOtras) return "Se abre al final";
    return null;
  });
  return { abrir: items.map((_, k) => !hechas[k] && !porque[k]), porque };
}

/**
 * «Abre las cajas»: las actividades del intento, como cajas cerradas numeradas. Se toca la que se quiere abrir; al
 * terminarla, la caja queda abierta con su premio (si salió bien) o vacía. El servidor acepta las respuestas en
 * cualquier orden, así que el orden lo elige el alumno sin cambiar nada guardado.
 * (6-dic) Las cajas que se pueden abrir se mecen un poco, de a una; al tocarla, la caja salta, la tapa vuela con
 * rayos de luz, suena la madera y la campanita y salen chispas. Las cerradas solo llevan su candado (la regla se dice
 * una vez arriba, no en cada caja).
 */
export function PantallaCajas({
  intento,
  hechas,
  resultados,
  alAbrir,
  alEstallar,
}: {
  intento: IntentoVista;
  hechas: boolean[];
  resultados: (number | null)[];
  alAbrir: (n: number) => void;
  /** Las chispas del reproductor (salen de la caja que se abre). */
  alEstallar?: (x: number, y: number) => void;
}) {
  const quieto = useReducedMotion();
  const total = intento.items.length;
  const abiertas = hechas.filter(Boolean).length;
  const { abrir, porque } = cajasDisponibles(intento.items, hechas);
  const hayReglas = intento.items.some((it) => it.formato === "relampago" || it.pieza === "explica");
  const primeroRelampago = porque.some((p) => p === "Primero el Relámpago");
  /** La caja que se está abriendo (la animación dura un momento antes de entrar a la actividad). */
  const [abriendo, setAbriendo] = useState<number | null>(null);
  const abrirCaja = (k: number, boton: HTMLElement) => {
    if (abriendo != null || !abrir[k]) return;
    setAbriendo(k);
    sonarCaja();
    const b = boton.getBoundingClientRect();
    alEstallar?.(b.left + b.width / 2, b.top + b.height * 0.35);
    window.setTimeout(() => alAbrir(k), quieto ? 0 : 560);
  };
  return (
    <div data-testid="pantalla-cajas">
      <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
        Abre las cajas · {abiertas} de {total} abiertas
      </p>
      <h2 className="mt-1 text-[26px] font-black leading-tight">{abiertas ? "Elige la próxima caja" : primeroRelampago ? "Empieza por la caja que brilla" : "Elige una caja"}</h2>
      <p className="mt-1 text-[15px] text-muted-foreground leading-snug">Cada caja guarda una actividad y un premio. Si te sale bien, el premio es tuyo; algunas esconden ×2.</p>
      {hayReglas && <p className="mt-1 text-xs text-muted-foreground">El Relámpago va primero y «Explícalo» al final; las demás, en el orden que quieras.</p>}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {intento.items.map((it, k) => {
          const caja = premioCaja(intento.id, k, total);
          const premio = caja.doble ? "×2" : `+${caja.valor}`;
          if (hechas[k]) {
            const gano = salioBien(resultados[k]);
            return (
              <div
                key={k}
                className={`min-h-[112px] rounded-2xl border-2 px-1.5 py-2 flex flex-col items-center justify-center text-center ${gano ? "border-emerald-500 bg-emerald-500/12 text-emerald-900 dark:text-emerald-100" : "border-border bg-muted/50 text-muted-foreground"}`}
                aria-label={`Caja ${k + 1}, abierta: ${gano ? `ganaste ${premio}` : `vacía, guardaba ${premio}`}`}
                data-testid={`caja-${k}`}
              >
                <PackageOpen className="w-6 h-6" />
                <span className="mt-0.5 text-xl font-black leading-none">{gano ? premio : "Vacía"}</span>
                <span className="mt-1 text-[11px] font-semibold leading-tight">{gano ? nombreForma(it.vista) : `Guardaba ${premio}`}</span>
              </div>
            );
          }
          // (la caja del Relámpago, mientras las demás esperan, salta un poco para que se vea por dónde empezar; las
          // demás que se pueden abrir se mecen de a una, cada tanto)
          const sigue = abrir[k] && it.formato === "relampago" && primeroRelampago;
          const esta = abriendo === k;
          const meneo = !quieto && abrir[k] && !sigue && abriendo == null;
          return (
            <motion.button
              key={k}
              type="button"
              disabled={!abrir[k] || (abriendo != null && !esta)}
              onClick={(e) => abrirCaja(k, e.currentTarget)}
              whileTap={abrir[k] && abriendo == null ? { scale: 0.94 } : undefined}
              animate={
                esta && !quieto
                  ? { scale: [1, 1.14, 1.06], y: [0, -10, -4], rotate: [0, -4, 3, 0] }
                  : sigue && !quieto
                    ? { y: [0, -4, 0] }
                    : meneo
                      ? { rotate: [0, -3, 3, -2, 0] }
                      : { y: 0, rotate: 0, scale: 1 }
              }
              transition={
                esta && !quieto
                  ? { duration: 0.5, ease: "easeOut" }
                  : sigue && !quieto
                    ? { duration: 1.2, repeat: Infinity }
                    : meneo
                      ? { duration: 0.6, repeat: Infinity, repeatDelay: 2.6 + (k % 3) * 0.9, delay: 0.4 + k * 0.35 }
                      : undefined
              }
              className={`relative min-h-[112px] rounded-2xl px-1.5 py-2 flex flex-col items-center justify-center text-center overflow-visible ${
                abrir[k] ? "bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-md shadow-orange-500/25" : "bg-muted text-muted-foreground border-2 border-dashed border-border"
              } ${sigue ? "ring-4 ring-amber-300/70" : ""} ${esta ? "z-10 ring-4 ring-yellow-200" : ""}`}
              aria-label={abrir[k] ? `Abrir la caja ${k + 1}` : `Caja ${k + 1}: ${porque[k] ?? "cerrada"}`}
              data-testid={`caja-${k}`}
            >
              {/* los rayos de luz que salen al abrirla */}
              <AnimatePresence>
                {esta && !quieto && (
                  <motion.span
                    key="rayos"
                    className="pointer-events-none absolute -inset-6 rounded-full"
                    style={{
                      background: "repeating-conic-gradient(from 0deg, rgba(254,240,138,0.85) 0deg 7deg, transparent 7deg 22deg)",
                      maskImage: "radial-gradient(circle, black 25%, transparent 68%)",
                      WebkitMaskImage: "radial-gradient(circle, black 25%, transparent 68%)",
                    }}
                    initial={{ opacity: 0, scale: 0.3, rotate: 0 }}
                    animate={{ opacity: [0, 1, 0.9], scale: 1.25, rotate: 40 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                    aria-hidden
                  />
                )}
              </AnimatePresence>
              <motion.span
                className="relative"
                animate={esta && !quieto ? { y: -26, rotate: -28, opacity: 0, scale: 1.3 } : { y: 0, rotate: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.42, ease: "easeOut" }}
              >
                {abrir[k] ? <Gift className="w-7 h-7" /> : <Lock className="w-5 h-5" />}
              </motion.span>
              <span className="relative mt-0.5 text-2xl font-black leading-none">{k + 1}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- lo que se ve al terminar cada actividad

/** Lo que cuenta la modalidad al terminar una actividad (se calcula en el reproductor al llegar la devolución). */
export type Tira =
  | { tipo: "concurso"; antes: number; ahora: number; total: number; final: number | null }
  | { tipo: "ruleta"; clave: ClaveDesafio; gano: number }
  | { tipo: "cajas"; caja: { doble: boolean; valor: number }; gano: number; n: number }
  | { tipo: "escape"; encendidas: number; total: number; nueva: boolean; final: boolean | null };

function Recuadro({ icono, children }: { icono: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-2 rounded-xl bg-white/60 dark:bg-black/25 px-3 py-2" data-testid="tira-modalidad">
      <div className="flex items-start gap-2">
        <span className="mt-0.5 shrink-0">{icono}</span>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}

/** La tira de la modalidad en el panel de la devolución (al terminar cada actividad). */
export function TiraModalidad({ tira, intentoId }: { tira: Tira; intentoId: number }) {
  switch (tira.tipo) {
    case "concurso": {
      const premio = premioDe(tira.ahora, tira.total);
      const texto =
        tira.ahora > tira.antes
          ? `Subes a ${premio} puntos.`
          : tira.ahora < tira.antes
            ? tira.ahora
              ? `Bajas al seguro: ${premio} puntos.`
              : "Vuelves al comienzo de la escalera."
            : tira.ahora
              ? `Te quedas en ${premio} puntos.`
              : "Sigues al pie de la escalera.";
      return (
        <Recuadro icono={<Trophy className="w-4 h-4 text-amber-600" />}>
          <p className="text-[14px] font-bold leading-snug">{texto}</p>
          <div className="mt-2">
            <EscaleraDePremios total={tira.total} escalon={tira.ahora} />
          </div>
          {tira.final != null && <p className="mt-2 text-[15px] font-black text-amber-700 dark:text-amber-300">{tira.final ? `¡Te llevas ${tira.final} puntos del concurso!` : "Esta vez el concurso termina sin premio."}</p>}
        </Recuadro>
      );
    }
    case "ruleta": {
      const d = DESAFIOS[tira.clave];
      return (
        <Recuadro icono={<ShipWheel className="w-4 h-4 text-amber-600" />}>
          <p className="text-[14px] font-bold leading-snug">
            {tira.gano ? `¡Desafío cumplido! ${d.nombre}: +${tira.gano} puntos.` : `El desafío (${d.nombre}) no salió esta vez: se gana con el 80 % o más.`}
          </p>
        </Recuadro>
      );
    }
    case "cajas": {
      const premio = tira.caja.doble ? "×2" : `+${tira.caja.valor}`;
      return (
        <Recuadro icono={tira.gano ? <PackageOpen className="w-4 h-4 text-emerald-600" /> : <Gift className="w-4 h-4 text-muted-foreground" />}>
          <p className="text-[14px] font-bold leading-snug">
            {tira.gano ? `La caja ${tira.n + 1} guardaba ${premio}: ¡+${tira.gano} puntos para ti!` : `La caja ${tira.n + 1} guardaba ${premio}, pero esta vez no salió (se gana con el 80 % o más).`}
          </p>
        </Recuadro>
      );
    }
    case "escape":
      return (
        <Recuadro icono={tira.final ? <DoorOpen className="w-4 h-4 text-emerald-600" /> : tira.final === false ? <DoorClosed className="w-4 h-4 text-rose-600" /> : <KeyRound className="w-4 h-4 text-amber-600" />}>
          <p className="text-[14px] font-bold leading-snug">
            {tira.final === true
              ? `¡Escapaste! El código abrió la puerta: +${ESCAPE.premio} puntos.`
              : tira.final === false
                ? `Casi: la puerta sigue cerrada (se abre con el ${ESCAPE.porcentaje} %). ¡Inténtalo otra vez!`
                : tira.nueva
                  ? "¡Una pieza más del código del candado!"
                  : "Esta vez no se encendió ningún número del candado."}
          </p>
          <div className="mt-2">
            <Candado intentoId={intentoId} total={tira.total} encendidas={tira.encendidas} abierto={tira.final === true} />
          </div>
        </Recuadro>
      );
  }
}
