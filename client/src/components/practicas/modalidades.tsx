// Las modalidades del catálogo de Luis (4-dic): «Concurso de conocimientos», «Ruleta de desafíos», «Abre las cajas» y
// «Sala de escape». Como la escalera, la racha y el reloj, cambian los puntos y cómo se ve el avance, NUNCA la nota, y
// ninguna hace más fácil ni más difícil una actividad. Cuentan por actividad: una actividad sale bien con el 80 %. Las
// reglas (premios, desafíos, cajas y candado) están en shared/practicas.ts; aquí, lo que se ve. Todo con un dedo y
// pensado primero para el teléfono (375 de ancho), con «reducir movimiento».
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { sonarCaja } from "./sonido";
import { DoorClosed, DoorOpen, Gift, KeyRound, PackageOpen, Play, ShieldCheck, ShipWheel, Star, Trophy } from "lucide-react";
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
      className="flex w-full items-end justify-center gap-1"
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
          <div key={k} className="flex min-w-0 max-w-10 flex-1 flex-col items-center gap-0.5">
            {seguro ? <ShieldCheck className="w-3.5 h-3.5 text-ac-bien-t " aria-hidden /> : <span className="h-3.5" aria-hidden />}
            <motion.span
              initial={false}
              animate={aqui && !quieto ? { boxShadow: ["0 0 0px rgba(251,191,36,0)", "0 0 14px rgba(251,191,36,0.85)", "0 0 4px rgba(251,191,36,0.4)"] } : { boxShadow: "0 0 0px rgba(251,191,36,0)" }}
              transition={aqui && !quieto ? { duration: 1.6, repeat: Infinity, repeatType: "reverse" } : { duration: 0 }}
              className={`w-full rounded-[10px] flex items-end justify-center pb-1.5 ${total > 10 ? "text-[11px]" : total > 8 ? "text-[12px]" : "text-[13px]"} font-extrabold tabular-nums ${
                aqui
                  ? "bg-gradient-to-t from-[#de431d] via-[#ff8a24] to-[#ffda70] text-[#3a1500] ring-2 ring-ac-oro"
                  : pasado
                    ? "bg-ac-casi-f text-ac-casi-t"
                    : seguro
                      ? "border-[1.5px] border-dashed border-ac-bien-b text-ac-bien-t"
                      : "bg-ac-texto/8 text-ac-texto-2"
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
        className={`block w-14 h-8 rounded-t-full border-[6px] border-b-0 ${abierto ? "border-ac-bien-b" : "border-[#a99fbb]"}`}
      />
      <div className="-mt-0.5 rounded-[18px] bg-[linear-gradient(180deg,#5a4482,#33254f)] shadow-[inset_0_0_0_1.5px_#8a72b8,0_4px_0_#241838] px-3 py-2.5 grid w-fit max-w-full gap-1.5" style={{ gridTemplateColumns: `repeat(${total > 9 ? Math.ceil(total / 2) : total}, minmax(0, 32px))` }}>
        {codigo.map((d, k) => {
          const luz = k < encendidas;
          return (
            <motion.span
              key={k}
              initial={false}
              animate={luz && !quieto ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={{ duration: 0.35 }}
              className={`w-full h-10 rounded-[10px] flex items-center justify-center text-[19px] font-extrabold tabular-nums ${luz ? "bg-[linear-gradient(180deg,#ffe48a,#f3b92c)] text-[#3a1500] shadow-[0_0_12px_#fbbf24bf]" : "bg-[#241838] text-[#8f7fb0] shadow-[inset_0_0_0_1.5px_#4d3a73]"}`}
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

const chip = "shrink-0 h-7 px-2 rounded-full flex items-center gap-1 text-[13px] font-extrabold tabular-nums";

export function ConcursoDeArriba({ total, escalon }: { total: number; escalon: number }) {
  const seguro = escalon > 0 && segurosConcurso(total).includes(escalon);
  const premio = premioDe(escalon, total);
  return (
    <span className={`${chip} ${escalon ? "bg-[linear-gradient(135deg,#ffda70,#ff8a24,#de431d)] text-[#3a1500]" : "bg-ac-texto/10 text-ac-texto-2"}`} aria-label={`Premio del concurso: ${premio} puntos${seguro ? ", asegurado" : ""}`} data-testid="concurso">
      <Trophy className="w-3.5 h-3.5" />
      {premio}
      {seguro && <ShieldCheck className="w-3.5 h-3.5" />}
    </span>
  );
}

export function RuletaDeArriba({ clave }: { clave: ClaveDesafio | null }) {
  return (
    <span className={`${chip} ${clave === "oro" ? "bg-[linear-gradient(135deg,#ffe9a3,#e5a11a)] text-[#3a1500]" : clave ? "bg-ac-pri-suave text-ac-pri-texto" : "bg-ac-texto/10 text-ac-texto-2"}`} aria-label={clave ? `Desafío: ${DESAFIOS[clave].nombre}` : "Ruleta de desafíos"} data-testid="ruleta-arriba">
      <ShipWheel className="w-3.5 h-3.5" />
      {clave ? DESAFIOS[clave].corto : ""}
    </span>
  );
}

export function CajasDeArriba({ abiertas, total }: { abiertas: number; total: number }) {
  return (
    <span className={`${chip} bg-ac-texto/10 text-ac-casi-t `} aria-label={`Cajas abiertas: ${abiertas} de ${total}`} data-testid="cajas-arriba">
      <Gift className="w-3.5 h-3.5" />
      {abiertas}/{total}
    </span>
  );
}

export function CandadoDeArriba({ encendidas, total }: { encendidas: number; total: number }) {
  return (
    <span className={`${chip} bg-[#33254f] text-[#ffda70]`} aria-label={`Candado: ${encendidas} de ${total} números`} data-testid="candado-arriba">
      <KeyRound className="w-3.5 h-3.5" />
      {encendidas}/{total}
    </span>
  );
}

