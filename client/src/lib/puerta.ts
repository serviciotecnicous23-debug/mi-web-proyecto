// Quién pasa a una página que pide sesión: la misma cuenta para todas (cada página decide qué enseña en cada caso).
// Un tropiezo de la señal no saca a nadie: solo `null`, que es lo que contestó el servidor, quiere decir «sin sesión»
// (hooks/use-auth.ts). Sin señal, la consulta queda en pausa con isLoading en false y la cuenta en `undefined`.

export type Puerta = "cargando" | "no-llego" | "entrar" | "no-es-suya" | "pasa";

/** `puede`: si la página es solo para algunos, si esta cuenta es de esos. */
export function puertaDe({ user, isLoading, puede = true }: { user: unknown; isLoading: boolean; puede?: boolean }): Puerta {
  if (user) return puede ? "pasa" : "no-es-suya";
  if (user === null) return "entrar";
  return isLoading ? "cargando" : "no-llego";
}

/**
 * Si al dibujarse otra parte de la página se vuelve a preguntar por una sesión que no llegó. Recién fallada, no: pasar de
 * «cargando» a «Intentar otra vez» monta otro menú, que también usa la sesión, y la página no saldría nunca de «cargando».
 * Más tarde sí: quien sigue navegando la recupera sin tocar nada.
 */
export function preguntarAlMontar({ errorUpdatedAt }: { errorUpdatedAt: number }, ahora = Date.now()): boolean {
  return ahora - errorUpdatedAt > 5000;
}
