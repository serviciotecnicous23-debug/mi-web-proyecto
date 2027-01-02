/**
 * Los correos listos de la Administración (24-dic-2026, pedido de Luis; docs/correos-listos.md): «una especie de botón
 * para yo enviarle un correo de varios tipos… y pueda seleccionar el enlace o hasta donde la persona tenga que ir».
 *
 * Aquí están las reglas, sin base de datos ni pantalla: en qué parte del camino va cada persona (su cuenta, la
 * inscripción, su materia, su lección), qué correo le toca, qué dice cada uno y adónde lleva su botón. Las usan
 * server/correos.ts, que arma y envía, y el panel, que muestra la vista previa con las mismas palabras.
 */
import type { InicioAcademia } from "./academia-base";
import { horaDe } from "./actividad";
import { DIAS_QUE_PIDE_GOOGLE, PERSONAS_QUE_PIDE_GOOGLE, RUTA_APP, RUTA_DESCARGAR, RUTA_INSTALAR, type EstadoApp, type PruebaDePersona } from "./app-movil";

/** Días sin estudiar para escribirle «Te extrañamos» (los mismos de la tabla de alumnos). */
export const DIAS_PAUSA = 7;
/** Errores por reparar desde los que vale la pena avisarle. */
export const ERRORES_AVISAR = 3;
/** Una cuenta es reciente (y se le da la bienvenida) en sus primeros días. */
export const DIAS_RECIENTE = 21;
/** Al escribirle a un grupo no se le repite el mismo correo a quien lo recibió hace menos de estos días. */
export const DIAS_SIN_REPETIR = 3;
/** Los correos que el servicio gratis da cada día. */
export const CORREOS_POR_DIA = 100;
/**
 * Hasta cuántos correos del día salen los de un grupo y los avisos entre personas (un mensaje, un evento). Lo que queda es
 * para la contraseña nueva y el «Confirma tu correo» de otras personas, que salen del mismo cupo.
 */
export const HASTA = { grupo: 70, aviso: 90 } as const;
/** Cuántas personas, como mucho, en un solo envío: más no caben en un día. */
export const MAXIMO_POR_ENVIO = HASTA.grupo;
export const MAXIMO_DE_INVITACIONES = HASTA.grupo;
export const LIMITES_CORREO = { asunto: 140, texto: 3000 } as const;

const DIA = 86_400_000;
/** A qué hora de Texas empieza otro día para el servicio, que lo cuenta en UTC: «6:00 p. m.» (7:00 en verano). */
export const horaDelCupo = (ahora = Date.now()): string => horaDe(new Date((Math.floor(ahora / DIA) + 1) * DIA).toISOString());

// ---------------------------------------------------------------- en qué parte del camino va cada persona

export type EtapaPersona =
  /** Tiene cuenta y le falta inscribirse en la academia (o completar su ficha). */
  | "sin-inscribirse"
  /** Ya es alumna y todavía no elige su primera materia. */
  | "sin-materia"
  /** Tiene su primera materia y ninguna lección completa. */
  | "sin-empezar"
  | "estudiando"
  /** Lleva una semana o más sin estudiar. */
  | "en-pausa"
  /** Completó las lecciones de su materia y le falta el examen. */
  | "examen"
  /** Aprobó y todavía no sigue con otra materia. */
  | "otra-materia"
  /** Se retiró, está en pausa o ya terminó: no se le mandan recordatorios. */
  | "aparte";

export const NOMBRE_ETAPA: Record<EtapaPersona, string> = {
  "sin-inscribirse": "Sin inscribirse en la academia",
  "sin-materia": "En la academia, sin materia",
  "sin-empezar": "Con materia, sin empezar",
  estudiando: "Estudiando",
  "en-pausa": "Dejó de estudiar",
  examen: "Le falta el examen",
  "otra-materia": "Aprobó, sin otra materia",
  aparte: "Con retiro, pausa o graduación",
};

const APARTE = new Set(["retirado", "pausa", "egresado", "graduado"]);

export function etapaDe(d: { inicio: InicioAcademia; estatus: string | null; dias: number | null }): EtapaPersona {
  const { inicio, estatus, dias } = d;
  if (inicio.paso === "inscribirse") return "sin-inscribirse";
  if (estatus && APARTE.has(estatus)) return "aparte";
  // (quien ya aprobó todo lo que hay no tiene un paso pendiente)
  if (inicio.paso === "elegir") return !inicio.materia ? "aparte" : inicio.aprobadas ? "otra-materia" : "sin-materia";
  if (!inicio.leccion) return "examen";
  if (!inicio.materia?.hechas && !inicio.aprobadas) return "sin-empezar";
  return dias != null && dias >= DIAS_PAUSA ? "en-pausa" : "estudiando";
}

/** Una persona con cuenta, vista desde los correos. La arma server/correos.ts y solo la ve la Administración. */
export interface PersonaCorreo {
  id: number;
  nombre: string;
  usuario: string;
  correo: string | null;
  telefono: string | null;
  pais: string | null;
  avatar: string | null;
  /** Confirmó que el correo es suyo. Sin confirmar también se le puede escribir. */
  verificada: boolean;
  /** La Administración aprobó su cuenta. */
  aprobada: boolean;
  /** Es de la Administración: no cuenta en el camino ni en los grupos. */
  administra: boolean;
  /** Cuándo creó su cuenta. */
  desde: string;
  etapa: EtapaPersona;
  materia: { id: string; titulo: string; hechas: number; lecciones: number } | null;
  leccion: { id: string; titulo: string; n: number } | null;
  /** Lecciones completas y materias aprobadas, en total. */
  lecciones: number;
  aprobadas: number;
  /** Días sin estudiar (null si nunca entró a la academia). */
  dias: number | null;
  /** Preguntas de sus prácticas que esperan su repaso con Bernabé. */
  errores: number;
  /** Acepta los recordatorios por correo (los de su cuenta le llegan siempre). */
  recordatorios: boolean;
  /** Acepta las invitaciones generales: ninguna cuenta con su mismo correo pidió dejar de recibirlas. */
  invitaciones: boolean;
  /** Cuándo recibió cada correo, el más reciente de cada plantilla. */
  recibidos: Partial<Record<PlantillaId, string>>;
  /** La aplicación del teléfono: en qué va para todos, si esta persona la prueba y si ya la abrió. */
  /** `abierta`: cuándo aprobó Google la prueba; null mientras la revisa. */
  /** `gmail`: el correo con que está en la prueba y, si no está, el de su cuenta. */
  app: { estado: EstadoApp; abierta: string | null; prueba: PruebaDePersona; usa: boolean; gmail: string | null };
}

// ---------------------------------------------------------------- las plantillas

export type PlantillaId =
  | "bienvenida" | "aprobada" | "aprobada-academia" | "verificar" | "clave"
  | "inscribete" | "primera-materia" | "primera-leccion" | "sigue" | "te-extranamos" | "examen" | "errores" | "felicitaciones"
  | "app-probar" | "app-instalar" | "app-descargar"
  | "propio";

