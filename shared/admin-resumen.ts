/**
 * El inicio del panel de administración (25-dic-2026, pedido de Luis: «lo veo ahora como más vacío… más cosas y más
 * herramientas»): los periodos, las medidas y cómo se compara cada una con el periodo de antes. Aquí van las reglas y
 * los tipos, sin base de datos ni pantalla; las cuentas las hace server/admin-resumen.ts y las muestra
 * client/src/components/admin/inicio/.
 *
 * Los días son los de la sede (Texas), en AAAA-MM-DD.
 */

// ---------------------------------------------------------------- los días

const aFecha = (dia: string) => new Date(`${dia}T12:00:00Z`);
const aDia = (d: Date) => d.toISOString().slice(0, 10);
export const masDias = (dia: string, n: number) => aDia(new Date(aFecha(dia).getTime() + n * 86_400_000));
export const primeroDelMes = (dia: string, mesesAntes = 0) => {
  const d = aFecha(dia);
  return aDia(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - mesesAntes, 1, 12)));
};
export const ultimoDelMes = (dia: string) => {
  const d = aFecha(dia);
  return aDia(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0, 12)));
};
/** El mismo día del año pasado (el 29 de febrero pasa al 28). */
const unAnoAntes = (dia: string) => {
  const [a, m, d] = dia.split("-").map(Number);
  const tope = new Date(Date.UTC(a - 1, m, 0, 12)).getUTCDate();
  return `${a - 1}-${String(m).padStart(2, "0")}-${String(Math.min(d, tope)).padStart(2, "0")}`;
};

// ---------------------------------------------------------------- los periodos

export const PERIODOS = [
  { id: 7, corto: "7 días", frase: "los últimos 7 días", antes: "los 7 días de antes", tramo: "día" },
  { id: 30, corto: "30 días", frase: "los últimos 30 días", antes: "los 30 días de antes", tramo: "día" },
  { id: 90, corto: "3 meses", frase: "los últimos 3 meses", antes: "los 3 meses de antes", tramo: "semana" },
  { id: 365, corto: "1 año", frase: "los últimos 12 meses", antes: "los mismos meses del año pasado", tramo: "mes" },
] as const;
export type Periodo = (typeof PERIODOS)[number]["id"];
export const periodoDe = (v: unknown): Periodo => PERIODOS.find((p) => p.id === Number(v))?.id ?? 30;
export const datosDelPeriodo = (p: Periodo) => PERIODOS.find((x) => x.id === p)!;

/** Un pedazo del gráfico: del día `inicio` al día `fin`, los dos incluidos. */
export type Tramo = { inicio: string; fin: string };

/** Los tramos del periodo (de más viejo a más nuevo) y, con los mismos tamaños, los del periodo de antes. */
export function tramosDe(periodo: Periodo, hoy: string): { ahora: Tramo[]; antes: Tramo[] } {
  if (periodo === 365) {
    const ahora = Array.from({ length: 12 }, (_, i) => {
      const inicio = primeroDelMes(hoy, 11 - i);
      const fin = ultimoDelMes(inicio);
      return { inicio, fin: fin > hoy ? hoy : fin };
    });
    // el mes de hoy va por la mitad: se compara con el mismo pedazo del año pasado
    return { ahora, antes: ahora.map((t) => ({ inicio: unAnoAntes(t.inicio), fin: t.fin === hoy ? unAnoAntes(hoy) : ultimoDelMes(unAnoAntes(t.inicio)) })) };
  }
  const [cuantos, largo] = periodo === 90 ? [13, 7] : [periodo as number, 1];
  const total = cuantos * largo;
  const desde = (atras: number) => Array.from({ length: cuantos }, (_, i) => {
    const inicio = masDias(hoy, 1 - total - atras + i * largo);
    return { inicio, fin: masDias(inicio, largo - 1) };
  });
  return { ahora: desde(0), antes: desde(total) };
}

/** En qué tramo cae un día (−1: en ninguno). Los tramos van en orden. */
export function tramoDelDia(tramos: Tramo[], dia: string): number {
  if (!tramos.length || dia < tramos[0].inicio) return -1;
  for (let i = tramos.length - 1; i >= 0; i--) if (dia >= tramos[i].inicio) return dia <= tramos[i].fin ? i : -1;
  return -1;
}

