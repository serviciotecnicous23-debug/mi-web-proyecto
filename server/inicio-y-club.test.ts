// «Hoy con los hermanos» del Inicio y el club de lectura (26-dic-2026): npx tsx --test server/inicio-y-club.test.ts
// Luis: la gente no sabía dónde escribir la reflexión de los «Desafíos de hoy», ni si se había marcado. Se quitaron; quedaron
// dos invitaciones que llevan al lugar exacto (orar por un hermano y contar en el club lo que Dios le habló), con su marca
// «Hecho» que pone el servidor. Casi todo se comprueba leyendo el código (no arranca nada). Si falla, mira qué se movió
// antes de cambiar esta prueba.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { permitidoEnRevision } from "./cuenta-en-revision";
import { ultimoDelDia } from "@shared/club";
import { nombreDe } from "../client/src/lib/iniciales";

const leer = (ruta: string) => readFileSync(new URL(`../client/src/${ruta}`, import.meta.url), "utf8");
const leerServidor = (ruta: string) => readFileSync(new URL(`./${ruta}`, import.meta.url), "utf8");

/** Las marcas aparecen en este orden después de `desde`. */
function enOrden(fuente: string, que: string, desde: string, partes: [marca: string, nombre: string][]) {
  const inicio = fuente.indexOf(desde);
  assert.ok(inicio >= 0, `${que}: no se encontró «${desde}»`);
  let lugar = inicio;
  let previa = "el principio";
  for (const [marca, nombre] of partes) {
    const aqui = fuente.indexOf(marca, lugar);
    assert.ok(aqui >= 0, `${que}: falta ${nombre} (${marca}) después de ${previa}`);
    lugar = aqui;
    previa = nombre;
  }
}

/** El cuerpo de una función exportada (hasta lo siguiente que se exporta). */
function cuerpoDe(fuente: string, nombre: string) {
  const m = new RegExp(`export (?:async )?function ${nombre}\\(`).exec(fuente);
  assert.ok(m, `falta ${nombre}`);
  const fin = fuente.indexOf("\nexport ", m.index + 1);
  return fuente.slice(m.index, fin < 0 ? undefined : fin);
}

/** Solo el texto de un envoltorio de `history` (de `history.pushState = function` hasta su `} as History["pushState"];`). */
function envoltorio(fuente: string, nombre: "pushState" | "replaceState") {
  const inicio = fuente.indexOf(`history.${nombre} = function`);
  assert.ok(inicio >= 0, `falta el envoltorio de ${nombre}`);
  const fin = fuente.indexOf(`} as History["${nombre}"];`, inicio);
  assert.ok(fin > inicio, `no se encontró dónde termina el envoltorio de ${nombre}`);
  return fuente.slice(inicio, fin);
}

/** El cuerpo de una ruta del servidor, desde su `app.post(` hasta el cierre de la ruta. */
function rutaDe(fuente: string, marca: string) {
  const inicio = fuente.indexOf(marca);
  assert.ok(inicio >= 0, `falta la ruta ${marca}`);
  return fuente.slice(inicio, fuente.indexOf("\n  });", inicio));
}

const SIN_APROBAR = /if \(!req\.user!\.isActive\) return res\.sendStatus\(403\);/;

test("ultimoDelDia: el capítulo leído hoy más tarde; null si hoy no leyó", () => {
  const l = (book: string, chapter: number, readOn: string, hora: string | null) => ({ book, chapter, readOn, createdAt: hora ? new Date(`${readOn}T${hora}:00Z`) : null });
  assert.equal(ultimoDelDia([], "2026-12-26"), null);
  assert.equal(ultimoDelDia([l("Juan", 3, "2026-12-25", "23:50")], "2026-12-26"), null);
  const hoy = [l("Juan", 3, "2026-12-26", "09:00"), l("Salmos", 23, "2026-12-26", "18:30"), l("Juan", 4, "2026-12-26", "12:00"), l("Hechos", 1, "2026-12-25", "23:59")];
  assert.deepEqual(ultimoDelDia(hoy, "2026-12-26"), { book: "Salmos", chapter: 23 });
  // devuelve solo el capítulo (nada de la fila: ni la hora ni de quién es)
  assert.deepEqual(Object.keys(ultimoDelDia(hoy, "2026-12-26") ?? {}).sort(), ["book", "chapter"]);
  // una fila sin hora cuenta como la más temprana del día
  assert.deepEqual(ultimoDelDia([l("Juan", 3, "2026-12-26", null), l("Juan", 4, "2026-12-26", "08:00")], "2026-12-26"), { book: "Juan", chapter: 4 });
});

