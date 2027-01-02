/**
 * Lo que se ve en el ludo y el parchís, momento por momento (pedido de Luis, 1-ene-2027): el dado que se lanza y bota, la ficha que
 * brinca de su nido y anda pisando fuerte, y la comida, que es el momento grande. Hay tres maneras de comer, y cuál toca sale del número
 * de la jugada (así los dos teléfonos ven la misma): le cae encima y la deja como acordeón, la embiste como un toro y la saca girando como
 * trompo, o le da un coletazo. La comida sale por los aires, rebota en la madera y se bambolea en su nido hasta quedar parada.
 *
 * Cada función arma un `Acto` (relato.ts) con las fichas donde están en ese momento, y al cerrar las deja donde dicen las reglas.
 */
import { Quaternion, Vector3, type Group, type Mesh } from "three";
import { ANIMA, CASA, pasoMs, type EvParchis } from "@shared/mesa/parchis";
import { mezcla, sale, suave, tramo, type Mirada } from "./escena";
import { suena } from "./carrera-sonido";
import type { MesaCarrera } from "./carrera-mesa";
import { arco, azar, mezclaV, plano, type Acto } from "./relato";

/** Una ficha en la mesa: `g` va pegado al piso, con la sombra de su pie, y `fig` es la figura, que brinca, se inclina y se aplasta. */
export type Peon = { g: Group; fig: Mesh; pie: Mesh };
export type Ev<T extends EvParchis["t"] = EvParchis["t"]> = Extract<EvParchis, { t: T }> & { n: number };
type Hechos = NonNullable<Acto["hechos"]>;
/** Una parte de un acto: se mueve, deja sus hechos y termina en `fin`. */
type Parte = { fin: number; va: (s: number) => void; hechos: Hechos };

/** El radio del pie de una ficha y lo alto que es. */
const PIE = 0.395, ALTO = 1.13;
const PI2 = Math.PI * 2;
const FRENTE = new Vector3(0, 0, 1);
const rumboDe = (an: number) => new Vector3(Math.cos(an), 0, Math.sin(an));

// ---------------------------------------------------------------- una ficha que se mueve
export type Porte = { y?: number; incl?: number; rumbo?: Vector3; sy?: number; /** Gira sobre su centro (en el aire) y no sobre el borde de su pie. */ aire?: boolean };
const Q = new Quaternion(), EJE = new Vector3(), V1 = new Vector3(), V2 = new Vector3();
/** Pone la figura a `y` del piso, inclinada `incl` hacia `rumbo`, y estirada o aplastada (`sy`) sin perder cuerpo. */
export function posa(p: Peon, { y = 0, incl = 0, rumbo = FRENTE, sy = 1, aire = false }: Porte = {}) {
  const w = 1 / Math.sqrt(sy);
  Q.setFromAxisAngle(EJE.set(rumbo.z, 0, -rumbo.x).normalize(), incl);
  if (aire) V1.set(0, 0.5 * sy, 0);
  else V1.set(rumbo.x, 0, rumbo.z).normalize().multiplyScalar(PIE * w * Math.sign(incl));
  p.fig.scale.set(w, sy, w);
  p.fig.quaternion.copy(Q);
  p.fig.position.copy(V1).sub(V2.copy(V1).applyQuaternion(Q));
  p.fig.position.y += y / (p.g.scale.x || 1);
  p.pie.scale.setScalar(1.05 * w * Math.max(0.35, 1 - y * 0.2));
}
/** Al caer se aplasta y se recupera (`t`: milisegundos desde que pisó). */
const rebote = (t: number, f = 0.3) => (t < 0 ? 1 : 1 - f * Math.exp(-t / 75) * Math.cos(t / 34));

type Brinco = { de: Vector3; a: Vector3; t0: number; ms: number; sube: number; k: number };
/** De casilla en casilla. Donde hay otra ficha no se pisa: se pasa por encima de un solo salto. */
function brincos(de: Vector3, camino: Vector3[], libre: (i: number) => boolean, paso: number): Brinco[] {
  const l: Brinco[] = [];
  let desde = de, i0 = 0;
  camino.forEach((a, i) => {
    if (i < camino.length - 1 && !libre(i)) return;
    const n = i + 1 - i0;
    l.push({ de: desde, a, t0: i0 * paso, ms: n * paso, sube: n > 1 ? 1.3 + n * 0.16 : paso < 120 ? 0.34 : 0.5, k: i });
    desde = a;
    i0 = i + 1;
  });
  return l;
}
/** Un salto: se agacha, se estira en el aire, y pisa. */
function brinca(p: Peon, b: Brinco, s: number) {
  const u = tramo(s, b.t0, b.t0 + b.ms), v = tramo(u, 0.1, 0.95), d = plano(b.a).sub(plano(b.de));
  p.g.position.lerpVectors(b.de, b.a, v);
  posa(p, { y: b.sube * arco(v), incl: 0.2 * Math.cos(v * Math.PI) * (v > 0 && v < 1 ? 1 : 0.5), rumbo: d.lengthSq() > 1e-4 ? d : FRENTE, sy: v <= 0 || v >= 1 ? 0.82 : 1 + 0.14 * Math.sin(v * Math.PI), aire: true });
}

type Mudanza = { p: Peon; de: Vector3; a: Vector3; s0: number; s1: number; t0: number; t1: number };
/** Las demás se hacen lugar: se acomodan cuando una se va, y se apartan cuando otra llega (en `llega`). */
function mudanzas(m: MesaCarrera, quien: Peon, sin: number[][], con: number[][], llega: number): Mudanza[] {
  const l: Mudanza[] = [], antes = m.lugares(sin), luego = m.lugares(con);
  m.todas((p, a, f) => {
    if (p === quien || sin[a][f] === CASA || con[a][f] === CASA) return;
    const aqui = { p: p.g.position.clone(), s: p.g.scale.x }, uno = antes(a, f), dos = luego(a, f);
    for (const [x, y, t0, t1] of [[aqui, uno, 0, 180], [uno, dos, Math.max(180, llega - 190), Math.max(190, llega)]] as const)
      if (x.p.distanceTo(y.p) > 0.001 || Math.abs(x.s - y.s) > 0.001) l.push({ p, de: x.p, a: y.p, s0: x.s, s1: y.s, t0, t1 });
  });
  return l;
}
const acomoda = (l: Mudanza[], s: number) => l.forEach(({ p, de, a, s0, s1, t0, t1 }) => {
  if (s < t0 || s > t1 + 60) return;
  const k = suave(tramo(s, t0, t1));
  p.g.position.lerpVectors(de, a, k);
  p.g.scale.setScalar(mezcla(s0, s1, k));
  posa(p, { y: 0.16 * arco(tramo(s, t0, t1)) });
});
const foto = (pos: number[][]) => pos.map((l) => [...l]);
const pon = (pos: number[][], a: number, f: number, x: number) => {
  const l = foto(pos);
  l[a][f] = x;
  return l;
};
/** El tono del polvo de la piedra y el de la madera. */
const PIEDRA = "#d9cbb4", MADERA = "#c9a67c";

