// Las formas de jugar (shared/practicas.ts, `FORMATOS`): cada actividad del contenido, en cada forma en que se puede
// jugar y con varias semillas, se responde entera bien (vale 1) y entera mal (vale menos); lo que ve el alumno no
// delata la respuesta y cada forma trae su consigna. Así una materia nueva queda probada en todas sus formas sola.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  configSopa, contestar, contestarOtraVez, crucigramaDe, deOtraForma, enLetras, escritoIgual, formatoDificil, formatosPosibles, listaDe, notaAdivina, notaMemoria, nuevoEstado, opcionesCarrera, ordenDeLista, otraVez, pistaDe, preguntaDe, rearmada,
  trozosDe, vistaDe, vuelve,
  type EstadoItem,
} from "./academia-practicas-calificar";
import { TODAS_LAS_PRACTICAS, actividadesDe } from "./academia/practicas/index";
import type { Actividad } from "./academia/practicas/tipos";
import { FORMATOS, FORMATOS_RETIRADOS, FORMATOS_SOLO_PARA_APRENDER, PRACTICAS, extraDeLecciones, notaIntento, puntosDeIntento, type Formato, type RespuestaPractica } from "@shared/practicas";

const huecos = (texto: string) => [...texto.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1]);
const conPalabras = (texto: string) => texto.replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/\s+/g, " ").trim();

