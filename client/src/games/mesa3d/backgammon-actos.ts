/**
 * Lo que se ve en el backgammon, momento por momento (pedido de Luis, 1-ene-2027): los dos dados que ruedan dentro del estuche y chocan
 * entre ellos, la ficha que viaja y se apila con su «clac», la comida (la que llega cae de canto, o la empuja contra el borde, y la otra
 * sale dando vueltas de moneda hasta la barra), la que no puede entrar y rebota, las que salen resbalando a la bandeja, y la cuenta del final.
 *
 * Cada función arma un `Acto` (relato.ts) con las fichas donde están en ese momento, y al cerrar las deja donde dicen las reglas. Una
 * ficha suelta se mueve por su centro y su giro (`suelta`), así puede ir plana, de canto o dando vueltas.
 */
import { Quaternion, Vector3, type Group, type Mesh } from "three";
import { ANIMA, BARRA, chocanBg, type EvBg, type FichasBg, type LadoBg } from "@shared/mesa/backgammon";
import { suena } from "./carrera-sonido";
import { mezcla, sale, suave, tramo } from "./escena";
import type { MesaBackgammon } from "./backgammon-mesa";
import { arco, azar, mezclaV, plano, type Acto } from "./relato";

/** El radio de una ficha, lo gruesa que es, y lo alto del piso y del borde del estuche. */
export const R = 0.455, ALTO = 0.25, PISO = 0.006, BORDE = 0.42;
export type Ficha = { g: Group; fig: Mesh; pie: Mesh };
export type Ev<T extends EvBg["t"] = EvBg["t"]> = Extract<EvBg, { t: T }> & { n: number };
type Hechos = NonNullable<Acto["hechos"]>;
type Parte = { fin: number; va: (s: number) => void; hechos: Hechos };

const PI = Math.PI, MEDIO = ALTO / 2, Y = new Vector3(0, 1, 0), RECTA = new Quaternion(), V1 = new Vector3();
const MADERA = "#c9a67c", ORO = "#ffc94f";
const gira = (eje: Vector3, an: number) => new Quaternion().setFromAxisAngle(eje, an);
/** El eje para rodar o voltearse hacia `u`. */
const ejeDe = (u: Vector3) => new Vector3(u.z, 0, -u.x);
const rumbo = (de: Vector3, a: Vector3) => {
  const u = plano(a).sub(plano(de));
  return u.lengthSq() > 1e-5 ? u.normalize() : new Vector3(0, 0, 1);
};

/** La ficha suelta: su centro en `c`, girada `q`. La sombra se queda en el piso y se encoge con la altura. */
export function suelta(p: Ficha, c: Vector3, q: Quaternion = RECTA) {
  p.g.rotation.set(0, 0, 0);
  p.g.position.set(c.x, PISO, c.z);
  p.fig.quaternion.copy(q);
  p.fig.position.set(0, c.y - PISO, 0).sub(V1.set(0, MEDIO, 0).applyQuaternion(q));
  p.pie.visible = true;
  p.pie.scale.setScalar(1.15 * Math.max(0.4, 1 - Math.max(0, c.y - MEDIO) * 0.14));
}
/** Dónde tiene el centro ahora (puede venir del dedo). */
const centro = (p: Ficha) => new Vector3(0, MEDIO, 0).applyQuaternion(p.fig.quaternion).add(p.fig.position).applyQuaternion(p.g.quaternion).add(p.g.position);
/** Lo alto que va su centro cuando se apoya inclinada (de 0, plana, a media vuelta). */
const apoyo = (an: number) => R * Math.abs(Math.sin(an)) + MEDIO * Math.abs(Math.cos(an));

/** Una fila que recibe el golpe de la que llega: se corre un pelo y vuelve, primero la más cercana (`t`: desde que llegó; `u`: hacia dónde empuja). */
function tiembla(fila: { p: Ficha; en: Vector3 }[], t: number, u: Vector3, f = 1) {
  fila.forEach(({ p, en }, j) => {
    const x = t - j * 15;
    p.g.position.copy(en).addScaledVector(u, x < 0 ? 0 : 0.055 * f * 0.86 ** j * Math.exp(-x / 55) * Math.sin(x / 13));
  });
}
/** Las que ya estaban en ese lugar, de la última que llegó a la primera. */
const filaDe = (m: MesaBackgammon, a: LadoBg, d: number, n = m.en[a][d].length) => m.en[a][d].slice(0, n).map((p, k) => ({ p, en: m.lugar(a, d, k) })).reverse();

