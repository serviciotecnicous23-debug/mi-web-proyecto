/**
 * Los himnos de «El salterio»: melodías de dominio público, escritas por grados de la escala para poder subirlas o bajarlas de tono.
 * Cada nota es un grado (1 a 7; «,» una octava abajo, «'» una arriba, 0 un silencio) y lo que dura: sola, un tiempo; cada «-» suma
 * otro; «_» es la mitad; «.» es vez y media. «/» separa las frases. Los acordes se escriben igual.
 */
export type Himno = { id: string; nombre: string; de: string; /** La nota (MIDI) del grado 1. */ tono: number; ppm: number; notas: string; acordes: string };

export const HIMNOS: Himno[] = [
  {
    id: "cristo", nombre: "Cristo me ama", de: "William Bradbury, 1862", tono: 62, ppm: 100,
    notas: "5 3 3 2 3 5 5- / 6 6 1' 6 6 5 5- / 5 3 3 2 3 5 5- / 6 6 5 1 3 2 1- / 5- 3 5 6 1'-- / 5- 3 1 3 2-- / 5- 3 5 6 1'- 6 / 5 1 3. 2_ 1---",
    acordes: "1--- 1--- 4--- 1--- 1--- 1--- 4- 1- 5- 1- 1--- 4--- 1--- 5--- 1--- 4--- 1- 5- 1---",
  },
  {
    id: "noche", nombre: "Noche de paz", de: "Franz Gruber, 1818", tono: 58, ppm: 92,
    notas: "5. 6_ 5 3-- / 5. 6_ 5 3-- / 2'- 2' 7-- / 1'- 1' 5-- / 6- 6 1'. 7_ 6 / 5. 6_ 5 3-- / 6- 6 1'. 7_ 6 / 5. 6_ 5 3-- / 2'- 2' 4'. 2'_ 7 / 1'-- 3'-- / 1' 5 3 5. 4_ 2 / 1--",
    acordes: "1-- 1-- 1-- 1-- 5-- 5-- 1-- 1-- 4-- 4-- 1-- 1-- 4-- 4-- 1-- 1-- 5-- 5-- 1-- 1-- 1-- 5-- 1--",
  },
  {
    id: "padre", nombre: "A Dios, el Padre celestial", de: "Salterio de Ginebra, 1551", tono: 67, ppm: 104,
    notas: "1- 1 7, 6, 5, 1- 2- 3- / 3- 3 3 2 1 4- 3- 2- / 1- 2 3 2 1 6,- 7,- 1- / 5- 3 1 2 4 3- 2- 1--- / 1- 1 7, 6, 5, 1- 2- 3- / 3- 3 3 2 1 4- 3- 2- / 1- 2 3 2 1 6,- 7,- 1- / 5- 3 1 2 4 3- 2- 1---",
    acordes: "1- 1 5 6 3 4- 5- 1- 1- 1 1 5 6 4- 1- 5- 1- 5 1 5 6 4- 5- 1- 1- 1 6 5 4 1- 5- 1--- 1- 1 5 6 3 4- 5- 1- 1- 1 1 5 6 4- 1- 5- 1- 5 1 5 6 4- 5- 1- 1- 1 6 5 4 1- 5- 1---",
  },
  {
    id: "alegria", nombre: "Himno a la alegría", de: "Ludwig van Beethoven, 1824", tono: 62, ppm: 116,
    notas: "3 3 4 5 5 4 3 2 1 1 2 3 3. 2_ 2- / 3 3 4 5 5 4 3 2 1 1 2 3 2. 1_ 1- / 2 2 3 1 2 3_ 4_ 3 1 / 2 3_ 4_ 3 2 1 2 5,- / 3 3 4 5 5 4 3 2 1 1 2 3 2. 1_ 1- / 2 2 3 1 2 3_ 4_ 3 1 / 2 3_ 4_ 3 2 1 2 5,- / 3 3 4 5 5 4 3 2 1 1 2 3 2. 1_ 1---",
    acordes: "1--- 5--- 1--- 1- 5- 1--- 5--- 1--- 5- 1- 5--- 5- 1- 5- 1- 1 5 5- 1--- 5--- 1--- 5- 1- 5--- 5- 1- 5- 1- 1 5 5- 1--- 5--- 1--- 5- 1---",
  },
  {
    id: "gracia", nombre: "Sublime gracia", de: "New Britain, 1829", tono: 67, ppm: 88,
    notas: "5, / 1- 3_ 1_ 3- 2 1- 6, 5,- 5, / 1- 3_ 1_ 3- 2 5---- 3 / 5- 3_ 1_ 3- 2 1- 6, 5,- 5, / 1- 3_ 1_ 3- 2 1---- 5, / 1- 3_ 1_ 3- 2 1- 6, 5,- 5, / 1- 3_ 1_ 3- 2 5---- 3 / 5- 3_ 1_ 3- 2 1- 6, 5,- 5, / 1- 3_ 1_ 3- 2 1---",
    acordes: "0 1-- 1-- 4-- 1-- 1-- 1-- 5-- 5-- 1-- 1-- 4-- 1-- 1-- 5-- 1-- 1-- 1-- 1-- 4-- 1-- 1-- 1-- 5-- 5-- 1-- 1-- 4-- 1-- 1-- 5-- 1---",
  },
  {
    id: "cerca", nombre: "Más cerca, oh Dios, de ti", de: "Lowell Mason, 1856", tono: 65, ppm: 84,
    notas: "3- 2 1 1 6, 6,- / 5,- 1 3 2--- / 3- 2 1 1 6, 6,- / 5, 1 7, 2 1--- / 5. 6_ 5- 5 3 5- / 5. 6_ 5- 5 3 2- / 3- 2 1 1 6, 6,- / 5, 1 7, 2 1---",
    acordes: "1--- 4--- 1--- 5--- 1--- 4--- 1- 5- 1--- 1--- 1--- 1--- 1- 5- 1--- 4--- 1- 5- 1---",
  },
  {
    id: "fieles", nombre: "Venid, fieles todos", de: "John Francis Wade, 1743", tono: 67, ppm: 112,
    notas: "1 / 1- 5, 1 2- 5,- / 3 2 3 4 3- 2 1 / 1- 7, 6, 7, 1 2 3 / 7,- 6,. 5,_ 5,--- / 5- 4 3 4- 3- / 2 3 1 2 7,. 6,_ 5, 1 / 1 7, 1 2 1- 5, 3 / 3 2 3 4 3- 2 3 / 4 3 2 1 7,- 1 4 / 3- 2. 1_ 1---",
    acordes: "0 1--- 5--- 1--- 1--- 6- 5- 5--- 5- 2- 5--- 1--- 4- 1- 5- 1- 5--- 1--- 1--- 1--- 1- 5- 4- 5- 5- 1 4 1- 5- 1---",
  },
  {
    id: "mundo", nombre: "¡Al mundo paz!", de: "Lowell Mason, 1839", tono: 62, ppm: 78,
    notas: "1' 7_. 6__ 5. 4_ / 3 2 1. 5_ / 6. 6_ 7. 7_ / 1'. 1'_ 1'_ 7_ 6_ 5_ / 5_. 4__ 3_ 1'_ 1'_ 7_ 6_ 5_ / 5_. 4__ 3_ 3_ 3_ 3_ 3_ 3__ 4__ / 5. 4__ 3__ 2_ 2_ 2_ 2__ 3__ / 4. 3__ 2__ 1_ 1' 6_ / 5_. 4__ 3_ 4_ 3 2 / 1---",
    acordes: "1- 1- 1 5 1- 4- 5- 1- 1- 1- 1- 1- 1- 1- 5- 5- 1 4 1- 1 5 1---",
  },
  {
    id: "esfera", nombre: "Se oye un son en alta esfera", de: "Felix Mendelssohn, 1840", tono: 65, ppm: 108,
    notas: "5, 1 1. 7,_ 1 3 3 2 / 5 5 5. 4_ 3 2 3- / 5, 1 1. 7,_ 1 3 3 2 / 5 2 2. 7,_ 7, 6, 5,- / 5 5 5 1 4 3 3 2 / 5 5 5 1 4 3 3 2 / 6 6 6 5 4 3 4- / 2 3_ 4_ 5. 1_ 1 2 3- / 6. 6_ 6 5 4 3 4- / 2 3_ 4_ 5. 1_ 1 2 1---",
    acordes: "1--- 1-- 5 1--- 1 5 1- 1--- 1-- 5 5--- 5 2 5- 1--- 5 1- 5 1--- 5 1- 5 4--- 4 1 4- 5- 1- 1 5 1- 4--- 4 1 4- 5- 1- 1 5 1---",
  },
  {
    id: "angeles", nombre: "Ángeles cantando están", de: "Melodía francesa antigua", tono: 65, ppm: 112,
    notas: "3 3 3 5 5. 4_ 3- / 3 2 3 5 3. 2_ 1- / 3 3 3 5 5. 4_ 3- / 3 2 3 5 3. 2_ 1- / 5- 6_ 5_ 4_ 3_ 4- 5_ 4_ 3_ 2_ / 3- 4_ 3_ 2_ 1_ 2. 5,_ 5,- / 1 2 3 4 3- 2- / 5- 6_ 5_ 4_ 3_ 4- 5_ 4_ 3_ 2_ / 3- 4_ 3_ 2_ 1_ 2. 5,_ 5,- / 1 2 3 4 3- 2- 1---",
    acordes: "1--- 5- 1- 1--- 1 5 1- 1--- 5- 1- 1--- 1 5 1- 1- 4- 2- 5- 1- 4- 5--- 1- 4- 1- 5- 1- 4- 2- 5- 1- 4- 5--- 1- 4- 1- 5- 1---",
  },
];

