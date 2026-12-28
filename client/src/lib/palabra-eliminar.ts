// La palabra que se escribe para eliminar la cuenta (components/cuenta/eliminar-cuenta.tsx). La página la pide en su
// lengua («Type DELETE to confirm»), así que vale la de cualquiera: hasta el 28-dic-2026 solo se aceptaba «ELIMINAR» y
// quien usaba la web en inglés o portugués no podía eliminar su cuenta. shared/idioma-catalogos.test.ts revisa que cada
// lengua pida una de estas (van sin tildes: a lo escrito también se le quitan).
export const PALABRAS_ELIMINAR = ["ELIMINAR", "DELETE", "EXCLUIR", "SUPPRIMER", "ELIMINA", "LOSCHEN", "LOESCHEN", "EFASE"];

const igual = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[«»„“”"'.\s]/g, "").toUpperCase();
const VALEN = new Set(PALABRAS_ELIMINAR.map(igual));

/** ¿Escribió la palabra? Con mayúsculas o sin ellas, con tildes o sin ellas, en cualquier lengua de la web. */
export const confirmaEliminar = (escrito: string): boolean => VALEN.has(igual(escrito));