/** Si una palabra está en la sopa de letras, en línea recta y en cualquier sentido. */
function enSopa(filas: string[], w: string): boolean {
  const N = filas.length;
  const sentidos = [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1], [-1, 1]];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++)
      for (const [dr, dc] of sentidos) {
        let ok = true;
        for (let k = 0; k < w.length && ok; k++) if (filas[r + dr * k]?.[c + dc * k] !== w[k]) ok = false;
        if (ok) return true;
      }
  return false;
}
const normal = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** La respuesta buena (o una mala) del paso en que va, con lo que sabe el servidor. */
function respuesta(a: Actividad, e: EstadoItem, bien: boolean): RespuestaPractica | null {
  const v: any = a.versiones[e.version];
  const r: any = e.rondas?.[e.paso];
  const otra = (k: number, n: number) => (bien ? k : (k + 1) % n);
  switch (e.formato as Formato) {
    case "relampago":
      return { pieza: "tarjetas", opcion: otra(r.opciones.indexOf(r.i), r.opciones.length) };
    case "lugar": {
      const p = v.preguntas[e.orden.preguntas[e.paso]];
      return { pieza: "mapa", lugar: bien ? p.lugar : v.lugares.find((l: string) => l !== p.lugar) };
    }
    case "banco":
    case "elige":
    case "escribe":
      return { pieza: "completa", huecos: bien ? huecos(v.texto) : huecos(v.texto).map(() => "zzzz") };
    case "parejas": {
      const pares = v.pares.map((_: unknown, i: number) => e.orden.derecha.indexOf(i));
      return { pieza: "relaciona", pares: bien ? pares : [...pares.slice(1), pares[0]] };
    }
    case "elige-pareja":
      return { pieza: "relaciona", opcion: otra(r.opciones.indexOf(r.i), r.opciones.length) };
    case "recuadros":
      return { pieza: "clasifica", grupos: e.orden.frases.map((i) => (bien ? v.frases[i].grupo : (v.frases[i].grupo + 1) % v.grupos.length)) };
    case "desliza":
      return { pieza: "clasifica", grupo: otra(v.frases[e.orden.frases[e.paso]].grupo, 2) };
    case "intruso":
      return { pieza: "clasifica", frase: otra(r.frases.indexOf(r.intruso), r.frases.length) };
    case "lista": {
      if (a.pieza !== "ordena" && a.pieza !== "linea") return null;
      const orden = listaDe(a, v).textos.map((_: unknown, i: number) => ordenDeLista(a, e).indexOf(i));
      return { pieza: a.pieza, orden: bien ? orden : [...orden].reverse() } as RespuestaPractica;
    }
    case "escalones": {
      const opciones = ordenDeLista(a, e).filter((k) => k >= e.paso);
      return { pieza: a.pieza, opcion: otra(opciones.indexOf(e.paso), opciones.length) } as RespuestaPractica;
    }
    case "donde-va":
      return { pieza: a.pieza, opcion: otra(r.hueco, listaDe(a, v).textos.length) } as RespuestaPractica;
    case "verdad-o-error":
      return { pieza: "verdad", verdad: bien ? v.afirmaciones[e.paso].verdad : !v.afirmaciones[e.paso].verdad };
    case "cual-falsa":
      return { pieza: "verdad", frase: otra(r.correcta, r.items.length) };
    case "frases":
    case "detective":
      return { pieza: "error", frase: otra(e.orden.frases.indexOf(v.malo), v.frases.length) };
    case "opciones":
    case "chat":
      return { pieza: "situacion", opcion: otra(e.orden.opciones.indexOf(v.opciones.findIndex((o: any) => o.bien)), v.opciones.length) };
    case "anagrama":
      return { pieza: "completa", huecos: [bien ? huecos(v.texto)[e.paso] : "zzzz"] };
    case "sopa": {
      // (8-dic) bien: encuentra todas las de la lista (la primera, marcada al revés: vale de una punta a la otra o al
      // contrario) y completa la frase; mal: no encuentra ninguna y pone cualquier cosa
      const todas = (e.rondas![0].colocadas as { trazo: number[] }[]).map((x) => x.trazo);
      return bien
        ? { pieza: "completa", trazos: todas.map((t, k) => (k === 0 ? [t[2], t[3], t[0], t[1]] : t)), huecos: huecos(v.texto) }
        : { pieza: "completa", trazos: [], huecos: huecos(v.texto).map(() => "zzzz") };
    }
    case "crucigrama":
      return { pieza: "completa", huecos: (e.rondas![0].palabras as { i: number }[]).map((x) => (bien ? huecos(v.texto)[x.i].toLowerCase() : "zzzz")) };
    case "arma": {
      const orden = e.rondas![0].orden as number[];
      const correcto = orden.map((_, i) => orden.indexOf(i));
      return { pieza: "completa", orden: bien ? correcto : [...correcto].reverse() };
    }
    case "memoria": {
      // (mal: se equivoca más de lo que se perdona y después las encuentra; bien: siempre la pareja)
      const cartas = e.rondas![0].cartas as { par: number; lado: number }[];
      const quedan = cartas.map((_, i) => i).filter((i) => !(e.orden.descubiertas ?? []).includes(i));
      const i = quedan[0];
      const pareja = quedan.find((k) => k !== i && cartas[k].par === cartas[i].par)!;
      const otraCarta = quedan.find((k) => k !== i && cartas[k].par !== cartas[i].par);
      const fallar = !bien && (e.orden.fallos?.[0] ?? 0) <= Math.round(v.pares.length * 1.5) && otraCarta != null;
      return { pieza: "relaciona", cartas: [i, fallar ? otraCarta! : pareja] };
    }
    case "atrapa": {
      const r0 = e.rondas![0];
      const del = (r0.frases as number[]).map((k, d) => (v.frases[k].grupo === r0.grupo ? d : -1)).filter((d) => d >= 0);
      return { pieza: "clasifica", atrapadas: bien ? del : (r0.frases as number[]).map((_, d) => d).filter((d) => !del.includes(d)) };
    }
    case "adivina": {
      // (bien: la próxima letra que falta; mal: una que no está, hasta que se apague la lámpara)
      const palabra = enLetras(huecos(v.texto)[e.rondas![0].hueco].trim());
      const dichas = new Set((e.orden.dichas ?? []).map((x) => String.fromCodePoint(x)));
      const faltan = [...new Set([...palabra])].filter((x) => !dichas.has(x));
      const ajenas = [..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"].filter((x) => !palabra.includes(x) && !dichas.has(x));
      return { pieza: "completa", letra: (bien ? faltan[0] : ajenas[0]).toLowerCase() };
    }
    case "globos": {
      const items = e.rondas![0].items as { v: number; i: number }[];
      const verdad = items.map((x) => (a.versiones[x.v] as any).afirmaciones[x.i].verdad as boolean);
      return { pieza: "verdad", reventadas: items.map((_, d) => d).filter((d) => verdad[d] === bien) };
    }
    case "laberinto": {
      // (bien: la puerta de la verdad; mal: la otra)
      const puertas = e.rondas![0].cruces[e.paso].puertas as { v: number; i: number }[];
      const buena = puertas.findIndex((x) => (a.versiones[x.v] as any).afirmaciones[x.i].verdad);
      return { pieza: "verdad", puerta: bien ? buena : 1 - buena };
    }
    case "carrera": {
      // (bien: la pareja de la idea que corre; mal: otra de las que quedan; la última no tiene otra)
      const opciones = opcionesCarrera(e);
      const k = opciones.indexOf((e.rondas![0].salida as number[])[e.paso]);
      return { pieza: "relaciona", opcion: bien || opciones.length < 2 ? k : (k + 1) % opciones.length };
    }
    default:
      return null;
  }
}

/** Lo que ve el alumno no dice cuál es la buena. */
function revisarVista(a: Actividad, e: EstadoItem, donde: string) {
  const vista = vistaDe(a, e);
  assert.equal(vista.formato, e.formato, donde);
  assert.ok(vista.consigna && vista.consigna.trim().length > 5, `${donde}: sin consigna`);
  const json = JSON.stringify(vista);
  assert.ok(!/"(bien|verdad|malo|correcta|correctas|intruso|explica|apoyo|errores|clave|reverso)":/.test(json), `${donde}: la vista delata la respuesta: ${json}`);
  assert.ok(!/\[\[[^\]"]+\]\]/.test(json), `${donde}: se ven los huecos`);
  const v: any = a.versiones[e.version];
  const distintas = (l: string[], que: string) => assert.equal(new Set(l.map(normal)).size, l.length, `${donde}: ${que} repetidas: ${l.join(" | ")}`);
  switch (vista.formato) {
    case "relampago":
      assert.equal(vista.opciones.length, 3, donde);
      distintas(vista.opciones, "respuestas");
      break;
    case "elige":
      for (const par of vista.opciones) {
        assert.equal(par.length, 2, donde);
        distintas(par, "palabras");
      }
      break;
    case "escribe":
      assert.deepEqual(vista.letras, huecos(v.texto).map((h) => h.length), donde);
      assert.deepEqual(vista.iniciales, huecos(v.texto).map((h) => h.charAt(0)), donde);
      break;
    case "elige-pareja":
      assert.equal(vista.opciones.length, 3, donde);
      distintas(vista.opciones, "parejas");
      break;
    case "intruso":
      assert.equal(vista.frases.length, 4, donde);
      distintas(vista.frases, "frases");
      break;
    case "escalones":
      distintas(vista.opciones, "pasos");
      assert.equal(vista.colocados.length, vista.paso, donde);
      break;
    case "donde-va":
      assert.equal(vista.lista.length, listaDe(a, v).textos.length - 1, donde);
      assert.ok(!vista.lista.includes(vista.suelto), `${donde}: el paso suelto sigue en la lista`);
      break;
    case "cual-falsa":
      assert.equal(vista.afirmaciones.length, 3, donde);
      distintas(vista.afirmaciones, "afirmaciones");
      break;
    case "anagrama": {
      const h = huecos(v.texto)[vista.hueco].trim().toLocaleUpperCase("es");
      assert.deepEqual([...vista.letras].sort(), [...h].sort(), `${donde}: las letras no son las de la palabra`);
      assert.notEqual(vista.letras.join(""), h, `${donde}: las letras van en su orden`);
      assert.deepEqual(vista.hechas, huecos(v.texto).slice(0, vista.hueco), donde);
      break;
    }
    case "sopa": {
      const N = vista.filas.length;
      assert.ok(N >= 9 && N <= 11, `${donde}: una sopa de ${N} no cabe en el teléfono`);
      for (const fila of vista.filas) assert.match(fila, new RegExp(`^[A-ZÑ]{${N}}$`), donde);
      assert.equal(vista.buscar, huecos(v.texto).length, donde);
      const lista = vista.palabras ?? [];
      for (const h of huecos(v.texto)) {
        assert.ok(enSopa(vista.filas, enLetras(h)), `${donde}: ${h} no está en la sopa`);
        assert.ok(lista.some((x) => x.grupo === "frase" && enLetras(x.texto) === enLetras(h)), `${donde}: ${h} no está en la lista`);
      }
      for (const x of lista) assert.ok(enSopa(vista.filas, enLetras(x.texto)), `${donde}: ${x.texto} está en la lista y no en la sopa`);
      assert.equal(new Set(lista.map((x) => enLetras(x.texto))).size, lista.length, `${donde}: una palabra repetida en la lista`);
      break;
    }
    case "crucigrama": {
      const hs = huecos(v.texto);
      assert.deepEqual(vista.palabras.map((x) => x.hueco).sort(), hs.map((_, i) => i), `${donde}: faltan palabras`);
      assert.ok(vista.filas <= 12 && vista.columnas <= 12, `${donde}: no cabe en el teléfono`);
      const casillas = new Map<string, { letra: string; sentidos: string }>();
      for (const x of vista.palabras) {
        const w = enLetras(hs[x.hueco]);
        assert.equal(x.largo, w.length, donde);
        for (let j = 0; j < w.length; j++) {
          const f = x.fila + (x.dir === "v" ? j : 0);
          const c = x.col + (x.dir === "h" ? j : 0);
          assert.ok(f >= 0 && f < vista.filas && c >= 0 && c < vista.columnas, `${donde}: se sale del crucigrama`);
          const ya = casillas.get(`${f},${c}`);
          assert.ok(!ya || (ya.letra === w[j] && !ya.sentidos.includes(x.dir)), `${donde}: el cruce no coincide`);
          casillas.set(`${f},${c}`, { letra: w[j], sentidos: (ya?.sentidos ?? "") + x.dir });
        }
      }
      break;
    }
    case "arma": {
      const palabras = (s: string) => s.split(" ").sort();
      const correcta = (e.rondas![0].trozos as string[]).join(" ");
      assert.ok(vista.trozos.length >= 3 && vista.trozos.length <= 5, `${donde}: ${vista.trozos.length} trozos`);
      assert.ok(conPalabras(v.texto).includes(correcta), `${donde}: la oración no es del texto`);
      assert.ok(!/[.!?…]\s+[A-ZÁÉÍÓÚÑ]/.test(correcta.replace(/\b[a-zA-Z]\.\s/g, "")), `${donde}: arma más de una oración: ${correcta}`);
      assert.deepEqual(palabras(vista.trozos.join(" ")), palabras(correcta), `${donde}: los trozos no son la oración`);
      assert.notEqual(vista.trozos.join(" "), correcta, `${donde}: los trozos van en su orden`);
      assert.ok(!/[«»]/.test(v.texto), `${donde}: una cita no se arma`);
      break;
    }
    case "memoria":
      assert.equal(vista.cartas.length, v.pares.length * 2, donde);
      assert.deepEqual([...vista.cartas].sort(), (v.pares as string[][]).flat().sort(), donde);
      assert.equal(vista.pasos, v.pares.length, donde);
      assert.equal(vista.descubiertas.length, vista.paso * 2, donde);
      break;
    case "atrapa":
      assert.ok(v.grupos.includes(vista.grupo), donde);
      assert.deepEqual([...vista.frases].sort(), v.frases.map((f: any) => f.texto).sort(), donde);
      break;
    case "adivina": {
      const palabra = [...huecos(v.texto)[vista.hueco].trim()];
      assert.equal(vista.patron.length, palabra.length, donde);
      assert.ok(vista.patron.every((x, k) => x === null || x === palabra[k]), `${donde}: el patrón no es de la palabra`);
      assert.equal(vista.partes.filter((x) => typeof x !== "string").length, 1, `${donde}: se adivina una sola palabra`);
      assert.ok(vista.fallos < vista.gotas, donde);
      break;
    }
    case "globos": {
      const items = e.rondas![0].items as { v: number; i: number }[];
      const verdad = items.map((x) => (a.versiones[x.v] as any).afirmaciones[x.i].verdad as boolean);
      assert.ok(verdad.filter(Boolean).length >= 2 && verdad.filter((x) => !x).length >= 2, `${donde}: hacen falta 2 verdades y 2 errores`);
      distintas(vista.frases, "frases");
      break;
    }
    case "laberinto": {
      const cruces = e.rondas![0].cruces as { puertas: { v: number; i: number }[] }[];
      const afirm = (x: { v: number; i: number }) => (a.versiones[x.v] as any).afirmaciones[x.i];
      assert.ok(vista.pasos >= 2 && vista.pasos <= 4, `${donde}: ${vista.pasos} cruces`);
      assert.equal(vista.pasos, cruces.length, donde);
      assert.equal(vista.puertas.length, 2, donde);
      assert.deepEqual(vista.puertas, cruces[vista.paso].puertas.map((x) => afirm(x).texto), donde);
      assert.equal(cruces[vista.paso].puertas.filter((x) => afirm(x).verdad).length, 1, `${donde}: cada cruce trae una verdad y un error`);
      assert.equal(vista.pasados.length, vista.paso, donde);
      // (ninguna afirmación se repite en todo el laberinto)
      distintas(cruces.flatMap((c) => c.puertas.map((x) => afirm(x).texto)), "afirmaciones del laberinto");
      break;
    }
    case "carrera": {
      const salida = e.rondas![0].salida as number[];
      assert.ok(v.pares.length >= 3 && v.pares.length <= 5, `${donde}: ${v.pares.length} parejas`);
      assert.equal(vista.pasos, v.pares.length, donde);
      assert.equal(vista.idea, v.pares[salida[vista.paso]][0], donde);
      assert.equal(vista.opciones.length, v.pares.length - vista.paso, `${donde}: abajo van las que quedan`);
      assert.ok(vista.opciones.includes(v.pares[salida[vista.paso]][1]), `${donde}: su pareja no está abajo`);
      distintas(vista.opciones, "opciones");
      assert.equal(vista.hechas.length, vista.paso, donde);
      assert.ok(!vista.hechas.some((h) => vista.opciones.includes(h.pareja)), `${donde}: una pareja resuelta sigue abajo`);
      break;
    }
    default:
      break;
  }
}

/** Juega la actividad entera: devuelve el puntaje final (de 0 a 1). */
function jugar(a: Actividad, e0: EstadoItem, bien: boolean, donde: string): number {
  let e = e0;
  for (let paso = 0; paso < 30; paso++) {
    revisarVista(a, e, `${donde} paso ${paso + 1}`);
    const r = respuesta(a, e, bien);
    assert.ok(r, `${donde}: sin respuesta para la forma ${e.formato}`);
    const { devolucion, estado } = contestar(a, e, r!);
    if (bien) assert.equal(devolucion.puntaje, 1, `${donde} paso ${paso + 1}: la buena no vale 1`);
    if (devolucion.terminada) return devolucion.puntajeActividad ?? -1;
    assert.ok(devolucion.siguiente, `${donde}: sin paso siguiente`);
    e = estado;
  }
  throw new Error(`${donde}: no termina`);
}

for (const p of TODAS_LAS_PRACTICAS) {
  test(`${p.materia}: cada actividad se juega bien en todas sus formas`, () => {
    let jugadas = 0;
    for (const [leccion, actividades] of Object.entries(p.lecciones)) {
      for (const a of actividades) {
        if (a.pieza === "explica" || (FORMATOS[a.pieza].length < 2 && a.pieza !== "mapa")) continue;
        a.versiones.forEach((_, version) => {
          const formas = formatosPosibles(a, version, "guiada");
          assert.ok(formas.length >= 1, `${leccion}/${a.id} v${version + 1}: ninguna forma`);
          for (const f of formatosPosibles(a, version, "cuenta")) assert.ok(!FORMATOS_SOLO_PARA_APRENDER.includes(f), `${leccion}/${a.id}: ${f} en la que cuenta`);
          for (const f of formas) {
            for (const semilla of [7, 1234, 98765]) {
              const donde = `${leccion}/${a.id} v${version + 1} ${f} (semilla ${semilla})`;
              const e = nuevoEstado(leccion, a, version, semilla, f);
              assert.equal(e.formato, f, donde);
              assert.equal(jugar(a, e, true, donde), 1, `${donde}: todo bien no vale 1`);
              assert.ok(jugar(a, e, false, donde) < 1, `${donde}: todo mal vale 1`);
              jugadas++;
            }
          }
        });
      }
    }
    assert.ok(jugadas > 0 || Object.values(p.lecciones).every((l) => !l.length), "hay actividades y ninguna se jugó");
  });
}

test("las formas cambian con la semilla: no siempre la misma ronda", () => {
  const p = TODAS_LAS_PRACTICAS.find((x) => x.materia === "n1-salvacion")!;
  const a = p.lecciones["n1-salvacion-1"].find((x) => x.pieza === "tarjetas")!;
  const preguntas = new Set<string>();
  for (let semilla = 1; semilla < 30; semilla++) {
    const vista = vistaDe(a, nuevoEstado("n1-salvacion-1", a, 0, semilla, "relampago"));
    if (vista.formato === "relampago") preguntas.add(vista.pregunta);
  }
  assert.ok(preguntas.size > 1, "la primera pregunta del relámpago cambia");
});

test("la pregunta de la consigna y lo escrito a mano", () => {
  assert.equal(preguntaDe("¿Es ayuno bíblico o no lo es? Lleva cada frase a su grupo."), "¿Es ayuno bíblico o no lo es?");
  assert.equal(preguntaDe("Jesús corrigió dos errores. ¿Cuál es cada ejemplo? Lleva cada frase a su recuadro."), "Jesús corrigió dos errores. ¿Cuál es cada ejemplo?");
  assert.equal(preguntaDe("Une cada idea con lo que le corresponde."), null);
  assert.equal(preguntaDe(undefined), null);
  assert.equal(escritoIgual("padre", "Padre"), true);
  assert.equal(escritoIgual("Espiritu", "Espíritu"), true);
  assert.equal(escritoIgual("regalos", "regalo"), true, "una letra de más en una palabra larga");
  assert.equal(escritoIgual("Dios", "Padre"), false);
  assert.equal(escritoIgual("de", "fe"), false, "en las cortas no se perdona nada");
  assert.equal(escritoIgual("", "fe"), false);
});

test("un intento de antes de las formas (sin forma ni rondas) se sigue jugando", () => {
  const p = TODAS_LAS_PRACTICAS.find((x) => x.materia === "n1-salvacion")!;
  for (const a of p.lecciones["n1-salvacion-1"]) {
    if (a.pieza === "explica") continue;
    const nuevo = nuevoEstado("n1-salvacion-1", a, 0, 55);
    const { formato: _f, rondas: _r, total: _t, ...viejo } = nuevo;
    const e = viejo as EstadoItem;
    const vista = vistaDe(a, e);
    assert.ok(vista.consigna, `${a.id}: sin vista`);
    if (a.pieza === "tarjetas") {
      const r = contestar(a, e, { pieza: "tarjetas", opcion: 0 });
      assert.equal(r.devolucion.terminada, true, "el relámpago de antes termina en un paso");
    }
  }
});

test("la línea del tiempo se juega en sus tres formas (lista, escalones y ¿dónde va?)", () => {
  const eventos = [
    { texto: "Dios llama a Abraham", fecha: "Hacia el 2000 a. C." },
    { texto: "Moisés saca al pueblo de Egipto", fecha: "Hacia el 1446 a. C." },
    { texto: "David reina en Jerusalén", fecha: "Hacia el 1000 a. C." },
    { texto: "El pueblo va al exilio en Babilonia", fecha: "586 a. C." },
    { texto: "El regreso a Jerusalén", fecha: "538 a. C." },
  ];
  const v = { consigna: "Ordena los hechos del primero al último.", eventos, explica: "Así avanza la historia.", apoyo: "una frase" };
  const a = { id: "z1", objetivo: 0, pieza: "linea", versiones: [v, { ...v, eventos: [...eventos].reverse().reverse() }] } as unknown as Actividad;
  const formas = formatosPosibles(a, 0, "guiada");
  assert.deepEqual(formas, ["lista", "escalones", "donde-va"]);
  for (const f of formas) {
    for (const semilla of [3, 77, 2024]) {
      const donde = `línea ${f} (semilla ${semilla})`;
      const e = nuevoEstado("prueba", a, 0, semilla, f);
      assert.equal(jugar(a, e, true, donde), 1, `${donde}: todo bien no vale 1`);
      assert.ok(jugar(a, e, false, donde) < 1, `${donde}: todo mal vale 1`);
    }
  }
  // al corregir ¿dónde va? o escalones, la explicación trae la fecha
  const e = nuevoEstado("prueba", a, 0, 5, "escalones");
  const r = contestar(a, e, respuesta(a, e, false)!);
  assert.match(r.devolucion.explica, /a\. C\./);
  assert.equal(vistaDe(a, e).pieza, "linea");
});

test("el reto de dominio usa la forma más difícil que se pueda, y se juega entero", () => {
  const p = TODAS_LAS_PRACTICAS.find((x) => x.materia === "n1-salvacion")!;
  for (const [leccion, actividades] of Object.entries(p.lecciones)) {
    for (const a of actividades) {
      if (a.pieza === "explica") continue;
      const f = formatoDificil(a, 0);
      assert.ok(formatosPosibles(a, 0, "reto").includes(f), `${leccion}/${a.id}: ${f}`);
      if (a.pieza === "completa") assert.equal(f, "escribe", "completar se escribe en el reto");
      if (a.pieza === "verdad") assert.equal(f, "cual-falsa");
      if (FORMATOS[a.pieza].length > 1) assert.equal(jugar(a, nuevoEstado(leccion, a, 0, 11, f), true, `${leccion}/${a.id} reto`), 1);
    }
  }
});

test("las dinámicas del catálogo: letras, crucigrama, trozos y memoria", () => {
  assert.equal(enLetras("Espíritu"), "ESPIRITU");
  assert.equal(enLetras("niño"), "NIÑO", "la ñ queda");
  assert.equal(enLetras("pingüino"), "PINGUINO");
  // el crucigrama: cada palabra cruza otra en una letra igual; sin letra común, no se arma
  const c = crucigramaDe(["gracia", "amor", "cruz"]);
  assert.ok(c, "gracia, amor y cruz se cruzan");
  assert.equal(c!.colocadas.length, 3);
  assert.equal(crucigramaDe(["luz", "pan"]), null, "sin letra común no se cruzan");
  assert.equal(crucigramaDe(["fe", "amor"]), null, "las de menos de 3 letras no van");
  // los trozos: en las comas y nunca después de «de», «que» o «y»
  const t = trozosDe("La gracia es el favor de Dios que no [[merecemos]], y nos salva por la fe.")!;
  assert.deepEqual(t, ["La gracia es el favor", "de Dios que no merecemos,", "y nos salva", "por la fe."]);
  assert.equal(trozosDe("Jesús dijo: «Yo soy el camino, y la verdad, y la vida; nadie viene al Padre, sino por mí»."), null, "un versículo no se arma");
  assert.equal(trozosDe("Muy corta la frase."), null);
  // con dos oraciones se arma una sola: la de la palabra clave (el orden de dos oraciones también podría ir al revés)
  assert.deepEqual(trozosDe("La gracia es el favor de Dios que no merecemos. La fe es la mano vacía que recibe el [[regalo]] de Dios.")?.join(" "), "La fe es la mano vacía que recibe el regalo de Dios.");
  assert.equal(trozosDe("Hacia el 2000 a. C. Dios llamó a [[Abraham]] para formar un pueblo nuevo.")?.join(" "), "Hacia el 2000 a. C. Dios llamó a Abraham para formar un pueblo nuevo.", "«a. C.» no corta la oración");
  // la memoria perdona los primeros errores (destapar también es recordar)
  assert.equal(notaMemoria(4, 0), 1);
  assert.equal(notaMemoria(4, 6), 1, "4 parejas: se perdonan 6");
  assert.ok(Math.abs(notaMemoria(4, 8) - 0.8) < 1e-9);
  assert.equal(notaMemoria(3, 50), 0.5, "nunca menos de la mitad");
});

test("la sopa, el crucigrama, la memoria y «¡Atrápalas!» califican a medias lo que está a medias", () => {
  const completa = { id: "z2", objetivo: 0, pieza: "completa", versiones: [{ texto: "La [[gracia]] y la [[verdad]] vinieron por [[Cristo]].", distractores: ["ley", "obras"], explica: "Así es.", apoyo: "una frase" }] } as unknown as Actividad;
  // la sopa: dos de tres palabras
  const es = nuevoEstado("prueba", completa, 0, 9, "sopa");
  assert.equal(es.formato, "sopa");
  const puestas = (es.rondas![0].colocadas as { trazo: number[]; respuesta: boolean }[]).filter((x) => x.respuesta).map((x) => x.trazo);
  const s = contestar(completa, es, { pieza: "completa", trazos: [puestas[0], puestas[1], [0, 0, 0, 0]] });
  assert.ok(Math.abs(s.devolucion.puntaje - 2 / 3) < 1e-9, "dos de tres");
  assert.equal(s.devolucion.correccion.pieza === "completa" && s.devolucion.correccion.formato === "sopa" && s.devolucion.correccion.faltan.length, 1);
  // la misma palabra dos veces cuenta una
  const s2 = contestar(completa, es, { pieza: "completa", trazos: [puestas[0], puestas[0], puestas[0]] });
  assert.ok(Math.abs(s2.devolucion.puntaje - 1 / 3) < 1e-9, "repetir una palabra no suma");
  // el crucigrama: sin tildes ni mayúsculas, y una mala
  const ec = nuevoEstado("prueba", completa, 0, 9, "crucigrama");
  assert.equal(ec.formato, "crucigrama");
  const orden = (ec.rondas![0].palabras as { i: number }[]).map((x) => x.i);
  const dadas = orden.map((i) => ["GRACIA", "verdád", "otra"][i]);
  const cr = contestar(completa, ec, { pieza: "completa", huecos: dadas });
  assert.ok(Math.abs(cr.devolucion.puntaje - 2 / 3) < 1e-9, "dos de tres en el crucigrama");
  // la memoria: un intento con cartas ya destapadas o repetidas es un error, no una pareja
  const relaciona = { id: "z3", objetivo: 0, pieza: "relaciona", versiones: [{ pares: [["Gracia", "Favor no merecido"], ["Fe", "Confianza en Dios"], ["Justificación", "Declarados justos"]], explica: "Así es.", apoyo: "una frase" }] } as unknown as Actividad;
  const em = nuevoEstado("prueba", relaciona, 0, 4, "memoria");
  assert.equal(em.formato, "memoria");
  const cartas = em.rondas![0].cartas as { par: number }[];
  const j = cartas.findIndex((x, k) => k > 0 && x.par === cartas[0].par);
  const m1 = contestar(relaciona, em, { pieza: "relaciona", cartas: [0, 0] });
  assert.equal(m1.devolucion.bien, false, "la misma carta dos veces no es pareja");
  assert.equal(m1.estado.paso, 0);
  const m2 = contestar(relaciona, m1.estado, { pieza: "relaciona", cartas: [0, j] });
  assert.equal(m2.devolucion.bien, true);
  assert.deepEqual(m2.estado.orden.descubiertas, [0, j]);
  const m3 = contestar(relaciona, m2.estado, { pieza: "relaciona", cartas: [0, j] });
  assert.equal(m3.devolucion.bien, false, "una pareja ya destapada no cuenta otra vez");
  // «¡Atrápalas!»: atrapar una que no es del grupo resta solo esa
  const clasifica = { id: "z4", objetivo: 0, pieza: "clasifica", versiones: [{ consigna: "¿Es por gracia o por obras? Lleva cada frase a su grupo.", grupos: ["Por gracia", "Por obras"], frases: [{ texto: "Un regalo", grupo: 0 }, { texto: "Sin merecerlo", grupo: 0 }, { texto: "Por fe", grupo: 0 }, { texto: "Un salario", grupo: 1 }, { texto: "Lo que me gané", grupo: 1 }], explica: "Así es.", apoyo: "una frase" }] } as unknown as Actividad;
  const ea = nuevoEstado("prueba", clasifica, 0, 4, "atrapa");
  assert.equal(ea.formato, "atrapa");
  const va = vistaDe(clasifica, ea);
  assert.ok(va.formato === "atrapa" && va.grupo === "Por gracia" && va.pregunta === "¿Es por gracia o por obras?");
  const r0 = ea.rondas![0];
  const del = (r0.frases as number[]).map((k, d) => (k <= 2 ? d : -1)).filter((d) => d >= 0);
  const otra = (r0.frases as number[]).findIndex((k) => k > 2);
  const at = contestar(clasifica, ea, { pieza: "clasifica", atrapadas: [...del, otra] });
  assert.ok(Math.abs(at.devolucion.puntaje - 4 / 5) < 1e-9, "una de cinco mal");
});

test("(8-dic) la sopa para aprender: la lista a la vista, el tamaño de cada nivel y la frase que se completa", () => {
  // el tamaño, cuántas palabras y hacia dónde van, en cada nivel
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => configSopa(n).lado), [9, 10, 10, 11, 11]);
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => configSopa(n).meta), [7, 8, 9, 10, 11]);
  assert.equal(configSopa(null).lado, 11, "las especialidades, como el Nivel 4");
  assert.ok(configSopa(1).dirs.every(([dr, dc]) => dr >= 0 && dc >= 0 && dr + dc === 1), "en el Nivel 1, solo a la derecha y hacia abajo");
  assert.ok(configSopa(5).dirs.some(([, dc]) => dc < 0), "en el Nivel 5 también al revés");
  // una lección del Nivel 1 de verdad: las de la frase, las que no van y otras palabras de la misma lección
  let probada = false;
  for (const x of actividadesDe("n1-biblia-1") ?? [])
    x.versiones.forEach((_, ver) => {
      if (probada || x.pieza !== "completa" || !formatosPosibles(x, ver, "cuenta").includes("sopa")) return;
      const e = nuevoEstado("n1-biblia-1", x, ver, 11, "sopa");
      const vista = vistaDe(x, e) as Extract<ReturnType<typeof vistaDe>, { formato: "sopa" }>;
      assert.equal(vista.filas.length, 9);
      const lista = vista.palabras ?? [];
      assert.ok(lista.length >= 6 && lista.length <= 7, `${lista.length} palabras`);
      assert.ok(lista.some((p) => p.grupo === "leccion"), "trae palabras de la lección");
      for (const c of e.rondas![0].colocadas as { trazo: number[] }[]) {
        const [r0, c0, r1, c1] = c.trazo;
        assert.ok((r0 === r1 && c1 > c0) || (c0 === c1 && r1 > r0), "en el Nivel 1 se leen de izquierda a derecha o hacia abajo");
      }
      probada = true;
    });
  assert.ok(probada, "una completa del Nivel 1 que se juega en sopa");
  // la nota: encontrar vale el 40 % (con ayuda, la mitad) y la frase bien completa, el 60 %
  const completa = { id: "z3", objetivo: 0, pieza: "completa", versiones: [{ texto: "La [[gracia]] y la [[verdad]] vinieron por [[Cristo]].", distractores: ["ley", "obras"], errores: { ley: "La ley vino por Moisés." }, explica: "Así es.", apoyo: "una frase" }] } as unknown as Actividad;
  const es = nuevoEstado("prueba", completa, 0, 9, "sopa");
  const col = es.rondas![0].colocadas as { trazo: number[] }[];
  assert.equal(col.length, 5, "las tres de la frase y las dos que no van");
  const lista = ((vistaDe(completa, es) as { palabras?: { texto: string }[] }).palabras ?? []).map((x) => x.texto);
  assert.deepEqual(lista, ["Cristo", "gracia", "ley", "obras", "verdad"], "por orden alfabético: el lugar no dice cuáles van");
  const todas = col.map((x) => x.trazo);
  const nota = (r: Record<string, unknown>) => contestar(completa, es, { pieza: "completa", ...r } as RespuestaPractica).devolucion;
  assert.equal(nota({ trazos: todas, huecos: ["gracia", "verdad", "Cristo"] }).puntaje, 1);
  const d = nota({ trazos: todas, huecos: ["gracia", "ley", "Cristo"] });
  assert.ok(Math.abs(d.puntaje - 0.8) < 1e-9, "una de la frase mal");
  assert.equal((d.correccion as { error?: string | null }).error, "La ley vino por Moisés.", "con la equivocación típica");
  assert.ok(Math.abs(nota({ trazos: [], huecos: ["gracia", "verdad", "Cristo"] }).puntaje - 0.6) < 1e-9, "sin encontrar ninguna, solo la frase");
  const conAyuda = nota({ trazos: todas, huecos: ["gracia", "verdad", "Cristo"], ayudas: [lista.indexOf("ley")] });
  assert.ok(Math.abs(conAyuda.puntaje - (0.4 * (4.5 / 5) + 0.6)) < 1e-9, "la que se encontró con ayuda vale la mitad");
});

