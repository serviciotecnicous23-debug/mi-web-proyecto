// Las piezas pequeñas de la casa del alumno (25-dic-2026): el aro que se llena, los tramos (uno por cosa hecha), la
// medalla con su nota y el título de cada parte. Los estilos y los colores de cada nivel están en salon.css.
import type { ReactNode } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2, ChevronRight } from "lucide-react";
import type { AcademiaEstado, MateriaResumen, Medalla } from "@shared/academia-base";
import "./salon.css";

/** El color de una materia es el de su nivel; las de una especialidad llevan el violeta de la academia (0). */
export const tonoDe = (m: { nivel: number | null } | null | undefined): number => m?.nivel ?? 0;

/** Un aro que se llena hasta `pct` (0 a 100), alrededor de una foto o de un número. */
export function Aro({ pct, tam, grosor = 5, color = "var(--niv)", children }: { pct: number; tam: number; grosor?: number; color?: string; children?: ReactNode }) {
  const quieto = useReducedMotion();
  const r = (tam - grosor) / 2;
  const largo = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, pct)) / 100;
  return (
    <span className="sa-aro" style={{ width: tam, height: tam }}>
      <svg width={tam} height={tam} viewBox={`0 0 ${tam} ${tam}`} aria-hidden>
        <circle className="sa-aro-pista" cx={tam / 2} cy={tam / 2} r={r} strokeWidth={grosor} />
        {v > 0 && (
          <motion.circle
            cx={tam / 2}
            cy={tam / 2}
            r={r}
            strokeWidth={grosor}
            stroke={color}
            strokeDasharray={largo}
            initial={quieto ? false : { strokeDashoffset: largo }}
            animate={{ strokeDashoffset: largo * (1 - v) }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          />
        )}
      </svg>
      {children}
    </span>
  );
}

/** Un tramo por cada cosa: llenos los hechos y, a medias, el que sigue. `children`, lo que se lee al lado. */
export function Tramos({ hechos, de, sigue = false, etiqueta, children }: { hechos: number; de: number; sigue?: boolean; etiqueta: string; children?: ReactNode }) {
  return (
    <div className="sa-tramos" role="progressbar" aria-valuemin={0} aria-valuemax={de} aria-valuenow={hechos} aria-label={etiqueta}>
      {Array.from({ length: de }, (_, i) => (
        <i key={i} data-si={i < hechos || undefined} data-sigue={(sigue && i === hechos) || undefined} />
      ))}
      {children && <span>{children}</span>}
    </div>
  );
}

/** La medalla de una materia aprobada: su nota, con el metal que ganó (sin nota: convalidada, con su visto). */
export function MedallaNota({ nota, medalla }: { nota: number | null; medalla: Medalla | null }) {
  return (
    <span className="sa-medalla" data-medalla={medalla ?? undefined} aria-label={nota != null ? `Nota ${nota} de 100` : "Convalidada"}>
      {nota ?? <CheckCircle2 aria-hidden />}
    </span>
  );
}

/** El título de una parte de la página, con su enlace a la derecha. */
export function TituloSalon({ id, children, href, enlace, testId }: { id: string; children: ReactNode; href?: string; enlace?: string; testId?: string }) {
  return (
    <div className="sa-titulo">
      <h2 id={id} tabIndex={-1}>{children}</h2>
      {href && (
        <Link href={href} className="sa-ver" data-testid={testId}>
          <span>{enlace}</span> <ChevronRight aria-hidden />
        </Link>
      )}
    </div>
  );
}

/** Dónde está una materia en el plan: «Nivel 1 · Materia 6», o el nombre de su especialidad. */
export function lugarDe(e: Pick<AcademiaEstado, "niveles" | "especialidades">, id: string): { nivel: number; nombre: string; n: number } | null {
  for (const n of e.niveles) {
    const i = n.materias.findIndex((m) => m.id === id);
    if (i >= 0) return { nivel: n.n, nombre: `Nivel ${n.n}`, n: i + 1 };
  }
  for (const x of e.especialidades) {
    const i = x.materias.findIndex((m) => m.id === id);
    if (i >= 0) return { nivel: 0, nombre: x.nombre, n: i + 1 };
  }
  return null;
}

/** Todas las materias del plan, las de los niveles primero. */
export const todasLasMaterias = (e: Pick<AcademiaEstado, "niveles" | "especialidades">): MateriaResumen[] => [
  ...e.niveles.flatMap((n) => n.materias),
  ...e.especialidades.flatMap((x) => x.materias),
];
