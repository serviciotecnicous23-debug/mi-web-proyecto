import { useEffect, useRef } from "react";
import type { Aspecto } from "@shared/academia-personaje";

type C = CanvasRenderingContext2D;
type Tinta = string | CanvasGradient;
type Punto = [x: number, y: number];
type Anclajes = {
  ojos: [izquierdo: Punto, derecho: Punto];
  frente: [x: number, y: number, escala: number];
  cascos: [izquierdo: Punto, derecho: Punto, cima: Punto];
  escudo: [x: number, y: number, giro: number, escala: number];
  botones: [Punto, Punto, Punto];
};

// Coordenadas de las ilustraciones completas de v3, antes del encuadre y del escalado de pantalla.
// Cada fila evita las zonas cubiertas por libros, manos, solapas y correas. Izquierda es la del lienzo.
const anclajes: Record<string, Anclajes> = {
  mateo:  { ojos: [[211,99],[257,106]], frente: [225,48,1], cascos: [[167,114],[285,129],[226,7]], escudo: [186,284,8,.87], botones: [[148,274],[172,243],[107,263]] },
  noemi:  { ojos: [[197,127],[246,113]], frente: [206,60,1.04], cascos: [[157,144],[277,115],[195,9]], escudo: [318,274,28,.9], botones: [[182,260],[208,279],[151,236]] },
  samuel: { ojos: [[201,94],[248,86]], frente: [205,40,.91], cascos: [[162,123],[274,101],[201,3]], escudo: [321,276,-12,.84], botones: [[221,264],[183,268],[159,232]] },
  sara:   { ojos: [[173,143],[223,129]], frente: [164,78,1], cascos: [[122,172],[248,125],[150,39]], escudo: [250,291,-12,.78], botones: [[142,271],[156,306],[115,300]] },
  elias:  { ojos: [[208,106],[254,99]], frente: [211,47,.98], cascos: [[163,136],[283,113],[206,7]], escudo: [310,281,-7,1], botones: [[265,320],[309,317],[286,358]] },
  ines:   { ojos: [[214,116],[264,100]], frente: [206,54,1], cascos: [[180,150],[299,123],[201,9]], escudo: [209,243,-11,.89], botones: [[276,277],[273,315],[242,267]] },
  david:  { ojos: [[188,105],[234,98]], frente: [191,48,.98], cascos: [[145,130],[263,110],[187,8]], escudo: [301,295,-10,.81], botones: [[251,267],[209,259],[174,262]] },
  ruth:   { ojos: [[178,141],[231,128]], frente: [171,79,1.04], cascos: [[134,166],[256,135],[149,29]], escudo: [287,305,-14,.85], botones: [[182,300],[220,313],[184,343]] },
  andres: { ojos: [[167,101],[218,91]], frente: [167,46,.98], cascos: [[118,128],[243,105],[161,7]], escudo: [300,265,-6,.89], botones: [[172,243],[137,259],[97,245]] },
  miriam: { ojos: [[188,118],[240,101]], frente: [193,52,1.02], cascos: [[151,154],[272,122],[188,12]], escudo: [293,278,-9,.94], botones: [[290,330],[210,313],[201,352]] },
  joel:   { ojos: [[188,93],[237,82]], frente: [186,41,.94], cascos: [[176,216],[274,212],[204,171]], escudo: [317,307,-8,.94], botones: [[153,260],[119,237],[108,277]] },
  ester:  { ojos: [[163,108],[216,97]], frente: [171,47,.98], cascos: [[120,146],[243,119],[166,8]], escudo: [286,277,-10,.85], botones: [[129,277],[143,316],[92,296]] },
};

const cafe = "#4c261c", crema = "#fff3c1", tinta = "#201325";
const oro = ["#a4551e", "#ffd56a", "#fff8c6", "#e8a034", "#ac5418", "#ffd778"];
const azul = ["#7370a1", "#393358", "#191a3a", "#39385c"];
const plata = ["#795951", "#d6ccbf", "#fffff7", "#aaa3ac", "#756373", "#eff4fc"];
const bronce = ["#843c1f", "#f1a269", "#ffe4af", "#cb7144", "#8b3b24", "#f8b465"];

