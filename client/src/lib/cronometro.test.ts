// El cronómetro de la página (cronometro.ts), con un reloj de mentira, y junto con las reglas del servidor (shared/ratos.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { CADA_CUANTO_MS, LOTES_QUE_GUARDA, OTRA_VISITA_MS, abrirPagina, juntarPartes, sumarLote, sumaDe, type Lote, type ParteRato, type Rato } from "@shared/ratos";
import { Cronometro, PASO_MS, QUIETA_MS, QUIZAS_MS, SONANDO_MS, type Mundo } from "./cronometro";

const MIN = 60_000;
function mundo(sigue: Mundo["sigue"] = () => null) {
  let t = 1_000_000;
  const c = new Cronometro({ ahora: () => t, sigue });
  return {
    c,
    /** Pasa el tiempo con el cronómetro andando, como en la página. */
    pasan(ms: number) {
      for (let q = ms; q > 0; q -= PASO_MS) {
        t += Math.min(q, PASO_MS);
        c.contar();
      }
    },
    /** El equipo se durmió: el reloj avanza y nadie cuenta. */
    duerme(ms: number) {
      t += ms;
    },
    /** Avisa y el servidor contesta. Devuelve las partes de todo lo que iba. */
    avisa() {
      const lotes = c.sacar();
      if (lotes.length) c.llego(lotes.at(-1)!.n);
      return juntarPartes(...lotes.map((l) => l.partes));
    },
  };
}

test("cuenta el tiempo de cada parte, con sus segundos justos", () => {
  const { c, pasan, avisa } = mundo();
  c.ir("inicio");
  pasan(25_400);
  c.ir("academia");
  pasan(40_000);
  assert.deepEqual(c.sacar(), [{ n: 1, partes: { inicio: 25, academia: 40 }, parte: "academia", hace: 0 }]);
  c.llego(1);
  assert.deepEqual(c.sacar(), []);
  // los 400 ms que sobraron no se pierden
  c.ir("inicio");
  pasan(600);
  assert.deepEqual(avisa(), { inicio: 1 });
});

test("con la página escondida no cuenta, y al volver sigue", () => {
  const { c, pasan, avisa } = mundo();
  c.ir("biblioteca");
  pasan(30_000);
  c.ver(false);
  pasan(20 * MIN);
  c.ver(true);
  pasan(15_000);
  assert.deepEqual(avisa(), { biblioteca: 45 });
});

test("sin tocar nada cuenta cinco minutos, y dice cuándo terminó; al tocar, vuelve a contar", () => {
  const { c, pasan, avisa } = mundo();
  c.ir("academia");
  pasan(60 * MIN);
  assert.deepEqual(c.sacar(), [{ n: 1, partes: { academia: QUIETA_MS / 1000 }, parte: "academia", hace: 55 * 60 }]);
  c.llego(1);
  c.tocar();
  pasan(2 * MIN);
  assert.deepEqual(avisa(), { academia: 120 });
});

test("quien mira un video sin tocar nada también está; si no se sabe si corre, menos tiempo", () => {
  const v = mundo((parte) => ({ parte, tope: SONANDO_MS }));
  v.c.ir("academia");
  v.pasan(5 * 60 * MIN);
  assert.deepEqual(v.avisa(), { academia: SONANDO_MS / 1000 });
  // con la radio puesta, los primeros cinco minutos son de donde estaba y lo demás es de la radio
  const r = mundo(() => ({ parte: "radio", tope: QUIZAS_MS }));
  r.c.ir("academia");
  r.pasan(5 * 60 * MIN);
  const [l] = r.c.sacar();
  assert.deepEqual([l.partes, l.parte, l.hace], [{ academia: QUIETA_MS / 1000, radio: (QUIZAS_MS - QUIETA_MS) / 1000 }, "radio", 4 * 3600]);
});

test("el rato en que el equipo estuvo dormido no se cuenta", () => {
  const { c, pasan, duerme, avisa } = mundo();
  c.ir("inicio");
  pasan(20_000);
  duerme(8 * 60 * MIN);
  c.tocar();
  pasan(10_000);
  assert.deepEqual(avisa(), { inicio: 30 });
});

test("lo que no llegó va otra vez, con su número y hace cuánto terminó; hasta una hora", () => {
  const { c, pasan } = mundo();
  c.ir("academia");
  pasan(MIN);
  c.sacar();
  pasan(MIN);
  assert.deepEqual(c.sacar().map((l) => [l.n, l.partes.academia, l.hace]), [[1, 60, 60], [2, 60, 0]]);
  // contestó por el primero cuando el segundo ya iba en camino
  c.llego(1);
  assert.deepEqual(c.sacar().map((l) => l.n), [2]);
  for (let i = 0; i < 90; i++) {
    c.tocar();
    pasan(MIN);
    c.sacar();
  }
  const quedan = c.sacar();
  assert.equal(quedan.length, LOTES_QUE_GUARDA);
  assert.equal(quedan.at(-1)!.n, 92);
});

