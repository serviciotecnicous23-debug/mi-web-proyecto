/**
 * El material que acompaña a la lectura de las lecciones (26-dic-2026): mapas del atlas y esquemas que ayudan a entender lo
 * que la lección ya enseña. Reglas (docs/academia.md, «El material de apoyo»):
 * - Va aparte de los bloques de la lección: no se narra, no cambia la grabación ni mueve lo que el alumno marcó en su cuaderno.
 * - Solo donde aclara algo de esa lección (un camino, un territorio, una lista que se nombra y no se explica). Si no aclara, no va.
 * - Los datos salen de la Biblia (con su cita) o de lo que la lección ya dice; lo discutido o aproximado se avisa.
 */
import type { ApoyoVista } from "@shared/academia-base";
import { armarMapa, MAPAS } from "./atlas/index";
import type { Bloque } from "./tipos";

/** `tras`: el número del bloque de la lectura después del cual va (−1: antes del primero). */
export type ApoyoDef =
  | { tras: number; mapa: string; capas?: readonly string[]; titulo?: string }
  | { tras: number; bloque: Extract<Bloque, { t: "lista" | "nota" | "linea" | "cuadro" | "pasos" }> };

export const APOYOS: Readonly<Record<string, readonly ApoyoDef[]>> = {
  // Panorama del Antiguo Testamento y del Nuevo
  "n2-panorama-at-2": [{ tras: 13, mapa: "patriarcas" }],
  "n2-panorama-at-3": [{ tras: 14, mapa: "exodo" }],
  "n2-panorama-at-4": [{ tras: 9, mapa: "reino-de-israel" }],
  "n2-panorama-at-6": [{ tras: 5, mapa: "exilio-y-regreso", capas: ["babilonia", "regreso"] }],
  "n2-panorama-nt-1": [{ tras: 3, mapa: "imperios", capas: ["persia", "grecia", "roma"], titulo: "Del imperio persa al romano" }],
  "n2-panorama-nt-3": [{ tras: 7, mapa: "tierra-de-jesus", capas: ["vida"], titulo: "La vida de Jesús, lugar por lugar" }],
  "n2-panorama-nt-4": [{ tras: 10, mapa: "viajes-de-pablo" }],
  "n2-panorama-nt-5": [{ tras: 3, mapa: "a-donde-iban-las-cartas", capas: ["pablo"] }],
  "n2-panorama-nt-6": [{ tras: 4, mapa: "siete-iglesias" }],

  // Métodos de estudio bíblico
  "n3-metodos-estudio-5": [{ tras: 4, mapa: "viajes-de-pablo", capas: ["primero"], titulo: "El primer viaje de Pablo" }],

  // Pentateuco y libros históricos
  "n3-pentateuco-historicos-1": [{ tras: 17, mapa: "patriarcas" }],
  "n3-pentateuco-historicos-2": [
    { tras: 6, mapa: "exodo", capas: ["salida"], titulo: "De Egipto al Sinaí" },
    { tras: 11, mapa: "tabernaculo" },
  ],
  "n3-pentateuco-historicos-3": [{ tras: 6, mapa: "exodo", capas: ["desierto"], titulo: "Del Sinaí a los campos de Moab" }],
  "n3-pentateuco-historicos-4": [{ tras: 6, mapa: "tierra-prometida" }],
  "n3-pentateuco-historicos-5": [{ tras: 17, mapa: "reino-de-israel" }],
  "n3-pentateuco-historicos-6": [{ tras: 14, mapa: "exilio-y-regreso", capas: ["regreso"], titulo: "Los caminos del regreso" }],

  // Los Evangelios y Hechos
  "n3-evangelios-hechos-3": [{ tras: 5, mapa: "pueblos-del-lago" }],
  "n3-evangelios-hechos-4": [{ tras: 2, mapa: "jerusalen-de-jesus", capas: ["semana"], titulo: "La última semana en Jerusalén" }],
  "n3-evangelios-hechos-5": [{ tras: 18, mapa: "de-jerusalen-a-antioquia" }],
  "n3-evangelios-hechos-6": [{ tras: 1, mapa: "viajes-de-pablo" }],

  // Historia de la iglesia
  "n3-historia-1-1": [{ tras: 13, mapa: "iglesia-antigua", capas: ["padres"], titulo: "La iglesia después de los apóstoles" }],
  "n3-historia-1-2": [{ tras: 5, mapa: "iglesia-antigua", capas: ["martires"], titulo: "Los mártires, lugar por lugar" }],
  "n3-historia-1-3": [{ tras: 11, mapa: "iglesia-antigua", capas: ["canon"], titulo: "Dónde se defendió la fe" }],
  "n3-historia-1-4": [{ tras: 9, mapa: "iglesia-antigua", capas: ["concilios"], titulo: "Los grandes concilios" }],
  "n3-historia-1-5": [{ tras: 10, mapa: "iglesia-antigua", capas: ["gracia"], titulo: "Agustín, los monjes y las misiones" }],
  "n4-historia-2-1": [{ tras: 3, mapa: "reforma", capas: ["lutero"], titulo: "Los lugares de Lutero" }],
  "n4-historia-2-2": [{ tras: 7, mapa: "reforma", capas: ["europa"], titulo: "La Reforma en otros países" }],

  // Profetas, epístolas y Apocalipsis
  "n4-poeticos-profeticos-5": [{ tras: 3, mapa: "imperios", capas: ["asiria", "babilonia", "persia"], titulo: "Los imperios del tiempo de los profetas" }],
  "n4-epistolas-apocalipsis-1": [{ tras: 1, mapa: "plan-de-romanos" }],
  "n4-epistolas-apocalipsis-3": [{ tras: 1, mapa: "a-donde-iban-las-cartas", capas: ["prision"], titulo: "El viaje de las cartas de la prisión" }],
  "n4-epistolas-apocalipsis-4": [{ tras: 6, mapa: "a-donde-iban-las-cartas", capas: ["pablo"] }],
  "n4-epistolas-apocalipsis-6": [{ tras: 4, mapa: "siete-iglesias" }],
  "n5-exegesis-1": [{ tras: 8, mapa: "plan-de-romanos" }],

  // Bíblicos avanzados
  "biblicos-avanzados-1-1": [{ tras: 6, mapa: "plan-de-romanos" }],
  "biblicos-avanzados-2-2": [{ tras: 8, mapa: "de-jerusalen-a-antioquia" }],
  "biblicos-avanzados-2-3": [{ tras: 2, mapa: "naciones-de-pentecostes" }],
  "biblicos-avanzados-2-5": [{ tras: 8, mapa: "viajes-de-pablo", capas: ["primero", "segundo", "tercero"], titulo: "Los tres viajes de Pablo" }],
  "biblicos-avanzados-2-6": [{ tras: 6, mapa: "viajes-de-pablo", capas: ["roma"], titulo: "El viaje de Pablo a Roma" }],
  "biblicos-avanzados-3-3": [{ tras: 7, mapa: "imperios", capas: ["babilonia", "persia", "grecia", "roma"], titulo: "Los imperios, de Babilonia a Roma" }],
  "biblicos-avanzados-3-4": [{ tras: 8, mapa: "siete-iglesias" }],
  "biblicos-avanzados-4-1": [{ tras: 9, mapa: "tierra-de-la-biblia" }],
  "biblicos-avanzados-4-2": [{ tras: 2, mapa: "patriarcas", capas: ["abraham"], titulo: "El camino de Abraham" }],
  "biblicos-avanzados-4-3": [{ tras: 9, mapa: "reino-de-israel", capas: ["dividido"], titulo: "Israel y Judá, los dos reinos" }],
  "biblicos-avanzados-4-4": [{ tras: 8, mapa: "exilio-y-regreso" }],
  "biblicos-avanzados-4-5": [{ tras: 7, mapa: "imperios", capas: ["persia", "grecia", "roma"], titulo: "Los imperios entre los dos testamentos" }],
  "biblicos-avanzados-4-6": [{ tras: 10, mapa: "tierra-de-jesus", capas: ["gobiernos"], titulo: "Quién gobernaba la tierra de Jesús" }],
  "biblicos-avanzados-5-6": [{ tras: 7, mapa: "jerusalen-de-jesus", capas: ["hallazgos"], titulo: "Los hallazgos en Jerusalén" }],

  // Teología de la adoración
  "alabanza-1-3": [{ tras: 1, mapa: "tabernaculo" }],
};

/** Los apoyos de una lección, listos para la página. */
export function apoyosDe(leccionId: string): ApoyoVista[] {
  return (APOYOS[leccionId] ?? []).map((a) => ("mapa" in a ? { tras: a.tras, mapa: armarMapa(MAPAS.get(a.mapa)!, a) } : { tras: a.tras, bloque: a.bloque }));
}
