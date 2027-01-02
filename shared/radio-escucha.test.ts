import assert from "node:assert/strict";
import test from "node:test";
import { paisDeZona, personasQueOyeron, type RatoGuardado } from "./cabina-escuchas";
import { ratoRecibido, segundosQueValen } from "./radio-escucha";

const APARATO = "a".repeat(32), RATO = "b".repeat(16);

test("el país, por la hora del aparato", () => {
  assert.equal(paisDeZona("America/Chicago"), "Texas y el centro de EE. UU.");
  assert.equal(paisDeZona("America/Bogota"), "Colombia");
  assert.equal(paisDeZona("America/Caracas"), "Venezuela");
  assert.equal(paisDeZona("America/Argentina/Salta"), "Argentina");
  assert.equal(paisDeZona("Europe/Madrid"), "España");
  assert.equal(paisDeZona("Europe/Berlin"), "Europa");
  assert.equal(paisDeZona("Etc/UTC"), "");
  assert.equal(paisDeZona(""), "");
});

test("un aviso se acepta limpio o no se acepta", () => {
  const r = ratoRecibido({ aparato: APARATO, rato: RATO, s: 125.9, zona: "America/Bogota", tipo: "telefono", sistema: "Android", en: "radio", fin: false, ip: "1.2.3.4" });
  assert.deepEqual(r, { aparato: APARATO, rato: RATO, s: 125, zona: "America/Bogota", tipo: "telefono", sistema: "Android", en: "radio", fin: false, pase: null });
  assert.equal(ratoRecibido({ aparato: "corto", rato: RATO, s: 1 }), null);
  assert.equal(ratoRecibido({ aparato: APARATO, rato: RATO, s: -1 }), null);
  assert.equal(ratoRecibido({ aparato: APARATO, rato: RATO, s: 1, zona: "<script>", tipo: "reloj" })?.zona, "");
});

test("los segundos solo suben y nunca más que el reloj", () => {
  assert.equal(segundosQueValen(60, 0, 0, 60_000), 60);
  assert.equal(segundosQueValen(9999, 0, 0, 60_000), 65);
  assert.equal(segundosQueValen(10, 120, 0, 300_000), 120);
});

test("los ratos se juntan por persona; primero quien se sabe quién es", () => {
  const AHORA = Date.UTC(2027, 0, 2, 0, 0);
  const rato = (x: Partial<RatoGuardado>): RatoGuardado => ({ huella: "h1", userId: null, cuenta: "", nombre: "", lugar: "", zona: "America/Bogota", tipo: "telefono", sistema: "Android", empezo: AHORA - 3600_000, ultima: AHORA - 3000_000, segundos: 600, fin: true, ...x });
  const l = personasQueOyeron(
    [
      rato({ huella: "h2", segundos: 1800 }),
      rato({ userId: 4, cuenta: "Rosa" }),
      // mismo teléfono sin haber entrado: también es Rosa; se pisa con el otro y no cuenta dos veces
      rato({ empezo: AHORA - 3300_000 }),
      rato({ huella: "h3", nombre: "Pedro", lugar: "Cali", empezo: AHORA - 100_000, ultima: AHORA - 30_000, segundos: 70, fin: false }),
      rato({ huella: "h4", segundos: 0 }),
    ],
    AHORA - 86_400_000, AHORA, AHORA,
  );
  assert.deepEqual(l.map((p) => [p.quien, p.conocido, p.s, p.veces, p.ahora]), [["Rosa", "cuenta", 900, 2, false], ["Pedro", "nombre", 100, 1, true], ["Oyente de Colombia", null, 1800, 1, false]]);
});
