/**
 * Las figuras que caminan por los tableros («Jubileo» y «Escaleras de Jacob»): cada quien lleva la suya y va con su nombre
 * (pedido de Luis, 31-dic-2026: «juego con Jacob, pero el personaje es una mujer»). Quien juega elige la que quiera; los
 * compañeros de la computadora y quien cuenta la historia llevan la que se parece a su retrato. Aquí solo se decide cuál:
 * los modelos están en `client/src/games/templo/three/gente.ts` y los retratos, en `/arte-juegos/v1/figuras/<id>.webp`.
 */
export type ModeloFigura =
  | "aprendiz" | "hombre1" | "hombre2" | "hombre3" | "levita" | "oficial" | "noble" | "anciano" | "profeta" | "nino" | "rey" | "principal" | "azarias" | "tunica"
  | "moza" | "mujer1" | "mujer2" | "anciana" | "nina";
/** Un modelo, con el color de lo que lleva en la cabeza, de la piel o del pelo (si no es el de su pintura). */
export type Figura = { de: ModeloFigura; tocado?: string; piel?: string; pelo?: string };
type Quien = "h" | "m";

/** Las que cada quien puede elegir. El nombre es para quien no las ve. */
export const FIGURAS: Record<string, Figura & { es: Quien; nombre: string }> = {
  joven: { es: "h", de: "aprendiz", nombre: "Muchacho" },
  barba: { es: "h", de: "hombre2", nombre: "Hombre con barba" },
  turbante: { es: "h", de: "hombre1", nombre: "Hombre con turbante" },
  mercader: { es: "h", de: "hombre3", nombre: "Mercader" },
  noble: { es: "h", de: "noble", nombre: "Viajero de Etiopía" },
  anciano: { es: "h", de: "anciano", nombre: "Anciano" },
  profeta: { es: "h", de: "profeta", nombre: "Hombre de pelo largo" },
  nino: { es: "h", de: "nino", nombre: "Niño" },
  trenza: { es: "m", de: "moza", nombre: "Muchacha con trenza" },
  velo: { es: "m", de: "mujer1", nombre: "Mujer con velo celeste" },
  verde: { es: "m", de: "mujer1", tocado: "#2f9c95", nombre: "Mujer con velo verde" },
  vino: { es: "m", de: "mujer2", tocado: "#9a2f4f", nombre: "Mujer con velo rojo" },
  azafran: { es: "m", de: "mujer2", tocado: "#e9a53a", piel: "#8a5a3c", nombre: "Mujer con velo amarillo" },
  lila: { es: "m", de: "mujer1", tocado: "#8d6bc0", piel: "#b98058", nombre: "Mujer con velo morado" },
  anciana: { es: "m", de: "anciana", nombre: "Anciana" },
  nina: { es: "m", de: "nina", nombre: "Niña" },
};
export const IDS_FIGURA = Object.keys(FIGURAS);
export const esFigura = (x: unknown): x is string => typeof x === "string" && Object.hasOwn(FIGURAS, x);
/** Los juegos de mesa en los que cada quien es una persona que camina. */
export const CON_FIGURA = new Set(["jubileo", "escaleras"]);

/** Los compañeros de la computadora (`NOMBRES_BOT`, shared/mesa.ts), parecidos a su retrato. */
const DE_BOT: Record<string, Figura> = {
  "Rubén": { de: "hombre1", tocado: "#7d5430" }, "Débora": { de: "mujer2", tocado: "#2d3f77" }, Caleb: { de: "anciano", tocado: "#b23a30" }, Rut: { de: "mujer1", tocado: "#cdb592" },
  "Josué": { de: "hombre2" }, Ana: { de: "anciana", tocado: "#a88cc4" }, Samuel: { de: "nino" }, Miriam: { de: "mujer1", tocado: "#2f9c95" },
  "Gedeón": { de: "levita" }, Ester: { de: "mujer1", tocado: "#6a3b94" }, "Natán": { de: "profeta" }, Lidia: { de: "mujer2", tocado: "#8a2746" },
};
const juntos = (f: Figura, ids: string) => ids.split(",").map((x) => [x, f] as const);
/** Quien cuenta un capítulo (`NARRADORES`, shared/mesa/caminos.ts) y se sienta a jugar. */
const DE_NARRADOR: Record<string, Figura> = Object.fromEntries([
  ...juntos({ de: "azarias" }, "aaron"), ...juntos({ de: "principal" }, "eleazar,esdras"), ...juntos({ de: "rey" }, "asuero,david,ezequias,salomon,saul"),
  ...juntos({ de: "anciano" }, "abraham,isaac,isai,israel,noe,caleb"), ...juntos({ de: "profeta" }, "elias,hageo,isaias,jeremias,moises,natan,samuel,zacarias-profeta"),
  ...juntos({ de: "levita" }, "baruc,etan,heman,gedeon,eliseo"), ...juntos({ de: "oficial" }, "carcelero,copero,daniel,jonatan,lucas,nehemias"),
  ...juntos({ de: "noble" }, "hiram,mago"), ...juntos({ de: "hombre3" }, "booz,mardoqueo"), ...juntos({ de: "tunica" }, "jose"),
  ...juntos({ de: "hombre1" }, "bernabe,felipe,juda,lazaro,pablo,ruben,timoteo"), ...juntos({ de: "hombre2" }, "bezaleel,esau,jacob,jonas,josue,marinero,pastor,pedro"),
  ...juntos({ de: "moza" }, "acsa,noa,rahab,raquel"), ...juntos({ de: "mujer1" }, "ana,maria-betania"), ...juntos({ de: "mujer1", tocado: "#cdb592" }, "rut"),
  ...juntos({ de: "mujer1", tocado: "#6a3b94" }, "ester,saba"), ...juntos({ de: "mujer1", tocado: "#2f9c95" }, "miriam"), ...juntos({ de: "mujer2" }, "marta,priscila"),
  ...juntos({ de: "mujer2", tocado: "#2d3f77" }, "debora"), ...juntos({ de: "mujer2", tocado: "#8a2746" }, "lidia"), ...juntos({ de: "anciana" }, "elisabet,noemi,sara"),
]);
export const figuraDeBot = (nombre: string): Figura | null => DE_BOT[nombre] ?? null;
export const figuraDeNarrador = (id: string): Figura | null => DE_NARRADOR[id] ?? null;

