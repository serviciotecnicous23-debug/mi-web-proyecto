// Pruebas de las especialidades: npx tsx --test shared/academia-especialidades.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { ESPECIALIDADES, EXAMEN_FINAL, PESOS_NIVEL, examenDe, materiaPorId, miniPruebasDe, pesosDe, requisitosMateria, tieneEscritoBreve } from "./academia";

const evangelismo = ESPECIALIDADES.find((e) => e.id === "evangelismo-misiones")!;
const alabanza = ESPECIALIDADES.find((e) => e.id === "alabanza")!;
const intercesion = ESPECIALIDADES.find((e) => e.id === "intercesion")!;

test("cada materia de especialidad se llama <especialidad>-<orden>, aunque ya tenga su definición completa", () => {
  for (const e of ESPECIALIDADES) {
    e.materias.forEach((m, i) => {
      assert.equal(m.id, `${e.id}-${i + 1}`, m.id);
      assert.equal(m.orden, i + 1, m.id);
      assert.equal(m.nivel, null, m.id);
      assert.equal(m.especialidad, e.id, m.id);
    });
  }
});

test("Evangelismo y misiones tiene sus cinco materias, con la medida del Nivel 3", () => {
  const materias = evangelismo.materias;
  assert.deepEqual(
    materias.map((m) => [m.titulo, m.memoria, m.lecciones.length, m.disponible, !!m.avanzada]),
    [
      ["Evangelismo personal avanzado", "Proverbios 11:30", 6, true, false],
      ["Campañas y cruzadas", "2 Timoteo 4:5", 6, true, false],
      ["Teología bíblica de las misiones", "Juan 20:21", 6, true, true],
      ["Misión transcultural", "Hechos 10:34-35", 6, true, true],
      ["Plantación de iglesias", "Mateo 16:18", 6, true, true],
    ],
  );
  for (const m of materias) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
  }
  assert.equal(materias[0].antes, "Evangelismo 3");
  // la escatología y los cargos quedan para la declaración de fe
  assert.match(materias[2].silabo!.proposito, /declaración de fe por confirmar/);
  assert.match(materias[4].silabo!.proposito, /declaración de fe por confirmar/);
});

test("las materias de especialidad piden el Nivel 1, y las avanzadas, el Nivel 3: nada es por invitación (24-dic-2026)", () => {
  const personal = materiaPorId("evangelismo-misiones-1")!;
  const misiones = materiaPorId("evangelismo-misiones-3")!;
  assert.deepEqual(requisitosMateria(personal, []), ["completar el Nivel 1 · Fundamentos de la fe"]);
  assert.deepEqual(requisitosMateria(personal, [1]), []);
  assert.deepEqual(requisitosMateria(misiones, [1, 2]), ["completar el Nivel 3 · Formación de obreros"]);
  assert.deepEqual(requisitosMateria(misiones, [1, 2, 3]), []);
  for (const id of ["evangelismo-misiones-4", "evangelismo-misiones-5"]) {
    assert.deepEqual(requisitosMateria(materiaPorId(id)!, [1, 2]), ["completar el Nivel 3 · Formación de obreros"], id);
  }
});

test("con el Nivel 1 completo se puede empezar cualquier especialidad, y con el 3 no queda ninguna materia cerrada", () => {
  for (const e of ESPECIALIDADES) {
    const abiertas = e.materias.filter((m) => m.disponible && !requisitosMateria(m, [1]).length);
    assert.ok(abiertas.length >= 2, `${e.nombre}: ${abiertas.length} abiertas con el Nivel 1`);
    assert.deepEqual(e.materias.filter((m) => requisitosMateria(m, [1, 2, 3]).length).map((m) => m.id), [], e.nombre);
  }
});

