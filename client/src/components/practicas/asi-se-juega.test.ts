// «Así se juega» (asi-se-juega.tsx): cada forma de jugar que sale hoy tiene su explicación, con la frase corta del compañero y
// sus pasos, y lo que él dice no repite ninguno de los pasos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FORMAS, claveForma } from "./asi-se-juega";
import { FORMATOS, FORMATOS_RETIRADOS, PIEZAS, type ItemVista } from "@shared/practicas";

test("cada forma de jugar se explica: una frase corta y sus pasos", () => {
  const usadas = new Set<string>();
  for (const pieza of PIEZAS) {
    for (const formato of FORMATOS[pieza]) {
      if (FORMATOS_RETIRADOS.includes(formato)) continue;
      const clave = claveForma({ pieza, formato } as ItemVista);
      const f = FORMAS[clave];
      assert.ok(f, `${pieza} · ${formato}: sin explicación`);
      assert.ok(f.pasos.length >= 3, clave);
      usadas.add(clave);
    }
  }
  for (const [clave, f] of Object.entries(FORMAS)) {
    assert.ok(usadas.has(clave), `«${clave}» no la usa ninguna actividad`);
    assert.ok(f.dice.length <= 56, `${clave}: «${f.dice}» es largo para el globo`);
    assert.match(f.dice, /[.!?]$/, `${clave}: «${f.dice}» no es una frase entera`);
    assert.ok(!f.pasos.includes(f.dice), clave);
  }
});
