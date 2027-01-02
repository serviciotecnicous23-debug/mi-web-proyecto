/**
 * Los widgets de la aplicación de Android (docs/widgets-de-la-aplicacion.md): la web le deja al teléfono lo que van a enseñar, en la
 * lengua de la persona. Se pone al día al entrar, al estudiar y al cambiar de cuenta o de lengua; con la aplicación cerrada, el
 * teléfono pregunta él mismo cada rato. Solo en la aplicación que los trae (1.2.0 o más): lo mira app-puente.tsx.
 */
import type { QueryClient } from "@tanstack/react-query";
import type { DatosDeWidgets } from "@shared/app-widgets";
import { RUTAS } from "@shared/rutas-livianas";
import { VERSOS_DEL_DIA, rutaDelVerso } from "@shared/verso-del-dia";

export type PuenteDeWidgets = {
  nativo<T>(metodo: string, datos?: unknown): Promise<T>;
  /** La lengua de ahora, con sus catálogos ya cargados. */
  lengua(): Promise<{ codigo: string; t(texto: string): string }>;
  consultas: QueryClient;
};

/** Lo que recibe el teléfono: lo del servidor con sus títulos traducidos, y los versículos del mes. */
export function paraElTelefono(d: DatosDeWidgets, codigo: string, t: (texto: string) => string) {
  const a = d.academia;
  return {
    ...d,
    lengua: codigo,
    academia: a && { ...a, materia: a.materia && { ...a.materia, titulo: t(a.materia.titulo) }, leccion: a.leccion && { ...a.leccion, titulo: t(a.leccion.titulo) } },
    versos: VERSOS_DEL_DIA.map((v) => ({ cita: t(v.ref), texto: t(v.text), ir: rutaDelVerso(v.ref) })),
  };
}

export function prepararWidgets({ nativo, lengua, consultas }: PuenteDeWidgets): void {
  const cuentaDe = (x: unknown) => (x as { id?: number } | null | undefined)?.id ?? null;
  let cuenta: number | null | undefined;
  let reloj: ReturnType<typeof setTimeout> | undefined;
  const mandar = async () => {
    const r = await fetch("/api/app/widgets", { credentials: "include", cache: "no-store" });
    if (!r.ok) return;
    const [datos, { codigo, t }] = await Promise.all([r.json() as Promise<DatosDeWidgets>, lengua()]);
    if (datos.cuenta && cuenta !== undefined && datos.cuenta.id !== cuenta) return; // mientras contestaba, salió de su cuenta o entró con otra
    await nativo("poner", { json: JSON.stringify(paraElTelefono(datos, codigo, t)) });
  };
  // varias cosas seguidas (terminar una lección cambia media docena de datos) son un solo envío
  const pronto = (ms = 2000) => {
    clearTimeout(reloj);
    reloj = setTimeout(() => void mandar().catch(() => undefined), ms);
  };
  consultas.getQueryCache().subscribe((e) => {
    if (e.type !== "updated") return;
    const [clave] = e.query.queryKey;
    if (clave === "academia" && e.action.type === "invalidate") return pronto();
    if (clave !== RUTAS.auth.me || e.action.type !== "success") return;
    const ahora = cuentaDe(e.query.state.data);
    if (ahora === cuenta) return;
    // quien sale no deja su avance en la pantalla de inicio, aunque no haya señal para preguntar
    if (cuenta || ahora === null) void nativo("borrar").catch(() => undefined);
    cuenta = ahora;
    pronto();
  });
  new MutationObserver(() => pronto()).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  pronto(4000);
}
