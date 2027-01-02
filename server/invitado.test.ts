// El programa entre varios: quién pasa, a quién le llega cada cosa, y qué queda cuando se va la señal o se publica la web.
import assert from "node:assert/strict";
import { test } from "node:test";
import { DENTRO_MAX, ESPERAN_MAX, empacaTrozo, leeTrozo, type ALaCabina, type AlInvitado, type Llegado } from "@shared/invitado";

process.env.DATABASE_URL ??= "postgres://nadie@127.0.0.1:1/nada";
const { hazJuntos, llaveBuena } = await import("./invitado");

const CODIGO = "abcd2345fg";
function montar({ queda = true } = {}) {
  let t = 1000, gastado = 0;
  const datos = { queda: () => queda, gasta: (b: number) => void (gastado += b) };
  const j = hazJuntos(datos, () => t);
  const canal = () => {
    const c = { oye: [] as (AlInvitado | ALaCabina)[], suena: [] as Uint8Array[], cierre: 0 };
    return { ...c, c, canal: { manda: (m: AlInvitado | ALaCabina) => void c.oye.push(m), suena: (b: Uint8Array) => void c.suena.push(b), cierra: (n: number) => void (c.cierre ||= n) } };
  };
  const cabina = (equipo = "equipouno", mas: { toma?: boolean; dentro?: string[] } = {}) => {
    const x = canal();
    return { ...x.c, c: x.c, puesto: j.cabina(CODIGO, "Luis", { t: "hola", soy: "cabina", codigo: CODIGO, llave: "", equipo, toma: false, dentro: [], ...mas }, x.canal) };
  };
  const llega = (nombre: string, r: 0 | 1 | 2 = 2) => {
    const x = canal();
    return { c: x.c, puesto: j.invitado(CODIGO, "Luis", { t: "hola", soy: "invitado", codigo: CODIGO, clave: nombre.toLowerCase().padEnd(32, "x"), nombre, aparato: "telefono", r }, x.canal) };
  };
  return { j, cabina, llega, pasa: (ms: number) => void (t += ms), gastado: () => gastado };
}
const gente = (c: { oye: (AlInvitado | ALaCabina)[] }): Llegado[] => [...c.oye].reverse().find((m) => m.t === "gente")?.gente ?? [];
const ultimo = (c: { oye: (AlInvitado | ALaCabina)[] }) => c.oye[c.oye.length - 1];

test("quien llega espera; pasa cuando la Cabina lo deja, y solo entonces se oye por la página", () => {
  const m = montar(), luis = m.cabina(), ana = m.llega("Ana");
  assert.deepEqual(ana.c.oye[0], { t: "hola", id: gente(luis.c)[0].id, cabina: true, dentro: false, pagina: true, quien: "Luis" });
  const { id, n } = gente(luis.c)[0], trozo = empacaTrozo({ opus: true, n: 77, cuenta: 1, datos: new Uint8Array([5]) });
  ana.puesto!.suena(trozo);
  luis.puesto!.suena(empacaTrozo({ opus: true, n, cuenta: 1, datos: new Uint8Array([6]) }));
  assert.equal(luis.c.suena.length + ana.c.suena.length, 0, "mientras espera no se oye nada");
  luis.puesto!.llega({ t: "deja", id });
  assert.deepEqual(ultimo(ana.c), { t: "dentro", si: true });
  assert.equal(gente(luis.c)[0].dentro, true);
  ana.puesto!.suena(trozo);
  luis.puesto!.suena(empacaTrozo({ opus: true, n, cuenta: 1, datos: new Uint8Array([6]) }));
  assert.equal(leeTrozo(luis.c.suena[0])!.n, n, "llega con su número, diga lo que diga");
  assert.deepEqual([...leeTrozo(ana.c.suena[0])!.datos], [6]);
  assert.ok(m.gastado() > 0);
});

