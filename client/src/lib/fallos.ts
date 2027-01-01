// Si algo se rompe en la página, la web se entera (shared/fallos.ts): qué fue y dónde, nunca a quién.
import { esRuido, type TipoDeFallo } from "@shared/fallos";
import { recargando } from "./version-nueva";

/** Un fallo que se repite sin parar no puede gastarle la señal a nadie: uno de cada clase, y pocos cada vez que se abre la web. */
const TOPE = 6;
const dichos = new Set<string>();

export function avisarFallo(tipo: TipoDeFallo, error: unknown): void {
  // lo que se rompe porque la página ya se está recargando con la versión nueva se arregla solo
  if (recargando()) return;
  try {
    const e = error instanceof Error ? error : new Error(typeof error === "string" ? error : String((error as { message?: unknown } | null)?.message ?? ""));
    if (esRuido(e, tipo)) return;
    const mensaje = `${e.name}: ${e.message}`.slice(0, 600);
    if (dichos.size >= TOPE || dichos.has(mensaje)) return;
    dichos.add(mensaje);
    // keepalive: sale aunque la página se esté cerrando. Sin la cuenta: no hace falta saber quién es
    void fetch("/api/fallos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo, mensaje, pila: (e.stack ?? "").slice(0, 3000), lugar: location.pathname }),
      keepalive: true,
      credentials: "omit",
    }).catch(() => {});
  } catch {
    // avisar de un fallo no puede ser otro fallo
  }
}

/** Lo que se rompe sin que la página lo atrape. */
export function escucharFallos(): void {
  window.addEventListener("error", (e) => void (e.error && avisarFallo("codigo", e.error)));
  window.addEventListener("unhandledrejection", (e) => void (e.reason instanceof Error && avisarFallo("codigo", e.reason)));
}
