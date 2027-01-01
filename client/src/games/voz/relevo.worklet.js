/**
 * Las dos piezas de la voz por la página que trabajan en el hilo del sonido (relevo.ts). Este archivo va a la web tal cual, sin armar:
 * nada de `import` ni de tipos.
 */

/** «voz-toma»: junta lo que oye el micrófono y lo entrega cada 40 milésimas, mientras alguien lo necesite. */
class Toma extends AudioWorkletProcessor {
  constructor() {
    super();
    this.junta = new Float32Array(Math.round(sampleRate * 0.04));
    this.i = 0;
    this.va = false;
    this.port.onmessage = (e) => {
      if (this.va !== e.data) this.i = 0;
      this.va = e.data;
    };
  }
  process([entrada]) {
    const x = entrada[0];
    if (this.va && x)
      for (let k = 0; k < x.length; k++) {
        this.junta[this.i++] = x[k];
        if (this.i < this.junta.length) continue;
        const lleno = this.junta;
        this.junta = new Float32Array(lleno.length);
        this.i = 0;
        this.port.postMessage(lleno, [lleno.buffer]);
      }
    return true;
  }
}

/**
 * «voz-suena»: la voz de una persona. Lo que llega por la red viene a tropezones: se guarda un colchón antes de empezar, que crece si
 * se quedó corto y mengua cuando todo va bien. Si se atrasa, suena un poquito más rápido; si se atrasa mucho, salta a lo último.
 * Recibe el sonido (Float32Array), o `null` cuando la persona se calló. Avisa `true` al empezar a sonar y `false` al terminar.
 */
const GUARDA = 1 << 17;
class Suena extends AudioWorkletProcessor {
  constructor() {
    super();
    this.b = new Float32Array(GUARDA);
    this.llega = 0;
    this.va = 0;
    this.minimo = sampleRate * 0.1;
    this.colchon = sampleRate * 0.13;
    this.suena = false;
    this.fin = false;
    this.sube = 0;
    this.paso = 1;
    this.bien = 0;
    this.port.onmessage = ({ data }) => {
      if (!data) return void (this.fin = true);
      this.fin = false;
      for (let k = 0; k < data.length; k++) this.b[this.llega++ & (GUARDA - 1)] = data[k];
      if (this.llega - this.va > sampleRate * 1.2) {
        this.va = this.llega - this.colchon;
        this.sube = 0;
      }
    };
  }
  process(_, [salida]) {
    const o = salida[0], hay = this.llega - this.va;
    if (!this.suena) {
      if (hay < this.colchon && !(this.fin && hay > 1)) return true;
      this.suena = true;
      this.sube = 0;
      this.paso = 1;
      this.port.postMessage(true);
    }
    // (el ritmo cambia de a poquito, para que no se note en el tono)
    const quiere = hay > this.colchon * 2.2 ? 1.06 : hay > this.colchon * 1.5 ? 1.02 : hay < this.colchon * 0.4 && !this.fin ? 0.98 : 1;
    this.paso += (quiere - this.paso) * 0.03;
    for (let k = 0; k < o.length; k++) {
      const queda = this.llega - this.va;
      if (queda < 2) {
        // se acabó: si no fue porque se calló, la próxima vez se guarda más
        if (!this.fin) this.colchon = Math.min(sampleRate * 0.6, this.colchon * 1.35);
        this.va = this.llega;
        this.suena = this.fin = false;
        this.bien = 0;
        this.port.postMessage(false);
        return true;
      }
      const j = Math.floor(this.va), a = this.b[j & (GUARDA - 1)], z = this.b[(j + 1) & (GUARDA - 1)];
      this.sube = Math.min(1, this.sube + 0.005);
      o[k] = (a + (z - a) * (this.va - j)) * Math.min(this.sube, queda / 200);
      this.va += this.paso;
    }
    this.bien += o.length;
    if (this.bien > sampleRate * 10) {
      this.bien = 0;
      this.colchon = Math.max(this.minimo, this.colchon * 0.85);
    }
    return true;
  }
}

registerProcessor("voz-toma", Toma);
registerProcessor("voz-suena", Suena);
