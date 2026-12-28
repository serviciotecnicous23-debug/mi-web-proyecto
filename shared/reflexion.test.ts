// «Para la vida»: lo que se escribe en varias páginas o aparatos no se pisa, y lo de uno mismo no se repite (27-dic).
import { test } from "node:test";
import assert from "node:assert/strict";
import { azarDe } from "../client/src/lib/mundo-de-prueba";
import { TOPE_REFLEXION, aplicar, juntar, leerEscrito, leerGuardada, sello, type Escrito, type Guardada } from "./reflexion";

const nada: Guardada = { texto: "", marcas: {}, vez: 0 };
const de = (pagina: string, n: number, texto: string, base = "", antes: Escrito["antes"] = [], primero: Escrito["primero"] = []): Escrito => ({ pagina, n, texto, base, antes, primero });

test("reflexión: si solo cambió uno, queda lo suyo", () => {
  assert.equal(juntar("Dios me ama", "Dios me ama", "Dios me ama y me perdona"), "Dios me ama y me perdona");
  assert.equal(juntar("Dios me ama", "Jesús me ama", "Dios me ama"), "Jesús me ama");
  assert.equal(juntar("Dios me ama", "Dios me ama", ""), "");
  assert.equal(juntar("Dios me ama", "Lo mismo", "Lo mismo"), "Lo mismo");
});

test("reflexión: los dos siguieron lo que había: quedan las dos cosas, una sola vez", () => {
  const base = "Señor, gracias por tu amor.";
  assert.equal(juntar(base, `${base} Y a mi familia.`, `${base} Ayúdame a perdonar.`), `${base} Y a mi familia. Ayúdame a perdonar.`);
  assert.equal(juntar(base, `${base}\n\nEn la mañana.`, `${base}\n\nEn la noche.`), `${base}\n\nEn la mañana.\n\nEn la noche.`);
  // uno al comienzo y el otro al final; y el mismo pedazo en los dos
  assert.equal(juntar(base, `Amén. ${base}`, `${base} Gracias.`), `Amén. ${base} Gracias.`);
  assert.equal(juntar(base, `${base} Gracias.`, `${base} Gracias. Amén.`), `${base} Gracias. Amén.`);
  assert.equal(juntar(base, `${base} Gracias. Amén.`, `${base} Gracias.`), `${base} Gracias. Amén.`);
});

test("reflexión: cada uno empezó por su lado: quedan aparte", () => {
  assert.equal(juntar("", "Desde la computadora.", "Desde el teléfono."), "Desde la computadora.\n\nDesde el teléfono.");
  // uno borró todo y escribió otra cosa, y el otro siguió lo que había
  assert.equal(juntar("Primera idea.", "Primera idea. Y lo de la compu.", "Nuevo texto"), "Primera idea. Y lo de la compu.\n\nNuevo texto");
  assert.equal(juntar("Primera idea.", "Nuevo texto", "Primera idea. Y lo del teléfono."), "Nuevo texto\n\nPrimera idea. Y lo del teléfono.");
  // una palabra que se sigue escribiendo no es otra cosa; y un párrafo aparte se entiende solo
  assert.equal(juntar("Dios me am", "Dios me am, amén.", "Dios me ama"), "Dios me am, amén.\n\nDios me ama");
  assert.equal(juntar("Dio", "Dio y más", "Dios"), "Dios y más");
  assert.equal(juntar("Dio", "Del bus.\n\nDio", "Dios me ama"), "Del bus.\n\nDios me ama");
  assert.equal(juntar("Uno dos", "Uno dos\n\nTres.", "").trim(), "Tres.");
  // donde los dos escribieron no se pegan las palabras
  assert.equal(juntar("Primero.\n\n", "Primero.\n\nMañana", "Primero.\n\nNoche"), "Primero.\n\nMañana\n\nNoche");
});

