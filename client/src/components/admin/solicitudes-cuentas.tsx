/**
 * Las cuentas que esperan la aprobación de la Administración (Personas → Solicitudes). Mientras tanto cada persona ya
 * puede inscribirse en la academia y estudiar, y nada más (server/cuenta-en-revision.ts). Cada tarjeta dice qué pidió
 * ser, y arriba se pueden aprobar juntas las que solo piden ser miembros: quien pide ser maestro se decide aparte.
 */
import { AtSign, CalendarDays, CheckCircle2, Eye, Loader2, Mail, MailCheck, MailQuestion, MapPin, Phone, UserCheck } from "lucide-react";
import { AprobarCuenta } from "@/components/admin/aprobar-cuenta";
import { FotoDeCuenta, RolDe } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { useAprobarMiembros } from "@/hooks/use-users";
import { withAccents } from "@shared/labels";

export type CuentaEnRevision = {
  id: number; username: string; displayName?: string | null; avatarUrl?: string | null; role: string;
  email?: string | null; emailVerified?: boolean | null; phone?: string | null; country?: string | null; createdAt?: string | null;
};
type Confirmar = (c: Confirmacion) => void;

const esMiembro = (u: CuentaEnRevision) => u.role === "miembro" || u.role === "usuario";
const nombreDe = (u: CuentaEnRevision) => u.displayName || u.username;

export function SolicitudesDeCuentas({ cuentas, cargando, confirmar, alRechazar, rechazando, alVer, alEscribir }: {
  cuentas: CuentaEnRevision[]; cargando: boolean; confirmar: Confirmar; alRechazar: (id: number) => void; rechazando: boolean; alVer: (id: number) => void;
  /** Abre los correos listos para esa persona. */
  alEscribir: (id: number) => void;
}) {
  const aprobarMiembros = useAprobarMiembros();
  const miembros = cuentas.filter(esMiembro).length;
  const otros = cuentas.length - miembros;
  // quien pide un cargo va primero: es lo que hay que decidir
  const orden = [...cuentas].sort((a, b) => Number(esMiembro(a)) - Number(esMiembro(b)));
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Solicitudes pendientes">
      <header className="ps-parte">
        <i aria-hidden="true"><UserCheck /></i>
        <div>
          <h2>Solicitudes pendientes</h2>
          <p>{cargando ? "Cargando…" : cuentas.length === 0 ? "Nadie espera tu aprobación" : cuentas.length === 1 ? "1 cuenta espera tu aprobación" : `${cuentas.length} cuentas esperan tu aprobación`}</p>
        </div>
      </header>
      {miembros > 1 && (
        <button
          type="button"
          className="ps-boton h-11! w-full sm:w-auto"
          disabled={aprobarMiembros.isPending}
          onClick={() => confirmar({
            titulo: `¿Aprobar a ${miembros} personas?`,
            detalle: otros
              ? "Son las que piden ser miembros. Las que piden ser maestros siguen esperando tu decisión."
              : "Todas piden ser miembros. A cada una le llega el aviso de que su cuenta fue aprobada.",
            boton: "Sí, aprobarlas",
            accion: () => aprobarMiembros.mutate(),
            tono: "normal",
          })}
          data-testid="button-aprobar-miembros"
        >
          {aprobarMiembros.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
          {`Aprobar a los ${miembros} que piden ser miembros`}
        </button>
      )}
      {cargando ? (
        <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /></div>
      ) : cuentas.length === 0 ? (
        <div className="ps-tarjeta flex flex-col items-center gap-2 px-6 py-9 text-center">
          <CheckCircle2 className="h-9 w-9 text-ac-bien-b" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">No hay solicitudes pendientes.</p>
        </div>
      ) : (
        <>
          <ul className="grid gap-2.5 lg:grid-cols-2" data-testid="tarjetas-solicitudes">
            {orden.map((u) => (
              <li key={u.id} className="ps-solicitud" data-testid={`tarjeta-pending-${u.id}`}>
                <div className="flex items-start gap-3">
                  <FotoDeCuenta u={u} tam={48} />
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold leading-tight">{nombreDe(u)}</p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">Pide ser <RolDe rol={u.role} className="ps-pide" testId={`rol-pedido-${u.id}`} /></p>
                  </div>
                  <span className="flex shrink-0 gap-2">
                    <button type="button" className="ps-redondo" onClick={() => alVer(u.id)} aria-label={`Ver todo sobre ${nombreDe(u)}`} title="Ver todo" data-testid={`ver-pending-${u.id}`}><Eye aria-hidden="true" /></button>
                    <button type="button" className="ps-redondo" onClick={() => alEscribir(u.id)} aria-label={`Escribirle a ${nombreDe(u)}`} title="Escribirle" data-testid={`correo-pending-${u.id}`}><Mail aria-hidden="true" /></button>
                  </span>
                </div>
                <p className="ps-datos">
                  <span><AtSign aria-hidden="true" />{u.username}</span>
                  {u.email && (
                    <span>
                      {u.emailVerified ? <MailCheck className="text-ac-bien-b opacity-100!" aria-label="Correo confirmado" /> : <MailQuestion className="text-ac-casi-b opacity-100!" aria-label="Correo sin confirmar" />}
                      {u.email}
                    </span>
                  )}
                  {u.phone && <a href={`tel:${u.phone.replace(/[^\d+]/g, "")}`}><Phone aria-hidden="true" />{u.phone}</a>}
                  {u.country && <span><MapPin aria-hidden="true" />{withAccents(u.country)}</span>}
                  {u.createdAt && <span><CalendarDays aria-hidden="true" />{new Date(u.createdAt).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })}</span>}
                </p>
                <div className="ps-bloque">
                  <AprobarCuenta
                    usuario={u}
                    rechazando={rechazando}
                    alRechazar={() => confirmar({ titulo: "¿Rechazar esta solicitud?", detalle: `Se borra la cuenta de ${nombreDe(u)}. No se puede deshacer.`, boton: "Sí, rechazarla", accion: () => alRechazar(u.id) })}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="text-xs leading-relaxed text-muted-foreground">Ya pueden inscribirse en la academia y estudiar. La comunidad, los mensajes, los juegos en línea y las funciones de maestro se abren cuando las apruebas.</p>
        </>
      )}
    </section>
  );
}
