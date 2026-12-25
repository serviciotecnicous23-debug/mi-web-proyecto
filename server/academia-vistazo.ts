/**
 * El vistazo de un alumno en el panel de la academia (shared/academia-vistazo.ts): lo que abre el «ojito» de la tabla de
 * alumnos y el resumen de su perfil. Junta cómo estudia, cuánto tarda en cada lección, sus prácticas, qué le cuesta, lo
 * último que hizo y lo que le toca, con pocas consultas (de una en una). Solo lectura: no cambia nada del alumno.
 */
import type { Express } from "express";
import { pool } from "./db";
import { ESPECIALIDADES, NIVELES, leccionPorId, materiaPorId, miniPruebasDe, tieneEscritoBreve, type MateriaDef } from "@shared/academia";
import { alcanceDe, type Capacidad } from "@shared/academia-permisos";
import { miAvanceDe } from "@shared/academia-mi-avance";
import { diasRecientes, duracion, rachaVigente, semanasDe, tipoDeClave } from "@shared/academia-perfil";
import { ESTUDIO } from "@shared/academia-salon";
import { diasDesde, pctDeNivel } from "@shared/academia-tabla";
import { dificultadesDe, frasesDe, muyRapida, pasoDeMateria, type DatoHecho, type HechoVista, type MateriaVista, type PracticaVista, type VistazoAlumno } from "@shared/academia-vistazo";
import { materiaConPracticas } from "./academia/practicas/index";
import { alertasEnLote } from "./academia-alertas";
import { claveBreve, claveMini, diaTexas, inscritoDe } from "./academia-comun";
import { avancesPorAlumno, filasDe, permisoDe } from "./academia-direccion";
import { estadoNivel } from "./academia-nivel";
import { aproboIntento, tituloExamen } from "./academia-perfil";
import { conTabla, esperadoDe, repasoDe } from "./academia-tabla";
import { pendientesDe as erroresPendientes } from "./academia-tutor";

type Permiso = NonNullable<Awaited<ReturnType<typeof permisoDe>>>;
const puede = (p: Permiso, c: Capacidad) => alcanceDe(p.role, c) !== "no";
const iso = (v: unknown) => new Date(v as string).toISOString();
const isoONada = (v: unknown) => (v ? iso(v) : null);
const grupoDe = (m: MateriaDef) => (m.nivel ? `Nivel ${m.nivel}` : ESPECIALIDADES.find((e) => e.id === m.especialidad)?.nombre ?? "Especialidad");
const ordinal = (n: number) => (n === 1 ? "primera vez" : `intento ${n}`);
const dato = (d: Partial<DatoHecho>): DatoHecho => ({ n: null, titulo: null, materia: null, examen: null, ...d });
/** De qué es un examen, en datos: la materia, el nivel o la especialidad, y el número de la mini prueba. */
function datoDeExamen(clave: string): DatoHecho {
  const [ref] = clave.split(":");
  const examen = tipoDeClave(clave);
  if (examen === "integral") return dato({ examen, n: Number(ref.replace("nivel-", "")) });
  if (examen === "trabajo") return dato({ examen, titulo: ESPECIALIDADES.find((e) => `especialidad-${e.id}` === ref)?.nombre ?? null });
  return dato({ examen, materia: materiaPorId(ref)?.titulo ?? null, n: examen === "mini" ? Number(clave.split("mini-")[1]) : null });
}

/** Una práctica dejada abierta no cuenta horas: lo más que se le cree a un intento. */
const PRACTICA_TOPE_SEG = 1800;
export const ULTIMAS = 12;

type IntentoPractica = { clave: string; materiaId: string; puntaje: number; segundos: number | null; fecha: string };

/** Los intentos de cada práctica (de una lección o la final de la materia), en el orden en que los hizo. */
export function practicasDe(intentos: IntentoPractica[]): Map<string, PracticaVista> {
  const por = new Map<string, IntentoPractica[]>();
  for (const x of intentos) por.set(x.clave, [...(por.get(x.clave) ?? []), x]);
  return new Map(
    [...por].map(([clave, xs]) => {
      const medidos = xs.map((x) => x.segundos).filter((s): s is number => s != null && s > 0);
      return [clave, {
        primera: xs[0].puntaje,
        mejor: Math.max(...xs.map((x) => x.puntaje)),
        intentos: xs.length,
        segundos: medidos.length ? Math.round(medidos.reduce((s, x) => s + x, 0) / medidos.length) : null,
      }];
    }),
  );
}

