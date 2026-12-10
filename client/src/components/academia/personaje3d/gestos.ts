// Los gestos hechos a mano (v3): orar, alabar, saludar, aplaudir y la reverencia.
//
// La biblioteca de animaciones no los trae, así que se arman encima de la animación de reposo moviendo los huesos:
// - Cada gesto dice, en cada instante, dónde va la muñeca (desde el pecho o el hombro, en el marco del cuerpo derecho:
//   gira con el pecho y se inclina con el gesto, pero no con lo que la animación de reposo lo encorva), hacia dónde
//   apuntan los dedos, hacia dónde mira la palma y hacia dónde sale el codo; y cuánto se inclinan el tronco y la
//   cabeza, si sigue mirando a quien lo mira y si cierra los ojos.
// - El brazo llega con cinemática inversa de dos huesos. El codo se dobla sobre su bisagra, medida en las animaciones
//   de la biblioteca: en reposo (brazos abiertos y palmas abajo) el codo gira sobre el eje vertical y el antebrazo va
//   hacia el frente. El antebrazo toma casi todo el giro de la muñeca, como en esas animaciones (el esqueleto no trae
//   huesos de giro).
// - Todo entra y sale suave con un peso, así no hay saltos con la animación de debajo. Los brazos suben y bajan
//   siempre por delante del cuerpo: nunca pasan por los brazos abiertos a los lados.

import * as THREE from "three";

export type Lado = "l" | "r";

export type ManoGesto = {
  /** Dónde va la muñeca, desde su ancla (x hacia la izquierda de la figura, y arriba, z al frente). */
  pos: THREE.Vector3;
  /** «pecho»: desde el pecho y con él; «hombro»: desde su hombro, con el pecho; «suelta»: desde su hombro, cuelga derecha. */
  ancla: "pecho" | "hombro" | "suelta";
  /** Hacia dónde apuntan los dedos. */
  dedos: THREE.Vector3;
  /** Hacia dónde mira la palma. */
  palma: THREE.Vector3;
  /** Hacia dónde sale el codo. */
  codo: THREE.Vector3;
  /** Cuánto sube el hombro (radianes). */
  hombro?: number;
};

export type PoseGesto = {
  manos: Partial<Record<Lado, ManoGesto>>;
  /** El tronco hacia adelante (radianes; negativo: hacia atrás). */
  inclina: number;
  /** La cabeza hacia abajo (radianes; negativo: mira arriba). */
  cabeza: number;
  /** Cuánto sigue mirando a quien lo mira (de 0 a 1). */
  mira: number;
  /** Cuánto cierra los ojos (de 0 a 1). */
  ojos: number;
};

/** Un gesto: su postura en cada instante (`t` desde que empezó, `dur` lo que dura, `libre` la mano sin nada). */
type Hecho = (t: number, dur: number, libre: Lado) => PoseGesto;

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const suave = (a: number, b: number, t: number) => THREE.MathUtils.smoothstep(t, a, b);
/** +1 la izquierda de la figura (x positiva), -1 la derecha. */
const signo = (l: Lado) => (l === "l" ? 1 : -1);

/** Cuánto pesa el gesto sobre la animación: sube al empezar y baja al terminar. */
export function pesoGesto(t: number, dur: number): number {
  return suave(0, 0.35, t) * (1 - suave(dur - 0.45, dur, t));
}

// ---------------------------------------------------------------- los gestos

/** Las manos juntas frente al pecho, la cabeza inclinada y los ojos cerrados. */
const ORAR: Hecho = (t) => {
  const junta = suave(0.15, 0.7, t);
  const mano = (l: Lado): ManoGesto => {
    const s = signo(l);
    return { ancla: "pecho", pos: v(s * (0.022 + 0.06 * (1 - junta)), -0.025, 0.21), dedos: v(0, 0.94, 0.34), palma: v(-s, 0, 0), codo: v(s * 0.55, -1, -0.15) };
  };
  return { manos: { l: mano("l"), r: mano("r") }, inclina: 0.07, cabeza: 0.3 * suave(0.3, 0.9, t), mira: 0, ojos: 0.95 * suave(0.5, 0.95, t) };
};

