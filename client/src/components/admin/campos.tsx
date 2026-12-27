// Los campos de los formularios del panel y la ventana de lado donde van: letra de 16 px (el teléfono no acerca la página al
// tocar), la cuenta de letras cuando se acerca al tope y el botón de guardar siempre a la vista.
import type { ReactNode } from "react";
import { ChevronDown, X, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useCerrarConAtras } from "@/lib/navegacion";
import "./personas-piezas";
import "./miembros/miembros.css";
import "./campos.css";

/** Un campo con su nombre arriba y, debajo, la ayuda o cuántas letras quedan. */
export function Campo({ id, nombre, ayuda, valor, tope, opcional, children }: { id: string; nombre: string; ayuda?: ReactNode; /** Con `tope`, para contar las letras. */ valor?: string; tope?: number; opcional?: boolean; children: ReactNode }) {
  const largo = valor?.length ?? 0;
  const cerca = tope != null && largo > tope * 0.7;
  return (
    <div className="ca-campo">
      <label htmlFor={id}>{nombre}{opcional && <small>opcional</small>}</label>
      {children}
      {(ayuda || cerca) && <p>{ayuda && <span>{ayuda}</span>}{cerca && <em data-pasa={largo > tope || undefined}>{`${largo} de ${tope}`}</em>}</p>}
    </div>
  );
}

/**
 * `fallo`: el id del mensaje que dice qué tiene mal el campo. Con él, el campo queda marcado como inválido y el lector de
 * pantalla lee el mensaje junto con el campo.
 */
type DeTexto = { id: string; valor: string; alCambiar: (v: string) => void; testId: string; pista?: string; tope?: number; fallo?: string };
const conFallo = (fallo?: string) => ({ "aria-invalid": fallo ? true : undefined, "aria-describedby": fallo });
export const Linea = ({ id, valor, alCambiar, testId, pista, tope, tipo, fallo }: DeTexto & { tipo?: "datetime-local" | "date" | "time" | "url" | "number" }) => (
  <Input id={id} type={tipo} value={valor} maxLength={tope} onChange={(e) => alCambiar(e.target.value)} placeholder={pista} className="ca-entrada" {...conFallo(fallo)} data-testid={testId} />
);
export const Parrafo = ({ id, valor, alCambiar, testId, pista, tope, lineas = 4, fallo }: DeTexto & { lineas?: number }) => (
  <Textarea id={id} value={valor} maxLength={tope} onChange={(e) => alCambiar(e.target.value)} placeholder={pista} rows={lineas} className="ca-entrada ca-parrafo" {...conFallo(fallo)} data-testid={testId} />
);

/** Un selector grande para el teléfono, sin raya y con su flecha. */
export function Elegir({ id, valor, alCambiar, etiqueta, testId, fallo, children }: { id?: string; valor: string; alCambiar: (v: string) => void; etiqueta?: string; testId: string; fallo?: string; children: ReactNode }) {
  return (
    <span className="pa-elegir">
      <select id={id} value={valor} onChange={(e) => alCambiar(e.target.value)} aria-label={etiqueta} {...conFallo(fallo)} data-testid={testId}>{children}</select>
      <ChevronDown aria-hidden="true" />
    </span>
  );
}

/** La ventana de lado: en el teléfono ocupa toda la pantalla. La cierran su botón, Escape y el botón atrás del teléfono. */
export function VentanaLado({ titulo, detalle, icono: Icono, alCerrar, testId, children }: { titulo: string; detalle: string; icono: LucideIcon; alCerrar: () => void; testId: string; children: (cerrar: () => void) => { cuerpo: ReactNode; pie: ReactNode } }) {
  const cerrarYa = useCerrarConAtras(alCerrar);
  const { cuerpo, pie } = children(() => cerrarYa());
  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) cerrarYa(); }}>
      <SheetContent side="right" className="pa pa-sitio flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl [&>button.absolute]:hidden" onOpenAutoFocus={(e) => e.preventDefault()} data-testid={testId}>
        <header className="pa-cabeza ca-cabeza">
          <i aria-hidden="true"><Icono /></i>
          <div>
            <SheetTitle className="pa-cabeza-nombre text-[18px]! leading-[22px]!">{titulo}</SheetTitle>
            <SheetDescription className="pa-cabeza-dato">{detalle}</SheetDescription>
          </div>
          <button type="button" className="pa-mando" onClick={() => cerrarYa()} aria-label="Cerrar" data-testid={`${testId}-cerrar`}><X className="h-5 w-5" aria-hidden="true" /></button>
        </header>
        <div className="ps-fondo ca-cuerpo">{cuerpo}</div>
        {pie && <footer className="ca-pie">{pie}</footer>}
      </SheetContent>
    </Sheet>
  );
}

/** Mientras llega la lista, y cuando no hay nada o falló. */
export const Cargando = ({ que }: { que: string }) => (
  <div className="space-y-2" role="status" aria-label={`Cargando ${que}`}>{[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-[18px] bg-[var(--ac-sup-2)] motion-reduce:animate-none" />)}</div>
);
export const Vacio = ({ icono: Icono, children, testId }: { icono: LucideIcon; children: ReactNode; testId?: string }) => (
  <div className="ps-tarjeta ca-vacio" data-testid={testId}><i aria-hidden="true"><Icono /></i><div>{children}</div></div>
);
