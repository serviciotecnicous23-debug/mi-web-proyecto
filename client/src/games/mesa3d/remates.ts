/**
 * El segundo ataque de cada pieza del ajedrez (pedido de Luis, 1-ene-2027: que sea «agresivo y divertido»). Se turnan con los de
 * `batalla.ts`, para que no se repita siempre el mismo: el peón se sube a la cabeza y martilla a saltos, el caballo da una coz, el alfil
 * rebana y con un toquecito la desarma, la torre se le viene encima, la dama la agarra a bofetadas y la revienta en el aire, y el rey, sin
 * moverse de su sitio, la hace volar de un pisotón.
 */
import { Vector3 } from "three";
import { mezcla, sale, suave, tramo } from "./escena";
import { batallaSonido } from "../templo/mesa/mesa-sonido";
import type { Acto, Escenario } from "./batalla";
import type { Cuerpo } from "./derrumbe";

const PI2 = Math.PI * 2, vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), az = (a: number) => (Math.random() * 2 - 1) * a;
/** Un salto: sube y baja, de 0 a 1 y a 0. */
const salto = (k: number) => 4 * k * (1 - k);
/** Cómo se aplasta al caer: mucho al tocar y nada un momento después. */
const cae = (s: number, en: number, f = 0.2) => 1 - f * (1 - tramo(s, en, en + 100)) * (s >= en ? 1 : 0);

/** El peón se le sube a la cabeza y la martilla a saltos. Al tercero, con voltereta, la deshace. */
function martilla({ a, de, b, L, H, d, m, giro, y0, pone, quiebra, agrieta, grava, revienta, alojo, sacude, raja, nube, anillo, brillo, termina, limpia, resto }: Escenario): Acto {
  const t1 = 380, g1 = t1 + 410 + 42 * L, g2 = g1 + 340, g3 = g2 + 450, piso = g3 + 115, gesto = piso + 560, fin = gesto + 720, arriba = vec(b.x, H * 0.92, b.z);
  let abre = 0;
  const toque = (k: number, f: number) => {
    abre = k;
    quiebra();
    batallaSonido.choque(m.clase, f);
    batallaSonido.grieta(m.clase);
    sacude(f * 0.95);
    grava(arriba, Math.round(9 * f), vec(), 1.9);
    brillo(arriba, 14);
  };
  return {
    ...termina(fin),
    golpes: [g1, g2, g3],
    gesto,
    lentas: [[g1 - 20, g1 + 50, 0.5], [g3 - 140, g3 + 230, 0.28]],
    va: (s, ds) => {
      if (s < t1) {
        const k = suave(tramo(s, 0, t1));
        pone(de, { y: y0 * (1 - tramo(s, 0, 130)), yaw: giro * k, sy: 1 - 0.24 * k, incl: 0.1 * k });
      } else if (s < g1) {
        const k = tramo(s, t1, g1);
        pone(de.clone().lerp(b, k), { y: H * 0.98 * k + 0.78 * salto(k), yaw: giro, incl: mezcla(-0.3, 0.12, k), sy: 1.12 - 0.12 * k });
      } else if (s < g2) {
        const k = tramo(s, g1, g2);
        pone(b, { y: H * mezcla(0.98, 0.95, k) + 0.5 * salto(k), yaw: giro, sy: cae(s, g1, 0.26) });
      } else if (s < g3) {
        const k = tramo(s, g2, g3);
        pone(b, { y: H * mezcla(0.95, 0.9, k) + 1.1 * salto(k), yaw: giro + PI2 * suave(k), sy: cae(s, g2, 0.26) });
      } else {
        const k = tramo(s, g3, piso);
        pone(b.clone().lerp(a, k), { y: H * 0.9 * (1 - k * k), yaw: giro * (1 - suave(tramo(s, piso, gesto))), sy: cae(s, piso, 0.2) });
      }
      if (abre && s < g3) agrieta(abre * (1 + 0.5 * (1 - tramo(s, abre > 1 ? g2 : g1, (abre > 1 ? g2 : g1) + 120))));
      d.pasa(ds);
      resto(s);
    },
    hechos: [
      [t1, () => batallaSonido.salta()],
      [g1, () => toque(0.6, 0.85)],
      [g2, () => toque(1.3, 1.05)],
      [g2 + 60, () => batallaSonido.salta()],
      [g3, () => {
        abre = 0;
        revienta(1.35, 1);
        alojo();
        batallaSonido.choque(m.clase, 1.15);
        grava(vec(b.x, H * 0.6, b.z), 24, vec(), 2.9);
        brillo(arriba, 28);
        nube(H * 0.5);
        sacude(1);
      }],
      [piso, () => {
        batallaSonido.golpazo(0.9);
        batallaSonido.rompe(m.clase, 1);
        sacude(1.5, a);
        raja(1.1, a);
        anillo(1.05, a);
      }],
      limpia(fin),
    ],
  };
}

