// Pruebas del corrector automático de respuestas escritas: npx tsx --test server/academia-correccion.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { NOTA_BAJA, alcanceNegacion, analizar, buscarForma, citasEscritas, corregirEscrita, distancia, expandir, fonetica, negacionDeErrores, palabrasDe, problemasDeClave, type ClaveEscrita, paraElAlumno } from "./academia-correccion";
import { BANCOS } from "./academia/index";

const e1 = BANCOS.get("n1-salvacion")!.escritas.find((e) => e.id === "n1-salvacion-e1")!;
const e3 = BANCOS.get("n1-salvacion")!.escritas.find((e) => e.id === "n1-salvacion-e3")!;

test("las claves de los bancos están bien formadas y su respuesta modelo saca 90 o más", () => {
  for (const b of BANCOS.values()) for (const e of b.escritas) assert.deepEqual(problemasDeClave(e), [], e.id);
});

test("distancia y formas: tolera una letra en palabras largas y hasta 2 palabras de más", () => {
  assert.equal(distancia("salvacion", "salbacion"), 1);
  assert.equal(distancia("fe", "de", 0), 1);
  assert.ok(buscarForma(palabrasDe("es un regalo gratuito de Dios"), "regalo de dios").length === 1);
  assert.ok(buscarForma(palabrasDe("nos mereciamos la muerte"), "merec*").length === 1);
  assert.ok(buscarForma(palabrasDe("la salbacion es por fe"), "salvacion").length === 1, "una letra cambiada");
});

test("una buena respuesta, sin tildes y con faltas pequeñas, saca nota alta", () => {
  const r = corregirEscrita(e1, "la grasia es un regalo de dios que no merecemos, la salvacion no se gana con obras sino que la recibimos por fe en jesus, efesios 2:8");
  assert.ok(r.nota >= 90, `nota ${r.nota}`);
  assert.equal(r.revisar, false);
  assert.ok(r.cita.valida);
});

test("el concepto errado afirmado anula la idea y queda para revisar", () => {
  const r = corregirEscrita(e1, "La salvación se gana con buenas obras, portándose bien y siendo una buena persona delante de Dios todos los días.");
  assert.ok(r.detalle.errores.includes("por-obras"));
  assert.ok(!r.detalle.ideas.includes("no-obras"));
  assert.ok(r.revisar);
  assert.ok(r.nota < 50, `nota ${r.nota}`);
});

test("la negación cuenta: «no es un regalo» no suma la idea del regalo", () => {
  const r = corregirEscrita(e1, "Yo pienso que la salvación no es un regalo, hay que ganarla con mucho esfuerzo y sacrificio cada día delante de Dios.");
  assert.ok(!r.detalle.ideas.includes("regalo"));
  assert.ok(r.detalle.errores.length > 0);
});

test("«no por obras» cuenta a favor y no es un error", () => {
  const r = corregirEscrita(e1, "Es un favor de Dios que no merecemos. No es por obras para que nadie se gloríe, sino por medio de la fe en Cristo.");
  assert.ok(r.detalle.ideas.includes("no-obras"));
  assert.deepEqual(r.detalle.errores, []);
});

test("una lista de palabras sueltas no aprueba", () => {
  const r = corregirEscrita(e1, "regalo gracia fe obras dios favor gratis jesus cristo efesios inmerecido salvacion creer confianza");
  assert.ok(r.nota <= 50, `nota ${r.nota}`);
  assert.ok(r.detalle.marcas.includes("lista de palabras"));
});

test("copiar la pregunta da cero", () => {
  const r = corregirEscrita(e1, e1.pregunta);
  assert.equal(r.nota, 0);
  assert.ok(r.detalle.marcas.includes("copia de la pregunta"));
});

test("una respuesta corta baja en proporción", () => {
  const larga = corregirEscrita(e1, "Es un regalo de Dios que no merecemos y no se gana con obras, se recibe por fe en Jesús, como dice Efesios 2:8.");
  const corta = corregirEscrita(e1, "Es regalo de Dios por fe.");
  assert.ok(corta.nota < larga.nota);
  assert.ok(corta.avisos.some((a) => a.includes("corta")));
});