function grad(c: C, colores: string[], y1: number, y2: number, ancho = 0) {
  const g = c.createLinearGradient(-ancho, y1, ancho, y2);
  colores.forEach((color, i) => g.addColorStop(i / (colores.length - 1), color));
  return g;
}
function pintar(c: C, p: Path2D, color?: Tinta, linea?: Tinta, grosor = 1.5) {
  if (color) { c.fillStyle = color; c.fill(p); }
  if (linea) { c.strokeStyle = linea; c.lineWidth = grosor; c.stroke(p); }
}
function forma(c: C, d: string, color?: Tinta, linea?: Tinta, grosor?: number) {
  pintar(c, new Path2D(d), color, linea, grosor);
}
function ovalo(c: C, x: number, y: number, rx: number, ry: number, color?: Tinta, borde?: Tinta, grosor?: number) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
  pintar(c, p, color, borde, grosor);
}
function colocar(c: C, x: number, y: number, angulo = 0, escala = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(angulo);
  c.scale(escala, escala);
  c.lineJoin = c.lineCap = "round";
}

function gafas(c: C, ojos: Anclajes["ojos"], id: string) {
  const [[x, y], [u, v]] = ojos;
  const cuadradas = id === "andres";
  const redondas = id === "sara";
  colocar(c, (x + u)/2, (y + v)/2, Math.atan2(v-y, u-x), Math.hypot(u-x, v-y)/50);
  const metal = grad(c, oro, -22, 23, 10);
  const cristal = grad(c, ["#b7e3ff42", "#fff1c804", "#5fa1fa1e"], -17, 16, 9);
  const montura = cuadradas
    ? "M-19 -14 Q-2 -17 18 -13 Q22 -12 19 5 Q18 16 2 16 Q-17 17 -19 7 Q-23 -12 -19 -14Z"
    : redondas
      ? "M-20 -3 C-18 -26 17 -26 20 -5 C23 22 -16 27 -20 3Z"
      : "M-21 -9 C-18 -19 12 -21 19 -12 C23 -5 21 17 4 18 C-13 20 -22 10 -21 -9Z";
  forma(c, "M-46 -7 L-63 2 M-7 -3 Q0 -9 7 -3 M45 -6 L49 -6", undefined, tinta, 4.2);
  forma(c, "M-6 -4 Q0 -9 6 -4 M-46 -7 L-60 0", undefined, metal, 1.9);
  for (const lado of [-1, 1]) {
    colocar(c, lado * 25, 0);
    c.scale(lado === 1 && !cuadradas && !redondas ? .91 : 1, 1);
    forma(c, montura, cristal, "#461e1844", 5);
    forma(c, montura, undefined, tinta, 3.9);
    forma(c, montura, undefined, metal, 2.2);
    forma(c, "M-15 -8 Q-12 -13 -2 -13 L-12 -6Z", "#fff9d391");
    ovalo(c, lado * 20, -6, 2.2, 2.2, crema, cafe, .8);
    c.restore();
  }
  c.restore();
}

function birrete(c: C) {
  const metal = grad(c, oro, -34, 7, 50);
  forma(c, "M-66 -32 Q-68 -7 -59 7 Q-2 -9 58 5 L62 -34Z", "#33172966");
  forma(c, "M-65 -32 Q-67 -12 -60 3 Q0 -13 59 2 L64 -35Z", grad(c, azul, -29, -6, 63), tinta, 2);
  forma(c, "M-61 0 Q-4 -16 59 -1", undefined, metal, 4);
  forma(c, "M-103 -45 L1 -76 L103 -46 L102 -40 L-3 -10 L-103 -40Z", grad(c, ["#b36c22", "#ffcb5b", "#6b3c26"], -47, -26), tinta, 2.5);
  forma(c, "M-103 -45 L1 -76 L103 -46 L-3 -15Z", grad(c, ["#857aae", "#49406b", "#241e3c"], -74, -26, 16), tinta);
  forma(c, "M-99 -45 L1 -74 L80 -51", undefined, "#d7b0a7aa", 1.6);
  forma(c, "M-88 -45 L0 -69 L88 -46 L-3 -20Z", undefined, "#d9ac694f", 1.1);
  const cordon = "M1 -45 Q51 -40 80 -33 Q87 -28 84 4";
  forma(c, cordon, undefined, cafe, 5);
  forma(c, cordon, undefined, metal, 3.3);
  ovalo(c, 0, -46, 7, 4, grad(c, oro, -48, -41), cafe);
  colocar(c, 84, 4, .1);
  forma(c, "M-3 -3 Q-8 2 -7 31 Q0 36 8 32 Q10 14 3 -3Z", grad(c, oro, 0, 0, 9), cafe, 1.4);
  forma(c, "M-3 5 L-4 29 M3 7 L5 31", undefined, "#8c410c", 1);
  ovalo(c, 0, -3, 5, 6, grad(c, oro, -8, 3, 3), cafe, 1.3);
  c.restore();
}

