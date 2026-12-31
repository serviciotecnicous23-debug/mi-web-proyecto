/**
 * Las rutas de la Academia Avivando el Fuego (docs/academia.md): el catálogo con el avance de cada alumno, la materia
 * con su sílabo, las lecciones con su repaso, el versículo de memoria y el examen final (server/academia-examen.ts).
 *
 * Mientras la academia está en vista previa, solo la ven la administración y los profesores (shared/academia.ts,
 * ROLES_VISTA_PREVIA). Las preguntas llegan sin la respuesta y se corrigen aquí.
 */
import type { Express, Request, Response } from "express";
import { pool } from "./db";
import { pesosDeAlumno } from "./academia-practicas-nota";
import {
  miniPruebasDe, NOMBRE_COMPONENTE, PACTOS, SUFICIENCIA,
  ESPECIALIDADES, ETAPAS, NIVELES, leccionPorId, leccionPublica, materiaPorId, medallaDe, nivelQuePide, puedeRevisar, puntajeVersiculo, requisitosMateria,
  type AcademiaEstado, type BloqueVista, type LeccionEnEspera, type LeccionVista, type MateriaDef, type MateriaDetalle, type MateriaResumen, type RespuestaRepaso,
  bloqueoDe, segundosDeLectura, videoQuePide, type BloqueoRepaso,
} from "@shared/academia";
import { apoyosDe } from "./academia/apoyos";
import { BANCOS, CONTENIDO } from "./academia/index";
import type { PreguntaObjetiva } from "./academia/tipos";
import { numeroDe } from "./orden-examen";
import { lugaresDeLaBuena, opcionesConBuenaEn } from "./academia-orden";
import {
  accesoDe, alumnoDe, asegurarAlumno, asegurarMateria, avisarA, componentesDe, diaTexas, enFila, estadoDe, estaInscrito, fichasDe, frenar, idFicha, inscripcionDe, inscritaEnMateria, inscritoEnMateriaDe,
  marcarEstudio, recalcularMateria, revisarOrdenFichas, textoDeCita, MENSAJE_CERRADA, MENSAJE_INSCRIPCION, MENSAJE_MATERIA,
} from "./academia-comun";
import { rachaEnGracia, rachaVigente } from "@shared/academia-perfil";
import { LARGO_REFLEXION, aplicar, leerEscrito, leerGuardada, sello, type Guardada } from "@shared/reflexion";
import { matriculaDe, registerAcademiaMatriculaRoutes } from "./academia-matricula";
import { registerAcademiaCarneRoutes } from "./academia-carne";
import { registerAcademiaSalonRoutes } from "./academia-salon";
import { registerAcademiaInicioRoutes } from "./academia-inicio";
import { entregarPendientes, registerAcademiaMensajesRoutes } from "./academia-mensajes";
import { nivelesCompletos, registerAcademiaInscripcionRoutes } from "./academia-inscripcion";
import { registerAcademiaDireccionRoutes } from "./academia-direccion";
import { registerAcademiaPerfilRoutes } from "./academia-perfil";
import { registerAcademiaVistazoRoutes } from "./academia-vistazo";
import { registerAcademiaRevisionRoutes } from "./academia-revision";
import { registerAcademiaGestionRoutes } from "./academia-gestion";
import { registerAcademiaPracticasRoutes } from "./academia-practicas";
import { registerAcademiaFinalesRoutes } from "./academia-practicas-revision";
import { registerAcademiaLogrosRoutes } from "./academia-logros";
import { registerAcademiaHonorRoutes } from "./academia-honor";
import { registerAcademiaRecursosRoutes } from "./academia-recursos";
import { abiertasJunto, lugarDeMateria, registerAcademiaMapaRoutes } from "./academia-mapa";
import { minutosDeMateria, minutosReales } from "./academia-carga";
import { minutosDeNarracion, narracionDe } from "./academia-narracion";
import { registerAcademiaActividadesRoutes } from "./academia-actividades";
import { registerAcademiaCalidadRoutes } from "./academia-calidad";
import { registerAcademiaAsignacionesRoutes } from "./academia-asignaciones";
import { registerAcademiaMentoresRoutes } from "./academia-mentores";
import { claveSuficiencia, registerAcademiaSuficienciaRoutes } from "./academia-suficiencia";
import { estadoMini, registerAcademiaMiniRoutes } from "./academia-mini";
import { registerAcademiaEscritoRoutes, vistaBreve } from "./academia-escrito";
import { registerAcademiaEspecialidadRoutes } from "./academia-especialidad";
import { registerAcademiaDiagnosticoRoutes } from "./academia-diagnostico";
import { estadoExamen, leerCurso, registerAcademiaExamenRoutes } from "./academia-examen";
import { cierresDe, integralDisponible, registerAcademiaNivelRoutes } from "./academia-nivel";
import { codigoDocumento, registerAcademiaDocumentosRoutes } from "./academia-documentos";
import { sumarEstudioAuto } from "./academia-salon";
import { claveDeRed } from "./frenos-de-red";

export { ACADEMIA_SQL } from "./academia-comun";

/** La página es de una cuenta y ahora hay otra en este aparato: lo que se escribió no se guarda a nombre de la segunda. */
function deOtraCuenta(req: Request, res: Response): boolean {
  if (!req.user || req.body?.cuenta == null || Number(req.body.cuenta) === req.user.id) return false;
  res.status(409).json({ message: "Ahora hay otra cuenta abierta. Carga la página otra vez.", otraCuenta: true });
  return true;
}
/** Guarda lo de «Para la vida» y devuelve cómo quedó (shared/reflexion.ts). Va dentro de `enFila`. */
async function guardarReflexion(userId: number, leccionId: string, va: any): Promise<Guardada> {
  const { rows } = await pool.query(`SELECT reflexion, reflexion_sello FROM academia_lecciones WHERE user_id = $1 AND leccion_id = $2`, [userId, leccionId]);
  const hay = leerGuardada(rows[0]?.reflexion, rows[0]?.reflexion_sello);
  // (como lo deja la base: sin caracteres nulos ni medios emojis)
  const limpio = (t: string) => Buffer.from(t.replaceAll("\0", "")).toString();
  const q = leerEscrito(va, limpio);
  let queda = q ? aplicar(hay, q) : hay;
  // (una página abierta con la versión de antes solo manda el texto: ahí vale lo último, como siempre)
  if (!q && va?.pagina == null && typeof va?.texto === "string") queda = { ...hay, texto: limpio(va.texto.slice(0, LARGO_REFLEXION)), vez: hay.vez + 1 };
  if (queda !== hay) {
    await pool.query(
      `INSERT INTO academia_lecciones (user_id, leccion_id, reflexion, reflexion_sello) VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, leccion_id) DO UPDATE SET reflexion = $3, reflexion_sello = $4`,
      [userId, leccionId, queda.texto, sello(queda)],
    );
  }
  return queda;
}