/** Las manos en alto: suben por delante, se mecen un poco y bajan por delante. */
const ALABAR: Hecho = (t, dur) => {
  const u = suave(0.1, 0.9, t) * (1 - suave(dur - 1.05, dur - 0.35, t));
  const vaiven = Math.sin(Math.PI * (t - 0.9)) * suave(0.9, 1.4, t);
  const mano = (l: Lado): ManoGesto => {
    const s = signo(l);
    const pos = v(s * 0.06, -0.18, 0.3).lerp(v(s * 0.17, 0.4, 0.15), u);
    pos.z += 0.08 * Math.sin(Math.PI * u);
    pos.x += 0.025 * vaiven * u;
    pos.y += 0.012 * Math.sin(2 * Math.PI * t) * u;
    return {
      ancla: "hombro",
      pos,
      dedos: v(0, 0.35, 1).lerp(v(s * 0.2, 1, 0.05), u),
      palma: v(-s, 0, 0.2).lerp(v(-s * 0.3, 0.15, 1), u),
      // (al subir y al bajar los codos van abajo, así el brazo pasa por delante; arriba se abren un poco)
      codo: v(s * 0.35, -1, -0.15).lerp(v(s, -0.5, -0.1), suave(0.55, 1, u)),
      hombro: 0.22 * u,
    };
  };
  return { manos: { l: mano("l"), r: mano("r") }, inclina: -0.05 * u, cabeza: -0.26 * u, mira: 1 - u, ojos: 0.9 * suave(0.7, 1.2, t) * u };
};

/** La mano libre en alto, de un lado a otro; sigue mirando a quien lo mira. */
const SALUDAR: Hecho = (t, dur, libre) => {
  const s = signo(libre);
  const sube = suave(0, 0.45, t) * (1 - suave(dur - 0.7, dur - 0.2, t));
  const ola = Math.sin(2 * Math.PI * 2 * Math.max(0, t - 0.35)) * suave(0.3, 0.6, t);
  const pos = v(s * 0.15, -0.2, 0.22).lerp(v(s * 0.24, 0.16, 0.1), sube);
  pos.x += 0.045 * ola * sube;
  const giro = 0.35 * ola * sube;
  const mano: ManoGesto = { ancla: "hombro", pos, dedos: v(Math.sin(giro), Math.cos(giro), 0.12), palma: v(-s * 0.15, 0, 1), codo: v(s, -0.7, 0), hombro: 0.12 * sube };
  return { manos: { [libre]: mano }, inclina: 0, cabeza: -0.03 * sube, mira: 1, ojos: 0 };
};

/** Aplausos frente al pecho: las palmas se juntan rápido y se abren más despacio. */
const APLAUDIR: Hecho = (t, dur) => {
  const tt = t - 0.4;
  const abre = tt < 0 ? 1 : Math.pow((1 + Math.cos(2 * Math.PI * 2.6 * tt)) / 2, 0.6);
  const hueco = 0.022 + 0.08 * Math.max(abre, suave(dur - 0.6, dur - 0.3, t));
  const mano = (l: Lado): ManoGesto => {
    const s = signo(l);
    return { ancla: "pecho", pos: v(s * hueco, 0.03, 0.27), dedos: v(s * 0.04, 0.6, 1), palma: v(-s, 0, 0), codo: v(s * 0.6, -1, -0.25) };
  };
  return { manos: { l: mano("l"), r: mano("r") }, inclina: 0, cabeza: 0, mira: 0.85, ojos: 0 };
};

