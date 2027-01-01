/** Si el aparato no da abasto, una escena baja de a poco: primero la nitidez y al final las sombras (como en las carreras). */
import type { Escena } from "@/games/mesa3d/escena";

export class Calidad {
  private media = 16;
  private t = 0;
  private ultimo = 0;
  private peor = 0;
  nivel = 0;
  constructor(private e: Escena, private sombras: (si: boolean) => void) {}
  /** Cuánto tardó el último cuadro, en milésimas; `cada` es lo que debía tardar (las escenas quietas van más despacio a propósito). */
  cuida(ms: number, cada = 16.7) {
    this.t += ms / 1000;
    // una pausa larga (otra pestaña, una ventana encima) no es un aparato lento
    if (ms > 400) return;
    this.media += (ms - cada - this.media + 16) * 0.04;
    if (this.media < 26 || this.t - this.ultimo < 2.5) return;
    this.ultimo = this.t;
    if (!this.nivel) this.peor = this.media;
    if (this.nivel < 3) this.nivel = Math.min(3, this.nivel + (this.media > 40 ? 2 : 1));
    else {
      // si ni así corrió más, es un teléfono que no pasa de 30 cuadros (por ahorrar batería): se vuelve a lo bonito
      if (this.peor < 37 && this.media > this.peor * 0.85) this.nivel = 0;
      this.ultimo = Infinity;
    }
    this.pon();
  }
  pon() {
    const r = this.e.renderer, pr = Math.min(devicePixelRatio || 1, [2, 1.5, 1.2, 1][this.nivel]);
    if (r.getPixelRatio() !== pr) {
      r.setPixelRatio(pr);
      r.setSize(this.e.ancho, this.e.alto, false);
    }
    this.sombras(this.nivel < 3);
  }
}
