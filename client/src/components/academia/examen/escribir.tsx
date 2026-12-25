// Escribir con calma (25-dic-2026): el escrito breve de una materia y el trabajo final de una especialidad. Sin reloj;
// lo que se escribe queda guardado en este aparato hasta entregarlo, el contador dice cuánto falta y, en la segunda
// entrega, se puede partir de la anterior para mejorarla. La corrección la hace el servidor.
import { useId, useRef, useState } from "react";
import { ClipboardPaste, PenLine, RotateCcw, Send } from "lucide-react";
import { useBorrador } from "@/components/academia/examen/borrador";
import { ContadorPalabras, contarPalabras } from "@/components/academia/examen/palabras";
import { CabezaParte } from "@/components/academia/materia/partes";
import { useConfirmar } from "@/components/confirmar";
import "@/components/academia/campus.css";
import "./examen.css";

export function Escribir({ que, titulo, min, max, filas = 11, tope = 4000, entrega, de, anterior, prefijo, alEntregar }: {
  /** De qué es el borrador. */
  que: string;
  titulo: string; min: number; max: number; filas?: number; /** Las letras que caben. */ tope?: number;
  /** Cuál de sus entregas es. */
  entrega: number; de: number;
  /** Lo que escribió la vez anterior, para mejorarlo (y si aquella vez lo pegó). */
  anterior?: { texto: string; pegado: boolean } | null;
  /** El nombre de las pruebas: «escrito» o «trabajo». */
  prefijo: string;
  alEntregar: (texto: string, pegado: boolean) => Promise<void>;
}) {
  const b = useBorrador(que);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { pedir, ventana } = useConfirmar();
  const caja = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const n = contarPalabras(b.texto);
  const vacio = !b.texto.trim();
  const lista = n >= min && n <= max;
  const enviar = async () => {
    setOcupado(true);
    setError(null);
    try {
      await alEntregar(b.texto, b.pegado);
      b.guardar("", false);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  const entregar = () => {
    if (entrega < de) return void enviar();
    pedir({
      titulo: "¿Entregar tu última respuesta?",
      detalle: `Es la última de tus ${de} entregas. Cuenta la mejor de todas, y después verás una respuesta modelo.`,
      boton: "Entregar",
      cancelar: "Seguir escribiendo",
      tono: "normal",
      accion: () => void enviar(),
    });
  };
  return (
    <section className="mt-parte" id="escribir" data-testid={`${prefijo}-formulario`}>
      <CabezaParte icono={PenLine} titulo={titulo} detalle="Sin reloj: lo que escribes queda guardado en este aparato hasta que lo entregues." />
      <div className="sa-tarjeta mt-cuerpo">
        {vacio && anterior?.texto && (
          <button
            type="button"
            className="sa-boton"
            data-tono="suave"
            onClick={() => {
              b.guardar(anterior.texto, anterior.pegado);
              window.setTimeout(() => caja.current?.focus(), 0);
            }}
            data-testid={`${prefijo}-mejorar`}
          >
            <RotateCcw aria-hidden /> <span>Empezar con lo que ya escribí</span>
          </button>
        )}
        <label htmlFor={id} className="sr-only">{titulo}</label>
        <textarea
          ref={caja}
          id={id}
          className="ex-texto"
          value={b.texto}
          onChange={(e) => b.guardar(e.target.value, b.pegado)}
          onPaste={() => b.guardar(b.texto, true)}
          rows={filas}
          maxLength={tope}
          placeholder="Escribe con tus palabras. Puedes citar versículos (por ejemplo, Efesios 2:8)."
          data-testid={`${prefijo}-texto`}
        />
        <ContadorPalabras n={n} min={min} max={max} testId={`${prefijo}-palabras`} />
        {b.pegado && !vacio && <p className="ex-pegado"><ClipboardPaste aria-hidden /> <span>Pegaste texto: la Administración lo revisará.</span></p>}
        {error && <p className="ex-mal" role="alert">{error}</p>}
        <button type="button" className="campus-cta" disabled={ocupado || !lista} onClick={entregar} data-testid={`${prefijo}-entregar`}>
          <Send aria-hidden /> <span>{ocupado ? "Corrigiendo…" : lista || vacio ? "Entregar" : n < min ? `Te faltan ${min - n} palabras` : `Te sobran ${n - max} palabras`}</span>
        </button>
      </div>
      {ventana}
    </section>
  );
}

/** Si la corrección de una entrega avisó que el texto era pegado (para no perder el aviso al partir de ella). */
export const fuePegado = (avisos: string[]) => avisos.some((a) => /peg(ado|aste)/i.test(a));
