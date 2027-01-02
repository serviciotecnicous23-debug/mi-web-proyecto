/**
 * Los reportes de la radio (shared/cabina-reportes.ts), solo para la Administración:
 * - PUT/GET/DELETE /api/radio/cabina/programas…   el diario de cada programa, que la Cabina manda mientras transmite o graba.
 * - POST/GET       /api/radio/cabina/hechos        lo que se hace en la radio fuera de un programa.
 * - GET            /api/radio/cabina/oyentes       quién oye (server/radio-escucha.ts).
 * Los mensajes de los oyentes se borran a los 30 días: de cada programa queda quién escribió y de qué, nunca el texto.
 */
import type { Express, NextFunction, Request, Response } from "express";
import {
  ANTES_DE_EMPEZAR, DESPUES_DE_ACABAR, SIN_NOTICIAS, TOPES, CLAVE_PROGRAMA, aLas, cifrasDeMensajes, congelarMensajes, diaEnPalabras, duracionCorta, finDe, fraseDeHecho, hechasRecibidas, horaDe, nombreDeAparato,
  programaRecibido, programasDelDia, resumenDe, totalesDe, ultimoDato, type HechaGuardada, type ListaDeProgramas, type MensajeGuardado, type MensajeVivo, type Oyente, type Programa, type ProgramaDeLista, type ReporteDePrograma, type Resumen,
  type ResumenDeOyentes,
} from "@shared/cabina-reportes";
import { NOMBRE_DE_TIPO, type TipoDeMensaje } from "@shared/cabina-mensajes";
import { masDias } from "@shared/admin-resumen";
import { nombrePublico } from "@shared/alias";
import { cuantosDias, leerFechas, type Fechas } from "@shared/informe";
import { personasQueOyeron, type RatoGuardado } from "@shared/cabina-escuchas";
import { SIGUE_OYENDO, type AparatoDeEscucha } from "@shared/radio-escucha";
import { diaDeLaSede } from "@shared/visitas";
import { esDeLaCabina } from "./cabina-en-vivo";
import { pool } from "./db";
import { crearExcel, TIPO_EXCEL, type HojaExcel } from "./excel";
import { enMs } from "./visitas";

export const CABINA_REPORTES_SQL = `
CREATE TABLE IF NOT EXISTS "radio_programas" (
  "clave" text PRIMARY KEY,
  "user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "quien" text NOT NULL DEFAULT '',
  "tipo" text NOT NULL,
  "empezo_at" timestamp NOT NULL,
  "termino_at" timestamp,
  "fin_at" timestamp NOT NULL,
  "ultima_at" timestamp NOT NULL,
  "datos" jsonb NOT NULL,
  "resumen" jsonb NOT NULL,
  "cifras" jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS "radio_programas_empezo" ON "radio_programas" ("empezo_at");
CREATE TABLE IF NOT EXISTS "radio_hechos" (
  "clave" text PRIMARY KEY,
  "user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "quien" text NOT NULL DEFAULT '',
  "cuando_at" timestamp NOT NULL,
  "que" text NOT NULL,
  "texto" text NOT NULL,
  "datos" jsonb
);
CREATE INDEX IF NOT EXISTS "radio_hechos_cuando" ON "radio_hechos" ("cuando_at");
`;

const momento = (p: string) => `to_timestamp(${p}::float8 / 1000)::timestamp`;
const COLUMNAS = `clave, user_id AS "userId", quien, tipo, ${enMs("empezo_at")} AS empezo, ${enMs("termino_at")} AS termino, ${enMs("fin_at")} AS fin, ${enMs("ultima_at")} AS ultima, resumen, cifras`;
type Cifras = { mensajes?: MensajeGuardado[]; oyeron?: { personas: number; paises: { nombre: string; n: number }[] } };
type FilaDePrograma = { clave: string; userId: number | null; quien: string; tipo: "vivo" | "grabado"; empezo: number; termino: number | null; fin: number; ultima: number; resumen: Resumen & { titulo: string; habla: string; grabacion: Programa["grabacion"] }; cifras: Cifras; datos?: Programa };