/** La mano derecha en el corazón y el cuerpo inclinado; la otra cuelga. */
const REVERENCIA: Hecho = (t, dur) => {
  const b = suave(0.15, 0.8, t) * (1 - suave(dur - 1.0, dur - 0.35, t));
  return {
    manos: {
      r: { ancla: "pecho", pos: v(-0.03, 0.05, 0.16), dedos: v(0.8, 0.55, -0.25), palma: v(0, 0, -1), codo: v(-0.9, -1, 0) },
      l: { ancla: "suelta", pos: v(0.07, -0.46, -0.05), dedos: v(0.1, -1, 0), palma: v(-1, 0, 0), codo: v(0.3, 0, -1) },
    },
    inclina: 0.45 * b,
    cabeza: 0.12 * b,
    mira: 1 - b,
    ojos: 0.35 * b,
  };
};

/** Los gestos hechos a mano, por el nombre del gesto (el mismo de `GESTOS_3D` y de `PLAN_GESTO`). */
export const HECHOS: Record<string, Hecho> = { ora: ORAR, alaba: ALABAR, saluda: SALUDAR, aplaude: APLAUDIR, reverencia: REVERENCIA };

// ---------------------------------------------------------------- la cuenta de los huesos

type Brazo = {
  lado: Lado;
  clav: THREE.Bone | null;
  hom: THREE.Bone;
  codo: THREE.Bone;
  mano: THREE.Bone;
  l1: number;
  l2: number;
  /** En reposo y en el espacio de la figura: cómo están los tres huesos y sus ejes. */
  qHom: THREE.Quaternion;
  qCodo: THREE.Quaternion;
  qMano: THREE.Quaternion;
  ejeBrazo: THREE.Vector3;
  ejeAnte: THREE.Vector3;
  bisagra: THREE.Vector3;
  bisagraAnte: THREE.Vector3;
  dedos: THREE.Vector3;
  palma: THREE.Vector3;
};

