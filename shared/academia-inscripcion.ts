/**
 * La ficha de inscripción en la academia (docs/academia.md, «La inscripción»): sus campos, sus opciones y su
 * validación. Es la misma en el navegador (el asistente de inscripción marca los errores al instante) y en el servidor
 * (que la vuelve a comprobar antes de guardarla). No importa nada en tiempo de ejecución.
 */
import type { MatriculaInfo } from "./academia";

export const PAISES = [
  "Estados Unidos", "México", "Guatemala", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panamá", "Cuba",
  "Puerto Rico", "República Dominicana", "Venezuela", "Colombia", "Ecuador", "Perú", "Bolivia", "Chile", "Argentina",
  "Paraguay", "Uruguay", "Brasil", "España", "Canadá", "Otro",
] as const;

type Opcion = { id: string; texto: string };

export const TIEMPO_FE: readonly Opcion[] = [
  { id: "conociendo", texto: "Estoy conociendo la fe" },
  { id: "menos-1", texto: "Menos de 1 año" },
  { id: "1-3", texto: "De 1 a 3 años" },
  { id: "3-10", texto: "De 3 a 10 años" },
  { id: "mas-10", texto: "Más de 10 años" },
];

export const BAUTISMO: readonly Opcion[] = [
  { id: "si", texto: "Sí, ya me bauticé" },
  { id: "no", texto: "Todavía no" },
  { id: "quiero", texto: "Quiero bautizarme" },
];

export const COMO_CONOCIO: readonly Opcion[] = [
  { id: "iglesia", texto: "Mi iglesia" },
  { id: "amigo", texto: "Un amigo o un familiar" },
  { id: "redes", texto: "Las redes sociales" },
  { id: "radio", texto: "La radio" },
  { id: "web", texto: "La web del ministerio" },
  { id: "otro", texto: "Otro" },
];

export const etiquetaDe = (lista: readonly Opcion[], id: string) => lista.find((o) => o.id === id)?.texto ?? "";

/** La edad mínima para inscribirse por su cuenta (con la fecha de nacimiento, que es opcional). */
export const EDAD_MINIMA = 13;

export const LIMITES = { nombre: 60, ciudad: 60, telefono: 24, iglesia: 80, pastor: 80, ministerio: 120, espera: 500 } as const;

export type FichaInscripcion = {
  /** Nombres y apellidos tal como saldrán en los certificados. */
  nombres: string;
  apellidos: string;
  pais: string;
  ciudad: string;
  /** Teléfono o WhatsApp (opcional). */
  telefono: string;
  /** AAAA-MM-DD o vacío (opcional). */
  nacimiento: string;
  /** Una iglesia aliada del ministerio (o null). */
  iglesiaId: number | null;
  /** Otra iglesia, si no es aliada. */
  iglesiaOtra: string;
  pastor: string;
  tiempoFe: string;
  bautismo: string;
  ministerio: string;
  comoConocio: string;
  /** Qué espera aprender. */
  espera: string;
};

export const FICHA_VACIA: FichaInscripcion = {
  nombres: "", apellidos: "", pais: "", ciudad: "", telefono: "", nacimiento: "", iglesiaId: null, iglesiaOtra: "", pastor: "",
  tiempoFe: "", bautismo: "", ministerio: "", comoConocio: "", espera: "",
};

/** La ficha como la devuelve el servidor: con el nombre de la iglesia aliada, la foto del carné y sus fechas. */
export type FichaVista = FichaInscripcion & { iglesiaNombre: string | null; foto: string | null; creada: string; actualizada: string };

export type IglesiaOpcion = { id: number; nombre: string; lugar: string };

/** Lo que pide el asistente de inscripción (GET /api/academia/inscripcion). */
export type InscripcionEstado = {
  ficha: FichaVista | null;
  /** La matrícula (null si todavía no se inscribió). */
  matricula: MatriculaInfo | null;
  iglesias: IglesiaOpcion[];
  /** Lo que ya se sabe de la cuenta, para no escribirlo dos veces. */
  sugerida: FichaInscripcion;
  /** Su nombre ya figura en certificados: solo lo corrige la Dirección académica. */
  nombreFijo: boolean;
  reglamento: string;
};

export type ErroresFicha = Partial<Record<keyof FichaInscripcion, string>>;

const PARTICULAS = new Set(["de", "del", "la", "las", "los", "y", "e", "da", "das", "do", "dos", "van", "von"]);