// ---------------------------------------------------------------- el dado
/** Sale de la mano de quien juega (desde el lado de su casa), bota, pega contra el borde de la bandeja y rueda hasta asentarse. */
export function dado(m: MesaCarrera, x: Ev<"dado">, malo: boolean): Acto {
  const d = m.dado, piso = m.piso, lado = m.bandeja.worldToLocal(m.t.luz(m.color(x.a))).setY(0).normalize();
  const en = (px: number, pz: number, y = piso) => new Vector3(px, y, pz), r1 = azar(x.n) - 0.5, r2 = azar(x.n, 2) - 0.5;
  const giro = r2 * 0.56, sx = Math.abs(lado.x) > 0.12 ? Math.sign(lado.x) : x.n % 2 ? 1 : -1;
  let mano: Vector3, tramos: Parameters<typeof d.lanza>[2];
  if (m.t.bandeja) {
    const fin = en(r1 * 1.9, r2 * 0.36), pared = en(-sx * 2.02, fin.z * 0.6), vuelve = en(-sx * 1.5, fin.z * 0.8);
    mano = en(sx * 3.1, Math.max(-2.1, Math.min(2.1, lado.z * 2.4)), piso + 2.9);
    tramos = [{ a: en(sx * 0.75, fin.z * 0.4), ms: 185, sube: 0.25, gira: 0.85 }, { a: pared, ms: 215, sube: 1.15, gira: 0.8 }, { a: vuelve, ms: 95, sube: 0.24, gira: 0.16 }, { a: fin, ms: 190, gira: Math.max(0.25, vuelve.distanceTo(fin) / (4 * d.lado)) }];
  } else {
    const fin = en(r1 * 0.7, r2 * 0.6), cruz = new Vector3(-lado.z, 0, lado.x).multiplyScalar(r1 * 1.5);
    const p2 = fin.clone().addScaledVector(lado, -1.25).add(cruz), p3 = mezclaV(p2, fin, 0.3);
    mano = lado.clone().multiplyScalar(3.5).setY(piso + 2.7);
    tramos = [{ a: fin.clone().addScaledVector(lado, 1.35).add(cruz.clone().multiplyScalar(-0.5)), ms: 185, sube: 0.25, gira: 0.8 }, { a: p2, ms: 215, sube: 1, gira: 0.75 }, { a: p3, ms: 95, sube: 0.22, gira: 0.15 }, { a: fin, ms: 190, gira: Math.max(0.25, p3.distanceTo(fin) / (4 * d.lado)) }];
  }
  const tiro = d.lanza(x.v, mano, tramos, giro, 120), ALZA = 150, queda = ALZA + tiro.dura;
  const p0 = d.obj.position.clone(), q0 = d.obj.quaternion.clone();
  tiro.va(0);
  const p1 = d.obj.position.clone(), q1 = d.obj.quaternion.clone();
  d.obj.position.copy(p0);
  d.obj.quaternion.copy(q0);
  const buena = !malo && m.buena(x), fin = tramos[tramos.length - 1].a;
  return {
    // con el número ya quieto, un momento para leerlo
    fin: ANIMA.dado - 110,
    va: (s) => {
      if (s >= ALZA) return tiro.va(s - ALZA);
      const k = suave(s / ALZA);
      d.obj.position.lerpVectors(p0, p1, k);
      d.obj.position.y += 0.5 * arco(k);
      d.obj.quaternion.slerpQuaternions(q0, q1, k);
    },
    hechos: [
      [0, () => suena.agita()],
      ...tiro.golpes.map(([ms, f], i): Hechos[number] => [ALZA + ms, () => {
        suena.bota(f);
        m.polvo.echa(d.obj.getWorldPosition(new Vector3()).setY(piso + 0.08), { cuantas: 3, color: MADERA, radio: 0.5, fuerza: 0.9, sube: 0.25, tam: 0.45, ms: 420, denso: 0.3 });
        if (!i) m.sacude(0.22);
      }]),
      [queda, () => {
        suena.bota(0.3);
        if (!buena) return;
        const p = m.bandeja.localToWorld(fin.clone());
        suena.buena();
        m.destello(p, "#ffb52e", 2.6, { ms: 900 });
        m.destello(p, "#ffd56b", 2.5, { ms: 620, aro: true });
        m.destello(p, "#ffd56b", 2.1, { ms: 620, aro: true, espera: 130 });
        m.chispas(p.clone().setY(p.y + d.lado), { cuantas: 24, color: "#ffc94f", fuerza: 1.5, tam: 0.5, ms: 950 });
      }],
      [queda, () => m.alPasar(x), true],
    ],
    cierra: () => d.deja(x.v, fin, giro),
    resumen: () => (buena ? suena.buena() : suena.bota(0.8)),
  };
}

/** Tres seises: el dado se enoja y da un pisotón. En el parchís, la última ficha que se movió se cae y vuelve a casa a los tumbos. */
export function tres(m: MesaCarrera, x: Ev<"tres">): Acto {
  const d = m.dado, p0 = d.obj.position.clone(), q0 = d.obj.quaternion.clone(), piso = m.bandeja.localToWorld(new Vector3(p0.x, m.piso, p0.z)), ENOJO = 520;
  const q = new Quaternion(), z = new Vector3(0, 0, 1);
  const p = x.f === null ? null : m.peon(x.a, x.f), de = p?.g.position.clone(), nido = p && m.t.casa(m.color(x.a), x.f!, m.nFichas), s0 = p?.g.scale.x ?? 1;
  const con = x.f === null ? m.pos : pon(m.pos, x.a, x.f, CASA), mudan = p ? mudanzas(m, p, con, con, 200) : [];
  // los tumbos: cada uno más corto y más bajo que el anterior
  const T = [0, 380, 690, 920], H = [1.9, 1.25, 0.7], F = [0, 0.48, 0.8, 1], CAE = ENOJO + 260, u = p ? plano(nido!).sub(plano(de!)).normalize() : FRENTE;
  const llega = CAE + T[3], cola = p ? bamboleo(p, llega, 420, 0.4, Math.atan2(u.z, u.x)) : null, medio = p ? mezclaV(plano(de!), plano(nido!), 0.55) : piso;
  return {
    fin: p ? ANIMA.tres - 130 : 1250,
    golpes: [ENOJO],
    va: (s) => {
      const k = tramo(s, 0, ENOJO - 110), cae = tramo(s, ENOJO - 110, ENOJO);
      if (s < ENOJO) {
        d.obj.position.set(p0.x + 0.07 * k * Math.sin(s * 0.13), p0.y + (cae ? 0.9 * (1 - cae * cae) : 0.9 * suave(tramo(s, 240, ENOJO - 110))), p0.z);
        d.obj.quaternion.copy(q.setFromAxisAngle(z, 0.16 * k * Math.sin(s * 0.09) * (1 - cae))).multiply(q0);
      } else {
        d.obj.position.copy(p0);
        d.obj.quaternion.copy(q0);
      }
      if (!p || !de || !nido) return;
      acomoda(mudan, s - CAE);
      if (s < CAE) return void (s > 150 && posa(p, { incl: 0.05 * Math.sin(s * 0.1) * tramo(s, 150, 400) }));
      for (let i = 0; i < 3; i++) {
        if (s < CAE + T[i] || s >= CAE + T[i + 1]) continue;
        const v = (s - CAE - T[i]) / (T[i + 1] - T[i]);
        p.g.position.lerpVectors(de, nido, mezcla(F[i], F[i + 1], v));
        p.g.scale.setScalar(mezcla(s0, m.t.escala, tramo(s, CAE, CAE + 400)));
        posa(p, { y: H[i] * arco(v), incl: PI2 * v, rumbo: u, aire: true });
      }
      if (s >= llega) {
        p.g.position.copy(nido);
        cola!.va(s);
      }
    },
    hechos: [
      [0, () => suena.enoja(ENOJO - 120)],
      [0, () => m.destello(piso, "#ff6a4a", 2.2, { ms: 900, fuerza: 0.8 })],
      [ENOJO, () => (suena.castigo(), m.sacude(0.7), m.destello(piso, "#ff7a55", 2.4, { aro: true }), m.polvo.echa(piso, { cuantas: 12, color: MADERA, radio: 0.9, fuerza: 1.6, anillo: true, tam: 0.6 }))],
      [ENOJO, () => m.alPasar(x), true],
      ...(p ? [[ENOJO + 30, () => m.acerca(m.alrededor(medio, Math.max(2.6, plano(de!).distanceTo(plano(nido!)) * 0.56), 1.8), { alto: 44, giro: m.cara }, 480)], [llega + 260, () => m.aleja(760)]] as Hechos : []),
      ...(p ? T.slice(1).map((t, i): Hechos[number] => [CAE + t, () => (suena.tumbo(i), m.polvo.echa(p.g.position, { cuantas: 6, color: MADERA, radio: 0.3, fuerza: 0.9, tam: 0.5 }))]) : []),
      ...(cola?.hechos ?? []),
    ],
    cierra: () => {
      d.obj.position.copy(p0);
      d.obj.quaternion.copy(q0);
      if (x.f !== null) m.pos = con;
      m.asienta();
    },
    resumen: () => suena.castigo(),
  };
}

