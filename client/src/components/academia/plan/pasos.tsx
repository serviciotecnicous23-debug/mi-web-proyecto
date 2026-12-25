// Lo que pide un nivel, o una especialidad, para completarse: un paso por renglón, con cómo va (25-dic-2026). Tocarlo
// lleva a donde se hace; lo que toca ahora va en dorado. Qué toca lo decide shared/academia-plan.ts.
import { Award, BookOpen, Check, ChevronRight, Clock, ClipboardCheck, GraduationCap, HandHeart, HeartHandshake, Lock, MessageCircleHeart, Mic, PenLine, ScrollText, Sprout, Users, Video, type LucideIcon } from "lucide-react";
import type { PasoPlan } from "@shared/academia-plan";
import { IrAlPaso } from "@/components/academia/ruta-materia";
import { Tramos } from "@/components/academia/salon/piezas";
import "@/components/academia/salon/salon.css";
import "./plan.css";

/** El ícono de cada paso, por lo que se hace en él. */
export const ICONO_PLAN: Record<string, LucideIcon> = {
  materias: BookOpen,
  integral: ClipboardCheck,
  versiculos: ScrollText,
  evangelismo: MessageCircleHeart,
  servicio: HandHeart,
  practica: HeartHandshake,
  ensenanza: Video,
  consolidacion: Sprout,
  sermon: Mic,
  proyecto: GraduationCap,
  acompanar: Users,
  pacto: HandHeart,
  trabajo: PenLine,
  certificado: Award,
};

export function PasosDelPlan({ pasos, toca, testId }: { pasos: PasoPlan[]; /** El `id` del que toca ahora. */ toca?: string; testId?: string }) {
  return (
    <ul className="sa-tarjeta pl-pasos" data-testid={testId}>
      {pasos.map((p) => {
        const Icono = ICONO_PLAN[p.id] ?? Award;
        const cuerpo = (
          <>
            <i aria-hidden>{p.estado === "hecho" ? <Check strokeWidth={3} /> : p.estado === "espera" ? <Clock /> : p.estado === "cerrado" ? <Lock /> : <Icono />}</i>
            <span>
              <strong>{p.titulo}</strong>
              {p.detalle && <small>{p.detalle}</small>}
              {p.tramos && <Tramos hechos={p.tramos.hechos} de={p.tramos.de} etiqueta={p.detalle} />}
            </span>
            {p.id === toca ? <span className="sa-toca">Te toca</span> : p.href ? <ChevronRight aria-hidden /> : null}
          </>
        );
        return (
          <li key={p.id} data-estado={p.estado} data-toca={p.id === toca || undefined} data-hecho={p.estado === "hecho"} data-testid={`requisito-${p.id}`}>
            {p.href ? <IrAlPaso href={p.href} className="pl-paso">{cuerpo}</IrAlPaso> : <div className="pl-paso">{cuerpo}</div>}
          </li>
        );
      })}
    </ul>
  );
}