/** Adónde lleva el botón. `materia:<id>` es la página de una materia; «verificar» y «clave» llevan un código personal. */
export type DestinoId = "siguiente" | "inscripcion" | "salon" | "materias" | "tutor" | "academia" | "inicio" | "perfil" | "app" | "instalar" | "descargar" | "ninguno" | "verificar" | "clave" | `materia:${string}`;

export interface Plantilla {
  id: PlantillaId;
  grupo: "cuenta" | "academia" | "app" | "propio";
  /** Cómo se llama en el panel, y cuándo sirve. */
  nombre: string;
  cuando: string;
  asunto: string;
  titulo: string;
  /** Los párrafos, separados por una línea en blanco (así también se editan). */
  texto: string;
  boton: string;
  destino: DestinoId;
  /** En qué paso del camino está quien lo recibe (dibuja los cuatro pasos en el correo). */
  paso?: 1 | 2 | 3;
  /** Es un recordatorio: respeta a quien pidió no recibirlos. Los de la cuenta llegan siempre. */
  recordatorio: boolean;
  /** Va arriba del correo, a todo lo ancho. */
  imagen?: ImagenCorreo;
  /** Al escribirle a un grupo, cuántos días no se le repite a quien ya lo recibió (si no lo dice, DIAS_SIN_REPETIR). */
  sinRepetir?: number;
  /** Una invitación general: a quien tiene dos cuentas con el mismo correo le llega una sola vez. */
  unoPorCorreo?: true;
}
/** Una imagen de la web (`ruta`) con lo que dice, para quien no la carga. */
export type ImagenCorreo = { ruta: string; ancho: number; alto: number; alt: string };

/** La portada de la aplicación en Google Play (la misma de app-movil/play-store). */
const PORTADA_APP: ImagenCorreo = { ruta: "/app/portada-es.jpg", ancho: 1024, alto: 500, alt: "La aplicación Avivando el Fuego: academia bíblica, Biblia, radio y oración" };