test("«Adivina la palabra» y «Globos»: la lámpara, la nota de cada palabra y las verdades reventadas", () => {
  assert.equal(notaAdivina(0), 1);
  assert.equal(notaAdivina(2), 1, "se perdonan 2 gotas");
  assert.ok(Math.abs(notaAdivina(4) - 0.7) < 1e-9);
  assert.equal(notaAdivina(6), 0, "con la lámpara apagada vale 0");
  const completa = { id: "z5", objetivo: 0, pieza: "completa", versiones: [{ texto: "La [[gracia]] es el favor de Dios que no merecemos.", distractores: ["ley"], explica: "Así es.", apoyo: "una frase" }] } as unknown as Actividad;
  // seis letras que no están: se apaga la lámpara y la palabra vale 0
  let e = nuevoEstado("prueba", completa, 0, 3, "adivina");
  assert.equal(e.formato, "adivina");
  let d = null as ReturnType<typeof contestar>["devolucion"] | null;
  for (const l of ["Z", "X", "Q", "W", "K", "J"]) {
    const r = contestar(completa, e, { pieza: "completa", letra: l });
    d = r.devolucion;
    e = r.estado;
  }
  assert.equal(d!.terminada, true);
  assert.equal(d!.puntajeActividad, 0);
  assert.ok(d!.correccion.pieza === "completa" && d!.correccion.formato === "adivina" && d!.correccion.palabra === "gracia" && d!.correccion.resuelta === false);
  // una letra repetida no gasta aceite; con la palabra entera y una gota gastada, vale 1
  let e2 = nuevoEstado("prueba", completa, 0, 3, "adivina");
  e2 = contestar(completa, e2, { pieza: "completa", letra: "Z" }).estado;
  e2 = contestar(completa, e2, { pieza: "completa", letra: "z" }).estado;
  assert.deepEqual(e2.orden.fallos, [1]);
  for (const l of ["G", "R", "A", "C", "I"]) e2 = contestar(completa, e2, { pieza: "completa", letra: l }).estado;
  assert.equal(e2.terminada, true);
  assert.equal(e2.puntaje, 1);
  // globos: reventar un error resta solo esa
  const verdad = { id: "z6", objetivo: 0, pieza: "verdad", versiones: [
    { afirmaciones: [{ texto: "Dios es amor.", verdad: true, explica: "Sí.", apoyo: "a" }, { texto: "La fe es un salario.", verdad: false, explica: "No.", apoyo: "b" }] },
    { afirmaciones: [{ texto: "Cristo resucitó.", verdad: true, explica: "Sí.", apoyo: "c" }, { texto: "La gracia se compra.", verdad: false, explica: "No.", apoyo: "d" }] },
  ] } as unknown as Actividad;
  const eg = nuevoEstado("prueba", verdad, 0, 5, "globos");
  assert.equal(eg.formato, "globos");
  const items = eg.rondas![0].items as { v: number; i: number }[];
  const ver = items.map((x) => (verdad.versiones[x.v] as any).afirmaciones[x.i].verdad as boolean);
  const g = contestar(verdad, eg, { pieza: "verdad", reventadas: [...items.map((_, k) => k).filter((k) => ver[k]), ver.indexOf(false)] });
  assert.ok(Math.abs(g.devolucion.puntaje - 3 / 4) < 1e-9, "una de cuatro mal");
});

