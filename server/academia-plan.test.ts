// Los pasos de un nivel y de una especialidad (shared/academia-plan.ts): qué toca ahora, qué está cerrado y a dónde lleva.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { ActividadesNivel } from "@shared/academia-actividades";
import { resumirActividades } from "@shared/academia-actividades";
import { NIVELES, type EspecialidadDetalle, type NivelEstado } from "@shared/academia";
import { actividadDevuelta, actividadEnEspera, pasoQueToca, pasosDeEspecialidad, pasosDeNivel } from "@shared/academia-plan";
import { estadoNivel } from "./academia-nivel";

const materia = (id: string, estado: "disponible" | "en-curso" | "aprobada" | "en-preparacion") => ({ id, titulo: `Materia ${id}`, estado });

/** Un nivel como lo ve un alumno: el del visitante, con sesión y lo que se le ponga encima. */
async function nivel(n: number, cambia: (e: NivelEstado) => void = () => {}): Promise<NivelEstado> {
  const e = structuredClone(await estadoNivel(null, NIVELES[n - 1], false));
  e.conSesion = true;
  e.integral = { ...e.integral!, falta: ["aprobar las materias que faltan del nivel"] };
  cambia(e);
  return e;
}
const hecho = (e: NivelEstado, id: string) => {
  e.requisitos.find((r) => r.id === id)!.hecho = true;
};
const actividades = (n: 2 | 3, cambia: Partial<ActividadesNivel> = {}): ActividadesNivel => ({
  ...resumirActividades(n === 2 ? { evangelismo: 3, servicioDias: 28 } : { practicaHoras: 20, ensenanza: 1, consolidacion: 1 }, [], "2026-12-25"),
  nivel: n, lista: [], puedeRegistrar: true, motivo: null, ...cambia,
});

test("primero la materia que lleva empezada y, si no hay, la que sigue", async () => {
  const e = await nivel(1);
  const conEmpezada = pasoQueToca(pasosDeNivel(e, [materia("a", "aprobada"), materia("b", "disponible"), materia("c", "en-curso")], null, false));
  assert.deepEqual([conEmpezada?.id, conEmpezada?.href, conEmpezada?.boton, conEmpezada?.de], ["materias", "/academia/materia/c", "Seguir con mi materia", "Materia c"]);
  const sinEmpezar = pasoQueToca(pasosDeNivel(e, [materia("a", "aprobada"), materia("b", "disponible")], null, false));
  assert.equal(sinEmpezar?.href, "/academia/materia/b");
  assert.equal(sinEmpezar?.boton, "Ver la materia que sigue");
});

test("con las materias aprobadas toca el examen integral; después, el versículo que falta y el pacto", async () => {
  const e = await nivel(1, (x) => {
    hecho(x, "materias");
    x.materias.promedio = 94;
    x.integral!.falta = [];
    x.versiculos = { ...x.versiculos, aprendidos: 5, sigue: { materiaId: "n1-biblia", materia: "Biblia" } };
  });
  let pasos = pasosDeNivel(e, [materia("a", "aprobada")], null, false);
  assert.equal(pasos[0].detalle, "Tu promedio: 94");
  assert.equal(pasoQueToca(pasos)?.href, "/academia/integral/1");
  assert.equal(pasos.find((p) => p.id === "pacto")?.estado, "cerrado");
  // reprobado hace un momento: hay que esperar, así que toca lo siguiente que sí se puede
  e.integral!.espera = 900;
  pasos = pasosDeNivel(e, [materia("a", "aprobada")], null, false);
  assert.equal(pasos.find((p) => p.id === "integral")?.estado, "espera");
  assert.equal(pasoQueToca(pasos)?.href, "/academia/materia/n1-biblia#versiculo");
  hecho(e, "integral");
  e.integral!.aprobado = true;
  hecho(e, "versiculos");
  assert.deepEqual([pasoQueToca(pasosDeNivel(e, [], null, false))?.id, pasoQueToca(pasosDeNivel(e, [], null, false))?.href], ["pacto", "#pacto"]);
});

test("un nivel cerrado, y quien mira sin cuenta, no tienen nada que hacer todavía", async () => {
  const e = await nivel(2);
  assert.equal(pasoQueToca(pasosDeNivel(e, [materia("a", "disponible")], actividades(2, { puedeRegistrar: false }), true)), null);
  const visita = await estadoNivel(null, NIVELES[1], false);
  const pasos = pasosDeNivel(visita, [materia("a", "disponible")], null, false);
  assert.equal(pasoQueToca(pasos), null);
  assert.ok(pasos.every((p) => p.detalle === "" && !p.tramos), "sin avances que no son suyos");
});

test("un nivel completo lo está entero, aunque una parte se la convalidaran", async () => {
  const e = await nivel(1, (x) => {
    x.completado = "2026-11-15T12:00:00Z";
    hecho(x, "materias");
  });
  const pasos = pasosDeNivel(e, [], null, false);
  assert.ok(pasos.every((p) => p.estado === "hecho"));
  assert.equal(pasoQueToca(pasos), null);
});

