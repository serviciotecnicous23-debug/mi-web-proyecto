// (27-dic-2026) La cuenta que se acaba de eliminar en esta pestaña. Al terminar, Inicio toma el lugar de la página donde se
// eliminó (components/cuenta/eliminar-cuenta.tsx); si se llegó ahí desde «Mi perfil», el botón atrás vuelve al perfil, que
// ya no tiene cuenta: con esta marca manda a Inicio y no a «Entrar» (pages/profile.tsx). Se olvida al entrar o crear una
// cuenta (hooks/use-auth.ts) y al recargar la página. Lo prueba server/perfil-cabecera.test.ts.

let eliminada = false;

/** Se acaba de eliminar la cuenta en esta pestaña. */
export function marcarCuentaEliminada(): void {
  eliminada = true;
}

/** Entró (o creó) una cuenta: si después se queda sin sesión, el perfil vuelve a mandar a entrar. */
export function olvidarCuentaEliminada(): void {
  eliminada = false;
}

/** ¿Se eliminó la cuenta en esta pestaña, sin entrar con otra después? */
export function cuentaRecienEliminada(): boolean {
  return eliminada;
}
