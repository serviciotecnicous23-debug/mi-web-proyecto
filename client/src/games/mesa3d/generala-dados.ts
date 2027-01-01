/**
 * Cómo ruedan los dados que salen del cubilete: cubos que pegan con sus esquinas en el paño y en la madera, chocan entre ellos y se
 * quedan sobre una cara. Se calcula entero al lanzar (unos milisegundos) y después solo se muestra. El número lo deciden las reglas: un
 * cubo se ve igual con cualquiera de sus caras arriba, así que los puntos se acomodan según la cara que va a quedar arriba.
 */
import { Quaternion, Vector3 } from "three";

/** Por dónde ruedan (los dados miden 1) y el cubilete, que descansa en una esquina. */
export type Caja = { x0: number; x1: number; z0: number; z1: number; estorbo?: { x: number; z: number; r: number } };
export type Golpe = { t: number; que: "pano" | "madera" | "dado"; f: number };
export type Lance = { n: number; /** La boca del cubilete. */ boca: Vector3; rumbo: Vector3; fuerza: number };
export type Rodada = { ms: number; cuadros: number; dados: { /** Cuándo sale del cubilete. */ sale: number; p: Float32Array; q: Float32Array; fin: Vector3; giro: number; arriba: Quaternion }[]; golpes: Golpe[] };

const PASO = 1 / 240, CADA = 4, G = 64, INERCIA = 6, RADIO = 0.6, AIRE = 1.46, ORILLA = 0.73;
const Y = new Vector3(0, 1, 0), ESQUINAS = [-0.5, 0.5].flatMap((x) => [-0.5, 0.5].flatMap((y) => [-0.5, 0.5].map((z) => new Vector3(x, y, z))));
type Cubo = { p: Vector3; v: Vector3; w: Vector3; q: Quaternion; sale: number; quieto: number; mudo: number };

const vc = new Vector3(), rn = new Vector3(), rt = new Vector3(), tan = new Vector3(), J = new Vector3(), dq = new Quaternion(), u = new Vector3(), n = new Vector3();
/** La esquina `r` pega contra algo: rebota un poco, raspa y hace girar el cubo. Devuelve qué tan fuerte fue. */
function pega(c: Cubo, r: Vector3, normal: Vector3, rebote: number, roce: number): number {
  vc.crossVectors(c.w, r).add(c.v);
  const vn = vc.dot(normal);
  if (vn >= 0) return 0;
  rn.crossVectors(r, normal);
  const j = (-(1 + (vn < -2 ? rebote : 0)) * vn) / (1 + INERCIA * rn.lengthSq());
  tan.copy(vc).addScaledVector(normal, -vn);
  const vt = tan.length();
  J.copy(normal).multiplyScalar(j);
  if (vt > 1e-4) {
    tan.divideScalar(vt);
    J.addScaledVector(tan, -Math.min(roce * j, vt / (1 + INERCIA * rt.crossVectors(r, tan).lengthSq())));
  }
  c.v.add(J);
  c.w.addScaledVector(rn.crossVectors(r, J), INERCIA);
  return -vn;
}
/** El rincón de detrás del cubilete queda cerrado, como con una tabla en diagonal: un dado ahí no se ve ni se puede tocar. */
function rincon(caja: Caja): { normal: Vector3; d: number } | null {
  const b = caja.estorbo;
  if (!b) return null;
  const normal = new Vector3(Math.sign((caja.x0 + caja.x1) / 2 - b.x), 0, Math.sign((caja.z0 + caja.z1) / 2 - b.z)).normalize();
  return { normal, d: b.x * normal.x + b.z * normal.z + 0.35 };
}
/** Qué lado del cubo mira hacia arriba (un eje entero) y qué tan parejo está. */
function lado(q: Quaternion): { eje: Vector3; plano: number } {
  u.copy(Y).applyQuaternion(dq.copy(q).invert());
  const a = [Math.abs(u.x), Math.abs(u.y), Math.abs(u.z)], k = a.indexOf(Math.max(...a));
  return { eje: new Vector3(k === 0 ? Math.sign(u.x) : 0, k === 1 ? Math.sign(u.y) : 0, k === 2 ? Math.sign(u.z) : 0), plano: a[k] };
}
/** La vuelta entera del cubo que lleva la cara de arriba hasta ese eje. */
const hacia = (eje: Vector3) => (eje.y < -0.5 ? new Quaternion(1, 0, 0, 0) : new Quaternion().setFromUnitVectors(Y, eje));

