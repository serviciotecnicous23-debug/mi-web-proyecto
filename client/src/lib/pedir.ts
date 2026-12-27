// Pedir algo al servidor desde las páginas del sitio (comunidad, oración…): con el mensaje del servidor, que ya viene en
// español, o uno claro si no hay conexión o la persona no entró.
const MOTIVOS: Record<number, string> = { 401: "Entra con tu cuenta para hacerlo.", 429: "Hiciste muchas cosas seguidas. Espera un minuto." };
/** El error de `pedir`: con el estado HTTP y lo que contestó el servidor (`datos`), si contestó algo. */
export type Fallo = Error & { estado?: number; datos?: unknown };

export async function pedir<T>(metodo: string, url: string, cuerpo?: unknown): Promise<T> {
  const res = await fetch(url, { method: metodo, credentials: "include", ...(cuerpo === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) }) })
    // sin conexión, el navegador lo dice en inglés («Load failed»)
    .catch(() => Promise.reject(new Error("No hubo conexión con la página. Revisa tu internet y prueba otra vez.")));
  if (!res.ok) {
    const datos = await res.json().catch(() => null);
    throw Object.assign(new Error(datos?.message || MOTIVOS[res.status] || "No se pudo. Prueba otra vez."), { estado: res.status, datos });
  }
  return (await res.json().catch(() => undefined)) as T;
}
