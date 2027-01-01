/**
 * La copia de las salas de juego en la base, para que un reinicio no corte las partidas (la usa juegos-grupo.ts; guía en
 * docs/juegos-vivos.md).
 *
 * Una sala vive en la memoria del servidor, y cada publicación enciende un servidor nuevo y apaga el viejo. Por eso, después
 * de cada cambio se guarda una copia aquí, y cuando alguien pregunta por una sala que no está en la memoria, se trae de la
 * copia y la partida sigue donde iba.
 *
 * Al publicar, los dos servidores conviven cerca de un minuto: lo que la gente toca ya llega al nuevo, pero su conexión en
 * vivo sigue con el viejo. La sala es del último que la pidió (`dueno`): solo escribe su dueño, y el otro, en cuanto ve que
 * ya no es suya, la suelta sin decir nada y cierra esas conexiones para que vuelvan con el nuevo.
 *
 * Las partidas sin tiempo pueden esperar horas: cuando ya no hay nadie mirándola, la sala sale de la memoria y se queda solo
 * aquí (`sueltaSala`, sin dueño), hasta que alguien de la partida vuelva.
 */
import { randomUUID } from "node:crypto";
import { pool } from "./db";

/**
 * (Al encenderse se borran las copias que ya nadie va a pedir: una sala quieta se cierra a los 20 minutos. Las partidas sin tiempo
 * esperan a su gente hasta `espera_hasta`.)
 */
export const SALAS_GUARDADAS_SQL = `
CREATE TABLE IF NOT EXISTS "game_juegos_salas" (
  "codigo" text PRIMARY KEY,
  "dueno" text NOT NULL,
  "cuentas" integer[] NOT NULL DEFAULT '{}',
  "datos" text NOT NULL,
  "updated_at" timestamp NOT NULL DEFAULT now()
);
ALTER TABLE "game_juegos_salas" ADD COLUMN IF NOT EXISTS "espera_hasta" timestamp;
DELETE FROM "game_juegos_salas" WHERE "updated_at" < now() - interval '30 minutes' AND ("espera_hasta" IS NULL OR "espera_hasta" < now());`;

/** Este servidor: un nombre nuevo cada vez que se enciende. */
const YO = randomUUID();

// ---------------------------------------------------------------- de la memoria al texto, y de vuelta
/** Una sala como texto. Lo que JSON no sabe decir (mapas, conjuntos, infinitos) va con su marca; las funciones no van. */
export function empaca(x: unknown): string {
  return JSON.stringify(x, (_k, v) => {
    if (v instanceof Map) return { $mapa: [...v] };
    if (v instanceof Set) return { $conjunto: [...v] };
    if (typeof v === "number" && !Number.isFinite(v)) return { $numero: String(v) };
    return v;
  });
}

export function desempaca<T>(texto: string): T {
  return JSON.parse(texto, (_k, v) => {
    if (!v || typeof v !== "object") return v;
    if (Array.isArray(v.$mapa)) return new Map(v.$mapa);
    if (Array.isArray(v.$conjunto)) return new Set(v.$conjunto);
    if (typeof v.$numero === "string") return Number(v.$numero);
    return v;
  }) as T;
}

// ---------------------------------------------------------------- la base
/** Guarda la sala (`esperaMs`: si es una partida sin tiempo, cuánto espera a su gente). Devuelve `false` si ya es de otro servidor: hay que soltarla. */
export async function guardaSala(codigo: string, cuentas: number[], datos: string, nueva: boolean, esperaMs: number | null = null): Promise<boolean> {
  const { rowCount } = await pool.query(
    nueva
      ? `INSERT INTO game_juegos_salas (codigo, dueno, cuentas, datos, espera_hasta) VALUES ($1, $2, $3::int[], $4, now() + $5::float8 * interval '1 millisecond')
           ON CONFLICT (codigo) DO UPDATE SET dueno = excluded.dueno, cuentas = excluded.cuentas, datos = excluded.datos, espera_hasta = excluded.espera_hasta, updated_at = now()`
      : `UPDATE game_juegos_salas SET cuentas = $3::int[], datos = $4, espera_hasta = now() + $5::float8 * interval '1 millisecond', updated_at = now() WHERE codigo = $1 AND dueno = $2`,
    [codigo, YO, cuentas, datos, esperaMs],
  );
  return rowCount === 1;
}

/** La sala de una cuenta (o la de un código) que estaba en otro servidor. Desde ahora es de este. */
export async function traeSala(por: { cuenta: number } | { codigo: string }): Promise<{ codigo: string; datos: string } | null> {
  const { rows } = await pool.query(
    `UPDATE game_juegos_salas SET dueno = $1
      WHERE dueno <> $1 AND codigo = (
        SELECT codigo FROM game_juegos_salas
          WHERE ($2::int = ANY(cuentas) OR codigo = $3::text) AND dueno <> $1 AND (updated_at > now() - interval '20 minutes' OR espera_hasta > now())
          ORDER BY updated_at DESC LIMIT 1)
      RETURNING codigo, datos`,
    "cuenta" in por ? [YO, por.cuenta, null] : [YO, null, por.codigo],
  );
  return rows[0] ?? null;
}

/** Una partida sin tiempo que ya nadie mira: queda guardada sin dueño, y la trae el primero que vuelva a pedirla. (De paso se borran las que nadie vino a buscar.) */
export async function sueltaSala(codigo: string, datos: string, esperaMs: number): Promise<void> {
  await pool.query(`DELETE FROM game_juegos_salas WHERE espera_hasta < now() - interval '1 hour'`);
  await pool.query(`UPDATE game_juegos_salas SET dueno = '', datos = $3, espera_hasta = now() + $4::float8 * interval '1 millisecond' WHERE codigo = $1 AND dueno = $2`, [codigo, YO, datos, esperaMs]);
}

/** De estas salas, cuáles son ahora de otro servidor. */
export async function salasAjenas(codigos: string[]): Promise<string[]> {
  const { rows } = await pool.query(`SELECT codigo FROM game_juegos_salas WHERE codigo = ANY($1::text[]) AND dueno <> $2`, [codigos, YO]);
  return rows.map((r) => String(r.codigo));
}

/** La sala se cerró: su copia se borra (si sigue siendo de este servidor). */
export async function olvidaSala(codigo: string): Promise<void> {
  await pool.query(`DELETE FROM game_juegos_salas WHERE codigo = $1 AND dueno = $2`, [codigo, YO]);
}