export const PLANTILLAS_CORREO: readonly Plantilla[] = [
  {
    id: "bienvenida",
    grupo: "cuenta",
    nombre: "Bienvenida",
    cuando: "Para quien acaba de crear su cuenta.",
    asunto: "{nombre}, te damos la bienvenida a Avivando el Fuego",
    titulo: "¡Qué alegría tenerte aquí, {nombre}!",
    texto:
      "Tu cuenta está lista. Con ella puedes estudiar en nuestra academia bíblica: es gratis, desde el teléfono y a tu ritmo.\n\n" +
      "El primer paso es inscribirte. Llenas tu ficha en unos dos minutos, queda aprobada al instante y eliges tu primera materia.",
    boton: "Inscribirme en la academia",
    destino: "inscripcion",
    paso: 1,
    recordatorio: false,
  },
  {
    id: "aprobada-academia",
    grupo: "cuenta",
    nombre: "Cuenta aprobada: sigue con tu inscripción",
    cuando: "Aprobaste su cuenta y le falta inscribirse en la academia.",
    asunto: "{nombre}, tu cuenta fue aprobada: continúa tu inscripción",
    titulo: "¡Tu cuenta fue aprobada, {nombre}!",
    texto:
      "Te damos la bienvenida. La Administración del ministerio aprobó tu cuenta y ya tienes abierta toda la web.\n\n" +
      "Ahora continúa con tu inscripción en la Academia Avivando el Fuego. Es gratis: llenas tu ficha en unos dos minutos, eliges tu primera materia y empiezas hoy mismo.",
    boton: "Continuar mi inscripción",
    destino: "inscripcion",
    paso: 1,
    recordatorio: false,
  },
  {
    id: "aprobada",
    grupo: "cuenta",
    nombre: "Cuenta aprobada",
    cuando: "Solo le avisa que ya puede usar toda la web.",
    asunto: "{nombre}, tu cuenta fue aprobada",
    titulo: "¡Buenas noticias, {nombre}!",
    texto:
      "La Administración del ministerio aprobó tu cuenta. Ya tienes abierta toda la web: la academia, la comunidad, los mensajes y los planes de lectura.\n\n" +
      "Gracias por ser parte de esta familia.",
    boton: "Entrar a mi cuenta",
    destino: "inicio",
    recordatorio: false,
  },
  {
    id: "verificar",
    grupo: "cuenta",
    nombre: "Confirma tu correo",
    cuando: "Creó su cuenta y no ha confirmado que el correo es suyo.",
    asunto: "{nombre}, confirma tu correo",
    titulo: "Confirma tu correo, {nombre}",
    texto:
      "Toca el botón para confirmar que este correo es tuyo. Así podemos avisarte de tus clases y ayudarte si algún día olvidas tu contraseña.\n\n" +
      "El enlace sirve por 7 días.",
    boton: "Confirmar mi correo",
    destino: "verificar",
    recordatorio: false,
  },
  {
    id: "clave",
    grupo: "cuenta",
    nombre: "¿No puedes entrar? Crea otra contraseña",
    cuando: "Te dijo que olvidó su contraseña o que no puede entrar.",
    asunto: "{nombre}, entra de nuevo a tu cuenta",
    titulo: "Vuelve a entrar, {nombre}",
    texto:
      "Con este botón creas una contraseña nueva. Después entra con tu usuario «{usuario}» o con este mismo correo.\n\n" +
      "El enlace sirve por 24 horas. Si no lo necesitas, no hagas nada: tu contraseña de siempre sigue igual.",
    boton: "Crear mi contraseña nueva",
    destino: "clave",
    recordatorio: false,
  },
  {
    id: "inscribete",
    grupo: "academia",
    nombre: "Inscríbete en la academia",
    cuando: "Tiene su cuenta y todavía no se inscribe en la academia.",
    asunto: "{nombre}, tu lugar en la academia te espera",
    titulo: "Tu lugar te espera, {nombre}",
    texto:
      "Ya tienes tu cuenta. Para empezar en la Academia Avivando el Fuego falta llenar tu ficha: son unos dos minutos, desde el teléfono, y queda aprobada al instante.\n\n" +
      "Te esperan lecciones cortas con la Biblia, para leer o escuchar, prácticas que ayudan a recordar y certificados. Todo gratis.",
    boton: "Inscribirme ahora",
    destino: "inscripcion",
    paso: 1,
    recordatorio: true,
    unoPorCorreo: true,
  },
  {
    id: "primera-materia",
    grupo: "academia",
    nombre: "Elige tu primera materia",
    cuando: "Se inscribió en la academia y no ha elegido materia.",
    asunto: "{nombre}, tu primera materia te está esperando",
    titulo: "Ya eres parte de la academia, {nombre}",
    texto:
      "Tu inscripción está lista. Ahora entra a tu salón, inscríbete en «{materia}» y se abre tu primera lección.\n\n" +
      "Es un solo toque, y puedes empezar hoy mismo.",
    boton: "Elegir mi materia",
    destino: "salon",
    paso: 2,
    recordatorio: true,
  },
  {
    id: "primera-leccion",
    grupo: "academia",
    nombre: "Empieza tu primera lección",
    cuando: "Ya tiene materia y no ha completado ninguna lección.",
    asunto: "{nombre}, tu primera lección está abierta",
    titulo: "Hoy es un buen día para empezar, {nombre}",
    texto:
      "Ya tienes tu lugar en la materia «{materia}». Tu primera lección es «{leccion}»: puedes leerla o escucharla, y al final una práctica corta te ayuda a recordarla.\n\n" +
      "Tu avance se guarda solo: puedes parar y seguir cuando quieras.",
    boton: "Empezar mi lección",
    destino: "siguiente",
    paso: 3,
    recordatorio: true,
  },
  {
    id: "sigue",
    grupo: "academia",
    nombre: "Sigue donde quedaste",
    cuando: "Le recuerda en qué lección va.",
    asunto: "{nombre}, sigue donde quedaste",
    titulo: "Vas por buen camino, {nombre}",
    texto:
      "En «{materia}» llevas {hechas} de {total} lecciones. La que sigue es «{leccion}».\n\n" +
      "Un ratito cada día vale más que mucho en un solo día. Tu lección te espera.",
    boton: "Seguir estudiando",
    destino: "siguiente",
    recordatorio: true,
  },
  {
    id: "te-extranamos",
    grupo: "academia",
    nombre: "Te extrañamos",
    cuando: "Lleva días sin estudiar.",
    asunto: "{nombre}, te extrañamos en la academia",
    titulo: "Te extrañamos, {nombre}",
    texto:
      "Hace {dias} que no entras a estudiar. Tu avance está guardado: te espera «{leccion}», de la materia «{materia}».\n\n" +
      "Con diez minutos hoy retomas el camino. Si algo se te hizo difícil, escríbenos y te ayudamos.",
    boton: "Retomar mi lección",
    destino: "siguiente",
    recordatorio: true,
  },
  {
    id: "examen",
    grupo: "academia",
    nombre: "Te falta el examen",
    cuando: "Completó las lecciones de su materia y le falta el examen.",
    asunto: "{nombre}, te falta el examen",
    titulo: "¡Ya casi terminas, {nombre}!",
    texto:
      "Completaste todas las lecciones de «{materia}». Para aprobarla te falta el examen.\n\n" +
      "Repasa con calma tus lecciones y entra cuando quieras. ¡Tú puedes!",
    boton: "Ir a mi examen",
    destino: "siguiente",
    recordatorio: true,
  },
  {
    id: "errores",
    grupo: "academia",
    nombre: "Repara tus errores con Bernabé",
    cuando: "Tiene preguntas falladas que esperan su repaso.",
    asunto: "{nombre}, Bernabé te ayuda con lo que fallaste",
    titulo: "Repasa con Bernabé, {nombre}",
    texto:
      "De tus prácticas quedaron {errores} preguntas por repasar. Bernabé, tu tutor, te las explica una por una, y al corregirlas sumas puntos.\n\n" +
      "Equivocarse también es aprender: lo que se corrige es lo que más se recuerda.",
    boton: "Repasar con Bernabé",
    destino: "tutor",
    recordatorio: true,
  },
  {
    id: "felicitaciones",
    grupo: "academia",
    nombre: "¡Felicitaciones!",
    cuando: "Para celebrar lo que ha logrado y animar a seguir.",
    asunto: "¡Felicitaciones, {nombre}!",
    titulo: "¡Felicitaciones, {nombre}!",
    texto:
      "En la Academia Avivando el Fuego ya {logro}. Dios bendiga tu dedicación.\n\n" +
      "Lo que aprendes hoy va a bendecir a muchos. Sigue adelante: te espera «{materia}».",
    boton: "Seguir adelante",
    destino: "siguiente",
    recordatorio: true,
  },
  {
    id: "app-probar",
    grupo: "app",
    nombre: "Ayúdanos a probar la aplicación",
    cuando: "La aplicación está en prueba y esta persona no se ha anotado.",
    asunto: "{nombre}, ¿nos ayudas a estrenar la aplicación?",
    titulo: "¿Nos ayudas a estrenar la aplicación, {nombre}?",
    texto:
      `Nuestra aplicación para Android está casi lista. Antes de que salga en Google Play, ${PERSONAS_QUE_PIDE_GOOGLE} personas tienen que probarla durante ${DIAS_QUE_PIDE_GOOGLE} días.\n\n` +
      "Si tienes un teléfono Android, toca el botón y deja el correo de Google que usas en él. Te escribimos en cuanto puedas instalarla.\n\n" +
      "¿Tienes iPhone? En esa misma página ves cómo ponerla en tu pantalla hoy.",
    boton: "Quiero probarla",
    destino: "app",
    recordatorio: true,
    imagen: PORTADA_APP,
    sinRepetir: 14,
    unoPorCorreo: true,
  },
  {
    id: "app-instalar",
    grupo: "app",
    nombre: "Ya puedes instalar la aplicación",
    cuando: "Ya la agregaste en Google Play y Google aprobó la prueba.",
    asunto: "{nombre}, ya puedes instalar la aplicación",
    titulo: "Ya puedes instalarla, {nombre}",
    texto:
      "Ya tienes acceso a nuestra aplicación antes de que salga para todos. Abre este mensaje en tu teléfono Android y toca el botón: primero aceptas la invitación de Google y después la instalas desde Google Play.\n\n" +
      "Entra con {gmail}: con otra cuenta de Google no abre.\n\n" +
      `Te pedimos dos cosas: déjala instalada por lo menos ${DIAS_QUE_PIDE_GOOGLE} días y úsala cuando puedas. Si algo no funciona, escríbenos y lo arreglamos.`,
    boton: "Instalar la aplicación",
    destino: "instalar",
    recordatorio: false,
    imagen: PORTADA_APP,
    unoPorCorreo: true,
  },
  {
    id: "app-descargar",
    grupo: "app",
    nombre: "Descarga nuestra aplicación",
    cuando: "La aplicación ya está en Google Play y esta persona no la ha abierto.",
    asunto: "{nombre}, descarga nuestra aplicación",
    titulo: "Lleva Avivando el Fuego en tu teléfono, {nombre}",
    texto:
      "Nuestra aplicación ya está en Google Play y es gratis: la academia, la Biblia, la oración y la radio, que sigue sonando con la pantalla apagada.\n\n" +
      "Es tu misma cuenta, así que tu avance sigue donde lo dejaste. ¿Tienes iPhone? El mismo botón te muestra cómo ponerla en tu pantalla.",
    boton: "Descargar la aplicación",
    destino: "descargar",
    recordatorio: true,
    imagen: PORTADA_APP,
    sinRepetir: 30,
    unoPorCorreo: true,
  },
  {
    id: "propio",
    grupo: "propio",
    nombre: "Escribir el mío",
    cuando: "Escribes el asunto y el mensaje, y eliges adónde lleva el botón.",
    asunto: "",
    titulo: "Hola, {nombre}",
    texto: "",
    boton: "Entrar a la web",
    destino: "inicio",
    recordatorio: true,
  },
];