test("Alabanza y adoración tiene sus cinco materias, con la medida del Nivel 3 y el Nivel 1 como requisito", () => {
  const listas = alabanza.materias.filter((m) => m.disponible);
  assert.deepEqual(
    listas.map((m) => [m.titulo, m.memoria, m.lecciones.length, !!m.avanzada]),
    [
      ["Teología de la adoración", "Juan 4:23-24", 6, false],
      ["El adorador: carácter y vida", "Salmos 24:3-4", 6, false],
      ["Dirigir el ministerio de alabanza", "Salmos 33:3", 6, false],
      ["La música en la historia de la iglesia", "Salmos 145:4", 6, false],
      ["Sonido y técnica al servicio del culto", "1 Corintios 14:8", 6, false],
    ],
  );
  for (const m of listas) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
    assert.deepEqual(requisitosMateria(m, []), ["completar el Nivel 1 · Fundamentos de la fe"], m.id);
    assert.deepEqual(requisitosMateria(m, [1]), [], m.id);
  }
  // quién dirige la alabanza queda para la declaración de fe
  assert.match(listas[2].silabo!.proposito, /declaración de fe por confirmar/);
  assert.equal(alabanza.materias.length, 5);
});

test("Intercesión y oración tiene sus cinco materias, con la medida del Nivel 3 y la guerra espiritual como avanzada", () => {
  const listas = intercesion.materias.filter((m) => m.disponible);
  assert.deepEqual(
    listas.map((m) => [m.titulo, m.memoria, m.lecciones.length, !!m.avanzada]),
    [
      ["Teología de la oración", "Jeremías 33:3", 6, false],
      ["Intercesión bíblica", "1 Timoteo 2:1", 6, false],
      ["El ayuno bíblico", "Isaías 58:6", 6, false],
      ["Guerra espiritual bíblica y equilibrada", "Santiago 4:7", 6, true],
      ["La oración en los avivamientos", "2 Crónicas 7:14", 6, false],
    ],
  );
  for (const m of listas) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
    assert.deepEqual(requisitosMateria(m, m.avanzada ? [1, 2] : []), [`completar el Nivel ${m.avanzada ? "3 · Formación de obreros" : "1 · Fundamentos de la fe"}`], m.id);
  }
  // la oración en lenguas y la sanidad en la expiación quedan para la declaración de fe
  assert.match(listas[0].silabo!.proposito, /declaración de fe por confirmar/);
  assert.match(listas[1].silabo!.proposito, /declaración de fe por confirmar/);
  // el ayuno lleva su cautela de salud
  assert.match(listas[2].silabo!.proposito, /consulta a su médico/);
  // la guerra espiritual es avanzada: pide el Nivel 3
  assert.equal(intercesion.materias[3].avanzada, true);
  assert.deepEqual(requisitosMateria(intercesion.materias[3], [1, 2, 3]), []);
  // las lenguas y la doctrina del avivamiento quedan para la declaración de fe
  assert.match(listas[4].silabo!.proposito, /declaración de fe por confirmar/);
  assert.equal(intercesion.materias.length, 5);
});

test("Ministerio pastoral empieza con «El ministerio pastoral», avanzada, y Hechos 20:28 de memoria", () => {
  const e = ESPECIALIDADES.find((x) => x.id === "pastoral")!;
  const m = e.materias[0];
  assert.equal(m.id, "pastoral-1");
  assert.ok(m.disponible);
  assert.equal(m.avanzada, true);
  assert.equal(m.memoria, "Hechos 20:28");
  assert.equal(m.lecciones.length, 6);
  assert.equal(m.silabo!.objetivos.length, 7);
  assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, "2+2 fuentes como pide la auditoría");
});

test("Ministerio pastoral sigue con «Consejería pastoral», avanzada, e Isaías 50:4 de memoria", () => {
  const e = ESPECIALIDADES.find((x) => x.id === "pastoral")!;
  const m = e.materias[1];
  assert.equal(m.id, "pastoral-2");
  assert.ok(m.disponible);
  assert.equal(m.avanzada, true);
  assert.equal(m.memoria, "Isaías 50:4");
  assert.equal(m.lecciones.length, 6);
  assert.equal(m.silabo!.objetivos.length, 7);
  assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, "2+2 fuentes como pide la auditoría");
});

test("Ministerio pastoral sigue con «Ordenanzas y ceremonias» y 1 Corintios 11:26 de memoria", () => {
  const e = ESPECIALIDADES.find((x) => x.id === "pastoral")!;
  const m = e.materias[2];
  assert.equal(m.id, "pastoral-3");
  assert.ok(m.disponible);
  assert.ok(!m.avanzada);
  assert.equal(m.memoria, "1 Corintios 11:26");
  assert.equal(m.lecciones.length, 6);
  assert.equal(m.silabo!.objetivos.length, 7);
  assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, "2+2 fuentes como pide la auditoría");
});