// ---------------------------------------------------------------- los dados
/** Salen de la mano de quien juega y botan dentro del estuche: uno pega contra el borde, vuelve y choca con el otro. Con dobles, cada dado se vuelve dos. */
export function tira(m: MesaBackgammon, x: Ev<"tira">): Acto {
  const ALZA = 110, t = m.reposoDados(x), s = m.ladoDe(x.a), S = m.espejo * s, doble = x.dados[0] === x.dados[1], z = (azar(x.n) - 0.5) * 0.3;
  const en = (px: number, pz: number, y = PISO) => new Vector3(S * px, y, pz), [f0, f1] = t.p, r = (v: Vector3) => Math.abs(v.x);
  const A = m.dados[0].lanza(x.dados[0], en(8.2, s * 2.6, 3.1), [
    { a: en(4.3, -z), ms: 230, sube: 0.2, gira: 0.95 }, { a: en(0.88, z), ms: 210, sube: 0.8, gira: 0.8 }, { a: en(1.75, z * 0.6), ms: 110, sube: 0.28, gira: 0.25 },
    { a: en(r(f0) + 0.16, f0.z), ms: 105, sube: 0.1, gira: 0.28 }, { a: f0, ms: 150, gira: 0.06 }], t.g[0], 100);
  const B = m.dados[1].lanza(x.dados[1], en(8.7, s * 3.3, 3.5), [
    { a: en(5.2, z), ms: 230, sube: 0.2, gira: 0.9 }, { a: en(4.4, f1.z), ms: 125, sube: 0.45, gira: 0.3 },
    { a: en(r(f0) + 1.02, f1.z), ms: 205, sube: 0.1, gira: 0.32 }, { a: f1, ms: 165, gira: 0.1 }], t.g[1], 100);
  const TARDA = 90, queda = ALZA + Math.max(A.dura, TARDA + B.dura), toques: [number, number, boolean][] = [[230, 1, false], [440, 0.9, false], [550, 0.4, false], [655, 0.75, true], [TARDA + 230, 0.9, false], [TARDA + 355, 0.45, false]];
  const antes = m.dados.map((d) => ({ p: d.obj.position.clone(), q: d.obj.quaternion.clone(), e: d.obj.scale.x, ve: d.obj.visible }));
  const manos = [A, B].map((v, i) => {
    v.va(0);
    const { position, quaternion } = m.dados[i].obj, l = { p: position.clone(), q: quaternion.clone() };
    position.copy(antes[i].p);
    quaternion.copy(antes[i].q);
    m.dados[i].obj.visible = antes[i].ve;
    return l;
  });
  m.tiro = { ...t, usado: t.v.map(() => false) };
  m.brillan(false);
  return {
    fin: (doble ? ANIMA.tira + ANIMA.dobles : ANIMA.tira) - 130,
    va: (s) => {
      [A, B].forEach((v, i) => {
        const o = m.dados[i].obj, t0 = ALZA + i * TARDA, k = tramo(s, 0, t0);
        if (s >= t0) return (o.scale.setScalar(1), v.va(s - t0));
        // los recoge quien tira; la primera vez salen de su mano
        o.visible = true;
        o.scale.setScalar(antes[i].ve ? mezcla(antes[i].e, 1, k) : k);
        o.position.lerpVectors(antes[i].ve ? antes[i].p : manos[i].p, manos[i].p, suave(k));
        o.position.y += antes[i].ve ? 0.8 * arco(k) : 0;
        o.quaternion.slerpQuaternions(antes[i].ve ? antes[i].q : manos[i].q, manos[i].q, suave(k));
      });
      // los mellizos del tiro anterior se van de una vez; los de ahora salen de un brinco
      for (const i of [2, 3]) {
        const o = m.dados[i].obj, k = tramo(s, queda + 30, queda + 300);
        if (s < queda + 30 || !doble) {
          o.visible = antes[i].ve && s < ALZA;
          o.scale.setScalar(Math.max(0.01, antes[i].e * (1 - tramo(s, 0, ALZA))));
          continue;
        }
        o.visible = true;
        m.dados[i].deja(t.v[i], mezclaV(t.p[i - 2], t.p[i], suave(k)), t.g[i]);
        o.scale.setScalar(mezcla(0.7, 1, k));
        o.position.y += 1.05 * arco(k);
      }
    },
    hechos: [
      [0, () => (m.borraEstelas(), suena.agita())],
      ...toques.map(([ms, f, hueso], i): Hechos[number] => [ALZA + ms, () => {
        const p = m.dados[i < 4 ? 0 : 1].obj.position;
        suena.bota(f, hueso);
        if (f > 0.7) m.polvo.echa(new Vector3(p.x, PISO + 0.06, p.z), { cuantas: 3, color: MADERA, radio: 0.3, fuerza: 0.7, sube: 0.2, tam: 0.34, ms: 380, denso: 0.3 });
        if (!i) m.sacude(0.2);
      }]),
      [queda - 90, () => suena.bota(0.25)],
      ...(doble ? [[queda + 40, () => suena.dobles()], [queda + 290, () => {
        suena.bota(0.5, true);
        m.brillan(true);
        m.destello(mezclaV(t.p[0], t.p[1], 0.5), ORO, 3, { ms: 800, fuerza: 0.8 });
      }]] as Hechos : []),
      [queda, () => m.alPasar(x), true],
    ],
    cierra: () => m.dejaDados(),
    resumen: () => suena.bota(0.8),
  };
}

