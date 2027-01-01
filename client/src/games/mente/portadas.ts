/**
 * Las portadas de los juegos que usan este motor. Lo ya publicado en `arte-juegos/v1` se guarda un año en cada teléfono:
 * una portada nueva lleva otro nombre y se anota aquí (docs/palabras-y-mente.md).
 */
const NUEVAS: Record<string, string> = { panes: "mente-panes-2" };

/** El nombre del archivo, sin carpeta ni terminación. */
export const portadaMente = (id: string) => NUEVAS[id] ?? `mente-${id}`;
