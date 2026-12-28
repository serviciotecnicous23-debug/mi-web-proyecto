/**
 * Quién entra a la web, a qué hora y cuánto tiempo está (Personas → Actividad, 27-dic-2026):
 * - GET  /api/admin/actividad?desde&hasta&equipo=1  todas las personas de esas fechas, el gráfico y quién está ahora;
 * - GET  /api/admin/actividad/:id                   una persona: cada visita suya, sus días y en qué se le va el tiempo;
 * - POST /api/admin/actividad/excel                 lo mismo en un libro de Excel, con cada visita.
 *
 * Los días en que vino cada persona están en `visitas_miembros` y el tiempo, en `visitas_ratos`: los llena server/visitas.ts.
 * Es solo para la Administración. Sin `equipo`, la lista no trae a quienes administran la web: su trabajo los pondría
 * siempre de primeros.
 */
import type { Express, Request, Response } from "express";
import { administra } from "./admin-resumen";
import { pool } from "./db";
import { crearExcel, TIPO_EXCEL, type HojaExcel } from "./excel";
import { COLUMNAS_RATO, TODA_LA_WEB, enMs, ratoDeFila } from "./visitas";
import { DIAS_DE_UNA_PERSONA, ayerAEstaHora, horaDe, losDeAntes, ordenarActivas, partesEnOrden, porHoras, promedioDe, suNombre, type Actividad, type ActividadPersona, type CuentaBreve, type Paso, type PersonaActiva } from "@shared/actividad";
import { masDias, sumarEnTramos, tramoDelDia, type Tramo } from "@shared/admin-resumen";
import { granoDe, leerFechas, tramosDeFechas, type Fechas, type Serie } from "@shared/informe";
import { AHORA_MS, APARATOS, esAparato, juntarPartes, nombreDeParte, tiempoDe, type AparatoRato, type ParteRato, type Partes, type Rato } from "@shared/ratos";
import { ROLES, ROLES_ADMIN_WEB, type RolId } from "@shared/roles";
import { diaDeLaSede } from "@shared/visitas";

/** Quien administra la web (una cuenta por aprobar guarda el rol que pidió, pero todavía no lo tiene). */
export const ADMINISTRA = `(u.role IN (${ROLES_ADMIN_WEB.map((r) => `'${r}'`).join(", ")}) AND NOT u.pendiente_revision)`;
const iso = (ms: unknown) => new Date(Math.round(Number(ms))).toISOString();
const aparatosDe = (texto: unknown): AparatoRato[] => [...new Set(String(texto ?? "").split(","))].filter(esAparato);
const suma = (v: number[]) => v.reduce((a, b) => a + b, 0);

const primerDia = async (tabla: "visitas_ratos" | "visitas_miembros"): Promise<string | null> => (await pool.query(`SELECT min(dia) AS dia FROM ${tabla}`)).rows[0]?.dia ?? null;

async function cuentas(ids: Iterable<number>): Promise<Map<number, CuentaBreve>> {
  const { rows } = await pool.query(`SELECT id, username, display_name, avatar_url, role, is_active, pendiente_revision FROM users WHERE id = ANY($1::int[])`, [[...ids]]);
  return new Map((rows as any[]).map((r) => [Number(r.id), { id: Number(r.id), username: r.username, displayName: r.display_name, avatarUrl: r.avatar_url, role: r.role, isActive: r.is_active, pendienteRevision: r.pendiente_revision }]));
}