const filaDe = (r: any): FilaDePrograma => ({ ...r, empezo: Math.round(Number(r.empezo)), termino: r.termino == null ? null : Math.round(Number(r.termino)), fin: Math.round(Number(r.fin)), ultima: Math.round(Number(r.ultima)), cifras: r.cifras ?? {} });
const estaEnMarcha = (f: Pick<FilaDePrograma, "termino" | "ultima">, ahora: number) => f.termino === null && ahora - f.ultima < SIN_NOTICIAS;
const yo = (req: Request) => req.user as unknown as { id: number; displayName?: string | null; username?: string };

/** La medianoche con la que empieza ese día en la sede (Texas). */
export function inicioDelDia(dia: string): number {
  const t = Date.parse(`${dia}T06:00:00Z`);
  return diaDeLaSede(new Date(t - 1)) === dia ? t - 3600_000 : t;
}

// ---------------------------------------------------------------- los mensajes y los oyentes de cada programa

async function mensajesEntre(de: number, a: number): Promise<MensajeVivo[]> {
  const { rows } = await pool.query(
    `SELECT m.id, m.conversacion_id AS c, c.nombre, c.lugar, m.tipo, m.texto, m.lectura, ${enMs("m.creado_at")} AS cuando,
       (m.atendido_at IS NOT NULL OR EXISTS (SELECT 1 FROM radio_mensajes r WHERE r.conversacion_id = m.conversacion_id AND r.del_equipo AND r.id > m.id)) AS contestado
     FROM radio_mensajes m JOIN radio_conversaciones c ON c.id = m.conversacion_id
     WHERE NOT m.del_equipo AND m.creado_at >= ${momento("$1")} AND m.creado_at <= ${momento("$2")} ORDER BY m.id LIMIT 5000`,
    [de, a],
  );
  return rows.map((m: any) => ({ ...m, id: Number(m.id), c: Number(m.c), cuando: Math.round(Number(m.cuando)), contestado: !!m.contestado }));
}

async function ratosEntre(de: number, a: number): Promise<RatoGuardado[]> {
  const { rows } = await pool.query(
    `SELECT e.huella, e.user_id, u.display_name, u.username, c.nombre, c.lugar, e.zona, e.tipo, e.sistema, ${enMs("e.empezo_at")} AS empezo, ${enMs("e.ultima_at")} AS ultima, e.segundos, e.fin
     FROM radio_escuchas e LEFT JOIN users u ON u.id = e.user_id LEFT JOIN radio_conversaciones c ON c.huella = e.conversacion
     WHERE e.empezo_at <= ${momento("$2")} AND e.ultima_at >= ${momento("$1")} ORDER BY e.empezo_at DESC LIMIT 20000`,
    [de, a],
  );
  return rows.map((r: any) => ({
    huella: String(r.huella),
    userId: r.user_id ? Number(r.user_id) : null,
    cuenta: r.user_id ? nombrePublico({ id: r.user_id, displayName: r.display_name, username: r.username }) : "",
    nombre: r.nombre ?? "",
    lugar: r.lugar ?? "",
    zona: r.zona ?? "",
    tipo: r.tipo as AparatoDeEscucha,
    sistema: r.sistema ?? "",
    empezo: Math.round(Number(r.empezo)),
    ultima: Math.round(Number(r.ultima)),
    segundos: Number(r.segundos),
    fin: !!r.fin,
  }));
}

const cuantosPor = (l: readonly string[]) => {
  const m = new Map<string, number>();
  for (const x of l) if (x) m.set(x, (m.get(x) ?? 0) + 1);
  return [...m].map(([nombre, n]) => ({ nombre, n })).sort((a, b) => b.n - a.n);
};

/** Pasado esto, los ratos ya se están borrando: vale lo que quedó guardado. */
const AUN_HAY_RATOS = 115 * 86_400_000;

