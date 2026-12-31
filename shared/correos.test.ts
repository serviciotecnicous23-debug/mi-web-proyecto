// Los correos listos: por dónde va cada persona, qué correo le toca, qué dice y adónde lleva.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { ESTADOS_APP, RUTA_APP, RUTA_DESCARGAR, type EstadoApp, type PruebaDePersona } from "./app-movil";
import { NIVELES, leccionPorId, materiaPorId, todasLasMaterias } from "./academia";
import { inicioCon } from "./academia-inicio";
import { esc, htmlDeCorreo, textoDeCorreo } from "./correo-html";
import {
  CORREOS_POR_DIA, DESTINOS, DIAS_PAUSA, DIAS_RECIENTE, ERRORES_AVISAR, GRUPOS_APP, GRUPOS_CORREO, HASTA, LIMITES_CORREO, MAXIMO_DE_INVITACIONES, MAXIMO_POR_ENVIO, NOMBRE_ETAPA, PLANTILLAS_CORREO, RUTA_INSCRIPCION,
  armarCorreo, caminoDe, correoQueLeToca, correosPara, destinoFinal, destinoValido, enlaceDe, etapaDe, horaDelCupo, llavesDesconocidas, logroDe, maximoDe, motivoDelFallo, noLeSirve,
  noSePuedeEscribir, nombreCorto, personasDelGrupo, plantillaDe, porEnvio, repartir, resultadoDe, rutaDe, textoWhatsapp, yaLoRecibio,
  type CorreoEnviado, type DestinoId, type EtapaPersona, type PersonaCorreo, type PlantillaId,
} from "./correos";

const BASE = "https://ejemplo.test";
const DIA = 86_400_000;
const hace = (dias: number) => new Date(Date.now() - dias * DIA).toISOString();
const m1 = NIVELES[0].materias[0];

const persona = (x: Partial<PersonaCorreo> = {}): PersonaCorreo => ({
  id: 7, nombre: "María Fernanda López", usuario: "maria", correo: `maria-${x.id ?? 7}@ejemplo.test`, telefono: null, pais: null, avatar: null, verificada: true, aprobada: true,
  administra: false, desde: hace(60), etapa: "sin-inscribirse", materia: null, leccion: null, lecciones: 0, aprobadas: 0, dias: null, errores: 0, recordatorios: true, invitaciones: true, recibidos: {},
  app: { estado: "apagada", abierta: null, prueba: "no", usa: false, gmail: null }, ...x,
});
const materia = { id: m1.id, titulo: m1.titulo, hechas: 0, lecciones: m1.lecciones.length };
const leccion = { id: m1.lecciones[0].id, titulo: m1.lecciones[0].titulo, n: 1 };

/** Una persona de cada etapa, como las arma el servidor. */
const POR_ETAPA: Record<EtapaPersona, PersonaCorreo> = {
  "sin-inscribirse": persona(),
  "sin-materia": persona({ etapa: "sin-materia", materia, dias: 1 }),
  "sin-empezar": persona({ etapa: "sin-empezar", materia, leccion, dias: 1 }),
  estudiando: persona({ etapa: "estudiando", materia: { ...materia, hechas: 2 }, leccion, lecciones: 2, dias: 0 }),
  "en-pausa": persona({ etapa: "en-pausa", materia: { ...materia, hechas: 2 }, leccion, lecciones: 2, dias: 15 }),
  examen: persona({ etapa: "examen", materia: { ...materia, hechas: materia.lecciones }, lecciones: materia.lecciones, dias: 2 }),
  "otra-materia": persona({ etapa: "otra-materia", materia, lecciones: materia.lecciones, aprobadas: 1, dias: 3 }),
  aparte: persona({ etapa: "aparte", lecciones: 9, aprobadas: 2, dias: 80 }),
};
/** Las mismas, con y sin la cuenta aprobada, el correo confirmado y errores por reparar, y de cuenta nueva o vieja. */
const TODAS = Object.values(POR_ETAPA).flatMap((p) =>
  [true, false].flatMap((aprobada) => [true, false].flatMap((verificada) => [0, 1, 5].flatMap((errores) => [1, 60].map((d) => ({ ...p, aprobada, verificada, errores: p.lecciones ? errores : 0, desde: hace(d) }))))),
);

