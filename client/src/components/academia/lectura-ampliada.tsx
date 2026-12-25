// La lectura ampliada de una materia de los Niveles 4 y 5 (revisión del 16-nov, docs/academia-auditoria.md): qué leer,
// cuánto pide y tres preguntas guía para un reporte de 150 a 300 palabras. El botón abre en el cuaderno la nota del
// reporte, ligada a la materia: la crea la primera vez, con las preguntas, y después abre la misma.
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { BookMarked, ChevronDown, NotebookPen } from "lucide-react";
import type { LecturaAmpliada } from "@shared/academia-base";
import { LIMITES, bloque, type CuadernoLista } from "@shared/cuaderno";
import { ErrorCuaderno, crearNota, pedir } from "@/components/cuaderno/api";
import { loginUrl } from "@/lib/login-redirect";

const PREFIJO = "Reporte de lectura: ";

/** El título de la nota: entero si cabe (hasta 160 letras); si no, cortado en el último espacio, con «…». */
export function tituloDelReporte(lectura: string): string {
  const t = `${PREFIJO}${lectura}`;
  if (t.length <= LIMITES.titulo) return t;
  const corte = t.slice(0, LIMITES.titulo - 1);
  const espacio = corte.lastIndexOf(" ");
  return `${(espacio > PREFIJO.length ? corte.slice(0, espacio) : corte).replace(/[\s,.;:–-]+$/, "")}…`;
}

export function LecturaAmpliadaCard({ a, materiaId, conSesion }: { a: LecturaAmpliada; materiaId: string; conSesion: boolean }) {
  const [, navegar] = useLocation();
  const qc = useQueryClient();
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const escribir = async () => {
    if (ocupado) return;
    setOcupado(true);
    setError(null);
    try {
      const titulo = tituloDelReporte(a.lectura);
      // si ya lo empezó, se abre el mismo: la nota de esta materia con el título del reporte
      const lista = await pedir<CuadernoLista>("GET", `/api/cuaderno?materia=${encodeURIComponent(materiaId)}`);
      const ya = lista.notas.find((n) => n.titulo === titulo);
      if (ya) {
        navegar(`/academia/cuaderno?nota=${ya.id}`);
        return;
      }
      const nota = await crearNota({
        titulo,
        materiaId,
        bloques: [
          bloque("aviso", `Lectura ampliada: ${a.lectura}. Fuente: ${a.fuente}. Escribe un reporte de 150 a 300 palabras con estas preguntas como guía.`),
          ...a.reporte.flatMap((p) => [bloque("subtitulo", p), bloque("texto", "")]),
        ],
      });
      // como al crear una nota en el cuaderno: la nota queda a mano y la lista se vuelve a pedir
      qc.setQueryData(["cuaderno", "nota", nota.id], nota);
      await qc.invalidateQueries({ queryKey: ["cuaderno", "lista"] });
      navegar(`/academia/cuaderno?nota=${nota.id}`);
    } catch (e) {
      setError(e instanceof ErrorCuaderno ? e.message : "No se pudo abrir el cuaderno. Revisa tu conexión e inténtalo otra vez.");
      setOcupado(false);
    }
  };
  return (
    <details className="sa-tarjeta sa-detalle mt-3.5" data-testid="lectura-ampliada">
      <summary>
        <BookMarked aria-hidden style={{ color: "var(--niv)" }} />
        <span>
          <span>Lectura ampliada</span>
          <small className="block text-[12.5px] font-semibold text-ac-texto-2"><span>Opcional</span> · <span>{`unos ${a.minutos} minutos`}</span></small>
        </span>
        <ChevronDown aria-hidden />
      </summary>
      <div className="mt-dentro">
        <p className="font-bold text-ac-texto!">
          {!a.url ? <span>{a.lectura}</span> : a.url.startsWith("/") ? <Link href={a.url}>{a.lectura}</Link> : <a href={a.url} target="_blank" rel="noopener noreferrer">{a.lectura}</a>}
        </p>
        <p>{a.fuente}</p>
        <p>Para profundizar la materia a nivel universitario: léela con calma y escribe un reporte de 150 a 300 palabras con estas preguntas como guía.</p>
        <ol className="mt-numeros">
          {a.reporte.map((p) => <li key={p}>{p}</li>)}
        </ol>
        {conSesion ? (
          <>
            <button type="button" onClick={escribir} disabled={ocupado} className="sa-boton" data-testid="lectura-ampliada-reporte">
              <NotebookPen aria-hidden /> <span>Escribir mi reporte en el cuaderno</span>
            </button>
            <p className="text-[13px]!">Si ya lo empezaste, se abre el mismo.</p>
          </>
        ) : (
          <a href={loginUrl(`/academia/materia/${materiaId}`)} className="sa-boton" data-tono="suave"><span>Entra para escribir tu reporte</span></a>
        )}
        {error && <p className="font-semibold text-ac-mal-t!" role="alert">{error}</p>}
      </div>
    </details>
  );
}
