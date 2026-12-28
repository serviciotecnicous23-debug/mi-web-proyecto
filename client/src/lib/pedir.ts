// Pedir algo al servidor desde las páginas del sitio (comunidad, oración…): con el mensaje del servidor, que ya viene en
// español, o uno claro si no hay conexión o la persona no entró.
const MOTIVOS: Record<number, string> = { 401: "Entra con tu cuenta para hacerlo.", 429: "Hiciste muchas cosas seguidas. Espera un minuto." };
/** El error de `pedir`: con el estado HTTP y lo que contestó el servidor (`datos`), si contestó algo. */
export type Fallo = Error & { estado?: number; datos?: unknown };

/** ¿Hay internet? Lo dice el navegador; si no lo sabe, se supone que sí. */
export const conInternet = () => typeof navigator === "undefined" || navigator.onLine !== false;

export async function pedir<T>(metodo: string, url: string, cuerpo?: unknown): Promise<T> {
  // (el navegador lo dice en inglés: «Load failed»)
  const sinConexion = () => new Error("No hubo conexión con la página. Revisa tu internet y prueba otra vez.");
  const res = await fetch(url, { method: metodo, credentials: "include", ...(cuerpo === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) }) })
    .catch(() => Promise.reject(sinConexion()));
  if (!res.ok) {
    const datos = await res.json().catch(() => null);
    throw Object.assign(new Error(datos?.message || MOTIVOS[res.status] || "No se pudo. Prueba otra vez."), { estado: res.status, datos });
  }
  try {
    return (await res.json()) as T;
  } catch {
    // (27-dic) Dice que todo está bien y no se puede leer: llegó cortado, o contestó la red (la entrada del wifi de un hotel). Al
    // guardar algo, el servidor sí puede contestar sin datos.
    if (metodo === "GET" || res.headers.get("content-type")?.includes("text/html")) throw sinConexion();
    return undefined as T;
  }
}