type FilaLeccion = { leccion_id: string; completada: boolean; repaso: Record<string, { primera?: boolean; ok?: boolean }>; reflexion: string | null; reflexion_sello: string | null };

/**
 * El orden de las opciones de un repaso: fijo para cada persona (y para los visitantes), con la buena en un lugar
 * distinto en cada pregunta de la lección (server/academia-orden.ts).
 */
const semillaRepaso = (userId: number | null, leccionId: string) => ((userId ? Math.imul(userId, 2654435761) : 12345) ^ numeroDe(leccionId)) | 0;
function opcionesRepaso(p: PreguntaObjetiva, userId: number | null, lugar: number, leccionId: string, total: number): string[] {
  const semilla = semillaRepaso(userId, leccionId);
  return opcionesConBuenaEn(p.id, p.correcta, p.falsas, semilla, lugaresDeLaBuena(total, semilla)[lugar] ?? 0);
}



export { fichasDe };

/** Lo que le falta a un alumno para abrir el repaso de una lección (null si ya la completó). */
async function faltaParaRepaso(userId: number, minutos: number, leccionId: string): Promise<BloqueoRepaso | null> {
  const contenido = CONTENIDO.get(leccionId);
  const pideVideo = contenido ? videoQuePide(contenido.bloques) : null;
  const { rows } = await pool.query(
    `SELECT completada_at, EXTRACT(EPOCH FROM now() - COALESCE(abierta_at, now()))::float AS leidos, video_seg
       FROM academia_lecciones WHERE user_id = $1 AND leccion_id = $2`,
    [userId, leccionId],
  );
  const f = rows[0];
  if (f?.completada_at) return null;
  return bloqueoDe(minutos, pideVideo, Number(f?.leidos ?? 0), Number(f?.video_seg ?? 0));
}

/**
 * «Avísame cuando abra»: las materias que el alumno esperaba y que ya están disponibles. Le deja el aviso en la campana
 * una sola vez (se revisa cuando entra a la academia: nada corre de fondo en el servidor) y las devuelve para la portada.
 */
async function avisarLasQueAbrieron(userId: number): Promise<{ id: string; titulo: string }[]> {
  const { rows } = await pool.query(`SELECT materia_id FROM academia_avisos_materia WHERE user_id = $1 AND avisado_at IS NULL`, [userId]);
  const abiertas = (rows as any[]).map((r) => materiaPorId(String(r.materia_id))).filter((m): m is MateriaDef => !!m && m.disponible);
  if (!abiertas.length) return [];
  const ids = abiertas.map((m) => m.id);
  const { rowCount } = await pool.query(
    `UPDATE academia_avisos_materia SET avisado_at = now() WHERE user_id = $1 AND materia_id = ANY($2::text[]) AND avisado_at IS NULL`,
    [userId, ids],
  );
  // dos pestañas a la vez: solo la que marcó el aviso lo deja en la campana
  if (!rowCount) return [];
  for (const m of abiertas) await avisarA([userId], `Ya abrió «${m.titulo}»`, "La materia que esperabas ya tiene sus lecciones. Empieza cuando quieras.", `/academia/materia/${m.id}`);
  return abiertas.map((m) => ({ id: m.id, titulo: m.titulo }));
}

/** Las prácticas del laboratorio ministerial (retirado el 13-dic-2026) y la materia de cada una. */
const LABORATORIO_RETIRADO: Record<string, string> = {
  "consejeria-mensaje-de-noche": "n3-consejeria-basica",
  "consejeria-visita-de-duelo": "n3-consejeria-basica",
  "homiletica-devocional-zaqueo": "n3-homiletica-1",
  "ninez-lo-que-conto-ana": "ninez-4",
};

