// Tras una publicación, una pestaña abierta con la versión anterior puede pedir un trozo de código que ya no existe (una página, un
// juego, el PDF…): recargar trae la versión nueva. Como mucho una vez por minuto, para no entrar en bucle si lo que falla es la red.
// (1-ene-2027) Mientras la recarga viene en camino, quien pidió el archivo ESPERA: ni falla ni le llega «nada» (el cargador de Vite lo
// aprende en script/espera-version.ts). Así cada sitio sigue con su espera de siempre, y no se asoma «Esta página tuvo un problema»,
// «Revisa tu conexión» ni nada parecido. Si la recarga no sale, a los 10 segundos falla de verdad: cada sitio lo dice, con su botón.
const CLAVE = "avivando:recarga-version";
/** Lo que se espera a la recarga. */
export const SE_RINDE_MS = 10_000;

let desde = -Infinity;
/** La página se está recargando sola para traer la versión nueva. */
export const recargando = (): boolean => Date.now() - desde < SE_RINDE_MS;

export function escucharVersionNueva(): void {
  window.addEventListener("vite:preloadError", (event) => {
    if (!recargando()) {
      try {
        const antes = Number(sessionStorage.getItem(CLAVE) || 0);
        if (Date.now() - antes < 60_000) return;
        sessionStorage.setItem(CLAVE, String(Date.now()));
      } catch {
        // Sin sessionStorage (modo privado estricto): mejor no recargar que arriesgar un bucle.
        return;
      }
      desde = Date.now();
      window.location.reload();
    }
    event.preventDefault();
    const falta = desde + SE_RINDE_MS + 50 - Date.now();
    Object.assign(event, { espera: new Promise<never>((_, falla) => setTimeout(() => falla(event.payload), falta)) });
  });
  // Un paso atrás (el botón del teléfono, o una ventana que se cierra) corta en Chrome la recarga que venía en camino: se pide otra vez.
  window.addEventListener("popstate", () => {
    if (recargando()) window.location.reload();
  });
}