/** El caballo cae a su lado, le da la espalda, mira por encima del hombro… y la manda a volar de una coz. */
function cocea({ a, de, b, L, d, m, giro, H, y0, pone, arranca, grava, alojo, sacude, raja, nube, anillo, brillo, suelta, lugar, encara, termina, limpia, resto }: Escenario): Acto {
  const t1 = 400, t2 = t1 + 430 + 40 * L, t3 = t2 + 330, g = t3 + 190, t4 = g + 660, gesto = t4 + 380, fin = Math.max(gesto + 720, g + 1900);
  // no siempre pega por donde vino: cae donde no pise a nadie
  const cerca = lugar(), u = b.clone().sub(cerca).normalize(), eje = vec(u.z, 0, -u.x), detras = encara(u) + Math.PI, sitio = PI2 * Math.round(detras / PI2);
  return {
    ...termina(fin),
    golpes: [g],
    gesto,
    lentas: [[g - 30, g + 280, 0.28]],
    va: (s, ds) => {
      if (s < t1) {
        const k = suave(tramo(s, 0, t1));
        pone(de, { y: y0 * (1 - tramo(s, 0, 130)), yaw: giro * k, incl: -0.34 * k, sy: 1 - 0.09 * Math.sin(k * Math.PI) });
      } else if (s < t2) {
        const k = tramo(s, t1, t2);
        pone(de.clone().lerp(cerca, suave(k)), { y: 1.4 * salto(k), yaw: mezcla(giro, detras, suave(k)), incl: -0.34 * (1 - k) });
      } else if (s < t3) pone(cerca, { yaw: detras + 0.5 * Math.sin(tramo(s, t2 + 70, t3) * Math.PI), sy: cae(s, t2), rumbo: u });
      else if (s < t4) {
        // toma impulso hacia ella y suelta la coz: el lomo arriba, la cabeza abajo
        const carga = tramo(s, t3, g - 80), coz = tramo(s, g - 80, g) ** 1.6;
        pone(cerca, { yaw: detras, rumbo: u, incl: s < g ? 0.16 * suave(carga) * (1 - coz) - 0.86 * coz : -0.86 * (1 - suave(tramo(s, g + 150, g + 560))) });
      } else {
        const k = tramo(s, t4, gesto);
        pone(cerca.clone().lerp(a, suave(k)), { y: 0.5 * salto(k), yaw: mezcla(detras, sitio, suave(k)) });
      }
      d.pasa(ds);
      resto(s);
    },
    hechos: [
      [t1, () => batallaSonido.salta()],
      [t2, () => (batallaSonido.asienta(1.1), sacude(0.5, cerca), anillo(0.5, cerca))],
      [t3, () => batallaSonido.salta()],
      [g, () => {
        const en = b.clone().addScaledVector(u, -0.28).setY(Math.min(0.5, H * 0.45));
        arranca(en, 0.16, u.clone().multiplyScalar(3.7).add(vec(0, 3.3, 0)), eje.clone().multiplyScalar(-8.5), 1.3);
        alojo();
        batallaSonido.golpazo(0.85);
        batallaSonido.choque(m.clase, 1.2);
        batallaSonido.silba(900);
        sacude(1.5);
        raja(0.8, cerca);
        brillo(en, 26);
        grava(en, 18, u.clone().multiplyScalar(1.6), 2.3);
      }],
      [g + 700, () => nube(0.2, 0.4)],
      [g + 1120, () => suelta()],
      [gesto, () => batallaSonido.asienta(0.9)],
      limpia(fin),
    ],
  };
}

