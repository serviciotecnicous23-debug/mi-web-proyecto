/**
 * El dibujo de los correos de la web (24-dic-2026): uno solo para todos, con tablas y estilos en cada etiqueta, que es lo
 * que entienden Gmail, Outlook y el correo del teléfono. Lo usa el servidor al enviar (server/email.ts) y el panel para la
 * vista previa, así lo que se ve es lo que llega. Todo texto pasa por `esc`: un nombre nunca puede meter código.
 */
import type { CorreoArmado, PasoCorreo } from "./correos";

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const LETRA = "font-family:Arial,Helvetica,sans-serif;";
const TINTA = "#2d2440";
const SUAVE = "#645b75";
const MORADO = "#5b2fa8";

const parrafo = (t: string) => `<p style="margin:0 0 16px;${LETRA}font-size:17px;line-height:1.6;color:${TINTA};">${esc(t).replace(/\n/g, "<br>")}</p>`;

function filaPaso(p: PasoCorreo, i: number): string {
  const color = p.estado === "hecho" ? "#2f7d4f" : p.estado === "aqui" ? MORADO : "#cfc6dc";
  const letra = p.estado === "falta" ? SUAVE : TINTA;
  return (
    `<tr><td width="38" valign="middle" style="padding:5px 0;">` +
    `<div style="width:26px;height:26px;border-radius:13px;background:${color};color:#ffffff;${LETRA}font-size:14px;font-weight:bold;line-height:26px;text-align:center;">${p.estado === "hecho" ? "&#10003;" : i + 1}</div></td>` +
    `<td valign="middle" style="padding:5px 0;${LETRA}font-size:16px;line-height:1.35;color:${letra};${p.estado === "aqui" ? "font-weight:bold;" : ""}">${esc(p.texto)}` +
    `${p.estado === "hecho" ? `<span style="color:${SUAVE};font-size:14px;"> &middot; listo</span>` : p.estado === "aqui" ? `<span style="color:${MORADO};font-size:14px;"> &middot; vas aquí</span>` : ""}</td></tr>`
  );
}

