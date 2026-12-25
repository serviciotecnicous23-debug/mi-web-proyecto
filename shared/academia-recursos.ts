// Los recursos de estudio de toda la academia en una lista (server/academia-recursos.ts, página /academia/recursos): los
// videos y audios de las lecciones, los recursos de cada sílabo y las lecturas ampliadas. Los tipos y lo que la página
// calcula con ellos (cuáles van primero, cuántos hay de cada tipo), sin nada de pantalla.

export type TipoRecurso = "video" | "audio" | "lectura" | "guia" | "ampliada";

export type RecursoListado = {
  tipo: TipoRecurso;
  titulo: string;
  fuente: string;
  /** Un enlace de afuera (YouTube, una editorial) o de la web («/biblioteca?…»); null si es un libro sin enlace. */
  url: string | null;
  minutos: number | null;
  materia: { id: string; titulo: string; lugar: string; nivel: number | null };
  /** La lección donde está (los videos y audios de las lecciones). */
  leccion: { id: string; n: number; titulo: string } | null;
};

export type RecursosAcademia = { recursos: RecursoListado[] };

/** El orden en que se cuentan y se muestran los tipos. */
export const TIPOS_RECURSO: readonly TipoRecurso[] = ["video", "lectura", "ampliada", "guia", "audio"];

/** El video de YouTube de un enlace (se ve en la página, con su miniatura), o null si es de otro sitio. */
export function videoDeYoutube(url: string | null): string | null {
  const m = url?.match(/^https:\/\/(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})(?![\w-])/);
  return m ? m[1] : null;
}

/** Cuántos hay de cada tipo, solo los que hay. */
export function cuentaPorTipo(lista: readonly RecursoListado[]): { tipo: TipoRecurso; n: number }[] {
  return TIPOS_RECURSO.map((tipo) => ({ tipo, n: lista.filter((r) => r.tipo === tipo).length })).filter((x) => x.n > 0);
}

/**
 * Lo que va primero en la página: de cada materia que estudia (en el orden dado), los videos de la lección que le toca,
 * los de las que siguen y, si queda lugar, el resto. La primera materia lleva hasta `max - 2`; las demás, lo que quede.
 */
export function recursosParaAhora(recursos: readonly RecursoListado[], estudia: readonly { id: string; leccion: number }[], max = 6): RecursoListado[] {
  const out: RecursoListado[] = [];
  const vistos = new Set<string>();
  estudia.forEach((m, k) => {
    // lejos de la lección que toca, más atrás: primero esa, después las siguientes; lo de la materia entera, después; lo ya pasado, al final
    const peso = (r: RecursoListado) => (r.leccion ? (r.leccion.n >= m.leccion ? r.leccion.n - m.leccion : 200 - r.leccion.n) : 100) + (r.tipo === "video" ? 0 : 50);
    const suyos = recursos.filter((r) => r.materia.id === m.id && r.url).sort((a, b) => peso(a) - peso(b));
    const tope = k === 0 && estudia.length > 1 ? max - 2 : max;
    for (const r of suyos) {
      if (out.length >= tope) break;
      if (vistos.has(r.url!) || peso(r) >= 190) continue;
      vistos.add(r.url!);
      out.push(r);
    }
  });
  return out;
}