/** El alfil la rebana con tres tajos. No pasa nada… le da la espalda, da un toquecito en el piso, y se desarma como un pan cortado. */
function rebana({ a, de, b, L, u, H, d, m, giro, y0, pone, quiebra, agrieta, grava, sacude, nube, anillo, brillo, filo, lugar, suelta, termina, limpia, resto }: Escenario): Acto {
  const t1 = 380, g1 = t1 + 210 + 38 * L, g2 = g1 + 215, g3 = g2 + 215, toque = g3 + 720, t4 = toque + 760, gesto = t4 + 440, fin = gesto + 720;
  const esquina = lugar(), lado = vec(-u.z, 0, u.x), rastro = filo(), fuera = termina(fin), cortes = [0.72, 0.5, 0.28], tajos = [g1, g2, g3];
  const queda = giro + PI2 * 3.5, sitio = PI2 * Math.round(queda / PI2);
  let rebanada = false;
  return {
    fin,
    golpes: [g1, g2, g3],
    gesto,
    lentas: [[g1 - 40, g3 + 120, 0.55]],
    cierra: () => {
      rastro.quita();
      fuera.cierra();
    },
    va: (s, ds) => {
      if (s < t1) {
        const k = suave(tramo(s, 0, t1));
        pone(de.clone().addScaledVector(u, -0.14 * k), { y: y0 * (1 - tramo(s, 0, 130)), yaw: giro * k, incl: -0.26 * k });
      } else if (s < t4) {
        // tres vueltas y media, una por tajo: termina de espaldas
        const k = tramo(s, t1, g1 + 60), toca = tramo(s, toque - 190, toque);
        pone(de.clone().addScaledVector(u, -0.14).lerp(esquina, suave(k)), { y: 0.2 * salto(toca), yaw: mezcla(giro, queda, suave(tramo(s, t1, g3 + 260))), incl: 0.3 * Math.sin(tramo(s, t1, g3 + 120) * Math.PI), sy: cae(s, toque, 0.14) });
      } else {
        const k = suave(tramo(s, t4, gesto));
        pone(esquina.clone().lerp(a, k), { yaw: mezcla(queda, sitio, suave(tramo(s, t4 + 40, gesto))), incl: 0.08 * Math.sin(k * Math.PI), rumbo: a.clone().sub(esquina).normalize() });
      }
      const i = s < g2 - 34 ? 0 : s < g3 - 34 ? 1 : 2;
      rastro.va(s - tajos[i], H * cortes[i], lado, i % 2 ? -13 : 13, i % 2 ? -1 : 1);
      if (rebanada && s < toque) agrieta(0.12 * tramo(s, g1, g3));
      d.pasa(ds);
      resto(s);
    },
    hechos: [
      ...tajos.map((t, i): [number, () => void] => [t - 55, () => batallaSonido.tajo(0.75 + i * 0.1)]),
      ...tajos.map((t, i): [number, () => void] => [t, () => {
        quiebra();
        rebanada = true;
        sacude(0.5);
        brillo(vec(b.x, H * cortes[i], b.z), 16);
        grava(vec(b.x, H * cortes[i], b.z), 6, lado.clone().multiplyScalar(i % 2 ? -1 : 1), 1.5);
      }]),
      [toque, () => {
        rebanada = false;
        batallaSonido.asienta(0.8);
        sacude(0.45, esquina);
        // cada rebanada se va para su lado
        const pisos = [0, 0.28, 0.5, 0.72, 9].map((x) => x * H), ts = quiebra().filter((t) => !t.chico);
        for (let i = 0; i < 4; i++) {
          const suyos = ts.filter((t) => t.o.position.y >= pisos[i] && t.o.position.y < pisos[i + 1]), s = i % 2 ? 1 : -1;
          if (suyos.length) d.cuerpo(suyos, { v: lado.clone().multiplyScalar(s * (0.5 + i * 0.62)).add(vec(0, i * 0.3, 0)), w: u.clone().multiplyScalar(-s * i * 1.1), dura: i ? 1.1 : 0.9 });
        }
        batallaSonido.arrastra(360, m.clase, 1);
        batallaSonido.grieta(m.clase);
      }],
      [toque + 330, () => (batallaSonido.golpazo(0.65), batallaSonido.rompe(m.clase, 1), sacude(1.1), nube(0.25, 0.8), anillo(0.7))],
      [toque + 620, () => suelta()],
      [gesto, () => batallaSonido.asienta(0.7)],
      limpia(fin),
    ],
  };
}