// ---------------------------------------------------------------- mover
/** La levanta, viaja con un arco y se apila con su «clac». Si juega el otro, deja una estela de luz de dónde salió a dónde llegó. */
export function mueve(m: MesaBackgammon, x: Ev<"mueve">): Acto {
  const p = m.en[x.a][x.d].pop()!, k = m.en[x.a][x.a2].push(p) - 1, de = centro(p), a = m.reposo(x.a, x.a2, k).c, u = rumbo(de, a), eje = ejeDe(u), lejos = plano(a).distanceTo(plano(de));
  const ALZA = 55, CAE = ALZA + 280, sube = 0.85 + Math.min(0.9, lejos * 0.075), fila = filaDe(m, x.a, x.a2, k), hacia = new Vector3(0, 0, Math.sign(a.z) || 1);
  const por = (v: number) => mezclaV(de, a, mezcla(v, suave(v), 0.6)).setY(mezcla(de.y + 0.14, a.y, v) + sube * arco(v));
  return {
    fin: CAE + 90,
    va: (s) => {
      const al = sale(tramo(s, 0, ALZA)), v = tramo(s, ALZA, CAE), incl = s < CAE ? mezcla(0.2 * al, -0.18, suave(v)) : -0.18 * (1 - tramo(s, CAE, CAE + 55));
      const c = s < ALZA ? de.clone().setY(de.y + 0.14 * al) : s < CAE ? por(v) : a.clone();
      c.y += R * Math.abs(Math.sin(incl)) * (s < ALZA ? 1 : v);
      suelta(p, c, gira(eje, incl));
      if (s > CAE) tiembla(fila, s - CAE, hacia);
    },
    hechos: [
      [0, () => suena.levanta()],
      [0, () => m.gasta(x), true],
      ...(x.a !== m.yo ? [[ALZA, () => {
        m.destello(plano(de), ORO, 0.75, { ms: 700, aro: true });
        m.estela(Array.from({ length: 22 }, (_, i) => por(i / 21)), ORO, CAE - ALZA);
      }], [CAE, () => m.huella(a.clone().setY(a.y + MEDIO + 0.012), ORO, 0.6)]] as Hechos : []),
      [CAE, () => suena.clac(k)],
      [CAE, () => m.alPasar(x), true],
    ],
    cierra: () => m.asienta(),
    resumen: () => suena.clac(k),
  };
}