/** `a` sin lo que tiene de `b` (unitario). */
function ortogonal(a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3 {
  return a.addScaledVector(b, -a.dot(b)).normalize();
}

/** El giro que lleva el marco (a, b) de reposo al marco (a, b) deseado (los dos con a y b perpendiculares). */
function deMarco(a: THREE.Vector3, b: THREE.Vector3, a0: THREE.Vector3, b0: THREE.Vector3): THREE.Quaternion {
  const m = new THREE.Matrix4().makeBasis(a, b, new THREE.Vector3().crossVectors(a, b));
  const m0 = new THREE.Matrix4().makeBasis(a0, b0, new THREE.Vector3().crossVectors(a0, b0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  return q.multiply(new THREE.Quaternion().setFromRotationMatrix(m0).invert());
}

/** La parte de un giro que es alrededor de `eje` (la torsión). */
function giroSobre(q: THREE.Quaternion, eje: THREE.Vector3): THREE.Quaternion {
  const p = eje.x * q.x + eje.y * q.y + eje.z * q.z;
  const t = new THREE.Quaternion(eje.x * p, eje.y * p, eje.z * p, q.w);
  const l = Math.hypot(t.x, t.y, t.z, t.w);
  return l < 1e-6 ? new THREE.Quaternion() : t.set(t.x / l, t.y / l, t.z / l, t.w / l);
}

/** Dónde queda el codo para que la muñeca llegue a `meta` (y la meta, si quedaba lejos, hasta donde alcanza). */
function dobleHueso(hombro: THREE.Vector3, meta: THREE.Vector3, l1: number, l2: number, polo: THREE.Vector3) {
  const d = meta.clone().sub(hombro);
  const largo = THREE.MathUtils.clamp(d.length(), Math.abs(l1 - l2) + 1e-3, (l1 + l2) * 0.999);
  const u = d.lengthSq() > 1e-10 ? d.normalize() : new THREE.Vector3(0, -1, 0);
  const llega = hombro.clone().addScaledVector(u, largo);
  const cos = THREE.MathUtils.clamp((l1 * l1 + largo * largo - l2 * l2) / (2 * l1 * largo), -1, 1);
  let w = polo.clone().addScaledVector(u, -polo.dot(u));
  if (w.lengthSq() < 1e-8) w = new THREE.Vector3(0, 0, -1).addScaledVector(u, u.z);
  w.normalize();
  const codo = hombro.clone().addScaledVector(u, l1 * cos).addScaledVector(w, l1 * Math.sqrt(1 - cos * cos));
  return { codo, llega, w, u };
}

/** Gira un hueso alrededor de un eje del mundo (y lo deja al día con sus hijos). */
function girarEnMundo(h: THREE.Object3D, eje: THREE.Vector3, ang: number) {
  if (!h.parent || Math.abs(ang) < 1e-5) return;
  const qp = h.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
  h.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(eje.clone().applyQuaternion(qp).normalize(), ang));
  h.updateMatrixWorld(true);
}

/** Lleva un hueso (que estaba en `antes`, en el mundo) hacia `meta` (en el espacio de la figura), con su peso. */
function ponerHueso(h: THREE.Object3D, antes: THREE.Quaternion, meta: THREE.Quaternion, peso: number, qRaiz: THREE.Quaternion) {
  if (!h.parent) return;
  const mundo = antes.clone().slerp(qRaiz.clone().multiply(meta), peso);
  h.quaternion.copy(h.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(mundo));
  h.updateMatrixWorld(true);
}

/** Mide el esqueleto en reposo y pone las posturas de los gestos encima de la animación. */
export class Gestos {
  private brazos: Partial<Record<Lado, Brazo>> = {};
  private tronco: THREE.Bone[] = [];
  private cuello: THREE.Bone | null = null;
  private cabeza: THREE.Bone | null = null;
  private pecho: THREE.Bone | null = null;
  private qPecho = new THREE.Quaternion();
  /** Los huesos que toca la postura (con los que pida la figura) y cómo los dejó la animación antes de tocarlos. */
  private tocados: THREE.Bone[] = [];
  private antes: THREE.Quaternion[] = [];
  private puesto = false;
  /** Lo que dejó el último cuadro, para la vida de la figura: cuánto sigue mirando, cuánto cierra los ojos y qué manos usa. */
  mira = 1;
  ojos = 0;
  usadas: Partial<Record<Lado, number>> = {};

  /** En reposo (antes de cualquier animación). */
  medir(raiz: THREE.Object3D, huesos: Map<string, THREE.Bone>) {
    raiz.updateMatrixWorld(true);
    const qr = raiz.getWorldQuaternion(new THREE.Quaternion()).invert();
    const pos = (h: THREE.Bone) => raiz.worldToLocal(h.getWorldPosition(new THREE.Vector3()));
    const rot = (h: THREE.Bone) => qr.clone().multiply(h.getWorldQuaternion(new THREE.Quaternion()));
    for (const lado of ["l", "r"] as const) {
      const hom = huesos.get(`upperarm_${lado}`), codo = huesos.get(`lowerarm_${lado}`), mano = huesos.get(`hand_${lado}`), medio = huesos.get(`middle_01_${lado}`);
      if (!hom || !codo || !mano || !medio) continue;
      const ph = pos(hom), pc = pos(codo), pm = pos(mano);
      const ejeBrazo = pc.clone().sub(ph).normalize();
      const ejeAnte = pm.clone().sub(pc).normalize();
      // (la bisagra del codo: hacia abajo en el brazo izquierdo y hacia arriba en el derecho, así el antebrazo va al frente)
      const bisagra = ortogonal(v(0, lado === "l" ? -1 : 1, 0), ejeBrazo);
      const dedos = pos(medio).sub(pm).normalize();
      this.brazos[lado] = {
        lado,
        clav: huesos.get(`clavicle_${lado}`) ?? null,
        hom,
        codo,
        mano,
        l1: pc.distanceTo(ph),
        l2: pm.distanceTo(pc),
        qHom: rot(hom),
        qCodo: rot(codo),
        qMano: rot(mano),
        ejeBrazo,
        ejeAnte,
        bisagra,
        bisagraAnte: ortogonal(bisagra.clone(), ejeAnte),
        dedos,
        palma: ortogonal(v(0, -1, 0), dedos),
      };
    }
    this.tronco = ["spine_01", "spine_02", "spine_03"].map((n) => huesos.get(n)).filter((h): h is THREE.Bone => !!h);
    this.pecho = huesos.get("spine_03") ?? null;
    if (this.pecho) this.qPecho = rot(this.pecho);
    this.cuello = huesos.get("neck_01") ?? null;
    this.cabeza = huesos.get("Head") ?? null;
    this.tocaTambien([]);
  }

  /** Estos huesos también vuelven a la animación en cada cuadro (los dedos que la figura abre durante el gesto). */
  tocaTambien(extra: THREE.Bone[]) {
    this.tocados = [...new Set([...this.huesos(), ...extra])];
    this.antes = this.tocados.map(() => new THREE.Quaternion());
  }

  /**
   * Antes de animar el cuadro siguiente: devuelve lo que tocó la postura a como lo dejó la animación. El mezclador de
   * three.js solo escribe en un hueso cuando su valor cambia, y en los reposos de la biblioteca hay pistas que no cambian
   * nunca (spine_01, las manos, los dedos y a veces un brazo): sin esto, el gesto se sumaría cuadro tras cuadro y se
   * quedaría puesto al terminar.
   */
  quitar() {
    if (!this.puesto) return;
    this.tocados.forEach((h, i) => h.quaternion.copy(this.antes[i]));
    this.puesto = false;
  }

  /** Los huesos que toca la postura. */
  private huesos(): THREE.Bone[] {
    const lista: THREE.Bone[] = [...this.tronco];
    if (this.cuello) lista.push(this.cuello);
    if (this.cabeza) lista.push(this.cabeza);
    for (const b of Object.values(this.brazos)) {
      if (!b) continue;
      if (b.clav) lista.push(b.clav);
      lista.push(b.hom, b.codo, b.mano);
    }
    return lista;
  }

  /** Pone la postura encima de la animación de este cuadro, con su peso (de 0 a 1). */
  aplicar(pose: PoseGesto, peso: number, raiz: THREE.Object3D) {
    this.tocados.forEach((h, i) => this.antes[i].copy(h.quaternion));
    this.puesto = true;
    this.mira = 1 + (pose.mira - 1) * peso;
    this.ojos = pose.ojos * peso;
    this.usadas = {};
    if (peso <= 0.001) return;
    const qRaiz = raiz.getWorldQuaternion(new THREE.Quaternion());
    const qRaizInv = qRaiz.clone().invert();
    // hacia dónde mira el pecho ahora: solo su giro sobre el eje vertical (lo que la animación lo encorva no cuenta)
    let giro = 0;
    if (this.pecho) {
      const q = qRaizInv.clone().multiply(this.pecho.getWorldQuaternion(new THREE.Quaternion())).multiply(this.qPecho.clone().invert());
      const frente = v(0, 0, 1).applyQuaternion(q);
      giro = Math.atan2(frente.x, frente.z);
    }
    const qGiro = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), giro);
    const ejeX = v(1, 0, 0).applyQuaternion(qGiro);
    // el tronco se inclina (repartido entre las tres vértebras)
    if (pose.inclina) {
      const eje = ejeX.clone().applyQuaternion(qRaiz);
      const reparto = [0.4, 0.35, 0.25];
      this.tronco.forEach((h, i) => girarEnMundo(h, eje, pose.inclina * peso * (reparto[i] ?? 0)));
    }
    // el marco del cuerpo: en el pecho (como quedó), girado como él y con la inclinación del gesto
    const pc = this.pecho ? raiz.worldToLocal(this.pecho.getWorldPosition(new THREE.Vector3())) : v(0, 1.3, 0);
    const rc = qGiro.clone().multiply(new THREE.Quaternion().setFromAxisAngle(v(1, 0, 0), pose.inclina * peso));
    // la cabeza (y un poco el cuello) hacia abajo o hacia arriba
    if (pose.cabeza) {
      const eje = ejeX.clone().applyQuaternion(qRaiz);
      if (this.cuello) girarEnMundo(this.cuello, eje, pose.cabeza * peso * 0.3);
      if (this.cabeza) girarEnMundo(this.cabeza, eje, pose.cabeza * peso * 0.7);
    }
    for (const lado of ["l", "r"] as const) {
      const m = pose.manos[lado], b = this.brazos[lado];
      if (!m || !b) continue;
      this.usadas[lado] = peso;
      this.brazo(b, m, peso, raiz, qRaiz, rc, pc);
    }
  }

  private brazo(b: Brazo, m: ManoGesto, peso: number, raiz: THREE.Object3D, qRaiz: THREE.Quaternion, rc: THREE.Quaternion, pc: THREE.Vector3) {
    const conPecho = m.ancla !== "suelta";
    const dir = (d: THREE.Vector3) => (conPecho ? d.clone().applyQuaternion(rc) : d.clone()).normalize();
    // el hombro sube un poco en los gestos altos
    if (m.hombro && b.clav) girarEnMundo(b.clav, v(0, 0, 1).applyQuaternion(rc).applyQuaternion(qRaiz), (b.lado === "l" ? 1 : -1) * m.hombro * peso);
    const hombro = raiz.worldToLocal(b.hom.getWorldPosition(new THREE.Vector3()));
    const desde = m.pos.clone();
    if (conPecho) desde.applyQuaternion(rc);
    const meta = (m.ancla === "pecho" ? pc.clone() : hombro.clone()).add(desde);
    // el codo (dos huesos) y su bisagra
    const ik = dobleHueso(hombro, meta, b.l1, b.l2, dir(m.codo));
    const ejeB = ik.codo.clone().sub(hombro).normalize();
    const ejeA = ik.llega.clone().sub(ik.codo).normalize();
    const bis = new THREE.Vector3().crossVectors(ejeB, ejeA);
    if (bis.lengthSq() < 1e-8) bis.crossVectors(ik.w, ik.u);
    bis.normalize();
    const qHom = deMarco(ejeB, bis, b.ejeBrazo, b.bisagra).multiply(b.qHom);
    const qCodoDoblado = deMarco(ejeA, ortogonal(bis.clone(), ejeA), b.ejeAnte, b.bisagraAnte).multiply(b.qCodo);
    const dedos = dir(m.dedos);
    const qMano = deMarco(dedos, ortogonal(dir(m.palma), dedos), b.dedos, b.palma).multiply(b.qMano);
    // el antebrazo toma casi todo el giro de la muñeca (la muñeca sola se vería torcida)
    const neutra = qCodoDoblado.clone().multiply(b.qCodo.clone().invert()).multiply(b.qMano);
    const torsion = giroSobre(qMano.clone().multiply(neutra.invert()), ejeA);
    const qCodo = new THREE.Quaternion().slerp(torsion, 0.8).multiply(qCodoDoblado);
    // encima de la animación, con su peso (lo de antes se toma antes de mover nada)
    const antes = [b.hom, b.codo, b.mano].map((h) => h.getWorldQuaternion(new THREE.Quaternion()));
    ponerHueso(b.hom, antes[0], qHom, peso, qRaiz);
    ponerHueso(b.codo, antes[1], qCodo, peso, qRaiz);
    ponerHueso(b.mano, antes[2], qMano, peso, qRaiz);
  }
}
