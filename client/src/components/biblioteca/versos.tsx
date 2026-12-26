// Lo que se puede hacer con los versículos que se tocan: pintarlos, copiarlos, compartirlos (con texto o como imagen), anotarlos y
// pasarlos al cuaderno. Sale fijo abajo, sobre los botones del teléfono, y no tapa el texto que se está leyendo.
import { useState } from "react";
import { createPortal } from "react-dom";
import { Copy, Eraser, ImageDown, NotebookPen, Pencil, Share2, StickyNote, Trash2, X } from "lucide-react";
import { Link } from "wouter";
import { Campo, Parrafo, VentanaLado } from "@/components/admin/campos";
import { crearNota } from "@/components/cuaderno/api";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { BIBLE_VERSIONS, type BibleVersion } from "@shared/bible";
import { bloque } from "@shared/cuaderno";
import { citaDeVersos, type Capitulo } from "@shared/lectura";
import { HIGHLIGHT_COLORS } from "@shared/schema";
import { enlaceCapitulo, useNota, useResaltar, type NotaDeVerso } from "./datos";

export type Elegido = { verse: number; text: string };
type NotaAbierta = { id?: number; verso: number; texto: string };

export function HojaVersos({ lugar, version, elegidos, colorDe, notas, alSoltar, alAbrirNota }: {
  lugar: Capitulo; version: BibleVersion; elegidos: Elegido[]; colorDe: ReadonlyMap<number, string>; notas: NotaDeVerso[]; alSoltar: () => void; alAbrirNota: (id: number) => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const resaltar = useResaltar(lugar);
  const [nota, setNota] = useState<NotaAbierta | null>(null);
  const miembro = !!user?.isActive;
  const numeros = elegidos.map((v) => v.verse);
  const cita = citaDeVersos(lugar.libro, lugar.capitulo, numeros);
  const texto = elegidos.map((v) => v.text).join(" ");
  const colores = new Set(numeros.map((n) => colorDe.get(n)));
  const suyas = notas.filter((n) => numeros.includes(n.verse));
  const escrito = `«${texto}» ${cita} (${BIBLE_VERSIONS[version].label})`;
  const enlace = `${location.origin}${enlaceCapitulo({ ...lugar, versos: [numeros[0], numeros[numeros.length - 1]] })}`;
  const falla = (e: any) => { if (e?.name !== "AbortError") toast({ title: "No se pudo", description: "Prueba otra vez.", variant: "destructive" }); };

  const pintar = (color: string | null) => { resaltar.mutate({ versos: numeros, color }); alSoltar(); };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(escrito);
      toast({ title: "Copiado", description: "Con su cita, listo para pegar." });
      alSoltar();
    } catch (e) { falla(e); }
  };
  const compartir = async () => {
    try {
      if (navigator.share) await navigator.share({ text: escrito, url: enlace });
      else {
        await navigator.clipboard.writeText(`${escrito} ${enlace}`);
        toast({ title: "Copiado con su enlace", description: "Pégalo donde quieras compartirlo." });
      }
      alSoltar();
    } catch (e) { falla(e); }
  };
  const imagen = async () => {
    try {
      const { compartirImagen } = await import("./imagen-verso");
      const como = await compartirImagen(texto, `${cita} · ${BIBLE_VERSIONS[version].label}`);
      if (como === "guardada") toast({ title: "Imagen guardada", description: "Búscala en tus descargas." });
      alSoltar();
    } catch (e) { falla(e); }
  };
  const alCuaderno = async () => {
    try {
      const n = await crearNota({ titulo: cita, bloques: [bloque("versiculo", "", { ref: cita.split(",")[0] }), bloque("texto")] });
      alSoltar();
      alAbrirNota(n.id);
    } catch (e: any) {
      toast({ title: "No se pudo crear la nota", description: e?.message ?? "Prueba otra vez.", variant: "destructive" });
    }
  };

  if (nota) return <VentanaNota lugar={lugar} nota={nota} texto={elegidos.find((v) => v.verse === nota.verso)?.text ?? texto} alCerrar={() => { setNota(null); alSoltar(); }} />;
  return createPortal(
    <section className="pa pa-sitio bi-versos" aria-label="Los versículos que tocaste" data-testid="hoja-versos">
      <header>
        <b data-testid="hoja-versos-cita">{cita}</b>
        <button type="button" onClick={alSoltar} aria-label="Quitar la selección" data-testid="hoja-versos-cerrar"><X aria-hidden="true" /></button>
      </header>
      {miembro && (
        <div className="bi-colores" role="group" aria-label="Pintar">
          {Object.entries(HIGHLIGHT_COLORS).map(([hex, nombre]) => (
            <button key={hex} type="button" style={{ "--marca": hex } as React.CSSProperties} aria-label={nombre} aria-pressed={colores.size === 1 && colores.has(hex)} onClick={() => pintar(hex)} data-testid={`pintar-${nombre.toLowerCase()}`} />
          ))}
          {[...colores].some(Boolean) && <button type="button" className="bi-borrar" onClick={() => pintar(null)} aria-label="Quitar el color" data-testid="pintar-quitar"><Eraser aria-hidden="true" /></button>}
        </div>
      )}
      {suyas.map((n) => (
        <button key={n.id} type="button" className="bi-nota" onClick={() => setNota({ id: n.id, verso: n.verse, texto: n.content })} data-testid={`nota-${n.id}`}>
          <StickyNote aria-hidden="true" /><span>{n.content}</span><Pencil aria-label="Corregir" />
        </button>
      ))}
      <div className="ps-acciones">
        <button type="button" className="ps-accion" onClick={() => void copiar()} data-testid="verso-copiar"><Copy aria-hidden="true" />Copiar</button>
        <button type="button" className="ps-accion" onClick={() => void compartir()} data-testid="verso-compartir"><Share2 aria-hidden="true" />Compartir</button>
        <button type="button" className="ps-accion" onClick={() => void imagen()} data-testid="verso-imagen"><ImageDown aria-hidden="true" />Imagen</button>
        {miembro && <button type="button" className="ps-accion" onClick={() => setNota({ verso: numeros[0], texto: "" })} data-testid="verso-nota"><StickyNote aria-hidden="true" />Nota</button>}
        {user && <button type="button" className="ps-accion" onClick={() => void alCuaderno()} data-testid="verso-cuaderno"><NotebookPen aria-hidden="true" />Cuaderno</button>}
      </div>
      {!user && <p>Para pintar y anotar, <Link href="/registro">crea tu cuenta gratis</Link>.</p>}
      {user && !miembro && <p>Cuando aprueben tu cuenta podrás pintar versículos y ponerles notas.</p>}
    </section>,
    document.body,
  );
}

