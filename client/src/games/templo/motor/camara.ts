/**
 * Motor común del templo y la ciudad: ayudas de la cámara.
 */
import * as THREE from "three";

const rayo = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const punto = new THREE.Vector3();

/** El punto del piso (a la altura `y`) que queda bajo un toque en la pantalla (`u`, `v` de 0 a 1). */
export function haciaElPiso(camara: THREE.Camera, u: number, v: number, y: number): [number, number] | null {
  ndc.set(u * 2 - 1, -(v * 2 - 1));
  rayo.setFromCamera(ndc, camara);
  plano.constant = -y;
  const hit = rayo.ray.intersectPlane(plano, punto);
  return hit ? [hit.x, hit.z] : null;
}

/**
 * La cámara que se acerca a mirar: cuando el jugador se detiene un momento, baja y se acerca despacio a la gente, como en una
 * película; apenas camina vuelve a su sitio para que se vea por dónde va. Con «menos movimiento» se queda a media distancia.
 */
export class CamaraCerca {
  private quieto = 0;
  private v = 0;
  private readonly fija = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  /** De 0 (camina) a 1 (lleva un rato quieto). Se llama una vez por cuadro. */
  paso(dt: number, anda: boolean): number {
    if (this.fija) return 0.4;
    this.quieto = anda ? 0 : Math.min(4, this.quieto + dt);
    const meta = Math.min(1, Math.max(0, (this.quieto - 0.8) / 0.8));
    this.v += (meta - this.v) * (1 - Math.exp(-dt * (meta > this.v ? 0.9 : 2.4)));
    return this.v;
  }
}

/** Entre dos valores, según qué tan de cerca está mirando. */
/** A qué altura va el nombre de una persona: un poco sobre su cabeza. */
export const SOBRE_LA_CABEZA = 1.38;

export const entre = (lejos: number, cerca: number, k: number) => lejos + (cerca - lejos) * k;
