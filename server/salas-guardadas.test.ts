import { test } from "node:test";
import assert from "node:assert/strict";
import { azarConSemilla, jugadaValida, opcionesElegidas, quienesJuegan, soloSuyo } from "@shared/mesa";
import { MESAS, ORDEN_MESAS } from "@shared/mesa/index";
import { VIVOS } from "@shared/vivo";
import { inicioVivo, opcionesVivo } from "@shared/vivo-reglas";
import { desempaca, empaca } from "./salas-guardadas";

const ida = <T>(x: T): T => desempaca<T>(empaca(x));

test("una sala va y vuelve entera: mapas, conjuntos, infinitos, tildes y lo que está dentro de otra cosa", () => {
  const sala = {
    codigo: "ABC234",
    frases: [{ n: 1, nombre: "Débora 🤖", texto: "¡Así se hace! «Salmo 23»" }],
    sacados: new Set([4, 9]),
    partida: {
      resp: new Map([[7, { u: 7, o: "Moisés", ms: 1200 }]]),
      corredores: new Map([[7, { tiempos: [1, 2], ultima: null, margen: Infinity, quienes: new Set(["a"]) }]]),
      puntos: new Map<number, number>(),
    },
    resultado: null,
  };
  const otra = ida(sala);
  assert.deepEqual(otra, sala);
  assert.equal(otra.partida.corredores.get(7)!.margen, Infinity);
  assert.ok(otra.sacados.has(9) && otra.partida.corredores.get(7)!.quienes.has("a"));
});

test("«sin tiempo» no se confunde con una partida de la versión anterior, que no lo decía", () => {
  assert.equal(ida({ relojMs: null as number | null }).relojMs, null);
  assert.ok(!("relojMs" in ida({ relojMs: undefined })));
});

test("los relojes y el azar no se guardan: no rompen la copia", () => {
  const reloj = setTimeout(() => {}, 1);
  clearTimeout(reloj);
  assert.deepEqual(ida({ a: 1, azar: () => 3, nada: undefined }), { a: 1 });
});

// La que de verdad importa: si la partida se guarda y se trae en cada jugada, sigue exactamente igual que la que nunca se movió.
const reloj = Date.now;
for (const id of ORDEN_MESAS) {
  test(`«${id}» sigue igual aunque cambie de servidor en cada jugada`, (t) => {
    t.after(() => void (Date.now = reloj));
    const juego = MESAS[id];
    for (const cuantos of new Set([Math.max(2, juego.min), Math.min(4, juego.max)])) {
      const sillas = Array.from({ length: cuantos }, (_, n) => ({ n, nombre: `J${n}`, bot: n % 2 ? ("facil" as const) : null }));
      let ahora = 1_800_000_000_000;
      // (las dos copias miran la misma hora; quien piensa, la de verdad)
      const enHora = () => (Date.now = () => ahora);
      enHora();
      const [azA, azB, piensa] = [azarConSemilla(7), azarConSemilla(7), azarConSemilla(11)];
      let a = juego.estadoInicial(sillas, azA, opcionesElegidas(juego, {}), ahora);
      let b = ida(juego.estadoInicial(ida(sillas), azB, opcionesElegidas(juego, {}), ahora));
      let cambios = 0;
      for (let n = 0; n < 260 && !juego.terminado(a); n++) {
        const xa = juego.alTiempo?.(a, ahora, azA), xb = juego.alTiempo?.(b, ahora, azB);
        assert.equal(!!xa, !!xb, `vuelta ${n}: el reloj del juego`);
        if (xa && xb) {
          [a, b] = [xa, ida(xb)];
          cambios++;
        }
        const quienes = quienesJuegan(juego, a);
        assert.deepEqual(quienesJuegan(juego, b), quienes, `vuelta ${n}: a quién le toca`);
        if (quienes.length) {
          const s = quienes[n % quienes.length];
          Date.now = reloj;
          let j = juego.jugadaDeBot(b, s, "facil", piensa);
          enHora();
          if (!jugadaValida(juego, b, s, j)) j = juego.jugadasValidas(b, s)[0];
          if (j !== undefined) {
            assert.ok(jugadaValida(juego, a, s, j), `vuelta ${n}: la jugada ${JSON.stringify(j)} vale en las dos`);
            a = juego.aplicar(a, s, j, azA, ahora);
            b = ida(juego.aplicar(b, s, ida(j), azB, ahora));
            cambios++;
          }
        }
        assert.equal(empaca(b), empaca(a), `vuelta ${n}: el estado`);
        for (const s of [null, ...sillas.map((x) => x.n)]) assert.equal(empaca(juego.vistaPara(b, s)), empaca(juego.vistaPara(a, s)), `vuelta ${n}: lo que ve ${s}`);
        ahora += Math.max(50, Math.min(4000, juego.proximoCambio?.(a, ahora) ?? 1500));
      }
      assert.ok(cambios > 3, `${id}: la partida cambió solo ${cambios} veces`);
      // al terminar, a cada quien le llega la mesa como la veía desde su asiento
      const mira = juego.vistaPara(a, null) as object;
      for (const { n: s } of sillas) assert.deepEqual(ida({ ...mira, ...soloSuyo(juego.vistaPara(a, s), mira) }), ida(juego.vistaPara(a, s)), `la mesa final de ${s}`);
      assert.equal(empaca(juego.terminado(b)), empaca(juego.terminado(a)));
    }
  });
}

test("los de «Jugar con otros» guardan el tablero que les tocó a todos", () => {
  for (const id of Object.keys(VIVOS)) {
    const inicio = inicioVivo(id, opcionesVivo(id, {}), 12345);
    assert.deepEqual(ida(inicio), JSON.parse(JSON.stringify(inicio)), id);
    assert.equal(empaca(ida(inicio)), empaca(inicio), id);
  }
});
