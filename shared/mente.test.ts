/** Los juegos de «Palabras y mente» (shared/mente): tableros que siempre se pueden resolver, y que el servidor repite igual. */
import { cabe } from "./mente/familias";
import { lugarDe } from "./mente/donde";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import type { NivelBot } from "./mesa";
import { misionesDe, sumar } from "./mesa/avance";
import { CAMINOS } from "./mesa/caminos";
import { leePartida, rejuega } from "./mesa/hechos";
import { ABECEDARIO, CON_PISTAS_EN_TODAS, empieza, juega, lenguaParaJugar, letrasDe, partidaDeMente, semillaDelDia, type InicioMente, type Lengua, type LenguaPistas } from "./mente/base";
import { temasDe } from "./mente/banco";
import { INVITADOS, cumple, maneras } from "./mente/asientos";
import { citaDe, ponCitas } from "./mente/citas";
import { LARGO, hechosDelCordon, suLugar } from "./mente/cordon";
import { COLORES, CUADROS, cuadrosDe } from "./mente/cuadros";
import { FRUTOS, HUERTOS, saleMirando, soluciones } from "./mente/frutos";
import { colorea, piensa, sigueEn } from "./mente/mosaico";
import { aconseja } from "./mente/graneros";
import { aconseja as aconsejaViaje } from "./mente/viajes";
import { MATA, RUMBOS, camino, cercana } from "./mente/oveja";
import { faltanDe, panesDe, racionDe } from "./mente/panes";
import { MEDIDAS_PARED, SENALES } from "./mente/pared";
import { DOCE, enQueVa, lejosDe, rioDe } from "./mente/piedras";
import { PINTURAS } from "./mente/pinturas";
import { gruposDe } from "./mente/redes";
import { esBorde } from "./mente/rompecabezas";
import { MEDIDAS, veces } from "./mente/sopa";
import { OPCIONES_MENTE, TEMAS, TODO, elDeHoy } from "./mente/temas";
import { MENTE } from "./mente/todos";
import { versosDe } from "./mente/versos";