export const plantillaDe = (id: string): Plantilla | undefined => PLANTILLAS_CORREO.find((p) => p.id === id);

export const NOMBRE_GRUPO_PLANTILLA: Record<Plantilla["grupo"], string> = { cuenta: "Su cuenta", academia: "La academia", app: "La aplicación", propio: "Otro" };

/** Cuántas personas, como mucho, en un envío de este correo. */
export const maximoDe = (id: PlantillaId): number => (plantillaDe(id)?.grupo === "app" ? MAXIMO_DE_INVITACIONES : MAXIMO_POR_ENVIO);
/** Cuántos días no se le repite a quien ya lo recibió, al escribirle a un grupo. */
export const sinRepetirDe = (id: PlantillaId): number => plantillaDe(id)?.sinRepetir ?? DIAS_SIN_REPETIR;

// ---------------------------------------------------------------- a quién le sirve cada correo

/** Por qué este correo no le sirve a esta persona ahora; null si sí le sirve. */
export function noLeSirve(id: PlantillaId, p: PersonaCorreo): string | null {
  const enLaAcademia = p.etapa !== "sin-inscribirse";
  const primeroInscribirse = "Todavía no se inscribe en la academia.";
  switch (id) {
    case "aprobada":
      return p.aprobada ? null : "Su cuenta todavía no está aprobada.";
    case "aprobada-academia":
      return !p.aprobada ? "Su cuenta todavía no está aprobada." : enLaAcademia ? "Ya se inscribió en la academia." : null;
    case "verificar":
      return p.verificada ? "Ya confirmó su correo." : null;
    case "inscribete":
      return enLaAcademia ? "Ya se inscribió en la academia." : null;
    case "primera-materia":
      return !enLaAcademia ? primeroInscribirse : p.etapa === "sin-materia" && p.materia ? null : "Ya eligió su primera materia.";
    case "primera-leccion":
      return !enLaAcademia ? primeroInscribirse : p.etapa === "sin-empezar" ? null : "No está por empezar su primera lección.";
    case "sigue":
      return !enLaAcademia ? primeroInscribirse : p.leccion && p.materia && p.etapa !== "aparte" ? null : "No tiene una lección abierta.";
    case "te-extranamos":
      return !enLaAcademia ? primeroInscribirse : !p.leccion || !p.materia || p.etapa === "aparte" ? "No tiene una lección abierta." : (p.dias ?? 0) < 2 ? "Estudió hace poco." : null;
    case "examen":
      return p.etapa === "examen" && p.materia ? null : "No le toca un examen ahora.";
    case "errores":
      return p.errores > 0 ? null : "No tiene errores por reparar.";
    case "felicitaciones":
      return (p.lecciones > 0 || p.aprobadas > 0) && p.materia ? null : "Todavía no completa lecciones.";
    case "app-probar":
      return p.app.estado !== "prueba" ? "La aplicación no está en prueba." : p.app.prueba !== "no" ? "Ya se anotó para probarla." : null;
    case "app-instalar":
      if (p.app.estado !== "prueba") return "La aplicación no está en prueba.";
      return p.app.prueba === "no" ? "No se ha anotado para probarla." : p.app.prueba === "anotada" ? "Falta agregar su correo en Google Play." : !p.app.abierta ? "Google todavía está revisando la prueba." : p.app.usa ? "Ya abrió la aplicación." : null;
    case "app-descargar":
      return p.app.estado !== "publicada" ? "La aplicación todavía no está publicada." : p.app.usa ? "Ya tiene la aplicación." : null;
    default:
      return null;
  }
}

/** Por qué no se le puede escribir por correo: no tiene, o pidió no recibir recordatorios. */
export function noSePuedeEscribir(id: PlantillaId, p: PersonaCorreo): string | null {
  if (!p.correo) return "No tiene correo en su cuenta.";
  const t = plantillaDe(id);
  if (t?.recordatorio && !(t.unoPorCorreo ? p.invitaciones : p.recordatorios)) return "Pidió no recibir recordatorios por correo.";
  return null;
}

/** ¿Recibió este mismo correo hace menos de `dias` días? */
export function yaLoRecibio(id: PlantillaId, p: PersonaCorreo, dias = DIAS_SIN_REPETIR, ahora = Date.now()): boolean {
  const cuando = p.recibidos[id];
  // si «Ya puedes instalar» le llegó antes de que Google aprobara la prueba, no le sirvió: se le vuelve a escribir
  if (cuando && id === "app-instalar" && p.app.abierta && Date.parse(cuando) < Date.parse(p.app.abierta)) return false;
  return !!cuando && ahora - Date.parse(cuando) < dias * DIA;
}

export type QuedaFuera = { id: number; nombre: string; motivo: string };

/** Dos cuentas con el mismo buzón reciben la misma invitación. «Ya puedes instalar» dice además con qué correo de Google entrar. */
const buzonDe = (id: PlantillaId, p: PersonaCorreo) => `${p.correo?.trim().toLowerCase()} ${id === "app-instalar" ? p.app.gmail : ""}`;
/** De las cuentas de un mismo correo recibe la invitación la inscrita; si no, la confirmada; si no, la más vieja. */
const primeroLaSuya = (a: PersonaCorreo, b: PersonaCorreo) =>
  Number(b.etapa !== "sin-inscribirse") - Number(a.etapa !== "sin-inscribirse") || Number(b.verificada) - Number(a.verificada) || a.desde.localeCompare(b.desde);

/** A quién se le envía y quién queda fuera, con su porqué. A un grupo no se le repite lo que recibió hace poco. */
export function repartir(plantilla: PlantillaId, personas: readonly PersonaCorreo[], ahora = Date.now()): { van: PersonaCorreo[]; fuera: QuedaFuera[] } {
  const van: PersonaCorreo[] = [];
  const fuera: QuedaFuera[] = [];
  const grupo = personas.length > 1;
  const dias = sinRepetirDe(plantilla);
  for (const p of personas) {
    const motivo =
      noSePuedeEscribir(plantilla, p) ?? noLeSirve(plantilla, p) ??
      (grupo && yaLoRecibio(plantilla, p, dias, ahora) ? `Lo recibió hace menos de ${dias} días.` : null) ??
      // dos toques seguidos al botón no son dos correos
      (!grupo && yaLoRecibio(plantilla, p, 1 / 720, ahora) ? "Se lo acabas de enviar." : null);
    if (motivo) fuera.push({ id: p.id, nombre: p.nombre, motivo });
    else van.push(p);
  }
  if (!plantillaDe(plantilla)?.unoPorCorreo) return { van, fuera };
  const elegida = new Map<string, PersonaCorreo>();
  for (const p of [...van].sort(primeroLaSuya)) if (!elegida.has(buzonDe(plantilla, p))) elegida.set(buzonDe(plantilla, p), p);
  const sobran = van.filter((p) => elegida.get(buzonDe(plantilla, p)) !== p);
  return {
    van: van.filter((p) => !sobran.includes(p)),
    fuera: [...fuera, ...sobran.map((p) => ({ id: p.id, nombre: p.nombre, motivo: "Comparte el correo con otra cuenta de la lista." }))],
  };
}