export async function hacerActividad(f: Fechas, equipo: boolean, ahora = Date.now()): Promise<Actividad> {
  const hoy = diaDeLaSede(new Date(ahora));
  const antes = losDeAntes(f);
  const unDia = f.desde === f.hasta;
  const quienes = equipo ? "" : ` AND NOT ${ADMINISTRA}`;
  const mideDesde = await primerDia("visitas_ratos");
  const anotaDesde = await primerDia("visitas_miembros");

  // cada persona en esas fechas: el tiempo, y los días aunque sean de antes de medirlo
  const { rows: suyas } = await pool.query(
    `SELECT r.user_id, count(*)::int AS visitas, sum(r.segundos)::int AS segundos, sum(r.paginas)::int AS paginas, min(${enMs("r.empezo_at")}) AS entro, max(${enMs("r.ultima_at")}) AS salio,
            (array_agg(r.parte ORDER BY r.id DESC))[1] AS parte, string_agg(DISTINCT r.aparatos, ',') AS aparatos
       FROM visitas_ratos r JOIN users u ON u.id = r.user_id WHERE r.dia BETWEEN $1 AND $2${quienes} GROUP BY r.user_id`,
    [f.desde, f.hasta],
  );
  const { rows: enPartes } = await pool.query(
    `SELECT r.user_id, p.key AS parte, sum(p.value::int)::int AS s
       FROM visitas_ratos r JOIN users u ON u.id = r.user_id CROSS JOIN LATERAL jsonb_each_text(r.partes) p WHERE r.dia BETWEEN $1 AND $2${quienes} GROUP BY 1, 2`,
    [f.desde, f.hasta],
  );
  const { rows: dias } = await pool.query(
    `SELECT v.user_id, v.dia, ${enMs("v.ultima_at")} AS ultima FROM visitas_miembros v JOIN users u ON u.id = v.user_id WHERE v.dia BETWEEN $1 AND $2${quienes}`,
    [antes.desde, f.hasta],
  );
  const { rows: tiempos } = await pool.query(
    `SELECT r.dia, r.user_id, sum(r.segundos)::int AS n FROM visitas_ratos r JOIN users u ON u.id = r.user_id WHERE r.dia BETWEEN $1 AND $2${quienes} GROUP BY 1, 2 HAVING sum(r.segundos) > 0`,
    [antes.desde, f.hasta],
  );

  const partesDe = new Map<number, Partes>();
  for (const r of enPartes as any[]) partesDe.set(Number(r.user_id), { ...partesDe.get(Number(r.user_id)), [r.parte as ParteRato]: Number(r.s) });
  const medidas = new Map((suyas as any[]).map((r) => [Number(r.user_id), r]));
  const vinieron = new Map<number, { dias: number; ultima: number }>();
  for (const r of dias as any[]) {
    if (r.dia < f.desde) continue;
    const v = vinieron.get(Number(r.user_id));
    vinieron.set(Number(r.user_id), { dias: (v?.dias ?? 0) + 1, ultima: Math.max(v?.ultima ?? 0, Number(r.ultima)) });
  }
  const ids = new Set([...vinieron.keys(), ...medidas.keys()]);
  const deQuien = await cuentas(ids);
  const personas: PersonaActiva[] = [];
  for (const id of ids) {
    const cuenta = deQuien.get(id);
    const m = medidas.get(id);
    const v = vinieron.get(id);
    if (!cuenta) continue;
    personas.push({
      ...cuenta,
      segundos: Number(m?.segundos ?? 0), visitas: Number(m?.visitas ?? 0), paginas: Number(m?.paginas ?? 0), dias: v?.dias ?? 1,
      entro: m ? iso(m.entro) : null, salio: iso(m ? m.salio : v!.ultima),
      partes: partesDe.get(id) ?? {}, parte: (m?.parte as ParteRato) ?? null, aparatos: aparatosDe(m?.aparatos),
    });
  }

  // el gráfico: por horas si es un solo día
  const grano = unDia ? "hora" : granoDe(f);
  const tramos = unDia ? [] : tramosDeFechas(f, granoDe(f));
  const total = suma(personas.map((p) => p.segundos));
  let gente: Serie;
  let tiempo: Serie;
  /** De cuántas personas es ese tiempo: quien solo pasó un momento no baja el promedio. */
  let deCuantas: Omit<Serie, "total">;
  const midioAntes = mideDesde != null && mideDesde < antes.desde;
  if (unDia) {
    const { rows } = await pool.query(
      `SELECT r.user_id, r.dia, ${enMs("r.empezo_at")} AS empezo, ${enMs("r.ultima_at")} AS ultima, r.segundos FROM visitas_ratos r JOIN users u ON u.id = r.user_id WHERE r.dia IN ($1, $2)${quienes}`,
      [antes.desde, f.desde],
    );
    const pasosDe = (dia: string): Paso[] => (rows as any[]).filter((r) => r.dia === dia).map((r) => ({ persona: Number(r.user_id), empezo: Number(r.empezo), ultima: Number(r.ultima), segundos: Number(r.segundos) }));
    const conTiempo = (pasos: Paso[]) => pasos.filter((p) => p.segundos > 0);
    // hoy todavía no termina: se compara con ayer a esta misma hora
    const [pasos, deAyer, corte] = [pasosDe(f.desde), pasosDe(antes.desde), f.desde === hoy ? ayerAEstaHora(ahora) : Infinity];
    const este = porHoras(pasos);
    const otro = porHoras(deAyer, corte);
    const suyos = porHoras(conTiempo(deAyer), corte);
    deCuantas = { antes: suyos.quienes.size, valores: porHoras(conTiempo(pasos)).personas, valoresAntes: suyos.personas };
    gente = { total: personas.length, antes: midioAntes ? otro.quienes.size : null, valores: este.personas, valoresAntes: otro.personas };
    tiempo = { total, antes: midioAntes ? suma(otro.tiempo) : null, valores: este.tiempo, valoresAntes: otro.tiempo };
  } else {
    const suyos = tramosDeFechas(antes, granoDe(f));
    /** Un periodo puede tener un tramo más que el otro: el de antes se ajusta al de ahora. */
    const alinear = (v: number[]) => tramos.map((_, i) => (i === tramos.length - 1 && v.length > tramos.length ? suma(v.slice(i)) : v[i] ?? 0));
    const en = tramos.map(() => new Set<number>());
    const enAntes = suyos.map(() => new Set<number>());
    const deAntes = new Set<number>();
    for (const r of dias as any[]) {
      const i = tramoDelDia(tramos, r.dia);
      if (i >= 0) en[i].add(Number(r.user_id));
      else {
        deAntes.add(Number(r.user_id));
        enAntes[tramoDelDia(suyos, r.dia)]?.add(Number(r.user_id));
      }
    }
    const filas = (tiempos as any[]).map((r) => ({ dia: String(r.dia), n: Number(r.n), de: Number(r.user_id) }));
    const tiempoAntes = sumarEnTramos(filas, suyos);
    /** Cuántas personas distintas tuvieron tiempo en cada tramo. */
    const distintas = (en: Tramo[]) => {
      const cada = en.map(() => new Set<number>());
      for (const x of filas) cada[tramoDelDia(en, x.dia)]?.add(x.de);
      return cada.map((s) => s.size);
    };
    const tuvieronAntes = distintas(suyos);
    deCuantas = { antes: new Set(filas.filter((x) => x.dia < f.desde).map((x) => x.de)).size, valores: distintas(tramos), valoresAntes: tramos.map((_, i) => tuvieronAntes[i] ?? 0) };
    gente = { total: personas.length, antes: anotaDesde != null && anotaDesde <= antes.desde ? deAntes.size : null, valores: en.map((s) => s.size), valoresAntes: tramos.map((_, i) => enAntes[i]?.size ?? 0) };
    tiempo = { total, antes: midioAntes ? suma(tiempoAntes) : null, valores: sumarEnTramos(filas, tramos), valoresAntes: alinear(tiempoAntes) };
  }
  const promedio: Serie = {
    total: promedioDe(total, personas.filter((p) => p.segundos > 0).length), antes: tiempo.antes == null ? null : promedioDe(tiempo.antes, deCuantas.antes),
    valores: tiempo.valores.map((s, i) => promedioDe(s, deCuantas.valores[i])), valoresAntes: tiempo.valoresAntes.map((s, i) => promedioDe(s, deCuantas.valoresAntes[i])),
  };

  const { rows: enLinea } = await pool.query(
    `SELECT DISTINCT ON (r.user_id) r.user_id, r.parte, ${enMs("r.empezo_at")} AS empezo FROM visitas_ratos r JOIN users u ON u.id = r.user_id
      WHERE r.dia IN ($1, $2) AND ${enMs("r.ultima_at")} > $3::float8${quienes} ORDER BY r.user_id, r.id DESC`,
    [masDias(hoy, -1), hoy, ahora - AHORA_MS],
  );
  const susCuentas = await cuentas((enLinea as any[]).map((r) => Number(r.user_id)));

  // la web cuenta a todos sin saber quiénes son; quitando a los miembros quedan, más o menos, los que no entraron con cuenta
  const { rows: web } = await pool.query(`SELECT COALESCE(sum(personas), 0)::int AS n FROM visitas_web WHERE parte = $3 AND dia BETWEEN $1 AND $2`, [f.desde, f.hasta, TODA_LA_WEB]);
  const { rows: porRol } = await pool.query(
    `SELECT ${ADMINISTRA} AS equipo, count(*)::int AS dias, count(DISTINCT v.user_id)::int AS personas FROM visitas_miembros v JOIN users u ON u.id = v.user_id WHERE v.dia BETWEEN GREATEST($1, $3) AND $2 GROUP BY 1`,
    [f.desde, f.hasta, anotaDesde ?? f.desde],
  );
  const fila = (administran: boolean) => (porRol as any[]).find((r) => r.equipo === administran);
  return {
    ...f, hoy, antes, grano, tramos, anotaDesde, mideDesde,
    ahora: (enLinea as any[]).flatMap((r) => (susCuentas.has(Number(r.user_id)) ? [{ ...susCuentas.get(Number(r.user_id))!, parte: r.parte as ParteRato, desde: iso(r.empezo) }] : [])).sort((a, b) => a.desde.localeCompare(b.desde)),
    personas: ordenarActivas(personas, "tiempo"),
    series: { personas: gente, tiempo, promedio },
    sinCuenta: Math.max(0, Number(web[0]?.n ?? 0) - Number(fila(false)?.dias ?? 0)),
    delEquipo: equipo ? 0 : Number(fila(true)?.personas ?? 0),
  };
}

