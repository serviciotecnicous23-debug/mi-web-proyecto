// Lo de «Para la vida» que todavía no llegó al servidor, en la web (27-dic): antes, si se cerraba la página sin señal, se perdía.
// Cuándo se manda y qué se hace con lo que queda en el aparato lo decide components/academia/leccion/respuesta.ts; aquí está lo de
// esta página. Lo usa la lección y, si quedó algo de otra vez, cualquier página de la web (components/layout.tsx).
import type { Escrito, Guardada } from "@shared/reflexion";
import { Buzon, NoLlegoReflexion } from "@/components/academia/leccion/respuesta";
import { equipo } from "@/lib/cuaderno-sin-enviar";
import { conInternet } from "@/lib/pedir";

/** Guarda la respuesta de una lección y devuelve cómo quedó. */
async function mandar(cuenta: number, leccion: string, q: Escrito): Promise<Guardada> {
  const body = JSON.stringify({ ...q, cuenta });
  const res = await fetch(`/api/academia/leccion/${encodeURIComponent(leccion)}/reflexion`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body, credentials: "include",
    // (si la página se está cerrando, sale igual; y con una raya de señal no se queda esperando para siempre)
    keepalive: document.visibilityState === "hidden" && body.length < 30_000, signal: AbortSignal.timeout?.(20_000),
  }).catch(() => {
    throw new NoLlegoReflexion(0);
  });
  const r = (await res.json().catch(() => null)) as (Partial<Guardada> & { message?: string }) | null;
  if (!res.ok) throw new NoLlegoReflexion(res.status, r?.message);
  // (dice que todo está bien y no se entiende: llegó cortado, o contestó la entrada de un wifi; no llegó)
  if (typeof r?.texto !== "string" || !r.marcas || !r.vez) throw new NoLlegoReflexion(0);
  return { texto: r.texto, marcas: r.marcas, vez: r.vez };
}

export const buzon = new Buzon({
  equipo, mandar, conInternet, azar: Math.random,
  luego(ms, hacer) {
    const t = window.setTimeout(hacer, ms);
    return () => window.clearTimeout(t);
  },
});

window.addEventListener("storage", (e) => {
  if (e.key && e.newValue == null) buzon.quitaronEnOtra(e.key, e.oldValue);
});
