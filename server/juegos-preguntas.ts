/**
 * Las preguntas de «Las doce tribus», «Esgrima bíblica» y «¿Quién soy?»: un solo módulo arma las de las salas en línea
 * (server/juegos-grupo.ts) y las de un solo aparato (GET /api/juegos-preguntas/:juego, shared/preguntas-local.ts).
 *
 * En un aparato la respuesta viaja con la pregunta, así que de aquí nunca sale lo que da un premio en otro lado: ni las del
 * concurso de esta semana, ni «¿Quién es sabio?» más allá de sus cuatro primeros niveles.
 *
 * El reparto sale entero de la semilla y de lo que se eligió: el mismo pedido da siempre la misma partida, y así el servidor
 * la vuelve a repartir para repetirla antes de sumar (server/juego-avance.ts).
 */
import type { Express, Request, RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { BIBLE_BOOK_CHAPTERS, bibleBookLabel } from "@shared/bible";
import { QUIEN } from "@shared/juegos-grupo";
import { baraja } from "@shared/mente/base";
import { esNivelBot, type Azar, type NivelBot } from "@shared/mesa";
import { azarDeJugada } from "@shared/mesa/repetir";
import {
  PARTES_BIBLIA, VISTAS_MAX, cuantasPreguntas, esPreguntas, opcionesPreguntas, ponRepartidor,
  type JuegoPreguntas, type PideReparto, type Reparto, type RondaEsgrima, type RondaQuien, type RondaTribus,
} from "@shared/preguntas-local";
import { preguntasDe as delConcurso } from "./concurso";
import { claveDeRed } from "./frenos-de-red";
import { BANCO } from "./jerusalen-banco";
import { ESGRIMA_BANCO, ESGRIMA_CLASICOS, QUIEN_BANCO, type VersoEsgrima } from "./juegos-grupo-banco";
import { semanaClave } from "./misiones";
import { BANCO_SABIO } from "./sabio-banco";

const LIBROS = new Map(Object.keys(BIBLE_BOOK_CHAPTERS).map((b, i) => [bibleBookLabel(b), i + 1]));
export const nombreDelLibro = (ref: string) => ref.split(";")[0].replace(/\s+\d+(:.*)?$/, "").trim();
/** El número del libro de una cita (Génesis = 1 … Apocalipsis = 66). */
const libroDe = (ref: string) => LIBROS.get(nombreDelLibro(ref)) ?? LIBROS.get(`${nombreDelLibro(ref)}s`) ?? 0;
const enLaParte = (ref: string, parte: string) => {
  const p = PARTES_BIBLIA[parte] ?? PARTES_BIBLIA.todo, b = libroDe(ref);
  return parte === "todo" || (b >= p.de && b <= p.a);
};

/** El versículo cortado para una opción (lo que se ve en el botón: el principio, literal, y «…»). */
function corto(t: string, max = 118): string {
  if (t.length <= max) return t;
  const c = t.slice(0, max);
  return `${c.slice(0, Math.max(60, c.lastIndexOf(" ")))}…`;
}

/** Hasta qué nivel de «¿Quién es sabio?» puede salir por aquí. */
export const SABIO_HASTA = 4;
type Como = { nivel?: NivelBot; parte?: string; vistas?: readonly string[]; semana?: string };
/** Las que el teléfono vio hace poco, al final: salen solo si no alcanzan las demás. */
const sinVer = <T>(l: T[], id: (x: T) => string, vistas: readonly string[] = []) => [...l.filter((x) => !vistas.includes(id(x))), ...l.filter((x) => vistas.includes(id(x)))];

type Fila = { id: string; pregunta: string; correcta: string; falsas: readonly string[]; explica: string; ref: string };
const clave = (t: string) => t.normalize("NFD").replace(/[^a-z\d ]/gi, "").trim().toLowerCase();
/** La misma respuesta del mismo capítulo: es la misma pregunta con otras palabras. */
const misma = (q: Fila) => `${clave(q.correcta)}|${q.ref.replace(/:.*$/, "")}`;
/** Las de «¿Quién es sabio?» que son para todos, y las del templo. */
const FACILES: (Fila & { n: number })[] = BANCO_SABIO.filter((q) => q.n <= SABIO_HASTA);
// (algunas del templo están también en los niveles altos de «¿Quién es sabio?»: por aquí no salen)
const ALTAS = new Set(BANCO_SABIO.filter((q) => q.n > SABIO_HASTA).map((q) => clave(q.pregunta)));
const TEMPLO: Fila[] = BANCO.filter((q) => !ALTAS.has(clave(q.pregunta)));
/** De cada diez, cuántas son de las fáciles. */
const DE_FACILES: Record<NivelBot, number> = { facil: 0.8, normal: 0.5, dificil: 0 };

/** Las preguntas de «Las doce tribus»: `n` para los turnos y `repuesto` más fáciles para «Otra pregunta». Nunca dos veces la misma. */
export function preguntasDeTribus(azar: Azar, n: number, repuesto: number, { nivel = "normal", parte = "todo", vistas, semana = semanaClave() }: Como = {}): { rondas: RondaTribus[]; repuesto: RondaTribus[] } {
  const ya = new Set(delConcurso(semana).flatMap((q) => [clave(q.pregunta), misma(q)]));
  const prepara = <T extends Fila>(l: readonly T[]) => sinVer(baraja(azar, l.filter((q) => enLaParte(q.ref, parte))), (q) => q.id, vistas);
  const faciles = prepara(FACILES), templo = prepara(TEMPLO);
  const saca = (de: Fila[], cuantas: number) => {
    const out: RondaTribus[] = [];
    for (const q of de) {
      if (out.length >= cuantas) break;
      const k = clave(q.pregunta), m = misma(q);
      if (ya.has(k) || ya.has(m)) continue;
      ya.add(k).add(m);
      out.push({ id: q.id, texto: q.pregunta, correcta: q.correcta, opciones: baraja(azar, [q.correcta, ...q.falsas.slice(0, 3)]), explica: q.explica, ref: q.ref });
    }
    return out;
  };
  const reserva = saca([...faciles].sort((a, b) => Math.ceil(a.n / 2) - Math.ceil(b.n / 2)), repuesto);
  const rondas = saca(faciles, Math.round(n * DE_FACILES[nivel]));
  rondas.push(...saca(templo, n - rondas.length));
  rondas.push(...saca(faciles, n - rondas.length));
  return { rondas: baraja(azar, rondas), repuesto: reserva };
}

const CONOCIDOS = new Set(ESGRIMA_CLASICOS);
/** De cada diez versículos, cuántos son de los más conocidos. */
const DE_CONOCIDOS: Record<NivelBot, number> = { facil: 0.8, normal: 0.5, dificil: 0.25 };
function versosDeEsgrima(azar: Azar, n: number, nivel: NivelBot, parte: string, vistas: readonly string[] = []): VersoEsgrima[] {
  const todos = baraja(azar, ESGRIMA_BANCO.filter((v) => enLaParte(v.ref, parte))), nuevos = todos.filter((v) => !vistas.includes(v.ref));
  const conocidos = nuevos.filter((v) => CONOCIDOS.has(v)), cuantos = Math.round(n * DE_CONOCIDOS[nivel]);
  const orden = [...conocidos.slice(0, cuantos), ...nuevos.filter((v) => !CONOCIDOS.has(v)), ...conocidos.slice(cuantos), ...todos.filter((v) => vistas.includes(v.ref))];
  return baraja(azar, orden.slice(0, n));
}

/** En qué parte de la Biblia está: los comienzos, la poesía, los profetas, los evangelios o las cartas. */
const grupoDe = (ref: string) => ["comienzos", "poesia", "profetas", "evangelios", "cartas"].find((g) => enLaParte(ref, g));

/**
 * Las rondas de «Esgrima bíblica»: una cita y cuatro versículos, o un versículo y cuatro citas. Mientras más difícil, menos
 * son de los más conocidos y más opciones son del mismo libro; fuera de «Fácil», las demás son de la misma parte de la Biblia
 * (Juan 3:16 entre tres profetas se descarta solo). `biblia`: con la Biblia en la mano solo salen citas, sin opciones.
 */
export function rondasDeEsgrima(azar: Azar, n: number, { nivel = "normal", parte = "todo", vistas, biblia = false }: Como & { biblia?: boolean } = {}): RondaEsgrima[] {
  const delMismo = { facil: 0, normal: 1, dificil: 3 }[nivel];
  return versosDeEsgrima(azar, n, nivel, parte, vistas).map((v, k): RondaEsgrima => {
    const modo = biblia || k % 2 === 0 ? "cita" : "verso", comun = { id: v.ref, modo, verso: { text: v.texto, ref: v.ref } } as const;
    if (biblia) return { ...comun, muestra: v.ref, opciones: [], correcta: v.ref };
    const otros = baraja(azar, ESGRIMA_BANCO.filter((o) => o !== v)), suyo = nombreDelLibro(v.ref);
    const mismos = otros.filter((o) => nombreDelLibro(o.ref) === suyo).slice(0, modo === "verso" || nivel === "dificil" ? delMismo : 0);
    const lejos = otros.filter((o) => nombreDelLibro(o.ref) !== suyo), cerca = nivel === "facil" ? [] : lejos.filter((o) => grupoDe(o.ref) === grupoDe(v.ref));
    const cuatro = baraja(azar, [v, ...mismos, ...cerca, ...lejos].slice(0, 4));
    if (modo === "verso") return { ...comun, muestra: v.texto, opciones: cuatro.map((o) => o.ref), correcta: v.ref };
    return { ...comun, muestra: v.ref, opciones: cuatro.map((o) => corto(o.texto)), correcta: corto(v.texto), enteras: cuatro.map((o) => o.texto) };
  });
}

/** Las de «¿Quién soy?» en las salas. */
export function rondasDeQuien(azar: Azar, n: number, { vistas }: Como = {}): RondaQuien[] {
  return sinVer(baraja(azar, QUIEN_BANCO), (p) => p.id, vistas).slice(0, n).map((p) => {
    const otros = baraja(azar, QUIEN_BANCO.filter((x) => x !== p)).slice(0, QUIEN.opciones - 1);
    return { id: p.id, opciones: baraja(azar, [p, ...otros]).map((x) => x.nombre), correcta: p.nombre, pistas: p.pistas, verso: p.verso };
  });
}

/** Una partida entera para un aparato. */
export function repartir(juego: JuegoPreguntas, o: PideReparto & { semana?: string }): Reparto {
  const azar = azarDeJugada(o.semilla, 0), vistas = [...(o.vistas ?? [])], n = cuantasPreguntas(juego, o.preguntas, o.sillas);
  const comun = { semilla: o.semilla, ...(vistas.length && { vistas }) };
  if (juego === "esgrima") return { juego, rondas: rondasDeEsgrima(azar, n, { ...o, vistas }), ...comun };
  if (juego === "quien") return { juego, rondas: rondasDeQuien(azar, n, { vistas }), ...comun };
  const semana = o.semana && /^\d{4}-\d{2}-\d{2}$/.test(o.semana) ? o.semana : semanaClave();
  return { juego, ...preguntasDeTribus(azar, n, 4, { ...o, vistas, semana }), ...comun, semana };
}
ponRepartidor(repartir);

export function registerJuegosPreguntasRoutes(app: Express) {
  const limite = rateLimit({
    windowMs: 60_000, max: 30, keyGenerator: (req: Request) => `preguntas:${req.user?.id ?? claveDeRed(req)}`,
    message: { message: "Espera un momento." }, standardHeaders: true, legacyHeaders: false,
  }) as unknown as RequestHandler;
  app.get("/api/juegos-preguntas/:juego", limite, (req, res) => {
    const juego = req.params.juego, q = req.query, semilla = Number(q.semilla), sillas = Number(q.sillas ?? 2);
    if (!esPreguntas(juego)) return void res.sendStatus(404);
    if (!Number.isInteger(semilla) || semilla < 0 || semilla > 0xffffffff || !Number.isInteger(sillas) || sillas < 2 || sillas > 6) return void res.status(400).json({ message: "No se pudo repartir esa partida." });
    const vistas = typeof q.vistas === "string" ? q.vistas.slice(0, 3000).split("|").slice(0, VISTAS_MAX) : [];
    res.setHeader("Cache-Control", "no-store");
    // la semana del concurso la pone siempre el servidor
    res.json(repartir(juego, { semilla, sillas: juego === "tribus" ? Math.min(4, sillas) : sillas, nivel: esNivelBot(q.nivel) ? q.nivel : "normal", vistas, ...opcionesPreguntas(juego, q as Record<string, unknown>) }));
  });
}