test("reflexión: cambiaron lo mismo: ese párrafo queda de las dos maneras, y los demás una vez", () => {
  const p = (medio: string) => `Primero.\n\n${medio}\n\nAl final.`;
  assert.equal(juntar(p("Dios me ama mucho a mí"), p("Dios me ama siempre a mí"), p("Dios me ama tanto a mí")), p("Dios me ama siempre a mí\n\nDios me ama tanto a mí"));
  // uno lo borró y el otro lo corrigió: no se pierde lo corregido
  assert.equal(juntar(p("Dios me ama mucho a mí"), "Primero.\n\nAl final.", p("Dios me ama tanto a mí")), p("Dios me ama tanto a mí"));
  // los dos corrigieron igual la errata, y uno además agregó algo en medio: eso no es cambiar lo mismo
  assert.equal(juntar("Dios me pewdonó ayer en mi casa", "Dios me perdonó ayer mismo en mi casa", "Dios me perdonó ayer en mi casa"), "Dios me perdonó ayer mismo en mi casa");
});

test("reflexión: lo que uno borra se borra, y queda lo que el otro agregó sin que lo viera", () => {
  assert.equal(juntar("Uno dos tres", "Uno dos tres cuatro", "Uno tres"), "Uno tres cuatro");
  assert.equal(juntar("Uno dos trs", "Uno dos trs cuatro", "Uno dos tres"), "Uno dos tres cuatro");
  assert.equal(juntar("Uno.\n\nDos.", "Uno.", "Uno.\n\nDos.\n\nTres."), "Uno.\n\nTres.");
  // uno borró el párrafo entero y el otro lo siguió: un pedazo suelto no se entendería, y queda entero
  assert.equal(juntar("Uno dos", "Uno dos tres", ""), "Uno dos tres");
  assert.equal(juntar("Uno dos", "", "Uno dos tres"), "Uno dos tres");
  assert.equal(juntar("Uno.\n\nDos.", "Uno.", "Uno.\n\nDos. Y más."), "Uno.\n\nDos. Y más.");
});

test("reflexión: los mismos párrafos en otro orden (llegaron así, de varias páginas) no son un cambio", () => {
  assert.equal(juntar("Uno.\n\nDos.", "Dos.\n\nUno.", "Uno.\n\nDos. Tres."), "Uno.\n\nDos. Tres.");
  assert.equal(juntar("Uno.\n\nDos.", "Dos.\n\nUno.", ""), "");
  // con algo más, sí
  assert.equal(juntar("Uno.\n\nDos.", "Dos.\n\nUno.\n\nTres.", "Uno.\n\nDos. Y cuatro.").split("Tres.").length, 2);
});

test("reflexión: varios cambios de cada lado, en párrafos distintos: quedan todos y nada se repite", () => {
  const p = (...x: string[]) => x.join("\n\n");
  const [a, b, c] = ["Dios me hablo de perdonar a mi hermano.", "Esta semana lo voy a llamar por teléfono.", "Quiero ser como José en Egipto."];
  assert.equal(juntar(p(a, b, c), p(a, b.replace("semana", "noche"), c), p(a.replace("hablo", "habló"), b, `${c} Amén.`)), p(a.replace("hablo", "habló"), b.replace("semana", "noche"), `${c} Amén.`));
  // en el mismo párrafo, con bastante en medio que siguió igual
  assert.equal(juntar(a, a.replace("Dios", "Jesús"), a.replace("hermano", "papá")), "Jesús me hablo de perdonar a mi papá.");
  // corrigieron igual la misma errata, y además cada uno algo más
  assert.equal(juntar(p(a, b), p(a.replace("hablo", "habló"), `${b} Hoy.`), p(`Sí: ${a.replace("hablo", "habló")}`, b)), p(`Sí: ${a.replace("hablo", "habló")}`, `${b} Hoy.`));
  // un párrafo nuevo no se mete en medio de lo que el otro agregó al de atrás o al que sigue
  assert.equal(juntar(p(a, c), p(a, b, c), p(`${a} Hoy.`, `Señor: ${c}`)), p(`${a} Hoy.`, b, `Señor: ${c}`));
  assert.equal(juntar(a, p(a, b), `${a} Hoy.`), p(`${a} Hoy.`, b));
  // uno quitó un párrafo que el otro corrigió, y el otro cambió también el que sigue
  assert.equal(juntar(p(a, b, c), p(a, `${c} Amén.`), p(a, b.replace("semana", "noche"), c)), p(a, b.replace("semana", "noche"), `${c} Amén.`));
  // uno unió dos párrafos y el otro agregó al comienzo del segundo: no se pegan
  assert.equal(juntar(p(a, b), `${a} ${b}`, p(a, `Sí. ${b}`)), `${a} Sí. ${b}`);
});