// ---------------------------------------------------------------- andar
/** Lo que anda una ficha hasta su casilla (o, si la última es del golpe, hasta la última donde puede pararse antes). */
function anda(m: MesaCarrera, x: Ev<"mueve">, sin: number[][], hasta: Vector3 | null, s1: number): Parte & { en: Vector3 } {
  const p = m.peon(x.a, x.f), c = m.color(x.a), n = x.hasta - x.desde, paso = pasoMs(n), de = p.g.position.clone(), s0 = p.g.scale.x;
  const camino = Array.from({ length: n }, (_, k) => m.t.donde(c, x.desde + 1 + k)), libre = (i: number) => !m.hayEn(camino[i], sin);
  if (hasta) camino[n - 1] = hasta;
  else {
    camino.pop();
    while (camino.length && !libre(camino.length - 1)) camino.pop();
  }
  const bs = brincos(de, camino, libre, paso), fin = camino.length * paso;
  return {
    fin, en: camino[camino.length - 1] ?? de,
    va: (s) => {
      if (!bs.length || s >= fin) return;
      brinca(p, bs.find((b) => s < b.t0 + b.ms)!, s);
      p.g.scale.setScalar(s > fin - paso && hasta ? mezcla(m.t.escala, s1, tramo(s, fin - paso, fin)) : mezcla(s0, m.t.escala, tramo(s, 0, 120)));
    },
    hechos: bs.flatMap((b): Hechos => [[b.t0 + b.ms - 8, () => suena.paso(b.k, n)], ...(b.ms > paso ? [[b.t0, () => suena.salta()] as Hechos[number]] : [])]),
  };
}

export function mueve(m: MesaCarrera, x: Ev<"mueve">): Acto {
  if (x.desde === CASA) return saleDeCasa(m, x);
  const p = m.peon(x.a, x.f), c = m.color(x.a), sin = pon(m.pos, x.a, x.f, CASA), con = pon(m.pos, x.a, x.f, x.hasta), a = m.lugares(con)(x.a, x.f);
  const pasos = anda(m, x, sin, a.p, a.s), T = pasos.fin, mudan = mudanzas(m, p, sin, con, T), casilla = m.t.donde(c, x.hasta);
  // otra de las suyas en la misma casilla: se juntan y se cuidan
  const par = m.suyas(x.a).filter((o) => o !== p && con[x.a][m.suyas(x.a).indexOf(o)] === x.hasta), junta = x.barrera ? T + 210 : 0;
  const lejos = x.hasta - x.desde >= 10;
  return {
    fin: T + ANIMA.asentar - 110 + (junta ? ANIMA.barrera - 50 : 0),
    golpes: junta ? [junta] : undefined,
    va: (s, _ds, dt) => {
      acomoda(mudan, s);
      pasos.va(s);
      // en una cuenta larga la cámara la acompaña, apenas
      if (lejos && s < T - 300) m.persigue(m.alrededor(p.g.position, 5.6, 1.2), { alto: 54, giro: m.cara }, dt, 420, 0);
      if (s < T) return;
      p.g.position.copy(a.p);
      p.g.scale.setScalar(a.s);
      const dos = [p, ...par];
      if (!junta) return posa(p, { sy: rebote(s - T, 0.24) });
      // la barrera: toman distancia y se juntan con un golpe seco
      const k = s < junta ? -0.42 * suave(tramo(s, T + 20, T + 130)) * (1 - tramo(s, T + 130, junta) ** 2) + 0.17 * tramo(s, T + 130, junta) ** 2 : 0.17 * (1 - suave(tramo(s, junta + 40, junta + 200)));
      dos.forEach((o) => {
        const l = o === p ? a.p : m.lugares(con)(x.a, m.suyas(x.a).indexOf(o)).p, u = plano(l).sub(plano(casilla));
        o.g.position.copy(l).addScaledVector(u, -k);
        posa(o, { incl: s < junta ? -0.3 * tramo(s, T + 130, junta) : 0, rumbo: u, sy: s < junta ? rebote(s - T, 0.24) : rebote(s - junta, 0.2) });
      });
    },
    hechos: [
      ...pasos.hechos,
      ...(lejos ? [[0, () => m.acerca(m.alrededor(p.g.position, 6.6, 1.2), { alto: 56, giro: m.cara }, 420, 0)] as Hechos[number]] : []),
      ...(lejos ? [[T - 300, () => m.aleja(700)] as Hechos[number]] : []),
      [T, () => {
        suena.pisa(0.5);
        m.polvo.echa(a.p, { cuantas: 5, color: PIEDRA, radio: 0.3, fuerza: 0.6, sube: 0.15, tam: 0.4, ms: 480, anillo: true, denso: 0.35 });
        if (par.length && !junta) m.destello(casilla, m.vivo(c), 1, { fuerza: 0.6 });
      }],
      ...(junta ? [[junta, () => {
        suena.barrera();
        m.sacude(0.3);
        m.destello(casilla, m.vivo(c), 1.5);
        m.destello(casilla, "#fff3cf", 1.3, { aro: true });
        m.chispas(casilla.clone().setY(0.5), { cuantas: 10, fuerza: 0.7, tam: 0.22, ms: 520 });
      }] as Hechos[number]] : []),
      [T, () => m.alPasar(x), true],
    ],
    cierra: () => cierra(m, con, [p, ...par]),
    resumen: () => (junta ? suena.barrera() : suena.pisa(0.5)),
  };
}
/** Cada una en su sitio, de pie. */
function cierra(m: MesaCarrera, pos: number[][], ps: Peon[]) {
  m.pos = pos;
  ps.forEach((p) => posa(p));
  m.asienta();
}

