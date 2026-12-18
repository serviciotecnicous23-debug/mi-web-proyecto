// El dibujo en la GPU (WebGL2): cada pose ilustrada va sobre una malla que se deforma como en Live2D. El pecho respira,
// la cabeza gira desde el cuello y asiente, el cuerpo se inclina, se aplasta y se estira desde los pies, salta y se
// mece. Los parches de la cara (ojos cerrados, boca abierta) usan la misma deformación, así calzan siempre.
import type { Cuadro } from "./motor";
import type { DatosActor, DatosPose, Parche, Pose } from "./tipos";

const VS = `#version 300 es
in vec2 aPos;
in vec2 aUv;
uniform vec2 uEsc;
uniform vec2 uOrg;
uniform float uAlto;
uniform float uCuello;
uniform float uRespira;
uniform float uCabeza;
uniform float uAsiente;
uniform float uInclina;
uniform vec2 uEstira;
uniform vec2 uMueve;
uniform float uGiro;
out vec2 vUv;
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
void main() {
  vec2 p = aPos;
  float h = uAlto;
  float yn = p.y / h;
  float pecho = smoothstep(0.12, 0.42, yn) * (1.0 - smoothstep(0.58, 0.9, yn));
  p.x *= 1.0 + uRespira * 0.02 * pecho;
  p.y += uRespira * 0.009 * h * smoothstep(0.1, 0.8, yn);
  float wc = smoothstep(uCuello - 0.07 * h, uCuello + 0.05 * h, p.y);
  vec2 piv = vec2(0.0, uCuello);
  p = mix(p, piv + rot(p - piv, uCabeza), wc);
  p.y -= uAsiente * 0.05 * h * wc;
  p.x += uInclina * p.y;
  p *= uEstira;
  p = rot(p, uGiro);
  p += uMueve * h;
  gl_Position = vec4(uOrg + p * uEsc, 0.0, 1.0);
  vUv = aUv;
}`;