test("cada persona está en la parte del camino que le corresponde", () => {
  const base = { matricula: "AF-1", ficha: true, materias: [], vistas: [] };
  const etapa = (d: Parameters<typeof inicioCon>[0], estatus: string | null = "activo", dias: number | null = 0) => etapaDe({ inicio: inicioCon(d), estatus, dias });
  const cursa = [{ materia_id: m1.id, estado: "en-curso", inicio_at: new Date() }];
  const vistas = (n: number) => m1.lecciones.slice(0, n).map((l) => ({ leccion_id: l.id, vista_at: new Date(), completada_at: new Date() }));

  assert.equal(etapa({ ...base, matricula: null, ficha: false }, null, null), "sin-inscribirse");
  assert.equal(etapa({ ...base, ficha: false }), "sin-inscribirse", "con matrícula y sin ficha le falta completar la inscripción");
  assert.equal(etapa(base), "sin-materia");
  assert.equal(etapa({ ...base, materias: cursa }), "sin-empezar");
  assert.equal(etapa({ ...base, materias: cursa, vistas: vistas(1) }), "estudiando");
  assert.equal(etapa({ ...base, materias: cursa, vistas: vistas(1) }, "activo", DIAS_PAUSA - 1), "estudiando");
  assert.equal(etapa({ ...base, materias: cursa, vistas: vistas(1) }, "activo", DIAS_PAUSA), "en-pausa");
  assert.equal(etapa({ ...base, materias: cursa, vistas: vistas(m1.lecciones.length) }), "examen");
  assert.equal(etapa({ ...base, materias: [{ materia_id: m1.id, estado: "aprobada", inicio_at: new Date() }] }), "otra-materia");
  for (const estatus of ["retirado", "pausa", "egresado", "graduado"]) assert.equal(etapa({ ...base, materias: cursa, vistas: vistas(1) }, estatus, 40), "aparte");
  // quien ya aprobó todo lo que hay no tiene un paso pendiente
  const todas = todasLasMaterias().map((m) => ({ materia_id: m.id, estado: "aprobada", inicio_at: new Date() }));
  assert.equal(etapa({ ...base, materias: todas }), "aparte");
});

test("a cada persona le toca un correo que le sirve, y su botón lleva a su próximo paso", () => {
  for (const p of TODAS) {
    const toca = correoQueLeToca(p);
    assert.equal(noLeSirve(toca, p), null, `${p.etapa}: ${toca}`);
    assert.equal(correosPara(p)[0], toca);
    assert.equal(new Set(correosPara(p)).size, correosPara(p).length, "sin repetir");
  }
  const de = (etapa: EtapaPersona, x: Partial<PersonaCorreo> = {}) => correoQueLeToca({ ...POR_ETAPA[etapa], ...x });
  assert.equal(de("sin-inscribirse"), "inscribete");
  assert.equal(de("sin-inscribirse", { desde: hace(1) }), "aprobada-academia", "recién aprobada: lo que pidió Luis");
  assert.equal(de("sin-inscribirse", { desde: hace(1), recibidos: { "aprobada-academia": hace(1) } }), "inscribete", "ya lo recibió: el recordatorio");
  assert.equal(de("sin-inscribirse", { desde: hace(1), aprobada: false }), "bienvenida");
  assert.equal(de("sin-inscribirse", { desde: hace(DIAS_RECIENTE + 1), aprobada: false }), "inscribete");
  assert.equal(de("sin-materia"), "primera-materia");
  assert.equal(de("sin-empezar"), "primera-leccion");
  assert.equal(de("en-pausa"), "te-extranamos");
  assert.equal(de("examen"), "examen");
  assert.equal(de("estudiando", { errores: ERRORES_AVISAR }), "errores");
  assert.equal(de("estudiando"), "felicitaciones");

  assert.equal(rutaDe("siguiente", POR_ETAPA["sin-inscribirse"]), RUTA_INSCRIPCION);
  assert.equal(rutaDe("siguiente", POR_ETAPA["sin-materia"]), "/academia/salon");
  assert.equal(rutaDe("siguiente", POR_ETAPA["en-pausa"]), `/academia/leccion/${leccion.id}`);
  assert.equal(rutaDe("siguiente", POR_ETAPA.examen), `/academia/materia/${m1.id}`);
});