/** Brinca del nido a su salida y cae con un golpe que levanta polvo. */
function saleDeCasa(m: MesaCarrera, x: Ev<"mueve">): Acto {
  const p = m.peon(x.a, x.f), c = m.color(x.a), con = pon(m.pos, x.a, x.f, x.hasta), a = m.lugares(con)(x.a, x.f), de = p.g.position.clone(), s0 = p.g.scale.x, SALTA = 130, CAE = 480;
  const mudan = mudanzas(m, p, m.pos, con, CAE), casilla = m.t.donde(c, 0);
  return {
    fin: ANIMA.sale + ANIMA.asentar + (x.barrera ? ANIMA.barrera : 0) - 120,
    va: (s) => {
      acomoda(mudan, s);
      const u = tramo(s, SALTA, CAE);
      p.g.position.lerpVectors(de, a.p, u);
      p.g.scale.setScalar(mezcla(s0, a.s, u));
      if (s < SALTA) posa(p, { sy: mezcla(1, 0.66, sale(s / SALTA)) });
      // en el aire da una vuelta de contento
      else if (u < 1) posa(p, { y: (2.1 + de.distanceTo(a.p) * 0.1) * arco(u), incl: 0.42 * Math.sin(u * Math.PI), rumbo: rumboDe(u * PI2 * 1.25), sy: 1 + 0.2 * Math.sin(u * Math.PI), aire: true });
      else posa(p, { sy: rebote(s - CAE, 0.36) });
    },
    hechos: [
      [SALTA - 20, () => suena.sale()],
      [CAE, () => {
        suena.pisa(1);
        m.sacude(0.34);
        m.polvo.echa(a.p, { cuantas: 16, color: PIEDRA, radio: 0.34, fuerza: 1.5, sube: 0.3, tam: 0.62, ms: 760, anillo: true });
        m.destello(casilla, m.vivo(c), 1.5);
        if (x.barrera) suena.barrera();
      }],
      [CAE, () => m.alPasar(x), true],
    ],
    cierra: () => cierra(m, con, [p]),
    resumen: () => suena.pisa(0.8),
  };
}

// ---------------------------------------------------------------- comer
/** Se queda bamboleando sobre el borde de su pie, cada vez menos y más rápido, hasta quedar parada (`an`: hacia dónde se inclina al empezar). */
function bamboleo(p: Peon, t0: number, ms: number, amplio: number, an: number, vueltas = 3): Parte {
  const giro = (k: number) => an + PI2 * vueltas * (0.4 * k + 0.6 * k * k), toca: number[] = [];
  for (let k = 0, antes = 0; k <= 1; k += 0.01) {
    const v = Math.floor((giro(k) - an) / Math.PI);
    if (v > antes) toca.push(k);
    antes = v;
  }
  return {
    fin: t0 + ms,
    va: (s) => {
      const k = tramo(s, t0, t0 + ms);
      posa(p, { incl: amplio * (1 - k) ** 1.5, rumbo: rumboDe(giro(k)), sy: rebote(s - t0, 0.18) });
    },
    hechos: toca.map((k) => [t0 + k * ms, () => suena.bambolea(1 - k * 0.8)]),
  };
}
type Vuelo = Parte & { /** Por dónde anda (o andará) la que vuela, a los `s` milisegundos. */ donde: (s: number) => Vector3; llega: number };
/** Sale por los aires hasta su casa: el vuelo, un rebote en la madera y el bamboleo en su nido. `trompo`: gira sobre su pie en vez de dar volteretas. */
function vuelo(m: MesaCarrera, q: Peon, nido: Vector3, t0: number, { ms, sube, tumbos, trompo = false, lado = 0 }: { ms: number; sube: number; tumbos: number; trompo?: boolean; /** Da las vueltas de costado. */ lado?: number }): Vuelo {
  const de = q.g.position.clone(), s0 = q.g.scale.x, u = plano(nido).sub(plano(de)), l = u.length(), an = Math.atan2(u.z, u.x) + lado, rumbo = rumboDe(an);
  u.normalize();
  const cerca = nido.clone().addScaledVector(u, -Math.min(1, l * 0.3)), T1 = t0 + ms, T2 = T1 + 230, alto = sube + Math.min(1.3, l * 0.11), giro = (s: number) => an + (s - t0) * 0.024;
  const cola = bamboleo(q, T2, trompo ? 560 : 470, trompo ? 0.5 : 0.42, trompo ? giro(T2) : an + Math.PI, trompo ? 4 : 3);
  return {
    fin: cola.fin, llega: T1,
    donde: (s) => (s < T1 ? new Vector3().lerpVectors(de, cerca, tramo(s, t0, T1)).setY(alto * arco(tramo(s, t0, T1))) : new Vector3().lerpVectors(cerca, nido, tramo(s, T1, T2)).setY(0)),
    va: (s) => {
      if (s < t0) return;
      q.g.scale.setScalar(mezcla(s0, m.t.escala, tramo(s, t0, T1)));
      if (s >= T2) {
        q.g.position.copy(nido);
        return cola.va(s);
      }
      const v = tramo(s, t0, T1), w = tramo(s, T1, T2), y = s < T1 ? alto * arco(v) : 0.85 * arco(w);
      if (s < T1) q.g.position.lerpVectors(de, cerca, v);
      else q.g.position.lerpVectors(cerca, nido, w);
      const incl = trompo ? 0.55 : s < T1 ? (PI2 * tumbos + 0.5) * (1 - (1 - v) ** 1.25) : mezcla(0.5, -0.42, w);
      posa(q, { y, incl, rumbo: trompo ? rumboDe(giro(s)) : rumbo, sy: 1 + 0.35 * (1 - tramo(s, t0, t0 + 190)) * tramo(s, t0, t0 + 40), aire: true });
    },
    hechos: [
      [t0 + 30, () => suena.vuela(ms - 80, trompo)],
      [T1, () => (suena.rebota(1), m.sacude(0.3), m.polvo.echa(cerca, { cuantas: 9, color: MADERA, radio: 0.3, fuerza: 1.1, tam: 0.6, ms: 620 }))],
      [T2, () => (suena.rebota(0.6), m.polvo.echa(nido, { cuantas: 6, color: MADERA, radio: 0.4, fuerza: 0.7, tam: 0.45, ms: 480, anillo: true }))],
      ...cola.hechos,
    ],
  };
}

/** Cómo pega la que come: cuándo da el golpe, cuándo sale volando la otra y cuándo termina ella de acomodarse. */
type Ataque = { pega: number; suelta: number; posada: number; alto: number; va: (s: number) => void; hechos: Hechos; lentas: [number, number, number][]; vuela: Parameters<typeof vuelo>[4] };
type Duelo = { m: MesaCarrera; p: Peon; q: Peon; P: Vector3; V: Vector3; d: Vector3; T: number; s: number; sq: number; /** El tamaño de las fichas de esta mesa (1, las del ludo): los saltos y el encuadre van con él. */ K: number };

