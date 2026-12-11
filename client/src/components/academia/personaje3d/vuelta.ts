// La vuelta entera que da el personaje para lucir algo nuevo (al revelarlo en la celebración de un logro). Va aparte del
// motor para poder probarla sin WebGL (vuelta.test.ts).

export type Vuelta = { t: number; dur: number; desde: number };

/** Empieza una vuelta; si ya iba girando, vuelve a empezar desde donde estaba de frente (nunca termina de espaldas). */
export function empezarVuelta(actual: Vuelta | null, giro: number, dur = 1.4): Vuelta {
  return { t: 0, dur, desde: actual?.desde ?? giro };
}

/** Avanza la vuelta: sale despacio, gira 360° y llega despacio. Al terminar devuelve el giro de partida y `null`. */
export function seguirVuelta(v: Vuelta, dt: number): { giro: number; vuelta: Vuelta | null } {
  const t = v.t + dt;
  const k = v.dur > 0 ? Math.min(1, t / v.dur) : 1;
  if (k >= 1) return { giro: v.desde, vuelta: null };
  const suave = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  return { giro: v.desde + Math.PI * 2 * suave, vuelta: { ...v, t } };
}