export async function vistazoDe(p: Permiso, id: number): Promise<VistazoAlumno | null> {
  const contacto = puede(p, "contacto");
  const [sola] = await filasDe(p, contacto, id);
  if (!sola) return null;
  const avances = await avancesPorAlumno([id]);
  const [fila] = await conTabla([sola], avances, contacto);
  const alertas = (await alertasEnLote([sola])).get(id) ?? [];
  const uno = async (sql: string) => (await pool.query(sql, [id])).rows as any[];
  const [a] = await uno(`SELECT racha, racha_fecha, racha_gracia FROM academia_alumnos WHERE user_id = $1`);
  const est = await uno(`SELECT dia, LEAST(minutos + segundos / 60, ${ESTUDIO.porDia}) AS minutos FROM academia_estudio WHERE user_id = $1 ORDER BY dia`);
  const lec = await uno(`SELECT leccion_id, abierta_at, vista_at, completada_at, segundos, repaso FROM academia_lecciones WHERE user_id = $1`);
  const pra = await uno(
    `SELECT modo, materia_id, leccion_id, puntaje, terminado_at, EXTRACT(EPOCH FROM terminado_at - created_at)::float AS seg
       FROM academia_practicas_intentos WHERE user_id = $1 AND NOT prueba AND modo IN ('cuenta', 'mision') AND terminado_at IS NOT NULL AND puntaje IS NOT NULL ORDER BY id`,
  );
  const mejores = await uno(`SELECT leccion_id, mejor FROM academia_practicas_lecciones WHERE user_id = $1 AND mejor IS NOT NULL`);
  const ints = await uno(`SELECT clave, intento, nota, objetiva, escrita, cerrado_at, segundos FROM academia_intentos WHERE user_id = $1 ORDER BY cerrado_at DESC LIMIT ${ULTIMAS}`);
  const ver = await uno(`SELECT materia_id, aprendido_at FROM academia_versiculos WHERE user_id = $1 AND aprendido_at IS NOT NULL`);
  const niv = await uno(`SELECT nivel, completado_at FROM academia_niveles WHERE user_id = $1 AND completado_at IS NOT NULL`);
  const dadas = new Set((await uno(`SELECT clave FROM academia_pruebas WHERE user_id = $1 AND mejor IS NOT NULL AND (clave LIKE '%:mini-%' OR clave LIKE '%:breve')`)).map((r) => String(r.clave)));
  const errores = await erroresPendientes(id);
  const suyas = avances.get(id) ?? [];
  const hoy = diaTexas();

  // ---- las prácticas (la mejor nota guardada manda: hay prácticas de antes de que se guardara cada intento)
  const intentosPractica: IntentoPractica[] = pra.map((r) => ({
    clave: r.modo === "mision" ? `mision:${r.materia_id}` : String(r.leccion_id),
    materiaId: String(r.materia_id),
    puntaje: Number(r.puntaje),
    segundos: r.seg == null ? null : Math.min(PRACTICA_TOPE_SEG, Math.max(0, Math.round(Number(r.seg)))),
    fecha: iso(r.terminado_at),
  }));
  const practicas = practicasDe(intentosPractica);
  for (const r of mejores) {
    const clave = String(r.leccion_id);
    const x = practicas.get(clave);
    const mejor = Number(r.mejor);
    if (x) x.mejor = Math.max(x.mejor, mejor);
    else practicas.set(clave, { primera: mejor, mejor, intentos: 1, segundos: null });
  }
  const erroresDe = new Map<string, number>();
  for (const e of errores) erroresDe.set(e.leccion_id, (erroresDe.get(e.leccion_id) ?? 0) + 1);

  // ---- cada materia, lección por lección (primero las que cursa, la más reciente arriba)
  const lecPorId = new Map(lec.map((r) => [String(r.leccion_id), r]));
  const versos = new Set(ver.map((r) => String(r.materia_id)));
  const materias: MateriaVista[] = [...suyas].reverse().sort((x, y) => Number(x.estado === "aprobada") - Number(y.estado === "aprobada")).flatMap((av) => {
    const m = materiaPorId(av.id);
    if (!m) return [];
    const minis = miniPruebasDe(m);
    const lecciones = m.lecciones.map((l, i) => {
      const r = lecPorId.get(l.id);
      return {
        n: i + 1,
        id: l.id,
        titulo: l.titulo,
        abierta: isoONada(r?.abierta_at ?? r?.vista_at),
        completada: isoONada(r?.completada_at),
        segundos: Number(r?.segundos ?? 0) > 0 ? Number(r.segundos) : null,
        esperado: esperadoDe(l.id),
        repaso: repasoDe(r?.repaso),
        practica: practicas.get(l.id) ?? null,
        errores: erroresDe.get(l.id) ?? 0,
      };
    });
    return [{
      id: m.id,
      titulo: m.titulo,
      grupo: grupoDe(m),
      estado: av.estado === "aprobada" ? ("aprobada" as const) : ("en-curso" as const),
      nota: av.nota,
      hechas: av.lecciones,
      de: av.de,
      lecciones,
      conPracticas: materiaConPracticas(m.id),
      practicaFinal: practicas.get(`mision:${m.id}`) ?? null,
      versiculo: m.memoria ? versos.has(m.id) : null,
      minis: minis.length ? { dadas: minis.filter((x) => dadas.has(claveMini(m.id, x.n))).length, de: minis.length } : null,
      breve: tieneEscritoBreve(m) ? dadas.has(claveBreve(m.id)) : null,
      examen: { intentos: av.intentos, mejor: av.mejor },
    }];
  });
  const dificultades = dificultadesDe(materias);

  // ---- el estudio
  const estudio = est.map((r) => ({ dia: String(r.dia), minutos: Number(r.minutos) }));
  const semanas = semanasDe(estudio, lec.filter((r) => r.completada_at).map((r) => diaTexas(new Date(r.completada_at))), hoy, 12);
  const dias = diasRecientes(estudio, hoy, 84);
  const ult30 = dias.slice(-30);

  // ---- los niveles y las especialidades
  const porId = new Map(suyas.map((x) => [x.id, x]));
  const cerrado = new Map(niv.map((r) => [Number(r.nivel), iso(r.completado_at)]));
  const niveles = NIVELES.map((n) => ({
    n: n.n,
    nombre: n.nombre,
    pct: pctDeNivel(n.materias.filter((m) => m.disponible).map((m) => ({ de: m.lecciones.length, hechas: porId.get(m.id)?.lecciones ?? 0, aprobada: porId.get(m.id)?.estado === "aprobada" })), cerrado.has(n.n)),
    completo: cerrado.get(n.n) ?? null,
    actual: n.n === fila.tabla.nivel,
  }));
  const especialidades = ESPECIALIDADES.flatMap((e) => {
    const de = e.materias.filter((m) => porId.has(m.id));
    return de.length ? [{ id: e.id, nombre: e.nombre, aprobadas: de.filter((m) => porId.get(m.id)!.estado === "aprobada").length, de: e.materias.length }] : [];
  });

  // ---- lo último que hizo
  const nombreLeccion = (leccionId: string) => {
    const l = leccionPorId(leccionId);
    return l ? { n: l.materia.lecciones.findIndex((x) => x.id === leccionId) + 1, titulo: l.leccion.titulo, materia: l.materia.titulo } : null;
  };
  const ultimas: HechoVista[] = [];
  for (const r of lec) {
    const l = r.completada_at ? nombreLeccion(String(r.leccion_id)) : null;
    if (l) ultimas.push({ tipo: "leccion", texto: `Terminó la lección ${l.n}: «${l.titulo}»`, detalle: [l.materia, Number(r.segundos) > 0 ? duracion(Number(r.segundos)) : ""].filter(Boolean).join(" · "), fecha: iso(r.completada_at), nota: null, bien: null, dato: dato(l) });
  }
  const van = new Map<string, number>();
  for (const x of intentosPractica) {
    const veces = (van.get(x.clave) ?? 0) + 1;
    van.set(x.clave, veces);
    const l = x.clave.startsWith("mision:") ? null : nombreLeccion(x.clave);
    const materia = materiaPorId(x.materiaId)?.titulo ?? "";
    ultimas.push({ tipo: "practica", texto: l ? `Hizo la práctica de la lección ${l.n}: «${l.titulo}»` : `Hizo la práctica final de ${materia}`, detalle: [l ? materia : "", ordinal(veces)].filter(Boolean).join(" · "), fecha: x.fecha, nota: x.puntaje, bien: x.puntaje >= 70, dato: dato(l ?? { materia }) });
  }
  for (const r of ints) {
    ultimas.push({ tipo: "examen", texto: tituloExamen(String(r.clave)), detalle: [ordinal(Number(r.intento)), r.segundos == null ? "" : duracion(Number(r.segundos))].filter(Boolean).join(" · "), fecha: iso(r.cerrado_at), nota: Number(r.nota), bien: aproboIntento(String(r.clave), r), dato: datoDeExamen(String(r.clave)) });
  }
  for (const r of ver) ultimas.push({ tipo: "versiculo", texto: `Aprendió el versículo de memoria de ${materiaPorId(String(r.materia_id))?.titulo ?? "una materia"}`, detalle: null, fecha: iso(r.aprendido_at), nota: null, bien: null, dato: dato({ materia: materiaPorId(String(r.materia_id))?.titulo ?? null }) });
  for (const x of suyas) {
    ultimas.push({ tipo: "inscripcion", texto: `Se inscribió en ${x.titulo}`, detalle: null, fecha: x.inscrita, nota: null, bien: null, dato: dato({ materia: x.titulo }) });
    if (x.aprobada) ultimas.push({ tipo: "aprobada", texto: `Aprobó ${x.titulo}`, detalle: null, fecha: x.aprobada, nota: x.nota, bien: true, dato: dato({ materia: x.titulo }) });
  }
  ultimas.sort((x, y) => y.fecha.localeCompare(x.fecha));

  // ---- lo que le toca: la materia en la que hizo algo por última vez; si no cursa ninguna, la siguiente de su nivel
  const enCurso = materias.filter((m) => m.estado === "en-curso");
  const ultimaVez = (m: MateriaVista) => m.lecciones.reduce((f, l) => [f, l.abierta ?? "", l.completada ?? ""].sort().pop()!, "");
  const cursando = [...enCurso].sort((x, y) => ultimaVez(y).localeCompare(ultimaVez(x)))[0];
  let proximo = cursando ? pasoDeMateria(cursando) : null;
  if (!proximo && fila.estatus.clave !== "retirado") {
    const nv = NIVELES.find((n) => n.n === fila.tabla.nivel)!;
    const libre = nv.materias.find((m) => m.disponible && !porId.has(m.id));
    if (libre) proximo = `Inscribirse en ${libre.titulo} (Nivel ${nv.n})`;
    else if (!cerrado.has(nv.n)) {
      const falta = (await estadoNivel(id, nv, false)).requisitos.filter((r) => !r.hecho).map((r) => r.texto);
      if (falta.length) proximo = `Le falta para cerrar el Nivel ${nv.n}: ${falta.join(" · ")}`;
    }
  }

  const terminadas = materias.flatMap((m) => m.lecciones).filter((l) => l.completada);
  return {
    fila,
    frases: frasesDe({
      lecciones: fila.lecciones,
      aprobadas: fila.aprobadas,
      enCurso: enCurso.length,
      diasInscrito: diasDesde(fila.desde),
      diasSinEstudiar: diasDesde(fila.ultima),
      metaSemanal: fila.tabla.metaSemanal,
      semanas: semanas.map((s) => s.minutos),
      porLeccion: fila.tabla.porLeccion,
      rapidas: terminadas.filter(muyRapida).length,
      listas: fila.tabla.listas,
      dificultad: dificultades[0] ?? null,
    }),
    proximo,
    estudio: {
      semanas,
      dias,
      metaSemanal: fila.tabla.metaSemanal,
      racha: rachaVigente(Number(a?.racha ?? 0), a?.racha_fecha ?? null, hoy, a?.racha_gracia ?? null),
      diasActivos30: ult30.filter((d) => d.minutos > 0).length,
      minutos30: ult30.reduce((s, d) => s + d.minutos, 0),
      minutosTotal: fila.tabla.minutosTotal,
    },
    niveles,
    especialidades,
    materias,
    dificultades,
    alertas,
    ultimas: ultimas.slice(0, ULTIMAS),
    puede: { contacto, mensajes: puede(p, "mensajes"), gestionar: puede(p, "gestionar") },
  };
}

