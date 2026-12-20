// Los premios de la ilustración se deducen del avance. Releer una lección no entrega otra copia.
import { familiaLogro, type EstadoFamilia } from "./academia-logros";


type Unidad = "lecciones" | "materias" | "niveles";
export type ProgresoColeccion = Record<Unidad, number> & { rangos?: Readonly<Record<string, number>> };
export type PremioColeccion = {
  id: string;
  tipo: "traje" | "accesorio";
  nombre: string;
  unidad: Unidad;
  meta: number;
  /** Rangos que ya daban el torso equivalente. Los accesorios solo se ganan en clase. */
  alternativas?: readonly { logro: string; rango: number }[];
};

export const COLECCION: readonly PremioColeccion[] = [
  { tipo: "traje", id: "original", nombre: "Original", unidad: "lecciones", meta: 0 },
  { tipo: "traje", id: "estudio", nombre: "Estudio", unidad: "lecciones", meta: 0 },
  { tipo: "traje", id: "bosque", nombre: "Bosque", unidad: "lecciones", meta: 1,
    alternativas: [{ logro: "practicas", rango: 1 }] },
  { tipo: "traje", id: "mision", nombre: "Misión", unidad: "lecciones", meta: 3,
    alternativas: [{ logro: "dias", rango: 1 }] },
  { tipo: "traje", id: "marino", nombre: "Azul marino", unidad: "lecciones", meta: 6,
    alternativas: [{ logro: "constancia", rango: 2 }, { logro: "materias", rango: 1 }] },
  { tipo: "traje", id: "grana", nombre: "Grana", unidad: "lecciones", meta: 12,
    alternativas: [{ logro: "perfectas", rango: 2 }] },
  { tipo: "traje", id: "ministerio", nombre: "Uniforme del Ministerio", unidad: "materias", meta: 1 },
  { tipo: "traje", id: "radio", nombre: "Radio", unidad: "materias", meta: 1,
    alternativas: [{ logro: "dias", rango: 2 }] },
  { tipo: "traje", id: "honor", nombre: "Gala de honor", unidad: "materias", meta: 3,
    alternativas: [{ logro: "excelencia", rango: 2 }, { logro: "niveles", rango: 3 }] },
  { tipo: "traje", id: "graduacion", nombre: "Graduación", unidad: "niveles", meta: 1 },
  { tipo: "accesorio", id: "nada", nombre: "Sin accesorio", unidad: "lecciones", meta: 0 },
  { tipo: "accesorio", id: "gafas", nombre: "Gafas de lectura", unidad: "lecciones", meta: 1 },
  { tipo: "accesorio", id: "insignia", nombre: "Insignia de estudio", unidad: "lecciones", meta: 3 },
  { tipo: "accesorio", id: "auriculares", nombre: "Auriculares", unidad: "lecciones", meta: 12 },
  { tipo: "accesorio", id: "laurel", nombre: "Corona de laurel", unidad: "materias", meta: 1 },
  { tipo: "accesorio", id: "birrete", nombre: "Birrete de graduación", unidad: "niveles", meta: 1 },
  { tipo: "accesorio", id: "corona", nombre: "Corona de oro", unidad: "niveles", meta: 2 },
];

/** Los conjuntos son combinaciones, sin otra copia de las prendas ni un permiso nuevo.
 * Se envían por separado para que el servidor compruebe las dos piezas al guardar. */
export const CONJUNTOS_ALUMNO = [
  ["bosque","gafas"], ["mision","insignia"], ["grana","auriculares"],
  ["radio","laurel"], ["graduacion","birrete"], ["honor","corona"],
].map(([prenda, adorno]) => ({
  traje: COLECCION.find(p => p.tipo === "traje" && p.id === prenda)!,
  accesorio: COLECCION.find(p => p.tipo === "accesorio" && p.id === adorno)!,
}));

export function avanceConjunto(c: typeof CONJUNTOS_ALUMNO[number], progreso: ProgresoColeccion) {
  const pendientes = [c.traje, c.accesorio].filter(p => !premioAbierto(p, progreso));
  // Si dos piezas se consiguen con la misma clase, basta mostrar esa meta una vez.
  const falta = pendientes.filter(p => !p.alternativas || !pendientes.some(o =>
    !o.alternativas && p.unidad === o.unidad && o.meta >= p.meta));
  return { disponible: !pendientes.length, falta };
}

/** La pantalla lee los recuentos de «Mis logros». El guardado los consulta de nuevo en el servidor. */
export function progresoColeccion(datos?: { familias: readonly Pick<EstadoFamilia, "id" | "valor" | "rango">[] } | null): ProgresoColeccion {
  const familias = datos?.familias ?? [];
  const valor = (id: string) => familias.find((f) => f.id === id)?.valor ?? 0;
  return {
    lecciones: valor("lector"), materias: valor("materias"), niveles: valor("niveles"),
    rangos: Object.fromEntries(familias.map((f) => [f.id, f.rango])),
  };
}

export function premioAbierto(premio: PremioColeccion, progreso: ProgresoColeccion): boolean {
  return premio.meta === 0 || progreso[premio.unidad] >= premio.meta
    || !!premio.alternativas?.some(({ logro, rango }) => (progreso.rangos?.[logro] ?? 0) >= rango);
}

export function requisitoPremio(premio: PremioColeccion): string {
  if (premio.meta === 0) return "Disponible desde el inicio";
  const { unidad, meta } = premio;
  const principal = unidad === "lecciones" ? (meta === 1 ? "Completa una lección" : `Completa ${meta} lecciones`)
    : unidad === "materias" ? (meta === 1 ? "Aprueba una materia" : `Aprueba ${meta} materias`)
    : meta === 1 ? "Completa un nivel" : `Completa ${meta} niveles`;
  const alternativas = premio.alternativas?.map(({ logro, rango }) => {
    const familia = familiaLogro(logro)!;
    return familia.meta(familia.metas[rango - 1]).toLowerCase();
  });
  return [principal, ...(alternativas ?? [])].join(" o ");
}