/** Le cae encima, la aplasta como un acordeón y el resorte la bota. */
function aplasta({ m, p, q, P, V, d, T, s: esc, sq, K }: Duelo): Ataque {
  const SALTA = T + 320, pega = SALTA + 380, suelta = pega + 400, posada = suelta + 330, techo = ALTO * sq;
  /** El acordeón: se aplasta de golpe y rebota tres veces, hasta que toma fuerza para soltarse. */
  const fuelle = (t: number) => (t < 0 ? 1 : 0.34 + 0.66 * Math.exp(-t / 26) + 0.15 * Math.sin((t / 105) * Math.PI) * (1 - t / 520) - 0.14 * tramo(t, 310, 385));
  return {
    pega, suelta, posada, alto: 3.9,
    lentas: [[pega - 130, pega - 20, 0.5]],
    vuela: { ms: 800, sube: 2.5, tumbos: 2 },
    va: (s) => {
      if (s < T) return;
      if (s < SALTA) {
        const k = tramo(s, T, SALTA);
        p.g.scale.setScalar(esc);
        posa(p, { sy: mezcla(1, 0.64, sale(k)) + 0.018 * k * Math.sin(s * 0.11), incl: -0.16 * k, rumbo: d });
      } else if (s < pega) {
        const u = tramo(s, SALTA, pega);
        p.g.position.lerpVectors(P, V, sale(u) * 0.35 + u * 0.65);
        posa(p, { y: techo * u + 1.6 * K * arco(u), incl: 0.3 * Math.sin(u * PI2), rumbo: d, sy: 1.14, aire: true });
      } else if (s < suelta) {
        p.g.position.copy(V);
        posa(p, { y: techo * fuelle(s - pega), sy: rebote(s - pega, 0.3), incl: 0.07 * Math.sin((s - pega) * 0.045), rumbo: d });
      } else if (s < posada) {
        const u = tramo(s, suelta, posada);
        posa(p, { y: techo * 0.25 * (1 - u) + 1.1 * K * arco(u), incl: 0.14 * Math.sin(u * PI2), rumbo: d, sy: 1.08, aire: true });
      }
      if (s >= pega && s < suelta) posa(q, { sy: fuelle(s - pega) });
    },
    hechos: [
      [T + 130, () => suena.impulso(230)],
      [SALTA, () => (suena.salta(), m.polvo.echa(P, { cuantas: 6, color: PIEDRA, radio: 0.3, fuerza: 0.8, tam: 0.45, ms: 500, anillo: true }))],
      [pega + 105, () => suena.resorte(0)],
      [pega + 215, () => suena.resorte(1)],
      [pega + 325, () => suena.resorte(2)],
      [suelta, () => suena.resorte(4)],
      [posada, () => suena.pisa(0.7)],
    ],
  };
}
/** Escarba dos veces, como un toro, y la embiste: la otra sale girando como un trompo. */
function embiste({ m, p, P, V, d, T, s: esc }: Duelo): Ataque {
  const ARRANCA = T + 560, pega = ARRANCA + 190, posada = pega + 470, atras = P.clone().addScaledVector(d, -0.34), contra = V.clone().addScaledVector(d, -0.72);
  return {
    pega, suelta: pega + 6, posada, alto: 1.7,
    lentas: [[pega - 90, pega - 20, 0.5]],
    vuela: { ms: 860, sube: 1.9, tumbos: 0, trompo: true },
    va: (s) => {
      if (s < T) return;
      p.g.scale.setScalar(esc);
      if (s < ARRANCA) {
        // cada escarbada la echa un poco para atrás
        const k = tramo(s, T, ARRANCA), pata = tramo(s, T + 90, T + 250) + tramo(s, T + 310, T + 470);
        p.g.position.lerpVectors(P, atras, suave(pata / 2)).addScaledVector(d, 0.05 * Math.sin(pata * PI2));
        posa(p, { incl: 0.36 * sale(tramo(k, 0, 0.3)) + 0.06 * Math.sin(pata * PI2), rumbo: d, sy: mezcla(1, 0.84, k) });
      } else if (s < pega) {
        const u = tramo(s, ARRANCA, pega);
        p.g.position.lerpVectors(atras, contra, u * u);
        posa(p, { incl: mezcla(0.36, 0.66, u), rumbo: d, sy: mezcla(0.84, 1.12, u) });
      } else if (s < posada) {
        // frena en la casilla, echada para atrás
        const t = s - pega;
        p.g.position.lerpVectors(contra, V, sale(tramo(t, 0, 260)));
        posa(p, { incl: t < 120 ? mezcla(0.66, -0.34, suave(t / 120)) : -0.34 * (1 - suave(tramo(t, 150, 440))), rumbo: d, sy: rebote(t, 0.22) });
      }
    },
    hechos: [
      ...[T + 100, T + 320].map((t): Hechos[number] => [t, () => (suena.escarba(), m.polvo.echa(p.g.position, { cuantas: 7, color: PIEDRA, radio: 0.24, fuerza: 1, sube: 0.5, tam: 0.5, ms: 620 }))]),
      [ARRANCA, () => suena.impulso(200)],
      ...[40, 90, 140].map((t): Hechos[number] => [ARRANCA + t, () => m.polvo.echa(p.g.position, { cuantas: 3, color: PIEDRA, radio: 0.2, fuerza: 0.5, sube: 0.4, tam: 0.5, ms: 560 })]),
      [pega + 130, () => (suena.escarba(), m.polvo.echa(V, { cuantas: 8, color: PIEDRA, radio: 0.3, fuerza: 1, sube: 0.35, tam: 0.5, ms: 620 }))],
    ],
  };
}
/** Se recuesta, gira sobre el borde de su pie y le da con la cabeza. */
function coletazo({ m, p, P, V, d, T, s: esc }: Duelo): Ataque {
  const AMAGA = T + 190, GIRA = T + 470, pega = GIRA + 185, posada = pega + 620, al = V.clone().addScaledVector(d, -0.98), an = Math.atan2(d.z, d.x);
  return {
    pega, suelta: pega + 6, posada, alto: 1.9,
    lentas: [[pega - 80, pega - 18, 0.5]],
    vuela: { ms: 840, sube: 2.3, tumbos: 2, lado: Math.PI / 2 },
    va: (s) => {
      if (s < T) return;
      p.g.scale.setScalar(esc);
      if (s < AMAGA) {
        const u = tramo(s, T, AMAGA);
        p.g.position.lerpVectors(P, al, u);
        return posa(p, { y: 0.34 * arco(u), sy: 1.05, aire: true });
      }
      p.g.position.copy(al);
      if (s < GIRA) {
        const k = suave(tramo(s, AMAGA, GIRA));
        return posa(p, { incl: 0.5 * k, rumbo: rumboDe(an - Math.PI * (0.75 + 0.55 * k)), sy: mezcla(1, 0.9, k) });
      }
      if (s < pega + 400) {
        // una vuelta entera hasta pegar, y el envión da otra más
        const t = tramo(s, GIRA, pega), v = tramo(s, pega, pega + 400), vuelta = s < pega ? -1.3 * (1 - t ** 1.7) * Math.PI : PI2 * 1.5 * (1 - (1 - v) ** 2.2);
        return posa(p, { incl: s < pega ? mezcla(0.5, 0.98, t) : 0.98 * (1 - suave(v)), rumbo: rumboDe(an + vuelta), sy: mezcla(0.9, 1.06, t) });
      }
      const u = tramo(s, pega + 410, posada);
      p.g.position.lerpVectors(al, V, u);
      posa(p, { y: 0.6 * arco(u), sy: 1.06, aire: true });
    },
    hechos: [
      [AMAGA, () => suena.paso(0)],
      [AMAGA + 60, () => suena.impulso(260)],
      [GIRA + 20, () => suena.coletazo()],
      [posada, () => suena.pisa(0.6)],
    ],
  };
}
/** Visto de arriba, todo más corto: un salto encima y la otra sale volando. */
function deArriba({ p, P, V, d, T, s: esc, sq }: Duelo): Ataque {
  const SALTA = T + 120, pega = SALTA + 260, posada = pega + 260, techo = ALTO * sq * 0.5;
  return {
    pega, suelta: pega + 40, posada, alto: 2, lentas: [], vuela: { ms: 640, sube: 2, tumbos: 2 },
    va: (s) => {
      if (s < T) return;
      p.g.scale.setScalar(esc);
      if (s < SALTA) return posa(p, { sy: mezcla(1, 0.7, sale(tramo(s, T, SALTA))) });
      const u = tramo(s, SALTA, pega), v = tramo(s, pega, posada);
      p.g.position.lerpVectors(P, V, u);
      if (s < posada) posa(p, { y: v ? techo * (1 - v) + 0.5 * arco(v) : techo * u + 1.9 * arco(u), rumbo: d, aire: true });
    },
    hechos: [[SALTA, () => suena.salta()], [posada, () => suena.pisa(0.5)]],
  };
}