test("Ministerio pastoral sigue con «Visitación y cuidado del rebaño» y Proverbios 27:23 de memoria", () => {
  const e = ESPECIALIDADES.find((x) => x.id === "pastoral")!;
  const m = e.materias[3];
  assert.equal(m.id, "pastoral-4");
  assert.ok(m.disponible);
  assert.ok(!m.avanzada);
  assert.equal(m.memoria, "Proverbios 27:23");
  assert.equal(m.lecciones.length, 6);
  assert.equal(m.silabo!.objetivos.length, 7);
  assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, "2+2 fuentes como pide la auditoría");
});

test("Ministerio pastoral termina con «Predicación pastoral», avanzada, y tiene sus cinco materias listas", () => {
  const e = ESPECIALIDADES.find((x) => x.id === "pastoral")!;
  const m = e.materias[4];
  assert.equal(m.id, "pastoral-5");
  assert.ok(m.disponible);
  assert.equal(m.avanzada, true);
  assert.equal(m.memoria, "Hechos 20:27");
  assert.equal(m.lecciones.length, 6);
  assert.equal(m.silabo!.objetivos.length, 7);
  assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, "2+2 fuentes como pide la auditoría");
  assert.equal(e.materias.length, 5);
  for (const x of e.materias) assert.ok(x.disponible, x.id);
});

test("Niñez tiene sus cinco materias, con la medida del Nivel 3 y el Nivel 1 como requisito", () => {
  const ninez = ESPECIALIDADES.find((x) => x.id === "ninez")!;
  const listas = ninez.materias.filter((m) => m.disponible);
  assert.deepEqual(
    listas.map((m) => [m.id, m.titulo, m.memoria, m.lecciones.length, !!m.avanzada]),
    [
      ["ninez-1", "Educación cristiana de la niñez", "Salmos 78:4", 6, false],
      ["ninez-2", "El niño y su fe", "Juan 1:12", 6, false],
      ["ninez-3", "Métodos para enseñar a niños", "Nehemías 8:8", 6, false],
      ["ninez-4", "Protección de menores", "Salmos 82:3", 6, false],
      ["ninez-5", "Organizar el ministerio infantil", "Habacuc 2:2", 6, false],
    ],
  );
  for (const m of listas) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, `${m.id}: 2+2 fuentes como pide la auditoría`);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
    assert.deepEqual(requisitosMateria(m, []), ["completar el Nivel 1 · Fundamentos de la fe"], m.id);
  }
  // las lenguas como señal inicial quedan para la declaración de fe
  assert.match(listas[1].silabo!.proposito, /declaración de fe por confirmar/);
  // la protección de menores trae la ley de Texas y aclara que no es un consejo legal
  assert.match(listas[3].silabo!.proposito, /Texas/);
  assert.match(listas[3].silabo!.proposito, /no un consejo legal/);
  assert.equal(ninez.materias.length, 5);
});

test("Juventud tiene sus cinco materias, con la medida del Nivel 3 y la consejería juvenil como avanzada", () => {
  const juventud = ESPECIALIDADES.find((x) => x.id === "juventud")!;
  const listas = juventud.materias.filter((m) => m.disponible);
  assert.deepEqual(
    listas.map((m) => [m.id, m.titulo, m.memoria, m.lecciones.length, !!m.avanzada]),
    [
      ["juventud-1", "Discipulado de jóvenes", "1 Timoteo 4:12", 6, false],
      ["juventud-2", "Cosmovisión cristiana y cultura", "Colosenses 2:8", 6, false],
      ["juventud-3", "Consejería juvenil", "Proverbios 20:5", 6, true],
      ["juventud-4", "Liderazgo juvenil", "Josué 1:9", 6, false],
      ["juventud-5", "Evangelismo entre jóvenes", "1 Corintios 9:22", 6, false],
    ],
  );
  for (const m of listas) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, `${m.id}: 2+2 fuentes como pide la auditoría`);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
    assert.deepEqual(requisitosMateria(m, m.avanzada ? [1, 2] : []), [`completar el Nivel ${m.avanzada ? "3 · Formación de obreros" : "1 · Fundamentos de la fe"}`], m.id);
  }
  // la consejería juvenil es avanzada: pide el Nivel 3, trae la ley de Texas y no es un consejo legal
  assert.deepEqual(requisitosMateria(juventud.materias[2], [1, 2, 3]), []);
  assert.match(listas[2].silabo!.proposito, /Texas/);
  assert.match(listas[2].silabo!.proposito, /no un consejo legal/);
  // la sexualidad sigue el artículo 14, y quién ejerce cada cargo queda para la declaración de fe
  assert.match(listas[1].silabo!.proposito, /artículo 14/);
  assert.match(listas[3].silabo!.proposito, /declaración de fe por confirmar/);
  assert.equal(juventud.materias.length, 5);
});

