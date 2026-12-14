/**
 * La radio dentro de la web (RadioDock): desde la v20 del tema, la página de la radio se ve en
 * /radio igual que en su propia dirección, con sus cuatro botones. Al cargar, la radio saluda a la
 * web y la web contesta; así la radio sabe que está dentro de la web del ministerio, y sus botones
 * «Juegos» y «Ministerio» le piden a la web que abra esas páginas aquí mismo, sin cortar la radio.
 *
 * Lo que llega de otra página nunca elige a dónde se va: solo valen estas rutas.
 */
export const RUTAS_DESDE_LA_RADIO = ["/juegos", "/bienvenida?desde=radio"] as const;

export type RutaDesdeLaRadio = (typeof RUTAS_DESDE_LA_RADIO)[number];

export type MensajeDeLaRadio = { tipo: "hola" } | { tipo: "ir"; ruta: RutaDesdeLaRadio };

/** La respuesta de la web al saludo de la radio. */
export const SALUDO_DE_LA_WEB = { af: "web", tipo: "hola" } as const;

function esRutaDesdeLaRadio(ruta: unknown): ruta is RutaDesdeLaRadio {
  return typeof ruta === "string" && (RUTAS_DESDE_LA_RADIO as readonly string[]).includes(ruta);
}

/** Lee un mensaje de la radio; cualquier otra cosa (o una ruta que no está en la lista) da null. */
export function leerMensajeDeLaRadio(datos: unknown): MensajeDeLaRadio | null {
  if (!datos || typeof datos !== "object") return null;
  const d = datos as Record<string, unknown>;
  if (d.af !== "radio") return null;
  if (d.tipo === "hola") return { tipo: "hola" };
  if (d.tipo === "ir" && esRutaDesdeLaRadio(d.ruta)) return { tipo: "ir", ruta: d.ruta };
  return null;
}
