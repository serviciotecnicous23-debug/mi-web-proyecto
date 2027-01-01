/**
 * Las portadas de los juegos de mesa. Lo ya publicado en `arte-juegos/v1` se guarda un año en cada teléfono: una portada
 * nueva lleva otro nombre. Las de los juegos en 3D son fotos de su propia mesa (docs/mesas-3d.md).
 */
const NUEVAS: Record<string, string> = { jubileo: "mesa-jubileo-2", "damas-chinas": "mesa-damas-chinas-2", escaleras: "mesa-escaleras-2", parchis: "mesa-parchis-2", damas: "mesa-damas-2", "cuatro-en-raya": "mesa-cuatro-en-raya-2", "tres-en-raya": "mesa-tres-en-raya-2", memoria: "mesa-memoria-2", generala: "mesa-generala-2" };

/** El nombre del archivo, sin carpeta ni terminación. */
export const portadaMesa = (id: string) => NUEVAS[id] ?? `mesa-${id}`;
/** Los de preguntas: «¿Quién soy?» sigue con la suya. */
export const portadaPreguntas = (id: string) => (id === "quien" ? "juego-quien" : `preguntas-${id}`);
