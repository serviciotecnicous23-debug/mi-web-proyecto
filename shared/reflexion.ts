// «Para la vida»: la respuesta que el alumno escribe en cada lección. Hay una por lección, y la puede escribir desde varias páginas
// abiertas y varios aparatos (27-dic): lo que uno escribió sin señal llega después de lo del otro, y no lo tiene que pisar.
//
// Cada página abierta numera lo que escribe (`pagina` y `n`) y el servidor recuerda hasta qué número le llegó de cada una
// (`marcas`). Así sabe si algo ya le había llegado cuando se pierde la respuesta, y de qué texto partió lo nuevo: compara los tres
// (de dónde partieron, lo que hay y lo que llega) y junta lo que cambió cada quien.

/** Hasta dónde se puede escribir. */
export const LARGO_REFLEXION = 2000;
/** Lo más que se guarda: puede ser lo de varios aparatos, junto. */
export const TOPE_REFLEXION = 10_000;
/** De cuántas páginas abiertas se acuerda el servidor. */
const PAGINAS = 50;

/** Lo que había en el cuadro de una página en un momento. */
export type Version = { n: number; texto: string };
/** Lo que escribió una página: lo de ahora; `base`, de dónde partió; `antes`, lo que salió después sin saber si llegó, en orden. */
export type Parte = Version & { pagina: string; base: string; antes: Version[] };
/** Lo que manda una página. `primero`: lo que otras habían dejado en el aparato y ella siguió; su `base` es como queda con eso. */
export type Escrito = Parte & { primero: Parte[] };
/** Lo que tiene el servidor: el texto, hasta qué número le llegó lo de cada página y cuántas veces se ha guardado (la de más, es la más nueva). */
export type Guardada = { texto: string; marcas: Record<string, number>; vez: number };

export const yaLlego = ({ marcas }: Guardada, pagina: string, n = 1) => (marcas[pagina] ?? 0) >= n;

/** Hasta el tope, sin partir un emoji. */
const cortar = (t: string) => (t.length > TOPE_REFLEXION ? t.slice(0, TOPE_REFLEXION).replace(/[\ud800-\udbff]$/, "") : t);
const palabras = (t: string): string[] => t.match(/\s+|\S+/g) ?? [];
const esBlanco = (p: string | undefined) => p != null && !p.trim();
const esRenglon = (p: string | undefined) => !!p?.includes("\n");

type Rango = { desde: number; hasta: number };
type Cambio = Rango & { pone: string[] };
/** Con estas palabras seguidas que siguieron igual, lo de antes y lo de después son dos cambios. Un renglón que separa párrafos vale lo mismo. */
const SEGUIDAS = 4;
/**
 * Los pedazos de `de` que cambiaron en `a`, por palabras enteras. Lo que siguió igual en medio los separa si son varias palabras, un
 * renglón o la mitad de lo que había ahí; si es menos, se escribió otra cosa y se repite alguna palabra.
 */
function pedazos(de: string[], a: string[], en = 0, vueltas = 5): Cambio[] {
  const corto = Math.min(de.length, a.length);
  let i = 0;
  while (i < corto && de[i] === a[i]) i++;
  let j = 0;
  while (j < corto - i && de[de.length - 1 - j] === a[a.length - 1 - j]) j++;
  const [x, y] = [de.slice(i, de.length - j), a.slice(i, a.length - j)];
  if (!x.length && !y.length) return [];
  const vale = [0];
  for (const p of x) vale.push(vale[vale.length - 1] + (esRenglon(p) ? SEGUIDAS : esBlanco(p) ? 0 : 1));
  // lo más largo que siguió igual ahí en medio (en textos enormes, ni se busca)
  const igual = { vale: 0, largo: 0, x: 0, y: 0 };
  let fila: number[] = [];
  for (let k = 0; k < x.length && vueltas && x.length * y.length < 1e6; k++) {
    const largos = y.map((p, m) => (p === x[k] ? (fila[m - 1] ?? 0) + 1 : 0));
    largos.forEach((largo, m) => {
      const v = vale[k + 1] - vale[k + 1 - largo];
      if (v > igual.vale || (v === igual.vale && v && largo > igual.largo)) Object.assign(igual, { vale: v, largo, x: k + 1 - largo, y: m + 1 - largo });
    });
    fila = largos;
  }
  if (!igual.vale || (igual.vale < SEGUIDAS && igual.vale * 2 < vale[x.length])) return [{ desde: en + i, hasta: en + i + x.length, pone: y }];
  const [luegoX, luegoY] = [igual.x + igual.largo, igual.y + igual.largo];
  return [...pedazos(x.slice(0, igual.x), y.slice(0, igual.y), en + i, vueltas - 1), ...pedazos(x.slice(luegoX), y.slice(luegoY), en + i + luegoX, vueltas - 1)];
}
function cambios(de: string[], a: string[]): Cambio[] {
  const cs = pedazos(de, a);
  // quitar «renglón y párrafo» o «párrafo y renglón» deja lo mismo: siempre lo segundo, para que lo de los dos calce
  cs.forEach((c, i) => {
    const tope = cs[i + 1] ? cs[i + 1].desde - 1 : de.length;
    const primera = () => (c.desde === c.hasta ? c.pone[0] : c.pone.length ? null : de[c.desde]);
    for (; c.hasta < tope && primera() === de[c.hasta]; c.desde++, c.hasta++) c.pone.push(...c.pone.splice(0, 1));
  });
  return cs;
}