test("las actividades: se registran, esperan la confirmación y no se vuelven a pedir mientras tanto", async () => {
  const e = await nivel(2, (x) => ["materias", "integral", "versiculos"].forEach((id) => hecho(x, id)));
  const libre = pasosDeNivel(e, [], actividades(2), false);
  assert.equal(pasoQueToca(libre)?.href, "#actividad-evangelismo");
  assert.equal(pasoQueToca(libre)?.boton, "Registrar una conversación");
  const esperando = actividades(2);
  esperando.evangelismo = { confirmadas: 1, pendientes: 2, devueltas: 0, hecho: false };
  assert.equal(actividadEnEspera("evangelismo", esperando), true);
  assert.equal(pasoQueToca(pasosDeNivel(e, [], esperando, false))?.id, "servicio");
  esperando.servicio = { confirmado: false, pendiente: true, dias: null, hecho: false };
  assert.equal(pasoQueToca(pasosDeNivel(e, [], esperando, false)), null);
  // con una sola registrada de tres, sigue tocando
  esperando.evangelismo = { confirmadas: 0, pendientes: 1, devueltas: 0, hecho: false };
  assert.equal(actividadEnEspera("evangelismo", esperando), false);
});

test("una actividad que volvió se corrige, hasta que manda otra", async () => {
  const e = await nivel(3, (x) => ["materias", "integral", "practica"].forEach((id) => hecho(x, id)));
  const devuelta = { id: 7, tipo: "ensenanza", estado: "rechazada" } as ActividadesNivel["lista"][number];
  const a = actividades(3, { lista: [devuelta] });
  a.ensenanza = { confirmadas: 0, pendientes: 0, devueltas: 1, hecho: false };
  assert.equal(actividadDevuelta("ensenanza", a.lista)?.id, 7);
  const toca = pasoQueToca(pasosDeNivel(e, [], a, false));
  assert.deepEqual([toca?.id, toca?.detalle, toca?.href], ["ensenanza", "Una volvió para que la corrijas", "#actividad-ensenanza"]);
  a.lista = [{ ...devuelta, id: 9, estado: "pendiente" }, devuelta];
  a.ensenanza = { ...a.ensenanza, pendientes: 1 };
  assert.equal(actividadDevuelta("ensenanza", a.lista), null);
  assert.equal(pasoQueToca(pasosDeNivel(e, [], a, false))?.id, "consolidacion");
});

const especialidad = (cambia: Partial<EspecialidadDetalle>): EspecialidadDetalle => ({
  id: "pastoral", nombre: "Pastoral", resumen: "", aprobadas: 0, certificado: null, nota: null, honores: false, conSesion: true, vistaPrevia: false,
  materias: Array.from({ length: 5 }, (_, i) => ({ id: `pastoral-${i + 1}`, titulo: `Materia ${i + 1}`, resumen: "", avanzada: false, lecciones: 6, hechas: 0, estado: "disponible" as const, nota: null, requisitos: [] })),
  trabajo: { pregunta: "", min: 300, max: 1200, entregas: 0, maxEntregas: 3, mejor: null, falta: ["aprobar las 5 materias de la especialidad"], cerrado: null, ultimo: null },
  ...cambia,
});

test("la especialidad: las materias, el trabajo final cuando se abre, y el certificado", () => {
  const inicio = pasosDeEspecialidad(especialidad({ aprobadas: 2 }));
  assert.deepEqual(inicio.map((p) => p.estado), ["abierto", "cerrado", "cerrado"]);
  assert.deepEqual(inicio[0].tramos, { hechos: 2, de: 5 });
  const base = especialidad({}).trabajo!;
  const listas = pasosDeEspecialidad(especialidad({ aprobadas: 5, trabajo: { ...base, falta: [] } }));
  assert.equal(pasoQueToca(listas)?.boton, "Escribir mi trabajo final");
  const reprobado = pasosDeEspecialidad(especialidad({ aprobadas: 5, trabajo: { ...base, falta: [], entregas: 1, mejor: 55 } }));
  assert.equal(pasoQueToca(reprobado)?.boton, "Mejorar mi trabajo final");
  const sinEntregas = pasosDeEspecialidad(especialidad({ aprobadas: 5, trabajo: { ...base, falta: [], entregas: 3, mejor: 55, cerrado: "Ya hiciste las 3 entregas: cuenta tu mejor nota." } }));
  assert.equal(pasoQueToca(sinEntregas), null);
  const completa = pasosDeEspecialidad(especialidad({ aprobadas: 5, certificado: "AAF-1", nota: 92, trabajo: { ...base, falta: [], entregas: 1, mejor: 90 } }));
  assert.deepEqual(completa.map((p) => p.estado), ["hecho", "hecho", "hecho"]);
  assert.equal(completa[2].href, "/academia/certificado/AAF-1");
});
