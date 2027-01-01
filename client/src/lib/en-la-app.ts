/**
 * ¿La web está abierta dentro de la aplicación «Avivando el Fuego» (app-movil)? La aplicación muestra esta misma web,
 * con las mismas cuentas y los mismos datos, y firma su navegador con «AvivandoApp» (capacitor.config.ts). Ahí no salen
 * las ofrendas (las tiendas no dejan llevar a otra forma de pago), ni «Descarga nuestra aplicación». Los avisos los
 * da el teléfono (app-avisos.ts).
 */
export function enLaApp(): boolean {
  return typeof navigator !== "undefined" && /\bAvivandoApp\b/.test(navigator.userAgent);
}

/** La dirección de una sala de video. Dentro de la aplicación se abre aparte: en Jitsi si está instalado, o en el navegador. */
export const salaDeVideo = (sala: string) => `https://meet.jit.si/${encodeURIComponent(sala)}`;