test("«basta»: si la pregunta pide tres de cinco ideas, tres ya dan la nota completa", () => {
  const e2 = BANCOS.get("n1-espiritu")!.escritas.find((e) => e.id === "n1-espiritu-e2")!;
  assert.equal(e2.basta, 60);
  const tres = corregirEscrita(e2, "El Espíritu Santo nos convence de pecado, nos hace nacer de nuevo con una vida nueva y nos da testimonio de que somos hijos de Dios.");
  assert.ok(tres.nota >= 95, `nota ${tres.nota}`);
  const dos = corregirEscrita(e2, "El Espíritu Santo nos convence de pecado y también nos hace nacer de nuevo cuando creemos en Jesús.");
  assert.ok(dos.nota < tres.nota && dos.nota >= 55, `nota ${dos.nota}`);
});

test("una negación metida en medio no es un concepto errado: «el bautismo no salva» ≠ «el bautismo salva»", () => {
  const b1 = BANCOS.get("n1-bautismo-cena")!.escritas.find((e) => e.id === "n1-bautismo-cena-e1")!;
  const bien = corregirEscrita(b1, "El bautismo no salva, porque somos salvos por gracia; el agua no lava los pecados. Simboliza que morimos y resucitamos con Cristo a una vida nueva.");
  assert.deepEqual(bien.detalle.errores, [], "sin conceptos errados");
  assert.ok(bien.detalle.ideas.includes("no-salva") && bien.nota >= 75, `nota ${bien.nota}`);
  const mal = corregirEscrita(b1, "El bautismo salva porque el agua lava los pecados, y simboliza que morimos y resucitamos con Cristo a una vida nueva.");
  assert.ok(mal.detalle.errores.includes("bautismo-salva"));
  assert.ok(!mal.detalle.ideas.includes("no-salva") && mal.revisar);
});

test("reconoce citas abreviadas y comprueba que existan", () => {
  assert.equal(citasEscritas("como dice Ef 2.8")[0]?.libro, "Efesios");
  assert.equal(citasEscritas("1 Juan 5:13 lo promete")[0]?.libro, "1 Juan");
  assert.equal(citasEscritas("Juan 99:1").length, 0, "Juan no tiene 99 capítulos");
  const r = corregirEscrita(e3, "Nacer de nuevo es recibir vida nueva del Espíritu, es obra de Dios; puedo estar seguro por su promesa, 1 Jn 5:12, aunque no siempre lo sienta.");
  assert.ok(r.cita.valida);
  assert.ok(r.nota >= 90, `nota ${r.nota}`);
});

test("la respuesta fuera de tiempo vale cero y la pegada queda para revisar", () => {
  assert.equal(corregirEscrita(e1, e1.modelo, { tarde: true }).nota, 0);
  const pegada = corregirEscrita(e1, e1.modelo, { pegado: true });
  assert.ok(pegada.revisar);
  assert.ok(pegada.nota >= 90);
});

test("menos de 40 con una respuesta completa: la mira la Administración, y al alumno no se le dice", () => {
  const r = corregirEscrita(e1, "Creo que tiene que ver con lo que Él hizo en la cruz cuando nos amó y nos abrazó aunque andábamos lejos de casa.");
  assert.ok(r.nota < 40, `nota ${r.nota}`);
  assert.deepEqual(r.detalle.marcas, [NOTA_BAJA]);
  assert.ok(r.revisar);
  const vista = paraElAlumno(r);
  assert.equal(vista.revisar, false);
  assert.equal(vista.nota, r.nota);
  assert.ok(!("detalle" in vista), "las marcas y las ideas encontradas no salen del servidor");
  // muy corta, en blanco o copiada de la pregunta: no es que el corrector no la entendiera
  for (const t of ["", "No sé.", "Pues Dios."]) assert.equal(corregirEscrita(e1, t).revisar, false, t);
  assert.ok(!corregirEscrita(e1, e1.pregunta).detalle.marcas.includes(NOTA_BAJA));
  // lo que ya quedaba para revisar se le sigue diciendo
  assert.equal(paraElAlumno(corregirEscrita(e1, e1.modelo, { pegado: true })).revisar, true);
  assert.equal(paraElAlumno(corregirEscrita(e1, e1.modelo)).revisar, false);
});

