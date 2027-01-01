/** Contar los eventos uno por uno deja la pantalla igual que la partida: nada aparece de más ni falta. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { azarConSemilla } from "../../../../shared/mesa";
import { CALZADAS } from "../../../../shared/mesa/calzadas";
import { avanzaFoto, fotoDe } from "./calzadas-foto";

const gente = (n: number) => Array.from({ length: n }, (_, i) => ({ n: i, nombre: `J${i}`, bot: "normal" as const }));

test("la foto sigue a la partida en cada jugada, hasta la cuenta final", () => {
  for (const n of [2, 3, 4])
    for (const cosechas of ["3", "5"])
      for (let s = 1; s <= 6; s++) {
        const azar = azarConSemilla(s * 100 + n);
        let e = CALZADAS.estadoInicial(gente(n), azar, { cosechas }), foto = fotoDe(CALZADAS.vistaPara(e, 0));
        for (let i = 0; !e.fin; i++) {
          assert.ok(i < 600, "la partida no termina");
          const a = CALZADAS.turnoDe(e)!, antes = e.ev;
          // una de cada cinco, al azar: así salen también las jugadas que la computadora no haría
          const l = CALZADAS.jugadasValidas(e, a), j = azar() < 0.2 ? l[Math.floor(azar() * l.length)] : CALZADAS.jugadaDeBot(e, a, "facil", azar);
          e = CALZADAS.aplicar(e, a, j, azar);
          const v = CALZADAS.vistaPara(e, 0);
          for (const ev of v.eventos) if (ev.n > antes) foto = avanzaFoto(foto, ev);
          assert.deepEqual(foto, fotoDe(v), `${n} personas, semilla ${s}, jugada ${j}`);
        }
      }
});
