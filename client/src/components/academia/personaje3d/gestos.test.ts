// Pruebas de los gestos hechos a mano (lo que se puede probar sin navegador):
//   npx tsx --test client/src/components/academia/personaje3d/gestos.test.ts
// Arma un esqueleto de juguete con los mismos nombres que el de la biblioteca (en reposo: brazos abiertos, palmas abajo)
// y comprueba que la muñeca llega a donde el gesto dice, con los dedos y la palma hacia donde deben, y el codo abajo.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { GESTOS_3D } from "@shared/academia-personaje";
import { Gestos, HECHOS, pesoGesto, type Lado } from "./gestos";
import { PLAN_GESTO } from "./ropa";

const duracion = (id: string) => PLAN_GESTO[id].pasos.reduce((s, p) => s + (p.seg ?? 0), 0);

function esqueleto() {
  const raiz = new THREE.Object3D();
  const huesos = new Map<string, THREE.Bone>();
  const hueso = (nombre: string, padre: THREE.Object3D, x: number, y: number, z: number) => {
    const h = new THREE.Bone();
    h.name = nombre;
    h.position.set(x, y, z);
    padre.add(h);
    huesos.set(nombre, h);
    return h;
  };
  const pelvis = hueso("pelvis", raiz, 0, 0.95, -0.04);
  const s1 = hueso("spine_01", pelvis, 0, 0.12, 0.03);
  const s2 = hueso("spine_02", s1, 0, 0.1, 0.01);
  const s3 = hueso("spine_03", s2, 0, 0.13, 0);
  const cuello = hueso("neck_01", s3, 0, 0.21, -0.05);
  hueso("Head", cuello, 0, 0.08, 0.02);
  for (const [lado, s] of [["l", 1], ["r", -1]] as const) {
    const clav = hueso(`clavicle_${lado}`, s3, s * 0.03, 0.18, 0.03);
    const hom = hueso(`upperarm_${lado}`, clav, s * 0.18, -0.04, -0.09);
    const codo = hueso(`lowerarm_${lado}`, hom, s * 0.25, 0, 0);
    const mano = hueso(`hand_${lado}`, codo, s * 0.24, 0, 0);
    hueso(`middle_01_${lado}`, mano, s * 0.1, 0, 0);
  }
  raiz.updateMatrixWorld(true);
  return { raiz, huesos };
}

const mundo = (h: THREE.Object3D) => h.getWorldPosition(new THREE.Vector3());
/** Cuánto difieren dos giros, número por número (angleTo da hasta 3e-5 con dos iguales que no están del todo normalizados). */
const diferencia = (a: THREE.Quaternion, b: THREE.Quaternion) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.z - b.z), Math.abs(a.w - b.w));

test("cada gesto del catálogo tiene su plan, y los hechos a mano su postura y sus segundos", () => {
  for (const g of GESTOS_3D) {
    if (g.id === "tranquilo") continue;
    assert.ok(PLAN_GESTO[g.id], `sin plan: ${g.id}`);
  }
  const hechos = Object.entries(PLAN_GESTO).filter(([, p]) => p.hecho);
  assert.deepEqual(hechos.map(([id]) => id).sort(), Object.keys(HECHOS).sort());
  for (const [id, p] of hechos) {
    assert.ok(p.pasos.every((x) => x.clip === "reposo" && (x.seg ?? 0) > 1), `pasos de ${id}`);
    assert.ok(GESTOS_3D.some((g) => g.id === id), `${id} no está en el catálogo`);
  }
});

test("el peso entra y sale suave (sin saltos con la animación de debajo)", () => {
  for (const id of Object.keys(HECHOS)) {
    const d = duracion(id);
    assert.equal(pesoGesto(0, d), 0);
    assert.equal(pesoGesto(d, d), 0);
    assert.equal(pesoGesto(d / 2, d), 1);
  }
});

test("las posturas son números de verdad en todo el gesto, con las dos manos libres", () => {
  for (const [id, hacer] of Object.entries(HECHOS)) {
    const d = duracion(id);
    for (const libre of ["l", "r"] as Lado[]) {
      for (let t = 0; t <= d; t += 0.05) {
        const p = hacer(t, d, libre);
        for (const n of [p.inclina, p.cabeza, p.mira, p.ojos]) assert.ok(Number.isFinite(n), `${id} t=${t}`);
        assert.ok(p.mira >= 0 && p.mira <= 1 && p.ojos >= 0 && p.ojos <= 1, `${id} t=${t}`);
        for (const m of Object.values(p.manos)) {
          for (const x of [m!.pos, m!.dedos, m!.palma, m!.codo]) assert.ok([x.x, x.y, x.z].every(Number.isFinite), `${id} t=${t}`);
        }
      }
    }
  }
});

