/**
 * Los textos que la Administración cambia desde el panel (Sitio → Textos). Viven en `site_content`, junto a cosas que no son
 * de todos (las salas en vivo, la configuración de la transmisión): por eso lo público es solo `GET /api/textos`, con lo
 * cambiado y el anuncio que sigue puesto.
 */
import type { Express, Request } from "express";
import { administraWeb } from "@shared/roles";
import { CLAVE_ANUNCIO, TEXTOS_PANEL, leerAnuncio, leerGrupo, leerTexto, type Guardado, type TextosDelPanel } from "@shared/textos-panel";
import type { Anuncio, ParTexto, TextosPublicos } from "@shared/textos-web";
import { diaDeLaSede } from "@shared/visitas";
import { SEGUNDOS, isoDe } from "./admin-resumen";
import { estadoDeLaApp } from "./app-movil";
import { pool } from "./db";
import { storage } from "./storage";

const CLAVE_GRUPO = "whatsapp_group_link";
const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);

type Fila = { section_key: string; title: string | null; content: string | null };
const par = (f: Fila): ParTexto => ({ ...(f.title ? { titulo: f.title } : {}), ...(f.content ? { texto: f.content } : {}) });

/** El anuncio se guarda con su título y, en `content`, lo demás. */
export function anuncioDe(f: Pick<Fila, "title" | "content"> | undefined): Anuncio | null {
  if (!f?.title) return null;
  try {
    const m = JSON.parse(f.content ?? "{}");
    return { titulo: f.title, texto: String(m.texto ?? ""), ruta: String(m.ruta ?? ""), hasta: m.hasta ? String(m.hasta) : null };
  } catch {
    return { titulo: f.title, texto: f.content ?? "", ruta: "", hasta: null };
  }
}
/** Ya terminó su día. */
export const vencido = (a: Anuncio, hoy: string) => !!a.hasta && a.hasta < hoy;

const CLAVES = [...TEXTOS_PANEL.map((t) => t.clave), CLAVE_ANUNCIO];

/** Lo público, guardado un momento: el pie de página lo pide en cada visita. */
type Textos = Omit<TextosPublicos, "app">;
let guardado: { hasta: number; dia: string; datos: Textos } | null = null;
async function publicos(): Promise<Textos> {
  const hoy = diaDeLaSede();
  if (guardado && guardado.hasta > Date.now() && guardado.dia === hoy) return guardado.datos;
  const { rows } = await pool.query<Fila>(`SELECT section_key, title, content FROM site_content WHERE section_key = ANY($1::text[])`, [CLAVES]);
  const anuncio = anuncioDe(rows.find((f) => f.section_key === CLAVE_ANUNCIO));
  const datos: Textos = {
    textos: Object.fromEntries(rows.filter((f) => f.section_key !== CLAVE_ANUNCIO && (f.title || f.content)).map((f) => [f.section_key, par(f)])),
    anuncio: anuncio && !vencido(anuncio, hoy) ? anuncio : null,
  };
  guardado = { hasta: Date.now() + 60_000, dia: hoy, datos };
  return datos;
}

export function registerTextosRoutes(app: Express) {
  app.get("/api/textos", async (_req, res) => {
    // y en qué va la aplicación del teléfono: de eso depende adónde lleva «Descarga nuestra aplicación»
    const [textos, estado] = await Promise.all([publicos(), estadoDeLaApp()]);
    res.json({ ...textos, app: estado } satisfies TextosPublicos);
  });

  app.get("/api/admin/textos", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const { rows } = await pool.query(
      `SELECT s.section_key, s.title, s.content, ${SEGUNDOS("s.updated_at")} AS seg, COALESCE(NULLIF(u.display_name, ''), u.username) AS quien
         FROM site_content s LEFT JOIN users u ON u.id = s.updated_by WHERE s.section_key = ANY($1::text[])`,
      [[...CLAVES, CLAVE_GRUPO]],
    );
    const con = (f: any): Guardado => ({ cuando: isoDe(f.seg), quien: f.quien });
    const de = (clave: string) => rows.find((f) => f.section_key === clave);
    const anuncio = anuncioDe(de(CLAVE_ANUNCIO));
    const grupo = de(CLAVE_GRUPO);
    const datos: TextosDelPanel = {
      textos: Object.fromEntries(rows.filter((f) => ![CLAVE_ANUNCIO, CLAVE_GRUPO].includes(f.section_key) && (f.title || f.content)).map((f) => [f.section_key, { ...par(f), ...con(f) }])),
      anuncio: anuncio && { ...anuncio, ...con(de(CLAVE_ANUNCIO)) },
      whatsapp: grupo?.content ? { enlace: grupo.content, ...con(grupo) } : null,
    };
    res.json(datos);
  });

  app.put("/api/admin/textos/:clave", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const { clave } = req.params;
    let guardar: { title: string | null; content: string | null } | null;
    if (clave === CLAVE_ANUNCIO) {
      const a = leerAnuncio(req.body, diaDeLaSede());
      if (typeof a === "string") return res.status(400).json({ message: a });
      guardar = a && { title: a.titulo, content: JSON.stringify({ texto: a.texto, ruta: a.ruta, hasta: a.hasta }) };
    } else if (clave === CLAVE_GRUPO) {
      const g = leerGrupo(req.body?.enlace);
      if (typeof g === "string") return res.status(400).json({ message: g });
      guardar = g.enlace ? { title: null, content: g.enlace } : null;
    } else {
      const t = leerTexto(clave, req.body);
      if (typeof t === "string") return res.status(400).json({ message: t });
      guardar = t.titulo || t.texto ? { title: t.titulo ?? null, content: t.texto ?? null } : null;
    }
    if (guardar) await storage.upsertSiteContent(clave, guardar, req.user!.id);
    else await pool.query(`DELETE FROM site_content WHERE section_key = $1`, [clave]);
    guardado = null;
    res.json({ clave, quitado: !guardar });
  });
}