const LENGUAS: Lengua[] = ["es", "en", "pt"], SIETE: LenguaPistas[] = [...LENGUAS, "fr", "ht", "it", "de"], NIVELES: NivelBot[] = ["facil", "normal", "dificil"];
/** Los que van de letras están en tres lenguas; los que solo tienen pistas, en las siete. */
const lenguasDe = (id: string) => (CON_PISTAS_EN_TODAS.includes(id) ? SIETE : LENGUAS);
/** La jugada correcta que sigue en cada juego. */
const SIGUE: Record<string, (e: any) => unknown> = {
  sopa: (e) => { const p = e.palabras.find((x: any) => !x.hallada); return { a: p.c[0], b: p.c.at(-1) }; },
  crucigrama: (e) => ({ i: e.palabras.findIndex((x: any) => !x.hecha) }),
  lamparas: (e) => ({ l: [...e.palabras[e.k].l].find((x) => !e.dichas.includes(x)) }),
  rollo: (e) => { const v = e.versos[e.k]; return v.puestos === v.trozos.length ? { c: v.citas.indexOf(v.ref) } : { i: v.pedazos.findIndex((p: any) => !p.usado && p.t === v.trozos[v.puestos]) }; },
  pared: (e) => { const l = Object.keys(e.clave).find((x) => !e.sabidas.includes(x))!; return { s: e.clave[l], l }; },
  frutos: (e) => { const c = e.puestas.indexOf(0); return { c, v: e.sol[c] }; },
  panes: (e) => ({ w: faltanDe(e)[0][0] }),
  piedras: (e) => { const c = e.cruces[e.k], r = rioDe(e.l), d = lejosDe(r, c.b, true); return { w: r.v.get(enQueVa(c))!.filter((x) => d.has(x)).sort((a, b) => d.get(a)! - d.get(b)!)[0] }; },
  redes: (e) => { const k = e.cestas.findIndex((c: any) => !c.hecha); return { g: e.peces.flatMap((p: any, i: number) => (p.c === k ? [i] : [])) }; },
  cordon: (e) => ({ d: suLugar(e) }),
  asientos: (e) => ({ o: e.mesas[e.k].sol }),
  mosaico: (e) => ({ c: sigueEn(e).c }),
  rompecabezas: (e) => ({ i: e.orden.find((i: number) => !e.puestas[i] && esBorde(e.n, i)) ?? e.orden.find((i: number) => !e.puestas[i]) }),
  soy: (e) => ({ o: e.van[e.k].si }),
  donde: (e) => { const x = e.van[e.k], [a, b] = lugarDe(x.l).en; return x.entre.length ? { i: x.entre.indexOf(x.l) } : { x: Math.round(a * 1000), y: Math.round(b * 1000) }; },
  trigo: (e) => (e.i < 0 ? { s: 1 } : { l: e.tandas[e.k].cartas[e.i].l }),
  libros: (e) => { const x = e.estantes[e.k], b = x.faltan.find((y: number) => !x.puestos.includes(y)); return { b, d: b }; },
  graneros: aconseja,
  viajes: aconsejaViaje,
  // a la más cercana que se pueda traer; si no alcanza el aceite para ir y volver, a casa
  oveja: (e) => {
    const gasta = (l: [number, number][]) => l.reduce((a, [x, y]) => a + (e.suelo[y * e.w + x] === MATA ? 2 : 1), 0), casa = camino(e, e.x, e.y, e.puerta.x, e.puerta.y), c = cercana(e, true);
    const va = c && camino(e, e.x, e.y, c.x, c.y), alcanza = va && e.aceite > gasta(va) + gasta(camino(e, c.x, c.y, e.puerta.x, e.puerta.y)) + 2;
    const [x, y] = (alcanza && e.fila.length < 2) || !casa.length ? va![0] : casa[0];
    return { d: RUMBOS.findIndex(([a, b]) => e.x + a === x && e.y + b === y), n: e.pasos };
  },
  familias: (e) => { const r = e.ramas[e.k], d = r.puesto.indexOf(null); return { d, g: r.mano.find((g: number) => g < r.gente.length && cabe(r, r.puesto.map((y: number | null, i: number) => (i === d ? g : y)))) }; },
};
const semillas = (n: number) => Array.from({ length: n }, (_, i) => (i + 1) * 7919);
const inicio = (id: string, semilla: number, nivel: NivelBot, l: LenguaPistas): InicioMente => ({ semilla, nivel, opciones: { l, ...Object.fromEntries((OPCIONES_MENTE[id] ?? []).map((o) => [o.id, o.valores[semilla % o.valores.length].id])) } });
function resuelve(id: string, o: InicioMente, cada = 2500) {
  const e = empieza(MENTE[id], o), jugadas: [unknown, number][] = [];
  for (let t = cada; e.fin === null; t += cada) {
    assert.ok(jugadas.length < 600, `${id}: no termina`);
    const j = SIGUE[id](e);
    assert.ok(juega(MENTE[id], e, j, t), `${id}: ${JSON.stringify(j)} no valió`);
    jugadas.push([j, t]);
  }
  return { e, jugadas };
}

test("de cada juego se sabe jugar aquí, y tiene su camino", () => {
  assert.deepEqual(Object.keys(MENTE).sort(), Object.keys(SIGUE).sort());
});

for (const id of Object.keys(MENTE))
  test(`${id}: siempre se puede resolver, en los tres niveles y todas sus lenguas, y el servidor saca los mismos hechos`, () => {
    const c = CAMINOS[id];
    for (const nivel of NIVELES)
      for (const l of lenguasDe(id))
        for (const s of semillas(id === "crucigrama" ? 2 : 8)) {
          const o = inicio(id, s, nivel, l), { e, jugadas } = resuelve(id, o);
          assert.equal(e.fin, 1);
          if (s === 7919) assert.deepEqual(empieza(MENTE[id], o), empieza(MENTE[id], o), "con la misma semilla, el mismo tablero");
          const r = rejuega(id, leePartida(JSON.parse(JSON.stringify(partidaDeMente(o, jugadas))))!)!;
          assert.equal(r.h.gano, 1);
          assert.equal(r.h.marca, Math.round(e.puntos));
          for (const k of Object.keys(r.h)) assert.ok(k === "gano" || k in c.hechos, `${id}: «${k}» no está en su camino`);
          // cortada no vale, y con una jugada de más tampoco
          assert.equal(rejuega(id, partidaDeMente(o, jugadas.slice(0, -1))), null);
          assert.equal(rejuega(id, partidaDeMente(o, [...jugadas, jugadas[0]])), null);
        }
  });