function corona(c: C) {
  const oroViejo = grad(c, oro, -58, 5, 12);
  forma(c, "M-64 -22 L-49 -54 L-28 -34 L-7 -58 L34 -39 L49 -54 L62 -15Z", grad(c, ["#d6933f", "#793717"], -54, -13), cafe);
  forma(c, "M-65 -14 Q0 -47 64 -15 L61 8 Q0 -8 -61 8Z", "#30113066");
  forma(c, "M-68 -50 Q-41 -5 -31 -58 Q-8 -18 0 -69 Q16 -17 33 -60 Q46 -8 69 -51 L60 0 Q0 -16 -60 1Z", oroViejo, cafe, 2.3);
  forma(c, "M-60 -12 Q0 -30 60 -13 L59 1 Q0 -14 -60 2Z", grad(c, oro, -18, -2, 8), cafe);
  forma(c, "M-59 -10 Q0 -26 58 -11", undefined, crema, 2);
  for (const [x, y] of [[-68, -50], [-31, -58], [0, -69], [33, -60], [69, -51]]) {
    ovalo(c, x, y, 4, 4, grad(c, oro, y-5, y+5, 3), cafe, 1.4);
  }
  for (const i of [-1, 0, 1]) {
    colocar(c, i*38, i === 0 ? -28 : -23, i*.18, i === 0 ? 1 : .58);
    forma(c, "M0 -13 L10 0 L0 13 L-10 0Z", grad(c, i ? ["#74fff5", "#147e98", "#213c65"] : ["#ef8dff", "#8427ac", "#470e50"], -12, 12, 5), cafe, 2);
    forma(c, "M0 -10 L0 -1 L-7 0Z", "#fff9efb0");
    forma(c, "M0 10 L0 1 L8 0Z", "#fad9f375");
    c.restore();
  }
}

function laurel(c: C) {
  for (const lado of [-1, 1]) {
    c.save();
    c.scale(lado, 1);
    const rama = "M68 38 C75 0 51 -17 8 -32";
    forma(c, rama, undefined, "#3c1b17aa", 4.5);
    forma(c, rama, undefined, grad(c, oro, -32, 43), 3.5);
    const hojas = [[68, 39, -.29], [68, 20, -.03], [62, 5, .27], [53, -7, .58], [39, -17, .72], [23, -26, .9]];
    for (const [x, y, r] of hojas) {
      for (const fuera of [1, -1]) {
        colocar(c, x, y, r+fuera*.57, x < 25 ? .78 : 1);
        forma(c, "M0 1 Q-12 -13 0 -29 Q12 -15 0 1Z", grad(c, ["#fff1a9", "#f8bf48", "#a45e21"], -28, 0, 6), cafe, 1.3);
        forma(c, "M0 -1 Q-8 -14 0 -27Z", "#fff9d173");
        forma(c, "M0 -2 L0 -20", undefined, "#8e4517", .9);
        c.restore();
      }
    }
    for (const [x, y] of [[68, 25], [56, -3], [31, -22]]) ovalo(c, x, y, 3.6, 3.6, grad(c, oro, y-4, y+4, 3), cafe, 1.1);
    c.restore();
  }
}

