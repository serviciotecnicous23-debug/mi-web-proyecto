// Lo que hay que mandar antes de cerrar la sesión: después, el servidor ya no sabe de quién es.
const pendientes = new Set<() => Promise<unknown>>();

/** Al salir de la cuenta se llama a `mandar`. Devuelve cómo dejar de hacerlo. */
export function antesDeSalir(mandar: () => Promise<unknown>): () => void {
  pendientes.add(mandar);
  return () => void pendientes.delete(mandar);
}

/** Lo manda todo y espera un segundo como mucho: sin señal, la salida no se frena. */
export const mandarAntesDeSalir = (): Promise<unknown> =>
  Promise.race([Promise.allSettled([...pendientes].map((mandar) => mandar())), new Promise((listo) => setTimeout(listo, 1000))]);