function simula({ n: cuantos, boca, rumbo, fuerza }: Lance, caja: Caja, azar: () => number) {
  const az = (a: number) => (azar() * 2 - 1) * a, lateral = new Vector3(-rumbo.z, 0, rumbo.x);
  const cubos: Cubo[] = Array.from({ length: cuantos }, (_, i) => {
    const f = fuerza * (0.8 + azar() * 0.4);
    return {
      p: boca.clone().addScaledVector(lateral, (((i * 2) % 3) - 1) * 0.5 + az(0.12)).addScaledVector(Y, az(0.15)),
      v: rumbo.clone().multiplyScalar(f).addScaledVector(lateral, az(fuerza * 0.36)).addScaledVector(Y, -1 + az(1.6)),
      // ruedan hacia donde van, con un giro propio cada uno
      w: new Vector3(rumbo.z, 0, -rumbo.x).multiplyScalar(f * 1.1).add(new Vector3(az(9), az(9), az(9))),
      q: new Quaternion(az(1), az(1), az(1), az(1)).normalize(),
      sale: i * 0.042,
      quieto: 0,
      mudo: 0,
    };
  });
  const golpes: Golpe[] = [], guarda = cubos.map(() => ({ p: [] as number[], q: [] as number[] })), r = new Vector3();
  const suena = (c: Cubo, t: number, que: Golpe["que"], f: number) => {
    if (f < 2.2 || t < c.mudo) return;
    c.mudo = t + 0.045;
    golpes.push({ t: t * 1000, que, f: Math.min(1, f / 13) });
  };
  const PLANOS: [Vector3, number, Golpe["que"]][] = [[new Vector3(0, 1, 0), 0, "pano"], [new Vector3(1, 0, 0), caja.x0, "madera"], [new Vector3(-1, 0, 0), -caja.x1, "madera"], [new Vector3(0, 0, 1), caja.z0, "madera"], [new Vector3(0, 0, -1), -caja.z1, "madera"]], tapia = rincon(caja);
  if (tapia) PLANOS.push([tapia.normal, tapia.d, "madera"]);
  let paso = 0;
  const foto = () => cubos.forEach((c, i) => (guarda[i].p.push(c.p.x, c.p.y, c.p.z), guarda[i].q.push(c.q.x, c.q.y, c.q.z, c.q.w)));
  foto();
  for (; paso < 400; ) {
    paso++;
    const t = paso * PASO;
    for (const c of cubos) {
      if (t < c.sale || c.quieto > 0.07) continue;
      c.v.y -= G * PASO;
      const e = ESQUINAS.map((x) => r.copy(x).applyQuaternion(c.q).clone());
      let apoyado = false;
      for (let vuelta = 0; vuelta < 3; vuelta++)
        for (const [normal, d, que] of PLANOS)
          for (const x of e) {
            if (c.p.dot(normal) + x.dot(normal) - d > 0.004) continue;
            const f = pega(c, x, normal, que === "pano" ? 0.34 : 0.42, que === "pano" ? 0.5 : 0.18);
            if (que === "pano") apoyado = true;
            if (!vuelta) suena(c, t, que, f);
          }
      // el paño frena; y mientras más tarde, más (así ninguno se queda bailando)
      if (apoyado) {
        const freno = 1 - (1.4 + Math.max(0, t - 0.7) * 9) * PASO;
        c.v.x *= freno;
        c.v.z *= freno;
        c.w.multiplyScalar(freno);
      }
      const b = caja.estorbo;
      if (b && c.p.y < 2.2) {
        n.set(c.p.x - b.x, 0, c.p.z - b.z);
        const d = n.length(), v = c.v.dot(n.divideScalar(d || 1));
        if (d < b.r + RADIO) {
          c.p.addScaledVector(n, Math.min(0.03, (b.r + RADIO - d) * 0.3));
          if (v < 0) {
            c.v.addScaledVector(n, -1.35 * v);
            suena(c, t, "dado", -v * 0.7);
          }
        }
      }
    }
    // entre ellos chocan como bolas un poco más grandes que el cubo
    for (let i = 0; i < cubos.length; i++)
      for (let k = 0; k < i; k++) {
        const a = cubos[i], b = cubos[k], R = RADIO * 2 + Math.min(0.2, Math.max(0, t - 0.25) * 0.4);
        if (t < a.sale || t < b.sale) continue;
        n.subVectors(a.p, b.p);
        const d = n.length();
        if (d >= R) continue;
        n.divideScalar(d || 1);
        const v = vc.subVectors(a.v, b.v).dot(n), empuja = Math.min(0.02, (R - d) * 0.14);
        a.p.addScaledVector(n, empuja);
        b.p.addScaledVector(n, -empuja);
        if (v >= -0.2) continue;
        const j = -0.68 * v;
        a.v.addScaledVector(n, j);
        b.v.addScaledVector(n, -j);
        rt.crossVectors(Y, n).multiplyScalar(j * 0.9);
        a.w.add(rt);
        b.w.sub(rt);
        a.quieto = b.quieto = 0;
        suena(a, t, "dado", -v);
      }
    let todos = true;
    for (const c of cubos) {
      if (t < c.sale || c.quieto > 0.07) {
        todos &&= t >= c.sale;
        continue;
      }
      todos = false;
      c.p.addScaledVector(c.v, PASO);
      const w = c.w;
      dq.set(w.x * PASO * 0.5, w.y * PASO * 0.5, w.z * PASO * 0.5, 0).multiply(c.q);
      c.q.set(c.q.x + dq.x, c.q.y + dq.y, c.q.z + dq.z, c.q.w + dq.w).normalize();
      // no se hunde: si una esquina quedó debajo del paño, sube lo justo
      let hondo = 0;
      for (const x of ESQUINAS) hondo = Math.min(hondo, c.p.y + r.copy(x).applyQuaternion(c.q).y);
      c.p.y -= hondo * 0.5;
      c.quieto = c.v.lengthSq() < 0.5 && c.w.lengthSq() < 0.9 && c.p.y < 0.52 && lado(c.q).plano > 0.9985 ? c.quieto + PASO : 0;
    }
    if (paso % CADA === 0) foto();
    if (todos) break;
  }
  if (paso % CADA) foto();
  return { cubos, golpes, guarda, paso };
}