function auriculares(c: C, cascos: Anclajes["cascos"], cuello = false) {
  const [izquierda, derecha, [cx, cy]] = cascos;
  const [x, y] = izquierda, [u, v] = derecha;
  if (!cuello) {
    const arco = new Path2D();
    arco.moveTo(x, y);
    arco.bezierCurveTo(x-30, y-50, x-9, cy, cx, cy);
    arco.bezierCurveTo(u-5, cy, u+17, v-51, u, v);
    pintar(c, arco, undefined, tinta, 17);
    pintar(c, arco, undefined, grad(c, azul, cy, y), 13);
    pintar(c, arco, undefined, grad(c, oro, cy, y), 3.1);
  }
  for (const [i, [ax, ay]] of [derecha, izquierda].entries()) {
    colocar(c, ax, ay, cuello ? (i ? -.14 : .16) : -.19, i ? 1 : .83);
    if (!i) c.scale(-1, 1);
    if (!cuello) {
      ovalo(c, -1, -27, 7, 12, grad(c, oro, -27, -12, 7), cafe);
      ovalo(c, 1, 0, i ? 24 : 16, 34, grad(c, ["#83766f", "#423337", "#22161f", "#352734"], -7, 7, 21), tinta, 2);
      ovalo(c, -6, -1, i ? 18 : 13, 29, grad(c, oro, -30, 23, 8), tinta, 2);
    }
    if (!i) c.scale(.75, 1);
    ovalo(c, cuello ? 0 : -9, -1, 16, 26, grad(c, azul, -23, 24, 10), tinta, 2);
    c.translate(cuello ? 0 : -9, 0);
    ovalo(c, 0, -1, 14, 24, undefined, grad(c, oro, -24, 24), 2);
    forma(c, "M-13 -10 Q-10 -23 -3 -24", undefined, "#fff7dba0", 2);
    c.scale(.7, 1);
    llama(c, grad(c, ["#fffaaf", "#ffae25", "#ef5a22"], -13, 14));
    c.restore();
  }
}

function llama(c: C, color: Tinta) {
  forma(c, "M-4 -14 Q8 -9 6 1 Q8 0 9 -5 C17 10 3 17 -5 12 C-13 8 -11 1 -7 -5 Q-7 -1 -5 0 Q0 -6 -4 -14Z", color);
  forma(c, "M1 12 Q-4 10 1 4 Q6 10 1 12Z", "#fff7ab");
}

function insignia(c: C) {
  const escudo = "M0 -28 Q11 -22 22 -22 L20 0 Q19 19 0 27 Q-19 19 -20 0 L-22 -22 Q-11 -22 0 -28Z";
  forma(c, "M-21 -19 L-19 6 Q-17 23 1 30 Q21 22 23 5 L24 -17Z", "#2d132855");
  forma(c, escudo, grad(c, oro, -21, 23, 12), cafe, 1.8);
  c.save();
  c.scale(.83, .83);
  forma(c, escudo, grad(c, ["#574580", "#32275a", "#18132c"], -22, 22), cafe);
  c.restore();
  c.save();
  c.translate(0, -5);
  c.scale(.76, .76);
  llama(c, grad(c, ["#fff0a9", "#ffb239", "#ff5220"], -10, 12, 3));
  c.restore();
  forma(c, "M-13 0 Q-7 0 0 5 Q7 0 13 0 L12 8 L0 14 L-12 8Z", crema, cafe, 1);
  forma(c, "M0 5 L0 14", undefined, "#9b581d", 1);
}

const coloresBoton: Record<string, string> = {
  llama: "#ba391e", libro: "#245ba2", diana: "#237352", radio: "#28213c", estrella: "#ad560e",
  voz: "#713a9c", brujula: "#13737c", arbol: "#537323", reloj: "#823d30",
};
const cintas: Record<string, string> = {
  n1: "#315faf", n2: "#277455", n3: "#6a3677", n4: "#b1193e", n5: "#66257e",
  mision: "#aa2339", dominio: "#15543d", oro: "#cc801b", camino: "#37804c", botones: "#284aa4",
  vencedor: "#941730", materias: "#305bb0", maestria: "#5f277c",
};

const siluetas: Record<string, string> = {
  libro: "M-13 -10 Q-6 -11 -1 -7 L-1 12 Q-7 8 -13 9Z M13 -10 Q6 -11 1 -7 L1 12 Q7 8 13 9Z",
  estrella: "M0 -15 L4 -5 L15 -4 L7 3 L9 14 L0 8 L-9 14 L-7 3 L-15 -4 L-4 -5Z",
  voz: "M-5 -8 C-5 -15 5 -15 5 -8 L5 1 C5 7 -5 7 -5 1Z",
  arbol: "M-2 13 L-2 6 C-16 7 -14 -5 -9 -5 Q-8 -11 -4 -10 Q0 -17 6 -10 Q12 -10 10 -3 Q17 6 2 6 L2 13Z",
  mision: "M-9 13 L-9 -13 C-3 -16 2 -8 11 -13 L11 1 C0 7 -1 -2 -6 2 L-6 13Z",
  dominio: "M-14 9 L-3 -12 L3 -3 L6 -7 L14 9Z",
  vencedor: "M-13 -8 L-5 -3 L0 -12 L6 -3 L13 -8 L10 9 L-10 9Z",
  gema: "M-13 -3 L-7 -10 L7 -10 L13 -3 L0 12Z",
  camino: "M-4 -13 C17 -10 -14 -3 -9 3 Q-7 7 -14 11 L7 11 C-8 2 -2 1 5 -3 C16 -11 1 -13 -4 -13Z",
};

