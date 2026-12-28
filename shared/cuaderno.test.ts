// El cuaderno de apuntes (shared/cuaderno.ts): el formato, las citas bíblicas, lo que se guarda y las plantillas.
// npx tsx --test shared/cuaderno.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LIMITES, PLANTILLAS, bloque, bloquesValidos, citaEscrita, citaGuardada, citasDeNota, claveDeNota, claveValida, enPedazos, etiquetasValidas, extractoDe, grupoDeFecha,
  mismaNota, paraCompartir, paraBuscar, sinMarcas, textoPlano, tituloLimpio, trozosDe,
} from "./cuaderno";

test("las marcas: negrita, cursiva y resaltado, sin tocar el resto", () => {
  const z = trozosDe("La **gracia** es un _regalo_ de ==Dios==.");
  assert.deepEqual(
    z.map((x) => [x.t, !!x.negrita, !!x.cursiva, !!x.resaltado]),
    [["La ", false, false, false], ["gracia", true, false, false], [" es un ", false, false, false], ["regalo", false, true, false], [" de ", false, false, false], ["Dios", false, false, true], [".", false, false, false]],
  );
  // un guion bajo dentro de una palabra no es cursiva
  assert.equal(trozosDe("mi_archivo_final").length, 1);
  assert.equal(sinMarcas("**Fe** y ==obras=="), "Fe y obras");
});

test("las citas bíblicas escritas a mano se reconocen, también en minúscula y con rangos", () => {
  const z = trozosDe("Lee Juan 3:16, 1 Corintios 13:4-7 y salmo 23:1; no versículo 3:16.");
  const citas = z.filter((x) => x.cita).map((x) => [x.t, x.cita!.libro, x.cita!.capitulo, x.cita!.desde, x.cita!.hasta]);
  assert.deepEqual(citas, [
    ["Juan 3:16", "Juan", 3, 16, 16],
    ["1 Corintios 13:4-7", "1 Corintios", 13, 4, 7],
    ["salmo 23:1", "Salmos", 23, 1, 1],
  ]);
  assert.equal(citaEscrita("Juan 99:1"), null, "un capítulo que no existe no es cita");
  assert.equal(citaEscrita("Libro 3:16"), null);
  assert.equal(citaEscrita("gálatas 5:22-23")?.libro, "Galatas");
});

test("las citas de una nota: las escritas, los versículos y lo copiado de la Biblia, sin repetir", () => {
  const bloques = [
    bloque("texto", "Como dice Juan 3:16 y también **Juan 3:16**."),
    bloque("versiculo", "", { ref: "Romanos 5:1" }),
    bloque("cita", "Por gracia sois salvos", { fuente: { tipo: "biblia", ref: "Efesios 2:8" } }),
  ];
  assert.deepEqual(citasDeNota(bloques).map(citaGuardada).sort(), ["Efesios|2|8|8", "Juan|3|16|16", "Romanos|5|1|1"]);
  assert.equal(textoPlano(bloques), "Como dice Juan 3:16 y también Juan 3:16.\nRomanos 5:1\nPor gracia sois salvos");
});

test("lo que llega al servidor se limpia: tipos, ids, colores, tareas y límites", () => {
  const r = bloquesValidos([
    { id: "a1", t: "tarea", texto: "Leer Hechos 2", hecho: 1, extra: "no" },
    { id: "a1", t: "aviso", texto: "Importante", color: "verde" },
    { t: "versiculo", texto: "", ref: "Juan 20:31" },
    { t: "lista", texto: "uno", nivel: 2 },
    { t: "lista", texto: "dos", nivel: 9, color: "morado" },
    { t: "cita", texto: "x", fuente: { tipo: "leccion", id: "n1-salvacion-1", titulo: "¿Quién es Jesús?" } },
  ]);
  assert.ok("bloques" in r);
  const b = (r as { bloques: any[] }).bloques;
  assert.equal(b[0].hecho, true);
  assert.equal(b[0].extra, undefined, "lo desconocido se quita");
  assert.notEqual(b[1].id, "a1", "un id repetido se cambia");
  assert.equal(b[1].color, "verde");
  assert.equal(b[2].ref, "Juan 20:31");
  assert.equal(b[3].nivel, 2);
  assert.equal(b[4].nivel, undefined);
  assert.equal(b[4].color, undefined);
  assert.deepEqual(b[5].fuente, { tipo: "leccion", id: "n1-salvacion-1", titulo: "¿Quién es Jesús?" });
  assert.ok("error" in bloquesValidos([{ t: "script", texto: "x" }]));
  assert.ok("error" in bloquesValidos("hola"));
  assert.ok("error" in bloquesValidos([{ t: "texto", texto: "x".repeat(LIMITES.textoBloque + 1) }]));
  assert.ok("error" in bloquesValidos(Array.from({ length: LIMITES.bloques + 1 }, () => ({ t: "texto", texto: "" }))));
});

