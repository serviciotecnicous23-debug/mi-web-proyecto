/** Las chispas de lo bueno (una canica que llega a casa, alguien que sube una escalera): saltan de un punto, caen y se apagan. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, PointsMaterial, type Texture, type Vector3 } from "three";
import type { Escena } from "./escena";

export function chispas(e: Escena, mancha: Texture, p: Vector3, { cuantas = 16, color = "#ffd98a", fuerza = 1, tam = 0.24, ms = 900, espera = 0 } = {}) {
  if (e.quieto) return;
  const g = new BufferGeometry(), v = new Float32Array(cuantas * 3), vel = Array.from({ length: cuantas }, () => [(Math.random() - 0.5) * 2.6 * fuerza, (1.6 + Math.random() * 2.1) * fuerza, (Math.random() - 0.5) * 2.6 * fuerza]);
  g.setAttribute("position", new BufferAttribute(v, 3));
  const m = new PointsMaterial({ map: mancha, color, size: tam, transparent: true, depthWrite: false, blending: AdditiveBlending }), o = new Points(g, m), de = p.clone();
  o.frustumCulled = false;
  o.visible = false;
  e.scene.add(o);
  e.anima(ms, (k) => {
    const t = k * 0.9;
    o.visible = true;
    vel.forEach(([a, b, c], i) => v.set([de.x + a * t, de.y + 0.1 + b * t - 3.4 * t * t, de.z + c * t], i * 3));
    g.getAttribute("position").needsUpdate = true;
    m.opacity = 1 - k * k;
  }, () => {
    o.removeFromParent();
    g.dispose();
    m.dispose();
  }, espera);
}