test("«Laberinto»: cruces sin repetir, la verdad a los dos lados, una pista que no delata y el recorrido al salir", () => {
  const verdad = { id: "z7", objetivo: 0, pieza: "verdad", versiones: [
    { afirmaciones: [
      { texto: "Dios es amor.", verdad: true, explica: "Lo dice 1 Juan 4:8.", apoyo: "Dios es amor" },
      { texto: "La fe es un salario.", verdad: false, explica: "La fe recibe un regalo.", apoyo: "La fe no es un salario" },
      { texto: "Cristo resucitó.", verdad: true, explica: "Al tercer día.", apoyo: "Cristo resucitó al tercer día" },
    ] },
    { afirmaciones: [
      { texto: "La gracia se compra.", verdad: false, explica: "Es un regalo.", apoyo: "La gracia no se compra" },
      { texto: "Dios es amor.", verdad: true, explica: "Repetida en la otra versión.", apoyo: "Dios es amor" },
      { texto: "El Espíritu Santo consuela.", verdad: true, explica: "Es el Consolador.", apoyo: "El Espíritu Santo consuela" },
    ] },
  ] } as unknown as Actividad;
  const afirm = (x: { v: number; i: number }) => (verdad.versiones[x.v] as any).afirmaciones[x.i];
  const puertas = (st: EstadoItem) => st.rondas![0].cruces[st.paso].puertas as { v: number; i: number }[];
  const buena = (st: EstadoItem) => puertas(st).findIndex((y) => afirm(y).verdad);
  // 3 verdades distintas («Dios es amor» se repite) y 2 errores: 2 cruces
  const e = nuevoEstado("prueba", verdad, 0, 3, "laberinto");
  assert.equal(e.formato, "laberinto");
  assert.equal(e.total, 2);
  // la puerta de la verdad no va siempre del mismo lado
  const lados = new Set<number>();
  for (let s = 1; s < 40; s++) lados.add(buena(nuevoEstado("prueba", verdad, 0, s, "laberinto")));
  assert.deepEqual([...lados].sort(), [0, 1]);
  // la pista: nunca la frase de una puerta del cruce en que va (la delataría)
  for (const s of [3, 8, 21]) {
    let x = nuevoEstado("prueba", verdad, 0, s, "laberinto");
    while (!x.terminada) {
      const pista = pistaDe(verdad, x);
      assert.ok(pista, "hay pista");
      for (const y of puertas(x)) assert.notEqual(pista, afirm(y).apoyo, "la pista delata una puerta");
      x = contestar(verdad, x, { pieza: "verdad", puerta: 0 }).estado;
    }
  }
  // a medias: un cruce bien y otro mal vale la mitad; al salir trae el recorrido con el porqué de cada error
  const x0 = nuevoEstado("prueba", verdad, 0, 3, "laberinto");
  const r1 = contestar(verdad, x0, { pieza: "verdad", puerta: buena(x0) });
  assert.equal(r1.devolucion.bien, true);
  assert.equal(r1.devolucion.terminada, false);
  const v2 = r1.devolucion.siguiente!;
  assert.ok(v2.formato === "laberinto" && v2.pasados.length === 1 && v2.pasados[0] === true, "el camino recuerda el cruce pasado");
  const r2 = contestar(verdad, r1.estado, { pieza: "verdad", puerta: 1 - buena(r1.estado) });
  assert.equal(r2.devolucion.terminada, true);
  assert.equal(r2.devolucion.puntajeActividad, 0.5);
  const corr = r2.devolucion.correccion;
  assert.ok(corr.pieza === "verdad" && corr.formato === "laberinto" && corr.recorrido?.length === 2 && corr.recorrido[0].acierto && !corr.recorrido[1].acierto);
  const porTexto = new Map<string, any>((verdad.versiones as any[]).flatMap((v) => v.afirmaciones).map((y: any) => [y.texto, y]));
  assert.ok(
    corr.pieza === "verdad" && corr.formato === "laberinto" && corr.recorrido!.every((r) => porTexto.get(r.verdadera)?.verdad === true && porTexto.get(r.falsa)?.verdad === false && r.explica === porTexto.get(r.falsa)?.explica),
    "cada cruce del recorrido trae su verdad, su error y por qué es un error",
  );
  assert.match(r2.devolucion.explica, /^Era verdad: /);
  // una puerta que no existe es un error, no una trampa
  assert.equal(contestar(verdad, x0, { pieza: "verdad", puerta: 7 }).devolucion.bien, false);
  // con un solo error entre todas las versiones no hay laberinto: va la forma de siempre
  const pocos = { ...verdad, versiones: [verdad.versiones[0]] } as unknown as Actividad;
  assert.ok(!formatosPosibles(pocos, 0, "guiada").includes("laberinto"));
  assert.equal(nuevoEstado("prueba", pocos, 0, 3, "laberinto").formato, "verdad-o-error");
  // el reto de dominio no usa el laberinto (es la más fácil de las de verdad o error)
  assert.equal(formatoDificil(verdad, 0), "cual-falsa");
});

