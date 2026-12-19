// El alumno pintado (docs/academia-personajes-ilustrados.md), versión 2: el estilo del elenco. ChatGPT pintó una base
// nueva (él y ella calvos, de pie, con la ropa de estudio) y después cada peinado, cada gesto de la cara y cada prenda
// sobre esa misma base; el taller (recursos-2d/personajes/alumno2/taller.py) recortó cada pieza y la tiñó de cada color
// del catálogo (client/public/personajes/alumno/v2). Cuelgan del mismo esqueleto que el dibujo de formas, así que
// respira, parpadea, habla y hace todos los gestos igual.
// - Cada figura tiene su cuerpo (ella, de cuello y hombros más finos): las piezas llevan su letra (cabeza-h, cabeza-m).
// - La cara está pintada en la cabeza; lo que cambia son piezas pintadas encima: los ojos cerrados (parpadeo y guiño),
//   los ojos y la boca de risa, la boca que habla y la de sorpresa. Las cejas, del color del pelo, suben, bajan y se
//   inclinan con cada gesto; van debajo del pelo, como en el elenco.
// - Los brazos son dos piezas que giran en el hombro y en el codo; la mano va debajo del puño de la manga.
// - Lo que todavía no está pintado (lo de la cabeza y los hombros) se ve con el dibujo de formas: `figuraAlumnoPintada`
//   devuelve null y dibujo.ts usa el de siempre. Nadie pierde lo que eligió.
// - Nada que parezca una cruz; sin aretes ni joyas.
import { COLORES_OJOS_3D, COLORES_PELO_3D, PIELES_3D, type Aspecto } from "@shared/academia-personaje";
import { CAPUCHA_ATRAS, ESCALA_CABEZA, aura, extrasAura, objetoEnMano, prendasCabeza, prendasHombros, prendedor } from "./alumno";
import type { Mano } from "./estados";
import { MANOS_TODAS, confeti, fondoSuave, libroAbierto, piso, signos, vivo } from "./partes";
import { BASE_PINTADA, CARA_PINTADA, CUERPO_PINTADO, MANO_ESCALA, MANOS_PINTADAS, PIEZAS_PINTADAS, TORSOS_PINTADOS } from "./pintado-datos";
import { clamp, type Canales, type Figura, type Marco, type Medidas, type P, type Rostro } from "./rig";
import { el, g, r2, type Hijo, type Nodo, type Pinceles } from "./svg";

type Fig = "h" | "m";

// ---------------------------------------------------------------- de la base pintada al dibujo

/** Píxeles de la base de ChatGPT → unidades del dibujo (las mismas del de formas: el piso en 304, el centro en 100).
 *  Cada figura está en su mitad de la base, con su centro. */
const K = 0.235;
const aX = (s: Fig, px: number) => (px - BASE_PINTADA.centro[s]) * K + 100;
const aY = (py: number) => (py - BASE_PINTADA.piso) * K + 304;
const aP = (s: Fig, [x, y]: readonly [number, number]): P => [aX(s, x), aY(y)];
const RUTA = "/personajes/alumno/v2/";
const R = (v: number) => Math.round(v * 100) / 100;
const grados = (a: number) => (a * 180) / Math.PI;
const angulo = (a: P, b: P) => grados(Math.atan2(b[1] - a[1], b[0] - a[0]));
const distancia = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const suave = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Una pieza pintada en su lugar (null si esa variante no existe todavía). `origen`: se dibuja relativa a ese punto
 *  (las cejas, que giran en su centro). */