test("reflexión, al azar: cada uno cambia párrafos distintos, y queda justo lo de los dos", () => {
  for (let s = 1; s <= 4000; s++) {
    const a = azarDe(s);
    let n = 0;
    const w = () => `w${n++}`;
    const base = Array.from({ length: a.entre(1, 6) }, () => Array.from({ length: a.entre(5, 14) }, w));
    /** De quién es cada párrafo. */
    const de = base.map(() => a.entre(0, 2));
    const cambiado = base.map((q) => {
      if (a.si(0.15)) return null;
      let r = [...q];
      for (let k = a.entre(1, 3); k > 0; k--) {
        const i = a.entre(0, r.length);
        r = a.uno([() => [...r.slice(0, i), w(), ...r.slice(i + 1)], () => (r.length > 4 ? r.toSpliced(i, 1) : r), () => [...r.slice(0, i), w(), w(), ...r.slice(i)], () => [...r, w()]])();
      }
      return r;
    });
    const texto = (x: (string[] | null)[]) => x.flatMap((q) => (q ? [q.join(" ")] : [])).join("\n\n");
    const queda = (quien: number[]) => texto(base.map((q, i) => (quien.includes(de[i]) ? cambiado[i] : q)));
    const [b, uno, otro, los2] = [queda([]), queda([1]), queda([2]), queda([1, 2])];
    if (!uno || !otro || !los2) continue;
    assert.equal(juntar(b, uno, otro), los2, `semilla ${s}\nbase «${b}»\nuno «${uno}»\notro «${otro}»`);
  }
});

test("reflexión, al azar: cambien lo que cambien, nada de lo que nadie quitó se pierde ni quedan palabras pegadas", () => {
  for (let s = 1; s <= 6000; s++) {
    const a = azarDe(s);
    let n = 0;
    const w = () => `${"abc"[a.entre(0, 2)]}${n++}`;
    const sep = () => a.uno([" ", " ", " ", " ", "\n\n", "\n"]);
    const base = Array.from({ length: a.entre(0, 24) }, w).reduce((t, x) => (t ? t + sep() + x : x), "");
    const edita = () => {
      let t = base;
      for (let k = a.entre(1, 6); k > 0; k--) {
        const partes = t.split(/(\s+)/);
        const i = a.entre(0, partes.length - 1);
        const hasta = a.si(0.25) ? a.entre(i, partes.length - 1) : i;
        partes.splice(i, a.si(0.5) ? hasta - i + 1 : 0, ...a.uno([[], [w()], [w(), sep(), w()], [sep(), w(), sep()]]));
        // (lo que se pega al cortar, se separa: aquí cada palabra es una)
        t = partes.join(" ").replace(/ *(\n+) */g, "$1").replace(/ +/g, " ");
      }
      return t;
    };
    const [uno, otro] = [edita(), edita()];
    const son = (t: string) => t.split(/\s+/).filter(Boolean);
    const [B, U, O, Q] = [base, uno, otro, juntar(base, uno, otro)].map(son);
    const cuento = `semilla ${s}\nbase «${base}»\nuno «${uno}»\notro «${otro}»\nquedó «${Q.join(" ")}»`;
    for (const x of new Set([...U.filter((x) => !B.includes(x)), ...O.filter((x) => !B.includes(x)), ...B.filter((x) => U.includes(x) && O.includes(x))])) assert.ok(Q.includes(x), `falta ${x}\n${cuento}`);
    for (const x of Q) assert.ok(B.includes(x) || U.includes(x) || O.includes(x), `sobra ${x}\n${cuento}`);
    assert.ok(Q.length <= U.length + O.length, cuento);
  }
});