/** ¿Está `b` dentro de `a`, seguido y con las mismas palabras? */
function contiene(a: string[], b: string[]): boolean {
  const busca = b.slice(esBlanco(b[0]) ? 1 : 0, b.length > 1 && esBlanco(b[b.length - 1]) ? -1 : undefined);
  return busca.length ? a.some((_, i) => busca.every((p, k) => a[i + k] === p)) : !b.length;
}

const susParrafos = (t: string) => t.split(/\s*\n\s*/).sort().join("\n");

/** Lo de uno y después lo del otro, sin repetir lo que ya esté; si quedan pegados, con un renglón en medio. */
function unoYOtro(uno: string[], otro: string[], aparte: boolean): string[] {
  if (contiene(otro, uno)) return otro;
  if (contiene(uno, otro)) return uno;
  const [u, o] = [uno.join(""), otro.join("")];
  const [final, comienzo] = [u.slice(u.trimEnd().length), o.slice(0, o.length - o.trimStart().length)];
  const entre = aparte ? "" : final.length > comienzo.length ? final : comienzo;
  return palabras(u.trimEnd() + (entre || "\n\n") + o.trimStart());
}

/** Ese pedazo de `b`, ya con los cambios. */
function con(b: string[], cambios: Cambio[], { desde, hasta }: Rango = { desde: 0, hasta: b.length }): string[] {
  const queda: string[] = [];
  for (const c of cambios) {
    queda.push(...b.slice(desde, c.desde), ...c.pone);
    desde = c.hasta;
  }
  return [...queda, ...b.slice(desde, hasta)];
}

const unir = (a: Rango, b: Rango): Rango => ({ desde: Math.min(a.desde, b.desde), hasta: Math.max(a.hasta, b.hasta) });
const dentroDe = (c: Rango, d: Rango) => c.desde >= d.desde && c.hasta <= d.hasta;
/** En el mismo lugar, un párrafo nuevo va antes de lo que se puso al comienzo del que sigue, y después de lo que se agregó al de atrás. */
const alFinal = ({ pone }: Cambio) => (esRenglon(pone[0]) ? 1 : esRenglon(pone[pone.length - 1]) ? -1 : 0);
const enOrden = (cs: Cambio[]) => cs.sort((x, y) => x.desde - y.desde || x.hasta - y.hasta || alFinal(x) - alFinal(y));

/**
 * Los dos partieron de `base`: uno dejó `habia` y el otro, `texto`. Quedan los cambios de los dos. Si cambiaron lo mismo, o uno quitó
 * entero el párrafo que el otro siguió (lo agregado, suelto, no se entendería), ese párrafo queda de las dos maneras: es mejor que
 * sobre a que se pierda.
 */