function pieza(s: Fig, nombre: string, variante: string, origen: P = [0, 0]): Nodo | null {
  const c = PIEZAS_PINTADAS[nombre];
  if (!c || !c.variantes.includes(variante)) return null;
  return el("image", {
    href: `${RUTA}${nombre}--${variante}.webp`,
    x: r2(aX(s, c.x) - origen[0]),
    y: r2(aY(c.y) - origen[1]),
    width: r2(c.w * K),
    height: r2(c.h * K),
    preserveAspectRatio: "none",
  });
}
const hay = (nombre: string, variante: string) => !!PIEZAS_PINTADAS[nombre]?.variantes.includes(variante);
/** "torso:estudio-azul" → "estudio-azul" (el nombre de la variante en el taller). */
const variante = (id: string) => id.slice(id.indexOf(":") + 1);
/** De qué figura se pintó cada peinado (se pintaron sobre la cabeza de uno o de otra). */
const PEINADO_DE: Record<string, Fig> = { "pelo-raya": "h", "pelo-rapado": "h", "pelo-largo": "m", "pelo-monos": "m" };

type Brazo = { s: P; e: P; w: P };
/** Las articulaciones de cada brazo tal como se pintaron (el B es su propia pieza, casi el espejo del A). */
function brazosDe(s: Fig): { A: Brazo; B: Brazo } {
  const c = CUERPO_PINTADO[s];
  return {
    A: { s: aP(s, c.hombroA), e: aP(s, c.codoA), w: aP(s, c.munecaA) },
    B: { s: aP(s, c.hombroB), e: aP(s, c.codoB), w: aP(s, c.munecaB) },
  };
}
const BRAZOS = { h: brazosDe("h"), m: brazosDe("m") } as const;

// ---------------------------------------------------------------- las medidas

/**
 * El esqueleto de cada figura pintada. Las anclas de los gestos (la mano en la cadera, en el pecho, en el mentón o
 * arriba) quedan en el mismo lugar del cuerpo que en el de formas; las de los lados siguen a los hombros de cada una.
 */
function medidasPintadas(s: Fig): Medidas {
  const b = BRAZOS[s].A;
  const c = CUERPO_PINTADO[s];
  const x = s === "m" ? 3 : 0;
  return {
    pies: [100, 304],
    cadera: [100, R(aY(c.cadera[1]) - 2)],
    cuello: [100, R(aY(c.menton[1]) + 3)],
    hombro: b.s,
    eje: 100,
    brazo: [distancia(b.s, b.e), distancia(b.e, b.w)],
    anclas: {
      lado: [R(b.w[0] + 0.6), R(b.w[1])],
      cadera: [78 + x, 151],
      cintura: [84 + x / 2, 140],
      frente: [92, 150],
      pecho: [100, 125],
      corazon: [110, 118],
      cruzado: [114, 133],
      menton: [96, 84],
      cara: [82, 62],
      alto: [R(b.s[0] - 32), R(b.s[1] - 51)],
      arriba: [R(b.s[0] - 12.8), R(b.s[1] - 87.4)],
    },
    giro: 0,
    signo: [138, 4],
    mano: 1,
    libro: 0.9,
  };
}
export const MEDIDAS_PINTADAS = { h: medidasPintadas("h"), m: medidasPintadas("m") } as const;

/** Los puntos de la cara (para las cejas, que giran en su centro; los ojos y la boca ya están pintados). */
function rostroPintado(s: Fig): Rostro {
  const c = CUERPO_PINTADO[s];
  const cara = CARA_PINTADA[s];
  return {
    ojoA: aP(s, c.ojoA),
    ojoB: aP(s, c.ojoB),
    rx: 8,
    ry: 6,
    cejaA: aP(s, cara.cejaA),
    cejaB: aP(s, cara.cejaB),
    boca: aP(s, c.boca),
    bocaMin: 3,
    bocaMax: 7,
    bocaHondo: 4,
    pestanas: false,
  };
}

/** Las vistas, con la misma proporción que las del de formas (las páginas no cambian de tamaño). */
const VISTAS: Figura["vistas"] = {
  cuerpo: [-10, -8, 220, 318],
  medio: [38, -4, 124, 162],
  busto: [41, -8, 118, 130],
  cara: [59, -3, 82, 82],
  torso: [55, 68, 90, 100],
  pecho: [70, 86, 40, 40],
  piernas: [36, 146, 128, 158.2],
  pies: [64, 252, 72, 72],
  cabeza: [55, -10, 90, 90],
};

