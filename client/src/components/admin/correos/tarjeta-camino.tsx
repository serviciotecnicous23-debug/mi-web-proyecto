// En el inicio de los dos paneles (el general y el de la academia, cada uno con su color): cuántas personas tienen cuenta
// y no se han inscrito en la academia, con el paso a escribirles.
import { ChevronRight, MailPlus } from "lucide-react";
import { personasDelGrupo } from "@shared/correos";
import { useCorreos } from "./api-correos";

export function TarjetaPorInscribir({ alAbrir }: { alAbrir: () => void }) {
  const { data } = useCorreos();
  const n = data ? personasDelGrupo("sin-inscribirse", data.personas).length : 0;
  if (!n) return null;
  return (
    <button type="button" onClick={alAbrir} className="pa-tarea" data-testid="tarjeta-por-inscribir" data-n={n}>
      <i aria-hidden="true"><MailPlus /></i>
      <span>
        <b>{n === 1 ? "1 persona tiene cuenta y no se ha inscrito en la academia" : `${n} personas tienen cuenta y no se han inscrito en la academia`}</b>
        <small>Envíales el correo que las lleva directo a su inscripción.</small>
      </span>
      <ChevronRight aria-hidden="true" />
    </button>
  );
}
