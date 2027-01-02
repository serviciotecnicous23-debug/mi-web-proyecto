/**
 * Los correos listos de la Administración (24-dic-2026, pedido de Luis; docs/correos-listos.md): a cada persona con
 * cuenta, el correo que la ayuda a dar su próximo paso —confirmar su correo, inscribirse en la academia, elegir su
 * materia, empezar, volver—, con un solo botón. Los textos y las reglas están en shared/correos.ts.
 *
 * - Solo la Administración ve la lista y envía. Lo que puede llevar un enlace es una lista cerrada de páginas de la web.
 * - Los enlaces personales (confirmar el correo, crear otra contraseña) solo viajan dentro del correo de esa persona:
 *   nunca vuelven al panel ni van por WhatsApp.
 * - Cada envío queda anotado, con cómo terminó y con lo que la persona hizo después. Desde el 1-ene-2027 también los que la
 *   web manda sola (`correos_solos`), para que la ficha de cada persona los tenga todos (`fichaDeCorreos`).
 * - Los recordatorios respetan a quien pidió no recibirlos (`correos_baja`); los correos de su cuenta le llegan siempre.
 * - Nada corre de fondo: un correo sale cuando la Administración toca el botón, aprueba una cuenta o alguien confirma el
 *   suyo.
 */
import type { Express, Request, Response } from "express";
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "crypto";
import { pool } from "./db";
import { storage } from "./storage";
import { estadoDeLaApp, pruebaAbierta } from "./app-movil";
import { APP_URL, alMandarSolo, correosDeHoy, enviarCorreo, isEmailConfigured, type CorreoSolo } from "./email";
import { PATRON_CUENTA_ELIMINADA } from "./sesiones";
import { inicioCon } from "@shared/academia-inicio";
import { materiaPorId, todasLasMaterias } from "@shared/academia";
import { administraWeb } from "@shared/roles";
import { esc, htmlDeCorreo, textoDeCorreo } from "@shared/correo-html";
import {
  CORREOS_SOLOS, LIMITES_CORREO, MINUTOS_EN_COLA, PLANTILLAS_CORREO,
  armarCorreo, destinoFinal, destinoValido, etapaDe, llavesDesconocidas, maximoDe, motivoDelFallo, parrafosDe, plantillaDe, repartir, resultadoDe, rutaSiguiente, yaLoRecibio,
  type CambiosCorreo, type CorreoArmado, type CorreoDeFicha, type CorreoEnviado, type CorreosVista, type DestinoId, type EstadoCorreo, type FichaDeCorreos, type PersonaCorreo, type Plantilla, type PlantillaId,
  type QuedaFuera, type RespuestaEnvio, type TextoDeCorreo, type TipoSolo,
} from "@shared/correos";

/** Lo enviado y quién no quiere recordatorios (aditivas; se borran con la cuenta: server/account-deletion.ts). */
export const CORREOS_SQL = `
CREATE TABLE IF NOT EXISTS "correos_enviados" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "lote" text NOT NULL,
  "plantilla" text NOT NULL,
  "asunto" text NOT NULL,
  "asunto_propio" text,
  "texto_propio" text,
  "destino" text NOT NULL,
  "estado" text NOT NULL DEFAULT 'en-cola',
  "error" text,
  "autor_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "enviado_at" timestamp
);
-- lo que decía, tal como salió y sin enlaces (1-ene-2027)
ALTER TABLE "correos_enviados" ADD COLUMN IF NOT EXISTS "contenido" jsonb;
CREATE INDEX IF NOT EXISTS "correos_enviados_persona" ON "correos_enviados" ("user_id", "created_at");
CREATE INDEX IF NOT EXISTS "correos_enviados_fecha" ON "correos_enviados" ("created_at");
-- los que la web manda sola: cuál fue, cuándo y si salió (ni lo que decía un mensaje privado ni de quién era)
CREATE TABLE IF NOT EXISTS "correos_solos" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "tipo" text NOT NULL,
  "detalle" text,
  "error" text,
  "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "correos_solos_persona" ON "correos_solos" ("user_id", "created_at");
CREATE TABLE IF NOT EXISTS "correos_baja" (
  "user_id" integer PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
  "created_at" timestamp NOT NULL DEFAULT now()
);
`;

/** La Administración de la web: los mismos que aprueban cuentas. */
const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);
const limpio = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "");
/** Una fecha de la base, en ISO y sin depender de la zona del equipo (se pide como segundos). */
const isoDe = (segundos: unknown) => new Date(Number(segundos) * 1000).toISOString();
const SEGUNDOS = (columna: string) => `EXTRACT(EPOCH FROM (${columna} AT TIME ZONE current_setting('TimeZone')))::float8`;