/**
 * La camisa por dentro de las costuras de los hombros (en unidades): va delante del brazo de arriba, así la manga sale
 * de la costura en cualquier gesto y, al levantar el brazo, su punta queda tapada por la camisa. Lo de afuera de la
 * costura (el hombro de la manga y el costado de debajo del brazo, que el taller deja en la pieza del torso) queda
 * detrás del brazo: se ve solo donde el brazo se aparta, y nunca se dibuja encima de él.
 */
type Pt = [number, number];
function dentroDeLasCosturas(s: Fig): string {
  const c = CUERPO_PINTADO[s];
  const puntos = (l: readonly (readonly number[])[]): Pt[] => l.map(([x, y]) => [aX(s, x), aY(y)]);
  const a = puntos(c.costuraA);
  const b = puntos(c.costuraB);
  // (arriba, la costura sigue en la dirección de su primer tramo; debajo de la axila, derecho hacia abajo)
  const alargada = (l: Pt[]): Pt => {
    const [x0, y0] = l[0];
    const [x1, y1] = l[Math.min(2, l.length - 1)];
    return [x0 + ((x1 - x0) / Math.max(y1 - y0, 1e-6)) * (-40 - y0), -40];
  };
  const xA = aX(s, c.axilaA[0]);
  const xB = aX(s, c.axilaB[0]);
  const yA = a[a.length - 1][1];
  const yB = b[b.length - 1][1];
  const camino: Pt[] = [alargada(a), ...a, [xA, yA], [xA, 400], [xB, 400], [xB, yB], ...[...b].reverse(), alargada(b)];
  return `M${camino.map(([x, y]) => `${R(x)} ${R(y)}`).join("L")}Z`;
}
const DENTRO = { h: dentroDeLasCosturas("h"), m: dentroDeLasCosturas("m") } as const;

/**
 * Lo de la cabeza y lo de los hombros todavía no está pintado: se pone el del dibujo de formas, llevado a la cabeza y al
 * torso pintados de cada figura. La cabeza de formas (con su escala) va de la coronilla en 32,9 a la barbilla en 108,3 y
 * mide 34 de cada lado; su torso va del cuello en 110 al cinturón en 198, con el hombro a 44,4 del centro.
 */
const R4 = (n: number) => Math.round(n * 1e4) / 1e4;
const llevar = (sx: number, sy: number, y0: number, y1: number) => `matrix(${R4(sx)} 0 0 ${R4(sy)} ${R4(100 - 100 * sx)} ${R4(y1 - y0 * sy)})`;
function marcosDeFormas(s: Fig): { cabeza: string; torso: string } {
  const c = CUERPO_PINTADO[s];
  const coronilla = aY(c.coronilla[1]);
  const barbilla = aY(c.menton[1]);
  const cuello = barbilla + 10;
  const cinto = aY(c.cinto[1]);
  const hombro = (aX(s, c.costuraB[0][0]) - aX(s, c.costuraA[0][0])) / 2;
  return {
    cabeza: llevar((c.anchoCabeza * K) / 2 / 34, (barbilla - coronilla) / (108.3 - 32.9), 32.9, coronilla),
    torso: llevar(hombro / 44.4, (cinto - cuello) / (198 - 110), 110, cuello),
  };
}
const MARCOS_DE_FORMAS = { h: marcosDeFormas("h"), m: marcosDeFormas("m") } as const;
/** Ajustes sobre el pelo pintado: las bandas bajan a la frente sobre el copete de él y no pasan del pelo; la capucha,
 *  un poco más ceñida a la cabeza pintada. */
