/** La transmisión en vivo de la web: encenderla (con aviso a los miembros, si se quiere), terminarla y el horario de la semana. */
import type { Express, Request } from "express";
import { FUNCIONES, cambiarEnVivo, fuenteDe, type EnVivo } from "@shared/en-vivo";
import { administraWeb } from "@shared/roles";
import { avisarATodos } from "./avisos-panel";
import { storage } from "./storage";

export const CLAVE_EN_VIVO = "live_stream_config";
const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);

/** Lo guardado, completo: el horario de siempre si nadie lo cambió y, en lo que se encendió antes de anotarse la hora, cuándo se guardó. */
export function leerEnVivo(guardado: { content: string | null; updatedAt?: Date | string | null } | null | undefined, radioUrl: string): EnVivo {
  let x: any = {};
  try {
    x = guardado?.content ? JSON.parse(guardado.content) : {};
  } catch {
    console.warn("[en-vivo] lo guardado no se entiende: queda la radio");
  }
  const sourceUrl = typeof x.sourceUrl === "string" ? x.sourceUrl : "";
  const isLive = !!x.isLive && !!sourceUrl;
  return {
    sourceType: sourceUrl ? x.sourceType || fuenteDe(sourceUrl) : "radio",
    sourceUrl,
    radioUrl: x.radioUrl || radioUrl,
    title: x.title || "",
    isLive,
    desde: isLive ? x.desde ?? (guardado?.updatedAt ? new Date(guardado.updatedAt).toISOString() : null) : null,
    funciones: Array.isArray(x.funciones) ? x.funciones : FUNCIONES,
  };
}

export function registerEnVivoRoutes(app: Express, radioDeSiempre: () => string) {
  app.patch("/api/admin/live-stream", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const antes = leerEnVivo(await storage.getSiteContent(CLAVE_EN_VIVO), radioDeSiempre());
    const cambio = cambiarEnVivo(antes, req.body, new Date());
    if (typeof cambio === "string") return res.status(400).json({ message: cambio });
    const { config, empieza } = cambio;
    await storage.upsertSiteContent(CLAVE_EN_VIVO, { content: JSON.stringify(config) }, req.user!.id);
    // `funciones` viaja sola: al historial se le dice qué fue lo que cambió
    const solo = req.body?.funciones !== undefined && req.body?.isLive === undefined;
    const personas = empieza && req.body?.avisar !== false
      ? await avisarATodos({ tipo: "transmision", titulo: "Estamos en vivo", texto: config.title || "Empezó una transmisión en vivo. Conéctate ahora.", ruta: "/en-vivo" })
      : 0;
    res.json({ ...config, personas, ...(solo ? { horario: true } : {}) });
  });
}