// ---------------------------------------------------------------- las personas

/** El buzón de una cuenta: dos cuentas con el mismo correo lo comparten. Sin correo, es solo suyo. */
const BUZON = (u: string) => `COALESCE(NULLIF(lower(trim(${u}.email)), ''), ${u}.id::text)`;
/** Las invitaciones que van una vez por buzón (claves nuestras, sin nada escrito por nadie). */
const UNA_POR_BUZON = PLANTILLAS_CORREO.filter((t) => t.unoPorCorreo).map((t) => `'${t.id}'`).join(", ");

/**
 * Las cuentas activas, cada una con la parte del camino en la que va. Sin `ids`, todas. De las lecciones solo se leen las
 * de las materias en curso: es lo que hace falta para saber cuál le toca.
 */
export async function personasCon(ids?: readonly number[]): Promise<PersonaCorreo[]> {
  const params = ids ? [ids] : [];
  const de = (columna: string) => (ids ? `${columna} = ANY($1::int[])` : "true");
  const [estadoApp, abierta, cuentas, materias, lecciones, enviados] = await Promise.all([
    estadoDeLaApp(),
    pruebaAbierta(),
    pool.query(
      `SELECT u.id, u.username, u.display_name, u.email, u.phone, u.country, u.avatar_url, u.role, u.email_verified, u.pendiente_revision,
              ${SEGUNDOS("u.created_at")} AS desde, a.matricula, a.estatus, EXTRACT(EPOCH FROM now() - a.ultima_at)::float8 / 86400 AS dias,
              i.user_id IS NOT NULL AS ficha, b.user_id IS NOT NULL AS baja,
              ${BUZON("u")} IN (SELECT ${BUZON("x")} FROM correos_baja y JOIN users x ON x.id = y.user_id) AS baja_del_buzon, COALESCE(t.n, 0) AS errores, COALESCE(l.n, 0) AS lecciones,
              pr.user_id IS NOT NULL AS prueba, pr.correo AS correo_prueba, pr.agregado_at IS NOT NULL AS agregada, us.user_id IS NOT NULL AS usa_app
         FROM users u
         LEFT JOIN academia_alumnos a ON a.user_id = u.id
         LEFT JOIN academia_inscripciones i ON i.user_id = u.id
         LEFT JOIN correos_baja b ON b.user_id = u.id
         LEFT JOIN app_probadores pr ON pr.user_id = u.id
         LEFT JOIN app_usos us ON us.user_id = u.id
         LEFT JOIN (SELECT user_id, COUNT(*)::int AS n FROM academia_tutor_errores WHERE cerrado_at IS NULL GROUP BY user_id) t ON t.user_id = u.id
         LEFT JOIN (SELECT user_id, COUNT(*)::int AS n FROM academia_lecciones WHERE completada_at IS NOT NULL GROUP BY user_id) l ON l.user_id = u.id
        WHERE u.is_active AND u.username !~ '${PATRON_CUENTA_ELIMINADA}' AND ${de("u.id")}
        ORDER BY u.created_at DESC, u.id DESC`,
      params,
    ),
    pool.query(`SELECT user_id, materia_id, estado, inicio_at FROM academia_materias WHERE ${de("user_id")}`, params),
    pool.query(
      `SELECT DISTINCT l.user_id, l.leccion_id, l.vista_at, l.completada_at
         FROM academia_lecciones l JOIN academia_materias m ON m.user_id = l.user_id AND m.estado = 'en-curso' AND l.leccion_id LIKE m.materia_id || '-%'
        WHERE ${de("l.user_id")}`,
      params,
    ),
    // una invitación que llegó a otra cuenta del mismo buzón cuenta como recibida («Ya puedes instalar», si es para el mismo correo de Google)
    pool.query(
      `SELECT u.id AS user_id, c.plantilla, ${SEGUNDOS("MAX(c.created_at)")} AS cuando
         FROM correos_enviados c
         JOIN users d ON d.id = c.user_id
         JOIN users u ON ${BUZON("u")} = ${BUZON("d")}
         LEFT JOIN app_probadores pd ON pd.user_id = d.id
         LEFT JOIN app_probadores pu ON pu.user_id = u.id
        WHERE (c.estado = 'enviado' OR (c.estado = 'en-cola' AND c.created_at > now() - interval '${MINUTOS_EN_COLA} minutes')) AND ${de("u.id")}
          AND (u.id = d.id OR (c.plantilla IN (${UNA_POR_BUZON}) AND (c.plantilla <> 'app-instalar' OR pu.correo = pd.correo)))
        GROUP BY u.id, c.plantilla`,
      params,
    ),
  ]);
  const juntar = <T extends { user_id: unknown }>(filas: T[]) => {
    const m = new Map<number, T[]>();
    for (const f of filas) {
      const id = Number(f.user_id);
      const lista = m.get(id);
      if (lista) lista.push(f);
      else m.set(id, [f]);
    }
    return m;
  };
  const susMaterias = juntar(materias.rows as any[]);
  const susLecciones = juntar(lecciones.rows as any[]);
  const susCorreos = juntar(enviados.rows as any[]);
  return cuentas.rows.map((r: any): PersonaCorreo => {
    const id = Number(r.id);
    const inicio = inicioCon({ matricula: r.matricula ?? null, ficha: !!r.ficha, materias: susMaterias.get(id) ?? [], vistas: susLecciones.get(id) ?? [] });
    const dias = r.dias == null ? null : Math.max(0, Math.floor(Number(r.dias)));
    return {
      id,
      nombre: String(r.display_name ?? "").trim() || String(r.username),
      usuario: String(r.username),
      correo: String(r.email ?? "").trim() || null,
      telefono: r.phone ?? null,
      pais: r.country ?? null,
      avatar: r.avatar_url ?? null,
      verificada: !!r.email_verified,
      aprobada: !r.pendiente_revision,
      administra: administraWeb(r.role),
      desde: isoDe(r.desde ?? 0),
      etapa: etapaDe({ inicio, estatus: r.estatus ?? null, dias }),
      materia: inicio.materia ?? null,
      leccion: inicio.leccion ?? null,
      lecciones: Number(r.lecciones),
      aprobadas: (susMaterias.get(id) ?? []).filter((m: any) => m.estado === "aprobada").length,
      dias,
      errores: Number(r.errores),
      recordatorios: !r.baja,
      invitaciones: !r.baja_del_buzon,
      recibidos: Object.fromEntries((susCorreos.get(id) ?? []).map((x: any) => [x.plantilla, isoDe(x.cuando)])),
      app: { estado: estadoApp, abierta, prueba: r.agregada ? "agregada" : r.prueba ? "anotada" : "no", usa: !!r.usa_app, gmail: r.correo_prueba || String(r.email ?? "").trim().toLowerCase() || null },
    };
  });
}