test("las etiquetas: sin «#», sin repetir (sin importar tildes) y como mucho 12", () => {
  assert.deepEqual(etiquetasValidas(["#Oración", "oracion", "  fe  ", 3, "Evangelismo"]), ["Oración", "fe", "Evangelismo"]);
  assert.equal(etiquetasValidas(Array.from({ length: 20 }, (_, i) => `e${i}`)).length, LIMITES.etiquetas);
  assert.equal(paraBuscar("Oración y GRACIA"), "oracion y gracia");
});

test("las plantillas traen bloques válidos y nuevos cada vez", () => {
  for (const p of PLANTILLAS) {
    const a = p.bloques();
    const b = p.bloques();
    assert.ok(a.length >= 3, p.id);
    assert.ok("bloques" in bloquesValidos(a), p.id);
    assert.notEqual(a[0].id, b[0].id, `${p.id}: ids nuevos en cada nota`);
  }
});

test("el subrayado y el tachado, como en Notas, sin confundirse con la cursiva", () => {
  const z = trozosDe("Es ++importante++ y ya no ~~pendiente~~, con _fe_.");
  assert.deepEqual(z.filter((x) => x.subrayado).map((x) => x.t), ["importante"]);
  assert.deepEqual(z.filter((x) => x.tachado).map((x) => x.t), ["pendiente"]);
  assert.deepEqual(z.filter((x) => x.cursiva).map((x) => x.t), ["fe"]);
  assert.equal(sinMarcas("Es ++importante++ y ~~no~~"), "Es importante y no");
  // un signo suelto no se toma como marca
  assert.equal(trozosDe("2 + 2 = 4 y ~ 5").length, 1);
});

test("los grupos de la lista por fecha: hoy, ayer, los últimos 7 y 30 días, el mes y el año", () => {
  const ahora = new Date(2026, 10, 23, 10, 0);
  const hace = (d: number) => new Date(2026, 10, 23 - d, 9, 0).toISOString();
  assert.equal(grupoDeFecha(hace(0), ahora), "Hoy");
  assert.equal(grupoDeFecha(hace(1), ahora), "Ayer");
  assert.equal(grupoDeFecha(hace(3), ahora), "Últimos 7 días");
  assert.equal(grupoDeFecha(hace(20), ahora), "Últimos 30 días");
  assert.equal(grupoDeFecha(new Date(2026, 2, 5).toISOString(), ahora), "Marzo");
  assert.equal(grupoDeFecha(new Date(2025, 6, 1).toISOString(), ahora), "2025");
});

test("lo que la base no puede guardar se quita (el carácter nulo y los medios emojis), y lo demás queda igual", () => {
  const v = bloquesValidos([
    { id: "a", t: "texto", texto: "Fe\u0000 y \ud83d obras \udc4d 🙏 ñ" },
    { id: "b", t: "versiculo", texto: "", ref: "Juan\u0000 3:16" },
    { id: "c", t: "cita", texto: "x", fuente: { tipo: "leccion", id: "n1\u0000", titulo: "La \ud83dfe" } },
    { id: "d", t: "cita", texto: "y", fuente: { tipo: "biblia", ref: "Efesios\u0000 2:8" } },
  ]);
  assert.ok("bloques" in v);
  assert.equal(v.bloques[0].texto, "Fe y  obras  🙏 ñ");
  assert.equal(v.bloques[1].ref, "Juan 3:16");
  assert.deepEqual(v.bloques[2].fuente, { tipo: "leccion", id: "n1", titulo: "La fe" });
  assert.deepEqual(v.bloques[3].fuente, { tipo: "biblia", ref: "Efesios 2:8" });
});

