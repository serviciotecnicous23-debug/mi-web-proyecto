/**
 * El patio de los juegos (shared/juegos-grupo.ts) en el servidor.
 *
 * - Las salas viven en memoria (como la presencia de la ciudad): duran lo que dura un rato de juego, y lo que queda para
 *   siempre (las partidas, los premios, el tope de gozo del día y las prendas) se escribe en la base al terminar.
 * - Después de cada cambio se guarda una copia de la sala (salas-guardadas.ts): al publicar, el servidor nuevo la trae
 *   cuando alguien pregunta por ella y la partida sigue donde iba. Por eso toda ruta llama a `traer` antes de `miSala`.
 * - Todo lo decide el servidor, con las horas del reloj del servidor en milisegundos: `avanzar` pone la sala al día cada
 *   vez que alguien pregunta o hace algo, y mientras se juega un temporizador de la sala la pone al día en cada cambio de
 *   fase (así nadie tiene que preguntar cada segundo: con la wifi de una iglesia, todos comparten el cupo de peticiones).
 * - Cada cambio llega a cada jugador por la red de la ciudad (`avisarA`), con lo que ese jugador puede ver: nunca la
 *   respuesta antes de tiempo ni lo que respondió otro antes de cerrar la ronda. El teléfono pregunta de vez en cuando,
 *   por si un aviso se perdió.
 * - La carrera y el muro se juegan caminando: el servidor mira cada posición real que llega por la red
 *   (`observarPosiciones`). Un salto imposible (con «Ir a…» o una trampa) no cuenta.
 * - Solo cuentas aprobadas, con su personaje y en la ciudad; nunca se juntan en una sala quienes se bloquearon (y si
 *   alguien bloquea a otro de su sala, el bloqueado sale de ella).
 */
import type { Express, Request, Response } from "express";
import { pool } from "./db";
import { diaClave, enFila, nombreDe, personajeDe, type PersonajeFila } from "./jerusalen";
import { sumarGozo } from "./gozo";
import { sumarALaCopa } from "./barrio-juntos";
import { preguntasDeTribus, rondasDeEsgrima, rondasDeQuien } from "./juegos-preguntas";
import { avisarA, conectadoDe, enLineaDe, juegaAfuera, mandarAlOtroServidor, mandarVoz, observarApunta, observarBloqueos, observarPosiciones, observarPuntos, observarVoz, presenciaDe, ubicacionDe } from "./ciudad-red";
import { relacionesDe } from "./sabio";
import { desempaca, empaca, guardaSala, olvidaSala, salasAjenas, sueltaSala, traeSala } from "./salas-guardadas";
import { dondeEsta } from "./barrio";
import { ganarEnLinea, registerMesaVitrinaRoutes } from "./mesa-vitrina";
import { avisarPartida, quitarAvisoDePartida } from "./avisos-juego";
import { anotarAvance, registerJuegoAvanceRoutes } from "./juego-avance";
import { cierra, cuadernos, observa } from "@shared/mesa/hechos";
import type { Hechos } from "@shared/mesa/avance";
import type { Inicio } from "@shared/arcade/base";
import { VIVO, VIVOS, esVivo } from "@shared/vivo";
import { inicioVivo, opcionesVivo, repiteVivo, type Corte } from "@shared/vivo-reglas";
import { ESGRIMA_BANCO, QUIEN_BANCO } from "./juegos-grupo-banco";
import { MESAS, ORDEN_MESAS, esMesa } from "@shared/mesa/index";
import { esFigura } from "@shared/mesa/figuras";
import { ponerListaBasta } from "@shared/mesa/basta";
import * as LISTA_BASTA from "./mesa-basta-lista";
import { SIN_TIEMPO, azarConSemilla, esNivelBot, jugadaValida, nombreDeBot, opcionesDeSala, opcionesElegidas, quienesJuegan, relojElegido, soloSuyo, type AsientoMesa, type MesaVista, type NivelBot, type ResultadoMesa } from "@shared/mesa";
import { JERUSALEN_JUEGO } from "@shared/jerusalen";
import { VERSICULOS_RAPIDOS } from "@shared/ciudad";
import type { Camino } from "@shared/caminos";
import {
  BOT_PISTAS,
  BOT_PREGUNTA,
  CANTERA, CARITAS, CARRERA, CODIGO_LARGO, CODIGO_LETRAS, ESGRIMA, FRASES_SALA, FRASES_SALA_POR_MINUTO, FRASES_SALA_VISTAS, FRASE_SALA_CADA_MS, GOZO_JUEGOS_DIA,
  GOZO_JUGAR, GOZO_MURO, GOZO_PUESTOS, GOZO_TRIBU, GRACIA_MS, INVITACIONES_SALA_POR_MINUTO, INVITACION_SALA_S, INVITAR_SALA_CADA_MS, JUEGOS, MURO,
  MURO_APORTE_MIN, ORDEN_JUEGOS, PATIO_SALIDA, PRACTICA_GOZO_DIA, PREPARAR_MS, QUIEN, QUIEN_RONDA_MS, REVELAR_MS, SALA_MAX, SALA_MIN, SALA_QUIETA_MS, SALA_SIN_TIEMPO_MS, AUSENTE_SALA_MS, RELEVO_MS,
  TRAMO, TRAMO_CENTRO, TRIBUS, TRIBUS_EQUIPOS, enElPatio, esJuego, limpiarCodigo, margenDespues, metaDelMuro, pistasVistas, puntosQuien, recorridoDeCarrera,
  type EstadoSala, type FraseVista, type InvitableSala, type JuegoId, type LugarCarrera, type MiembroVista, type PartidaVista, type PatioEstado,
  type ResultadoVista, type SalaAbierta, type SalaVista, type TribuVista,
} from "@shared/juegos-grupo";
import { PUNTOS_TRIBUS, dosQueNoSon, estaGastada, loDeCada, puedeAyuda, valeTurno, type ClaseAyuda, type LoDeCada } from "@shared/tribus";
import { acertoTribu, hechosDeEsgrima, hechosDeTribus, notaDeTodas, type NotaEsgrima, type NotaTribus } from "@shared/preguntas-hechos";
import { SENALES_POR_MINUTO, VOZ_MAX, leeSenal, leeVoz, type VozVista } from "@shared/voz";
import { gastaVoz, quedaVoz, reparte, sinRelevo } from "./voz";

export const JUEGOS_GRUPO_SQL = `
CREATE TABLE IF NOT EXISTS "game_juegos_grupo" (
  "titular" integer PRIMARY KEY REFERENCES "game_characters"("id") ON DELETE CASCADE,
  "dia" text,
  "gozo_hoy" integer NOT NULL DEFAULT 0,
  "premios" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "updated_at" timestamp NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS "game_juegos_partidas" (
  "id" serial PRIMARY KEY,
  "juego" text NOT NULL,
  "jugadores" integer NOT NULL,
  "ms" integer NOT NULL DEFAULT 0,
  "cumplido" boolean,
  "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "idx_game_juegos_partidas_fecha" ON "game_juegos_partidas" ("created_at");
CREATE TABLE IF NOT EXISTS "game_juegos_jugadores" (
  "partida_id" integer NOT NULL REFERENCES "game_juegos_partidas"("id") ON DELETE CASCADE,
  "titular" integer NOT NULL REFERENCES "game_characters"("id") ON DELETE CASCADE,
  "juego" text NOT NULL,
  "puesto" integer NOT NULL,
  "puntos" integer NOT NULL DEFAULT 0,
  "gano" boolean NOT NULL DEFAULT false,
  "gozo" integer NOT NULL DEFAULT 0,
  "created_at" timestamp NOT NULL DEFAULT now(),
  PRIMARY KEY ("partida_id", "titular")
);
CREATE INDEX IF NOT EXISTS "idx_game_juegos_jugadores_titular" ON "game_juegos_jugadores" ("titular", "juego");
ALTER TABLE "game_juegos_grupo" ADD COLUMN IF NOT EXISTS "practica_dia" text;
ALTER TABLE "game_juegos_grupo" ADD COLUMN IF NOT EXISTS "practica_hoy" integer NOT NULL DEFAULT 0;`;

// la lista de palabras del «Basta» bíblico vive solo aquí, en el servidor
ponerListaBasta(LISTA_BASTA);

// ================================================================ en memoria
type Miembro = {
  /** La cuenta (la red avisa por cuenta). */
  u: number;
  /** El personaje en línea (el de la presencia: su figura en la ciudad). */
  pj: number;
  /** El titular de la persona: guarda el gozo, las prendas y las partidas. */
  t: number;
  nombre: string;
  camino: Camino;
  listo: boolean;
  /** La figura que eligió para los tableros donde se camina (shared/mesa/figuras.ts). */
  figura?: string;
  /** La tribu elegida (0 a 3) para «Las doce tribus». */
  equipo: number | null;
  entro: number;
  /** La última vez que preguntó por la sala o hizo algo en ella. */
  visto: number;
  /**
   * Un compañero de la computadora (con su nivel): sus números (`u`, `pj`) son negativos, no tiene titular (`t` = 0),
   * siempre está a punto y conectado, y nunca se le manda nada por la red.
   */
  bot: NivelBot | null;
  /** Si está en la voz de la sala (shared/voz.ts). */
  voz?: VozVista | null;
  /** Se fue de una partida sin tiempo, y esto es lo último que se le avisó (`avisarAusentes`). Al volver se quita. */
  avisado?: "turno" | "fin";
};
type Frase = { n: number; nombre: string; texto: string; ref?: string; u: number; cara?: boolean };
type Resp = { u: number; o: string; ms: number };

type ItemEsgrima = { i: number; modo: "cita" | "verso"; muestra: string; opciones: string[]; correcta: string; enteras?: string[] };
type PartidaEsgrima = {
  juego: "esgrima";
  items: ItemEsgrima[];
  ronda: number;
  servida: number;
  revelada: number | null;
  primerAcierto: number | null;
  resp: Map<number, Resp>;
  puntos: Map<number, number>;
  tiempo: Map<number, number>;
  ultima: { primero: number | null; aciertos: { u: number; ms: number }[]; resp: Map<number, Resp> } | null;
  notas?: NotaEsgrima[];
};
type PreguntaTribus = { texto: string; correcta: string; opciones: string[]; explica: string; ref: string };
type PartidaTribus = {
  juego: "tribus";
  n: number;
  preguntas: PreguntaTribus[];
  turno: number;
  enTurno: number;
  fase: "pregunta" | "revelar";
  servida: number;
  revelada: number | null;
  /** Lo que contestó cada tribu. Todas contestan todas las preguntas, y vale la primera respuesta de cada una. */
  resp: Map<number, Resp>;
  /** Lo que le dejó la pregunta a cada una (al revelar). */
  cada: LoDeCada[] | null;
  puntos: number[];
  tribuDe: Map<number, number>;
  /** (una sala guardada por la versión anterior no lo trae: ver `extraDe`) */
  extra?: ExtraTribus;
};
/** Las ayudas de las tribus (shared/tribus.ts) y lo que dejó cada pregunta. `gastadas`: quién la usó, una vez por cada uso. `inicio`: los puntos con que empezó la vuelta. */
type ExtraTribus = { repuesto: PreguntaTribus[]; ayuda: ClaseAyuda | null; tachadas: string[]; gastadas: number[]; inicio: number[]; notas: NotaTribus[] };
type PartidaQuien = {
  juego: "quien";
  items: { i: number; opciones: string[] }[];
  ronda: number;
  servida: number;
  revelada: number | null;
  resp: Map<number, Resp & { pistas: number }>;
  puntos: Map<number, number>;
  tiempo: Map<number, number>;
  ultima: Map<number, Resp & { pistas: number }> | null;
};
type Pos = { x: number; z: number; at: number };
type Corredor = { siguiente: number; tiempos: number[]; ultima: Pos | null; margen: number; salto: boolean; termino: number | null };
type PartidaCarrera = { juego: "carrera"; puntos: LugarCarrera[]; salida: number; primero: number | null; corredores: Map<number, Corredor> };
type PartidaMuro = {
  juego: "muro";
  meta: number;
  puestas: number;
  salida: number;
  aportes: Map<number, number>;
  llevando: Set<number>;
  ultima: Map<number, Pos & { margen: number }>;
  cumplido: boolean;
};
/** Una partida de un juego de mesa (shared/mesa.ts): el estado es del módulo; la sala pone los asientos y el reloj. */
type PartidaMesa = {
  juego: "mesa";
  id: string;
  estado: unknown;
  asientos: AsientoMesa[];
  /** La cuenta (`u`) de cada asiento (negativa en los compañeros de la computadora). */
  cuentas: number[];
  /** Lo que va haciendo cada asiento (para sus puntos, misiones y logros). */
  hechos: Hechos[];
  azar: () => number;
  /** Desde cuándo espera su jugada cada asiento que juega ahora. */
  desde: Map<number, number>;
  /** Cuándo juega cada compañero de la computadora que juega ahora (ya pensó). */
  botEn: Map<number, number>;
  /** Cuánto hay para cada jugada (null: sin tiempo). Falta en las que empezaron con una versión anterior. */
  relojMs?: number | null;
  /** Sin tiempo: los asientos por los que juega la computadora hasta que su gente vuelva. */
  relevos?: number[];
  ultima: MesaVista["ultima"];
  n: number;
  fin: ResultadoMesa | null;
};
/** Todos a la vez en el mismo tablero (shared/vivo.ts). Lo que dice cada uno mientras juega es solo para mirar: cuenta lo que entrega. */
type PartidaVivo = {
  juego: "vivo";
  id: string;
  inicio: Inicio;
  salida: number;
  hasta: number;
  van: Map<number, number>;
  /** Lo mejor de cada uno. En los de acción se puede intentar otra vez mientras quede tiempo. */
  entregas: Map<number, Corte>;
  /** Quiénes ya no están jugando. */
  listos: Set<number>;
  /** Cuándo sale el podio, si ya terminaron todos. */
  cierra?: number | null;
  /** El aviso de por dónde va cada uno, que sale junto (no uno por punto). */
  aviso?: ReturnType<typeof setTimeout> | null;
};
type Partida = (PartidaEsgrima | PartidaTribus | PartidaQuien | PartidaCarrera | PartidaMuro | PartidaMesa | PartidaVivo) & {
  empezo: number;
  /** Quiénes jugaron de verdad (respondieron, corrieron o pusieron piedras): solo ellos cuentan para los premios. */
  participo: Set<number>;
  /** Más rápido, para las pruebas (solo fuera de producción). */
  rapido: boolean;
  /** En los juegos de preguntas, con la respuesta a la vista: quiénes ya tocaron «Seguir». */
  siguen?: Set<number>;
  /** Lo que hará cada compañero de la computadora y cuándo (en los juegos del patio; los de mesa usan `botEn`). */
  planBots: Map<number, PlanBot>;
};
type PartidaDePreguntas = Extract<Partida, { juego: "esgrima" | "tribus" | "quien" }>;
type PlanBot = { clave: string; en: number; /** En «Las doce tribus»: si la sabe (lo decidió antes de usar su ayuda). */ sabe?: boolean };

type FilaFinal = { u: number; t: number; pj: number; nombre: string; puesto: number; puntos: number; detalle: string; gano: boolean; tribu: number | null; participo: boolean; quiere: number; hechos?: Hechos };
type Premio = NonNullable<ResultadoVista["mio"]>;

type Sala = {
  codigo: string;
  juego: JuegoId;
  /** El juego de mesa elegido (si `juego` es «mesa»). */
  mesa: string | null;
  /** Lo que eligió el anfitrión para ese juego de mesa (shared/mesa.ts, `opciones`). */
  opcionesMesa: Record<string, string>;
  /** Cuántos compañeros de la computadora se agregaron (para sus números y nombres). */
  botN: number;
  /** La partida empezó con compañeros de la computadora: es de práctica (poco gozo; sin copa, prendas, logros ni tablas). */
  practica: boolean;
  tribus: number;
  estado: EstadoSala;
  anfitrion: number;
  miembros: Miembro[];
  creada: number;
  actividad: number;
  ver: number;
  frases: Frase[];
  fraseN: number;
  partida: Partida | null;
  resultado: {
    vista: Omit<ResultadoVista, "mio" | "anotando">;
    filas: FilaFinal[];
    premios: Map<number, Premio>;
    anotando: boolean;
    /** La dificultad, para quien jugó solo: la de «Todos a la vez» o la de sus compañeros de la computadora en los de preguntas. */
    nivel?: NivelBot;
    /** De quién era cada asiento del juego de mesa (para marcar «yo» en el tablero final). */
    cuentasMesa?: number[];
    /** Y lo que solo ve cada asiento en ese tablero: su lugar, su mano, su tabla (`soloSuyo`). */
    suyoMesa?: Record<string, unknown>[];
  } | null;
  /** Cuentas que el anfitrión sacó: no vuelven a entrar a esta sala. */
  sacados: Set<number>;
  temporizador: ReturnType<typeof setTimeout> | null;
  emision: ReturnType<typeof setTimeout> | null;
  copia: Copia;
  /** Cuándo llegó de otro servidor (al publicar una versión nueva). */
  traida?: number;
  /** La partida que empezó es sin tiempo: nadie sale por perder la señal, y espera a su gente (`enCalma`). */
  calma?: boolean;
  /** Cuándo terminó la última partida. */
  finEn?: number;
  /** Estaba guardada porque todos se habían ido. */
  dormida?: boolean;
};
/** Cómo va la copia de la sala en la base: si todavía no está, si se está guardando, si hay algo más que guardar y la fila de lo que se escribe. */
type Copia = { nueva: boolean; va: boolean; falta: boolean; fila: Promise<unknown> };
const copiaNueva = (nueva: boolean): Copia => ({ nueva, va: false, falta: false, fila: Promise.resolve() });

const salas = new Map<string, Sala>();
const salaDe = new Map<number, string>();
const MAX_SALAS = 300;
/** Cuándo escribió una frase cada persona (ritmo) y cuándo invitó a quién. */
const frasesDe = new Map<number, number[]>();
/** Cuándo mandó cada persona un recado de la voz. */
const senalesDe = new Map<number, number[]>();
const invitadas = new Map<string, number>();
const invitacionesDe = new Map<number, number[]>();
const creadasDe = new Map<number, number[]>();

