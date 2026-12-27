// Dónde va cada lugar de «En el mapa» y su letrero: todos enteros, sin salirse, sin pisarse, sin tapar la marca de otro ni
// quedar tan cerca de ella que parezca suyo, con el mapa lo más cerca que se pueda. Un nombre largo puede ir en dos renglones.
// (Se comprueba con todas las prácticas y en todos los tamaños: server/academia-mapa-para-tocar.test.ts.)
import { encuadrar, type Camara, type LugarVista, type MapaVista } from "@shared/academia-atlas";
import { cajaEn, enPantalla, type Caja, type Lado } from "../academia/atlas/dibujo";

/** Lo que mide el letrero de un lugar: su alto (y con dos renglones), el aire a los lados de su nombre y lo que ocupa su marca. */
export const LETRERO = { alto: 30, doble: 44, aire: 16, marca: 9 } as const;
/** El lado del letrero que se prefiere: primero a la derecha de su marca. */
const LADOS: readonly Lado[] = ["e", "o", "n", "s", "ne", "se", "no", "so"];
/** Lo que queda libre entre un letrero y el otro (o el borde del mapa). */
const AIRE = 5;
/** Un letrero que queda casi tan cerca de la marca de otro lugar como de la suya parece el de ese: cuánto pesa y desde cuánto. */
const AJENO = [{ mas: 4, peso: 40 }, { mas: 9, peso: 6 }] as const;
/** Los márgenes que se prueban a cada lado: un nombre largo en la orilla pide más. */
const ANCHOS = [18, 40, 64, 88, 116, 148], ALTOS = [21, 40, 62];

export type Sitio = LugarVista & { x: number; y: number; caja: Caja; /** Su nombre, en uno o dos renglones. */ letrero: string };
type Medir = (texto: string) => number;

const sePisan = (a: Caja, b: Caja, aire: number) => a[0] < b[2] + aire && a[2] > b[0] - aire && a[1] < b[3] + aire && a[3] > b[1] - aire;
export const cajaDeMarca = (x: number, y: number): Caja => [x - LETRERO.marca, y - LETRERO.marca, x + LETRERO.marca, y + LETRERO.marca];

/** Las formas de escribir un nombre: en un renglón o, si tiene varias palabras, en los dos más parejos. */
function formasDe(nombre: string, medir: Medir): { letrero: string; ancho: number; alto: number; costo: number }[] {
  const de = (lineas: string[]) => Math.ceil(Math.max(...lineas.map(medir))) + LETRERO.aire;
  const palabras = nombre.split(" ");
  const cortes = palabras.slice(1).map((_, i) => [palabras.slice(0, i + 1).join(" "), palabras.slice(i + 1).join(" ")]).sort((a, b) => de(a) - de(b));
  return [
    { letrero: nombre, ancho: de([nombre]), alto: LETRERO.alto, costo: 0 },
    ...(cortes[0] ? [{ letrero: cortes[0].join("\n"), ancho: de(cortes[0]), alto: LETRERO.doble, costo: 4 }] : []),
  ];
}

type Puesto = { caja: Caja; letrero: string; costo: number };
const lejos = (c: Caja, [x, y]: readonly [number, number]) => Math.hypot(Math.max(c[0] - x, 0, x - c[2]), Math.max(c[1] - y, 0, y - c[3]));