test("en una página que no se cuenta no suma", () => {
  const { c, pasan, avisa } = mundo();
  c.ir(null);
  pasan(MIN);
  assert.deepEqual(c.sacar(), []);
  c.ir("juegos");
  pasan(MIN);
  c.ir(null);
  pasan(MIN);
  assert.deepEqual(avisa(), { juegos: 60 });
});

// ---------------------------------------------------------------- al azar: el navegador y el servidor juntos

/** Números al azar que se pueden repetir. */
function dado(semilla: number) {
  let x = (semilla * 2654435761) >>> 0 || 1;
  return () => {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    return x / 2 ** 32;
  };
}
const PARTES: ParteRato[] = ["inicio", "academia", "biblioteca", "radio", "juegos", "panel"];

/**
 * Una persona con dos aparatos que abre, lee, deja la página, la recarga, pierde la señal y vuelve. Los avisos tardan, llegan
 * en desorden o se quedan sin respuesta. Lo guardado nunca pasa del tiempo que de verdad tuvo alguna página a la vista.
 */
function unaPersona(semilla: number) {
  const azar = dado(semilla);
  const entero = (n: number) => Math.floor(azar() * n);
  let t = Date.parse("2027-02-03T03:00:00Z") + entero(6 * 60) * MIN;
  const desde = t;
  const conFallos = semilla % 2 === 0;
  const filas: Rato[] = [];
  const guardar = (r: Rato | null) => {
    if (!r) return;
    if (r.id == null) filas.push({ ...r, id: filas.length + 1 });
    else filas[r.id - 1] = r;
  };
  type Viaje = { llega: number; pagina: string; lotes: Lote[]; aparato: "telefono" | "computadora"; contesta: (n: number) => void };
  const enCamino: Viaje[] = [];
  let vistos = 0;
  let mandados = 0;
  const equipos = (["telefono", "computadora"] as const).map((aparato) => {
    const suena = azar() < 0.3;
    const nuevo = (visible: boolean) => new Cronometro({ ahora: () => t, sigue: (parte) => (suena ? { parte, tope: SONANDO_MS } : null) }, visible);
    return { aparato, nuevo, c: nuevo(false), pagina: `${aparato.slice(0, 3)}0`, veces: 0, visible: false, parte: null as ParteRato | null, avisa: t + entero(CADA_CUANTO_MS), senal: true };
  });
  type Equipo = (typeof equipos)[number];
  const mandar = (e: Equipo) => {
    const lotes = e.c.sacar();
    if (!lotes.length) return;
    mandados++;
    if (!e.senal || (conFallos && azar() < 0.1)) return; // no llegó
    const { c } = e;
    const seContesta = !conFallos || azar() > 0.2;
    enCamino.push({ llega: t + (conFallos ? entero(20_000) : 0), pagina: e.pagina, lotes, aparato: e.aparato, contesta: (n) => { if (seContesta) c.llego(n); } });
  };
  const recibir = () => {
    for (const v of enCamino.filter((x) => x.llega <= t).sort((a, b) => a.llega - b.llega)) {
      enCamino.splice(enCamino.indexOf(v), 1);
      for (const l of v.lotes) guardar(sumarLote(filas.at(-1) ?? null, v.llega, v.pagina, l, v.aparato));
      v.contesta(v.lotes.at(-1)!.n);
    }
  };
  for (let paso = 0; paso < 260; paso++) {
    for (const e of equipos) {
      const que = azar();
      if (que < 0.06) {
        e.visible = !e.visible;
        e.c.ver(e.visible);
        if (!e.visible) mandar(e);
      } else if (que < 0.12 && e.visible) {
        e.parte = PARTES[entero(PARTES.length)];
        e.c.ir(e.parte);
        if (e.senal && e.parte !== "panel") guardar(abrirPagina(filas.at(-1) ?? null, t, e.parte, e.aparato));
      } else if (que < 0.3 && e.visible) e.c.tocar();
      else if (que < 0.32 && conFallos) e.senal = !e.senal;
      else if (que < 0.33) {
        mandar(e); // recargó la página: sale lo que se pueda y empieza de cero
        e.c = e.nuevo(e.visible);
        e.pagina = `${e.aparato.slice(0, 3)}${++e.veces}`;
        e.c.ir(e.parte);
      }
    }
    const antes = t;
    t += azar() < 0.03 ? entero(70) * MIN : 1 + entero(PASO_MS);
    if (equipos.some((e) => e.visible && e.parte)) vistos += t - antes;
    recibir();
    for (const e of equipos) {
      e.c.contar();
      if (t >= e.avisa) {
        e.avisa = t + CADA_CUANTO_MS;
        mandar(e);
      }
    }
    recibir();
  }
  for (const e of equipos) {
    e.senal = true;
    e.c.ver(false);
    mandar(e);
  }
  t += MIN;
  recibir();
  return { filas, vistos: vistos / 1000, desde, hasta: t, conFallos, mandados };
}

