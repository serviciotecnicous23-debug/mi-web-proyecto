// El buscador del panel de administración: personas, cursos, eventos, mensajes y las partes del panel, en un solo campo.
// Busca sin importar tildes ni mayúsculas, con todas las palabras (shared/buscar-texto.ts); lo que empieza igual que lo
// escrito va primero.
import { contieneTodos, normalizar, terminos } from "@shared/buscar-texto";

export type ClaseResultado = "persona" | "curso" | "evento" | "mensaje" | "parte";
/** Algo que se puede encontrar. `mas`: otras palabras con las que se busca (el correo, el teléfono, para qué sirve). */
export type Buscable = { clase: ClaseResultado; id: string; titulo: string; detalle?: string; mas?: string };

export const NOMBRE_CLASE: Record<ClaseResultado, string> = { parte: "En el panel", persona: "Personas", curso: "Cursos", evento: "Eventos", mensaje: "Mensajes de contacto" };
const ORDEN: ClaseResultado[] = ["parte", "persona", "curso", "evento", "mensaje"];
/** Cuántos se muestran de cada clase. */
const TOPE: Record<ClaseResultado, number> = { parte: 3, persona: 6, curso: 3, evento: 3, mensaje: 3 };

/** Los resultados, por clases y en orden. Un correo o un teléfono a medias también encuentra a su dueño. */
export function buscarEnElPanel<T extends Buscable>(q: string, cosas: readonly T[]): { clase: ClaseResultado; nombre: string; items: T[]; total: number }[] {
  const escrito = normalizar(q).trim();
  if (escrito.length < 2) return [];
  const palabras = terminos(q);
  const cifras = escrito.replace(/\D/g, "");
  const cumple = (c: T) => {
    const todo = `${c.titulo} ${c.detalle ?? ""} ${c.mas ?? ""}`;
    if (palabras.length && contieneTodos(todo, palabras)) return true;
    if (escrito.includes("@") || escrito.includes(".")) return normalizar(todo).includes(escrito);
    return cifras.length >= 4 && cifras.length === escrito.replace(/[\s()+-]/g, "").length && todo.replace(/\D/g, "").includes(cifras);
  };
  const puesto = (c: T) => {
    const t = normalizar(c.titulo);
    return t.startsWith(escrito) ? 0 : t.split(/\s+/).some((p) => p.startsWith(escrito)) ? 1 : 2;
  };
  return ORDEN.map((clase) => {
    const todos = cosas.filter((c) => c.clase === clase && cumple(c));
    const items = todos.map((c, i) => ({ c, i, p: puesto(c) })).sort((a, b) => a.p - b.p || a.i - b.i).slice(0, TOPE[clase]).map((x) => x.c);
    return { clase, nombre: NOMBRE_CLASE[clase], items, total: todos.length };
  }).filter((g) => g.items.length > 0);
}
