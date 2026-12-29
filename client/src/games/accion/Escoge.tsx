/** La ventana para escoger lo que se va a jugar fuera de la historia: el himno del salterio, o cuántos van al minigolf. */
import * as Ventana from "@radix-ui/react-dialog";
import { Check, X } from "lucide-react";
import { t } from "@/idioma/contexto";
import type { DefAccion } from "./tipos";

/** Lo último que se escogió en este teléfono, o lo primero de la lista. */
export const escogido = (d: DefAccion, nuevo?: string): string => {
  const l = d.elige?.lista ?? [], llave = `accion-elige:${d.id}`;
  try {
    if (nuevo) localStorage.setItem(llave, nuevo);
    const v = localStorage.getItem(llave);
    if (v && l.some((x) => x.id === v)) return v;
  } catch {
    if (nuevo) return nuevo;
  }
  return l[0]?.id ?? "";
};
export function Escoge({ d, va, elegir, cerrar }: { d: DefAccion; va: string; elegir: (id: string) => void; cerrar: () => void }) {
  return (
    <Ventana.Root open onOpenChange={(si) => !si && cerrar()}>
      <Ventana.Portal>
        <Ventana.Overlay className="cj-fondo" />
        <Ventana.Content className="cj-hoja ac-escoge" aria-describedby={undefined} data-testid="accion-escoge">
          <header><Ventana.Title>{t(d.elige!.titulo)}</Ventana.Title></header>
          <ul className="cj-desliza">
            {d.elige!.lista.map((x) => (
              <li key={x.id}><button type="button" aria-pressed={x.id === va} onClick={() => elegir(x.id)}><span><b>{t(x.nombre)}</b><small>{t(x.nota)}</small></span>{x.id === va && <Check aria-hidden="true" />}</button></li>
            ))}
          </ul>
          <Ventana.Close className="cj-cerrar" aria-label="Cerrar"><X aria-hidden="true" /></Ventana.Close>
        </Ventana.Content>
      </Ventana.Portal>
    </Ventana.Root>
  );
}
