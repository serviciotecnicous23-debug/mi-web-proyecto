// npx tsx --test client/src/idioma/traductor.test.ts
// Lo que el traductor hace con los textos sueltos (títulos, lienzos, avisos). Lo de la página se prueba en el navegador.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { CONJUNCION, pareceFecha, Traductor } from "./traductor";

function con(catalogo: Record<string, string>): Traductor {
  const t = new Traductor();
  t.cargar(catalogo);
  return t;
}

test("un texto exacto, con sus espacios de los bordes", () => {
  const t = con({ "Crear cuenta": "Create account" });
  assert.equal(t.traducir("  Crear   cuenta "), "  Create account ");
  assert.equal(t.traducir("Otra cosa"), "Otra cosa");
});

test("una frase con huecos pone los valores (y traduce los que conoce)", () => {
  const t = con({ "Lección {0} de {1}": "Lesson {0} of {1}", "Tienes {0}": "You have {0}", materias: "courses" });
  assert.equal(t.traducir("Lección 3 de 6"), "Lesson 3 of 6");
  assert.equal(t.traducir("Tienes materias"), "You have courses");
});

test("si calzan dos frases, gana la más precisa, sin importar cuál está primero en el catálogo", () => {
  const t = con({ "Llevas {0} de {1}": "Du bist bei {0} von {1}", "Llevas {0} de 100 puntos": "Du hast {0} von 100 Punkten", "{0} puntos": "{0} Punkte" });
  assert.equal(t.traducir("Llevas 8 de 100 puntos"), "Du hast 8 von 100 Punkten");
  assert.equal(t.traducir("Llevas 8 de 12"), "Du bist bei 8 von 12");
});

test("una lista armada con « y » se une con el «y» de la lengua; un título no se parte", () => {
  const t = con({ "Parte B: {0}, desde tu celular.": "Part B: {0}, from your phone.", "una respuesta corta ({0} minutos)": "a short answer ({0} minutes)", "un escrito breve ({0} minutos)": "a short essay ({0} minutes)", "Hoy: {0}": "Today: {0}", "La fe": "Faith", "las obras": "works" });
  const frase = "Parte B: una respuesta corta (6 minutos) y un escrito breve (15 minutos), desde tu celular.";
  assert.equal(t.traducir(frase), frase, "sin el «y» de la lengua se queda entera en español");
  t.lengua = "en";
  assert.equal(t.traducir(frase), "Part B: a short answer (6 minutes) and a short essay (15 minutes), from your phone.");
  assert.equal(t.traducir("Hoy: La fe y las obras"), "Hoy: La fe y las obras");
});

test("una fecha con su día de la semana, que ya estaba en la página al cambiar de lengua", () => {
  const de = Date.prototype.toLocaleDateString;
  // lo que hace fechas.ts en la página: el «es» del código pasa a ser la lengua elegida
  Date.prototype.toLocaleDateString = function (_l?: unknown, o?: Intl.DateTimeFormatOptions) { return de.call(this, "en-US", o); } as typeof de;
  try {
    const t = con({ "Hoy es {0}": "Today is {0}" });
    assert.equal(t.traducir("Lunes, 28 de diciembre"), "Monday, December 28");
    assert.equal(t.traducir("viernes, 25 de diciembre de 2026"), "Friday, December 25, 2026");
    assert.equal(t.traducir("9 de enero de 2027"), "January 9, 2027");
    assert.equal(t.traducir("Lunes, 28 de personas"), "Lunes, 28 de personas");
    assert.equal(t.traducir("Capítulo, 3 de mayo"), "Capítulo, 3 de mayo");
    assert.equal(t.traducir("viernes, 24 de diciembre de 2026"), "viernes, 24 de diciembre de 2026", "ese día no fue viernes: no se inventa otra fecha");
  } finally {
    Date.prototype.toLocaleDateString = de;
  }
});

test("cada lengua con catálogo tiene su «y»", () => {
  const dir = path.join(import.meta.dirname, "catalogos");
  for (const n of fs.readdirSync(dir).filter((a) => a.endsWith(".sitio.json"))) assert.ok(CONJUNCION[n.split(".")[0]], n);
});