function icono(c: C, nombre: string, color: Tinta) {
  if (siluetas[nombre]) forma(c, siluetas[nombre], color);
  switch (nombre) {
    case "llama": llama(c, grad(c, [crema, "#ffca44", "#ff8328"], -12, 12)); break;
    case "voz": forma(c, "M-9 -1 C-9 13 9 13 9 -1 M0 8 L0 13 M-5 13 L5 13", undefined, color, 3); break;
    case "diana": case "reloj": case "brujula":
      ovalo(c, 0, 0, 12, 12, undefined, color, 2.8);
      if (nombre === "diana") {
        ovalo(c, 0, 0, 6, 6, undefined, color, 2.2);
        ovalo(c, 0, 0, 2, 2, color);
      } else if (nombre === "reloj") forma(c, "M0 -7 L0 0 L6 3", undefined, color, 3);
      else forma(c, "M-7 7 L-3 -3 L7 -7 L3 3Z", color);
      break;
    case "radio":
      ovalo(c, 0, 0, 3, 3, color);
      for (const d of [-1, 1]) {
        c.save(); c.scale(d, 1);
        forma(c, "M5 -5 Q10 0 5 5 M8 -9 Q17 0 8 9", undefined, color, 2.7);
        c.restore();
      }
      break;
    case "botones":
      for (const [x, y] of [[0, -6], [-6, 5], [6, 5]]) ovalo(c, x, y, 5, 5, color);
      break;
    case "oro":
      c.save(); c.scale(.48, .48); c.translate(0, -4); icono(c, "estrella", color); c.restore();
      for (const d of [-1, 1]) {
        c.save(); c.scale(d, 1);
        forma(c, "M0 12 Q8 11 12 5 Q15 0 12 -7 Q8 -3 11 1 L8 -1 Q10 5 6 6 L6 3 Q4 8 0 12Z", color);
        c.restore();
      }
      break;
    case "maestria":
      forma(c, siluetas.gema, color);
      forma(c, "M-13 -3 L13 -3 M-6 -3 L0 11 L6 -3 M-6 -3 L0 -10 L6 -3", undefined, "#f2ba56", 1.5);
      break;
    case "materias":
      for (const fila of [-1, 0, 1]) {
        colocar(c, fila === 0 ? 1 : -1, fila * 7);
        if (fila === 0) c.scale(-1, 1);
        forma(c, "M10 -2.4 H-8 Q-13 -2.4 -11 1 Q-10 2.4 -8 2.4 H10", crema, color, 1.8);
        forma(c, "M3 -2.5 V2 L5 1 L7 2 V-2.5Z", color);
        c.restore();
      }
      break;
    default:
      if (/^n[1-5]$/.test(nombre)) {
        c.fillStyle = color; c.font="bold 26px Arial, sans-serif"; c.textAlign="center"; c.fillText(nombre[1], 0, 9);
      }
  }
}

function prendedor(c: C, id: string) {
  const medalla = id.startsWith("pecho:medalla-");
  if (!medalla && !id.startsWith("pecho:boton-")) return;
  const nombre = id.split("-")[1];
  const fondo = (medalla ? cintas : coloresBoton)[nombre];
  if (typeof fondo !== "string") return;
  const metal = nombre === "n1" ? bronce : ["n2", "mision", "camino"].includes(nombre) ? plata : oro;
  const aro = grad(c, metal, -20, 19, 8);
  if (medalla) {
    forma(c, "M-18 -32 L18 -32 L10 -11 L-10 -11Z", fondo, cafe, 2);
    forma(c, "M-12 -31 L-8 -14 M12 -31 L8 -14", undefined, crema, 3);
    forma(c, "M-18 -32 L18 -32", undefined, aro, 2.5);
  }
  ovalo(c, 1.5, 2.3, 21, 21, "#2e112268");
  ovalo(c, 0, 0, 21, 21, aro, cafe, 1.7);
  ovalo(c, 0, 0, 17, 17, medalla ? grad(c, [metal[1], metal[2], metal[3]], -13, 16, 7) : fondo, cafe, 1.3);
  if (!medalla) ovalo(c, 0, 0, 16.5, 16.5, grad(c, ["#ffedc64a", "#ffffff00", "#11042150"], -16, 16, 3));
  icono(c, nombre, medalla ? "#672c1e" : crema);
  forma(c, "M-14 -5 Q-8 -16 6 -14 Q-7 -10 -14 -5Z", "#fffde880");
}

