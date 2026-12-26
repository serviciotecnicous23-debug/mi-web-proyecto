/**
 * Las iglesias que piden ser aliadas (Personas → Alianzas): aprobarla la agrega al directorio de iglesias (/iglesias) con lo que
 * escribieron en su solicitud. El teléfono y el correo no se publican: el pastor los dejó para que le contestaran.
 */
import type { Express, Request } from "express";
import { normalizar } from "@shared/buscar-texto";
import { enlaceLimpio } from "@shared/en-vivo";
import { administraWeb } from "@shared/roles";
import { pool } from "./db";
import { storage } from "./storage";

const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);
type Solicitud = { id: number; church_name: string; pastor_name: string; city: string | null; country: string | null; website: string | null; resulting_church_id: number | null };

/** La iglesia del directorio que ya es esa (mismo nombre y, si las dos lo dicen, misma ciudad), para no repetirla. */
export function laMisma<T extends { name: string; city: string | null }>(iglesias: readonly T[], nombre: string, ciudad: string | null): T | undefined {
  const igual = (a: string, b: string) => normalizar(a).trim() === normalizar(b).trim();
  return iglesias.find((i) => igual(i.name, nombre) && (!i.city || !ciudad || igual(i.city, ciudad)));
}

export function registerAlianzasPanelRoutes(app: Express) {
  app.post("/api/admin/alianzas/:id/aprobar", async (req, res) => {
    if (!administra(req)) return res.sendStatus(403);
    const { rows } = await pool.query<Solicitud>(`SELECT id, church_name, pastor_name, city, country, website, resulting_church_id FROM alliance_requests WHERE id = $1`, [Number(req.params.id)]);
    const s = rows[0];
    if (!s) return res.status(404).json({ message: "Esa solicitud ya no existe." });
    const iglesias = await storage.listMinistryChurches();
    let iglesia = iglesias.find((i) => i.id === s.resulting_church_id) ?? laMisma(iglesias, s.church_name, s.city);
    const nueva = !iglesia;
    if (!iglesia) {
      iglesia = await storage.createMinistryChurch({
        name: s.church_name, churchType: "aliada", pastor: s.pastor_name, city: s.city, country: s.country, website: s.website ? enlaceLimpio(s.website) : null,
        allianceStatus: "activa", allianceDate: new Date().toISOString(), isActive: true,
      } as Parameters<typeof storage.createMinistryChurch>[0]);
    }
    await pool.query(`UPDATE alliance_requests SET status = 'aprobada', resulting_church_id = $2, reviewed_by = $3, resolved_at = now() WHERE id = $1`, [s.id, iglesia.id, req.user!.id]);
    res.json({ iglesia: iglesia.id, nueva });
  });
}
