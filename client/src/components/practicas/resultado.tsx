// El final de una práctica. Muestra:
//   - la nota en un anillo que se llena mientras el número cuenta;
//   - las estrellas, que se encienden una por una con su campanita;
//   - los datos de la práctica: aciertos, mejor racha y tiempo;
//   - cómo quedó cada objetivo de la lección y las medallas nuevas;
//   - cuándo vuelve a preguntar el motor y qué sigue.
// (6-dic) Si domina, llueven chispas. Con «Compartir mi logro» se arma una tarjeta para WhatsApp o Instagram, sin el
// nombre del alumno.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "wouter";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { Award, CalendarClock, Crown, Download, Flame, Loader2, RotateCcw, Share2, Star, Target, Timer, X } from "lucide-react";
import { NOMBRE_ESTADO, NOMBRE_MODALIDAD, PRACTICAS, type EstadoObjetivo, type IntentoVista, type ResultadoPractica } from "@shared/practicas";
import { t, useIdioma } from "@/idioma/contexto";
import { sonarEstrella, sonarFinal } from "./sonido";
import { LlamaViva, TONO_CHISPAS, nivelDeRacha } from "./escena";
import { compartirImagen, dibujarLogro, guardarImagen, puedeCompartirImagen, type DatosLogro } from "./tarjeta-logro";

const COLOR_ESTADO: Record<EstadoObjetivo, string> = {
  nuevo: "bg-muted text-muted-foreground",
  aprendiendo: "bg-amber-500/15 text-amber-800 dark:text-amber-200",
  dominado: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
  firme: "bg-orange-600 text-white",
};

/** Cuándo se enciende cada estrella nueva (en segundos): la primera a los 0,25 y las demás cada 0,28. */
const retrasoEstrella = (k: number) => 0.25 + k * 0.28;

export function EstadoChip({ estado }: { estado: EstadoObjetivo }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${COLOR_ESTADO[estado]}`}>{NOMBRE_ESTADO[estado]}</span>;
}

export function Estrellas({ n, antes = n, grande = false }: { n: number; antes?: number; grande?: boolean }) {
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
            transition={{ type: "spring", stiffness: 260, damping: 14, delay: nueva ? retrasoEstrella(i - antes) : 0 }}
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
      return;
    }
    const c = animate(0, puntaje, { duration: 1.15, delay: 0.3, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setVisto(Math.round(v)) });
    return () => c.stop();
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

export function Resultado({
  r,
  intento,
  puntos,
  logro = null,
  marca = null,
  alEstallar,
  alSalir,
  alOtraVez,
}: {
  r: ResultadoPractica;
  intento: IntentoVista;
  puntos?: number;
  /** Lo que logró en la modalidad (el premio del concurso, si escapó de la sala…): solo puntos. */
  logro?: string | null;
  /** Aciertos, mejor racha y tiempo (solo si hizo toda la práctica de una vez). */
  marca?: Marca | null;
  /** Las chispas del reproductor (llueven si domina). */
  alEstallar?: (x: number, y: number, fuerza: number, tono: number) => void;
  alSalir: () => void;
  alOtraVez?: () => void;
}) {
  const quieto = useReducedMotion();
  const { info } = useIdioma();
  const anillo = useRef<HTMLDivElement>(null);
  const [compartir, setCompartir] = useState(false);
  const conEstrellas = r.modo === "guiada" || r.modo === "cuenta";
  const meta = r.modo === "reto" ? PRACTICAS.retoDomina : PRACTICAS.domina;
  const domina = r.puntaje >= meta;

  // las campanitas de las estrellas nuevas (cuando cada una se enciende) y después el acorde final
  useEffect(() => {
    const nuevas = conEstrellas ? Math.max(0, r.estrellas - r.antes) : 0;
    const relojes: number[] = [];
    for (let k = 0; k < nuevas; k++) relojes.push(window.setTimeout(() => sonarEstrella(r.antes + k), (retrasoEstrella(k) + 0.12) * 1000));
    relojes.push(window.setTimeout(() => sonarFinal(r.estrellas), nuevas ? (retrasoEstrella(nuevas) + 0.15) * 1000 : 150));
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
            : "Sigue practicando"
        : r.modo === "mision"
          ? r.puntaje >= PRACTICAS.domina
            ? "¡Misión cumplida!"
            : "Misión a medias"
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
          : `Para dominarla necesitas ${PRACTICAS.domina} o más. Repasa lo que faltó y vuelve a intentarlo cuando quieras: vale la mejor.`
        : r.modo === "mision"
          ? "Juntaste lo de todas las lecciones de la materia."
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
            <Estrellas n={r.estrellas} antes={r.antes} grande />
          ) : (
            <span className="inline-flex w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-red-500 text-white items-center justify-center shadow-lg">
              <Flame className="w-8 h-8" fill="currentColor" fillOpacity={0.3} />
            </span>
          )}
        </div>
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
        <p className="mt-3 text-[15px] text-muted-foreground max-w-sm mx-auto">{mensaje}</p>
        {r.modo === "cuenta" && r.mejor != null && <p className="mt-1 text-sm font-semibold">Tu mejor nota en esta lección: {r.mejor}</p>}
        {r.modo === "mision" && intento.cierre && r.puntaje >= PRACTICAS.domina && (
          <p className="mt-4 rounded-2xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 p-4 text-[15px] leading-relaxed" data-testid="cierre-mision" data-solo-fijos>
            {intento.cierre}
          </p>
        )}
        {r.modo === "mision" && r.mejor != null && <p className="mt-2 text-sm font-semibold">Tu mejor misión: {r.mejor}</p>}
        {r.modo === "reto" && r.mejor != null && <p className="mt-1 text-sm font-semibold">Tu mejor reto en esta lección: {r.mejor}</p>}
        {r.modo === "reto" && r.extra && r.extra.ahora > r.extra.antes && (
          <p className="mt-4 rounded-2xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 p-4 text-[15px] font-semibold" data-testid="resultado-extra">
            +{r.extra.ahora - r.extra.antes} puntos extra: tu nota de la materia ahora es {r.extra.nota}.
          </p>
        )}
      </motion.div>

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

      {r.medallas.length > 0 && (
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
          <Link href={r.siguiente.href} onClick={alSalir} className={`h-12 rounded-2xl font-bold flex items-center justify-center ${otraPrimero ? "border-2 border-border" : "text-white bg-gradient-to-r from-amber-500 to-orange-600"}`}>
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