test("reflexión: con textos enormes no se queda pensando", () => {
  const va = Date.now();
  const largo = (x: string) => `${x} `.repeat(TOPE_REFLEXION / 2).slice(0, TOPE_REFLEXION);
  juntar(largo("a"), `b ${largo("a")} c`, `${largo("a")} ${largo("b")}`);
  const mezcla = (s: number) => Array.from({ length: 950 }, ((a) => () => a.uno(["a", "b", "c"]))(azarDe(s))).join(" ");
  juntar(mezcla(1), mezcla(2), mezcla(3));
  assert.ok(Date.now() - va < 1500);
});

test("reflexión: lo que llega dos veces se guarda una, aunque en medio lo hayan corregido o borrado en otro aparato", () => {
  const uno = aplicar(nada, de("paaaa", 1, "Dios me perdonó."));
  assert.deepEqual(uno, { texto: "Dios me perdonó.", marcas: { paaaa: 1 }, vez: 1 });
  const corregida = aplicar(uno, de("pbbbb", 4, "Dios me perdonó a mí.", "Dios me perdonó."));
  assert.equal(aplicar(corregida, de("paaaa", 1, "Dios me perdonó.")), corregida);
  const borrada = aplicar(uno, de("pbbbb", 4, "", "Dios me perdonó."));
  assert.equal(aplicar(borrada, de("paaaa", 1, "Dios me perdonó.")), borrada);
});

test("reflexión: si no se supo que llegó, lo que sigue parte de eso: ni se repite la errata ni vuelve lo borrado", () => {
  const llego = aplicar(nada, de("paaaa", 2, "Dios me pewd"));
  const antes = [{ n: 1, texto: "Dios" }, { n: 2, texto: "Dios me pewd" }, { n: 5, texto: "Dios me per" }];
  assert.equal(aplicar(llego, de("paaaa", 7, "Dios me perdonó", "", antes)).texto, "Dios me perdonó");
  assert.equal(aplicar(llego, de("paaaa", 7, "", "", antes)).texto, "");
  // lo de otro aparato que llegó en medio sigue ahí
  const conOtro = aplicar(llego, de("pbbbb", 1, "Dios me pewd\n\nOtra cosa.", "Dios me pewd"));
  assert.equal(aplicar(conOtro, de("paaaa", 7, "Dios me perdonó", "", antes)).texto, "Dios me perdonó\n\nOtra cosa.");
});

test("reflexión: lo que una página siguió de otras va primero, haya llegado o no lo de cada una", () => {
  const [a, b] = [de("paaaa", 6, "Lo del bus."), de("pbbbb", 2, "Lo de la casa.")];
  const junto = [a, b].reduce(aplicar, nada).texto;
  assert.equal(junto, "Lo del bus.\n\nLo de la casa.");
  const sigue = de("pcccc", 1, junto.replace("bus", "autobús"), junto, [], [a, b]);
  for (const llegaron of [[], [a], [a, b]]) {
    const g = [...llegaron, sigue].reduce(aplicar, nada);
    assert.equal(g.texto, "Lo del autobús.\n\nLo de la casa.");
    assert.deepEqual(g.marcas, { paaaa: 6, pbbbb: 2, pcccc: 1 });
    // y si después vuelve a llegar algo de aquellas, ya estaba
    for (const q of [a, b, sigue]) assert.equal(aplicar(g, q), g);
  }
  // solo había llegado la segunda: la primera no se da por llegada
  assert.match([b, sigue].reduce(aplicar, nada).texto, /autobús/);
  assert.equal([b, de("pcccc", 1, junto, junto, [], [a, b])].reduce(aplicar, nada).texto, "Lo de la casa.\n\nLo del bus.");
  // ya había llegado algo de la que sigue: lo de las otras no se suma otra vez, aunque el servidor ya no se acuerde de ellas
  const luego = de("pcccc", 3, "Lo del bus.", junto, [{ n: 1, texto: junto }], [a, b]);
  assert.equal(aplicar({ texto: junto, marcas: { pcccc: 1 }, vez: 9 }, luego).texto, "Lo del bus.");
});

