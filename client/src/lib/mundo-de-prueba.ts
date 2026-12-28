// Para las pruebas que imaginan un rato de uso (cuaderno/guardado.test.ts y academia/leccion/respuesta.test.ts): un reloj que solo
// avanza cuando se le dice, y un azar que se puede repetir. No lo usa ninguna página.

export class Reloj {
  hora = 1_800_000_000_000;
  private cola: { t: number; n: number; f: () => void }[] = [];
  private n = 0;
  luego(ms: number, f: () => void) {
    const x = { t: this.hora + ms, n: this.n++, f };
    this.cola.push(x);
    return () => {
      const i = this.cola.indexOf(x);
      if (i >= 0) this.cola.splice(i, 1);
    };
  }
  espera = (ms: number) => new Promise<void>((r) => this.luego(ms, r));
  /** Pasa el tiempo, haciendo en orden lo que toca. */
  async pasan(ms: number) {
    const fin = this.hora + ms;
    for (;;) {
      await new Promise((r) => setImmediate(r));
      const sig = this.cola.filter((x) => x.t <= fin).sort((a, b) => a.t - b.t || a.n - b.n)[0];
      if (!sig) break;
      this.cola.splice(this.cola.indexOf(sig), 1);
      this.hora = Math.max(this.hora, sig.t);
      sig.f();
    }
    this.hora = fin;
  }
}

/** La misma semilla hace siempre lo mismo. */
export function azarDe(semilla: number) {
  let s = semilla >>> 0;
  const r = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { r, entre: (a: number, b: number) => a + Math.floor(r() * (b - a + 1)), uno: <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)], si: (p: number) => r() < p };
}