test("se prefiere la frase cuyos huecos quedan limpios", () => {
  const t = con({ "Página {0}": "Page {0}", "{0} no encontrada": "{0} not found", Página: "Page" });
  // «Página {0}» dejaría «no encontrada» en español; «{0} no encontrada» deja todo traducido.
  assert.equal(t.traducir("Página no encontrada"), "Page not found");
});

test("lo que va entre comillas es un título: queda como está y lo demás se traduce", () => {
  const t = con({ "¿Borrar «{0}»?": "Delete “{0}”?", "¿Borrar {0}?": "Delete {0}?" });
  assert.equal(t.traducir("¿Borrar «Clase de repaso»?"), "Delete “Clase de repaso”?");
  assert.equal(t.traducir("¿Borrar clase de repaso?"), "¿Borrar clase de repaso?");
});

test("el título va entero, o por partes entre « — » y « · »", () => {
  const t = con({
    "Página {0}": "Page {0}",
    "Página no encontrada": "Page not found",
    "Crear cuenta": "Create account",
    "({0}) Mensajes · Avivando el Fuego": "({0}) Messages · Avivando el Fuego",
  });
  assert.equal(t.traducirPorPartes("Página no encontrada — Avivando el Fuego"), "Page not found — Avivando el Fuego");
  assert.equal(t.traducirPorPartes("Crear cuenta — Avivando el Fuego"), "Create account — Avivando el Fuego");
  assert.equal(t.traducirPorPartes("(3) Mensajes · Avivando el Fuego"), "(3) Messages · Avivando el Fuego");
  assert.equal(t.traducirPorPartes("Página 2"), "Page 2");
  assert.equal(t.traducirPorPartes("Nada que ver — Avivando el Fuego"), "Nada que ver — Avivando el Fuego");
  // una plantilla corta no se le adelanta al nombre de la página, si está tal cual en el catálogo (25-dic-2026)
  const corta = con({ "{0} de {1}": "{0} of {1}", Recursos: "Resources", estudio: "study", "Recursos de estudio": "Study resources" });
  assert.equal(corta.traducirPorPartes("Recursos de estudio · Academia Avivando el Fuego"), "Study resources · Academia Avivando el Fuego");
});

test("un número con su palabra: queda el número y se traduce la palabra", () => {
  const t = con({ preguntas: "questions", de: "of", "{0} de {1}": "{0} of {1}" });
  assert.equal(t.traducir("15 preguntas"), "15 questions");
  assert.equal(t.traducir("1.200 preguntas"), "1.200 questions");
  assert.equal(t.traducir("3 de 6"), "3 of 6");
  assert.equal(t.traducir("de 87"), "of 87"); // el total, junto a un número grande en otro elemento
  // lo que no es un número delante, o una palabra que no está, queda igual
  assert.equal(t.traducir("Juan preguntas"), "Juan preguntas");
  assert.equal(t.traducir("15 panes"), "15 panes");
});

test("una fecha que la página ya escribió en su lengua es un dato: la frase que la lleva se traduce", () => {
  const pt = con({ "Completado el {0}": "Concluído em {0}", "Defensa {0}": "Defesa {0}", "el {0} a las {1} (hora de Texas)": "{0} às {1} (horário do Texas)", "Del {0} al {1}": "De {0} a {1}" });
  assert.equal(pt.traducir("Completado el 1 de dezembro de 2026"), "Concluído em 1 de dezembro de 2026");
  assert.equal(pt.traducir("Completado el 1 de dez. de 2026"), "Concluído em 1 de dez. de 2026");
  assert.equal(pt.traducir("Defensa el 1 de dezembro de 2026 a las 19:00 (hora de Texas)"), "Defesa 1 de dezembro de 2026 às 19:00 (horário do Texas)");
  // también en una frase de palabras cortas
  assert.equal(pt.traducir("Del 1 de dezembro de 2026 al 28 de dezembro de 2026"), "De 1 de dezembro de 2026 a 28 de dezembro de 2026");
  const en = con({ "Completado el {0}": "Completed on {0}" });
  assert.equal(en.traducir("Completado el Friday, December 25, 2026 at 7:00 PM"), "Completed on Friday, December 25, 2026 at 7:00 PM");
  for (const f of ["sexta-feira, 25 de dezembro", "25 de dez.", "May 5"]) assert.ok(pareceFecha(f), f);
  // (27-dic-2026: en francés, italiano, alemán y criollo la frase se quedaba en español con la fecha traducida)
  const fr = con({ "Te inscribiste el {0}.": "Vous vous êtes inscrit(e) le {0}." });
  assert.equal(fr.traducir("Te inscribiste el 4 octobre 2026."), "Vous vous êtes inscrit(e) le 4 octobre 2026.");
  for (const f of ["1er mars 2027 à 19:00", "dim. 27 déc.", "4 ottobre 2026 alle ore 21:30", "dom 27 dic", "4. Oktober 2026 um 21:30 Uhr", "So., 27. Dez.", "4 oktòb 2026", "dimanch 27 desanm 2026"]) assert.ok(pareceFecha(f), f);
  // la que sigue en español no cuenta como lista (se quedaría a medias), ni lo que no es una fecha
  for (const f of ["1 de diciembre de 2026", "ayer", "de 3 a 5", "15 preguntas", "domingo", "9 de marzo de 2027", "3 y 4 de agosto"]) assert.ok(!pareceFecha(f), f);
});