test("cada quien juega en su lengua: los de letras, en tres; los de pistas, en las siete y sin nada olvidado en español", () => {
  for (const id of Object.keys(MENTE)) for (const l of SIETE) assert.equal(lenguaParaJugar(id, l), lenguasDe(id).includes(l) ? l : "es", `${id} ${l}`);
  for (const l of ["zz", "constructor", "", undefined]) assert.equal(lenguaParaJugar("soy", l), "es");
  const textos = (x: unknown): string[] => (typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(textos) : []);
  const lee = (id: string, l: string) => textos(JSON.parse(readFileSync(`shared/mente/datos/${id}-${l}.json`, "utf8")));
  for (const id of CON_PISTAS_EN_TODAS) for (const l of SIETE.slice(1)) {
    const es = lee(id, "es"), otra = lee(id, l);
    assert.equal(otra.length, es.length, `${id} ${l}`);
    // una frase de tres palabras o más que quedó igual es que nadie la tradujo (en portugués hay algunas que se dicen igual)
    const iguales = otra.filter((t, i) => l !== "pt" && t === es[i] && t.split(" ").length > 2 && !/\d:\d/.test(t));
    assert.deepEqual(iguales, [], `${id} ${l}`);
    for (const t of otra) assert.ok(t === t.trim() && !/ {2}|[[\]{}<>\t]/.test(t), `${id} ${l}: «${t}»`);
  }
});

test("lo que no vale no se juega, ni cambia nada", () => {
  const malas: unknown[] = [null, 0, "x", [], {}, { i: -1 }, { i: 999 }, { l: "É" }, { l: -7 }, { l: "AB" }, { p: 1e9 }, { p: -1 }, { c: -1 }, { a: 0, b: 0 }, { r: 2 }, { g: [0, 0, 0, 0] }, { o: [1, 1] }, { w: "" }, { d: 99 }];
  // ni los nombres que trae todo objeto o toda lista, ni un número escrito como texto
  const trampas = ["__proto__", "constructor", "length", "toString", "0", "1", 0.5, NaN, null, undefined, [0], { 0: 1 }];
  for (const k of "abcdgiloprsuvw") for (const x of trampas) malas.push({ [k]: x });
  /** Las jugadas de dos partes de cada juego: una bien y la otra mal. */
  const dobles: Record<string, object[]> = { sopa: [{ a: 0 }, { b: 0 }], pared: [{ l: "A" }, { s: 0 }], frutos: [{ v: 1 }, { c: 0 }, { c: 1 }, { c: 2 }] }, faltan: Record<string, string> = { a: "b", b: "a", l: "s", s: "l", v: "c", c: "v" };
  for (const id of Object.keys(MENTE)) {
    const o = inicio(id, 4242, "normal", "es"), e = empieza(MENTE[id], o), antes = JSON.stringify(e);
    const suyas = (dobles[id] ?? []).flatMap((x) => [...trampas, 99, -1].map((y) => ({ ...x, [faltan[Object.keys(x)[0]]]: y })));
    for (const j of [...malas, ...suyas]) {
      assert.equal(juega(MENTE[id], e, j, 1000), false, `${id}: ${JSON.stringify(j)} valió`);
      assert.equal(JSON.stringify(e), antes, `${id}: ${JSON.stringify(j)}`);
    }
    // el tiempo no va para atrás, y rendirse termina sin ganar
    assert.ok(juega(MENTE[id], e, SIGUE[id](e), 5000));
    assert.equal(juega(MENTE[id], e, SIGUE[id](e), 4000), false);
    assert.ok(juega(MENTE[id], e, "me-rindo", 9000));
    assert.equal(e.fin, 0);
    // quien se rinde sin haber hecho nada no jugó, y nadie hace todas las jugadas en el mismo instante
    assert.equal(rejuega(id, partidaDeMente(o, [["me-rindo", 9000]])), null);
    // (el rompecabezas ni siquiera deja poner dos piezas tan seguidas)
    if (id !== "rompecabezas") assert.equal(rejuega(id, partidaDeMente(o, resuelve(id, o, 1).jugadas)), null);
    else assert.throws(() => resuelve(id, o, 1), /no valió/);
  }
});

