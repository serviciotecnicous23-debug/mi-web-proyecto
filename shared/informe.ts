/**
 * Los reportes (26-dic-2026, pedido de Luis: «mejorar los datos, las cosas que muestran información»): lo que pasó en el
 * ministerio en un mes, en un año o entre dos fechas, comparado con el periodo de antes. Aquí van las fechas, las
 * medidas de cada parte y las frases; las cuentas las hace server/informe.ts y se ven en
 * client/src/components/admin/informe/.
 *
 * Los días son los de la sede (Texas), en AAAA-MM-DD.
 */
import { MEDIDAS, masDias, primeroDelMes, ultimoDelMes, type MedidaId, type Tramo } from "./admin-resumen";
import { tiempoDe } from "./ratos";

// ---------------------------------------------------------------- las fechas

export type Fechas = { desde: string; hasta: string };
export const PLAZOS = [
  { id: "mes", texto: "Este mes" },
  { id: "mes-pasado", texto: "Mes pasado" },
  { id: "trimestre", texto: "3 meses" },
  { id: "ano", texto: "Este año" },
  { id: "ano-pasado", texto: "Año pasado" },
  { id: "fechas", texto: "Elegir fechas" },
] as const;
export type Plazo = (typeof PLAZOS)[number]["id"];

export function fechasDe(plazo: Exclude<Plazo, "fechas">, hoy: string): Fechas {
  const ano = Number(hoy.slice(0, 4));
  switch (plazo) {
    case "mes": return { desde: primeroDelMes(hoy), hasta: hoy };
    case "mes-pasado": return { desde: primeroDelMes(hoy, 1), hasta: ultimoDelMes(primeroDelMes(hoy, 1)) };
    case "trimestre": return { desde: primeroDelMes(hoy, 2), hasta: hoy };
    case "ano": return { desde: `${ano}-01-01`, hasta: hoy };
    case "ano-pasado": return { desde: `${ano - 1}-01-01`, hasta: `${ano - 1}-12-31` };
  }
}