test("una fecha que el código escribió en español sale en la lengua de la página", () => {
  const original = Date.prototype.toLocaleDateString;
  // (en la página, fechas.ts cambia «es» por la lengua elegida)
  Date.prototype.toLocaleDateString = function (this: Date, _l?: string | string[], o?: Intl.DateTimeFormatOptions) {
    return original.call(this, "en-US", o);
  } as typeof original;
  try {
    const t = con({ "Defensa {0}": "Defense {0}", "el {0} a las {1} (hora de Texas)": "on {0} at {1} (Texas time)", "{0} de {1}": "{0} of {1}" });
    assert.equal(t.traducir("9 de enero de 2027"), "January 9, 2027");
    assert.equal(t.traducir("25 de diciembre"), "December 25");
    assert.equal(t.traducir("Defensa el 9 de enero de 2027 a las 19:00 (hora de Texas)"), "Defense on January 9, 2027 at 19:00 (Texas time)");
    assert.equal(t.traducir("9 de 12"), "9 of 12");
    assert.equal(t.traducir("9 de los que faltan"), "9 de los que faltan");
  } finally {
    Date.prototype.toLocaleDateString = original;
  }
});

test("varios nombres separados por puntos medios también son nombres", () => {
  const t = con({ "Profesores: {0}": "Teachers: {0}" });
  assert.equal(t.traducir("Profesores: Hno. Marcos · Hna. Elena"), "Teachers: Hno. Marcos · Hna. Elena");
  assert.equal(t.traducir("Profesores: Hno. Marcos · todavía sin elegir"), "Profesores: Hno. Marcos · todavía sin elegir");
});

test("lo que cae en un hueco se traduce también si calza con otra frase", () => {
  const t = con({ "{0} · Academia": "{0} · Academy", "Lección {0}": "Lesson {0}" });
  assert.equal(t.traducir("Lección 3 · Academia"), "Lesson 3 · Academy");
});

test("un nombre de pila solo no se traduce", () => {
  const t = con({ Esperanza: "Hope", Paz: "Peace", "Hola, {0}": "Hi, {0}" });
  assert.equal(t.traducir("Esperanza"), "Esperanza");
  assert.equal(t.traducir("Hola, Paz"), "Hi, Paz");
});

test("en alemán, un sustantivo en medio de una frase no pierde su mayúscula", () => {
  const t = con({ "Terminaron: {0}.": "Fertig: {0}.", "Casa de piedra": "Haus aus Stein", "Candelero de oro": "Goldener Leuchter" });
  t.lengua = "de";
  assert.equal(t.traducir("Terminaron: casa de piedra."), "Fertig: Haus aus Stein.");
  assert.equal(t.traducir("Terminaron: candelero de oro."), "Fertig: goldener Leuchter.");
});

