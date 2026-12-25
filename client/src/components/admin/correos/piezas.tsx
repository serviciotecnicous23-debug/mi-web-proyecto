// Las piezas pequeñas de los correos listos: la vista previa, la etapa de una persona y cómo terminó un envío.
import { useEffect, useRef } from "react";
import { AlertTriangle, CheckCircle2, Clock, MailX } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NOMBRE_ETAPA, plantillaDe, type CorreoEnviado, type EtapaPersona, type PersonaCorreo } from "@shared/correos";

/** El correo tal como llega, aparte de los estilos de la página. Es solo para mirar: sus enlaces no se abren. */
export function VistaPrevia({ html, texto }: { html: string; texto: string }) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    (el.shadowRoot ?? el.attachShadow({ mode: "open" })).innerHTML = html;
  }, [html]);
  return (
    <div className="overflow-hidden rounded-2xl border border-border" data-testid="correo-vista-previa">
      <div ref={caja} inert className="block" />
      <p className="sr-only">{texto}</p>
    </div>
  );
}

const COLOR: Record<EtapaPersona, string> = {
  "sin-inscribirse": "border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  "sin-materia": "border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  "sin-empezar": "border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  "en-pausa": "border-rose-500/50 bg-rose-500/10 text-rose-800 dark:text-rose-300",
  examen: "border-sky-500/50 bg-sky-500/10 text-sky-800 dark:text-sky-300",
  "otra-materia": "border-sky-500/50 bg-sky-500/10 text-sky-800 dark:text-sky-300",
  estudiando: "border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  aparte: "border-border bg-muted text-muted-foreground",
};

/** En qué parte del camino va: «Sin inscribirse en la academia», «Estudiando»… */
export function ChipEtapa({ etapa, className = "" }: { etapa: EtapaPersona; className?: string }) {
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${COLOR[etapa]} ${className}`} data-etapa={etapa}>{NOMBRE_ETAPA[etapa]}</span>;
}

/** Lo mismo, en una lista de cuentas. A quien administra la web no le falta inscribirse: no se le marca. */
export function EtapaDe({ p, className }: { p?: PersonaCorreo; className?: string }) {
  return !p || (p.administra && p.etapa === "sin-inscribirse") ? null : <ChipEtapa etapa={p.etapa} className={className} />;
}

export function FotoPersona({ p, className = "h-10 w-10" }: { p: Pick<PersonaCorreo, "nombre" | "avatar">; className?: string }) {
  return (
    <Avatar className={`shrink-0 ${className}`}>
      {p.avatar && <AvatarImage src={p.avatar} alt="" />}
      <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">{p.nombre.slice(0, 2).toUpperCase()}</AvatarFallback>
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
  if (c.estado === "fallo") return <span className="inline-flex items-start gap-1 text-rose-700 dark:text-rose-400"><MailX className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> No salió{c.error ? `: ${c.error}` : ""}</span>;
  if (c.estado === "en-cola") return <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400"><Clock className="h-3.5 w-3.5" aria-hidden="true" /> En camino</span>;
  if (c.estado === "whatsapp") return <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400"><SiWhatsapp className="h-3.5 w-3.5" aria-hidden="true" /> Por WhatsApp</span>;
  return <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Enviado</span>;
}

/** Lo que ya recibió una persona: qué correo, cuándo, cómo terminó y lo que hizo después. */
export function ListaRecibidos({ correos }: { correos: CorreoEnviado[] }) {
  return (
    <ul className="divide-y divide-border rounded-xl border border-border" data-testid="correos-recibidos">
      {correos.map((c) => (
        <li key={c.id} className="px-3.5 py-2.5 text-sm">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-medium">{plantillaDe(c.plantilla)?.id === "propio" ? c.asunto : plantillaDe(c.plantilla)?.nombre ?? c.asunto}</span>
            <span className="text-xs text-muted-foreground">{cuandoFue(c.cuando)}</span>
          </span>
          <span className="mt-0.5 flex flex-wrap gap-x-3 text-xs">
            <EstadoEnvio c={c} />
            {c.resultado && <span className="font-semibold text-emerald-700 dark:text-emerald-400">{c.resultado}</span>}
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
    <div className={`flex items-start gap-2.5 rounded-xl border border-amber-500/50 bg-amber-500/10 p-3.5 text-sm ${className}`} role="note" data-testid="correo-sin-conectar">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
      <p><strong>El correo de la web no está conectado.</strong> Falta la clave de Resend (RESEND_API_KEY) en Render. Mientras tanto puedes mandar estos mismos mensajes por WhatsApp.</p>
    </div>
  );
}
