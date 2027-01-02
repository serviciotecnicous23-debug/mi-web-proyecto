/**
 * Lo que la Administración lee de quién oye la radio (shared/radio-escucha.ts): el país, por la hora del aparato, y los ratos de
 * cada persona juntos. Va aparte, con «cabina» en el nombre, para que estos nombres no entren en los catálogos de idiomas.
 */
import { SIGUE_OYENDO, type AparatoDeEscucha } from "./radio-escucha";

// ---------------------------------------------------------------- el país, por la hora del aparato

const enEEUU = (donde: string, zonas: string) => zonas.split(" ").map((z) => [z, donde] as const);
const america = (pais: string, zonas: string) => zonas.split(" ").map((z) => [`America/${z}`, pais] as const);

const ZONAS = new Map<string, string>([
  ...enEEUU("Texas y el centro de EE. UU.", "America/Chicago America/Menominee America/Indiana/Knox America/Indiana/Tell_City America/North_Dakota/Center America/North_Dakota/New_Salem America/North_Dakota/Beulah America/Knox_IN US/Central US/Indiana-Starke CST6CDT"),
  ...enEEUU("El este de EE. UU.", "America/New_York America/Detroit America/Kentucky/Louisville America/Kentucky/Monticello America/Louisville America/Indianapolis America/Fort_Wayne America/Indiana/Indianapolis America/Indiana/Vincennes America/Indiana/Winamac America/Indiana/Marengo America/Indiana/Petersburg America/Indiana/Vevay US/Eastern US/East-Indiana US/Michigan EST5EDT EST"),
  ...enEEUU("Las montañas de EE. UU.", "America/Denver America/Boise America/Shiprock US/Mountain MST7MDT"),
  ...enEEUU("Arizona", "America/Phoenix US/Arizona MST"),
  ...enEEUU("California y el oeste de EE. UU.", "America/Los_Angeles US/Pacific PST8PDT"),
  ...enEEUU("Alaska", "America/Anchorage America/Juneau America/Sitka America/Metlakatla America/Yakutat America/Nome America/Adak America/Atka US/Alaska US/Aleutian"),
  ...enEEUU("Hawái", "Pacific/Honolulu US/Hawaii HST"),
  ...america("México", "Mexico_City Monterrey Merida Cancun Matamoros Chihuahua Ciudad_Juarez Ojinaga Mazatlan Bahia_Banderas Hermosillo Tijuana Santa_Isabel Ensenada"),
  ...america("Guatemala", "Guatemala"),
  ...america("El Salvador", "El_Salvador"),
  ...america("Honduras", "Tegucigalpa"),
  ...america("Nicaragua", "Managua"),
  ...america("Costa Rica", "Costa_Rica"),
  ...america("Panamá", "Panama"),
  ...america("Belice", "Belize"),
  ...america("Cuba", "Havana"),
  ...america("República Dominicana", "Santo_Domingo"),
  ...america("Puerto Rico", "Puerto_Rico"),
  ...america("Haití", "Port-au-Prince"),
  ...america("Jamaica", "Jamaica"),
  ...america("Las Bahamas", "Nassau"),
  ...america("Barbados", "Barbados"),
  ...america("Trinidad y Tobago", "Port_of_Spain"),
  ...america("Aruba", "Aruba"),
  ...america("Curazao", "Curacao Kralendijk Lower_Princes"),
  ...america("El Caribe", "Anguilla Antigua Cayman Dominica Grand_Turk Grenada Guadeloupe Marigot Martinique Montserrat St_Barthelemy St_Kitts St_Lucia St_Thomas St_Vincent Tortola Virgin"),
  ...america("Colombia", "Bogota"),
  ...america("Venezuela", "Caracas"),
  ...america("Ecuador", "Guayaquil"),
  ["Pacific/Galapagos", "Ecuador"],
  ...america("Perú", "Lima"),
  ...america("Bolivia", "La_Paz"),
  ...america("Chile", "Santiago Punta_Arenas Coyhaique"),
  ["Pacific/Easter", "Chile"],
  ...america("Argentina", "Buenos_Aires Cordoba Mendoza Catamarca Jujuy Rosario"),
  ...america("Uruguay", "Montevideo"),
  ...america("Paraguay", "Asuncion"),
  ...america("Brasil", "Sao_Paulo Fortaleza Recife Manaus Bahia Belem Maceio Porto_Velho Boa_Vista Cuiaba Campo_Grande Araguaina Noronha Santarem Rio_Branco Eirunepe Porto_Acre"),
  ...america("Guyana", "Guyana"),
  ...america("Surinam", "Paramaribo"),
  ...america("Guayana Francesa", "Cayenne"),
  ...america("Canadá", "Toronto Montreal Vancouver Edmonton Calgary Winnipeg Halifax St_Johns Regina Moncton Glace_Bay Goose_Bay Iqaluit Whitehorse Dawson Yellowknife Rankin_Inlet Resolute Swift_Current Atikokan Blanc-Sablon Cambridge_Bay Creston Dawson_Creek Fort_Nelson Inuvik Nipigon Pangnirtung Rainy_River Thunder_Bay"),
  ...america("Groenlandia", "Godthab Nuuk Danmarkshavn Scoresbysund Thule"),
  ["Europe/Madrid", "España"],
  ["Atlantic/Canary", "España"],
  ["Africa/Ceuta", "España"],
]);

