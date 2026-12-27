/**
 * El correo de la web, con Resend. Pensado para no tumbar nunca el servidor (una integración anterior lo hizo):
 * - Todo sale por una sola fila, de a dos por segundo y con un tope; quien pide el correo no espera.
 * - Cada llamada tiene 10 segundos; si falla, no se reintenta sola (la Administración puede hacerlo desde el panel).
 * - Sin RESEND_API_KEY no se envía nada y la web sigue igual.
 * - (24-dic) Quien lo pide puede saber cómo terminó (`alTerminar`), y todos los correos usan el mismo dibujo
 *   (shared/correo-html.ts), que nunca deja pasar código dentro de un nombre o de un mensaje.
 *
 * Variables de entorno:
 *   RESEND_API_KEY  la clave de resend.com (sin ella no sale ningún correo)
 *   EMAIL_FROM      quién escribe (por defecto, «Avivando el Fuego <noreply@ministerioavivandoelfuego.com>»)
 *   APP_URL         la dirección de la web para los enlaces
 */
import { Resend } from "resend";
import { nombreCorto, parrafosDe, type CorreoArmado } from "@shared/correos";
import { htmlDeCorreo, textoDeCorreo } from "@shared/correo-html";

const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const EMAIL_FROM = process.env.EMAIL_FROM || "Avivando el Fuego <noreply@ministerioavivandoelfuego.com>";
/** La dirección de la web en los enlaces de los correos. */
export const APP_URL = (process.env.APP_URL || (process.env.NODE_ENV === "production" ? "https://ministerioavivandoelfuego.com" : "http://localhost:5000")).replace(/\/+$/, "");

export const isEmailConfigured = !!RESEND_API_KEY;

if (isEmailConfigured) {
  console.log(`[email] Service ACTIVE — sending from: ${EMAIL_FROM}, app URL: ${APP_URL}`);
} else {
  console.warn("[email] Service DISABLED — RESEND_API_KEY not set. Emails will NOT be sent.");
}

// ─── La fila ────────────────────────────────────────────────────────────────

const MAX_QUEUE_SIZE = 500; // cabe el aviso de un curso nuevo a todos
const SEND_INTERVAL_MS = 500; // dos por segundo
const TIMEOUT_MS = 10_000;
/** Cuando el servicio dice que se acabó el cupo, los envíos a grupos no insisten durante este rato. */
const SIN_CUPO_MS = 10 * 60_000;

export interface Envio {
  to: string;
  subject: string;
  html: string;
  text?: string;
  headers?: Record<string, string>;
}
/** Cómo terminó: null si salió, o el error del servicio. */
type AlTerminar = (error: string | null) => void;
type EnFila = Envio & { alTerminar?: AlTerminar; deGrupo?: boolean };

const emailQueue: EnFila[] = [];
let queueProcessing = false;
let sinCupoHasta = 0;

const avisar = (alTerminar: AlTerminar | undefined, error: string | null) => {
  try {
    alTerminar?.(error);
  } catch (err) {
    console.error("[email] al terminar un envío:", err);
  }
};

/** Para los registros del servidor: «ma***@gmail.com». */
const oculto = (correo: string) => correo.replace(/^(.{0,2}).*@/, "$1***@");

/**
 * Pone un correo en la fila. `alTerminar` se llama una sola vez, salga o no. Los de una sola persona (su contraseña, su
 * cuenta) pasan antes que los de un grupo: nadie espera un código detrás de doscientos recordatorios.
 */
export function enviarCorreo(envio: Envio, alTerminar?: AlTerminar, deGrupo = false): void {
  if (!isEmailConfigured) return avisar(alTerminar, "sin configurar");
  if (emailQueue.length >= MAX_QUEUE_SIZE) {
    console.warn(`[email] Queue full (${MAX_QUEUE_SIZE}), dropping email to ${oculto(envio.to)}`);
    return avisar(alTerminar, "fila llena");
  }
  const deUnGrupo = deGrupo ? -1 : emailQueue.findIndex((x) => x.deGrupo);
  emailQueue.splice(deUnGrupo < 0 ? emailQueue.length : deUnGrupo, 0, { ...envio, alTerminar, deGrupo });
  void processQueue();
}

async function processQueue(): Promise<void> {
  if (queueProcessing || emailQueue.length === 0) return;
  queueProcessing = true;
  while (emailQueue.length > 0) {
    const email = emailQueue.shift()!;
    if (email.deGrupo && Date.now() < sinCupoHasta) {
      avisar(email.alTerminar, "daily_quota_exceeded");
      continue;
    }
    try {
      await sendEmailDirect(email);
      avisar(email.alTerminar, null);
    } catch (err) {
      // no se reintenta: así un fallo del servicio no se convierte en cientos de llamadas
      const mensaje = err instanceof Error ? err.message : String(err);
      if (/quota_exceeded/.test(mensaje)) sinCupoHasta = Date.now() + SIN_CUPO_MS;
      console.error(`[email] Send failed to ${oculto(email.to)}:`, mensaje);
      avisar(email.alTerminar, mensaje);
    }
    if (emailQueue.length > 0) await new Promise((r) => setTimeout(r, SEND_INTERVAL_MS));
  }
  queueProcessing = false;
}

let resendClient: Resend | null = null;
const getResend = () => (resendClient ??= new Resend(RESEND_API_KEY));

async function sendEmailDirect({ to, subject, html, text, headers }: Envio): Promise<void> {
  let reloj: NodeJS.Timeout | undefined;
  const tope = new Promise<never>((_, no) => {
    reloj = setTimeout(() => no(new Error("timeout: el servicio de correo no respondió")), TIMEOUT_MS);
  });
  try {
    const result = await Promise.race([getResend().emails.send({ from: EMAIL_FROM, to, subject, html, ...(text ? { text } : {}), ...(headers ? { headers } : {}) }), tope]);
    if (result.error) throw new Error(`${result.error.name}: ${result.error.message || "sin detalle"}`);
    console.log(`[email] Sent → ${oculto(to)} (id: ${result.data?.id || "unknown"})`);
  } finally {
    clearTimeout(reloj);
  }
}

