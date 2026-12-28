// Los resaltados del alumno pintados sobre el texto de una lección (cada uno, la primera vez que aparece en su bloque). Al tocar uno
// se abre su ventana (en-leccion.tsx escucha el toque y lo busca por su número).
import { Fragment } from "react";
import { fondoDeColor } from "./texto";
import { tramoDe } from "./tramos";
import "./cuaderno.css";

export type Marca = { id: number; texto: string; color: string; conNota: boolean };

export function conMarcas(texto: string, marcas?: Marca[]): React.ReactNode {
  if (!marcas?.length || !texto) return texto;
  const rangos: { desde: number; hasta: number; m: Marca }[] = [];
  for (const m of marcas) {
    const [desde, hasta] = tramoDe(texto, m.texto) ?? [0, 0];
    if (hasta > desde && !rangos.some((x) => desde < x.hasta && x.desde < hasta)) rangos.push({ desde, hasta, m });
  }
  if (!rangos.length) return texto;
  rangos.sort((a, b) => a.desde - b.desde);
  const out: React.ReactNode[] = [];
  let ultimo = 0;
  rangos.forEach((r, i) => {
    if (r.desde > ultimo) out.push(<Fragment key={`t${i}`}>{texto.slice(ultimo, r.desde)}</Fragment>);
    out.push(
      <mark key={`m${i}`} className={`cu-marca ${fondoDeColor(r.m.color)}`} data-resaltado={r.m.id} data-con-nota={r.m.conNota || undefined}>
        {texto.slice(r.desde, r.hasta)}
      </mark>,
    );
    ultimo = r.hasta;
  });
  if (ultimo < texto.length) out.push(<Fragment key="fin">{texto.slice(ultimo)}</Fragment>);
  return out;
}