/** Comer: la cámara baja a mirar, la víctima se asusta, el golpe, y vuela a su casa con la cámara detrás. La que comió se luce. */
export function come(m: MesaCarrera, x: Ev<"mueve">, y: Ev<"come">): Acto {
  const p = m.peon(x.a, x.f), q = m.peon(y.victima, y.vf), c = m.color(x.a), sin = pon(m.pos, x.a, x.f, CASA), con = pon(pon(m.pos, y.victima, y.vf, CASA), x.a, x.f, x.hasta);
  const a = m.lugares(con)(x.a, x.f), deCasa = x.desde === CASA;
  const pasos = deCasa ? { fin: 0, en: p.g.position.clone(), va: () => {}, hechos: [] as Hechos } : anda(m, x, sin, null, a.s);
  const P = pasos.en, V = q.g.position.clone(), T = Math.max(pasos.fin, deCasa ? 0 : 60), d = plano(V).sub(plano(P)).normalize();
  const cual = m.desdeArriba ? 3 : deCasa || plano(V).distanceTo(plano(P)) > 1.6 ? 0 : (x.n * 7 + x.hasta) % 3;
  const k: Duelo = { m, p, q, P, V, d, T, s: deCasa ? p.g.scale.x : m.t.escala, sq: q.g.scale.x, K: m.t.escala / 1.16 }, at = [aplasta, embiste, coletazo, deArriba][cual](k);
  const nido = m.t.casa(m.color(y.victima), y.vf, m.nFichas), va = vuelo(m, q, nido, at.suelta, at.vuela);
  const VUELVE = va.fin - 260, LUCE = VUELVE + (m.desdeArriba ? 0 : 330), LUJO = cual ? 620 : 520, fin = Math.max(LUCE + LUJO, at.posada + 200);
  // la cámara, de lado, donde nadie tape
  const otras: Vector3[] = [];
  m.todas((o) => o !== p && o !== q && otras.push(o.g.position));
  const mira: Mirada = m.perfil([plano(V).setY(0.3), plano(V).setY(0.9), plano(P).setY(0.5)], d, otras), centro = mezclaV(plano(V), plano(P), deCasa ? 0.5 : 0.28), r = deCasa ? Math.max(2, P.distanceTo(V) * 0.62) : 1.75 * k.K;
  const BAJA = Math.max(0, T - 420), mudan = mudanzas(m, p, sin, con, at.posada);
  return {
    fin, lentas: at.lentas, golpes: [at.pega],
    va: (s, _ds, dt) => {
      pasos.va(s);
      if (s < at.pega) {
        // se da cuenta: un respingo, y luego tiembla echada para atrás
        const t = s - T + 120, miedo = tramo(t, 0, 200);
        if (t > 0) {
          q.g.position.copy(V).addScaledVector(d, 0.1 * miedo).add(new Vector3(Math.sin(s * 0.13) * 0.03 * miedo, 0, Math.cos(s * 0.17) * 0.03 * miedo));
          posa(q, { y: 0.42 * arco(tramo(t, 0, 200)), incl: (0.3 + 0.04 * Math.sin(s * 0.15)) * miedo, rumbo: d, sy: t < 200 ? 1 + 0.2 * Math.sin((t / 200) * Math.PI) : 1 - 0.1 * tramo(t, 200, 420) });
        }
      } else if (s < at.suelta) q.g.position.copy(V);
      at.va(s);
      va.va(s);
      acomoda(mudan, s);
      // la cámara va detrás de la que vuela
      if (s > at.suelta && s < VUELVE) {
        const q1 = va.donde(s + 150);
        m.persigue(m.alrededor(plano(q1), mezcla(1, k.K, 0.6) * 2.2, q1.y + 1.5), { alto: mezcla(mira.alto, 42, tramo(s, at.suelta, va.llega)), giro: mira.giro }, dt, mezcla(420, 130, tramo(s, at.suelta, at.suelta + 280)));
      }
      if (s < at.posada) return;
      p.g.position.copy(a.p).lerp(V, 1 - suave(tramo(s, at.posada, at.posada + 200)));
      p.g.scale.setScalar(mezcla(k.s, a.s, tramo(s, at.posada, at.posada + 200)));
      // se luce
      const t = tramo(s, LUCE, LUCE + LUJO);
      if (!t || t >= 1) return posa(p, { sy: rebote(s - at.posada, 0.26) });
      if (cual === 1) posa(p, { y: 0.5 * arco(t), incl: 0.55 * Math.sin(t * Math.PI), rumbo: rumboDe(t * PI2 * 2) });
      else if (cual === 2) posa(p, { y: 1.9 * arco(tramo(t, 0, 0.8)), incl: -PI2 * suave(tramo(t, 0.05, 0.75)), rumbo: d, sy: rebote((t - 0.8) * LUJO, 0.3), aire: t < 0.8 });
      else posa(p, { y: (t < 0.5 ? 1.15 : 0.8) * arco(t < 0.5 ? t * 2 : t * 2 - 1), sy: 1 + 0.16 * Math.sin(t * PI2 * 2), aire: true });
    },
    hechos: [
      ...pasos.hechos, ...at.hechos, ...va.hechos,
      [BAJA, () => m.acerca(m.alrededor(centro, r, at.alto * k.K), mira, 620)],
      [Math.max(0, T - 120), () => suena.tirita(at.pega - T + 60)],
      [at.pega, () => {
        suena.golpazo(1);
        m.sacude(1);
        m.salpica(V, 1, [p, q]);
        m.polvo.echa(V, { cuantas: 22, color: PIEDRA, radio: 0.4, fuerza: 2.1, sube: 0.35, tam: 0.75, ms: 900, anillo: true });
        m.destello(V, "#fff2cf", 1.7, { ms: 420, fuerza: 0.75 });
        m.destello(V, m.vivo(c), 2.3, { ms: 620, aro: true });
        m.chispas(plano(V).setY(0.6), { cuantas: 16, fuerza: 1.05, tam: 0.2, ms: 620 });
      }],
      // los veinte que se ganan salen de ahí
      ...(m.gana ? [[at.pega + 170, () => (m.numero(plano(V).setY(1.5), "+20", { ms: Math.max(1500, fin - at.pega - 60) }), suena.gana(5))] as Hechos[number]] : []),
      [at.pega + 120, () => m.alPasar(y), true],
      [VUELVE, () => m.aleja(780)],
      [LUCE, () => (suena.gana(3), m.destello(a.p, m.vivo(c), 1.7, { ms: 700 }), m.destello(a.p, "#fff3cf", 1.6, { ms: 620, aro: true }), m.festeja(x.a, p))],
    ],
    cierra: () => cierra(m, con, [p, q]),
    resumen: () => suena.golpazo(0.7),
  };
}