test("reflexión: lo que una página siguió de otra no se suma otra vez, aunque ya no se acuerde de esa otra", () => {
  const hay: Guardada = { texto: "En la tarde. Y en la noche.", marcas: { pdos: 3 }, vez: 80 };
  const sigue = de("pdos", 4, "En la tarde.", "En la mañana.", [{ n: 3, texto: hay.texto }], [de("puno", 2, "En la mañana.")]);
  assert.equal(aplicar(hay, sigue).texto, "En la tarde.");
});

test("reflexión: se acuerda de las últimas páginas, y las marcas van y vuelven de la base", () => {
  let g = nada;
  for (let i = 0; i < 60; i++) g = aplicar(g, de(`p${1000 + i}`, 1, `${g.texto} w${i}`, g.texto));
  assert.equal(Object.keys(g.marcas).length, 50);
  assert.equal(g.marcas.p1059, 1);
  assert.equal(g.marcas.p1000, undefined);
  assert.equal(g.vez, 60);
  // la que sigue escribiendo no se olvida
  assert.equal(aplicar(g, de("p1010", 2, g.texto, g.texto)).marcas.p1010, 2);
  assert.equal(Object.keys(aplicar(g, de("p1010", 2, g.texto, g.texto)).marcas).at(-1), "p1010");
  assert.deepEqual(leerGuardada(g.texto, sello(g)), g);
  assert.deepEqual(leerGuardada(null, null), nada);
  for (const mal of ["", "x", "0 paaaa", "0 paaaa:0", "0 paaaa:-1", "0 constructor:3", "0 __proto__:3", "paaaa:3"]) assert.deepEqual(leerGuardada("", mal), nada);
});

test("reflexión: lo que manda una página se revisa", () => {
  const bien = { pagina: "paaaa", n: 1, texto: "Hola", base: "", antes: [], primero: [] };
  assert.deepEqual(leerEscrito({ ...bien, sobra: 1 }), bien);
  for (const mal of [null, undefined, "x", {}, { texto: "Hola" }, { ...bien, pagina: "constructor" }, { ...bien, pagina: 7 }, { ...bien, n: 0 }, { ...bien, n: 1.5 }, { ...bien, n: "1" }, { ...bien, texto: 7 }, { ...bien, base: null }, { ...bien, antes: null }, { ...bien, primero: null }]) assert.equal(leerEscrito(mal), null);
  assert.deepEqual(leerEscrito({ ...bien, antes: [null, { n: 2, texto: "x" }, { n: 2 }, 7] })?.antes, [{ n: 2, texto: "x" }]);
  assert.deepEqual(leerEscrito({ ...bien, primero: [null, bien, { n: 2, texto: "x" }, { ...bien, pagina: "PP" }] })?.primero, [{ pagina: "paaaa", n: 1, texto: "Hola", base: "", antes: [] }]);
  const muchas = Array.from({ length: 90 }, (_, i) => ({ ...bien, n: i + 1 }));
  assert.deepEqual([leerEscrito({ ...bien, antes: muchas })?.antes, leerEscrito({ ...bien, primero: muchas })?.primero].map((x) => [x?.length, x?.at(-1)?.n]), [[50, 90], [50, 90]]);
  assert.equal(leerEscrito({ ...bien, texto: "a\0b" }, (t) => t.replaceAll("\0", ""))?.texto, "ab");
});

test("reflexión: junto lo de varios aparatos no pasa del tope, ni parte un emoji", () => {
  const largo = "palabra ".repeat(1200);
  const g = aplicar({ ...nada, texto: largo }, de("paaaa", 1, `otra ${largo}`));
  assert.ok(g.texto.length <= TOPE_REFLEXION);
  assert.equal(leerEscrito({ pagina: "paaaa", n: 1, texto: `${"a".repeat(TOPE_REFLEXION - 1)}🙏`, base: "", antes: [], primero: [] })?.texto, "a".repeat(TOPE_REFLEXION - 1));
});
