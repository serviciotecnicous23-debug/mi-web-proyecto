// Volver a donde estabas después de iniciar sesión (por ejemplo, al abrir un aviso
// de la campana o recargar una página protegida). Solo se aceptan rutas internas
// ("/capacitaciones/2"), nunca "//otro-sitio" ni "https://…", para que el enlace
// de login no sirva para mandar a nadie fuera de la web.

export function loginUrl(path: string = window.location.pathname + window.location.search): string {
  return `/login?redirect=${encodeURIComponent(path)}`;
}

/** Como `loginUrl`, para quien todavía no tiene cuenta: la crea y sigue en `path`. */
export function registroUrl(path: string): string {
  return `/registro?redirect=${encodeURIComponent(path)}`;
}

/** La página que pidió el enlace (?redirect=), si es de la propia web. */
function destinoPedido(): string | null {
  const target = new URLSearchParams(window.location.search).get("redirect");
  if (target && target.startsWith("/") && !target.startsWith("//") && !target.startsWith("/\\") && !target.startsWith("/login")) {
    return target;
  }
  return null;
}

export function postLoginPath(): string {
  return destinoPedido() ?? "/";
}

const INSCRIPCION = "/academia/inscripcion";

/**
 * A dónde va quien acaba de crear su cuenta (24-dic, pedido de Luis: «que lo próximo que vea sea el proceso de
 * inscripción»): a inscribirse en la academia, paso a paso. Si venía de otra parte de la web (los juegos, la Biblia, una
 * clase), sigue ahí. `nuevo=1` le da la bienvenida a la persona en la inscripción.
 */
export function trasRegistrarse(conAcademia: boolean): string {
  const pedido = destinoPedido();
  if (pedido?.startsWith(INSCRIPCION)) return `${pedido}${pedido.includes("?") ? "&" : "?"}nuevo=1`;
  if (pedido && pedido !== "/") return pedido;
  return conAcademia ? `${INSCRIPCION}?empezar=1&nuevo=1` : "/";
}
