// El compañero de práctica (companero.tsx): cada reacción tiene un estado que el personaje 2D sabe hacer, las frases no se
// repiten seguidas, un acierto más no habla (solo se alegra), los consejos no dicen la respuesta y nada de lo que dice
// tiene género.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSEJOS, CONSEJOS_FORMA, DICHOS, consejosDe, dichosDe, duracionGlobo, elegirDicho, estadoDe, fondoDe, frenoAlTocar, type Freno, type Reaccion, type TipoReaccion } from "./companero";
import { DEF } from "../academia/personaje2d/estados";
import { GUION, datosDe } from "../academia/actor/elenco";
import { VidaActor } from "../academia/actor/motor";
import { GESTOS_3D } from "@shared/academia-personaje";
import { FORMATOS, PIEZAS } from "@shared/practicas";

const r = (tipo: TipoReaccion, extra: Partial<Reaccion> = {}): Reaccion => ({ tipo, n: 1, ...extra });
const TIPOS: TipoReaccion[] = ["inicio", "pregunta", "bien", "medio", "mal", "ultima", "pista", "espera", "toque"];

test("cada reacción pide un estado que el personaje sabe hacer, y los gestos terminan solos", () => {
  for (const t of TIPOS) {
    for (const s of [1, 2, 3, 4, 5, 9, 10, 15]) {
      for (const antes of [null, "bien", "medio", "mal"] as const) {
        for (const propio of [undefined, ...GESTOS_3D.map((g) => g.id)]) {
          for (const n of [1, 2, 3, 4, 5]) {
            const g = estadoDe(r(t, { seguidas: s, n }), antes, propio);
            if (g === null) continue;
            assert.ok(DEF[g], `${t} ${s} ${propio}: sin estado ${g}`);
            assert.ok(DEF[g].dura, `${t}: «${g}» no termina solo`);
          }
        }
      }
      for (const habla of [true, false]) {
        const f = fondoDe(r(t, { seguidas: s }), habla);
        assert.ok(DEF[f] && !DEF[f].dura, `${t}: el fondo «${f}» tiene que quedarse`);
      }
    }
  }
});

test("las rachas se celebran más fuerte, la primera con su propio gesto si es de fiesta, y al fallar corrige con cariño", () => {
  assert.ok(["feliz", "asiente", "pulgar"].includes(estadoDe(r("bien", { seguidas: 1 }))!));
  assert.equal(estadoDe(r("bien", { seguidas: 1 }), "mal"), "aplaude", "acertar después de fallar se aplaude");
  assert.equal(estadoDe(r("bien", { seguidas: 3 })), "aplaude");
  assert.equal(estadoDe(r("bien", { seguidas: 3 }), null, "salto"), "salto");
  assert.equal(estadoDe(r("bien", { seguidas: 3 }), null, "ora"), "aplaude", "orar no es para celebrar una racha");
  assert.equal(estadoDe(r("bien", { seguidas: 5 }), null, "aplaude"), "celebra");
  assert.equal(estadoDe(r("bien", { seguidas: 10 })), "baila");
  assert.equal(estadoDe(r("bien", { seguidas: 15 })), "baila");
  assert.notEqual(estadoDe(r("bien", { seguidas: 11 })), "baila");
  assert.equal(estadoDe(r("mal")), "corrige");
  assert.equal(estadoDe(r("mal"), "mal"), "anima");
  assert.equal(estadoDe(r("inicio")), "saluda");
  assert.equal(estadoDe(r("pregunta")), null);
  assert.equal(fondoDe(r("pregunta"), false), "explica");
  assert.equal(fondoDe(r("espera"), true), "reflexiona");
  assert.equal(fondoDe(r("mal"), true), "conversa");
  assert.equal(fondoDe(r("bien"), false), "atento");
});

test("hay consejos para cada clase de actividad (y los de cada forma existen)", () => {
  for (const p of PIEZAS) assert.ok(CONSEJOS[p]?.length >= 2, p);
  const formas = new Set<string>(Object.values(FORMATOS).flat());
  for (const f of Object.keys(CONSEJOS_FORMA)) assert.ok(formas.has(f), f);
  assert.equal(consejosDe("completa", "sopa"), CONSEJOS_FORMA.sopa);
  assert.equal(consejosDe("completa", "banco"), CONSEJOS.completa);
  assert.equal(consejosDe(null, null), DICHOS.toqueHoja);
});

