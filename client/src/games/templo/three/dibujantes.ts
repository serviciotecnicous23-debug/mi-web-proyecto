/**
 * Los dibujantes (WebGLRenderer) de los mundos del juego y lo que comparten entre ellos: los materiales, las pinturas, las
 * hojas y la gente.
 *
 * three deja en cada material, textura y forma un aviso por cada dibujante que lo usó, y ese aviso guarda al dibujante entero.
 * Lo propio de un mundo se va con él; lo compartido no se suelta nunca, así que cada casa que se visitaba dejaba su dibujante
 * en la memoria, y un teléfono aguanta pocos a la vez. Aquí se anota de quién es cada aviso: al cerrar un mundo se quitan los
 * suyos, sin tocar los de los demás (la ciudad, que duerme mientras se está en una casa, sigue con todo listo).
 */
import * as THREE from "three";

type Compartible = THREE.Material | THREE.Texture | THREE.BufferGeometry;
type Aviso = (e: { type: "dispose"; target: Compartible }) => void;
type ConAvisos = { addEventListener(tipo: string, f: Aviso): void; removeEventListener(tipo: string, f: Aviso): void };

const avisos = new WeakMap<THREE.WebGLRenderer, Map<Compartible, Set<Aviso>>>();
const duenos = new WeakMap<Aviso, THREE.WebGLRenderer>();
const anotados = new WeakSet<Compartible>();
let dibujando: THREE.WebGLRenderer | null = null;

/**
 * Marca lo que usan varios mundos o toda una ciudad (un material del juego, una pintura, el modelo de una persona). `liberar` y
 * `disposeWorld` no lo sueltan: si se soltara al cambiar una casa, la tarjeta borraría su programa y habría que armarlo otra vez
 * a mitad del paso, porque el resto lo sigue usando.
 */
export function compartido<T extends Compartible>(c: T): T {
  c.userData.compartido = true;
  if (anotados.has(c)) return c;
  anotados.add(c);
  const o = c as unknown as ConAvisos;
  const poner = o.addEventListener, quitar = o.removeEventListener;
  o.addEventListener = (tipo, f) => {
    if (tipo === "dispose" && dibujando) {
      let suyos = avisos.get(dibujando);
      if (!suyos) avisos.set(dibujando, (suyos = new Map()));
      const lista = suyos.get(c);
      if (lista) lista.add(f);
      else suyos.set(c, new Set([f]));
      duenos.set(f, dibujando);
    }
    poner.call(o, tipo, f);
  };
  o.removeEventListener = (tipo, f) => {
    const dueno = tipo === "dispose" ? duenos.get(f) : undefined;
    if (dueno) avisos.get(dueno)?.get(c)?.delete(f);
    quitar.call(o, tipo, f);
  };
  return c;
}

// los brillos (Sprite) de todos los mundos usan una sola forma, que guarda three
compartido(new THREE.Sprite().geometry);

/** Un dibujante nuevo. Se cierra con `cerrarDibujante`. */
export function nuevoDibujante(o: THREE.WebGLRendererParameters): THREE.WebGLRenderer {
  const r = new THREE.WebGLRenderer(o);
  const dibujar = r.render;
  r.render = (escena: THREE.Object3D, camara: THREE.Camera) => {
    const antes = dibujando;
    dibujando = r;
    try {
      dibujar.call(r, escena, camara);
    } finally {
      dibujando = antes;
    }
  };
  return r;
}

/**
 * Quita las copias que este dibujante tiene en la tarjeta de lo compartido (de todo, o solo de `cuales`). Lo que vuelva a usar se
 * arma otra vez en el cuadro siguiente.
 */
export function soltarCopias(r: THREE.WebGLRenderer, cuales?: Compartible[]) {
  const suyos = avisos.get(r);
  if (!suyos) return;
  for (const c of cuales ?? [...suyos.keys()]) {
    for (const f of [...(suyos.get(c) ?? [])]) f({ type: "dispose", target: c });
    suyos.delete(c);
  }
}

/** Cierra un dibujante sin dejar nada suyo en lo que comparten los demás. */
export function cerrarDibujante(r: THREE.WebGLRenderer) {
  soltarCopias(r);
  r.dispose();
  r.forceContextLoss();
}
