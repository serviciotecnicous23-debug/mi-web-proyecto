/**
 * Las dos piezas del sonido por la página (relevo.ts) que trabajan en el hilo del sonido. Este archivo va a la web tal cual, sin
 * armar: nada de `import` ni de tipos. La Cabina tiene las mismas (avivando-el-fuego-radio-theme, fuente/relevo.js).
 */

/** «af-toma»: junta lo que entra y lo entrega cada 40 milésimas, en un solo canal. */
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
    if (!this.va) return true;
    const a = entrada[0], b = entrada[1], n = a ? a.length : 128;
    for (let k = 0; k < n; k++) {
      this.junta[this.i++] = a ? (b ? (a[k] + b[k]) / 2 : a[k]) : 0;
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
 * «af-suena»: lo que llega por la red viene a tropezones. Guarda un colchón antes de sonar, que crece si se quedó corto. Como puede
 * traer música, no cambia la velocidad: si se atrasa de más, salta a lo último en un instante, con un cruce que no se nota.
 */
const GUARDA = 1 << 17;
class Suena extends AudioWorkletProcessor {
  constructor() {
    super();
    this.b = new Float32Array(GUARDA);
    this.llega = 0;
    this.va = 0;
    this.colchon = sampleRate * 0.14;
    this.suena = false;
    this.sube = 0;
    this.bien = 0;
    this.salto = -1;
    this.cruce = 0;
    this.port.onmessage = ({ data }) => {
      for (let k = 0; k < data.length; k++) this.b[this.llega++ & (GUARDA - 1)] = data[k];
      if (this.llega - this.va > GUARDA - 4096) this.va = this.llega - this.colchon;
    };
  }
  process(_, [salida]) {
    const o = salida[0], M = GUARDA - 1, hay = this.llega - this.va;
    if (!this.suena) {
      if (hay < this.colchon) return true;
      this.suena = true;
      this.sube = 0;
    }
    // lleva un buen rato con más de la cuenta guardado: salta a lo de ahora
    if (this.cruce <= 0 && hay > this.colchon * 2 + sampleRate * 0.06) {
      this.salto = this.llega - Math.round(this.colchon);
      this.cruce = 1;
    }
    for (let k = 0; k < o.length; k++) {
      const queda = this.llega - this.va;
      if (queda < 1) {
        this.colchon = Math.min(sampleRate * 0.6, this.colchon * 1.35);
        this.suena = false;
        this.bien = 0;
        this.cruce = 0;
        break;
      }
      let x = this.b[this.va++ & M];
      if (this.cruce > 0) {
        x = x * this.cruce + this.b[this.salto++ & M] * (1 - this.cruce);
        this.cruce -= 1 / 480;
        if (this.cruce <= 0) this.va = this.salto;
      }
      this.sube = Math.min(1, this.sube + 0.005);
      o[k] = x * Math.min(this.sube, queda / 200);
    }
    this.bien += o.length;
    if (this.bien > sampleRate * 20) {
      this.bien = 0;
      this.colchon = Math.max(sampleRate * 0.1, this.colchon * 0.9);
    }
    return true;
  }
}

registerProcessor("af-toma", Toma);
registerProcessor("af-suena", Suena);