const enProduccion = () => process.env.NODE_ENV === "production";
const azar = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)];
function mezclar<T>(arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const normal = (s: string) => s.normalize("NFC").trim();

function nuevoCodigo(): string {
  for (;;) {
    let c = "";
    for (let i = 0; i < CODIGO_LARGO; i++) c += CODIGO_LETRAS[Math.floor(Math.random() * CODIGO_LETRAS.length)];
    if (!salas.has(c)) return c;
  }
}

/** Las frases que valen en la sala: las del patio, las caritas y los versículos rápidos de la ciudad. */
function fraseDeSala(id: string): { texto: string; ref?: string; cara?: boolean } | null {
  const f = FRASES_SALA.find((x) => x.id === id);
  if (f) return { texto: f.texto };
  const c = CARITAS.find((x) => x.id === id);
  if (c) return { texto: c.cara, cara: true };
  const v = VERSICULOS_RAPIDOS.find((x) => x.id === id);
  return v ? { texto: v.texto, ref: v.ref } : null;
}

/** Quiénes de la sala están en la ciudad (o en el templo) ahora. */
function conectados(s: Sala): Set<number> {
  const pres = new Set(presenciaDe(s.miembros.filter((m) => !m.bot).map((m) => m.u)).keys());
  // (y quienes juegan desde la página de los juegos de mesa, sin entrar a la ciudad)
  for (const m of s.miembros) if (!m.bot && juegaAfuera(m.u)) pres.add(m.u);
  // (recién traída de otro servidor: su gente está cambiando de conexión y vuelve en un momento)
  const llegando = Date.now() - (s.traida ?? 0) < 10_000;
  for (const m of s.miembros) if (m.bot || llegando) pres.add(m.u);
  return pres;
}

/** Cuántos pueden jugar el juego de la sala (en los de mesa, lo dice su módulo). */
function limites(s: Sala): { min: number; max: number; nombre: string } {
  if (s.juego === "mesa") {
    const j = MESAS[s.mesa ?? ""];
    if (j) return { min: Math.max(1, j.min), max: Math.min(SALA_MAX, j.max), nombre: j.nombre };
  }
  if (s.juego === "vivo" && s.mesa) return { min: JUEGOS.vivo.min, max: VIVO.max, nombre: VIVOS[s.mesa].nombre };
  const def = JUEGOS[s.juego];
  return { min: Math.max(SALA_MIN, def.min), max: Math.min(SALA_MAX, def.max), nombre: def.nombre };
}

const humanos = (s: Sala) => s.miembros.filter((m) => !m.bot);

// ================================================================ las partidas sin tiempo (pedido de Luis, 1-ene-2027)
/** Cuánto hay para cada jugada en esta partida (null: sin tiempo). */
const relojDe = (p: PartidaMesa) => (p.relojMs === undefined ? MESAS[p.id].relojMs : p.relojMs);
/** Se juega sin tiempo (o se jugó, y alguien no ha visto cómo terminó): la sala espera a todos, aunque se vayan. */
const enCalma = (s: Sala) => !!s.calma && s.estado !== "espera";
/** Aunque se haya ido, la sala espera a esta persona: sin tiempo, mientras se juega y hasta que vea cómo terminó. */
const seEsperaA = (s: Sala, m: Miembro) => enCalma(s) && (s.estado === "jugando" || m.visto <= (s.finEn ?? 0));
/** Cuánto le queda de espera, para la base. */
const esperaDe = (s: Sala) => (enCalma(s) ? Math.max(0, s.actividad + SALA_SIN_TIEMPO_MS - Date.now()) : null);
/** Está en una partida que no lo deja entrar a otra cosa (las que son sin tiempo pueden esperar). */
function ocupado(u: number) {
  const s = salas.get(salaDe.get(u) ?? "");
  return !!s && !enCalma(s);
}
/** A quién se espera y no está conectado, y si ya hace rato (entonces la computadora puede jugar por esa persona). */
function quienFalta(s: Sala, p: PartidaMesa, ahora: number, pres: Set<number>): MesaVista["falta"] {
  if (relojDe(p) !== null) return;
  for (const a of quienesJuegan(MESAS[p.id], p.estado)) {
    const m = s.miembros.find((x) => x.u === p.cuentas[a]), hace = m ? ahora - Math.max(m.visto, s.traida ?? 0) : 0;
    if (m && !pres.has(m.u) && !p.relevos?.includes(a) && hace > 20_000) return { pj: m.pj, nombre: m.nombre, relevo: hace > RELEVO_MS };
  }
}
/** Sin tiempo, a quien se fue hace un momento se le avisa una sola vez: que ya le toca, o que la partida terminó sin que la viera. */
function avisarAusentes(s: Sala) {
  // (solo contra la computadora, nadie lo espera)
  if (!enCalma(s) || humanos(s).length < 2) return;
  const p = s.partida, ahora = Date.now(), pres = conectados(s);
  for (const m of humanos(s)) {
    if (pres.has(m.u) || ahora - Math.max(m.visto, s.traida ?? 0) < 45_000) continue;
    let texto: string;
    if (p?.juego === "mesa") {
      const a = p.cuentas.indexOf(m.u), otro = p.ultima?.asiento ?? -1;
      // (si ya le tocaba cuando se fue, lo sabe)
      if (m.avisado || otro === a || (p.desde.get(a) ?? 0) <= m.visto || p.relevos?.includes(a)) continue;
      const jugo = otro >= 0 && !p.asientos[otro].bot && !p.relevos?.includes(otro);
      texto = jugo ? `${p.asientos[otro].nombre} ya jugó. La partida te espera un día.` : "Ya es tu turno. La partida te espera un día.";
      m.avisado = "turno";
    } else {
      if (m.avisado === "fin" || !seEsperaA(s, m)) continue;
      texto = "Entra a ver cómo quedó.";
      m.avisado = "fin";
    }
    const titulo = m.avisado === "fin" ? "Tu partida terminó" : "Te toca jugar";
    enOrden(s, () => avisarPartida(m.u, titulo, texto, `/juegos/mesa/sala/${s.codigo}`)).catch((err) => console.error("[juegos] aviso:", err));
    guardar(s);
  }
}
/** Volvió, o ya no está en la sala: el aviso que tenía sobra. */
function sinAviso(s: Sala, m: Miembro) {
  if (!m.avisado) return;
  delete m.avisado;
  enOrden(s, () => quitarAvisoDePartida(m.u)).catch((err) => console.error("[juegos] aviso:", err));
}
/** Volvió alguien por quien jugaba la computadora: desde ahora juega otra vez. */
function vuelve(s: Sala, u: number) {
  const p = s.partida;
  if (p?.juego !== "mesa" || !p.relevos?.length) return;
  const a = p.cuentas.indexOf(u);
  if (!p.relevos.includes(a)) return;
  p.relevos = p.relevos.filter((x) => x !== a);
  p.botEn.delete(a);
  emitir(s);
}

// ================================================================ los juegos de mesa (shared/mesa.ts)
/** Quienes juegan ahora tienen su reloj, y los compañeros de la computadora su momento para jugar (después de pensar). */
function prepararTurnos(p: PartidaMesa, ahora: number) {
  const juego = MESAS[p.id];
  if (!juego) return;
  const juegan = new Set(quienesJuegan(juego, p.estado));
  for (const k of [...p.desde.keys()]) {
    if (!juegan.has(k)) {
      p.desde.delete(k);
      p.botEn.delete(k);
    }
  }
  // lo que tarda la pantalla en mostrar la última jugada (el dado, la ficha que avanza, lo que hay que leer): el reloj y la computadora esperan
  const espera = Math.max(0, Math.min(60_000, juego.esperaMs?.(p.estado) ?? 0));
  for (const a of juegan) {
    if (p.desde.has(a)) continue;
    p.desde.set(a, ahora + espera);
    const nivel = p.asientos[a]?.bot ?? (p.relevos?.includes(a) ? "normal" : null);
    if (nivel) {
      const [x, y] = juego.pensarMs?.[nivel] ?? [900, 2200];
      p.botEn.set(a, ahora + espera + x + (y - x) * Math.random());
    }
  }
}

/** Aplica una jugada (ya validada) de un asiento y prepara los turnos que siguen. */
function aplicarMesa(p: PartidaMesa & { participo: Set<number> }, a: number, j: unknown, ahora: number, porTiempo = false) {
  const juego = MESAS[p.id];
  const antes = p.estado;
  p.estado = juego.aplicar(antes, a, j, p.azar, ahora);
  if (p.estado !== antes) observa(p.id, antes, a, j, p.estado, p.hechos);
  p.n++;
  // en los juegos con reloj propio la jugada puede ser secreta (lo que escribe cada uno en el «Basta», lo que eligió en
  // «Dibuja y adivina»): no se reparte; esos juegos animan con sus propios eventos
  p.ultima = { asiento: a, jugada: juego.relojPropio ? null : j, n: p.n, ...(porTiempo ? { sola: true } : {}) };
  if (!porTiempo && !p.relevos?.includes(a)) p.participo.add(p.cuentas[a]);
  p.desde.delete(a);
  p.botEn.delete(a);
  prepararTurnos(p, ahora);
}

// ================================================================ los compañeros de la computadora en los juegos del patio
/** En la carrera, su paso (m/s), ya contando que las calles no van derecho. */
const BOT_PASO: Record<NivelBot, number> = { facil: 2.6, normal: 3.2, dificil: 3.8 };
/** En el muro, cada cuánto ponen una piedra (ms). */
const BOT_PIEDRA_MS: Record<NivelBot, number> = { facil: 24000, normal: 18000, dificil: 14000 };
const alAzarEntre = ([a, b]: [number, number]) => a + (b - a) * Math.random();

/** Qué tiene que hacer ahora un compañero (una clave por cosa: la ronda, el turno, el tramo, la piedra), o null si nada. */
function claveBot(p: Partida, u: number, ahora: number): string | null {
  switch (p.juego) {
    case "esgrima":
      return ahora >= p.servida && p.revelada == null && !p.resp.has(u) ? `e${p.ronda}` : null;
    case "tribus": {
      if (ahora < p.servida) return null;
      const t = p.tribuDe.get(u);
      if (t == null) return null;
      return p.fase === "pregunta" && !p.resp.has(t) ? `p${p.turno}${p.extra?.ayuda === "cambiar" ? "c" : ""}` : null;
    }
    case "quien":
      return ahora >= p.servida && p.revelada == null && !p.resp.has(u) ? `q${p.ronda}` : null;
    case "carrera": {
      const c = p.corredores.get(u);
      return ahora >= p.salida && c && c.termino == null ? `c${c.siguiente}` : null;
    }
    case "muro":
      return ahora >= p.salida && !p.cumplido ? `m${p.aportes.get(u) ?? 0}` : null;
    default:
      return null;
  }
}

/** Cuándo lo hará (según su nivel; en las pruebas, todo más rápido). */
function cuandoBot(s: Sala, p: Partida, u: number, nivel: NivelBot, ahora: number): number {
  const f = p.rapido ? 0.15 : 1;
  switch (p.juego) {
    case "esgrima":
      return p.servida + alAzarEntre(BOT_PREGUNTA[nivel].ms) * f;
    case "tribus": {
      // si en su tribu hay personas, les da tiempo para contestar primero
      const conPersonas = s.miembros.some((m) => !m.bot && p.tribuDe.get(m.u) === p.tribuDe.get(u));
      return p.servida + alAzarEntre(conPersonas ? [15000, 22000] : [6000, 15000]) * f;
    }
    case "quien": {
      const k = Math.round(alAzarEntre(BOT_PISTAS[nivel]));
      // (las pistas ya salen más seguido en las pruebas: solo se acorta lo que piensa después)
      return p.servida + (k - 1) * pistaMs(p) + alAzarEntre([800, 3500]) * f;
    }
    case "carrera": {
      const c = p.corredores.get(u)!;
      const desde = c.siguiente === 0 ? { x: PATIO_SALIDA[0], z: PATIO_SALIDA[1] } : p.puntos[c.siguiente - 1];
      const hasta = p.puntos[c.siguiente];
      const d = Math.hypot(hasta.x - desde.x, hasta.z - desde.z);
      return Math.max(ahora, p.salida) + (d / BOT_PASO[nivel]) * 1000 * alAzarEntre([0.9, 1.1]) * f;
    }
    case "muro":
      return Math.max(ahora, p.salida) + BOT_PIEDRA_MS[nivel] * alAzarEntre([0.85, 1.15]) * f;
    default:
      return ahora;
  }
}

/** Pone al día el plan de cada compañero (solo cambia si cambió lo que tiene que hacer). */
function planearBots(s: Sala, p: Partida, ahora: number) {
  for (const m of s.miembros) {
    if (!m.bot) continue;
    const clave = claveBot(p, m.u, ahora);
    if (clave === null) {
      p.planBots.delete(m.u);
      continue;
    }
    if (p.planBots.get(m.u)?.clave === clave) continue;
    p.planBots.set(m.u, { clave, en: cuandoBot(s, p, m.u, m.bot, ahora) });
  }
}

/** Cuándo juega el próximo compañero (null si ninguno tiene nada que hacer). */
function proximoBot(s: Sala, p: Partida, ahora: number): number | null {
  if (p.juego === "mesa") return null;
  planearBots(s, p, ahora);
  let t = Infinity;
  for (const x of p.planBots.values()) t = Math.min(t, x.en);
  return t === Infinity ? null : t;
}

/** Una opción al azar que no sea la buena (ni la que ya se quitó). */
function otraOpcion(opciones: string[], buena: string, quitada: string | null = null): string {
  const malas = opciones.filter((o) => o !== buena && o !== quitada);
  return malas.length ? malas[Math.floor(Math.random() * malas.length)] : buena;
}

/** Juega el primer compañero al que ya le tocó (devuelve si cambió algo). */
function jugarBots(s: Sala, p: Partida, ahora: number): boolean {
  if (p.juego === "mesa") return false;
  planearBots(s, p, ahora);
  for (const m of s.miembros) {
    const plan = p.planBots.get(m.u);
    if (!m.bot || !plan || plan.en > ahora || claveBot(p, m.u, ahora) !== plan.clave) continue;
    p.planBots.delete(m.u);
    const nivel = m.bot;
    switch (p.juego) {
      case "esgrima": {
        const it = p.items[p.ronda - 1];
        const o = Math.random() < BOT_PREGUNTA[nivel].acierta ? it.correcta : otraOpcion(it.opciones, it.correcta);
        p.resp.set(m.u, { u: m.u, o, ms: Math.min(ESGRIMA.segundos * 1000, ahora - p.servida) });
        if (o === it.correcta && p.primerAcierto == null) p.primerAcierto = ahora;
        break;
      }
      case "tribus":
        juegaBotDeTribu(s, p, m.u, nivel, plan, ahora);
        break;
      case "quien": {
        const it = p.items[p.ronda - 1];
        const buena = QUIEN_BANCO[it.i].nombre;
        const pistas = pistasAhora(p, ahora);
        const acierta = Math.min(0.97, BOT_PREGUNTA[nivel].acierta + 0.08 * (pistas - 2));
        p.resp.set(m.u, { u: m.u, o: Math.random() < acierta ? buena : otraOpcion(it.opciones, buena), ms: ahora - p.servida, pistas });
        break;
      }
      case "carrera": {
        const c = p.corredores.get(m.u);
        if (!c) break;
        const punto = p.puntos[c.siguiente];
        c.tiempos.push(ahora - p.salida);
        c.siguiente++;
        c.ultima = { x: punto.x, z: punto.z, at: ahora };
        if (c.siguiente >= p.puntos.length) {
          c.termino = ahora - p.salida;
          if (p.primero == null) p.primero = ahora;
        }
        break;
      }
      case "muro": {
        p.puestas++;
        p.aportes.set(m.u, (p.aportes.get(m.u) ?? 0) + 1);
        if (p.puestas >= p.meta) p.cumplido = true;
        break;
      }
    }
    s.actividad = ahora;
    return true;
  }
  return false;
}

// ================================================================ las partidas: empezar
function empezarEsgrima(ahora: number): PartidaEsgrima {
  const items = rondasDeEsgrima(Math.random, ESGRIMA.rondas).map(({ id, modo, muestra, opciones, correcta, enteras }): ItemEsgrima => ({
    i: ESGRIMA_BANCO.findIndex((v) => v.ref === id), modo, muestra, opciones, correcta, ...(enteras && { enteras }),
  }));
  return { juego: "esgrima", items, ronda: 1, servida: ahora + PREPARAR_MS, revelada: null, primerAcierto: null, resp: new Map(), puntos: new Map(), tiempo: new Map(), ultima: null, notas: [] };
}

/** Reparte las tribus: cada uno en la que eligió (si cabe), los demás en la más chica, y ninguna queda vacía. */
function repartirTribus(miembros: Miembro[], n: number): Map<number, number> {
  const out = new Map<number, number>();
  const cuantos = Array.from({ length: n }, () => 0);
  for (const m of miembros)
    if (m.equipo != null && m.equipo < n) {
      out.set(m.u, m.equipo);
      cuantos[m.equipo]++;
    }
  for (const m of miembros) {
    if (out.has(m.u)) continue;
    const t = cuantos.indexOf(Math.min(...cuantos));
    out.set(m.u, t);
    cuantos[t]++;
  }
  // ninguna vacía: se pasa uno de la más grande
  for (let t = 0; t < n; t++) {
    if (cuantos[t] > 0) continue;
    const grande = cuantos.indexOf(Math.max(...cuantos));
    const quien = [...out.entries()].reverse().find(([, e]) => e === grande);
    if (!quien || cuantos[grande] < 2) continue;
    out.set(quien[0], t);
    cuantos[grande]--;
    cuantos[t]++;
  }
  return out;
}

function empezarPartida(s: Sala, ahora: number, rapido: boolean): Partida {
  const base = { empezo: ahora, participo: new Set<number>(), rapido, planBots: new Map<number, PlanBot>() };
  switch (s.juego) {
    case "esgrima":
      return { ...empezarEsgrima(ahora), ...base };
    case "tribus": {
      const tribuDe = repartirTribus(s.miembros, s.tribus);
      const { rondas, repuesto } = preguntasDeTribus(Math.random, TRIBUS.turnos, s.tribus);
      return {
        juego: "tribus",
        n: s.tribus,
        preguntas: rondas,
        extra: { ...sinExtra(s.tribus), repuesto },
        turno: 1,
        enTurno: 0,
        fase: "pregunta",
        servida: ahora + PREPARAR_MS,
        revelada: null,
        resp: new Map(),
        cada: null,
        puntos: Array.from({ length: s.tribus }, () => 0),
        tribuDe,
        ...base,
      };
    }
    case "quien": {
      const items = rondasDeQuien(Math.random, QUIEN.rondas).map((r) => ({ i: QUIEN_BANCO.findIndex((x) => x.id === r.id), opciones: r.opciones }));
      return { juego: "quien", items, ronda: 1, servida: ahora + PREPARAR_MS, revelada: null, resp: new Map(), puntos: new Map(), tiempo: new Map(), ultima: null, ...base };
    }
    case "carrera": {
      const corredores = new Map<number, Corredor>();
      for (const m of s.miembros) {
        // se sale de donde el servidor sabe que está (en el patio)
        const pos = ubicacionDe(m.pj);
        corredores.set(m.u, { siguiente: 0, tiempos: [], ultima: pos ? { x: pos.x, z: pos.z, at: ahora } : null, margen: CARRERA.margenM, salto: false, termino: null });
      }
      return { juego: "carrera", puntos: recorridoDeCarrera(Math.floor(Math.random() * 2 ** 31)), salida: ahora + CARRERA.salidaMs, primero: null, corredores, ...base };
    }
    case "mesa": {
      const juego = MESAS[s.mesa ?? ""] ?? MESAS[ORDEN_MESAS[0]];
      const azar = azarConSemilla(Math.floor(Math.random() * 2 ** 31));
      // los asientos, en un orden al azar (así quien empieza cambia)
      const orden = mezclar(s.miembros);
      const asientos: AsientoMesa[] = orden.map((m, n) => ({ n, nombre: m.nombre, bot: m.bot }));
      const p: PartidaMesa & typeof base = {
        juego: "mesa",
        id: juego.id,
        estado: juego.estadoInicial(asientos, azar, opcionesElegidas(juego, s.opcionesMesa), ahora),
        asientos,
        cuentas: orden.map((m) => m.u),
        hechos: cuadernos(orden.length),
        azar,
        desde: new Map(),
        botEn: new Map(),
        relojMs: relojElegido(juego, s.opcionesMesa),
        ultima: null,
        n: 0,
        fin: null,
        ...base,
      };
      prepararTurnos(p, ahora);
      return p;
    }
    case "vivo": {
      const id = s.mesa!, elegidas = opcionesVivo(id, s.opcionesMesa), salida = ahora + (rapido ? 1500 : VIVO.prepararMs);
      return {
        juego: "vivo",
        id,
        inicio: inicioVivo(id, elegidas, Math.floor(Math.random() * 2 ** 32)),
        salida,
        hasta: salida + (rapido ? 8000 : Number(elegidas.min) * 60_000),
        van: new Map(),
        entregas: new Map(),
        listos: new Set(),
        ...base,
      };
    }
    case "muro":
      return {
        juego: "muro",
        meta: metaDelMuro(s.miembros.length),
        puestas: 0,
        salida: ahora + MURO.salidaMs,
        aportes: new Map(),
        llevando: new Set(),
        ultima: new Map(),
        cumplido: false,
        ...base,
      };
  }
}

// ================================================================ las partidas: los tiempos
/** Lo que dura cada cosa (más corto en las pruebas). */
const revelarMs = (p: PartidaDePreguntas) => (p.rapido ? 900 : REVELAR_MS[p.juego]);
/** ¿Ya se puede pasar a la que sigue? Se acabó el tiempo de leer la respuesta, o todas las personas tocaron «Seguir». */
const yaLeyeron = (s: Sala, p: PartidaDePreguntas, desde: number, ahora: number) => ahora >= desde + revelarMs(p) || (!!p.siguen?.size && humanos(s).every((m) => p.siguen!.has(m.u)));
const pistaMs = (p: Partida) => (p.rapido ? 1200 : QUIEN.pistaMs);
const rondaQuienMs = (p: Partida) => (p.rapido ? (QUIEN.pistas - 1) * 1200 + 1500 : QUIEN_RONDA_MS);
const despuesDelPrimero = (p: Partida) => (p.rapido ? 8000 : CARRERA.despuesDelPrimeroMs);

/** Dentro de cuánto cambia algo por sí solo (null: nada, hasta que alguien haga algo). */
function proximoCambio(s: Sala, ahora: number): number | null {
  const p = s.partida;
  if (s.estado !== "jugando" || !p) return null;
  const propio = cambioDelJuego(s, p, ahora);
  // el compañero de la computadora que juega antes
  const bot = proximoBot(s, p, ahora);
  if (bot === null) return propio;
  const b = Math.max(0, bot - ahora);
  return propio === null ? b : Math.min(propio, b);
}

function cambioDelJuego(s: Sala, p: Partida, ahora: number): number | null {
  const quedan = (t: number) => Math.max(0, t - ahora);
  switch (p.juego) {
    case "esgrima": {
      if (ahora < p.servida) return quedan(p.servida);
      if (p.revelada == null) {
        const fin = p.servida + ESGRIMA.segundos * 1000 + GRACIA_MS;
        return quedan(p.primerAcierto != null ? Math.min(fin, p.primerAcierto + ESGRIMA.ventanaMs) : fin);
      }
      return quedan(p.revelada + revelarMs(p));
    }
    case "tribus": {
      if (ahora < p.servida) return quedan(p.servida);
      if (p.fase === "pregunta") return quedan(p.servida + TRIBUS.segundos * 1000 + GRACIA_MS);
      return quedan((p.revelada ?? ahora) + revelarMs(p));
    }
    case "quien": {
      if (ahora < p.servida) return quedan(p.servida);
      if (p.revelada == null) {
        const pasados = ahora - p.servida;
        const vistas = Math.min(QUIEN.pistas, 1 + Math.floor(pasados / pistaMs(p)));
        const siguientePista = vistas < QUIEN.pistas ? p.servida + vistas * pistaMs(p) : Infinity;
        return quedan(Math.min(siguientePista, p.servida + rondaQuienMs(p) + GRACIA_MS));
      }
      return quedan(p.revelada + revelarMs(p));
    }
    case "carrera": {
      if (ahora < p.salida) return quedan(p.salida);
      const fin = Math.min(p.salida + CARRERA.limiteMs, p.primero != null ? p.primero + despuesDelPrimero(p) : Infinity);
      return quedan(fin);
    }
    case "muro":
      if (ahora < p.salida) return quedan(p.salida);
      return quedan(p.salida + MURO.ms);
    case "vivo":
      return ahora < p.salida ? quedan(p.salida) : quedan(finDeVivo(s, p, ahora));
    case "mesa": {
      const juego = MESAS[p.id];
      if (!juego) return 0;
      let t = Infinity;
      for (const en of p.botEn.values()) t = Math.min(t, en);
      const reloj = relojDe(p);
      if (reloj !== null) for (const [a, d] of p.desde) if (!p.asientos[a]?.bot) t = Math.min(t, d + reloj + GRACIA_MS);
      // los juegos con reloj propio dicen cuándo cambia algo solo (otra carta, el fin de la ronda, un compañero que juega)
      const propio = juego.proximoCambio?.(p.estado, ahora);
      if (propio != null) t = Math.min(t, ahora + propio);
      return t === Infinity ? null : quedan(t);
    }
  }
}

/** Cuándo se acaba: con el tiempo, o cuando ya terminaron todos (en los de acción, unos segundos después: alguien puede querer otro intento). */
function finDeVivo(s: Sala, p: PartidaVivo, ahora: number) {
  if (s.miembros.every((m) => p.listos.has(m.u))) return (p.cierra ??= VIVOS[p.id].clase === "accion" && ahora < p.hasta - 2 * VIVO.otroMs ? ahora + VIVO.otroMs : ahora);
  p.cierra = null;
  return p.hasta + VIVO.graciaMs;
}

/** Las pistas que se ven ahora en «¿Quién soy?» (en las pruebas salen más seguido). */
const pistasAhora = (p: PartidaQuien & Partida, ahora: number) =>
  p.rapido ? Math.max(1, Math.min(QUIEN.pistas, 1 + Math.floor(Math.max(0, ahora - p.servida) / 1200))) : pistasVistas(ahora - p.servida);

// ================================================================ las partidas: avanzar
/**
 * Pone la sala al día con la hora: saca a quienes se fueron hace rato, cierra la ronda que terminó, pasa a la
 * siguiente o termina la partida. Devuelve si cambió algo (para avisar a todos).
 */
function avanzar(s: Sala, ahora: number): boolean {
  let cambio = false;
  // quien no está en la ciudad ni pregunta por la sala hace rato, sale de ella (sin tiempo, se le espera)
  const pres = conectados(s);
  for (const m of [...s.miembros]) {
    if (!seEsperaA(s, m) && !pres.has(m.u) && ahora - m.visto > AUSENTE_SALA_MS) {
      quitarMiembro(s, m.u, "Saliste de la sala porque se cortó tu conexión.");
      cambio = true;
    }
  }
  if (!salas.has(s.codigo)) return true;
  const p = s.partida;
  if (s.estado !== "jugando" || !p) return cambio;
  const dentro = new Set(s.miembros.map((m) => m.u));
  // con menos de dos que juegan no hay partida (a quien se queda solo en «Todos a la vez» se le deja terminar su tablero)
  if (dentro.size < SALA_MIN && p.juego !== "vivo") {
    terminar(s, ahora, "Quedó una sola persona en la sala: la partida terminó.");
    return true;
  }
  for (let vueltas = 0; vueltas < 30; vueltas++) {
    const paso = avanzarUnPaso(s, p, ahora, dentro);
    if (!paso) break;
    cambio = true;
    if (s.estado !== "jugando") break;
  }
  return cambio;
}

/** Un paso de la partida (devuelve si cambió algo; se llama hasta que no cambie). */
function avanzarUnPaso(s: Sala, p: Partida, ahora: number, dentro: Set<number>): boolean {
  // primero juegan los compañeros de la computadora a los que ya les tocó
  if (jugarBots(s, p, ahora)) return true;
  switch (p.juego) {
    case "mesa": {
      const juego = MESAS[p.id];
      if (!juego) {
        terminar(s, ahora, "Ese juego de mesa ya no está.");
        return true;
      }
      // los juegos con reloj propio se ponen al día con la hora
      if (juego.alTiempo) {
        const x = juego.alTiempo(p.estado, ahora, p.azar);
        if (x) {
          p.estado = x;
          p.n++;
          return true;
        }
      }
      const fin = juego.terminado(p.estado);
      if (fin) {
        p.fin = fin;
        terminar(s, ahora);
        return true;
      }
      prepararTurnos(p, ahora);
      // el compañero de la computadora que ya pensó, juega
      for (const [a, en] of p.botEn) {
        if (ahora < en) continue;
        const nivel = p.asientos[a].bot ?? "normal";
        let j = juego.jugadaDeBot(p.estado, a, nivel, p.azar);
        if (!jugadaValida(juego, p.estado, a, j)) j = juego.jugadasValidas(p.estado, a)[0];
        if (j === undefined) continue;
        aplicarMesa(p, a, j, ahora);
        return true;
      }
      // a quien se le acabó el reloj, se le juega solo
      const reloj = relojDe(p);
      for (const [a, d] of p.desde) {
        if (reloj === null || p.asientos[a]?.bot || ahora < d + reloj + GRACIA_MS) continue;
        const j = juego.jugadaPorTiempo ? juego.jugadaPorTiempo(p.estado, a, p.azar) : juego.jugadasValidas(p.estado, a)[0];
        if (j === undefined) continue;
        aplicarMesa(p, a, j, ahora, true);
        return true;
      }
      return false;
    }
    case "esgrima": {
      if (ahora < p.servida) return false;
      if (p.revelada == null) {
        const todos = [...dentro].every((u) => p.resp.has(u));
        const fin = ahora >= p.servida + ESGRIMA.segundos * 1000 + GRACIA_MS || (p.primerAcierto != null && ahora >= p.primerAcierto + ESGRIMA.ventanaMs);
        if (!todos && !fin) return false;
        const it = p.items[p.ronda - 1];
        const aciertos = [...p.resp.values()].filter((r) => r.o === it.correcta).sort((a, b) => a.ms - b.ms);
        aciertos.forEach((r, k) => {
          p.puntos.set(r.u, (p.puntos.get(r.u) ?? 0) + (k === 0 ? ESGRIMA.primero : ESGRIMA.acierto));
          p.tiempo.set(r.u, (p.tiempo.get(r.u) ?? 0) + r.ms);
        });
        p.ultima = { primero: aciertos[0]?.u ?? null, aciertos: aciertos.map((r) => ({ u: r.u, ms: r.ms })), resp: p.resp };
        (p.notas ??= []).push({ modo: it.modo, aciertos: aciertos.map((r) => [r.u, r.ms]) });
        p.revelada = ahora;
        return true;
      }
      if (!yaLeyeron(s, p, p.revelada, ahora)) return false;
      p.siguen = undefined;
      if (p.ronda >= p.items.length) {
        terminar(s, ahora);
        return true;
      }
      p.ronda++;
      p.servida = ahora;
      p.revelada = null;
      p.primerAcierto = null;
      p.resp = new Map();
      return true;
    }
    case "tribus": {
      if (ahora < p.servida) return false;
      const conGente = (t: number) => [...dentro].some((u) => p.tribuDe.get(u) === t);
      if (p.fase === "pregunta") {
        // se cierra cuando contestaron todas las que tienen gente, o al acabarse el tiempo
        const faltan = Array.from({ length: p.n }, (_, t) => t).some((t) => conGente(t) && !p.resp.has(t));
        if (faltan && ahora < p.servida + TRIBUS.segundos * 1000 + GRACIA_MS) return false;
        repartePregunta(p);
        p.fase = "revelar";
        p.revelada = ahora;
        return true;
      }
      // revelar: después de unos segundos, el turno de la tribu que sigue (que tenga gente)
      if (!yaLeyeron(s, p, p.revelada ?? ahora, ahora)) return false;
      p.siguen = undefined;
      if (p.turno >= Math.min(TRIBUS.turnos, p.preguntas.length) || Array.from({ length: p.n }, (_, t) => t).filter(conGente).length < 2) {
        terminar(s, ahora);
        return true;
      }
      p.turno++;
      let sig = p.enTurno;
      for (let k = 0; k < p.n; k++) {
        sig = (sig + 1) % p.n;
        if (conGente(sig)) break;
      }
      // (en cada vuelta se mira quién va la última: shared/tribus.ts)
      Object.assign(extraDe(p), { ayuda: null, tachadas: [], ...(sig <= p.enTurno && { inicio: [...p.puntos] }) });
      p.enTurno = sig;
      p.fase = "pregunta";
      p.servida = ahora;
      p.revelada = null;
      p.resp = new Map();
      p.cada = null;
      return true;
    }
    case "quien": {
      if (ahora < p.servida) return false;
      if (p.revelada == null) {
        const todos = [...dentro].every((u) => p.resp.has(u));
        if (!todos && ahora < p.servida + rondaQuienMs(p) + GRACIA_MS) return false;
        const nombre = QUIEN_BANCO[p.items[p.ronda - 1].i].nombre;
        for (const r of p.resp.values())
          if (r.o === nombre) {
            p.puntos.set(r.u, (p.puntos.get(r.u) ?? 0) + puntosQuien(r.pistas));
            p.tiempo.set(r.u, (p.tiempo.get(r.u) ?? 0) + r.ms);
          }
        p.ultima = p.resp;
        p.revelada = ahora;
        return true;
      }
      if (!yaLeyeron(s, p, p.revelada, ahora)) return false;
      p.siguen = undefined;
      if (p.ronda >= p.items.length) {
        terminar(s, ahora);
        return true;
      }
      p.ronda++;
      p.servida = ahora;
      p.revelada = null;
      p.resp = new Map();
      return true;
    }
    case "carrera": {
      if (ahora < p.salida) return false;
      const quedan = [...dentro].filter((u) => p.corredores.get(u)?.termino == null);
      const fin = ahora >= p.salida + CARRERA.limiteMs || (p.primero != null && ahora >= p.primero + despuesDelPrimero(p));
      if (quedan.length && !fin) return false;
      terminar(s, ahora);
      return true;
    }
    case "muro": {
      if (ahora < p.salida) return false;
      if (!p.cumplido && ahora < p.salida + MURO.ms) return false;
      terminar(s, ahora);
      return true;
    }
    case "vivo":
      if (ahora < p.salida || ahora < finDeVivo(s, p, ahora)) return false;
      terminar(s, ahora);
      return true;
  }
}

// ================================================================ todos a la vez: los puntos que va diciendo cada teléfono
function alSumar(u: number, puntos: number) {
  const s = salas.get(salaDe.get(u) ?? ""), p = s?.partida;
  if (!s || p?.juego !== "vivo" || p.listos.has(u) || Date.now() < p.salida) return;
  // en otro intento no se baja de lo que ya hizo
  const van = Math.max(puntos, p.entregas.get(u)?.puntos ?? 0);
  if (p.van.get(u) === van) return;
  p.van.set(u, van);
  p.aviso ??= setTimeout(() => {
    p.aviso = null;
    if (s.partida !== p) return;
    const l = s.miembros.map((m): [number, number] => [m.pj, p.van.get(m.u) ?? 0]);
    for (const m of s.miembros) avisarA(m.u, { t: "sala-van", l });
  }, 600);
  p.aviso.unref?.();
}

// ================================================================ el pool: cómo apunta quien tiene el turno
/** Pasa a los demás de la sala la puntería de quien va a tirar. No se guarda nada ni se emite la sala. */
function alApuntar(u: number, d: number[]) {
  const s = salas.get(salaDe.get(u) ?? ""), p = s?.partida;
  if (!s || s.estado !== "jugando" || p?.juego !== "mesa" || p.id !== "pool" || p.fin) return;
  const a = p.cuentas.indexOf(u);
  if (a < 0 || !quienesJuegan(MESAS[p.id], p.estado).includes(a)) return;
  for (const m of s.miembros) if (!m.bot && m.u !== u) avisarA(m.u, { t: "sala-apunta", de: a, d });
}

// ================================================================ la carrera y el muro: las posiciones reales
const radioMuro = (x: number, z: number) => {
  const dx = Math.max(TRAMO.x0 - x, 0, x - TRAMO.x1);
  return Math.hypot(dx, z - TRAMO.z);
};

function alMoverse(u: number, _pj: number, x: number, z: number, canal: string, ahora: number) {
  const codigo = salaDe.get(u);
  if (!codigo) return;
  const s = salas.get(codigo);
  const p = s?.partida;
  if (!s || !p || s.estado !== "jugando" || canal === "templo") return;
  if (p.juego === "carrera") {
    const c = p.corredores.get(u);
    if (!c || c.termino != null) return;
    const prev = c.ultima;
    c.ultima = { x, z, at: ahora };
    if (ahora < p.salida) {
      // antes de la señal se espera en el patio: quien sale antes, tiene que volver a la salida
      c.margen = CARRERA.margenM;
      if (!enElPatio(x, z) && !c.salto) {
        c.salto = true;
        emitir(s);
      }
      if (!c.salto) return;
    } else if (prev) {
      c.margen = margenDespues(c.margen, Math.hypot(x - prev.x, z - prev.z), (ahora - Math.max(prev.at, p.salida)) / 1000);
      if (c.margen < 0) {
        c.margen = CARRERA.margenM;
        if (!c.salto) {
          c.salto = true;
          emitir(s);
        }
        return;
      }
    }
    if (c.salto) {
      // para seguir, tiene que volver al último lugar al que llegó (o a la salida)
      const atras = c.siguiente === 0 ? { x: PATIO_SALIDA[0], z: PATIO_SALIDA[1] } : p.puntos[c.siguiente - 1];
      if (Math.hypot(x - atras.x, z - atras.z) <= CARRERA.radio) {
        c.salto = false;
        c.margen = CARRERA.margenM;
        emitir(s);
      }
      return;
    }
    if (ahora < p.salida) return;
    const obj = p.puntos[c.siguiente];
    if (obj && Math.hypot(x - obj.x, z - obj.z) <= CARRERA.radio) {
      c.tiempos.push(ahora - p.salida);
      c.siguiente++;
      p.participo.add(u);
      if (c.siguiente >= p.puntos.length) {
        c.termino = ahora - p.salida;
        if (p.primero == null) p.primero = ahora;
      }
      s.actividad = ahora;
      if (avanzar(s, ahora)) emitir(s, true);
      else emitir(s);
    }
    return;
  }
  if (p.juego === "muro") {
    const prev = p.ultima.get(u);
    const margen = prev && ahora >= p.salida ? margenDespues(prev.margen, Math.hypot(x - prev.x, z - prev.z), (ahora - Math.max(prev.at, p.salida)) / 1000) : CARRERA.margenM;
    p.ultima.set(u, { x, z, at: ahora, margen: margen < 0 ? CARRERA.margenM : margen });
    if (ahora < p.salida || p.cumplido) return;
    // con un salto (o más rápido que una persona) se cae la piedra: no se vale llevarla con «Ir a…»
    if (margen < 0) {
      if (p.llevando.delete(u)) emitir(s);
      return;
    }
    if (!p.llevando.has(u) && Math.hypot(x - CANTERA[0], z - CANTERA[1]) <= MURO.radioCantera) {
      p.llevando.add(u);
      emitir(s);
    } else if (p.llevando.has(u) && radioMuro(x, z) <= MURO.radioTramo) {
      p.llevando.delete(u);
      p.puestas++;
      p.aportes.set(u, (p.aportes.get(u) ?? 0) + 1);
      p.participo.add(u);
      s.actividad = ahora;
      if (p.puestas >= p.meta) {
        p.cumplido = true;
        avanzar(s, ahora);
        emitir(s, true);
      } else emitir(s);
    }
  }
}

// ================================================================ terminar y los premios
function ordenar<T extends { puntos: number; ms: number; entro: number }>(l: T[]): T[] {
  return [...l].sort((a, b) => b.puntos - a.puntos || a.ms - b.ms || a.entro - b.entro);
}

function tribusVista(s: Sala, p: PartidaTribus): TribuVista[] {
  const x = extraDe(p);
  return TRIBUS_EQUIPOS.slice(0, p.n).map(({ id, nombre, icono, color, ref, ayuda }, t) => ({
    n: t,
    id, nombre, icono, color, ref, ayuda,
    gastada: gastoAyuda(p, t),
    aciertos: x.notas.filter((y) => acertoTribu(y, t)).length,
    puntos: p.puntos[t],
    miembros: s.miembros.filter((m) => p.tribuDe.get(m.u) === t).map((m) => m.nombre),
  }));
}

// ------------------------------------------------------------ las ayudas de las tribus (las reglas, en shared/tribus.ts)
const sinExtra = (n: number): ExtraTribus => ({ repuesto: [], ayuda: null, tachadas: [], gastadas: [], inicio: Array.from({ length: n }, () => 0), notas: [] });
const extraDe = (p: PartidaTribus): ExtraTribus => (p.extra ??= { ...sinExtra(p.n), inicio: [...p.puntos] });
const gastoAyuda = (p: PartidaTribus, t: number) => estaGastada(TRIBUS_EQUIPOS[t].ayuda, extraDe(p).gastadas.filter((x) => x === t).length);
/** Las respuestas que puede elegir la tribu `t`: sin las que quitó su ayuda (las demás no saben cuáles son). */
const abiertasDeTribu = (p: PartidaTribus, t: number | null) => p.preguntas[p.turno - 1].opciones.filter((o) => t !== p.enTurno || !extraDe(p).tachadas.includes(o));
/** Una sala que guardó la versión anterior, donde las demás solo contestaban si la del turno fallaba: la pregunta que iba empieza otra vez, para todas. */
function tribusAlDia(p: PartidaTribus, ahora: number) {
  if (p.resp) return;
  Object.assign(p, { resp: new Map(), cada: null, ...(p.fase !== "revelar" && { fase: "pregunta", servida: Math.max(p.servida, ahora) }) });
}

function puedeUsarAyuda(s: Sala, p: PartidaTribus, t: number, ahora: number): boolean {
  if (ahora < p.servida || p.fase !== "pregunta" || t !== p.enTurno || p.resp.has(t)) return false;
  const x = extraDe(p), vivas = TRIBUS_EQUIPOS.slice(0, p.n).map((_, k) => k).filter((k) => s.miembros.some((m) => p.tribuDe.get(m.u) === k));
  const ayuda = TRIBUS_EQUIPOS[t].ayuda;
  return !x.ayuda && (ayuda !== "cambiar" || x.repuesto.length > 0) && puedeAyuda(ayuda, gastoAyuda(p, t), vivas.map((k) => x.inicio[k]), vivas.indexOf(t));
}
function usarAyuda(p: PartidaTribus, t: number, ahora: number) {
  const x = extraDe(p), q = p.preguntas[p.turno - 1];
  x.ayuda = TRIBUS_EQUIPOS[t].ayuda;
  x.gastadas.push(t);
  if (x.ayuda === "quitar") x.tachadas = dosQueNoSon(q.opciones, q.correcta, Math.random);
  if (x.ayuda === "cambiar") {
    // otra pregunta, con el reloj desde el comienzo (y la que ya había contestado, contesta la nueva)
    p.preguntas[p.turno - 1] = x.repuesto.shift()!;
    p.resp = new Map();
    p.servida = ahora;
  }
}
/** Se cierra la pregunta: los puntos de cada tribu y la nota para su camino. */
function repartePregunta(p: PartidaTribus) {
  const x = extraDe(p), ayudas = TRIBUS_EQUIPOS.slice(0, p.n).map((y) => y.ayuda);
  p.cada = loDeCada(new Map([...p.resp].map(([t, r]) => [t, r.o])), { correcta: p.preguntas[p.turno - 1].correcta, turno: p.enTurno, usada: x.ayuda, ayudas, gastadas: ayudas.map((_, t) => gastoAyuda(p, t)) });
  for (const c of p.cada) (p.puntos[c.tribu] += c.puntos), c.entero && x.gastadas.push(c.tribu);
  x.notas.push(notaDeTodas(p.cada, p.enTurno, x.ayuda, (t) => p.resp.get(t)!.ms));
}
/** La computadora contesta por su tribu. Antes usa la ayuda si le sirve, y solo si en su tribu no hay personas: si las hay, la deciden ellas. */
function juegaBotDeTribu(s: Sala, p: PartidaTribus & Partida, u: number, nivel: NivelBot, plan: PlanBot, ahora: number) {
  const t = p.tribuDe.get(u)!, ayuda = TRIBUS_EQUIPOS[t].ayuda, quedan = abiertasDeTribu(p, t);
  // la sabe o prueba suerte entre las que quedan (la pregunta cambiada es más fácil)
  const k = (BOT_PREGUNTA[nivel].acierta - 0.25) / 0.75, sabe = plan.sabe ?? Math.random() < (extraDe(p).ayuda === "cambiar" ? (k + 1) / 2 : k);
  if (puedeUsarAyuda(s, p, t, ahora) && (ayuda === "doble") === sabe && !s.miembros.some((m) => !m.bot && p.tribuDe.get(m.u) === t)) {
    usarAyuda(p, t, ahora);
    if (ayuda !== "cambiar") p.planBots.set(u, { clave: claveBot(p, u, ahora)!, en: ahora + (p.rapido ? 400 : 2500), sabe });
    return;
  }
  const o = sabe ? p.preguntas[p.turno - 1].correcta : quedan[Math.floor(Math.random() * quedan.length)];
  p.resp.set(t, { u, o, ms: ahora - p.servida });
}

/** Arma el resultado (los puestos y quién ganó) y lo muestra; los premios se anotan después en la base. */
function terminar(s: Sala, ahora: number, aviso?: string) {
  const p = s.partida;
  if (!p) return;
  const filas: FilaFinal[] = [];
  let titulo = "";
  let tribus: TribuVista[] | null = null;
  let cumplido: boolean | undefined;
  let mesaFinal: ResultadoVista["mesaFinal"] = null;
  let vivo: ResultadoVista["vivo"];
  let cuentasMesa: number[] | undefined, suyoMesa: Record<string, unknown>[] | undefined;
  const fila = (m: Miembro, puesto: number, puntos: number, detalle: string, gano: boolean, tribu: number | null, quiere: number): FilaFinal => ({
    u: m.u, t: m.t, pj: m.pj, nombre: m.nombre, puesto, puntos, detalle, gano, tribu, participo: p.participo.has(m.u), quiere,
  });
  const gozoPorPuesto = (puesto: number, puntos: number) => (puntos > 0 && puesto <= GOZO_PUESTOS.length ? GOZO_PUESTOS[puesto - 1] : GOZO_JUGAR);
  switch (p.juego) {
    case "esgrima":
    case "quien": {
      const l = ordenar(s.miembros.map((m) => ({ m, puntos: p.puntos.get(m.u) ?? 0, ms: p.tiempo.get(m.u) ?? 0, entro: m.entro })));
      l.forEach((x, k) => filas.push(fila(x.m, k + 1, x.puntos, `${x.puntos} ${x.puntos === 1 ? "punto" : "puntos"}`, k === 0 && x.puntos > 0, null, gozoPorPuesto(k + 1, x.puntos))));
      if (p.juego === "esgrima") for (const f of filas) f.hechos = hechosDeEsgrima(p.notas ?? [], f.u, f.gano ? 1 : 0, f.puntos - (l[1]?.puntos ?? 0));
      titulo = l[0] && l[0].puntos > 0 ? `¡Ganó ${l[0].m.nombre}!` : "Nadie sumó puntos esta vez.";
      break;
    }
    case "tribus": {
      tribus = tribusVista(s, p);
      const max = Math.max(...p.puntos);
      const arriba = p.puntos.map((x, t) => (x === max ? t : -1)).filter((t) => t >= 0);
      const empate = arriba.length > 1 || max <= 0;
      const orden = [...tribus].sort((a, b) => b.puntos - a.puntos);
      const puestoTribu = new Map(orden.map((t, k) => [t.n, k + 1]));
      for (const m of s.miembros) {
        const t = p.tribuDe.get(m.u) ?? 0;
        const gano = !empate && t === arriba[0];
        const quiere = empate ? (max > 0 && arriba.includes(t) ? GOZO_TRIBU.empate : GOZO_TRIBU.pierde) : gano ? GOZO_TRIBU.gana : GOZO_TRIBU.pierde;
        filas.push({ ...fila(m, puestoTribu.get(t) ?? 1, p.puntos[t], `${TRIBUS_EQUIPOS[t].icono} ${TRIBUS_EQUIPOS[t].nombre}`, gano, t, quiere), hechos: hechosDeTribus(extraDe(p).notas, t, p.puntos) });
      }
      filas.sort((a, b) => a.puesto - b.puesto);
      titulo = empate ? (max > 0 ? "¡Empate entre tribus!" : "Ninguna tribu sumó puntos.") : `¡Ganó la tribu de ${TRIBUS_EQUIPOS[arriba[0]].nombre}!`;
      break;
    }
    case "carrera": {
      const l = s.miembros
        .map((m) => {
          const c = p.corredores.get(m.u);
          const llego = c?.termino != null;
          return { m, c, llego, puntos: c?.siguiente ?? 0, ms: llego ? c!.termino! : c?.tiempos[c.tiempos.length - 1] ?? Infinity, entro: m.entro };
        })
        .sort((a, b) => Number(b.llego) - Number(a.llego) || b.puntos - a.puntos || a.ms - b.ms || a.entro - b.entro);
      l.forEach((x, k) => {
        const detalle = x.llego ? `llegó en ${(x.ms / 1000).toFixed(1)} s` : `${x.puntos} de ${p.puntos.length} lugares`;
        filas.push(fila(x.m, k + 1, x.puntos, detalle, k === 0 && x.llego, null, x.llego ? gozoPorPuesto(k + 1, 1) : GOZO_JUGAR));
      });
      titulo = l[0]?.llego ? `¡Ganó ${l[0].m.nombre}, como Ahimaas!` : "Nadie llegó al patio a tiempo.";
      break;
    }
    case "mesa": {
      const juego = MESAS[p.id];
      if (juego) {
        mesaFinal = { vista: juego.vistaPara(p.estado, null), asientos: p.asientos.map((a) => ({ ...a, yo: false })), ultima: p.ultima };
        cuentasMesa = [...p.cuentas];
        // (si se cortó a la mitad, porque se fueron, queda como para quien mira: ya no le toca a nadie)
        if (juego.terminado(p.estado)) suyoMesa = p.asientos.map((_, i) => soloSuyo(juego.vistaPara(p.estado, i), mesaFinal!.vista));
      }
      const r: ResultadoMesa = p.fin ??
        juego?.terminado(p.estado) ?? { ganadores: [], puntos: p.asientos.map(() => 0), detalle: p.asientos.map(() => "No terminó"), titulo: "La partida terminó." };
      const orden = p.asientos
        .map((x) => x.n)
        .sort((a, b) => Number(r.ganadores.includes(b)) - Number(r.ganadores.includes(a)) || (r.puntos[b] ?? 0) - (r.puntos[a] ?? 0));
      let puesto = 0;
      let antes = "";
      orden.forEach((a, k) => {
        const clave = `${r.ganadores.includes(a)}:${r.puntos[a] ?? 0}`;
        if (clave !== antes) {
          puesto = k + 1;
          antes = clave;
        }
        const m = s.miembros.find((x) => x.u === p.cuentas[a]);
        if (!m) return;
        const gano = r.ganadores.includes(a);
        const f = fila(m, puesto, r.puntos[a] ?? 0, r.detalle[a] ?? "", gano, null, gano ? GOZO_PUESTOS[0] : GOZO_JUGAR);
        if (!m.bot && juego?.terminado(p.estado)) f.hechos = cierra(p.id, p.estado, a, p.hechos[a], r);
        filas.push(f);
      });
      titulo = r.titulo;
      break;
    }
    case "vivo": {
      const entera = p.hasta - p.salida, accion = VIVOS[p.id].clase === "accion";
      const l = s.miembros
        .map((m) => {
          const e = p.entregas.get(m.u);
          // (en los de acción, durar menos no es ir mejor)
          return { m, e, puntos: e?.puntos ?? 0, ms: !accion && e && e.fin !== null ? Math.min(entera, e.ms) : entera };
        })
        .sort((a, b) => Number(!!b.e) - Number(!!a.e) || b.puntos - a.puntos || a.ms - b.ms || a.m.entro - b.m.entro);
      let puesto = 0;
      l.forEach((x, k) => {
        const y = l[k - 1];
        // con los mismos puntos va antes quien terminó antes; si en todo van iguales, comparten el puesto
        if (!y || !!y.e !== !!x.e || y.puntos !== x.puntos || y.ms !== x.ms) puesto = k + 1;
        const f = fila(x.m, puesto, x.puntos, `${x.puntos} ${x.puntos === 1 ? "punto" : "puntos"}`, puesto === 1 && x.puntos > 0, null, gozoPorPuesto(puesto, x.puntos));
        if (x.e && f.participo) f.hechos = x.e.h;
        filas.push(f);
      });
      const primeros = filas.filter((f) => f.gano);
      titulo = !primeros.length ? "Nadie sumó puntos esta vez." : primeros.length > 1 ? "¡Empate!" : `¡Ganó ${primeros[0].nombre}!`;
      // (en los de acción se dice el tiempo que cuenta el juego, no el de la sala)
      vivo = l.map((x) => ({ pj: x.m.pj, ms: accion ? (x.e?.h.segundos ?? 0) * 1000 : x.ms, fin: x.e?.fin ?? null, entrego: !!x.e }));
      break;
    }
    case "muro": {
      cumplido = p.cumplido;
      const l = [...s.miembros].sort((a, b) => (p.aportes.get(b.u) ?? 0) - (p.aportes.get(a.u) ?? 0) || a.entro - b.entro);
      l.forEach((m, k) => {
        const n = p.aportes.get(m.u) ?? 0;
        const ayudo = n >= MURO_APORTE_MIN;
        filas.push(fila(m, k + 1, n, `${n} ${n === 1 ? "piedra" : "piedras"}`, cumplido! && ayudo, null, ayudo ? (cumplido ? GOZO_MURO.levantado : GOZO_MURO.noAlcanzo) : 0));
      });
      titulo = p.cumplido ? `¡Levantaron el muro! ${p.puestas} piedras.` : `Pusieron ${p.puestas} de ${p.meta} piedras: el muro quedó a medias.`;
      break;
    }
  }
  if (aviso) titulo = `${aviso} ${titulo}`;
  if (s.temporizador) clearTimeout(s.temporizador);
  s.temporizador = null;
  s.estado = "fin";
  s.resultado = {
    vista: { juego: p.juego, mesa: p.juego === "mesa" || p.juego === "vivo" ? p.id : null, mesaFinal, ...(vivo ? { vivo } : {}), titulo, puestos: filas.map((f) => ({ puesto: f.puesto, pj: f.pj, nombre: f.nombre, puntos: f.puntos, detalle: f.detalle, gano: f.gano, yo: false, tribu: f.tribu })), tribus, cumplido },
    filas,
    cuentasMesa,
    suyoMesa,
    nivel: p.juego === "vivo" ? p.inicio.nivel : p.juego === "esgrima" || p.juego === "tribus" ? (["facil", "normal", "dificil"] as const).find((n) => s.miembros.some((m) => m.bot === n)) : undefined,
    premios: new Map(),
    anotando: true,
  };
  const ms = ahora - p.empezo;
  s.partida = null;
  // los compañeros de la computadora siempre están a punto
  for (const m of s.miembros) m.listo = !!m.bot;
  s.actividad = s.finEn = ahora;
  // primero queda escrito que terminó: si la sala ya es de otro servidor la termina él, y los premios se dan una sola vez
  void escribir(s)
    .catch((err) => (alFallarLaCopia(err), true))
    .then((mia) => (mia ? anotarPremios(s, p.juego, ms, cumplido) : undefined))
    .catch((err) => console.error("[juegos] premios:", err))
    .finally(() => {
      if (s.resultado) s.resultado.anotando = false;
      if (salas.get(s.codigo) === s) emitir(s, true);
    });
}

/** Los puntos, misiones y logros del juego: con dos personas o más cuenta como en línea; si no, según la computadora (o la dificultad). */
async function anotarAvances(r: NonNullable<Sala["resultado"]>) {
  const juego = r.vista.mesa ?? r.vista.juego, gente = r.filas.filter((f) => f.u > 0 && f.participo && f.hechos);
  if (!gente.length) return;
  const bots = r.vista.mesaFinal?.asientos.flatMap((a) => (a.bot ? [a.bot] : [])) ?? [];
  const nivel = gente.length > 1 ? null : r.nivel ? r.nivel : !bots.length ? null : bots.includes("facil") ? "facil" : bots.includes("normal") ? "normal" : "dificil";
  for (const f of gente) await anotarAvance(f.u, juego, f.hechos!, nivel);
}

/** Anota la partida y reparte los premios (de a una persona: la base de prueba no aguanta muchas consultas a la vez). */
async function anotarPremios(s: Sala, juego: JuegoId, ms: number, cumplido: boolean | undefined) {
  const r = s.resultado!;
  await anotarAvances(r).catch((err) => console.error("[juegos] avance:", err));
  // con compañeros de la computadora la partida es de práctica: poco gozo, y nada de copa, prendas, logros ni tablas
  // (si uno solo tomó el asiento de quien se fue, la partida sigue siendo de personas)
  if (s.practica) {
    await premiosDePractica(r.filas.filter((f) => f.participo && f.u > 0), r.premios);
    return;
  }
  const jugaron = r.filas.filter((f) => f.participo && f.u > 0);
  const sinPremio = jugaron.length < 2 ? "Para los premios tienen que jugar al menos dos personas." : null;
  if (!jugaron.length) return;
  const { rows } = await pool.query(`INSERT INTO game_juegos_partidas (juego, jugadores, ms, cumplido) VALUES ($1, $2, $3, $4) RETURNING id`, [
    juego,
    jugaron.length,
    Math.min(2_000_000_000, Math.max(0, Math.round(ms))),
    cumplido ?? null,
  ]);
  const partidaId = Number(rows[0].id);
  const dia = diaClave();
  const prenda = JUEGOS[juego].prenda;
  for (const f of jugaron) {
    try {
      const premio: Premio = { gozo: 0, topeHoy: false, prenda: null, copa: 0, gozoTotal: null, sinPremio };
      if (!sinPremio) {
        await enFila(f.t, async () => {
          const { rows: g } = await pool.query(
            `INSERT INTO game_juegos_grupo (titular, dia, gozo_hoy) VALUES ($1, $2, 0)
             ON CONFLICT (titular) DO UPDATE SET gozo_hoy = CASE WHEN game_juegos_grupo.dia = $2 THEN game_juegos_grupo.gozo_hoy ELSE 0 END, dia = $2, updated_at = now()
             RETURNING gozo_hoy, premios`,
            [f.t, dia],
          );
          const hoy = Number(g[0]?.gozo_hoy || 0);
          const premios = new Set<string>(Array.isArray(g[0]?.premios) ? (g[0].premios as string[]) : []);
          premio.gozo = Math.max(0, Math.min(f.quiere, GOZO_JUEGOS_DIA - hoy));
          premio.topeHoy = f.quiere > 0 && premio.gozo < f.quiere;
          if (f.gano && prenda && !premios.has(prenda)) {
            premios.add(prenda);
            premio.prenda = prenda;
            await pool.query(
              `UPDATE game_characters SET armario = CASE WHEN armario @> to_jsonb($2::text) THEN armario ELSE armario || to_jsonb($2::text) END WHERE id = $1`,
              [f.t, prenda],
            );
          }
          await pool.query(`UPDATE game_juegos_grupo SET gozo_hoy = gozo_hoy + $2, premios = $3::jsonb, updated_at = now() WHERE titular = $1`, [
            f.t,
            premio.gozo,
            JSON.stringify([...premios]),
          ]);
        });
        if (premio.gozo) await sumarGozo(f.t, premio.gozo, "juegos");
        await sumarALaCopa(f.pj, "juego");
        premio.copa += 2;
        if (f.gano) {
          await sumarALaCopa(f.pj, "juegoGanado");
          premio.copa += 3;
        }
      }
      await pool.query(
        `INSERT INTO game_juegos_jugadores (partida_id, titular, juego, puesto, puntos, gano, gozo) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT DO NOTHING`,
        [partidaId, f.t, juego, f.puesto, Math.round(f.puntos), f.gano && !sinPremio, premio.gozo],
      );
      const { rows: gz } = await pool.query(`SELECT gozo FROM game_characters WHERE id = $1`, [f.t]);
      premio.gozoTotal = gz[0] ? Number(gz[0].gozo) : null;
      if (juego === "mesa" && f.gano && !sinPremio && s.mesa) await ganarEnLinea(f.u, s.mesa);
      r.premios.set(f.u, premio);
    } catch (err) {
      console.error("[juegos] premio de", f.t, err);
    }
  }
}

/** El gozo de una partida de práctica (con compañeros de la computadora): como mucho PRACTICA_GOZO_DIA por día. */
async function premiosDePractica(jugaron: FilaFinal[], premios: Map<number, Premio>) {
  const dia = diaClave();
  for (const f of jugaron) {
    try {
      const premio: Premio = { gozo: 0, topeHoy: false, prenda: null, copa: 0, gozoTotal: null, sinPremio: null, practica: true };
      const quiere = Math.min(f.quiere, f.gano ? 4 : 2);
      await enFila(f.t, async () => {
        const { rows: g } = await pool.query(
          `INSERT INTO game_juegos_grupo (titular, dia, gozo_hoy, practica_dia, practica_hoy) VALUES ($1, $2, 0, $2, 0)
           ON CONFLICT (titular) DO UPDATE SET practica_hoy = CASE WHEN game_juegos_grupo.practica_dia = $2 THEN game_juegos_grupo.practica_hoy ELSE 0 END,
             practica_dia = $2, updated_at = now()
           RETURNING practica_hoy`,
          [f.t, dia],
        );
        const hoy = Number(g[0]?.practica_hoy || 0);
        premio.gozo = Math.max(0, Math.min(quiere, PRACTICA_GOZO_DIA - hoy));
        premio.topeHoy = quiere > 0 && premio.gozo < quiere;
        if (premio.gozo) await pool.query(`UPDATE game_juegos_grupo SET practica_hoy = practica_hoy + $2, updated_at = now() WHERE titular = $1`, [f.t, premio.gozo]);
      });
      if (premio.gozo) await sumarGozo(f.t, premio.gozo, "juegos");
      const { rows: gz } = await pool.query(`SELECT gozo FROM game_characters WHERE id = $1`, [f.t]);
      premio.gozoTotal = gz[0] ? Number(gz[0].gozo) : null;
      premios.set(f.u, premio);
    } catch (err) {
      console.error("[juegos] práctica de", f.t, err);
    }
  }
}

// ================================================================ lo que ve cada uno
function puedeEmpezar(s: Sala, pres: Set<number>): { ok: boolean; motivo: string | null } {
  if (s.estado !== "espera") return { ok: false, motivo: null };
  const def = JUEGOS[s.juego];
  const lim = limites(s);
  if (s.miembros.length < lim.min) return { ok: false, motivo: s.juego === "vivo" ? "Hace falta alguien más: invita a una persona." : `Hacen falta al menos ${lim.min} jugadores. Invita a alguien o agrega compañeros de la computadora.` };
  if (s.miembros.length > lim.max) return { ok: false, motivo: `En «${lim.nombre}» juegan hasta ${lim.max}: ${s.miembros.length - lim.max === 1 ? "sobra uno" : `sobran ${s.miembros.length - lim.max}`}.` };
  const fuera = humanos(s).filter((m) => !pres.has(m.u));
  if (fuera.length === 1) return { ok: false, motivo: `${fuera[0].nombre} no está en línea ahora.` };
  if (fuera.length) return { ok: false, motivo: `${fuera.map((m) => m.nombre).join(", ")} no están en línea ahora.` };
  const faltan = humanos(s).filter((m) => m.u !== s.anfitrion && !m.listo);
  if (faltan.length) return { ok: false, motivo: `Esperando a que estén a punto: ${faltan.map((m) => m.nombre).join(", ")}.` };
  if (s.juego === "tribus" && s.miembros.length < s.tribus) return { ok: false, motivo: `Para ${s.tribus} tribus hacen falta ${s.tribus} personas: elige menos tribus.` };
  if (def.enElPatio) {
    const lejos = humanos(s).filter((m) => {
      const pos = ubicacionDe(m.pj);
      return !pos || pos.canal === "templo" || !enElPatio(pos.x, pos.z);
    });
    if (lejos.length) return { ok: false, motivo: `Para empezar, el grupo entero tiene que estar en el patio. Faltan: ${lejos.map((m) => m.nombre).join(", ")}.` };
  }
  return { ok: true, motivo: null };
}

/** Con la respuesta a la vista: cuántas personas ya tocaron «Seguir». */
const losQueSiguen = (s: Sala, p: PartidaDePreguntas, u: number) => (p.revelada == null ? {} : { siguen: { yo: !!p.siguen?.has(u), van: p.siguen?.size ?? 0, de: humanos(s).length } });

function partidaVista(s: Sala, u: number, ahora: number, pres: Set<number>): PartidaVista | null {
  const p = s.partida;
  if (!p || s.estado !== "jugando") return null;
  if (p.juego === "mesa") {
    const juego = MESAS[p.id];
    if (!juego) return null;
    const i = p.cuentas.indexOf(u);
    const miAsiento = i >= 0 ? i : null;
    const juegan = quienesJuegan(juego, p.estado);
    const meToca = miAsiento !== null && juegan.includes(miAsiento);
    const turnoMs = relojDe(p), falta = quienFalta(s, p, ahora, pres);
    const finDe = (a: number) => (p.desde.get(a) ?? ahora) + (turnoMs ?? 0);
    const reloj = turnoMs === null ? null : meToca ? finDe(miAsiento!) : juegan.length ? Math.min(...juegan.map(finDe)) : null;
    const mesa: MesaVista = {
      id: p.id,
      vista: juego.vistaPara(p.estado, miAsiento),
      asientos: p.asientos.map((x) => ({ ...x, yo: x.n === miAsiento, ...(p.relevos?.includes(x.n) ? { relevo: true } : {}) })),
      miAsiento,
      juegan,
      jugadas: meToca ? juego.jugadasValidas(p.estado, miAsiento!) : [],
      relojMs: reloj === null ? null : Math.max(0, reloj - ahora),
      turnoMs,
      ...(falta ? { falta } : {}),
      ultima: p.ultima,
      resultado: p.fin,
    };
    return { juego: "mesa", restanteMs: proximoCambio(s, ahora) ?? 0, mesa };
  }
  if (p.juego === "vivo") {
    finDeVivo(s, p, ahora);
    return {
      juego: "vivo",
      id: p.id,
      inicio: p.inicio,
      faltanMs: Math.max(0, p.salida - ahora),
      restanteMs: Math.max(0, p.hasta - ahora),
      duraMs: p.hasta - p.salida,
      cierraMs: p.cierra == null ? null : Math.max(0, p.cierra - ahora),
      van: s.miembros.map((m) => ({ pj: m.pj, nombre: m.nombre, puntos: p.van.get(m.u) ?? 0, entrego: p.listos.has(m.u), yo: m.u === u })),
    };
  }
  const nombre = (x: number) => s.miembros.find((m) => m.u === x)?.nombre ?? "Alguien";
  // el reloj que ve la gente es el del juego: lo que va a tardar un compañero de la computadora no se cuenta aquí
  const restante = cambioDelJuego(s, p, ahora) ?? 0;
  const tabla = (puntos: Map<number, number>, tiempo: Map<number, number>) =>
    ordenar(s.miembros.map((m) => ({ m, puntos: puntos.get(m.u) ?? 0, ms: tiempo.get(m.u) ?? 0, entro: m.entro }))).map((x) => ({
      pj: x.m.pj, nombre: x.m.nombre, puntos: x.puntos, yo: x.m.u === u,
    }));
  switch (p.juego) {
    case "esgrima": {
      const it = p.items[p.ronda - 1];
      const fase = ahora < p.servida ? "preparar" : p.revelada == null ? "pregunta" : "revelar";
      const v = ESGRIMA_BANCO[it.i];
      const mia = p.ultima?.resp.get(u)?.o ?? null;
      return {
        juego: "esgrima",
        ronda: p.ronda,
        rondas: p.items.length,
        fase,
        restanteMs: restante,
        ...losQueSiguen(s, p, u),
        segundos: ESGRIMA.segundos,
        pregunta: fase === "pregunta" ? { modo: it.modo, muestra: it.muestra, opciones: it.opciones, ...(it.enteras && { enteras: it.enteras }) } : null,
        miRespuesta: fase === "pregunta" ? p.resp.get(u)?.o ?? null : null,
        respondieron: fase === "pregunta" ? p.resp.size : 0,
        yaAcerto: fase === "pregunta" && p.primerAcierto != null ? nombre([...p.resp.values()].filter((r) => r.o === it.correcta).sort((a, b) => a.ms - b.ms)[0]?.u ?? 0) : null,
        revelado:
          fase === "revelar" && p.ultima
            ? {
                modo: it.modo,
                muestra: it.muestra,
                correcta: it.correcta,
                verso: { text: v.texto, ref: v.ref },
                primero: p.ultima.primero != null ? nombre(p.ultima.primero) : null,
                aciertos: p.ultima.aciertos.map((a) => ({ nombre: nombre(a.u), ms: a.ms })),
                eligio: [...p.ultima.resp.values()].filter((r) => r.o).sort((a, b) => a.ms - b.ms).map((r) => ({ nombre: nombre(r.u), o: r.o })),
                mia,
                bien: mia === it.correcta,
                puntos: p.ultima.primero === u ? ESGRIMA.primero : mia === it.correcta ? ESGRIMA.acierto : 0,
              }
            : null,
        tabla: tabla(p.puntos, p.tiempo),
      };
    }
    case "tribus": {
      const q = p.preguntas[p.turno - 1];
      const fase = ahora < p.servida ? "preparar" : p.fase;
      const mia = p.tribuDe.get(u) ?? null;
      const x = extraDe(p), nota = fase === "revelar" ? x.notas.at(-1) : undefined, suya = p.cada?.find((c) => c.tribu === p.enTurno);
      return {
        juego: "tribus",
        turno: p.turno,
        turnos: Math.min(TRIBUS.turnos, p.preguntas.length),
        fase,
        restanteMs: restante,
        ...losQueSiguen(s, p, u),
        segundos: TRIBUS.segundos,
        enTurno: p.enTurno,
        miTribu: mia,
        puedoResponder: fase === "pregunta" && mia !== null && !p.resp.has(mia),
        respondioMiTribu: mia === null ? null : p.resp.get(mia)?.o ?? null,
        contestaron: fase === "pregunta" ? [...p.resp.keys()] : [],
        pregunta: fase === "pregunta" ? { texto: q.texto, opciones: abiertasDeTribu(p, mia), quitada: null, todas: q.opciones, vale: mia === p.enTurno ? valeTurno(x.ayuda) : PUNTOS_TRIBUS.robo } : null,
        revelado: fase === "revelar" ? {
          texto: q.texto, correcta: q.correcta, explica: q.explica, ref: q.ref, cada: p.cada ?? [], falloTurno: suya && !suya.bien ? suya.o : null,
          gano: nota && nota.gano !== null ? { tribu: nota.gano, como: nota.robo ? "robo" : "turno", puntos: p.cada?.find((c) => c.tribu === nota.gano)?.puntos ?? 0 } : null,
        } : null,
        ayuda: x.ayuda,
        puedoAyuda: mia != null && puedeUsarAyuda(s, p, mia, ahora),
        tribus: tribusVista(s, p),
      };
    }
    case "quien": {
      const it = p.items[p.ronda - 1];
      const pers = QUIEN_BANCO[it.i];
      const fase = ahora < p.servida ? "preparar" : p.revelada == null ? "pistas" : "revelar";
      const vistas = fase === "pistas" ? pistasAhora(p, ahora) : fase === "revelar" ? QUIEN.pistas : 0;
      const mia = p.ultima?.get(u) ?? null;
      return {
        juego: "quien",
        ronda: p.ronda,
        rondas: p.items.length,
        fase,
        restanteMs: restante,
        ...losQueSiguen(s, p, u),
        pistas: pers.pistas.slice(0, vistas),
        totalPistas: QUIEN.pistas,
        opciones: fase === "preparar" ? [] : it.opciones,
        miRespuesta: fase === "pistas" ? p.resp.get(u)?.o ?? null : null,
        respondieron: fase === "pistas" ? p.resp.size : 0,
        revelado:
          fase === "revelar" && p.ultima
            ? {
                id: pers.id,
                nombre: pers.nombre,
                verso: pers.verso,
                aciertos: [...p.ultima.values()]
                  .filter((r) => r.o === pers.nombre)
                  .sort((a, b) => a.ms - b.ms)
                  .map((r) => ({ nombre: nombre(r.u), pistas: r.pistas, puntos: puntosQuien(r.pistas) })),
                mia: mia?.o ?? null,
                bien: mia?.o === pers.nombre,
                puntos: mia?.o === pers.nombre ? puntosQuien(mia.pistas) : 0,
              }
            : null,
        tabla: tabla(p.puntos, p.tiempo),
      };
    }
    case "carrera": {
      const c = p.corredores.get(u);
      return {
        juego: "carrera",
        fase: ahora < p.salida ? "preparar" : "corriendo",
        restanteMs: restante,
        puntos: p.puntos.map((l, n) => ({ n, nombre: l.nombre, x: l.x, z: l.z, r: CARRERA.radio })),
        miSiguiente: c?.siguiente ?? 0,
        saltoMio: !!c?.salto,
        miTiempo: c?.termino ?? null,
        corredores: s.miembros
          .map((m) => {
            const k = p.corredores.get(m.u);
            return { pj: m.pj, nombre: m.nombre, siguiente: k?.siguiente ?? 0, tiempo: k?.termino ?? null, yo: m.u === u };
          })
          .sort((a, b) => Number(b.tiempo != null) - Number(a.tiempo != null) || (a.tiempo ?? 0) - (b.tiempo ?? 0) || b.siguiente - a.siguiente),
      };
    }
    case "muro":
      return {
        juego: "muro",
        fase: ahora < p.salida ? "preparar" : "obra",
        restanteMs: restante,
        meta: p.meta,
        puestas: p.puestas,
        llevo: p.llevando.has(u),
        cantera: { x: CANTERA[0], z: CANTERA[1], r: MURO.radioCantera },
        tramo: { x: TRAMO_CENTRO[0], z: TRAMO_CENTRO[1], r: MURO.radioTramo, x0: TRAMO.x0, x1: TRAMO.x1, zMuro: TRAMO.z },
        aportes: s.miembros
          .map((m) => ({ pj: m.pj, nombre: m.nombre, n: p.aportes.get(m.u) ?? 0, yo: m.u === u }))
          .sort((a, b) => b.n - a.n),
      };
  }
}

function vistaPara(s: Sala, u: number, ahora: number, pres = conectados(s)): SalaVista {
  const miembros: MiembroVista[] = s.miembros.map((m) => {
    const pos = ubicacionDe(m.pj);
    return {
      pj: m.pj,
      nombre: m.nombre,
      camino: m.camino,
      listo: m.listo || m.u === s.anfitrion,
      anfitrion: m.u === s.anfitrion,
      equipo: s.partida?.juego === "tribus" ? s.partida.tribuDe.get(m.u) ?? null : m.equipo,
      yo: m.u === u,
      conectado: pres.has(m.u),
      enPatio: m.bot ? true : !!pos && pos.canal !== "templo" && enElPatio(pos.x, pos.z),
      bot: m.bot,
      ...(m.figura ? { figura: m.figura } : {}),
      ...(m.voz ? { voz: m.voz } : {}),
    };
  });
  const frases: FraseVista[] = s.frases.slice(-FRASES_SALA_VISTAS).map((f) => ({ n: f.n, de: f.nombre, texto: f.texto, ...(f.ref ? { ref: f.ref } : {}), ...(f.cara ? { cara: true } : {}), pj: s.miembros.find((m) => m.u === f.u)?.pj }));
  const r = s.resultado;
  return {
    codigo: s.codigo,
    juego: s.juego,
    mesa: s.mesa,
    opcionesMesa: s.opcionesMesa,
    tribus: s.tribus,
    estado: s.estado,
    ver: s.ver,
    miembros,
    soyAnfitrion: s.anfitrion === u,
    max: limites(s).max,
    frases,
    puedeEmpezar: puedeEmpezar(s, pres),
    partida: partidaVista(s, u, ahora, pres),
    resultado:
      s.estado === "fin" && r
        ? {
            ...r.vista,
            puestos: r.vista.puestos.map((x) => ({ ...x, yo: r.filas.find((f) => f.pj === x.pj)?.u === u })),
            mesaFinal: r.vista.mesaFinal ? { ...r.vista.mesaFinal, vista: { ...(r.vista.mesaFinal.vista as object), ...r.suyoMesa?.[r.cuentasMesa?.indexOf(u) ?? -1] }, asientos: r.vista.mesaFinal.asientos.map((a, i) => ({ ...a, yo: r.cuentasMesa?.[i] === u })) } : null,
            mio: r.premios.get(u) ?? (r.anotando ? null : r.filas.some((f) => f.u === u && f.participo) ? null : { gozo: 0, topeHoy: false, prenda: null, copa: 0, gozoTotal: null, sinPremio: "No jugaste en esta partida." }),
            anotando: r.anotando,
          }
        : null,
    proximoMs: proximoCambio(s, ahora),
  };
}

// ================================================================ avisar a todos (de a un aviso por cambio, juntos si llegan seguidos)
function enviarATodos(s: Sala) {
  if (salas.get(s.codigo) !== s) return;
  const ahora = Date.now();
  const pres = conectados(s);
  for (const m of s.miembros) if (!m.bot) avisarA(m.u, { t: "sala", v: vistaPara(s, m.u, ahora, pres) });
  programar(s, ahora);
}

function emitir(s: Sala, ya = false) {
  s.ver++;
  guardar(s);
  if (s.emision && !ya) return;
  if (s.emision) clearTimeout(s.emision);
  s.emision = setTimeout(() => {
    s.emision = null;
    cuidando(s, () => enviarATodos(s));
  }, ya ? 0 : 120);
  s.emision.unref?.();
}

/** El temporizador de la sala: en el próximo cambio de fase, la pone al día y avisa. */
function programar(s: Sala, ahora: number) {
  if (s.temporizador) clearTimeout(s.temporizador);
  s.temporizador = null;
  const ms = proximoCambio(s, ahora);
  if (ms == null) return;
  s.temporizador = setTimeout(() => {
    s.temporizador = null;
    if (salas.get(s.codigo) !== s) return;
    // en cada momento esperado cambia lo que se ve (sale la pregunta, otra pista, se cierra la ronda…): se avisa siempre
    cuidando(s, () => {
      avanzar(s, Date.now());
      emitir(s, true);
    });
  }, Math.max(40, ms + 25));
  s.temporizador.unref?.();
}

/** Lo que la sala hace por sí sola. Si falla se cierra ella, no el servidor (puede ser una partida que empezó con la versión anterior y ésta no la entiende). */
function cuidando(s: Sala, fn: () => void) {
  try {
    fn();
  } catch (err) {
    console.error(`[juegos] una sala (${s.mesa ?? s.juego}) falló y se cerró:`, err);
    for (const m of humanos(s)) avisarA(m.u, { t: "sala", v: null, motivo: "La sala se cerró" });
    borrarSala(s);
  }
}

// ================================================================ entrar y salir
function quitarMiembro(s: Sala, u: number, motivo: string | null) {
  const i = s.miembros.findIndex((m) => m.u === u);
  if (i < 0) return;
  const [fuera] = s.miembros.splice(i, 1);
  sinAviso(s, fuera);
  if (salaDe.get(u) === s.codigo) salaDe.delete(u);
  const p = s.partida;
  if (p?.juego === "muro") p.llevando.delete(u);
  // en un juego de mesa, si una persona se va a mitad de partida, la computadora sigue en su asiento
  if (p?.juego === "mesa" && s.estado === "jugando" && !fuera.bot && humanos(s).length) cederAsiento(s, p, u);
  if (s.anfitrion === u && s.miembros.length) s.anfitrion = (humanos(s)[0] ?? s.miembros[0]).u;
  if (motivo && u > 0) avisarA(u, { t: "sala", v: null, motivo });
  // con solo compañeros de la computadora no hay sala
  if (!humanos(s).length) {
    borrarSala(s);
    return;
  }
  s.actividad = Date.now();
  emitir(s);
}

/** Un compañero de la computadora nuevo para la sala (con su número negativo y un nombre que no esté en la sala). */
function nuevoBot(s: Sala, nivel: NivelBot, ahora: number): Miembro {
  s.botN++;
  const id = -s.botN;
  // un nombre que no tenga nadie de la sala (ni persona ni compañero)
  const base = (x: string) => x.replace(/ 🤖$/, "");
  const usados = new Set(s.miembros.map((x) => base(x.nombre)));
  let k = s.codigo.charCodeAt(0) + s.botN;
  while (usados.has(base(nombreDeBot(k))) && k < s.codigo.charCodeAt(0) + s.botN + 12) k++;
  return { u: id, pj: id, t: 0, nombre: nombreDeBot(k), camino: "sacerdocio", listo: true, equipo: null, entro: ahora, visto: ahora, bot: nivel };
}

/** Quien se fue a mitad de una partida de mesa deja su asiento a la computadora, que sigue jugando por él. */
function cederAsiento(s: Sala, p: Extract<Partida, { juego: "mesa" }>, u: number) {
  const a = p.cuentas.indexOf(u);
  if (a < 0) return;
  const ahora = Date.now();
  const antes = p.asientos[a]?.nombre ?? "Alguien";
  const b = nuevoBot(s, "normal", ahora);
  s.miembros.push(b);
  p.cuentas[a] = b.u;
  p.asientos[a] = { ...p.asientos[a], nombre: b.nombre, bot: b.bot };
  // si el estado del juego guarda los asientos (para los nombres del resultado), también se pone al día
  const e = p.estado as { asientos?: AsientoMesa[] } | null;
  if (e && Array.isArray(e.asientos) && e.asientos[a]) e.asientos[a] = { ...e.asientos[a], nombre: b.nombre, bot: b.bot };
  // y si el juego lleva sus propios compañeros, se entera de que en ese asiento juega ahora la computadora
  const juegoMesa = MESAS[p.id];
  if (juegoMesa?.cambiarAsiento) p.estado = juegoMesa.cambiarAsiento(p.estado, a, p.asientos[a]);
  p.desde.delete(a);
  p.botEn.delete(a);
  prepararTurnos(p, ahora);
  s.frases.push({ n: ++s.fraseN, nombre: b.nombre, texto: `${antes} salió de la partida: sigo yo en su asiento.`, u: b.u });
  if (s.frases.length > 30) s.frases.splice(0, s.frases.length - 30);
  programar(s, ahora);
}

function borrarSala(s: Sala) {
  for (const m of s.miembros) sinAviso(s, m);
  olvidar(s);
  enOrden(s, () => olvidaSala(s.codigo)).catch(alFallarLaCopia);
}

/** La sala deja de estar en la memoria de este servidor. */
function olvidar(s: Sala) {
  if (s.temporizador) clearTimeout(s.temporizador);
  if (s.emision) clearTimeout(s.emision);
  s.temporizador = s.emision = null;
  for (const m of s.miembros) if (salaDe.get(m.u) === s.codigo) salaDe.delete(m.u);
  if (salas.get(s.codigo) === s) salas.delete(s.codigo);
}

// ================================================================ la copia en la base: que una publicación no corte la partida
let quejaAt = 0;
function alFallarLaCopia(err: unknown) {
  // sin la base se sigue jugando en memoria, como siempre
  if (Date.now() - quejaAt < 60_000) return;
  quejaAt = Date.now();
  console.error("[juegos] la copia de una sala:", err);
}

/** Todo lo de la sala menos los relojes y el azar, que se hacen otra vez al traerla. */
function copiaDe(s: Sala): string {
  const { temporizador: _t, emision: _e, copia: _c, partida: p, ...lo } = s;
  return empaca({ ...lo, partida: p?.juego === "mesa" ? { ...p, azar: null } : p?.juego === "vivo" ? { ...p, aviso: null } : p });
}

/** Lo que se escribe de una sala va en fila: así nunca queda guardado algo más viejo que lo último, ni vuelve a aparecer una sala cerrada. */
function enOrden<T>(s: Sala, haz: () => Promise<T>): Promise<T> {
  const esto = s.copia.fila.then(haz);
  s.copia.fila = esto.catch(() => {});
  return esto;
}

/** Escribe la sala como está cuando le llega el turno. Devuelve `false` si ya era de otro servidor (y la suelta). */
function escribir(s: Sala): Promise<boolean> {
  const c = s.copia;
  return enOrden(s, async () => {
    if (await guardaSala(s.codigo, humanos(s).map((m) => m.u), copiaDe(s), c.nueva, esperaDe(s))) {
      c.nueva = false;
      return true;
    }
    if ((await salasAjenas([s.codigo])).length) {
      soltar(s);
      return false;
    }
    // su copia se borró (con la cuenta de alguien que estaba en la sala): se hace otra
    c.nueva = c.falta = true;
    return true;
  });
}

/** Guarda la sala después de un cambio, enseguida: de a una copia por vez, y lo que cambie mientras tanto va en la siguiente. */
function guardar(s: Sala) {
  const c = s.copia;
  c.falta = true;
  if (c.va) return;
  c.va = true;
  vigilar();
  void (async () => {
    // (cuando termina lo que la está cambiando ahora)
    await new Promise((r) => setImmediate(r));
    while (c.falta && salas.get(s.codigo) === s) {
      c.falta = false;
      await escribir(s).catch((err) => {
        alFallarLaCopia(err);
        c.falta = true;
        return new Promise((r) => setTimeout(r, 5000).unref());
      });
    }
    c.va = false;
  })();
}

/** Una partida sin tiempo de la que ya se fueron todos sale de la memoria: queda guardada, y vuelve cuando alguien la pida. */
function dormir(s: Sala) {
  const c = s.copia;
  const solos = () => {
    const pres = conectados(s), ahora = Date.now();
    return humanos(s).every((m) => !pres.has(m.u) && ahora - m.visto > AUSENTE_SALA_MS);
  };
  if (!enCalma(s) || c.va || c.falta || s.resultado?.anotando || !solos()) return;
  // (terminada, quien ya vio cómo quedó sale de la sala; a los demás los espera)
  for (const m of humanos(s)) if (!seEsperaA(s, m)) quitarMiembro(s, m.u, null);
  if (c.va || salas.get(s.codigo) !== s) return;
  // (mientras se guarda nadie más escribe; si alguien vuelve en ese momento, la copia que sigue la recupera)
  c.va = c.nueva = true;
  void enOrden(s, () => sueltaSala(s.codigo, copiaDe({ ...s, dormida: true }), esperaDe(s) ?? 0))
    .catch((err) => (alFallarLaCopia(err), (c.falta = true)))
    .then(() => {
      c.va = false;
      if (salas.get(s.codigo) !== s) return;
      if (c.falta || !solos()) guardar(s);
      else olvidar(s);
    });
}

/** La sala ya es de otro servidor (se publicó una versión nueva): aquí se olvida sin avisar, y su gente se conecta con el otro. */
function soltar(s: Sala) {
  if (salas.get(s.codigo) !== s) return;
  olvidar(s);
  mandarAlOtroServidor(humanos(s).map((m) => m.u));
}

/** Mientras haya salas, cada pocos segundos se mira si alguna ya es de otro servidor. */
let ronda: ReturnType<typeof setInterval> | null = null;
function vigilar() {
  if (ronda) return;
  ronda = setInterval(() => {
    for (const s of salas.values()) {
      avisarAusentes(s);
      dormir(s);
    }
    if (!salas.size) {
      clearInterval(ronda!);
      ronda = null;
      return;
    }
    salasAjenas([...salas.values()].filter((s) => !s.copia.nueva).map((s) => s.codigo))
      .then((l) => l.forEach((c) => salas.has(c) && soltar(salas.get(c)!)))
      .catch(alFallarLaCopia);
  }, 3000);
  ronda.unref?.();
}

const trayendo = new Set<Promise<void>>();
/**
 * Si su sala (o la de ese código) estaba en otro servidor, la trae, y desde ahora se juega aquí. Si la base falla, falla la
 * petición: el teléfono vuelve a preguntar, en vez de creer que la sala se cerró.
 */
async function traer(por: { cuenta: number } | { codigo: string }): Promise<void> {
  const esta = () => ("cuenta" in por ? salaDe.has(por.cuenta) : salas.has(por.codigo));
  if (esta()) return;
  const mia = traeSala(por).then((x) => {
    if (!x) return;
    // (si vuelve a este servidor, lo que recordaba de ella ya es viejo)
    const vieja = salas.get(x.codigo);
    if (vieja) olvidar(vieja);
    revivir(x.codigo, x.datos);
  });
  trayendo.add(mia);
  try {
    await mia;
  } finally {
    trayendo.delete(mia);
  }
  // otro de la sala la pidió a la vez y ya viene con él
  if (!esta() && trayendo.size) await Promise.allSettled([...trayendo]);
}

function revivir(codigo: string, datos: string) {
  const ahora = Date.now();
  try {
    const s = desempaca<Sala>(datos);
    s.temporizador = s.emision = null;
    s.copia = copiaNueva(false);
    if (s.partida?.juego === "tribus") tribusAlDia(s.partida, ahora);
    // (si todos se habían ido, nadie más viene en camino)
    s.traida = s.dormida ? undefined : ahora;
    delete s.dormida;
    // más nueva que cualquiera que los teléfonos hayan visto
    s.ver += 1000;
    const p = s.partida;
    if (p?.juego === "mesa") {
      p.azar = azarConSemilla(Math.floor(Math.random() * 2 ** 31));
      // a quien le tocaba, su reloj le empieza otra vez: el cambio de servidor no le quita tiempo (sin reloj, sigue siendo desde cuándo le toca)
      if (relojDe(p) !== null) for (const [a, d] of p.desde) if (!p.asientos[a]?.bot) p.desde.set(a, Math.max(ahora, d));
    }
    if (s.resultado) s.resultado.anotando = false;
    if (!enCalma(s)) for (const m of s.miembros) m.visto = ahora;
    // si esta versión no la entiende, mejor abrir otra que una sala rota
    for (const m of humanos(s)) vistaPara(s, m.u, ahora);
    salas.set(codigo, s);
    for (const m of humanos(s)) if (!salaDe.has(m.u)) salaDe.set(m.u, codigo);
    vigilar();
    for (const m of humanos(s)) if (salaDe.get(m.u) !== codigo) quitarMiembro(s, m.u, null);
    if (salas.get(codigo) === s) programar(s, ahora);
  } catch (err) {
    console.error("[juegos] no se pudo seguir una sala de la versión anterior:", err);
    void olvidaSala(codigo).catch(alFallarLaCopia);
  }
}

/** Cierra las salas quietas o vacías (se llama con cada petición: no hay nada corriendo de fondo). */
function barrer(ahora: number) {
  for (const s of [...salas.values()]) {
    if (!humanos(s).length || ahora - s.actividad > (enCalma(s) ? SALA_SIN_TIEMPO_MS : SALA_QUIETA_MS)) {
      for (const m of humanos(s)) avisarA(m.u, { t: "sala", v: null, motivo: "La sala se cerró porque nadie jugaba." });
      borrarSala(s);
    }
  }
}

async function hayBloqueo(u: number, otros: number[]): Promise<boolean> {
  if (!otros.length) return false;
  const { rows } = await pool.query(
    `SELECT 1 FROM user_blocks WHERE (blocker_id = $1 AND blocked_id = ANY($2::int[])) OR (blocked_id = $1 AND blocker_id = ANY($2::int[])) LIMIT 1`,
    [u, otros],
  );
  return rows.length > 0;
}

/** Si la persona recibe invitaciones (el interruptor de llamadas, retos e invitaciones; sin fila, sí). */
async function aceptaInvitaciones(cuenta: number): Promise<boolean> {
  const { rows } = await pool.query(
    `SELECT COALESCE(s.llamadas, true) AS si FROM (SELECT MIN(id) AS t FROM game_characters WHERE user_id = $1 AND game = $2) x
       LEFT JOIN game_sabio s ON s.character_id = x.t`,
    [cuenta, JERUSALEN_JUEGO],
  );
  return rows[0]?.si !== false;
}

// ================================================================ las rutas
type Persona = { ch: PersonajeFila; titular: number };

/** Se acabaron los datos del mes (voz.ts): en esta sala ya solo vale el camino directo. */
const soloDirecto = (s: Sala) => s.miembros.forEach((o) => o.voz?.r && (o.voz = sinRelevo(o.voz)));
/** La voz de quien no logró el camino directo (voz.ts): pasa a los de su sala sin guardarse. */
function alHablar(u: number, b: Uint8Array) {
  const s = salas.get(salaDe.get(u) ?? ""), r = s && reparte(s.miembros, u, b);
  if (!s || !r) return;
  if (!quedaVoz()) return soloDirecto(s), emitir(s, true);
  for (const o of r.a) if (mandarVoz(o, r.sale)) gastaVoz(r.sale.length);
}

export function registerJuegosGrupoRoutes(app: Express) {
  registerMesaVitrinaRoutes(app);
  registerJuegoAvanceRoutes(app);
  observarPosiciones(alMoverse);
  observarPuntos(alSumar);
  observarApunta(alApuntar);
  observarVoz(alHablar);
  // si alguien bloquea a otro de su sala, el bloqueado sale (sin decirle por qué)
  observarBloqueos(async (a, b, bloqueado) => {
    if (!bloqueado) return;
    // (su partida sin tiempo puede estar guardada)
    await traer({ cuenta: a }).catch(alFallarLaCopia);
    const ca = salaDe.get(a);
    if (!ca || ca !== salaDe.get(b)) return;
    const s = salas.get(ca);
    if (s) quitarMiembro(s, b, "Saliste de la sala.");
  });

  async function persona(req: Request, res: Response): Promise<Persona | null> {
    if (!req.isAuthenticated()) {
      res.sendStatus(401);
      return null;
    }
    if (!req.user!.isActive) {
      res.status(403).json({ message: "Tu cuenta está en revisión: podrás jugar en línea cuando la Administración la apruebe." });
      return null;
    }
    const ch = await personajeDe(req.user!.id);
    if (!ch) {
      res.status(404).json({ message: "Primero crea tu personaje." });
      return null;
    }
    return { ch, titular: ch.casa };
  }
  /** Para preguntar por la sala: basta la sesión de una cuenta aprobada (sin buscar el personaje). */
  function cuentaActiva(req: Request, res: Response): number | null {
    if (!req.isAuthenticated()) {
      res.sendStatus(401);
      return null;
    }
    if (!req.user!.isActive) {
      res.status(403).json({ message: "Tu cuenta está en revisión: podrás jugar en línea cuando la Administración la apruebe." });
      return null;
    }
    return req.user!.id;
  }
  const responder = (res: Response, fn: () => Promise<unknown>) =>
    fn().catch((err) => {
      console.error("[juegos]", err);
      if (!res.headersSent) res.sendStatus(500);
    });
  /** Mi sala, puesta al día (y marca que la vi). */
  function miSala(u: number, ahora: number): Sala | null {
    barrer(ahora);
    const c = salaDe.get(u);
    const s = c ? salas.get(c) : undefined;
    if (!s) {
      if (c) salaDe.delete(u);
      return null;
    }
    const m = s.miembros.find((x) => x.u === u);
    if (!m) {
      salaDe.delete(u);
      return null;
    }
    m.visto = ahora;
    sinAviso(s, m);
    vuelve(s, u);
    cuidando(s, () => void (avanzar(s, ahora) && emitir(s)));
    if (!salas.has(s.codigo) || !s.miembros.some((x) => x.u === u)) return null;
    return s;
  }
  const vista = (s: Sala | null, u: number) => (s ? vistaPara(s, u, Date.now()) : null);
  const enLaCiudad = (u: number) => presenciaDe([u]).has(u) || juegaAfuera(u);
  /** Este servidor no tiene su conexión en vivo (se cortó, o sigue con el servidor de antes): con `conecta`, el teléfono la abre otra vez y lo vuelve a pedir solo. */
  const SIN_RED = { message: "Se cortó tu conexión con los juegos. Inténtalo otra vez en unos segundos.", conecta: true };
  /** La carrera y el muro se juegan caminando por la ciudad: desde afuera no se puede. */
  const seCamina = (juego: string | null | undefined) => juego === "carrera" || juego === "muro";
  const miembroNuevo = (pr: Persona, ahora: number): Miembro => ({
    u: pr.ch.user_id, pj: pr.ch.id, t: pr.titular, nombre: nombreDe(pr.ch), camino: pr.ch.camino, listo: false, equipo: null, entro: ahora, visto: ahora, bot: null,
  });

  // ------------------------------------------------------------ el patio: mi sala, las salas de mis amigos y lo mío
  app.get("/api/jerusalen/juegos", (req, res) =>
    responder(res, async () => {
      const pr = await persona(req, res);
      if (!pr) return;
      await traer({ cuenta: pr.ch.user_id });
      const ahora = Date.now();
      const s = miSala(pr.ch.user_id, ahora);
      const r = await relacionesDe(pr.titular, pr.ch.user_id);
      const salasAbiertas: SalaAbierta[] = [];
      for (const x of salas.values()) {
        if (x === s || x.estado === "jugando" || (x.miembros.length >= limites(x).max && !x.miembros.some((m) => m.bot))) continue;
        if (x.miembros.some((m) => r.bloqueados.has(m.u)) || x.sacados.has(pr.ch.user_id)) continue;
        const conocidos = x.miembros.filter((m) => r.amigos.has(m.u) || r.vecinos.has(m.u)).map((m) => m.nombre);
        if (!conocidos.length) continue;
        salasAbiertas.push({ codigo: x.codigo, juego: x.juego, mesa: x.mesa, anfitrion: x.miembros.find((m) => m.u === x.anfitrion)?.nombre ?? "", jugadores: x.miembros.length, max: limites(x).max, conocidos });
        if (salasAbiertas.length >= 8) break;
      }
      const [{ rows: g }, { rows: j }] = await Promise.all([
        pool.query(`SELECT dia, gozo_hoy, premios FROM game_juegos_grupo WHERE titular = $1`, [pr.titular]),
        pool.query(`SELECT juego, count(*)::int AS jugadas, count(*) FILTER (WHERE gano)::int AS ganadas FROM game_juegos_jugadores WHERE titular = $1 GROUP BY juego`, [pr.titular]),
      ]);
      const porJuego = Object.fromEntries(ORDEN_JUEGOS.map((id) => [id, { jugadas: 0, ganadas: 0 }])) as PatioEstado["porJuego"];
      for (const x of j) {
        const id: unknown = x.juego;
        if (esJuego(id)) porJuego[id] = { jugadas: Number(x.jugadas), ganadas: Number(x.ganadas) };
      }
      const out: PatioEstado = {
        sala: vista(s, pr.ch.user_id),
        salas: salasAbiertas,
        hoy: { gozo: g[0]?.dia === diaClave() ? Number(g[0].gozo_hoy || 0) : 0, tope: GOZO_JUEGOS_DIA },
        partidas: Object.values(porJuego).reduce((a, b) => a + b.jugadas, 0),
        ganadas: Object.values(porJuego).reduce((a, b) => a + b.ganadas, 0),
        porJuego,
        prendas: Array.isArray(g[0]?.premios) ? (g[0].premios as string[]) : [],
      };
      res.setHeader("Cache-Control", "no-store");
      res.json({ ...out, enRed: enLaCiudad(pr.ch.user_id) });
    }),
  );

  // Mi sala (lo pregunta el teléfono de vez en cuando, por si se perdió un aviso de la red).
  app.get("/api/jerusalen/juegos/sala", (req, res) =>
    responder(res, async () => {
      const u = cuentaActiva(req, res);
      if (u === null) return;
      await traer({ cuenta: u });
      const s = miSala(u, Date.now());
      res.setHeader("Cache-Control", "no-store");
      res.json({ sala: vista(s, u), enRed: enLaCiudad(u) });
    }),
  );

  // Crear una sala con un juego (quien la crea es el anfitrión). Con `deja`, sale antes de la que tenía (si la nueva se puede abrir).
  app.post("/api/jerusalen/juegos/sala", (req, res) =>
    responder(res, async () => {
      const pr = await persona(req, res);
      if (!pr) return;
      const u = pr.ch.user_id;
      await traer({ cuenta: u });
      const ahora = Date.now();
      const juego = esJuego(req.body?.juego) ? req.body.juego : "esgrima";
      if (juego === "vivo" && !esVivo(req.body?.mesa)) return res.status(400).json({ message: "Ese juego no existe." });
      const mesa = juego === "mesa" ? (esMesa(req.body?.mesa) ? req.body.mesa : ORDEN_MESAS[0]) : juego === "vivo" ? req.body.mesa : null;
      const ya = miSala(u, ahora);
      if (ya && req.body?.deja !== true) return res.status(409).json({ message: "Ya estás en una sala: sal de ella para crear otra.", sala: vista(ya, u) });
      if (!enLaCiudad(u)) return res.status(409).json(SIN_RED);
      if (salas.size >= MAX_SALAS) return res.status(503).json({ message: "El patio está lleno ahora. Prueba en un rato." });
      const mias = (creadasDe.get(u) ?? []).filter((t) => ahora - t < 60 * 60_000);
      if (mias.length >= 12) return res.status(429).json({ message: "Creaste muchas salas seguidas. Espera un rato." });
      creadasDe.set(u, [...mias, ahora]);
      if (creadasDe.size > 5000) creadasDe.clear();
      if (ya) quitarMiembro(ya, u, null);
      const s: Sala = {
        codigo: nuevoCodigo(),
        juego,
        mesa,
        opcionesMesa: {},
        botN: 0,
        practica: false,
        tribus: 2,
        estado: "espera",
        anfitrion: u,
        miembros: [miembroNuevo(pr, ahora)],
        creada: ahora,
        actividad: ahora,
        ver: 1,
        frases: [],
        fraseN: 0,
        partida: null,
        resultado: null,
        sacados: new Set(),
        temporizador: null,
        emision: null,
        copia: copiaNueva(true),
      };
      salas.set(s.codigo, s);
      salaDe.set(u, s.codigo);
      guardar(s);
      res.json({ sala: vista(s, u), enRed: true });
    }),
  );

  // Unirse con el código (o desde la lista de salas de los amigos, o desde una invitación). Con `deja`, sale antes de la que tenía (si en esta cabe).
  app.post("/api/jerusalen/juegos/sala/unirme", (req, res) =>
    responder(res, async () => {
      const pr = await persona(req, res);
      if (!pr) return;
      const u = pr.ch.user_id;
      const codigo = limpiarCodigo(req.body?.codigo);
      if (!codigo) return res.status(400).json({ message: "El código tiene 6 letras." });
      await traer({ cuenta: u });
      await traer({ codigo });
      const ahora = Date.now();
      const ya = miSala(u, ahora);
      if (ya?.codigo === codigo) return res.json({ sala: vista(ya, u) });
      const deja = req.body?.deja === true;
      if (ya && !deja) return res.status(409).json({ message: "Ya estás en otra sala: sal de ella primero.", sala: vista(ya, u) });
      // con un bloqueo, o si el anfitrión lo sacó, como si la sala no existiera (no se dice por qué)
      const noEsta = { message: "No encontramos esa sala. Revisa el código." };
      const s = salas.get(codigo);
      if (!s || s.sacados.has(u)) return res.status(404).json(noEsta);
      if (await hayBloqueo(u, humanos(s).map((m) => m.u))) return res.status(404).json(noEsta);
      if (s.estado === "jugando") return res.status(409).json({ message: "En esa sala ya empezó una partida. Espera a que termine e inténtalo otra vez." });
      // en una mesa llena, la persona que llega toma el asiento de un compañero de la computadora
      const cupo = limites(s).max;
      if (s.miembros.length >= cupo && !s.miembros.some((m) => m.bot))
        return res.status(409).json({ message: `Esa sala ya está llena (${cupo} ${s.juego === "mesa" ? "asientos" : "personas"}).` });
      if (!enLaCiudad(u)) return res.status(409).json(SIN_RED);
      if (seCamina(s.juego) && !presenciaDe([u]).has(u))
        return res.status(409).json({ message: "Ese juego se juega caminando por la ciudad: entra a Jerusalén en línea." });
      // se volvió a mirar después de esperar a la base: puede haber cambiado
      const otra = salas.get(salaDe.get(u) ?? "");
      if (salas.get(codigo) !== s || s.miembros.some((m) => m.u === u) || (otra && !deja)) return res.status(409).json({ message: "Intenta otra vez." });
      // (pudo empezar mientras se esperaba a la base)
      if ((s.estado as EstadoSala) === "jugando") return res.status(409).json({ message: "En esa sala ya empezó una partida. Espera a que termine e inténtalo otra vez." });
      if (s.miembros.length >= limites(s).max) {
        const cede = s.miembros.filter((m) => m.bot).sort((a, b) => a.u - b.u)[0];
        if (!cede) return res.status(409).json({ message: "Esa sala ya está llena." });
        quitarMiembro(s, cede.u, null);
      }
      if (otra) quitarMiembro(otra, u, null);
      s.miembros.push(miembroNuevo(pr, ahora));
      salaDe.set(u, s.codigo);
      s.actividad = ahora;
      emitir(s);
      res.json({ sala: vista(s, u) });
    }),
  );

  // Las acciones de la sala: todas devuelven la sala puesta al día (o el motivo).
  type Accion = (s: Sala, m: Miembro, body: Record<string, unknown>, ahora: number) => Promise<{ error: number; message: string } | void> | { error: number; message: string } | void;
  function accion(ruta: string, fn: Accion, conPersonaje = false) {
    app.post(`/api/jerusalen/juegos/sala/${ruta}`, (req, res) =>
      responder(res, async () => {
        let u: number | null;
        if (conPersonaje) {
          const pr = await persona(req, res);
          u = pr ? pr.ch.user_id : null;
        } else u = cuentaActiva(req, res);
        if (u === null) return;
        await traer({ cuenta: u });
        const ahora = Date.now();
        const s = miSala(u, ahora);
        if (!s) return res.status(404).json({ message: "Ya no estás en una sala.", sala: null });
        const m = s.miembros.find((x) => x.u === u)!;
        const out = await fn(s, m, (req.body ?? {}) as Record<string, unknown>, ahora);
        if (out) return res.status(out.error).json({ message: out.message, sala: vista(salas.get(s.codigo) ?? null, u) });
        s.actividad = ahora;
        const sigue = salas.get(s.codigo) === s && s.miembros.some((x) => x.u === u);
        res.json({ sala: sigue ? vista(s, u) : null, enRed: enLaCiudad(u) });
      }),
    );
  }

  accion("salir", (s, m) => {
    quitarMiembro(s, m.u, null);
  });

  // La figura con la que camina en los tableros (shared/mesa/figuras.ts): la ven todos.
  accion("figura", (s, m, body) => {
    if (!esFigura(body.figura)) return { error: 400, message: "Esa figura no existe." };
    if (m.figura === body.figura) return;
    m.figura = body.figura;
    emitir(s);
  });

  accion("listo", (s, m, body) => {
    if (s.estado !== "espera") return { error: 409, message: "La partida ya empezó." };
    m.listo = body.listo !== false;
    emitir(s);
  });

  // El anfitrión elige el juego (y cuántas tribus).
  accion("juego", (s, m, body) => {
    if (s.anfitrion !== m.u) return { error: 403, message: "Solo quien creó la sala elige el juego." };
    if (s.estado === "jugando") return { error: 409, message: "Espera a que termine la partida." };
    if (body.juego !== undefined) {
      if (!esJuego(body.juego)) return { error: 400, message: "Ese juego no existe." };
      if (body.juego === "vivo" && !esVivo(body.mesa)) return { error: 400, message: "Ese juego no existe." };
      if (body.juego !== s.juego) {
        for (const x of s.miembros) x.listo = !!x.bot;
        s.mesa = null;
        s.opcionesMesa = {};
      }
      s.juego = body.juego;
      if (s.juego === "mesa" && !s.mesa) s.mesa = ORDEN_MESAS[0];
      // todos a la vez se juega solo entre personas
      if (s.juego === "vivo") for (const x of s.miembros.filter((b) => b.bot)) quitarMiembro(s, x.u, null);
    }
    if (body.mesa !== undefined && (s.juego === "mesa" || s.juego === "vivo")) {
      if (s.juego === "vivo" ? !esVivo(body.mesa) : !esMesa(body.mesa)) return { error: 400, message: "Ese juego no existe." };
      if (body.mesa !== s.mesa) {
        for (const x of s.miembros) x.listo = !!x.bot;
        // (si escogió jugar sin tiempo, también en el que sigue)
        s.opcionesMesa = s.juego === "mesa" && s.opcionesMesa.reloj === SIN_TIEMPO ? { reloj: SIN_TIEMPO } : {};
      }
      s.mesa = body.mesa as string;
    }
    // lo que se elige de ese juego (solo lo que existe)
    if (body.opciones !== undefined && s.juego === "mesa" && s.mesa && MESAS[s.mesa]) s.opcionesMesa = opcionesElegidas({ opciones: opcionesDeSala(MESAS[s.mesa]) }, body.opciones);
    if (body.opciones !== undefined && s.juego === "vivo" && s.mesa) s.opcionesMesa = opcionesVivo(s.mesa, body.opciones);
    if (body.tribus !== undefined) {
      const n = Math.floor(Number(body.tribus));
      if (!Number.isFinite(n) || n < TRIBUS.minEquipos || n > TRIBUS.maxEquipos) return { error: 400, message: `Pueden ser de ${TRIBUS.minEquipos} a ${TRIBUS.maxEquipos} tribus.` };
      s.tribus = n;
      for (const x of s.miembros) if (x.equipo != null && x.equipo >= n) x.equipo = null;
    }
    if (s.estado === "fin") {
      s.estado = "espera";
      s.resultado = null;
    }
    emitir(s);
  });

  // Elegir mi tribu (antes de empezar).
  accion("tribu", (s, m, body) => {
    if (s.estado === "jugando") return { error: 409, message: "La partida ya empezó." };
    const t = body.tribu === null ? null : Math.floor(Number(body.tribu));
    if (t !== null && (!Number.isFinite(t) || t < 0 || t >= s.tribus)) return { error: 400, message: "Esa tribu no está en esta partida." };
    m.equipo = t;
    emitir(s);
  });

  // El anfitrión saca a alguien de la sala (no puede volver a esta sala).
  accion("sacar", (s, m, body) => {
    if (s.anfitrion !== m.u) return { error: 403, message: "Solo quien creó la sala puede sacar a alguien." };
    const pj = Number(body.pj);
    const otro = s.miembros.find((x) => x.pj === pj);
    if (!otro) return { error: 404, message: "Esa persona ya no está en la sala." };
    if (otro.u === m.u) return { error: 400, message: "Para irte, usa «Salir»." };
    s.sacados.add(otro.u);
    quitarMiembro(s, otro.u, "Quien creó la sala te sacó de ella.");
  });

  // El anfitrión agrega un compañero de la computadora (con su nivel) o lo quita.
  accion("bot", (s, m, body, ahora) => {
    if (s.anfitrion !== m.u) return { error: 403, message: "Solo quien creó la sala agrega o quita compañeros de la computadora." };
    if (s.estado === "jugando") return { error: 409, message: "Espera a que termine la partida." };
    if (body.quitar !== undefined) {
      const pj = Number(body.quitar);
      const b = s.miembros.find((x) => x.bot && x.pj === pj);
      if (!b) return { error: 404, message: "Ese compañero ya no está en la sala." };
      quitarMiembro(s, b.u, null);
      return;
    }
    if (s.juego === "vivo") return { error: 409, message: "Este juego es solo entre personas." };
    const nivel: NivelBot = esNivelBot(body.nivel) ? body.nivel : "normal";
    const lim = limites(s);
    if (s.miembros.length >= lim.max) return { error: 409, message: `En «${lim.nombre}» juegan hasta ${lim.max}: ya están todos los asientos.` };
    s.miembros.push(nuevoBot(s, nivel, ahora));
    if (s.estado === "fin") {
      s.estado = "espera";
      s.resultado = null;
    }
    emitir(s);
  });

  // Una jugada en un juego de mesa (la valida el módulo del juego).
  accion("jugar", (s, m, body, ahora) => {
    const p0 = s.partida;
    if (s.estado !== "jugando" || !p0 || p0.juego !== "mesa") return { error: 409, message: "No hay una partida de mesa en juego." };
    if (avanzar(s, ahora)) emitir(s, true);
    const p = s.partida;
    if (p !== p0 || s.estado !== "jugando" || p.juego !== "mesa") return { error: 409, message: "La partida ya terminó." };
    const juego = MESAS[p.id];
    const a = p.cuentas.indexOf(m.u);
    if (a < 0) return { error: 403, message: "En esta partida estás mirando: no tienes asiento." };
    // en los juegos con reloj propio, el turno lo lleva el juego (y dice por qué no vale una jugada)
    if (!juego.relojPropio && !quienesJuegan(juego, p.estado).includes(a)) return { error: 409, message: "Todavía no es tu turno." };
    const j = body.jugada;
    if (j === undefined || JSON.stringify(j).length > 4000) return { error: 400, message: "Esa jugada no vale." };
    const motivo = juego.porQueNo ? juego.porQueNo(p.estado, a, j, ahora) : jugadaValida(juego, p.estado, a, j) ? null : "Esa jugada no vale.";
    if (motivo) return { error: 400, message: motivo };
    aplicarMesa(p, a, j, ahora);
    const fin = juego.terminado(p.estado);
    if (fin) {
      p.fin = fin;
      terminar(s, ahora);
    }
    emitir(s, true);
  });

  // Sin tiempo, y a quien le toca se fue hace rato: la computadora juega por esa persona hasta que vuelva (lo pide quien espera).
  accion("relevo", (s, m, body, ahora) => {
    const p = s.partida;
    if (s.estado !== "jugando" || p?.juego !== "mesa") return { error: 409, message: "No hay una partida de mesa en juego." };
    const f = quienFalta(s, p, ahora, conectados(s));
    if (!f?.relevo || f.pj !== Number(body.pj) || !p.cuentas.includes(m.u)) return { error: 409, message: "Esa persona ya volvió." };
    const a = p.cuentas.indexOf(s.miembros.find((x) => x.pj === f.pj)!.u);
    p.relevos = [...(p.relevos ?? []), a];
    p.botEn.set(a, ahora + 1200);
    emitir(s, true);
  });

  // «Todos a la vez»: lo que hizo cada uno en su teléfono, al terminar o al acabarse el tiempo. El servidor lo repite y cuenta los puntos él mismo.
  accion("entrega", (s, m, body, ahora) => {
    const p = s.partida;
    if (s.estado !== "jugando" || p?.juego !== "vivo" || ahora < p.salida) return { error: 409, message: "Esa partida ya se cerró." };
    if (body.otro === true) {
      // otro intento: vale el mejor
      if (VIVOS[p.id].clase !== "accion" || ahora > p.hasta - 5000) return { error: 409, message: "Ya casi no queda tiempo." };
      if (p.listos.delete(m.u)) emitir(s, true);
      return;
    }
    if (p.listos.has(m.u)) return;
    const r = repiteVivo(p.id, p.inicio, body.partida, ahora - p.salida), antes = p.entregas.get(m.u);
    if (!r) {
      console.warn(`[juegos] no se pudo repetir una carrera de «${p.id}»`);
      return { error: 400, message: "Esa partida no se pudo comprobar." };
    }
    if (!antes || r.puntos > antes.puntos || (r.puntos === antes.puntos && r.ms < antes.ms)) p.entregas.set(m.u, r);
    // (`sigue`: salió un momento de la página y puede volver; lo que llevaba ya quedó)
    if (body.sigue !== true) p.listos.add(m.u);
    p.van.set(m.u, p.entregas.get(m.u)!.puntos);
    if (r.puntos > 0 || r.fin !== null) p.participo.add(m.u);
    avanzar(s, ahora);
    emitir(s, true);
  });

  // Una frase fija o un versículo (no hay texto libre en la sala).
  accion("frase", (s, m, body, ahora) => {
    const id = typeof body.id === "string" ? body.id : "";
    const f = fraseDeSala(id);
    if (!f) return { error: 400, message: "Esa frase no existe." };
    const mias = (frasesDe.get(m.u) ?? []).filter((t) => ahora - t < 60_000);
    if (mias.length && ahora - mias[mias.length - 1] < FRASE_SALA_CADA_MS) return { error: 429, message: "Espera un momento entre frase y frase." };
    if (mias.length >= FRASES_SALA_POR_MINUTO) return { error: 429, message: "Muchas frases seguidas. Espera un minuto." };
    frasesDe.set(m.u, [...mias, ahora]);
    if (frasesDe.size > 5000) frasesDe.clear();
    s.frases.push({ n: ++s.fraseN, nombre: m.nombre, texto: f.texto, ref: f.ref, u: m.u, cara: f.cara });
    if (s.frases.length > 40) s.frases.splice(0, s.frases.length - 40);
    emitir(s);
  });

  // La voz entre quienes están en la sala (shared/voz.ts y voz.ts): se dice quién entró, y se lleva el recado con que dos teléfonos se encuentran.
  accion("voz", (s, m, body, ahora) => {
    if (body.senal !== undefined) {
      const x = leeSenal(body.senal);
      const otro = x && m.voz?.id === x.de ? s.miembros.find((o) => o !== m && o.voz?.id === x.para) : null;
      if (!x || !otro) return { error: 409, message: "Esa persona ya no está en la voz." };
      const mias = (senalesDe.get(m.u) ?? []).filter((t) => ahora - t < 60_000);
      if (mias.length >= SENALES_POR_MINUTO) return { error: 429, message: "Muchos intentos seguidos. Espera un minuto." };
      if (senalesDe.size > 5000) senalesDe.clear();
      senalesDe.set(m.u, [...mias, ahora]);
      avisarA(otro.u, { t: "sala-voz", s: x });
      return;
    }
    const v = leeVoz(body);
    if (v && process.env.VOZ_EN_JUEGOS === "no") return { error: 403, message: "La voz está apagada por ahora. Usa las frases rápidas." };
    if (v && !m.voz && s.miembros.filter((o) => o.voz).length >= VOZ_MAX) return { error: 409, message: `En la voz caben ${VOZ_MAX} personas.` };
    if (!v && !m.voz) return;
    m.voz = v;
    if (v && !quedaVoz(ahora)) soloDirecto(s);
    emitir(s, true);
  });

  // Empezar la partida (el anfitrión, cuando todos están a punto).
  accion("empezar", (s, m, body, ahora) => {
    if (s.anfitrion !== m.u) return { error: 403, message: "Solo quien creó la sala puede empezar." };
    if (s.estado === "jugando") return { error: 409, message: "La partida ya empezó." };
    if (s.estado === "fin") {
      s.estado = "espera";
      s.resultado = null;
    }
    const ok = puedeEmpezar(s, conectados(s));
    if (!ok.ok) return { error: 409, message: ok.motivo ?? "Todavía no se puede empezar." };
    const rapido = !enProduccion() && body.rapido === true;
    const p = (s.partida = empezarPartida(s, ahora, rapido));
    s.calma = p.juego === "mesa" && relojDe(p) === null;
    s.practica = s.miembros.some((m) => m.bot);
    s.estado = "jugando";
    s.resultado = null;
    emitir(s, true);
  });

  // Responder (esgrima, tribus y ¿quién soy?): una vez por ronda, en el orden que se mostró.
  accion("responder", (s, m, body, ahora) => {
    const p = s.partida;
    if (s.estado !== "jugando" || !p) return { error: 409, message: "No hay una partida en juego." };
    const opcion = typeof body.opcion === "string" ? normal(body.opcion) : "";
    // por si la ronda se cerró justo ahora (se acabó el tiempo): primero se pone al día
    if (avanzar(s, ahora)) emitir(s, true);
    if (s.partida !== p || s.estado !== "jugando") return { error: 409, message: "Esa ronda ya se cerró." };
    switch (p.juego) {
      case "esgrima": {
        if (ahora < p.servida) return { error: 409, message: "La ronda todavía no empieza." };
        if (p.revelada != null) return { error: 409, message: "Esa ronda ya se cerró." };
        if (p.resp.has(m.u)) return { error: 409, message: "Ya respondiste en esta ronda." };
        const it = p.items[p.ronda - 1];
        if (!it.opciones.includes(opcion)) return { error: 400, message: "Esa respuesta no está entre las opciones." };
        p.resp.set(m.u, { u: m.u, o: opcion, ms: Math.min(ESGRIMA.segundos * 1000, ahora - p.servida) });
        p.participo.add(m.u);
        if (opcion === it.correcta && p.primerAcierto == null) p.primerAcierto = ahora;
        break;
      }
      case "tribus": {
        if (ahora < p.servida) return { error: 409, message: "La pregunta todavía no sale." };
        const t = p.tribuDe.get(m.u);
        if (t == null) return { error: 409, message: "No estás en ninguna tribu de esta partida." };
        if (p.fase !== "pregunta") return { error: 409, message: "Esa pregunta ya se cerró." };
        if (p.resp.has(t)) return { error: 409, message: "Tu tribu ya respondió." };
        if (!abiertasDeTribu(p, t).includes(opcion)) return { error: 400, message: "Esa respuesta no está entre las opciones." };
        p.resp.set(t, { u: m.u, o: opcion, ms: ahora - p.servida });
        p.participo.add(m.u);
        break;
      }
      case "quien": {
        if (ahora < p.servida) return { error: 409, message: "La ronda todavía no empieza." };
        if (p.revelada != null) return { error: 409, message: "Esa ronda ya se cerró." };
        if (p.resp.has(m.u)) return { error: 409, message: "Ya respondiste en esta ronda." };
        const it = p.items[p.ronda - 1];
        if (!it.opciones.includes(opcion)) return { error: 400, message: "Esa respuesta no está entre las opciones." };
        p.resp.set(m.u, { u: m.u, o: opcion, ms: ahora - p.servida, pistas: pistasAhora(p, ahora) });
        p.participo.add(m.u);
        break;
      }
      default:
        return { error: 409, message: "En este juego no se responde: se juega caminando por la ciudad." };
    }
    if (avanzar(s, ahora)) emitir(s, true);
    else emitir(s);
  });

  // Ya leí la respuesta: cuando la tocan todas las personas, sale la que sigue sin esperar el reloj.
  accion("seguir", (s, m, _body, ahora) => {
    if (avanzar(s, ahora)) emitir(s, true);
    const p = s.partida;
    if (s.estado !== "jugando" || (p?.juego !== "esgrima" && p?.juego !== "tribus" && p?.juego !== "quien")) return { error: 409, message: "No hay una partida en juego." };
    if (p.revelada == null) return;
    (p.siguen ??= new Set()).add(m.u);
    emitir(s, avanzar(s, ahora));
  });

  // La ayuda de mi tribu («Las doce tribus»), en su turno y antes de contestar. La usa cualquiera de la tribu.
  accion("ayuda", (s, m, _body, ahora) => {
    if (avanzar(s, ahora)) emitir(s, true);
    const p = s.partida;
    if (s.estado !== "jugando" || p?.juego !== "tribus") return { error: 409, message: "No hay una partida en juego." };
    const t = p.tribuDe.get(m.u);
    if (t == null || !puedeUsarAyuda(s, p, t, ahora)) return { error: 409, message: "Tu tribu no puede usar su ayuda ahora." };
    usarAyuda(p, t, ahora);
    p.participo.add(m.u);
    emitir(s, true);
  });

  // Otra partida: todos vuelven a la sala de espera (el anfitrión).
  accion("otra", (s, m) => {
    if (s.anfitrion !== m.u) return { error: 403, message: "Solo quien creó la sala puede empezar otra partida." };
    if (s.estado === "jugando") return { error: 409, message: "Todavía se está jugando." };
    s.estado = "espera";
    s.resultado = null;
    for (const x of s.miembros) x.listo = !!x.bot;
    emitir(s);
  });

  // ------------------------------------------------------------ invitar a amigos y vecinos
  async function invitables(pr: Persona): Promise<(InvitableSala & { u: number })[]> {
    const r = await relacionesDe(pr.titular, pr.ch.user_id);
    const cuentas = [...new Set([...r.vecinos, ...r.amigos])].filter((x) => x !== pr.ch.user_id && !r.bloqueados.has(x) && !ocupado(x));
    if (!cuentas.length) return [];
    // a los que juegan desde afuera se les puede invitar a lo que no se juega caminando por la ciudad
    const enLinea = seCamina(miSala(pr.ch.user_id, Date.now())?.juego) ? presenciaDe(cuentas) : enLineaDe(cuentas);
    const out: (InvitableSala & { u: number })[] = [];
    for (const [x, p] of enLinea) {
      const relacion = r.vecinos.has(x) && r.amigos.has(x) ? "ambos" : r.amigos.has(x) ? "amigo" : "vecino";
      out.push({ personajeId: p.personajeId, nombre: p.info.nombre, camino: p.info.camino ?? "sacerdocio", donde: dondeEsta(p.canal, p.a), relacion, u: x });
    }
    return out.sort((a, b) => a.nombre.localeCompare(b.nombre, "es")).slice(0, 40);
  }

  app.get("/api/jerusalen/juegos/invitables", (req, res) =>
    responder(res, async () => {
      const pr = await persona(req, res);
      if (!pr) return;
      await traer({ cuenta: pr.ch.user_id });
      res.setHeader("Cache-Control", "no-store");
      res.json({ invitables: (await invitables(pr)).map(({ u: _u, ...x }) => x) });
    }),
  );

  app.post("/api/jerusalen/juegos/sala/invitar", (req, res) =>
    responder(res, async () => {
      const pr = await persona(req, res);
      if (!pr) return;
      const u = pr.ch.user_id;
      await traer({ cuenta: u });
      const ahora = Date.now();
      const s = miSala(u, ahora);
      if (!s) return res.status(404).json({ message: "Primero crea una sala o únete a una." });
      if (s.miembros.length >= limites(s).max && !s.miembros.some((m) => m.bot)) return res.status(409).json({ message: "La sala ya está llena." });
      const a = Number(req.body?.a);
      if (!Number.isInteger(a) || a <= 0) return res.status(400).json({ message: "Elige a quién invitar." });
      const pos = conectadoDe(a);
      const noEsta = { message: "Esa persona no está en línea ahora." };
      if (!pos || (pos.afuera && seCamina(s.juego))) return res.status(404).json(noEsta);
      if (pos.u === u) return res.status(400).json({ message: "Ese eres tú." });
      const r = await relacionesDe(pr.titular, u);
      // con un bloqueo, como si no estuviera
      if (r.bloqueados.has(pos.u) || (await hayBloqueo(pos.u, s.miembros.map((m) => m.u)))) return res.status(404).json(noEsta);
      if (!r.vecinos.has(pos.u) && !r.amigos.has(pos.u)) return res.status(403).json({ message: "Solo puedes invitar a tus amistades y a la gente de tu barrio." });
      if (ocupado(pos.u) || salaDe.get(pos.u) === s.codigo) return res.status(409).json({ message: `${pos.nombre} ya está en una sala.` });
      if (!(await aceptaInvitaciones(pos.u))) return res.status(403).json({ message: `${pos.nombre} prefiere no recibir invitaciones ahora.` });
      const clave = `${u}:${pos.u}`;
      if (ahora - (invitadas.get(clave) ?? 0) < INVITAR_SALA_CADA_MS) return res.status(429).json({ message: `Ya invitaste a ${pos.nombre}. Espera un momento.` });
      const mias = (invitacionesDe.get(u) ?? []).filter((t) => ahora - t < 60_000);
      if (mias.length >= INVITACIONES_SALA_POR_MINUTO) return res.status(429).json({ message: "Muchas invitaciones seguidas. Espera un minuto." });
      const llego = avisarA(pos.u, { t: "sala-invitacion", i: { codigo: s.codigo, juego: s.juego, mesa: s.mesa, de: nombreDe(pr.ch), camino: pr.ch.camino, restantes: INVITACION_SALA_S } });
      if (!llego) return res.status(404).json(noEsta);
      invitadas.set(clave, ahora);
      if (invitadas.size > 5000) invitadas.clear();
      invitacionesDe.set(u, [...mias, ahora]);
      if (invitacionesDe.size > 5000) invitacionesDe.clear();
      res.json({ ok: true, nombre: pos.nombre });
    }),
  );

  // ------------------------------------------------------------ solo fuera de producción: para las pruebas
  app.post("/api/jerusalen/juegos/prueba", (req, res) =>
    responder(res, async () => {
      if (enProduccion()) return res.sendStatus(404);
      const u = cuentaActiva(req, res);
      if (u === null) return;
      await traer({ cuenta: u });
      const s = miSala(u, Date.now());
      const p = s?.partida;
      if (!s || !p) return res.status(404).json({ message: "No hay partida." });
      const b = (req.body ?? {}) as { meta?: unknown; rapido?: unknown };
      if (p.juego === "muro" && Number.isInteger(b.meta) && Number(b.meta) > 0) p.meta = Number(b.meta);
      if (b.rapido === true) p.rapido = true;
      emitir(s, true);
      res.json({ sala: vista(s, u) });
    }),
  );
}
