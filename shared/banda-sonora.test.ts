// La banda sonora: qué pista suena en cada lugar y en cada juego, cómo se alternan las variantes, y que cada pista
// exista como archivo en client/public/musica (y no pese de más).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  PISTAS, TERMINA, POCO_LE_QUEDA_S, RECUERDA_MS, ZONAS_MUSICA, lugarDeCiudad, lugarDeEdificio, lugarDeJuego, lugarDelTemplo, lugarDeVentana,
  finDePista, primeraPista, rutaDePista, seguirDesde, siguientePista,
  type LugarMusica,
} from "../client/src/games/templo/banda-sonora";

const CARPETA = join(process.cwd(), "client", "public", "musica");

test("cada lugar tiene al menos una pista, y cada pista existe y pesa menos de 3 MB", () => {
  const todas = Object.values(PISTAS).flat();
  assert.ok(todas.length >= 25, `solo ${todas.length} pistas`);
  for (const pista of [...todas, "victoria", "derrota"]) {
    const ruta = join(CARPETA, `${pista}.m4a`);
    assert.ok(existsSync(ruta), `falta ${pista}.m4a`);
    const kb = statSync(ruta).size / 1024;
    assert.ok(kb > 8 && kb < 3 * 1024, `${pista}.m4a pesa ${Math.round(kb)} KB`);
  }
  assert.equal(rutaDePista("casa"), "/musica/casa.m4a");
});

test("la ciudad: cada zona con su música, de día y de noche, y la fiesta en la plaza", () => {
  const centro = (r: readonly number[]) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2] as const;
  const [px, pz] = centro(ZONAS_MUSICA.patio);
  const [sx, sz] = centro(ZONAS_MUSICA.siervos);
  const [mx, mz] = centro(ZONAS_MUSICA.mercado);
  assert.equal(lugarDeCiudad(px, pz, false, false), "patio");
  assert.equal(lugarDeCiudad(px, pz, true, true), "patio");
  assert.equal(lugarDeCiudad(sx, sz, false, false), "siervos");
  assert.equal(lugarDeCiudad(sx, sz, true, false), "ciudad-noche");
  assert.equal(lugarDeCiudad(mx, mz, false, false), "mercado");
  assert.equal(lugarDeCiudad(mx, mz, false, true), "fiesta");
  assert.equal(lugarDeCiudad(56, -6, false, false), "ciudad-dia");
  assert.equal(lugarDeCiudad(56, -6, true, false), "ciudad-noche");
  assert.equal(lugarDeCiudad(56, -6, false, true), "fiesta");
  // las calles de los barrios
  assert.equal(lugarDeCiudad(110, 40, false, false), "barrio");
  assert.equal(lugarDeCiudad(110, 40, true, false), "ciudad-noche");
});

test("el templo, los edificios y las casas", () => {
  assert.equal(lugarDelTemplo(false, false), "templo-dia");
  assert.equal(lugarDelTemplo(true, false), "templo-noche");
  assert.equal(lugarDelTemplo(true, true), "fiesta");
  assert.equal(lugarDeEdificio("escuela"), "escuela");
  assert.equal(lugarDeEdificio("palacio"), "palacio");
  assert.equal(lugarDeEdificio("camara"), "camara");
  assert.equal(lugarDeEdificio(undefined), "casa");
});

test("cada juego con su estilo: los de mesa piensan, los de grupo se ríen, los rápidos corren", () => {
  const casos: [string, LugarMusica][] = [
    ["ajedrez", "juegos-mesa"],
    ["damas", "juegos-mesa"],
    ["domino", "juegos-mesa"],
    ["parchis", "juegos-mesa"],
    ["cuatro-en-raya", "juegos-mesa"],
    ["damas-chinas", "juegos-mesa"],
    ["memoria", "juegos-mesa"],
    ["esgrima", "juegos-rapidos"],
    ["carrera", "juegos-rapidos"],
    ["muro", "juegos-fiesta"],
    ["loteria", "juegos-grupo"],
    ["generala", "juegos-grupo"],
    ["escaleras", "juegos-grupo"],
    ["basta", "juegos-grupo"],
    ["dibuja", "juegos-grupo"],
    ["tribus", "juegos-grupo"],
    ["quien", "juegos-grupo"],
    ["noche-de-los-sabios", "sabio-tema"],
    ["duelo", "sabio-tema"],
    ["rango", "examen"],
    ["clase", "aula"],
    ["algo-nuevo", "patio"],
    ["sabio-suspenso", "sabio-suspenso"],
  ];
  for (const [juego, lugar] of casos) assert.equal(lugarDeJuego(juego), lugar, juego);
  assert.equal(lugarDeJuego(null), null);
  assert.equal(lugarDeJuego(""), null);
});

