// Protección contra el traductor del navegador (Google Translate, Edge, Safari…).
//
// El traductor del navegador cambia los textos de la página por los suyos: saca el texto original y pone
// <font>…</font> en su lugar. React no se entera y sigue guardando el texto viejo. Cuando después quiere
// quitarlo o poner algo delante de él (un «Guardando…», un mensaje de error del registro, la siguiente pregunta
// de una práctica), el navegador responde que ese texto ya no es hijo de ese elemento y la página entera se cae.
// Eso le pasaba a quien entraba con la página traducida.
//
// Aquí se perdona justo ese caso: si el nodo ya no está donde React cree, no se quita nada (ya no estaba) o el
// nuevo se pone al final, en lugar de romper la página. Lo demás sigue igual. Debe cargarse antes que React.
declare global {
  interface Window {
    __avivandoProteccionTraductor?: boolean;
  }
}

export function protegerContraElTraductor(): void {
  if (typeof window === "undefined" || typeof Node !== "function" || window.__avivandoProteccionTraductor) return;
  window.__avivandoProteccionTraductor = true;

  const quitar = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, hijo: T): T {
    if (hijo.parentNode !== this) return hijo;
    return quitar.call(this, hijo) as T;
  };

  const insertar = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, nuevo: T, referencia: Node | null): T {
    if (referencia && referencia.parentNode !== this) return insertar.call(this, nuevo, null) as T;
    return insertar.call(this, nuevo, referencia) as T;
  };
}

protegerContraElTraductor();
