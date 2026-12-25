/**
 * El vistazo de un alumno: lo que abre el «ojito» de la tabla de alumnos en el panel de la academia (pedido de Luis,
 * 24-dic-2026: «saber cuánto tardan en cada lección, cuál es su avance, si tienen dificultad en algo, y que sea fácil de
 * ver la información»). Aquí van los tipos y las reglas, sin base de datos; los datos los junta server/academia-vistazo.ts
 * y los dibuja components/academia/direccion/vistazo-alumno.tsx.
 *
 * Nada de esto cambia una nota ni lo ve el alumno: solo ayuda a quien lo acompaña a saber por dónde empezar.
 */
import type { AlumnoFila } from "./academia-direccion";
import type { AlertaPerfil, DiaEstudio, SemanaEstudio, TipoIntento } from "./academia-perfil";
import { enHoras, type DatosTabla } from "./academia-tabla";

/** Una práctica que cuenta: la nota de la primera vez, la mejor, las veces que la hizo y lo que tarda (segundos). */
export type PracticaVista = { primera: number; mejor: number; intentos: number; segundos: number | null };

export type LeccionVista = {
  n: number;
  id: string;
  titulo: string;
  /** La primera vez que la abrió y cuándo la terminó (null: todavía no). */
  abierta: string | null;
  completada: string | null;
  /** Lo que dedicó a la lección (null: no se midió; se mide desde el 21-nov-2026) y lo que se espera de ella, en segundos. */
  segundos: number | null;
  esperado: number;
  /** Las preguntas del repaso que acertó a la primera (null: sin responder). */
  repaso: { bien: number; total: number } | null;
  practica: PracticaVista | null;
  /** Los errores de su práctica que todavía no reparó con el tutor. */
  errores: number;
};

export type MateriaVista = {
  id: string;
  titulo: string;
  /** «Nivel 1» o el nombre de la especialidad. */
  grupo: string;
  estado: "aprobada" | "en-curso";
  nota: number | null;
  hechas: number;
  de: number;
  lecciones: LeccionVista[];
  /** Si la materia tiene prácticas (entonces pide la de cada lección y la final). */
  conPracticas: boolean;
  practicaFinal: PracticaVista | null;
  /** El versículo de memoria (null: la materia no lo pide). */
  versiculo: boolean | null;
  /** Las mini pruebas que dio y si entregó el escrito breve (Nivel 2 en adelante; null: la materia no los tiene). */
  minis: { dadas: number; de: number } | null;
  breve: boolean | null;
  examen: { intentos: number; mejor: number | null };
};

/** Una lección que le cuesta, con sus razones en palabras. */
export type Dificultad = { leccionId: string; n: number; titulo: string; materiaId: string; materia: string; motivos: string[]; peso: number };

export type TipoHecho = "leccion" | "practica" | "examen" | "versiculo" | "aprobada" | "inscripcion";
/** De qué es un hecho, en datos (para decírselo al propio alumno: shared/academia-mi-avance.ts). `n`: la lección, la mini prueba o el nivel. */
export type DatoHecho = { n: number | null; titulo: string | null; materia: string | null; examen: TipoIntento | null };
/** Lo último que hizo: qué, cuándo, su nota y si aprobó (cuando tiene). */
export type HechoVista = { tipo: TipoHecho; texto: string; detalle: string | null; fecha: string; nota: number | null; bien: boolean | null; dato: DatoHecho };

export type TonoFrase = "bien" | "mirar" | "atender" | "dato";
export type FraseVista = { tono: TonoFrase; texto: string };

export type NivelVista = { n: number; nombre: string; pct: number; completo: string | null; actual: boolean };

export type VistazoAlumno = {
  fila: AlumnoFila & { tabla: DatosTabla };
  /** Lo más importante, en pocas palabras. */
  frases: FraseVista[];
  /** Su próximo paso (null: no le toca nada por ahora). */
  proximo: string | null;
  estudio: { semanas: SemanaEstudio[]; dias: DiaEstudio[]; metaSemanal: number; racha: number; diasActivos30: number; minutos30: number; minutosTotal: number };
  niveles: NivelVista[];
  especialidades: { id: string; nombre: string; aprobadas: number; de: number }[];
  materias: MateriaVista[];
  dificultades: Dificultad[];
  alertas: AlertaPerfil[];
  ultimas: HechoVista[];
  puede: { contacto: boolean; mensajes: boolean; gestionar: boolean };
};