test("las ventanas con su música (las demás dejan sonar la del lugar)", () => {
  assert.equal(lugarDeVentana("sabio"), "sabio-tema");
  assert.equal(lugarDeVentana("aula"), "aula");
  assert.equal(lugarDeVentana("concurso"), "examen");
  assert.equal(lugarDeVentana("mercado"), null);
  assert.equal(lugarDeVentana(null), null);
});

test("las variantes se alternan para que la vuelta no se note", () => {
  for (const [lugar, pistas] of Object.entries(PISTAS) as [LugarMusica, string[]][]) {
    // dando la vuelta entera se oyen todas, y se vuelve a la primera
    let actual: string | null = null;
    const oidas = pistas.map(() => (actual = siguientePista(lugar, actual)));
    assert.deepEqual(oidas, pistas, lugar);
    assert.equal(siguientePista(lugar, actual), pistas[0], lugar);
  }
  // una pista de otro lugar empieza por la primera
  assert.equal(siguientePista("patio", PISTAS.casa[0]), PISTAS.patio[0]);
  // se entra por cualquiera de las del lugar
  const [una, ...otras] = PISTAS["ciudad-dia"];
  assert.equal(primeraPista("ciudad-dia", 0), una);
  assert.equal(primeraPista("ciudad-dia", 0.999), otras[otras.length - 1]);
  assert.equal(primeraPista("ciudad-dia", 1), otras[otras.length - 1]);
});

test("el cruce empieza donde termina la música, no después del silencio del final", () => {
  const todas = new Set(Object.values(PISTAS).flat());
  for (const [pista, seg] of Object.entries(TERMINA)) {
    assert.ok(todas.has(pista), `${pista} ya no se usa: quitarla de TERMINA`);
    assert.ok(seg > 60 && seg < 130, pista);
  }
  assert.equal(finDePista("escuela", 120), TERMINA.escuela);
  assert.equal(finDePista("una-nueva", 101.5), 101.5);
});

test("si una pista no carga, suena otra del lugar; si no queda ninguna, nada", () => {
  const [una, ...otras] = PISTAS["ciudad-dia"];
  const sinUna = new Set([una]);
  assert.equal(siguientePista("ciudad-dia", null, sinUna), otras[0]);
  assert.equal(siguientePista("ciudad-dia", otras[otras.length - 1], sinUna), otras[0]);
  assert.equal(primeraPista("ciudad-dia", 0, sinUna), otras[0]);
  const todas = new Set(PISTAS["ciudad-dia"]);
  assert.equal(siguientePista("ciudad-dia", una, todas), null);
  assert.equal(primeraPista("ciudad-dia", 0.5, todas), null);
});

test("al volver pronto a un lugar, la pista sigue donde iba", () => {
  const ahora = 1_000_000_000;
  const marca = { seg: 40, dura: 120, cuando: ahora - 60_000 };
  assert.equal(seguirDesde(marca, ahora), 40);
  assert.equal(seguirDesde(undefined, ahora), 0);
  // si pasó mucho rato, o ya casi terminaba, empieza de nuevo
  assert.equal(seguirDesde({ ...marca, cuando: ahora - RECUERDA_MS - 1 }, ahora), 0);
  assert.equal(seguirDesde({ ...marca, seg: 120 - POCO_LE_QUEDA_S + 1 }, ahora), 0);
});