/** Lo que responde el servidor al pedir la lista y al enviar. */
export interface CorreosVista {
  /** ¿La web puede enviar correos? (falta la clave del servicio si no). */
  configurado: boolean;
  /** Los correos que han salido hoy, de los CORREOS_POR_DIA; null si el servicio todavía no lo ha dicho. */
  salieronHoy: number | null;
  /** La dirección de la web en los enlaces de los correos. */
  base: string;
  personas: PersonaCorreo[];
  materias: { id: string; titulo: string }[];
}
export interface RespuestaEnvio {
  lote: string;
  enviados: number;
  enCola: number;
  fallos: QuedaFuera[];
  fuera: QuedaFuera[];
}

/** El correo que le toca a una persona según por dónde va: es el que sale elegido al tocar el sobre. */
export function correoQueLeToca(p: PersonaCorreo, ahora = Date.now()): PlantillaId {
  const reciente = ahora - Date.parse(p.desde) < DIAS_RECIENTE * DIA;
  switch (p.etapa) {
    case "sin-inscribirse":
      if (reciente && p.aprobada && !p.recibidos["aprobada-academia"]) return "aprobada-academia";
      if (reciente && !p.aprobada && !p.recibidos.bienvenida) return "bienvenida";
      return "inscribete";
    case "sin-materia":
      return "primera-materia";
    case "sin-empezar":
      return "primera-leccion";
    case "examen":
      return "examen";
    case "en-pausa":
      return "te-extranamos";
    case "otra-materia":
      return "felicitaciones";
    case "estudiando":
      return p.errores >= ERRORES_AVISAR ? "errores" : "felicitaciones";
    default:
      return "propio";
  }
}

/** Los correos que le sirven a esta persona ahora, con el que le toca de primero. */
export function correosPara(p: PersonaCorreo): PlantillaId[] {
  const toca = correoQueLeToca(p);
  const sirven = PLANTILLAS_CORREO.filter((t) => t.id === toca || !noLeSirve(t.id, p)).map((t) => t.id);
  return [toca, ...sirven.filter((x) => x !== toca)];
}

// ---------------------------------------------------------------- los grupos y el camino

export type GrupoCorreoId =
  | "sin-inscribirse" | "sin-materia" | "sin-empezar" | "en-pausa" | "examen" | "otra-materia" | "con-errores" | "sin-verificar"
  | "app-instalar" | "app-probar" | "app-descargar";
export interface GrupoCorreo {
  id: GrupoCorreoId;
  titulo: string;
  detalle: string;
  plantilla: PlantillaId;
  cumple: (p: PersonaCorreo) => boolean;
}

/** A quién escribirle, en el orden del camino: cada grupo con el correo que lo ayuda a dar el paso que le falta. */
export const GRUPOS_CORREO: readonly GrupoCorreo[] = [
  { id: "sin-inscribirse", titulo: "Tienen cuenta y no se han inscrito", detalle: "Crearon su usuario y les falta la ficha de la academia.", plantilla: "inscribete", cumple: (p) => p.etapa === "sin-inscribirse" },
  { id: "sin-materia", titulo: "Se inscribieron y no tienen materia", detalle: "Les falta un toque para abrir su primera materia.", plantilla: "primera-materia", cumple: (p) => p.etapa === "sin-materia" },
  { id: "sin-empezar", titulo: "Tienen materia y no han empezado", detalle: "Su primera lección está abierta y no la han completado.", plantilla: "primera-leccion", cumple: (p) => p.etapa === "sin-empezar" },
  { id: "en-pausa", titulo: "Dejaron de estudiar", detalle: `Llevan ${DIAS_PAUSA} días o más sin entrar a la academia.`, plantilla: "te-extranamos", cumple: (p) => p.etapa === "en-pausa" },
  { id: "examen", titulo: "Les falta el examen", detalle: "Completaron todas las lecciones de su materia.", plantilla: "examen", cumple: (p) => p.etapa === "examen" },
  { id: "otra-materia", titulo: "Aprobaron y no han seguido", detalle: "Terminaron una materia y no se han inscrito en la siguiente.", plantilla: "felicitaciones", cumple: (p) => p.etapa === "otra-materia" },
  { id: "con-errores", titulo: "Tienen errores por reparar", detalle: "Estudian al día y Bernabé les guarda preguntas para repasar.", plantilla: "errores", cumple: (p) => p.etapa === "estudiando" && p.errores >= ERRORES_AVISAR },
  { id: "sin-verificar", titulo: "No han confirmado su correo", detalle: "Los demás correos les llegan igual.", plantilla: "verificar", cumple: (p) => !p.verificada && !!p.correo },
];

/** Las invitaciones de la aplicación, aparte: no son un paso del camino en la academia. */
export const GRUPOS_APP: readonly GrupoCorreo[] = [
  { id: "app-instalar", titulo: "Ya pueden instalar la aplicación", detalle: "Están en la lista de Google Play y todavía no la han abierto.", plantilla: "app-instalar", cumple: (p) => !noLeSirve("app-instalar", p) },
  { id: "app-probar", titulo: "Invítalos a probar la aplicación", detalle: "Tienen cuenta y no se han anotado para la prueba.", plantilla: "app-probar", cumple: (p) => !noLeSirve("app-probar", p) },
  { id: "app-descargar", titulo: "Invítalos a descargar la aplicación", detalle: "Tienen cuenta y todavía no la han abierto en su teléfono.", plantilla: "app-descargar", cumple: (p) => !noLeSirve("app-descargar", p) },
];

/** Las personas de un grupo, la cuenta más nueva primero. La Administración no entra en los grupos. */
export function personasDelGrupo(id: GrupoCorreoId, personas: readonly PersonaCorreo[]): PersonaCorreo[] {
  const g = [...GRUPOS_CORREO, ...GRUPOS_APP].find((x) => x.id === id);
  return g ? personas.filter((p) => !p.administra && g.cumple(p)).sort((a, b) => b.desde.localeCompare(a.desde)) : [];
}

