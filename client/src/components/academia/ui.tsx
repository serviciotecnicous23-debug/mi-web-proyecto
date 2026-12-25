// Piezas comunes de las pantallas de la academia: medallas, avance, estados y avisos (los bloques de una lección están en
// leccion/bloques.tsx).
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2, GraduationCap, Lock, ShieldCheck } from "lucide-react";
import { Layout } from "@/components/layout";
import { EmblemaAcademia } from "./emblema";
import { LEMA, NOMBRE_MEDALLA, calificacion, type EstadoMateria, type Medalla } from "@shared/academia-base";
import "@/components/academia/salon/salon.css";

// El número va con el color del texto del tema (se lee en claro y en oscuro); la medalla la dan el aro y el fondo.
const COLOR_MEDALLA: Record<Medalla, { aro: string; fondo: string }> = {
  oro: { aro: "#c9a227", fondo: "rgba(201,162,39,.18)" },
  plata: { aro: "#a8b0ba", fondo: "rgba(168,176,186,.2)" },
  bronce: { aro: "#b4743c", fondo: "rgba(180,116,60,.18)" },
};

/** La nota con su medalla académica (oro desde 95, plata desde 85, bronce desde 70). */
export function NotaMedalla({ nota, medalla, grande = false }: { nota: number; medalla: Medalla | null; grande?: boolean }) {
  const c = medalla ? COLOR_MEDALLA[medalla] : null;
  const tam = grande ? "w-24 h-24 text-3xl" : "w-12 h-12 text-base";
  return (
    <div className="flex items-center gap-3" data-testid="nota-medalla">
      <div
        className={`${tam} rounded-full flex items-center justify-center font-display font-bold shrink-0 text-foreground`}
        style={{ border: `3px solid ${c?.aro ?? "rgba(148,148,148,.5)"}`, background: c?.fondo ?? "transparent" }}
        aria-label={`Nota ${nota} de 100`}
      >
        {nota}
      </div>
      <div className="leading-tight">
        <p className={grande ? "text-xl font-semibold" : "text-sm font-semibold"}>{calificacion(nota)}</p>
        {medalla && <p className="text-xs text-muted-foreground">{NOMBRE_MEDALLA[medalla]}</p>}
      </div>
    </div>
  );
}

/** Una barra de avance que se llena al aparecer (quieta si el teléfono pide menos movimiento). */
export function BarraAvance({ valor, de, etiqueta }: { valor: number; de: number; etiqueta?: string }) {
  const pct = de ? Math.round((100 * valor) / de) : 0;
  const quieto = useReducedMotion();
  return (
    <div className="w-full" role="progressbar" aria-valuemin={0} aria-valuemax={de} aria-valuenow={valor} aria-label={etiqueta ?? `${valor} de ${de}`}>
      <div className="h-2.5 rounded-full bg-ac-sup-2 overflow-hidden">
        {/* (13-dic) lo hecho brilla y un reflejo corre por encima (styles.css, av-barra) */}
        <motion.div
          className={`h-full rounded-full ${pct > 0 ? "av-barra" : ""}`}
          initial={quieto ? false : { width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 70, damping: 18, delay: 0.15 }}
          style={{ background: "linear-gradient(90deg, var(--ac-pri), color-mix(in oklab, var(--ac-pri) 62%, #fff))" }}
        />
      </div>
      {etiqueta && <p className="text-xs text-muted-foreground mt-1">{etiqueta}</p>}
    </div>
  );
}

/** El encabezado de cada fila de un cuadro, con la letra del texto (no la de los th de styles.css). */
const FILA_NORMAL = { fontFamily: "inherit", fontSize: "inherit", letterSpacing: "normal", textTransform: "none" } as const;

const ESTADO: Record<EstadoMateria, { texto: string; clase: string }> = {
  "en-preparacion": { texto: "En preparación", clase: "bg-muted text-muted-foreground" },
  disponible: { texto: "Disponible", clase: "bg-ac-pri-suave text-ac-pri-texto" },
  "en-curso": { texto: "En curso", clase: "bg-ac-info-f text-ac-info-t" },
  aprobada: { texto: "Aprobada", clase: "bg-ac-bien-f text-ac-bien-t" },
};
export function ChipEstado({ estado }: { estado: EstadoMateria }) {
  const e = ESTADO[estado];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${e.clase}`}>{estado === "aprobada" ? <CheckCircle2 className="w-3 h-3" /> : estado === "en-preparacion" ? <Lock className="w-3 h-3" /> : null}{e.texto}</span>;
}

/** La inscripción en la academia, con la vuelta a la página donde estaba. */
/** A la inscripción en la academia, directo a la ficha: quien toca «Inscribirme» ya decidió (sin `empezar` sale primero la bienvenida). `volver`: a dónde regresa al terminar. */
export const enlaceInscripcion = (volver?: string) => `/academia/inscripcion?empezar=1${volver ? `&volver=${encodeURIComponent(volver)}` : ""}`;

/** Para quien todavía no se inscribió en la academia: sin inscripción se lee, pero no se guarda el avance. */
export function AvisoInscripcion({ texto, volver, boton = "Inscribirme" }: { texto: string; volver?: string; boton?: string }) {
  return (
    <div className="sa">
      <div className="sa-aviso" data-boton="" role="note" data-testid="aviso-inscripcion">
        <i aria-hidden><ShieldCheck /></i>
        <span>{texto}</span>
        <Link href={enlaceInscripcion(volver)} className="sa-boton"><span>{boton}</span></Link>
      </div>
    </div>
  );
}

export function AvisoVistaPrevia() {
  return (
    <div className="sa max-w-6xl mx-auto px-4 mt-6">
      <div className="sa-aviso" role="note" data-testid="academia-vista-previa">
        <i aria-hidden><ShieldCheck /></i>
        <span>
          <strong>Vista previa.</strong> La academia está cerrada al público: por ahora la ven solo la Administración y, para consultar, los maestros y
          las iglesias aliadas. La Administración la abre para todos desde su panel.
        </span>
      </div>
    </div>
  );
}

export function PantallaCerrada({ mensaje }: { mensaje?: string }) {
  return (
    <Layout>
      <section className="relative overflow-hidden section-aurora py-24">
        <div className="relative z-10 max-w-2xl mx-auto px-4 text-center">
          <GraduationCap className="w-12 h-12 mx-auto text-ac-fuego mb-5" />
          <h1 className="titulo-academia text-3xl md:text-4xl mb-4">
            Academia <span className="fire-text">Avivando el Fuego</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-6">{mensaje ?? "La academia abre muy pronto."}</p>
          <p className="accent-serif text-xl">«{LEMA.frase}»</p>
          <p className="data-label mt-2">{LEMA.ref}</p>
        </div>
      </section>
    </Layout>
  );
}

export function Cargando() {
  return (
    <Layout>
      {/* (13-dic) el emblema vivo de la academia mientras carga */}
      <div className="min-h-[50vh] flex items-center justify-center" role="status" aria-label="Cargando">
        <EmblemaAcademia animado className="w-16 h-16 drop-shadow-[0_0_18px_rgba(249,115,22,0.35)]" />
      </div>
    </Layout>
  );
}