/** «luis alberto» o «LUIS ALBERTO» → «Luis Alberto» (si viene con mayúsculas y minúsculas, se respeta). */
export function nombrePropio(s: string): string {
  const limpio = s.normalize("NFC").replace(/\s+/g, " ").trim();
  const letras = limpio.replace(/[^\p{L}]/gu, "");
  if (letras.length < 2) return limpio;
  const minusculas = letras === letras.toLocaleLowerCase("es");
  const mayusculas = letras === letras.toLocaleUpperCase("es");
  if (!minusculas && !mayusculas) return limpio;
  return limpio
    .toLocaleLowerCase("es")
    .split(" ")
    .map((p, i) => (i > 0 && PARTICULAS.has(p) ? p : p.replace(/(^|[-'’])(\p{L})/gu, (_, antes: string, letra: string) => antes + letra.toLocaleUpperCase("es"))))
    .join(" ");
}

/** Nombres y apellidos juntos: el nombre de los documentos. */
export const nombreCompleto = (f: Pick<FichaInscripcion, "nombres" | "apellidos">) => `${f.nombres} ${f.apellidos}`.replace(/\s+/g, " ").trim();

/**
 * Un nombre de la cuenta («Luis Rodríguez») repartido en nombres y apellidos, como sugerencia: con 3 palabras se
 * supone un nombre y dos apellidos; con 4, dos y dos. La persona lo corrige en la ficha.
 */
export function repartirNombre(nombre: string): { nombres: string; apellidos: string } {
  const ps = nombrePropio(nombre).split(" ").filter(Boolean);
  if (ps.length < 2 || ps.length > 4) return { nombres: ps.join(" "), apellidos: "" };
  const n = ps.length === 4 ? 2 : 1;
  return { nombres: ps.slice(0, n).join(" "), apellidos: ps.slice(n).join(" ") };
}

const CONTROL = /[\u0000-\u001f\u007f]/g;
const linea = (v: unknown, max: number) => (typeof v === "string" ? v.normalize("NFC").replace(CONTROL, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");
const parrafo = (v: unknown, max: number) =>
  typeof v === "string"
    ? v.normalize("NFC").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, max)
    : "";
const NOMBRE_VALIDO = /^\p{L}[\p{L}\p{M}'’. -]*$/u;

/** Unos nombres o unos apellidos limpios y bien escritos, o el error (`que`: «tus nombres», «los apellidos»…). */
export function limpiarNombre(valor: unknown, que: string): { valor: string; error: string | null } {
  const v = nombrePropio(linea(valor, LIMITES.nombre + 20));
  const Que = que.charAt(0).toUpperCase() + que.slice(1);
  if (!v) return { valor: v, error: `Escribe ${que}.` };
  if (v.length < 2) return { valor: v, error: `${Que} parecen incompletos.` };
  if (v.length > LIMITES.nombre) return { valor: v, error: `Usa hasta ${LIMITES.nombre} letras.` };
  if (!NOMBRE_VALIDO.test(v)) return { valor: v, error: "Usa solo letras (sin números ni símbolos)." };
  return { valor: v, error: null };
}

/** La edad cumplida en una fecha. */
export function edadEn(nacimiento: string, hoy: Date): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nacimiento);
  if (!m) return null;
  const [a, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const f = new Date(Date.UTC(a, mes - 1, dia));
  if (f.getUTCFullYear() !== a || f.getUTCMonth() !== mes - 1 || f.getUTCDate() !== dia) return null;
  let edad = hoy.getUTCFullYear() - a;
  if (hoy.getUTCMonth() + 1 < mes || (hoy.getUTCMonth() + 1 === mes && hoy.getUTCDate() < dia)) edad--;
  return edad;
}

/**
 * Limpia y valida la ficha. Obligatorios: nombres, apellidos, país y el tiempo en la fe. Lo demás es opcional, pero si
 * se escribe tiene que tener sentido (un teléfono con sus dígitos, una fecha real).
 */
export function validarFicha(entrada: unknown, hoy = new Date()): { ok: true; ficha: FichaInscripcion } | { ok: false; errores: ErroresFicha } {
  const e = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  const errores: ErroresFicha = {};
  const nombre = (campo: "nombres" | "apellidos", que: string) => {
    const { valor, error } = limpiarNombre(e[campo], `tus ${que}`);
    if (error) errores[campo] = error;
    return valor;
  };
  const nombres = nombre("nombres", "nombres");
  const apellidos = nombre("apellidos", "apellidos");

  const pais = linea(e.pais, 40);
  if (!pais) errores.pais = "Elige tu país.";
  else if (!(PAISES as readonly string[]).includes(pais)) errores.pais = "Elige un país de la lista.";

  const ciudad = linea(e.ciudad, LIMITES.ciudad);

  const telefono = linea(e.telefono, LIMITES.telefono + 10);
  if (telefono) {
    const digitos = telefono.replace(/\D/g, "").length;
    if (telefono.length > LIMITES.telefono || !/^[+(\d][\d\s().-]*$/.test(telefono) || digitos < 7 || digitos > 15) {
      errores.telefono = "Escribe un teléfono válido, con su código de país si es de fuera (por ejemplo, +1 512 555 0123).";
    }
  }

  const nacimiento = linea(e.nacimiento, 10);
  if (nacimiento) {
    const edad = edadEn(nacimiento, hoy);
    if (edad == null || Number(nacimiento.slice(0, 4)) < 1900) errores.nacimiento = "Escribe una fecha válida.";
    else if (edad < 0) errores.nacimiento = "Esa fecha todavía no llega.";
    else if (edad < EDAD_MINIMA) errores.nacimiento = `Para inscribirte por tu cuenta necesitas tener ${EDAD_MINIMA} años o más. Pide a tu papá, a tu mamá o a tu maestro que te acompañe.`;
    else if (edad > 110) errores.nacimiento = "Revisa el año de la fecha.";
  }

  const id = Number(e.iglesiaId);
  const iglesiaId = Number.isInteger(id) && id > 0 ? id : null;
  const iglesiaOtra = iglesiaId ? "" : linea(e.iglesiaOtra, LIMITES.iglesia);
  const pastor = nombrePropio(linea(e.pastor, LIMITES.pastor));

  const opcion = (campo: "tiempoFe" | "bautismo" | "comoConocio", lista: readonly Opcion[]) => {
    const v = linea(e[campo], 20);
    if (v && !lista.some((o) => o.id === v)) errores[campo] = "Elige una opción de la lista.";
    return lista.some((o) => o.id === v) ? v : "";
  };
  const tiempoFe = opcion("tiempoFe", TIEMPO_FE);
  if (!tiempoFe && !errores.tiempoFe) errores.tiempoFe = "Elige cuánto tiempo llevas en la fe.";
  const bautismo = opcion("bautismo", BAUTISMO);
  const comoConocio = opcion("comoConocio", COMO_CONOCIO);

  const ministerio = linea(e.ministerio, LIMITES.ministerio);
  const espera = parrafo(e.espera, LIMITES.espera);

  if (Object.keys(errores).length) return { ok: false, errores };
  return {
    ok: true,
    ficha: { nombres, apellidos, pais, ciudad, telefono, nacimiento, iglesiaId, iglesiaOtra, pastor, tiempoFe, bautismo, ministerio, comoConocio, espera },
  };
}

/** Las zonas horarias de cada país de la lista (las que no llevan el país en el nombre). */
const ZONAS: Record<string, string> = {
  "Estados Unidos":
    "America/New_York America/Detroit America/Chicago America/Menominee America/Denver America/Boise America/Phoenix America/Los_Angeles America/Anchorage America/Juneau America/Sitka America/Nome America/Yakutat America/Metlakatla America/Adak Pacific/Honolulu America/Louisville America/Indianapolis America/Shiprock",
  "México":
    "America/Mexico_City America/Monterrey America/Merida America/Cancun America/Chihuahua America/Ciudad_Juarez America/Ojinaga America/Matamoros America/Mazatlan America/Bahia_Banderas America/Hermosillo America/Tijuana America/Ensenada America/Santa_Isabel",
  "Guatemala": "America/Guatemala",
  "Honduras": "America/Tegucigalpa",
  "El Salvador": "America/El_Salvador",
  "Nicaragua": "America/Managua",
  "Costa Rica": "America/Costa_Rica",
  "Panamá": "America/Panama",
  "Cuba": "America/Havana",
  "Puerto Rico": "America/Puerto_Rico",
  "República Dominicana": "America/Santo_Domingo",
  "Venezuela": "America/Caracas",
  "Colombia": "America/Bogota",
  "Ecuador": "America/Guayaquil Pacific/Galapagos",
  "Perú": "America/Lima",
  "Bolivia": "America/La_Paz",
  "Chile": "America/Santiago America/Punta_Arenas America/Coyhaique Pacific/Easter",
  "Argentina": "America/Buenos_Aires America/Cordoba America/Rosario America/Mendoza America/Jujuy America/Catamarca",
  "Paraguay": "America/Asuncion",
  "Uruguay": "America/Montevideo",
  "Brasil":
    "America/Sao_Paulo America/Bahia America/Fortaleza America/Recife America/Maceio America/Araguaina America/Belem America/Santarem America/Manaus America/Cuiaba America/Campo_Grande America/Porto_Velho America/Boa_Vista America/Rio_Branco America/Porto_Acre America/Eirunepe America/Noronha",
  "España": "Europe/Madrid Atlantic/Canary Africa/Ceuta",
  "Canadá":
    "America/Toronto America/Montreal America/Vancouver America/Edmonton America/Calgary America/Winnipeg America/Regina America/Halifax America/Moncton America/Glace_Bay America/St_Johns America/Whitehorse America/Yellowknife America/Iqaluit America/Thunder_Bay America/Nipigon America/Swift_Current America/Dawson America/Dawson_Creek America/Fort_Nelson America/Inuvik America/Goose_Bay America/Rankin_Inlet America/Resolute America/Cambridge_Bay America/Creston America/Rainy_River America/Pangnirtung",
};
const PAIS_DE_ZONA = new Map(Object.entries(ZONAS).flatMap(([pais, zonas]) => zonas.split(" ").map((z) => [z, pais] as const)));

/**
 * El país que corresponde a la zona horaria del equipo, para no tener que buscarlo en la lista (la persona lo ve y lo
 * cambia si no es el suyo). Se saca en el mismo teléfono: no se le pregunta a nadie. Vacío si no se reconoce.
 */
export function paisDeZona(zona: string | null | undefined): string {
  if (!zona) return "";
  const directo = PAIS_DE_ZONA.get(zona);
  if (directo) return directo;
  if (zona.startsWith("America/Argentina/")) return "Argentina";
  return /^America\/(Indiana|Kentucky|North_Dakota)\//.test(zona) || zona.startsWith("US/") ? "Estados Unidos" : "";
}

/** Un teléfono de ejemplo del país elegido, con su código (así se ve cómo escribir el suyo para WhatsApp). */
const TELEFONOS: Record<string, string> = {
  "Estados Unidos": "+1 512 555 0123", "Canadá": "+1 416 555 0123", "Puerto Rico": "+1 787 555 0123", "República Dominicana": "+1 809 555 0123",
  "México": "+52 55 5555 0123", "Guatemala": "+502 5555 0123", "Honduras": "+504 9555 0123", "El Salvador": "+503 7555 0123", "Nicaragua": "+505 8555 0123",
  "Costa Rica": "+506 8555 0123", "Panamá": "+507 6555 0123", "Cuba": "+53 5555 0123", "Venezuela": "+58 412 555 0123", "Colombia": "+57 300 555 0123",
  "Ecuador": "+593 99 555 0123", "Perú": "+51 955 550 123", "Bolivia": "+591 7555 0123", "Chile": "+56 9 5555 0123", "Argentina": "+54 9 11 5555 0123",
  "Paraguay": "+595 981 555 012", "Uruguay": "+598 95 555 012", "Brasil": "+55 11 95555 0123", "España": "+34 655 550 123",
};
export const telefonoDeEjemplo = (pais: string) => TELEFONOS[pais] ?? TELEFONOS["Estados Unidos"]!;

/** Lo opcional que todavía no puso en su ficha, en el orden en que más ayuda (para ofrecerlo en «Mi inscripción»). */
export function loQueFaltaEnLaFicha(f: FichaInscripcion): { campo: keyof FichaInscripcion; texto: string }[] {
  const lista: { campo: keyof FichaInscripcion; texto: string; tiene: boolean }[] = [
    { campo: "telefono", texto: "Teléfono o WhatsApp", tiene: !!f.telefono },
    { campo: "ciudad", texto: "Ciudad", tiene: !!f.ciudad },
    { campo: "iglesiaId", texto: "Iglesia", tiene: !!f.iglesiaId || !!f.iglesiaOtra },
    { campo: "pastor", texto: "Tu pastor o líder", tiene: !!f.pastor },
    { campo: "nacimiento", texto: "Fecha de nacimiento", tiene: !!f.nacimiento },
    { campo: "bautismo", texto: "Bautismo en agua", tiene: !!f.bautismo },
    { campo: "ministerio", texto: "En qué sirves", tiene: !!f.ministerio },
    { campo: "espera", texto: "Lo que esperas aprender", tiene: !!f.espera },
  ];
  return lista.filter((x) => !x.tiene).map(({ campo, texto }) => ({ campo, texto }));
}

/** El país guardado en la cuenta (sin tildes: «Peru», «Espana») como está en la lista. */
export function paisDeCuenta(pais: string | null | undefined): string {
  if (!pais) return "";
  const llano = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  return PAISES.find((p) => llano(p) === llano(pais)) ?? "";
}