/**
 * Pone al día lo que de cada programa se guarda aparte (quién escribió y cuántos oyeron) y devuelve lo que hay ahora en la
 * bandeja y quién oyó cada uno.
 */
async function alDia(filas: FilaDePrograma[], ahora: number) {
  const vacio = { vivos: [] as MensajeVivo[], oyentes: new Map<string, Oyente[]>() };
  const recientes = filas.filter((f) => ahora - f.fin < AUN_HAY_RATOS);
  if (!recientes.length) return vacio;
  const de = Math.min(...recientes.map((f) => f.empezo)) - ANTES_DE_EMPEZAR;
  const a = Math.max(...recientes.map((f) => (estaEnMarcha(f, ahora) ? ahora : f.fin))) + DESPUES_DE_ACABAR;
  const vivos = await mensajesEntre(de, a);
  const ratos = await ratosEntre(de, a);
  const oyentes = new Map<string, Oyente[]>();
  for (const f of recientes) {
    const fin = estaEnMarcha(f, ahora) ? ahora : f.fin;
    const suyos = f.tipo === "vivo" ? personasQueOyeron(ratos, f.empezo, fin, ahora) : [];
    oyentes.set(f.clave, suyos);
    const cifras: Cifras = {
      mensajes: congelarMensajes(f.cifras.mensajes ?? [], vivos, f.empezo, fin, ahora),
      oyeron: suyos.length >= (f.cifras.oyeron?.personas ?? 0) ? { personas: suyos.length, paises: cuantosPor(suyos.map((p) => p.pais)) } : f.cifras.oyeron,
    };
    if (JSON.stringify(cifras) !== JSON.stringify(f.cifras)) {
      f.cifras = cifras;
      await pool.query(`UPDATE radio_programas SET cifras = $2::jsonb WHERE clave = $1`, [f.clave, JSON.stringify(cifras)]);
    }
  }
  return { vivos, oyentes };
}

const paraContar = (f: FilaDePrograma) => ({ ...f.resumen, mensajes: cifrasDeMensajes(f.cifras.mensajes ?? []) });

const enLaLista = (f: FilaDePrograma, cuenta: number, ahora: number): ProgramaDeLista => ({
  clave: f.clave,
  tipo: f.tipo,
  titulo: f.resumen.titulo,
  habla: f.resumen.habla,
  quien: f.quien,
  mio: f.userId === cuenta,
  empezo: f.empezo,
  fin: f.fin,
  ahora: estaEnMarcha(f, ahora),
  quedoSinCerrar: f.termino === null && !estaEnMarcha(f, ahora),
  grabacion: f.resumen.grabacion,
  resumen: paraContar(f),
  oyeron: f.cifras.oyeron?.personas ?? 0,
});

/** El oyente borró su conversación: de los reportes se quita su nombre (queda que llegó un mensaje). */
export async function olvidarEnReportes(conversaciones: number[]) {
  if (!conversaciones.length) return;
  const { rows } = await pool.query(
    `SELECT clave, cifras FROM radio_programas WHERE EXISTS (SELECT 1 FROM jsonb_array_elements(cifras->'mensajes') m WHERE (m->>'c')::int = ANY($1::int[]))`,
    [conversaciones],
  );
  for (const { clave, cifras } of rows as { clave: string; cifras: Cifras }[]) {
    const mensajes = (cifras.mensajes ?? []).map((m) => (conversaciones.includes(m.c) ? { ...m, nombre: "", lugar: "" } : m));
    await pool.query(`UPDATE radio_programas SET cifras = $2::jsonb WHERE clave = $1`, [clave, JSON.stringify({ ...cifras, mensajes })]);
  }
}

// ---------------------------------------------------------------- guardar un programa