// ---------------------------------------------------------------- llegar
/** El último salto: sube alto, da una voltereta y cae en la meta con una columna de luz de su color. */
export function meta(m: MesaCarrera, x: Ev<"mueve">, y: Ev<"meta">): Acto {
  const p = m.peon(x.a, x.f), c = m.color(x.a), sin = pon(m.pos, x.a, x.f, CASA), con = pon(m.pos, x.a, x.f, x.hasta), a = m.lugares(con)(x.a, x.f);
  const pasos = anda(m, x, sin, null, a.s), T = pasos.fin, P = pasos.en, SALTA = T + 230, CAE = SALTA + 520, d = plano(a.p).sub(plano(P)).normalize(), mudan = mudanzas(m, p, sin, con, CAE);
  const todas = con[x.a].filter((z) => z === x.hasta).length, fin = CAE + (y.quedan ? 820 : 620), vivo = m.vivo(c);
  const mira = m.perfil([plano(a.p).setY(0.6)], d, [], [34], 36);
  return {
    fin, golpes: [CAE], lentas: [[CAE - 300, CAE - 170, 0.62]],
    va: (s) => {
      pasos.va(s);
      acomoda(mudan, s);
      if (s < T) return;
      if (s < SALTA) return posa(p, { sy: mezcla(1, 0.62, sale(tramo(s, T, SALTA))), incl: -0.12 * tramo(s, T, SALTA), rumbo: d });
      const u = tramo(s, SALTA, CAE);
      p.g.position.lerpVectors(P, a.p, u);
      p.g.scale.setScalar(mezcla(m.t.escala, a.s, u));
      if (u < 1) posa(p, { y: 3 * arco(u), incl: PI2 * suave(tramo(u, 0.12, 0.9)), rumbo: d, sy: 1.12, aire: true });
      else posa(p, { sy: rebote(s - CAE, 0.4) });
    },
    hechos: [
      ...pasos.hechos,
      [Math.max(0, T - 380), () => m.acerca(m.alrededor(plano(a.p), 2.4, 3.3), mira, 640)],
      [SALTA, () => (suena.alcorona(), m.polvo.echa(P, { cuantas: 6, color: PIEDRA, radio: 0.3, fuerza: 0.8, tam: 0.45, ms: 500, anillo: true }))],
      [CAE, () => {
        suena.corona(todas - 1);
        m.sacude(0.55);
        m.columna(a.p, vivo, { ms: 1250 });
        m.destello(a.p, vivo, 2, { ms: 800, fuerza: 0.6 });
        m.destello(a.p, vivo, 2.1, { ms: 620, aro: true });
        m.chispas(a.p.clone().setY(0.5), { cuantas: 26, color: vivo, fuerza: 1.5, tam: 0.26, ms: 1050 });
        m.chispas(a.p.clone().setY(0.5), { cuantas: 18, fuerza: 1.2, tam: 0.2, ms: 950 });
        m.festeja(x.a, p, 120);
      }],
      ...(m.gana && y.quedan ? [[CAE + 200, () => (m.numero(a.p.clone().setY(1), "+10", { ms: 1300 }), suena.gana(3))] as Hechos[number]] : []),
      [CAE, () => m.alPasar(y), true],
      ...(y.quedan ? [[CAE + 420, () => m.aleja(820)] as Hechos[number]] : []),
    ],
    cierra: () => cierra(m, con, [p]),
    resumen: () => suena.corona(todas - 1),
  };
}

/** Ganó: las suyas celebran en ola en el centro, y la cámara les da la vuelta despacio. */
export function gano(m: MesaCarrera, x: Ev<"fin">): Acto {
  const a = x.a ?? 0, todas = m.suyas(a), arriba = todas.filter((_, f) => m.pos[a][f] === m.t.meta), ps = arriba.length ? arriba : todas, c = m.color(a), vivo = m.vivo(c);
  const centro = ps.reduce((s, p) => s.add(plano(p.g.position)), new Vector3()).divideScalar(ps.length), r = Math.max(1.8, ...ps.map((p) => plano(p.g.position).distanceTo(centro) + 1.1)), fin = 3500;
  // cuatro olas; en la última, todas dan la voltereta
  const OLA = [380, 1020, 1660, 2400], CADA = 125, DURA = 430, giro0 = m.cara - 34;
  const casa = ps.map((p) => p.g.position.clone());
  return {
    fin,
    va: (s, _ds, dt) => {
      if (s > 720) m.persigue(m.alrededor(centro, r, 1.9), { alto: 33, giro: giro0 + 68 * suave(tramo(s, 500, fin + 300)) }, dt, 160);
      ps.forEach((p, i) => {
        const w = OLA.findIndex((t) => s >= t + i * CADA && s < t + i * CADA + DURA + 180);
        if (w < 0) return posa(p);
        const t = s - OLA[w] - i * CADA, u = tramo(t, 0, DURA);
        p.g.position.copy(casa[i]);
        if (u >= 1) return posa(p, { sy: rebote(t - DURA, 0.28) });
        posa(p, { y: (w === 3 ? 1.7 : 0.85) * arco(u), incl: w === 3 ? PI2 * suave(tramo(u, 0.1, 0.9)) : 0.2 * Math.sin(u * PI2), rumbo: rumboDe((i / ps.length) * PI2), sy: 1 + 0.16 * Math.sin(u * Math.PI), aire: true });
      });
    },
    hechos: [
      [0, () => m.acerca(m.alrededor(centro, r, 1.9), { alto: 33, giro: giro0 }, 760)],
      [60, () => m.fiesta()],
      ...OLA.flatMap((t, w) => ps.map((_, i): Hechos[number] => [t + i * CADA + 20, () => suena.ola(w * 2 + i)])),
      ...OLA.map((t, w): Hechos[number] => [t + 180, () => {
        const p = ps[(w * 2) % ps.length].g.position;
        m.chispas(plano(p).setY(1), { cuantas: 30, color: w % 2 ? "#ffd98a" : vivo, fuerza: 1.7, tam: 0.27, ms: 1150 });
        m.destello(centro, w % 2 ? "#ffe3a0" : vivo, r * 1.1, { ms: 800, aro: true, fuerza: 0.8 });
      }]),
      ...(arriba.length ? [[OLA[3] + 300, () => m.columna(centro.clone().setY(0.05), vivo, { alto: 4.2, r: r * 0.85, ms: 1150 })] as Hechos[number]] : []),
      [200, () => m.alPasar(x), true],
    ],
    cierra: () => ps.forEach((p, i) => (p.g.position.copy(casa[i]), posa(p))),
    resumen: () => m.fiesta(),
  };
}