test("ningún correo sale con datos por completar ni con frases a medias", () => {
  for (const p of TODAS) {
    for (const id of correosPara(p)) {
      if (id === "propio") continue;
      const t = plantillaDe(id)!;
      const c = armarCorreo(t, p, BASE, {}, { personal: `${BASE}/verificar-email?token=abc`, baja: `${BASE}/baja` });
      const todo = `${c.asunto}\n${textoDeCorreo(c, BASE)}`;
      assert.ok(c.asunto && c.titulo && c.parrafos.length >= 2, `${id}: le falta una parte`);
      assert.ok(c.asunto.length <= 78, `${id}: el asunto no cabe en el teléfono (${c.asunto.length})`);
      assert.doesNotMatch(todo, /[{}]|undefined|null|NaN|\b0 lecciones/, `${id} en ${p.etapa}: ${todo}`);
      assert.doesNotMatch(todo, /\b1 (lecciones|días|preguntas|materias)\b/, `${id} en ${p.etapa}: singular`);
      assert.ok(c.boton?.enlace.startsWith(`${BASE}/`), `${id}: sin su enlace`);
      assert.equal(!!c.baja, t.recordatorio, `${id}: solo los recordatorios se pueden dejar de recibir`);
      assert.doesNotMatch(todo, /(?<!la )\bbienvenid[oa]s?\b|\binscrit[oa]\b(?! en)|\bquerid[oa]\b/i, `${id}: que sirva para hombres y mujeres`);
    }
  }
});