/** Adónde sigue una persona (la página que confirma el correo la lleva allí): su inscripción, su salón o su lección. */
export async function proximoPaso(userId: number): Promise<{ ruta: string; inscrita: boolean }> {
  const [persona] = await personasCon([userId]).catch(() => []);
  return persona ? { ruta: rutaSiguiente(persona), inscrita: persona.etapa !== "sin-inscribirse" } : { ruta: "/academia", inscrita: false };
}

// ---------------------------------------------------------------- dejar de recibir recordatorios

/** Con qué se firman los enlaces de baja. Sin SESSION_SECRET dura lo que dure el proceso, como las sesiones. */
const SECRETO = process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? randomBytes(32).toString("hex") : "dev_secret");
export const firmaBaja = (userId: number, secreto = SECRETO) => createHmac("sha256", secreto).update(`correos-baja:${userId}`).digest("hex").slice(0, 32);
export function firmaValida(userId: number, firma: string, secreto = SECRETO): boolean {
  const buena = Buffer.from(firmaBaja(userId, secreto));
  const dada = Buffer.from(String(firma));
  return Number.isInteger(userId) && buena.length === dada.length && timingSafeEqual(buena, dada);
}
const enlaceBaja = (userId: number) => `${APP_URL}/api/correos/baja/${userId}/${firmaBaja(userId)}`;

export async function aceptaRecordatorios(userId: number): Promise<boolean> {
  const { rows } = await pool.query(`SELECT 1 FROM correos_baja WHERE user_id = $1`, [userId]);
  return !rows.length;
}
export async function cambiarRecordatorios(userId: number, acepta: boolean): Promise<void> {
  if (acepta) await pool.query(`DELETE FROM correos_baja WHERE user_id = $1`, [userId]);
  else await pool.query(`INSERT INTO correos_baja (user_id) SELECT id FROM users WHERE id = $1 ON CONFLICT (user_id) DO NOTHING`, [userId]);
}

// ---------------------------------------------------------------- enviar

type Pedido = { plantilla: Plantilla; cambios: CambiosCorreo; autorId: number | null; lote?: string };