const esDia = (x: unknown): x is string => {
  if (typeof x !== "string" || !/^20\d\d-\d\d-\d\d$/.test(x)) return false;
  const d = new Date(`${x}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === x;
};
/** Cuántos días van, contando los dos. */
export const cuantosDias = (f: Fechas) => Math.round((Date.parse(`${f.hasta}T12:00:00Z`) - Date.parse(`${f.desde}T12:00:00Z`)) / 86_400_000) + 1;
/** Hasta tres años de una vez. */
export const MAX_DIAS = 1096;

/** Dos fechas escritas a mano: en orden, sin pasar de hoy y sin más de tres años. `null` si alguna no es un día. */
export function leerFechas(desde: unknown, hasta: unknown, hoy: string): Fechas | null {
  if (!esDia(desde) || !esDia(hasta)) return null;
  const [a, b] = desde <= hasta ? [desde, hasta] : [hasta, desde];
  if (a > hoy) return null;
  const fin = b > hoy ? hoy : b;
  return { desde: cuantosDias({ desde: a, hasta: fin }) > MAX_DIAS ? masDias(fin, 1 - MAX_DIAS) : a, hasta: fin };
}

const enMeses = (dia: string) => Number(dia.slice(0, 4)) * 12 + Number(dia.slice(5, 7));
/**
 * Con qué se compara. Lo que empieza un día 1 va por meses del calendario: del 1 al 25 de diciembre, con del 1 al 25 de
 * noviembre; lo que va de año, con lo mismo del año pasado. Otras fechas, con los mismos días justo antes.
 */
export function fechasDeAntes(f: Fechas): Fechas {
  if (!f.desde.endsWith("-01")) {
    const n = cuantosDias(f);
    return { desde: masDias(f.desde, -n), hasta: masDias(f.desde, -1) };
  }
  const meses = enMeses(f.hasta) - enMeses(f.desde) + 1;
  const atras = f.desde.slice(5, 7) === "01" && meses > 1 ? Math.ceil(meses / 12) * 12 : meses;
  const suMes = primeroDelMes(f.hasta, atras);
  const suFin = ultimoDelMes(suMes);
  const mismoDia = `${suMes.slice(0, 8)}${f.hasta.slice(8)}`;
  return { desde: primeroDelMes(f.desde, atras), hasta: f.hasta === ultimoDelMes(f.hasta) || mismoDia > suFin ? suFin : mismoDia };
}

export type Grano = "dia" | "semana" | "mes";
/** Hasta un mes, por días; hasta cuatro, por semanas; más, por meses. */
export const granoDe = (f: Fechas): Grano => (cuantosDias(f) <= 31 ? "dia" : cuantosDias(f) <= 123 ? "semana" : "mes");
export const NOMBRE_GRANO: Record<Grano, string> = { dia: "día", semana: "semana", mes: "mes" };

export function tramosDeFechas(f: Fechas, grano: Grano): Tramo[] {
  const lista: Tramo[] = [];
  for (let inicio = f.desde; inicio <= f.hasta; ) {
    const fin = grano === "dia" ? inicio : grano === "semana" ? masDias(inicio, 6) : ultimoDelMes(inicio);
    lista.push({ inicio, fin: fin > f.hasta ? f.hasta : fin });
    inicio = masDias(fin, 1);
  }
  return lista;
}

const escrita = (dia: string, o: Intl.DateTimeFormatOptions) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { ...o, timeZone: "UTC" });
/** «noviembre de 2026», «2025», «del 1 al 25 de diciembre de 2026», «del 1 de octubre al 25 de diciembre de 2026». */
export function nombreDeFechas({ desde, hasta }: Fechas): string {
  const largo = { day: "numeric", month: "long", year: "numeric" } as const;
  if (desde === hasta) return escrita(desde, largo);
  const mismoMes = desde.slice(0, 7) === hasta.slice(0, 7);
  if (desde.endsWith("-01") && hasta === ultimoDelMes(hasta)) {
    if (mismoMes) return escrita(desde, { month: "long", year: "numeric" });
    if (desde.slice(5) === "01-01" && hasta === `${desde.slice(0, 4)}-12-31`) return desde.slice(0, 4);
  }
  if (mismoMes) return `del ${Number(desde.slice(8))} al ${escrita(hasta, largo)}`;
  return `del ${escrita(desde, desde.slice(0, 4) === hasta.slice(0, 4) ? { day: "numeric", month: "long" } : largo)} al ${escrita(hasta, largo)}`;
}

/** Las fechas dentro de una frase: «que en noviembre de 2026», «que en las fechas de antes». */
export const enFrase = (f: Fechas) => (nombreDeFechas(f).startsWith("del ") ? "las fechas de antes" : nombreDeFechas(f));
/** «Se compara con octubre de 2026», «con las fechas del 1 al 25 de noviembre de 2026». */
export const conCuales = (f: Fechas) => `${nombreDeFechas(f).startsWith("del ") ? "las fechas " : ""}${nombreDeFechas(f)}`;

// ---------------------------------------------------------------- lo que se mide

export type DefMedida = { id: string; texto: string; uno: string; varios: string; que: string; dinero?: true; /** La cifra son segundos: «1 h 12 min». */ tiempo?: true; /** Que suba no es bueno ni malo: la comparación va sin color. */ neutra?: true };
const delInicio = (id: MedidaId): DefMedida => MEDIDAS.find((m) => m.id === id)!;

export const SECCIONES = [
  { id: "personas", texto: "Personas", medidas: [delInicio("cuentas"), delInicio("participaron"), delInicio("visitas")] },
  { id: "academia", texto: "Academia", medidas: [
    delInicio("inscritos"), delInicio("lecciones"), delInicio("aprobadas"),
    { id: "certificados", texto: "Certificados", uno: "certificado entregado", varios: "certificados entregados", que: "Los de nivel y de especialidad que entregó la academia." },
  ] },
  { id: "cursos", texto: "Cursos", medidas: [
    { id: "pidieron", texto: "Solicitudes", uno: "solicitud para un curso", varios: "solicitudes para los cursos", que: "Las veces que alguien pidió entrar a un curso en vivo." },
    { id: "terminaron", texto: "Terminaron", uno: "curso terminado", varios: "cursos terminados", que: "Alumnos que completaron un curso en vivo, con su certificado." },
    { id: "asistencias", texto: "Asistencias", uno: "asistencia a clase", varios: "asistencias a clase", que: "Las veces que alguien estuvo presente en una clase." },
  ] },
  { id: "comunidad", texto: "Comunidad", medidas: [
    delInicio("comunidad"), delInicio("oracion"),
    { id: "respondidas", texto: "Respondidas", uno: "petición respondida", varios: "peticiones respondidas", que: "Peticiones en las que contaron la respuesta de Dios." },
    { id: "capitulos", texto: "Biblia", uno: "capítulo leído", varios: "capítulos leídos", que: "Capítulos de la Biblia que se leyeron en la web." },
    { id: "iran", texto: "Van a eventos", uno: "persona anotada en un evento", varios: "personas anotadas en eventos", que: "Las veces que alguien dijo que iría a un evento." },
  ] },
  { id: "en-vivo", texto: "En vivo", medidas: [
    { id: "salas", texto: "Reuniones", uno: "reunión en vivo", varios: "reuniones en vivo", que: "Salas que se abrieron: oración, clases, eventos y cultos." },
    { id: "conectados", texto: "Conexiones", uno: "persona conectada", varios: "personas conectadas", que: "Quien entró a varias reuniones cuenta una vez en cada una." },
    { id: "minutos", texto: "Minutos", uno: "minuto en vivo", varios: "minutos en vivo", que: "Lo que duraron las reuniones que ya terminaron." },
  ] },
  { id: "ofrendas", texto: "Finanzas", medidas: [
    { id: "dinero", texto: "Entró", uno: "", varios: "", que: "Diezmos, ofrendas y donaciones confirmadas, en dólares.", dinero: true },
    { id: "gastado", texto: "Salió", uno: "", varios: "", que: "Los gastos anotados en Finanzas, en dólares.", dinero: true, neutra: true },
    { id: "cuantas", texto: "Registros", uno: "ofrenda registrada", varios: "ofrendas registradas", que: "Cuántas se registraron, también en dólares." },
  ] },
] as const satisfies readonly { id: string; texto: string; medidas: readonly DefMedida[] }[];
export type SeccionId = (typeof SECCIONES)[number]["id"];
export const todasLasMedidas = (): DefMedida[] => SECCIONES.flatMap((s) => s.medidas as readonly DefMedida[]);

const DOLARES = (n: number) => n.toLocaleString("es-US", { style: "currency", currency: "USD", minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
/** La cifra sola: «1.250», «$320.50», «1 h 12 min». */
export const cifraDe = (d: Pick<DefMedida, "dinero" | "tiempo">, n: number) => (d.dinero ? DOLARES(n) : d.tiempo ? tiempoDe(n) : n.toLocaleString("es"));
/** La cifra con su palabra: «3 lecciones completas». */
export const cuantosDe = (d: DefMedida, n: number) => (d.dinero || d.tiempo ? cifraDe(d, n) : `${n.toLocaleString("es")} ${n === 1 ? d.uno : d.varios}`);

export type Serie = { total: number; /** `null`: entonces todavía no se contaba. */ antes: number | null; valores: number[]; valoresAntes: number[] };
export type FilaInforme = { nombre: string; n: number; nota?: string; enlace?: string };
export type ListaInforme = { id: string; titulo: string; /** Qué se cuenta en cada fila. */ que: string; dinero?: true; tiempo?: true; filas: FilaInforme[] };
export type SalaInforme = { id: number; titulo: string; tipo: string; quien: string; fecha: string; minutos: number | null; personas: number; abierta: boolean };
export type Informe = Fechas & {
  hoy: string;
  antes: Fechas;
  grano: Grano;
  tramos: Tramo[];
  series: Record<string, Serie>;
  listas: Record<SeccionId, ListaInforme[]>;
  /** De los que participaron en el periodo de antes, cuántos volvieron en este. */
  volvieron: { de: number; n: number };
  salas: SalaInforme[];
  /** Lo que hay hoy en total, sin mirar las fechas. */
  totales: { nombre: string; n: number }[];
  /** Lo que entró en otra moneda (no se suma a los dólares) y lo anunciado sin confirmar. */
  otrasMonedas: { moneda: string; total: number }[];
  sinConfirmar: number;
  visitasDesde: string | null;
};

// ---------------------------------------------------------------- en palabras

const num = (n: number) => n.toLocaleString("es");
/** Lo que pasó, en frases cortas para leer o mandar por WhatsApp. El dinero no sale aquí. */
export function enPalabras(i: Pick<Informe, "series" | "volvieron">): string[] {
  const t = (id: string) => i.series[id]?.total ?? 0;
  const frente = (id: string) => {
    const antes = i.series[id]?.antes;
    if (!antes) return "";
    const d = t(id) - antes;
    return d === 0 ? ", igual que antes" : `, ${num(Math.abs(d))} ${d > 0 ? "más" : "menos"} que antes`;
  };
  const y = (partes: (string | false)[]) => {
    const p = partes.filter((x): x is string => !!x);
    return p.length < 2 ? p[0] ?? "" : `${p.slice(0, -1).join(", ")} y ${p[p.length - 1]}`;
  };
  const frases: string[] = [];
  const c = t("cuentas"), p = t("participaron"), l = t("lecciones"), a = t("aprobadas"), ins = t("inscritos"), s = t("pidieron"), f = t("terminaron");
  if (c) frases.push(`${c === 1 ? "Llegó 1 persona nueva" : `Llegaron ${num(c)} personas nuevas`}${frente("cuentas")}.`);
  if (p) frases.push(`${p === 1 ? "Participó 1 persona" : `Participaron ${num(p)} personas`}${frente("participaron")}.`);
  if (i.volvieron.de >= 5) frases.push(`De las ${num(i.volvieron.de)} que participaron antes, ${i.volvieron.n === i.volvieron.de ? "volvieron todas" : i.volvieron.n === 0 ? "no volvió ninguna" : i.volvieron.n === 1 ? "volvió 1" : `volvieron ${num(i.volvieron.n)}`}.`);
  if (ins || l || a) frases.push(`En la academia ${y([ins > 0 && (ins === 1 ? "se inscribió 1 persona" : `se inscribieron ${num(ins)} personas`), l > 0 && (l === 1 ? "se completó 1 lección" : `se completaron ${num(l)} lecciones`), a > 0 && (a === 1 ? "se aprobó 1 materia" : `se aprobaron ${num(a)} materias`)])}.`);
  if (s || f) frases.push(`En los cursos en vivo hubo ${y([s > 0 && (s === 1 ? "1 solicitud" : `${num(s)} solicitudes`), f > 0 && (f === 1 ? "1 alumno que terminó" : `${num(f)} alumnos que terminaron`)])}.`);
  if (t("oracion")) frases.push(`El muro de oración tuvo ${cuantosDe(delInicio("oracion"), t("oracion"))}${t("respondidas") ? `, con ${t("respondidas") === 1 ? "1 respondida" : `${num(t("respondidas"))} respondidas`}` : ""}.`);
  if (t("salas")) frases.push(`${t("salas") === 1 ? "Se hizo 1 reunión en vivo" : `Se hicieron ${num(t("salas"))} reuniones en vivo`}${t("conectados") ? `, con ${t("conectados") === 1 ? "1 conexión" : `${num(t("conectados"))} conexiones`}` : ""}.`);
  return frases.length ? frases : ["No hubo movimiento en estas fechas."];
}

/** El reporte para mandarlo por WhatsApp. */
export const textoParaCompartir = (i: Informe) => [`*Ministerio Avivando el Fuego*`, `Lo que pasó ${nombreDeFechas(i).startsWith("del ") ? nombreDeFechas(i) : `en ${nombreDeFechas(i)}`}:`, "", ...enPalabras(i).map((x) => `• ${x}`)].join("\n");