export const UMBRAL_VISTAZO = {
  /** La nota de la primera práctica por debajo de esto: la lección no quedó clara. */
  primeraBaja: 60,
  /** La mejor nota por debajo de esto: todavía le cuesta. */
  mejorBaja: 70,
  /** El repaso, con al menos 3 respuestas y menos de este acierto. */
  repasoBajo: 60,
  repasoMinimo: 3,
  /** Tardó mucho más de lo esperado (y al menos 10 minutos). */
  lento: 1.8,
  lentoMinimo: 600,
  /** La terminó en menos de un tercio de lo esperado. */
  rapido: 0.34,
  /** Muchos intentos sin llegar a una buena nota. */
  intentos: 3,
  /** El peso desde el que una lección se cuenta como dificultad. */
  peso: 2,
} as const;

const minutos = (segundos: number) => enHoras(Math.max(1, Math.round(segundos / 60)));
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Si tardó mucho más de lo que se espera de esa lección (y al menos 10 minutos). */
export const tardoMucho = (l: Pick<LeccionVista, "segundos" | "esperado">) => l.segundos != null && l.segundos >= UMBRAL_VISTAZO.lentoMinimo && l.segundos >= l.esperado * UMBRAL_VISTAZO.lento;

/** Si terminó la lección tan rápido que quizá no la leyó completa. */
export const muyRapida = (l: LeccionVista) => !!l.completada && l.segundos != null && l.segundos > 0 && l.segundos < l.esperado * UMBRAL_VISTAZO.rapido;

/**
 * Lo que dice una lección de que le cuesta: sus razones y cuánto pesan. Los errores sin reparar y una práctica que no sube
 * pesan más que haber tardado.
 */
export function senalesDe(l: Pick<LeccionVista, "practica" | "errores" | "repaso" | "segundos" | "esperado">): { motivos: string[]; peso: number } {
  const u = UMBRAL_VISTAZO;
  const motivos: string[] = [];
  let peso = 0;
  const p = l.practica;
  if (p && p.mejor < u.mejorBaja) {
    motivos.push(p.intentos >= u.intentos ? `Lleva ${p.intentos} intentos y su mejor práctica es de ${p.mejor}` : `Su práctica es de ${p.mejor}`);
    peso += p.intentos >= u.intentos ? 4 : 3;
  } else if (p && p.primera < u.primeraBaja) {
    motivos.push(`Empezó con ${p.primera} en la práctica y la subió a ${p.mejor}`);
    peso += 1;
  }
  if (l.errores > 0) {
    motivos.push(`${plural(l.errores, "error sin reparar", "errores sin reparar")} con el tutor`);
    peso += Math.min(3, l.errores);
  }
  if (l.repaso && l.repaso.total >= u.repasoMinimo && (100 * l.repaso.bien) / l.repaso.total < u.repasoBajo) {
    motivos.push(`Acertó ${l.repaso.bien} de ${l.repaso.total} en el repaso`);
    peso += 2;
  }
  if (tardoMucho(l)) {
    motivos.push(`Tardó ${minutos(l.segundos!)} (se esperan ${minutos(l.esperado)})`);
    peso += 1;
  }
  return { motivos, peso };
}

/** Si una lección le cuesta: una señal sola y pequeña (un error, haber tardado) todavía no lo dice. */
export const leCuesta = (l: Parameters<typeof senalesDe>[0]) => senalesDe(l).peso >= UMBRAL_VISTAZO.peso;

/** Las lecciones que más le cuestan, de la que más a la que menos (las de las materias que cursa van antes). */
export function dificultadesDe(materias: MateriaVista[], tope = 5): Dificultad[] {
  const out: Dificultad[] = [];
  for (const m of materias) {
    for (const l of m.lecciones) {
      const { motivos, peso } = senalesDe(l);
      if (peso >= UMBRAL_VISTAZO.peso) out.push({ leccionId: l.id, n: l.n, titulo: l.titulo, materiaId: m.id, materia: m.titulo, motivos, peso: peso + (m.estado === "en-curso" ? 1 : 0) });
    }
  }
  return out.sort((a, b) => b.peso - a.peso || b.motivos.length - a.motivos.length || a.materia.localeCompare(b.materia, "es") || a.n - b.n).slice(0, tope);
}

/** Lo que le falta en una materia que cursa, en el orden del camino para aprobar (shared/academia-ruta.ts). */
export function pasoDeMateria(m: MateriaVista): string | null {
  if (m.estado === "aprobada") return null;
  const leccion = m.lecciones.find((l) => !l.completada);
  if (leccion) return `Seguir con la lección ${leccion.n} de ${m.de} de ${m.titulo}: «${leccion.titulo}»`;
  if (m.conPracticas) {
    const faltan = m.lecciones.filter((l) => !l.practica);
    if (faltan.length === 1) return `Hacer la práctica de la lección ${faltan[0].n} de ${m.titulo}: «${faltan[0].titulo}»`;
    if (faltan.length) return `Hacer las ${faltan.length} prácticas que le faltan de ${m.titulo}`;
    if (!m.practicaFinal) return `Hacer la práctica final de ${m.titulo}`;
  }
  if (m.versiculo === false) return `Aprender el versículo de memoria de ${m.titulo}`;
  // el examen no las pide, pero entran en la nota: conviene darlas antes
  if (m.minis && m.minis.dadas < m.minis.de) return `Dar la mini prueba ${m.minis.dadas + 1} de ${m.minis.de} de ${m.titulo}`;
  if (m.breve === false) return `Entregar el escrito breve de ${m.titulo}`;
  return `Dar el examen final de ${m.titulo}`;
}

