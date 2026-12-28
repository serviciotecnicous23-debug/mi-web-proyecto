import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link } from "wouter";
import { numero } from "@/components/academia/seguimiento";

type Fila = { nombre: string; n: number; nota?: string; enlace?: string };

/** Una lista con barras de una sola serie: el nombre, su cifra y su nota (o su parte del total, si `de` no es 0). */
export function Barras({ filas, de, corta = 6, cifra = numero }: { filas: Fila[]; de: number; corta?: number; cifra?: (n: number) => string }) {
  const [todas, setTodas] = useState(false);
  const tope = Math.max(1, ...filas.map((f) => f.n));
  const conNota = de > 0 || filas.some((f) => f.nota);
  return (
    <>
      <ul className="ig-barras">
        {filas.slice(0, todas ? filas.length : corta).map((f, i) => (
          <li key={`${f.enlace ?? f.nombre}-${i}` /* dos personas se pueden llamar igual */}>
            <b>{f.enlace ? <Link href={f.enlace}>{f.nombre}</Link> : f.nombre}</b>
            <em>{cifra(f.n)}{conNota && <small>{f.nota ?? (de > 0 ? `${Math.round((100 * f.n) / de)} %` : "")}</small>}</em>
            <span className="pa-barra" aria-hidden="true"><span style={{ width: `${f.n > 0 ? Math.max(2, (100 * f.n) / tope) : 0}%` }} /></span>
          </li>
        ))}
      </ul>
      {filas.length > corta && !todas && <button type="button" className="ig-mas" onClick={() => setTodas(true)}>{filas.length - corta === 1 ? "Ver 1 más" : `Ver los otros ${filas.length - corta}`} <ChevronDown aria-hidden="true" /></button>}
    </>
  );
}
