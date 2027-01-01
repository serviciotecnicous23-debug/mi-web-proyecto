/**
 * La aplicación del ministerio en la web (26-dic-2026; docs/aplicacion-en-la-web.md): en qué va, quién la prueba y quién ya
 * la tiene.
 *
 * - Al principio está «en prueba»: Google pide que doce personas la usen catorce días antes de publicarla. Quien quiera se
 *   anota en /aplicacion con su correo de Google (o la Administración la suma con el Gmail de su cuenta), la
 *   Administración lo agrega en Google Play y le avisa. Si se sale, la
 *   Administración también se entera: con menos de doce, los catorce días vuelven a empezar.
 * - Estar en la lista no alcanza: nadie la puede instalar hasta que Google apruebe la prueba, y Google no se lo cuenta a la
 *   web. Lo marca la Administración, y hasta entonces no sale el correo «Ya puedes instalar».
 * - Tampoco le cuenta cuándo contó a las doce: también se marca, el panel lleva los catorce días, y al cumplirse la
 *   Administración recibe un aviso para pedir la publicación.
 * - El día que Google la publica, la web lo nota sola: con las visitas, como mucho una vez por hora, mira si su página de
 *   Google Play ya se abre. Desde ahí «Descarga nuestra aplicación» lleva directo allí. Nada corre de fondo.
 * - `/descargar` es el enlace corto de los correos, WhatsApp y el código QR: el servidor decide adónde va.
 * - `/.well-known/assetlinks.json` le dice a Android que los enlaces de la web se abren en la aplicación.
 * - De quien usa la aplicación con su cuenta se guarda el último día y cuántos días la ha abierto: así no se le invita otra
 *   vez y se sabe si las pruebas van bien. Se borra con la cuenta (server/account-deletion.ts).
 */
import type { Express, Request, Response } from "express";
import {
  DIAS_QUE_PIDE_GOOGLE, ENLACES_DE_LA_APP, ENLACE_TIENDA, ESTADO_INICIAL, RUTA_APP, RUTA_DESCARGAR, aparatoDe, destinoDeDescarga, esLaAplicacion, leerCorreoGoogle, leerEstadoApp,
  type AppDelPanel, type EstadoApp, type MiPrueba, type Probador,
} from "@shared/app-movil";
import { MAXIMO_POR_SUMAR, MOTIVO_SIN_CUENTA, SUMAR_A_DEMASIADOS, SUMAR_A_NADIE, SUMAR_MAL_ESCRITO, quienesEntran, type NoSumada } from "@shared/app-panel";
import { administraWeb } from "@shared/roles";
import { diaDeLaSede } from "@shared/visitas";
import { SEGUNDOS, isoDe } from "./admin-resumen";
import { pool } from "./db";
import { PATRON_CUENTA_ELIMINADA } from "./sesiones";

/** Quién se anotó para probarla y quién la usa (aditivas). */
export const APP_MOVIL_SQL = `
CREATE TABLE IF NOT EXISTS "app_probadores" (
  "user_id" integer PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
  "correo" text NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "agregado_at" timestamp
);
CREATE TABLE IF NOT EXISTS "app_usos" (
  "user_id" integer PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
  "primera_at" timestamp NOT NULL DEFAULT now(),
  "ultima_at" timestamp NOT NULL DEFAULT now(),
  "ultimo_dia" text NOT NULL,
  "dias" integer NOT NULL DEFAULT 1
);
`;

/** Dónde se guarda en qué va (`site_content`, como los textos de la web). */
export const CLAVE_APP = "app_movil";
/** Y que Google ya aprobó la prueba («si» o «no»). */
export const CLAVE_PRUEBA_ABIERTA = "app_prueba_abierta";
/** Y que Google ya contó a las doce («si», «avisado» cuando se cumplieron los catorce días, o «no»). */
export const CLAVE_DOCE = "app_prueba_doce";
const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);

// ---------------------------------------------------------------- en qué va