// (una clave de prueba con ideas de varias palabras: las que el orden puede cambiar)
const cruz: ClaveEscrita = {
  id: "prueba-cruz",
  tipo: "corta",
  pregunta: "¿Qué hizo Jesús por nosotros en la cruz?",
  ideas: [
    { id: "murio", peso: 50, texto: "Que murió en nuestro lugar.", formas: ["murio en nuestro lugar", "murio por nosotros"] },
    { id: "pago", peso: 50, texto: "Que pagó el precio del pecado.", formas: ["pago el precio del pecado"] },
  ],
  modelo: "Jesús murió en nuestro lugar y pagó el precio del pecado en la cruz.",
};

test("lo mismo con las palabras en otro orden vale entero", () => {
  const r = corregirEscrita(cruz, "En la cruz, por nosotros Jesús murió; el precio de nuestro pecado lo pagó él completo para darnos vida eterna.");
  assert.ok(r.nota >= 90, `nota ${r.nota}`);
  assert.deepEqual(r.ideas.map((i) => i.ok), [true, true]);
});

test("una idea a medias vale la mitad y se marca en amarillo", () => {
  const r = corregirEscrita(cruz, "Jesús pagó todo por nuestro pecado cuando estuvo en la cruz, y así nos dio una vida nueva con Dios para siempre.");
  assert.equal(r.ideas[0].ok, false);
  assert.ok(!r.ideas[0].medio, "de morir no dijo nada");
  assert.equal(r.ideas[1].ok, false);
  assert.equal(r.ideas[1].medio, true);
  assert.equal(r.nota, 25);
  assert.deepEqual(r.detalle.medias, ["pago"]);
});

test("con una negación cerca, ni entera ni a medias", () => {
  const r = corregirEscrita(cruz, "Hay quienes dicen que Jesús no murió por nosotros ni pagó el precio del pecado, pero eso no es lo que enseña la Biblia.");
  assert.deepEqual(r.ideas.map((i) => i.ok || !!i.medio), [false, false]);
});

test("una forma con su «no» no le da media idea a lo contrario", () => {
  const gozo: ClaveEscrita = {
    id: "prueba-gozo",
    tipo: "corta",
    pregunta: "¿De qué depende el gozo del creyente?",
    ideas: [
      { id: "no-circ", peso: 50, texto: "Que no depende de las circunstancias.", formas: ["no depende de las circunstancias"] },
      { id: "cristo", peso: 50, texto: "Que viene de Cristo.", formas: ["viene de cristo", "esta en cristo"] },
    ],
    modelo: "El gozo del creyente no depende de las circunstancias: viene de Cristo y de su presencia.",
  };
  const contrario = corregirEscrita(gozo, "Pienso que el gozo depende de las circunstancias que uno vive cada día, si te va bien estás feliz y si no, no.");
  assert.equal(contrario.ideas[0].ok, false);
  assert.ok(!contrario.ideas[0].medio, "lo contrario no se lleva media idea");
  const bien = corregirEscrita(gozo, "El gozo verdadero de las circunstancias no depende, porque Cristo nos lo da y viene de él aunque todo vaya mal en la vida.");
  assert.ok(bien.ideas[0].ok || bien.ideas[0].medio, "con su negación y en otro orden sí cuenta");
});

// ---------------------------------------------------------------- el corrector mejorado (5-dic)

/** Las palabras negadas de un texto, para las ideas y para los conceptos errados. */
function negadas(texto: string, deErrores = false): string[] {
  const { ws, corte } = analizar(texto);
  const neg = (deErrores ? negacionDeErrores : alcanceNegacion)(ws, corte);
  return ws.filter((_, i) => neg[i]);
}