export async function guardarPrograma(p: Programa, cuenta: { id: number; displayName?: string | null; username?: string }, ahora = Date.now()) {
  const { rows: [antes] } = await pool.query(`SELECT ${enMs("termino_at")} AS termino, datos FROM radio_programas WHERE clave = $1`, [p.clave]);
  // un aviso viejo que llega tarde no deshace lo que ya se sabe
  if (antes && p.termino === null) {
    if (antes.termino != null) return;
    if (ultimoDato(p) < ultimoDato(antes.datos as Programa)) {
      await pool.query(`UPDATE radio_programas SET ultima_at = ${momento("$2")} WHERE clave = $1`, [p.clave, ahora]);
      return;
    }
  }
  const resumen = { ...resumenDe(p), titulo: p.titulo, habla: p.habla, grabacion: p.grabacion };
  const fin = finDe(p);
  await pool.query(
    `INSERT INTO radio_programas (clave, user_id, quien, tipo, empezo_at, termino_at, fin_at, ultima_at, datos, resumen)
     VALUES ($1, $2, $3, $4, ${momento("$5")}, ${momento("$6")}, ${momento("$7")}, ${momento("$8")}, $9::jsonb, $10::jsonb)
     ON CONFLICT (clave) DO UPDATE SET tipo = EXCLUDED.tipo, empezo_at = EXCLUDED.empezo_at, termino_at = EXCLUDED.termino_at, fin_at = EXCLUDED.fin_at,
       ultima_at = EXCLUDED.ultima_at, datos = EXCLUDED.datos, resumen = EXCLUDED.resumen`,
    [p.clave, cuenta.id, nombrePublico(cuenta, "Alguien del equipo"), p.tipo, p.empezo, p.termino, fin, ahora, JSON.stringify(p), JSON.stringify(resumen)],
  );
  if (p.termino !== null) {
    const { rows } = await pool.query(`SELECT ${COLUMNAS} FROM radio_programas WHERE clave = $1`, [p.clave]);
    await alDia(rows.map(filaDe), ahora);
  }
}

// ---------------------------------------------------------------- leer

async function programasEntre({ desde, hasta }: Fechas): Promise<FilaDePrograma[]> {
  const { rows } = await pool.query(
    `SELECT ${COLUMNAS} FROM radio_programas WHERE empezo_at >= ${momento("$1")} AND empezo_at < ${momento("$2")} ORDER BY empezo_at DESC LIMIT 1000`,
    [inicioDelDia(desde), inicioDelDia(masDias(hasta, 1))],
  );
  return programasDelDia(rows.map(filaDe), desde, hasta);
}

export async function listaDeProgramas(f: Fechas, cuenta: number, ahora = Date.now()): Promise<ListaDeProgramas> {
  const { rows: [p] } = await pool.query(`SELECT ${enMs("min(empezo_at)")} AS primero FROM radio_programas`);
  const primero = p?.primero != null ? diaDeLaSede(new Date(Number(p.primero))) : null;
  const filas = await programasEntre(f);
  await alDia(filas, ahora);
  // con las fechas de antes solo se compara si entonces ya había reportes
  const n = cuantosDias(f);
  const antes: Fechas = { desde: masDias(f.desde, -n), hasta: masDias(f.desde, -1) };
  const deAntes = primero && primero <= antes.hasta && n <= 92 ? await programasEntre(antes) : null;
  return {
    desde: f.desde,
    hasta: f.hasta,
    hoy: diaDeLaSede(new Date(ahora)),
    programas: filas.map((x) => enLaLista(x, cuenta, ahora)),
    antes: deAntes && totalesDe(deAntes.map((x) => ({ tipo: x.tipo, resumen: paraContar(x) }))),
    primero,
  };
}

