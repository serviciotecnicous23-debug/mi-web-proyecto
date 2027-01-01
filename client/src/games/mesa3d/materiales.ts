/** Las piedras, maderas y metales de las mesas 3D: fotos de textura pintadas aquí (docs/arte-de-los-juegos.md) y sus brillos. */
import { CanvasTexture, Color, FrontSide, MeshPhysicalMaterial, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, TextureLoader, type Material, type MeshStandardMaterialParameters, type Texture } from "three";

export const ARTE3D = "/arte-juegos/v1/mesa3d/";
type Tela = "travertino" | "basalto" | "pizarra" | "caliza" | "nogal" | "cedro" | "roble" | "marmol" | "lino" | "fieltro";

/** Los materiales de una mesa: cada textura se baja una vez y todo se suelta junto al salir. */
export class Materiales {
  private telas = new Map<string, Texture>();
  private hechos = new Map<string, Material>();
  private bajando: Promise<unknown>[] = [];
  private lector = new TextureLoader();

  tela(n: Tela): Texture {
    let t = this.telas.get(n);
    if (!t) {
      this.bajando.push(new Promise<void>((si) => (t = this.lector.load(`${ARTE3D}t-${n}.webp`, () => si(), undefined, () => si()))));
      t!.wrapS = t!.wrapT = RepeatWrapping;
      t!.colorSpace = SRGBColorSpace;
      t!.anisotropy = 8;
      this.telas.set(n, t!);
    }
    return t!;
  }
  private uno<T extends Material>(clave: string, haz: () => T): T {
    if (!this.hechos.has(clave)) this.hechos.set(clave, haz());
    return this.hechos.get(clave) as T;
  }
  /** Piedra o madera: la foto da el color y el relieve fino. `pulido` de 0 (mate) a 1 (espejo). */
  de(n: Tela, { tinte = "#ffffff", pulido = 0.45, relieve = 0.5, barniz = 0, sombras = false }: { tinte?: string; pulido?: number; relieve?: number; barniz?: number; sombras?: boolean } = {}) {
    return this.uno([n, tinte, pulido, relieve, barniz, sombras].join(), () => {
      const map = this.tela(n);
      const p: MeshStandardMaterialParameters = { map, bumpMap: map, bumpScale: relieve, color: new Color(tinte), roughness: 1 - pulido, metalness: 0, vertexColors: sombras };
      return barniz ? new MeshPhysicalMaterial({ ...p, clearcoat: barniz, clearcoatRoughness: 0.18 }) : new MeshStandardMaterial(p);
    });
  }
  liso(tinte: string, { pulido = 0.6, barniz = 0, sombras = false }: { pulido?: number; barniz?: number; sombras?: boolean } = {}) {
    return this.uno([1, tinte, pulido, barniz, sombras].join(), () => new MeshPhysicalMaterial({ color: new Color(tinte), roughness: 1 - pulido, clearcoat: barniz, clearcoatRoughness: 0.12, vertexColors: sombras }));
  }
  /** Metal cepillado: el brillo sigue la veta de una madera fina. Con `puro` menor que 1 no se apaga donde refleja lo oscuro. */
  metal(tinte: string, { pulido = 0.68, sombras = false, puro = 1 }: { pulido?: number; sombras?: boolean; puro?: number } = {}) {
    return this.uno([2, tinte, pulido, sombras, puro].join(), () => {
      const veta = this.tela("roble");
      return new MeshStandardMaterial({ color: new Color(tinte), metalness: puro, roughness: 1 - pulido, bumpMap: veta, bumpScale: 0.14, vertexColors: sombras });
    });
  }
  /** Vidrio: casi transparente de frente y brillante en los cantos (sin calcular lo que hay detrás: así va bien en el teléfono). */
  vidrio(tinte: string, denso = 0.2) {
    return this.uno([3, tinte, denso].join(), () => {
      const m = new MeshPhysicalMaterial({ color: new Color(tinte), roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 1, envMapIntensity: 2.6, side: FrontSide, depthWrite: true });
      m.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(
          "#include <opaque_fragment>",
          `float canto = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 1.6);
           float brillo = clamp(max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)) - 0.35, 0.0, 1.0);
           diffuseColor.a = clamp(${denso.toFixed(2)} + canto * 0.62 + brillo * 0.7, 0.0, 0.97);
           #include <opaque_fragment>`,
        );
      };
      // cada densidad con su programa: sin esto, todas salían con la primera que se dibujara
      m.customProgramCacheKey = () => `vidrio${denso}`;
      return m;
    });
  }
  /** Cuando ya bajaron todas las fotos pedidas. */
  listas = () => Promise.all(this.bajando);
  suelta() {
    this.hechos.forEach((m) => m.dispose());
    this.telas.forEach((t) => t.dispose());
  }
}

/** Una mancha redonda y suave (la sombra bajo cada pieza, el aviso del jaque). */
export function redondel(dentro: string, afuera: string): Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const k = c.getContext("2d")!;
  const g = k.createRadialGradient(64, 64, 8, 64, 64, 63);
  g.addColorStop(0, dentro);
  g.addColorStop(0.45, dentro.replace(/[\d.]+\)$/, (a) => `${parseFloat(a) * 0.62})`));
  g.addColorStop(1, afuera);
  k.fillStyle = g;
  k.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Un cuadro oscuro de orillas suaves: la sombra que deja un tablero apoyado en la mesa. */
export function sombraCuadrada(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  x.shadowColor = "rgba(0,0,0,.95)";
  x.shadowBlur = 20;
  x.shadowOffsetX = 400;
  x.fillRect(-376, 24, 80, 80);
  return new CanvasTexture(c);
}