const CUANTAS_VISITAS = 200;
export async function actividadDe(id: number, ahora = Date.now()): Promise<ActividadPersona | null> {
  const hoy = diaDeLaSede(new Date(ahora));
  const { rows: cuenta } = await pool.query(`SELECT ${ADMINISTRA} AS equipo FROM users u WHERE u.id = $1`, [id]);
  if (!cuenta[0]) return null;
  const { rows } = await pool.query(`SELECT ${COLUMNAS_RATO} FROM visitas_ratos WHERE user_id = $1 AND dia > $2 ORDER BY id DESC`, [id, masDias(hoy, -DIAS_DE_UNA_PERSONA)]);
  const visitas: Rato[] = rows.map(ratoDeFila);
  const porDia: Record<string, number> = {};
  for (const v of visitas) porDia[v.dia] = (porDia[v.dia] ?? 0) + v.segundos;
  const hace30 = masDias(hoy, -30);
  const delMes = visitas.filter((v) => v.dia > hace30);
  const segundos = suma(delMes.map((v) => v.segundos));
  // su lugar entre los miembros (quienes administran la web no entran en la cuenta)
  const { rows: mas } = segundos
    ? await pool.query(
        `SELECT count(*)::int AS de, count(*) FILTER (WHERE t.s > $2)::int AS antes
           FROM (SELECT sum(r.segundos) AS s FROM visitas_ratos r JOIN users u ON u.id = r.user_id WHERE r.dia > $1 AND NOT ${ADMINISTRA} GROUP BY r.user_id HAVING sum(r.segundos) > 0) t`,
        [hace30, segundos],
      )
    : { rows: [] as any[] };
  const ultima = visitas[0];
  return {
    hoy, mideDesde: await primerDia("visitas_ratos"), ahora: ultima && ultima.ultima > ahora - AHORA_MS ? ultima.parte : null, porDia,
    mes: { segundos, visitas: delMes.length, dias: new Set(delMes.map((v) => v.dia)).size, paginas: suma(delMes.map((v) => v.paginas)), partes: juntarPartes(...delMes.map((v) => v.partes)) },
    lugar: mas[0] && !cuenta[0].equipo ? { puesto: Number(mas[0].antes) + 1, de: Number(mas[0].de) } : null,
    horas: porHoras(visitas.map((v) => ({ persona: id, empezo: v.empezo, ultima: v.ultima, segundos: v.segundos }))).tiempo,
    visitas: visitas.slice(0, CUANTAS_VISITAS).map((v) => ({ id: v.id!, dia: v.dia, empezo: iso(v.empezo), ultima: iso(v.ultima), segundos: v.segundos, paginas: v.paginas, partes: v.partes, aparatos: v.aparatos })),
  };
}

