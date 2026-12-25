/** Lo que se le dice a la Administración sobre el correo que sale solo al aprobar una cuenta (server/correos.ts). */
export function avisoDelCorreo(correo: string | undefined): string {
  switch (correo) {
    case "en-camino": return " Le enviamos un correo con su próximo paso.";
    case "sin-correo": return " No tiene correo en su cuenta: avísale por WhatsApp.";
    case "sin-configurar": return " El correo de la web no está conectado: avísale por WhatsApp.";
    default: return "";
  }
}

/** Lo mismo cuando se aprueban varias a la vez: a cuántas les va el correo. */
export const avisoDeCorreos = (n: number): string => (!n ? "" : n === 1 ? " A una le enviamos un correo con su próximo paso." : ` A ${n} les enviamos un correo con su próximo paso.`);