export type DatosFrases = {
  lecciones: number;
  aprobadas: number;
  enCurso: number;
  diasInscrito: number;
  diasSinEstudiar: number;
  metaSemanal: number;
  /** Los minutos de cada semana, de la más antigua a esta. */
  semanas: number[];
  porLeccion: DatosTabla["porLeccion"];
  /** Las lecciones que terminó demasiado rápido. */
  rapidas: number;
  listas: number;
  dificultad: Dificultad | null;
};

const media = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);

/** Lo más importante del alumno, dicho como lo diría un tutor: cómo estudia, cuánto tarda, qué le cuesta y qué le toca. */
export function frasesDe(d: DatosFrases): FraseVista[] {
  const out: FraseVista[] = [];
  if (d.lecciones === 0 && d.aprobadas === 0) {
    const hace = d.diasInscrito === 0 ? "hoy" : `hace ${plural(d.diasInscrito, "día", "días")}`;
    out.push(
      d.diasInscrito >= 7
        ? { tono: "atender", texto: `Se inscribió ${hace} y todavía no terminó ninguna lección: necesita ayuda para empezar.` }
        : { tono: "dato", texto: `Se inscribió ${hace}: está empezando.` },
    );
    return out;
  }
  // cómo estudia
  const esta = d.semanas[d.semanas.length - 1] ?? 0;
  if (d.enCurso > 0 && d.diasSinEstudiar >= 7) {
    out.push({ tono: d.diasSinEstudiar >= 14 ? "atender" : "mirar", texto: `Lleva ${d.diasSinEstudiar} días sin estudiar.` });
  } else if (d.metaSemanal > 0 && esta >= d.metaSemanal) {
    out.push({ tono: "bien", texto: `Ya cumplió su meta de esta semana: estudió ${enHoras(esta)}.` });
  } else if (d.metaSemanal > 0) {
    out.push({ tono: "dato", texto: `Esta semana lleva ${enHoras(esta)} de estudio; su meta es de ${enHoras(d.metaSemanal)}.` });
  }
  // si sube o baja: las últimas cuatro semanas completas contra las cuatro de antes
  if (d.diasInscrito >= 56 && d.semanas.length >= 9) {
    const completas = d.semanas.slice(0, -1);
    const ahora = Math.round(media(completas.slice(-4)));
    const antes = Math.round(media(completas.slice(-8, -4)));
    if (antes >= 20 && ahora <= antes * 0.6) out.push({ tono: "mirar", texto: `Viene estudiando menos: ${enHoras(ahora)} por semana en el último mes; antes, ${enHoras(antes)}.` });
    else if (antes >= 10 && ahora >= 30 && ahora >= antes * 1.4) out.push({ tono: "bien", texto: `Estudia más que antes: ${enHoras(ahora)} por semana en el último mes; antes, ${enHoras(antes)}.` });
  }
  // cuánto tarda en cada lección
  const t = d.porLeccion;
  if (t && t.medidas >= 2 && t.esperado > 0) {
    const r = t.segundos / t.esperado;
    if (r >= 1.6) out.push({ tono: "mirar", texto: `Tarda ${minutos(t.segundos)} por lección, bastante más de lo que se espera (${minutos(t.esperado)}).` });
    else if (r <= 0.4) out.push({ tono: "mirar", texto: `Termina cada lección en ${minutos(t.segundos)} y se esperan ${minutos(t.esperado)}: puede que no la esté leyendo completa.` });
    else out.push({ tono: "bien", texto: `Tarda ${minutos(t.segundos)} por lección; se esperan ${minutos(t.esperado)}.` });
    if (r > 0.4 && d.rapidas >= 2) out.push({ tono: "mirar", texto: `Terminó ${d.rapidas} lecciones demasiado rápido: puede que no las haya leído completas.` });
  }
  // qué le cuesta
  if (d.dificultad) out.push({ tono: "mirar", texto: `Lo que más le cuesta: «${d.dificultad.titulo}» (lección ${d.dificultad.n} de ${d.dificultad.materia}).` });
  else if (d.lecciones >= 2) out.push({ tono: "bien", texto: "No se le ve dificultad en ninguna lección." });
  if (d.listas > 0) out.push({ tono: "bien", texto: d.listas === 1 ? "Tiene una materia con todas las lecciones hechas." : `Tiene ${d.listas} materias con todas las lecciones hechas.` });
  return out;
}