function VentanaNota({ lugar, nota, texto, alCerrar }: { lugar: Capitulo; nota: NotaAbierta; texto: string; alCerrar: () => void }) {
  const [v, setV] = useState(nota.texto);
  const guardar = useNota(lugar);
  const cita = citaDeVersos(lugar.libro, lugar.capitulo, [nota.verso]);
  return (
    <VentanaLado titulo={cita} detalle={nota.id ? "Corrige tu nota" : "Escribe tu nota"} icono={StickyNote} alCerrar={alCerrar} testId="ventana-nota">
      {(cerrar) => ({
        cuerpo: (
          <>
            <blockquote className="bi-cita" data-no-traducir>{texto}</blockquote>
            <Campo id="nota-verso" nombre="Tu nota" ayuda="Solo tú la ves." valor={v} tope={4000}>
              <Parrafo id="nota-verso" valor={v} alCambiar={setV} testId="nota-texto" tope={4000} lineas={6} />
            </Campo>
          </>
        ),
        pie: (
          <div>
            {nota.id && <button type="button" className="ps-suave" data-tono="mal" disabled={guardar.isPending} onClick={() => guardar.mutate({ id: nota.id, verso: nota.verso, texto: "" }, { onSuccess: cerrar })} data-testid="nota-borrar"><Trash2 aria-hidden="true" />Borrar</button>}
            <button type="button" className="ps-boton" disabled={guardar.isPending || !v.trim() || v.trim() === nota.texto} onClick={() => guardar.mutate({ id: nota.id, verso: nota.verso, texto: v.trim() }, { onSuccess: cerrar })} data-testid="nota-guardar">Guardar la nota</button>
          </div>
        ),
      })}
    </VentanaLado>
  );
}
