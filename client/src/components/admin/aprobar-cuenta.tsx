/**
 * Una solicitud de cuenta: lo que pidió ser la persona y el botón para aprobarla con ese rol o con otro (24-dic).
 * Mientras no se aprueba, la persona solo puede estudiar en la academia (server/cuenta-en-revision.ts). Los roles de
 * administración no están aquí: se dan después, en Miembros, con su confirmación (SelectorDeRol).
 */
import { useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAprobarUsuario } from "@/hooks/use-users";
import "./personas-piezas";
import { GRUPOS_DE_ROLES, ROLES, ROLES_ADMIN_WEB, detalleDeRol, type RolId } from "@shared/roles";

type Cuenta = { id: number; role: string; displayName?: string | null; username: string };

const GRUPOS = [...GRUPOS_DE_ROLES].filter((g) => !g.roles.some((r) => ROLES_ADMIN_WEB.includes(r.id))).reverse();

export function AprobarCuenta({ usuario, alRechazar, rechazando }: { usuario: Cuenta; alRechazar?: () => void; rechazando?: boolean }) {
  const aprobar = useAprobarUsuario();
  const [rol, setRol] = useState(usuario.role);
  const nombre = usuario.displayName || usuario.username;
  const suyo = aprobar.isPending && aprobar.variables?.id === usuario.id;
  return (
    <div className="space-y-2" data-testid={`aprobar-cuenta-${usuario.id}`}>
      <div className="flex items-center gap-2.5">
        <span className="shrink-0 text-[13px] font-medium text-muted-foreground">Aprobar como</span>
        <Select value={rol} onValueChange={setRol}>
          <SelectTrigger className="ps-elegir h-11 min-w-0 flex-1 md:h-9" aria-label={`Rol para ${nombre}`} data-testid={`rol-aprobar-${usuario.id}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {GRUPOS.map((g) => (
              <SelectGroup key={g.nombre}>
                <SelectLabel className="text-[11px] uppercase tracking-wide text-muted-foreground">{g.nombre}</SelectLabel>
                {g.roles.map((r) => (
                  <SelectItem key={r.id} value={r.id}>{ROLES[r.id]}</SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p className="max-w-md text-xs leading-snug text-muted-foreground">{detalleDeRol(rol as RolId)}</p>
      <div className={`grid gap-2 ${alRechazar ? "grid-cols-[1.35fr_1fr]" : ""}`}>
        <button type="button" className="ps-boton h-11!" onClick={() => aprobar.mutate({ id: usuario.id, role: rol })} disabled={aprobar.isPending} data-testid={`button-approve-${usuario.id}`}>
          {suyo ? <Loader2 className="animate-spin" aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />} Aprobar
        </button>
        {alRechazar && (
          <button type="button" className="ps-suave h-11!" data-tono="mal" onClick={alRechazar} disabled={rechazando} data-testid={`button-reject-${usuario.id}`}>
            <XCircle aria-hidden="true" /> Rechazar
          </button>
        )}
      </div>
    </div>
  );
}