test("en los juegos, una respuesta que también es un nombre de pila sí se traduce («luz», «Belén»)", () => {
  const t = new Traductor(), g = globalThis as { location?: unknown }, antes = Object.getOwnPropertyDescriptor(globalThis, "location");
  t.cargar({ Paz: "Peace" });
  t.cargar({ luz: "light", "Belén": "Bethlehem", "Hola, {0}": "Hi, {0}" }, true);
  const en = (pathname: string) => Object.defineProperty(g, "location", { value: { pathname }, configurable: true, writable: true });
  try {
    en("/juegos/quien-es-sabio");
    assert.equal(t.traducir("luz"), "light");
    assert.equal(t.traducir("Belén"), "Bethlehem");
    assert.equal(t.traducir("Paz"), "Paz"); // (no está en los catálogos de los juegos)
    assert.equal(t.traducir("Hola, Belén"), "Hi, Belén");
    en("/comunidad");
    assert.equal(t.traducir("Belén"), "Belén");
  } finally {
    if (antes) Object.defineProperty(globalThis, "location", antes);
    else delete g.location;
  }
});

test("dentro de una actividad (zona de contenido) solo se traducen los textos fijos largos", () => {
  const t = con({
    el: "the",
    de: "of",
    verdad: "truth",
    "¡Llegaste a la meta en {0}!": "You reached the finish line in {0}!",
    "Toca dos cartas para voltearlas": "Tap two cards to flip them",
    "Frase {0} de {1}": "Sentence {0} of {1}",
    "{0} de {1}": "{0} of {1}",
    gracia: "grace",
  });
  t.fijar(["¡Llegaste a la meta en {0}!", "Toca dos cartas para voltearlas", "Frase {0} de {1}", "verdad", "{0} de {1}"]);
  // las fichas de la lección (palabras sueltas) quedan en español aunque estén en el catálogo
  assert.equal(t.traducir("el", false, true), "el");
  assert.equal(t.traducir("de", false, true), "de");
  assert.equal(t.traducir("verdad", false, true), "verdad");
  // una frase de la lección no calza con «{0} de {1}» (es de menos de 8 letras: no se fija)
  assert.equal(t.traducir("El fruto de la luz", false, true), "El fruto de la luz");
  // los textos fijos largos sí; lo que cae en el hueco queda como está
  assert.equal(t.traducir("Toca dos cartas para voltearlas", false, true), "Tap two cards to flip them");
  assert.equal(t.traducir("¡Llegaste a la meta en gracia!", false, true), "You reached the finish line in gracia!");
  // «Frase {0} de {1}» tiene 7 letras: en la zona va con data-fijo; fuera de la zona, como siempre
  assert.equal(t.traducir("Frase 2 de 5", false, true), "Frase 2 de 5");
  assert.equal(t.traducir("Frase 2 de 5"), "Sentence 2 of 5");
  assert.equal(t.traducir("el"), "the");
});

test("una frase débil («{0} de {1}», «En {0}») nunca mete inglés en medio de una oración del contenido", () => {
  const t = con({
    "{0} {1} de {2} {3}.": "{0} {1} of {2} {3}.",
    "{0} de {1} de {2}": "{0} of {1} of {2}",
    "En {0}": "In {0}",
    "Página {0}": "Page {0}",
    "Hola, {0}": "Hi, {0}",
    "Responder {0}": "Reply to {0}",
  });
  // (lo que vio Luis en la prueba: «E l Padre: no salió of l a inteligencia de Pedro.»)
  assert.equal(t.traducir("El Padre: no salió de la inteligencia de Pedro."), "El Padre: no salió de la inteligencia de Pedro.");
  assert.equal(t.traducir("En la región de Cesarea de Filipo."), "En la región de Cesarea de Filipo.");
  // (con números en los huecos sí vale; una frase fuerte con un nombre en el hueco también, pero con una frase del
  // contenido no: queda entera en español)
  assert.equal(t.traducir("En 2025"), "In 2025");
  assert.equal(t.traducir("Hola, Luis Rodríguez"), "Hi, Luis Rodríguez");
  assert.equal(t.traducir("Hola, María de la Cruz"), "Hi, María de la Cruz");
  assert.equal(t.traducir("Responder a tiempo"), "Responder a tiempo");
  assert.equal(t.traducir("Página no encontrada"), "Página no encontrada");
});

test("un nombre que el código pasó a minúscula, en medio de otra frase", () => {
  const t = con({ "¡Terminaron tu obra: {0}!": "Your project is finished: {0}!", "Casa de piedra": "Stone house" });
  assert.equal(t.traducir("¡Terminaron tu obra: casa de piedra!"), "Your project is finished: stone house!");
});

