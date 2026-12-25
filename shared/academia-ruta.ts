// El camino para aprobar una materia (16-dic-2026, pedido de Luis: «una ruta clara que te diga qué falta»): los pasos
// en orden (las lecciones, la práctica de cada lección, la práctica final, el versículo, las mini pruebas, el escrito y
// el examen final), cada uno hecho, abierto o cerrado, adónde ir para hacerlo y cuál es el siguiente. No decide nada:
// lo arma con lo que ya decidió el servidor (MateriaDetalle y el camino de prácticas), así la materia, el salón, la
// lección y la práctica dicen lo mismo que el examen cuando pide lo que falta.
import type { MateriaDetalle } from "./academia-base";
import type { CaminoMateria } from "./practicas";

export type ClavePaso = "lecciones" | "practicas" | "final" | "versiculo" | "minis" | "breve" | "examen";
/** hecho; abierto (se puede hacer ahora); cerrado (espera algo de antes: `detalle` dice qué). */
export type EstadoPaso = "hecho" | "abierto" | "cerrado";

export type PasoRuta = {
  clave: ClavePaso;
  titulo: string;
  detalle: string;
  /**
   * Lo que falta para abrirlo, cada cosa aparte (la página lo muestra en lista debajo de `detalle`, que entonces
   * termina en «Te falta:»). Va aparte y no unido con «y» para que cada cosa se traduzca sola.
   */
  faltan?: string[];
  estado: EstadoPaso;
  /** Lo pide el examen final (las prácticas, solo mientras cuentan y la materia no está aprobada). */
  obligatorio: boolean;
  /** Adónde ir (null si todavía no se puede). Con `#`, una parte de la página de la materia. */
  href: string | null;
  /** El botón para hacerlo ahora (solo en los pasos abiertos). */
  boton: string | null;
};

export type RutaMateria = {
  pasos: PasoRuta[];
  /** Lo que toca ahora (null con la materia aprobada o sin nada abierto). */
  siguiente: PasoRuta | null;
  aprobada: boolean;
  /** Cuántos pasos obligatorios hay y cuántos están hechos. */
  obligatorios: { hechos: number; total: number };
};

/** La práctica que cuenta (la de ahora, con nota): la guiada de antes del 26-nov no la cuenta el examen. */
const conNota = (mejor: number | null | undefined) => mejor != null;

/** La dirección de una parte de la página de la materia (el versículo, las mini pruebas). */
export const parteDeMateria = (materiaId: string, parte: string) => `/academia/materia/${materiaId}#${parte}`;

/**
 * El camino de un alumno inscrito en una materia disponible (null si no lo está). `c` es su camino de prácticas (null
 * mientras carga o si la materia no tiene prácticas): sin él, la ruta sale sin los pasos de las prácticas.
 */
