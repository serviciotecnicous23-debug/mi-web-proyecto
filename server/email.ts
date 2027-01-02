/**
 * El correo de la web, con Resend. Pensado para no tumbar nunca el servidor (una integración anterior lo hizo):
 * - Todo sale por una sola fila, de a dos por segundo y con un tope; quien pide el correo no espera.
 * - Cada llamada tiene 10 segundos; si falla, no se reintenta sola (la Administración puede hacerlo desde el panel).
 * - Sin RESEND_API_KEY no se envía nada y la web sigue igual.
 * - (31-dic) El servicio gratis da 100 correos al día: los de un grupo y los avisos entre personas paran antes, para que
 *   siempre queden para las contraseñas y las cuentas nuevas (HASTA, en shared/correos.ts).
 * - (24-dic) Quien lo pide puede saber cómo terminó (`alTerminar`), y todos los correos usan el mismo dibujo
 *   (shared/correo-html.ts), que nunca deja pasar código dentro de un nombre o de un mensaje.
 *
 * Variables de entorno:
 *   RESEND_API_KEY  la clave de resend.com (sin ella no sale ningún correo)
 *   EMAIL_FROM      quién escribe (por defecto, «Avivando el Fuego <noreply@ministerioavivandoelfuego.com>»)
 *   APP_URL         la dirección de la web para los enlaces
 */
import { Resend } from "resend";
import { CORREOS_POR_DIA, HASTA, nombreCorto, parrafosDe, type CorreoArmado, type TipoSolo } from "@shared/correos";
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
/** Los que dejan sitio en el cupo del día; `false` (contraseña, cuenta, contacto) sale siempre. */
type Cede = keyof typeof HASTA | false;
type EnFila = Envio & { alTerminar?: AlTerminar; cede: Cede };

const emailQueue: EnFila[] = [];
let queueProcessing = false;
let sinCupoHasta = 0;

/** Cuántos lleva el servicio en su día, que es el de UTC. Lo dice en cada respuesta, y solo en el plan que tiene tope. */
let uso = { dia: "", van: 0 };
const diaUtc = () => new Date().toISOString().slice(0, 10);
/** Los correos que han salido hoy; null si el servicio todavía no lo ha dicho. */
export const correosDeHoy = (): number | null => (uso.dia === diaUtc() ? uso.van : null);
/** ¿Queda cupo para un correo de la cuenta? (al registrarse, para no decir «Te enviamos un correo» si no va a salir). */
export const quedaCupo = (): boolean => (correosDeHoy() ?? 0) < CORREOS_POR_DIA && Date.now() >= sinCupoHasta;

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
export function enviarCorreo(envio: Envio, alTerminar?: AlTerminar, cede: Cede = false): void {
  if (!isEmailConfigured) return avisar(alTerminar, "sin configurar");
  if (emailQueue.length >= MAX_QUEUE_SIZE) {
    // se pierde el último de un grupo, no el de una persona
    const deGrupo = cede !== "grupo" && emailQueue[emailQueue.length - 1].cede === "grupo" ? emailQueue.pop() : undefined;
    console.warn(`[email] Queue full (${MAX_QUEUE_SIZE}), dropping email to ${oculto((deGrupo ?? envio).to)}`);
    avisar(deGrupo ? deGrupo.alTerminar : alTerminar, "fila llena");
    if (!deGrupo) return;
  }
  const deUnGrupo = cede === "grupo" ? -1 : emailQueue.findIndex((x) => x.cede === "grupo");
  emailQueue.splice(deUnGrupo < 0 ? emailQueue.length : deUnGrupo, 0, { ...envio, alTerminar, cede });
  void processQueue();
}

