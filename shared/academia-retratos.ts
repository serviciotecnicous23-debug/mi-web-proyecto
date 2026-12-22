/** Subconjunto de Aspecto. Los personajes anteriores a v2 no guardaban el color de ojos. */
export type RasgosAlumno = {
  base: "h" | "m";
  /** Ilustración elegida por el alumno, aunque después cambie sus rasgos. */
  ilustracion?: string;
  piel: number;
  pelo: string;
  barba: boolean;
  colorPelo: number;
  ojos?: number;
};

export type RetratoAlumno = Readonly<Required<Omit<RasgosAlumno, "ilustracion">> & { id: string; nombre: string }>;

/** Las claves de piel, pelo y ojos corresponden a las paletas de academia-personaje. */
export const RETRATOS_ALUMNO: readonly RetratoAlumno[] = [
  { id: "mateo",  nombre: "Mateo",  base: "h", piel: 3, pelo: "raya",   barba: false, colorPelo: 2, ojos: 0 },
  { id: "noemi",  nombre: "Noemí",  base: "m", piel: 6, pelo: "largo",  barba: false, colorPelo: 1, ojos: 1 },
  { id: "samuel", nombre: "Samuel", base: "h", piel: 8, pelo: "rapado", barba: false, colorPelo: 0, ojos: 1 },
  { id: "sara",   nombre: "Sara",   base: "m", piel: 2, pelo: "monos",  barba: false, colorPelo: 2, ojos: 0 },
  { id: "elias",  nombre: "Elías",  base: "h", piel: 5, pelo: "raya",   barba: true,  colorPelo: 1, ojos: 0 },
  { id: "ines",   nombre: "Inés",   base: "m", piel: 1, pelo: "largo",  barba: false, colorPelo: 7, ojos: 4 },
  { id: "david",  nombre: "David",  base: "h", piel: 1, pelo: "raya",   barba: false, colorPelo: 5, ojos: 6 },
  { id: "ruth",   nombre: "Ruth",   base: "m", piel: 8, pelo: "monos",  barba: false, colorPelo: 0, ojos: 1 },
  { id: "andres", nombre: "Andrés", base: "h", piel: 4, pelo: "rapado", barba: true,  colorPelo: 8, ojos: 2 },
  { id: "miriam", nombre: "Miriam", base: "m", piel: 4, pelo: "largo",  barba: false, colorPelo: 0, ojos: 0 },
  { id: "joel",   nombre: "Joel",   base: "h", piel: 6, pelo: "rapado", barba: true,  colorPelo: 0, ojos: 1 },
  { id: "ester",  nombre: "Ester",  base: "m", piel: 2, pelo: "monos",  barba: false, colorPelo: 8, ojos: 2 },
];

// El índice del pelo no es una escala lineal. El cobrizo (7) está entre el rubio y las canas.
const FAMILIA_PELO = ["oscuro", "oscuro", "oscuro", "castaño", "castaño", "rubio", "rubio", "cobre", "canas", "canas"];

/** Selección visual sobre el aspecto ya normalizado. No asigna nada a quien aún no ha creado personaje. */
export function retratoAlumno(a: RasgosAlumno | null | undefined): RetratoAlumno | null {
  if (!a) return null;
  const elegido = a.ilustracion && RETRATOS_ALUMNO.find((r) => r.id === a.ilustracion && r.base === a.base);
  if (elegido) return elegido;
  let mejor: RetratoAlumno | null = null;
  let minimo = Infinity;
  for (const r of RETRATOS_ALUMNO) {
    if (r.base !== a.base) continue;
    const color = a.colorPelo === r.colorPelo ? 0 : FAMILIA_PELO[a.colorPelo] === FAMILIA_PELO[r.colorPelo] ? 2 : 4;
    const distancia = 10 * Math.abs(a.piel - r.piel)
      + (a.pelo === r.pelo ? 0 : 8) + (a.barba === r.barba ? 0 : 6)
      + color + ((a.ojos ?? 0) === r.ojos ? 0 : 1);
    // La elección en un empate no depende del orden de presentación.
    if (distancia < minimo || (distancia === minimo && mejor && r.id < mejor.id)) {
      mejor = r;
      minimo = distancia;
    }
  }
  return mejor;
}

/** Selección manual. Solo se copian los rasgos que admite el aspecto guardado. */
export function conRetratoAlumno<T extends RasgosAlumno>(
  actual: T, retrato: RetratoAlumno,
): Omit<T, keyof RasgosAlumno> & Required<RasgosAlumno> {
  const { base, piel, pelo, barba, colorPelo, ojos } = retrato;
  return { ...actual, base, piel, pelo, barba, colorPelo, ojos, ilustracion: retrato.id };
}