test("Familia y consejería tiene sus cinco materias, con la medida del Nivel 3 y tres materias avanzadas", () => {
  const familia = ESPECIALIDADES.find((x) => x.id === "familia-consejeria")!;
  const listas = familia.materias.filter((m) => m.disponible);
  assert.deepEqual(
    listas.map((m) => [m.id, m.titulo, m.memoria, m.lecciones.length, !!m.avanzada]),
    [
      ["familia-consejeria-1", "Consejería matrimonial", "Mateo 19:6", 6, true],
      ["familia-consejeria-2", "Consejería familiar", "Malaquías 4:6", 6, true],
      ["familia-consejeria-3", "Duelo y crisis", "Salmos 34:18", 6, false],
      ["familia-consejeria-4", "Adicciones y restauración", "Juan 8:36", 6, true],
      ["familia-consejeria-5", "Ética y límites del consejero", "2 Corintios 8:21", 6, false],
    ],
  );
  for (const m of listas) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, `${m.id}: 2+2 fuentes como pide la auditoría`);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
    assert.deepEqual(requisitosMateria(m, m.avanzada ? [1, 2] : []), [`completar el Nivel ${m.avanzada ? "3 · Formación de obreros" : "1 · Fundamentos de la fe"}`], m.id);
  }
  // las avanzadas piden el Nivel 3
  for (const i of [0, 1, 3]) assert.deepEqual(requisitosMateria(familia.materias[i], [1, 2, 3]), [], familia.materias[i].id);
  // el matrimonio sigue el artículo 14, y lo legal es una guía general, no un consejo legal
  assert.match(listas[0].silabo!.proposito, /artículo 14/);
  for (const i of [0, 1, 4]) assert.match(listas[i].silabo!.proposito, /no un consejo legal/, listas[i].id);
  // la ética trae lo que la ley de Texas pide reportar, comprobado
  assert.match(listas[4].silabo!.proposito, /261\.101/);
  assert.match(listas[4].silabo!.proposito, /48\.051/);
  assert.equal(familia.materias.length, 5);
});

test("Capellanía tiene sus cinco materias, con la medida del Nivel 3 y dos materias avanzadas", () => {
  const capellania = ESPECIALIDADES.find((x) => x.id === "capellania")!;
  const listas = capellania.materias.filter((m) => m.disponible);
  assert.deepEqual(
    listas.map((m) => [m.id, m.titulo, m.memoria, m.lecciones.length, !!m.avanzada]),
    [
      ["capellania-1", "Fundamentos de la capellanía", "Mateo 25:36", 6, false],
      ["capellania-2", "Capellanía hospitalaria", "Salmos 41:3", 6, true],
      ["capellania-3", "Capellanía penitenciaria", "Hebreos 13:3", 6, true],
      ["capellania-4", "Emergencias y desastres", "Salmos 46:1", 6, false],
      ["capellania-5", "Marco legal y ético del capellán", "Hechos 24:16", 6, false],
    ],
  );
  for (const m of listas) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, `${m.id}: 2+2 fuentes como pide la auditoría`);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
    assert.deepEqual(requisitosMateria(m, m.avanzada ? [1, 2] : []), [`completar el Nivel ${m.avanzada ? "3 · Formación de obreros" : "1 · Fundamentos de la fe"}`], m.id);
  }
  // las avanzadas piden el Nivel 3
  for (const i of [1, 2]) assert.deepEqual(requisitosMateria(capellania.materias[i], [1, 2, 3]), [], capellania.materias[i].id);
  // la sanidad sigue el artículo 11, y lo legal es una guía general, no un consejo legal
  assert.match(listas[1].silabo!.proposito, /artículo 11/);
  for (const i of [1, 2, 4]) assert.match(listas[i].silabo!.proposito, /no un consejo legal/, listas[i].id);
  // la penitenciaria trae la ley RLUIPA, y el marco legal la regla 505 y lo que se reporta en Texas, comprobados
  assert.match(listas[2].silabo!.proposito, /RLUIPA/);
  assert.match(listas[4].silabo!.proposito, /regla 505/);
  assert.match(listas[4].silabo!.proposito, /261\.101/);
  assert.match(listas[4].silabo!.proposito, /48\.051/);
  assert.equal(capellania.materias.length, 5);
});

