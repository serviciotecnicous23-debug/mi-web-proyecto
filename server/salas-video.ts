/**
 * Las salas de video (shared/salas-video.ts): abrirlas, cerrarlas y por dónde se entra a cada una.
 * - /api/live-room/:context/:contextId: la de Oración, la de Eventos y la de «En vivo».
 * - /api/courses/:courseId/live-classroom: la clase en vivo de un curso.
 * - /api/live-room/servicio: si contesta el servicio gratis de las salas de la página (Jitsi), que a veces se cae.
 * El enlace propio lo pone quien puede abrir la sala, al abrirla o después, y solo le llega a quien puede entrar.
 */
import type { Express, Request, Response } from "express";
import { nombrePublico } from "@shared/alias";
import { api } from "@shared/routes";
import { ENLACE_NO_SIRVE, SALA_CERRADA, enlaceDeReunion, type SalaEnVivo } from "@shared/salas-video";
import { storage } from "./storage";

const RECUERDA = 120_000;
/** Solo esto es estar caído. Con cualquier otra respuesta (también si pide comprobar que no es un robot) no se estorba a nadie. */
const caido = (estado: number) => estado === 502 || estado === 504 || (estado >= 520 && estado <= 529);

/**
 * ¿Contesta el servicio? Le pregunta como mucho una vez cada dos minutos, y una falla la confirma con un segundo intento tras
 * una `pausa`: si fuera enseguida, un tropiezo de un momento pasaría por una caída.
 */
export function crearVigilante(preguntar: () => Promise<number>, pausa = 2000, ahora: () => number = Date.now) {
  let responde = true, supo = -Infinity;
  let enCamino: Promise<void> | null = null;
  const intento = () => preguntar().then((estado) => !caido(estado), () => false);
  const mirar = async () => {
    responde = (await intento()) || (await new Promise((r) => setTimeout(r, pausa)).then(intento));
    supo = ahora();
  };
  return async (): Promise<boolean> => {
    if (!enCamino && ahora() - supo >= RECUERDA) enCamino = mirar().finally(() => { enCamino = null; });
    await enCamino;
    return responde;
  };
}

/** Siempre la misma sala, que no es de nadie. */
const pedirUnaSala = async () =>
  (await fetch("https://meet.jit.si/prueba-de-conexion", { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(4000) })).status;

/** Lo guardado de una sala; si no hay nada o no se entiende, cerrada. */
async function leer(clave: string): Promise<SalaEnVivo> {
  const guardado = await storage.getSiteContent(clave);
  try {
    return guardado?.content ? JSON.parse(guardado.content) : SALA_CERRADA;
  } catch {
    return SALA_CERRADA;
  }
}
/** Si la base falla, su error trae la consulta entera, con el enlace: al registro del servidor solo va lo que dijo la base. */
const guardar = (clave: string, sala: SalaEnVivo, quien: number) =>
  storage.upsertSiteContent(clave, { content: JSON.stringify(sala) }, quien).catch((err) => { throw err?.cause ?? err; });

/** La sala con el enlace que llegó, o sin ninguno (la de la página); null si el enlace no sirve. */
function conEnlace({ enlace: _antes, ...sala }: SalaEnVivo, x: unknown): SalaEnVivo | null {
  if (x == null || x === "") return sala;
  const enlace = enlaceDeReunion(x);
  return enlace ? { ...sala, enlace } : null;
}
/** A quien no puede entrar se le dice que la sala está abierta, pero no por dónde se entra. */
const sinEntrada = ({ enlace: _enlace, ...sala }: SalaEnVivo): SalaEnVivo => ({ ...sala, roomName: "" });

/** Abre una sala. Si no se puede, ya contestó: el enlace no sirve, o alguien la abrió antes y la gente se repartiría entre las dos. */
async function abrir(clave: string, nueva: SalaEnVivo, req: Request, res: Response) {
  if ((await leer(clave)).isLive) return void res.status(409).json({ message: "Esa sala ya está abierta." });
  const sala = conEnlace(nueva, req.body?.enlace);
  if (!sala) return void res.status(400).json({ message: ENLACE_NO_SIRVE });
  await guardar(clave, sala, req.user!.id);
  return sala;
}