/** La torre se le planta delante, se tambalea… y se le viene encima entera. Después se levanta como si nada. */
function derriba({ a, de, b, L, u, H, d, m, mio, giro, y0, pone, quiebra, grava, alojo, sacude, raja, nube, anillo, brillo, echa, termina, limpia, resto }: Escenario): Acto {
  const t1 = 340 + 88 * L, t2 = t1 + 470, g = t2 + 330, piso = g + 130, t3 = piso + 430, t4 = t3 + 500, gesto = t4 + 300, fin = gesto + 740, cerca = b.clone().addScaledVector(u, -0.74);
  return {
    ...termina(fin),
    golpes: [g, piso],
    gesto,
    lentas: [[g - 70, piso + 130, 0.34]],
    va: (s, ds) => {
      if (s < t1) {
        const k = suave(tramo(s, 60, t1));
        pone(de.clone().lerp(cerca, k), { y: y0 * (1 - tramo(s, 0, 130)), yaw: giro * suave(tramo(s, 0, 300)), incl: -0.07 * Math.sin(k * Math.PI) });
      } else if (s < t2) {
        // se tambalea: atrás, adelante, atrás
        const k = tramo(s, t1, t2);
        pone(cerca, { yaw: giro, incl: -0.2 * Math.sin(k * Math.PI * 2.5) * (0.5 + 0.5 * k) });
      } else if (s < g) pone(cerca, { yaw: giro, incl: mezcla(-0.2, 0.66, tramo(s, t2, g) ** 2.6) });
      else if (s < t3) pone(cerca, { yaw: giro, incl: mezcla(0.66, 1.4, tramo(s, g, piso) ** 0.9) - 0.1 * salto(tramo(s, piso, piso + 190)) });
      else if (s < t4) pone(cerca, { yaw: giro, incl: 1.4 * (1 - suave(tramo(s, t3, t4))) - 0.09 * Math.sin(tramo(s, t4 - 170, t4) * Math.PI) });
      else {
        const k = suave(tramo(s, t4, gesto));
        pone(cerca.clone().lerp(a, k), { yaw: giro * (1 - k), incl: 0.05 * Math.sin(k * Math.PI) });
      }
      d.pasa(ds);
      resto(s);
    },
    hechos: [
      [60, () => batallaSonido.arrastra(t1 - 60, mio.clase, 1)],
      [t1, () => batallaSonido.arrastra(200, mio.clase, 0.7)],
      [t1 + 200, () => batallaSonido.arrastra(260, mio.clase, 0.9)],
      [t2, () => batallaSonido.silba(330)],
      [g, () => {
        // la aplasta hacia adelante y para los lados
        for (const t of quiebra()) {
          const k = t.o.position.y / H, r = vec(t.o.position.x - b.x, 0, t.o.position.z - b.z);
          d.cuerpo([t], { v: r.normalize().multiplyScalar(1.1 + Math.random() * 1.8).addScaledVector(u, 0.9 + k * 1.6).add(vec(az(0.6), -0.4 - k * 1.4, az(0.6))), w: vec(az(9), az(6), az(9)) });
        }
        batallaSonido.choque(m.clase, 1.1);
        brillo(vec(b.x, H * 0.85, b.z), 24);
        grava(vec(b.x, H * 0.7, b.z), 16, u.clone().multiplyScalar(1.3), 2.4);
        sacude(0.9);
      }],
      [piso, () => {
        batallaSonido.golpazo(1.1);
        batallaSonido.rompe(m.clase, 1);
        sacude(2);
        raja(1.5);
        anillo(1.35);
        nube(0.2, 1.2);
        alojo();
        grava(vec(b.x, 0.15, b.z), 14, vec(), 3.2);
      }],
      [t3, () => batallaSonido.arrastra(t4 - t3, mio.clase, 0.8)],
      [t4, () => (batallaSonido.asienta(1.1), sacude(0.4, cerca), echa(cerca.clone().setY(0.05), { cuantas: 10, color: mio.polvo, radio: 0.3, fuerza: 0.9, sube: 0.1, tam: 0.4, ms: 700, anillo: true, denso: 0.3 }))],
      limpia(fin),
    ],
  };
}