test("Comunicaciones y medios tiene sus cinco materias, con la medida del Nivel 3", () => {
  const comunicaciones = ESPECIALIDADES.find((x) => x.id === "comunicaciones")!;
  const listas = comunicaciones.materias.filter((m) => m.disponible);
  assert.deepEqual(
    listas.map((m) => [m.id, m.titulo, m.memoria, m.lecciones.length, !!m.avanzada]),
    [
      ["comunicaciones-1", "Evangelismo en redes", "Mateo 10:27", 6, false],
      ["comunicaciones-2", "Radio cristiana", "Romanos 10:17", 6, false],
      ["comunicaciones-3", "Video y transmisiones", "1 Juan 1:3", 6, false],
      ["comunicaciones-4", "Redacción y comunicación", "Colosenses 4:6", 6, false],
      ["comunicaciones-5", "Ética y seguridad digital", "Mateo 10:16", 6, false],
    ],
  );
  for (const m of listas) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, `${m.id}: 2+2 fuentes como pide la auditoría`);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
    assert.deepEqual(requisitosMateria(m, []), ["completar el Nivel 1 · Fundamentos de la fe"], m.id);
    // todas tocan alguna ley: lo legal es una guía general, no un consejo legal
    assert.match(m.silabo!.proposito, /no un consejo legal/, m.id);
  }
  // lo legal de cada una, comprobado: la ley COPPA, las reglas de la FCC, la licencia de CCLI, la Ley de Redacción Clara y los pasos de la CISA
  assert.match(listas[0].silabo!.proposito, /COPPA/);
  assert.match(listas[1].silabo!.proposito, /FCC/);
  assert.match(listas[2].silabo!.proposito, /CCLI/);
  assert.match(listas[3].silabo!.proposito, /Ley de Redacción Clara de 2010/);
  assert.match(listas[4].silabo!.proposito, /CISA/);
  assert.match(listas[4].silabo!.proposito, /CyberTipline/);
  assert.equal(comunicaciones.materias.length, 5);
});

test("Liderazgo y administración tiene sus cinco materias, con la medida del Nivel 3 y el marco legal como materia avanzada", () => {
  const liderazgo = ESPECIALIDADES.find((x) => x.id === "liderazgo-administracion")!;
  const listas = liderazgo.materias.filter((m) => m.disponible);
  assert.deepEqual(
    listas.map((m) => [m.id, m.titulo, m.memoria, m.lecciones.length, !!m.avanzada]),
    [
      ["liderazgo-administracion-1", "Administración eclesiástica", "Proverbios 24:3", 6, false],
      ["liderazgo-administracion-2", "Finanzas y transparencia", "2 Corintios 8:20", 6, false],
      ["liderazgo-administracion-3", "Equipos y voluntarios", "1 Pedro 4:10", 6, false],
      ["liderazgo-administracion-4", "Planificación y proyectos ministeriales", "Proverbios 16:9", 6, false],
      ["liderazgo-administracion-5", "Marco legal de las organizaciones religiosas", "Mateo 22:21", 6, true],
    ],
  );
  for (const m of listas) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, `${m.id}: 2+2 fuentes como pide la auditoría`);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
    assert.deepEqual(requisitosMateria(m, m.avanzada ? [1, 2] : []), [`completar el Nivel ${m.avanzada ? "3 · Formación de obreros" : "1 · Fundamentos de la fe"}`], m.id);
  }
  // el marco legal, avanzado, pide el Nivel 3
  assert.deepEqual(requisitosMateria(listas[4], [1, 2, 3]), [], listas[4].id);
  // las que tocan la ley lo dicen: es una guía general, no un consejo legal
  for (const i of [0, 1, 2, 4]) assert.match(listas[i].silabo!.proposito, /no un consejo legal/, listas[i].id);
  // lo legal de cada una, comprobado: el IRS, la Ley de Protección del Voluntario de 1997, las metas SMART y el marco legal
  assert.match(listas[0].silabo!.proposito, /IRS/);
  assert.match(listas[1].silabo!.proposito, /IRS/);
  assert.match(listas[2].silabo!.proposito, /1997/);
  assert.match(listas[3].silabo!.proposito, /SMART/);
  for (const dato of [/enmienda Johnson/, /capítulo 110/, /Formulario 202/, /AP-209/, /Hosanna-Tabor/, /sección 702/, /RLUIPA/]) assert.match(listas[4].silabo!.proposito, dato);
  // el plazo de Texas: toda persona reporta de inmediato, y los profesionales a más tardar en 24 horas
  for (const i of [2, 4]) assert.match(listas[i].silabo!.proposito, /24 horas/, listas[i].id);
  assert.doesNotMatch(listas[4].silabo!.proposito, /48 horas/);
  assert.equal(liderazgo.materias.length, 5);
});