test("el del día es el mismo para todos, cambia cada día, y no se puede fingir", () => {
  for (const id of Object.keys(MENTE)) {
    const a = elDeHoy(id, "2027-01-04", "es"), b = elDeHoy(id, "2027-01-05", "es");
    assert.deepEqual(a, elDeHoy(id, "2027-01-04", "es"));
    assert.notEqual(a.semilla, b.semilla);
    assert.equal(a.semilla, semillaDelDia(id, "2027-01-04", "es"));
    const { jugadas } = resuelve(id, a);
    assert.equal(rejuega(id, partidaDeMente(a, jugadas))!.h.deHoy, 1);
    assert.equal(rejuega(id, partidaDeMente({ ...a, semilla: a.semilla + 1 }, jugadas)), null);
  }
});

test("las misiones de cada día son tres distintas, y se cumplen jugando", () => {
  for (const id of Object.keys(MENTE)) {
    const c = CAMINOS[id];
    for (let d = 1; d <= 31; d++) assert.equal(new Set(misionesDe(id, c, `2027-01-${String(d).padStart(2, "0")}`).map((m) => c.misiones[m][0])).size, 3, `${id} ${d}`);
    let a = null as Parameters<typeof sumar>[2];
    for (const [i, s] of semillas(12).entries()) {
      const o = inicio(id, s, NIVELES[i % 3], "es"), { jugadas } = resuelve(id, o, 900);
      a = sumar(id, c, a, rejuega(id, partidaDeMente(o, jugadas))!.h, { dia: "2027-01-04", nivel: o.nivel }).a;
    }
    // «el del día» se cumple solo con el del día
    const hoy = misionesDe(id, c, "2027-01-04").filter((m) => c.misiones[m][0] !== "deHoy");
    assert.deepEqual(hoy.filter((m) => !a!.hechas.includes(m)).map((m) => c.misiones[m]), [], id);
  }
});

test("las palabras: los mismos temas en las tres lenguas, bien escritas y con su cita", () => {
  assert.deepEqual(TEMAS.map((t) => t.id).filter((x) => x !== TODO).sort(), temasDe("es").map((t) => t.id).sort());
  for (const l of LENGUAS) {
    const libro = /^(?:[123] )?[A-ZÁÉÍÓÚÂÊÔ][a-záéíóúâêôãõç]+(?: [a-zA-Z]+)* \d+:\d+(?:[-,]\d+)*$/;
    for (const t of temasDe(l)) {
      assert.ok(t.palabras.length >= 14, `${l} ${t.id}: ${t.palabras.length}`);
      assert.equal(new Set(t.palabras.map((p) => p.l)).size, t.palabras.length, `${l} ${t.id}: repetida`);
      for (const p of t.palabras) {
        assert.equal(p.l, letrasDe(p.w), p.w);
        assert.ok([...p.l].every((x) => ABECEDARIO[l].includes(x)) && p.l.length >= 3, `${l}: ${p.w}`);
        assert.ok(p.facil.length > 8 && p.dificil.length > 8 && p.facil !== p.dificil, `${l}: ${p.w}`);
        for (const pista of [p.facil, p.dificil]) assert.ok(!pista.split(/[^\p{L}]+/u).some((w) => letrasDe(w) === p.l), `${l}: la pista dice «${p.w}»: ${pista}`);
        assert.match(p.ref, libro, `${l}: ${p.w}`);
      }
    }
  }
  for (const t of TEMAS) assert.ok(existsSync(`client/public/arte-juegos/v1/mesa/lo-${t.arte}.webp`), t.arte);
});