test("«Carrera de asociaciones»: las que quedan abajo, un error cuenta y sigue, y la de siempre si no se puede", () => {
  const pares = [["Gracia", "Favor no merecido"], ["Fe", "Confianza en Dios"], ["Justificación", "Declarados justos"], ["Santificación", "Crecer en santidad"]];
  const relaciona = { id: "z8", objetivo: 0, pieza: "relaciona", versiones: [{ pares, explica: "Así es.", apoyo: "una frase" }] } as unknown as Actividad;
  const opcion = (st: EstadoItem, bien: boolean) => {
    const o = opcionesCarrera(st);
    const k = o.indexOf((st.rondas![0].salida as number[])[st.paso]);
    return bien ? k : (k + 1) % o.length;
  };
  const c = nuevoEstado("prueba", relaciona, 0, 6, "carrera");
  assert.equal(c.formato, "carrera");
  assert.equal(c.total, 4);
  const c1 = contestar(relaciona, c, { pieza: "relaciona", opcion: opcion(c, false) });
  assert.equal(c1.devolucion.bien, false);
  assert.equal(c1.devolucion.terminada, false, "un error cuenta pero sigue");
  const s1 = c1.devolucion.siguiente!;
  assert.ok(s1.formato === "carrera" && s1.opciones.length === 3 && s1.hechas.length === 1 && !s1.hechas[0].acierto, "la pareja fallada sale de abajo y queda anotada");
  let st = c1.estado;
  let ultima = null as ReturnType<typeof contestar>["devolucion"] | null;
  while (!st.terminada) {
    const r = contestar(relaciona, st, { pieza: "relaciona", opcion: opcion(st, true) });
    ultima = r.devolucion;
    st = r.estado;
  }
  assert.equal(st.puntaje, 0.75, "tres de cuatro al primer toque");
  assert.match(ultima!.explica, / va con: /, "al llegar a la meta dice la que se falló");
  // las ideas salen en otro orden con otra semilla
  const primeras = new Set<string>();
  for (let s = 1; s < 30; s++) {
    const vista = vistaDe(relaciona, nuevoEstado("prueba", relaciona, 0, s, "carrera"));
    if (vista.formato === "carrera") primeras.add(vista.idea);
  }
  assert.ok(primeras.size > 1);
  // de 3 a 5 parejas y con los textos distintos; si no, la de siempre
  const seis = { ...relaciona, versiones: [{ pares: [...pares, ["Redención", "Rescate pagado"], ["Adopción", "Hijos de Dios"]], explica: "Así es.", apoyo: "una frase" }] } as unknown as Actividad;
  assert.ok(!formatosPosibles(seis, 0, "guiada").includes("carrera"));
  assert.equal(nuevoEstado("prueba", seis, 0, 6, "carrera").formato, "parejas");
  const repetidas = { ...relaciona, versiones: [{ pares: [...pares.slice(0, 3), ["Fe", "Otra cosa"]], explica: "Así es.", apoyo: "una frase" }] } as unknown as Actividad;
  assert.ok(!formatosPosibles(repetidas, 0, "guiada").includes("carrera"));
  assert.equal(formatoDificil(relaciona, 0), "parejas", "el reto de dominio sigue con Relaciona");
});