/** De la cuenta a la primera materia aprobada: cuántas personas llegan a cada paso, para ver dónde se quedan. */
export function caminoDe(personas: readonly PersonaCorreo[]): { id: string; texto: string; n: number; pct: number }[] {
  const todas = personas.filter((p) => !p.administra);
  const pasos: [string, string, (p: PersonaCorreo) => boolean][] = [
    ["cuenta", "Crearon su cuenta", () => true],
    ["inscrita", "Se inscribieron en la academia", (p) => p.etapa !== "sin-inscribirse"],
    ["materia", "Eligieron su primera materia", (p) => p.etapa !== "sin-inscribirse" && (p.etapa !== "sin-materia" && (p.etapa !== "aparte" || p.lecciones > 0 || p.aprobadas > 0))],
    ["empezo", "Completaron su primera lección", (p) => p.lecciones > 0 || p.aprobadas > 0],
    ["aprobo", "Aprobaron una materia", (p) => p.aprobadas > 0],
  ];
  return pasos.map(([id, texto, cumple]) => {
    const n = todas.filter(cumple).length;
    return { id, texto, n, pct: todas.length ? Math.round((n / todas.length) * 100) : 0 };
  });
}

// ---------------------------------------------------------------- adónde lleva el botón

export const RUTA_INSCRIPCION = "/academia/inscripcion?empezar=1";

export const DESTINOS: readonly { id: Exclude<DestinoId, "verificar" | "clave" | `materia:${string}`>; texto: string }[] = [
  { id: "inscripcion", texto: "La inscripción en la academia" },
  { id: "siguiente", texto: "Lo que le toca ahora (su lección, su examen…)" },
  { id: "salon", texto: "Su salón" },
  { id: "materias", texto: "Todas las materias" },
  { id: "tutor", texto: "El repaso con Bernabé" },
  { id: "academia", texto: "La portada de la academia" },
  { id: "inicio", texto: "El inicio de la web" },
  { id: "perfil", texto: "Su perfil" },
  { id: "app", texto: "La página de la aplicación" },
  { id: "instalar", texto: "Los pasos para instalar la aplicación" },
  { id: "descargar", texto: "Descargar la aplicación" },
  { id: "ninguno", texto: "Sin botón" },
];

/** Lo que le toca ahora a esta persona en la academia. */
export function rutaSiguiente(p: Pick<PersonaCorreo, "etapa" | "materia" | "leccion">): string {
  if (p.etapa === "sin-inscribirse") return RUTA_INSCRIPCION;
  if (p.etapa === "examen" && p.materia) return `/academia/materia/${p.materia.id}`;
  if ((p.etapa === "sin-empezar" || p.etapa === "estudiando" || p.etapa === "en-pausa") && p.leccion) return `/academia/leccion/${p.leccion.id}`;
  return "/academia/salon";
}

/** La página de un destino, o null si no lleva botón o si el enlace es personal («verificar» y «clave»). */
export function rutaDe(destino: DestinoId, p: Pick<PersonaCorreo, "etapa" | "materia" | "leccion">): string | null {
  switch (destino) {
    case "inscripcion": return RUTA_INSCRIPCION;
    case "siguiente": return rutaSiguiente(p);
    case "salon": return "/academia/salon";
    case "materias": return "/academia/catalogo";
    case "tutor": return "/academia/tutor";
    case "academia": return "/academia";
    case "inicio": return "/";
    case "perfil": return "/perfil";
    case "app": return RUTA_APP;
    case "instalar": return RUTA_INSTALAR;
    case "descargar": return RUTA_DESCARGAR;
    default: return destino.startsWith("materia:") ? `/academia/materia/${destino.slice(8)}` : null;
  }
}

/**
 * El enlace completo. Lo que pide cuenta pasa por la entrada: con la sesión abierta sigue de una vez, y sin ella pide el
 * usuario y continúa donde iba (así nadie termina creando otra cuenta). La portada de la academia, la descarga de la
 * aplicación y los pasos para instalarla se abren sin cuenta.
 */
export function enlaceDe(ruta: string, base: string): string {
  return ruta === "/academia" || ruta === RUTA_DESCARGAR || ruta === RUTA_INSTALAR ? `${base}${ruta}` : `${base}/login?redirect=${encodeURIComponent(ruta)}`;
}

/** ¿Es un destino que se puede elegir? (`materias`: los ids de las materias que existen). */
export function destinoValido(destino: unknown, materias: { has(id: string): boolean }): destino is DestinoId {
  if (typeof destino !== "string") return false;
  if (destino.startsWith("materia:")) return materias.has(destino.slice(8));
  return destino === "verificar" || destino === "clave" || DESTINOS.some((d) => d.id === destino);
}

/** El destino de un correo: los que llevan un código personal no se cambian, y ningún otro puede llevarlo. */
export function destinoFinal(t: Plantilla, pedido: DestinoId | null | undefined): DestinoId {
  const personal = t.destino === "verificar" || t.destino === "clave";
  if (personal || !pedido || pedido === "verificar" || pedido === "clave") return t.destino;
  return pedido;
}

// ---------------------------------------------------------------- completar el texto con los datos de cada persona

const TITULOS = /^(pastor|pastora|hermano|hermana|hno|hna|obispo|ap[oó]stol|profeta|evangelista|di[aá]cono|di[aá]cona|reverendo|reverenda|rev|dr|dra|sr|sra|lic|ing|prof)\.?$/i;

/** El nombre con que se la saluda: el primero, y con su título si lo escribió («Pastor Juan»). */
export function nombreCorto(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "";
  const corto = partes.length > 1 && TITULOS.test(partes[0]) ? `${partes[0]} ${partes[1]}` : partes[0];
  // «MARÍA» o «maría» se saludan «María»; lo que ya viene con mayúsculas propias («DeAndre») se respeta
  return corto.split(" ").map((x) => (x === x.toUpperCase() || x === x.toLowerCase() ? x.charAt(0).toUpperCase() + x.slice(1).toLowerCase() : x)).join(" ");
}

const diasEnPalabras = (d: number | null) => (d == null || d < 1 ? "unos días" : d === 1 ? "un día" : `${d} días`);

/** «completaste 5 lecciones», «aprobaste 2 materias»: lo más grande que ha logrado. */
export function logroDe(p: Pick<PersonaCorreo, "aprobadas" | "lecciones">): string {
  if (p.aprobadas > 0) return p.aprobadas === 1 ? "aprobaste tu primera materia" : `aprobaste ${p.aprobadas} materias`;
  return p.lecciones === 1 ? "completaste tu primera lección" : `completaste ${p.lecciones} lecciones`;
}

/** Los datos que se pueden poner en un texto, con lo que dice cada uno en el panel. */
export const DATOS_TEXTO: readonly { clave: string; que: string }[] = [
  { clave: "{nombre}", que: "su nombre" },
  { clave: "{usuario}", que: "su usuario" },
  { clave: "{materia}", que: "su materia" },
  { clave: "{leccion}", que: "la lección que sigue" },
  { clave: "{dias}", que: "los días sin estudiar" },
  { clave: "{gmail}", que: "su correo de Google" },
];