test("los versículos: los mismos en las tres lenguas, y solo el versículo", () => {
  for (const l of LENGUAS) {
    assert.equal(versosDe(l).length, versosDe("es").length, l);
    assert.equal(new Set(versosDe(l).map((v) => v.ref)).size, versosDe(l).length, l);
    for (const [i, v] of versosDe(l).entries()) assert.equal(v.ref.match(/\d+:.*$/)![0], versosDe("es")[i].ref.match(/\d+:.*$/)![0], `${l}: ${v.ref}, en otro orden`);
    for (const v of versosDe(l)) assert.doesNotMatch(v.t, /Psalm of|Musician|Salmo de|cantor-mor|degrees|degraus|Selah|[<>[\]{}_*\d]| {2}/, v.ref);
  }
});

test("sopa de letras: cada palabra está una sola vez y lo que sobra es el versículo", () => {
  for (const l of LENGUAS)
    for (const nivel of NIVELES)
      for (const s of semillas(8)) {
        const e = empieza(MENTE.sopa, inicio("sopa", s, nivel, l)) as any, usadas = new Set(e.palabras.flatMap((p: any) => p.c));
        assert.equal(e.palabras.length, MEDIDAS[nivel].n);
        for (const p of e.palabras) assert.equal(veces(e.letras, e.w, e.h, p.l), 1, p.w);
        const sobran = e.letras.filter((_: string, i: number) => !usadas.has(i)).join("");
        if (e.trozo) assert.equal(sobran, e.trozo.letras);
      }
});

test("crucigrama: todo cruza con algo, nada se pega y cada casilla dice una sola letra", () => {
  for (const l of LENGUAS)
    for (const nivel of NIVELES)
      for (const s of semillas(6)) {
        const e = empieza(MENTE.crucigrama, inicio("crucigrama", s, nivel, l)) as any;
        assert.ok(e.palabras.length >= 6, `${l} ${nivel}: ${e.palabras.length}`);
        for (const p of e.palabras) {
          assert.equal(p.c.map((k: number) => e.letras[k]).join(""), p.l);
          assert.ok(e.palabras.some((q: any) => q !== p && q.v !== p.v && q.c.some((k: number) => p.c.includes(k))), `${p.w} está suelta`);
        }
        // toda tira de dos letras o más, a lo largo o a lo alto, es una palabra de la lista
        const tiras = new Set(e.palabras.map((p: any) => `${p.v}:${p.c.join()}`));
        for (const v of [0, 1])
          for (let i = 0; i < e.letras.length; i++) {
            const paso = v ? e.w : 1, antes = v ? i >= e.w && e.letras[i - e.w] : i % e.w && e.letras[i - 1];
            if (!e.letras[i] || antes) continue;
            const c = [i];
            while ((v ? c.at(-1)! + e.w < e.letras.length : (c.at(-1)! + 1) % e.w) && e.letras[c.at(-1)! + paso]) c.push(c.at(-1)! + paso);
            if (c.length > 1) assert.ok(tiras.has(`${v}:${c.join()}`), `sobra ${c.map((k) => e.letras[k]).join("")}`);
          }
      }
});

test("el rollo: los pedazos en su orden dicen el versículo, y su cita está entre las tres", () => {
  for (const l of LENGUAS)
    for (const nivel of NIVELES)
      for (const s of semillas(20))
        for (const v of (empieza(MENTE.rollo, inicio("rollo", s, nivel, l)) as any).versos) {
          assert.equal(v.trozos.join(" "), v.t);
          for (const x of v.trozos) assert.ok(v.pedazos.some((p: any) => p.t === x));
          assert.equal(new Set(v.citas).size, 3);
          assert.ok(v.citas.includes(v.ref));
        }
});