export function registerAcademiaVistazoRoutes(app: Express) {
  // Mi propio avance, para «Mis notas»: lo mismo que ve la Administración de mí, en datos (shared/academia-mi-avance.ts).
  app.get("/api/academia/mi-avance", async (req, res) => {
    try {
      const a = await inscritoDe(req, res);
      if (!a) return;
      const vistazo = await vistazoDe({ userId: a.userId, role: "", alcance: "todos", iglesiaId: null }, a.userId);
      if (!vistazo) return res.status(404).json({ message: "Todavía no tienes expediente." });
      res.setHeader("Cache-Control", "no-store");
      res.json(miAvanceDe(vistazo));
    } catch (err) {
      console.error("[academia] mi avance:", err);
      res.sendStatus(500);
    }
  });


  // El vistazo de un alumno (con permiso de ver el avance; las iglesias, solo a los suyos).
  app.get("/api/academia/direccion/alumno/:alumnoId/vistazo", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "avance");
      if (!p) return;
      const id = Number(req.params.alumnoId);
      const vistazo = Number.isInteger(id) && id > 0 ? await vistazoDe(p, id) : null;
      if (!vistazo) return res.status(404).json({ message: "No existe ese alumno, o no es de tu iglesia." });
      res.setHeader("Cache-Control", "no-store");
      res.json(vistazo);
    } catch (err) {
      console.error("[academia] vistazo del alumno:", err);
      res.sendStatus(500);
    }
  });
}
