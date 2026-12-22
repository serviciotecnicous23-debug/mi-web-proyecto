/** 0 y 1 son siempre los peinados originales de la ficha. Las demás
 * opciones comparten el corte, sin cambiar ni el retrato ni su color. */
const CORTES = {
  mateo: ["Ondas", "Raya lateral"], samuel: ["Rizos", "Trenzas"],
  elias: ["Tupé", "Degradado"], david: ["Despeinado", "Pulido"],
  andres: ["Hacia atrás", "Rizos sueltos"], joel: ["Rizo corto", "Rapado"],
  noemi: ["Rizos con cinta", "Liso largo"], sara: ["Moño alto", "Corte bob"],
  ines: ["Ondas largas", "Dos trenzas"], ruth: ["Trenzas recogidas", "Afro"],
  miriam: ["De lado", "Melena lisa"], ester: ["Moño bajo", "Corto de lado"],
};

export function cortesDe(id: string) {
  const indice = Object.keys(CORTES).indexOf(id);
  const grupo = Object.keys(CORTES).slice(indice<6 ? 0 : 6, indice<6 ? 6 : 12);
  return [id,...grupo.filter(k => k!==id)].flatMap(k =>
    CORTES[k as keyof typeof CORTES].map((nombre,i) => ({ corte: k+i, nombre })));
}