/** El enlace con el código de una persona: se hace al enviar, uno por correo, y solo va en ese correo. */
async function enlacePersonal(destino: DestinoId, personaId: number): Promise<string | undefined> {
  if (destino === "clave") {
    const token = randomBytes(32).toString("hex");
    await storage.createPasswordResetToken(personaId, token, new Date(Date.now() + 24 * 3_600_000));
    return `${APP_URL}/reset-password?token=${token}`;
  }
  if (destino === "verificar") {
    // si ya tenía un código se usa el mismo con más tiempo: así también sirve el enlace del correo anterior
    const cuenta = await storage.getUser(personaId);
    const token = cuenta?.emailVerifyToken || randomBytes(32).toString("hex");
    await storage.updateUser(personaId, { emailVerifyToken: token, emailVerifyExpires: new Date(Date.now() + 7 * 86_400_000) });
    return `${APP_URL}/verificar-email?token=${token}`;
  }
  return undefined;
}

/** Lo que queda guardado de un correo para leerlo después: nunca sus enlaces (algunos llevan un código). */
const loQueDecia = (c: CorreoArmado): Omit<TextoDeCorreo, "rehecho"> => ({ asunto: c.asunto, titulo: c.titulo, parrafos: c.parrafos, boton: c.boton?.texto ?? null });

async function anotarFin(id: number, error: string | null): Promise<void> {
  try {
    await pool.query(`UPDATE correos_enviados SET estado = $2, error = $3, enviado_at = now() WHERE id = $1`, [id, error ? "fallo" : "enviado", error?.slice(0, 300) ?? null]);
  } catch (err) {
    console.error("[correos] anotar cómo terminó:", err);
  }
}

/**
 * Arma, anota y pone en la fila el correo de cada persona. Con una sola se espera a saber si salió (hasta 12 segundos);
 * con varias se responde enseguida y el historial va contando cómo terminan.
 */
async function enviarA(personas: readonly PersonaCorreo[], { plantilla, cambios, autorId, lote = randomUUID() }: Pedido): Promise<RespuestaEnvio> {
  const destino = destinoFinal(plantilla, cambios.destino);
  const esperas: Promise<{ persona: PersonaCorreo; error: string | null }>[] = [];
  for (const persona of personas) {
    const correo = armarCorreo(plantilla, persona, APP_URL, cambios, { personal: await enlacePersonal(destino, persona.id), baja: enlaceBaja(persona.id) });
    const { rows } = await pool.query(
      `INSERT INTO correos_enviados (user_id, lote, plantilla, asunto, asunto_propio, texto_propio, destino, autor_id, contenido)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [persona.id, lote, plantilla.id, correo.asunto, cambios.asunto?.trim() || null, cambios.texto?.trim() || null, destino, autorId, JSON.stringify(loQueDecia(correo))],
    );
    const id = Number(rows[0].id);
    esperas.push(new Promise((listo) => {
      enviarCorreo(
        {
          to: persona.correo!,
          subject: correo.asunto,
          html: htmlDeCorreo(correo, APP_URL),
          text: textoDeCorreo(correo, APP_URL),
          // el botón «Cancelar suscripción» de Gmail y del teléfono
          headers: correo.baja ? { "List-Unsubscribe": `<${correo.baja}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined,
        },
        (error) => void anotarFin(id, error).then(() => listo({ persona, error })),
        personas.length > 1 && "grupo",
      );
    }));
  }
  if (personas.length !== 1) return { lote, enviados: 0, enCola: personas.length, fallos: [], fuera: [] };
  const fin = await Promise.race([esperas[0], new Promise<null>((r) => setTimeout(() => r(null), 12_000))]);
  if (!fin) return { lote, enviados: 0, enCola: 1, fallos: [], fuera: [] };
  const fallos: QuedaFuera[] = fin.error ? [{ id: fin.persona.id, nombre: fin.persona.nombre, motivo: motivoDelFallo(fin.error) }] : [];
  return { lote, enviados: fin.error ? 0 : 1, enCola: 0, fallos, fuera: [] };
}

/** Cómo quedó un correo que la web manda sola. */
export type AvisoCorreo = "en-camino" | "sin-correo" | "sin-configurar" | "no-se-envio";

/**
 * El correo que sale solo al aprobar una cuenta (o cuando alguien confirma el suyo). Nunca detiene lo que lo llamó: si
 * algo falla, se anota en el registro del servidor. No espera a que el correo salga.
 */