test("el Inicio: la lectura de hoy y, enseguida, «Hoy con los hermanos»; ya no están los «Desafíos de hoy»", () => {
  const f = leer("components/home/MemberToday.tsx");
  enOrden(f, "MemberToday.tsx", "export function MemberToday(", [
    ["<SiguientePaso", "el siguiente paso en la academia"],
    ["<Lectura", "la lectura de hoy"],
    ["<HoyConLosHermanos", "«Hoy con los hermanos»"],
    ['id="hoy-agenda"', "«Próximas actividades»"],
  ]);
  assert.doesNotMatch(f, /\.daily\b/, "el Inicio ya no muestra los desafíos de antes (club.daily)");
  assert.doesNotMatch(f, />Desafíos de hoy</);
  assert.doesNotMatch(f, /function Desafios\b/);
  // cada invitación lleva al lugar exacto, y la marca «Hecho» a donde se ve lo que hizo
  assert.ok(f.includes('href="/oracion#muro"'), "«Ora por alguien» lleva al muro de oración");
  assert.ok(f.includes('href="/biblioteca?tab=club&escribir=1"'), "«¿Qué te habló Dios hoy?» abre la ventana para compartir");
  assert.ok(f.includes('href="/biblioteca?tab=club#reflexiones"'), "«Hoy compartiste con el club» lleva a las reflexiones");
  assert.ok(f.includes("club.comunidadHoy"), "lo hecho lo dice el servidor");
  // la tarjeta solo para cuentas aprobadas (abajo: el servidor no deja orar ni escribir a una cuenta en revisión)
  assert.ok(f.includes("{active && club && <HoyConLosHermanos"), "la tarjeta solo sale con la cuenta aprobada");
  // «Ya leíste hoy» en un plan al ritmo de cada quien
  assert.match(f, /plan\?\.estado === "a-su-ritmo" && club\.streak\.readToday \? "Ya leíste hoy"/);
});

test("el club: sin «Desafíos de hoy»; la ventana para compartir propone lo que leyó hoy", () => {
  const f = leer("components/biblioteca/club.tsx");
  assert.doesNotMatch(f, /\.daily\b/, "el club ya no muestra los desafíos de antes (s.daily)");
  assert.doesNotMatch(f, /function DeHoy\b/);
  assert.ok(f.includes("s.leidoHoy ?? s.suggested"), "propone el capítulo leído hoy y, si no leyó, el sugerido");
  assert.ok(f.includes('id="reflexiones"'), "las reflexiones tienen su ancla");
  assert.ok(f.includes("useBajarAlAncla("), "con #reflexiones baja hasta ellas");
  // el nombre sale con el nombreDe de la comunidad (uno solo para toda la web): nunca un correo
  assert.ok(f.includes('import { nombreDe } from "@/lib/iniciales";'));
  assert.doesNotMatch(f, /const nombreDe = /);
  assert.ok(leer("components/comunidad/cita.tsx").includes('export { nombreDe } from "@/lib/iniciales";'), "la comunidad usa el mismo");
  // lo que lee quien todavía no entra al club (sin cuenta o en revisión): lo que de verdad tiene, sin los desafíos de antes
  const puerta = leer("pages/biblioteca.tsx");
  assert.ok(puerta.includes('club: ["Club de lectura", "Tu racha de días, los desafíos del club para leer con otros hermanos, el versículo de la semana y el muro de reflexiones."]'));
  assert.doesNotMatch(puerta, /se completan solos/);
});

test("nombreDe (el del club y el de la comunidad): el nombre para mostrar, nunca un correo", () => {
  assert.equal(nombreDe({ displayName: "Ana Pérez", username: "ana" }), "Ana Pérez");
  assert.equal(nombreDe({ displayName: null, username: "ana" }), "ana");
  assert.equal(nombreDe({ displayName: "", username: "ana@correo.com" }), "Miembro");
  assert.equal(nombreDe(null), "Miembro");
});

test("?escribir=1: primero se limpia la dirección y después se abre la ventana (así el botón atrás la cierra)", () => {
  enOrden(leer("components/biblioteca/club.tsx"), "club.tsx", "export function Club(", [
    ["if (!escribirAlEntrar || !listo) return;", "esperar al club"],
    ["alLimpiar?.();", "quitar ?escribir=1 de la dirección"],
    ["setEscribe(true);", "abrir la ventana"],
    ["useBajarAlAncla(listo)", "bajar al ancla"],
    ["if (isPending) return", "lo que se ve mientras carga (los ganchos van antes)"],
  ]);
  const pagina = leer("pages/biblioteca.tsx");
  assert.ok(pagina.includes('escribirAlEntrar={q.get("escribir") === "1"}'));
  assert.ok(pagina.includes('alLimpiar={() => navegar("/biblioteca?tab=club", { replace: true })}'), "se reemplaza la entrada: no se suma otra");
});

