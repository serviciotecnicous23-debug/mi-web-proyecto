/** Los puertos y las ciudades de «Los viajes de Pablo», y los tramos de mar que los unen (Hechos 13 al 28). */

/** `dicho` y `ref`: lo que pasó allí, en el orden en que lo cuenta el libro de los Hechos. */
export type Sitio = { nombre: string; dicho: string; ref: string };
const s = (nombre: string, dicho: string, ref: string): Sitio => ({ nombre, dicho, ref });
export const SITIOS: Record<string, Sitio> = {
  seleucia: s("Seleucia", "", "Hechos 13:4"),
  salamina: s("Salamina", "La palabra de Dios se anuncia en las sinagogas", "Hechos 13:5"),
  pafos: s("Pafos", "Cree Sergio Paulo, el procónsul", "Hechos 13:12"),
  perge: s("Perge", "La palabra se predica en Perge", "Hechos 14:25"),
  "antioquia-pisidia": s("Antioquía de Pisidia", "Casi toda la ciudad se junta para oír la palabra", "Hechos 13:44"),
  iconio: s("Iconio", "Cree una gran multitud de judíos y de griegos", "Hechos 14:1"),
  listra: s("Listra", "Un cojo de nacimiento salta y anda", "Hechos 14:10"),
  derbe: s("Derbe", "Se hacen muchos discípulos", "Hechos 14:21"),
  atalia: s("Atalia", "", "Hechos 14:25"),
  antioquia: s("Antioquía de Siria", "Reúnen a la iglesia y cuentan lo que Dios ha hecho", "Hechos 14:27"),
  troas: s("Troas", "", "Hechos 16:8"),
  filipos: s("Filipos", "Cree Lidia, y después el carcelero con toda su casa", "Hechos 16:34"),
  tesalonica: s("Tesalónica", "Jasón te recibe en su casa", "Hechos 17:7"),
  berea: s("Berea", "Escudriñan cada día las Escrituras", "Hechos 17:11"),
  atenas: s("Atenas", "Creen Dionisio y una mujer llamada Dámaris", "Hechos 17:34"),
  corinto: s("Corinto", "Cree Crispo con toda su casa, y muchos de los corintios", "Hechos 18:8"),
  cencrea: s("Cencrea", "", "Hechos 18:18"),
  efeso: s("Éfeso", "Todos los que viven en Asia oyen la palabra", "Hechos 19:10"),
  colosas: s("Colosas", "Epafras les enseña el evangelio", "Colosenses 1:7"),
  laodicea: s("Laodicea", "Pablo manda saludos a los hermanos de aquí", "Colosenses 4:15"),
  ason: s("Asón", "", "Hechos 20:13"),
  mileto: s("Mileto", "Vienen los ancianos de Éfeso, y oran todos de rodillas", "Hechos 20:36"),
  tiro: s("Tiro", "Oran contigo de rodillas en la playa", "Hechos 21:5"),
  tolemaida: s("Tolemaida", "Saludas a los hermanos, y te quedas con ellos un día", "Hechos 21:7"),
  cesarea: s("Cesarea", "Te hospeda Felipe el evangelista", "Hechos 21:8"),
  jerusalen: s("Jerusalén", "Los hermanos te reciben con gozo", "Hechos 21:17"),
  sidon: s("Sidón", "Los amigos te reciben y te atienden", "Hechos 27:3"),
  mira: s("Mira", "El centurión halla una nave que va para Italia", "Hechos 27:6"),
  "buenos-puertos": s("Buenos Puertos", "Pablo avisa que el viaje será peligroso", "Hechos 27:10"),
  lasea: s("Lasea", "En Creta, Tito establecerá ancianos en cada ciudad", "Tito 1:5"),
  malta: s("Malta", "Sana el padre de Publio, y después otros enfermos de la isla", "Hechos 28:8"),
  puteoli: s("Puteoli", "Hallas hermanos, y te ruegan que te quedes siete días", "Hechos 28:14"),
  foro: s("Foro de Apio", "Los hermanos de Roma salen a recibirte", "Hechos 28:15"),
  tabernas: s("Las Tres Tabernas", "Al verlos, das gracias a Dios y cobras aliento", "Hechos 28:15"),
  roma: s("Roma", "Predicas el reino de Dios abiertamente y sin impedimento", "Hechos 28:31"),
};

