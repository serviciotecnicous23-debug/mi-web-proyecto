// Las piezas que se rompen (pedazos.ts) y cómo caen (derrumbe.ts): no se pierde piedra, nada se hunde y todo se queda quieto.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Object3D, Vector3, type BufferGeometry } from "three";
import { formasDe } from "./ajedrez-piezas";
import { Derrumbe, type Trozo } from "./derrumbe";
import { azarFijo, parte, tine } from "./pedazos";

const PUBLICO = path.join(import.meta.dirname, "../../../public");
globalThis.fetch = (async (u: string) => {
  const b = await readFile(path.join(PUBLICO, u));
  return { ok: true, json: async () => JSON.parse(b.toString("utf8")), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
}) as unknown as typeof fetch;

/**
 * Lo que ocupa una forma cerrada: si al cortarla quedara abierta, no daría la misma cuenta. Las torneadas son varias partes metidas una
 * en otra (la bola en su cuello, la corona), y ahí lo que se encima se cuenta dos veces: por eso se les permite más diferencia.
 */
function volumen(g: BufferGeometry): number {
  const p = g.getAttribute("position"), a = new Vector3(), b = new Vector3(), c = new Vector3();
  let v = 0;
  for (let i = 0; i < p.count; i += 3) v += a.fromBufferAttribute(p, i).dot(b.fromBufferAttribute(p, i + 1).cross(c.fromBufferAttribute(p, i + 2))) / 6;
  return v;
}

for (const forma of ["lisa", "labrada", "tallada"] as const)
  test(`las seis piezas (${forma}) se parten sin que se pierda piedra`, async () => {
    const f = await formasDe(forma);
    for (const k of [1, 2, 3, 4, 5, 6]) {
      const g = f[k].cuerpo, n = 10 + k, ps = parte(g, { n, veta: forma === "tallada" }), antes = volumen(g), suma = ps.reduce((s, p) => s + volumen(p.geo), 0);
      assert.ok(Math.abs(suma / antes - 1) < (forma === "tallada" ? 0.01 : 0.13), `${forma} ${k}: ${antes.toFixed(4)} → ${suma.toFixed(4)}`);
      assert.ok(ps.length >= n - 3 && ps.length <= n, `${forma} ${k}: ${ps.length} pedazos`);
      assert.ok(ps.some((p) => p.arriba) && ps.some((p) => !p.arriba), "el tajo la separa en dos");
      for (const p of ps) {
        assert.ok(p.puntas.length >= 4, "tiene en qué apoyarse");
        for (const x of ["position", "normal", "color"]) assert.ok(p.geo.getAttribute(x).array.every(Number.isFinite), `${forma} ${k}: ${x}`);
        // lo de adentro cambia de color y lo de afuera no
        const de = p.geo.getAttribute("color"), t = tine(p, [3, 3, 3]), a = t.getAttribute("color");
        assert.equal(a.getX(0), de.getX(0));
        // y cada lado lleva su material, sin dejar ni un punto fuera
        assert.deepEqual(t.groups.map((g) => [g.start, g.count, g.materialIndex]), [[0, p.tapas, 0], [p.tapas, de.count - p.tapas, 1]].filter((g) => g[1]));
        if (p.tapas < de.count / 3) assert.ok(Math.abs(a.getX(de.count - 1) - 3 * de.getX(de.count - 1)) < 1e-4);
      }
    }
  });

test("el rey vencido se inclina, pierde el equilibrio y se parte al tocar la losa, caiga para donde caiga", async () => {
  for (const forma of ["lisa", "labrada", "tallada"] as const) {
    const ps = parte((await formasDe(forma))[6].cuerpo, { n: 16, veta: forma === "tallada" });
    for (let i = 0; i < 8; i++) {
      const hacia = new Vector3(Math.sin((i * Math.PI) / 4), 0, Math.cos((i * Math.PI) / 4)), eje = new Vector3(0, 1, 0).cross(hacia), ts: Trozo[] = ps.map((p) => {
        const o = new Object3D();
        o.position.copy(p.c);
        return { o, puntas: p.puntas, r: p.r, arriba: p.arriba };
      });
      let t = 0, rompio = 0, parado = 0, antes = 0;
      const d = new Derrumbe({ rebote: 0.24, roce: 0.6, azar: azarFijo(5), piso: () => 0, estorbos: () => [], alChocar: (_en, _f, _r, si) => void (si && !rompio && (rompio = t)) });
      // lo mismo que hace `caida` en batalla.ts
      d.cuerpo(ts, { v: hacia.clone().multiplyScalar(0.95), w: eje.clone().multiplyScalar(2.5), dura: 1.5 });
      for (; t < 2000 && !rompio; t += 16) {
        d.vuelca(d.cuerpos[0], eje, 16);
        d.pasa(16);
        if (rompio) break;
        // nunca se queda a medias: cada cuadro está más inclinado que el anterior
        const inclinado = new Vector3(0, 1, 0).applyQuaternion(d.cuerpos[0].q).angleTo(new Vector3(0, 1, 0));
        parado = Math.max(parado, antes - inclinado);
        antes = inclinado;
      }
      assert.ok(rompio > 400 && rompio < 1440, `${forma}, rumbo ${i}: se partió a los ${rompio} ms`);
      assert.ok(antes > 1 && parado < 0.03, `${forma}, rumbo ${i}: inclinado ${antes.toFixed(2)}, para atrás ${parado.toFixed(3)}`);
    }
  }
});

test("una pieza embestida se va de espaldas, se parte sola en la losa y se queda quieta encima", async () => {
  for (const forma of ["lisa", "labrada", "tallada"] as const) for (const k of [1, 2, 3, 4, 5, 6]) {
    const g = (await formasDe(forma))[k].cuerpo, ps = parte(g, { n: 10 + k, veta: forma === "tallada" });
    g.computeBoundingBox();
    const alto = g.boundingBox!.max.y;
    for (let vez = 0; vez < 4; vez++) {
      const ts: Trozo[] = ps.map((p) => {
        const o = new Object3D();
        o.position.copy(p.c);
        return { o, puntas: p.puntas, r: p.r, arriba: p.arriba };
      });
      let t = 0, rompio = 0;
      const d = new Derrumbe({ rebote: 0.24, roce: 0.6, azar: azarFijo(99 + vez * 7), piso: () => 0, estorbos: () => [{ x: 1, z: 0, r: 0.35, alto: 1 }], alChocar: (_en, _f, _r, si) => void (si && !rompio && (rompio = t)) });
      // lo mismo que le da el peón en batalla.ts
      d.cuerpo(ts, { v: new Vector3(0, 0.3, -1.25 - alto * 0.5), w: new Vector3(1.8 * alto - 6.9, 0, 0), dura: 1.6 });
      for (; t < 5000 && !d.quieto; t += 16) d.pasa(16);
      assert.ok(rompio > 100 && rompio < 900, `${forma} ${k}: se rompió a los ${rompio} ms`);
      assert.ok(d.quieto, `pieza ${k}: sigue moviéndose a los ${t} ms`);
      for (const c of d.cuerpos) {
        const abajo = Math.min(...c.puntas.map((x) => x.clone().applyQuaternion(c.q).y + c.p.y));
        assert.ok(abajo > -0.05 && Math.hypot(c.p.x, c.p.z) < 4, `pieza ${k}: un pedazo quedó en ${c.p.toArray().map((x) => x.toFixed(2))}`);
      }
    }
  }
});