// ---------------------------------------------------------------- quien todavía no ha elegido
const ELLAS = new Set(
  ("abigail amy angeles anabel arlet ashley beatriz belen betsabe betty carmen consuelo cristal daisy damaris deysi dolores edith elisabet elizabeth emily ester esther evelin evelyn flor guadalupe heidi ines irene iris isabel ivonne janet jazmin "
    + "jennifer joselyn karen katherine kimberly leslie lisbeth lizbeth loyda lourdes luz magdiel maribel marisol marlen mary mercedes merari michelle milagros miriam nancy nayeli nicole noemi pilar raquel rocio rosario rut ruth sarai sharon sol "
    + "soledad stephanie susan trinidad yamilet yamileth yasmin yesenia zoe hna hermana pastora sra dona dra abuela tia mama").split(" "),
);
const ELLOS = new Set("luca lucca bautista juda josua jona ezra borja elisha papa hno hermano pastor sr don dr abuelo tio".split(" "));
/** La primera palabra del nombre (sin tildes) suele bastar para no darle de ficha un hombre a Marta; y siempre puede elegir otra. */
export function esDeElla(nombre: string): boolean {
  const p = nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[a-zñ]+/g)?.[0] ?? "";
  return ELLAS.has(p) || (p.length > 2 && p.endsWith("a") && !ELLOS.has(p));
}

const suelta = (q: Quien) => IDS_FIGURA.filter((id) => FIGURAS[id].es === q && FIGURAS[id].de !== "nino" && FIGURAS[id].de !== "nina");
/** La de cada persona de la mesa: la que eligió o, si no ha elegido, una que vaya con su nombre y que nadie tenga. */
export function figurasDePersonas(gente: { nombre: string; figura?: string | null }[]): string[] {
  const r = gente.map((g) => (esFigura(g.figura) ? g.figura : ""));
  gente.forEach((g, a) => {
    if (r[a]) return;
    const l = suelta(esDeElla(g.nombre) ? "m" : "h");
    r[a] = l.find((id) => !r.includes(id)) ?? l[a % l.length];
  });
  return r;
}

export type Sentado = { nombre: string; bot?: boolean; /** La que eligió. */ figura?: string | null; /** Quien cuenta la historia. */ narra?: string | null };
const igual = (a: Figura, b: Figura) => a.de === b.de && a.tocado === b.tocado;
/** La figura de cada asiento: lo que cada quien eligió, lo que va con su nombre y, si se puede, ninguna repetida. */
export function figurasDeMesa(gente: Sentado[]): Figura[] {
  const r: (Figura | null)[] = gente.map((g) => (esFigura(g.figura) ? FIGURAS[g.figura] : null));
  const libre = (q: Quien, a: number) => {
    const l = suelta(q).map((id) => FIGURAS[id]);
    return l.find((f) => !r.some((x) => x && igual(x, f))) ?? l[a % l.length];
  };
  gente.forEach((g, a) => {
    if (r[a]) return;
    const suya = g.narra ? figuraDeNarrador(g.narra) : g.bot ? figuraDeBot(g.nombre.replace(/\s*🤖\s*$/u, "")) : null;
    r[a] = suya && !r.some((x) => x && igual(x, suya)) ? suya : suya ? libre(["moza", "mujer1", "mujer2", "anciana", "nina"].includes(suya.de) ? "m" : "h", a) : null;
  });
  gente.forEach((g, a) => (r[a] ??= libre(esDeElla(g.nombre) ? "m" : "h", a)));
  return r.map((f) => ({ de: f!.de, ...(f!.tocado ? { tocado: f!.tocado } : {}), ...(f!.piel ? { piel: f!.piel } : {}), ...(f!.pelo ? { pelo: f!.pelo } : {}) }));
}