export async function reporteDePrograma(clave: string, cuenta: number, ahora = Date.now()): Promise<ReporteDePrograma | null> {
  const { rows: [r] } = await pool.query(`SELECT ${COLUMNAS}, datos FROM radio_programas WHERE clave = $1`, [clave]);
  if (!r) return null;
  const f = filaDe(r);
  const { vivos, oyentes } = await alDia([f], ahora);
  const textos = new Map(vivos.map((m) => [m.id, m]));
  const { rows: [a] } = await pool.query(`SELECT ${COLUMNAS} FROM radio_programas WHERE tipo = $1 AND empezo_at < ${momento("$2")} ORDER BY empezo_at DESC LIMIT 1`, [f.tipo, f.empezo]);
  const anterior = a ? filaDe(a) : null;
  const programa = f.datos!;
  return {
    programa,
    quien: f.quien,
    mio: f.userId === cuenta,
    ahora: estaEnMarcha(f, ahora),
    quedoSinCerrar: f.termino === null && !estaEnMarcha(f, ahora),
    fin: f.fin,
    resumen: { ...resumenDe(programa), mensajes: cifrasDeMensajes(f.cifras.mensajes ?? []) },
    mensajes: (f.cifras.mensajes ?? []).map(({ id, c: _c, ...m }) => ({ ...m, texto: textos.get(id)?.texto ?? null, lectura: textos.get(id)?.lectura ?? null })),
    oyentes: oyentes.get(clave) ?? [],
    oyeron: f.cifras.oyeron ?? { personas: 0, paises: [] },
    anterior: anterior && { clave: anterior.clave, titulo: anterior.resumen.titulo, empezo: anterior.empezo, resumen: paraContar(anterior) },
  };
}

export async function resumenDeOyentes(f: Fechas, ahora = Date.now()): Promise<ResumenDeOyentes> {
  const de = inicioDelDia(f.desde), a = Math.min(ahora, inicioDelDia(masDias(f.hasta, 1)));
  const ratos = await ratosEntre(de, a);
  const personas = personasQueOyeron(ratos, de, a, ahora);
  const horas = Array.from({ length: 24 }, () => 0);
  const horaDeTexas = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" });
  for (const r of ratos) {
    let t = Math.max(de, r.empezo);
    const fin = Math.min(a, r.empezo + r.segundos * 1000);
    // (las horas de Texas empiezan en punto, como las de todo el mundo por aquí)
    for (let i = 0; t < fin && i < 200; i++) {
      const corte = Math.min(fin, (Math.floor(t / 3600_000) + 1) * 3600_000);
      horas[Number(horaDeTexas.format(t))] += (corte - t) / 1000;
      t = corte;
    }
  }
  const ahoraMismo = await ratosEntre(ahora - SIGUE_OYENDO, ahora);
  const { rows: [p] } = await pool.query(`SELECT ${enMs("min(empezo_at)")} AS primero FROM radio_escuchas`);
  return {
    desde: f.desde,
    hasta: f.hasta,
    personas: personas.slice(0, 500),
    paises: cuantosPor(personas.map((x) => x.pais || "No se sabe")),
    aparatos: cuantosPor(personas.map((x) => nombreDeAparato(x.tipo, x.sistema))),
    horas: horas.map((s) => Math.round(s)),
    segundos: personas.reduce((n, x) => n + x.s, 0),
    ahora: personasQueOyeron(ahoraMismo.filter((r) => !r.fin && ahora - r.ultima < SIGUE_OYENDO), ahora - SIGUE_OYENDO, ahora, ahora),
    primero: p?.primero != null ? diaDeLaSede(new Date(Number(p.primero))) : null,
  };
}

// ---------------------------------------------------------------- el libro de Excel de un programa

