// Los sonidos de fondo de Jerusalén: qué se oye en cada lugar y a cada hora, y que cada grabación exista y sea liviana.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  FONDOS, cercaDe, mezclaDeCasa, mezclaDeCiudad, mezclaDelHuerto, mezclaDelTemplo, oscuridadDe, rutaDeFondo, type Fondo, type Mezcla,
  SUELTOS, rutaDeSuelto,
} from "../client/src/games/templo/ambiente";
import { ZONAS_MUSICA } from "../client/src/games/templo/banda-sonora";

const MEDIODIA = 0.5, MEDIANOCHE = 0.02;
const centro = (r: readonly number[]) => ({ x: (r[0] + r[2]) / 2, z: (r[1] + r[3]) / 2 });
const enRango = (m: Mezcla, donde: string) => {
  for (const [f, v] of Object.entries(m)) assert.ok(v >= 0 && v <= 1 && Number.isFinite(v), `${donde}: ${f} = ${v}`);
};

test("cada fondo existe, y pesa poco", () => {
  for (const f of Object.keys(FONDOS) as Fondo[]) {
    const ruta = join(process.cwd(), "client", "public", rutaDeFondo(f));
    assert.ok(existsSync(ruta), `falta ${rutaDeFondo(f)}`);
    const kb = statSync(ruta).size / 1024;
    assert.ok(kb > 40 && kb < 420, `${f} pesa ${Math.round(kb)} KB`);
  }
  for (const n of SUELTOS) assert.ok(existsSync(join(process.cwd(), "client", "public", rutaDeSuelto(n))), `falta ${rutaDeSuelto(n)}`);
});

test("la noche llega y se va sin saltos", () => {
  assert.equal(oscuridadDe(MEDIODIA), 0);
  assert.equal(oscuridadDe(MEDIANOCHE), 1);
  assert.equal(oscuridadDe(0.98), 1);
  let antes = oscuridadDe(0);
  for (let h = 0; h <= 1; h += 0.005) {
    const v = oscuridadDe(h);
    assert.ok(Math.abs(v - antes) < 0.12, `salto a las ${h}: ${antes} → ${v}`);
    antes = v;
  }
});

test("el mercado, los artesanos y los niños se oyen de día y de cerca", () => {
  const de = (z: keyof typeof ZONAS_MUSICA, hora: number) => mezclaDeCiudad({ ...centro(ZONAS_MUSICA[z]), hora, gente: 0.8 });
  assert.equal(de("mercado", MEDIODIA).mercado, 1);
  assert.equal(de("siervos", MEDIODIA).taller, 1);
  assert.ok(de("patio", MEDIODIA).ninos! > 0.7);
  for (const z of ["mercado", "siervos", "patio", "plaza"] as const) {
    const m = de(z, MEDIANOCHE);
    enRango(m, z);
    assert.equal(m.mercado! + m.taller! + m.ninos! + m.pueblo! + m.aves!, 0, `${z} de noche`);
    assert.equal(m.noche, 1);
  }
  // lejos de todo, solo pájaros y viento
  const lejos = mezclaDeCiudad({ x: 150, z: 90, hora: MEDIODIA, gente: 0 });
  assert.equal(lejos.mercado! + lejos.taller! + lejos.ninos! + lejos.pueblo!, 0);
  assert.ok(lejos.aves! > 0.5);
  // con lluvia, la gente y los pájaros se apagan
  const lluvia = mezclaDeCiudad({ ...centro(ZONAS_MUSICA.mercado), hora: MEDIODIA, gente: 0.8, lluvia: 1 });
  assert.equal(lluvia.lluvia, 1);
  assert.ok(lluvia.mercado! < 0.3 && lluvia.aves! < 0.2);
});

test("la distancia baja de a poco", () => {
  const r = [0, 0, 10, 10] as const;
  assert.equal(cercaDe(5, 5, r, 8), 1);
  assert.equal(cercaDe(14, 5, r, 8), 0.5);
  assert.equal(cercaDe(30, 5, r, 8), 0);
});

test("el templo: el fuego y el pueblo afuera; adentro, todo se aquieta", () => {
  const base = { hora: MEDIODIA, gente: 1, fuego: 1, agua: 0.5, corral: 0.5 };
  const afuera = mezclaDelTemplo({ ...base, adentro: false }), adentro = mezclaDelTemplo({ ...base, adentro: true });
  enRango(afuera, "afuera");
  enRango(adentro, "adentro");
  assert.equal(afuera.fuego, 1);
  for (const f of ["pueblo", "fuego", "agua", "aves", "viento"] as const) assert.ok(adentro[f]! < afuera[f]! * 0.4, f);
  assert.ok(adentro.hogar! > 0 && !afuera.hogar);
  const noche = mezclaDelTemplo({ ...base, hora: MEDIANOCHE, adentro: false });
  assert.ok(noche.noche! > 0.7 && noche.aves === 0 && noche.rebano === 0);
});

test("la casa, los edificios y el huerto", () => {
  for (const hora of [MEDIODIA, MEDIANOCHE, 0.2, 0.8]) {
    for (const edificio of [undefined, "escuela", "palacio", "camara"]) enRango(mezclaDeCasa({ edificio, hora }), `${edificio} ${hora}`);
    enRango(mezclaDelHuerto({ hora, agua: 1, lluvia: 1 }), `huerto ${hora}`);
  }
  assert.ok(mezclaDeCasa({ hora: MEDIODIA }).hogar! > 0.5);
  assert.ok(mezclaDelHuerto({ hora: MEDIODIA }).aves === 1 && mezclaDelHuerto({ hora: MEDIANOCHE }).noche === 1);
});