const HORA = 3_600_000;
let guardado: { hasta: number; estado: EstadoApp } | null = null;
let aprobada: { hasta: number; cuando: string | null } | null = null;
let tienda: { cuando: number; esta: boolean | null } | null = null;
type Avisar = (tipo: string, titulo: string, contenido: string, enlace: string) => Promise<void>;
let avisar: Avisar = async () => {};

/** ¿Google Play ya se la muestra a cualquiera? Mientras no, su página responde 404. null: no contestó. */
async function mirarLaTienda(): Promise<boolean | null> {
  let esta: boolean | null = null;
  try {
    const { status } = await fetch(`${ENLACE_TIENDA}&hl=es`, { method: "HEAD", signal: AbortSignal.timeout(6000) });
    esta = status === 200 ? true : status === 404 ? false : null;
  } catch (err) {
    console.error("[aplicacion] Google Play no contestó:", err);
  }
  tienda = { cuando: Date.now(), esta };
  return esta;
}

async function guardar(llave: string, contenido: string, quien: number | null): Promise<void> {
  await pool.query(
    `INSERT INTO site_content (section_key, content, updated_at, updated_by) VALUES ($1, $2, now(), $3)
     ON CONFLICT (section_key) DO UPDATE SET content = EXCLUDED.content, updated_at = now(), updated_by = EXCLUDED.updated_by`,
    [llave, contenido, quien],
  );
}

async function ponerEstado(estado: EstadoApp, quien: number | null): Promise<void> {
  await guardar(CLAVE_APP, estado, quien);
  guardado = null;
}

/** Cuándo se marcó que Google aprobó la prueba; null mientras la revisa. */
export async function pruebaAbierta(): Promise<string | null> {
  if (aprobada && aprobada.hasta > Date.now()) return aprobada.cuando;
  const { rows } = await pool.query(`SELECT content, ${SEGUNDOS("updated_at")} AS seg FROM site_content WHERE section_key = $1`, [CLAVE_PRUEBA_ABIERTA]);
  aprobada = { hasta: Date.now() + 60_000, cuando: rows[0]?.content === "si" ? isoDe(rows[0].seg) : null };
  return aprobada.cuando;
}

/** Con la primera visita después de los catorce días, y una sola vez: ya se puede pedir que la publiquen. */
export async function avisarSiSeCumplieron(): Promise<void> {
  const { rowCount } = await pool.query(
    `UPDATE site_content SET content = 'avisado' WHERE section_key = $1 AND content = 'si' AND updated_at <= now() - make_interval(days => $2)`,
    [CLAVE_DOCE, DIAS_QUE_PIDE_GOOGLE],
  );
  if (rowCount) await avisar("app_prueba", `Ya van ${DIAS_QUE_PIDE_GOOGLE} días de prueba`, "Entra a Google Play y pide que publiquen la aplicación.", "/admin?tab=app");
}

/** En qué va la aplicación. Mientras está en prueba, una vez por hora y sin hacer esperar a nadie mira si Google la publicó. */
export async function estadoDeLaApp(): Promise<EstadoApp> {
  if (guardado && guardado.hasta > Date.now()) return guardado.estado;
  const { rows } = await pool.query(`SELECT content FROM site_content WHERE section_key = $1`, [CLAVE_APP]);
  const estado = leerEstadoApp(rows[0]?.content) ?? ESTADO_INICIAL;
  guardado = { hasta: Date.now() + 60_000, estado };
  if (estado === "prueba" && process.env.NODE_ENV === "production" && Date.now() - (tienda?.cuando ?? 0) > HORA) {
    tienda = { cuando: Date.now(), esta: tienda?.esta ?? null }; // que otra visita no pregunte a la vez
    void mirarLaTienda().then((esta) => (esta ? ponerEstado("publicada", null) : undefined)).catch((err) => console.error("[aplicacion] anotar que se publicó:", err));
    void avisarSiSeCumplieron().catch((err) => console.error("[aplicacion] avisar de los catorce días:", err));
  }
  return estado;
}

// ---------------------------------------------------------------- quién la usa