export type Mar = "manana" | "dia" | "tarde" | "noche" | "tempestad";
/** Quién sube al barco por el camino, y en qué ayuda: ver `AMIGOS` en viajes.ts. */
export type Amigo = "bernabe" | "timoteo" | "lidia" | "priscila" | "lucas";
/** `pueblos`: a dónde llega la luz, y con cuántas casas: el puerto primero y después tierra adentro. `con`: de qué está hecho el mar. */
export type Tramo = { de: string; a: string; largo: number; mar: Mar; con: string[]; amigos: Amigo[]; pueblos: readonly (readonly [sitio: string, casas: number])[] };
const t = (de: string, a: string, largo: number, mar: Mar, con: string, amigos: Amigo[], ...pueblos: (readonly [string, number])[]): Tramo => ({ de, a, largo, mar, con: con.split("|"), amigos, pueblos });
export const TRAMOS: Record<string, Tramo> = {
  salamina: t("seleucia", "salamina", 430, "manana", "estela|corona|delfines|dos", ["bernabe"], ["salamina", 26], ["pafos", 24]),
  perge: t("pafos", "perge", 470, "dia", "estela|corona|zigzag|delfines|arena|dos", ["bernabe"], ["perge", 13], ["antioquia-pisidia", 13], ["iconio", 13], ["listra", 12], ["derbe", 12]),
  antioquia: t("atalia", "antioquia", 440, "tarde", "estela|corona|nave|troncos|delfines|dos", ["bernabe"], ["antioquia", 60]),
  filipos: t("troas", "filipos", 520, "manana", "estela|zigzag|paso|corona|delfines|nave", ["timoteo", "lucas"], ["filipos", 21], ["tesalonica", 21], ["berea", 18]),
  atenas: t("berea", "atenas", 520, "dia", "zigzag|paso|arena|corona|remolino|dos|estela", ["lidia"], ["atenas", 36], ["corinto", 38]),
  efeso: t("cencrea", "efeso", 520, "tarde", "estela|nave|remolino|corona|troncos|dos|zigzag", ["priscila"], ["efeso", 30], ["laodicea", 15], ["colosas", 14]),
  mileto: t("ason", "mileto", 520, "manana", "paso|zigzag|corona|arena|delfines|dos", ["timoteo", "lucas"], ["mileto", 62]),
  tiro: t("mileto", "tiro", 540, "dia", "nave|remolino|estela|troncos|paso|corona", ["lucas"], ["tiro", 35], ["tolemaida", 28]),
  cesarea: t("tolemaida", "cesarea", 400, "tarde", "estela|arena|corona|nave|zigzag", ["lucas"], ["cesarea", 18], ["jerusalen", 36]),
  mira: t("cesarea", "mira", 470, "dia", "nave|troncos|zigzag|corona|remolino|dos", ["lucas"], ["mira", 48]),
  creta: t("mira", "buenos-puertos", 480, "tarde", "troncos|remolino|paso|zigzag|arena|corona", ["priscila", "lucas"], ["buenos-puertos", 30], ["lasea", 26]),
  malta: t("buenos-puertos", "malta", 600, "tempestad", "olas|rayos|troncos|olas|zigzag|rayos", ["lucas", "timoteo"], ["malta", 54]),
  puteoli: t("malta", "puteoli", 540, "noche", "estela|paso|corona|remolino|nave|delfines|dos", ["lucas", "timoteo"], ["puteoli", 14], ["foro", 10], ["tabernas", 10], ["roma", 40]),
};
/** Los siete capítulos, y el viaje entero, con sus tramos más cortos. */
export const VIAJES: { tramos: string[]; corta?: number }[] = [
  { tramos: ["salamina"] },
  { tramos: ["perge", "antioquia"] },
  { tramos: ["filipos"] },
  { tramos: ["atenas"] },
  { tramos: ["efeso"] },
  { tramos: ["mileto", "tiro", "cesarea"] },
  { tramos: ["mira", "creta", "malta", "puteoli"] },
  { tramos: ["salamina", "perge", "filipos", "atenas", "efeso", "tiro", "malta", "puteoli"], corta: 0.62 },
];