const AJUSTE_CABEZA: Record<string, { abajo: Record<Fig, number>; ancho: number; alto?: number }> = {
  "cabeza:cinta": { abajo: { h: 5, m: 1 }, ancho: 0.9 },
  "cabeza:diadema": { abajo: { h: 4, m: 0 }, ancho: 0.9 },
  "cabeza:olivo": { abajo: { h: 3, m: 0 }, ancho: 1 },
  "cabeza:capucha": { abajo: { h: 0, m: 0 }, ancho: 0.9, alto: 0.92 },
  "cabeza:capucha-arena": { abajo: { h: 0, m: 0 }, ancho: 0.9, alto: 0.92 },
};
function marcoDeCabeza(s: Fig, id: string): string {
  const aj = AJUSTE_CABEZA[id];
  if (!aj) return MARCOS_DE_FORMAS[s].cabeza;
  const alto = aj.alto ?? 1;
  // (alrededor del centro de la cara: x=100, y=40)
  return `translate(${R4(100 * (1 - aj.ancho))} ${R4(40 * (1 - alto) + aj.abajo[s])}) scale(${aj.ancho} ${alto}) ${MARCOS_DE_FORMAS[s].cabeza}`;
}

// ---------------------------------------------------------------- las manos

/** Las fijas no siguen del todo al antebrazo: de qué lado entra el antebrazo en su dibujo (lado A, en grados). */
const FIJA: Partial<Record<Mano, number>> = { saluda: 180, pulgar: -90, junta: 180 };
/** Cuánto entra la mano bajo el puño de la manga (en unidades): la suelta se cortó justo en el puño; las de la hoja
 *  terminan en un corte recto que tiene que quedar tapado. */
const BAJO_PUNO = { propia: 0.4, hoja: 1.2 } as const;

function manoPintada(f0: Marco, k: "A" | "B", s: Fig, ip: number, objeto?: { detras?: Nodo[]; delante?: Nodo[] }): Hijo[] {
  // (si lleva algo, la mano que cuelga se cierra en puño para agarrarlo: la suelta pintada es grande y lo taparía)
  const agarra = Boolean(objeto?.detras?.length || objeto?.delante?.length) && Boolean(MANOS_PINTADAS.puno);
  const formas = MANOS_TODAS.map((forma) => {
    const pintada: Mano = forma === "suelta" && agarra ? "puno" : forma;
    // (la suelta es la de cada figura; las demás se pintaron a la escala de él. Mientras una forma no esté pintada, va la suelta)
    const propia = pintada === "suelta" || !MANOS_PINTADAS[pintada];
    const nombre = propia ? `suelta-${s}` : pintada;
    const d = MANOS_PINTADAS[nombre];
    if (!d) return null;
    const e = propia ? 1 : MANO_ESCALA[s];
    const w = d.w * K * e;
    const h = d.h * K * e;
    let x = -d.wx * K * e;
    let y = -d.wy * K * e;
    const como = propia ? "suelta" : pintada;
    const bajo = propia ? BAJO_PUNO.propia : BAJO_PUNO.hoja;
    if (como === "saluda" || como === "junta") y += bajo;
    else if (como === "pulgar") x -= bajo;
    else y -= bajo;
    // (las de la oración van cada una de su lado, palma con palma)
    if (como === "junta") x = -w + 0.5;
    return g(
      vivo(f0, `mano${k}-${forma}`),
      el("image", {
        href: `${RUTA}mano-${nombre}--piel${ip}.webp`,
        x: r2(x),
        y: r2(y),
        width: r2(w),
        height: r2(h),
        preserveAspectRatio: "none",
      }),
    );
  });
  // (lo que lleva en la mano: el dibujo de siempre, del tamaño de la mano pintada)
  const fija = (n?: Nodo[]) =>
    n?.length ? g(vivo(f0, `mano${k}-fija`), g(vivo(f0, "objeto"), g({ transform: "translate(0 3.6) scale(1.12)" }, n))) : null;
  return [fija(objeto?.detras), g(vivo(f0, `mano${k}`), formas), fija(objeto?.delante)];
}

// ---------------------------------------------------------------- la figura

const num = (v: string | number | undefined) => (typeof v === "number" ? v : Number(v ?? 0));

