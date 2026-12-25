/**
 * Las cuentas que esperan la aprobación de la Administración (Personas → Solicitudes). Mientras tanto cada persona ya
 * puede inscribirse en la academia y estudiar, y nada más (server/cuenta-en-revision.ts). Cada tarjeta dice qué pidió
 * ser, y arriba se pueden aprobar juntas las que solo piden ser miembros: quien pide ser maestro se decide aparte.
 */
import { CheckCircle2, Eye, Loader2, Mail, MailCheck, MailQuestion } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AprobarCuenta } from "@/components/admin/aprobar-cuenta";
import type { Confirmacion } from "@/components/confirmar";
import { useAprobarMiembros } from "@/hooks/use-users";
import { ROLES } from "@shared/roles";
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
    <Card>
      <CardHeader>
        <CardTitle>Solicitudes pendientes</CardTitle>
        <CardDescription>
          Ya pueden inscribirse en la academia y estudiar. La comunidad, los mensajes, los juegos en línea y las funciones de maestro se abren cuando las apruebas.
        </CardDescription>
        {miembros > 1 && (
          <Button
            variant="outline"
            className="mt-2 h-11 w-full sm:w-fit"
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
            {aprobarMiembros.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-1.5 h-4 w-4" />}
            Aprobar a los que piden ser miembros ({miembros})
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-0">
        {cargando ? (
          <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
        ) : cuentas.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">No hay solicitudes pendientes.</div>
        ) : (
          <ul className="divide-y divide-border border-t border-border" data-testid="tarjetas-solicitudes">
            {orden.map((u) => (
              <li key={u.id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-6 md:px-6" data-testid={`tarjeta-pending-${u.id}`}>
                <div className="flex min-w-0 items-start gap-3">
                  <Avatar className="h-11 w-11 shrink-0">
                    {u.avatarUrl && <AvatarImage src={u.avatarUrl} alt="" />}
                    <AvatarFallback className="bg-primary/5 text-xs text-primary">{nombreDe(u).slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold leading-snug">{nombreDe(u)}</p>
                    <p className="break-words text-xs text-muted-foreground">
                      {[`@${u.username}`, u.phone, u.country ? withAccents(u.country) : null].filter(Boolean).join(" · ")}
                    </p>
                    {u.email && (
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        {u.emailVerified ? <MailCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-label="Correo verificado" /> : <MailQuestion className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-label="Correo sin verificar" />}
                        <span className="min-w-0 break-all">{u.email}</span>
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-muted-foreground">
                      <span>Pide ser</span>
                      <Badge variant={esMiembro(u) ? "outline" : "default"} data-testid={`rol-pedido-${u.id}`}>{ROLES[u.role as keyof typeof ROLES] || u.role}</Badge>
                      <span>{u.createdAt ? new Date(u.createdAt).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }) : ""}</span>
                      <Button variant="ghost" size="sm" className="h-9 px-2 text-xs" onClick={() => alVer(u.id)} data-testid={`ver-pending-${u.id}`}>
                        <Eye className="mr-1 h-4 w-4" /> Ver
                      </Button>
                      <Button variant="ghost" size="sm" className="h-9 px-2 text-xs" onClick={() => alEscribir(u.id)} data-testid={`correo-pending-${u.id}`}>
                        <Mail className="mr-1 h-4 w-4" /> Escribirle
                      </Button>
                    </div>
                  </div>
                </div>
                <AprobarCuenta
                  usuario={u}
                  rechazando={rechazando}
                  alRechazar={() => confirmar({ titulo: "¿Rechazar esta solicitud?", detalle: `Se borra la cuenta de ${nombreDe(u)}. No se puede deshacer.`, boton: "Sí, rechazarla", accion: () => alRechazar(u.id) })}
                />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