export async function avisarPorCorreo(userId: number, cual: "aprobada" | "bienvenida", autorId: number | null): Promise<AvisoCorreo> {
  if (!isEmailConfigured) return "sin-configurar";
  try {
    const [persona] = await personasCon([userId]);
    if (!persona?.correo) return "sin-correo";
    const enLaAcademia = persona.etapa !== "sin-inscribirse";
    if (cual === "bienvenida" && enLaAcademia) return "no-se-envio"; // ya va adelante: no hace falta
    const plantilla = plantillaDe(cual === "aprobada" && !enLaAcademia ? "aprobada-academia" : cual)!;
    // desactivar y volver a activar una cuenta no le manda dos veces el mismo correo
    if (yaLoRecibio(plantilla.id, persona)) return "no-se-envio";
    void enviarA([persona], { plantilla, cambios: {}, autorId }).catch((err) => console.error("[correos] aviso de la cuenta:", err));
    return "en-camino";
  } catch (err) {
    console.error("[correos] aviso de la cuenta:", err);
    return "no-se-envio";
  }
}

// ---------------------------------------------------------------- lo enviado

/** Cuántos se ven en la ficha de una persona. */
const EN_LA_FICHA = 200;

/** Los últimos correos (o los de una persona), con cómo terminaron y con lo que la persona hizo después. */
async function historialDe(personaId?: number): Promise<CorreoEnviado[]> {
  const { rows } = await pool.query(
    `SELECT c.id, c.lote, c.user_id, c.plantilla, c.asunto, c.asunto_propio, c.estado, c.error, ${SEGUNDOS("c.created_at")} AS cuando,
            c.estado = 'en-cola' AND c.created_at < now() - interval '${MINUTOS_EN_COLA} minutes' AS perdido,
            COALESCE(NULLIF(u.display_name, ''), u.username) AS nombre, COALESCE(NULLIF(p.display_name, ''), p.username) AS por,
            u.email_verified AS verificada, i.created_at > c.created_at AS inscrita, a.ultima_at > c.created_at AS estudio,
            EXISTS (SELECT 1 FROM academia_materias m WHERE m.user_id = c.user_id AND m.inicio_at > c.created_at) AS materia,
            EXISTS (SELECT 1 FROM academia_materias m WHERE m.user_id = c.user_id AND m.aprobada_at > c.created_at) AS aprobo,
            EXISTS (SELECT 1 FROM academia_lecciones l WHERE l.user_id = c.user_id AND l.completada_at > c.created_at) AS leccion,
            pr.created_at > c.created_at AS anotada, us.primera_at > c.created_at AS abrio_app
       FROM correos_enviados c
       JOIN users u ON u.id = c.user_id
       LEFT JOIN users p ON p.id = c.autor_id
       LEFT JOIN academia_inscripciones i ON i.user_id = c.user_id
       LEFT JOIN academia_alumnos a ON a.user_id = c.user_id
       LEFT JOIN app_probadores pr ON pr.user_id = c.user_id
       LEFT JOIN app_usos us ON us.user_id = c.user_id
      WHERE c.estado <> 'reintentado' AND ${personaId ? "c.user_id = $1" : "c.created_at > now() - interval '60 days'"}
      ORDER BY c.created_at DESC, c.id DESC LIMIT ${personaId ? EN_LA_FICHA : 600}`,
    personaId ? [personaId] : [],
  );
  return rows.map((r: any): CorreoEnviado => {
    const estado: EstadoCorreo = r.perdido ? "fallo" : r.estado;
    const plantilla = r.plantilla as PlantillaId;
    return {
      id: Number(r.id),
      lote: r.lote,
      persona: { id: Number(r.user_id), nombre: r.nombre },
      plantilla,
      asunto: r.asunto,
      asuntoPropio: r.asunto_propio ?? null,
      estado,
      error: estado === "fallo" ? motivoDelFallo(r.perdido ? "se reinició" : r.error) : null,
      por: r.por ?? null,
      cuando: isoDe(r.cuando),
      resultado: estado === "enviado" || estado === "whatsapp"
        ? resultadoDe(plantilla, { inscrita: !!r.inscrita, materia: !!r.materia, leccion: !!r.leccion, aprobo: !!r.aprobo, estudio: !!r.estudio, verificada: !!r.verificada, anotada: !!r.anotada, abrioApp: !!r.abrio_app })
        : null,
    };
  });
}

