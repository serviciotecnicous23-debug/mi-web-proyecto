/**
 * «Escríbenos»: lo que los oyentes le escriben a la radio y lo que se les contesta (pedido de Luis del 31-dic). Cada oyente ve
 * solo su conversación; la Administración las ve todas en la Cabina. El oyente no necesita cuenta: su aparato guarda una clave.
 */
export const TIPOS_DE_MENSAJE = ["saludo", "oracion", "testimonio", "versiculo", "pregunta", "opinion"] as const;
export type TipoDeMensaje = (typeof TIPOS_DE_MENSAJE)[number];
/** Si se puede leer al aire: con su nombre, sin decir quién es, o no. */
export const LECTURAS = ["nombre", "anonimo", "no"] as const;
export type Lectura = (typeof LECTURAS)[number];

export const LIMITES_MENSAJE = { texto: 600, nombre: 40, lugar: 60, pregunta: 160, respuesta: 1000 } as const;
/** Cuántos días se guarda una conversación desde su último mensaje. */
export const DIAS_DE_MENSAJES = 30;

/** Lo que ve el oyente. `opinion` contesta la pregunta del programa. */
export type MensajeDelOyente = { id: number; mio: boolean; tipo: TipoDeMensaje | "respuesta"; texto: string; lectura?: Lectura; cuando: string };
export type ConversacionDelOyente = {
  abierto: boolean;
  saludo: string;
  /** La pregunta del programa de hoy, o null. */
  pregunta: string | null;
  maximo: number;
  nombre: string;
  lugar: string;
  mensajes: MensajeDelOyente[];
  vistoHasta: number;
  atendidos: number[];
};

/** Lo que ve quien está en la Cabina. Las fechas, en milisegundos. */
export type MensajeDeCabina = {
  id: number;
  conversacion: number;
  tipo: TipoDeMensaje | "respuesta";
  texto: string;
  lectura: Lectura;
  delicado: boolean;
  delEquipo: boolean;
  apartado: boolean;
  cuando: number;
  visto: number | null;
  atendido: number | null;
};
export type ConversacionDeCabina = { id: number; nombre: string; lugar: string; bloqueada: boolean; creada: number };
export type AjustesDeEscribenos = { abierto: boolean; pregunta: string };
export type BandejaDeCabina = { ajustes: AjustesDeEscribenos; conversaciones: ConversacionDeCabina[]; mensajes: MensajeDeCabina[] };

// ---------------------------------------------------------------- lo que llega

/** La clave la inventa el aparato del oyente: 32 bytes al azar en base64url. */
export const claveDeOyente = (x: unknown): string | null => (typeof x === "string" && /^[A-Za-z0-9_-]{40,64}$/.test(x) ? x : null);

const enUnRenglon = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, max) : "");
// eslint-disable-next-line no-control-regex
const sinRaros = (s: string) => s.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/g, " ");
export const textoDeMensaje = (x: unknown): string => (typeof x === "string" ? sinRaros(x).replace(/\n{3,}/g, "\n\n").trim() : "");

export type MensajeRecibido = { texto: string; tipo: TipoDeMensaje; lectura: Lectura; nombre: string; lugar: string };
/** El mensaje que se puede guardar, o por qué no. */
export function mensajeRecibido(cuerpo: unknown): MensajeRecibido | string {
  const c = (cuerpo ?? {}) as Record<string, unknown>;
  const texto = textoDeMensaje(c.texto);
  if (!texto) return "Escribe tu mensaje.";
  if (texto.length > LIMITES_MENSAJE.texto) return `Tu mensaje es muy largo: caben ${LIMITES_MENSAJE.texto} letras.`;
  return {
    texto,
    tipo: (TIPOS_DE_MENSAJE as readonly unknown[]).includes(c.tipo) ? (c.tipo as TipoDeMensaje) : "saludo",
    // (sin permiso claro, no se lee al aire)
    lectura: (LECTURAS as readonly unknown[]).includes(c.lectura) ? (c.lectura as Lectura) : "no",
    nombre: enUnRenglon(c.nombre, LIMITES_MENSAJE.nombre),
    lugar: enUnRenglon(c.lugar, LIMITES_MENSAJE.lugar),
  };
}

// ---------------------------------------------------------------- lo que no puede esperar al programa

const DELICADO = [
  /suicid/, /quitar(?:me|se|nos)? la vida/, /\b(?:me )?(?:quiero|quisiera|deseo) (?:morir|matar)/, /no quiero (?:seguir )?vivi(?:r|endo)/, /(?:acabar|terminar) con (?:mi|su|todo|nuestra) ?(?:vida)?$/, /(?:acabar|terminar) con (?:mi|su) vida/,
  /\bmatar(?:me|se)\b/, /hacer(?:me|se) dano/, /\bme (?:quiero|quisiera|voy a|puedo|dan ganas de) (?:matar|hacer dano)\b/, /\bcortar(?:me|se)\b (?:los|las|en)/, /estaria mejor muert[oa]/, /ganas de (?:morir|vivir)/,
  /\bme (?:pega|golpea|maltrata|amenaza|viola|violo|quiere matar|va a matar)\b/, /\bme pego (?:mi|el|un)\b/, /abus(?:o|a|aron|an|ado|ada) (?:de mi|sexual|de (?:mi|una?) (?:hij|nin))/, /abuso sexual/, /\bviolacion\b/, /\bme violaron\b/, /violencia (?:domestica|en (?:mi |la )?casa)/,
];
/** Puede ser una emergencia (suicidio, violencia, abuso). Solo es un aviso: quien lee decide. */
export function esDelicado(texto: string): boolean {
  const t = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
  return DELICADO.some((re) => re.test(t));
}
/** Lo que se le enseña al oyente si su mensaje parece una emergencia, y siempre al pedir oración. */
export const AYUDA_URGENTE = "Si tu vida o la de alguien está en peligro ahora, llama al 911 o al número de emergencias de tu país. En Estados Unidos puedes llamar al 988 a cualquier hora; para español, marca 2.";

// ---------------------------------------------------------------- en la Cabina

export const NOMBRE_DE_TIPO: Record<TipoDeMensaje, string> = { oracion: "Oración", testimonio: "Testimonio", pregunta: "Pregunta", versiculo: "Versículo", opinion: "Responde", saludo: "Saludo" };
export const PARA_CONTESTAR = ["Estamos orando por ti.", "Gracias por escribirnos.", "¡Amén! Dios te bendiga.", "Te leemos al aire en un momento.", "Gracias por ese versículo."];

/** Cómo decir quién escribe, sin descubrir a quien pidió que no se diga. */
export const quienEs = (c: Pick<ConversacionDeCabina, "id" | "nombre"> | undefined): string => c?.nombre || `Oyente ${c?.id ?? ""}`.trim();
export const quienAlAire = (c: Pick<ConversacionDeCabina, "nombre" | "lugar"> | undefined, lectura: Lectura): string =>
  lectura === "nombre" && c?.nombre ? [c.nombre, c.lugar].filter(Boolean).join(", ") : "Un oyente";

/** Un mensaje puesto en el guion: lo que se dice y, en una nota, cómo se puede leer. */
export function paraElGuion(m: Pick<MensajeDeCabina, "texto" | "lectura" | "tipo">, c: ConversacionDeCabina | undefined): string {
  const nota = m.lectura === "no" ? `NO LEER AL AIRE. ${quienEs(c)}` : quienAlAire(c, m.lectura);
  return `(${m.tipo === "respuesta" ? "" : `${NOMBRE_DE_TIPO[m.tipo]} · `}${nota.replace(/[()]/g, "")})\n${m.texto}`;
}