test("los recados van de la Cabina a uno, y de cada uno solo a la Cabina", () => {
  const m = montar(), luis = m.cabina(), ana = m.llega("Ana"), beto = m.llega("Beto");
  const [a] = gente(luis.c);
  luis.puesto!.llega({ t: "r", a: a.id, r: { k: "hola" } });
  assert.deepEqual(ultimo(ana.c), { t: "r", r: { k: "hola" } });
  assert.notEqual(ultimo(beto.c).t, "r");
  ana.puesto!.llega({ t: "r", r: { k: "mic" } });
  assert.deepEqual(ultimo(luis.c), { t: "r", de: a.id, r: { k: "mic" } });
  // un invitado no puede mandar como la Cabina
  beto.puesto!.llega({ t: "deja", id: gente(luis.c)[1].id });
  beto.puesto!.llega({ t: "r", a: a.id, r: { k: "x" } });
  assert.equal(gente(luis.c)[1].dentro, false);
  assert.equal(ana.c.oye.filter((x) => x.t === "r").length, 1);
});

test("si a alguien se le va la señal, vuelve a su lugar; si lo sacan, no vuelve a entrar", () => {
  const m = montar(), luis = m.cabina(), ana = m.llega("Ana"), antes = gente(luis.c)[0];
  luis.puesto!.llega({ t: "deja", id: antes.id });
  ana.puesto!.sale();
  assert.equal(gente(luis.c).length, 0);
  const otraVez = m.llega("Ana");
  assert.equal(gente(luis.c)[0].id, antes.id);
  assert.equal(gente(luis.c)[0].dentro, true);
  // (la conexión vieja, que se cierra tarde, no lo saca)
  ana.puesto!.sale();
  assert.equal(gente(luis.c).length, 1);
  luis.puesto!.llega({ t: "saca", id: antes.id });
  assert.deepEqual(ultimo(otraVez.c), { t: "no", porque: "fuera" });
  assert.equal(otraVez.c.cierre, 4003);
  assert.equal(m.llega("Ana").puesto, null);
  // si la misma persona abre el enlace dos veces, queda la última
  const beto = m.llega("Beto"), beto2 = m.llega("Beto");
  assert.deepEqual([ultimo(beto.c), beto.c.cierre, gente(luis.c).length], [{ t: "no", porque: "otra" }, 4000, 1]);
  beto2.puesto!.llega({ t: "adios" });
  assert.ok(luis.c.oye.some((x) => x.t === "salio"));
});

test("quien cerró la página sin despedirse no ocupa lugar: pasan otros, y él vuelve mientras quepa y no haya pasado mucho", () => {
  const m = montar(), luis = m.cabina(), deja = (n: string) => luis.puesto!.llega({ t: "deja", id: gente(luis.c).find((g) => g.nombre === n)!.id });
  const entra = (n: string) => {
    const x = m.llega(n);
    deja(n);
    assert.deepEqual(ultimo(x.c), { t: "dentro", si: true }, n);
    return x;
  };
  // (un programa largo: cinco personas, una después de otra)
  for (const n of ["Ana", "Beto", "Caro", "Dani", "Eva"]) entra(n).puesto!.sale();
  const dentro = ["Ana", "Beto", "Caro"].map((n) => m.llega(n));
  assert.ok(dentro.every((x) => x.c.oye.some((y) => y.t === "hola" && y.dentro)));
  entra("Fabi");
  // (ya son cuatro: Dani espera su turno)
  const dani = m.llega("Dani");
  assert.ok(dani.c.oye.some((y) => y.t === "hola" && !y.dentro));
  // al rato largo, quien vuelve tiene que esperar a que lo dejen pasar otra vez
  dentro[0].puesto!.sale();
  m.pasa(601_000);
  assert.ok(m.llega("Ana").c.oye.some((y) => y.t === "hola" && !y.dentro));
});

