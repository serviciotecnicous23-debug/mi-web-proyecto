// Los correos listos en cualquier lista de personas: `useCorreoListo` abre la ventana para escribirles (se carga al
// usarla) y `CorreosDePersona` es el bloque de una sola persona: por dónde va, el botón y lo que ya recibió.
import { lazy, Suspense, useState, type ReactNode } from "react";
import { Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { correoQueLeToca, plantillaDe, type PersonaCorreo, type PlantillaId } from "@shared/correos";
import { useHistorialCorreos } from "./api-correos";
import { ChipEtapa, ListaRecibidos } from "./piezas";

const VentanaCorreo = lazy(() => import("./ventana-correo").then((m) => ({ default: m.VentanaCorreo })));

/** Abre la ventana con una persona o con un grupo; sin `plantilla`, sale elegido el correo que le toca. */
export type EscribirCorreo = (ids: readonly number[], plantilla?: PlantillaId, grupo?: string) => void;

export function useCorreoListo(): { escribir: EscribirCorreo; ventana: ReactNode } {
  const [pedido, setPedido] = useState<{ ids: readonly number[]; plantilla?: PlantillaId; grupo?: string } | null>(null);
  return {
    escribir: (ids, plantilla, grupo) => setPedido({ ids, plantilla, grupo }),
    ventana: pedido && (
      <Suspense fallback={<div className="fixed inset-0 z-50 grid place-items-center bg-black/60" role="status" aria-label="Abriendo"><Loader2 className="h-8 w-8 animate-spin text-white" /></div>}>
        <VentanaCorreo {...pedido} alCerrar={() => setPedido(null)} />
      </Suspense>
    ),
  };
}

/** Los correos de una persona, para la ventana con todos sus datos. */
export function CorreosDePersona({ p, escribir }: { p: PersonaCorreo; escribir: EscribirCorreo }) {
  const historial = useHistorialCorreos(p.id);
  const enviados = historial.data?.correos ?? [];
  return (
    <section className="space-y-3 rounded-xl border border-border p-3.5" data-testid="correos-de-persona">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-sm font-semibold">Correos listos</h3>
          <ChipEtapa etapa={p.etapa} />
        </div>
        <Button className="fire-btn-primary h-11 w-full gap-2 sm:w-auto" onClick={() => escribir([p.id])} data-testid="correos-escribir"><Mail className="h-4 w-4" aria-hidden="true" /> Enviarle un correo</Button>
      </div>
      <p className="text-xs text-muted-foreground">Le toca: «{plantillaDe(correoQueLeToca(p))!.nombre}». Puedes elegir otro.</p>
      {enviados.length > 0 && <ListaRecibidos correos={enviados.slice(0, 5)} />}
    </section>
  );
}
