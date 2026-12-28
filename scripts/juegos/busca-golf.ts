// Busca golpes que llegan a la copa en un hoyo de «Rumbo a la tierra prometida», jugando con el motor de verdad:
//   npx tsx scripts/juegos/busca-golf.ts <hoyo del 1 al 9> <facil|normal|dificil> [golpes máximos]
// Escribe, por golpes/provisiones, la lista de [en qué cuadro del hoyo se tira, mano]. Sirve para dos cosas: saber que un hoyo
// nuevo o cambiado se puede ganar, y poner los golpes de la prueba (shared/arcade-nuevos.test.ts).
import type { NivelBot } from "../../shared/mesa";
import { BOLA, CANAAN, HOYOS, dentro, golpeDe, mojado, terreno, type EstadoCanaan, type P } from "../../shared/arcade/canaan";

const i = Number(process.argv[2]) - 1, nivel = (process.argv[3] ?? "normal") as NivelBot, TOPE = Number(process.argv[4] ?? 4), h = HOYOS[i], t = terreno(i);
type Tiros = [number, number][];
type Lugar = { e: EstadoCanaan; tiros: Tiros; falta: number };

// cuánto falta para la copa por dentro del camino, en una cuadrícula
const G = 0.25, NX = 40, NZ = 68, lejos = new Float64Array(NX * NZ).fill(1e9), en = (q: number): P => [((q % NX) - NX / 2) * G, (Math.floor(q / NX) - NZ / 2) * G];
const libre = ([x, z]: P) => dentro(t.borde, x, z) && !t.islas.some((q) => dentro(q.p, x, z)) && !(h.postes ?? []).some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < (p.r + BOLA) ** 2) && (t.agua.some((a) => a.corre) || !mojado(t, x, z, 0));
const ok = Array.from({ length: NX * NZ }, (_, q) => libre(en(q))), copa = Math.round(h.copa[1] / G + NZ / 2) * NX + Math.round(h.copa[0] / G + NX / 2), cola = [copa];
lejos[copa] = 0;
while (cola.length) {
  cola.sort((a, b) => lejos[b] - lejos[a]);
  const q = cola.pop()!, a = q % NX, b = Math.floor(q / NX);
  for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) {
    const n = (b + db) * NX + a + da, d = lejos[q] + G * Math.hypot(da, db);
    if (a + da < 0 || a + da >= NX || b + db < 0 || b + db >= NZ || !ok[n] || d >= lejos[n] - 1e-9) continue;
    if (lejos[n] === 1e9) cola.push(n);
    lejos[n] = d;
  }
}
const falta = (x: number, z: number) => {
  const a = Math.round(x / G + NX / 2), b = Math.round(z / G + NZ / 2);
  let m = 1e9;
  for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) m = Math.min(m, lejos[(b + db) * NX + a + da] ?? 1e9);
  return m;
};

const copia = (e: EstadoCanaan): EstadoCanaan => ({ ...e, b: { ...e.b }, tomadas: [...e.tomadas], cuenta: { ...e.cuenta }, tarjeta: e.tarjeta.map((x) => [...x]), sucesos: [] });
const empieza = CANAAN.empezar({ semilla: 1, nivel, opciones: {} });
Object.assign(empieza, { k: i, desde: h.sale, tomadas: h.provisiones.map(() => false), b: { x: h.sale[0], z: h.sale[1], vx: 0, vz: 0 }, ax: h.sale[0], az: h.sale[1] });
// donde algo se mueve, también importa cuándo se tira
const esperas = h.mueve || t.agua.some((a) => a.corre) ? [2, 62, 122, 182, 242, 302] : [2], hallados: Record<string, Tiros> = {};
let van: Lugar[] = [{ e: empieza, tiros: [], falta: 99 }];
for (let g = 1; g <= TOPE; g++) {
  const siguen = new Map<number, Lugar[]>();
  for (const s of van) for (const w of esperas) {
    const base = copia(s.e);
    for (let k = 1; k < w && base.fase === "apunta"; k++) CANAAN.cuadro(base, 0);
    if (base.fase !== "apunta") continue;
    for (let rumbo = 0; rumbo < 720; rumbo += 3) for (let fuerza = 5; fuerza <= 63; fuerza += 2) {
      const e = copia(base), m = golpeDe(rumbo, fuerza), tiros: Tiros = [...s.tiros, [e.t, m]];
      CANAAN.cuadro(e, m);
      for (let k = 0; k < 1200 && e.fase === "rueda"; k++) (CANAAN.cuadro(e, 0), (e.sucesos.length = 0));
      const p = e.tomadas.filter(Boolean).length;
      if (e.fase === "copa" && e.golpes === g) hallados[`${g}/${p}`] ??= tiros;
      if (e.fase !== "apunta") continue;
      const d = falta(e.b.x, e.b.z), l = siguen.get(p) ?? [];
      if ((l.length > 3 && d >= l[3].falta) || l.some((q) => Math.hypot(q.e.b.x - e.b.x, q.e.b.z - e.b.z) < 0.5)) continue;
      l.push({ e, tiros, falta: d });
      siguen.set(p, l.sort((a, b) => a.falta - b.falta).slice(0, 4));
    }
  }
  van = [...siguen.entries()].sort((a, b) => b[0] - a[0]).slice(0, 5).flatMap(([, l]) => l);
}
console.log(`${i + 1} ${h.nombre}, ${nivel}: golpes/provisiones y sus tiros`);
for (const k of Object.keys(hallados).sort()) console.log(`  ${k}  ${JSON.stringify(hallados[k])}`);