async function processQueue(): Promise<void> {
  if (queueProcessing || emailQueue.length === 0) return;
  queueProcessing = true;
  while (emailQueue.length > 0) {
    const email = emailQueue.shift()!;
    if (email.cede === "grupo" && Date.now() < sinCupoHasta) {
      avisar(email.alTerminar, "daily_quota_exceeded");
      continue;
    }
    if (email.cede && (correosDeHoy() ?? 0) >= HASTA[email.cede]) {
      avisar(email.alTerminar, "reserva del día");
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
  const dia = diaUtc();
  let reloj: NodeJS.Timeout | undefined;
  const tope = new Promise<never>((_, no) => {
    reloj = setTimeout(() => no(new Error("timeout: el servicio de correo no respondió")), TIMEOUT_MS);
  });
  try {
    const result = await Promise.race([getResend().emails.send({ from: EMAIL_FROM, to, subject, html, ...(text ? { text } : {}), ...(headers ? { headers } : {}) }), tope]);
    // también viene cuando hay error; sin conexión no hay cabeceras
    const van = parseInt(result.headers?.["x-resend-daily-quota"] ?? "", 10);
    if (van >= 0) uso = { dia, van };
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

/** A quién va: con su cuenta, para anotarlo en su ficha; o solo el correo, si no se sabe de quién es. */
export type Para = string | { id: number; email: string };

/**
 * Cuál fue, para anotarlo en la ficha de la persona (1-ene-2027; lo guarda server/correos.ts). `detalle` es el curso o el
 * evento: nunca quién le escribió en privado, ni un enlace con su código.
 */
export type CorreoSolo = { tipo: TipoSolo; para: Para; detalle?: string };
let anotar: (c: CorreoSolo, error: string | null) => void = () => {};
/** Quién anota los que salen solos. */
export const alMandarSolo = (f: typeof anotar): void => void (anotar = f);

/** Un correo con el dibujo de la web, sin esperar a que salga. */
function mandar(cual: Omit<CorreoSolo, "para">, para: Para, asunto: string, c: Suelto, cede: Cede = false, alTerminar?: AlTerminar): void {
  const correo: CorreoArmado = { area: "ministerio", ...c, asunto: asunto.replace(/\s+/g, " ").trim() };
  const to = typeof para === "string" ? para : para.email;
  enviarCorreo({ to, subject: correo.asunto, html: htmlDeCorreo(correo, APP_URL), text: textoDeCorreo(correo, APP_URL) }, (error) => {
    if (isEmailConfigured) anotar({ ...cual, para }, error);
    alTerminar?.(error);
  }, cede);
}

/** «Hola, María» (o «Hola», si la cuenta no tiene nombre). */
const hola = (nombre?: string | null) => (nombre?.trim() ? `Hola, ${nombreCorto(nombre)}` : "Hola");

export function sendPasswordResetEmail(to: Para, token: string, displayName: string | null, usuario: string): void {
  mandar({ tipo: "clave" }, to, "Crea tu contraseña nueva — Avivando el Fuego", {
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
export function sendVerificationEmail(to: Para, token: string, displayName?: string | null, alTerminar?: (error: string | null) => void): void {
  mandar({ tipo: "confirmar" }, to, "Confirma tu correo — Avivando el Fuego", {
    titulo: displayName?.trim() ? `¡Te damos la bienvenida, ${nombreCorto(displayName)}!` : "¡Te damos la bienvenida!",
    parrafos: [
      "Tu cuenta está lista y ya puedes estudiar en la academia. Toca el botón para confirmar que este correo es tuyo: así podemos avisarte de tus clases y ayudarte si olvidas tu contraseña.",
      "El enlace sirve por 24 horas.",
    ],
    boton: { texto: "Confirmar mi correo", enlace: `${APP_URL}/verificar-email?token=${token}` },
  }, false, alTerminar);
}

/** El aviso de un mensaje del chat. El de la Administración llega casi entero: quien no entra a la web lo lee en su correo. */
export function sendDirectMessageEmail(to: Para, de: { id: number; nombre: string; administracion?: boolean }, mensaje: string, receiverName?: string | null): void {
  const texto = mensaje.trim();
  const tope = de.administracion ? 900 : 100;
  const quien = de.administracion ? `${de.nombre}, de la Administración,` : de.nombre;
  mandar({ tipo: "mensaje", ...(de.administracion ? { detalle: "De la Administración" } : {}) }, to, `${quien} te escribió — Avivando el Fuego`, {
    titulo: hola(receiverName),
    parrafos: [`${quien} te envió un mensaje:`],
    recuadro: { texto: texto.length > tope ? `${texto.slice(0, tope)}…` : texto },
    boton: { texto: de.administracion ? "Leer y contestar" : "Ver el mensaje", enlace: `${APP_URL}/mensajes?to=${de.id}` },
    baja: `${APP_URL}/perfil?tab=notificaciones`,
  }, "aviso");
}

export function sendNewCourseEmail(to: Para, courseName: string, courseId: number, receiverName?: string | null): void {
  mandar({ tipo: "curso", detalle: courseName }, to, `Curso nuevo: ${courseName} — Avivando el Fuego`, {
    titulo: hola(receiverName),
    parrafos: ["Hay un curso nuevo en la web:"],
    recuadro: { texto: courseName },
    boton: { texto: "Ver el curso", enlace: `${APP_URL}/capacitaciones/${courseId}` },
    baja: `${APP_URL}/perfil?tab=notificaciones`,
  }, "grupo"); // a todos los miembros: detrás de los correos de una persona
}

/** La respuesta de la Administración a un mensaje del formulario de contacto, con lo que la persona escribió debajo. */
export function sendContactReplyEmail(to: Para, r: { nombre: string; asunto: string; texto: string; original: string }, alTerminar: AlTerminar): void {
  mandar({ tipo: "respuesta", detalle: r.asunto }, to, "Te respondemos — Avivando el Fuego", {
    titulo: hola(r.nombre),
    parrafos: parrafosDe(r.texto),
    recuadro: { texto: r.asunto, detalle: `Nos escribiste: «${r.original.length > 400 ? `${r.original.slice(0, 400)}…` : r.original}»` },
    boton: { texto: "Escribirnos otra vez", enlace: `${APP_URL}/contacto` },
  }, false, alTerminar);
}

export function sendEventReminderEmail(to: Para, eventTitle: string, eventDate: string, receiverName?: string | null): void {
  mandar({ tipo: "evento", detalle: eventTitle }, to, `Recordatorio: ${eventTitle} — Avivando el Fuego`, {
    titulo: hola(receiverName),
    parrafos: ["Te recordamos que tienes un evento próximo:"],
    recuadro: { texto: eventTitle, detalle: `Fecha: ${eventDate}` },
    boton: { texto: "Ver los eventos", enlace: `${APP_URL}/eventos` },
    baja: `${APP_URL}/perfil?tab=notificaciones`,
  }, "aviso");
}
