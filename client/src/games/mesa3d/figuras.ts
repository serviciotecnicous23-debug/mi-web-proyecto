/**
 * Las figuras talladas (de una pintura a su forma 3D, con H/figuras-3d.sh y H/empaca-figuras.*): van apretadas en un solo archivo
 * por juego, con la sombra de sus huecos en el color de cada punto. Cada una llega con su base en y = 0.
 */
import { BufferAttribute, BufferGeometry } from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

type Tallada = { nombre: string; vertices: number; indices: number; escala: [number, number, number, number]; en: [number, number, number, number]; /** Trae partes que cambian de color o se mueven (las patas de un caballo): `marca` dice cuál es cada punto y `pesa`, cuánto lo mueve. */ zonas?: number };
const yaEstan = new Map<string, Promise<Map<string, BufferGeometry>>>();

/** `url` sin la extensión: hay un .json con las medidas y un .bin con los puntos. Si falla, la próxima vez se pide otra vez. */
export function cargaFiguras(url: string): Promise<Map<string, BufferGeometry>> {
  const ya = yaEstan.get(url);
  if (ya) return ya;
  const va = (async () => {
    const [lista, datos] = await Promise.all([fetch(`${url}.json`).then((r) => r.json() as Promise<Tallada[]>), fetch(`${url}.bin`).then((r) => r.arrayBuffer()), MeshoptDecoder.ready]);
    const m = new Map<string, BufferGeometry>();
    for (const t of lista) {
      const [a, b, c, d] = t.en;
      const v = new Uint8Array(t.vertices * 12), ix = new Uint8Array(t.indices * 4);
      MeshoptDecoder.decodeVertexBuffer(v, t.vertices, 12, new Uint8Array(datos, a, b));
      MeshoptDecoder.decodeIndexBuffer(ix, t.indices, 4, new Uint8Array(datos, c, d));
      const pos = new Float32Array(t.vertices * 3), nor = new Float32Array(t.vertices * 3), col = new Float32Array(t.vertices * 3);
      const q = new Uint16Array(v.buffer), o = new Int8Array(v.buffer), marca = t.zonas ? new Float32Array(t.vertices) : null, pesa = t.zonas ? new Float32Array(t.vertices) : null;
      for (let i = 0; i < t.vertices; i++) {
        for (let k = 0; k < 3; k++) {
          pos[i * 3 + k] = t.escala[k] + (q[i * 6 + k] / 65535) * t.escala[3];
          nor[i * 3 + k] = o[i * 12 + 8 + k] / 127;
          col[i * 3 + k] = v[i * 12 + 6] / 255;
        }
        if (marca && pesa) (marca[i] = v[i * 12 + 7]), (pesa[i] = Math.max(0, o[i * 12 + 11]) / 127);
      }
      const g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(pos, 3));
      g.setAttribute("normal", new BufferAttribute(nor, 3));
      g.setAttribute("color", new BufferAttribute(col, 3));
      if (marca && pesa) g.setAttribute("marca", new BufferAttribute(marca, 1)).setAttribute("pesa", new BufferAttribute(pesa, 1));
      g.setIndex(new BufferAttribute(new Uint32Array(ix.buffer), 1));
      m.set(t.nombre, g);
    }
    return m;
  })();
  yaEstan.set(url, va);
  va.catch(() => yaEstan.delete(url));
  return va;
}
