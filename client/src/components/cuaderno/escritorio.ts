// El guardado del cuaderno en la web: lo de guardado.ts con lo de esta página (el almacenamiento del equipo, el servidor y la
// cuenta). Al guardar algo, pone al día lo que la página ya había pedido. Lo que quedó de antes en el equipo se manda desde
// cualquier página de la web: lo trae el marco (components/layout.tsx).
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CuadernoLista, NotaCompleta, NotaCreada } from "@shared/cuaderno";
import { equipo } from "@/lib/cuaderno-sin-enviar";
import { conInternet } from "@/lib/pedir";
import { queryClient } from "@/lib/queryClient";
import { cuentaDeAqui, pedir } from "./api";
import { Escritorio, type EstadoGuardado, type Paso } from "./guardado";

/** Si la página se está cerrando, sale igual (el navegador deja hasta 64 KB). */
const mandar = <T>(metodo: "POST" | "PUT", url: string, cuerpo: unknown) =>
  pedir<T>(metodo, url, cuerpo, { keepalive: document.visibilityState === "hidden" && JSON.stringify(cuerpo).length < 30_000 });

/** Pone al día algo que la página ya había pedido. Si venía en camino, puede ser de antes: se deja, y si no había nada, se pide otra vez. */
function ponerAlDia<T>(clave: unknown[], cambiar: (v: T) => T) {
  void queryClient.cancelQueries({ queryKey: clave, exact: true });
  if (queryClient.getQueryData(clave) === undefined) void queryClient.invalidateQueries({ queryKey: clave, exact: true });
  else queryClient.setQueryData<T>(clave, (v) => v && cambiar(v));
}

function alGuardar(r: NotaCompleta) {
  // (llegó antes y ya la habían eliminado en otro equipo)
  if (r.borrada) return void queryClient.invalidateQueries({ queryKey: ["cuaderno"] });
  ponerAlDia<NotaCompleta>(["cuaderno", "nota", r.id], () => r);
  if (r.leccionId) ponerAlDia<{ nota: NotaCompleta | null }>(["cuaderno", "leccion", r.leccionId], (v) => (!v.nota || v.nota.id === r.id ? { ...v, nota: r } : v));
  // (en la lista, enseguida: ya no está entre las de «Solo en este equipo» y, hasta que llegara la lista nueva, parecería que se perdió)
  queryClient.setQueryData<CuadernoLista>(["cuaderno", "lista", "", "", "", "todas"], (v) => v && { ...v, notas: [r, ...v.notas.filter((n) => n.id !== r.id)] });
  void queryClient.invalidateQueries({ queryKey: ["cuaderno", "lista"] });
}

/** La nota se eliminó, aquí o en otro equipo: fuera de lo que la página ya había pedido. */
export function quitarDeLaPagina({ id, leccionId }: Pick<NotaCompleta, "id" | "leccionId">) {
  queryClient.setQueryData<NotaCompleta>(["cuaderno", "nota", id], (v) => v && { ...v, borrada: v.borrada ?? new Date().toISOString() });
  if (leccionId) queryClient.setQueryData<{ nota: NotaCompleta | null }>(["cuaderno", "leccion", leccionId], (v) => (v?.nota?.id === id ? { ...v, nota: null } : v));
  queryClient.setQueriesData<CuadernoLista>({ queryKey: ["cuaderno", "lista"] }, (v) => v && { ...v, notas: v.notas.filter((n) => n.id !== id) });
}

export const escritorio = new Escritorio({
  equipo,
  servidor: {
    crear: (n) => mandar<NotaCreada>("POST", "/api/cuaderno/notas", n),
    guardar: (id, n) => mandar<NotaCompleta>("PUT", `/api/cuaderno/notas/${id}`, n),
  },
  cuenta: cuentaDeAqui,
  conInternet,
  luego(ms, hacer) {
    const t = window.setTimeout(hacer, ms);
    return () => window.clearTimeout(t);
  },
  ahora: Date.now,
  alGuardar,
  alEliminar: quitarDeLaPagina,
});

window.addEventListener("online", () => escritorio.mandarTodo());
document.addEventListener("visibilitychange", () => (document.visibilityState === "hidden" ? escritorio.alEsconderse() : escritorio.mandarTodo()));

const nada = () => () => {};
const ninguna = () => null;

/**
 * La nota abierta en un editor: su texto, cómo va su guardado y cómo cambiarla. `deAfuera` cambia cuando el texto cambió sin que
 * se escribiera aquí (llegó de otro equipo, o ahora es otra nota). Con `soloLeer` (la papelera) se muestra tal cual. Otra nota
 * lleva otra `key`.
 */
export function useNotaEditable(inicial: NotaCompleta, alGuardar?: (n: NotaCompleta) => void, soloLeer = false) {
  const [{ n, vez }, setN] = useState(() => ({ n: soloLeer ? null : escritorio.abrir(inicial), vez: 0 }));
  const avisar = useRef(alGuardar);
  useEffect(() => {
    avisar.current = alGuardar;
  });
  useEffect(() => n?.usar((r) => avisar.current?.(r)), [n]);
  // la página volvió a pedir la nota, o ahora le toca otra (la lección ya tiene la suya)
  const ultima = useRef(inicial);
  useEffect(() => {
    if (!n || ultima.current === inicial) return;
    ultima.current = inicial;
    if (n.cedeA(inicial)) setN({ n: escritorio.abrir(inicial), vez: vez + 1 });
    else n.llega(inicial);
  }, [n, vez, inicial]);
  const vista = useSyncExternalStore(n ? n.suscribir : nada, n ? n.foto : ninguna) ?? { nota: inicial, estado: "guardado" as EstadoGuardado, deAfuera: 0, porque: null, anotada: true, paso: null as Paso | null };
  return { ...vista, deAfuera: `${vez}-${vista.deAfuera}`, cambiar: n?.cambiar ?? nada, enCurso: n };
}

/** Las notas con algo que por ahora está solo en este equipo. */
export const useSinEnviar = () => useSyncExternalStore(escritorio.suscribir, escritorio.sinEnviar);

/**
 * Mientras no llega la nota del servidor (se pidió en `q` y falló), la que quedó en este equipo. Es la misma mientras `abierta`,
 * aunque se guarde y ya no esté entre las que faltan: el editor no se cierra con la persona escribiendo. Al guardarla se le dice
 * cómo quedó.
 */
export function useLaDeAqui(q: { data: unknown; isLoading: boolean; errorUpdateCount: number }, cual: (n: NotaCompleta) => boolean, abierta: boolean) {
  const [suya, setSuya] = useState<NotaCompleta>();
  const deEsta = suya && cual(suya) ? suya : undefined;
  const hallada = useSinEnviar().find(cual);
  const sirve = abierta && !q.data && (!!deEsta || !q.isLoading || q.errorUpdateCount > 0);
  const va = sirve ? deEsta ?? hallada : undefined;
  if (va !== suya) setSuya(va);
  return [va, setSuya] as const;
}