const FS = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uAlfa;
out vec4 color;
void main() { color = texture(uTex, vUv) * uAlfa; }`;

type Tex = { tex: WebGLTexture };
type Malla = { vao: WebGLVertexArrayObject; n: number };

/** Dónde y de qué tamaño va el personaje dentro del lienzo (en píxeles CSS). */
export type Lugar = { k: number; fx: number; fy: number; w: number; h: number; espejo: boolean };

export function hayWebGL2(): boolean {
  try {
    return typeof document !== "undefined" && !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export class LienzoGL {
  private gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private u = new Map<string, WebGLUniformLocation | null>();
  private texturas = new Map<string, Tex>();
  private cargando = new Map<string, Promise<boolean>>();
  private mallas = new Map<string, Malla>();
  perdido = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private datos: DatosActor,
    alPerder: () => void,
  ) {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "low-power" });
    if (!gl) throw new Error("sin WebGL2");
    this.gl = gl;
    this.prog = programa(gl, VS, FS);
    for (const n of ["uEsc", "uOrg", "uAlto", "uCuello", "uRespira", "uCabeza", "uAsiente", "uInclina", "uEstira", "uMueve", "uGiro", "uAlfa", "uTex"]) this.u.set(n, gl.getUniformLocation(this.prog, n));
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.perdido = true;
      alPerder();
    });
  }

  tiene(url: string) {
    return this.texturas.has(url);
  }

  /** Sube una imagen a la GPU (una sola vez por dirección). */
  cargar(url: string): Promise<boolean> {
    if (this.texturas.has(url)) return Promise.resolve(true);
    const ya = this.cargando.get(url);
    if (ya) return ya;
    const p = (async () => {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      try {
        await img.decode();
      } catch {
        return false;
      }
      if (this.perdido) return false;
      const gl = this.gl;
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.texturas.set(url, { tex });
      return true;
    })();
    this.cargando.set(url, p);
    void p.finally(() => this.cargando.delete(url));
    return p;
  }

  /** La malla de una pose (o de uno de sus parches), en el espacio del personaje: los pies en 0 y hacia arriba. */
  private malla(clave: string, dp: DatosPose, r: Parche | null): Malla {
    const ya = this.mallas.get(clave);
    if (ya) return ya;
    const x0 = (r ? r.x : 0) - dp.px;
    const x1 = (r ? r.x + r.w : dp.w) - dp.px;
    const yArriba = dp.py - (r ? r.y : 0);
    const yAbajo = dp.py - (r ? r.y + r.h : dp.h);
    const nx = r ? 4 : 12;
    const ny = r ? 4 : 16;
    const v: number[] = [];
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) {
        const u = i / nx;
        const t = j / ny;
        v.push(x0 + (x1 - x0) * u, yArriba + (yAbajo - yArriba) * t, u, t);
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i;
        idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
      }
    }
    const gl = this.gl;
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const ip = gl.getAttribLocation(this.prog, "aPos");
    const iu = gl.getAttribLocation(this.prog, "aUv");
    gl.enableVertexAttribArray(ip);
    gl.vertexAttribPointer(ip, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(iu);
    gl.vertexAttribPointer(iu, 2, gl.FLOAT, false, 16, 8);
    const e = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const m = { vao, n: idx.length };
    this.mallas.set(clave, m);
    return m;
  }

  private pieza(url: string, clave: string, dp: DatosPose, r: Parche | null, alfa: number) {
    const t = this.texturas.get(url);
    if (!t || alfa <= 0.002) return;
    const gl = this.gl;
    const m = this.malla(clave, dp, r);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.uniform1f(this.u.get("uAlfa")!, alfa);
    gl.bindVertexArray(m.vao);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  }

  dibujar(c: Cuadro, lugar: Lugar, urlPose: (p: Pose) => string, urlParche: (p: Pose, q: "ojos" | "boca") => string) {
    if (this.perdido) return;
    const gl = this.gl;
    const cv = this.canvas;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.prog);
    const u = (n: string) => this.u.get(n)!;
    const d = this.datos;
    gl.uniform2f(u("uEsc"), ((lugar.espejo ? -2 : 2) * lugar.k) / lugar.w, (2 * lugar.k) / lugar.h);
    gl.uniform2f(u("uOrg"), (lugar.fx / lugar.w) * 2 - 1, 1 - (lugar.fy / lugar.h) * 2);
    gl.uniform1f(u("uAlto"), d.alto);
    gl.uniform1f(u("uCuello"), d.alto * (1 - d.cuello));
    gl.uniform1f(u("uRespira"), c.respira);
    gl.uniform1f(u("uCabeza"), c.cabeza);
    gl.uniform1f(u("uAsiente"), c.asiente);
    gl.uniform1f(u("uInclina"), c.inclina);
    gl.uniform2f(u("uEstira"), c.sx, c.sy);
    gl.uniform2f(u("uMueve"), c.x, c.y);
    gl.uniform1f(u("uGiro"), c.giro);
    gl.uniform1i(u("uTex"), 0);
    const dp = d.poses[c.pose];
    if (dp) {
      this.pieza(urlPose(c.pose), c.pose, dp, null, 1);
      if (c.ojos && dp.ojos) this.pieza(urlParche(c.pose, "ojos"), `${c.pose}-ojos`, dp, dp.ojos, 1);
      if (c.boca && dp.boca) this.pieza(urlParche(c.pose, "boca"), `${c.pose}-boca`, dp, dp.boca, 1);
    }
    const da = c.antes ? d.poses[c.antes] : null;
    if (c.antes && da) this.pieza(urlPose(c.antes), c.antes, da, null, 1 - c.mezcla);
    gl.bindVertexArray(null);
  }

  destruir() {
    const gl = this.gl;
    for (const t of this.texturas.values()) gl.deleteTexture(t.tex);
    for (const m of this.mallas.values()) gl.deleteVertexArray(m.vao);
    gl.deleteProgram(this.prog);
    this.texturas.clear();
    this.mallas.clear();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

function programa(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
  const sh = (tipo: number, src: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "sombreador");
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "programa");
  return p;
}
