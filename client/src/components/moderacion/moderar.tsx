import type { TipoDenunciable } from "@shared/reports";
import { ReportButton } from "./ReportButton";
import { BotonBloquear } from "./bloquear";

type Autor = { displayName?: string | null; username?: string | null } | null | undefined;

/**
 * «Denunciar» y «Bloquear» debajo de lo que escribió otra persona. `userId` es quien lo escribió; sin él (una petición
 * anónima) solo se puede denunciar. Quien llama decide si se muestra: con la sesión abierta y en lo que no es suyo.
 */
export function Moderar({ tipo, id, userId, autor, className = "", boton = "" }: { tipo: TipoDenunciable; id: number; userId?: number | null; autor?: Autor; className?: string; boton?: string }) {
  const nombre = autor?.displayName || (autor?.username && !autor.username.includes("@") ? autor.username : "") || "esta persona";
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-3 ${className}`}>
      <ReportButton contentType={tipo} contentId={id} className={boton} />
      {!!userId && <BotonBloquear persona={{ id: userId, nombre }} className={boton} />}
    </span>
  );
}