test("la negación no pasa de un punto, una coma, «y», «pero» ni «sino»", () => {
  assert.deepEqual(negadas("Nadie lo merece, es un regalo de Dios."), ["lo", "merece"]);
  assert.deepEqual(negadas("No es fácil. Es obra de Dios."), ["es", "facil"]);
  assert.deepEqual(negadas("No es por obras sino por gracia"), ["es", "por", "obras"]);
  assert.deepEqual(negadas("no es facil y es un regalo"), ["es", "facil"]);
  // justo después de la negación sí queda negada: «no cuando ya hay…»
  assert.deepEqual(negadas("hay que prevenir, no cuando ya hay un problema"), ["cuando", "ya", "hay"]);
  // y una idea en otra frase cuenta: antes, el «no» de la frase anterior se la comía
  const r = corregirEscrita(cruz, "Jesús no se rindió, murió por nosotros y pagó el precio del pecado para darnos vida eterna.");
  assert.deepEqual(r.ideas.map((i) => i.ok), [true, true]);
});

test("«sin embargo», «sin duda» y «sin cesar» no niegan; «sin» niega solo lo que lleva al lado", () => {
  assert.deepEqual(negadas("Sin embargo es un regalo de Dios"), []);
  assert.deepEqual(negadas("oramos sin cesar por ellos"), []);
  assert.deepEqual(negadas("Ayunar sin agua puede ser peligroso"), ["agua"]);
  assert.deepEqual(negadas("me ayudó de la nada"), []);
});

test("«no solo» afirma lo que sigue en las ideas, pero no en los conceptos errados", () => {
  assert.deepEqual(negadas("Dios no solo perdonó mi pasado"), ["solo"]);
  assert.deepEqual(negadas("no es solo para los pastores"), ["es", "solo"]);
  // en un error se cuida más: «no solo porque están de moda» no dice que se elijan por la moda
  assert.deepEqual(negadas("no solo porque estan de moda", true), ["solo", "porque", "estan"]);
});

test("«no creo que…» y «no es cierto que…» niegan lo que sigue en los conceptos errados", () => {
  assert.deepEqual(negadas("no creo que la salvacion sea por obras", true), ["creo", "que", "la", "salvacion", "sea", "por", "obras"]);
  assert.ok(negadas("no es cierto que el bautismo salve", true).includes("salve"));
  // pero no pasa de un corte
  assert.ok(!negadas("no creo que sea facil, la salvacion es por gracia", true).includes("gracia"));
});

test("una forma no salta de una oración a otra, y una negación metida en medio impide marcar el error", () => {
  const obra: ClaveEscrita = {
    id: "prueba-obra",
    tipo: "corta",
    pregunta: "¿De dónde viene el avivamiento?",
    ideas: [{ id: "obra", peso: 100, texto: "Que es obra de Dios.", formas: ["obra de dios"] }],
    errores: [
      { id: "niega", texto: "El avivamiento es obra de Dios.", formas: ["no es obra de dios"], anula: "obra" },
      { id: "lado", texto: "No se toma partido.", formas: ["el tiene la razon"] },
    ],
    modelo: "El avivamiento es obra de Dios: él lo da y su pueblo lo busca.",
  };
  const r = corregirEscrita(obra, "No es fácil. Es obra de Dios: él lo da y su pueblo lo busca con oración.");
  assert.deepEqual(r.detalle.errores, []);
  assert.ok(r.ideas[0].ok);
  const debate = corregirEscrita(obra, "En el debate nadie tiene la razón del todo; el avivamiento es obra de Dios y él lo da.");
  assert.deepEqual(debate.detalle.errores, [], "«nadie» metido en medio");
});

