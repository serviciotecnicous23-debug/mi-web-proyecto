// Buscar en la base sin importar tildes ni mayúsculas, como en la pantalla (shared/buscar-texto): «jose» encuentra a «José» y
// «oracion», «Oración». Con ILIKE solo, no. No usa extensiones de Postgres (unaccent no está en todas las bases).
import { sql, type SQL, type SQLWrapper } from "drizzle-orm";
import { normalizar } from "@shared/buscar-texto";

const CON = "áàâãäéèêëíìîïóòôõöúùûüñç";
const SIN = "aaaaaeeeeiiiiooooouuuunc";

/** La columna sin tildes y en minúsculas, para una consulta escrita a mano («u.display_name»). */
export const llano = (columna: string) => `translate(lower(${columna}), '${CON}', '${SIN}')`;

/** Lo buscado, listo para LIKE: sin tildes, en minúsculas y con los comodines escritos tal cual. */
export const patronLlano = (texto: string) => `%${normalizar(texto).replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

/** ¿Está el texto en la columna? Para las consultas de drizzle. */
export const parecido = (columna: SQLWrapper, texto: string): SQL =>
  sql`translate(lower(${columna}), ${sql.raw(`'${CON}', '${SIN}'`)}) LIKE ${patronLlano(texto)}`;