test("los correos de la aplicación: a cada quien, solo el que es verdad para esa persona", () => {
  const hace = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString();
  const con = (estado: EstadoApp, prueba: PruebaDePersona, usa = false, x: Partial<PersonaCorreo> = {}) => persona({ app: { estado, abierta: hace(3), prueba, usa, gmail: null }, ...x });
  const leSirven = (p: PersonaCorreo) => correosPara(p).filter((id) => plantillaDe(id)!.grupo === "app");
  assert.deepEqual(leSirven(con("prueba", "no")), ["app-probar"]);
  assert.deepEqual(leSirven(con("prueba", "anotada")), [], "falta que la agreguen en Google Play: todavía no puede instalarla");
  assert.deepEqual(leSirven(con("prueba", "agregada")), ["app-instalar"]);
  const enRevision = persona({ app: { estado: "prueba", abierta: null, prueba: "agregada", usa: false, gmail: null } });
  assert.deepEqual(leSirven(enRevision), [], "Google todavía la está revisando: no la podría instalar");
  assert.match(noLeSirve("app-instalar", enRevision)!, /revisando/);
  const recibido = (dias: number) => yaLoRecibio("app-instalar", con("prueba", "agregada", false, { recibidos: { "app-instalar": hace(dias) } }));
  assert.deepEqual([recibido(4), recibido(1)], [false, true], "el que le llegó antes de la aprobación no le sirvió: se le vuelve a escribir");
  assert.deepEqual(leSirven(con("prueba", "agregada", true)), [], "ya la abrió");
  for (const prueba of ["no", "anotada", "agregada"] as const) {
    assert.deepEqual(leSirven(con("publicada", prueba)), ["app-descargar"]);
    assert.deepEqual(leSirven(con("publicada", prueba, true)), [], "a quien la tiene no se le invita");
    assert.deepEqual(leSirven(con("apagada", prueba)), [], "si no se ofrece, no se invita");
  }

  for (const t of PLANTILLAS_CORREO.filter((x) => x.grupo === "app")) {
    const c = armarCorreo(t, POR_ETAPA["sin-inscribirse"], BASE, {}, { baja: `${BASE}/baja` });
    const html = htmlDeCorreo(c, BASE);
    const texto = textoDeCorreo(c, BASE);
    assert.ok(c.asunto.length <= 78 && c.parrafos.length >= 2, t.id);
    assert.doesNotMatch(texto, /[{}]|undefined|null|(?<!la )\bbienvenid[oa]s?\b|\binscrit[oa]\b|\bquerid[oa]\b|\bprobador/i, t.id);
    // arriba, su portada: con el texto que ve quien no carga las imágenes, y guardada en la web
    assert.ok(t.imagen && html.includes(`src="${BASE}${t.imagen.ruta}"`) && html.includes(`alt="${t.imagen.alt}"`), t.id);
    assert.ok(existsSync(`client/public${t.imagen!.ruta}`), t.imagen!.ruta);
    // la prueba pide saber quién es (el correo va en su cuenta); descargarla, no
    assert.equal(c.boton?.enlace, t.id === "app-descargar" ? `${BASE}${RUTA_DESCARGAR}` : t.id === "app-instalar" ? `${BASE}/aplicacion?instalar=1` : `${BASE}/login?redirect=${encodeURIComponent(RUTA_APP)}`, t.id);
    assert.equal(maximoDe(t.id), MAXIMO_DE_INVITACIONES);
  }
  // el servicio gratis da 100 al día y de ahí salen también las contraseñas de los demás
  assert.ok(MAXIMO_POR_ENVIO <= HASTA.grupo && MAXIMO_DE_INVITACIONES <= HASTA.grupo && maximoDe("inscribete") === MAXIMO_POR_ENVIO);
  assert.ok(HASTA.grupo < HASTA.aviso && HASTA.aviso < CORREOS_POR_DIA);

  // los grupos: cada persona está como mucho en uno, y el correo del grupo les sirve a todos
  const gente = ESTADOS_APP.flatMap((estado) => (["no", "anotada", "agregada"] as const).flatMap((prueba) => [true, false].map((usa) => con(estado, prueba, usa)))).map((p, i) => ({ ...p, id: i + 1 }));
  const vistos = GRUPOS_APP.flatMap((g) => {
    const suyos = personasDelGrupo(g.id, gente);
    assert.ok(suyos.length > 0, g.id);
    for (const p of suyos) assert.equal(noLeSirve(g.plantilla, p), null, g.id);
    return suyos.map((p) => p.id);
  });
  assert.equal(new Set(vistos).size, vistos.length);
  assert.equal(personasDelGrupo("app-probar", [con("prueba", "no", false, { administra: true })]).length, 0);

  // una invitación no se le repite a un grupo antes de dos semanas; el aviso de que ya puede instalarla llega siempre
  const invitada = (dias: number, id = 1) => con("prueba", "no", false, { id, recibidos: { "app-probar": hace(dias) } });
  assert.deepEqual(repartir("app-probar", [invitada(13, 1), invitada(15, 2)]).van.map((p) => p.id), [2]);
  assert.equal(noSePuedeEscribir("app-instalar", con("prueba", "agregada", false, { recordatorios: false, invitaciones: false })), null);
  assert.ok(noSePuedeEscribir("app-probar", con("prueba", "no", false, { invitaciones: false })), "lo pidió con otra cuenta de su mismo correo");
});

test("un solo error y un solo logro se dicen en singular", () => {
  const p = { ...POR_ETAPA["en-pausa"], errores: 1, lecciones: 1, dias: 1 };
  assert.match(armarCorreo(plantillaDe("errores")!, p, BASE).parrafos[0], /quedó 1 pregunta por repasar\. Bernabé, tu tutor, te la explica, y al corregirla sumas puntos/);
  assert.equal(logroDe(p), "completaste tu primera lección");
  assert.equal(logroDe({ lecciones: 9, aprobadas: 1 }), "aprobaste tu primera materia");
  assert.equal(logroDe({ lecciones: 30, aprobadas: 4 }), "aprobaste 4 materias");
});