// ---------------------------------------------------------------- comer
type Viaje = Parte & { donde: (s: number) => Vector3; llega: number };
/** La comida sale volando dando vueltas de moneda, cae de canto en la barra, bota y gira hasta quedarse plana. */
function alaBarra(m: MesaBackgammon, q: Ficha, de: Vector3, a: Vector3, t0: number, { ms, sube, vueltas, da }: { ms: number; sube: number; vueltas: number; da: number }): Viaje {
  const u = rumbo(de, a), eje = ejeDe(u), piso = a.y - MEDIO, T1 = t0 + ms, T2 = T1 + 165, fin = T2 + da, vuelta = vueltas * PI * 2 + PI / 2;
  const donde = (s: number) => {
    const v = tramo(s, t0, T1);
    return mezclaV(de, a, v).setY(s < T1 ? mezcla(de.y, piso + R, v) + sube * arco(v) : piso + R);
  };
  return {
    fin, llega: T1, donde,
    va: (s) => {
      if (s < t0) return;
      const v = tramo(s, t0, T1), w = tramo(s, T1, T2);
      if (s < T1) return suelta(q, donde(s), gira(eje, -vuelta * (1 - (1 - v) ** 1.2)));
      if (s < T2) return suelta(q, donde(s).setY(piso + R + 0.4 * arco(w)), gira(eje, -PI / 2 - PI * w));
      // de canto, girando como una moneda; y se va echando, cada vez más rápido, hasta quedar plana
      const k = tramo(s, T2, fin), cae = (PI / 2) * (1 - tramo(k, 0.3, 1)) ** 1.35, an = PI * 2 * (1.1 * k + 2.9 * k * k);
      suelta(q, new Vector3(a.x + 0.07 * Math.cos(an) * (1 - k), piso + apoyo(cae), a.z + 0.07 * Math.sin(an) * (1 - k)), gira(Y, an).multiply(gira(eje, cae)));
    },
    hechos: [
      [t0 + 20, () => suena.vuela(ms - 60)],
      [T1, () => (suena.rebota(0.9), m.sacude(0.25), m.destello(new Vector3(a.x, piso, a.z), "#fff0cc", 0.9, { ms: 420, aro: true }))],
      [T2, () => suena.rebota(0.4)],
      [T2 + da * 0.3, () => suena.moneda(da * 0.7)],
    ],
  };
}