test("los puntos extra completan lo que falta para 100, en la parte de cada reto dominado", () => {
  assert.equal(extraDeLecciones(80, 0, 6), 0);
  assert.equal(extraDeLecciones(80, 3, 6), 10);
  assert.equal(extraDeLecciones(80, 6, 6), 20, "con todos dominados llega a 100");
  assert.equal(extraDeLecciones(74, 1, 4), 7, "26 ÷ 4 = 6,5: se redondea");
  assert.equal(extraDeLecciones(100, 6, 6), 0);
  assert.equal(extraDeLecciones(90, 9, 6), 10, "nunca más que las lecciones");
  assert.equal(extraDeLecciones(90, 2, 0), 0);
});

test("las formas retiradas (los globos y la memoria) no salen en ningún intento nuevo, y una práctica a medias las arma en otra", () => {
  let rearmadas = 0;
  for (const p of TODAS_LAS_PRACTICAS) {
    for (const [leccion, actividades] of Object.entries(p.lecciones)) {
      for (const a of actividades) {
        a.versiones.forEach((_, version) => {
          const donde = `${p.materia}/${leccion}/${a.id}/${version}`;
          for (const modo of ["guiada", "cuenta", "reto", "mision", "tutor"] as const) {
            const formas = formatosPosibles(a, version, modo);
            assert.ok(!formas.some((f) => FORMATOS_RETIRADOS.includes(f)), `${donde}: ${formas} en ${modo}`);
            if (FORMATOS[a.pieza].length > 1 && a.pieza !== "explica") assert.ok(formas.length >= 1, `${donde}: sin formas en ${modo}`);
          }
          assert.ok(!FORMATOS_RETIRADOS.includes(formatoDificil(a, version)), donde);
          // la que quedó a medias en una forma retirada: en otra, desde el comienzo y con su pista gastada; la terminada no
          // se toca, y la armada otra vez ya está bien
          for (const f of (FORMATOS[a.pieza] as readonly Formato[]).filter((x) => FORMATOS_RETIRADOS.includes(x))) {
            const vieja = nuevoEstado(leccion, a, version, 7, f);
            if (vieja.formato !== f) continue;
            const otra = rearmada(a, { ...vieja, paso: 1, pista: true }, "cuenta", 11);
            assert.ok(otra && !FORMATOS_RETIRADOS.includes(otra.formato!), `${donde}: sigue en ${f}`);
            // (la memoria, como carrera: también va pareja por pareja y da los mismos puntos; una página que no la conoce, en otra)
            if (f === "memoria") {
              assert.equal(otra!.formato, "carrera", donde);
              assert.equal(rearmada(a, vieja, "cuenta", 11, (x) => x !== "carrera")!.formato, "parejas", donde);
            }
            // lo que mande una página abierta desde antes no se califica si ya se armó en otra
            const deAntes = (f === "memoria" ? { pieza: "relaciona", cartas: [0, 1] } : { pieza: "verdad", reventadas: [0] }) as RespuestaPractica;
            assert.deepEqual([deOtraForma(a, vieja, deAntes), deOtraForma(a, otra!, deAntes)], [false, true], donde);
            assert.deepEqual([otra!.paso, otra!.pista, otra!.terminada, otra!.version], [0, true, false, version], donde);
            assert.equal(rearmada(a, { ...vieja, terminada: true }, "cuenta", 11), null, donde);
            assert.equal(rearmada(a, otra!, "cuenta", 11), null, donde);
            assert.equal(deOtraForma(a, otra!, { pieza: "relaciona", opcion: 0 }), false, donde);
            rearmadas++;
          }
        });
      }
    }
  }
  assert.ok(rearmadas > 100, `solo ${rearmadas}`);
});