/** Cambia por dónde se entra a una sala abierta, sin cerrarla y sin volver a avisarle a nadie. */
async function cambiarEnlace(clave: string, req: Request, res: Response) {
  const abierta = await leer(clave);
  if (!abierta.isLive) return res.status(409).json({ message: "Esa sala ya se cerró." });
  const sala = conEnlace(abierta, req.body?.enlace);
  if (!sala) return res.status(400).json({ message: ENLACE_NO_SIRVE });
  await guardar(clave, sala, req.user!.id);
  res.json(sala);
}

const enDireccion = (texto: string) => texto.replace(/[^a-zA-Z0-9]/g, "-").replace(/-+/g, "-").slice(0, 30).toLowerCase();

/** Las salas de la comunidad: cómo se llama cada una en la dirección y en el aviso, y a dónde lleva el aviso. */
const SALAS: Record<string, { etiqueta: string; aviso: string; pagina: string }> = {
  prayer: { etiqueta: "oracion", aviso: "Oración", pagina: "/oracion" },
  event: { etiqueta: "evento", aviso: "Evento", pagina: "/eventos" },
  live: { etiqueta: "envivo", aviso: "Transmisión", pagina: "/en-vivo" },
};

export function registerSalasDeVideoRoutes(
  app: Express,
  helpers: {
    isTeacherOrAdmin: (req: Request) => boolean;
    canManageCourse: (req: Request, course: { teacherId: number | null }) => boolean;
    canAccessCourseContent: (req: Request, courseId: number) => Promise<boolean>;
  },
) {
  // ---- la clase en vivo de un curso
  const claveDeClase = (courseId: number) => `live_classroom_${courseId}`;
  /** El curso, si quien pide puede abrir y cerrar su clase; si no, ya contestó. */
  async function suCurso(req: Request, res: Response) {
    if (!req.isAuthenticated()) return void res.sendStatus(401);
    const curso = await storage.getCourse(parseInt(String(req.params.courseId)));
    if (!curso) return void res.sendStatus(404);
    if (!helpers.canManageCourse(req, curso)) return void res.sendStatus(403);
    return curso;
  }

  app.get(api.liveClassroom.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const courseId = parseInt(req.params.courseId);
    const sala = await leer(claveDeClase(courseId));
    // como el enlace de cada sesión, es solo para quien está dentro del curso
    res.json(!sala.isLive || (await helpers.canAccessCourseContent(req, courseId)) ? sala : sinEntrada(sala));
  });

  app.post(api.liveClassroom.start.path, async (req, res) => {
    const curso = await suCurso(req, res);
    if (!curso) return;
    const { title } = req.body || {};
    const quien = req.user!;
    const nombre = nombrePublico(quien, "Maestro");
    const roomName = `smartedu-${enDireccion(curso.title || "clase")}-${curso.id}-${Date.now()}`;
    const sala = await abrir(claveDeClase(curso.id), { isLive: true, roomName, startedBy: quien.id, startedByName: nombre, startedAt: new Date().toISOString(), title: title || `Clase en Vivo - ${curso.title}` }, req, res);
    if (!sala) return;
    // para saber quiénes entraron; si falla, la clase se abre igual
    try {
      await storage.createLiveEventSession({ context: "classroom", contextId: String(curso.id), title: sala.title, roomName, startedBy: quien.id });
    } catch (err) { console.error("Error creating live classroom session tracking:", err); }
    const inscritos = (await storage.listEnrollmentsByCourse(curso.id))
      .filter((e) => e.status === "aprobado" || e.status === "completado")
      .map((e) => e.user?.id || e.userId)
      .filter((id) => id !== quien.id);
    for (const userId of inscritos) {
      await storage.createNotification({ userId, type: "clase_en_vivo", title: "Clase en Vivo Iniciada", content: `${nombre} ha iniciado una clase en vivo: ${sala.title}`, link: `/aula/${curso.id}` });
    }
    res.json(sala);
  });

  app.patch(api.liveClassroom.enlace.path, async (req, res) => {
    const curso = await suCurso(req, res);
    if (curso) await cambiarEnlace(claveDeClase(curso.id), req, res);
  });

  app.post(api.liveClassroom.stop.path, async (req, res) => {
    const curso = await suCurso(req, res);
    if (!curso) return;
    try {
      const activa = await storage.getActiveLiveSession("classroom", String(curso.id));
      if (activa) await storage.endLiveEventSession(activa.id);
    } catch (err) { console.error("Error ending live classroom session tracking:", err); }
    await guardar(claveDeClase(curso.id), SALA_CERRADA, req.user!.id);
    res.json(SALA_CERRADA);
  });

  // ---- las salas de la comunidad (Oración, Eventos y «En vivo»)
  const claveDeSala = (context: string, contextId: string) => `live_room_${context}_${contextId}`;
  const responde = crearVigilante(pedirUnaSala);

  // Solo con la cuenta: una visita no puede hacer que el servidor salga a preguntar.
  app.get(api.liveRoom.servicio.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json({ responde: await responde() });
  });

  app.get(api.liveRoom.get.path, async (req, res) => {
    const { context, contextId } = req.params;
    if (!Object.hasOwn(SALAS, context)) return res.sendStatus(400);
    const sala = await leer(claveDeSala(context, contextId));
    res.json(req.isAuthenticated() ? sala : sinEntrada(sala));
  });

  app.post(api.liveRoom.start.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (!helpers.isTeacherOrAdmin(req)) return res.sendStatus(403);
    const { context, contextId } = req.params;
    if (!Object.hasOwn(SALAS, context)) return res.sendStatus(400);
    const { etiqueta, aviso, pagina } = SALAS[context];
    const { title } = req.body || {};
    const quien = req.user!;
    const nombre = nombrePublico(quien, "Admin");
    const roomName = `smartedu-${etiqueta}-${enDireccion(title || etiqueta)}-${contextId}-${Date.now()}`;
    const sala = await abrir(claveDeSala(context, contextId), { isLive: true, roomName, startedBy: quien.id, startedByName: nombre, startedAt: new Date().toISOString(), title: title || "Sala en Vivo" }, req, res);
    if (!sala) return;
    // para saber quiénes entraron; si falla, la sala se abre igual
    try {
      await storage.createLiveEventSession({ context, contextId, title: sala.title, roomName, startedBy: quien.id });
    } catch (err) { console.error("Error creating live session tracking:", err); }
    await storage.createNotificationForAll({ type: "sala_en_vivo", title: `Sala en Vivo - ${aviso}`, content: `${nombre} ha iniciado una sala en vivo: ${sala.title}`, link: pagina });
    res.json(sala);
  });

  app.patch(api.liveRoom.enlace.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (!helpers.isTeacherOrAdmin(req)) return res.sendStatus(403);
    const { context, contextId } = req.params;
    if (!Object.hasOwn(SALAS, context)) return res.sendStatus(400);
    await cambiarEnlace(claveDeSala(context, contextId), req, res);
  });

  app.post(api.liveRoom.stop.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { context, contextId } = req.params;
    if (!Object.hasOwn(SALAS, context)) return res.sendStatus(400);
    const clave = claveDeSala(context, contextId);
    // quien enseña o administra, y también quien la abrió
    if (!helpers.isTeacherOrAdmin(req) && (await leer(clave)).startedBy !== req.user!.id) return res.sendStatus(403);
    try {
      const activa = await storage.getActiveLiveSession(context, contextId);
      if (activa) await storage.endLiveEventSession(activa.id);
    } catch (err) { console.error("Error ending live session tracking:", err); }
    await guardar(clave, SALA_CERRADA, req.user!.id);
    res.json(SALA_CERRADA);
  });

  // Quién entra y quién sale. Si no se pudo anotar, la persona entra igual.
  const anotar = (path: string, apunta: (sesion: number, persona: number) => Promise<unknown>) =>
    app.post(path, async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const { context, contextId } = req.params as { context: string; contextId: string };
      if (!Object.hasOwn(SALAS, context)) return res.sendStatus(400);
      try {
        const activa = await storage.getActiveLiveSession(context, contextId);
        if (activa) await apunta(activa.id, req.user!.id);
      } catch (err) { console.error("Error tracking live room:", err); }
      res.json({ ok: true });
    });
  anotar(api.liveRoom.join.path, (sesion, persona) => storage.trackLiveEventJoin(sesion, persona));
  anotar(api.liveRoom.leave.path, (sesion, persona) => storage.trackLiveEventLeave(sesion, persona));
}
