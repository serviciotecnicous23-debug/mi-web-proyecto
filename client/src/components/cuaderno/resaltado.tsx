// Un resaltado de una lección en su ventana (28-dic-2026): el texto, su color, lo que la persona entendió con sus palabras y el camino
// de vuelta a esa parte de la lección. Es la misma en el cuaderno y al tocar lo pintado en la lección. Lo que se escribe se guarda al
// cerrar, de cualquier forma que se cierre; si no llegó a la cuenta, al abrirla otra vez sigue ahí.
import { useId, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Copy, NotebookPen, Trash2 } from "lucide-react";
import { bloque, type ResaltadoLeccion } from "@shared/cuaderno";
import { Ventana } from "@/components/academia/salon/ventana";
import { useToast } from "@/hooks/use-toast";
import { borrarResaltado, cambiarResaltado } from "./api";
import { escritorio } from "./escritorio";
import { notaNueva } from "./guardado";
import { quedoAqui, useIntentar } from "./no-llego";
import { Colores } from "./piezas";
import "./cuaderno.css";

/** Cambia o quita un resaltado, y lo deja igual en el cuaderno y en su lección sin pedirlos otra vez. */
function useResaltado(r: ResaltadoLeccion) {
  const qc = useQueryClient();
  const enPantalla = (f: (rs: ResaltadoLeccion[]) => ResaltadoLeccion[]) => {
    qc.setQueriesData<ResaltadoLeccion[]>({ queryKey: ["cuaderno", "resaltados"] }, (v) => v && f(v));
    qc.setQueryData<{ resaltados: ResaltadoLeccion[] }>(["cuaderno", "leccion", r.leccionId], (v) => v && { ...v, resaltados: f(v.resaltados) });
  };
  return {
    cambiar: async (que: Parameters<typeof cambiarResaltado>[1]) => {
      const { color, nota } = await cambiarResaltado(r.id, que);
      enPantalla((rs) => rs.map((x) => (x.id === r.id ? { ...x, color, nota } : x)));
    },
    quitar: async () => {
      await borrarResaltado(r.id);
      enPantalla((rs) => rs.filter((x) => x.id !== r.id));
    },
  };
}

/** Lo que se escribió y todavía no llegó a la cuenta. `va`: su envío; el que sigue espera a que termine (así queda lo último). */
const sinGuardar = new Map<number, { texto: string; va: Promise<unknown> | null }>();

export function VentanaResaltado({ r, enSuLeccion, clase, alCerrar }: { r: ResaltadoLeccion; /** Ya se está leyendo: no hace falta el camino de vuelta. */ enSuLeccion?: boolean; clase?: string; alCerrar: () => void }) {
  const { cambiar, quitar } = useResaltado(r);
  const intentar = useIntentar();
  const { toast } = useToast();
  const qc = useQueryClient();
  const id = useId();
  const [texto, setTexto] = useState(() => sinGuardar.get(r.id)?.texto ?? r.nota ?? "");
  const seQuita = useRef(false);
  const cambio = texto.trim() !== (r.nota ?? "");
  const cerrar = () => {
    alCerrar();
    const antes = sinGuardar.get(r.id);
    // (quedó como está en la cuenta: lo que no se pudo guardar antes ya no se quiere; si todavía va en camino, se manda lo de ahora)
    if (seQuita.current || (!cambio && !antes?.va)) return void sinGuardar.delete(r.id);
    const mio = { texto, va: null as Promise<unknown> | null };
    sinGuardar.set(r.id, mio);
    mio.va = Promise.resolve(antes?.va)
      .then(() =>
        intentar(async () => {
          await cambiar({ nota: texto.trim() || null });
          if (sinGuardar.get(r.id) === mio) sinGuardar.delete(r.id);
          toast({ title: "Guardado" });
        }),
      )
      .finally(() => (mio.va = null));
  };
  const aMiNota = () =>
    intentar(async () => {
      const { leccionId, leccionTitulo } = r, titulo = leccionTitulo ?? leccionId;
      const n = escritorio.sumarALeccion(notaNueva({ leccionId, leccionTitulo, titulo }), [bloque("resaltado", r.texto, { color: r.color, fuente: { tipo: "leccion", id: leccionId, titulo } })]);
      const llego = await n.alDia();
      toast({ title: "Pasado a tu nota de la lección", description: llego ? titulo : quedoAqui(n) });
      await qc.invalidateQueries({ queryKey: ["cuaderno"] });
    });
  const copiar = () =>
    intentar(async () => {
      await navigator.clipboard.writeText(`«${r.texto}»${r.leccionTitulo ? `\n— ${r.leccionTitulo}` : ""}`);
      toast({ title: "Copiado", description: "Pégalo donde quieras." });
    });
  return (
    <Ventana titulo="Tu resaltado" sobre={enSuLeccion ? undefined : r.leccionTitulo ?? undefined} clase={clase} testId="cuaderno-resaltado" alCerrar={cerrar} pie={(v) => (
      <button type="button" className="sa-boton" onClick={v.cerrar} data-testid="resaltado-guardar">{cambio ? "Guardar" : "Listo"}</button>
    )}>
      {(v) => (
        <div className="cu cu-resaltado-hoja" data-color={r.color}>
          <blockquote data-color={r.color} data-no-traducir>{r.texto}</blockquote>
          <Colores valor={r.color} nombre="Color del resaltado" alElegir={(color) => color !== r.color && void intentar(() => cambiar({ color }))} testId="resaltado-color" />
          <div>
            <label htmlFor={id}>¿Qué entendiste?</label>
            <textarea id={id} value={texto} maxLength={1000} onChange={(e) => setTexto(e.target.value)} placeholder="Escríbelo con tus palabras…" data-testid="resaltado-nota" />
          </div>
          <div className="cu-acciones">
            {!enSuLeccion && <a href={`/academia/leccion/${r.leccionId}?parrafo=${r.bloque}`} onClick={v.ir(`/academia/leccion/${r.leccionId}?parrafo=${r.bloque}`)} data-testid="resaltado-ir"><BookOpen aria-hidden /> <span>Ir a esa parte de la lección</span></a>}
            <button type="button" onClick={() => void aMiNota()} data-testid="resaltado-a-mi-nota"><NotebookPen aria-hidden /> <span>Pasar a mi nota de la lección</span></button>
            <button type="button" onClick={() => void copiar()}><Copy aria-hidden /> <span>Copiar</span></button>
            <button type="button" data-quitar="" onClick={() => {
              seQuita.current = true;
              v.cerrar();
              void intentar(quitar);
            }} data-testid="resaltado-quitar"><Trash2 aria-hidden /> <span>Quitar el resaltado</span></button>
          </div>
        </div>
      )}
    </Ventana>
  );
}
