// En el inicio de los dos paneles (el general y el de la academia, cada uno con su color): cuántas personas tienen cuenta
// y no se han inscrito en la academia, con el paso a escribirles.
import { ChevronRight, MailPlus } from "lucide-react";
import { personasDelGrupo } from "@shared/correos";
import { useCorreos } from "./api-correos";

export function TarjetaPorInscribir({ alAbrir, academia = false }: { alAbrir: () => void; academia?: boolean }) {
  const { data } = useCorreos();
  const n = data ? personasDelGrupo("sin-inscribirse", data.personas).length : 0;
  if (!n) return null;
  const titulo = n === 1 ? "1 persona tiene cuenta y no se ha inscrito en la academia" : `${n} personas tienen cuenta y no se han inscrito en la academia`;
  if (academia) {
    return (
      <button type="button" onClick={alAbrir} className="pa-tarea" data-testid="tarjeta-por-inscribir" data-n={n}>
        <i aria-hidden="true"><MailPlus /></i>
        <span><b>{titulo}</b><small>Envíales el correo que las lleva directo a su inscripción.</small></span>
        <ChevronRight aria-hidden="true" />
      </button>
    );
  }
  return (
    <button type="button" onClick={alAbrir} className="glass-card flex min-h-[72px] w-full items-center gap-3 border border-primary/40 p-4 text-left transition hover:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring" data-testid="tarjeta-por-inscribir" data-n={n}>
      <span className="shrink-0 rounded-full bg-primary/15 p-2.5 text-primary"><MailPlus className="h-5 w-5" aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-snug">{titulo}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">Envíales el correo que las lleva directo a su inscripción.</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}