type Ataque = { pega: number; suelta: number; posada: number; alto: number; foco?: Vector3; va: (s: number) => void; hechos: Hechos; lentas: [number, number, number][]; vuela: Parameters<typeof alaBarra>[5] };
type Duelo = { m: MesaBackgammon; p: Ficha; P: Vector3; V: Vector3; w: Vector3; cam: Vector3 };
/** Sube, se pone de canto y cae con todo su peso en la orilla de la otra, que salta como una moneda. */
function deCanto({ p, P, V, w, cam }: Duelo): Ataque {
  const SUBE = 430, CUELGA = SUBE + 190, pega = CUELGA + 120, PISA = pega + 75, VUELCA = pega + 330, posada = VUELCA + 240;
  // pega en la orilla de allá, sin meterse en la pared del estuche ni en la pila de al lado
  const filo = V.clone().addScaledVector(w, -Math.max(0, Math.min(0.36, 0.5 / Math.max(0.01, Math.abs(w.z)) - R, 0.54 / Math.max(0.01, Math.abs(w.x)) - 0.41))), toca = V.y + MEDIO + R, arriba = filo.clone().setY(2.55);
  // se pone de canto enseñando la cara torneada a quien mira
  const lado = new Vector3().crossVectors(w, Y).dot(cam) < 0 ? -1 : 1, de = (c: Vector3, an: number) => suelta(p, c, gira(w, lado * an));
  return {
    pega, suelta: pega + 4, posada, alto: 2.9,
    lentas: [[pega - 70, pega - 12, 0.5]],
    vuela: { ms: 560, sube: 2.5, vueltas: 2, da: 660 },
    va: (s) => {
      if (s < SUBE) {
        const v = suave(s / SUBE);
        return de(mezclaV(P, arriba, v).setY(mezcla(P.y, arriba.y, sale(s / SUBE))), 2.5 * PI * v);
      }
      if (s < pega) {
        // se queda un instante en el aire, toma impulso y cae
        const k = tramo(s, SUBE, CUELGA), u = tramo(s, CUELGA, pega);
        return de(filo.clone().setY(mezcla(arriba.y + 0.3 * suave(k), toca, u * u)), PI / 2 + 0.05 * Math.sin(s * 0.09) * (1 - u));
      }
      if (s < VUELCA) return de(filo.clone().setY(mezcla(toca, PISO + R, sale(tramo(s, pega + 4, PISA)))), PI / 2 + 0.16 * Math.sin((s - pega) * 0.045) * Math.exp(-(s - pega) / 130));
      const u = tramo(s, VUELCA, posada), an = s < posada ? (PI / 2) * (1 - u * u) : 0.09 * arco(tramo(s, posada, posada + 90));
      de(mezclaV(filo, V, u).setY(PISO + apoyo(an)), an);
    },
    hechos: [[0, () => suena.levanta()], [60, () => suena.salta()], [CUELGA - 160, () => suena.impulso(260)], [posada, () => suena.clac(0, 1)], [posada + 90, () => suena.clac(1, 0.35)]],
  };
}
/** Llega por el camino del centro, retrocede resbalando y la empuja contra el borde: la otra salta como un corcho. */
function empuja({ m, p, P, V }: Duelo): Ataque {
  const LLEGA = 330, ATRAS = LLEGA + 210, pega = ATRAS + 125, posada = pega + 260, o = new Vector3(0, 0, Math.sign(V.z));
  const pista = V.clone().addScaledVector(o, -1.75), lejos = pista.clone().addScaledVector(o, -0.42), contra = V.clone().addScaledVector(o, -2 * R), eje = ejeDe(o);
  return {
    pega, suelta: pega + 10, posada, alto: 2.3, foco: plano(V).addScaledVector(o, -0.85),
    lentas: [[pega - 70, pega - 12, 0.5]],
    vuela: { ms: 540, sube: 2.3, vueltas: 2, da: 620 },
    va: (s) => {
      if (s < LLEGA) {
        const v = tramo(s, 50, LLEGA);
        return suelta(p, mezclaV(P, pista, mezcla(v, suave(v), 0.6)).setY(mezcla(P.y, pista.y, v) + 1.05 * arco(v)), gira(eje, 0.16 * Math.sin(v * PI * 2)));
      }
      if (s < ATRAS) return suelta(p, mezclaV(pista, lejos, sale(tramo(s, LLEGA + 40, ATRAS))));
      if (s < pega) return suelta(p, mezclaV(lejos, contra, tramo(s, ATRAS, pega) ** 1.8));
      const t = s - pega, c = mezclaV(contra, V, sale(tramo(t, 4, 170)));
      suelta(p, c.addScaledVector(o, -0.07 * arco(tramo(t, 170, 260))));
    },
    hechos: [
      [0, () => suena.levanta()], [LLEGA, () => suena.clac(0, 0.7)], [LLEGA + 40, () => suena.resbala(170)], [ATRAS, () => suena.impulso(170)],
      ...[20, 60, 100].map((t): Hechos[number] => [ATRAS + t, () => m.polvo.echa(plano(p.g.position).setY(0.05), { cuantas: 3, color: MADERA, radio: 0.3, fuerza: 0.5, sube: 0.25, tam: 0.4, ms: 480, denso: 0.5 })]),
      [posada - 90, () => suena.clac(0, 0.8)],
    ],
  };
}
/** Visto de arriba, más corto: le cae encima y ocupa su lugar. */
function deArriba({ p, P, V }: Duelo): Ataque {
  const pega = 360, eje = ejeDe(rumbo(P, V));
  return {
    pega, suelta: pega + 8, posada: pega + 90, alto: 2, lentas: [], vuela: { ms: 430, sube: 1.7, vueltas: 1, da: 420 },
    va: (s) => {
      const v = tramo(s, 50, pega);
      suelta(p, mezclaV(P, V, suave(v)).setY(s < pega ? mezcla(P.y, V.y + ALTO, v) + 1.5 * arco(v) : mezcla(V.y + ALTO, V.y, sale(tramo(s, pega, pega + 70)))), gira(eje, 0.2 * Math.sin(v * PI * 2)));
    },
    hechos: [[0, () => suena.levanta()]],
  };
}