/** El alumno pintado, o null si lleva algo que todavía no está pintado (entonces se ve con el de formas). */
export function figuraAlumnoPintada(a: Aspecto): Figura | null {
  const s: Fig = a.base === "m" ? "m" : "h";
  const ip = Number.isInteger(a.piel) && a.piel >= 0 && a.piel < PIELES_3D.length ? a.piel : 3;
  const ic = Number.isInteger(a.colorPelo) && a.colorPelo >= 0 && a.colorPelo < COLORES_PELO_3D.length ? a.colorPelo : 2;
  const io = Number.isInteger(a.ojos) && a.ojos > 0 && a.ojos < COLORES_OJOS_3D.length ? a.ojos : 0;
  const ropa = TORSOS_PINTADOS[variante(a.torso ?? "torso:estudio")];
  const pant = variante(a.piernas ?? "piernas:estudio");
  const botas = variante(a.pies ?? "pies:botas");
  const peinado = `pelo-${a.pelo}`;
  if (!ropa || !hay(`${ropa.pieza}-${s}`, ropa.variante) || !hay(`pantalon-${s}`, pant) || !hay(`botas-${s}`, botas)) return null;
  if (PEINADO_DE[peinado] !== s || !hay(peinado, `c${ic}`) || !hay(`cabeza-${s}`, `piel${ip}`)) return null;
  const r = rostroPintado(s);
  const barba = s === "h" && a.barba;
  const brazos = BRAZOS[s];

  const dibujar = (f0: Marco, p: Pinceles, fondo: "nada" | "claro" | "oscuro"): Hijo[] => {
    // los botones y medallas (hasta tres), en el pecho derecho: el izquierdo lleva los escudos de los uniformes
    const lugares: [number, number][] = [
      [88.8, 101.5],
      [83.6, 108.6],
      [93.6, 109.8],
    ];
    const prendidos: Nodo[] = [];
    (a.pecho ?? []).slice(0, 3).forEach((id, i) => {
      const [x, y] = lugares[i];
      const n = prendedor(p, id, x, y);
      if (n) prendidos.push(g({ transform: `translate(${x} ${y}) scale(0.62) translate(${-x} ${-y})` }, n));
    });
    const objeto = objetoEnMano(f0, p, a.mano);
    // (el brazo de arriba sale de debajo de la camisa, por la costura del hombro: así el hombro queda limpio en
    // cualquier gesto; lo de afuera de la costura queda detrás del brazo. El antebrazo y la mano van delante de todo,
    // con la mano bajo el puño de la manga)
    const arriba = (k: "A" | "B") => g(vivo(f0, `pbr${k}-arr`), pieza(s, `brazo-${k.toLowerCase()}-arr-${s}`, ropa.mangas));
    const abajo = (k: "A" | "B") => [
      ...manoPintada(f0, k, s, ip, k === "A" ? objeto : undefined),
      g(vivo(f0, `pbr${k}-ant`), pieza(s, `brazo-${k.toLowerCase()}-ant-${s}`, ropa.mangas)),
    ];
    // (cada lado de la cara por separado: para el guiño)
    const mitad = (lado: "A" | "B") => p.recorte(el("rect", { x: lado === "A" ? 0 : 100, y: -60, width: 100, height: 260 }));
    const gesto = (clave: string, nombre: string, recorte?: string) =>
      g({ ...vivo(f0, clave), ...(recorte ? { "clip-path": recorte } : {}) }, pieza(s, nombre, `piel${ip}`));
    const recA = mitad("A");
    const recB = mitad("B");
    const costuras = p.recorte(el("path", { d: DENTRO[s] }));
    const camisa = () => [pieza(s, `${ropa.pieza}-${s}`, ropa.variante), pieza(s, `${ropa.piel}-${s}`, `piel${ip}`)];
    const deFormas = prendasCabeza(a.cabeza ?? "cabeza:nada", p);
    const marco = { cabeza: marcoDeCabeza(s, a.cabeza ?? "cabeza:nada"), torso: MARCOS_DE_FORMAS[s].torso };
    // (con capucha, lo del pelo que sale por arriba de ella no se ve: el moño, el copete)
    const bajoCapucha = deFormas.atras
      ? // (la capucha y, de y=60 para abajo, todo: así el pelo largo sigue cayendo por debajo de ella)
        p.recorte(el("path", { d: `${CAPUCHA_ATRAS}M-117 56H317V500H-117Z`, transform: `${marco.cabeza} ${ESCALA_CABEZA}` }))
      : null;
    const cabeza = g(
      vivo(f0, "cabeza"),
      deFormas.atras ? g({ transform: marco.cabeza }, g({ transform: ESCALA_CABEZA }, deFormas.atras)) : null,
      // (el recogido se pintó sobre un cráneo más bajo: con él va la cabeza recortada hasta el pelo, y el moño queda arriba)
      pieza(s, peinado === "pelo-monos" && hay("cabeza-m-recogido", `piel${ip}`) ? "cabeza-m-recogido" : `cabeza-${s}`, `piel${ip}`),
      io ? pieza(s, `iris-${s}`, `o${io}`) : null,
      gesto("p-cerrA", `ojos-cerrados-${s}`, recA),
      gesto("p-cerrB", `ojos-cerrados-${s}`, recB),
      gesto("p-felizA", `ojos-feliz-${s}`, recA),
      gesto("p-felizB", `ojos-feliz-${s}`, recB),
      gesto("p-boca-habla", `boca-habla-${s}`),
      gesto("p-boca-o", `boca-o-${s}`),
      gesto("p-boca-feliz", `boca-feliz-${s}`),
      barba ? pieza(s, "barba", `c${ic}`) : null,
      g(vivo(f0, "cejaA"), pieza(s, `ceja-a-${s}`, `c${ic}`, r.cejaA)),
      g(vivo(f0, "cejaB"), g({ transform: "scale(-1 1)" }, pieza(s, `ceja-b-${s}`, `c${ic}`, r.cejaB))),
      g(vivo(f0, "peloFrente"), bajoCapucha ? g({ "clip-path": bajoCapucha }, pieza(s, peinado, `c${ic}`)) : pieza(s, peinado, `c${ic}`)),
      deFormas.encima.length ? g({ transform: marco.cabeza }, deFormas.encima) : null,
      signos(f0),
    );
    return [
      fondo === "nada" ? null : fondoSuave(p, fondo === "oscuro", [100, 150], 150),
      piso(f0, p, [100, 304], 48),
      g(
        vivo(f0, "raiz"),
        aura(a.aura, f0, p),
        a.pelo === "largo" ? g(vivo(f0, "peloAtras"), pieza(s, "pelo-largo-atras", `c${ic}`)) : null,
        pieza(s, `botas-${s}`, botas),
        pieza(s, `pantalon-${s}`, pant),
        g(vivo(f0, "torso"), camisa()),
        arriba("B"),
        arriba("A"),
        g(vivo(f0, "torso"), g({ "clip-path": costuras }, camisa()), g({ transform: marco.torso }, prendasHombros(a.hombros ?? "hombros:nada", p)), prendidos),
        cabeza,
        abajo("B"),
        abajo("A"),
        libroAbierto(f0, p),
      ),
      confeti(f0),
    ];
  };

  const auraVive = extrasAura(a.aura);
  return {
    m: MEDIDAS_PINTADAS[s],
    r,
    vistas: VISTAS,
    pintada: true,
    dibujar,
    extras: (t: number, c: Canales, f: Marco) => {
      auraVive(t, f);
      const ls = 1 + 0.08 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 15.3);
      f["obj-llama"] = {
        transform: `scale(${Math.round((2 - ls) * 1000) / 1000} ${Math.round(ls * 1000) / 1000})`,
      };
      // la cara pintada: cada gesto aparece sobre la cara de siempre
      const abre = clamp(c.abre * (1 - c.cierre), 0, 1.3);
      const guino = clamp(c.guino, 0, 1);
      const cerrado = (v: number) => R(suave(0.62, 0.2, v));
      f["p-cerrA"] = { opacity: cerrado(abre) };
      f["p-cerrB"] = { opacity: cerrado(abre * (1 - guino)) };
      const feliz = clamp(c.feliz, 0, 1);
      f["p-felizA"] = { opacity: R(suave(0.25, 0.7, feliz)) };
      f["p-felizB"] = { opacity: R(suave(0.25, 0.7, Math.max(feliz, guino))) };
      const ab = clamp(c.abreBoca, 0, 1.2);
      const risa = suave(0.55, 0.95, c.sonrisa) * clamp(Math.max(c.dientes, ab * 1.4, feliz), 0, 1);
      const o = suave(0.2, 0.5, clamp(c.redonda, 0, 1)) * (1 - risa);
      f["p-boca-feliz"] = { opacity: R(risa) };
      f["p-boca-o"] = { opacity: R(o) };
      f["p-boca-habla"] = { opacity: R(suave(0.12, 0.3, ab) * (1 - o) * (1 - risa)) };
      // las cejas pintadas suben, bajan y se inclinan en su centro (un poco menos que las de formas: la cara es más chica)
      const [cax, cay] = r.cejaA;
      const [cbx, cby] = r.cejaB;
      f.cejaA = { transform: `translate(${R(cax)} ${R(cay + 0.8 * (c.cejaY - c.cejaDif))}) rotate(${R(-0.85 * c.cejaAng)})` };
      f.cejaB = { transform: `translate(${R(cbx)} ${R(cby + 0.8 * c.cejaY)}) scale(-1 1) rotate(${R(-0.85 * c.cejaAng)})` };
      // los brazos pintados: cada pieza gira en su articulación (de las líneas que ya calculó el esqueleto)
      for (const k of ["A", "B"] as const) {
        const h = f[`br${k}-h`];
        const an = f[`br${k}-a`];
        if (!h || !an) continue;
        const s0: P = [num(h.x1), num(h.y1)];
        const e0: P = [num(h.x2), num(h.y2)];
        const w0: P = [num(an.x2), num(an.y2)];
        const pz = brazos[k];
        f[`pbr${k}-arr`] = {
          transform: `translate(${R(s0[0])} ${R(s0[1])}) rotate(${R(angulo(s0, e0) - angulo(pz.s, pz.e))}) translate(${R(-pz.s[0])} ${R(-pz.s[1])})`,
        };
        f[`pbr${k}-ant`] = {
          transform: `translate(${R(e0[0])} ${R(e0[1])}) rotate(${R(angulo(e0, w0) - angulo(pz.e, pz.w))}) translate(${R(-pz.e[0])} ${R(-pz.e[1])})`,
        };
        // la mano: las que cuelgan siguen al antebrazo; las fijas lo siguen solo un poco (así el puño las tapa)
        const forma = k === "A" ? c.manoA : c.manoB;
        const giroExtra = k === "A" ? c.arot : -c.brot;
        const sigue = grados(Math.atan2(-(w0[0] - e0[0]), w0[1] - e0[1]));
        const natural = MANOS_PINTADAS[forma] ? FIJA[forma] : undefined;
        let giro = sigue + giroExtra;
        if (natural !== undefined) {
          // (las de la oración, derechas y palma con palma: nunca se cruzan)
          const n0 = k === "A" ? natural : -natural;
          const dif = ((((sigue - n0) % 360) + 540) % 360) - 180;
          giro = c.inclina + (forma === "junta" ? 0 : clamp(dif * 0.5, -24, 24)) + giroExtra;
        }
        f[`mano${k}`] = {
          transform: `translate(${R(w0[0])} ${R(w0[1])}) rotate(${R(giro)})${k === "B" ? " scale(-1 1)" : ""}`,
        };
      }
    },
  };
}