/** Alguien con cuenta abrió una página dentro de la aplicación (lo llama server/visitas.ts). */
export async function anotarUsoDeLaApp(userId: number, ahora = new Date()): Promise<void> {
  await pool.query(
    `INSERT INTO app_usos (user_id, ultimo_dia) VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE SET ultima_at = now(), ultimo_dia = EXCLUDED.ultimo_dia,
       dias = app_usos.dias + CASE WHEN app_usos.ultimo_dia = EXCLUDED.ultimo_dia THEN 0 ELSE 1 END`,
    [userId, diaDeLaSede(ahora)],
  );
}

// ---------------------------------------------------------------- las rutas

export function registerAppMovilRoutes(app: Express, avisarAdministracion: Avisar) {
  avisar = avisarAdministracion;
  app.get(RUTA_DESCARGAR, async (req, res) => {
    const estado = await estadoDeLaApp().catch(() => ESTADO_INICIAL);
    res.setHeader("Cache-Control", "no-store");
    // con la aplicación instalada, Android abre este mismo enlace dentro de ella: ahí ya la tiene
    const agente = req.get("user-agent") ?? "";
    res.redirect(302, esLaAplicacion(agente) ? RUTA_APP : destinoDeDescarga(estado, aparatoDe(agente)));
  });

  app.get("/.well-known/assetlinks.json", (_req, res) => {
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.json(ENLACES_DE_LA_APP);
  });

  // ---- la persona que quiere probarla
  app.get("/api/app/mia", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { rows } = await pool.query(`SELECT correo, agregado_at FROM app_probadores WHERE user_id = $1`, [req.user!.id]);
    const mia: MiPrueba = { correo: rows[0]?.correo ?? null, agregada: !!rows[0]?.agregado_at, abierta: !!(await pruebaAbierta()) };
    res.setHeader("Cache-Control", "no-store");
    res.json(mia);
  });

  // Anotarse, o cambiar el correo: uno nuevo hay que volver a agregarlo en Google Play.
  app.put("/api/app/mia", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const correo = leerCorreoGoogle(req.body?.correo);
    if (!correo) return res.status(400).json({ message: "Revisa el correo: algo no está bien escrito." });
    if ((await estadoDeLaApp()) !== "prueba") return res.status(409).json({ message: "La prueba ya terminó." });
    const { rows } = await pool.query(
      `INSERT INTO app_probadores (user_id, correo) VALUES ($1, $2)
       ON CONFLICT (user_id) DO UPDATE SET correo = EXCLUDED.correo, agregado_at = CASE WHEN app_probadores.correo = EXCLUDED.correo THEN app_probadores.agregado_at END
       RETURNING correo, agregado_at`,
      [req.user!.id, correo],
    );
    const mia: MiPrueba = { correo: rows[0].correo, agregada: !!rows[0].agregado_at, abierta: !!(await pruebaAbierta()) };
    res.json(mia);
    if (!mia.agregada) void avisarAdministracion("app_prueba", "Alguien quiere probar la aplicación", "Agrega su correo en Google Play para que pueda instalarla.", "/admin?tab=app");
  });

  app.delete("/api/app/mia", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { rows } = await pool.query(`DELETE FROM app_probadores WHERE user_id = $1 RETURNING correo, agregado_at`, [req.user!.id]);
    res.json({ correo: null, agregada: false, abierta: !!(await pruebaAbierta()) } satisfies MiPrueba);
    if (rows[0]?.agregado_at) void avisarAdministracion("app_prueba", "Alguien salió de la prueba de la aplicación", `Quita su correo de la lista en Google Play: ${rows[0].correo}`, "/admin?tab=app");
  });

  // ---- el panel (Sitio → Aplicación)
  app.get("/api/admin/app", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const [estado, marcas, probadores, directas, usan] = await Promise.all([
      estadoDeLaApp(),
      pool.query(
        `SELECT s.section_key AS llave, s.content, ${SEGUNDOS("s.updated_at")} AS seg, COALESCE(NULLIF(u.display_name, ''), u.username) AS quien
           FROM site_content s LEFT JOIN users u ON u.id = s.updated_by WHERE s.section_key = ANY($1::text[])`,
        [[CLAVE_APP, CLAVE_PRUEBA_ABIERTA, CLAVE_DOCE]],
      ),
      // quien tiene dos cuentas con el mismo correo está una sola vez en la lista: cuenta que la abriera con cualquiera de las dos
      pool.query(
        `SELECT u.id, COALESCE(NULLIF(u.display_name, ''), u.username) AS nombre, u.avatar_url, p.correo, x.dias,
                ${SEGUNDOS("p.created_at")} AS anotada, ${SEGUNDOS("p.agregado_at")} AS agregada, ${SEGUNDOS("x.ultima_at")} AS abierta
           FROM app_probadores p JOIN users u ON u.id = p.user_id
           LEFT JOIN LATERAL (
             SELECT max(a.ultima_at) AS ultima_at, max(a.dias) AS dias
               FROM app_usos a JOIN users c ON c.id = a.user_id
              WHERE a.user_id = p.user_id OR lower(trim(c.email)) = p.correo
           ) x ON true
          ORDER BY p.agregado_at IS NOT NULL, p.created_at`,
      ),
      // y quien ya la abrió sin estar en esa lista: la agregaron directo en Google Play (31-dic-2026)
      pool.query(
        `SELECT u.id, COALESCE(NULLIF(u.display_name, ''), u.username) AS nombre, u.avatar_url, lower(trim(u.email)) AS correo, a.dias,
                ${SEGUNDOS("a.primera_at")} AS primera, ${SEGUNDOS("a.ultima_at")} AS abierta
           FROM app_usos a JOIN users u ON u.id = a.user_id
          WHERE NOT EXISTS (SELECT 1 FROM app_probadores p WHERE p.user_id = a.user_id OR p.correo = lower(trim(u.email)))
          ORDER BY a.ultima_at DESC LIMIT 100`,
      ),
      pool.query(`SELECT count(*)::int AS n FROM app_usos`),
    ]);
    // lo que dice Google Play se recuerda unos minutos: abrir el panel no puede quedarse esperándolo cada vez
    const enLaTienda = tienda && tienda.esta !== null && Date.now() - tienda.cuando < 5 * 60_000 ? tienda.esta : await mirarLaTienda();
    if (enLaTienda && estado === "prueba") await ponerEstado("publicada", null);
    const cuando = (seg: unknown) => (seg == null ? null : isoDe(seg));
    const marca = (llave: string) => marcas.rows.find((r: any) => r.llave === llave);
    const quienYCuando = (r: any) => (r ? { quien: r.quien, cuando: isoDe(r.seg) } : null);
    const abierta = marca(CLAVE_PRUEBA_ABIERTA);
    const doce = marca(CLAVE_DOCE);
    const datos: AppDelPanel = {
      estado: enLaTienda && estado === "prueba" ? "publicada" : estado,
      cambiado: quienYCuando(marca(CLAVE_APP)),
      abierta: abierta?.content === "si" ? quienYCuando(abierta) : null,
      doce: doce && doce.content !== "no" ? quienYCuando(doce) : null,
      enLaTienda,
      probadores: [
        ...probadores.rows.map((r: any): Probador => ({
          id: Number(r.id), nombre: r.nombre, avatar: r.avatar_url, correo: r.correo,
          anotada: isoDe(r.anotada), agregada: cuando(r.agregada), abierta: cuando(r.abierta), dias: Number(r.dias ?? 0), directa: false,
        })),
        ...directas.rows.map((r: any): Probador => ({
          id: Number(r.id), nombre: r.nombre, avatar: r.avatar_url, correo: r.correo ?? "",
          anotada: isoDe(r.primera), agregada: isoDe(r.primera), abierta: isoDe(r.abierta), dias: Number(r.dias), directa: true,
        })),
      ],
      laUsan: usan.rows[0].n,
    };
    res.setHeader("Cache-Control", "no-store");
    res.json(datos);
  });

  // Ofrecerla en la web o quitarla. Si está en prueba o publicada no se elige: lo dice Google Play.
  app.put("/api/admin/app", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const estado: EstadoApp = req.body?.ofrecer !== true ? "apagada" : (await mirarLaTienda()) ? "publicada" : "prueba";
    await ponerEstado(estado, req.user!.id);
    res.json({ estado });
  });

  // Lo que Google no le dice a la web y marca la Administración (o deshace, si fue por error): que ya aprobó la prueba y
  // que ya contó a las doce.
  const marcar = (llave: string, nombre: "abierta" | "doce") => async (req: Request, res: Response) => {
    if (!administra(req)) return res.sendStatus(403);
    const si = req.body?.si === true;
    await guardar(llave, si ? "si" : "no", req.user!.id);
    aprobada = null;
    res.json({ [nombre]: si });
  };
  app.put("/api/admin/app/abierta", marcar(CLAVE_PRUEBA_ABIERTA, "abierta"));
  app.put("/api/admin/app/doce", marcar(CLAVE_DOCE, "doce"));

  // Sumar a la prueba a quienes tienen cuenta, con el Gmail de ella. Quedan «por agregar»: falta ponerlos en Google Play.
  app.post("/api/admin/app/sumar", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const pedidos: unknown = req.body?.ids;
    if (!Array.isArray(pedidos) || !pedidos.length) return res.status(400).json({ message: SUMAR_A_NADIE });
    if (!pedidos.every((x) => Number.isInteger(x) && x > 0 && x <= 2_147_483_647)) return res.status(400).json({ message: SUMAR_MAL_ESCRITO });
    const ids = [...new Set(pedidos as number[])];
    if (ids.length > MAXIMO_POR_SUMAR) return res.status(400).json({ message: SUMAR_A_DEMASIADOS });
    if ((await estadoDeLaApp()) !== "prueba") return res.status(409).json({ message: "La prueba ya terminó." });
    const [cuentas, lista] = await Promise.all([
      pool.query(
        `SELECT u.id, COALESCE(NULLIF(u.display_name, ''), u.username) AS nombre, u.email, u.pendiente_revision AS pendiente,
                (u.is_active AND u.username !~ '${PATRON_CUENTA_ELIMINADA}') AS activa
           FROM users u WHERE u.id = ANY($1::int[])`,
        [ids],
      ),
      pool.query(`SELECT user_id, correo FROM app_probadores`),
    ]);
    const porId = new Map(cuentas.rows.map((r: any) => [Number(r.id), r]));
    const noEstan: NoSumada[] = ids.filter((id) => !porId.has(id)).map((id) => ({ id, nombre: "", motivo: MOTIVO_SIN_CUENTA }));
    // en el orden en que se pidieron: entre dos cuentas con el mismo correo entra la primera
    const { entran, fuera } = quienesEntran(
      ids.flatMap((id) => {
        const r: any = porId.get(id);
        return r ? [{ id, nombre: r.nombre, correo: r.email, activa: !!r.activa, aprobada: !r.pendiente }] : [];
      }),
      lista.rows.map((r: any) => ({ id: Number(r.user_id), correo: r.correo })),
    );
    const puestos = entran.length
      ? (await pool.query(
          `INSERT INTO app_probadores (user_id, correo) SELECT * FROM unnest($1::int[], $2::text[]) ON CONFLICT (user_id) DO NOTHING RETURNING user_id`,
          [entran.map((p) => p.id), entran.map((p) => p.correo)],
        )).rows.map((r: any) => Number(r.user_id))
      : [];
    res.json({ ids: puestos, fuera: [...fuera, ...noEstan] });
  });

  // La Administración ya puso estos correos en la lista de Google Play.
  app.post("/api/admin/app/agregados", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const ids = [...new Set((Array.isArray(req.body?.ids) ? req.body.ids : []).map(Number).filter((x: number) => Number.isInteger(x) && x > 0))] as number[];
    if (!ids.length) return res.status(400).json({ message: "Elige a quién agregaste." });
    const { rows } = await pool.query(`UPDATE app_probadores SET agregado_at = now() WHERE user_id = ANY($1::int[]) AND agregado_at IS NULL RETURNING user_id`, [ids]);
    res.json({ ids: rows.map((r: any) => Number(r.user_id)) });
  });

  app.delete("/api/admin/app/probadores/:userId", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    await pool.query(`DELETE FROM app_probadores WHERE user_id = $1`, [Number(req.params.userId)]);
    res.json({ ok: true });
  });
}