export function getEmailStatus(): { configured: boolean; queueLength: number; from: string } {
  return { configured: isEmailConfigured, queueLength: emailQueue.length, from: EMAIL_FROM };
}

// ─── Los correos que la web manda sola ──────────────────────────────────────

type Suelto = Omit<CorreoArmado, "asunto" | "area"> & { area?: CorreoArmado["area"] };

/** Un correo con el dibujo de la web, sin esperar a que salga. */
function mandar(to: string, asunto: string, c: Suelto, deGrupo = false, alTerminar?: AlTerminar): void {
  const correo: CorreoArmado = { area: "ministerio", ...c, asunto: asunto.replace(/\s+/g, " ").trim() };
  enviarCorreo({ to, subject: correo.asunto, html: htmlDeCorreo(correo, APP_URL), text: textoDeCorreo(correo, APP_URL) }, alTerminar, deGrupo);
}

/** «Hola, María» (o «Hola», si la cuenta no tiene nombre). */
const hola = (nombre?: string | null) => (nombre?.trim() ? `Hola, ${nombreCorto(nombre)}` : "Hola");

export function sendPasswordResetEmail(to: string, token: string, displayName: string | null, usuario: string): void {
  mandar(to, "Crea tu contraseña nueva — Avivando el Fuego", {
    titulo: hola(displayName),
    parrafos: [
      "Recibimos un pedido para cambiar la contraseña de tu cuenta. Con este botón creas una nueva.",
      `Después entra con tu usuario «${usuario}» o con este mismo correo.`,
      "El enlace sirve por 1 hora. Si no fuiste tú, no hagas nada: tu contraseña de siempre sigue igual.",
    ],
    boton: { texto: "Crear mi contraseña nueva", enlace: `${APP_URL}/reset-password?token=${token}` },
  });
}

/**
 * Al crear la cuenta (y si pide otro enlace): confirmar que el correo es suyo. `alTerminar` dice cómo terminó: null si
 * salió, o el error (la fila llena, el servicio falló o se acabó el cupo). Con eso el freno de «Enviar enlace»
 * (server/freno-enlaces.ts) le devuelve el turno a quien no le llegó nada.
 */
export function sendVerificationEmail(to: string, token: string, displayName?: string | null, alTerminar?: (error: string | null) => void): void {
  mandar(to, "Confirma tu correo — Avivando el Fuego", {
    titulo: displayName?.trim() ? `¡Te damos la bienvenida, ${nombreCorto(displayName)}!` : "¡Te damos la bienvenida!",
    parrafos: [
      "Tu cuenta está lista y ya puedes estudiar en la academia. Toca el botón para confirmar que este correo es tuyo: así podemos avisarte de tus clases y ayudarte si olvidas tu contraseña.",
      "El enlace sirve por 24 horas.",
    ],
    boton: { texto: "Confirmar mi correo", enlace: `${APP_URL}/verificar-email?token=${token}` },
  }, false, alTerminar);
}

export function sendDirectMessageEmail(to: string, senderName: string, messagePreview: string, receiverName?: string | null): void {
  const texto = messagePreview.trim();
  mandar(to, `${senderName} te escribió — Avivando el Fuego`, {
    titulo: hola(receiverName),
    parrafos: [`${senderName} te envió un mensaje:`],
    recuadro: { texto: texto.length > 100 ? `${texto.slice(0, 100)}…` : texto },
    boton: { texto: "Ver el mensaje", enlace: `${APP_URL}/mensajes` },
    baja: `${APP_URL}/perfil?tab=notificaciones`,
  });
}

export function sendNewCourseEmail(to: string, courseName: string, courseId: number, receiverName?: string | null): void {
  mandar(to, `Curso nuevo: ${courseName} — Avivando el Fuego`, {
    titulo: hola(receiverName),
    parrafos: ["Hay un curso nuevo en la web:"],
    recuadro: { texto: courseName },
    boton: { texto: "Ver el curso", enlace: `${APP_URL}/capacitaciones/${courseId}` },
    baja: `${APP_URL}/perfil?tab=notificaciones`,
  }, true); // a todos los miembros: detrás de los correos de una persona
}

/** La respuesta de la Administración a un mensaje del formulario de contacto, con lo que la persona escribió debajo. */
export function sendContactReplyEmail(to: string, r: { nombre: string; asunto: string; texto: string; original: string }, alTerminar: AlTerminar): void {
  mandar(to, "Te respondemos — Avivando el Fuego", {
    titulo: hola(r.nombre),
    parrafos: parrafosDe(r.texto),
    recuadro: { texto: r.asunto, detalle: `Nos escribiste: «${r.original.length > 400 ? `${r.original.slice(0, 400)}…` : r.original}»` },
    boton: { texto: "Escribirnos otra vez", enlace: `${APP_URL}/contacto` },
  }, false, alTerminar);
}

export function sendEventReminderEmail(to: string, eventTitle: string, eventDate: string, receiverName?: string | null): void {
  mandar(to, `Recordatorio: ${eventTitle} — Avivando el Fuego`, {
    titulo: hola(receiverName),
    parrafos: ["Te recordamos que tienes un evento próximo:"],
    recuadro: { texto: eventTitle, detalle: `Fecha: ${eventDate}` },
    boton: { texto: "Ver los eventos", enlace: `${APP_URL}/eventos` },
    baja: `${APP_URL}/perfil?tab=notificaciones`,
  });
}