// ---------------------------------------------------------------- ruleta: antes de cada actividad

/** Los colores de cada gajo (los pares un poco más claros, para que dos iguales seguidos se distingan). */
const COLOR_GAJO: Record<ClaveDesafio, [string, string]> = {
  mas5: ["#ff9b3d", "#ee7d1c"],
  doble: ["#9161da", "#7446bf"],
  mas10: ["#3ba3cf", "#2587b4"],
  oro: ["#ffda70", "#f6c243"],
};
const ANGULO = 360 / GAJOS_RULETA.length;
const punto = (grados: number, r: number) => {
  const a = ((grados - 90) * Math.PI) / 180;
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
};

function Rueda() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-lg" aria-hidden>
      <defs>
        <linearGradient id="ruleta-aro" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c98246" />
          <stop offset="1" stopColor="#7a4319" />
        </linearGradient>
        <radialGradient id="ruleta-luz" cx="0.5" cy="0.34" r="0.62">
          <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="99" fill="url(#ruleta-aro)" />
      <circle cx="100" cy="100" r="88.5" fill="#4d2a10" />
      {GAJOS_RULETA.map((g, k) => {
        const [x0, y0] = punto(k * ANGULO, 87);
        const [x1, y1] = punto((k + 1) * ANGULO, 87);
        const [tx, ty] = punto((k + 0.5) * ANGULO, 60);
        // (en la rueda, «Doble» y no «×2»: girado, el × se lee como un +)
        const etiqueta = g === "doble" ? "Doble" : DESAFIOS[g].corto;
        return (
          <g key={k}>
            <path d={`M100,100 L${x0},${y0} A87,87 0 0 1 ${x1},${y1} Z`} fill={COLOR_GAJO[g][k % 2]} stroke="#fff3dc" strokeWidth="1.6" />
            <text x={tx} y={ty} transform={`rotate(${(k + 0.5) * ANGULO}, ${tx}, ${ty})`} textAnchor="middle" dominantBaseline="central" fontSize={g === "doble" ? 14 : g === "oro" ? 15 : 17} fontWeight={900} fill={g === "oro" ? "#713f12" : "#ffffff"}>
              {etiqueta}
            </text>
          </g>
        );
      })}
      <circle cx="100" cy="100" r="87" fill="url(#ruleta-luz)" />
      {/* los focos del aro */}
      {Array.from({ length: 24 }, (_, k) => {
        const [x, y] = punto(k * 15 + 7.5, 93.6);
        return <circle key={k} cx={x} cy={y} r="2.1" fill={k % 2 ? "#ffe48a" : "#fff8e4"} />;
      })}
      <circle cx="100" cy="100" r="23" fill="#fffaf0" stroke="#a65f2e" strokeWidth="4" />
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
      <p className="ac-etiqueta text-ac-casi-t">
        Ruleta de desafíos · Actividad {n + 1} de {total}
      </p>
      <h2 className="mt-1 font-ac-titulo text-[26px] leading-[32px] font-extrabold">{estado === "hecha" ? (oro ? "¡Pregunta de oro!" : "¡Te tocó un desafío!") : "Gira la ruleta"}</h2>
      <div className="relative mx-auto mt-4 w-[248px] h-[248px] max-w-full">
        <span aria-hidden className="absolute left-1/2 -top-1 -translate-x-1/2 z-10 w-0 h-0 border-x-[13px] border-x-transparent border-t-[22px] border-t-[#de431d] drop-shadow" />
        <motion.div
          className="w-full h-full"
          initial={false}
          animate={{ rotate: estado === "lista" ? 0 : giro }}
          transition={estado === "girando" ? { duration: 2.6, ease: [0.12, 0.62, 0.1, 1] } : { duration: 0 }}
          onAnimationComplete={() => estado === "girando" && setEstado("hecha")}
        >
          <Rueda />
        </motion.div>
        <span aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-ac-pri-texto">
          <ShipWheel className="w-6 h-6" />
        </span>
      </div>
      {estado === "hecha" ? (
        <motion.div initial={quieto ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div
            className={`mt-5 mx-auto max-w-sm ac-tarjeta px-4 py-3.5 text-left flex items-start gap-3 ${oro ? "!bg-ac-casi-f" : ""}`}
            role="status"
            data-testid="desafio"
          >
            <span className={`w-12 h-12 shrink-0 rounded-[14px] flex items-center justify-center text-[18px] font-extrabold ${oro ? "bg-[linear-gradient(135deg,#ffe9a3,#e5a11a)] text-[#3a1500]" : ""}`} style={oro ? undefined : { background: COLOR_GAJO[clave][1], color: "#fff" }}>
              {oro ? <Star className="w-6 h-6" fill="currentColor" fillOpacity={0.35} /> : d.corto}
            </span>
            <div>
              <p className="text-[13px] leading-[18px] font-bold text-ac-casi-t">Tu desafío en esta actividad</p>
              <p className="ac-h-tarjeta">{d.nombre}</p>
              <p className="text-[14px] leading-[20px] text-ac-texto-2 mt-0.5">{d.detalle}</p>
            </div>
          </div>
          <button type="button" onClick={alJugar} autoFocus className="ac-btn ac-btn-fuego mt-5 min-h-[56px] px-8 text-lg" data-testid="ruleta-jugar">
            <Play className="w-5 h-5" fill="currentColor" /> ¡A jugar!
          </button>
        </motion.div>
      ) : (
        <button
          type="button"
          onClick={girar}
          disabled={estado === "girando"}
          className="ac-btn ac-btn-fuego mt-6 min-h-[56px] px-8 text-lg"
          data-testid="ruleta-girar"
        >
          <ShipWheel className="w-5 h-5" /> {estado === "girando" ? "Girando…" : "Girar la ruleta"}
        </button>
      )}
      <p className="mt-3 text-[13px] leading-[18px] text-ac-texto-2">Los desafíos son solo puntos: tu nota no cambia.</p>
    </div>
  );
}