/** Suma las filas (día y cuántas) en su tramo. */
export function sumarEnTramos(filas: Iterable<{ dia: string; n: number }>, tramos: Tramo[]): number[] {
  const valores = tramos.map(() => 0);
  for (const f of filas) {
    const i = tramoDelDia(tramos, f.dia);
    if (i >= 0) valores[i] += f.n;
  }
  return valores;
}

// ---------------------------------------------------------------- lo que se mide

export const MEDIDAS = [
  { id: "cuentas", texto: "Cuentas nuevas", uno: "cuenta nueva", varios: "cuentas nuevas", que: "Personas que se registraron en la web." },
  { id: "participaron", texto: "Participaron", uno: "persona participó", varios: "personas participaron", que: "Personas con cuenta que hicieron algo: estudiar, orar, publicar, comentar, leer, inscribirse o escribir." },
  { id: "visitas", texto: "Visitas", uno: "visita", varios: "visitas", que: "Cada persona cuenta una vez al día, tenga cuenta o no. No se guarda quién es." },
  { id: "inscritos", texto: "Inscritos", uno: "inscripción en la academia", varios: "inscripciones en la academia", que: "Personas que llenaron su ficha de la academia." },
  { id: "lecciones", texto: "Lecciones", uno: "lección completa", varios: "lecciones completas", que: "Lecciones de la academia que alguien terminó." },
  { id: "aprobadas", texto: "Materias aprobadas", uno: "materia aprobada", varios: "materias aprobadas", que: "Materias de la academia aprobadas con su examen." },
  { id: "comunidad", texto: "En la comunidad", uno: "publicación o comentario", varios: "publicaciones y comentarios", que: "Lo que publicaron y comentaron en la comunidad y en el Club de lectura." },
  { id: "oracion", texto: "En oración", uno: "petición u oración", varios: "peticiones y oraciones", que: "Peticiones del muro y las veces que alguien oró por una." },
] as const;
export type MedidaId = (typeof MEDIDAS)[number]["id"];

export type SerieMedida = {
  id: MedidaId;
  /** De todo el periodo. En «Participaron», personas distintas: no es la suma de los tramos. */
  total: number;
  /** Lo mismo en el periodo de antes; `null` si entonces todavía no se contaba. */
  antes: number | null;
  valores: number[];
  valoresAntes: number[];
};

export type ResumenGeneral = {
  periodo: Periodo;
  hoy: string;
  tramos: Tramo[];
  tramosAntes: Tramo[];
  medidas: SerieMedida[];
  /** El primer día en que se contaron las visitas (`null`: todavía ninguna). */
  visitasDesde: string | null;
  /** Las partes de la web, de la más visitada a la menos. */
  partes: { parte: string; personas: number; paginas: number }[];
  /** Cuándo participan: 7 filas (de lunes a domingo) por 24 horas, con la hora de Texas. */
  horas: number[][];
};

export type Cambio = { texto: string; tono: "sube" | "baja" | "igual" | "nuevo"; largo: string };

/**
 * Cómo cambió una cifra frente al periodo de antes. Con cifras pequeñas dice cuántas más o menos (de 1 a 4 no es
 * «300 %»); desde 20, el porcentaje.
 */
export function cambioDe(ahora: number, antes: number | null, frase: string, cifra: (n: number) => string = String): Cambio | null {
  if (antes == null) return null;
  const d = ahora - antes;
  if (d === 0) return { texto: "igual", tono: "igual", largo: `Igual que en ${frase}.` };
  if (antes === 0) return { texto: `+${cifra(ahora)}`, tono: "nuevo", largo: `En ${frase} no hubo.` };
  const pct = Math.round((100 * Math.abs(d)) / antes);
  const signo = d > 0 ? "+" : "−";
  const conPorcentaje = antes >= 20 && pct >= 1;
  return {
    texto: conPorcentaje ? `${signo}${pct} %` : `${signo}${cifra(Math.abs(d))}`,
    tono: d > 0 ? "sube" : "baja",
    largo: `${cifra(Math.abs(d))} ${d > 0 ? "más" : "menos"} que en ${frase} (fueron ${cifra(antes)}).`,
  };
}

