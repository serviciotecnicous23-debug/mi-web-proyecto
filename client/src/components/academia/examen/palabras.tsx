// El contador de palabras de lo que se escribe en la academia: una barra que se llena, con la marca de lo mínimo.
import "./examen.css";

export const contarPalabras = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

export function ContadorPalabras({ n, min, max, testId = "examen-palabras" }: { n: number; min: number; max: number; testId?: string }) {
  const estado = n > max ? "pasa" : n >= min ? "bien" : "falta";
  return (
    <div className="ex-palabras" data-estado={estado} data-testid={testId}>
      <span className="ex-palabras-barra" aria-hidden>
        <i style={{ width: `${Math.min(100, (100 * n) / max)}%` }} />
        <b style={{ left: `${(100 * min) / max}%` }} />
      </span>
      <p>
        <b>{n === 1 ? "1 palabra" : `${n} palabras`}</b>
        <span>{estado === "falta" ? `Escribe entre ${min} y ${max}` : estado === "bien" ? `Vas bien: hasta ${max}` : `Te pasaste: el máximo es ${max}`}</span>
      </p>
    </div>
  );
}
