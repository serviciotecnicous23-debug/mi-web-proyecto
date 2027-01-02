/**
 * Lo que solo sabe la emisora y la Cabina le pasa a los reportes: el historial de lo que sonó (con cuántos oían al empezar y al
 * acabar cada cosa) y las transmisiones en vivo. Con eso se cuenta «La radio» (todo el día) y se arma un reporte básico de las
 * transmisiones de antes de que hubiera diario. Los momentos de la emisora vienen en segundos de época.
 */
import { unRenglon, type Programa, type ProgramaDeLista, type Hecho } from "./cabina-reportes";
import { diaDeLaSede } from "./visitas";

export type Fila = { cuando: number; dura: number; t: string; a: string; lista: string; locutor: string; antes: number; despues: number };
export type Transmision = { id: number; desde: number; hasta: number | null; t: string; a: string; s: string; archivo: number | null; programa: string | null };

const n = (x: unknown) => (Number(x) > 0 && Number.isFinite(Number(x)) ? Number(x) : 0);

export function filasRecibidas(x: unknown): Fila[] {
  return (Array.isArray(x) ? x : [])
    .map((f: any) => ({ cuando: n(f?.cuando), dura: Math.min(n(f?.dura), 24 * 3600), t: unRenglon(f?.t), a: unRenglon(f?.a), lista: unRenglon(f?.lista), locutor: unRenglon(f?.locutor), antes: Math.round(n(f?.antes)), despues: Math.round(n(f?.despues)) }))
    .filter((f) => f.cuando > 0)
    .sort((a, b) => a.cuando - b.cuando);
}
export function transmisionesRecibidas(x: unknown): Transmision[] {
  return (Array.isArray(x) ? x : [])
    .map((t: any) => ({ id: Math.round(n(t?.id)), desde: n(t?.desde), hasta: n(t?.hasta) || null, t: unRenglon(t?.t), a: unRenglon(t?.a), s: unRenglon(t?.s), archivo: n(t?.archivo) || null, programa: typeof t?.programa === "string" ? t.programa : null }))
    .filter((t) => t.id > 0 && t.desde > 0);
}

/** Por debajo de esto fue una prueba de la clave o un intento, no un programa. */
const UNA_PRUEBA = 60;

/** Las transmisiones terminadas que no tienen su diario entre esos programas. */
export function transmisionesSinDiario(tx: readonly Transmision[], programas: readonly Pick<ProgramaDeLista, "clave" | "tipo" | "empezo" | "fin">[]): Transmision[] {
  return tx.filter((t) => {
    if (!t.hasta || t.hasta - t.desde < UNA_PRUEBA) return false;
    return !programas.some((p) => {
      if (p.clave === t.programa) return true;
      if (p.tipo !== "vivo") return false;
      const juntos = Math.min(p.fin, t.hasta! * 1000) - Math.max(p.empezo, t.desde * 1000);
      return juntos > Math.min(60_000, (t.hasta! - t.desde) * 500);
    });
  });
}

const deCuna = (f: Pick<Fila, "lista" | "dura">) => /separador|jingle|cu[ñn]a|identific|anuncio/i.test(f.lista) || (f.dura > 0 && f.dura < 60);

/** El diario que se puede armar de una transmisión que no lo tiene: lo que sonó y cuántos oían. */
export function programaDeTransmision(t: Transmision, filas: readonly Fila[]): Programa {
  const empezo = t.desde * 1000, fin = (t.hasta ?? t.desde) * 1000;
  const dentro = filas.filter((f) => f.cuando >= t.desde - 5 && f.cuando < fin / 1000);
  const hechos: Hecho[] = [[0, "sale"]];
  const oyentes: [number, number][] = [];
  for (const f of dentro) {
    const ms = Math.max(0, f.cuando * 1000 - empezo);
    oyentes.push([ms, f.antes]);
    // (lo que la Cabina pone de título al salir al aire llega como una «canción» con el nombre del programa)
    if (f.t && f.t !== t.t) hechos.push(deCuna(f) ? [ms, "separador", { t: f.t }] : [ms, "cancion", { t: f.t, a: f.a, ...(f.dura ? { s: f.dura } : {}) }]);
  }
  const ultima = dentro.at(-1);
  if (ultima?.despues) oyentes.push([Math.max(0, fin - empezo - 1000), ultima.despues]);
  hechos.push([fin - empezo, "termina"]);
  return {
    clave: `t${t.id}`, tipo: "vivo", titulo: t.t, habla: t.s || t.a, empezo, termino: fin, hechos, oyentes, minutos: [], aparato: null,
    grabacion: t.archivo ? { id: t.archivo, s: Math.round((fin - empezo) / 1000) } : null,
  };
}