test("formas con alternativas de varias palabras, números con guion y «*» en medio", () => {
  assert.equal(buscarForma(palabrasDe("tiene que perdonar a su hermano"), "(tiene que|debe) perdonar").length, 1);
  assert.equal(buscarForma(palabrasDe("debe perdonar siempre"), "(tiene que|debe) perdonar").length, 1);
  assert.deepEqual(expandir("(tiene que|debe) perdonar"), [
    ["tiene", "que", "perdonar"],
    ["debe", "perdonar"],
  ]);
  assert.equal(buscarForma(palabrasDe("llame al 252-5400"), "252-5400").length, 1);
  assert.equal(buscarForma(palabrasDe("el 252 y el 5400"), "252-5400").length, 0, "entre dos números no caben palabras");
  assert.equal(buscarForma(palabrasDe("hay que llevarnosla"), "llevar*la").length, 1);
  assert.equal(buscarForma(palabrasDe("cualquier cosa"), "* cosa").length, 1);
});

test("tolera faltas de dedo y lo que suena igual", () => {
  assert.equal(buscarForma(palabrasDe("murio en neustro lugar"), "nuestro").length, 1, "dos letras cambiadas de lugar");
  assert.equal(buscarForma(palabrasDe("la salbasion es un regalo"), "salvacion").length, 1);
  assert.equal(buscarForma(palabrasDe("el ijo de dios"), "hijo").length, 1);
  assert.equal(buscarForma(palabrasDe("hay que labarse"), "lav*").length, 1);
  assert.equal(fonetica("salvacion"), fonetica("salbasion"));
});

test("si lo escrito es otra palabra que existe, no es una falta", () => {
  assert.equal(buscarForma(palabrasDe("hizo otras cosas"), "obras").length, 0);
  assert.equal(buscarForma(palabrasDe("ayudar a las personas"), "perdon*").length, 0);
  assert.equal(buscarForma(palabrasDe("los horarios de la iglesia"), "orar*").length, 0);
  assert.equal(buscarForma(palabrasDe("el hambre del mundo"), "hombre").length, 0);
  assert.equal(buscarForma(palabrasDe("el reino de Dios"), "reina").length, 0);
  // pero sí cuentan el plural, el femenino y otra persona del verbo
  assert.equal(buscarForma(palabrasDe("los hermanos"), "hermano").length, 1);
  assert.equal(buscarForma(palabrasDe("esparcio la semilla"), "esparcid*").length, 1);
});

test("en otro orden, cada palabra de la forma pide una palabra distinta: «poco a poco»", () => {
  const poco: ClaveEscrita = {
    id: "prueba-poco",
    tipo: "corta",
    pregunta: "¿Cómo crece la fe?",
    ideas: [{ id: "poco", peso: 100, texto: "Que crece poco a poco.", formas: ["poco a poco"] }],
    modelo: "La fe crece poco a poco, cada día.",
  };
  const una = corregirEscrita(poco, "La fe crece un poco cuando leemos la Biblia cada día con atención.");
  assert.ok(!una.ideas[0].ok && !una.ideas[0].medio, `${JSON.stringify(una.detalle)}`);
  const dos = corregirEscrita(poco, "La fe crece de poco en poco cuando leemos la Biblia cada día con atención.");
  assert.ok(dos.ideas[0].ok);
});

test("media idea pide 2 palabras con contenido: «a todos los hombres» no prueba que el pecado alcanzó a todos", () => {
  const adan: ClaveEscrita = {
    id: "prueba-adan",
    tipo: "corta",
    pregunta: "¿Qué es el pecado original?",
    ideas: [{ id: "todos", peso: 100, texto: "Que el pecado de Adán alcanzó a todos.", formas: ["(alcanzo|afecto) a todos los hombres"] }],
    modelo: "El pecado de Adán alcanzó a todos los hombres.",
  };
  const otra = corregirEscrita(adan, "La gracia de Dios se ha manifestado para salvación a todos los hombres, como dice Tito.");
  assert.ok(!otra.ideas[0].ok && !otra.ideas[0].medio, `${JSON.stringify(otra.detalle)}`);
  const media = corregirEscrita(adan, "El pecado de Adán nos afectó, y desde entonces la muerte pasó a los hombres de toda época.");
  assert.ok(media.ideas[0].medio, `${JSON.stringify(media.detalle)}`);
});
