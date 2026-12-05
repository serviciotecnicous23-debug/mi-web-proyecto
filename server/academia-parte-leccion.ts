/**
 * La parte de la lección de donde sale una frase (la frase de apoyo de una actividad): el párrafo, la lista o la nota
 * que la tiene, con el subtítulo de su sección. Cuando el alumno falla dos veces el mismo objetivo, la práctica le
 * ofrece releer justo esa parte (docs/academia.md, «El motor de prácticas»).
 *
 * Casi todas las frases de apoyo están tal cual en su lección (14 923 de 15 092 al 5-dic-2026); las demás se buscan por
 * parecido (el 60 % de sus palabras de 4 letras o más) y, si tampoco, no se ofrece nada.
 */
import { CONTENIDO } from "./academia/index";
import type { LeccionContenido } from "./academia/tipos";
import type { ParteLeccion } from "@shared/practicas";

const normal = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

type Parte = ParteLeccion & { norm: string };

/** Las partes de una lección, en orden: lo de «Para empezar», cada párrafo, lista, nota o esquema, y la idea clave. */
export function partesDe(l: LeccionContenido): Parte[] {
  const out: Parte[] = [];
  const poner = (titulo: string | null, textos: string[], bloque: number) => {
    const limpios = textos.map((t) => t.trim()).filter(Boolean);
    if (limpios.length) out.push({ titulo, textos: limpios, bloque, norm: normal(limpios.join(" ")) });
  };
  poner("Para empezar", [l.paraEmpezar], -1);
  let titulo: string | null = null;
  l.bloques.forEach((b, i) => {
    switch (b.t) {
      case "subtitulo":
        titulo = b.texto;
        break;
      case "parrafo":
        poner(titulo, [b.texto], i);
        break;
      case "nota":
        poner(b.titulo ?? titulo, [b.texto], i);
        break;
      case "lista":
        poner(titulo, b.items, i);
        break;
      case "pasos":
        poner(b.titulo, b.pasos.map((p) => `${p.titulo}: ${p.texto}`), i);
        break;
      case "linea":
        poner(b.titulo, b.eventos.map((e) => `${e.fecha}: ${e.texto}`), i);
        break;
      case "cuadro":
        poner(b.titulo, b.filas.map((f) => f.join(" · ")), i);
        break;
      default:
        break;
    }
  });
  poner("La idea clave", [l.ideaClave], -2);
  poner("Para la vida", [l.paraLaVida.texto], -3);
  return out;
}

const cache = new Map<string, Parte[]>();

/** La parte de la lección que tiene la frase (null si no está en la lección o si la parte es solo la frase). */
export function parteDeLeccion(leccionId: string, frase: string): ParteLeccion | null {
  const l = CONTENIDO.get(leccionId);
  const f = normal(frase ?? "");
  if (!l || f.split(" ").length < 3) return null;
  let partes = cache.get(leccionId);
  if (!partes) cache.set(leccionId, (partes = partesDe(l)));
  let p = partes.find((x) => x.norm.includes(f));
  if (!p) {
    const ws = [...new Set(f.split(" ").filter((w) => w.length >= 4))];
    let mejor = 0;
    for (const x of partes) {
      const suyas = new Set(x.norm.split(" "));
      const r = ws.filter((w) => suyas.has(w)).length / Math.max(1, ws.length);
      if (r > mejor) [mejor, p] = [r, x];
    }
    if (ws.length < 3 || mejor < 0.6) p = undefined;
  }
  if (!p) return null;
  if (p.norm !== f) return { titulo: p.titulo, textos: p.textos, bloque: p.bloque };
  // la frase sola ya la ve en «Lo dice la lección»: releer es para leer lo que la rodea en su sección
  const k = partes.indexOf(p);
  const juntas = [partes[k - 1], p, partes[k + 1]].filter((x): x is Parte => !!x && x.bloque >= 0 && x.titulo === p!.titulo);
  return juntas.length > 1 ? { titulo: p.titulo, textos: juntas.flatMap((x) => x.textos), bloque: p.bloque } : null;
}