test("cada grupo se escribe con un correo que les sirve a todos sus integrantes", () => {
  const personas = TODAS.map((p, i) => ({ ...p, id: i + 1 }));
  for (const g of GRUPOS_CORREO) {
    const gente = personasDelGrupo(g.id, personas);
    assert.ok(gente.length > 0, `${g.id}: nadie de prueba`);
    for (const p of gente) assert.equal(noLeSirve(g.plantilla, p), null, `${g.id}: ${p.etapa}`);
  }
  // la Administración no entra en los grupos ni en el camino
  const jefe = persona({ id: 999, administra: true });
  assert.equal(personasDelGrupo("sin-inscribirse", [jefe]).length, 0);
  assert.equal(caminoDe([jefe])[0].n, 0);
});

test("el camino va de más a menos, y nadie se cuenta dos veces", () => {
  const camino = caminoDe(Object.values(POR_ETAPA));
  assert.deepEqual(camino.map((x) => x.n), [8, 7, 6, 5, 2]);
  assert.equal(camino[0].pct, 100);
  for (let i = 1; i < camino.length; i++) assert.ok(camino[i].n <= camino[i - 1].n);
  assert.deepEqual(caminoDe([]).map((x) => x.pct), [0, 0, 0, 0, 0]);
});

test("a quién se le envía: sin correo, sin querer recordatorios o recién escrito queda fuera, con su porqué", () => {
  const a = persona({ id: 1 });
  const sinCorreo = persona({ id: 2, correo: null });
  const noQuiere = persona({ id: 3, recordatorios: false, invitaciones: false });
  const yaInscrita = { ...POR_ETAPA.estudiando, id: 4 };
  const ayer = persona({ id: 5, recibidos: { inscribete: hace(1) } });
  const { van, fuera } = repartir("inscribete", [a, sinCorreo, noQuiere, yaInscrita, ayer]);
  assert.deepEqual(van.map((p) => p.id), [1]);
  assert.deepEqual(fuera.map((x) => x.motivo), [
    "No tiene correo en su cuenta.", "Pidió no recibir recordatorios por correo.", "Ya se inscribió en la academia.", "Lo recibió hace menos de 3 días.",
  ]);
  // a una sola persona se le puede repetir, menos si es el mismo toque dos veces
  assert.equal(repartir("inscribete", [ayer]).van.length, 1);
  assert.equal(repartir("inscribete", [persona({ recibidos: { inscribete: new Date().toISOString() } })]).van.length, 0);
  // los correos de su cuenta le llegan aunque no quiera recordatorios
  for (const t of PLANTILLAS_CORREO) assert.equal(noSePuedeEscribir(t.id, noQuiere) === null, !t.recordatorio, t.id);
  assert.equal(yaLoRecibio("inscribete", ayer, 3), true);
  assert.equal(yaLoRecibio("inscribete", ayer, 0.5), false);
});

