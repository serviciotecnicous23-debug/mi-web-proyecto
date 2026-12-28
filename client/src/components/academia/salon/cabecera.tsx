// Quién soy en la academia (25-dic-2026): el saludo según la hora, mi foto con lo que llevo de mi nivel alrededor y mi
// semana de estudio. Cada día que estudié está encendido; al tocar la semana salen los minutos de cada día y la meta,
// que elige el alumno. Reemplaza la tarjeta plegada «Tu tiempo de estudio», que estaba al final del salón.
import { useId, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, ChevronDown, Flame, HeartHandshake } from "lucide-react";
import type { AcademiaEstado } from "@shared/academia-base";
import type { Aspecto } from "@shared/academia-personaje";
import { META_ESTUDIO, type EstudioVista } from "@shared/academia-salon";
import { BotonMensajes } from "@/components/academia/cartelera";
import { FotoPersonaje } from "@/components/academia/personaje2d";
import { Contador } from "@/components/academia/vivo";
import { nivelActual } from "@/components/academia/salon/mapa-niveles";
import { Aro } from "@/components/academia/salon/piezas";

const letraDia = (dia: string) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { weekday: "narrow", timeZone: "UTC" });
const diaLargo = (dia: string) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
export const horas = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`);

const iniciales = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

/** El nombre va aparte y no se traduce: en otra lengua, «Mateo» salía «Matteo» (los maestros sí tienen el suyo). */
function saludo(nombre: string, nuevo: boolean): ReactNode {
  if (!nombre) return "Mi salón";
  const quien = <span translate="no">{nombre}</span>;
  if (nuevo) return <>¡Hola, {quien}!</>;
  const h = new Date().getHours();
  const dice = h >= 5 && h < 12 ? "Buenos días" : h >= 12 && h < 19 ? "Buenas tardes" : "Buenas noches";
  return <><span>{dice}</span>, {quien}</>;
}

/** Los últimos siete días: encendido el que estudió. Tocarla muestra los minutos y la meta de la semana. */
function MiSemana({ est, racha, gracia, alCambiarMeta }: { est: EstudioVista; racha: number; gracia: boolean; alCambiarMeta: (meta: number) => void }) {
  const [abierta, setAbierta] = useState(false);
  const quieto = useReducedMotion();
  const panel = useId();
  const tope = Math.max(...est.semana.map((d) => d.minutos), 20);
  const cumplida = est.totalSemana >= est.meta;
  return (
    <div className="sa-semana" data-testid="salon-semana">
      <button type="button" className="sa-semana-abrir" onClick={() => setAbierta((a) => !a)} aria-expanded={abierta} aria-controls={panel} data-testid="salon-semana-abrir">
        <span className="sa-semana-dice">
          <span data-testid="salon-racha">
            <Flame className={racha > 0 ? "sa-llama" : ""} aria-hidden />
            {racha > 0 ? (
              <span>
                <b><Contador texto={String(racha)} /></b> <span>{racha === 1 ? "día seguido" : "días seguidos"}</span>
              </span>
            ) : (
              <span>Estudia hoy y enciende tu racha</span>
            )}
          </span>
          <span>
            {cumplida && <CheckCircle2 aria-hidden />}
            <span>{cumplida ? "Meta cumplida" : `${est.totalSemana} de ${est.meta} min`}</span>
            <ChevronDown className={abierta ? "rotate-180" : ""} aria-hidden />
          </span>
        </span>
        <AnimatePresence initial={false}>
          {abierta && (
            <motion.span
              className="block overflow-hidden"
              initial={quieto ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={quieto ? undefined : { height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              aria-hidden
            >
              <span className="sa-barras">
                {est.semana.map((d, i) => (
                  <span key={d.dia} className="sa-barra" data-si={d.minutos > 0 || undefined}>
                    {d.minutos > 0 && <span>{d.minutos}</span>}
                    <motion.i
                      initial={quieto ? false : { height: 0 }}
                      animate={{ height: `${Math.round((58 * d.minutos) / tope)}px` }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.08 + i * 0.035 }}
                    />
                  </span>
                ))}
              </span>
            </motion.span>
          )}
        </AnimatePresence>
        <span className="sa-dias" aria-hidden>
          {est.semana.map((d, i) => {
            const hoy = i === est.semana.length - 1;
            const salvado = gracia && i === est.semana.length - 2;
            return (
              <span key={d.dia} className="sa-dia" data-si={d.minutos > 0 || undefined} data-hoy={hoy || undefined} data-gracia={salvado || undefined}>
                <i>{d.minutos > 0 ? <Flame /> : salvado ? <HeartHandshake /> : null}</i>
                <span>{hoy ? "Hoy" : letraDia(d.dia)}</span>
              </span>
            );
          })}
        </span>
        {/* lo mismo, en palabras, para los lectores de pantalla */}
        <span className="sr-only">
          {est.semana.map((d) => (
            <span key={d.dia}>{`${diaLargo(d.dia)}: ${d.minutos} min.`} </span>
          ))}
        </span>
      </button>
      <div id={panel} hidden={!abierta} className="sa-meta">
        <label className="flex flex-1 items-center justify-between gap-3">
          <span>Mi meta de cada semana</span>
          <select value={est.meta} onChange={(ev) => alCambiarMeta(Number(ev.target.value))} data-testid="salon-meta">
            {[...new Set([...META_ESTUDIO.opciones, est.meta])].sort((a, b) => a - b).map((m) => (
              <option key={m} value={m}>{horas(m)}</option>
            ))}
          </select>
        </label>
        <small>El tiempo se cuenta solo mientras lees, practicas, repasas o das un examen.</small>
      </div>
    </div>
  );
}

export function CabeceraSalon({ e, nombre, foto, aspecto, recien, estudio, alCambiarMeta }: {
  e: AcademiaEstado;
  nombre: string;
  foto?: string | null;
  aspecto: Aspecto | null;
  /** Recién llegado: sin lecciones terminadas todavía. Ve primero qué hacer; su semana, después. */
  recien: boolean;
  estudio?: EstudioVista;
  alCambiarMeta: (meta: number) => void;
}) {
  const nivel = nivelActual(e);
  const aprobadas = nivel ? nivel.materias.filter((m) => m.estado === "aprobada").length : 0;
  const pct = nivel ? (100 * aprobadas) / Math.max(1, nivel.materias.length) : 100;
  const primerNombre = nombre.split(/\s+/)[0] ?? "";
  return (
    <header className="sa-hero" data-nivel={nivel?.n ?? 5} data-testid="salon-encabezado">
      <div className="sa-hero-yo">
        <Link href={aspecto ? "/academia/logros" : "/academia/personaje"} className="sa-yo" aria-label={aspecto ? "Mis logros y mi personaje" : "Crear mi personaje"} data-testid="salon-mi-foto">
          <Aro pct={pct} tam={68} grosor={5} color="#ffc64d">
            {aspecto ? (
              <FotoPersonaje aspecto={aspecto} nombre={nombre} tam={54} />
            ) : foto ? (
              <img src={foto} alt="" className="w-[54px] h-[54px] rounded-full object-cover" />
            ) : (
              <span className="sa-yo-iniciales">{iniciales(nombre || "A")}</span>
            )}
          </Aro>
          {nivel && <span className="sa-yo-n" aria-hidden>{nivel.n}</span>}
        </Link>
        <div className="flex-1 min-w-0">
          <h1 tabIndex={-1} data-guia-foco>{saludo(primerNombre, recien)}</h1>
          <p className="sa-hero-nivel">
            <span>{e.matricula!.estatus.texto}</span>
            {e.matricula!.estatus.honores && <> · <span>Cuadro de honor</span></>}
          </p>
        </div>
        <BotonMensajes />
      </div>
      {!recien && estudio && <MiSemana est={estudio} racha={e.alumno?.racha ?? 0} gracia={!!e.alumno?.graciaHoy} alCambiarMeta={alCambiarMeta} />}
      {e.alumno?.graciaHoy && (
        <p className="px-4 pb-3.5 text-[13px] font-semibold leading-snug text-[#ffe9b8]" data-testid="salon-gracia">
          Ayer no estudiaste: hoy tienes tu día de gracia. Estudia hoy y tu racha sigue.
        </p>
      )}
    </header>
  );
}