test("con dos Cabinas abiertas manda la que está ocupada, hasta que la otra lo pida", () => {
  const m = montar(), pc = m.cabina("computadora"), tel = m.cabina("telefonouno");
  assert.deepEqual([ultimo(pc.c), pc.c.cierre], [{ t: "no", porque: "otra" }, 4000], "estaba libre: atiende la que se acaba de abrir");
  tel.puesto!.llega({ t: "ocupada", si: true });
  const no = m.cabina("computadora");
  assert.deepEqual([no.puesto, ultimo(no.c)], [null, { t: "no", porque: "hay-otra" }]);
  const si = m.cabina("computadora", { toma: true });
  assert.ok(si.puesto);
  assert.equal(tel.c.cierre, 4000);
  // la misma Cabina que vuelve de un corte entra siempre
  assert.ok(m.cabina("computadora").puesto);
});

test("al publicar, la Cabina le dice al servidor nuevo a quiénes había dejado pasar, llegue quien llegue primero", () => {
  const m = montar(), luis = m.cabina();
  m.llega("Ana");
  const id = gente(luis.c)[0].id;
  for (const primero of ["Ana", "Luis"]) {
    const nuevo = montar();
    const ana = primero === "Ana" ? nuevo.llega("Ana") : null, l = nuevo.cabina("equipouno", { dentro: [id] }), a = ana ?? nuevo.llega("Ana");
    assert.equal(gente(l.c)[0].dentro, true, primero);
    assert.ok(a.c.oye.some((x) => (x.t === "dentro" && x.si) || (x.t === "hola" && x.dentro)), primero);
  }
  m.j.muda(CODIGO);
  assert.equal(luis.c.cierre, 1012);
});

test("los topes: cuántos esperan, cuántos pasan, cuánto manda cada uno y los datos del mes", () => {
  const m = montar(), luis = m.cabina();
  const todos = Array.from({ length: ESPERAN_MAX }, (_, i) => m.llega(`Uno${i}`));
  assert.ok(todos.every((x) => x.puesto));
  assert.deepEqual(ultimo(m.llega("Sobra").c), { t: "no", porque: "llena" });
  for (const g of gente(luis.c)) luis.puesto!.llega({ t: "deja", id: g.id });
  assert.equal(gente(luis.c).filter((g) => g.dentro).length, DENTRO_MAX);
  assert.equal(new Set(gente(luis.c).map((g) => g.n)).size, ESPERAN_MAX);
  const t = empacaTrozo({ opus: true, n: 1, cuenta: 1, datos: new Uint8Array([5]) });
  for (let i = 0; i < 500; i++) todos[0].puesto!.suena(t);
  assert.ok(luis.c.suena.length <= 90);
  const sin = montar({ queda: false }), l = sin.cabina(), a = sin.llega("Ana");
  l.puesto!.llega({ t: "deja", id: gente(l.c)[0].id });
  a.puesto!.suena(t);
  assert.equal(l.c.suena.length, 0);
  assert.deepEqual([ultimo(l.c), ultimo(a.c)], [{ t: "pagina", si: false }, { t: "pagina", si: false }]);
});

test("al cambiar el enlace, quien esperaba se entera; una sala vacía se olvida a los diez minutos; y la llave no se adivina", () => {
  const m = montar(), luis = m.cabina(), ana = m.llega("Ana");
  m.j.cierra(CODIGO);
  assert.deepEqual([ultimo(ana.c), ana.c.cierre, luis.c.cierre], [{ t: "no", porque: "no-existe" }, 4004, 4004]);
  const otra = montar();
  otra.cabina().puesto!.sale();
  otra.j.limpia();
  assert.equal(otra.j.salas.size, 1);
  otra.pasa(601_000);
  otra.j.limpia();
  assert.equal(otra.j.salas.size, 0);
  assert.equal(llaveBuena(CODIGO, "x".repeat(43)), false);
  assert.equal(llaveBuena(CODIGO, ""), false);
});