// ---------------------------------------------------------------- en Excel

const TOPE_VISITAS = 20_000;
const enMinutos = (s: number) => Math.round(s / 6) / 10;
const susPartes = (p: Partes) => partesEnOrden(p).map(([parte, s]) => `${nombreDeParte(parte)}: ${tiempoDe(s)}`).join(" · ");
const susAparatos = (a: AparatoRato[]) => a.map((x) => APARATOS[x]).join(", ");
/** Un día AAAA-MM-DD a mediodía de la sede: en Excel queda ese mismo día. */
const enExcel = (dia: string) => new Date(`${dia}T18:00:00Z`);

async function libroDeActividad(f: Fechas, equipo: boolean): Promise<Buffer> {
  const a = await hacerActividad(f, equipo);
  const { rows: datos } = await pool.query(`SELECT id, email, phone FROM users WHERE id = ANY($1::int[])`, [a.personas.map((p) => p.id)]);
  const deContacto = new Map((datos as any[]).map((r) => [Number(r.id), r]));
  const personas: HojaExcel = {
    nombre: "Personas",
    columnas: [
      { titulo: "Nombre", ancho: 30 }, { titulo: "Correo", ancho: 32 }, { titulo: "Teléfono", ancho: 20 }, { titulo: "Rol", ancho: 26 }, { titulo: "Minutos", ancho: 12, tipo: "numero" }, { titulo: "Tiempo", ancho: 16 },
      { titulo: "Días", ancho: 9, tipo: "numero" }, { titulo: a.mideDesde && a.desde < a.mideDesde ? "Visitas medidas" : "Visitas", ancho: 16, tipo: "numero" }, { titulo: "Páginas", ancho: 11, tipo: "numero" }, { titulo: "Primera vez", ancho: 15, tipo: "fecha" }, { titulo: "Entró", ancho: 13 },
      { titulo: "Última vez", ancho: 14, tipo: "fecha" }, { titulo: "Salió", ancho: 13 }, { titulo: "En qué partes", ancho: 60 }, { titulo: "Desde", ancho: 24 },
    ],
    filas: a.personas.map((p) => [
      suNombre(p), deContacto.get(p.id)?.email, deContacto.get(p.id)?.phone, ROLES[p.role as RolId] ?? p.role, enMinutos(p.segundos), p.segundos ? tiempoDe(p.segundos) : "", p.dias, p.visitas || null, p.paginas || null,
      p.entro ? new Date(p.entro) : null, p.entro ? horaDe(p.entro) : "", new Date(p.salio), horaDe(p.salio), susPartes(p.partes), susAparatos(p.aparatos),
    ]),
  };
  const { rows } = await pool.query(`SELECT user_id, ${COLUMNAS_RATO} FROM visitas_ratos WHERE dia BETWEEN $1 AND $2 AND user_id = ANY($3::int[]) ORDER BY id DESC LIMIT ${TOPE_VISITAS + 1}`, [f.desde, f.hasta, a.personas.map((p) => p.id)]);
  const quien = new Map(a.personas.map((p) => [p.id, suNombre(p)]));
  const visitas: HojaExcel = {
    nombre: "Visitas",
    columnas: [
      { titulo: "Nombre", ancho: 30 }, { titulo: "Día", ancho: 13, tipo: "fecha" }, { titulo: "Entró", ancho: 13 }, { titulo: "Salió", ancho: 13 }, { titulo: "Minutos", ancho: 12, tipo: "numero" }, { titulo: "Tiempo", ancho: 16 },
      { titulo: "Páginas", ancho: 11, tipo: "numero" }, { titulo: "En qué partes", ancho: 60 }, { titulo: "Desde", ancho: 24 },
    ],
    filas: (rows as any[]).slice(0, TOPE_VISITAS).map((r) => {
      const v = ratoDeFila(r);
      return [quien.get(Number(r.user_id)), enExcel(v.dia), horaDe(iso(v.empezo)), horaDe(iso(v.ultima)), enMinutos(v.segundos), tiempoDe(v.segundos), v.paginas, susPartes(v.partes), susAparatos(v.aparatos)];
    }),
  };
  if (rows.length > TOPE_VISITAS) visitas.filas.push(["Hay más visitas: elige menos días para verlas todas."]);
  return crearExcel([personas, visitas]);
}