test("la pared: cada letra con su señal, y ninguna señal para dos letras", () => {
  for (const l of LENGUAS)
    for (const nivel of NIVELES)
      for (const s of semillas(20)) {
        const e = empieza(MENTE.pared, inicio("pared", s, nivel, l)) as any, d = Object.values(e.clave) as number[];
        assert.deepEqual(Object.keys(e.clave).sort(), [...new Set(letrasDe(e.t0))].sort());
        assert.ok(new Set(d).size === d.length && d.every((x) => x >= 0 && x < SENALES));
        assert.equal(e.sabidas.length, MEDIDAS_PARED[nivel].dadas);
      }
});

test("los frutos: una sola solución, y en Fácil y Normal sale mirando", () => {
  for (const f of FRUTOS) assert.ok(existsSync(`client/public/arte-juegos/v1/mente/fruto-${f.id}.webp`), f.id);
  // su versículo está en el mismo lugar de las tres listas
  for (const f of FRUTOS) assert.equal(versosDe("es")[f.v].ref, f.ref);
  for (const nivel of NIVELES)
    for (const s of semillas(20)) {
      const e = empieza(MENTE.frutos, inicio("frutos", s, nivel, "es")) as any, { n, w, h, dadas } = HUERTOS[nivel];
      assert.equal(soluciones(e.puestas, n, w, h), 1);
      if (nivel !== "dificil") assert.ok(saleMirando(e.puestas, n, w, h));
      const van = e.puestas.filter(Boolean).length;
      assert.ok(van <= dadas + (nivel === "dificil" ? 8 : 4), `${nivel}: ${van} puestas`);
    }
});

/** Los segundos que tarda por jugada quien ya es muy bueno. */
const RITMO: Record<string, number> = { sopa: 8, crucigrama: 12, lamparas: 3, rollo: 5, pared: 9, frutos: 8, panes: 7, piedras: 10, redes: 28, cordon: 9, asientos: 55, mosaico: 3, rompecabezas: 6, soy: 14, donde: 11, trigo: 2.8, libros: 6, familias: 6, oveja: 0.9, graneros: 3, viajes: 5 };
test("la medalla de oro por puntos se gana jugando muy bien, y no solo a toda carrera", () => {
  for (const id of Object.keys(MENTE)) {
    const oro = CAMINOS[id].logros.find((x) => x.id === "marca")!.metas[2];
    for (const l of lenguasDe(id)) {
      const v = semillas(id === "crucigrama" ? 3 : 15).map((s) => resuelve(id, inicio(id, s, "dificil", l), RITMO[id] * 1000).e.puntos).sort((a, b) => a - b), medio = v[v.length >> 1];
      assert.ok(medio >= oro, `${id} (${l}): el oro pide ${oro}, y jugando muy bien salen ${medio}`);
    }
  }
});

test("doce piedras: la pista que se deshace no quita las piedras que puso quien juega", () => {
  const o: InicioMente = { semilla: 11, nivel: "facil", opciones: { l: "es" } }, p = MENTE.piedras, e = empieza(p, o) as any;
  // tres veces la misma pista, y la deshace
  for (let n = 0; n < 3; n++) assert.ok(juega(p, e, { p: 1 }, 1000) && juega(p, e, { u: 1 }, 1000));
  const c = e.cruces[0], total = c.par;
  while (!c.hecho) assert.ok(juega(p, e, SIGUE.piedras(e), 2000));
  assert.ok(total > 1 && e.puntos > 0);
  const h = p.hechos(e) as Record<string, number>;
  assert.equal(h.cruces, 1);
  // todas menos la que decía la pista
  assert.equal(h.piedras, c.pasos.filter((w: string) => !c.dadas.includes(w)).length);
  assert.ok(h.piedras >= total - 1);
});

