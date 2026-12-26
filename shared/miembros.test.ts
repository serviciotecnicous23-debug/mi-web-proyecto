import test from "node:test";
import assert from "node:assert/strict";
import { SIN_FILTROS, SIN_PAIS, diasSin, elegirCuentas, haceTanto, hacePocoMas, hayFiltros, lapsoDe, tocaHablarle, type ResumenMiembros } from "./miembros";
import { SIN_ORIGEN } from "./miembros-origen";

const AHORA = new Date("2026-12-25T18:00:00Z"); // las 12 del día en Texas
const hace = (dias: number) => new Date(AHORA.getTime() - dias * 86_400_000).toISOString();

test("cuándo vino se cuenta por los días de la sede, no por horas", () => {
  assert.equal(diasSin("2026-12-25T06:30:00Z", AHORA), 0, "a las 12:30 de la madrugada de hoy");
  assert.equal(diasSin("2026-12-25T05:30:00Z", AHORA), 1, "a las 11:30 de la noche de ayer");
  assert.equal(diasSin("2026-12-26T01:00:00Z", AHORA), 0, "un reloj adelantado no da días negativos");
  assert.deepEqual([0, 1, 5, 13, 14, 59, 60, 364, 365, 800].map((d) => hacePocoMas(hace(d), AHORA)), ["hoy", "ayer", "5 d", "13 d", "2 sem", "8 sem", "2 meses", "12 meses", "1 año", "2 años"]);
  assert.deepEqual([0, 1, 5, 21, 90, 400, 800].map((d) => haceTanto(hace(d), AHORA)), ["hoy", "ayer", "hace 5 días", "hace 3 semanas", "hace 3 meses", "hace un año", "hace 2 años"]);
});

test("quien nunca vino va con los que hace más de un mes que no vienen", () => {
  assert.deepEqual([hace(0), hace(7), hace(8), hace(30), hace(31), null].map((x) => lapsoDe(x, AHORA)), ["semana", "semana", "mes", "mes", "lejos", "lejos"]);
});

const cuenta = (id: number, displayName: string, mas = {}) => ({ id, username: `u${id}`, displayName, role: "miembro", isActive: true, country: "Venezuela", ...mas });
const TODAS = [
  cuenta(1, "Zoila", { role: "maestro_ministerio", email: "zoila@ejemplo.test" }),
  cuenta(2, "Ángel", { country: "Colombia", phone: "+57 300 111 2233" }),
  cuenta(3, "berta", { isActive: false }),
  cuenta(4, "Carlos", { pendienteRevision: true }),
];
const RESUMEN: ResumenMiembros = {
  1: { ultima: hace(40), notas: 2, hablarle: "2026-12-24" },
  2: { ultima: hace(2), notas: 0, hablarle: "2026-12-26" },
  4: { ultima: hace(12), notas: 0, hablarle: null },
};
const van = (f: Partial<typeof SIN_FILTROS>, paso = (_: number) => true) => elegirCuentas(TODAS, { ...SIN_FILTROS, ...f }, RESUMEN, paso, AHORA).map((u) => u.id);

test("los filtros se suman y el orden no esconde a nadie", () => {
  assert.deepEqual(van({}), [1, 2, 3, 4], "sin filtros, como vienen");
  assert.deepEqual(van({ orden: "nombre" }), [2, 3, 4, 1], "las tildes y las mayúsculas no cambian el orden");
  assert.deepEqual(van({ orden: "vinieron" }), [2, 4, 1, 3]);
  assert.deepEqual(van({ orden: "ausentes" }), [3, 1, 4, 2]);
  assert.deepEqual(van({ texto: "angel" }), [2]);
  assert.deepEqual(van({ texto: "colombia" }), [2], "también por país");
  assert.deepEqual(van({ estado: "desactivada" }), [3]);
  assert.deepEqual(van({ estado: "revision" }), [4]);
  assert.deepEqual(van({ lapso: "semana" }), [2]);
  assert.deepEqual(van({ lapso: "mes" }), [2, 4], "quien vino esta semana también vino este mes");
  assert.deepEqual(van({ lapso: "lejos" }), [1, 3]);
  assert.deepEqual(van({ hablarles: true }), [1], "el recordatorio de mañana todavía no toca");
  assert.deepEqual(van({ rol: "miembro", pais: "Venezuela", lapso: "mes" }), [4]);
  assert.deepEqual(elegirCuentas([cuenta(5, "Sin", { country: null }), TODAS[0]], { ...SIN_FILTROS, pais: SIN_PAIS }, {}, () => true, AHORA).map((u) => u.id), [5], "las que no tienen país anotado");
  assert.deepEqual(van({ paso: "estudiando" }, (id) => id === 4), [4]);
  assert.equal(TODAS[0].id, 1, "la lista de siempre no se desordena");
});

test("qué cuenta como filtro y a quién toca hablarle", () => {
  assert.equal(hayFiltros({ ...SIN_FILTROS, orden: "nombre", texto: "  " }), false);
  assert.equal(hayFiltros({ ...SIN_FILTROS, hablarles: true }), true);
  assert.deepEqual([RESUMEN[1], RESUMEN[2], RESUMEN[4], undefined].map((r) => tocaHablarle(r, "2026-12-25")), [true, false, false, false]);
});

test("cómo llegó: filtra por la categoría, por las que nadie anotó y entra en la búsqueda", () => {
  const llego = (categoria: string, mas = {}) => ({ categoria, porMedioDe: null, porMedio: null, detalle: null, automatico: false, fuente: null, fecha: hace(1), ...mas });
  const resumen: ResumenMiembros = {
    ...RESUMEN,
    1: { ...RESUMEN[1], origen: llego("invitado", { porMedioDe: 2, porMedio: "Ángel" }) },
    3: { ultima: null, notas: 0, hablarle: null, origen: llego("anuncio", { detalle: "Instagram · campaña «navidad»", automatico: true }) },
  };
  const con = (f: Partial<typeof SIN_FILTROS>) => elegirCuentas(TODAS, { ...SIN_FILTROS, ...f }, resumen, () => true, AHORA).map((u) => u.id);
  assert.deepEqual(con({ origen: "invitado" }), [1]);
  assert.deepEqual(con({ origen: "anuncio" }), [3]);
  assert.deepEqual(con({ origen: SIN_ORIGEN }), [2, 4], "las que nadie clasificó");
  assert.deepEqual(con({ texto: "instagram" }), [3], "el detalle también se busca");
  assert.deepEqual(con({ texto: "invitado" }), [1]);
  assert.equal(hayFiltros({ ...SIN_FILTROS, origen: "amigo" }), true);
});