/** Un correo que la web mandó sola queda en la ficha de quien lo recibió. Sin su cuenta, en las que tienen ese buzón. */
export async function anotarSolo({ tipo, para, detalle }: CorreoSolo, error: string | null): Promise<void> {
  const [donde, quien] = typeof para === "string" ? ["lower(trim(email)) = $1", para.trim().toLowerCase()] : ["id = $1", para.id];
  try {
    await pool.query(`INSERT INTO correos_solos (user_id, tipo, detalle, error) SELECT id, $2, $3, $4 FROM users WHERE ${donde}`, [quien, tipo, detalle?.trim().slice(0, 200) || null, error?.slice(0, 300) ?? null]);
  } catch (err) {
    console.error("[correos] anotar uno que salió solo:", err);
  }
}

/** Todos los correos de una persona, del más nuevo al más viejo: los de la Administración y los que la web manda sola. */
export async function fichaDeCorreos(personaId: number): Promise<FichaDeCorreos> {
  const [listos, solos, recordatorios] = await Promise.all([
    historialDe(personaId),
    pool.query(`SELECT id, tipo, detalle, error, ${SEGUNDOS("created_at")} AS cuando FROM correos_solos WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT ${EN_LA_FICHA}`, [personaId]),
    aceptaRecordatorios(personaId),
  ]);
  const correos = [
    ...listos.map((c): CorreoDeFicha => ({
      clave: `e${c.id}`, nombre: c.plantilla === "propio" ? c.asunto : plantillaDe(c.plantilla)?.nombre ?? c.asunto, asunto: c.asunto,
      estado: c.estado, error: c.error, por: c.por, cuando: c.cuando, resultado: c.resultado, decia: null,
    })),
    ...solos.rows.map((r: any): CorreoDeFicha => {
      const cual = CORREOS_SOLOS[r.tipo as TipoSolo];
      return {
        clave: `s${r.id}`, nombre: cual?.nombre ?? "Un aviso de la web", asunto: r.detalle ?? null,
        estado: r.error ? "fallo" : "enviado", error: r.error ? motivoDelFallo(r.error) : null, por: null, cuando: isoDe(r.cuando), resultado: null, decia: cual?.decia ?? null,
      };
    }),
  ].sort((a, b) => b.cuando.localeCompare(a.cuando));
  return { correos: correos.slice(0, EN_LA_FICHA), recordatorios };
}

/** Lo que decía un correo listo. Los de antes del 1-ene-2027 no guardaban su texto: se arma otra vez con los datos de hoy. */
async function textoEnviado(id: number): Promise<TextoDeCorreo | null> {
  const { rows } = await pool.query(`SELECT user_id, plantilla, asunto, asunto_propio, texto_propio, destino, contenido FROM correos_enviados WHERE id = $1`, [id]);
  const r = rows[0];
  if (!r) return null;
  if (r.contenido) return { ...(r.contenido as Omit<TextoDeCorreo, "rehecho">), rehecho: false };
  const plantilla = plantillaDe(r.plantilla);
  const [persona] = plantilla ? await personasCon([Number(r.user_id)]) : [];
  if (!plantilla || !persona) return { asunto: r.asunto, titulo: "", parrafos: parrafosDe(r.texto_propio ?? ""), boton: null, rehecho: true };
  return { ...loQueDecia(armarCorreo(plantilla, persona, APP_URL, { asunto: r.asunto_propio, texto: r.texto_propio, destino: r.destino })), asunto: r.asunto, rehecho: true };
}

// ---------------------------------------------------------------- la página de baja (se abre sin cuenta, desde el correo)

function paginaBaja(res: Response, titulo: string, texto: string, boton?: { texto: string; accion: string; valor: string }) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.type("html").send(
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title></head>` +
    `<body style="margin:0;padding:0 16px;background:#f6efe2;font-family:Arial,Helvetica,sans-serif;color:#2d2440;"><main style="max-width:460px;margin:12vh auto 0;padding:28px 24px;background:#fff;border-radius:18px;">` +
    `<h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:25px;line-height:1.25;">${esc(titulo)}</h1><p style="margin:0 0 20px;font-size:17px;line-height:1.55;">${esc(texto)}</p>` +
    (boton ? `<form method="post" action="${esc(boton.accion)}"><input type="hidden" name="que" value="${esc(boton.valor)}"><button style="width:100%;min-height:50px;border:0;border-radius:12px;background:#5b2fa8;color:#fff;font-size:17px;font-weight:bold;cursor:pointer;">${esc(boton.texto)}</button></form>` : "") +
    `<p style="margin:18px 0 0;font-size:15px;"><a href="/" style="color:#5b2fa8;">Ir a Avivando el Fuego</a></p></main></body></html>`,
  );
}