function adorno(c: C, accesorio: string, puntos: Anclajes, id: string) {
  switch (accesorio) {
    case "gafas": return gafas(c, puntos.ojos, id);
    case "auriculares": return auriculares(c, puntos.cascos, id === "joel");
    case "insignia": {
      const [x, y, angulo, tam] = puntos.escudo;
      colocar(c, x, y, angulo*Math.PI/180, tam);
      insignia(c);
      c.restore();
      return;
    }
    case "laurel": case "corona": case "birrete": {
      const [x, y, tam] = puntos.frente;
      const [[x0, y0], [x1, y1]] = puntos.ojos;
      const giro = .47 * Math.atan2(y1-y0, x1-x0);
      colocar(c, x, y, giro, tam);
      if (accesorio === "laurel") { c.scale(.92, .88); laurel(c); }
      else if (accesorio === "birrete") birrete(c);
      else corona(c);
      c.restore();
    }
  }
}

/** El lienzo ya usa las coordenadas del alumno. No recorta ni modifica las ilustraciones base. */
export function pintarAccesorios(ctx: CanvasRenderingContext2D, id: string, a: Aspecto): void {
  const puntos = anclajes[id];
  if (!puntos?.ojos) return;
  const accesorio = a.accesorio ?? "nada";
  const piezas = a.pecho?.slice(0, 3) ?? [];
  if (!piezas.length && accesorio === "nada") return;
  colocar(ctx, 0, 0);
  adorno(ctx, accesorio === "nada" && a.traje === "graduacion" ? "birrete" : accesorio, puntos, id);
  piezas.forEach((pieza, i) => {
    const [x, y] = puntos.botones[i];
    const escala = piezas.length === 1 ? .83 : .66;
    colocar(ctx, x, y, (i-1)*.055, escala);
    prendedor(ctx, pieza);
    ctx.restore();
  });
  ctx.restore();
}

/** La misma pieza del personaje, aislada para que se lea también en el botón del selector. */
function muestra(c: C, id: string) {
  switch (id) {
    case "nada":
      ovalo(c, 0, 0, 31, 31, undefined, "#927e93", 5);
      forma(c, "M-22 22 L22 -22", undefined, "#927e93", 5);
      break;
    case "gafas": c.translate(5, 0); c.scale(.84, .84); gafas(c, [[-25, 0], [25, 0]], ""); break;
    case "auriculares": c.translate(0, 18); c.scale(.62, .62); auriculares(c, [[-50, 0], [50, 0], [0, -92]]); break;
    case "insignia": c.scale(1.62, 1.62); insignia(c); break;
    case "laurel": c.scale(.57, .57); laurel(c); break;
    case "corona": c.translate(0, 22); c.scale(.65, .65); corona(c); break;
    case "birrete": c.translate(0, 10); c.scale(.45, .45); birrete(c); break;
    default:
      if (id.startsWith("pecho:")) {
        const medalla = id.startsWith("pecho:medalla-");
        c.translate(0, medalla ? 9 : 0);
        c.scale(medalla ? 1.7 : 2, medalla ? 1.7 : 2);
        prendedor(c, id);
      }
  }
}

export function MiniaturaAccesorio({ id, tam = 72, className }: { id: string; tam?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    el.width = el.height = Math.ceil(tam * Math.min(window.devicePixelRatio || 1, 3));
    colocar(c, el.width/2, el.height/2, 0, el.width/104);
    muestra(c, id);
    c.restore();
  }, [id, tam]);
  return <canvas ref={ref} style={{ width: tam, height: tam }} className={className} aria-hidden />;
}
