/**
 * El esqueleto y los gestos de la gente del juego: los pies quedan en el piso, sentados quedan a la altura del asiento, las
 * manos llegan a donde dice cada gesto y ningún número se escapa. También cuida que estén los archivos de cada personaje.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { ART, HUESO, LARGO_HUESOS, N_HUESOS, armarHuesos, bajaAlSentarse, enLasDosManos, enPuno, musloSentado } from "./esqueleto";
import { computePose, newRig, type Pose, type Rig } from "./pose";

const POSES: Pose[] = ["idle", "walk", "cheer", "kneel", "play", "sit", "bow", "offer", "clap", "gasp", "talk", "think", "wave", "point", "arar", "segar", "regar", "sembrar", "recoger"];

/** Un punto de la malla, movido por un hueso. */
function mueve(o: Float32Array, h: number, [x, y, z]: readonly number[]): [number, number, number] {
  const f = (i: number) => o[h * 12 + i * 4] * x + o[h * 12 + i * 4 + 1] * y + o[h * 12 + i * 4 + 2] * z + o[h * 12 + i * 4 + 3];
  return [f(0), f(1), f(2)];
}

/** Deja correr la pose (para que termine de pasar a ella) y devuelve los huesos. */
function posar(cambios: Partial<Rig>, segundos = 1): Float32Array {
  const r = Object.assign(newRig(), { t: 0, phase: 0 }, cambios);
  const o = new Float32Array(LARGO_HUESOS);
  for (let i = 0; i <= segundos * 30; i++) {
    r.t = i / 30;
    armarHuesos(computePose(r), o);
  }
  return o;
}

const SUELA = [[0.075, 0, -0.07], [0.095, 0, 0.085]] as const;
const suela = (o: Float32Array) =>
  Math.min(...[-1, 1].flatMap((sg) => SUELA.map(([x, y, z]) => mueve(o, sg < 0 ? HUESO.canillaL : HUESO.canillaR, [sg * x, y, z])[1])));

test("hay un hueso por cada nombre y ninguno se repite", () => {
  assert.deepEqual([...new Set(Object.values(HUESO))].sort((a, b) => a - b), Array.from({ length: N_HUESOS }, (_, i) => i));
});

test("de pie y caminando, el pie más bajo toca el piso", () => {
  for (const moving of [0, 0.5, 1])
    for (let phase = 0; phase < 6.3; phase += 0.35)
      for (const carrying of [false, true]) {
        const alto = suela(posar({ moving, phase, carrying }, 0.4));
        assert.ok(Math.abs(alto) < 0.004, `pie a ${alto.toFixed(4)} (paso ${phase.toFixed(2)}, andar ${moving})`);
      }
});

test("ningún gesto deja números sueltos ni estira los huesos", () => {
  for (const pose of POSES)
    for (const extra of [{}, { seated: true, asiento: 0.27 }, { seated: true }, { carrying: true }]) {
      const o = posar({ pose, ...extra });
      assert.ok(o.every(Number.isFinite), `${pose} da un número que no es`);
      // los huesos del cuerpo giran y se corren, pero no cambian de tamaño (la falda sí: se aplasta contra las piernas)
      for (const [nombre, h] of Object.entries(HUESO)) {
        if (/falda|ruedo/.test(nombre)) continue;
        for (let c = 0; c < 3; c++) {
          const largo = Math.hypot(o[h * 12 + c], o[h * 12 + 4 + c], o[h * 12 + 8 + c]);
          assert.ok(Math.abs(largo - 1) < 1e-3, `${pose}: ${nombre} mide ${largo.toFixed(4)}`);
        }
      }
      const [, cabeza] = mueve(o, HUESO.cabeza, [0, 1.1, 0]);
      assert.ok(cabeza > 0.35 && cabeza < 1.45, `${pose}: la cabeza queda a ${cabeza.toFixed(2)}`);
    }
});

test("sentado en un banco, la cadera queda sobre el asiento y los pies no lo atraviesan", () => {
  for (const asiento of [0.2, 0.25, 0.27, 0.36, 0.47])
    for (const scale of [0.74, 1]) {
      const o = posar({ pose: "sit", seated: true, asiento, scale });
      const alto = asiento / scale;
      const [, ingle] = mueve(o, HUESO.musloL, [-ART.ingle[0], ART.ingle[1], ART.ingle[2]]);
      assert.ok(Math.abs(ingle - alto - 0.07) < 0.02, `asiento ${alto.toFixed(2)}: la ingle queda a ${ingle.toFixed(3)}`);
      assert.ok(suela(o) > -0.05, `asiento ${alto.toFixed(2)}: los pies quedan a ${suela(o).toFixed(3)}`);
    }
  assert.ok(bajaAlSentarse(0.2) > bajaAlSentarse(0.4));
  assert.ok(musloSentado(0.45) < musloSentado(0.2) + 1e-9);
});