// ---------------------------------------------------------------- las rutas

const MATERIAS = { has: (id: string) => !!materiaPorId(id) };
/** Las materias a las que puede llevar un correo (el panel no carga el plan de estudios entero). */
const MATERIAS_ABIERTAS = todasLasMaterias().filter((m) => m.disponible).map((m) => ({ id: m.id, titulo: m.titulo }));

/** Lo que pide el panel, comprobado. O el mensaje de lo que falta. */
export function leerPedido(body: any): { ids: number[]; plantilla: Plantilla; cambios: CambiosCorreo } | string {
  const plantilla = plantillaDe(String(body?.plantilla ?? ""));
  if (!plantilla) return "Elige un correo.";
  const ids = [...new Set((Array.isArray(body?.para) ? body.para : []).map(Number).filter((x: number) => Number.isInteger(x) && x > 0))] as number[];
  if (!ids.length) return "Elige a quién escribirle.";
  if (ids.length > maximoDe(plantilla.id)) return `Se envía a ${maximoDe(plantilla.id)} personas como mucho en cada envío.`;
  if (body?.destino != null && !destinoValido(body.destino, MATERIAS)) return "Ese destino no existe.";
  const asunto = limpio(body?.asunto, LIMITES_CORREO.asunto).replace(/\s+/g, " ");
  const texto = limpio(body?.texto, LIMITES_CORREO.texto);
  if (plantilla.id === "propio" && (!asunto || !texto)) return "Escribe el asunto y el mensaje.";
  const raras = llavesDesconocidas(`${asunto}\n${texto}`);
  if (raras.length) return `No se puede completar ${raras.join(", ")}. Quítalo o cámbialo por uno de los datos de la lista.`;
  return { ids, plantilla, cambios: { asunto: asunto || null, texto: texto || null, destino: (body?.destino as DestinoId | undefined) ?? null } };
}