/** Una frase con lo que pasó en el periodo, para el saludo. */
export function fraseDelResumen(r: Pick<ResumenGeneral, "periodo" | "medidas">): string {
  const de = (id: MedidaId) => r.medidas.find((m) => m.id === id)?.total ?? 0;
  const partes: string[] = [];
  const c = de("cuentas"), p = de("participaron"), l = de("lecciones"), a = de("aprobadas");
  if (c) partes.push(c === 1 ? "llegó 1 persona nueva" : `llegaron ${c} personas nuevas`);
  if (p) partes.push(p === 1 ? "1 participó" : `${p} participaron`);
  if (l) partes.push(l === 1 ? "se completó 1 lección" : `se completaron ${l} lecciones`);
  if (a) partes.push(a === 1 ? "se aprobó 1 materia" : `se aprobaron ${a} materias`);
  const cuando = `En ${datosDelPeriodo(r.periodo).frase}`;
  if (!partes.length) return `${cuando} no hubo movimiento en la web.`;
  const ultimo = partes.pop()!;
  return `${cuando} ${partes.length ? `${partes.join(", ")} y ` : ""}${ultimo}.`;
}

const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
export const horaEnPalabras = (h: number) => (h === 0 ? "12 a. m." : h < 12 ? `${h} a. m.` : h === 12 ? "12 p. m." : `${h - 12} p. m.`);

/** El rato en que más gente participa: el día y las dos horas seguidas con más movimiento. `null` con muy poco que contar. */
export function mejorMomento(horas: number[][], minimo = 12): { dia: string; de: string; a: string; n: number } | null {
  const total = horas.reduce((s, f) => s + f.reduce((x, y) => x + y, 0), 0);
  if (total < minimo) return null;
  let mejor = { d: 0, h: 0, n: -1 };
  horas.forEach((fila, d) => {
    for (let h = 0; h < 24; h++) {
      const n = fila[h] + (fila[h + 1] ?? 0);
      if (n > mejor.n) mejor = { d, h, n };
    }
  });
  return { dia: DIAS[mejor.d], de: horaEnPalabras(mejor.h), a: horaEnPalabras((mejor.h + 2) % 24), n: mejor.n };
}

// ---------------------------------------------------------------- lo que pasó, lo que viene y cómo está la web

export type TipoHecho = "cuenta" | "academia" | "logro" | "comunidad" | "oracion" | "curso" | "evento" | "mensaje" | "iglesia";
export type Hecho = {
  id: string;
  tipo: TipoHecho;
  /** Quién (sin cuenta, o una petición anónima: `null`). */
  userId: number | null;
  nombre: string;
  foto: string | null;
  texto: string;
  fecha: string;
};
/** Los hechos, por grupos, para mirar solo unos. */
export const GRUPOS_HECHOS: { id: string; texto: string; tipos: TipoHecho[] }[] = [
  { id: "todo", texto: "Todo", tipos: [] },
  { id: "personas", texto: "Cuentas", tipos: ["cuenta"] },
  { id: "academia", texto: "Academia", tipos: ["academia", "logro"] },
  { id: "comunidad", texto: "Comunidad", tipos: ["comunidad", "oracion"] },
  { id: "lo-demas", texto: "Lo demás", tipos: ["curso", "evento", "mensaje", "iglesia"] },
];

export type TipoCita = "evento" | "clase" | "oracion" | "grupo";
export type Cita = { id: string; tipo: TipoCita; titulo: string; fecha: string; lugar: string | null; van: number | null; enlace: string };

export type EstadoWeb = {
  version: string | null;
  /** Desde cuándo está encendida (el último despliegue o reinicio). */
  desde: string;
  base: { ms: number; mb: number | null };
  correo: { activo: boolean; hoy: number; fallidos: number };
  avisos: { activo: boolean; telefonos: number; personas: number };
  archivos: { n: number; mb: number };
};

export type InicioAdmin = {
  hechos: Hecho[];
  agenda: Cita[];
  paises: { nombre: string; n: number }[];
  sinPais: number;
  cuentas: number;
  estado: EstadoWeb;
};
