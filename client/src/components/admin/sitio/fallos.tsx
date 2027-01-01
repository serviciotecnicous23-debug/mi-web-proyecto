// Sitio → Fallos (1-ene-2027): lo que se rompió en la web, aunque nadie lo haya contado. Se anota solo (server/fallos.ts) y no
// dice a quién le pasó. Cada uno se abre: dónde, en qué equipos y lo técnico, para copiárselo a quien lo arregla.
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bug, Check, ChevronDown, Copy, HeartPulse, Power, Puzzle, RotateCcw, ServerCrash, TriangleAlert, type LucideIcon } from "lucide-react";
import { Cargando, Vacio } from "@/components/admin/campos";
import { cuandoFue } from "@/components/admin/correos/piezas";
import { leer, pedir } from "@/components/admin/miembros/api-miembros";
import "@/components/admin/personas-piezas";
import { useToast } from "@/hooks/use-toast";
import type { FalloDelPanel, TipoDeFallo } from "@shared/fallos";
import "./sitio.css";

const FALLOS = "/api/admin/fallos";
const QUE: Record<TipoDeFallo, { nombre: string; icono: LucideIcon; grave?: true }> = {
  arranque: { nombre: "La web no abrió", icono: Power, grave: true },
  pantalla: { nombre: "Se cayó una página", icono: TriangleAlert, grave: true },
  servidor: { nombre: "El servidor no pudo responder", icono: ServerCrash, grave: true },
  parte: { nombre: "No se vio una parte de la página", icono: Puzzle },
  codigo: { nombre: "Algo falló por dentro", icono: Bug },
};
const veces = (n: number) => (n === 1 ? "1 vez" : `${n} veces`);
const iso = (ms: number) => new Date(ms).toISOString();

export function PanelFallos() {
  const cliente = useQueryClient();
  const { toast } = useToast();
  const { data, error, isLoading, refetch } = useQuery<FalloDelPanel[], Error>({ queryKey: [FALLOS], queryFn: () => leer(FALLOS), staleTime: 30_000 });
  const [abierto, setAbierto] = useState<number | null>(null);
  const marcar = useMutation<unknown, Error, { id: number; si: boolean }>({
    mutationFn: ({ id, si }) => pedir("POST", `${FALLOS}/${id}/arreglado`, { si }),
    onSuccess: () => cliente.invalidateQueries({ queryKey: [FALLOS] }),
    onError: (e) => toast({ title: "No se guardó", description: e.message, variant: "destructive" }),
  });
  const faltan = data?.filter((f) => f.arreglado == null) ?? [];
  const listos = data?.filter((f) => f.arreglado != null) ?? [];
  const lista = (fallos: FalloDelPanel[]) => (
    <ul className="pa-lista">
      {fallos.map((f) => (
        <Fallo key={f.id} f={f} abierto={abierto === f.id} alAbrir={() => setAbierto(abierto === f.id ? null : f.id)} ocupado={marcar.isPending} alMarcar={(si) => marcar.mutate({ id: f.id, si })} />
      ))}
    </ul>
  );
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Fallos de la web" data-testid="fallos-admin">
      <header className="ps-parte">
        <i aria-hidden="true"><Bug /></i>
        <div>
          <h2>Fallos</h2>
          <p>{data ? (faltan.length ? `${faltan.length === 1 ? "1 por arreglar" : `${faltan.length} por arreglar`}` : "Nada por arreglar") : "Lo que se rompió en la web"}</p>
        </div>
      </header>
      <p className="fa-nota">Si algo se rompe en el teléfono de alguien, queda aquí, sin decir de quién. No tienes que hacer nada: esta lista es para quien arregla la web.</p>
      {error ? (
        <div className="ps-tarjeta text-center" role="alert">
          <p className="text-sm text-muted-foreground">{error.message}</p>
          <button type="button" className="ps-suave mt-3 h-11!" onClick={() => void refetch()}>Probar otra vez</button>
        </div>
      ) : isLoading ? <Cargando que="los fallos" /> : !faltan.length ? (
        <Vacio icono={HeartPulse} testId="fallos-vacio"><b>Todo anda bien</b>No hay nada anotado por arreglar.</Vacio>
      ) : lista(faltan)}
      {listos.length > 0 && (
        <details className="fa-listos">
          <summary><Check aria-hidden="true" /> {`Ya arreglados (${listos.length})`}<ChevronDown className="ps-flecha" aria-hidden="true" /></summary>
          {lista(listos)}
        </details>
      )}
    </section>
  );
}

function Fallo({ f, abierto, alAbrir, ocupado, alMarcar }: { f: FalloDelPanel; abierto: boolean; alAbrir: () => void; ocupado: boolean; alMarcar: (si: boolean) => void }) {
  const { toast } = useToast();
  const { nombre, icono: Icono, grave } = QUE[f.tipo];
  const copiar = async () => {
    const texto = [`${nombre} en ${f.lugar}`, `${veces(f.veces)}, la última ${new Date(f.ultima).toLocaleString("es")}`, f.equipos.join(", "), f.mensaje, f.pila, f.version && `Versión ${f.version}`].filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(texto);
      toast({ title: "Copiado" });
    } catch {
      toast({ title: "No se pudo copiar", description: "Mantén el dedo sobre el texto para copiarlo.", variant: "destructive" });
    }
  };
  return (
    <li className="pa-fila" data-abierta={abierto || undefined} data-apagada={f.arreglado != null || undefined} data-testid={`fallo-${f.id}`}>
      <div className="ps-cabeza">
        <button type="button" className="pa-toque" onClick={alAbrir} aria-expanded={abierto} aria-label={`${nombre}, ${f.lugar}, ${veces(f.veces)}`} data-testid={`fallo-abrir-${f.id}`} />
        <div className="ps-renglon">
          <span className="fa-icono" data-grave={grave} aria-hidden="true"><Icono /></span>
          <span className="pa-quien">
            <span className="pa-nombre">{nombre}</span>
            <span className="fa-lugar">{f.lugar}</span>
            <span className="fa-cuando">{`${veces(f.veces)} · la última, ${cuandoFue(iso(f.ultima))}`}</span>
          </span>
          <ChevronDown className="ps-flecha" aria-hidden="true" />
        </div>
      </div>
      {abierto && (
        <div className="ps-abre">
          {f.equipos.length > 0 && <p className="fa-equipos"><b>En:</b> {f.equipos.join(", ")}</p>}
          <pre className="fa-tecnico" tabIndex={0} aria-label="Lo técnico">{[f.mensaje, f.pila].filter(Boolean).join("\n")}</pre>
          <p className="fa-cuando">{`La primera vez, ${cuandoFue(iso(f.primera))}${f.version ? ` · versión ${f.version}` : ""}`}</p>
          <div className="fa-botones">
            <button type="button" className="ps-suave h-11!" onClick={() => void copiar()}><Copy aria-hidden="true" /> Copiar</button>
            {f.arreglado == null
              ? <button type="button" className="ps-suave h-11!" data-tono="bien" disabled={ocupado} onClick={() => alMarcar(true)} data-testid={`fallo-listo-${f.id}`}><Check aria-hidden="true" /> Ya se arregló</button>
              : <button type="button" className="ps-suave h-11!" disabled={ocupado} onClick={() => alMarcar(false)}><RotateCcw aria-hidden="true" /> Todavía falla</button>}
          </div>
        </div>
      )}
    </li>
  );
}
