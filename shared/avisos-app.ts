/** Los avisos de la aplicación de Android: lo que comparten la web (client/src/lib/app-avisos.ts) y el servidor (server/push-app.ts). */

/** La dirección de un teléfono con la aplicación empieza así; lo que sigue es el código que le dio Firebase. */
export const PREFIJO_APP = "fcm:";
/** El canal de Android por donde salen (Ajustes → Aplicaciones → Avivando el Fuego → Notificaciones). */
export const CANAL_DE_LA_APP = "avisos";
/** ¿Es la dirección de un teléfono con la aplicación, y está bien escrita? */
export const esDeLaApp = (endpoint: unknown): endpoint is string => typeof endpoint === "string" && /^fcm:[\w:.-]{20,4000}$/.test(endpoint);