export function registerCorreosRoutes(app: Express) {
  alMandarSolo((c, error) => void anotarSolo(c, error));

  app.get("/api/admin/correos/personas", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    try {
      const personas = await personasCon();
      res.setHeader("Cache-Control", "no-store");
      const vista: CorreosVista = { configurado: isEmailConfigured, salieronHoy: correosDeHoy(), base: APP_URL, personas, materias: MATERIAS_ABIERTAS };
      res.json(vista);
    } catch (err) {
      console.error("[correos] personas:", err);
      res.status(500).json({ message: "No se pudo cargar la lista de personas." });
    }
  });

  app.post("/api/admin/correos/enviar", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const pedido = leerPedido(req.body);
    if (typeof pedido === "string") return res.status(400).json({ message: pedido });
    if (!isEmailConfigured) return res.status(503).json({ message: "El correo de la web no está conectado todavía. Mientras tanto puedes escribirle por WhatsApp." });
    try {
      const personas = await personasCon(pedido.ids);
      if (!personas.length) return res.status(404).json({ message: "Esa cuenta ya no está activa." });
      const { van, fuera } = repartir(pedido.plantilla.id, personas);
      if (!van.length) return res.status(409).json({ message: personas.length === 1 ? fuera[0].motivo : "Nadie de este grupo necesita este correo ahora.", fuera });
      const envio = await enviarA(van, { ...pedido, autorId: req.user!.id });
      res.json({ ...envio, fuera });
    } catch (err) {
      console.error("[correos] enviar:", err);
      res.status(500).json({ message: "No se pudo enviar. Intenta otra vez." });
    }
  });

  // Por WhatsApp lo manda la persona que administra, desde su teléfono: aquí solo queda anotado que se le escribió.
  app.post("/api/admin/correos/whatsapp", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const pedido = leerPedido(req.body);
    if (typeof pedido === "string") return res.status(400).json({ message: pedido });
    try {
      const [persona] = await personasCon(pedido.ids.slice(0, 1));
      if (!persona) return res.sendStatus(404);
      const correo = armarCorreo(pedido.plantilla, persona, APP_URL, pedido.cambios);
      await pool.query(
        `INSERT INTO correos_enviados (user_id, lote, plantilla, asunto, destino, autor_id, estado, enviado_at, contenido) VALUES ($1, $2, $3, $4, $5, $6, 'whatsapp', now(), $7)`,
        [persona.id, randomUUID(), pedido.plantilla.id, correo.asunto, destinoFinal(pedido.plantilla, pedido.cambios.destino), req.user!.id, JSON.stringify(loQueDecia(correo))],
      );
      res.json({ ok: true });
    } catch (err) {
      console.error("[correos] whatsapp:", err);
      res.sendStatus(500);
    }
  });

  app.get("/api/admin/correos/historial", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    try {
      const persona = Number(req.query.persona);
      res.setHeader("Cache-Control", "no-store");
      res.json({ correos: await historialDe(Number.isInteger(persona) && persona > 0 ? persona : undefined) });
    } catch (err) {
      console.error("[correos] historial:", err);
      res.status(500).json({ message: "No se pudo cargar lo enviado." });
    }
  });

  // En la ficha de una persona (el panel y la academia): todos los suyos, y lo que decía cada uno.
  app.get("/api/admin/correos/ficha/:id", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.sendStatus(404);
    try {
      res.setHeader("Cache-Control", "no-store");
      res.json(await fichaDeCorreos(id));
    } catch (err) {
      console.error("[correos] ficha:", err);
      res.status(500).json({ message: "No se pudieron cargar sus correos." });
    }
  });
  app.get("/api/admin/correos/texto/:id", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    try {
      const texto = await textoEnviado(Number(req.params.id) || 0);
      if (!texto) return res.status(404).json({ message: "Ese correo ya no está." });
      res.setHeader("Cache-Control", "no-store");
      res.json(texto);
    } catch (err) {
      console.error("[correos] lo que decía:", err);
      res.status(500).json({ message: "No se pudo cargar lo que decía." });
    }
  });

  // Los que no salieron de un envío, otra vez: con los mismos cambios y con lo que cada persona necesite ahora.
  app.post("/api/admin/correos/reintentar", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const lote = String(req.body?.lote ?? "");
    if (!isEmailConfigured) return res.status(503).json({ message: "El correo de la web no está conectado todavía." });
    try {
      const { rows } = await pool.query(
        `UPDATE correos_enviados SET estado = 'reintentado'
          WHERE lote = $1 AND (estado = 'fallo' OR (estado = 'en-cola' AND created_at < now() - interval '${MINUTOS_EN_COLA} minutes'))
         RETURNING user_id, plantilla, asunto_propio, texto_propio, destino`,
        [lote],
      );
      const plantilla = plantillaDe(rows[0]?.plantilla ?? "");
      if (!plantilla) return res.status(404).json({ message: "En ese envío no quedó ninguno por enviar." });
      const { van, fuera } = repartir(plantilla.id, await personasCon(rows.map((r: any) => Number(r.user_id))));
      const cambios: CambiosCorreo = { asunto: rows[0].asunto_propio, texto: rows[0].texto_propio, destino: rows[0].destino };
      const envio = van.length ? await enviarA(van, { plantilla, cambios, autorId: req.user!.id, lote }) : { lote, enviados: 0, enCola: 0, fallos: [], fuera: [] };
      res.json({ ...envio, fuera });
    } catch (err) {
      console.error("[correos] reintentar:", err);
      res.status(500).json({ message: "No se pudo intentar otra vez." });
    }
  });

  // Dejar de recibir recordatorios, desde el enlace del correo y sin entrar a la cuenta. Abrir el enlace solo pregunta:
  // los programas de correo abren los enlaces para revisarlos. Gmail manda el POST con su botón «Cancelar suscripción».
  app.get("/api/correos/baja/:id/:firma", (req, res) => {
    if (!firmaValida(Number(req.params.id), req.params.firma)) return paginaBaja(res.status(400), "Este enlace no sirve", "Entra a tu perfil, en «Avisos», para elegir qué correos recibes.");
    paginaBaja(res, "¿Dejar de recibir recordatorios?", "No te enviaremos más recordatorios ni invitaciones. Los correos de tu cuenta, como el de la contraseña, te llegan siempre.", {
      texto: "Sí, dejar de recibirlos", accion: req.originalUrl, valor: "baja",
    });
  });
  app.post("/api/correos/baja/:id/:firma", async (req, res) => {
    const id = Number(req.params.id);
    if (!firmaValida(id, req.params.firma)) return res.sendStatus(400);
    try {
      const volver = req.body?.que === "volver";
      await cambiarRecordatorios(id, volver);
      if (volver) return paginaBaja(res, "¡Qué bueno!", "Vas a recibir otra vez los recordatorios.");
      paginaBaja(res, "Listo", "Ya no te enviaremos recordatorios. Tu cuenta y tu avance siguen igual.", { texto: "Volver a recibirlos", accion: req.originalUrl, valor: "volver" });
    } catch (err) {
      console.error("[correos] baja:", err);
      res.sendStatus(500);
    }
  });
}
