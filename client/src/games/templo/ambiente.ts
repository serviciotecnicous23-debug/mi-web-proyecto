/**
 * Lo que se oye de fondo en Jerusalén, además de la música: los pájaros, los grillos, el mercado, el agua, el fuego…
 *
 * - Cada fondo es una grabación corta propia (`client/public/arte-juegos/v1/jerusalen/sonidos/fondo-*.m4a`) que da la
 *   vuelta sin que se note: el archivo trae la vuelta entera y un poco más, y se repite un trozo de largo exacto.
 * - Cada mundo dice su MEZCLA (cuánto de cada fondo, de 0 a 1) según el lugar, la hora y la gente. Las mezclas son
 *   cuentas puras (`mezclaDe…`), probadas en `shared/ambiente.test.ts`.
 * - Solo baja lo que se va a oír, y lo que se calla un rato deja de gastar.
 */
import { ZONAS_MUSICA } from "./banda-sonora";

/** `vuelta`: los segundos que se repiten. `nivel`: qué tan fuerte suena con la mezcla en 1. */
type DatosFondo = { vuelta: number; nivel: number };
export const FONDOS = {
  aves: { vuelta: 20, nivel: 0.42 },
  noche: { vuelta: 20, nivel: 0.28 },
  mercado: { vuelta: 20, nivel: 0.36 },
  pueblo: { vuelta: 20, nivel: 0.32 },
  taller: { vuelta: 20, nivel: 0.26 },
  ninos: { vuelta: 20, nivel: 0.26 },
  agua: { vuelta: 20, nivel: 0.3 },
  fuego: { vuelta: 20, nivel: 0.45 },
  viento: { vuelta: 20, nivel: 0.36 },
  rebano: { vuelta: 20, nivel: 0.26 },
  hogar: { vuelta: 20, nivel: 0.3 },
  lluvia: { vuelta: 20, nivel: 0.42 },
} as const satisfies Record<string, DatosFondo>;
export type Fondo = keyof typeof FONDOS;
export type Mezcla = Partial<Record<Fondo, number>>;

export const RUTA_SONIDOS = "/arte-juegos/v1/jerusalen/sonidos";
export const rutaDeFondo = (f: Fondo) => `${RUTA_SONIDOS}/fondo-${f}.m4a`;
/** Los que suenan sueltos, una vez cada tanto: el gallo del amanecer y el búho de la noche. */
export const SUELTOS = ["gallo", "buho"] as const;
export type Suelto = (typeof SUELTOS)[number];
export const rutaDeSuelto = (n: Suelto) => `${RUTA_SONIDOS}/${n}.m4a`;

