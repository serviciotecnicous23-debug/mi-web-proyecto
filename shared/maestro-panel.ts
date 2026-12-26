/** El panel del maestro (/maestro): sus clases de cerca, lo que le toca hacer y programar varias semanas de una vez. */
export type ClaseMaestro = {
  id: number;
  courseId: number;
  curso: string;
  titulo: string;
  /** Cuándo empieza, en ISO. */
  fecha: string;
  minutos: number | null;
  enlace: string | null;
  /** Ya se marcó como dada. */
  dada: boolean;
  /** Ya se pasó lista. */
  lista: boolean;
  /** Cuántos estudian en ese curso. */
  alumnos: number;
};
export const MINUTOS_CLASE = 60;
export const VECES_MAX = 16;

const empieza = (c: ClaseMaestro) => Date.parse(c.fecha);
const termina = (c: ClaseMaestro) => empieza(c) + (c.minutos ?? MINUTOS_CLASE) * 60_000;
/** Se puede entrar desde media hora antes y hasta que termina. */
export const esAhora = (c: ClaseMaestro, ahora: number) => ahora >= empieza(c) - 30 * 60_000 && ahora <= termina(c);

/** Las que vienen (la de ahora primero) y las que ya se dieron sin pasar lista, de la más reciente a la más vieja. */
export function repartirClases(clases: readonly ClaseMaestro[], ahora: number): { vienen: ClaseMaestro[]; sinLista: ClaseMaestro[] } {
  const orden = [...clases].sort((a, b) => empieza(a) - empieza(b));
  return {
    vienen: orden.filter((c) => !c.dada && termina(c) >= ahora),
    sinLista: orden.filter((c) => (c.dada || termina(c) < ahora) && !c.lista && c.alumnos > 0).reverse(),
  };
}

/** «Clase 5» tres veces: «Clase 5», «Clase 6» y «Clase 7». Un título sin número se cuenta desde el 1. */
export function titulosSeguidos(titulo: string, veces: number): string[] {
  const t = titulo.trim();
  if (veces <= 1) return [t];
  const m = /^(.*?)(\d{1,3})$/.exec(t);
  return Array.from({ length: veces }, (_, i) => (m ? `${m[1]}${Number(m[2]) + i}` : `${t} ${i + 1}`));
}

/** El mismo día de la semana y la misma hora, semana tras semana, aunque cambie la hora de verano. `local` es «2027-01-07T19:00». */
export function cadaSemana(local: string, veces: number): string[] {
  const d = new Date(local);
  return Array.from({ length: Math.max(1, veces) }, (_, i) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * i, d.getHours(), d.getMinutes()).toISOString());
}