// ---------------------------------------------------------------- la segunda oportunidad (31-dic)

/** Responde una vuelta entera, como el teléfono: cada vez con todas las respuestas que lleva. Da la última devolución. */
function jugarOtraVez(a: Actividad, fallada: EstadoItem, vuelta: number, semilla: number, bien: boolean, donde: string) {
  const dadas: RespuestaPractica[] = [];
  let e = otraVez(a, fallada, vuelta, semilla);
  for (;;) {
    revisarVista(a, e, `${donde} paso ${dadas.length + 1}`);
    const r = respuesta(a, e, bien);
    if (!r) return null; // (las piezas de una sola forma que no se responden aquí: el pasaje, el escenario…)
    dadas.push(r);
    const d = contestarOtraVez(a, fallada, vuelta, semilla, dadas);
    const directa = contestar(a, e, r);
    assert.deepEqual(d, directa.devolucion, `${donde}: rehacerla da otra cosa`);
    if (d.terminada) return { d, pasos: dadas.length };
    e = directa.estado;
  }
}

/** (El pasaje no tiene nada que mezclar, un viaje en el mapa va en su orden y las afirmaciones, una tras otra.) */
const hayQueMezclar = (e: EstadoItem) => !!e.rondas || (e.banco?.length ?? 0) > 1 || Object.entries(e.orden).some(([k, o]) => k !== "preguntas" && o.length > 2);

