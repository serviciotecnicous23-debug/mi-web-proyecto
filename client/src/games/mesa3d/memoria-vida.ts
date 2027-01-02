/**
 * La vida de la memoria: la hoja que se dobla al darse vuelta (se levanta primero una esquina, gira y asienta) y el sitio en el aire,
 * de cara a quien mira, donde las parejas se dejan leer.
 */
import { BufferAttribute, Group, Mesh, PlaneGeometry, Quaternion, Vector3, type Material, type PerspectiveCamera } from "three";

const ESQUINA = 0.06;

export class Doblada {
  readonly g = new Group();
  private hojas: PlaneGeometry[];

  constructor(private w: number, private h: number, frente: Material, atras: Material) {
    this.hojas = [frente, atras].map((m) => {
      const g = new PlaneGeometry(w, h, 10, 10).rotateX(-Math.PI / 2), p = g.attributes.position as BufferAttribute;
      // las puntas, redondas como las de la carta
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), dx = Math.abs(x) - (w / 2 - ESQUINA), dz = Math.abs(z) - (h / 2 - ESQUINA), d = Math.hypot(dx, dz);
        if (dx > 0 && dz > 0 && d > ESQUINA) p.setXYZ(i, Math.sign(x) * (w / 2 - ESQUINA + (dx * ESQUINA) / d), 0, Math.sign(z) * (h / 2 - ESQUINA + (dz * ESQUINA) / d));
      }
      g.userData.base = p.array.slice();
      const o = new Mesh(g, m);
      o.castShadow = true;
      o.frustumCulled = false;
      this.g.add(o);
      return g;
    });
  }
  /** `de`, `a`: el ángulo de la carta (π boca abajo, 0 boca arriba). Cada punto va un poco atrasado según su sitio: por eso se dobla. */
  pon(de: number, a: number, k: number) {
    this.hojas.forEach((g, cara) => {
      const p = g.attributes.position as BufferAttribute, b = g.userData.base as Float32Array, lado = cara ? -1 : 1;
      for (let i = 0; i < p.count; i++) {
        const x = b[i * 3], z = b[i * 3 + 2], s = lado * x, atraso = 0.24 * (0.5 - s / this.w) + 0.14 * (0.5 - z / this.h);
        const t = Math.min(1, Math.max(0, (k - atraso) / (1 - 0.38))), v = de + (a - de) * (t * t * (3 - 2 * t)), c = Math.cos(v), n = Math.sin(v);
        p.setXYZ(i, s * c - lado * 0.006 * n, s * n + lado * 0.006 * c, z);
      }
      p.needsUpdate = true;
      g.computeVertexNormals();
    });
  }
  suelta() {
    this.g.removeFromParent();
    this.hojas.forEach((g) => g.dispose());
  }
}

/** El punto que se ve en el píxel (x, y), a `lejos` de la cámara: ahí van las cartas que se muestran de cara. */
export function enElAire(c: PerspectiveCamera, ancho: number, alto: number, x: number, y: number, lejos: number): Vector3 {
  const frente = c.getWorldDirection(new Vector3()), hacia = new Vector3((x / ancho) * 2 - 1, 1 - (y / alto) * 2, 0.5).unproject(c).sub(c.position).normalize();
  return hacia.multiplyScalar(lejos / hacia.dot(frente)).add(c.position);
}
/** Cuántos píxeles ocupa una unidad a esa distancia. */
export const pxPorUnidad = (c: PerspectiveCamera, alto: number, lejos: number) => alto / (2 * lejos * Math.tan((c.fov * Math.PI) / 360));
/** Así queda una carta acostada cuando se pone de pie, de cara a la cámara. */
export const deCara = (c: PerspectiveCamera) => c.quaternion.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2));
