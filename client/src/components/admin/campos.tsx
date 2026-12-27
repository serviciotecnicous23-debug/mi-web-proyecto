// Los campos de los formularios del panel y la ventana de lado donde van: letra de 16 px (el teléfono no acerca la página al
// tocar), la cuenta de letras cuando se acerca al tope y el botón de guardar siempre a la vista.
import { useRef, useState, type ReactNode } from "react";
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

/**
 * La ventana de lado: en el teléfono ocupa toda la pantalla. La cierran su botón, Escape, el botón atrás del teléfono y,
 * desde 640 px, tocar fuera.
 * - `quiereSalir` (opcional) se pregunta antes de cada una de esas salidas: si devuelve false, la ventana sigue abierta
 *   (por ejemplo, porque preguntó «¿Salir sin guardar?»), y `cerrar` la cierra después sin volver a preguntar. Lo que la
 *   ventana cierra por su cuenta, con la función que reciben `children` (al terminar de guardar), no pregunta.
 * - Al abrirse, el foco va al título: el lector de pantalla anuncia la ventana y el teléfono no abre el teclado (si algo
 *   de adentro necesita el cursor, lo pone después, como el correo en «Mis datos»). Al cerrarse, el foco vuelve a lo que
 *   lo tenía antes de abrirla (el botón que la abrió), salvo que ya lo haya tomado otra ventana.
 */
export function VentanaLado({ titulo, detalle, icono: Icono, alCerrar, quiereSalir, testId, children }: { titulo: string; detalle: string; icono: LucideIcon; alCerrar: () => void; quiereSalir?: (cerrar: () => void) => boolean; testId: string; children: (cerrar: () => void) => { cuerpo: ReactNode; pie: ReactNode } }) {
  const cerrarYa = useCerrarConAtras(alCerrar, quiereSalir ? () => quiereSalir(cerrar) : undefined);
  const cerrar = () => cerrarYa();
  /** La X, Escape y tocar fuera: preguntan lo mismo que el botón atrás. */
  const salir = () => {
    if (quiereSalir?.(cerrar) !== false) cerrar();
  };
  // lo que tenía el foco al abrirla: se toma al dibujarla por primera vez, antes de que nada de adentro lo tome
  const [deDonde] = useState(() => (typeof document === "undefined" ? null : document.activeElement));
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const { cuerpo, pie } = children(cerrar);
  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) salir(); }}>
      <SheetContent
        side="right"
        className="pa pa-sitio flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl [&>button.absolute]:hidden"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          tituloRef.current?.focus({ preventScroll: true });
        }}
        onCloseAutoFocus={(e) => {
          // Radix lo devolvería a su propio botón de abrir, que aquí no se usa, y el foco caería al principio de la página.
          // Si quedó suelto (lo que lo tenía se fue con la ventana), vuelve a donde estaba antes de abrirla.
          e.preventDefault();
          const ahora = document.activeElement;
          if (ahora && ahora !== document.body) return;
          if (deDonde instanceof HTMLElement && deDonde.isConnected) deDonde.focus({ preventScroll: true });
        }}
        data-testid={testId}
      >
        <header className="pa-cabeza ca-cabeza">
          <i aria-hidden="true"><Icono /></i>
          <div>
            <SheetTitle ref={tituloRef} tabIndex={-1} className="pa-cabeza-nombre text-[18px]! leading-[22px]! outline-hidden">{titulo}</SheetTitle>
            <SheetDescription className="pa-cabeza-dato">{detalle}</SheetDescription>
          </div>
          <button type="button" className="pa-mando" onClick={salir} aria-label="Cerrar" data-testid={`${testId}-cerrar`}><X className="h-5 w-5" aria-hidden="true" /></button>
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
