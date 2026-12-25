/** Los mensajes del formulario de contacto: de qué son y lo que se les contestó desde el panel (server/contacto.ts). */
export const ASUNTOS_CONTACTO: Record<string, string> = {
  unirse: "Quiere unirse al ministerio",
  oracion: "Pide oración",
  invitar: "Invita a su ciudad o iglesia",
  ofrenda: "Quiere dar una ofrenda",
  cuenta: "Pide eliminar su cuenta",
  otro: "Otro",
};
/** Lo mismo, dicho a quien escribió: va en el correo con su respuesta. */
export const ASUNTOS_PARA_QUIEN_ESCRIBE: Record<string, string> = {
  unirse: "Quieres unirte al ministerio",
  oracion: "Tu petición de oración",
  invitar: "Tu invitación",
  ofrenda: "Tu ofrenda",
  cuenta: "Eliminar tu cuenta",
};
export const TOPE_RESPUESTA = 4000;

/** Para no empezar en blanco: se pone y se cambia lo que haga falta. */
export const RESPUESTAS_LISTAS: Record<string, string> = {
  unirse: "¡Qué alegría leerte! Para empezar, crea tu cuenta en la página del ministerio y entra a la academia: es gratis y se estudia a tu ritmo.\n\nCuéntanos en qué ciudad vives y qué te gustaría hacer, y te ponemos en contacto con alguien del equipo.",
  oracion: "Gracias por confiarnos tu petición. Desde hoy estamos orando por ti.\n\nDios te oye y te acompaña. Escríbenos cuando quieras contarnos cómo va todo.",
  invitar: "Gracias por tu invitación. Nos alegra mucho.\n\nCuéntanos la ciudad, el nombre de la iglesia y la fecha que tienes en mente, y te decimos si podemos ir.",
  ofrenda: "Gracias por querer sembrar en este ministerio.\n\nEn la página de inicio, en la parte «Apoya el ministerio», están las formas de dar. Si necesitas otra, escríbenos.",
  cuenta: "Recibimos tu pedido. Tu cuenta y tus datos se borran en 30 días como máximo.\n\nSi prefieres hacerlo al momento, entra a la página, abre «Mi perfil» y baja hasta «Eliminar mi cuenta».",
  otro: "Gracias por escribirnos.\n\n",
};

/** Cuántos días quedan de los 30 que promete /eliminar-cuenta (0 o menos: ya pasaron). */
export const diasParaBorrar = (pedido: Date, ahora = new Date()) => 30 - Math.floor((ahora.getTime() - pedido.getTime()) / 86_400_000);
export type RespuestaContacto = { id: number; mensaje: number; texto: string; /** Quién contestó; null si ya no tiene cuenta. */ quien: string | null; cuando: string };