test("un acierto más no habla; acertar después de fallar sí, y fallar dos veces pide calma", () => {
  assert.equal(dichosDe(r("bien", { seguidas: 1 }), "bien"), null);
  assert.equal(dichosDe(r("bien", { seguidas: 2 }), null), null);
  assert.equal(dichosDe(r("bien", { seguidas: 1 }), "mal"), DICHOS.recupera);
  assert.equal(dichosDe(r("bien", { seguidas: 1 }), "medio"), DICHOS.recupera);
  assert.equal(dichosDe(r("bien", { seguidas: 3 }), "bien"), DICHOS.racha3);
  assert.equal(dichosDe(r("bien", { seguidas: 10 }), "bien"), DICHOS.racha10);
  assert.equal(dichosDe(r("mal"), "bien"), DICHOS.mal);
  assert.equal(dichosDe(r("mal"), "mal"), DICHOS.mal2);
  assert.equal(dichosDe(r("espera", { conPista: true }), null), DICHOS.esperaPista);
  assert.equal(dichosDe(r("espera", { conPista: false }), null), DICHOS.espera);
});

test("no repite la frase que acaba de decir", () => {
  for (const lista of Object.values(DICHOS)) {
    if (lista.length < 2) continue;
    for (const ultimo of lista) {
      for (const azar of [0, 0.3, 0.6, 0.999]) assert.notEqual(elegirDicho(lista, ultimo, () => azar), ultimo);
    }
  }
  assert.equal(elegirDicho(["solo una"], "solo una", () => 0.5), "solo una");
});

test("al tocar fichas y letras se asoma con freno: enseguida, después cada vez espera más, y con otra actividad empieza de nuevo", () => {
  let f: Freno = { clave: null, veces: 0, hasta: 0 };
  const cuando: number[] = [];
  // (un minuto tocando cuatro veces por segundo en la misma actividad)
  for (let t = 0; t <= 60_000; t += 250) {
    const sigue = frenoAlTocar(f, 3, t);
    if (!sigue) continue;
    f = sigue;
    cuando.push(t / 1000);
  }
  assert.deepEqual(cuando, [0, 3, 9, 21, 41]);
  assert.equal(frenoAlTocar(f, 3, 60_000), null);
  assert.ok(frenoAlTocar(f, 4, 60_000));
});

test("asomarse es corto y callado, vuelve solo y no corta otro gesto", () => {
  assert.ok(DEF.asoma.dura! <= 1.5 && !DEF.asoma.signo && !DEF.asoma.confeti);
  assert.ok(GUION.asoma.dura! <= 1.5 && !GUION.asoma.signo && !GUION.asoma.habla);
  for (const id of ["llama", "leon", "bernabe"] as const) {
    const v = new VidaActor(datosDe(id)!, "atento", 7, () => true);
    const pasar = (s: number) => {
      for (let t = 0; t < s; t += 1 / 30) v.avanzar(1 / 30);
    };
    v.poner("celebra");
    pasar(0.3);
    v.poner("asoma");
    assert.equal(v.estado, "celebra");
    pasar(5);
    v.poner("asoma");
    assert.equal(v.estado, "asoma");
    pasar(1.5);
    assert.equal(v.estado, "atento");
  }
});

test("lo que dice vale para todos: frases cortas, enteras y sin adjetivos con género", () => {
  const conGenero = /\b(tranquil|list|cansad|segur|content|preparad|atent|motivad|animad)[oa]s?\b/i;
  for (const [clave, lista] of [...Object.entries(DICHOS), ...Object.entries(CONSEJOS), ...Object.entries(CONSEJOS_FORMA)] as [string, readonly string[]][]) {
    for (const t of lista) {
      assert.ok(t.length <= 48, `${clave}: «${t}» es largo para el globo`);
      assert.ok(!conGenero.test(t), `${clave}: «${t}» tiene género`);
      assert.match(t, /[.!?]$/, `${clave}: «${t}» no es una frase entera`);
      assert.ok(duracionGlobo(t) >= 2300 && duracionGlobo(t) < 6000);
    }
  }
});