export function completar(texto: string, p: PersonaCorreo): string {
  const datos: Record<string, string> = {
    nombre: nombreCorto(p.nombre) || p.usuario,
    usuario: p.usuario,
    materia: p.materia?.titulo ?? "tu próxima materia",
    leccion: p.leccion?.titulo ?? "tu próxima lección",
    dias: diasEnPalabras(p.dias),
    hechas: String(p.materia?.hechas ?? 0),
    total: String(p.materia?.lecciones ?? 0),
    errores: String(p.errores),
    logro: logroDe(p),
    gmail: p.app.gmail ?? "tu correo de Google",
  };
  // «1 preguntas» se lee mal: con un solo error cambia la frase
  const singular = p.errores === 1 ? texto.replace("quedaron {errores} preguntas", "quedó {errores} pregunta").replace("te las explica una por una, y al corregirlas", "te la explica, y al corregirla") : texto;
  return singular.replace(/\{([a-z]+)\}/g, (todo, clave: string) => datos[clave] ?? todo);
}

/** Lo que quedó entre llaves y no se puede completar (al escribir un texto propio), para avisarlo antes de enviar. */
export function llavesDesconocidas(texto: string): string[] {
  const conocidas = new Set(["nombre", "usuario", "materia", "leccion", "dias", "hechas", "total", "errores", "logro", "gmail"]);
  return [...new Set([...texto.matchAll(/\{([^{}]*)\}/g)].filter((m) => !conocidas.has(m[1])).map((m) => m[0]))];
}

// ---------------------------------------------------------------- el correo armado

export type PasoCorreo = { texto: string; estado: "hecho" | "aqui" | "falta" };
const PASOS = ["Tu cuenta", "Tu inscripción en la academia", "Tu primera materia", "Tu primera lección"];

/** Un correo listo para dibujar (shared/correo-html.ts), sin nada por completar. */
export interface CorreoArmado {
  asunto: string;
  titulo: string;
  parrafos: string[];
  /** De la academia o del ministerio: cambia la línea de arriba. */
  area: "academia" | "ministerio";
  pasos?: PasoCorreo[];
  /** Va arriba, a todo lo ancho. */
  imagen?: ImagenCorreo;
  /** Algo que resalta en un recuadro: el mensaje que le escribieron, el curso nuevo… */
  recuadro?: { texto: string; detalle?: string };
  boton: { texto: string; enlace: string } | null;
  /** Con qué usuario entra (se muestra debajo del botón, con la ayuda para la contraseña). */
  usuario?: string;
  /** El enlace para dejar de recibir recordatorios. */
  baja?: string;
}

/** Los cambios que la Administración le hace a un correo listo. */
export interface CambiosCorreo {
  asunto?: string | null;
  texto?: string | null;
  destino?: DestinoId | null;
}

const enUnaLinea = (s: string) => s.replace(/\s+/g, " ").trim();
export const parrafosDe = (s: string) => s.replace(/\r\n/g, "\n").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);

/**
 * El correo de una persona, completo. `personal` es el enlace con su código cuando la plantilla lo lleva (confirmar el
 * correo o crear otra contraseña): lo hace el servidor al enviar y la vista previa pone uno de ejemplo.
 */
export function armarCorreo(t: Plantilla, p: PersonaCorreo, base: string, cambios: CambiosCorreo = {}, extra: { personal?: string; baja?: string } = {}): CorreoArmado {
  const destino = destinoFinal(t, cambios.destino);
  const ruta = rutaDe(destino, p);
  const personal = destino === "verificar" || destino === "clave";
  const enlace = personal ? extra.personal ?? `${base}/${destino === "clave" ? "reset-password" : "verificar-email"}` : ruta ? enlaceDe(ruta, base) : null;
  const paso = t.paso;
  return {
    asunto: enUnaLinea(completar(cambios.asunto?.trim() || t.asunto, p)).slice(0, LIMITES_CORREO.asunto),
    titulo: enUnaLinea(completar(t.titulo, p)),
    parrafos: parrafosDe(completar(cambios.texto?.trim() || t.texto, p)),
    area: t.grupo === "academia" || t.id === "aprobada-academia" || t.id === "bienvenida" ? "academia" : "ministerio",
    pasos: paso ? PASOS.map((texto, i) => ({ texto, estado: i < paso ? "hecho" : i === paso ? "aqui" : "falta" })) : undefined,
    imagen: t.imagen,
    boton: enlace ? { texto: botonDe(t, destino), enlace } : null,
    usuario: personal ? undefined : p.usuario,
    baja: t.recordatorio ? extra.baja : undefined,
  };
}

/** Lo que dice el botón: el de la plantilla, y si se eligió otro destino, uno que diga adónde lleva. */
export function botonDe(t: Plantilla, destino: DestinoId): string {
  if (destino === t.destino && t.id !== "propio") return t.boton;
  if (destino.startsWith("materia:")) return "Ver la materia";
  const textos: Partial<Record<DestinoId, string>> = {
    inscripcion: "Inscribirme en la academia", siguiente: "Seguir estudiando", salon: "Ir a mi salón", materias: "Ver las materias",
    tutor: "Repasar con Bernabé", academia: "Conocer la academia", inicio: "Entrar a la web", perfil: "Ir a mi perfil",
    app: "Ver la aplicación", instalar: "Instalar la aplicación", descargar: "Descargar la aplicación",
  };
  return textos[destino] ?? t.boton;
}

/**
 * El mismo correo para enviarlo por WhatsApp. Nunca lleva un enlace personal: quien lo abra tiene que entrar. Confirmar el
 * correo solo tiene sentido por correo (null).
 */
export function textoWhatsapp(c: CorreoArmado, base: string, plantilla: PlantillaId): string | null {
  if (plantilla === "verificar") return null;
  const enlace = plantilla === "clave" ? `${base}/forgot-password` : c.boton?.enlace ?? null;
  const texto = plantilla === "clave" ? c.parrafos.slice(0, 1).map((x) => x.replace("este mismo correo", "tu correo").replace("Con este botón", "En este enlace")) : c.parrafos;
  return [`*${c.titulo}*`, ...texto, ...(enlace ? [`${c.boton?.texto ?? "Entrar"}: ${enlace}`] : [])].join("\n\n");
}

// ---------------------------------------------------------------- lo que ya se envió

export type EstadoCorreo = "en-cola" | "enviado" | "fallo" | "whatsapp";
/** Un correo en espera desde hace más de estos minutos no salió: el servidor se reinició con él en la fila. */
export const MINUTOS_EN_COLA = 20;

export interface CorreoEnviado {
  id: number;
  lote: string;
  persona: { id: number; nombre: string };
  plantilla: PlantillaId;
  asunto: string;
  /** El asunto como lo escribió la Administración, con los datos entre llaves («{nombre}, te esperamos»). */
  asuntoPropio?: string | null;
  estado: EstadoCorreo;
  /** Por qué no salió. */
  error: string | null;
  /** Quién lo mandó (null: salió solo, al aprobar la cuenta o al registrarse). */
  por: string | null;
  cuando: string;
  /** Lo que la persona hizo después de recibirlo («Se inscribió»), si ya lo hizo. */
  resultado: string | null;
}

/**
 * Los correos que la web manda sola, como salen en la ficha de cada persona (1-ene-2027): su nombre y qué decía. De un
 * mensaje privado no se guarda de quién era ni lo que decía; los enlaces con un código, tampoco.
 */