export function libroDePrograma(r: ReporteDePrograma): Buffer {
  const p = r.programa, s = r.resumen, min = (x: number) => Math.round(x / 6) / 10;
  const hora = (ms: number) => horaDe(p.empezo + ms);
  const resumen: [string, string | number][] = [
    ["Programa", p.titulo || "Sin título"],
    ["Habla", p.habla],
    ["Fue", p.tipo === "vivo" ? "En vivo" : "Grabado"],
    ["Día", diaEnPalabras(p.empezo, { weekday: "long", day: "numeric", month: "long", year: "numeric" })],
    ["Empezó", horaDe(p.empezo)],
    ["Terminó", horaDe(r.fin)],
    ["Duró (minutos)", min(s.dura)],
    ["Voz (minutos)", min(s.voz)],
    ["Música (minutos)", min(s.musica)],
    ["Invitados (minutos)", min(s.invitadosHablan)],
    ["Más oyentes a la vez", s.oyentes.max],
    ["Personas que oyeron", Math.max(r.oyeron.personas, r.oyentes.length)],
    ["Mensajes", r.mensajes.length],
    ["Cortes de conexión", s.cortes.length],
  ];
  const hojas: HojaExcel[] = [
    { nombre: "Resumen", columnas: [{ titulo: "Dato", ancho: 24 }, { titulo: "Cuánto", ancho: 40 }], filas: resumen },
    {
      nombre: "Quién se conectó",
      columnas: [{ titulo: "Nombre", ancho: 30 }, { titulo: "País", ancho: 30 }, { titulo: "Aparato", ancho: 22 }, { titulo: "Desde", ancho: 12 }, { titulo: "Hasta", ancho: 12 }, { titulo: "Minutos", ancho: 10, tipo: "numero" }],
      filas: r.oyentes.map((o) => [o.quien, o.pais, nombreDeAparato(o.tipo, o.sistema), horaDe(o.de), horaDe(o.hasta), min(o.s)]),
    },
    {
      nombre: "Mensajes",
      columnas: [{ titulo: "Hora", ancho: 12 }, { titulo: "Nombre", ancho: 24 }, { titulo: "Lugar", ancho: 20 }, { titulo: "Qué", ancho: 14 }, { titulo: "Contestado", ancho: 12 }, { titulo: "Mensaje", ancho: 60 }],
      filas: r.mensajes.map((m) => [hora(m.ms), m.nombre, m.lugar, NOMBRE_DE_TIPO[m.tipo as TipoDeMensaje] ?? m.tipo, m.contestado ? "Sí" : "No", m.texto ?? "Ya se borró (se guarda 30 días)"]),
    },
    {
      nombre: "Música y sonidos",
      columnas: [{ titulo: "Qué", ancho: 40 }, { titulo: "Autor o clase", ancho: 28 }, { titulo: "Veces", ancho: 8, tipo: "numero" }, { titulo: "Sonó", ancho: 14 }],
      filas: [
        ...s.canciones.map((c) => [c.t, c.a || "Canción", c.veces, duracionCorta(c.s)]),
        ...s.fondos.map((c) => [c.t, "Música de fondo", c.veces, duracionCorta(c.s)]),
        ...s.separadores.map((c) => [c.t, "Separador", c.veces, ""]),
        ...s.sonidos.map((c) => [c.t, "Sonido", c.veces, ""]),
      ],
    },
    {
      nombre: "Minuto a minuto",
      columnas: [{ titulo: "Hora", ancho: 12 }, { titulo: "Qué pasó", ancho: 70 }],
      filas: p.hechos.flatMap((h) => {
        const f = fraseDeHecho(h, p.tipo);
        return f ? [[hora(h[0]), f.texto]] : [];
      }),
    },
    { nombre: "Oyentes a la vez", columnas: [{ titulo: "Hora", ancho: 12 }, { titulo: "Oyentes", ancho: 10, tipo: "numero" }], filas: p.oyentes.map(([ms, n]) => [hora(ms), n]) },
  ];
  return crearExcel(hojas);
}
export const nombreDelLibro = (p: Pick<Programa, "empezo">) => `programa-${diaDeLaSede(new Date(p.empezo))}-${aLas(p.empezo).replace(/\D+/g, "-").replace(/^-|-$/g, "")}.xlsx`;

// ---------------------------------------------------------------- las rutas