export function juntar(base: string, habia: string, texto: string): string {
  if (texto === base || texto === habia) return habia;
  // (los mismos párrafos en otro orden es que llegaron así, de varias páginas: no es un cambio)
  if (habia === base || susParrafos(habia) === susParrafos(base)) return texto;
  const b = palabras(base);
  const inicio = (i: number) => {
    while (i > 0 && !esRenglon(b[i - 1])) i--;
    return i;
  };
  const final = (i: number) => {
    while (i < b.length && !esRenglon(b[i])) i++;
    return i;
  };
  const uno = cambios(b, palabras(habia));
  const otro = cambios(b, palabras(texto));
  // (los dos corrigieron igual la misma palabra: una vez)
  const nuevos = otro.filter((o) => !uno.some((u) => u.desde === o.desde && u.hasta === o.hasta && u.pone.join("") === o.pone.join("")));

  // (una palabra que se sigue escribiendo crece: no reemplaza a la de antes)
  const quita = (c: Cambio) => !c.pone.join("").startsWith(b.slice(c.desde, c.hasta).join(""));
  const chocan = (x: Cambio, y: Cambio) => {
    if (!x.pone.length && !y.pone.length) return false; // (los dos solo quitaron)
    if (x.hasta !== y.desde) return x.hasta > y.desde;
    const [quitoX, quitoY] = [x, y].map((c) => b.slice(c.desde, c.hasta));
    const otroParrafo = [quitoX[quitoX.length - 1], x.pone[x.pone.length - 1], quitoY[0], y.pone[0]].some(esRenglon);
    return !otroParrafo && x.desde <= inicio(y.desde) && y.hasta >= final(y.desde) && (quita(x) || quita(y));
  };
  /** Los párrafos que toca, enteros (con el renglón que los separa, si también lo cambió). */
  const parrafos = (c: Rango): Rango => {
    const algo = c.hasta > c.desde;
    return { desde: algo && esRenglon(b[c.desde]) ? c.desde : inicio(c.desde), hasta: algo && esRenglon(b[c.hasta - 1]) ? c.hasta : final(c.hasta) };
  };
  let dobles: Rango[] = [];
  for (const u of uno)
    for (const o of nuevos) {
      if (!(u.hasta <= o.desde ? chocan(u, o) : chocan(o, u))) continue;
      let d = unir(parrafos(u), parrafos(o));
      const cruza = (c: Rango) => c.desde < d.hasta && c.hasta > d.desde && !dentroDe(c, d);
      for (let c; (c = [...uno, ...otro, ...dobles].find(cruza)); ) d = unir(d, parrafos(c));
      dobles = [...dobles.filter((c) => !dentroDe(c, d)), d];
    }

  const suDoble = (c: Rango) => dobles.find((d) => dentroDe(c, d));
  const lado = (cs: Cambio[], d: Rango) => con(b, cs.filter((c) => suDoble(c) === d), d);
  const van: Cambio[] = [];
  for (const c of enOrden([...uno, ...nuevos].filter((c) => !suDoble(c)))) {
    const x = van[van.length - 1];
    if (x && x.hasta >= c.desde) van[van.length - 1] = { ...unir(x, c), pone: unoYOtro(x.pone, c.pone, !base.trim()) };
    else van.push(c);
  }
  const queda = con(b, enOrden([...van, ...dobles.map((d) => ({ ...d, pone: unoYOtro(lado(uno, d), lado(otro, d), true) }))])).join("");
  // (si cada uno quitó un párrafo, puede quedar suelto el renglón que los separaba)
  return [habia, texto].every((t) => t === t.trim()) ? queda.trim() : queda;
}

/** Cómo queda lo guardado con lo que escribió una página. Si ya le había llegado, igual. */
export function sumar(hay: Guardada, { pagina, n, texto, base, antes }: Parte): Guardada {
  if (yaLlego(hay, pagina, n)) return hay;
  // partió de lo último suyo que sí llegó
  const llego = [...antes].reverse().find((v) => yaLlego(hay, pagina, v.n));
  const { [pagina]: _, ...otras } = hay.marcas;
  const marcas = Object.fromEntries([...Object.entries(otras), [pagina, n]].slice(-PAGINAS));
  return { texto: cortar(juntar(llego ? llego.texto : base, hay.texto, texto)), marcas, vez: hay.vez + 1 };
}
/** Cómo queda cuando llega lo que manda una página. (Si ya había llegado algo suyo, también lo que ella siguió.) */
export const aplicar = (hay: Guardada, q: Escrito): Guardada => [...(yaLlego(hay, q.pagina) ? [] : q.primero), q].reduce(sumar, hay);

type Limpio = (t: string) => string;
const esPagina = (v: unknown): v is string => typeof v === "string" && /^p[a-z0-9]{3,15}$/.test(v);
const version = (v: any, limpio: Limpio): Version | null =>
  Number.isInteger(v?.n) && v.n > 0 && v.n < 1e9 && typeof v.texto === "string" ? { n: v.n, texto: limpio(cortar(v.texto)) } : null;
function parte(v: any, limpio: Limpio): Parte | null {
  const va = version(v, limpio);
  if (!va || !esPagina(v.pagina) || typeof v.base !== "string" || !Array.isArray(v.antes)) return null;
  return { pagina: v.pagina, ...va, base: limpio(cortar(v.base)), antes: v.antes.slice(-PAGINAS).flatMap((x: unknown) => version(x, limpio) ?? []) };
}
/** Lo que mandó una página o quedó en el aparato, revisado. `null` si no viene así. */
export function leerEscrito(v: any, limpio: Limpio = (t) => t): Escrito | null {
  const suya = parte(v, limpio);
  return suya && Array.isArray(v.primero) ? { ...suya, primero: v.primero.slice(-PAGINAS).flatMap((x: unknown) => parte(x, limpio) ?? []) } : null;
}

/** Lo que va en la base junto al texto: cuántas veces se guardó y las marcas. «57 pk3f9x:17 pab12c:3» */
export const sello = ({ vez, marcas }: Guardada): string => [vez, ...Object.entries(marcas).map(([p, n]) => `${p}:${n}`)].join(" ");
export function leerGuardada(texto: string | null | undefined, sello: string | null | undefined): Guardada {
  const [vez, ...suyas] = (sello ?? "").split(" ");
  const marcas: Guardada["marcas"] = {};
  for (const x of suyas) {
    const [p, n] = x.split(":");
    if (esPagina(p) && Number(n) > 0) marcas[p] = Number(n);
  }
  return { texto: texto ?? "", marcas, vez: Number(vez) || 0 };
}