export const CORREOS_SOLOS = {
  confirmar: { nombre: "Confirmar su correo", decia: "El enlace para confirmar que ese correo es suyo. Sirve por 24 horas." },
  clave: { nombre: "Crear su contraseña nueva", decia: "Lo pidió al entrar, en «¿Olvidaste tu contraseña?». El enlace sirve por 1 hora." },
  mensaje: { nombre: "Aviso de un mensaje", decia: "Le avisa que tiene un mensaje sin leer en «Mensajes». Si es de otra persona, aquí no se dice de quién: es privado." },
  curso: { nombre: "Curso nuevo", decia: "Le avisa que hay un curso nuevo en la web." },
  evento: { nombre: "Recordatorio de un evento", decia: "Le recuerda un evento al que dijo que va." },
  respuesta: { nombre: "Respuesta a lo que escribió", decia: "La respuesta a lo que escribió en «Contacto». Está completa en Comunidad → Mensajes." },
} as const;
export type TipoSolo = keyof typeof CORREOS_SOLOS;

/** Un correo en la ficha de una persona: los que le mandó la Administración y los que la web manda sola. */
export interface CorreoDeFicha {
  /** «e12», uno de los listos; «s5», uno de los que salen solos. */
  clave: string;
  nombre: string;
  /** El asunto que le llegó; en los que salen solos, el curso o el evento. */
  asunto: string | null;
  estado: EstadoCorreo;
  error: string | null;
  /** Quién lo mandó (null: salió solo). */
  por: string | null;
  cuando: string;
  /** Lo que la persona hizo después de recibirlo, si ya lo hizo. */
  resultado: string | null;
  /** Qué decía, en los que salen solos. El de los listos se pide aparte. */
  decia: string | null;
}
export interface FichaDeCorreos {
  correos: CorreoDeFicha[];
  /** false: pidió no recibir recordatorios. */
  recordatorios: boolean;
}
/** Lo que decía un correo listo, para leerlo desde la ficha (sin enlaces). */
export interface TextoDeCorreo {
  asunto: string;
  titulo: string;
  parrafos: string[];
  boton: string | null;
  /** Salió antes de que se guardara el texto: se armó otra vez con los datos de hoy. */
  rehecho: boolean;
}

export interface EnvioCorreos {
  lote: string;
  plantilla: PlantillaId;
  asunto: string;
  cuando: string;
  por: string | null;
  personas: CorreoEnviado[];
  enviados: number;
  fallos: number;
  enCola: number;
  respondieron: number;
}

/** Los correos de una lista, juntos por envío (el más reciente primero). */
export function porEnvio(correos: readonly CorreoEnviado[]): EnvioCorreos[] {
  const lotes = new Map<string, CorreoEnviado[]>();
  for (const c of correos) lotes.set(c.lote, [...(lotes.get(c.lote) ?? []), c]);
  return [...lotes.values()]
    .map((personas) => ({
      lote: personas[0].lote,
      plantilla: personas[0].plantilla,
      // en un grupo no se muestra el asunto con el nombre de una sola persona
      asunto: (personas.length > 1 && personas[0].asuntoPropio) || personas[0].asunto,
      cuando: personas.reduce((m, x) => (x.cuando > m ? x.cuando : m), personas[0].cuando),
      por: personas[0].por,
      personas,
      enviados: personas.filter((x) => x.estado === "enviado" || x.estado === "whatsapp").length,
      fallos: personas.filter((x) => x.estado === "fallo").length,
      enCola: personas.filter((x) => x.estado === "en-cola").length,
      respondieron: personas.filter((x) => x.resultado).length,
    }))
    .sort((a, b) => b.cuando.localeCompare(a.cuando));
}

/** Lo que la persona hizo después de un correo (lo compara la base, server/correos.ts). */
export interface HechosDespues {
  inscrita: boolean;
  materia: boolean;
  leccion: boolean;
  aprobo: boolean;
  estudio: boolean;
  verificada: boolean;
  /** Se anotó para probar la aplicación, y la abrió por primera vez. */
  anotada: boolean;
  abrioApp: boolean;
}

/** Si el correo sirvió: lo que la persona hizo después, según para qué era. */
export function resultadoDe(plantilla: PlantillaId, h: HechosDespues): string | null {
  switch (plantilla) {
    case "bienvenida": case "aprobada-academia": case "inscribete":
      return h.inscrita ? "Se inscribió" : null;
    case "primera-materia":
      return h.materia ? "Eligió su materia" : null;
    case "examen":
      return h.aprobo ? "Aprobó" : h.estudio ? "Volvió a estudiar" : null;
    case "primera-leccion": case "sigue": case "te-extranamos": case "errores": case "felicitaciones":
      return h.leccion ? "Completó una lección" : h.estudio ? "Volvió a estudiar" : null;
    case "verificar":
      return h.verificada ? "Confirmó su correo" : null;
    case "app-probar":
      return h.abrioApp ? "Abrió la aplicación" : h.anotada ? "Se anotó para probarla" : null;
    case "app-instalar": case "app-descargar":
      return h.abrioApp ? "Abrió la aplicación" : null;
    default:
      return null;
  }
}

/** El error del servicio de correo, dicho para quien administra. */
export function motivoDelFallo(error: string | null | undefined): string {
  const e = (error ?? "").toLowerCase();
  // (se lee también días después: «cada día» sigue siendo verdad)
  const vuelve = `El cupo vuelve cada día a las ${horaDelCupo()}, hora de Texas.`;
  if (/reserva/.test(e)) return `Ya habían salido los correos de grupo que caben en un día: el resto del cupo se guarda para contraseñas y cuentas nuevas. ${vuelve}`;
  if (/daily_quota|daily quota|daily email/.test(e)) return `Se acabaron los correos de hoy (el servicio tiene un límite por día). ${vuelve}`;
  if (/monthly_quota|monthly quota/.test(e)) return "Se acabaron los correos del mes en el servicio.";
  if (/rate_limit|too many requests/.test(e)) return "El servicio pidió esperar un momento. Inténtalo otra vez.";
  // (el dominio sin verificar también llega como «validation_error»: se mira antes)
  if (/api_key|api key|invalid_access|invalid_from|security_error|not verified|domain/.test(e)) return "El servicio de correo no acepta los envíos de la web. Hay que revisar su configuración (la clave o el dominio en Resend).";
  if (/validation_error|invalid_parameter|missing_required/.test(e)) return "El servicio no aceptó esa dirección de correo.";
  if (/reinici/.test(e)) return "El servidor se reinició antes de enviarlo.";
  if (/fila llena/.test(e)) return "Había demasiados correos en la fila. Inténtalo otra vez en unos minutos.";
  if (/timeout|abort|fetch|network|econn|application_error|internal_server/.test(e)) return "El servicio de correo no respondió. Inténtalo otra vez.";
  return error?.trim() ? "El servicio de correo no lo aceptó." : "No salió.";
}