test("Obra social y misericordia tiene sus cinco materias, con la medida del Nivel 3", () => {
  const obra = ESPECIALIDADES.find((x) => x.id === "obra-social")!;
  const listas = obra.materias.filter((m) => m.disponible);
  assert.deepEqual(
    listas.map((m) => [m.id, m.titulo, m.memoria, m.lecciones.length, !!m.avanzada]),
    [
      ["obra-social-1", "Teología de la compasión", "Lucas 6:36", 6, false],
      ["obra-social-2", "Diaconía y servicio", "Santiago 1:27", 6, false],
      ["obra-social-3", "Proyectos comunitarios", "Jeremías 29:7", 6, false],
      ["obra-social-4", "Ayuda humanitaria y desastres", "Lamentaciones 3:22-23", 6, false],
      ["obra-social-5", "Voluntariado y alianzas", "Eclesiastés 4:12", 6, false],
    ],
  );
  for (const m of listas) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, `${m.id}: 2+2 fuentes como pide la auditoría`);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
    assert.deepEqual(requisitosMateria(m, []), ["completar el Nivel 1 · Fundamentos de la fe"], m.id);
    // el plazo de Texas es de 24 horas para los profesionales, nunca de 48
    assert.doesNotMatch(m.silabo!.proposito, /48 horas/, m.id);
  }
  // la base bíblica: la misión integral del Pacto de Lausana y el alivio, la rehabilitación y el desarrollo
  assert.match(listas[0].silabo!.proposito, /Pacto de Lausana de 1974/);
  assert.match(listas[0].silabo!.proposito, /Fikkert/);
  // las que tocan la ley lo dicen: es una guía general, no un consejo legal
  for (const i of [1, 2, 3, 4]) assert.match(listas[i].silabo!.proposito, /no un consejo legal/, listas[i].id);
  // lo legal y lo práctico de cada una, comprobado: el IRS y el 2-1-1, la ley Bill Emerson, Esfera, FEMA y National VOAD, y la regla federal de 2024
  assert.match(listas[1].silabo!.proposito, /Publicación 526 del IRS/);
  assert.match(listas[1].silabo!.proposito, /2-1-1/);
  assert.match(listas[2].silabo!.proposito, /Bill Emerson/);
  for (const dato of [/Manual Esfera de 2018/, /FEMA/, /Publicación 3833 del IRS/, /National VOAD/]) assert.match(listas[3].silabo!.proposito, dato);
  assert.match(listas[4].silabo!.proposito, /regla federal de 2024/);
  // el plazo de Texas: toda persona reporta de inmediato, y los profesionales a más tardar en 24 horas
  for (const i of [1, 2, 4]) assert.match(listas[i].silabo!.proposito, /24 horas/, listas[i].id);
  assert.equal(obra.materias.length, 5);
});