test("pidiendo solo pistas también se termina, pero sin puntos ni logros", () => {
  for (const id of ["panes", "piedras", "asientos", "mosaico", "rompecabezas"])
    for (const nivel of NIVELES)
      for (const l of LENGUAS)
        for (const s of semillas(6)) {
          const o = inicio(id, s, nivel, l), e = empieza(MENTE[id], o) as any;
          let n = 0;
          for (let t = 2000; e.fin === null; t += 2000) {
            assert.ok(n++ < 700, `${id} ${nivel} ${l} ${s}: no termina`);
            const falta = id === "rompecabezas" ? e.orden.find((i: number) => !e.puestas[i]) : 0;
            assert.ok(juega(MENTE[id], e, id !== "rompecabezas" ? { p: 1 } : e.dadas.includes(falta) ? { i: falta } : { p: falta }, t), `${id} ${nivel} ${l} ${s}`);
          }
          assert.equal(e.puntos, 0, id);
          const h = MENTE[id].hechos(e);
          for (const k of Object.keys(h)) assert.equal(h[k], 0, `${id}: ${k}`);
        }
});

test("cinco panes: las siete letras arman todas sus palabras, y con las corrientes alcanza", () => {
  for (const l of LENGUAS) {
    assert.ok(panesDe(l).length >= 40, l);
    for (const x of panesDe(l)) {
      const siete = new Set(letrasDe(x.clave)), todas = [...x.comunes, ...x.raras].map(letrasDe);
      assert.equal(siete.size, 7, x.clave);
      assert.ok(x.comunes.some((w) => new Set(letrasDe(w)).size === 7), x.clave);
      assert.equal(new Set(todas).size, todas.length, `${x.clave}: repetida`);
      for (const w of todas) assert.ok(w.length >= 4 && [...w].every((c) => siete.has(c)), `${x.clave}: ${w}`);
    }
    for (const nivel of NIVELES)
      for (const s of semillas(20)) {
        const e = empieza(MENTE.panes, inicio("panes", s, nivel, l)) as any;
        assert.ok(e.meta <= e.comunes.reduce((a: number, [w]: [string]) => a + racionDe(w), 0) * 0.75, `${l} ${e.clave}`);
      }
  }
});

test("doce piedras: de una orilla a la otra se llega por palabras corrientes, en los pasos que dice", () => {
  for (const l of LENGUAS)
    for (const nivel of NIVELES) {
      const r = rioDe(l), pares = r.pares[nivel];
      assert.ok(pares.length >= 40, `${l} ${nivel}: ${pares.length}`);
      for (const [a, b, par] of pares.filter((_, i) => i % Math.ceil(pares.length / 25) === 0)) {
        assert.ok(par > 2 && par <= 7 && par < DOCE, `${a} ${b}`);
        assert.equal(lejosDe(r, letrasDe(b), true).get(letrasDe(a)), par, `${l}: ${a} ${b}`);
      }
    }
});

test("la red: ningún pez cabe en dos cestas", () => {
  for (const l of SIETE) {
    const g = gruposDe(l);
    assert.deepEqual(g.map((x) => [x.id, x.clase]), gruposDe("es").map((x) => [x.id, x.clase]), l);
    for (const [i, x] of g.entries()) {
      assert.ok(x.de.length >= 4 && new Set(x.de).size === x.de.length && x.de.every((w) => w.length <= 30 && w.split(/[\s\u00ad-]/).every((p) => p.length <= 12)), `${l} ${x.id}: ${x.de}`);
      for (const k of x.choca) assert.ok(k !== i && g[k].choca.includes(i), `${l} ${x.id} y ${g[k]?.id}`);
      for (const [k, y] of g.entries()) if (k !== i && !x.choca.includes(k)) assert.deepEqual(x.de.filter((w) => y.de.includes(w)), [], `${l}: ${x.id} y ${y.id}`);
    }
    for (const nivel of NIVELES)
      for (const s of semillas(60)) {
        const e = empieza(MENTE.redes, inicio("redes", s, nivel, l)) as any;
        assert.equal(new Set(e.peces.map((p: any) => p.w)).size, nivel === "dificil" ? 18 : 16);
        for (const k of [0, 1, 2, 3]) assert.equal(e.peces.filter((p: any) => p.c === k).length, 4);
      }
  }
});