test("el muro de oración tiene su ancla y baja hasta él", () => {
  const f = leer("pages/oracion.tsx");
  assert.ok(f.includes('<div id="muro" className="or-muro">'));
  assert.ok(f.includes("useBajarAlAncla("));
  assert.ok(leer("lib/navegacion.ts").includes("export function useBajarAlAncla("), "la misma de la academia, en la navegación común");
});

test("el ancla baja una sola vez por entrada del historial: al volver con atrás, la página queda donde estaba", () => {
  // (del club se va al lector y se vuelve con atrás a /biblioteca?tab=club#reflexiones; de /oracion#muro, a otra página y de vuelta)
  enOrden(cuerpoDe(leer("lib/navegacion.ts"), "useBajarAlAncla"), "useBajarAlAncla", "export function useBajarAlAncla(", [
    ["const marca = `${claveDe(history.state)", "la marca de esta entrada del historial"],
    ["if (anclasHechas.has(marca) || volvioASuLugar()) return;", "si ya bajó en esta entrada, o se volvió a ella y quedó donde estaba, no baja"],
    ["anclasHechas.add(marca);", "anotar que ya bajó"],
    ["scrollIntoView(", "bajar"],
  ]);
});

test("la Biblioteca: al volver con atrás del lector al club (la misma ruta), queda donde estaba", () => {
  // El enrutador dibuja la vista apenas llega el popstate. Un aviso de popstate propio de la página llegaba tarde (ya estaba
  // dibujada arriba) y se perdía el lugar. Lo sabe lib/navegacion.ts, cuyo aviso corre antes que los del enrutador.
  const nav = leer("lib/navegacion.ts");
  // (cada uno en su propio texto: si se buscara hasta el final del archivo, la línea de replaceState taparía la de pushState)
  assert.ok(envoltorio(nav, "pushState").includes("porHistorial = false;"), "pushState lo quita");
  assert.ok(envoltorio(nav, "replaceState").includes("porHistorial = false;"), "replaceState lo quita");
  enOrden(nav, "navegacion.ts", '"popstate",', [
    ["if (k0 && pila[idx]?.k === k0) return;", "el aviso hecho a mano tras pushState no cuenta"],
    ["porHistorial = true;", "atrás o adelante lo pone"],
  ]);
  assert.ok(nav.includes("export const llegoPorHistorial = (): boolean => porHistorial;"));
  const biblioteca = leer("pages/biblioteca.tsx");
  assert.ok(!biblioteca.includes('addEventListener("popstate"'), "sin aviso de popstate propio: llega tarde");
  assert.ok(biblioteca.includes("top: llegoPorHistorial() ? alturas.current[vista] ?? 0 : 0"), "al volver, la altura de esa vista; al abrir algo nuevo, arriba");
});

test("una página que tarda en cargar: queda dicho cómo se llegó, pero una vuelta que nadie dejó a su altura no quedó en su lugar", () => {
  // La llegada nueva tiene que quedar dicha (si no, /oracion#muro abierto desde el Inicio no bajaba al cargar despacio), y la
  // vuelta también: la práctica final y el repaso con el tutor no se abren solos al volver a ellos con atrás (#308). Pero una
  // vuelta o recarga que nadie dejó a su altura no «quedó donde estaba»: la lección sigue ofreciendo «Seguir donde ibas».
  const nav = leer("lib/navegacion.ts");
  const programar = nav.slice(nav.indexOf("function programar("), nav.indexOf("\n}", nav.indexOf("function programar(")));
  enOrden(programar, "programar", "soltar = window.setTimeout(", [
    ["if (pendiente) {", "si nadie la tomó"],
    ["ultimo = pendiente.modo;", "queda dicho cómo se llegó, también la vuelta"],
    ["enSuLugar = false;", "pero nadie la dejó a su altura"],
  ]);
  assert.ok(cuerpoDe(nav, "useMemoriaDeScroll").includes('enSuLugar = p.modo !== "push";'), "la página que la toma sí la deja en su lugar");
  assert.ok(nav.includes('export const llegoVolviendo = (): boolean => ultimo === "pop" || ultimo === "volver";'));
  assert.ok(nav.includes("export const volvioASuLugar = (): boolean => llegoVolviendo() && enSuLugar;"));
  // quién pregunta qué
  assert.ok(leer("components/academia/seguir-donde-ibas.tsx").includes("if (!leccionId || !listo || volvioASuLugar()) return;"), "la lección: solo si quedó donde estaba");
  for (const p of ["pages/academia-practicar-sesion.tsx", "pages/academia-tutor-repaso.tsx"]) {
    assert.ok(leer(p).includes("if (llegoVolviendo()) setEnPausa(true);"), `${p}: con atrás, en pausa aunque haya tardado en cargar`);
  }
});