test("Estudios bíblicos avanzados tiene sus cinco materias, con la medida del Nivel 3 y tres materias avanzadas", () => {
  const biblicos = ESPECIALIDADES.find((x) => x.id === "biblicos-avanzados")!;
  const listas = biblicos.materias.filter((m) => m.disponible);
  assert.deepEqual(
    listas.map((m) => [m.id, m.titulo, m.memoria, m.lecciones.length, !!m.avanzada]),
    [
      ["biblicos-avanzados-1", "Romanos: su teología y su historia", "Romanos 3:23-24", 6, true],
      ["biblicos-avanzados-2", "Hechos: la misión de la iglesia primitiva", "Hechos 5:42", 6, true],
      ["biblicos-avanzados-3", "Daniel y Apocalipsis", "Daniel 7:14", 6, true],
      ["biblicos-avanzados-4", "Geografía e historia bíblica", "Hechos 17:26", 6, false],
      ["biblicos-avanzados-5", "Trasfondo y arqueología bíblica", "Isaías 40:8", 6, false],
    ],
  );
  for (const m of listas) {
    assert.ok(m.lecciones.every((l) => l.minutos === 10), m.id);
    assert.equal(m.silabo!.objetivos.length, 7, m.id);
    assert.ok(m.silabo!.bibliografia.basica.length >= 2 && m.silabo!.bibliografia.complementaria.length >= 2, `${m.id}: 2+2 fuentes como pide la auditoría`);
    assert.deepEqual(examenDe(m), EXAMEN_FINAL[3], m.id);
    assert.deepEqual(pesosDe(m), PESOS_NIVEL[3], m.id);
    assert.deepEqual(miniPruebasDe(m), [{ n: 1, lecciones: [1, 2, 3] }, { n: 2, lecciones: [4, 5, 6] }], m.id);
    assert.equal(tieneEscritoBreve(m), true, m.id);
    assert.deepEqual(requisitosMateria(m, m.avanzada ? [1, 2] : []), [`completar el Nivel ${m.avanzada ? "3 · Formación de obreros" : "1 · Fundamentos de la fe"}`], m.id);
  }
  // las tres avanzadas piden el Nivel 3
  for (const i of [0, 1, 2]) assert.deepEqual(requisitosMateria(listas[i], [1, 2, 3]), [], listas[i].id);
  // Romanos no repite la Exégesis de un libro: Romanos del Nivel 5, y trae su historia comprobada
  assert.match(listas[0].silabo!.proposito, /Exégesis de un libro: Romanos/);
  for (const dato of [/386/, /1515 y 1516/, /24 de mayo de 1738/, /Sanders \(1977\)/]) assert.match(listas[0].silabo!.proposito, dato);
  // Hechos: Galión hacia el 51 y el 52, el concilio hacia el 49 y los tres viajes
  for (const dato of [/Galión/, /hacia el año 49/, /el 49 al 52/]) assert.match(listas[1].silabo!.proposito, dato);
  // lo que espera la declaración de fe queda por confirmar: la elección y la perseverancia, las lenguas, el milenio y el rapto
  assert.match(listas[0].silabo!.proposito, /la elección y la perseverancia queda para su declaración de fe/);
  assert.match(listas[1].silabo!.proposito, /las lenguas y el bautismo en el Espíritu queda para su declaración de fe/);
  assert.match(listas[2].silabo!.proposito, /el milenio y el rapto, presentadas sin escoger entre ellas/);
  // Daniel: las dos posturas sobre su fecha; el Apocalipsis hacia el 95 o antes del 70
  for (const dato of [/605 antes de Cristo/, /del 167 al 164 antes de Cristo/, /hacia el año 95/, /antes del 70/]) assert.match(listas[2].silabo!.proposito, dato);
  // la geografía y la historia con sus fechas comprobadas, que son aproximadas
  for (const dato of [/440 metros/, /hacia el 1446/, /el 722/, /el 587 o 586/, /el 539/]) assert.match(listas[3].silabo!.proposito, dato);
  // la arqueología ilumina la Biblia, pero no prueba la fe
  assert.match(listas[4].silabo!.proposito, /no prueba la fe/);
  assert.match(listas[4].silabo!.proposito, /1947/);
  assert.equal(biblicos.materias.length, 5);
});

test("las doce especialidades tienen ya sus cinco materias listas", () => {
  assert.equal(ESPECIALIDADES.length, 12);
  for (const e of ESPECIALIDADES) {
    assert.equal(e.materias.length, 5, e.id);
    for (const m of e.materias) {
      assert.equal(m.disponible, true, m.id);
      assert.equal(m.lecciones.length, 6, m.id);
    }
  }
});
