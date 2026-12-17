// El final de una práctica. Muestra:
//   - la nota en un anillo que se llena mientras el número cuenta;
//   - las estrellas, que se encienden una por una con su campanita;
//   - los datos de la práctica: aciertos, mejor racha y tiempo;
//   - cómo quedó cada objetivo de la lección y las medallas nuevas;
//   - cuándo vuelve a preguntar el motor y qué sigue.
// (6-dic) Si domina, llueven chispas. Con «Compartir mi logro» se arma una tarjeta para WhatsApp o Instagram, sin el
// nombre del alumno.
// (6-dic, tarde) La nota cuenta con su tic y aterriza con un golpe; después se encienden las estrellas (con lo que falta
// para la siguiente). «Repasa lo que fallaste»: cada error en una tarjeta que se voltea con la respuesta y la frase de
// la lección. El nivel de fuego: la barra de todas sus prácticas se llena y, si sube de nivel, lo celebra.
// (17-dic) Si quedaron errores, el tutor ofrece repasarlos con él (./tutor, no es obligatorio).
import { AvisoLogrosNuevos } from "@/components/academia/logros";
import { Personaje2D } from "@/components/academia/personaje2d";
import type { Aspecto } from "@shared/academia-personaje";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "wouter";
import { AnimatePresence, animate, motion, useAnimate, useReducedMotion } from "motion/react";
import { ArrowRight, Award, BookOpen, CalendarClock, Check, Crown, Download, Flame, Loader2, RotateCcw, Share2, Sparkles, Star, Target, Timer, X } from "lucide-react";
import { NOMBRE_ESTADO, NOMBRE_MODALIDAD, PRACTICAS, nivelDe, type EstadoObjetivo, type IntentoVista, type ResultadoPractica } from "@shared/practicas";
import { t, useIdioma } from "@/idioma/contexto";
import { sonarAterriza, sonarEstrella, sonarFinal, sonarNivel, sonarTic, sonarVoltear } from "./sonido";
import { LlamaViva, TONO_CHISPAS, nivelDeRacha } from "./escena";
import { compartirImagen, dibujarLogro, guardarImagen, puedeCompartirImagen, type DatosLogro } from "./tarjeta-logro";
import { MetasDelResultado } from "./metas";
import { AvisoDelTutor } from "./tutor";

const COLOR_ESTADO: Record<EstadoObjetivo, string> = {
  nuevo: "bg-muted text-muted-foreground",
  aprendiendo: "bg-amber-500/15 text-amber-800 dark:text-amber-200",
  dominado: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
  firme: "bg-orange-600 text-white",
};

/** Cuándo se enciende cada estrella nueva (en segundos): la primera a los `desde` y las demás cada 0,28. */
const retrasoEstrella = (k: number, desde = 0.25) => desde + k * 0.28;
/** (6-dic) En el resultado, las estrellas esperan a que la nota termine de contar y aterrice. */
const DESDE_ESTRELLAS = 1.6;
/** Cuándo termina de contar la nota (el anillo empieza a los 0,3 s y tarda 1,15 s). */
const ATERRIZA = 1.45;

export function EstadoChip({ estado }: { estado: EstadoObjetivo }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${COLOR_ESTADO[estado]}`}>{NOMBRE_ESTADO[estado]}</span>;
}

export function Estrellas({ n, antes = n, grande = false, desde = 0.25 }: { n: number; antes?: number; grande?: boolean; desde?: number }) {
  const quieto = useReducedMotion();
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${n} de 3 estrellas`}>
      {[0, 1, 2].map((i) => {
        const llena = i < n;
        const nueva = llena && i >= antes;
        return (
          <motion.span
            key={i}
            initial={nueva && !quieto ? { scale: 0, rotate: -40 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 14, delay: nueva ? retrasoEstrella(i - antes, desde) : 0 }}
            className={llena && grande ? "drop-shadow-[0_0_10px_rgba(245,158,11,0.55)]" : undefined}
          >
            <Star className={`${grande ? "w-12 h-12" : "w-5 h-5"} ${llena ? "text-amber-500" : "text-muted-foreground/30"}`} fill={llena ? "currentColor" : "none"} strokeWidth={llena ? 1.5 : 2} />
          </motion.span>
        );
      })}
    </span>
  );
}

/** Lo que se ve al final de una práctica hecha de una vez. */
export type Marca = { aciertos: number; respuestas: number; mejorRacha: number; segundos: number };

/** (fuera del onClick para que el extractor de idiomas lo encuentre) */
const IMAGEN_GUARDADA = "Listo: la imagen quedó guardada en tu equipo.";

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const fecha = (iso: string) => new Date(iso).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });

/** La nota en un anillo que se llena mientras el número cuenta; la marquita es la nota que hace falta para dominar. */
function AnilloNota({ puntaje, meta }: { puntaje: number; meta: number }) {
  const quieto = useReducedMotion();
  const [visto, setVisto] = useState(quieto ? puntaje : 0);
  useEffect(() => {
    if (quieto) {
      setVisto(puntaje);
      const t = window.setTimeout(() => sonarAterriza(puntaje >= meta), 300);
      return () => window.clearTimeout(t);
    }
    // (6-dic) el número cuenta con su tic, como una rueda que frena, y aterriza con un golpe
    let ultimo = 0;
    const c = animate(0, puntaje, {
      duration: 1.15,
      delay: 0.3,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        setVisto(Math.round(v));
        const k = Math.floor(v / 6);
        if (k > ultimo) {
          ultimo = k;
          sonarTic(v / 100);
        }
      },
      onComplete: () => sonarAterriza(puntaje >= meta),
    });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puntaje, quieto]);
  const r = 54;
  const C = 2 * Math.PI * r;
  const lleno = C * (1 - Math.max(0, Math.min(100, puntaje)) / 100);
  const color = puntaje >= meta ? "url(#nota-fuego)" : puntaje >= 50 ? "#f59e0b" : "#f43f5e";
  // la marquita de la meta, sobre el anillo (el anillo empieza arriba y gira con las agujas del reloj)
  const a = (meta / 100) * Math.PI * 2 - Math.PI / 2;
  return (
    <div className="relative w-44 h-44 mx-auto" role="img" aria-label={`${puntaje} de 100`} data-testid="resultado-anillo">
      <svg viewBox="0 0 128 128" className="w-full h-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="nota-fuego" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
        </defs>
        <circle cx="64" cy="64" r={r} fill="none" stroke="currentColor" strokeOpacity={0.1} strokeWidth="11" />
        <motion.circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={C}
          transform="rotate(-90 64 64)"
          initial={{ strokeDashoffset: quieto ? lleno : C }}
          animate={{ strokeDashoffset: lleno }}
          transition={{ duration: 1.15, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          style={puntaje >= meta ? { filter: "drop-shadow(0 0 6px rgba(249,115,22,0.55))" } : undefined}
        />
        {/* (alcanzada, la marquita brilla blanca sobre el fuego; si no, es un hueco que marca hasta dónde llegar) */}
        {puntaje >= meta ? (
          <circle cx={64 + Math.cos(a) * r} cy={64 + Math.sin(a) * r} r="2.6" fill="#fff" fillOpacity={0.95} />
        ) : (
          <circle cx={64 + Math.cos(a) * r} cy={64 + Math.sin(a) * r} r="3.2" className="fill-background" stroke="currentColor" strokeOpacity={0.45} strokeWidth="1.5" />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[52px] font-black text-amber-600 tabular-nums leading-none" data-testid="resultado-puntaje">
          {visto}
        </span>
        <span className="text-sm font-semibold text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

function Dato({ icono, valor, texto, k }: { icono: React.ReactNode; valor: string; texto: string; k: number }) {
  const quieto = useReducedMotion();
  return (
    <motion.div
      initial={quieto ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9 + k * 0.12, type: "spring", stiffness: 300, damping: 24 }}
      className="rounded-2xl border border-border bg-card/70 px-2 py-2.5 flex flex-col items-center gap-0.5"
    >
      <span className="h-5 flex items-center text-amber-600">{icono}</span>
      <span className="text-lg font-black tabular-nums leading-tight">{valor}</span>
      <span className="text-[11px] font-semibold text-muted-foreground leading-tight">{texto}</span>
    </motion.div>
  );
}

/** La hoja para compartir el logro: la tarjeta lista para ver, compartir con el menú del teléfono o guardar. */
function HojaCompartir({ datos, texto, alCerrar }: { datos: DatosLogro; texto: string; alCerrar: () => void }) {
  const quieto = useReducedMotion();
  const [img, setImg] = useState<{ blob: Blob; url: string } | null>(null);
  const [fallo, setFallo] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    let url = "";
    dibujarLogro(datos)
      .then((blob) => {
        if (!vivo) return;
        url = URL.createObjectURL(blob);
        setImg({ blob, url });
      })
      .catch(() => vivo && setFallo(true));
    return () => {
      vivo = false;
      if (url) URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && alCerrar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [alCerrar]);
  const sePuede = !!img && puedeCompartirImagen(img.blob);
  return createPortal(
    <motion.div
      className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={alCerrar}
      role="dialog"
      aria-modal="true"
      aria-label="Compartir mi logro"
      data-testid="hoja-compartir"
    >
      <motion.div
        className="w-full max-w-sm rounded-3xl bg-background text-foreground p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl"
        initial={quieto ? false : { y: 48, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={quieto ? undefined : { y: 48, opacity: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <p className="font-bold text-[17px]">Compartir mi logro</p>
          <button type="button" onClick={alCerrar} className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center hover:bg-muted" aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="mx-auto aspect-[4/5] max-h-[52vh] rounded-2xl overflow-hidden bg-[#2a0c03] flex items-center justify-center shadow-lg">
          {img ? (
            <motion.img initial={quieto ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} src={img.url} alt="La tarjeta de tu logro" className="w-full h-full object-contain" data-testid="tarjeta-logro" />
          ) : fallo ? (
            <p className="px-6 text-center text-sm text-white/80">No se pudo preparar la imagen. Inténtalo otra vez.</p>
          ) : (
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
          )}
        </div>
        <p className="mt-2 text-xs text-muted-foreground text-center">La tarjeta no lleva tu nombre: solo la nota, la materia y la fecha.</p>
        <div className="mt-3 grid gap-2">
          {sePuede && (
            <button
              type="button"
              onClick={async () => {
                if (img && (await compartirImagen(img.blob, texto))) alCerrar();
              }}
              className="h-12 rounded-2xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600 flex items-center justify-center gap-2"
              data-testid="compartir-tarjeta"
            >
              <Share2 className="w-4 h-4" /> Compartir
            </button>
          )}
          <button
            type="button"
            disabled={!img}
            onClick={() => {
              if (!img) return;
              guardarImagen(img.blob);
              setAviso(IMAGEN_GUARDADA);
            }}
            className={`h-12 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 ${sePuede ? "border-2 border-border" : "text-white bg-gradient-to-r from-amber-500 to-orange-600"}`}
            data-testid="guardar-tarjeta"
          >
            <Download className="w-4 h-4" /> Guardar la imagen
          </button>
        </div>
        {aviso && (
          <p className="mt-2 text-sm text-center font-semibold text-emerald-700 dark:text-emerald-300" role="status">
            {aviso}
          </p>
        )}
      </motion.div>
    </motion.div>,
    document.body,
  );
}

// ---------------------------------------------------------------- repasa lo que fallaste (6-dic)

/** Un paso que salió mal o a medias, para repasarlo al final (lo junta el reproductor). */
export type FalloRepaso = {
  clave: string;
  forma: string;
  pregunta: string;
  /** El caso o la escena que pone en situación a la pregunta (en la conversación y los escenarios). */
  contexto?: string | null;
  explica: string;
  apoyo: string;
  ref: string | null;
  medio: boolean;
};

/** Una tarjeta del repaso: la pregunta al frente; al tocarla se voltea y muestra la respuesta y la frase de la lección. */
function TarjetaRepaso({ f, k, alVoltear }: { f: FalloRepaso; k: number; alVoltear: () => void }) {
  const quieto = useReducedMotion();
  const [volteada, setVolteada] = useState(false);
  const [carta, animar] = useAnimate<HTMLButtonElement>();
  const voltear = async () => {
    if (volteada) return;
    sonarVoltear();
    if (!quieto && carta.current) await animar(carta.current, { rotateY: 90 }, { duration: 0.15, ease: "easeIn" });
    setVolteada(true);
    alVoltear();
    if (!quieto && carta.current) await animar(carta.current, { rotateY: [-90, 0] }, { type: "spring", stiffness: 300, damping: 22 });
  };
  return (
    <motion.li initial={quieto ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + k * 0.08 }} style={{ perspective: 900 }}>
      <button
        ref={carta}
        type="button"
        onClick={() => void voltear()}
        aria-expanded={volteada}
        className={`w-full text-left rounded-2xl border-2 p-3.5 transition-colors ${
          volteada
            ? "border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/40 cursor-default"
            : "border-border bg-card hover:border-amber-500/60 active:scale-[0.99]"
        }`}
        data-testid="tarjeta-repaso"
      >
        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          <span className={`w-2 h-2 rounded-full ${f.medio ? "bg-amber-500" : "bg-rose-500"}`} aria-hidden />
          {f.forma} · {f.medio ? "a medias" : "a repasar"}
        </span>
        {f.contexto && (
          <span className={`mt-1 block text-[13px] leading-snug text-muted-foreground ${volteada ? "" : "line-clamp-3"}`} data-solo-fijos>
            {f.contexto}
          </span>
        )}
        <span className="mt-1 block text-[15px] font-bold leading-snug" data-solo-fijos>
          {f.pregunta}
        </span>
        {volteada ? (
          <span className="mt-2 block">
            {f.explica && (
              <span className="block text-[14px] leading-snug" data-solo-fijos>
                {f.explica}
              </span>
            )}
            {f.apoyo && (
              <span className="mt-2 block rounded-xl bg-white/70 dark:bg-black/25 px-3 py-2">
                <span className="text-[11px] font-bold uppercase tracking-wide opacity-70 flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> Lo dice la lección</span>
                <span className="block text-[14px] italic leading-snug first-letter:uppercase" data-solo-fijos>
                  {f.apoyo}
                </span>
                {f.ref && <span className="block text-[12px] font-semibold mt-1 opacity-80">{f.ref}</span>}
              </span>
            )}
          </span>
        ) : (
          <span className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-amber-700 dark:text-amber-300">
            <RotateCcw className="w-3.5 h-3.5" /> Toca para ver la respuesta
          </span>
        )}
      </button>
    </motion.li>
  );
}

export function RepasoFallos({ fallos }: { fallos: FalloRepaso[] }) {
  const quieto = useReducedMotion();
  const [vistas, setVistas] = useState(0);
  const todas = vistas >= fallos.length;
  return (
    <div className="mt-6 text-left rounded-3xl border border-border bg-card/70 p-4" data-testid="repaso-fallos">
      <div className="flex items-center justify-between gap-2">
        <p className="font-bold">Repasa lo que fallaste</p>
        <span className="shrink-0 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-200 px-2 py-0.5 text-xs font-bold tabular-nums">
          {Math.min(vistas, fallos.length)}/{fallos.length}
        </span>
      </div>
      <p className="mt-0.5 text-[13px] text-muted-foreground">Lo que se repasa enseguida se recuerda mejor. Toca cada tarjeta.</p>
      <ul className="mt-3 space-y-2.5">
        {fallos.map((f, k) => (
          <TarjetaRepaso key={f.clave} f={f} k={k} alVoltear={() => setVistas((v) => v + 1)} />
        ))}
      </ul>
      <AnimatePresence>
        {todas && (
          <motion.p
            initial={quieto ? false : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-3 flex items-center justify-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300"
            role="status"
          >
            <Check className="w-4 h-4" /> ¡Repaso hecho! El motor te lo volverá a preguntar.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------- el nivel de fuego (6-dic)

/** La llama de cada nivel: más viva cuanto más alto (del 1 al 10). */
const llamaDeNivel = (n: number) => (n >= 10 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0);
const FONDO_NIVEL = (n: number) =>
  n >= 10 ? "from-yellow-300 via-amber-500 to-sky-500" : n >= 7 ? "from-orange-500 via-red-500 to-rose-700" : n >= 4 ? "from-amber-400 via-orange-500 to-red-600" : "from-amber-300 via-amber-500 to-orange-600";

/** El emblema de un nivel: la llama en su medallón, con el número. */
export function EmblemaNivel({ n, grande = false }: { n: number; grande?: boolean }) {
  return (
    <span className={`relative shrink-0 inline-flex items-center justify-center rounded-full bg-gradient-to-br ${FONDO_NIVEL(n)} text-white shadow-lg ${grande ? "w-28 h-28" : "w-14 h-14"}`} aria-hidden>
      <span className={`absolute rounded-full bg-black/15 ${grande ? "inset-2.5" : "inset-1"}`} />
      <LlamaViva nivel={llamaDeNivel(n)} className={grande ? "relative w-16 h-16" : "relative w-8 h-8"} />
      <span className={`absolute -bottom-1 -right-1 rounded-full bg-background text-foreground font-black tabular-nums flex items-center justify-center ring-2 ring-amber-500 ${grande ? "w-10 h-10 text-lg" : "w-6 h-6 text-[11px]"}`}>{n}</span>
    </span>
  );
}

/** El nivel de fuego en chico (la página de la práctica): la llama, el nombre y la barra hasta el siguiente. */
export function ChipNivel({ puntos }: { puntos: number }) {
  const nv = nivelDe(puntos);
  return (
    <div className="flex items-center gap-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 px-3 py-2" data-testid="chip-nivel">
      <span className={`w-9 h-9 shrink-0 rounded-full bg-gradient-to-br ${FONDO_NIVEL(nv.n)} flex items-center justify-center`} aria-hidden>
        <LlamaViva nivel={llamaDeNivel(nv.n)} className="w-6 h-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-black leading-tight">
          {`Nivel ${nv.n} · ${nv.nombre}`}
        </p>
        <div className="mt-1 h-1.5 rounded-full bg-foreground/10 overflow-hidden" aria-hidden>
          <div className={`h-full rounded-full bg-gradient-to-r ${FONDO_NIVEL(nv.n)}`} style={{ width: `${Math.max(3, nv.pct * 100)}%` }} />
        </div>
      </div>
      <span className="shrink-0 text-[11px] font-semibold text-muted-foreground tabular-nums">{nv.hasta != null ? `${puntos} / ${nv.hasta}` : `${puntos}`}</span>
    </div>
  );
}

/** La celebración de subir de nivel: el medallón nuevo con rayos que giran (un toque la cierra). */
function SubioDeNivel({ n, nombre, alCerrar }: { n: number; nombre: string; alCerrar: () => void }) {
  const quieto = useReducedMotion();
  // (el reloj se arma una sola vez: si la pantalla de atrás se redibuja, el aviso igual se cierra a los 3,2 s)
  const cerrar = useRef(alCerrar);
  cerrar.current = alCerrar;
  useEffect(() => {
    const t = window.setTimeout(() => cerrar.current(), 3200);
    return () => window.clearTimeout(t);
  }, []);
  return createPortal(
    <motion.button
      type="button"
      onClick={alCerrar}
      className="fixed inset-0 z-[65] flex flex-col items-center justify-center bg-black/55 backdrop-blur-[2px] text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      aria-label={`Subiste al nivel ${n}: ${nombre}. Toca para seguir.`}
      data-testid="subio-nivel"
    >
      <span className="relative flex items-center justify-center w-64 h-64">
        {!quieto && (
          <motion.span
            className="absolute inset-0 rounded-full"
            style={{ background: "repeating-conic-gradient(from 0deg, rgba(253,224,71,0.35) 0deg 9deg, transparent 9deg 24deg)", maskImage: "radial-gradient(circle, black 30%, transparent 70%)", WebkitMaskImage: "radial-gradient(circle, black 30%, transparent 70%)" }}
            animate={{ rotate: 360 }}
            transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
            aria-hidden
          />
        )}
        <motion.span initial={quieto ? false : { scale: 0.2, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 240, damping: 12 }}>
          <EmblemaNivel n={n} grande />
        </motion.span>
      </span>
      <motion.span initial={quieto ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="-mt-4 text-center px-6">
        <span className="block text-sm font-bold uppercase tracking-widest text-amber-200">¡Subiste de nivel!</span>
        <span className="block text-[34px] font-black leading-tight drop-shadow">{nombre}</span>
        <span className="block mt-1 text-sm text-white/80">{`Nivel ${n} de 10`}</span>
      </motion.span>
    </motion.button>,
    document.body,
  );
}

/**
 * La tarjeta del nivel: la barra de todas sus prácticas se llena con lo que ganó en esta y, si sube, lo celebra. (8-dic)
 * Al lado, su personaje 3D (como quedó después de esta práctica) salta cuando la barra se llena y lleva a sus logros.
 */
export function NivelFuego({
  antes,
  ahora,
  alEstallar,
  aspecto,
  alIr,
  deMetas = 0,
  fiestaDeMetas = false,
}: {
  antes: number;
  ahora: number;
  alEstallar?: (x: number, y: number, fuerza: number, tono: number) => void;
  aspecto?: Aspecto | null;
  alIr?: (href: string, comoSalida: boolean) => void;
  /** (12-dic) Los puntos que dieron las metas del día con esta práctica. */
  deMetas?: number;
  /** (12-dic) Cumplió las tres metas con esta práctica: el personaje aplaude. */
  fiestaDeMetas?: boolean;
}) {
  const quieto = useReducedMotion();
  const a = nivelDe(antes);
  const b = nivelDe(ahora);
  const subio = b.n > a.n;
  const ganados = Math.max(0, ahora - antes);
  const emblema = useRef<HTMLSpanElement>(null);
  /** antes: la barra en lo que tenía; llenando: sube; nuevo: ya en el nivel nuevo. */
  const [fase, setFase] = useState<"antes" | "llenando" | "nuevo">(quieto ? "nuevo" : "antes");
  const [fiesta, setFiesta] = useState(false);
  const [gesto, setGesto] = useState<{ id: string; n: number } | null>(null);
  // (12-dic) con el bono de las tres metas, el personaje aplaude después de celebrar
  useEffect(() => {
    if (quieto || !fiestaDeMetas) return;
    const t = window.setTimeout(() => setGesto({ id: "aplaude", n: 1 }), 4200);
    return () => window.clearTimeout(t);
  }, [quieto, fiestaDeMetas]);
  useEffect(() => {
    if (quieto) return;
    const t1 = window.setTimeout(() => setFase("llenando"), 2300);
    if (!subio) return () => window.clearTimeout(t1);
    const t2 = window.setTimeout(() => {
      setFase("nuevo");
      setFiesta(true);
      sonarNivel();
      const r = emblema.current?.getBoundingClientRect();
      if (r && alEstallar) alEstallar(r.left + r.width / 2, r.top + r.height / 2, 0.9, TONO_CHISPAS[2]);
    }, 3300);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const actual = fase === "nuevo" ? b : a;
  const ancho = fase === "antes" ? a.pct : fase === "llenando" ? (subio ? 1 : b.pct) : b.pct;
  return (
    <div className="mt-4 text-left rounded-3xl border border-amber-500/40 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 p-4" data-testid="nivel-fuego">
      <div className="flex items-center gap-3">
        <motion.span ref={emblema} key={actual.n} initial={quieto || fase !== "nuevo" ? false : { scale: 0.4, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 12 }}>
          <EmblemaNivel n={actual.n} />
        </motion.span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">Tu nivel de fuego</p>
          <p className="text-lg font-black leading-tight">
            {`Nivel ${actual.n} · ${actual.nombre}`}
          </p>
          {ganados - deMetas > 0 && <p className="text-[13px] font-semibold text-muted-foreground">{`+${ganados - deMetas} puntos de tus aciertos`}</p>}
          {deMetas > 0 && <p className="text-[13px] font-semibold text-emerald-700 dark:text-emerald-300">{`+${deMetas} puntos de tus metas del día`}</p>}
        </div>
        {aspecto && (
          <Link
            href="/academia/logros"
            onClick={(e) => {
              if (!alIr) return;
              e.preventDefault();
              alIr("/academia/logros", false);
            }}
            className="shrink-0 -my-1 rounded-2xl overflow-hidden ring-1 ring-amber-400/50"
            aria-label="Ver mi personaje y mis logros"
            data-testid="resultado-personaje"
          >
            <Personaje2D aspecto={aspecto} alto={96} vivo celebrar={fase !== "antes" ? 1 : 0} gesto={gesto} etiqueta="Tu personaje de estudio" />
          </Link>
        )}
      </div>
      <div className="mt-3 h-3 rounded-full bg-foreground/10 overflow-hidden" role="progressbar" aria-valuenow={Math.round(b.pct * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Avance del nivel">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${FONDO_NIVEL(actual.n)}`}
          initial={false}
          animate={{ width: `${Math.max(3, ancho * 100)}%` }}
          transition={fase === "nuevo" && subio ? { duration: 0.7, ease: "easeOut" } : { duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground flex justify-between gap-2 tabular-nums">
        <span>{`${fase === "nuevo" || !subio ? ahora : antes} puntos`}</span>
        <span>{actual.hasta != null ? `Nivel ${actual.n + 1}: ${actual.hasta}` : "¡Nivel más alto!"}</span>
      </p>
      <AnimatePresence>{fiesta && <SubioDeNivel key="nivel" n={b.n} nombre={b.nombre} alCerrar={() => setFiesta(false)} />}</AnimatePresence>
    </div>
  );
}

/** Un número que cuenta desde `desde` hasta `valor`. */
function Contador({ desde, valor, retraso = 0 }: { desde: number; valor: number; retraso?: number }) {
  const quieto = useReducedMotion();
  const [v, setV] = useState(quieto ? valor : desde);
  useEffect(() => {
    if (quieto) {
      setV(valor);
      return;
    }
    const ctl = animate(desde, valor, { duration: 1.2, delay: retraso, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => ctl.stop();
  }, [desde, valor, retraso, quieto]);
  return <>{v}</>;
}

/**
 * (8-dic) Lo que cambió con esta práctica, para que se note dónde suma: la mejor de la lección (o de la final), la nota de
 * prácticas de la materia y, aprobada, la nota de la materia con lo que vino de las prácticas y del reto de dominio.
 */
function LoQueGanaste({ r }: { r: ResultadoPractica }) {
  const quieto = useReducedMotion();
  const c = r.cambios;
  if (!c) return null;
  type Fila = { clave: string; texto: string; antes: number | null; ahora: number | null; detalle?: string | null };
  const filas: Fila[] = [
    { clave: "leccion", texto: r.modo === "mision" ? "Tu mejor en la práctica final" : "Tu mejor en esta lección", antes: c.leccion.antes, ahora: c.leccion.ahora },
  ];
  if (c.practicas) filas.push({ clave: "practicas", texto: "Tu nota de prácticas de la materia", antes: c.practicas.antes, ahora: c.practicas.ahora });
  if (c.materia) {
    const subio = (c.materia.ahora ?? 0) - (c.materia.antes ?? 0);
    const deExtra = Math.max(0, c.materia.extraAhora - c.materia.extraAntes);
    const deNotas = Math.max(0, subio - deExtra);
    filas.push({
      clave: "materia",
      texto: `Tu nota de ${c.materia.titulo}`,
      antes: c.materia.antes,
      ahora: c.materia.ahora,
      detalle:
        subio <= 0
          ? null
          : deExtra && deNotas
            ? `+${deNotas} por tus prácticas y +${deExtra} extra del reto de dominio`
            : deExtra
              ? `+${deExtra} extra del reto de dominio`
              : `+${deNotas} por tus prácticas`,
    });
  }
  const alguna = filas.some((f) => f.ahora != null && (f.antes == null || f.ahora > f.antes));
  return (
    <motion.div
      className="mt-5 text-left rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20 p-4"
      initial={quieto ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9 }}
      data-testid="lo-que-ganaste"
    >
      <p className="font-bold">{alguna ? "Lo que ganaste" : "Tus notas"}</p>
      <ul className="mt-2 space-y-2.5">
        {filas.map((f, k) => {
          const sube = f.ahora != null && (f.antes == null || f.ahora > f.antes);
          return (
            <li key={f.clave} className="flex items-center justify-between gap-3">
              <span className="min-w-0">
                <span className="block text-[14px] leading-snug">{f.texto}</span>
                {f.detalle && <span className="block text-xs font-semibold text-emerald-700 dark:text-emerald-300">{f.detalle}</span>}
                {!sube && f.ahora != null && k === 0 && <span className="block text-xs text-muted-foreground">{`Esta vez sacaste ${r.puntaje}: vale tu mejor intento.`}</span>}
              </span>
              <span className="shrink-0 inline-flex items-center gap-1.5 tabular-nums">
                {sube && f.antes != null && <span className="text-sm text-muted-foreground line-through decoration-2">{f.antes}</span>}
                {sube && f.antes != null && <ArrowRight className="w-4 h-4 text-emerald-600" />}
                <span className={`text-xl font-black ${sube ? "text-emerald-700 dark:text-emerald-300" : ""}`}>
                  {f.ahora == null ? "—" : sube ? <Contador desde={f.antes ?? 0} valor={f.ahora} retraso={1.1 + k * 0.35} /> : f.ahora}
                </span>
                {sube && (
                  <motion.span
                    className="rounded-full bg-emerald-500 text-white text-[11px] font-black px-1.5 py-0.5"
                    initial={quieto ? false : { scale: 0 }}
                    animate={{ scale: [0, 1.3, 1] }}
                    transition={{ delay: 1.6 + k * 0.35, duration: 0.5 }}
                  >
                    {f.antes == null ? "Nueva" : `+${(f.ahora ?? 0) - f.antes}`}
                  </motion.span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      {c.aprobada && c.cuenta === false && (
        <p className="mt-3 text-xs text-muted-foreground" data-testid="nota-solo-reto">
          En esta materia tus prácticas ya no cambian la nota: la sube el reto de dominio, con puntos extra por cada lección en la que saques 90 o más.
        </p>
      )}
    </motion.div>
  );
}

export function Resultado({
  r,
  intento,
  puntos,
  logro = null,
  marca = null,
  fallos = [],
  alEstallar,
  alSalir,
  alOtraVez,
  alIr,
}: {
  r: ResultadoPractica;
  intento: IntentoVista;
  puntos?: number;
  /** Lo que logró en la modalidad (el premio del concurso, si escapó de la sala…): solo puntos. */
  logro?: string | null;
  /** Aciertos, mejor racha y tiempo (solo si hizo toda la práctica de una vez). */
  marca?: Marca | null;
  /** (6-dic) Lo que salió mal o a medias en esta vuelta, para repasarlo. */
  fallos?: FalloRepaso[];
  /** Las chispas del reproductor (llueven si domina). */
  alEstallar?: (x: number, y: number, fuerza: number, tono: number) => void;
  alSalir: () => void;
  alOtraVez?: () => void;
  /** Ir a otra página desde el resultado (`comoSalida`: es el «siguiente», que también cierra la práctica). */
  alIr?: (href: string, comoSalida: boolean) => void;
}) {
  const quieto = useReducedMotion();
  const { info } = useIdioma();
  const anillo = useRef<HTMLDivElement>(null);
  const [compartir, setCompartir] = useState(false);
  const conEstrellas = r.modo === "guiada" || r.modo === "cuenta";
  const meta = r.modo === "reto" ? PRACTICAS.retoDomina : PRACTICAS.domina;
  const domina = r.puntaje >= meta;

  // las campanitas de las estrellas nuevas (cuando cada una se enciende, después de que la nota aterriza) y el acorde final
  useEffect(() => {
    const nuevas = conEstrellas ? Math.max(0, r.estrellas - r.antes) : 0;
    const relojes: number[] = [];
    for (let k = 0; k < nuevas; k++) relojes.push(window.setTimeout(() => sonarEstrella(r.antes + k), (retrasoEstrella(k, DESDE_ESTRELLAS) + 0.12) * 1000));
    relojes.push(window.setTimeout(() => sonarFinal(r.estrellas), (nuevas ? retrasoEstrella(nuevas, DESDE_ESTRELLAS) + 0.15 : ATERRIZA + 0.3) * 1000));
    return () => relojes.forEach((x) => window.clearTimeout(x));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // si domina, llueven chispas alrededor de la nota cuando el anillo termina de llenarse
  useEffect(() => {
    if (!domina || !alEstallar || quieto) return;
    const relojes = [0, 1, 2, 3, 4].map((k) =>
      window.setTimeout(
        () => {
          const b = anillo.current?.getBoundingClientRect();
          if (!b) return;
          const cx = b.left + b.width / 2;
          const cy = b.top + b.height / 2;
          const ang = -Math.PI / 2 + (k - 1) * 1.35;
          const lejos = k === 0 ? 0 : b.width * 0.62;
          alEstallar(cx + Math.cos(ang) * lejos, cy + Math.sin(ang) * lejos * 0.8, k === 0 ? 0.9 : 0.55, TONO_CHISPAS[k % 3]);
        },
        1350 + k * 230,
      ),
    );
    return () => relojes.forEach((x) => window.clearTimeout(x));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // a pocos puntos de dominarla (70 a 79): se le dice cuánto le faltó, que anima más que «sigue practicando»
  const falta = Math.max(1, PRACTICAS.domina - Math.round(r.puntaje));
  const casi = r.modo === "cuenta" && r.puntaje < PRACTICAS.domina && falta <= 10;
  const titulo =
    r.modo === "guiada"
      ? r.puntaje >= 80
        ? "¡Lo aprendiste!"
        : "Buen comienzo"
      : r.modo === "cuenta"
        ? r.puntaje >= 100
          ? "¡Perfecto!"
          : r.puntaje >= PRACTICAS.domina
            ? "¡Dominado!"
            : casi
              ? "¡Casi lo dominas!"
              : "Sigue practicando"
        : r.modo === "mision"
          ? r.puntaje >= PRACTICAS.domina
            ? "¡Práctica final dominada!"
            : "Sigue practicando"
          : r.modo === "reto"
            ? r.puntaje >= PRACTICAS.retoDomina
              ? "¡Reto dominado!"
              : `Casi: necesitas ${PRACTICAS.retoDomina}`
            : "Práctica del día hecha";
  const mensaje =
    r.modo === "guiada"
      ? "Practicaste lo de la lección. Cuando quieras, haz la práctica que cuenta para ganar las otras estrellas."
      : r.modo === "cuenta"
        ? r.puntaje >= PRACTICAS.domina
          ? "Demostraste lo que aprendiste. El motor te lo volverá a preguntar para que no se te olvide."
          : casi
            ? falta === 1
              ? "¡Te faltó solo 1 punto para dominarla! Repasa lo que faltó y vuelve a intentarlo: vale la mejor."
              : `¡Te faltaron solo ${falta} puntos para dominarla! Repasa lo que faltó y vuelve a intentarlo: vale la mejor.`
            : `Para dominarla necesitas ${PRACTICAS.domina} o más. Repasa lo que faltó y vuelve a intentarlo cuando quieras: vale la mejor.`
        : r.modo === "mision"
          ? r.puntaje >= PRACTICAS.domina
            ? "Repasaste todas las lecciones de la materia mezcladas: así llegas listo al examen."
            : `Repasaste todas las lecciones de la materia. Para dominarla necesitas ${PRACTICAS.domina} o más: repasa lo que faltó y vuelve a intentarlo, vale la mejor.`
          : r.modo === "reto"
            ? r.puntaje >= PRACTICAS.retoDomina
              ? "Demostraste que dominas la lección, sin pistas y en su forma más difícil."
              : "Repasa lo que faltó y vuelve a intentarlo cuando quieras: vale tu mejor intento."
            : "Lo que repasaste hoy queda más firme.";
  const puedeOtra = (r.modo === "cuenta" || r.modo === "guiada" || r.modo === "reto") && alOtraVez;
  // sin dominarla todavía, lo primero es intentarlo otra vez; ya dominada, la lección siguiente
  const otraPrimero = !!puedeOtra && (r.mejor ?? 0) < PRACTICAS.domina;
  // la tarjeta del logro: con una nota que valga la pena mostrar
  const paraCompartir = r.puntaje >= 70;
  const datosTarjeta: DatosLogro = {
    titulo: t(titulo),
    materia: intento.materia.titulo,
    leccion: intento.leccion ? `${t("Lección")} ${intento.leccion.n}: ${intento.leccion.titulo}` : null,
    puntaje: r.puntaje,
    estrellas: conEstrellas ? r.estrellas : null,
    reto: r.modo === "reto",
    locale: info.locale,
  };
  const textoCompartir = `${t("Mi logro en la Academia Avivando el Fuego")}: ${r.puntaje}/100 · ministerioavivandoelfuego.com/academia`;
  // el tutor ofrece repasar lo que se le pasó (docs/academia-tutor.md): después de «Repasa lo que fallaste» o, si no está
  // (se retomó una práctica ya respondida), después de los objetivos; nunca junto al personaje del nivel de fuego, para
  // que no queden dos personajes juntos
  const avisoTutor = r.avisoTutor && r.avisoTutor.pendientes > 0 && !r.prueba ? <AvisoDelTutor aviso={r.avisoTutor} intentoId={intento.id} alIr={alIr} /> : null;
  return (
    <div className="text-center pt-1" data-testid="resultado-practica">
      <motion.div initial={quieto ? false : { scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 18 }}>
        <h2 className="text-3xl font-black">{titulo}</h2>
        <div ref={anillo} className="mt-3">
          <AnilloNota puntaje={r.puntaje} meta={meta} />
        </div>
        <div className="mt-2 flex justify-center">
          {r.modo === "reto" ? (
            <span className={`inline-flex w-14 h-14 rounded-full items-center justify-center shadow-lg ${domina ? "text-white bg-gradient-to-br from-yellow-400 to-amber-600" : "bg-muted text-muted-foreground"}`}>
              <Crown className="w-8 h-8" />
            </span>
          ) : conEstrellas ? (
            <Estrellas n={r.estrellas} antes={r.antes} grande desde={DESDE_ESTRELLAS} />
          ) : (
            <span className="inline-flex w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-red-500 text-white items-center justify-center shadow-lg">
              <Flame className="w-8 h-8" fill="currentColor" fillOpacity={0.3} />
            </span>
          )}
        </div>
        {/* (6-dic) lo que falta para la estrella siguiente (la tercera pide todo bien) */}
        {conEstrellas && r.modo === "cuenta" && !r.prueba && r.estrellas < 3 && (
          <motion.p
            initial={quieto ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: DESDE_ESTRELLAS + 0.5 }}
            className="mt-1 text-[13px] text-muted-foreground"
            data-testid="estrella-siguiente"
          >
            {r.estrellas >= 2 ? "La tercera estrella: la práctica con todo bien (100)." : `La segunda estrella: ${PRACTICAS.domina} o más.`}
          </motion.p>
        )}
        {puntos != null && puntos > 0 && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-200 px-3 py-1 text-sm font-bold" data-testid="resultado-puntos">
            <Flame className="w-4 h-4" fill="currentColor" fillOpacity={0.35} /> {puntos} puntos · {NOMBRE_MODALIDAD[intento.modalidad ?? "camino"].nombre}
          </p>
        )}
        {logro && (
          <p className="mt-1.5 text-sm font-semibold text-amber-800 dark:text-amber-200" data-testid="resultado-logro">
            {logro}
          </p>
        )}
        {marca && (
          <div className="mt-4 grid grid-cols-3 gap-2" data-testid="resultado-marca">
            <Dato k={0} icono={<Target className="w-5 h-5" />} valor={`${marca.aciertos}/${marca.respuestas}`} texto="Aciertos" />
            <Dato k={1} icono={<LlamaViva nivel={nivelDeRacha(marca.mejorRacha)} className="w-5 h-5" />} valor={String(marca.mejorRacha)} texto="Mejor racha" />
            <Dato k={2} icono={<Timer className="w-5 h-5" />} valor={reloj(marca.segundos)} texto="Tiempo" />
          </div>
        )}
        {marca && marca.respuestas > 0 && marca.aciertos === marca.respuestas && (
          <motion.p
            initial={quieto ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.4, type: "spring", stiffness: 320, damping: 14 }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-yellow-300 to-amber-500 text-amber-950 px-3 py-1 text-sm font-black shadow"
            data-testid="sin-errores"
          >
            <Sparkles className="w-4 h-4" /> Sin un solo error
          </motion.p>
        )}
        <p className="mt-3 text-[15px] text-muted-foreground max-w-sm mx-auto">{mensaje}</p>
        {r.modo === "cuenta" && r.mejor != null && <p className="mt-1 text-sm font-semibold">Tu mejor nota en esta lección: {r.mejor}</p>}
        {r.modo === "mision" && intento.cierre && r.puntaje >= PRACTICAS.domina && (
          <p className="mt-4 rounded-2xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 p-4 text-[15px] leading-relaxed" data-testid="cierre-mision" data-solo-fijos>
            {intento.cierre}
          </p>
        )}
        {r.modo === "mision" && r.mejor != null && <p className="mt-2 text-sm font-semibold">{`Tu mejor nota en la práctica final: ${r.mejor}`}</p>}
        {r.modo === "reto" && r.mejor != null && <p className="mt-1 text-sm font-semibold">Tu mejor reto en esta lección: {r.mejor}</p>}
        {r.modo === "reto" && r.extra && r.extra.ahora > r.extra.antes && !r.cambios?.materia && (
          <p className="mt-4 rounded-2xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 p-4 text-[15px] font-semibold" data-testid="resultado-extra">
            +{r.extra.ahora - r.extra.antes} puntos extra: tu nota de la materia ahora es {r.extra.nota}.
          </p>
        )}
      </motion.div>

      {r.cambios && !r.prueba && <LoQueGanaste r={r} />}
      {r.modo === "dia" && !r.prueba && (
        <p className="mt-4 rounded-2xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground text-left" data-testid="resultado-dia">
          La práctica del día es repaso: suma puntos de fuego y te ayuda a no olvidar. No cambia la nota de las lecciones; para subirla, repite la práctica de la lección.
        </p>
      )}

      {r.metas && !r.prueba && <MetasDelResultado metas={r.metas} />}

      {r.academia && !r.prueba && (
        <NivelFuego
          antes={r.academia.antes}
          ahora={r.academia.ahora}
          alEstallar={alEstallar}
          aspecto={r.aspecto}
          alIr={alIr}
          deMetas={r.metas?.ganado ?? 0}
          fiestaDeMetas={!!r.metas?.bonoNuevo}
        />
      )}

      {fallos.length > 0 && <RepasoFallos fallos={fallos} />}
      {fallos.length > 0 && avisoTutor}

      {r.objetivos.length > 0 && (
        <div className="mt-6 text-left rounded-3xl border border-border bg-card/70 p-4">
          <p className="font-bold mb-3">Lo que dice cada objetivo de la lección</p>
          <ul className="space-y-3">
            {r.objetivos.map((o) => (
              <li key={o.n}>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[14px] leading-snug">{o.texto}</span>
                  <EstadoChip estado={o.estado} />
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-muted overflow-hidden">
                  <motion.div className={`h-full rounded-full ${o.pct >= PRACTICAS.domina ? "bg-emerald-500" : o.pct >= 50 ? "bg-amber-500" : "bg-rose-500"}`} initial={quieto ? false : { width: 0 }} animate={{ width: `${o.pct}%` }} transition={{ duration: 0.8, delay: 0.3 }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fallos.length === 0 && avisoTutor}

      {r.logros && r.logros.length > 0 && <AvisoLogrosNuevos nuevos={r.logros} aspecto={r.aspecto} alIr={alIr ? (href) => alIr(href, false) : undefined} />}

      {!r.logros && r.medallas.length > 0 && (
        <div className="mt-4 rounded-3xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 p-4">
          {r.medallas.map((m, k) => (
            <motion.p
              key={m.clave}
              initial={quieto ? false : { scale: 0.6, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 14, delay: 1.1 + k * 0.2 }}
              className="font-bold flex items-center justify-center gap-2"
            >
              <Award className="w-6 h-6 text-amber-600" /> Medalla nueva: {m.nombre}
            </motion.p>
          ))}
        </div>
      )}

      {r.proxima && !r.prueba && (
        <p className="mt-4 text-sm text-muted-foreground flex items-center justify-center gap-1.5">
          <CalendarClock className="w-4 h-4" /> Te traigo un repaso el {fecha(r.proxima)}.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-2">
        {puedeOtra && (
          <button
            type="button"
            onClick={() => alOtraVez!()}
            className={`h-12 rounded-2xl font-bold flex items-center justify-center gap-2 ${otraPrimero ? "text-white bg-gradient-to-r from-amber-500 to-orange-600" : "border-2 border-border"}`}
            data-testid="otra-vez"
          >
            <RotateCcw className="w-4 h-4" /> {(r.mejor ?? 0) >= 100 ? "Practicar otra vez" : "Intentar otra vez (vale la mejor)"}
          </button>
        )}
        {r.siguiente && !r.prueba && (
          <Link
            href={r.siguiente.href}
            onClick={(e) => {
              if (!alIr) return alSalir();
              e.preventDefault();
              alIr(r.siguiente!.href, true);
            }}
            className={`h-12 rounded-2xl font-bold flex items-center justify-center ${otraPrimero ? "border-2 border-border" : "text-white bg-gradient-to-r from-amber-500 to-orange-600"}`}>
            {r.siguiente.texto}
          </Link>
        )}
        {paraCompartir && (
          <button
            type="button"
            onClick={() => setCompartir(true)}
            className="h-12 rounded-2xl font-bold flex items-center justify-center gap-2 border-2 border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-200"
            data-testid="compartir-logro"
          >
            <Share2 className="w-4 h-4" /> Compartir mi logro
          </button>
        )}
        <button type="button" onClick={alSalir} className="h-11 rounded-2xl font-semibold text-muted-foreground hover:bg-muted" data-testid="cerrar-resultado">
          {intento.leccion ? "Volver a la práctica" : "Cerrar"}
        </button>
      </div>
      <AnimatePresence>{compartir && <HojaCompartir key="compartir" datos={datosTarjeta} texto={textoCompartir} alCerrar={() => setCompartir(false)} />}</AnimatePresence>
    </div>
  );
}