/** La dama la agarra a bofetadas: una, otra… y de la tercera, con dos vueltas de impulso, la manda al aire y allá arriba revienta. */
function abofetea({ a, de, b, L, u, eje, H, toca, d, m, mio, giro, miraQ, y0, pone, poneQ, arranca, grava, alojo, sacude, raja, anillo, brillo, echa, termina, limpia, resto }: Escenario): Acto {
  const t1 = 320 + 72 * L, g1 = t1 + 190, g2 = g1 + 270, g3 = g2 + 520, boom = g3 + 400, t4 = boom + 600, gesto = t4 + 380, fin = gesto + 780, cerca = toca.clone().addScaledVector(u, -0.02), lado = vec(-u.z, 0, u.x), mira = 0.9;
  let c: Cuerpo | null = null;
  /** La que recibe se dobla para el lado de la bofetada y vuelve. */
  const dobla = (s: number, en: number) => sale(tramo(s, en, en + 60)) * (1 - suave(tramo(s, en + 90, en + 250)));
  const cara = (i: 1 | -1) => {
    const en = b.clone().addScaledVector(lado, -0.2 * i).setY(H * 0.84);
    batallaSonido.bofetada(m.clase);
    batallaSonido.grieta(m.clase);
    sacude(0.75);
    brillo(en, 14);
    grava(en, 8, lado.clone().multiplyScalar(1.6 * i), 1.3);
  };
  return {
    ...termina(fin),
    golpes: [g1, g2, g3],
    gesto,
    lentas: [[g3 - 30, g3 + 90, 0.34], [boom - 30, boom + 210, 0.32]],
    va: (s, ds) => {
      if (s < t1) {
        const k = suave(tramo(s, 40, t1));
        pone(de.clone().lerp(cerca, k), { y: y0 * (1 - tramo(s, 0, 130)), yaw: giro * suave(tramo(s, 0, 300)) - mira * tramo(s, t1 - 160, t1), incl: 0.06 * Math.sin(k * Math.PI) });
      } else if (s < boom) {
        // de un lado, del otro, y dos vueltas enteras para la última
        const yaw = s < g1 ? mezcla(-mira, mira, tramo(s, g1 - 90, g1) ** 1.5) : s < g2 ? mezcla(mira, -mira, tramo(s, g2 - 90, g2) ** 1.5) : mezcla(-mira, PI2 * 2, tramo(s, g2 + 120, g3) ** 1.7);
        const k = tramo(s, g3 - 120, g3) * (1 - suave(tramo(s, g3 + 60, boom)));
        pone(cerca, { y: 0.34 * k, yaw: giro + yaw, incl: 0.16 * (dobla(s, g1 - 30) + dobla(s, g2 - 30)) - 0.2 * k, sy: 1 - 0.09 * Math.sin(tramo(s, g2 + 120, g3 - 100) * Math.PI) + 0.08 * k });
      } else {
        const k = suave(tramo(s, t4, gesto));
        pone(cerca.clone().lerp(a, k), { yaw: giro * (1 - k), incl: -0.12 * Math.sin(tramo(s, boom, t4) * Math.PI) });
      }
      if (s >= g1 && s < g3) {
        // y la cabeza le queda volteada de la última que recibió
        const i = s < g2 ? 1 : -1, f = dobla(s, s < g2 ? g1 : g2), voltea = s < g2 ? 0.7 * sale(tramo(s, g1, g1 + 70)) : mezcla(0.7, -0.7, sale(tramo(s, g2, g2 + 70)));
        poneQ({ yaw: miraQ + voltea, incl: 0.42 * f + 0.02, rumbo: lado.clone().multiplyScalar(i) }, 0.05 * i * f * lado.x, 0.05 * i * f * lado.z);
      }
      d.pasa(ds);
      resto(s);
    },
    hechos: [
      [40, () => batallaSonido.arrastra(t1 - 40, mio.clase, 0.6)],
      [g1, () => cara(1)],
      [g2, () => cara(-1)],
      [g2 + 130, () => batallaSonido.remolino(g3 - g2)],
      [g3, () => {
        const en = b.clone().addScaledVector(u, -0.25).setY(H * 0.5);
        c = arranca(en, 0.12, u.clone().multiplyScalar(0.35).add(vec(0, 5.4, 0)), eje.clone().multiplyScalar(-7).add(vec(0, 5, 0)), Infinity);
        batallaSonido.golpazo(0.8);
        batallaSonido.bofetada(m.clase, 1.3);
        batallaSonido.silba(420, true);
        sacude(1.3);
        brillo(en, 22);
        grava(en, 12, vec(0, 1.6, 0), 1.8);
      }],
      [boom, () => {
        if (!c) return;
        const p = c.p.clone();
        d.parte(c, 3.4, 1.6);
        alojo();
        batallaSonido.choque(m.clase, 1.1);
        batallaSonido.rompe(m.clase, 1);
        sacude(1.1, b);
        brillo(p, 34);
        echa(p, { cuantas: 26, color: m.polvo, radio: 0.3, fuerza: 2, sube: 0.4, tam: 0.7, ms: 1400 });
        grava(p, 22, vec(), 3);
      }],
      [boom + 620, () => (raja(0.9), sacude(0.7), anillo(0.8), batallaSonido.cascajo(m.clase, 1))],
      [gesto, () => batallaSonido.asienta(0.7)],
      limpia(fin),
    ],
  };
}