test("al azar: nunca cuenta de más, las visitas no se cruzan y cada una queda en su día", () => {
  const cuantas = Number(process.env.SEMILLAS ?? 1500);
  const primera = Number(process.env.DESDE ?? 1);
  let conTiempo = 0;
  for (let s = primera; s < primera + cuantas; s++) {
    const { filas, vistos, desde, hasta, mandados } = unaPersona(s);
    const quien = `semilla ${s}`;
    const total = filas.reduce((a, f) => a + f.segundos, 0);
    if (total) conTiempo++;
    // cada aviso redondea medio segundo
    assert.ok(total <= vistos + 2 + filas.length, `${quien}: guardó ${total} s y solo hubo ${vistos} s a la vista (${mandados} avisos)`);
    for (const [i, f] of filas.entries()) {
      assert.equal(sumaDe(f.partes), f.segundos, `${quien}: las partes no suman lo mismo`);
      assert.ok(f.empezo >= desde - 1000 && f.ultima <= hasta && f.empezo <= f.ultima, `${quien}: horas imposibles`);
      assert.ok(f.segundos <= (f.ultima - f.empezo) / 1000 + 1, `${quien}: más tiempo del que cabe entre la entrada y la salida`);
      assert.ok(f.contado <= f.ultima + 1000 && f.paginas >= 1 && f.aparatos.length >= 1 && f.avisos.length <= 8, quien);
      assert.equal(f.dia, new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(f.empezo), `${quien}: el día no es el de la sede`);
      const sig = filas[i + 1];
      if (sig) assert.ok(sig.empezo >= f.contado - 1000 && (sig.dia !== f.dia || sig.empezo - f.ultima > OTRA_VISITA_MS - 1000), `${quien}: dos visitas que se cruzan o que eran una`);
    }
  }
  assert.ok(conTiempo > cuantas * 0.9, "¿se dejó de contar? casi ninguna persona tiene tiempo");
});

test("al azar, con buena señal y un solo aparato: se pierde menos de un segundo por aviso y el principio de cada visita", () => {
  for (let s = 1; s <= 400; s++) {
    const azar = dado(s + 9000);
    let t = Date.parse("2027-02-03T15:00:00Z");
    const c = new Cronometro({ ahora: () => t, sigue: () => null }, true);
    const filas: Rato[] = [];
    const guardar = (r: Rato | null) => r && (r.id == null ? filas.push({ ...r, id: filas.length + 1 }) : (filas[r.id - 1] = r));
    let avisos = 0;
    const mandar = () => {
      avisos++;
      for (const l of c.sacar()) {
        guardar(sumarLote(filas.at(-1) ?? null, t, "unica", l, "app"));
        c.llego(l.n);
      }
    };
    let leido = 0;
    for (let i = 0; i < 40; i++) {
      c.ir(PARTES[Math.floor(azar() * PARTES.length)]);
      const abre = t + 1800;
      for (let q = 1800 + azar() * 4 * MIN; q > 0; q -= PASO_MS) {
        const paso = Math.min(q, PASO_MS);
        if (t <= abre && abre < t + paso) guardar(abrirPagina(filas.at(-1) ?? null, abre, "inicio", "app"));
        t += paso;
        leido += paso;
        c.contar();
        if (Math.floor(t / CADA_CUANTO_MS) !== Math.floor((t - paso) / CADA_CUANTO_MS)) mandar();
      }
      if (azar() < 0.2) {
        c.ver(false);
        mandar();
        t += azar() * 90 * MIN;
        c.ver(true);
      }
    }
    c.ver(false);
    mandar();
    const total = filas.reduce((a, f) => a + f.segundos, 0);
    assert.ok(total <= leido / 1000 + 1 && total >= leido / 1000 - avisos - 2 * filas.length, `semilla ${s}: leyó ${leido / 1000} s y quedaron ${total} s en ${filas.length} visitas`);
  }
});
