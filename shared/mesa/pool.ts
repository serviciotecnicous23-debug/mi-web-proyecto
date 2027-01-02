/** El pool para las salas (pedido de Luis, 2-ene-2027; docs/pool.md): junta las reglas, la física y a la computadora. */
import type { JuegoDeMesa, ResultadoMesa } from "../mesa";
import { empieza, hayQueCantar, juega, porQueNoVale, tardaEnVerse, type EstadoPool, type JugadaPool, type Lado, type VistaPool } from "./pool-reglas";
import { tiroDeBot } from "./pool-bot";

const DETALLE: Record<string, string> = { ocho: "Metió la 8", nueve: "Metió la 9", antes: "Se le fue la 8 antes de tiempo", falta: "Metió la 8 con falta", tronera: "La 8 entró en otra tronera" };

export const POOL: JuegoDeMesa<EstadoPool, JugadaPool, VistaPool> = {
  id: "pool",
  nombre: "Pool",
  icono: "🎱",
  corto: "Apunta, dale efecto y mete tus bolas antes que el otro.",
  como: [
    "Apunta, jala el taco para darle fuerza y suéltalo. En la bolita blanca escoges dónde pegarle: arriba sigue, abajo regresa y a los lados gira.",
    "Bola 8: la primera que entra después del saque decide quién lleva las lisas y quién las rayadas. Mete todas las tuyas y luego la 8.",
    "Bola 9: toca siempre primero la de número más bajo. Gana quien mete la 9, aunque sea empujada por otra.",
    "Si metes una tuya, sigues tirando. Si no, juega el otro.",
    "Es falta si cae la blanca, si tocas primero una que no debías o si después del choque ninguna llega a una banda. El otro pone la blanca donde quiera.",
  ],
  verso: { text: "Así que, yo de esta manera corro, no como a la ventura; de esta manera peleo, no como quien golpea el aire,", ref: "1 Corintios 9:26" },
  min: 2,
  max: 2,
  modo: "turnos",
  relojMs: 60_000,
  pensarMs: { facil: [700, 1500], normal: [800, 1700], dificil: [900, 1900] },
  ancha: true,
  // (cada tiro mueve todas las bolas: repetir uno cuesta más que una jugada de otro juego; una partida normal tiene unos 30)
  masJugadas: 600,
  opciones: [
    { id: "modalidad", nombre: "Cómo se juega", valores: [{ id: "ocho", nombre: "Bola 8" }, { id: "nueve", nombre: "Bola 9" }], inicial: "ocho" },
    { id: "canto", nombre: "La bola 8", valores: [{ id: "libre", nombre: "Entra en cualquier tronera" }, { id: "cantada", nombre: "Hay que cantar la tronera" }], inicial: "libre" },
    { id: "guia", nombre: "La raya para apuntar", valores: [{ id: "larga", nombre: "Larga" }, { id: "corta", nombre: "Corta (más difícil)" }], inicial: "larga" },
    { id: "pano", nombre: "El paño", valores: [{ id: "verde", nombre: "Verde" }, { id: "azul", nombre: "Azul" }, { id: "vino", nombre: "Vinotinto" }], inicial: "verde" },
  ],
  estadoInicial: (asientos, azar, opciones) => empieza(asientos, azar, opciones),
  turnoDe: (e) => (e.gano === null ? e.turno : null),
  // los tiros no se pueden contar: aquí va uno cualquiera, y `porQueNo` dice si vale el que mandan
  jugadasValidas: (e, a) => (e.gano !== null || a !== e.turno ? [] : [{ a: 0, f: 400, l: 0, h: 0, ...(hayQueCantar(e, a) ? { t: 1 } : {}) }]),
  esValida: (e, a, j) => porQueNoVale(e, a, j) === null,
  porQueNo: (e, a, j) => porQueNoVale(e, a, j),
  aplicar: (e, a, j) => (porQueNoVale(e, a, j) === null ? juega(e, a as Lado, j) : e),
  terminado(e): ResultadoMesa | null {
    if (e.gano === null) return null;
    const quien = e.asientos[e.gano]?.nombre ?? `Asiento ${e.gano + 1}`, porque = e.porque ?? "ocho", suya = porque === "ocho" || porque === "nueve";
    const metio = (n: number) => (n === 1 ? "Metió 1 bola" : `Metió ${n} bolas`);
    return { ganadores: [e.gano], puntos: e.metidas, detalle: [0, 1].map((a) => ((a === e.gano) === suya ? DETALLE[porque] : metio(e.metidas[a]))), titulo: `¡Ganó ${quien}!` };
  },
  vistaPara: ({ asientos: _a, ...e }) => e,
  jugadaDeBot: (e, a, nivel, azar) => tiroDeBot(e, a as Lado, nivel, azar),
  jugadaPorTiempo: () => "tiempo",
  esperaMs: (e) => tardaEnVerse(e.ultimo),
};