/** El rey ni se mueve de su sitio: levanta, pisa, y el temblor corre por la losa y la tira al aire. Cae hecha pedazos. */
function decreta({ a, de, b, L, u, H, d, m, mio, giro, y0, eje, pone, arranca, grava, alojo, sacude, raja, nube, anillo, brillo, echa, suelta, termina, limpia, resto }: Escenario): Acto {
  const t1 = 540, t2 = t1 + 150, g = t2 + 115, vuela = g + 60 + 45 * L, t3 = vuela + 1180, gesto = t3 + 420 + 60 * L, fin = gesto + 780;
  let polvo = 0;
  return {
    ...termina(fin),
    golpes: [g],
    gesto,
    lentas: [[g - 20, g + 60, 0.5], [vuela + 150, vuela + 420, 0.42]],
    va: (s, ds) => {
      const pie = 0.72 * sale(tramo(s, 90, t1));
      if (s < t2) pone(de, { y: Math.max(y0 * (1 - tramo(s, 0, 130)), pie), yaw: giro * suave(tramo(s, 0, 360)), sy: 1 + 0.07 * tramo(s, 90, t1), incl: -0.1 * tramo(s, 90, t1) });
      else if (s < g) pone(de, { y: 0.72 * (1 - tramo(s, t2, g) ** 2), yaw: giro, sy: 1.07, incl: -0.1 * (1 - tramo(s, t2, g)) });
      else if (s < t3) pone(de, { yaw: giro, sy: cae(s, g, 0.17) });
      else {
        const k = suave(tramo(s, t3, gesto));
        pone(de.clone().lerp(a, k), { yaw: giro * (1 - suave(tramo(s, gesto - 260, gesto))), incl: 0.05 * Math.sin(k * Math.PI) });
      }
      // el temblor corre por la losa hasta ella
      if (s > g && s < vuela + 30 && s - polvo > 12) {
        polvo = s;
        echa(de.clone().lerp(b, tramo(s, g, vuela)).setY(0.05), { cuantas: 3, color: m.polvo, radio: 0.16, fuerza: 0.7, sube: 1.1, tam: 0.42, ms: 800, denso: 0.5 });
      }
      d.pasa(ds);
      resto(s);
    },
    hechos: [
      [80, () => batallaSonido.salta()],
      [g, () => {
        batallaSonido.golpazo(1.15);
        sacude(2, de);
        raja(1.35, de);
        anillo(1.2, de);
      }],
      [vuela, () => {
        arranca(vec(b.x, 0, b.z), 0.12, vec(0, 4.3, 0).addScaledVector(u, 0.4), eje.clone().multiplyScalar(2.6).add(vec(az(1), az(3), az(1))), 1.2);
        batallaSonido.choque(m.clase, 0.9);
        batallaSonido.silba(520, true);
        brillo(vec(b.x, 0.2, b.z), 20);
        grava(vec(b.x, 0.1, b.z), 14, vec(0, 2, 0), 1.6);
      }],
      // ya en el piso: lo que faltaba por partirse, se parte
      [vuela + 1010, () => {
        suelta();
        alojo();
        raja(1.1);
        anillo(1);
        nube(0.25, 0.9);
        sacude(1.1);
      }],
      [t3, () => batallaSonido.arrastra(gesto - t3, mio.clase, 0.9)],
      [gesto, () => batallaSonido.asienta(1)],
      limpia(fin),
    ],
  };
}

export const REMATES: Record<number, (x: Escenario) => Acto> = { 1: martilla, 2: cocea, 3: rebana, 4: derriba, 5: abofetea, 6: decreta };