test("una lista armada en el código se traduce pieza por pieza, o queda entera", () => {
  const t = con({
    "Jornada {0}: {1}": "Day {0}: {1}",
    "Presenta {0} {1} en el altar": "Present {0} {1} at the altar",
    ofrendas: "offerings",
    "Enciende el fuego": "Light the fire",
    "Día {0}": "Day {0}",
    "Sumo sacerdote": "High priest",
    lugares: "places",
    "Mientras no estabas, tus siervos prepararon {0}": "While you were away, your servants prepared {0}",
    Harina: "Flour",
    Aceite: "Oil",
  });
  assert.equal(t.traducir("Jornada 3: Presenta 5 ofrendas en el altar · Enciende el fuego"), "Day 3: Present 5 offerings at the altar · Light the fire");
  assert.equal(t.traducir("Día 140 · Sumo sacerdote · 14 lugares"), "Day 140 · High priest · 14 places");
  assert.equal(t.traducir("Mientras no estabas, tus siervos prepararon harina, aceite"), "While you were away, your servants prepared flour, oil");
  // una pieza que no se conoce deja la lista entera como estaba (nada de mezclas)
  assert.equal(t.traducir("Día 140 · Algo que no está"), "Día 140 · Algo que no está");
  // sin huecos, las comas de una oración no se parten
  assert.equal(t.traducir("Harina, aceite"), "Harina, aceite");
});

test("una cita de la Biblia se traduce con el nombre de su libro, sin apuntar cada cita", () => {
  const en = con({ Colosenses: "Colossians", "1 Juan": "1 John", Juan: "John", "Mira {0} hoy.": "Look at {0} today." });
  assert.equal(en.traducir("Colosenses 2:7"), "Colossians 2:7");
  assert.equal(en.traducir("1 Juan 1:9; Juan 3:16-17"), "1 John 1:9; John 3:16-17");
  assert.equal(en.traducir("Mira 1 Juan 1:9 hoy."), "Look at 1 John 1:9 today.");
  // un capítulo entero, varios seguidos, o de un libro a otro
  assert.equal(en.traducir("Juan 3"), "John 3");
  assert.equal(en.traducir("Mira Juan 1-3 hoy."), "Look at John 1-3 today.");
  assert.equal(en.traducir("Colosenses 4 – 1 Juan 2"), "Colossians 4 – 1 John 2");
  // Un libro que no está en el catálogo, o una palabra cualquiera con un número, quedan como están.
  assert.equal(en.traducir("Juan 3:16; Tito 2:1"), "Juan 3:16; Tito 2:1");
  assert.equal(con({ Sala: "Room" }).traducir("Sala 3"), "Sala 3");
});

test("lo que se escribe igual en la otra lengua también cuenta como traducido", () => {
  const pt = con({ "8 semanas": "8 semanas", Romanos: "Romanos", "El Nivel 1 toma {0}.": "O Nível 1 leva {0}.", "Lee {0} hoy.": "Leia {0} hoje." });
  assert.equal(pt.traducir("El Nivel 1 toma 8 semanas."), "O Nível 1 leva 8 semanas.");
  assert.equal(pt.traducir("Lee Romanos 8:28 hoy."), "Leia Romanos 8:28 hoje.");
  assert.equal(pt.traducir("El Nivel 1 toma mucho tiempo."), "El Nivel 1 toma mucho tiempo.");
});

test("una frase que empieza con un emoji se encuentra también sin él (el juego lo dibuja aparte)", () => {
  const en = con({ "🏠 Mi casa": "🏠 My house", "🪙 Echaste {0} de gozo": "🪙 You gave {0} joy", "🔒 {0}": "🔒 {0}", "🏆 Ver": "🏆 See", Ver: "Look", "Dilo 🏠 aquí": "Say it 🏠 here" });
  assert.equal(en.traducir("🏠 Mi casa"), "🏠 My house");
  assert.equal(en.traducir("Mi casa"), "My house");
  assert.equal(en.traducir("Echaste 50 de gozo"), "You gave 50 joy");
  // lo que ya está sin emoji manda, y lo que solo tenía un hueco no entra
  assert.equal(en.traducir("Ver"), "Look");
  assert.equal(en.traducir("Cualquier cosa"), "Cualquier cosa");
  assert.equal(en.traducir("aquí"), "aquí");
});
