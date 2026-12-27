/**
 * Cómo se ve cada cosa del mercado antes de comprarla (pedido de Luis: «yo nada más he comprado una alfombra, no sé
 * cómo se ven las demás cosas»): una foto en 3D de cada mueble, adorno y prenda (la ropa, puesta en un personaje).
 * Se sacan de a una con un dibujante aparte (un solo lienzo pequeño), cuando el navegador está libre, y se guardan
 * mientras dura la visita.
 */
import * as THREE from "three";
import { construirMueble } from "./muebles3d";
import { construirAdornoSuelto } from "../ciudad/escenario";
import { Figure, newRig } from "../three/characters";
import { articulo, coloresDeIds, ranuraDe, type Ranura } from "@shared/mercado";
import { cerrarDibujante, nuevoDibujante } from "../three/dibujantes";
import { pedirMateriales } from "../three/follaje";
import { sobreVacio } from "../three/llamas";
import { sinFuegos } from "../three/luces";

const TAM = 320;
/** La ropa se retrata de frente y de cerca, cada prenda donde va: a qué altura se mira y cuánto cabe en la foto. */
const ENCUADRE: Record<Ranura, { y: number; alto: number }> = {
  tunica: { y: 0.57, alto: 1.36 },
  manto: { y: 0.57, alto: 1.36 },
  faja: { y: 0.58, alto: 0.82 },
  cabeza: { y: 0.92, alto: 0.6 },
  pies: { y: 0.15, alto: 0.46 },
  mano: { y: 0.6, alto: 1.42 },
  bolsa: { y: 0.55, alto: 0.86 },
};
let dibujante: THREE.WebGLRenderer | null = null;
let escena: THREE.Scene | null = null;
let camara: THREE.PerspectiveCamera | null = null;
const fotos = new Map<string, string | null>();
const pedidos = new Map<string, Promise<string | null>>();
let cola: Promise<unknown> = Promise.resolve();
let descanso: ReturnType<typeof setTimeout> | undefined;

/** Un rato después de la última foto se cierra el dibujante: un teléfono aguanta pocos a la vez. */
function cerrarLuego() {
  clearTimeout(descanso);
  descanso = setTimeout(() => {
    if (dibujante) cerrarDibujante(dibujante);
    dibujante = escena = camara = null;
  }, 4000);
}

function preparar() {
  if (dibujante) return;
  dibujante = nuevoDibujante({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  dibujante.setPixelRatio(1);
  dibujante.setSize(TAM, TAM, false);
  dibujante.outputColorSpace = THREE.SRGBColorSpace;
  dibujante.toneMapping = THREE.ACESFilmicToneMapping;
  dibujante.toneMappingExposure = 1.15;
  dibujante.setClearColor(0x000000, 0);
  escena = new THREE.Scene();
  escena.add(new THREE.HemisphereLight("#fff4dc", "#6d5a44", 1.4));
  const sol = new THREE.DirectionalLight("#fff1d6", 2.2);
  sol.position.set(3, 5, 4);
  const contra = new THREE.DirectionalLight("#a9c4ff", 0.7);
  contra.position.set(-4, 3, -3);
  escena.add(sol, contra);
  camara = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
}

/** El modelo de un artículo (null si no tiene: semillas y letrero se quedan con su dibujo). */
async function modelo(id: string): Promise<{ obj: THREE.Object3D; liberar: () => void; ranura?: Ranura } | null> {
  const a = articulo(id);
  if (!a) return null;
  if (a.categoria === "mueble") {
    const g = construirMueble(id);
    return g ? { obj: g, liberar: () => g.traverse((o) => (o as THREE.Mesh).geometry?.dispose()) } : null;
  }
  if (a.categoria === "adorno") {
    const g = construirAdornoSuelto(id);
    return { obj: g, liberar: () => g.traverse((o) => (o as THREE.Mesh).geometry?.dispose()) };
  }
  if (a.categoria === "ropa" && a.color) {
    // la prenda puesta en un aprendiz, un poco de lado para que se vea (de pies a cabeza: la túnica, el turbante o el
    // velo, las sandalias, el cayado o el rollo, el zurrón; el manto y la faja, con su orla de oro si son finos)
    const f = new Figure("aprendiz");
    f.posando = true;
    const ranura = ranuraDe(a);
    f.setRopa(ranura ? coloresDeIds({ [ranura]: id }) : null);
    const r = newRig(0, 0);
    r.yaw = ranura === "bolsa" ? -0.35 : 0.5;
    r.t = 0;
    f.update(r);
    await f.listo();
    if (!f.dibujado) {
      f.dispose();
      throw new Error("sin conexión");
    }
    return { obj: f.root, liberar: () => f.dispose(), ranura: ranura ?? undefined };
  }
  return null;
}

/** La foto y si salió con las pinturas puestas (sin conexión sale lisa: esa no se guarda). */
async function sacar(id: string): Promise<{ url: string | null; entera: boolean }> {
  const entera = await pedirMateriales();
  const m = await modelo(id);
  if (!m) return { url: null, entera: true };
  clearTimeout(descanso);
  preparar();
  const e = escena!, cam = camara!, d = dibujante!;
  e.add(m.obj);
  m.obj.updateMatrixWorld(true);
  // la cámara se acomoda al tamaño de la cosa: tres cuartos, un poco desde arriba
  let centro: THREE.Vector3, dist: number, dir: THREE.Vector3;
  if (m.ranura) {
    const e = ENCUADRE[m.ranura];
    centro = new THREE.Vector3(0, e.y, 0);
    dist = e.alto / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    dir = new THREE.Vector3(0.3, m.ranura === "pies" ? 0.42 : 0.15, 0.94).normalize();
  } else {
    const caja = new THREE.Box3().setFromObject(m.obj);
    centro = caja.getCenter(new THREE.Vector3());
    const radio = Math.max(0.15, caja.getSize(new THREE.Vector3()).length() / 2);
    dist = (radio / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2))) * 1.02;
    dir = new THREE.Vector3(0.62, 0.55, 0.85).normalize();
  }
  cam.position.copy(centro).addScaledVector(dir, dist);
  cam.near = dist / 20;
  cam.far = dist * 4;
  cam.updateProjectionMatrix();
  cam.lookAt(centro);
  // siempre con la misma luz, sin los fuegos del lugar donde se está (three/luces.ts)
  sinFuegos(() => sobreVacio(() => d.render(e, cam)));
  const url = d.domElement.toDataURL("image/png");
  e.remove(m.obj);
  m.liberar();
  cerrarLuego();
  return { url, entera };
}

/** La foto de un artículo (data URL), o null si no tiene modelo. Se sacan de a una, sin trabar la pantalla. */
export function vistaDe(id: string): Promise<string | null> {
  if (fotos.has(id)) return Promise.resolve(fotos.get(id) ?? null);
  const ya = pedidos.get(id);
  if (ya) return ya;
  const p = (cola = cola.then(
    () =>
      new Promise<string | null>((listo) => {
        const hacer = async () => {
          let url: string | null = null;
          try {
            const foto = await sacar(id);
            url = foto.url;
            if (foto.entera) fotos.set(id, url);
            else pedidos.delete(id);
          } catch (err) {
            // si fue la conexión, la próxima vez que se mire se intenta de nuevo
            console.warn("[vistas] no se pudo dibujar", id, err);
            pedidos.delete(id);
          }
          listo(url);
        };
        const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
        if (ric) ric(() => void hacer(), { timeout: 300 });
        else setTimeout(() => void hacer(), 16);
      }),
  )) as Promise<string | null>;
  pedidos.set(id, p);
  return p;
}
