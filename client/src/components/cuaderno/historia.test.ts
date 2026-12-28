// Deshacer y rehacer en el cuaderno (historia.ts), con un reloj de mentira.
// npx tsx --test client/src/components/cuaderno/historia.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { Historia } from "./historia";

/** Una nota de un solo texto: `teclea` escribe letra por letra, con esa pausa entre una y otra. */
function mundo() {
  let hora = 0;
  let texto = "";
  const h = new Historia<string>(() => hora);
  const pasa = (ms: number) => void (hora += ms);
  const teclea = (letras: string, donde = "a:texto", cada = 100) => {
    for (const l of letras) {
      pasa(cada);
      h.anotar(texto, donde);
      texto += l;
    }
  };
  const cambia = (nuevo: string) => {
    h.anotar(texto, null);
    texto = nuevo;
  };
  const mueve = (que: "deshacer" | "rehacer") => {
    const va = h[que](texto);
    if (va !== undefined) texto = va;
    return texto;
  };
  return { h, pasa, teclea, cambia, mueve, texto: () => texto };
}

test("lo que se teclea seguido se deshace junto; después de una pausa, aparte", () => {
  const m = mundo();
  m.teclea("La gracia");
  m.pasa(1000);
  m.teclea(" es de Dios");
  assert.equal(m.mueve("deshacer"), "La gracia", "no se va todo lo escrito");
  assert.equal(m.mueve("deshacer"), "");
  assert.equal(m.h.puedeDeshacer, false);
  assert.equal(m.mueve("deshacer"), "", "sin nada que deshacer, no pasa nada");
});

test("escribiendo sin parar, cada diez segundos es otra tanda", () => {
  const m = mundo();
  m.teclea("a".repeat(250));
  const largos = [m.mueve("deshacer"), m.mueve("deshacer"), m.mueve("deshacer")].map((x) => x.length);
  assert.deepEqual(largos, [200, 100, 0]);
});

test("otra casilla, un renglón nuevo o un estilo se deshacen aparte", () => {
  const m = mundo();
  m.teclea("uno");
  m.teclea("dos", "b:texto");
  m.cambia("UNO DOS");
  m.teclea("!", "b:texto", 10);
  assert.deepEqual([m.mueve("deshacer"), m.mueve("deshacer"), m.mueve("deshacer"), m.mueve("deshacer")], ["UNO DOS", "unodos", "uno", ""]);
});

test("dos cambios seguidos que no son de teclear no se juntan", () => {
  const m = mundo();
  m.cambia("1");
  m.cambia("2");
  assert.equal(m.mueve("deshacer"), "1");
});

test("rehacer devuelve lo deshecho, en orden; y al escribir algo nuevo ya no hay qué rehacer", () => {
  const m = mundo();
  m.teclea("uno");
  m.pasa(5000);
  m.teclea(" dos");
  m.mueve("deshacer");
  m.mueve("deshacer");
  assert.deepEqual([m.mueve("rehacer"), m.mueve("rehacer"), m.mueve("rehacer")], ["uno", "uno dos", "uno dos"]);
  assert.equal(m.h.puedeRehacer, false);
  assert.equal(m.mueve("deshacer"), "uno", "y se puede deshacer otra vez");
  assert.equal(m.h.puedeRehacer, true);
  m.teclea("!");
  assert.equal(m.h.puedeRehacer, false);
  assert.equal(m.mueve("deshacer"), "uno", "lo tecleado enseguida de deshacer no se junta con la tanda de antes");
});

test("guarda los últimos cien pasos", () => {
  const m = mundo();
  for (let i = 1; i <= 150; i++) m.cambia(String(i));
  let n = 0;
  while (m.h.puedeDeshacer) {
    m.mueve("deshacer");
    n++;
  }
  assert.deepEqual([n, m.texto()], [100, "50"]);
});