test("la muñeca llega a donde dice el gesto, con los dedos, la palma y el codo bien puestos", () => {
  for (const [id, hacer] of Object.entries(HECHOS)) {
    const d = duracion(id);
    const { raiz, huesos } = esqueleto();
    raiz.rotation.y = 0.4; // (la figura girada, como en las fotos)
    raiz.updateMatrixWorld(true);
    const g = new Gestos();
    g.medir(raiz, huesos);
    const pose = hacer(d / 2, d, "r");
    g.aplicar(pose, 1, raiz);
    raiz.updateMatrixWorld(true);
    const rc = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), pose.inclina);
    const pecho = raiz.worldToLocal(mundo(huesos.get("spine_03")!));
    for (const [lado, m] of Object.entries(pose.manos) as [Lado, NonNullable<(typeof pose.manos)[Lado]>][]) {
      const hombro = raiz.worldToLocal(mundo(huesos.get(`upperarm_${lado}`)!));
      const desde = m.ancla === "suelta" ? m.pos.clone() : m.pos.clone().applyQuaternion(rc);
      const meta = (m.ancla === "pecho" ? pecho : hombro).clone().add(desde);
      const muneca = raiz.worldToLocal(mundo(huesos.get(`hand_${lado}`)!));
      const alcance = 0.49 * 0.999;
      if (meta.distanceTo(hombro) < alcance) assert.ok(muneca.distanceTo(meta) < 1e-3, `${id} ${lado}: la muñeca quedó a ${muneca.distanceTo(meta).toFixed(4)}`);
      // los dedos y la palma (en reposo: dedos hacia afuera, palma hacia abajo)
      const qMano = new THREE.Quaternion().copy(raiz.getWorldQuaternion(new THREE.Quaternion())).invert().multiply(huesos.get(`hand_${lado}`)!.getWorldQuaternion(new THREE.Quaternion()));
      const dedos = new THREE.Vector3(lado === "l" ? 1 : -1, 0, 0).applyQuaternion(qMano);
      const quiero = (m.ancla === "suelta" ? m.dedos.clone() : m.dedos.clone().applyQuaternion(rc)).normalize();
      assert.ok(dedos.angleTo(quiero) < 0.01, `${id} ${lado}: dedos a ${dedos.angleTo(quiero).toFixed(3)} rad`);
      const palma = new THREE.Vector3(0, -1, 0).applyQuaternion(qMano);
      const quieroPalma = (m.ancla === "suelta" ? m.palma.clone() : m.palma.clone().applyQuaternion(rc));
      quieroPalma.addScaledVector(quiero, -quieroPalma.dot(quiero)).normalize();
      assert.ok(palma.angleTo(quieroPalma) < 0.01, `${id} ${lado}: palma a ${palma.angleTo(quieroPalma).toFixed(3)} rad`);
      // el codo sale hacia donde dice (del lado de la recta hombro-muñeca)
      const codo = raiz.worldToLocal(mundo(huesos.get(`lowerarm_${lado}`)!));
      const recta = muneca.clone().sub(hombro).normalize();
      const fuera = codo.clone().sub(hombro);
      fuera.addScaledVector(recta, -fuera.dot(recta));
      const polo = (m.ancla === "suelta" ? m.codo.clone() : m.codo.clone().applyQuaternion(rc));
      polo.addScaledVector(recta, -polo.dot(recta));
      if (fuera.length() > 0.01 && polo.length() > 0.1) assert.ok(fuera.dot(polo) > 0, `${id} ${lado}: el codo salió al revés`);
    }
  }
});

test("con peso 0 no se mueve nada", () => {
  const { raiz, huesos } = esqueleto();
  const g = new Gestos();
  g.medir(raiz, huesos);
  const antes = [...huesos.values()].map((h) => h.quaternion.clone());
  g.aplicar(HECHOS.alaba(2, duracion("alaba"), "r"), 0, raiz);
  [...huesos.values()].forEach((h, i) => assert.ok(h.quaternion.angleTo(antes[i]) < 1e-9, h.name));
  assert.equal(g.mira, 1);
  assert.equal(g.ojos, 0);
});

test("aunque el mezclador no vuelva a escribir un hueso, el gesto no se suma ni se queda puesto", () => {
  // (en los reposos de la biblioteca, spine_01, las manos y los dedos no cambian nunca: three.js no los vuelve a escribir)
  const { raiz, huesos } = esqueleto();
  const g = new Gestos();
  g.medir(raiz, huesos);
  const fija = (nombre: string, q: THREE.Quaternion) => new THREE.QuaternionKeyframeTrack(`${nombre}.quaternion`, [0, 1], [...q.toArray(), ...q.toArray()]);
  const inclinado = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.17);
  const pistas = [
    fija("spine_01", new THREE.Quaternion()),
    fija("spine_02", inclinado),
    fija("hand_r", new THREE.Quaternion()),
    fija("hand_l", new THREE.Quaternion()),
    new THREE.QuaternionKeyframeTrack("Head.quaternion", [0, 1], [0, 0, 0, 1, ...new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.05).toArray()]),
  ];
  const mezclador = new THREE.AnimationMixer(raiz);
  mezclador.clipAction(new THREE.AnimationClip("reposo", 1, pistas)).play();
  mezclador.update(0);
  const lista = [...huesos.values()];
  const alComienzo = lista.map((h) => h.quaternion.clone());
  for (const id of Object.keys(HECHOS)) {
    const d = duracion(id);
    // a la mitad del gesto, la misma postura cuadro tras cuadro queda igual (no se suma)
    const quieta: THREE.Quaternion[][] = [];
    for (let i = 0; i < 30; i++) {
      g.quitar();
      mezclador.update(0);
      g.aplicar(HECHOS[id](d / 2, d, "r"), 1, raiz);
      quieta.push(lista.map((h) => h.quaternion.clone()));
    }
    quieta[29].forEach((q, i) => assert.ok(diferencia(q, quieta[0][i]) < 1e-9, `${id}: ${lista[i].name} se sumó`));
    // el gesto completo, cuadro a cuadro (la animación de debajo sigue: la cabeza se mueve)
    for (let t = 0; t <= d; t += 1 / 30) {
      g.quitar();
      mezclador.update(1 / 30);
      g.aplicar(HECHOS[id](t, d, "r"), pesoGesto(t, d), raiz);
    }
    g.quitar();
    mezclador.setTime(0);
    // al terminar, todo como lo pide la animación
    lista.forEach((h, i) => assert.ok(diferencia(h.quaternion, alComienzo[i]) < 1e-9, `${id}: ${h.name} quedó con el gesto`));
  }
});