// ---------------------------------------------------------------- abre las cajas: elegir cuál abrir

/** Un cofre de madera con sus herrajes: cerrado (con su número o su candado) o abierto, con la luz de adentro si dio premio. */
function Cofre({ n, abierto = false, premio = false, cerrado = false }: { n: number; abierto?: boolean; premio?: boolean; cerrado?: boolean }) {
  return (
    <svg viewBox="0 0 96 78" className={`fj-cofre ${cerrado ? "grayscale-[0.75] opacity-60" : ""}`} aria-hidden>
      <ellipse cx="48" cy="72" rx="38" ry="4.5" fill="#2b1a40" fillOpacity="0.16" />
      {abierto ? (
        <>
          {/* la tapa, echada hacia atrás */}
          <path d="M15 34 21 13c1-3.5 3.5-5 7-5h40c3.5 0 6 1.5 7 5l6 21z" fill="#6d3d17" />
          <path d="M20 33 25 15.500c.7-2.4 2-3.5 4.5-3.500h37c2.5 0 3.8 1.1 4.5 3.500L76 33z" fill={premio ? "#ffe48a" : "#4d2a10"} />
          {premio && <ellipse cx="48" cy="33" rx="31" ry="13" fill="#fff6cf" fillOpacity="0.85" />}
        </>
      ) : (
        <path d="M9 40V27C9 14.5 19 9 32 9h32c13 0 23 5.5 23 18v13z" fill="#c58448" />
      )}
      {!abierto && <path d="M14 27c0-9.5 8-13 18-13h32c10 0 18 3.5 18 13" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="2.5" strokeLinecap="round" />}
      <path d="M11 39h74v27c0 3-2 5-5 5H16c-3 0-5-2-5-5z" fill="#9c5f2c" />
      <path d="M11 52h74M11 62h74" stroke="#4d2a10" strokeOpacity="0.28" strokeWidth="1.5" />
      {/* los herrajes */}
      {[21, 67].map((x) => (
        <path key={x} d={abierto ? `M${x} 39h8v32h-8z` : `M${x} ${x === 21 ? 11.5 : 10.5}h8V71h-8z`} fill="#e9b949" />
      ))}
      <path d="M8 36.500h80v7H8z" fill="#f3cd6b" />
      <path d="M8 41.500h80v2H8z" fill="#b8842a" fillOpacity="0.55" />
      {!abierto && (
        <>
          <circle cx="48" cy="40" r="13.5" fill="#fff8e4" stroke="#b8842a" strokeWidth="2" />
          {cerrado ? (
            <path d="M43.5 39.500v-2.700a4.5 4.5 0 0 1 9 0v2.700m-10.5 0h12v7.500H42z" fill="none" stroke="#6b3b12" strokeWidth="2.4" strokeLinejoin="round" />
          ) : (
            <text x="48" y="40.8" textAnchor="middle" dominantBaseline="central" fontSize="17" fontWeight="800" fill="#6b3b12" className="font-ac-titulo">
              {n}
            </text>
          )}
        </>
      )}
    </svg>
  );
}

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
      <p className="ac-etiqueta text-ac-casi-t">
        Abre las cajas · {abiertas} de {total} abiertas
      </p>
      <h2 className="mt-1 font-ac-titulo text-[26px] leading-[32px] font-extrabold">{abiertas ? "Elige la próxima caja" : primeroRelampago ? "Empieza por la caja que brilla" : "Elige una caja"}</h2>
      <p className="mt-1.5 text-[15px] leading-[22px] text-ac-texto-2">Cada caja guarda una actividad y un premio. Si te sale bien, el premio es tuyo; algunas esconden ×2.</p>
      {hayReglas && <p className="mt-1 text-[13px] leading-[18px] text-ac-texto-2">El Relámpago va primero y «Explícalo» al final; las demás, en el orden que quieras.</p>}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {intento.items.map((it, k) => {
          const caja = premioCaja(intento.id, k, total);
          const premio = caja.doble ? "×2" : `+${caja.valor}`;
          if (hechas[k]) {
            const gano = salioBien(resultados[k]);
            return (
              <div
                key={k}
                className={`fj-caja ${gano ? "text-ac-bien-t" : "text-ac-texto-2"}`}
                data-estado={gano ? "premio" : "vacia"}
                aria-label={`Caja ${k + 1}, abierta: ${gano ? `ganaste ${premio}` : `vacía, guardaba ${premio}`}`}
                data-testid={`caja-${k}`}
              >
                <Cofre n={k + 1} abierto premio={gano} />
                <span className="text-[17px] leading-[20px] font-extrabold">{gano ? premio : "Vacía"}</span>
                <span className="mt-0.5 text-[12px] leading-[15px] font-semibold">{gano ? nombreForma(it.vista) : `Guardaba ${premio}`}</span>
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
              className={`fj-caja ${esta ? "z-10" : ""}`}
              data-estado={abrir[k] ? (sigue || esta ? "brilla" : "lista") : "cerrada"}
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
                animate={esta && !quieto ? { y: -10, opacity: 0, scale: 1.35 } : { y: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.42, ease: "easeOut" }}
              >
                <Cofre n={k + 1} cerrado={!abrir[k]} />
              </motion.span>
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
        <Recuadro icono={<Trophy className="w-4 h-4 text-ac-casi-t" />}>
          <p className="text-[14px] font-bold leading-snug">{texto}</p>
          <div className="mt-2">
            <EscaleraDePremios total={tira.total} escalon={tira.ahora} />
          </div>
          {tira.final != null && <p className="mt-2 text-[15px] font-black text-ac-casi-t ">{tira.final ? `¡Te llevas ${tira.final} puntos del concurso!` : "Esta vez el concurso termina sin premio."}</p>}
        </Recuadro>
      );
    }
    case "ruleta": {
      const d = DESAFIOS[tira.clave];
      return (
        <Recuadro icono={<ShipWheel className="w-4 h-4 text-ac-casi-t" />}>
          <p className="text-[14px] font-bold leading-snug">
            {tira.gano ? `¡Desafío cumplido! ${d.nombre}: +${tira.gano} puntos.` : `El desafío (${d.nombre}) no salió esta vez: se gana con el 80 % o más.`}
          </p>
        </Recuadro>
      );
    }
    case "cajas": {
      const premio = tira.caja.doble ? "×2" : `+${tira.caja.valor}`;
      return (
        <Recuadro icono={tira.gano ? <PackageOpen className="w-4 h-4 text-ac-bien-t" /> : <Gift className="w-4 h-4 text-ac-texto-2" />}>
          <p className="text-[14px] font-bold leading-snug">
            {tira.gano ? `La caja ${tira.n + 1} guardaba ${premio}: ¡+${tira.gano} puntos para ti!` : `La caja ${tira.n + 1} guardaba ${premio}, pero esta vez no salió (se gana con el 80 % o más).`}
          </p>
        </Recuadro>
      );
    }
    case "escape":
      return (
        <Recuadro icono={tira.final ? <DoorOpen className="w-4 h-4 text-ac-bien-t" /> : tira.final === false ? <DoorClosed className="w-4 h-4 text-ac-mal-t" /> : <KeyRound className="w-4 h-4 text-ac-casi-t" />}>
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
