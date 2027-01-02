/**
 * Lo que enseñan los widgets de la aplicación (docs/widgets-de-la-aplicacion.md): por dónde va en la academia, lo que viene y si hay
 * algo en vivo. La piden la web dentro de la aplicación (client/src/lib/app-widgets.ts) y el propio teléfono cada rato, con la misma
 * sesión. Si algo falla contesta 500: el teléfono se queda con lo que tenía, y lo personal solo lo borra con un «sin cuenta» de verdad.
 */
import type { Express } from "express";
import { materiaPorId } from "@shared/academia";
import { rutaDelPaso } from "@shared/academia-base";
import { loQueViene, rachaDelWidget, type AcademiaDelWidget, type DatosDeWidgets } from "@shared/app-widgets";
import { accesoDe, diaTexas } from "./academia-comun";
import { inicioDe } from "./academia-inicio";
import { pool } from "./db";
import { CLAVE_EN_VIVO, leerEnVivo } from "./en-vivo";
import { quienTransmite } from "./radio-en-vivo";
import { storage } from "./storage";

type DeTodos = Pick<DatosDeWidgets, "viene" | "vivo">;
let guardado: { hasta: number; datos: Promise<DeTodos> } | null = null;

/** Lo que es igual para todos, mirado una vez por minuto. */
function loDeTodos(): Promise<DeTodos> {
  if (guardado && guardado.hasta > Date.now()) return guardado.datos;
  const datos = mirar();
  guardado = { hasta: Date.now() + 60_000, datos };
  datos.catch(() => (guardado = null));
  return datos;
}

async function mirar(): Promise<DeTodos> {
  const [eventos, oraciones, config, radio] = await Promise.all([storage.listPublishedEvents(), storage.listPrayerActivities(), storage.getSiteContent(CLAVE_EN_VIVO), quienTransmite()]);
  const t = leerEnVivo(config, "");
  return {
    viene: loQueViene(eventos, oraciones, new Date()),
    vivo: t.isLive ? { que: "transmision", titulo: t.title, con: "", desde: t.desde, ir: "/en-vivo" } : radio && { que: "radio", titulo: radio.programa, con: radio.con, desde: radio.desde, ir: "/radio" },
  };
}

async function laAcademiaDe(userId: number): Promise<AcademiaDelWidget> {
  const [inicio, { rows: [a] }] = await Promise.all([inicioDe(userId), pool.query(`SELECT racha, racha_fecha, racha_gracia FROM academia_alumnos WHERE user_id = $1`, [userId])]);
  const { paso, materia: m, leccion: l } = inicio;
  return {
    paso,
    materia: m ? { titulo: m.titulo, nivel: materiaPorId(m.id)?.nivel ?? 0, hechas: m.hechas, lecciones: m.lecciones } : null,
    leccion: l ? { titulo: l.titulo, n: l.n } : null,
    racha: rachaDelWidget(a ? { racha: Number(a.racha) || 0, fecha: a.racha_fecha, gracia: a.racha_gracia } : null, diaTexas()),
    ir: rutaDelPaso(inicio),
  };
}

export function registerAppWidgetsRoutes(app: Express) {
  app.get("/api/app/widgets", async (req, res) => {
    try {
      const acceso = await accesoDe(req);
      // quien entró sin «Recordarme» (la sesión no tiene fecha) está en un teléfono que no es suyo: a la vista no queda nada de nadie
      const userId = req.session?.cookie.expires ? acceso.userId : null;
      const { ver } = acceso;
      const [todos, academia] = await Promise.all([loDeTodos(), ver && userId ? laAcademiaDe(userId) : null]);
      res.setHeader("Cache-Control", "private, no-store");
      res.json({ v: 1, cuenta: userId ? { id: userId } : null, academia, ...todos } satisfies DatosDeWidgets);
    } catch (err) {
      console.error("[app] widgets:", err);
      res.sendStatus(500);
    }
  });
}
