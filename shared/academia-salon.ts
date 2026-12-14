// El salón del alumno (server/academia-salon.ts): su tiempo de estudio. Liviano: lo usan el servidor y la página.

/** La meta de cada semana, en minutos: la elige el alumno (de 30 minutos a 20 horas). */
export const META_ESTUDIO = { porDefecto: 120, min: 30, max: 1200, opciones: [60, 90, 120, 180, 240, 300, 420, 600] } as const;
/** Lo más que suma un aviso del temporizador y lo más que cuenta un día. */
export const ESTUDIO = { porAviso: 60, porDia: 720 } as const;

/** (13-dic) El tiempo de estudio que se cuenta solo (client/src/components/academia/estudio-auto.ts y el tiempo de
 *  lectura de las lecciones): lo más que suma un envío y el margen sobre el tiempo que pasó de verdad. */
export const ESTUDIO_AUTO = { porEnvio: 120, margen: 5 } as const;

/** Los segundos que se aceptan de un envío automático: lo pedido, con tope por envío, y nunca más que el tiempo que
 *  pasó desde el último envío aceptado del alumno (más un margen): dos pestañas abiertas no cuentan doble. */
export function segundosAceptados(pedidos: unknown, desdeUltimoMs: number | null): number {
  const s = Math.max(0, Math.floor(Number(pedidos) || 0));
  const tope = desdeUltimoMs == null ? ESTUDIO_AUTO.porEnvio : Math.floor(Math.max(0, desdeUltimoMs) / 1000) + ESTUDIO_AUTO.margen;
  return Math.min(s, ESTUDIO_AUTO.porEnvio, tope);
}
/** Las sesiones del temporizador de enfoque, en minutos. */
export const SESIONES = { enfoque: [15, 25, 45], descanso: 5 } as const;

export type EstudioVista = {
  hoy: number;
  /** Los últimos 7 días (el último es hoy, en hora de Texas), con sus minutos. */
  semana: { dia: string; minutos: number }[];
  totalSemana: number;
  meta: number;
  /** Días seguidos con algo de estudio (hasta hoy o ayer). */
  racha: number;
};
