// Lo que se escribió en el cuaderno y todavía no llegó al servidor queda en el equipo, con la cuenta en la clave
// («cuaderno:sin-enviar:12:…»; con 0, se escribió sin haber entrado: es de la primera cuenta que entre). Esto es solo para saber
// si hay algo, sin cargar el cuaderno: el marco de la web lo mira al abrir cualquier página (components/layout.tsx) y, si quedó
// algo, trae lo que lo manda (components/cuaderno/escritorio.ts).
export const SIN_ENVIAR = "cuaderno:sin-enviar:";
const CUENTA = "cuaderno:cuenta";

/** Lo mismo con «Para la vida»: «academia:reflexion:12:n1-salvacion-1:…» (lib/reflexion-sin-enviar.ts). */
export const REFLEXION = "academia:reflexion:";

/** El almacenamiento de este equipo. Si el navegador no lo deja usar (o no queda espacio), es como si no hubiera nada. */
export const equipo = {
  leer(en: string): string | null {
    try {
      return localStorage.getItem(en);
    } catch {
      return null;
    }
  },
  anotar(en: string, valor: string): boolean {
    try {
      localStorage.setItem(en, valor);
      return true;
    } catch {
      return false;
    }
  },
  borrar(en: string): void {
    try {
      localStorage.removeItem(en);
    } catch {
      // (sin almacenamiento no quedó nada)
    }
  },
  lugares(): string[] {
    try {
      return Object.keys(localStorage);
    } catch {
      return [];
    }
  },
};
const lugares = (de: string) => equipo.lugares().filter((k) => k.startsWith(de));

export const haySinEnviar = (cuenta: number): boolean => lugares(`${SIN_ENVIAR}${cuenta}:`).length + lugares(`${SIN_ENVIAR}0:`).length > 0;
export const hayReflexiones = (cuenta: number): boolean => lugares(`${REFLEXION}${cuenta}:`).length > 0;

/** Al eliminar la cuenta, lo que quedaba suyo en este equipo también se borra: esto y los borradores (academia/examen/borrador.ts). */
export function borrarSinEnviar(cuenta: number): void {
  [SIN_ENVIAR, REFLEXION, "academia:borrador:"].flatMap((de) => lugares(`${de}${cuenta}:`)).forEach(equipo.borrar);
  recordarCuenta(null);
}

/** La cuenta que se está usando en este equipo (null: se cerró la sesión). */
export function recordarCuenta(cuenta: number | null): void {
  if (cuenta) equipo.anotar(CUENTA, String(cuenta));
  else equipo.borrar(CUENTA);
}

/** La última que se usó: si la web se abre sin señal, la página no la puede preguntar. */
export const ultimaCuenta = (): number | null => Number(equipo.leer(CUENTA)) || null;
