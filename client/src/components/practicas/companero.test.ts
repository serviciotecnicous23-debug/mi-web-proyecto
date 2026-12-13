// El compañero de práctica (companero.tsx): cada reacción tiene un gesto que el motor sabe hacer, las frases no se
// repiten seguidas, un acierto más no habla (solo asiente) y nada de lo que dice tiene género.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DICHOS, dichosDe, duracionGlobo, elegirDicho, gestoDe, type Reaccion, type TipoReaccion } from "./companero";
import { PLAN_GESTO } from "../academia/personaje3d/ropa";
import { GESTOS_3D } from "@shared/academia-personaje";

const r = (tipo: TipoReaccion, extra: Partial<Reaccion> = {}): Reaccion => ({ tipo, n: 1, ...extra });

test("cada reacción pide un gesto que el motor sabe hacer", () => {
  const tipos: TipoReaccion[] = ["inicio", "bien", "medio", "mal", "ultima", "pista", "espera"];
  for (const t of tipos) {
    for (const s of [1, 2, 3, 4, 5, 9, 10, 15]) {
      for (const propio of [undefined, ...GESTOS_3D.map((g) => g.id)]) {
        const g = gestoDe(r(t, { seguidas: s }), propio);
        assert.ok(PLAN_GESTO[g], `${t} ${s} ${propio}: sin plan para ${g}`);
      }
    }
  }
});

test("las rachas se celebran más fuerte, y la primera con su propio gesto si es de fiesta", () => {
  assert.equal(gestoDe(r("bien", { seguidas: 1 })), "asiente");
  assert.equal(gestoDe(r("bien", { seguidas: 3 })), "celebrar");
  assert.equal(gestoDe(r("bien", { seguidas: 3 }), "aplaude"), "aplaude");
  assert.equal(gestoDe(r("bien", { seguidas: 3 }), "ora"), "celebrar", "orar no es para celebrar una racha");
  assert.equal(gestoDe(r("bien", { seguidas: 5 }), "aplaude"), "celebrar");
  assert.equal(gestoDe(r("bien", { seguidas: 10 })), "baila");
  assert.equal(gestoDe(r("bien", { seguidas: 15 })), "baila");
  assert.equal(gestoDe(r("bien", { seguidas: 11 })), "asiente");
  assert.equal(gestoDe(r("mal")), "explica");
  assert.equal(gestoDe(r("inicio")), "saluda");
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

test("lo que dice vale para todos: frases cortas, enteras y sin adjetivos con género", () => {
  const conGenero = /\b(tranquil|list|cansad|segur|content|preparad|atent|motivad|animad)[oa]s?\b/i;
  for (const [clave, lista] of Object.entries(DICHOS)) {
    for (const t of lista) {
      assert.ok(t.length <= 48, `${clave}: «${t}» es largo para el globo`);
      assert.ok(!conGenero.test(t), `${clave}: «${t}» tiene género`);
      assert.match(t, /[.!?]$/, `${clave}: «${t}» no es una frase entera`);
      assert.ok(duracionGlobo(t) >= 2300 && duracionGlobo(t) < 6000);
    }
  }
});