/** Los separa lo justo para que se lean y se toquen bien, sin salirse del paño ni quedar contra el cubilete. */
function separa(ps: Vector3[], caja: Caja) {
  const tapia = rincon(caja);
  for (let k = 0; k < 80; k++) {
    for (let i = 0; i < ps.length; i++)
      for (let j = 0; j < i; j++) {
        n.subVectors(ps[i], ps[j]).setY(0);
        const d = n.length() || 0.01;
        if (d >= AIRE) continue;
        n.multiplyScalar((AIRE - d) / 2 / d);
        ps[i].add(n);
        ps[j].sub(n);
      }
    for (const p of ps) {
      const b = caja.estorbo;
      if (b) {
        n.set(p.x - b.x, 0, p.z - b.z);
        const d = n.length() || 0.01;
        if (d < b.r + ORILLA) p.addScaledVector(n, (b.r + ORILLA - d) / d);
        const dentro = tapia!.d + ORILLA - p.x * tapia!.normal.x - p.z * tapia!.normal.z;
        if (dentro > 0) p.addScaledVector(tapia!.normal, dentro);
      }
      p.x = Math.min(caja.x1 - ORILLA, Math.max(caja.x0 + ORILLA, p.x));
      p.z = Math.min(caja.z1 - ORILLA, Math.max(caja.z0 + ORILLA, p.z));
      p.y = 0.5;
    }
  }
}

/** Lanza los dados y dice cómo ruedan. Prueba unas pocas veces y se queda con la caída más limpia. */
export function rueda(lance: Lance, caja: Caja, azar: () => number = Math.random): Rodada {
  let mejor: ReturnType<typeof simula> | null = null, menos = Infinity;
  for (let k = 0; k < 6 && menos > 0; k++) {
    const s = simula(lance, caja, azar);
    let mal = Math.max(0, s.paso * PASO - 1.25) * 4;
    s.cubos.forEach((c, i) => {
      if (lado(c.q).plano < 0.99 || c.p.y > 0.6) mal += 3;
      for (let j = 0; j < i; j++) mal += Math.max(0, 1.2 - Math.hypot(c.p.x - s.cubos[j].p.x, c.p.z - s.cubos[j].p.z));
    });
    if (mal < 0.12) mal = 0;
    if (mal < menos) [mejor, menos] = [s, mal];
  }
  const { cubos, golpes, guarda, paso } = mejor!, fines = cubos.map((c) => c.p.clone().setY(0.5)), cuadros = guarda[0].p.length / 3;
  separa(fines, caja);
  return {
    ms: paso * PASO * 1000,
    cuadros,
    golpes,
    dados: cubos.map((c, i) => {
      const p = new Float32Array(guarda[i].p), q = new Float32Array(guarda[i].q), { eje } = lado(c.q), arriba = hacia(eje);
      // hacia dónde quedó girado, ya plano; y lo poquito que le falta para estarlo
      const g = c.q.clone().multiply(arriba), giro = 2 * Math.atan2(g.y, g.w), plano = new Quaternion().setFromAxisAngle(Y, giro).multiply(arriba.clone().invert());
      const falta = plano.multiply(c.q.clone().invert()), dx = fines[i].x - c.p.x, dy = fines[i].y - c.p.y, dz = fines[i].z - c.p.z;
      for (let k = 0; k < cuadros; k++) {
        const s = Math.max(0, (k / (cuadros - 1) - 0.25) / 0.75), a = s * s * (3 - 2 * s), b = Math.max(0, (k / (cuadros - 1) - 0.8) / 0.2);
        p[k * 3] += dx * a;
        p[k * 3 + 1] += dy * b;
        p[k * 3 + 2] += dz * a;
        dq.identity().slerp(falta, b).multiply(new Quaternion().fromArray(q, k * 4)).normalize().toArray(q, k * 4);
      }
      return { sale: c.sale * 1000, p, q, fin: fines[i], giro, arriba };
    }),
  };
}