export function registerAcademiaRoutes(app: Express) {
  // ---------------------------------------------------------------- «Avísame cuando abra»
  app.post("/api/academia/materia/:materiaId/avisame", async (req, res) => {
    try {
      const a = await alumnoDe(req, res);
      if (!a) return;
      if (frenar(`avisame:${a.userId}`, 500)) return res.status(429).json({ message: "Espera un momento." });
      const m = materiaPorId(String(req.params.materiaId || ""));
      if (!m) return res.status(404).json({ message: "No existe esa materia." });
      if (m.disponible) return res.status(409).json({ message: "Esta materia ya está abierta: inscríbete desde su página.", avisame: false });
      const activo = req.body?.activo !== false;
      if (activo) {
        await pool.query(
          `INSERT INTO academia_avisos_materia (user_id, materia_id) VALUES ($1, $2)
           ON CONFLICT (user_id, materia_id) DO UPDATE SET avisado_at = NULL, created_at = now()`,
          [a.userId, m.id],
        );
      } else {
        await pool.query(`DELETE FROM academia_avisos_materia WHERE user_id = $1 AND materia_id = $2`, [a.userId, m.id]);
      }
      res.json({ avisame: activo });
    } catch (err) {
      console.error("[academia] avísame:", err);
      res.sendStatus(500);
    }
  });

  // ---------------------------------------------------------------- el catálogo y el avance del alumno
  app.get("/api/academia/estado", async (req: Request, res: Response) => {
    try {
      const acceso = await accesoDe(req);
      if (!acceso.ver) return res.status(403).json({ message: MENSAJE_CERRADA, abierta: false });
      const userId = acceso.userId;
      // (13-dic) los mensajes programados cuya hora pasó salen al entrar alguien (como mucho una vez por minuto)
      void entregarPendientes().catch((err) => console.error("[academia] mensajes programados:", err));
      let completadas = new Set<string>();
      let materias = new Map<string, { estado: string; nota: number | null }>();
      let alumno: AcademiaEstado["alumno"] = null;
      if (userId) {
        const [{ rows: l }, { rows: m }, { rows: al }] = await Promise.all([
          pool.query(`SELECT leccion_id FROM academia_lecciones WHERE user_id = $1 AND completada_at IS NOT NULL`, [userId]),
          pool.query(`SELECT materia_id, estado, nota FROM academia_materias WHERE user_id = $1`, [userId]),
          pool.query(`SELECT inscrito_at, racha, racha_fecha, racha_gracia FROM academia_alumnos WHERE user_id = $1`, [userId]),
        ]);
        completadas = new Set(l.map((r: any) => r.leccion_id));
        materias = new Map(m.map((r: any) => [r.materia_id, { estado: r.estado, nota: r.nota == null ? null : Number(r.nota) }]));
        if (al[0]) {
          const racha = [Number(al[0].racha || 0), al[0].racha_fecha ?? null, diaTexas(), al[0].racha_gracia ?? null] as const;
          alumno = {
            inscritoEn: new Date(al[0].inscrito_at).toISOString(),
            racha: rachaVigente(...racha),
            graciaHoy: rachaEnGracia(...racha),
            leccionesHechas: completadas.size,
            materiasAprobadas: [...materias.values()].filter((x) => x.estado === "aprobada").length,
          };
        }
      }
      const resumen = (m: MateriaDef): MateriaResumen => {
        const hechas = m.lecciones.filter((x) => completadas.has(x.id)).length;
        const fila = materias.get(m.id);
        const estado = estadoDe(m, fila, hechas);
        return {
          id: m.id, titulo: m.titulo, resumen: m.resumen, nivel: m.nivel, especialidad: m.especialidad, avanzada: m.avanzada, antes: m.antes,
          lecciones: m.lecciones.length, hechas, minutos: minutosDeMateria(m), estado,
          nota: estado === "aprobada" ? fila?.nota ?? null : null,
          medalla: estado === "aprobada" && fila?.nota != null ? medallaDe(fila.nota) : null,
        };
      };
      const cierres = userId ? await cierresDe(userId) : new Map();
      const sinAvance = { integralAprobado: false, pacto: false, completado: null };
      const niveles = NIVELES.map(({ materias: ms, ...n }) => ({
        ...n,
        materias: ms.map(resumen),
        cierre: integralDisponible({ ...n, materias: ms }) ? cierres.get(n.n) ?? sinAvance : null,
      }));
      const especialidades = ESPECIALIDADES.map(({ materias: ms, ...e }) => ({ ...e, materias: ms.map(resumen) }));
      // Continuar: la primera materia en curso de un nivel (o, si no hay, la de una especialidad, o la primera
      // disponible del plan), en su primera lección sin terminar; con las materias de un nivel aprobadas, el cierre de
      // ese nivel: el examen integral, el pacto (solo el Nivel 1 tiene pacto) y lo demás que pide en la página del nivel.
      let continuar: AcademiaEstado["continuar"] = null;
      if (userId) {
        const completos = [...cierres].filter(([, c]) => !!c.completado).map(([n]) => n);
        const todas = NIVELES.flatMap((n) => n.materias).filter((m) => m.disponible);
        const deEspecialidad = ESPECIALIDADES.flatMap((e) => e.materias).filter((m) => m.disponible);
        const m =
          todas.find((x) => materias.get(x.id)?.estado === "en-curso") ??
          deEspecialidad.find((x) => materias.get(x.id)?.estado === "en-curso") ??
          todas.find((x) => !materias.has(x.id) && !requisitosMateria(x, completos).length);
        const porCerrar = niveles.find((n) => n.cierre && !n.cierre.completado && n.materias.every((x) => x.estado === "aprobada"));
        if (porCerrar && (!m || m.nivel == null || m.nivel > porCerrar.n)) {
          const pacto = PACTOS[porCerrar.n];
          continuar = {
            leccionId: null,
            titulo: !porCerrar.cierre!.integralAprobado
              ? "Examen integral"
              : pacto && !porCerrar.cierre!.pacto
                ? pacto.titulo
                : "Lo que falta para cerrar el nivel",
            materiaId: "",
            materia: `Nivel ${porCerrar.n} · ${porCerrar.nombre}`,
            n: 0,
            de: 0,
            nivel: porCerrar.n,
          };
        } else if (m && !materias.has(m.id)) {
          continuar = { leccionId: null, titulo: "Presentación de la materia", materiaId: m.id, materia: m.titulo, n: 0, de: m.lecciones.length, inscribirse: true };
        } else if (m) {
          const k = m.lecciones.findIndex((x) => !completadas.has(x.id));
          continuar = {
            leccionId: k >= 0 ? m.lecciones[k].id : null,
            titulo: k >= 0 ? m.lecciones[k].titulo : "Examen final",
            materiaId: m.id,
            materia: m.titulo,
            n: k >= 0 ? k + 1 : m.lecciones.length,
            de: m.lecciones.length,
          };
        }
      }
      const [matricula, inscripcion] = userId ? await Promise.all([matriculaDe(userId), inscripcionDe(userId)]) : [null, null];
      const recienAbiertas = userId ? await avisarLasQueAbrieron(userId) : [];
      const out: AcademiaEstado = {
        abierta: acceso.abierta, vistaPrevia: acceso.vistaPrevia, conSesion: !!userId, alumno, matricula, ficha: !!inscripcion?.ficha, continuar,
        etapas: ETAPAS, niveles, especialidades, recienAbiertas,
      };
      res.setHeader("Cache-Control", "no-store");
      res.json(out);
    } catch (err) {
      console.error("[academia] estado:", err);
      res.sendStatus(500);
    }
  });

  // ---------------------------------------------------------------- la materia: sílabo, lecciones, versículo y examen
  app.get("/api/academia/materia/:materiaId", async (req, res) => {
    try {
      const acceso = await accesoDe(req);
      if (!acceso.ver) return res.status(403).json({ message: MENSAJE_CERRADA });
      const m = materiaPorId(String(req.params.materiaId || ""));
      if (!m) return res.status(404).json({ message: "No existe esa materia." });
      const userId = acceso.userId;
      let lec = new Map<string, { vista: boolean; completada: boolean }>();
      let fila: { estado: string; nota: number | null; inicio: string; via: string; aprobada: string | null; extra: number } | undefined;
      let suf: { intentos: number; curso: unknown; extra: number } | undefined;
      let completos: number[] = [];
      let versiculo: MateriaDetalle["versiculo"] = m.memoria ? { ref: m.memoria, aprendido: false, puntaje: null, intentos: 0 } : null;
      if (userId) {
        const [{ rows: l }, { rows: mt }, { rows: v }, { rows: sf }] = await Promise.all([
          pool.query(`SELECT leccion_id, completada_at IS NOT NULL AS completada FROM academia_lecciones WHERE user_id = $1 AND leccion_id = ANY($2::text[])`, [userId, m.lecciones.map((x) => x.id)]),
          pool.query(`SELECT estado, nota, inicio_at, via, aprobada_at, extra FROM academia_materias WHERE user_id = $1 AND materia_id = $2`, [userId, m.id]),
          pool.query(`SELECT intentos, puntaje, aprendido_at FROM academia_versiculos WHERE user_id = $1 AND materia_id = $2`, [userId, m.id]),
          pool.query(`SELECT intentos, curso, extra FROM academia_pruebas WHERE user_id = $1 AND clave = $2`, [userId, claveSuficiencia(m.id)]),
        ]);
        lec = new Map(l.map((r: any) => [r.leccion_id, { vista: true, completada: !!r.completada }]));
        fila = mt[0]
          ? {
              estado: mt[0].estado,
              nota: mt[0].nota == null ? null : Number(mt[0].nota),
              inicio: new Date(mt[0].inicio_at).toISOString(),
              via: String(mt[0].via || "cursada"),
              aprobada: mt[0].aprobada_at ? new Date(mt[0].aprobada_at).toISOString() : null,
              extra: Number(mt[0].extra ?? 0),
            }
          : undefined;
        suf = sf[0] ? { intentos: Number(sf[0].intentos || 0), curso: sf[0].curso, extra: Number(sf[0].extra || 0) } : undefined;
        completos = await nivelesCompletos(userId);
        if (versiculo && v[0]) versiculo = { ref: m.memoria!, aprendido: !!v[0].aprendido_at, puntaje: v[0].puntaje == null ? null : Number(v[0].puntaje), intentos: Number(v[0].intentos || 0) };
      }
      const hechas = m.lecciones.filter((x) => lec.get(x.id)?.completada).length;
      const estado = estadoDe(m, fila, hechas);
      // «Avísame cuando abra» (solo mientras la materia está en preparación)
      const avisame = userId && !m.disponible
        ? (await pool.query(`SELECT 1 FROM academia_avisos_materia WHERE user_id = $1 AND materia_id = $2 AND avisado_at IS NULL`, [userId, m.id])).rowCount! > 0
        : false;
      const componentes = userId && m.disponible ? await componentesDe(userId, m) : {};
      // las partes de su nota que ajustó la Administración, con el motivo (se ven en la materia)
      const ajustes: MateriaDetalle["ajustes"] = userId && m.disponible
        ? ((await pool.query(`SELECT componente, nota, motivo, created_at FROM academia_ajustes WHERE user_id = $1 AND materia_id = $2 ORDER BY created_at`, [userId, m.id])).rows as any[])
            .filter((r) => r.componente in NOMBRE_COMPONENTE)
            .map((r) => ({ componente: r.componente, texto: NOMBRE_COMPONENTE[r.componente as keyof typeof NOMBRE_COMPONENTE], nota: Number(r.nota), motivo: String(r.motivo), fecha: new Date(r.created_at).toISOString() }))
        : [];
      const examen = userId && m.disponible && BANCOS.has(m.id) ? await estadoExamen(userId, m) : null;
      // La suficiencia se ofrece a quien no aprobó la materia ni dio su examen final, y solo una vez (o si la está dando).
      const sufEnCurso = !!leerCurso(suf?.curso);
      const sufQuedan = !suf?.intentos || suf.intentos < SUFICIENCIA.intentos + suf.extra;
      const suficiencia = examen && estado !== "aprobada" && !examen.intentos && !examen.enCurso && (sufQuedan || sufEnCurso) ? { enCurso: sufEnCurso } : null;
      // Nivel 2 en adelante: las mini pruebas y el escrito breve (de a una consulta por vez: la base acepta pocas conexiones)
      const minis: MateriaDetalle["minis"] = [];
      let breve: MateriaDetalle["breve"] = null;
      if (userId && m.disponible) {
        for (const g of miniPruebasDe(m)) {
          if (!BANCOS.get(m.id)?.mini?.[g.n]) continue;
          const e = await estadoMini(userId, m, g.n, g.lecciones);
          minis.push({ n: g.n, lecciones: g.lecciones, intentos: e.intentos, mejor: e.mejor, enCurso: e.enCurso, falta: e.falta, cerrado: e.cerrado ?? null });
        }
        const b = await vistaBreve(userId, m);
        if (b) breve = { entregas: b.entregas, maxEntregas: b.maxEntregas, mejor: b.mejor, falta: b.falta };
      }
      const out: MateriaDetalle = {
        // (los minutos de cada lección, los reales: server/academia-carga.ts)
        // (y los de su narración grabada, si la tiene: la lista muestra que se puede escuchar)
        materia: { ...m, lecciones: m.lecciones.map((x) => ({ ...x, minutos: minutosReales(x.id, x.minutos), vista: !!lec.get(x.id)?.vista, completada: !!lec.get(x.id)?.completada, escuchar: minutosDeNarracion(x.id) })) },
        pesos: await pesosDeAlumno(userId, m),
        estado,
        nota: fila?.nota ?? null,
        extra: estado === "aprobada" ? fila?.extra ?? 0 : 0,
        componentes,
        medalla: estado === "aprobada" && fila?.nota != null ? medallaDe(fila.nota) : null,
        versiculo,
        examen,
        // (desde el 23-nov ya no se emite un certificado por materia: queda el de antes, si había, y su insignia)
        certificado: userId && estado === "aprobada" ? await codigoDocumento(userId, "materia", m.id) : null,
        insignia:
          userId && estado === "aprobada" && fila?.nota != null
            ? {
                materiaId: m.id,
                titulo: m.titulo,
                nivel: m.nivel ?? null,
                especialidad: m.especialidad ? (ESPECIALIDADES.find((e) => e.id === m.especialidad)?.nombre ?? null) : null,
                nota: fila.nota,
                medalla: medallaDe(fila.nota),
                fecha: fila.aprobada,
                via: fila.via,
              }
            : null,
        matriculado: userId ? await estaInscrito(userId) : false,
        inscrita: fila?.inicio ?? null,
        requisitos: requisitosMateria(m, completos),
        docente: !!userId && puedeRevisar(acceso.role),
        vistaPrevia: acceso.vistaPrevia,
        conSesion: !!userId,
        via: estado === "aprobada" ? ((fila?.via as MateriaDetalle["via"]) ?? "cursada") : null,
        suficiencia,
        minis,
        breve,
        avisame,
        ajustes,
        // su nivel o su especialidad y, en preparación, las que ya se pueden estudiar (la página no carga el catálogo)
        lugar: lugarDeMateria(m),
        abiertas: m.disponible ? [] : abiertasJunto(m),
      };
      res.setHeader("Cache-Control", "no-store");
      res.json(out);
    } catch (err) {
      console.error("[academia] materia:", err);
      res.sendStatus(500);
    }
  });

  // ---------------------------------------------------------------- la lección
  app.get("/api/academia/leccion/:leccionId", async (req, res) => {
    try {
      const acceso = await accesoDe(req);
      if (!acceso.ver) return res.status(403).json({ message: MENSAJE_CERRADA });
      const id = String(req.params.leccionId || "");
      const l = leccionPorId(id);
      const contenido = CONTENIDO.get(id);
      if (!l || !contenido || !l.materia.disponible) return res.status(404).json({ message: "Esa lección todavía no está disponible." });
      const publica = leccionPublica(id);
      const userId = acceso.userId;
      const primera = l.materia.lecciones[0]?.id;
      const leccion: LeccionEnEspera = {
        titulo: l.leccion.titulo, n: l.indice + 1, de: l.materia.lecciones.length, nivel: l.materia.nivel ?? null, materia: l.materia.titulo, materiaId: l.materia.id,
        abierta: primera && leccionPublica(primera) ? primera : null,
        requisitos: [],
        nivelQueFalta: nivelQuePide(l.materia),
      };
      if (!userId && !publica) return res.status(401).json({ message: "Entra con tu cuenta para seguir con esta lección.", leccion });
      // Las lecciones (salvo la primera, pública) piden la inscripción en la academia y en la materia. La Dirección
      // académica y los profesores las leen sin inscribirse, sin guardar nada (vista docente).
      const [matriculado, inscrita] = userId ? await Promise.all([estaInscrito(userId), inscritaEnMateria(userId, l.materia.id).then(Boolean)]) : [false, false];
      const docente = !publica && !!userId && !(matriculado && inscrita) && puedeRevisar(acceso.role);
      if (!publica && !(matriculado && inscrita) && !docente) {
        if (userId && matriculado) leccion.requisitos = requisitosMateria(l.materia, await nivelesCompletos(userId));
        return res.status(409).json({
          message: matriculado ? `Esta lección es de «${l.materia.titulo}». ${MENSAJE_MATERIA}` : MENSAJE_INSCRIPCION,
          inscripcion: matriculado,
          materia: inscrita,
          materiaId: l.materia.id,
          leccion,
        });
      }
      let fila: FilaLeccion | undefined;
      if (userId && !docente) {
        const { rows } = await pool.query(
          `INSERT INTO academia_lecciones (user_id, leccion_id, abierta_at) VALUES ($1, $2, now())
           ON CONFLICT (user_id, leccion_id) DO UPDATE SET vista_at = now(), abierta_at = COALESCE(academia_lecciones.abierta_at, now())
           RETURNING leccion_id, completada_at IS NOT NULL AS completada, repaso, reflexion, reflexion_sello,
                     EXTRACT(EPOCH FROM now() - abierta_at)::float AS leidos, video_seg`,
          [userId, id],
        );
        fila = rows[0];
      }
      // el repaso se abre después de leer (y de ver el video, si tiene): el servidor cuenta el tiempo
      const minutos = minutosReales(l.leccion.id, l.leccion.minutos);
      const { texto: reflexion, marcas, vez } = leerGuardada(fila?.reflexion, fila?.reflexion_sello);
      const pide = { lectura: segundosDeLectura(minutos), video: videoQuePide(contenido.bloques) };
      const bloqueo: BloqueoRepaso | null = docente || fila?.completada
        ? null
        : bloqueoDe(minutos, pide.video, Number((fila as any)?.leidos ?? 0), Number((fila as any)?.video_seg ?? 0));
      const bloques: BloqueVista[] = await Promise.all(
        contenido.bloques.map(async (b): Promise<BloqueVista> => {
          if (b.t !== "versiculo") return b;
          const v = await textoDeCita(b.ref);
          return { t: "versiculo", ref: v.ref, texto: v.texto, enlace: v.enlace };
        }),
      );
      const banco = BANCOS.get(l.materia.id);
      const preguntasRepaso = banco?.repaso[id] ?? [];
      const repaso = preguntasRepaso.map((p, i) => {
        const suya = fila?.repaso?.[p.id];
        const hecha = !!suya?.ok;
        return {
          id: p.id,
          texto: p.texto,
          opciones: opcionesRepaso(p, userId, i, id, preguntasRepaso.length),
          hecha,
          primera: hecha && !!suya?.primera,
          // (25-dic) la que ya respondió bien vuelve resuelta, para estudiarla al releer la lección
          resuelta: hecha ? { correcta: p.correcta, explica: p.explica, ref: p.ref } : null,
        };
      });
      const ms = l.materia.lecciones;
      const out: LeccionVista = {
        materia: { id: l.materia.id, titulo: l.materia.titulo, nivel: l.materia.nivel, especialidad: l.materia.especialidad ?? null },
        leccion: { id, titulo: l.leccion.titulo, n: l.indice + 1, de: ms.length, minutos, base: l.leccion.base },
        objetivos: contenido.objetivos,
        paraEmpezar: contenido.paraEmpezar,
        bloques,
        apoyos: apoyosDe(id),
        ideaClave: contenido.ideaClave,
        paraLaVida: contenido.paraLaVida,
        repaso,
        progreso: fila ? { completada: !!fila.completada, reflexion, marcas, vez } : null,
        anterior: l.indice > 0 ? ms[l.indice - 1].id : null,
        siguiente: l.indice < ms.length - 1 ? ms[l.indice + 1].id : null,
        vecinas: { anterior: ms[l.indice - 1]?.titulo ?? null, siguiente: ms[l.indice + 1]?.titulo ?? null },
        publica,
        conSesion: !!userId,
        cuenta: userId ?? null,
        matriculado,
        inscrita,
        docente,
        bloqueo,
        // (si algún día se agregan bloques al servir la lección, las marcas ya no calzarían: sin grabación)
        narracion: bloques.length !== contenido.bloques.length ? null : narracionDe(id),
      };
      res.setHeader("Cache-Control", "no-store");
      res.json(out);
    } catch (err) {
      console.error("[academia] lección:", err);
      res.sendStatus(500);
    }
  });

  // El avance del video de la lección (lo visto de corrido desde el principio): nunca cuenta más que el tiempo que pasó
  // desde que se empezó a ver. Sirve para abrir el repaso (shared/academia.ts, «LECTURA»).
  app.post("/api/academia/leccion/:leccionId/video", async (req, res) => {
    try {
      const acceso = await accesoDe(req);
      if (!acceso.userId) return res.status(401).json({ message: "Entra con tu cuenta." });
      if (!acceso.ver) return res.status(403).json({ message: MENSAJE_CERRADA });
      const id = String(req.params.leccionId || "");
      const l = leccionPorId(id);
      const contenido = CONTENIDO.get(id);
      if (!l || !contenido) return res.status(404).json({ message: "Esa lección no existe." });
      const pide = videoQuePide(contenido.bloques);
      if (pide == null) return res.json({ visto: 0, falta: 0 });
      if (frenar(`lv:${acceso.userId}`, 1500)) return res.status(429).json({ message: "Espera un momento." });
      const seg = Math.max(0, Math.min(36000, Math.floor(Number(req.body?.segundos) || 0)));
      const { rows } = await pool.query(
        `UPDATE academia_lecciones
            SET video_inicio = COALESCE(video_inicio, now()),
                video_seg = GREATEST(video_seg, LEAST($3::int, FLOOR(EXTRACT(EPOCH FROM now() - COALESCE(video_inicio, now())))::int))
          WHERE user_id = $1 AND leccion_id = $2
          RETURNING video_seg`,
        [acceso.userId, id, seg],
      );
      const visto = Number(rows[0]?.video_seg ?? 0);
      res.json({ visto, falta: Math.max(0, pide - visto) });
    } catch (err) {
      console.error("[academia] video de la lección:", err);
      res.sendStatus(500);
    }
  });

  // El tiempo de lectura de la lección (el informe del alumno en el panel): la página lo manda de a poco mientras está a
  // la vista y el alumno la usa. Solo suma en la fila del alumno (la crea al abrir la lección), con topes.
  app.post("/api/academia/leccion/:leccionId/tiempo", async (req, res) => {
    try {
      const acceso = await accesoDe(req);
      if (!acceso.userId) return res.status(401).json({ message: "Entra con tu cuenta." });
      const id = String(req.params.leccionId || "");
      if (!leccionPorId(id)) return res.status(404).json({ message: "Esa lección no existe." });
      const seg = Math.max(0, Math.min(120, Math.floor(Number(req.body?.segundos) || 0)));
      if (!seg) return res.json({ ok: true });
      if (frenar(`lt:${acceso.userId}`, 20_000)) return res.status(429).json({ message: "Espera un momento." });
      const r = await pool.query(`UPDATE academia_lecciones SET segundos = LEAST(segundos + $3, 86400) WHERE user_id = $1 AND leccion_id = $2`, [acceso.userId, id, seg]);
      // (13-dic) también al tiempo de estudio del día (el del salón se cuenta solo)
      if (r.rowCount) await sumarEstudioAuto(acceso.userId, seg);
      res.json({ ok: true });
    } catch (err) {
      console.error("[academia] tiempo de la lección:", err);
      res.sendStatus(500);
    }
  });

  // El repaso de la lección: se corrige al instante, con la explicación y la cita. Cuenta el acierto a la primera.
  app.post("/api/academia/repaso", async (req, res) => {
    const leccionId = String(req.body?.leccionId || "");
    const preguntaId = String(req.body?.preguntaId || "");
    const opcion = Math.floor(Number(req.body?.opcion));
    if (!Number.isInteger(opcion) || opcion < 0 || opcion > 9) return res.status(400).json({ message: "Respuesta no válida." });
    try {
      const acceso = await accesoDe(req);
      if (!acceso.ver) return res.status(403).json({ message: MENSAJE_CERRADA });
      const l = leccionPorId(leccionId);
      if (!l || !l.materia.disponible) return res.status(404).json({ message: "Esa lección no existe." });
      const userId = acceso.userId;
      const publica = leccionPublica(leccionId);
      if (!userId && !publica) return res.status(401).json({ message: "Entra con tu cuenta." });
      // Se guarda en la primera lección (pública) y en las materias inscritas; la vista docente responde sin guardar.
      const inscrita = userId ? !!(await inscritaEnMateria(userId, l.materia.id)) : false;
      if (userId && !publica && !inscrita && !puedeRevisar(acceso.role)) {
        return res.status(409).json({ message: MENSAJE_MATERIA, materia: false, materiaId: l.materia.id });
      }
      if (frenar(`rp:${userId ?? claveDeRed(req)}`, 250)) return res.status(429).json({ message: "Espera un momento." });
      const preguntas = BANCOS.get(l.materia.id)?.repaso[leccionId] ?? [];
      const lugar = preguntas.findIndex((p) => p.id === preguntaId);
      if (lugar < 0) return res.status(404).json({ message: "Esa pregunta no es de esta lección." });
      const p = preguntas[lugar];
      const opciones = opcionesRepaso(p, userId, lugar, leccionId, preguntas.length);
      if (opcion >= opciones.length) return res.status(400).json({ message: "Respuesta no válida." });
      // antes de responder hay que leer la lección (y ver el video, si tiene): lo cuenta el servidor
      if (userId && (publica || inscrita)) {
        const falta = await faltaParaRepaso(userId, minutosReales(leccionId, l.leccion.minutos), leccionId);
        if (falta && (falta.lectura > 0 || (falta.video ?? 0) > 0)) {
          return res.status(409).json({
            message: falta.lectura > 0 ? "Primero lee la lección: el repaso se abre en un momento." : "Primero mira los primeros minutos del video de la lección.",
            bloqueo: falta,
          });
        }
      }
      const bien = opciones[opcion] === p.correcta;
      let todas = false;
      let primera: boolean | null = null;
      if (userId && (publica || inscrita)) {
        todas = await enFila(userId, async () => {
          const { rows } = await pool.query(
            `INSERT INTO academia_lecciones (user_id, leccion_id) VALUES ($1, $2) ON CONFLICT (user_id, leccion_id) DO UPDATE SET vista_at = academia_lecciones.vista_at
             RETURNING repaso`,
            [userId, leccionId],
          );
          const repaso = (rows[0]?.repaso || {}) as Record<string, { primera?: boolean; ok?: boolean }>;
          const antes = repaso[p.id];
          repaso[p.id] = antes ? { primera: !!antes.primera, ok: !!antes.ok || bien } : { primera: bien, ok: bien };
          primera = !!repaso[p.id].primera;
          await pool.query(`UPDATE academia_lecciones SET repaso = $3::jsonb WHERE user_id = $1 AND leccion_id = $2`, [userId, leccionId, JSON.stringify(repaso)]);
          return preguntas.every((q) => repaso[q.id]?.ok);
        });
      }
      const out: RespuestaRepaso = { bien, correcta: p.correcta, explica: p.explica, ref: p.ref, todas, primera };
      res.json(out);
    } catch (err) {
      console.error("[academia] repaso:", err);
      res.sendStatus(500);
    }
  });

  // Terminar la lección: pide el repaso respondido bien y la inscripción en la materia. Guarda la nota privada y suma el
  // día de estudio.
  app.post("/api/academia/leccion/:leccionId/completar", async (req, res) => {
    try {
      const id = String(req.params.leccionId || "");
      const l = leccionPorId(id);
      if (!l || !l.materia.disponible) return res.status(404).json({ message: "Esa lección no existe." });
      if (deOtraCuenta(req, res)) return;
      const a = await inscritoEnMateriaDe(req, res, l.materia.id);
      if (!a) return;
      // lo de «Para la vida» que no se había guardado (una página abierta con la versión de antes manda solo el texto)
      const suya = req.body?.suya ?? (typeof req.body?.reflexion === "string" ? { texto: req.body.reflexion } : null);
      const out = await enFila(a.userId, async () => {
        const { rows } = await pool.query(`SELECT repaso FROM academia_lecciones WHERE user_id = $1 AND leccion_id = $2`, [a.userId, id]);
        if (!rows[0]) return { error: 409, message: "Primero abre la lección." };
        const repaso = (rows[0].repaso || {}) as Record<string, { ok?: boolean }>;
        const preguntas = BANCOS.get(l.materia.id)?.repaso[id] ?? [];
        if (!preguntas.every((p) => repaso[p.id]?.ok)) return { error: 409, message: "Primero responde bien el repaso de la lección." };
        const reflexion = suya && (await guardarReflexion(a.userId, id, suya));
        await pool.query(`UPDATE academia_lecciones SET completada_at = COALESCE(completada_at, now()) WHERE user_id = $1 AND leccion_id = $2`, [a.userId, id]);
        await asegurarAlumno(a.userId);
        await marcarEstudio(a.userId);
        await recalcularMateria(a.userId, l.materia);
        const ms = l.materia.lecciones;
        return { completada: true, siguiente: l.indice < ms.length - 1 ? ms[l.indice + 1].id : null, reflexion };
      });
      if ("error" in out) return res.status(out.error as number).json({ message: out.message });
      res.json(out);
    } catch (err) {
      console.error("[academia] completar:", err);
      res.sendStatus(500);
    }
  });

  // La respuesta de «Para la vida». (No lleva nota; además del alumno, la ve la Administración en su ficha.)
  app.post("/api/academia/leccion/:leccionId/reflexion", async (req, res) => {
    try {
      if (deOtraCuenta(req, res)) return;
      const a = await alumnoDe(req, res);
      if (!a) return;
      const id = String(req.params.leccionId || "");
      if (!leccionPorId(id)) return res.status(404).json({ message: "Esa lección no existe." });
      if (frenar(`rf:${a.userId}`, 1500)) return res.status(429).json({ message: "Espera un momento." });
      res.json({ guardada: true, ...(await enFila(a.userId, () => guardarReflexion(a.userId, id, req.body))) });
    } catch (err) {
      console.error("[academia] reflexión:", err);
      res.sendStatus(500);
    }
  });

  // ---------------------------------------------------------------- el versículo de memoria
  // Para estudiarlo: el texto. Para practicarlo (?practica=1): las fichas revueltas, sin el texto.
  app.get("/api/academia/versiculo/:materiaId", async (req, res) => {
    try {
      const a = await alumnoDe(req, res);
      if (!a) return;
      const m = materiaPorId(String(req.params.materiaId || ""));
      if (!m || !m.disponible || !m.memoria) return res.status(404).json({ message: "Esa materia no tiene versículo de memoria." });
      if (!(await inscritaEnMateria(a.userId, m.id)) && !puedeRevisar(a.acceso.role)) {
        return res.status(409).json({ message: MENSAJE_MATERIA, materia: false, materiaId: m.id });
      }
      const v = await textoDeCita(m.memoria, { soloRv1960: true });
      if (!v.texto) return res.status(503).json({ message: "No se pudo cargar el versículo. Inténtalo en un momento." });
      const { rows } = await pool.query(`SELECT intentos, fallos, puntaje, aprendido_at FROM academia_versiculos WHERE user_id = $1 AND materia_id = $2`, [a.userId, m.id]);
      const fila = rows[0];
      const estado = { aprendido: !!fila?.aprendido_at, puntaje: fila?.puntaje == null ? null : Number(fila.puntaje), intentos: Number(fila?.intentos || 0) };
      if (req.query.practica !== "1") return res.json({ ref: v.ref, texto: v.texto, enlace: v.enlace, ...estado });
      const fichas = fichasDe(v.texto).map((t, i) => ({ id: idFicha(a.userId, m.id, i), t }));
      const vuelta = estado.intentos + 1;
      let revueltas = [...fichas].sort((x, y) => (numeroDe(x.id + vuelta) >>> 0) - (numeroDe(y.id + vuelta) >>> 0));
      if (revueltas.every((f, i) => f.id === fichas[i].id)) revueltas = [...revueltas.slice(1), revueltas[0]];
      res.setHeader("Cache-Control", "no-store");
      res.json({ ref: v.ref, fichas: revueltas, ...estado });
    } catch (err) {
      console.error("[academia] versículo:", err);
      res.sendStatus(500);
    }
  });

  // Comprobar el orden de las fichas. Bien a la primera = 100; luego 80 y 60 como mínimo (shared/academia.ts). Pide la
  // inscripción en la materia.
  app.post("/api/academia/versiculo/:materiaId", async (req, res) => {
    try {
      const m = materiaPorId(String(req.params.materiaId || ""));
      if (!m || !m.disponible || !m.memoria) return res.status(404).json({ message: "Esa materia no tiene versículo de memoria." });
      const a = await inscritoEnMateriaDe(req, res, m.id);
      if (!a) return;
      if (frenar(`vs:${a.userId}`, 500)) return res.status(429).json({ message: "Espera un momento." });
      const orden = Array.isArray(req.body?.orden) ? req.body.orden.map(String).slice(0, 80) : [];
      const v = await textoDeCita(m.memoria, { soloRv1960: true });
      if (!v.texto) return res.status(503).json({ message: "No se pudo cargar el versículo. Inténtalo en un momento." });
      const fichas = fichasDe(v.texto);
      const ids = fichas.map((_, i) => idFicha(a.userId, m.id, i));
      const { hasta, bien } = revisarOrdenFichas(fichas, ids, orden);
      const out = await enFila(a.userId, async () => {
        await asegurarAlumno(a.userId);
        await asegurarMateria(a.userId, m.id);
        const { rows } = await pool.query(
          `INSERT INTO academia_versiculos (user_id, materia_id, ref, intentos, fallos) VALUES ($1, $2, $3, 1, $4)
           ON CONFLICT (user_id, materia_id) DO UPDATE SET intentos = academia_versiculos.intentos + 1,
             fallos = academia_versiculos.fallos + CASE WHEN academia_versiculos.aprendido_at IS NULL AND NOT $5 THEN 1 ELSE 0 END
           RETURNING fallos, puntaje, aprendido_at`,
          [a.userId, m.id, m.memoria, bien ? 0 : 1, bien],
        );
        let puntaje = rows[0].puntaje == null ? null : Number(rows[0].puntaje);
        if (bien && !rows[0].aprendido_at) {
          puntaje = puntajeVersiculo(Number(rows[0].fallos || 0));
          await pool.query(
            `UPDATE academia_versiculos SET puntaje = $3, aprendido_at = now() WHERE user_id = $1 AND materia_id = $2`,
            [a.userId, m.id, puntaje],
          );
          await marcarEstudio(a.userId);
          await recalcularMateria(a.userId, m);
        }
        return { bien, hasta, total: ids.length, puntaje };
      });
      res.json(out);
    } catch (err) {
      console.error("[academia] versículo (respuesta):", err);
      res.sendStatus(500);
    }
  });

  registerAcademiaExamenRoutes(app);
  registerAcademiaNivelRoutes(app);
  registerAcademiaDocumentosRoutes(app);
  registerAcademiaMatriculaRoutes(app);
  registerAcademiaCarneRoutes(app);
  registerAcademiaSalonRoutes(app);
  registerAcademiaInicioRoutes(app);
  registerAcademiaMensajesRoutes(app);
  registerAcademiaInscripcionRoutes(app);
  registerAcademiaDireccionRoutes(app);
  registerAcademiaPerfilRoutes(app);
  registerAcademiaVistazoRoutes(app);
  registerAcademiaRevisionRoutes(app);
  registerAcademiaGestionRoutes(app);
  registerAcademiaPracticasRoutes(app);
  registerAcademiaFinalesRoutes(app);
  registerAcademiaLogrosRoutes(app);
  registerAcademiaHonorRoutes(app);
  registerAcademiaRecursosRoutes(app);
  // El laboratorio ministerial se retiró el 13-dic-2026 (pedido de Luis: las prácticas de las lecciones lo reemplazan).
  // Sus direcciones viejas, que estuvieron en el sitemap, llevan a la materia de cada práctica.
  // (el parámetro no se llama «id»: los «id» de la web son números, server/routes.ts)
  app.get("/academia/laboratorio/:practicaId", (req, res) => {
    const materia = LABORATORIO_RETIRADO[String(req.params.practicaId)];
    res.redirect(301, materia ? `/academia/materia/${materia}` : "/academia/catalogo");
  });
  registerAcademiaMapaRoutes(app);
  registerAcademiaActividadesRoutes(app);
  registerAcademiaCalidadRoutes(app);
  registerAcademiaAsignacionesRoutes(app);
  registerAcademiaMentoresRoutes(app);
  registerAcademiaSuficienciaRoutes(app);
  registerAcademiaMiniRoutes(app);
  registerAcademiaEscritoRoutes(app);
  registerAcademiaEspecialidadRoutes(app);
  registerAcademiaDiagnosticoRoutes(app);
}