/** Comer: la cámara baja a mirar, la que está sola tiembla, el golpe, y se va a la barra con la cámara detrás. */
export function golpea(m: MesaBackgammon, x: Ev<"mueve">): Acto {
  const otro = (1 - x.a) as LadoBg, q = m.en[otro][25 - x.a2].pop()!, p = m.en[x.a][x.d].pop()!;
  m.en[x.a][x.a2].push(p);
  const kb = m.en[otro][BARRA].push(q) - 1, P = centro(p), V = m.reposo(x.a, x.a2, 0).c, B = m.reposo(otro, BARRA, kb).c, w = rumbo(V, B);
  const mira = m.perfil([V], w, [], [34], 44, 0.45), cam = new Vector3(Math.sin((mira.giro * PI) / 180), 0, Math.cos((mira.giro * PI) / 180));
  const cual = m.desdeArriba ? 2 : (x.n + x.a2 + x.d) % 2, at = [deCanto, empuja, deArriba][cual]({ m, p, P, V, w, cam }), va = alaBarra(m, q, V, B, at.suelta, at.vuela);
  const VUELVE = va.fin - 380, fin = Math.max(va.fin + 40, at.posada + 130), donde = at.foco ?? mezclaV(plano(V), plano(B), 0.1);
  return {
    fin, lentas: at.lentas, golpes: [at.pega],
    va: (s, _ds, dt) => {
      at.va(s);
      if (s < at.suelta) {
        // la ve venir: se echa atrás y tiembla
        const miedo = tramo(s, at.pega - 420, at.pega - 250), t = Math.sin(s * 0.14) * miedo;
        suelta(q, V.clone().addScaledVector(w, 0.05 * miedo).add(new Vector3(0.022 * t, apoyo(0.045 * t) - MEDIO, 0.022 * Math.cos(s * 0.19) * miedo)), gira(ejeDe(w), 0.045 * t));
      }
      va.va(s);
      if (s > at.suelta + 60 && s < VUELVE) {
        const c = va.donde(s + 120);
        m.persigue(m.alrededor(plano(c), 1.9, c.y + 0.8), { alto: mezcla(mira.alto, 44, tramo(s, at.suelta, va.llega)), giro: mira.giro }, dt, mezcla(380, 140, tramo(s, at.suelta, at.suelta + 300)));
      }
    },
    hechos: [
      ...at.hechos, ...va.hechos,
      [0, () => m.gasta(x), true],
      [0, () => m.acerca(m.alrededor(donde, 1.75, at.alto), mira, 520)],
      ...(x.a !== m.yo ? [[0, () => m.destello(plano(P), ORO, 0.75, { ms: 700, aro: true })]] as Hechos : []),
      [Math.max(0, at.pega - 400), () => suena.tirita(380)],
      [at.pega, () => {
        suena.golpazo(0.95);
        m.sacude(0.95);
        m.salpica(V, 1, [p, q]);
        m.polvo.echa(plano(V).setY(0.05), { cuantas: 18, color: MADERA, radio: 0.4, fuerza: 1.8, sube: 0.35, tam: 0.6, ms: 820, anillo: true });
        m.destello(plano(V), "#ffe9b8", 1.5, { ms: 420, fuerza: 0.8 });
        m.destello(plano(V), ORO, 2, { ms: 620, aro: true });
        m.chispas(V, { cuantas: 20, color: ORO, fuerza: 1.1, tam: 0.24, ms: 700 });
      }],
      [at.pega + 120, () => m.alPasar(x), true],
      [VUELVE, () => m.aleja(740)],
    ],
    cierra: () => m.asienta(),
    resumen: () => suena.golpazo(0.7),
  };
}