test("el cordón: nunca salen dos hechos demasiado cercanos", () => {
  for (const l of SIETE) {
    assert.deepEqual(hechosDelCordon(l).map((x) => x.ref.match(/\d+:.*$/)![0]), hechosDelCordon("es").map((x) => x.ref.match(/\d+:.*$/)![0]), l);
    assert.equal(new Set(hechosDelCordon(l).map((x) => x.t)).size, hechosDelCordon(l).length, l);
    for (const nivel of NIVELES)
      for (const s of semillas(60)) {
        const e = empieza(MENTE.cordon, inicio("cordon", s, nivel, l)) as any, v = e.hechos.map((h: any) => h.o).sort((a: number, b: number) => a - b);
        assert.equal(v.length, LARGO[nivel].n);
        for (let i = 1; i < v.length; i++) assert.ok(v[i] - v[i - 1] >= LARGO[nivel].lejos, `${nivel}: ${v}`);
        assert.ok(v[0] >= 0 && v.at(-1) < hechosDelCordon(l).length);
      }
  }
});

test("los asientos: cada mesa se sienta de una sola manera, y sus pistas son ciertas", () => {
  for (const g of INVITADOS) assert.ok(existsSync(`client/public/arte-juegos/v1/retratos/cara/${g}.webp`), g);
  for (const nivel of NIVELES)
    for (const s of semillas(25)) {
      const e = empieza(MENTE.asientos, inicio("asientos", s, nivel, "es")) as any;
      assert.equal(new Set(e.mesas.flatMap((m: any) => m.gente)).size, e.mesas.reduce((a: number, m: any) => a + m.gente.length, 0), "nadie en dos mesas");
      for (const m of e.mesas) {
        assert.equal(maneras(m.gente.length, m.pistas), 1);
        for (const p of m.pistas) assert.equal(cumple(m.sol, p), true);
      }
    }
});

test("los mosaicos: se resuelven pensando línea por línea, derechos y vueltos", () => {
  for (const nivel of NIVELES) assert.ok(cuadrosDe(nivel).length >= 10, nivel);
  assert.equal(new Set(CUADROS.map((q) => q.id)).size, CUADROS.length);
  for (const q of CUADROS) {
    assert.ok(q.f.every((r) => r.length === q.f[0].length && /^[^\s]+$/.test(r)) && q.f.length <= 15 && q.f[0].length <= 15, q.id);
    assert.ok([...q.f.join("")].every((x) => x === "." || x in COLORES), q.id);
    for (const vuelto of [false, true]) {
      const x = colorea(q, vuelto), r = piensa(x, x.color.map(() => null)).sabe;
      assert.deepEqual(r, x.color.map(Boolean), `${q.id}: hay que adivinar`);
    }
  }
});

test("cada mosaico y cada pintura tiene su versículo en las tres lenguas, y su dibujo", () => {
  for (const p of PINTURAS) assert.ok(existsSync(`client/public/arte-juegos/v1/mente/cuadro-${p.id}.webp`), p.id);
  const refs = [...new Set([...CUADROS, ...PINTURAS].map((x) => x.ref))].sort();
  for (const l of LENGUAS) {
    ponCitas(l, JSON.parse(readFileSync(`shared/mente/datos/citas-${l}.json`, "utf8")));
    for (const ref of refs) assert.match(citaDe(ref)?.t ?? "", /^[^<>[\]{}_*\d]{20,}$/, `${l}: ${ref}`);
  }
  for (const id of ["mosaico", "rompecabezas"])
    for (const c of CAMINOS[id].historia!.capitulos) {
      const van = id === "mosaico" ? cuadrosDe(c.nivel) : PINTURAS;
      assert.ok(van.some((q) => q.id === c.opciones?.cuadro), `${id}: ${c.titulo}`);
    }
});

test("ningún efecto devuelve lo que devuelve un «scroll»: en Chrome es una promesa, y al salir se caería la página", () => {
  const mal: string[] = [];
  for (const f of readdirSync("client/src", { recursive: true, encoding: "utf8" }))
    if (/\.tsx?$/.test(f) && /use(?:Layout)?Effect\(\s*\(\)\s*=>\s*[^{\s][^;\n]*\.scroll(?:To|IntoView|By)?\(/.test(readFileSync(`client/src/${f}`, "utf8"))) mal.push(f);
  assert.deepEqual(mal, []);
});