// ---------------------------------------------------------------- «La radio»: todo el día

const horaDeLaSede = (ms: number) => Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" }).format(new Date(ms)));
/** «10_Programas» → «Programas». */
export const nombreDeLista = (l: string) => l.replace(/^\d+[_\s.-]*/, "").replace(/_/g, " ").trim();

export type CancionDeRadio = { t: string; a: string; veces: number; /** Cuántos oyentes se ganan (o se pierden) cada vez que suena. */ cambio: number };
export type LaRadio = {
  sonadas: number;
  /** Oyentes de promedio en cada hora del día; `null` donde no hay datos. */
  porHora: (number | null)[];
  porDia: { dia: string; promedio: number; max: number }[];
  masSonadas: { t: string; a: string; veces: number }[];
  listas: { nombre: string; s: number }[];
  quedaron: CancionDeRadio[];
  seFueron: CancionDeRadio[];
};

export function resumenDeRadio(filas: readonly Fila[]): LaRadio {
  const horas = Array.from({ length: 24 }, () => ({ suma: 0, peso: 0 }));
  const dias = new Map<string, { suma: number; peso: number; max: number }>();
  const canciones = new Map<string, { t: string; a: string; veces: number; cambios: number; conGente: number }>();
  const listas = new Map<string, number>();
  filas.forEach((f, i) => {
    const ultima = i === filas.length - 1;
    // la que suena ahora todavía no sabe con cuántos acaba
    const oyen = ultima && !f.despues ? f.antes : (f.antes + f.despues) / 2;
    const peso = Math.max(1, f.dura);
    const hora = horas[horaDeLaSede(f.cuando * 1000)];
    hora.suma += oyen * peso;
    hora.peso += peso;
    const dia = diaDeLaSede(new Date(f.cuando * 1000));
    const d = dias.get(dia) ?? dias.set(dia, { suma: 0, peso: 0, max: 0 }).get(dia)!;
    d.suma += oyen * peso;
    d.peso += peso;
    d.max = Math.max(d.max, f.antes, f.despues);
    const lista = f.locutor ? "En vivo" : nombreDeLista(f.lista);
    if (lista) listas.set(lista, (listas.get(lista) ?? 0) + f.dura);
    if (!f.t || f.locutor || deCuna(f)) return;
    const clave = `${f.t}|${f.a}`;
    const c = canciones.get(clave) ?? canciones.set(clave, { t: f.t, a: f.a, veces: 0, cambios: 0, conGente: 0 }).get(clave)!;
    c.veces++;
    if (f.antes > 0 && !(ultima && !f.despues)) {
      c.cambios += f.despues - f.antes;
      c.conGente++;
    }
  });
  const decimal = (x: number) => Math.round(x * 10) / 10;
  const con = [...canciones.values()].filter((c) => c.conGente >= 3).map((c) => ({ t: c.t, a: c.a, veces: c.conGente, cambio: decimal(c.cambios / c.conGente) }));
  return {
    sonadas: filas.length,
    porHora: horas.map((h) => (h.peso ? decimal(h.suma / h.peso) : null)),
    porDia: [...dias].map(([dia, d]) => ({ dia, promedio: decimal(d.suma / d.peso), max: d.max })).sort((a, b) => a.dia.localeCompare(b.dia)),
    masSonadas: [...canciones.values()].sort((a, b) => b.veces - a.veces || a.t.localeCompare(b.t)).slice(0, 30).map(({ t, a, veces }) => ({ t, a, veces })),
    listas: [...listas].map(([nombre, s]) => ({ nombre, s })).sort((a, b) => b.s - a.s),
    quedaron: con.filter((c) => c.cambio >= 0.3).sort((a, b) => b.cambio - a.cambio).slice(0, 5),
    seFueron: con.filter((c) => c.cambio <= -0.3).sort((a, b) => a.cambio - b.cambio).slice(0, 5),
  };
}

/** Los pedazos de como mucho 7 días en que se le pide el historial a la Cabina (segundos de época), del más nuevo al más viejo. */
export function pedazosDeHistorial(desde: number, hasta: number): { desde: number; hasta: number }[] {
  const SEMANA = 7 * 86_400, lista: { desde: number; hasta: number }[] = [];
  for (let fin = hasta; fin > desde && lista.length < 10; fin -= SEMANA) lista.push({ desde: Math.max(desde, fin - SEMANA), hasta: fin });
  return lista;
}
