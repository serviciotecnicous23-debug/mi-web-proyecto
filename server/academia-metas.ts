// Las metas del día (del 12 al 24-dic-2026), retiradas: Luis pidió dejar en la academia solo lo que cuenta en la nota
// (docs/academia-rediseno.md). Queda la tabla con lo que cada alumno ya ganó, porque esos puntos son parte de su nivel
// de fuego; no se escribe nada más en ella.

/** La tabla de las metas (se borra con la cuenta: server/account-deletion.ts) y el índice de las respuestas de un alumno. */
export const METAS_SQL = `
CREATE TABLE IF NOT EXISTS academia_metas_dia (
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dia date NOT NULL,
  n smallint NOT NULL,
  meta text NOT NULL,
  objetivo integer NOT NULL,
  premio integer NOT NULL,
  hecha_at timestamp,
  PRIMARY KEY (user_id, dia, n)
);
CREATE INDEX IF NOT EXISTS academia_practicas_respuestas_alumno ON academia_practicas_respuestas (user_id, created_at);
`;

/** Los puntos de fuego de las metas que cumplió, para sumarlos a los de las prácticas (el alumno va en $1; va entre paréntesis). */
export const PUNTOS_METAS_SQL = `SELECT COALESCE(SUM(premio), 0) FROM academia_metas_dia WHERE user_id = $1 AND hecha_at IS NOT NULL`;