const GRADO = [0, 2, 4, 5, 7, 9, 11];
/** Una nota escrita: en qué tiempo empieza, cuánto dura, su altura (MIDI; null, un silencio) y si abre una frase. */
export type Nota = { en: number; dura: number; m: number | null; grado: number; frase: boolean };
export function leeNotas(s: string, tono: number): Nota[] {
  const l: Nota[] = [];
  let en = 0, frase = true;
  for (const x of s.split(/\s+/)) {
    if (x === "/") {
      frase = true;
      continue;
    }
    const g = Number(x[0]);
    let dura = 1, m = tono + (g ? GRADO[g - 1] : 0);
    for (const c of x.slice(1)) {
      if (c === "-") dura += 1;
      else if (c === "_") dura /= 2;
      else if (c === ".") dura *= 1.5;
      else if (c === ",") m -= 12;
      else if (c === "'") m += 12;
    }
    l.push({ en, dura, m: g ? m : null, grado: g, frase });
    en += dura;
    frase = false;
  }
  return l;
}
/** Las tres notas de un acorde (la de abajo, cerca de la nota 48), según el grado. */
export const triada = (grado: number, tono: number): number[] => {
  const n = [0, 2, 4].map((k) => tono + GRADO[(grado - 1 + k) % 7] + (grado - 1 + k >= 7 ? 12 : 0)), baja = Math.floor((n[0] - 43) / 12) * 12;
  return n.map((x) => x - baja);
};