test("en el suelo se sienta más abajo que en un banco, sin hundirse", () => {
  const suelo = posar({ pose: "sit", seated: true }), banco = posar({ pose: "sit", seated: true, asiento: 0.27 });
  const cadera = (o: Float32Array) => mueve(o, HUESO.cadera, ART.cadera)[1];
  assert.ok(cadera(suelo) < cadera(banco));
  assert.ok(cadera(suelo) > 0.08);
});

test("las manos llegan a donde dice el gesto", () => {
  const mano = (o: Float32Array, sg: number) => mueve(o, sg < 0 ? HUESO.anteL : HUESO.anteR, [sg * ART.puno[0], ART.puno[1], ART.puno[2]]);
  const reza = posar({ pose: "kneel" }), alegre = posar({ pose: "cheer" }), carga = posar({ carrying: true }), quieto = posar({});
  const [a, b] = [mano(reza, -1), mano(reza, 1)];
  assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.14, "al orar, las manos van juntas");
  assert.ok(mano(alegre, 1)[1] > mueve(alegre, HUESO.cabeza, [0, 1.0, 0])[1], "de alegría, las manos van arriba");
  for (const sg of [-1, 1]) {
    assert.ok(mano(carga, sg)[2] > 0.22, "al cargar, las manos van adelante");
    assert.ok(mano(quieto, sg)[1] < 0.62 && Math.abs(mano(quieto, sg)[0]) < 0.3, "quieto, los brazos cuelgan");
  }
});

test("lo que se lleva en la mano queda en el puño y derecho", () => {
  const r = Object.assign(newRig(), { t: 0, phase: 0 });
  const o = new Float32Array(LARGO_HUESOS), m = new Float32Array(16);
  const p = computePose(r);
  armarHuesos(p, o);
  enPuno(o, 1, p.armR, p.outR, m);
  const [x, y, z] = mueve(o, HUESO.anteR, [ART.puno[0], ART.puno[1], ART.puno[2]]);
  assert.ok(Math.hypot(m[12] - x, m[13] - y, m[14] - z) < 1e-5);
  assert.ok(Math.abs(Math.hypot(m[4], m[5], m[6]) - 1) < 1e-4);
  assert.equal(m[15], 1);
});

test("al arar, la vara de la azada pasa por las dos manos", () => {
  for (let t = 0; t < 3; t += 0.2) {
    const r = Object.assign(newRig(), { t, phase: 0, pose: "arar" as Pose }), o = new Float32Array(LARGO_HUESOS);
    let p = computePose(r);
    for (let i = 0; i < 30; i++) p = computePose(Object.assign(r, { t: t + i / 30 }));
    armarHuesos(p, o);
    const der = new Array<number>(16).fill(0), izq = new Array<number>(16).fill(0);
    enPuno(o, 1, p.armR, p.outR, der);
    enPuno(o, -1, p.armL, p.outL, izq);
    enLasDosManos(der, izq);
    // desde la mano derecha, siguiendo la vara, se llega a la izquierda
    const largo = Math.hypot(der[12] - izq[12], der[13] - izq[13], der[14] - izq[14]);
    assert.ok(largo > 0.05, `las manos quedan pegadas (${largo.toFixed(3)})`);
    const falta = [0, 1, 2].map((i) => der[12 + i] - der[4 + i] * largo - izq[12 + i]);
    assert.ok(Math.hypot(...falta) < 1e-5);
    // y sigue siendo un giro (sin estirarse ni voltearse)
    const [a, b, c] = [0, 4, 8].map((k) => der.slice(k, k + 3));
    assert.ok(Math.abs(a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]) - 1) < 1e-5);
  }
});

test("están los archivos de todos los personajes, y livianos", () => {
  const fuente = readFileSync(new URL("./gente.ts", import.meta.url), "utf8");
  const lista = fuente.slice(fuente.indexOf("export type NombreGente"), fuente.indexOf(";", fuente.indexOf("export type NombreGente")));
  const nombres = [...lista.matchAll(/"([a-z0-9]+)"/g)].map((m) => m[1]);
  const carpeta = /const CARPETA = "([^"]+)"/.exec(fuente)![1];
  assert.equal(nombres.length, 22);
  let total = 0;
  for (const n of nombres)
    for (const fin of [".bin", ".webp", "-m.webp"]) {
      const f = new URL(`../../../../public${carpeta}${n}${fin}`, import.meta.url);
      assert.ok(existsSync(f), `falta ${n}${fin}`);
      const pesa = statSync(f).size;
      assert.ok(pesa > 2000 && pesa < 260_000, `${n}${fin} pesa ${pesa}`);
      total += pesa;
    }
  assert.ok(total < 8_000_000, `en total pesan ${total}`);
});