// ---------------------------------------------------------------- lo que no se puede
/** No hay cómo mover: una de las suyas dice que no con la cabeza. Si es por una barrera, va, choca contra las dos y rebota. */
export function noPuede(m: MesaCarrera, x: Ev<"sin"> | Ev<"pierde">): Acto {
  const n = x.t === "sin" ? x.v : x.cuenta.n, tope = m.topa(x.a, n);
  if (tope) return choca(m, x, tope);
  const l = m.suyas(x.a), f = l.findIndex((_, i) => m.pos[x.a][i] !== m.t.meta && m.pos[x.a][i] !== CASA), p = l[f < 0 ? Math.max(0, l.findIndex((_, i) => m.pos[x.a][i] === CASA)) : f];
  const lado = new Vector3(Math.cos((m.cara * Math.PI) / 180), 0, -Math.sin((m.cara * Math.PI) / 180));
  return {
    fin: (x.t === "sin" ? ANIMA.sin : ANIMA.pierde) - 110,
    va: (s) => {
      const k = tramo(s, 60, 520);
      posa(p, { incl: 0.24 * Math.sin(k * PI2 * 2) * (1 - k), rumbo: lado });
    },
    hechos: [
      [70, () => (x.t === "sin" ? suena.nones() : suena.pierde())],
      ...(x.t === "pierde" ? [[40, () => m.numero(p.g.position.clone().setY(1.2), `+${n}`, { ms: 1150, cae: true })] as Hechos[number]] : []),
      [60, () => m.alPasar(x), true],
    ],
    cierra: () => posa(p),
    resumen: () => suena.nones(),
  };
}
function choca(m: MesaCarrera, x: Ev<"sin"> | Ev<"pierde">, { f, en }: { f: number; en: number }): Acto {
  const p = m.peon(x.a, f), c = m.color(x.a), desde = m.pos[x.a][f], de = p.g.position.clone(), s0 = p.g.scale.x, B = m.t.donde(c, en), n = en - desde - 1;
  const camino = Array.from({ length: n }, (_, i) => m.t.donde(c, desde + 1 + i)).filter((q) => !m.hayEn(q, m.pos)), paso = Math.min(130, 480 / Math.max(1, camino.length));
  const bs = brincos(de, camino, () => true, paso), P = camino[camino.length - 1] ?? de, T = bs.length * paso, d = plano(B).sub(plano(P)).normalize(), pega = T + 330, contra = B.clone().addScaledVector(d, -0.62), VUELVE = pega + 380;
  const dos: Peon[] = [];
  m.todas((o, a, g) => m.pos[a][g] !== CASA && m.t.donde(m.color(a), m.pos[a][g]).distanceTo(B) < 0.05 && dos.push(o));
  const fin = ANIMA.choca - 130, sitios = dos.map((o) => o.g.position.clone()), otras: Vector3[] = [];
  m.todas((o) => o !== p && !dos.includes(o) && otras.push(o.g.position));
  const centro = mezclaV(plano(B), plano(P), 0.35), mira = m.perfil([plano(B).setY(0.4), plano(P).setY(0.4)], d, otras, [40, 48], 54, 0.6);
  return {
    fin, golpes: [pega],
    va: (s) => {
      if (s < T) return brinca(p, bs.find((b) => s < b.t0 + b.ms)!, s);
      if (s < pega) {
        // toma impulso y se tira contra las dos
        const k = tramo(s, T, T + 210), u = tramo(s, T + 210, pega);
        p.g.position.copy(P).addScaledVector(d, -0.2 * suave(k)).lerp(contra, u * u);
        posa(p, { incl: u ? 0.5 * u : -0.2 * k, rumbo: d, sy: mezcla(1, 0.8, k) + 0.3 * u });
      } else if (s < VUELVE) {
        const u = tramo(s, pega, VUELVE);
        p.g.position.lerpVectors(contra, P, sale(u));
        posa(p, { y: 0.55 * arco(tramo(u, 0, 0.7)), incl: -0.75 * Math.sin(Math.min(1, u * 1.3) * Math.PI), rumbo: d, sy: u < 0.7 ? 1.05 : rebote((u - 0.7) * 380, 0.25), aire: u < 0.7 });
      } else {
        // y vuelve a su casilla, de un brinco
        const u = tramo(s, VUELVE, fin);
        p.g.position.lerpVectors(P, de, u);
        p.g.scale.setScalar(s0);
        posa(p, { y: (camino.length ? 0.9 : 0) * arco(u), aire: true });
      }
      // las dos ni se mueven: se plantan
      dos.forEach((o, i) => {
        const t = s - pega;
        o.g.position.copy(sitios[i]).addScaledVector(d, t > 0 ? 0.07 * Math.exp(-t / 60) : 0);
        posa(o, { sy: s < pega ? mezcla(1, 0.9, tramo(s, pega - 200, pega)) : rebote(t, -0.14), incl: t > 0 ? 0.1 * Math.exp(-t / 90) : -0.1 * tramo(s, pega - 200, pega), rumbo: d });
      });
    },
    hechos: [
      ...bs.map((b): Hechos[number] => [b.t0 + b.ms - 8, () => suena.paso(b.k, n)]),
      [0, () => m.acerca(m.alrededor(centro, 2.5, 1.6), mira, Math.max(420, T + 160))],
      [VUELVE, () => m.aleja(760)],
      [T + 60, () => suena.impulso(240)],
      [pega, () => {
        suena.choca();
        m.sacude(0.5);
        m.polvo.echa(contra, { cuantas: 8, color: PIEDRA, radio: 0.3, fuerza: 1.1, tam: 0.5, ms: 560 });
        m.destello(B, "#fff0c8", 1.5, { aro: true });
        m.destello(B, "#ffe2a0", 1.3, { fuerza: 0.7 });
      }],
      [pega + 40, () => m.alPasar(x), true],
      ...(x.t === "pierde" ? [[pega + 60, () => m.numero(plano(B).setY(1.3), `+${x.cuenta.n}`, { ms: 1100, cae: true })] as Hechos[number]] : []),
      [VUELVE, () => suena.nones()],
    ],
    cierra: () => cierra(m, m.pos, [p, ...dos]),
    resumen: () => suena.choca(),
  };
}

/** Le toca a otro: la luz se muda a su casa. */
export const turno = (m: MesaCarrera, x: Ev<"turno">): Acto => ({ fin: ANIMA.turno - 40, hechos: [[0, () => m.alumbra(x.a), true], [0, () => m.alPasar(x), true]] });
