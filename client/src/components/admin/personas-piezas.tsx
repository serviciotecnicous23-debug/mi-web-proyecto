// Cómo se ve cada cuenta en el panel general (miembros, solicitudes y la ventana de cada persona): su foto con cómo está
// la cuenta en la esquina, y su rol con su icono y su color. Los estilos están en personas.css.
import { useState, type ReactNode } from "react";
import { Clock, GraduationCap, Landmark, ShieldCheck, UserRound, X, type LucideIcon } from "lucide-react";
import { iniciales } from "@/lib/iniciales";
import { GRUPOS_DE_ROLES, ROLES, type RolId } from "@shared/roles";
import "@/components/academia/direccion/alumnos.css";
import "./personas.css";

/** Lo que trae cada cuenta de /api/admin/users. */
export type CuentaPanel = {
  id: number; username: string; displayName?: string | null; avatarUrl?: string | null; role: string; isActive: boolean; pendienteRevision?: boolean;
  email?: string | null; phone?: string | null; cargo?: string | null; country?: string | null;
};

const ASPECTO: Record<string, { clave: string; icono: LucideIcon }> = {
  Administración: { clave: "administra", icono: ShieldCheck },
  Enseñanza: { clave: "ensena", icono: GraduationCap },
  "Iglesias aliadas": { clave: "iglesia", icono: Landmark },
};
/** El color y el icono de un rol, según su grupo (shared/roles.ts). */
export function aspectoDeRol(rol: string): { clave: string; icono: LucideIcon } {
  return ASPECTO[GRUPOS_DE_ROLES.find((g) => g.roles.some((r) => r.id === rol))?.nombre ?? ""] ?? { clave: "comunidad", icono: UserRound };
}

/** El rol con su icono: «Maestro del Ministerio». `className`: ps-rol (en un renglón) o ps-pide (en una etiqueta). */
export function RolDe({ rol, className = "ps-rol", testId }: { rol: string; className?: string; testId?: string }) {
  const { clave, icono: Icono } = aspectoDeRol(rol);
  return <span className={className} data-rol={clave} data-testid={testId}><Icono aria-hidden="true" />{ROLES[rol as RolId] ?? rol}</span>;
}

/** Su foto, o sus iniciales con el color de su rol. En la esquina se marca solo lo que hay que mirar: en revisión o desactivada. */
export function FotoDeCuenta({ u, tam = 44 }: { u: Pick<CuentaPanel, "username" | "displayName" | "avatarUrl" | "role"> & { isActive?: boolean; pendienteRevision?: boolean }; tam?: number }) {
  const [rota, setRota] = useState(false);
  const nombre = u.displayName || u.username;
  return (
    <span className="ps-foto" data-rol={aspectoDeRol(u.role).clave} style={{ width: tam, height: tam }}>
      {u.avatarUrl && !rota
        ? <img src={u.avatarUrl} alt="" loading="lazy" onError={() => setRota(true)} className="h-full w-full rounded-full object-cover" />
        : <span className="flex h-full w-full items-center justify-center rounded-full font-bold" style={{ fontSize: Math.round(tam * 0.33) }} aria-hidden="true">{iniciales(nombre)}</span>}
      {u.isActive === false ? <span className="pa-marca" data-s="retirado"><X aria-hidden="true" /></span> : u.pendienteRevision ? <span className="pa-marca" data-s="mirar"><Clock aria-hidden="true" /></span> : null}
    </span>
  );
}

/** El título de una tarjeta, con su icono. */
export function TituloCuenta({ icono: Icono, children, nota }: { icono: LucideIcon; children: ReactNode; nota?: ReactNode }) {
  return (
    <div className="pa-titulo">
      <i aria-hidden="true"><Icono /></i>
      <h3>{children}</h3>
      {nota != null && <span>{nota}</span>}
    </div>
  );
}