// ---------------------------------------------------------------- las mezclas
const entre01 = (v: number) => Math.max(0, Math.min(1, v));
const suave = (a: number, b: number, v: number) => {
  const t = entre01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Qué tan de noche es (0 de día, 1 de noche), con su amanecer (0,2) y su atardecer (0,8) sin saltos. */
export const oscuridadDe = (hora: number) => 1 - suave(0.16, 0.24, hora) * (1 - suave(0.76, 0.84, hora));

type Rect = readonly [number, number, number, number];
/** 1 dentro del lugar, y fuera va bajando hasta 0 a esa distancia. */
export function cercaDe(x: number, z: number, r: Rect, lejos: number) {
  const dx = Math.max(r[0] - x, 0, x - r[2]), dz = Math.max(r[1] - z, 0, z - r[3]);
  return entre01(1 - Math.hypot(dx, dz) / lejos);
}

/** La ciudad: el mercado, los artesanos, los niños del patio, los pájaros y los grillos, el pozo y la lluvia. */
export function mezclaDeCiudad(o: { x: number; z: number; hora: number; gente: number; lluvia?: number; agua?: number }): Mezcla {
  const noche = oscuridadDe(o.hora), dia = 1 - noche, lluvia = entre01(o.lluvia ?? 0), seco = 1 - lluvia * 0.75;
  const mercado = cercaDe(o.x, o.z, ZONAS_MUSICA.mercado, 20), plaza = cercaDe(o.x, o.z, ZONAS_MUSICA.plaza, 26);
  return {
    mercado: dia * seco * mercado * mercado,
    pueblo: dia * seco * plaza * (1 - mercado * 0.6) * (0.25 + 0.6 * entre01(o.gente)),
    taller: dia * seco * cercaDe(o.x, o.z, ZONAS_MUSICA.siervos, 12),
    ninos: dia * seco * cercaDe(o.x, o.z, ZONAS_MUSICA.patio, 16) * 0.8,
    aves: dia * seco * (0.7 - 0.4 * plaza),
    noche: noche * (1 - lluvia * 0.8),
    viento: 0.2 + 0.25 * noche + 0.3 * lluvia,
    agua: entre01(o.agua ?? 0),
    lluvia,
  };
}

/** El templo: el pueblo en los atrios, el fuego del altar, el agua y el corral. Dentro de la casa, todo se aquieta. */
export function mezclaDelTemplo(o: { hora: number; gente: number; fuego: number; agua: number; corral: number; adentro: boolean }): Mezcla {
  const noche = oscuridadDe(o.hora), dia = 1 - noche, k = o.adentro ? 0.3 : 1;
  return {
    pueblo: k * (0.2 + 0.8 * dia) * entre01(o.gente),
    fuego: k * entre01(o.fuego),
    agua: k * entre01(o.agua),
    rebano: k * dia * entre01(o.corral),
    aves: k * dia * 0.55,
    noche: k * noche * 0.85,
    viento: k * (0.25 + 0.2 * noche),
    hogar: o.adentro ? 0.35 : 0,
  };
}

/** Por dentro: el horno de la casa y, por la ventana, la calle de día o los grillos; cada edificio con lo suyo. */
export function mezclaDeCasa(o: { edificio?: string | null; hora: number }): Mezcla {
  const noche = oscuridadDe(o.hora), dia = 1 - noche;
  if (o.edificio === "escuela") return { ninos: 0.14 * dia, aves: 0.22 * dia, hogar: 0.25, noche: 0.3 * noche };
  if (o.edificio === "palacio") return { pueblo: 0.16 * dia, agua: 0.12, hogar: 0.35, noche: 0.25 * noche };
  if (o.edificio) return { pueblo: 0.1 * dia, hogar: 0.4, viento: 0.12, noche: 0.25 * noche };
  return { hogar: 0.75, aves: 0.2 * dia, mercado: 0.05 * dia, noche: 0.4 * noche };
}

/** El huerto: pájaros y hojas de día, grillos de noche, y el pozo si está cerca. */
export function mezclaDelHuerto(o: { hora: number; agua?: number; lluvia?: number }): Mezcla {
  const noche = oscuridadDe(o.hora), dia = 1 - noche, lluvia = entre01(o.lluvia ?? 0);
  return {
    aves: dia * (1 - lluvia * 0.8),
    viento: 0.4 + 0.2 * lluvia,
    rebano: dia * 0.12 * (1 - lluvia),
    noche: noche * (1 - lluvia * 0.8),
    agua: entre01(o.agua ?? 0),
    lluvia,
  };
}

// ---------------------------------------------------------------- el que los hace sonar
type Voz = { g: GainNode; fuentes: AudioBufferSourceNode[]; meta: number; calladaDesde: number };
const MARGEN_S = 0.25;
const SE_APAGA_S = 14;

export class Ambiente {
  private bufs = new Map<string, AudioBuffer | "bajando" | "falló">();
  private voces = new Map<Fondo, Voz>();
  private fin = false;

  constructor(private ctx: AudioContext, private destino: AudioNode) {}

  /** Lo que suena ahora (para las pruebas): cada fondo con su meta. */
  get ahora(): Mezcla {
    return Object.fromEntries([...this.voces].filter(([, v]) => v.meta > 0).map(([f, v]) => [f, v.meta]));
  }

  /** La mezcla que debe oírse. Se puede pedir cada rato: solo se mueve lo que cambió. */
  poner(m: Mezcla) {
    if (this.fin) return;
    for (const f of Object.keys(FONDOS) as Fondo[]) {
      const meta = entre01(m[f] ?? 0), v = this.voces.get(f);
      if (!v) {
        if (meta > 0.02) this.encender(f, meta);
        continue;
      }
      if (Math.abs(meta - v.meta) > 0.015 || (meta < 0.02 && v.meta >= 0.02)) this.mover(f, v, meta);
      if (v.meta < 0.02 && this.ctx.currentTime - v.calladaDesde > SE_APAGA_S) this.apagar(f, v);
    }
  }

  private mover(f: Fondo, v: Voz, meta: number) {
    const t = this.ctx.currentTime;
    if (meta < 0.02 && v.meta >= 0.02) v.calladaDesde = t;
    v.meta = meta < 0.02 ? 0 : meta;
    v.g.gain.setTargetAtTime(v.meta * FONDOS[f].nivel, t, 0.9);
  }

  private encender(f: Fondo, meta: number) {
    const b = this.bufs.get(f);
    if (!b) {
      this.bajar(f, rutaDeFondo(f));
      return;
    }
    if (typeof b === "string") return;
    const ctx = this.ctx, g = ctx.createGain(), { vuelta } = FONDOS[f];
    g.gain.value = 0;
    g.connect(this.destino);
    // la misma grabación dos veces, en otro punto y a cada lado: suena ancha y tarda mucho más en repetirse
    const desde = Math.random() * vuelta;
    const fuentes = [0, 1].map((k) => {
      const s = ctx.createBufferSource();
      s.buffer = b;
      s.loop = true;
      s.loopStart = MARGEN_S;
      s.loopEnd = MARGEN_S + vuelta;
      s.playbackRate.value = k ? 0.985 : 1;
      if (ctx.createStereoPanner) {
        const lado = ctx.createStereoPanner();
        lado.pan.value = k ? 0.6 : -0.6;
        s.connect(lado).connect(g);
      } else s.connect(g);
      s.start(0, MARGEN_S + ((desde + k * vuelta * 0.43) % vuelta));
      return s;
    });
    const v: Voz = { g, fuentes, meta: 0, calladaDesde: ctx.currentTime };
    this.voces.set(f, v);
    this.mover(f, v, meta);
  }

  private apagar(f: Fondo, v: Voz) {
    for (const s of v.fuentes) {
      s.stop();
      s.disconnect();
    }
    v.g.disconnect();
    this.voces.delete(f);
  }

  private bajar(clave: string, ruta: string) {
    this.bufs.set(clave, "bajando");
    void fetch(ruta)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((d) => new Promise<AudioBuffer>((ok, mal) => void this.ctx.decodeAudioData(d, ok, mal)))
      .then((b) => void this.bufs.set(clave, b))
      .catch(() => {
        // sin red: se vuelve a probar dentro de un rato
        this.bufs.set(clave, "falló");
        setTimeout(() => void this.bufs.delete(clave), 25_000);
      });
  }

  /** Baja un sonido suelto antes de que le toque, para que esté listo (el gallo canta una sola vez, al amanecer). */
  preparar(nombre: Suelto) {
    if (!this.fin && !this.bufs.has(nombre)) this.bajar(nombre, rutaDeSuelto(nombre));
  }

  /** Un sonido suelto, una vez (el gallo del amanecer, un búho lejano). Si todavía no bajó, baja y queda para la próxima. */
  suelto(nombre: Suelto, nivel: number) {
    this.preparar(nombre);
    const b = this.bufs.get(nombre);
    if (this.fin || !b || typeof b === "string") return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = b;
    g.gain.value = nivel;
    s.connect(g).connect(this.destino);
    s.onended = () => g.disconnect();
    s.start();
  }

  dispose() {
    this.fin = true;
    for (const [f, v] of [...this.voces]) this.apagar(f, v);
    this.bufs.clear();
  }
}
