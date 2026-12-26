/**
 * El atlas de la academia: los mapas que acompañan a las lecciones, armados para la página. Cada mapa se escribe una vez
 * (con sus capas) y cada lección dice en server/academia/apoyos.ts cuáles capas usa.
 */
import type { Coordenada, LugarVista, MapaVista } from "@shared/academia-atlas";
import { citaVisible, enlaceBiblia, parsearCita } from "@shared/citas";
import { CARTAS, HECHOS_1_12, PENTECOSTES, PLAN_DE_ROMANOS, SIETE_IGLESIAS } from "./iglesia-primera";
import { LUGARES, type LugarId } from "./lugares";
import type { LugarDef, MapaDef, PuntoCamino } from "./tipos";
import { VIAJES_DE_PABLO } from "./viajes-de-pablo";

export const MAPAS: ReadonlyMap<string, MapaDef> = new Map([VIAJES_DE_PABLO, HECHOS_1_12, PENTECOSTES, CARTAS, PLAN_DE_ROMANOS, SIETE_IGLESIAS].map((m) => [m.id, m]));

export const lugarPorId = (id: string): LugarDef | undefined => (LUGARES as Record<string, LugarDef>)[id];
export const enCoordenadas = (p: PuntoCamino): Coordenada => (typeof p === "string" ? LUGARES[p as LugarId].en : p);

/** Todos los lugares que nombra un mapa (los de sus paradas, los de paso y las anclas). */
export function lugaresDe(m: MapaDef, capas = m.capas): string[] {
  return [...new Set([...(m.anclas ?? []), ...capas.flatMap((c) => c.paradas.flatMap((p) => [...p.lugares, ...(p.depaso ?? [])]))])];
}

/** El mapa como lo recibe la página, con todas sus capas o solo las que pide la lección (en ese orden). */
export function armarMapa(m: MapaDef, pide?: { capas?: readonly string[]; titulo?: string }): MapaVista {
  const capas = pide?.capas ? pide.capas.map((id) => m.capas.find((c) => c.id === id)!).filter(Boolean) : m.capas;
  const anclas = new Set(m.anclas ?? []);
  const deCapa = (z: { capa?: string }) => !z.capa || capas.some((c) => c.id === z.capa);
  return {
    id: m.id,
    titulo: pide?.titulo ?? m.titulo,
    alt: m.alt,
    proporcion: m.proporcion ?? 0.9,
    lugares: lugaresDe(m, capas).map((id): LugarVista => {
      const l = lugarPorId(id)!;
      return { id, nombre: l.nombre, en: l.en, clase: l.clase ?? "ciudad", ...(l.dudoso ? { dudoso: true } : {}), ...(anclas.has(id) ? { ancla: true } : {}) };
    }),
    rotulos: m.rotulos,
    zonas: (m.zonas ?? []).filter(deCapa),
    trazos: (m.trazos ?? []).filter(deCapa),
    capas: capas.map((c) => ({
      id: c.id,
      nombre: c.nombre,
      resumen: c.resumen,
      vista: c.vista,
      ruta: c.ruta !== false,
      paradas: c.paradas.map((p) => ({
        titulo: p.titulo,
        texto: p.texto,
        refs: p.refs.map((r) => {
          const cita = parsearCita(r);
          return cita ? { ref: citaVisible(cita), enlace: enlaceBiblia(cita) } : { ref: r, enlace: null };
        }),
        lugares: p.lugares,
        depaso: p.depaso ?? [],
        tramos: (p.tramos ?? []).map((t) => ({ linea: t.por.map(enCoordenadas), ...(t.mar ? { mar: true } : {}), ...(t.aprox ? { aprox: true } : {}) })),
        ...(p.vista ? { vista: p.vista } : {}),
      })),
    })),
    ...(m.aviso ? { aviso: m.aviso } : {}),
  };
}