test("una invitación general llega una vez por correo; lo de cada alumno, a cada cuenta", () => {
  const casa = (id: number, x: Partial<PersonaCorreo> = {}) => persona({ id, correo: "Casa@ejemplo.test", ...x });
  const van = (plantilla: PlantillaId, gente: PersonaCorreo[]) => repartir(plantilla, gente).van.map((p) => p.id);
  assert.deepEqual(PLANTILLAS_CORREO.filter((t) => t.unoPorCorreo).map((t) => t.id), ["inscribete", "app-probar", "app-instalar", "app-descargar"]);

  const { van: una, fuera } = repartir("inscribete", [casa(1, { verificada: false, desde: hace(90) }), casa(2, { desde: hace(5) }), casa(3, { correo: " casa@EJEMPLO.test ", desde: hace(50) }), persona({ id: 4 })]);
  assert.deepEqual(una.map((p) => p.id), [3, 4], "la confirmada antes que la más vieja, y de las confirmadas la más vieja");
  assert.deepEqual(fuera.map((x) => [x.id, x.motivo]), [[1, "Comparte el correo con otra cuenta de la lista."], [2, "Comparte el correo con otra cuenta de la lista."]]);
  // la que no lo necesita no le quita su lugar a la otra
  assert.deepEqual(van("inscribete", [{ ...casa(1), etapa: "estudiando" }, casa(2)]), [2]);

  const app = (estado: EstadoApp, gmail: string): Partial<PersonaCorreo> => ({ app: { estado, abierta: hace(3), prueba: estado === "prueba" ? "agregada" : "no", usa: false, gmail } });
  assert.deepEqual(van("app-descargar", [casa(1, app("publicada", "a@gmail.com")), casa(2, { ...app("publicada", "b@gmail.com"), etapa: "estudiando", verificada: false })]), [2], "primero la inscrita");
  assert.deepEqual(van("app-instalar", [casa(1, app("prueba", "a@gmail.com")), casa(2, app("prueba", "a@gmail.com"))]), [1]);
  assert.deepEqual(van("app-instalar", [casa(1, app("prueba", "a@gmail.com")), casa(2, app("prueba", "b@gmail.com"))]), [1, 2], "cada una entra con su correo de Google");

  // dos hermanos con el mismo correo: su avance, su confirmación y lo que se escribe a mano van a cada cuenta
  const hermanos = (x: Partial<PersonaCorreo>) => [casa(1, x), casa(2, x)];
  assert.deepEqual(van("sigue", hermanos({ etapa: "en-pausa", materia, leccion, dias: 15 })), [1, 2]);
  assert.deepEqual(van("verificar", hermanos({ verificada: false })), [1, 2]);
  assert.deepEqual(van("propio", hermanos({})), [1, 2]);
});

test("los enlaces personales nunca van por WhatsApp ni los puede llevar otro correo", () => {
  for (const t of PLANTILLAS_CORREO) {
    const c = armarCorreo(t, POR_ETAPA["en-pausa"], BASE, { asunto: "Hola", texto: "Un texto" }, { personal: `${BASE}/reset-password?token=SECRETO` });
    const wa = textoWhatsapp(c, BASE, t.id);
    assert.doesNotMatch(wa ?? "", /SECRETO|token=/, t.id);
    assert.equal(wa === null, t.id === "verificar");
    for (const pedido of ["clave", "verificar"] as DestinoId[]) assert.equal(destinoFinal(t, pedido), t.destino, `${t.id} no puede llevar un enlace de ${pedido}`);
  }
  for (const id of ["clave", "verificar"] as PlantillaId[]) assert.equal(destinoFinal(plantillaDe(id)!, "salon"), id, "el suyo no se cambia");
});

test("el botón solo lleva a páginas de la web", () => {
  const materias = { has: (id: string) => !!materiaPorId(id) };
  for (const d of DESTINOS) assert.ok(destinoValido(d.id, materias), d.id);
  assert.ok(destinoValido(`materia:${m1.id}`, materias));
  for (const malo of ["materia:no-existe", "https://otro.sitio", "//otro.sitio", "javascript:alert(1)", "", null, 7, {}]) assert.equal(destinoValido(malo, materias), false, String(malo));
  // lo que pide cuenta pasa por la entrada, que con la sesión abierta sigue de una vez
  assert.equal(enlaceDe(RUTA_INSCRIPCION, BASE), `${BASE}/login?redirect=%2Facademia%2Finscripcion%3Fempezar%3D1`);
  assert.equal(enlaceDe("/academia", BASE), `${BASE}/academia`);
  assert.equal(enlaceDe("/aplicacion?instalar=1", BASE), `${BASE}/aplicacion?instalar=1`, "para instalarla no hace falta entrar con la cuenta");
  assert.equal(armarCorreo(plantillaDe("sigue")!, POR_ETAPA.estudiando, BASE, { destino: "ninguno" }).boton, null);
  assert.equal(armarCorreo(plantillaDe("sigue")!, POR_ETAPA.estudiando, BASE, { destino: `materia:${m1.id}` }).boton?.texto, "Ver la materia");
});

