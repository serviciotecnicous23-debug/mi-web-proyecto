/**
 * El atlas de la academia: los mapas que acompañan a las lecciones, armados para la página. Cada mapa se escribe una vez
 * (con sus capas) y cada lección dice en server/academia/apoyos.ts cuáles capas usa.
 */
import { encuadreDe, type Coordenada, type LugarVista, type MapaVista } from "@shared/academia-atlas";
import { citaVisible, enlaceBiblia, parsearCita } from "@shared/citas";
import { EXILIO, EXODO, PATRIARCAS, REINO, TIERRA_PROMETIDA } from "./antiguo-testamento";
import { IGLESIA_ANTIGUA, REFORMA } from "./historia-iglesia";
import { CARTAS, HECHOS_1_12, PENTECOSTES, PLAN_DE_ROMANOS, SIETE_IGLESIAS } from "./iglesia-primera";
import { IMPERIOS } from "./imperios";
import { JERUSALEN } from "./jerusalen";
import { LUGARES } from "./lugares";
import { MUEBLES, TABERNACULO } from "./tabernaculo";
import { PUEBLOS_DEL_LAGO, TIERRA_DE_JESUS, TIERRA_DE_LA_BIBLIA } from "./tierra-de-israel";
import type { LugarDef, MapaDef, PuntoCamino } from "./tipos";
import { VIAJES_DE_PABLO } from "./viajes-de-pablo";

export const MAPAS: ReadonlyMap<string, MapaDef> = new Map([VIAJES_DE_PABLO, HECHOS_1_12, PENTECOSTES, CARTAS, PLAN_DE_ROMANOS, SIETE_IGLESIAS, TIERRA_DE_LA_BIBLIA, TIERRA_DE_JESUS, PUEBLOS_DEL_LAGO, PATRIARCAS, EXODO, TIERRA_PROMETIDA, REINO, EXILIO, IMPERIOS, JERUSALEN, TABERNACULO, IGLESIA_ANTIGUA, REFORMA].map((m) => [m.id, m]));

const TODOS: Record<string, LugarDef> = { ...LUGARES, ...MUEBLES };
export const lugarPorId = (id: string): LugarDef | undefined => TODOS[id];
export const enCoordenadas = (p: PuntoCamino): Coordenada => (typeof p === "string" ? TODOS[p].en : p);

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
      return { id, nombre: l.nombre, en: l.en, clase: l.clase ?? "ciudad", ...(l.dudoso ? { dudoso: true } : {}), ...(l.medio ? { medio: l.medio } : {}), ...(anclas.has(id) ? { ancla: true } : {}) };
    }),
    rotulos: m.rotulos.filter(deCapa),
    zonas: (m.zonas ?? []).filter(deCapa),
    trazos: (m.trazos ?? []).filter(deCapa),
    ...(m.plano ? { plano: m.plano } : {}),
    capas: capas.map((c) => ({
      id: c.id,
      nombre: c.nombre,
      resumen: c.resumen,
      ...(c.aviso ?? m.aviso ? { aviso: c.aviso ?? m.aviso } : {}),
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
        ...(p.zonas ? { zonas: p.zonas } : {}),
      })),
    })),
  };
}

/**
 * El mapa de una práctica: el fondo de uno del atlas, encuadrado en unos pocos lugares para tocar, sin nada que dé la
 * respuesta. Los lugares van por su nombre: en el orden en que se escribieron, los que responden quedaban primero para el
 * teclado y el lector de pantalla.
 */
export function armarMapaParaTocar({ mapa, lugares }: { mapa: string; lugares: readonly string[] }): MapaVista {
  const m = MAPAS.get(mapa)!;
  return {
    id: m.id,
    titulo: m.titulo,
    alt: "",
    proporcion: m.proporcion ?? 0.9,
    lugares: lugares
      .map((id) => { const l = lugarPorId(id)!; return { id, nombre: l.nombre, en: l.en, clase: l.clase ?? "ciudad" }; })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    rotulos: m.rotulos.filter((r) => !r.capa),
    zonas: [],
    trazos: [],
    ...(m.plano ? { plano: m.plano } : {}),
    // (sin aire: el teléfono le deja a cada lado lo que piden sus letreros)
    capas: [{ id: "practica", nombre: "", resumen: "", vista: encuadreDe(lugares.map((id) => lugarPorId(id)!.en), 0, m.plano ? 0.01 : 1), paradas: [], ruta: false }],
  };
}