test("en las tarjetas naranjas el foco del teclado se ve (blanco sobre el naranja)", () => {
  // la de la lectura del Inicio y la de «Crea tu cuenta» de «Más» (pages/mas.tsx), con el mismo degradado
  const css = leer("components/home/inicio.css");
  enOrden(css, "inicio.css", ".hy :is(a,button):focus-visible{", [[":is(.hy-lectura,.hy-invita) :is(a,button):focus-visible{outline-color:#fff}", "el foco blanco de las tarjetas, después del general"]]);
  assert.ok(leer("pages/mas.tsx").includes('<section className="hy-invita"'), "la tarjeta de «Más» usa esa clase");
});

test("el saludo del Inicio nunca dice un correo, y el nombre no pasa por el traductor", () => {
  const f = leer("components/home/MemberToday.tsx");
  assert.ok(f.includes('const nombre = cuenta.includes("@") ? "" : cuenta.split(/\\s+/)[0];'), "con el correo de usuario, solo «Buenos días»");
  assert.ok(f.includes('<span translate="no">{nombre}</span>'));
});

test("la marca llega al momento: orar, publicar, comentar y borrar vuelven a pedir el resumen del club", () => {
  const f = leer("hooks/use-users.ts");
  assert.ok(f.includes('const RESUMEN_DEL_CLUB = "/api/club/summary";'));
  for (const gancho of ["useCreateReadingClubPost", "useDeleteReadingClubPost", "useCreateReadingClubComment", "useDeleteReadingClubComment"]) {
    assert.ok(cuerpoDe(f, gancho).includes("queryKey: [RESUMEN_DEL_CLUB]"), `${gancho} no vuelve a pedir el resumen del club`);
  }
  assert.ok(leer("components/oracion/api-oracion.ts").includes('queryKey: ["/api/club/summary"]'), "orar por alguien vuelve a pedir el resumen");
});

test("al guardar una nota se dice que quedó guardada y dónde", () => {
  const nota = cuerpoDe(leer("components/biblioteca/datos.ts"), "useNota");
  assert.ok(nota.includes('title: "Nota guardada"'));
  assert.ok(nota.includes("if (texto) toast("), "al borrarla (texto vacío) no dice «Nota guardada»");
});

test("el servidor: «Hoy con los hermanos» con las reglas de siempre, y todavía manda `daily` a las pestañas viejas", () => {
  const f = leerServidor("club.ts");
  assert.match(f, /comunidadHoy: \{ oro: prayedToday, compartio: postToday\.length > 0 \|\| commentToday\.length > 0 \}/);
  assert.match(f, /const leidoHoy = ultimoDelDia\(reads\.filter\(\(r\) => r\.userId === userId\), today\);/);
  assert.match(f, /\n {4}daily,\r?\n/, "las pestañas abiertas con la versión anterior leen club.daily: se quita en la entrega siguiente");
  assert.ok(cuerpoDe(leerServidor("prayer-wall.ts"), "prayedForOthersToday").includes("ne(prayerRequests.userId, userId)"), "cuenta orar por la petición de otro, no por la propia");
});

test("una cuenta en revisión no puede orar en el muro ni escribir en el club: el Inicio no la invita", () => {
  for (const ruta of ["/api/prayer-requests/7/pray", "/api/prayer-requests", "/api/reading-club", "/api/reading-club/7/comments", "/api/reading-club/7/like"]) {
    assert.equal(permitidoEnRevision("POST", ruta), false, `POST ${ruta}`);
  }
  const muro = leerServidor("prayer-wall.ts");
  assert.match(rutaDe(muro, 'app.post("/api/prayer-requests/:id/pray"'), SIN_APROBAR, "orar pide la cuenta aprobada");
  assert.match(rutaDe(muro, 'app.get("/api/prayer-requests"'), SIN_APROBAR, "ver el muro pide la cuenta aprobada");
  const rutas = leerServidor("routes.ts");
  assert.match(rutaDe(rutas, "app.post(api.readingClub.create.path"), SIN_APROBAR, "publicar en el club pide la cuenta aprobada");
  assert.match(rutaDe(rutas, "app.post(api.readingClub.createComment.path"), SIN_APROBAR, "comentar en el club pide la cuenta aprobada");
});