const REGIONES: Record<string, string> = { Europe: "Europa", Africa: "África", Asia: "Asia", Australia: "Oceanía", Pacific: "Oceanía", America: "América", Atlantic: "Una isla del Atlántico", Indian: "Una isla del Índico" };

/** «Colombia», «Texas y el centro de EE. UU.»… Vacío si no se sabe. */
export function paisDeZona(zona: string): string {
  if (!zona) return "";
  if (zona.startsWith("America/Argentina/")) return "Argentina";
  return ZONAS.get(zona) ?? REGIONES[zona.split("/")[0]] ?? "";
}

// ---------------------------------------------------------------- juntar los ratos de cada persona

export type RatoGuardado = {
  huella: string;
  userId: number | null;
  /** Nombre de su cuenta, si oyó entrando con ella. */
  cuenta: string;
  /** El nombre y el lugar que dejó al escribir, mientras exista su conversación. */
  nombre: string;
  lugar: string;
  zona: string;
  tipo: AparatoDeEscucha;
  sistema: string;
  empezo: number;
  ultima: number;
  segundos: number;
  fin: boolean;
};

const DIA = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));

/** Hasta cuándo sonó un rato (si sigue oyendo, hasta ahora). */
export const hastaCuando = (r: Pick<RatoGuardado, "empezo" | "ultima" | "segundos" | "fin">, ahora: number) =>
  !r.fin && ahora - r.ultima < SIGUE_OYENDO ? ahora : r.empezo + r.segundos * 1000;

/** Las personas que oyeron entre `de` y `a`, de más a menos rato. Quien entró con su cuenta o dejó su nombre va primero. */
export function personasQueOyeron(ratos: readonly RatoGuardado[], de: number, a: number, ahora = Date.now()) {
  // lo que se sabe de cada aparato vale para todos sus ratos
  const deAparato = new Map<string, { userId: number | null; cuenta: string; nombre: string; lugar: string }>();
  for (const r of ratos) {
    const x = deAparato.get(r.huella) ?? deAparato.set(r.huella, { userId: null, cuenta: "", nombre: "", lugar: "" }).get(r.huella)!;
    if (r.userId) Object.assign(x, { userId: r.userId, cuenta: r.cuenta });
    if (r.nombre) Object.assign(x, { nombre: r.nombre, lugar: r.lugar });
  }
  const personas = new Map<string, { quienEs: { userId: number | null; cuenta: string; nombre: string; lugar: string }; ultimo: RatoGuardado; ratos: [number, number][]; ahora: boolean; dias: Set<string> }>();
  for (const r of ratos) {
    const desde = Math.max(de, r.empezo), hasta = Math.min(a, hastaCuando(r, ahora));
    const sigue = !r.fin && ahora - r.ultima < SIGUE_OYENDO;
    // (un rato de cero segundos es alguien que le dio al play y lo quitó)
    if (hasta - desde < 1000 && !(sigue && r.empezo <= a && ahora >= de)) continue;
    const q = deAparato.get(r.huella)!;
    const clave = q.userId ? `c${q.userId}` : q.nombre ? `n${q.nombre.toLowerCase()}|${q.lugar.toLowerCase()}` : `a${r.huella.slice(0, 16)}`;
    const p = personas.get(clave) ?? personas.set(clave, { quienEs: q, ultimo: r, ratos: [], ahora: false, dias: new Set() }).get(clave)!;
    p.ratos.push([desde, Math.max(desde, hasta)]);
    p.dias.add(DIA(desde));
    if (r.empezo >= p.ultimo.empezo) p.ultimo = r;
    p.ahora ||= sigue;
  }
  return [...personas].map(([clave, p]) => {
    let s = 0, fin = 0;
    // (con dos aparatos a la vez, ese rato cuenta una sola vez)
    for (const [x, y] of [...p.ratos].sort((m, n) => m[0] - n[0])) {
      s += Math.max(0, y - Math.max(x, fin));
      fin = Math.max(fin, y);
    }
    const pais = paisDeZona(p.ultimo.zona);
    const { userId, cuenta, nombre, lugar } = p.quienEs;
    return {
      clave,
      quien: (userId && cuenta) || nombre || (pais ? `Oyente de ${pais}` : "Un oyente"),
      conocido: userId && cuenta ? ("cuenta" as const) : nombre ? ("nombre" as const) : null,
      lugar,
      pais,
      tipo: p.ultimo.tipo,
      sistema: p.ultimo.sistema,
      s: Math.round(s / 1000),
      de: Math.min(...p.ratos.map((x) => x[0])),
      hasta: fin,
      veces: p.ratos.length,
      dias: p.dias.size,
      ahora: p.ahora,
    };
  }).sort((x, y) => Number(!!y.conocido) - Number(!!x.conocido) || y.s - x.s);
}