test("un nombre o un texto con código se ve como texto", () => {
  const malo = `<img src=x onerror=alert(1)>"'&`;
  const p = persona({ nombre: malo, usuario: malo });
  const c = armarCorreo(plantillaDe("propio")!, p, BASE, { asunto: `Hola ${malo}`, texto: `Mira: ${malo}\notra línea` }, { baja: `${BASE}/baja?x="><script>` });
  const html = htmlDeCorreo(c, BASE);
  assert.doesNotMatch(html, /<img src=x|<script|onerror=alert\(1\)>/);
  assert.ok(html.includes(esc(malo)));
  assert.match(html, /Mira: .*<br>otra línea/);
  // el asunto va en una sola línea: un salto no puede agregarle otra cabecera al correo
  assert.doesNotMatch(armarCorreo(plantillaDe("propio")!, p, BASE, { asunto: "Hola\r\nBcc: otro@sitio.test", texto: "x" }).asunto, /[\r\n]/);
  assert.ok(armarCorreo(plantillaDe("propio")!, p, BASE, { asunto: "a".repeat(900), texto: "x" }).asunto.length <= LIMITES_CORREO.asunto);
});

test("el saludo usa el primer nombre, con su título si lo escribió", () => {
  const casos: [string, string][] = [["María Fernanda López", "María"], ["JOSÉ PÉREZ", "José"], ["ana", "Ana"], ["Pastor Juan Rivas", "Pastor Juan"], ["pastora RUTH gómez", "Pastora Ruth"], ["DeAndre Smith", "DeAndre"], ["  Luis  ", "Luis"], ["", ""]];
  for (const [nombre, corto] of casos) assert.equal(nombreCorto(nombre), corto, nombre);
  assert.match(armarCorreo(plantillaDe("inscribete")!, persona({ nombre: "", usuario: "luzdivina" }), BASE).asunto, /^luzdivina,/, "sin nombre, su usuario");
});

test("lo que se escribe a mano: solo los datos que se pueden completar", () => {
  assert.deepEqual(llavesDesconocidas("Hola {nombre}, vas en {materia} con {apellido} y {}"), ["{apellido}", "{}"]);
  assert.deepEqual(llavesDesconocidas(PLANTILLAS_CORREO.map((t) => `${t.asunto} ${t.titulo} ${t.texto}`).join(" ")), []);
});

test("lo enviado se junta por envío y dice si la persona dio el paso", () => {
  const c = (x: Partial<CorreoEnviado>): CorreoEnviado => ({ id: 1, lote: "a", persona: { id: 1, nombre: "Ana" }, plantilla: "inscribete", asunto: "x", estado: "enviado", error: null, por: "Luis", cuando: hace(1), resultado: null, ...x });
  const envios = porEnvio([c({ id: 3, lote: "b", cuando: hace(0) }), c({ id: 1, resultado: "Se inscribió" }), c({ id: 2, estado: "fallo" }), c({ id: 4, estado: "en-cola" })]);
  assert.deepEqual(envios.map((e) => [e.lote, e.personas.length, e.enviados, e.fallos, e.enCola, e.respondieron]), [["b", 1, 1, 0, 0, 0], ["a", 3, 1, 1, 1, 1]]);
  // en un grupo, el asunto propio se muestra como se escribió y no con el nombre de una sola persona
  const propio = { plantilla: "propio" as const, asunto: "Ana, te esperamos", asuntoPropio: "{nombre}, te esperamos" };
  assert.equal(porEnvio([c(propio), c({ ...propio, id: 2 })])[0].asunto, "{nombre}, te esperamos");
  assert.equal(porEnvio([c(propio)])[0].asunto, "Ana, te esperamos");
  const nada = { inscrita: false, materia: false, leccion: false, aprobo: false, estudio: false, verificada: false, anotada: false, abrioApp: false };
  for (const t of PLANTILLAS_CORREO) assert.equal(resultadoDe(t.id, nada), null, t.id);
  assert.equal(resultadoDe("app-probar", { ...nada, anotada: true }), "Se anotó para probarla");
  for (const id of ["app-probar", "app-instalar", "app-descargar"] as const) assert.equal(resultadoDe(id, { ...nada, anotada: true, abrioApp: true }), "Abrió la aplicación");
  assert.equal(resultadoDe("aprobada-academia", { ...nada, inscrita: true }), "Se inscribió");
  assert.equal(resultadoDe("te-extranamos", { ...nada, estudio: true }), "Volvió a estudiar");
  assert.equal(resultadoDe("examen", { ...nada, aprobo: true, estudio: true }), "Aprobó");
});