// ---------------------------------------------------------------- lo que no se puede
/** No hay cómo mover: lo intenta con cada dado, pega contra la fila que cierra ese punto y rebota. Así se ve por qué pierde el turno. */
export function noPuede(m: MesaBackgammon, x: Ev<"paso">): Acto {
  const otro = (1 - x.a) as LadoBg, mias = m.en[x.a], van = chocanBg(m.en.map((l) => l.map((y) => y.length)) as FichasBg, x.a, m.tiro?.v ?? []);
  const CADA = ANIMA.intenta, l = van.map(({ d, cierra }, i) => {
    const p = mias[d][mias[d].length - 1], de = m.reposo(x.a, d, mias[d].length - 1).c, n = m.en[otro][cierra].length, L = m.reposo(otro, cierra, Math.min(n, 5) - 1).c, o = new Vector3(0, 0, Math.sign(L.z));
    return { p, de, L, o, c: L.clone().addScaledVector(o, -2 * R).setY(L.y + 0.06), t0: 60 + i * CADA, fila: filaDe(m, otro, cierra, Math.min(n, 5)), eje: ejeDe(o) };
  });
  const sola = l[0]?.p ?? mias.slice(1).reverse().find((y) => y.length)?.at(-1), casa = l.length ? l[l.length - 1].de : sola ? centro(sola) : new Vector3(), ACABA = l.length ? l[l.length - 1].t0 + 690 : 60, fin = ACABA + 330;
  const medio = l.reduce((s, y) => s.add(plano(y.L)).add(plano(y.de)), new Vector3()).divideScalar(Math.max(1, l.length * 2)), ancho = Math.max(1.9, ...l.flatMap((y) => [plano(y.L), plano(y.de)]).map((v) => v.distanceTo(medio) + 0.5));
  return {
    fin, golpes: l.map((y) => y.t0 + 320),
    va: (s) => {
      for (const { p, de, c, t0, o, fila, eje } of l) {
        const t = s - t0;
        if (t < 0 || t > 690) continue;
        if (t < 320) {
          const v = tramo(t, 50, 320);
          suelta(p, mezclaV(de, c, mezcla(v, suave(v), 0.5)).setY(mezcla(de.y, c.y, v) + 1.15 * arco(v)), gira(eje, 0.3 * v));
        } else {
          // rebota dando una vuelta hacia atrás y cae otra vez en su sitio
          const v = tramo(t, 323, 660);
          suelta(p, mezclaV(c, de, mezcla(v, sale(v), 0.4)).setY(mezcla(c.y, de.y, v) + 1.35 * arco(v)), gira(eje, 0.3 - (PI * 2 + 0.3) * v));
        }
        // las que cierran se plantan
        tiembla(fila, t - 320, o, 1.5);
      }
      // y al final dice que no
      if (s > ACABA && sola) {
        const k = tramo(s, ACABA, fin), an = 0.2 * Math.sin(k * PI * 4) * (1 - k);
        suelta(sola, casa.clone().setY(casa.y - MEDIO + apoyo(an)), gira(new Vector3(1, 0, 0), an));
      }
    },
    hechos: [
      ...(l.length ? [[0, () => m.acerca(m.alrededor(medio, ancho, 1.7), { alto: 46, giro: m.cara }, 460)], [fin - 260, () => m.aleja(720)]] as Hechos : []),
      ...l.flatMap(({ t0, L, c }, i): Hechos => [
        [t0 + 30, () => suena.salta()],
        [t0 + 320, () => {
          suena.choca();
          m.sacude(0.45);
          m.destello(plano(L), "#ff8a5c", 1.15, { ms: 620, aro: true });
          m.destello(plano(L), "#ffb27a", 1, { ms: 560, fuerza: 0.7 });
          m.polvo.echa(plano(c).setY(0.1), { cuantas: 6, color: MADERA, radio: 0.25, fuerza: 1, tam: 0.42, ms: 480 });
        }],
        [t0 + 660, () => suena.clac(0, 0.7)],
        ...(i ? [] : [[t0 + 360, () => m.alPasar(x), true] as Hechos[number]]),
      ]),
      ...(l.length ? [] : [[60, () => m.alPasar(x), true] as Hechos[number]]),
      [ACABA + 20, () => suena.nones()],
    ],
    cierra: () => m.asienta(),
    resumen: () => suena.nones(),
  };
}

// ---------------------------------------------------------------- sacar
/** Sale a la bandeja: cae de canto, resbala y choca con las que ya están, cada una con su nota. La última va con más fuerza. */
export function saca(m: MesaBackgammon, x: Ev<"mueve">, ultima: boolean): Acto {
  const p = m.en[x.a][x.d].pop()!, k = m.en[x.a][0].push(p) - 1, de = centro(p), { c: a, q } = m.reposo(x.a, 0, k), s0 = Math.sign(a.z), EJE = new Vector3(1, 0, 0);
  const entra = a.clone().setZ(s0 * Math.max(Math.abs(a.z), ultima ? 5.22 : 4.95)), largo = entra.distanceTo(a), ALZA = 50, CAE = ALZA + (ultima ? 420 : 250), LLEGA = CAE + (largo > 0.05 ? 50 + largo * 34 : 20);
  const fila = filaDe(m, x.a, 0, k), hacia = new Vector3(0, 0, -s0), vuelta = PI / 2 + (ultima ? PI * 2 : 0), sube = ultima ? 2.5 : 1.25, f = ultima ? 1 : 0.8;
  return {
    fin: LLEGA + 90, golpes: ultima ? [LLEGA] : undefined,
    va: (s) => {
      if (s < ALZA) return suelta(p, de.clone().setY(de.y + 0.14 * sale(s / ALZA)));
      if (s < CAE) {
        const v = tramo(s, ALZA, CAE);
        suelta(p, mezclaV(de, entra, mezcla(v, suave(v), 0.5)).setY(mezcla(de.y + 0.14, entra.y, v) + sube * arco(v)), gira(EJE, vuelta * suave(v)));
      } else {
        const v = tramo(s, CAE, LLEGA);
        suelta(p, mezclaV(entra, a, ultima ? v * v : v).setY(a.y + 0.08 * arco(tramo(s, CAE, CAE + 90))), q);
      }
      p.pie.visible = s < CAE - 60;
      if (s > LLEGA) tiembla(fila, s - LLEGA, hacia, ultima ? 2.4 : 1.2);
    },
    hechos: [
      [0, () => suena.levanta()],
      [0, () => m.gasta(x), true],
      ...(ultima ? [[40, () => suena.alcorona()] as Hechos[number]] : []),
      ...(x.a !== m.yo ? [[0, () => m.destello(plano(de), ORO, 0.75, { ms: 700, aro: true })]] as Hechos : []),
      [CAE, () => (suena.rebota(0.45 * f), largo > 0.4 && suena.resbala(LLEGA - CAE))],
      [LLEGA, () => {
        suena.guarda(k, f);
        m.chispas(a.clone().setY(a.y + 0.3), { cuantas: ultima ? 26 : 6, color: ORO, fuerza: ultima ? 1.3 : 0.6, tam: 0.2, ms: ultima ? 900 : 460 });
        if (ultima) m.sacude(0.6);
      }],
      [LLEGA, () => m.alPasar(x), true],
    ],
    cierra: () => m.asienta(),
    resumen: () => suena.guarda(k, f),
  };
}