export function registrarReportesDeCabina(app: Express) {
  const base = "/api/radio/cabina";
  const ruta = (que: string, hacer: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response, _next: NextFunction) => {
    if (!esDeLaCabina(req)) return res.sendStatus(req.isAuthenticated() ? 403 : 401);
    try {
      res.setHeader("Cache-Control", "no-store");
      await hacer(req, res);
    } catch (err) {
      console.error(`[reportes] ${que}:`, err);
      if (!res.headersSent) res.status(500).json({ message: "No se pudo. Prueba otra vez en un momento." });
    }
  };
  const fechas = (req: Request) => leerFechas(req.query.desde, req.query.hasta, diaDeLaSede());
  const noEsta = (res: Response) => res.status(404).json({ message: "Ese reporte ya no está." });
  const claveDe = (req: Request) => (CLAVE_PROGRAMA.test(String(req.params.clave)) ? String(req.params.clave) : "");

  app.put(`${base}/programas/:clave`, ruta("guardar un programa", async (req, res) => {
    if (Number(req.get("content-length") ?? 0) > TOPES.cuerpo) return res.status(413).json({ message: "Ese diario es demasiado grande." });
    const p = programaRecibido(req.body, String(req.params.clave));
    if (typeof p === "string") return res.status(400).json({ message: p });
    await guardarPrograma(p, yo(req));
    res.json({ ok: true });
  }));

  app.get(`${base}/programas`, ruta("leer los programas", async (req, res) => {
    const f = fechas(req);
    if (!f) return res.status(400).json({ message: "Escoge las fechas." });
    res.json(await listaDeProgramas(f, yo(req).id));
  }));

  app.get(`${base}/programas/:clave`, ruta("leer un programa", async (req, res) => {
    const r = claveDe(req) ? await reporteDePrograma(claveDe(req), yo(req).id) : null;
    if (!r) return noEsta(res);
    res.json(r);
  }));

  app.get(`${base}/programas/:clave/excel`, ruta("hacer el libro", async (req, res) => {
    const r = claveDe(req) ? await reporteDePrograma(claveDe(req), yo(req).id) : null;
    if (!r) return noEsta(res);
    res.setHeader("Content-Type", TIPO_EXCEL);
    res.setHeader("Content-Disposition", `attachment; filename="${nombreDelLibro(r.programa)}"`);
    res.send(libroDePrograma(r));
  }));

  app.delete(`${base}/programas/:clave`, ruta("borrar un reporte", async (req, res) => {
    await pool.query(`DELETE FROM radio_programas WHERE clave = $1`, [claveDe(req)]);
    res.status(204).end();
  }));

  app.post(`${base}/hechos`, ruta("anotar lo que se hizo", async (req, res) => {
    const cuenta = yo(req), quien = nombrePublico(cuenta, "Alguien del equipo");
    for (const h of hechasRecibidas(req.body)) {
      await pool.query(
        `INSERT INTO radio_hechos (clave, user_id, quien, cuando_at, que, texto, datos) VALUES ($1, $2, $3, ${momento("$4")}, $5, $6, $7::jsonb) ON CONFLICT (clave) DO NOTHING`,
        [h.clave, cuenta.id, quien, h.cuando, h.que, h.texto, h.datos ? JSON.stringify(h.datos) : null],
      );
    }
    res.json({ ok: true });
  }));

  app.get(`${base}/hechos`, ruta("leer lo que se hizo", async (req, res) => {
    const f = fechas(req);
    if (!f) return res.status(400).json({ message: "Escoge las fechas." });
    const { rows } = await pool.query(
      `SELECT clave, quien, ${enMs("cuando_at")} AS cuando, que, texto, datos FROM radio_hechos WHERE cuando_at >= ${momento("$1")} AND cuando_at < ${momento("$2")} ORDER BY cuando_at DESC LIMIT 1000`,
      [inicioDelDia(f.desde), inicioDelDia(masDias(f.hasta, 1))],
    );
    res.json({ hechos: rows.map((h: any): HechaGuardada => ({ clave: h.clave, quien: h.quien, cuando: Math.round(Number(h.cuando)), que: h.que, texto: h.texto, ...(h.datos ? { datos: h.datos } : {}) })) });
  }));

  app.get(`${base}/oyentes`, ruta("leer los oyentes", async (req, res) => {
    const f = fechas(req);
    if (!f) return res.status(400).json({ message: "Escoge las fechas." });
    res.json(await resumenDeOyentes(f));
  }));
}