test("los fallos del servicio se explican en palabras sencillas", () => {
  assert.match(motivoDelFallo("daily_quota_exceeded: You have reached your daily email quota"), /correos de hoy/);
  assert.match(motivoDelFallo("reserva del día"), /se guarda para contraseñas y cuentas nuevas\. El cupo vuelve cada día a las [67]:00 p\. m\., hora de Texas\.$/);
  // el día del servicio es el de UTC: en Texas empieza una hora más tarde en verano
  assert.equal(horaDelCupo(Date.UTC(2026, 11, 31, 15)), "6:00 p. m.");
  assert.equal(horaDelCupo(Date.UTC(2027, 6, 1, 23, 59)), "7:00 p. m.");
  assert.match(motivoDelFallo("validation_error: The ejemplo.test domain is not verified."), /configuración/);
  assert.match(motivoDelFallo("validation_error: Invalid `to` field."), /esa dirección/);
  assert.match(motivoDelFallo("timeout: el servicio de correo no respondió"), /no respondió/);
  for (const e of ["", null, undefined, "algo raro", "rate_limit_exceeded", "monthly_quota_exceeded", "se reinició", "fila llena", "invalid_api_key"]) assert.doesNotMatch(motivoDelFallo(e), /[a-z]_[a-z]/, "sin palabras del servicio");
});

test("las etapas y las plantillas tienen su nombre, y las lecciones se reconocen por su materia", () => {
  assert.equal(new Set(PLANTILLAS_CORREO.map((t) => t.id)).size, PLANTILLAS_CORREO.length);
  assert.equal(new Set(PLANTILLAS_CORREO.map((t) => t.nombre)).size, PLANTILLAS_CORREO.length);
  for (const e of Object.keys(POR_ETAPA) as EtapaPersona[]) assert.ok(NOMBRE_ETAPA[e]);
  // la consulta de server/correos.ts busca las lecciones de una materia por el comienzo de su clave
  for (const m of todasLasMaterias()) for (const l of m.lecciones) assert.ok(l.id.startsWith(`${m.id}-`) && leccionPorId(l.id)?.materia.id === m.id, l.id);
});

test("«Ya puedes instalar» dice con qué correo de Google entrar, y por WhatsApp lleva los pasos", () => {
  const p = persona({ correo: "maria@hotmail.com", app: { estado: "prueba", abierta: hace(1), prueba: "agregada", usa: false, gmail: "maria.app@gmail.com" } });
  const c = armarCorreo(plantillaDe("app-instalar")!, p, BASE);
  assert.equal(c.parrafos[1], "Entra con maria.app@gmail.com: con otra cuenta de Google no abre.");
  assert.doesNotMatch(c.parrafos.join(" "), /anotarte|[{}]/);
  assert.match(c.parrafos[2], /por lo menos 14 días/);
  const whatsapp = textoWhatsapp(c, BASE, "app-instalar")!;
  assert.ok(whatsapp.includes(`${BASE}/aplicacion?instalar=1`) && whatsapp.includes("maria.app@gmail.com"), whatsapp);
  assert.deepEqual(llavesDesconocidas("Entra con {gmail}"), []);
});
