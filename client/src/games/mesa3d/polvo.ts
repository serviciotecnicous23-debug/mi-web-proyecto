/** El polvo de una mesa: la piedra que se arrastra, el golpe, los pedazos que caen. Todo va en un solo dibujo, con cada mota a su tamaño. */
import { BufferAttribute, BufferGeometry, Color, NormalBlending, Points, ShaderMaterial, Vector3 } from "three";
import type { Escena } from "./escena";

export type Soplo = { cuantas?: number; color?: string; /** De qué tan lejos del centro sale. */ radio?: number; fuerza?: number; sube?: number; tam?: number; ms?: number; /** Un anillo que se abre por el piso. */ anillo?: boolean; /** Da vueltas alrededor. */ giro?: number; denso?: number };
const N = 190;

export class Polvo {
  private o: Points;
  private m: ShaderMaterial;
  private p = new Float32Array(N * 3);
  private tono = new Float32Array(N * 3);
  private dato = new Float32Array(N * 3); // tamaño, cuánto se ve, semilla
  private v = new Float32Array(N * 3);
  private vida = new Float32Array(N * 5); // lo que lleva, lo que dura, tamaño, lo denso, la vuelta
  private centro = new Float32Array(N * 2);
  private sig = 0;
  private vivas = 0;
  /** Hay polvo nuevo: alguien tiene que moverlo (`pasa`) en cada cuadro hasta que se asiente. */
  alEchar: () => void = () => {};

  constructor(private e: Escena) {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(this.p, 3)).setAttribute("tono", new BufferAttribute(this.tono, 3)).setAttribute("dato", new BufferAttribute(this.dato, 3));
    this.m = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: NormalBlending, uniforms: { escala: { value: 1 } },
      vertexShader: `attribute vec3 tono; attribute vec3 dato; uniform float escala; varying vec3 vT; varying vec2 vD;
        void main(){ vT=tono; vD=dato.yz; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=dato.x*escala/-mv.z;
          // un poco hacia la cámara, para que el piso no corte la mota a la mitad
          vec4 c=projectionMatrix*vec4(mv.xy,mv.z+min(.8,dato.x),1.); gl_Position.z=c.z/c.w*gl_Position.w; }`,
      fragmentShader: `varying vec3 vT; varying vec2 vD;
        void main(){ vec2 p=gl_PointCoord-.5; float d=length(p)*2.; float s=vD.y*6.28; vec2 q=mat2(cos(s),-sin(s),sin(s),cos(s))*p;
          float a=smoothstep(1.,.12,d)*(.72+.28*sin(q.x*11.+s)*sin(q.y*9.-s))*vD.x; if(a<.004) discard;
          gl_FragColor=vec4(vT*(.82+.3*q.y),a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.o = new Points(g, this.m);
    this.o.frustumCulled = false;
    this.o.visible = false;
    this.o.renderOrder = 5;
    e.scene.add(this.o);
  }
  /** Para que el primer golpe no se trabe: el teléfono prepara el dibujo antes de que haga falta. */
  prepara() {
    this.o.visible = true;
    this.e.renderer.compile(this.o, this.e.camara, this.e.scene);
    this.o.visible = this.vivas > 0;
  }

  echa(en: Vector3, { cuantas = 10, color = "#cfc2ae", radio = 0.16, fuerza = 0.7, sube = 0.5, tam = 0.5, ms = 900, anillo = false, giro = 0, denso = 0.5 }: Soplo = {}) {
    if (this.e.quieto) return;
    const c = new Color(color);
    for (let k = 0; k < cuantas; k++) {
      const i = this.sig, a = ((k + Math.random()) / cuantas) * Math.PI * 2, r = anillo ? radio : radio * Math.sqrt(Math.random()), f = fuerza * (anillo ? 0.8 + Math.random() * 0.4 : 0.25 + Math.random());
      this.sig = (this.sig + 1) % N;
      this.p.set([en.x + Math.cos(a) * r, Math.max(0.04, en.y + (anillo ? 0.03 : (Math.random() - 0.3) * radio)), en.z + Math.sin(a) * r], i * 3);
      this.v.set([Math.cos(a) * f, sube * (0.3 + Math.random() * 0.9), Math.sin(a) * f], i * 3);
      const t = 0.9 + Math.random() * 0.2;
      this.tono.set([c.r * t, c.g * t, c.b * t], i * 3);
      this.vida.set([0, ms * (0.65 + Math.random() * 0.6), tam * (0.6 + Math.random() * 0.8), denso * (0.6 + Math.random() * 0.6), giro], i * 5);
      this.centro.set([en.x, en.z], i * 2);
      this.dato.set([0, 0, Math.random()], i * 3);
    }
    this.vivas = Math.min(N, this.vivas + cuantas);
    this.alEchar();
  }
  /** Un paso de `dt` milisegundos. Devuelve si todavía queda polvo en el aire. */
  pasa(dt: number): boolean {
    if (!this.vivas) return false;
    const s = dt / 1000, freno = Math.exp(-2.6 * s), { p, v, vida, dato, centro } = this;
    let n = 0;
    for (let i = 0; i < N; i++) {
      const dura = vida[i * 5 + 1];
      if (!dura) continue;
      const t = (vida[i * 5] += dt), k = t / dura;
      if (k >= 1) {
        vida[i * 5 + 1] = dato[i * 3] = dato[i * 3 + 1] = 0;
        continue;
      }
      n++;
      for (let j = 0; j < 3; j++) {
        p[i * 3 + j] += v[i * 3 + j] * s;
        v[i * 3 + j] *= freno;
      }
      const g = vida[i * 5 + 4] * s * (1 - k);
      if (g) {
        const x = p[i * 3] - centro[i * 2], z = p[i * 3 + 2] - centro[i * 2 + 1];
        p[i * 3] = centro[i * 2] + x * Math.cos(g) + z * Math.sin(g);
        p[i * 3 + 2] = centro[i * 2 + 1] - x * Math.sin(g) + z * Math.cos(g);
      }
      dato[i * 3] = vida[i * 5 + 2] * (0.45 + 0.85 * Math.sqrt(k));
      dato[i * 3 + 1] = vida[i * 5 + 3] * Math.min(1, k * 9) * (1 - k) ** 1.5;
    }
    this.vivas = n;
    this.o.visible = n > 0;
    this.m.uniforms.escala.value = this.e.renderer.domElement.height * 0.5 * this.e.camara.projectionMatrix.elements[5];
    for (const a of ["position", "tono", "dato"]) this.o.geometry.getAttribute(a).needsUpdate = true;
    return n > 0;
  }
  suelta() {
    this.o.removeFromParent();
    this.o.geometry.dispose();
    this.m.dispose();
  }
}