/** El correo en HTML. `base` es la dirección de la web (para el logo y los enlaces de ayuda). */
export function htmlDeCorreo(c: CorreoArmado, base: string): string {
  const avance = c.parrafos[0] ?? c.titulo;
  const pasos = c.pasos
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px;background:#f7f2ff;border-radius:14px;"><tr><td style="padding:14px 18px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0">${c.pasos.map(filaPaso).join("")}</table></td></tr></table>`
    : "";
  const recuadro = c.recuadro
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px;background:#fff6e2;border-left:4px solid #f5a623;border-radius:10px;"><tr><td style="padding:16px 18px;${LETRA}font-size:17px;line-height:1.5;color:${TINTA};">${esc(c.recuadro.texto).replace(/\n/g, "<br>")}${c.recuadro.detalle ? `<br><span style="font-size:15px;color:${SUAVE};">${esc(c.recuadro.detalle)}</span>` : ""}</td></tr></table>`
    : "";
  const boton = c.boton
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:8px 0 18px;">` +
      `<a href="${esc(c.boton.enlace)}" target="_blank" style="display:inline-block;background:#ffc247;color:#231c31;${LETRA}font-size:18px;font-weight:bold;line-height:1.2;text-decoration:none;padding:16px 30px;border-radius:14px;border-bottom:4px solid #d18f12;">${esc(c.boton.texto)}</a></td></tr></table>`
    : "";
  const entrada = c.boton && c.usuario
    ? `<p style="margin:0 0 14px;${LETRA}font-size:15px;line-height:1.55;color:${SUAVE};">Entra con tu usuario <strong style="color:${TINTA};">${esc(c.usuario)}</strong> o con este mismo correo. ¿Olvidaste tu contraseña? <a href="${esc(base)}/forgot-password" target="_blank" style="color:${MORADO};">Crea una nueva</a>.</p>`
    : "";
  const copiar = c.boton
    ? `<p style="margin:0 0 8px;${LETRA}font-size:13px;line-height:1.5;color:${SUAVE};">Si el botón no abre, copia esta dirección en tu navegador:<br><a href="${esc(c.boton.enlace)}" target="_blank" style="color:${MORADO};word-break:break-all;">${esc(c.boton.enlace)}</a></p>`
    : "";
  const baja = c.baja
    ? `<br>¿No quieres más correos como este? <a href="${esc(c.baja)}" target="_blank" style="color:${SUAVE};">Dejar de recibirlos</a>.`
    : "";
  const imagen = c.imagen
    ? `<tr><td style="padding:0;"><img src="${esc(base)}${esc(c.imagen.ruta)}" width="560" height="${Math.round((560 * c.imagen.alto) / c.imagen.ancho)}" alt="${esc(c.imagen.alt)}" style="display:block;border:0;width:100%;height:auto;${LETRA}font-size:15px;line-height:1.4;color:${SUAVE};"></td></tr>`
    : "";
  return (
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(c.asunto)}</title></head>` +
    `<body style="margin:0;padding:0;background:#f6efe2;">` +
    `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(avance)}</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f6efe2;"><tr><td align="center" style="padding:20px 10px;">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;">` +
    `<tr><td style="background:#231c31;padding:18px 22px;border-bottom:4px solid #f5a623;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>` +
    `<td style="padding-right:14px;"><img src="${esc(base)}/icons/icon-192.png" width="54" height="54" alt="" style="display:block;border:0;border-radius:12px;"></td>` +
    `<td style="font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:bold;line-height:1.25;color:#ffe3a6;">Avivando el Fuego<br><span style="${LETRA}font-size:14px;font-weight:normal;color:#d9cfe8;">${c.area === "academia" ? "Academia bíblica" : "Ministerio internacional"}</span></td>` +
    `</tr></table></td></tr>${imagen}` +
    `<tr><td style="padding:28px 24px 10px;"><h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;color:${TINTA};">${esc(c.titulo)}</h1>` +
    `${c.parrafos.map(parrafo).join("")}${recuadro}${pasos}${boton}${entrada}${copiar}</td></tr>` +
    `<tr><td style="padding:16px 24px 24px;border-top:1px solid #eee5d6;${LETRA}font-size:13px;line-height:1.6;color:${SUAVE};">` +
    `Te escribe el Ministerio Avivando el Fuego. ¿Necesitas ayuda? <a href="${esc(base)}/contacto" target="_blank" style="color:${SUAVE};">Escríbenos</a>.${baja}</td></tr>` +
    `</table></td></tr></table></body></html>`
  );
}

/** El mismo correo en texto simple, para los programas que no muestran el dibujo (y para no caer en «spam»). */
export function textoDeCorreo(c: CorreoArmado, base: string): string {
  const lineas = [c.titulo, ...c.parrafos];
  if (c.recuadro) lineas.push([c.recuadro.texto, c.recuadro.detalle].filter(Boolean).join("\n"));
  if (c.pasos) lineas.push(c.pasos.map((p, i) => `${i + 1}. ${p.texto}${p.estado === "hecho" ? " (listo)" : p.estado === "aqui" ? " (vas aquí)" : ""}`).join("\n"));
  if (c.boton) lineas.push(`${c.boton.texto}: ${c.boton.enlace}`);
  if (c.boton && c.usuario) lineas.push(`Entra con tu usuario ${c.usuario} o con este mismo correo. ¿Olvidaste tu contraseña? Crea una nueva: ${base}/forgot-password`);
  lineas.push(`Ministerio Avivando el Fuego. ¿Necesitas ayuda? ${base}/contacto`);
  if (c.baja) lineas.push(`Dejar de recibir correos como este: ${c.baja}`);
  return lineas.join("\n\n");
}
