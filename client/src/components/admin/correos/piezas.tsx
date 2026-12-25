// Las piezas pequeñas de los correos listos: la vista previa, la etapa de una persona y cómo terminó un envío.
import { useEffect, useRef } from "react";
import { AlertTriangle, BookOpen, BookPlus, CheckCircle2, ClipboardCheck, Clock, Flag, Flame, MailQuestion, MailX, Pause, TimerOff, UserPlus, type LucideIcon } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { iniciales } from "@/lib/iniciales";
import { NOMBRE_ETAPA, plantillaDe, type CorreoEnviado, type EtapaPersona, type PersonaCorreo } from "@shared/correos";
import "@/components/academia/direccion/alumnos.css";
import "../personas.css";

/** El correo tal como llega, aparte de los estilos de la página. Es solo para mirar: sus enlaces no se abren. */
export function VistaPrevia({ html, texto }: { html: string; texto: string }) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    (el.shadowRoot ?? el.attachShadow({ mode: "open" })).innerHTML = html;
  }, [html]);
  return (
    <div className="overflow-hidden rounded-2xl shadow-[0_0_0_1px_#0000000f,0_10px_24px_-16px_#0000004d]" data-testid="correo-vista-previa">
      <div ref={caja} inert className="block" />
      <p className="sr-only">{texto}</p>
    </div>
  );
}

/** El paso del camino en que va una persona, o que le falta confirmar su correo. */
export type PasoPersona = EtapaPersona | "sin-verificar";
/** Cómo se ve cada paso en todas las listas: su color (data-s, en alumnos.css), su icono y su nombre corto. */
export const ASPECTO_ETAPA: Record<PasoPersona, { s: string; icono: LucideIcon; corto: string }> = {
  "sin-inscribirse": { s: "mirar", icono: UserPlus, corto: "Sin inscribirse" },
  "sin-materia": { s: "mirar", icono: BookPlus, corto: "Sin materia" },
  "sin-empezar": { s: "sin-empezar", icono: BookOpen, corto: "Sin empezar" },
  "en-pausa": { s: "atender", icono: TimerOff, corto: "Dejó de estudiar" },
  examen: { s: "sin-empezar", icono: ClipboardCheck, corto: "Le falta el examen" },
  "otra-materia": { s: "graduado", icono: Flag, corto: "Aprobó, sin otra" },
  estudiando: { s: "al-dia", icono: Flame, corto: "Estudiando" },
  aparte: { s: "pausa", icono: Pause, corto: "Retiro, pausa o graduación" },
  "sin-verificar": { s: "pausa", icono: MailQuestion, corto: "Correo sin confirmar" },
};

/** En qué parte del camino va: «Sin inscribirse en la academia», «Estudiando»… */
export function ChipEtapa({ etapa, className = "", corto = false }: { etapa: EtapaPersona; className?: string; corto?: boolean }) {
  const { s, icono: Icono, corto: breve } = ASPECTO_ETAPA[etapa];
  return <span className={`pa-chip ${className}`} data-s={s} data-etapa={etapa} title={corto ? NOMBRE_ETAPA[etapa] : undefined}><Icono aria-hidden="true" />{corto ? breve : NOMBRE_ETAPA[etapa]}</span>;
}

/** Lo mismo con su nombre corto, en una tabla de cuentas. A quien administra la web no le falta inscribirse: no se le marca. */
export function EtapaDe({ p, className }: { p?: PersonaCorreo; className?: string }) {
  return !p || (p.administra && p.etapa === "sin-inscribirse") ? null : <ChipEtapa etapa={p.etapa} className={className} corto />;
}

export function FotoPersona({ p, className = "h-10 w-10" }: { p: Pick<PersonaCorreo, "nombre" | "avatar">; className?: string }) {
  return (
    <Avatar className={`shrink-0 ${className}`}>
      {p.avatar && <AvatarImage src={p.avatar} alt="" />}
      <AvatarFallback className="bg-[var(--ac-pri-suave)] text-xs font-bold text-[var(--ac-pri-texto)]">{iniciales(p.nombre)}</AvatarFallback>
    </Avatar>
  );
}

const fechaCorta = new Intl.DateTimeFormat("es", { day: "numeric", month: "short" });
const horaCorta = new Intl.DateTimeFormat("es", { hour: "numeric", minute: "2-digit" });
/** «hoy a las 10:32», «ayer», «22 dic». */
export function cuandoFue(iso: string, ahora = new Date()): string {
  const f = new Date(iso);
  const dias = Math.round((new Date(ahora.toDateString()).getTime() - new Date(f.toDateString()).getTime()) / 86_400_000);
  if (dias <= 0) return `hoy a las ${horaCorta.format(f)}`;
  return dias === 1 ? "ayer" : fechaCorta.format(f);
}

/** Cómo terminó un correo: enviado, en camino, no salió o por WhatsApp. */
export function EstadoEnvio({ c }: { c: Pick<CorreoEnviado, "estado" | "error"> }) {
  if (c.estado === "fallo") return <span className="inline-flex items-start gap-1 text-ac-mal-t"><MailX className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> No salió{c.error ? `: ${c.error}` : ""}</span>;
  if (c.estado === "en-cola") return <span className="inline-flex items-center gap-1 text-ac-casi-t"><Clock className="h-3.5 w-3.5" aria-hidden="true" /> En camino</span>;
  if (c.estado === "whatsapp") return <span className="inline-flex items-center gap-1 text-ac-bien-t"><SiWhatsapp className="h-3.5 w-3.5" aria-hidden="true" /> Por WhatsApp</span>;
  return <span className="inline-flex items-center gap-1 text-ac-bien-t"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Enviado</span>;
}

/** Lo que ya recibió una persona: qué correo, cuándo, cómo terminó y lo que hizo después. */
export function ListaRecibidos({ correos }: { correos: CorreoEnviado[] }) {
  return (
    <ul className="ps-hueco" data-testid="correos-recibidos">
      {correos.map((c) => (
        <li key={c.id} className="py-2 text-sm">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-medium">{plantillaDe(c.plantilla)?.id === "propio" ? c.asunto : plantillaDe(c.plantilla)?.nombre ?? c.asunto}</span>
            <span className="text-xs text-muted-foreground">{cuandoFue(c.cuando)}</span>
          </span>
          <span className="mt-0.5 flex flex-wrap gap-x-3 text-xs">
            <EstadoEnvio c={c} />
            {c.resultado && <span className="font-semibold text-ac-bien-t">{c.resultado}</span>}
            {!c.por && <span className="text-muted-foreground">salió solo</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Cuando a la web le falta la clave del servicio de correo. */
export function CorreoSinConectar({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-start gap-2.5 rounded-2xl bg-ac-casi-f p-3.5 text-sm text-ac-casi-t ${className}`} role="note" data-testid="correo-sin-conectar">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p><strong>El correo de la web no está conectado.</strong> Falta la clave de Resend (RESEND_API_KEY) en Render. Mientras tanto puedes mandar estos mismos mensajes por WhatsApp.</p>
    </div>
  );
}