test("la segunda oportunidad: lo fallado vuelve en otra de sus formas o, si no tiene otra, con todo en otro orden, y se puede acertar", () => {
  let otras = 0;
  let mismas = 0;
  for (const p of TODAS_LAS_PRACTICAS) {
    for (const [leccion, actividades] of Object.entries(p.lecciones)) {
      actividades.forEach((a, i) => {
        if (a.pieza === "explica") return;
        const version = i % a.versiones.length;
        const formas = formatosPosibles(a, version, "cuenta");
        const f = formas[(i + leccion.length) % formas.length];
        const fallada: EstadoItem = { ...nuevoEstado(leccion, a, version, 7, f), terminada: true, puntajes: [0], puntaje: 0 };
        for (let vuelta = 1; vuelta <= PRACTICAS.vueltasSegunda; vuelta++) {
          const semilla = 1000 + i;
          const donde = `${leccion}/${a.id} v${version + 1} ${fallada.formato}, vuelta ${vuelta}`;
          const e = otraVez(a, fallada, vuelta, semilla);
          assert.deepEqual(otraVez(a, fallada, vuelta, semilla), e, `${donde}: no sale igual al rehacerla`);
          assert.ok(formas.includes(e.formato!), `${donde}: ${e.formato} no va en la que cuenta`);
          assert.deepEqual([e.version, e.paso, e.terminada, e.puntajes, e.pista], [version, 0, false, [], false], donde);
          if (vuelta === 1 && formas.length > 1) assert.notEqual(e.formato, fallada.formato, `${donde}: tiene otras formas y volvió en la misma`);
          if (e.formato !== fallada.formato) otras++;
          else {
            mismas++;
            if (hayQueMezclar(e)) assert.notDeepEqual([e.orden, e.banco, e.rondas], [fallada.orden, fallada.banco, fallada.rondas], `${donde}: volvió igual`);
          }
          const bien = jugarOtraVez(a, fallada, vuelta, semilla, true, donde);
          if (bien) {
            assert.equal(bien.d.puntajeActividad, 1, `${donde}: todo bien no la corrige`);
            assert.ok(bien.pasos <= 60, `${donde}: ${bien.pasos} respuestas no caben en un envío`);
          }
        }
      });
    }
  }
  assert.ok(otras > 1000 && mismas > 100, `en otra forma ${otras}, en la misma ${mismas}`);
});

test("lo que vuelve en su misma forma nunca empieza igual que como se falló, tampoco con lo guardado como lo devuelve la base", () => {
  // (jsonb guarda las claves de cada objeto por largo y después por letra)
  const deLaBase = (x: EstadoItem): EstadoItem =>
    JSON.parse(JSON.stringify(x), (_, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([p], [q]) => p.length - q.length || (p < q ? -1 : 1))) : v));
  let probadas = 0;
  for (const p of TODAS_LAS_PRACTICAS) {
    for (const [leccion, actividades] of Object.entries(p.lecciones)) {
      for (const a of actividades) {
        const formas = formatosPosibles(a, 0, "cuenta");
        if (a.pieza === "explica" || formas.length > PRACTICAS.vueltasSegunda) continue;
        // se jugó justo en el orden que le tocaría a la vuelta en que se repite su forma (la 1 si no tiene otra; si no, la 2)
        const vuelta = formas.length;
        const jugada = nuevoEstado(leccion, a, 0, 5 + vuelta * 101, formas[0]);
        if (!hayQueMezclar(jugada)) continue;
        const fallada = deLaBase({ ...jugada, paso: 9, escena: null, terminada: true, puntajes: [0], puntaje: 0 });
        const e = otraVez(a, fallada, vuelta, 5);
        assert.equal(e.formato, jugada.formato, `${leccion}/${a.id}`);
        assert.notDeepEqual(vistaDe(a, e), vistaDe(a, jugada), `${leccion}/${a.id} ${e.formato}: empieza igual`);
        assert.deepEqual(otraVez(a, fallada, vuelta, 5), e, `${leccion}/${a.id}: no sale igual al rehacerla`);
        probadas++;
      }
    }
  }
  assert.ok(probadas > 500, `solo ${probadas}`);
});

test("con la segunda oportunidad o sin ella, la nota, los puntos y lo guardado son los mismos", () => {
  const p = TODAS_LAS_PRACTICAS.find((x) => x.materia === "n1-salvacion")!;
  for (const [leccion, actividades] of Object.entries(p.lecciones)) {
    // (una práctica entera: una bien y la siguiente mal)
    const items = actividades.map((a, i) => {
      let e = nuevoEstado(leccion, a, 0, 50 + i, formatosPosibles(a, 0, "cuenta")[0]);
      while (!e.terminada) {
        const r = respuesta(a, e, i % 2 === 0);
        if (!r) return { ...e, terminada: true, puntaje: 0.4, puntajes: [0.4] };
        e = contestar(a, e, r).estado;
      }
      return e;
    });
    const antes = structuredClone(items);
    const [nota, puntos] = [notaIntento(items.map((e) => e.puntaje ?? 0)), puntosDeIntento(items)];
    let volvieron = 0;
    items.forEach((e, i) => {
      const a = actividades[i];
      assert.equal(vuelve(a, e), a.pieza !== "explica" && (e.puntaje ?? 0) < 0.8, `${leccion}/${a.id}: vuelve lo que salió con menos de 80`);
      if (!vuelve(a, e)) return;
      volvieron++;
      for (const vuelta of [1, 2]) for (const bien of [false, true]) jugarOtraVez(a, e, vuelta, 9, bien, `${leccion}/${a.id}`);
    });
    assert.ok(volvieron > 0, leccion);
    assert.deepEqual(items, antes, `${leccion}: la vuelta extra cambió lo guardado`);
    assert.deepEqual([notaIntento(items.map((e) => e.puntaje ?? 0)), puntosDeIntento(items)], [nota, puntos], leccion);
  }
});

test("la segunda oportunidad con una práctica a medias, de antes de las formas o en una forma retirada", () => {
  const de = (leccion: string, pieza: string) => actividadesDe(leccion)!.find((x) => x.pieza === pieza)!;
  const a = de("n1-salvacion-1", "completa");
  const e = nuevoEstado("n1-salvacion-1", a, 0, 3, "banco");
  assert.equal(vuelve(a, e), false, "sin contestar no vuelve");
  assert.equal(vuelve(a, { ...e, terminada: true, puntaje: 0.8 }), false, "con el 80 % ya está");
  assert.equal(vuelve(a, { ...e, terminada: true, puntaje: 2 / 3 }), true);
  // sin forma guardada: jugó la primera de su pieza
  const { formato: _f, rondas: _r, total: _t, ...vieja } = { ...e, terminada: true, puntaje: 0 };
  assert.notEqual(otraVez(a, vieja as EstadoItem, 1, 5).formato, "banco");
  // en una que ya se retiró: nunca vuelve en ella
  const pares = de("n1-salvacion-1", "relaciona") ?? TODAS_LAS_PRACTICAS.flatMap((p) => Object.values(p.lecciones).flat()).find((x) => x.pieza === "relaciona")!;
  for (const vuelta of [1, 2, 3, 4, 5]) assert.ok(!FORMATOS_RETIRADOS.includes(otraVez(pares, { ...nuevoEstado("n1-salvacion-1", pares, 0, 3, "memoria"), terminada: true, puntaje: 0 }, vuelta, 5).formato!));
  // con otras preguntas publicadas después de que la falló (su orden guardado ya no les sirve): vuelve con las de hoy
  for (const pieza of ["escenario", "caso", "situacion", "error"]) {
    const [leccion, b] = TODAS_LAS_PRACTICAS.flatMap((p) => Object.entries(p.lecciones)).flatMap(([l, as]) => as.map((x) => [l, x] as const)).find(([, x]) => x.pieza === pieza)!;
    for (const orden of [{}, { opciones: [9, 8], frases: [9, 8], "paso:0": [9, 8] }]) {
      const deAyer: EstadoItem = { ...nuevoEstado(leccion, b, 0, 3), orden, escena: "ya-no-existe", terminada: true, puntaje: 0 };
      for (const vuelta of [1, 2]) assert.equal(vistaDe(b, otraVez(b, deAyer, vuelta, 5)).pieza, pieza);
    }
  }
  // un teléfono que solo conoce la forma que jugó la recibe otra vez, en otro orden
  const sola = otraVez(a, { ...e, terminada: true, puntaje: 0 }, 1, 5, (f) => f === "banco");
  assert.equal(sola.formato, "banco");
  assert.notDeepEqual(sola.banco, e.banco);
  assert.throws(() => contestarOtraVez(a, { ...e, terminada: true, puntaje: 0 }, 1, 5, []), /no corresponde/);
});