export function rutaDeMateria(d: MateriaDetalle, c: CaminoMateria | null | undefined): RutaMateria | null {
  if (!d.inscrita || !d.materia.disponible) return null;
  const id = d.materia.id;
  const aprobada = d.estado === "aprobada";
  const pasos: PasoRuta[] = [];

  // 1. Las lecciones
  const lecciones = d.materia.lecciones;
  const leidas = lecciones.filter((l) => l.completada).length;
  if (lecciones.length) {
    const k = lecciones.findIndex((l) => !l.completada);
    const todas = k < 0;
    pasos.push({
      clave: "lecciones",
      titulo: lecciones.length === 1 ? "La lección" : `Las ${lecciones.length} lecciones`,
      detalle: todas ? "Ya las terminaste." : `Llevas ${leidas} de ${lecciones.length}.`,
      estado: todas ? "hecho" : "abierto",
      obligatorio: true,
      href: todas ? `/academia/leccion/${lecciones[0].id}` : `/academia/leccion/${lecciones[k].id}`,
      boton: todas ? null : leidas ? `Seguir con la lección ${k + 1}` : "Empezar la lección 1",
    });
  }

  // 2. La práctica de cada lección y 3. la práctica final (solo si la materia tiene prácticas)
  const conPractica = c ? c.paradas.filter((p) => p.existe) : [];
  if (c && conPractica.length) {
    const hechas = conPractica.filter((p) => conNota(p.mejor)).length;
    // la que falta de una lección ya terminada (se abre al terminar su lección); (25-dic) antes, la que quedó a medias
    const porHacer = conPractica.filter((p) => !conNota(p.mejor) && p.abierta && p.leccion.completada);
    const pendiente = porHacer.find((p) => p.aMedias) ?? porHacer[0];
    const todas = hechas === conPractica.length;
    const obligatorias = c.obligatoria;
    pasos.push({
      clave: "practicas",
      titulo: "La práctica de cada lección",
      detalle: todas
        ? "Ya las hiciste todas. Puedes repetirlas cuando quieras: vale tu mejor intento."
        : pendiente?.aMedias
          ? `La práctica de la lección ${pendiente.leccion.n} quedó a medias: vas en ${pendiente.aMedias.hechas} de ${pendiente.aMedias.de}.`
          : pendiente
            ? `Llevas ${hechas} de ${conPractica.length}. Te falta la de la lección ${pendiente.leccion.n}.`
            : `Llevas ${hechas} de ${conPractica.length}. Cada una se abre al terminar su lección.`,
      estado: todas ? "hecho" : pendiente ? "abierto" : "cerrado",
      obligatorio: obligatorias,
      href: pendiente ? `/academia/practica/${pendiente.leccion.id}` : parteDeMateria(id, "practicas"),
      boton: pendiente?.aMedias ? `Seguir la práctica de la lección ${pendiente.leccion.n}` : pendiente ? `Hacer la práctica de la lección ${pendiente.leccion.n}` : null,
    });
    const m = c.mision;
    const hecha = conNota(m.mejor);
    pasos.push({
      clave: "final",
      titulo: "La práctica final",
      detalle: hecha
        ? `Ya la hiciste: tu mejor es ${m.mejor}. Puedes repetirla cuando quieras: vale tu mejor intento.`
        : m.aMedias
          ? `Quedó a medias: vas en ${m.aMedias.hechas} de ${m.aMedias.de}. Lo que respondiste está guardado.`
          : m.abierta
          ? m.obligatoria
            ? "Mezcla todas las lecciones y empieza por lo que más te cuesta. Es obligatoria para el examen final."
            : "Mezcla todas las lecciones y empieza por lo que más te cuesta: es el mejor repaso antes del examen."
          : m.obligatoria
            ? `${m.falta ?? "Se abre al terminar las lecciones."} Es obligatoria para el examen final.`
            : m.falta ?? "Se abre al terminar las lecciones.",
      estado: hecha ? "hecho" : m.abierta ? "abierto" : "cerrado",
      obligatorio: m.obligatoria,
      href: m.abierta ? `/academia/practicar/mision/${id}` : parteDeMateria(id, "practicas"),
      boton: hecha || !m.abierta ? null : m.aMedias ? "Seguir la práctica final" : "Hacer la práctica final",
    });
  }

  // 4. El versículo de memoria
  if (d.versiculo) {
    const v = d.versiculo;
    pasos.push({
      clave: "versiculo",
      titulo: "El versículo de memoria",
      detalle: v.aprendido ? `Ya aprendiste ${v.ref}.` : `${v.ref}: apréndelo para poder dar el examen final.`,
      estado: v.aprendido ? "hecho" : "abierto",
      obligatorio: true,
      href: parteDeMateria(id, "versiculo"),
      boton: v.aprendido ? null : "Aprender el versículo",
    });
  }

  // 5. Las mini pruebas y 6. el escrito breve (Nivel 2 en adelante: entran en la nota, el examen no las pide)
  if (d.minis.length) {
    const dadas = d.minis.filter((x) => x.mejor != null).length;
    const lista = d.minis.find((x) => x.mejor == null && (x.enCurso || (!x.falta.length && !x.cerrado)));
    const todas = dadas === d.minis.length;
    const espera = d.minis.find((x) => x.mejor == null);
    pasos.push({
      clave: "minis",
      titulo: d.minis.length === 1 ? "La mini prueba" : `Las ${d.minis.length} mini pruebas`,
      detalle: todas
        ? "Ya las diste. Entran en tu nota."
        : lista
          ? `Llevas ${dadas} de ${d.minis.length}. Entran en tu nota.`
          : espera?.falta.length
            ? `Llevas ${dadas} de ${d.minis.length}. Para la siguiente te falta:`
            : `Llevas ${dadas} de ${d.minis.length}. Entran en tu nota.`,
      ...(!todas && !lista && espera?.falta.length ? { faltan: espera.falta } : {}),
      estado: todas ? "hecho" : lista ? "abierto" : "cerrado",
      obligatorio: false,
      href: lista ? `/academia/mini/${id}/${lista.n}` : parteDeMateria(id, "mini-pruebas"),
      boton: lista ? (lista.enCurso ? `Seguir con la mini prueba ${lista.n}` : `Dar la mini prueba ${lista.n}`) : null,
    });
  }
  if (d.breve) {
    const b = d.breve;
    const hecho = b.entregas > 0;
    const abierto = !hecho && !b.falta.length;
    pasos.push({
      clave: "breve",
      titulo: "El escrito breve",
      detalle: hecho ? "Ya lo entregaste. Entra en tu nota." : abierto ? "Ya puedes escribirlo. Entra en tu nota." : "Para escribirlo te falta:",
      ...(!hecho && !abierto ? { faltan: b.falta } : {}),
      estado: hecho ? "hecho" : abierto ? "abierto" : "cerrado",
      obligatorio: false,
      href: hecho || abierto ? `/academia/escrito/${id}` : parteDeMateria(id, "escrito"),
      boton: abierto ? "Hacer el escrito breve" : null,
    });
  }

  // 7. El examen final
  if (d.examen) {
    const ex = d.examen;
    const hecho = ex.aprobado || aprobada;
    const listo = !hecho && (ex.enCurso || (!ex.falta.length && ex.espera <= 0 && !ex.cerrado));
    pasos.push({
      clave: "examen",
      titulo: "El examen final",
      detalle: hecho
        ? "Lo aprobaste."
        : ex.enCurso
          ? "Tienes el examen empezado: síguelo."
          : listo
            ? `Ya puedes darlo: se aprueba con ${ex.aprueba}.`
            : ex.falta.length
              ? "Se abre cuando termines lo de arriba. Te falta:"
              : ex.cerrado ?? "Podrás intentarlo otra vez cuando termine la espera.",
      ...(!hecho && !ex.enCurso && !listo && ex.falta.length ? { faltan: ex.falta } : {}),
      estado: hecho ? "hecho" : listo ? "abierto" : "cerrado",
      obligatorio: true,
      href: `/academia/examen/${id}`,
      boton: listo ? (ex.enCurso ? "Seguir con el examen" : "Ir al examen final") : null,
    });
  }

  const por = (clave: ClavePaso) => pasos.find((p) => p.clave === clave && p.estado === "abierto") ?? null;
  // el orden de lo que toca: la práctica que quedó de una lección terminada (se olvida si se deja), la lección que sigue,
  // la práctica final, el versículo, las mini pruebas, el escrito y, con todo eso, el examen
  const siguiente = aprobada
    ? null
    : por("practicas") ?? por("lecciones") ?? por("final") ?? por("versiculo") ?? por("minis") ?? por("breve") ?? por("examen");
  const obligatorios = pasos.filter((p) => p.obligatorio);
  return {
    pasos,
    siguiente,
    aprobada,
    obligatorios: { hechos: obligatorios.filter((p) => p.estado === "hecho").length, total: obligatorios.length },
  };
}