/** Ganó: la cámara va a su bandeja, y las quince se encienden una por una mientras se cuentan. */
export function gano(m: MesaBackgammon, x: Ev<"gana">): Acto {
  const l = m.en[x.a][0], sitios = l.map((_, k) => m.reposo(x.a, 0, k)), EMPIEZA = 560, CADA = 100, OLA = EMPIEZA + l.length * CADA + 160, fin = OLA + 900;
  const centroB = sitios.reduce((s, y) => s.add(y.c), new Vector3()).divideScalar(Math.max(1, l.length)), puntos = [-2.5, 2.5].flatMap((z) => [-0.9, 0.9].map((dx) => new Vector3(centroB.x + dx, 0, centroB.z + z))).concat(new Vector3(centroB.x, 1.5, centroB.z));
  const giro0 = m.cara - 20;
  return {
    fin,
    va: (s, _ds, dt) => {
      if (s > 760) m.persigue(puntos, { alto: 40, giro: giro0 + 40 * suave(tramo(s, 400, fin + 200)) }, dt, 200);
      l.forEach((p, k) => {
        // primero cada una en su cuenta; después, todas en ola
        const t = s - EMPIEZA - k * CADA, o = s - OLA - k * 28, y = 0.34 * arco(tramo(t, 0, 230)) + 0.62 * arco(tramo(o, 0, 360));
        suelta(p, sitios[k].c.clone().setY(sitios[k].c.y + y), sitios[k].q);
        p.pie.visible = false;
      });
    },
    hechos: [
      [0, () => m.acerca(puntos, { alto: 40, giro: giro0 }, 760)],
      [60, () => m.alPasar(x), true],
      ...l.flatMap((_, k): Hechos => {
        const { c } = sitios[k], t = EMPIEZA + k * CADA, n = k + 1;
        return [[t, () => {
          suena.cuenta(k);
          m.destello(c.clone().setY(0.1), ORO, 0.62, { ms: fin - t + 500 });
          if (n === l.length) m.numero(centroB.clone().setY(1), String(n), { ms: fin - t, px: 66 });
          else if (n % 5 === 0) m.numero(c.clone().setY(0.7), String(n), { ms: 620, px: 46 });
        }]];
      }),
      [OLA, () => {
        m.fiesta();
        m.sacude(0.3);
        m.chispas(centroB.clone().setY(0.6), { cuantas: 46, color: ORO, fuerza: 1.9, tam: 0.3, ms: 1250 });
        m.destello(centroB.clone().setY(0.12), ORO, 3.2, { ms: 1000, fuerza: 0.8 });
      }],
      [OLA + 300, () => m.chispas(centroB.clone().setY(0.6), { cuantas: 34, color: "#fff0c0", fuerza: 1.6, tam: 0.24, ms: 1100 })],
    ],
    cierra: () => m.asienta(),
    resumen: () => m.fiesta(),
  };
}
