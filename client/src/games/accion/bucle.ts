/**
 * La marcha de un juego de acción: cuadros fijos de un sesentavo de segundo, sea cual sea la pantalla, y la cinta de lo que hizo
 * la mano, para que el servidor repita la partida (shared/arcade/base.ts).
 */
import { CUADROS, Grabadora, partidaDe, type Estado, type Inicio, type JuegoDeAccion, type Suceso } from "@shared/arcade/base";

const MS = 1000 / CUADROS;
export class Bucle<E extends Estado> {
  /** El que está en marcha (las carreras en línea miran aquí los puntos y piden la cinta al acabarse el tiempo). */
  static actual: Bucle<any> | null = null;
  readonly e: E;
  private g = new Grabadora();
  private junto = 0;
  pausa = false;
  constructor(readonly juego: JuegoDeAccion<E>, readonly inicio: Inicio, private mano: (e: E) => number, private alPasar: (s: Suceso, e: E) => void) {
    this.e = juego.empezar(inicio);
  }
  /** Corre los cuadros que caben en `dt` milisegundos. Devuelve por dónde va el que sigue (de 0 a 1): se dibuja entre los dos. */
  corre(dt: number): number {
    const e = this.e;
    Bucle.actual = this;
    if (this.pausa || e.fin !== null) return 1;
    this.junto += Math.min(dt, 50);
    while (this.junto >= MS && e.fin === null) {
      this.junto -= MS;
      const m = this.mano(e);
      this.g.anota(m);
      this.juego.cuadro(e, m);
      const s = e.sucesos.splice(0);
      for (const x of s) this.alPasar(x, e);
    }
    return e.fin === null ? this.junto / MS : 1;
  }
  partida = () => partidaDe(this.inicio, this.g.cinta());
}