export function registerActividadRoutes(app: Express) {
  /** Solo la Administración, sin guardar en el navegador y con una frase clara si algo falla. */
  const ruta = (hacer: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response) => {
    if (!administra(req)) return res.sendStatus(403);
    res.setHeader("Cache-Control", "no-store");
    try {
      await hacer(req, res);
    } catch (err) {
      console.error("[actividad]", err);
      if (!res.headersSent) res.status(500).json({ message: "No se pudo ver la actividad. Prueba otra vez." });
    }
  };
  const fechas = (de: any): Fechas => {
    const hoy = diaDeLaSede();
    return leerFechas(de?.desde, de?.hasta, hoy) ?? { desde: hoy, hasta: hoy };
  };

  app.get("/api/admin/actividad", ruta(async (req, res) => res.json(await hacerActividad(fechas(req.query), req.query.equipo === "1"))));

  app.get("/api/admin/actividad/:id", ruta(async (req, res) => {
    const id = /^\d{1,9}$/.test(String(req.params.id)) ? Number(req.params.id) : 0;
    const a = id ? await actividadDe(id) : null;
    return a ? res.json(a) : res.status(404).json({ message: "Esa cuenta ya no existe." });
  }));

  app.post("/api/admin/actividad/excel", ruta(async (req, res) => {
    const f = fechas(req.body);
    const libro = await libroDeActividad(f, req.body?.equipo === true);
    res.setHeader("Content-Type", TIPO_EXCEL);
    res.setHeader("Content-Disposition", `attachment; filename="actividad-${f.desde === f.hasta ? f.desde : `${f.desde}-a-${f.hasta}`}.xlsx"`);
    res.send(libro);
  }));
}