test("el título: sin espacios de más, hasta el tope y sin cortar un emoji por la mitad", () => {
  assert.equal(tituloLimpio("  La   gracia\n de\u0000 Dios "), "La gracia de Dios");
  assert.equal(tituloLimpio(undefined), "");
  const justo = "a".repeat(LIMITES.titulo - 1);
  assert.equal(tituloLimpio(`${justo}🙏`), justo);
  assert.equal(tituloLimpio(tituloLimpio(`${justo} b`)), tituloLimpio(`${justo} b`), "limpiarlo dos veces da lo mismo");
});

test("la clave de una nota nueva: al azar, y solo vale si tiene la forma esperada", () => {
  const claves = new Set(Array.from({ length: 500 }, claveDeNota));
  assert.equal(claves.size, 500);
  for (const k of claves) assert.equal(claveValida(k), k);
  for (const mala of ["corta", "con espacio 123", "x".repeat(33), "acentuada-ñ", 12345678, null, undefined, { a: 1 }]) assert.equal(claveValida(mala), null, String(mala));
});

test("si dos son la misma nota: por el número o por la clave, y dos sin número ni clave no lo son", () => {
  assert.ok(mismaNota({ id: 3 }, { id: 3, clave: "a" }));
  assert.ok(mismaNota({ id: 0, clave: "a" }, { id: 3, clave: "a" }), "una todavía no sabe su número");
  assert.ok(!mismaNota({ id: 0 }, { id: 0 }));
  assert.ok(!mismaNota({ id: 0, clave: null }, { id: 3, clave: null }));
  assert.ok(!mismaNota({ id: 2, clave: "a" }, { id: 3, clave: "b" }));
});

test("un texto muy largo se reparte en pedazos que caben, sin perder ni partir palabras", () => {
  assert.deepEqual(enPedazos("corto"), ["corto"]);
  assert.deepEqual(enPedazos(""), [""]);
  assert.deepEqual(enPedazos("uno dos tres", 9), ["uno dos", "tres"]);
  const palabras = Array.from({ length: 4000 }, (_, i) => `palabra${i}`);
  const partes = enPedazos(palabras.join(" "));
  assert.ok(partes.length > 1 && partes.every((x) => x.length <= LIMITES.textoBloque));
  assert.deepEqual(partes.join(" ").split(" "), palabras);
  assert.deepEqual(enPedazos("a\nbb cc dd", 7), ["a", "bb cc dd".slice(0, 5), "dd"], "mejor en un cambio de renglón");
  const seguido = "x".repeat(20);
  assert.equal(enPedazos(seguido, 7).join(""), seguido, "sin espacios se corta donde toca");
});

test("lo que se ve en la lista debajo del título: en un solo renglón, sin marcas y corto", () => {
  assert.equal(extractoDe([bloque("texto", "La **gracia**"), bloque("texto", ""), bloque("texto", "de   ==Dios==")]), "La gracia · de Dios");
  assert.equal(extractoDe([bloque("texto", "x".repeat(400))]).length, 180);
});

test("la nota que se comparte: con su título, sin marcas, y cada renglón con su viñeta, su número o su cita", () => {
  const n = {
    titulo: " Mi estudio ",
    bloques: [
      bloque("texto", "Por **gracia** somos salvos."),
      bloque("texto", ""),
      bloque("numerada", "Uno"),
      bloque("numerada", "Dos"),
      bloque("lista", "Una viñeta", { nivel: 1 }),
      bloque("numerada", "Otra vez uno"),
      bloque("tarea", "Orar", { hecho: true }),
      bloque("tarea", "Llamar"),
      bloque("separador", ""),
      bloque("versiculo", "Lo que entendí", { ref: "Romanos 5:8" }),
      bloque("versiculo", "", { ref: "Juan 3:16" }),
      bloque("cita", "Como el padre", { fuente: { tipo: "biblia", ref: "Salmos 103:13" } }),
      bloque("resaltado", "De la lección", { color: "verde" }),
    ],
  };
  assert.equal(
    paraCompartir(n),
    [
      "Mi estudio", "", "Por gracia somos salvos.", "1. Uno", "2. Dos", "   • Una viñeta", "1. Otra vez uno", "☑ Orar", "☐ Llamar", "———",
      "Romanos 5:8", "Lo que entendí", "Juan 3:16", "«Como el padre» (Salmos 103:13)", "«De la lección»",
    ].join("\n"),
  );
  assert.equal(paraCompartir({ titulo: "", bloques: [bloque("texto", "Solo texto")] }), "Solo texto");
  assert.equal(paraCompartir({ titulo: "Solo título", bloques: [bloque("texto", "")] }), "Solo título");
});