/** El mejor reparto de los letreros con esta cámara que cueste menos de `tope`, o null si no lo hay (o alguno no cabe). */
function reparto(lugares: readonly LugarVista[], formas: ReturnType<typeof formasDe>[], cam: Camara, w: number, h: number, tope: number): { costo: number; sitios: Sitio[] } | null {
  const puntos = lugares.map((l) => enPantalla(l.en, cam));
  const marcas = puntos.map(([x, y]) => cajaDeMarca(x, y));
  const opciones = puntos.map(([x, y], i) =>
    formas[i].flatMap((f) => LADOS.map((lado, k): Puesto => ({ letrero: f.letrero, costo: k + f.costo, caja: cajaEn({ id: "", x, y, ancho: f.ancho, alto: f.alto, aire: LETRERO.marca, lados: LADOS }, lado) })))
      .filter(({ caja: c }) => c[0] >= AIRE && c[1] >= AIRE && c[2] <= w - AIRE && c[3] <= h - AIRE && marcas.every((m, j) => j === i || !sePisan(c, m, 1)))
      .map((o) => {
        const suya = lejos(o.caja, puntos[i]), otra = Math.min(...puntos.map((p, j) => (j === i ? Infinity : lejos(o.caja, p))));
        return { ...o, costo: o.costo + (AJENO.find((a) => otra < suya + a.mas)?.peso ?? 0) };
      })
      .sort((a, b) => a.costo - b.costo));
  // (primero el que menos sitios tiene; se prueban todos los repartos y se queda el que menos cuesta)
  const orden = lugares.map((_, i) => i).sort((a, b) => opciones[a].length - opciones[b].length);
  const puestos: Puesto[] = [];
  const mejor: { costo: number; puestos: Puesto[] | null } = { costo: tope, puestos: null };
  const poner = (n: number, costo: number) => {
    if (n === orden.length) return void Object.assign(mejor, { costo, puestos: [...puestos] });
    for (const o of opciones[orden[n]]) {
      if (costo + o.costo >= mejor.costo) return;
      if (puestos.some((p) => sePisan(o.caja, p.caja, AIRE))) continue;
      puestos.push(o);
      poner(n + 1, costo + o.costo);
      puestos.pop();
    }
  };
  poner(0, 0);
  const si = mejor.puestos;
  return si && { costo: mejor.costo, sitios: lugares.map((l, i) => { const p = si[orden.indexOf(i)]; return { ...l, x: puntos[i][0], y: puntos[i][1], caja: p.caja, letrero: p.letrero }; }) };
}

export function acomodar(mapa: MapaVista, w: number, h: number, medir: Medir): { cam: Camara; sitios: Sitio[]; cabe: boolean } {
  const formas = mapa.lugares.map((l) => formasDe(l.nombre, medir));
  const camaras = ANCHOS.flatMap((izquierda) => ANCHOS.flatMap((derecha) => ALTOS.flatMap((arriba) => ALTOS.map((abajo) =>
    ({ cam: encuadrar(mapa.capas[0].vista, w, h, { arriba, derecha, abajo, izquierda }), margen: izquierda + derecha + arriba + abajo }))))
  ).sort((a, b) => b.cam.k - a.cam.k || a.margen - b.margen);
  // (alejar el mapa también cuesta: un punto por cada centésima de su tamaño)
  let mejor: { costo: number; cam: Camara; sitios: Sitio[] } | null = null;
  for (const { cam } of camaras) {
    const lejania = 100 * (1 - cam.k / camaras[0].cam.k);
    if (mejor && lejania >= mejor.costo) break;
    const r = reparto(mapa.lugares, formas, cam, w, h, (mejor?.costo ?? Infinity) - lejania);
    if (r) mejor = { costo: r.costo + lejania, cam, sitios: r.sitios };
  }
  if (mejor) return { cam: mejor.cam, sitios: mejor.sitios, cabe: true };
  // (una pantalla en la que no caben: cada uno debajo de su marca, sin salirse)
  const cam = camaras[0].cam;
  return {
    cam,
    cabe: false,
    sitios: mapa.lugares.map((l, i) => {
      const [x, y] = enPantalla(l.en, cam), f = formas[i][0];
      const x0 = Math.max(AIRE, Math.min(x - f.ancho / 2, w - AIRE - f.ancho)), y0 = Math.min(y + LETRERO.marca + 2, h - AIRE - f.alto);
      return { ...l, x, y, letrero: f.letrero, caja: [x0, y0, x0 + f.ancho, y0 + f.alto] };
    }),
  };
}
