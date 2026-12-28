// El guardado del cuaderno (guardado.ts) en un mundo de mentira: un servidor que hace lo mismo que server/cuaderno.ts, teléfonos
// que se quedan sin señal, respuestas que se pierden, páginas que se cierran a mitad de un envío, otro equipo que escribe en la
// misma nota y dos personas que usan el mismo teléfono. Primero los casos uno por uno; después, miles de combinaciones al azar.
// npx tsx --test client/src/components/cuaderno/guardado.test.ts      (SEMILLAS=20000 para muchas más)
import { test } from "node:test";
import assert from "node:assert/strict";
import { bloque, bloquesValidos, tituloLimpio, type BloqueCuaderno, type NotaCompleta, type NotaCreada } from "@shared/cuaderno";
import { SIN_ENVIAR } from "@/lib/cuaderno-sin-enviar";
import { Reloj, azarDe } from "@/lib/mundo-de-prueba";
import { COPIA, Escritorio, huella, notaNueva, type Entorno, type NotaEnCurso } from "./guardado";

// ---------------------------------------------------------------- el mundo

/** La base guarda los bloques en jsonb: devuelve las mismas claves en otro orden. */
const comoJsonb = <T,>(x: T): T =>
  Array.isArray(x) ? (x.map(comoJsonb) as T) : x && typeof x === "object" ? (Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.length - b.length || a.localeCompare(b)).map(([k, v]) => [k, comoJsonb(v)])) as T) : x;

const TITULOS: Record<string, string> = { l1: "La gracia", l2: "La fe" };
type Fila = { id: number; cuenta: number; titulo: string; bloques: BloqueCuaderno[]; version: number; clave: string | null; leccion: string | null; borrada: string | null; cambio: number };
class Fallo extends Error {
  constructor(readonly status: number | undefined, readonly datos: unknown) {
    super(`${status}`);
  }
}

/** Lo mismo que server/cuaderno.ts, sin la base de datos. */
class Servidor {
  notas: Fila[] = [];
  private id = 1;
  private n = 1;
  completa = (f: Fila): NotaCompleta => ({
    ...notaNueva(), id: f.id, titulo: f.titulo, bloques: comoJsonb(f.bloques), version: f.version, clave: f.clave, leccionId: f.leccion, leccionTitulo: f.leccion && TITULOS[f.leccion], borrada: f.borrada,
  });
  deLeccion = (cuenta: number, l: string) => this.notas.filter((x) => x.cuenta === cuenta && x.leccion === l && !x.borrada).sort((a, b) => b.cambio - a.cambio)[0];
  crear(sesion: number, c: Parameters<Entorno["servidor"]["crear"]>[0]): NotaCreada {
    const ya = this.notas.find((x) => x.cuenta === sesion && x.clave === c.clave);
    if (ya) return { ...this.completa(ya), hallada: "misma" };
    const v = bloquesValidos(c.bloques);
    if ("error" in v) throw new Fallo(400, v);
    const suya = c.leccionId && c.unica ? this.deLeccion(sesion, c.leccionId) : undefined;
    if (suya) return { ...this.completa(suya), hallada: "leccion" };
    const f: Fila = { id: this.id++, cuenta: sesion, titulo: tituloLimpio(c.titulo) || (c.leccionId ? TITULOS[c.leccionId] : ""), bloques: v.bloques, version: 1, clave: c.clave || null, leccion: c.leccionId, borrada: null, cambio: this.n++ };
    this.notas.push(f);
    return this.completa(f);
  }
  guardar(sesion: number, id: number, c: Parameters<Entorno["servidor"]["guardar"]>[1]): NotaCompleta {
    const f = this.notas.find((x) => x.id === id && x.cuenta === sesion);
    if (!f) throw new Fallo(404, {});
    if (f.borrada) throw new Fallo(409, { papelera: true });
    if (f.version !== c.version) throw new Fallo(409, { conflicto: true, nota: this.completa(f) });
    const v = bloquesValidos(c.bloques);
    if ("error" in v) throw new Fallo(400, v);
    Object.assign(f, { titulo: tituloLimpio(c.titulo), bloques: v.bloques, version: f.version + 1, cambio: this.n++ });
    return this.completa(f);
  }
  /** Resaltar: el servidor lo suma al final de la nota de la lección, o la crea. */
  sumar(sesion: number, l: string, bloques: BloqueCuaderno[]): NotaCompleta {
    const f = this.deLeccion(sesion, l);
    if (!f) return this.crear(sesion, { titulo: "", bloques, materiaId: null, leccionId: l, clave: "", unica: false });
    Object.assign(f, { bloques: [...f.bloques, ...bloques], version: f.version + 1, cambio: this.n++ });
    return this.completa(f);
  }
  /** Todo lo que dice una cuenta, nota por nota (sin la papelera). */
  dice = (cuenta: number) => this.notas.filter((x) => x.cuenta === cuenta && !x.borrada).map((x) => `${x.titulo} ${x.bloques.map((b) => b.texto).join(" ")}`);
}

/** «pierde»: llegó y se perdió la respuesta. «cuelga»: no contesta nunca. «tarde»: la página ya no espera, y recién ahí llega. */
type Red = "bien" | "corta" | "pierde" | "falla" | "frena" | "cuelga" | "tarde";
/** Un teléfono: lo que queda guardado en él, su señal y la cuenta que tiene puesta. */
class Equipo {
  guardado = new Map<string, string>();
  sesion = 1;
  internet = true;
  /** Qué le pasa a cada pedido. */
  red: () => Red = () => "bien";
  tarda = () => 80;
  pedidos: string[] = [];
  /** El almacenamiento está lleno: no se puede anotar nada. */
  lleno = false;
  /** Cuántas letras caben en él. */
  espacio = Infinity;
  /** Solo se puede anotar en ese lugar (los demás no caben). */
  soloCabeEn: string | null = null;
  /** La última cuenta que se usó en él: la página la sabe aunque se abra sin señal. */
  ultima: number | null = null;
  /** Para contar una combinación paso a paso. */
  cuenta: (que: string) => void = () => {};
  constructor(readonly reloj: Reloj, readonly servidor: Servidor) {}

  async pedir<T>(que: string, hacer: () => T, con?: { version?: number; clave?: string; bloques: BloqueCuaderno[] }): Promise<T> {
    const red = this.internet ? this.red() : "corta";
    this.pedidos.push(red === "bien" ? que : `${que} ${red}`);
    this.cuenta(`    pide ${this.pedidos.at(-1)}${con ? ` ${con.clave?.slice(0, 5) ?? `sobre v${con.version}`}: ${con.bloques.map((b) => b.texto.trim()).join(" ¶ ")}` : ""}`);
    await this.reloj.espera(red === "cuelga" || red === "tarde" ? 30_000 : this.tarda());
    if (red === "tarde")
      this.reloj.luego(this.tarda() * 4, () => {
        try {
          hacer();
        } catch {
          // (el servidor no lo aceptó; ya nadie lo oye)
        }
      });
    if (red === "corta" || red === "cuelga" || red === "tarde") throw new Fallo(undefined, null);
    if (red === "falla") throw new Fallo(503, {});
    if (red === "frena") throw new Fallo(429, {});
    let r: T;
    try {
      r = hacer();
    } catch (e) {
      if (red === "pierde") throw new Fallo(undefined, null);
      await this.reloj.espera(this.tarda());
      throw e;
    }
    await this.reloj.espera(this.tarda());
    if (red === "pierde") throw new Fallo(undefined, null);
    return structuredClone(r);
  }
}

/** Una página abierta en un teléfono: su escritorio, el editor abierto y lo que ya cargó de cada lección. */
class Pagina {
  viva = true;
  mesa: Escritorio;
  editor: { n: NotaEnCurso; soltar: () => void } | null = null;
  lecciones = new Map<string, NotaCompleta | null>();
  notas = new Map<number, NotaCompleta>();
  /** Las que supo que eliminaron en otro equipo. */
  eliminadas: number[] = [];
  private borradores = new Map<string, NotaCompleta>();
  cuenta: number;
  /** Un pedido de esta página: dice de qué cuenta es, y el servidor no lo atiende si en ese teléfono entró otra. */
  private pide: <T>(que: string, hacer: (sesion: number) => T, con?: { version?: number; clave?: string; bloques: BloqueCuaderno[] }) => Promise<T>;
  /** `sinSaber`: cuánto tarda en saber de quién es la cuenta (mientras se puede ir escribiendo). */
  constructor(readonly equipo: Equipo, sinSaber = 0) {
    const { reloj, servidor, guardado } = equipo;
    this.cuenta = equipo.sesion;
    const sabe = reloj.hora + sinSaber;
    // lo que contesta después de cerrarse la página ya no lo oye nadie
    const oye = <T,>(p: Promise<T>) => new Promise<T>((bien, mal) => p.then((r) => this.viva && bien(r), (e) => this.viva && mal(e)));
    const cuenta = () => (reloj.hora >= sabe ? (equipo.ultima = this.cuenta) : equipo.ultima);
    this.pide = (que, hacer, con) => {
      const mia = cuenta();
      const { sesion } = equipo;
      return oye(equipo.pedir(que, () => {
        if (mia != null && mia !== sesion) throw new Fallo(409, { otraCuenta: true });
        return hacer(sesion);
      }, con));
    };
    this.mesa = new Escritorio({
      equipo: {
        leer: (en) => guardado.get(en) ?? null, borrar: (en) => void guardado.delete(en), lugares: () => [...guardado.keys()],
        anotar: (en, v) => {
          const lasDemas = [...guardado].reduce((s, [k, x]) => (k === en ? s : s + x.length), 0);
          const cabe = !equipo.lleno && lasDemas + v.length <= equipo.espacio && (equipo.soloCabeEn ?? en) === en;
          if (cabe) guardado.set(en, v);
          return cabe;
        },
      },
      servidor: {
        crear: (c) => this.pide("crear", (sesion) => servidor.crear(sesion, structuredClone(c)), c),
        guardar: (id, c) => this.pide(`guardar ${id}`, (sesion) => servidor.guardar(sesion, id, structuredClone(c)), c),
      },
      cuenta,
      conInternet: () => equipo.internet,
      luego: (ms, f) => reloj.luego(ms, () => this.viva && f()),
      ahora: () => reloj.hora,
      alGuardar: (r) => {
        this.notas.set(r.id, r);
        const l = r.leccionId;
        if (l && this.lecciones.has(l) && (!this.lecciones.get(l) || this.lecciones.get(l)!.id === r.id)) this.lecciones.set(l, r);
      },
      alEliminar: ({ id, leccionId: l }) => {
        this.eliminadas.push(id);
        this.notas.delete(id);
        if (l && this.lecciones.get(l)?.id === id) this.lecciones.set(l, null);
      },
    });
    reloj.luego(sinSaber + 3000, () => this.viva && [this.cuenta, 0].some((c) => [...guardado.keys()].some((k) => k.startsWith(`${SIN_ENVIAR}${c}:`))) && this.mesa.mandarTodo());
  }
  private poner(nota: NotaCompleta, alGuardar: (r: NotaCompleta) => void) {
    this.cerrar();
    const n = this.mesa.abrir(nota);
    this.editor = { n, soltar: n.usar(alGuardar) };
    return n;
  }
  /** La página pide el cuaderno de una lección. */
  async trae(l: string) {
    const { servidor } = this.equipo;
    const f = await this.pide("ver lección", (sesion) => (servidor.deLeccion(sesion, l) ? servidor.completa(servidor.deLeccion(sesion, l)!) : null)).catch(() => undefined);
    if (f !== undefined) this.lecciones.set(l, f);
    return f !== undefined;
  }
  /** Abre la nota de una lección (la página ya trajo su cuaderno). */
  async leccion(l: string) {
    if (!this.lecciones.has(l) && !(await this.trae(l))) return null;
    if (this.lecciones.get(l)) this.borradores.delete(l);
    if (!this.borradores.has(l)) this.borradores.set(l, notaNueva({ leccionId: l, titulo: TITULOS[l], leccionTitulo: TITULOS[l] }));
    return this.poner(this.lecciones.get(l) ?? this.borradores.get(l)!, (r) => this.lecciones.set(l, r));
  }
  /** «Al cuaderno» (en-leccion.tsx). */
  async alCuaderno(l: string, palabra: string) {
    const n = this.mesa.sumarALeccion(notaNueva({ leccionId: l, titulo: TITULOS[l], leccionTitulo: TITULOS[l] }), [bloque("cita", palabra)]);
    const llego = await n.alDia();
    if (llego && this.lecciones.has(l)) this.lecciones.set(l, n.donde.nota);
    return llego;
  }
  /** Resaltar (en-leccion.tsx): lo suma el servidor. */
  async resalta(l: string, palabra: string, alLlegar = () => {}) {
    try {
      const r = await this.pide("resaltar", (sesion) => {
        alLlegar();
        return this.equipo.servidor.sumar(sesion, l, [bloque("resaltado", palabra)]);
      });
      const ultima = this.mesa.guardada(r);
      if (this.lecciones.has(l)) this.lecciones.set(l, ultima);
    } catch {
      await this.trae(l); // (pudo quedar, y perderse la respuesta)
    }
  }
  nueva = () => this.poner(notaNueva(), () => {});
  async nota(id: number) {
    const f = this.equipo.servidor.notas.find((x) => x.id === id && !x.borrada);
    return f ? this.poner(this.notas.get(id) ?? this.equipo.servidor.completa(f), () => {}) : null;
  }
  escribe(palabra: string, comoNuevo = false) {
    this.editor?.n.cambiar((n) => {
      const bs = n.bloques;
      const u = bs[bs.length - 1];
      return { ...n, bloques: comoNuevo || !u ? [...bs, bloque("texto", palabra)] : [...bs.slice(0, -1), { ...u, texto: `${u.texto} ${palabra}` }] };
    });
  }
  borraPalabra(palabra: string) {
    this.editor?.n.cambiar((n) => ({ ...n, bloques: n.bloques.map((b) => (b.texto.includes(palabra) ? { ...b, texto: b.texto.replace(palabra, "") } : b)) }));
  }
  cerrar() {
    this.editor?.soltar();
    this.editor = null;
  }
  /** Sale una persona y entra otra sin cerrar la página. */
  entra(cuenta: number) {
    this.cuenta = this.equipo.sesion = cuenta;
  }
  /** Se cierra de golpe: nada de lo que estaba haciendo sigue. */
  muere() {
    this.viva = false;
    this.editor = null;
  }
}

function mundo() {
  const reloj = new Reloj();
  const servidor = new Servidor();
  const tel = new Equipo(reloj, servidor);
  return { reloj, servidor, tel, pag: new Pagina(tel) };
}
const veces = (s: string, p: string) => s.split(p).length - 1;

// ---------------------------------------------------------------- uno por uno

test("con señal: una nota nueva se crea con lo primero que se escribe y después se guarda sobre ella", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  const n = pag.nueva();
  await reloj.pasan(5000);
  assert.equal(tel.pedidos.length, 0, "sin nada escrito no se crea ninguna nota vacía");
  pag.escribe("uno");
  await reloj.pasan(2000);
  assert.equal(n.estado, "guardado");
  pag.escribe("dos");
  await reloj.pasan(2000);
  assert.deepEqual(tel.pedidos, ["crear", "guardar 1"]);
  assert.deepEqual(servidor.dice(1), ["  uno dos"]);
  assert.equal(tel.guardado.size, 0, "en el teléfono no queda nada");
});

test("sin señal: queda en el teléfono, y al volver la señal se manda aunque la página se haya cerrado", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  pag.lecciones.set("l1", null); // (la página ya había traído la lección, sin nota)
  tel.internet = false;
  const n = (await pag.leccion("l1"))!;
  pag.escribe("sin-senal");
  await reloj.pasan(3000);
  assert.equal(n.estado, "sin-conexion");
  assert.equal(tel.guardado.size, 1);
  pag.muere();
  tel.internet = true;
  new Pagina(tel); // (otra página cualquiera de la web)
  await reloj.pasan(12_000);
  assert.equal(servidor.notas.length, 1);
  assert.match(servidor.dice(1)[0], /La gracia.*sin-senal/);
  assert.equal(tel.guardado.size, 0);
});

test("se guardó y se perdió la respuesta: al mandarla otra vez no se crea otra ni sale una copia", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  tel.red = () => "pierde";
  const n = pag.nueva();
  pag.escribe("uno");
  await reloj.pasan(2500);
  pag.escribe("dos");
  await reloj.pasan(2500);
  tel.red = () => "bien";
  pag.escribe("tres");
  await reloj.pasan(8000);
  assert.deepEqual(servidor.dice(1), ["  uno dos tres"]);
  tel.red = () => "pierde"; // y ahora con la nota ya creada
  pag.escribe("cuatro");
  await reloj.pasan(2500);
  tel.red = () => "bien";
  pag.escribe("cinco");
  await reloj.pasan(8000);
  assert.deepEqual(servidor.dice(1), ["  uno dos tres cuatro cinco"]);
  assert.equal(n.estado, "guardado");
});

test("de verdad la cambió otro equipo: no se pisa, lo de aquí queda como una copia y se sigue en ella", async () => {
  const { reloj, servidor, pag } = mundo();
  const n = pag.nueva();
  pag.escribe("mio");
  await reloj.pasan(2000);
  servidor.guardar(1, 1, { titulo: "Otro", bloques: [bloque("texto", "del otro")], version: 1 });
  pag.escribe("tambien-mio");
  await reloj.pasan(3000);
  assert.equal(n.estado, "conflicto");
  assert.equal(n.foto().paso, "copia");
  assert.equal(n.cedeA(servidor.completa(servidor.notas[0])), false, "si la página trae la del otro, se sigue en la copia");
  pag.escribe("y-esto");
  await reloj.pasan(3000);
  assert.equal(n.estado, "guardado");
  assert.equal(n.foto().paso, null, "al seguir escribiendo ya no se dice");
  assert.deepEqual(servidor.dice(1), ["Otro del otro", `Nota ${COPIA}  mio tambien-mio y-esto`], "una sola copia, aunque se siga escribiendo");
});

test("la nota llegó más nueva mientras se escribía: no se da por vista (el servidor avisa y nada se pisa)", async () => {
  const { reloj, servidor, pag } = mundo();
  const n = pag.nueva();
  pag.escribe("mio");
  await reloj.pasan(2000);
  servidor.guardar(1, 1, { titulo: "", bloques: [bloque("texto", "del otro")], version: 1 });
  pag.escribe("mas");
  n.llega(servidor.completa(servidor.notas[0])); // (la página la volvió a pedir)
  await reloj.pasan(4000);
  const todo = servidor.dice(1).join(" | ");
  assert.match(todo, /del otro/);
  assert.match(todo, /mio mas/);
  // y si no se estaba escribiendo nada, se ve lo nuevo
  const otra = pag.nueva();
  pag.escribe("x");
  await reloj.pasan(2000);
  servidor.guardar(1, otra.nota.id, { titulo: "", bloques: [bloque("texto", "lo nuevo")], version: 1 });
  otra.llega(servidor.completa(servidor.notas.find((x) => x.id === otra.nota.id)!));
  assert.equal(otra.nota.bloques[0].texto, "lo nuevo");
});

test("una lección que ya tenía su nota: lo escrito sin señal se suma a esa, en los dos sentidos", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  pag.lecciones.set("l1", null);
  tel.internet = false;
  const n = (await pag.leccion("l1"))!;
  n.cambiar((x) => ({ ...x, titulo: "Mi título" }));
  pag.escribe("del-telefono");
  await reloj.pasan(2000);
  servidor.crear(1, { titulo: "De la compu", bloques: [bloque("texto", "de-la-compu"), bloque("texto")], materiaId: null, leccionId: "l1", clave: "delacompu1", unica: true });
  tel.internet = true;
  pag.mesa.mandarTodo();
  await reloj.pasan(4000);
  assert.equal(servidor.notas.length, 1);
  assert.equal(servidor.dice(1)[0].replace(/\s+/g, " "), "De la compu de-la-compu Mi título del-telefono");
  assert.equal(n.nota.titulo, "De la compu", "el editor abierto ya la muestra entera");
  assert.equal(n.nota.bloques.filter((b) => b.texto === "de-la-compu").length, 1);

  // al revés: la página se cerró sin señal y, al abrir la lección, ya hay una nota
  tel.internet = false;
  const pag2 = new Pagina(tel);
  pag2.lecciones.set("l2", null);
  await pag2.leccion("l2");
  pag2.escribe("otra-vez");
  await reloj.pasan(2000);
  pag2.muere();
  servidor.crear(1, { titulo: "", bloques: [bloque("texto", "ya-estaba")], materiaId: null, leccionId: "l2", clave: "delacompu2", unica: true });
  tel.internet = true;
  const pag3 = new Pagina(tel);
  const abierta = pag3.leccion("l2");
  await reloj.pasan(1000);
  assert.deepEqual((await abierta)!.nota.bloques.map((b) => b.texto.trim()), ["ya-estaba", "otra-vez"], "se ven las dos partes al abrirla");
  await reloj.pasan(9000);
  assert.equal(servidor.notas.filter((x) => x.leccion === "l2").length, 1);
  assert.equal(tel.guardado.size, 0);
});

test("dos personas en el mismo teléfono: lo de una no lo ve ni lo manda la otra", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  tel.internet = false;
  pag.nueva();
  pag.escribe("de-ana");
  await reloj.pasan(2000);
  pag.muere();
  tel.internet = true;
  tel.sesion = 2;
  const deRut = new Pagina(tel);
  deRut.mesa.mandarTodo();
  await reloj.pasan(20_000);
  assert.equal(deRut.mesa.sinEnviar().length, 0);
  assert.equal(servidor.notas.length, 0);
  // la página de una con la sesión de la otra (cambió en otra pestaña): el servidor no la recibe
  deRut.nueva();
  deRut.escribe("de-rut");
  tel.sesion = 1;
  await reloj.pasan(4000);
  assert.equal(servidor.notas.length, 0);
  deRut.muere();
  new Pagina(tel);
  await reloj.pasan(12_000);
  assert.deepEqual(servidor.notas.map((x) => [x.cuenta, x.bloques[0].texto.trim()]), [[1, "de-ana"]], "al volver la suya, llega");
});

test("en la misma página sale una persona y entra otra: lo de la primera espera, y llega cuando vuelve", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  const n = pag.nueva();
  pag.escribe("de-ana");
  pag.entra(2);
  await reloj.pasan(3000);
  assert.equal(n.estado, "error");
  assert.deepEqual(tel.pedidos, [], "ni siquiera se manda");
  assert.equal(pag.mesa.sinEnviar().length, 0, "la otra no lo ve");
  pag.entra(1);
  pag.mesa.mandarTodo();
  await reloj.pasan(3000);
  assert.deepEqual(servidor.notas.map((x) => [x.cuenta, x.bloques[0].texto.trim()]), [[1, "de-ana"]]);
});

test("lo que se escribe y se borra enseguida no deja ninguna nota vacía", async () => {
  const { reloj, tel, pag } = mundo();
  pag.nueva();
  pag.escribe("nada");
  pag.borraPalabra("nada");
  await reloj.pasan(3000);
  pag.lecciones.set("l1", null);
  await pag.leccion("l1");
  pag.escribe("nada");
  pag.borraPalabra("nada");
  pag.cerrar();
  await reloj.pasan(20_000);
  assert.deepEqual(tel.pedidos, []);
  assert.equal(tel.guardado.size, 0);
});

test("lo que se escribe antes de saber de quién es la cuenta también se guarda, y queda a nombre de la que entra", async () => {
  const { reloj, servidor, tel, pag: laDeSiempre } = mundo();
  laDeSiempre.muere(); // (esa ya sabe la cuenta)
  const lugares = () => [...tel.guardado.keys()].map((k) => k.replace(/:[^:]*$/, ""));
  tel.internet = false;
  const pag = new Pagina(tel, 2000);
  pag.nueva();
  pag.escribe("al-abrir");
  assert.deepEqual(lugares(), [`${SIN_ENVIAR}0`]);
  await reloj.pasan(2500);
  pag.escribe("despues");
  assert.deepEqual(lugares(), [`${SIN_ENVIAR}1`], "ya se sabe: pasa a ser suya");
  pag.muere();
  tel.ultima = null; // (cerró la sesión)
  // y si la página se cerró antes de saberlo, es de la primera cuenta que entra
  const otra = new Pagina(tel, 60_000);
  otra.nueva();
  otra.escribe("sin-haber-entrado");
  await reloj.pasan(1000);
  otra.muere();
  assert.deepEqual(lugares().sort(), [`${SIN_ENVIAR}0`, `${SIN_ENVIAR}1`]);
  new Pagina(tel);
  await reloj.pasan(4000);
  assert.deepEqual(lugares(), [`${SIN_ENVIAR}1`, `${SIN_ENVIAR}1`]);
  tel.internet = true;
  await reloj.pasan(70_000);
  assert.deepEqual(servidor.dice(1).map((x) => x.trim()).sort(), ["al-abrir despues", "sin-haber-entrado"]);
  assert.equal(tel.guardado.size, 0);
});

test("lo que dejó la versión anterior de la web (sin la cuenta) se recupera al abrir esa nota", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  const f = servidor.crear(1, { titulo: "T", bloques: [bloque("texto", "antes")], materiaId: null, leccionId: null, clave: "", unica: false });
  const pendiente = (texto: string, version: number) => tel.guardado.set("cuaderno:pendiente:1", JSON.stringify({ titulo: "T", bloques: [bloque("texto", texto)], version, cuando: 5 }));
  pendiente("antes y despues", 1);
  await pag.nota(f.id);
  await reloj.pasan(3000);
  assert.deepEqual(servidor.dice(1), ["T antes y despues"]);
  pag.cerrar();
  pendiente("de hace mucho", 1); // sobre una versión que ya no es: antes se descartaba sin decir nada
  const n = (await pag.nota(f.id))!;
  assert.equal(n.estado, "conflicto");
  await reloj.pasan(6000);
  assert.deepEqual(servidor.dice(1), ["T antes y despues", `T ${COPIA} de hace mucho`]);
  assert.equal(tel.guardado.size, 0);
});

test("la lista de lo que está solo en el teléfono: aparece al fallar, no antes, y se va al llegar", async () => {
  const { reloj, tel, pag } = mundo();
  let avisos = 0;
  pag.mesa.suscribir(() => avisos++);
  pag.nueva();
  pag.escribe("a");
  assert.equal(pag.mesa.sinEnviar().length, 0);
  tel.internet = false;
  await reloj.pasan(1500);
  assert.equal(pag.mesa.sinEnviar().length, 1);
  assert.equal(pag.mesa.sinEnviar(), pag.mesa.sinEnviar(), "la misma lista mientras no cambie nada");
  tel.internet = true;
  pag.mesa.mandarTodo();
  await reloj.pasan(1500);
  assert.equal(pag.mesa.sinEnviar().length, 0);
  assert.ok(avisos >= 2);
});

test("una nota que se elimina con algo sin guardar no vuelve; y si la eliminó otro equipo, lo escrito aquí no se pierde", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  const primera = pag.nueva();
  pag.escribe("uno");
  await reloj.pasan(2000);
  pag.escribe("dos");
  servidor.notas[0].borrada = "hoy";
  pag.mesa.olvidar(primera);
  pag.cerrar();
  await reloj.pasan(20_000);
  assert.deepEqual(servidor.dice(1), []);
  assert.equal(tel.guardado.size, 0);
  pag.nueva();
  pag.escribe("tres");
  await reloj.pasan(2000);
  servidor.notas[1].borrada = "hoy";
  pag.escribe("cuatro");
  await reloj.pasan(4000);
  assert.deepEqual(servidor.dice(1).map((x) => x.trim()), ["tres cuatro"]);
  // se había guardado y se perdió la respuesta: aquí todavía no tiene número, pero en la lista ya está y se elimina desde ahí
  tel.red = () => "pierde";
  const n = pag.nueva();
  pag.escribe("cinco");
  await reloj.pasan(1200);
  const enLaLista = servidor.completa(servidor.notas.at(-1)!);
  assert.equal(n.nota.id, 0);
  assert.equal(pag.mesa.abierta(enLaLista), n);
  tel.red = () => "bien";
  servidor.notas.at(-1)!.borrada = "hoy";
  pag.mesa.olvidar(n);
  pag.cerrar();
  await reloj.pasan(90_000);
  assert.deepEqual(servidor.dice(1).map((x) => x.trim()), ["tres cuatro"], "no vuelve");
});

test("cuánto se insiste: seguido al principio y después cada minuto; lo que el servidor no acepta no se repite", async () => {
  const { reloj, tel, pag } = mundo();
  tel.red = () => "falla";
  const n = pag.nueva();
  pag.escribe("a");
  await reloj.pasan(1500);
  assert.equal(n.estado, "error");
  await reloj.pasan(10 * 60_000);
  assert.ok(tel.pedidos.length >= 11 && tel.pedidos.length <= 14, `en 10 minutos, ${tel.pedidos.length} pedidos`);
  tel.red = () => "frena"; // «espera un momento»: enseguida, sin alarmar
  const { tel: t2, pag: p2, reloj: r2 } = mundo();
  let una = true;
  t2.red = () => (una ? ((una = false), "frena") : "bien");
  const m = p2.nueva();
  p2.escribe("b");
  await r2.pasan(1200);
  assert.equal(m.estado, "pendiente");
  await r2.pasan(2000);
  assert.equal(m.estado, "guardado");
  const { tel: t3, pag: p3, reloj: r3 } = mundo();
  const g = p3.nueva();
  g.cambiar((x) => ({ ...x, bloques: [bloque("texto", "x".repeat(7000))] }));
  await r3.pasan(120_000);
  assert.equal(t3.pedidos.length, 2, "una vez, y otra cuando la página mira si quedó algo de antes");
  assert.equal(g.estado, "error");
  assert.equal(g.foto().porque, "400", "y se dice por qué");
  assert.equal(t3.guardado.size, 1, "sigue en el teléfono");
});

test("lo que el servidor no acepta: se dice por qué mientras no lo acepte, también en la lista, y al arreglarlo se guarda", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  const n = pag.nueva();
  const largo = (cuantas: number) => n.cambiar((x) => ({ ...x, bloques: [{ ...x.bloques[0], texto: "x".repeat(cuantas) }] }));
  const dijo: string[] = [];
  n.suscribir(() => dijo.push(`${n.foto().estado} ${n.foto().porque ?? ""}`));
  largo(7000);
  await reloj.pasan(2000);
  assert.deepEqual(pag.mesa.sinEnviar().map((x) => x.porque), ["400"]);
  dijo.length = 0;
  // se sigue escribiendo, y todavía es muy larga: el aviso no se quita y se pone en cada tecla
  largo(6900);
  largo(6800);
  await reloj.pasan(2000);
  assert.deepEqual([...new Set(dijo)], ["error 400"]);
  // vuelve a intentarlo sin señal: eso es otra cosa, y se guarda sola
  tel.internet = false;
  largo(6700);
  await reloj.pasan(2000);
  assert.equal(n.estado, "sin-conexion");
  assert.deepEqual(pag.mesa.sinEnviar().map((x) => x.porque), [null]);
  tel.internet = true;
  pag.mesa.mandarTodo();
  await reloj.pasan(2000);
  assert.deepEqual(pag.mesa.sinEnviar().map((x) => x.porque), ["400"]);
  largo(50);
  await reloj.pasan(2000);
  assert.equal(n.estado, "guardado");
  assert.equal(n.foto().porque, null);
  assert.equal(pag.mesa.sinEnviar().length, 0);
  assert.equal(servidor.notas.length, 1);
});

test("con el almacenamiento lleno se sabe que no quedó en el teléfono, y se manda igual", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  tel.internet = false;
  tel.lleno = true;
  const n = pag.nueva();
  pag.escribe("a");
  await reloj.pasan(1500);
  assert.equal(n.foto().estado, "sin-conexion");
  assert.equal(n.foto().anotada, false);
  tel.lleno = false; // (se hizo lugar)
  pag.escribe("b");
  assert.equal(n.foto().anotada, true);
  tel.lleno = true;
  pag.escribe("c");
  assert.equal(n.foto().anotada, false);
  tel.internet = true;
  pag.mesa.mandarTodo();
  await reloj.pasan(3000);
  assert.equal(n.foto().estado, "guardado");
  assert.match(servidor.dice(1)[0], /a b c/);
});

test("al abrir otra vez la página, lo que quedó en el teléfono sigue con sus etiquetas y fijada", async () => {
  const { reloj, tel, pag } = mundo();
  pag.nueva();
  pag.escribe("a");
  await reloj.pasan(2000);
  const suya = { ...(await pag.nota(1))!.nota, etiquetas: ["fe"], fijada: true, color: "azul" };
  pag.cerrar();
  pag.notas.set(1, suya);
  await pag.nota(1);
  tel.internet = false;
  pag.escribe("b");
  await reloj.pasan(2000);
  pag.muere();
  const otra = new Pagina(tel);
  otra.mesa.mandarTodo();
  const [n] = otra.mesa.sinEnviar();
  assert.deepEqual([n.id, n.etiquetas, n.fijada, n.color], [1, ["fe"], true, "azul"]);
});

test("si no cabe en la nota de su lección, queda como otra nota de la lección: ni se corta ni se pierde", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  pag.lecciones.set("l1", null);
  tel.internet = false;
  const n = (await pag.leccion("l1"))!;
  for (let i = 0; i < 5; i++) pag.escribe(`mio${i}`, true);
  await reloj.pasan(2000);
  servidor.crear(1, { titulo: "", bloques: Array.from({ length: 598 }, (_, i) => bloque("texto", `r${i}`)), materiaId: null, leccionId: "l1", clave: "delacompu1", unica: true });
  tel.internet = true;
  pag.mesa.mandarTodo();
  await reloj.pasan(6000);
  assert.deepEqual(servidor.notas.map((x) => [x.leccion, x.bloques.filter((b) => b.texto.trim()).length]), [["l1", 598], ["l1", 5]]);
  assert.equal(n.estado, "guardado");
  assert.equal(tel.guardado.size, 0);
});

test("muchísimas respuestas perdidas seguidas: se sigue sabiendo que lo del servidor salió de aquí", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  pag.nueva();
  pag.escribe("w0");
  await reloj.pasan(2000);
  tel.red = () => "pierde"; // el primero llega y los demás chocan con él, sin que aquí se sepa nada
  for (let i = 1; i <= 90; i++) {
    pag.escribe(`w${i}`);
    await reloj.pasan(1500);
  }
  tel.red = () => "bien";
  pag.escribe("fin");
  await reloj.pasan(5000);
  assert.equal(servidor.notas.length, 1, "ninguna copia");
  assert.match(servidor.dice(1)[0], /w1 .*w90 fin$/);
});

test("dos pestañas: escribir en lo que otra dejó anotado no le pisa a la otra lo que sigue escribiendo", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  pag.lecciones.set("l1", null);
  tel.internet = false;
  await pag.leccion("l1");
  pag.escribe("de-la-una");
  await reloj.pasan(500);
  const dos = new Pagina(tel);
  dos.lecciones.set("l1", null);
  const n = (await dos.leccion("l1"))!;
  assert.match(n.nota.bloques.map((b) => b.texto).join(" "), /de-la-una/, "la otra pestaña sigue con lo que quedó anotado");
  dos.escribe("de-la-dos");
  pag.escribe("sigue-la-una");
  dos.escribe("sigue-la-dos");
  const anotado = [...tel.guardado.values()].join(" ");
  for (const w of ["sigue-la-una", "sigue-la-dos"]) assert.ok(anotado.includes(w), `${w} quedó anotado`);
  pag.muere();
  dos.muere();
  tel.internet = true;
  new Pagina(tel);
  await reloj.pasan(30_000);
  const todo = servidor.dice(1).join(" ");
  for (const w of ["de-la-una", "de-la-dos", "sigue-la-una", "sigue-la-dos"]) assert.ok(todo.includes(w), `${w} llegó`);
  assert.equal(tel.guardado.size, 0);
});

// (en estos, la página ya lleva abierta un rato: pasó el momento en que mira si quedó algo de antes)
test("dos pestañas: lo que una manda por la otra no borra ni pisa lo que la otra sigue escribiendo", async () => {
  // una manda lo que la otra dejó anotado y, mientras viaja, la otra escribe más y se cierra
  const { reloj, servidor, tel, pag } = mundo();
  await reloj.pasan(4000);
  tel.internet = false;
  pag.nueva();
  pag.escribe("uno");
  await reloj.pasan(1000);
  new Pagina(tel); // (a los 3 segundos mira si quedó algo, y a los 4 más lo manda)
  await reloj.pasan(6000);
  tel.internet = true;
  await reloj.pasan(1050);
  assert.deepEqual(tel.pedidos, ["crear corta", "crear corta", "crear"]);
  pag.escribe("mientras-viajaba");
  await reloj.pasan(200);
  pag.muere();
  assert.ok([...tel.guardado.values()].join(" ").includes("mientras-viajaba"), "sigue anotado");
  new Pagina(tel);
  await reloj.pasan(20_000);
  assert.ok(servidor.dice(1).join(" ").includes("mientras-viajaba"));

  // una le suma a la nota de la lección (que la otra tiene abierta) algo que había quedado aparte, y se va la señal
  const m = mundo();
  await m.reloj.pasan(4000);
  m.servidor.crear(1, { titulo: "", bloques: [bloque("texto", "base")], materiaId: null, leccionId: "l1", clave: "delacompu1", unica: true });
  m.pag.lecciones.set("l1", m.servidor.completa(m.servidor.notas[0]));
  await m.pag.leccion("l1");
  m.tel.internet = false;
  const vieja = new Pagina(m.tel);
  vieja.lecciones.set("l1", null);
  await vieja.leccion("l1");
  vieja.escribe("quedo-aparte");
  vieja.muere();
  m.pag.escribe("de-la-una");
  const otra = new Pagina(m.tel);
  await m.reloj.pasan(6500);
  m.tel.internet = true;
  await m.reloj.pasan(600);
  m.tel.internet = false;
  await m.reloj.pasan(200);
  assert.deepEqual(m.tel.pedidos.slice(-2), ["crear", "guardar 1 corta"], "llegó a sumarlo, pero no a guardarlo");
  m.pag.escribe("sigue-la-una");
  const anotado = [...m.tel.guardado.values()].join(" ");
  for (const w of ["quedo-aparte", "sigue-la-una"]) assert.ok(anotado.includes(w), `${w} quedó anotado`);
  m.pag.muere();
  otra.muere();
  m.tel.internet = true;
  new Pagina(m.tel);
  await m.reloj.pasan(40_000);
  const todo = m.servidor.dice(1).join(" ");
  for (const w of ["base", "quedo-aparte", "de-la-una", "sigue-la-una"]) assert.ok(todo.includes(w), `${w} llegó`);
});

test("dos pestañas en la misma lección sin señal: lo que una ya sumó a la nota, la otra no lo suma otra vez", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  const dos = new Pagina(tel);
  await reloj.pasan(4000);
  tel.internet = false;
  for (const p of [pag, dos]) p.lecciones.set("l1", null);
  await pag.leccion("l1");
  pag.escribe("sin-senal");
  await dos.leccion("l1");
  assert.equal(dos.editor!.n.nota.bloques.map((b) => b.texto.trim()).join(), "sin-senal", "las dos la muestran");
  await reloj.pasan(1000);
  servidor.crear(1, { titulo: "", bloques: [bloque("texto", "base")], materiaId: null, leccionId: "l1", clave: "delacompu1", unica: true });
  tel.internet = true;
  pag.mesa.mandarTodo();
  await reloj.pasan(1500);
  dos.escribe("algo-mas", true);
  await reloj.pasan(20_000);
  assert.deepEqual(servidor.dice(1).map((x) => x.replace(/\s+/g, " ")), ["La gracia base sin-senal algo-mas"]);
});

test("al esconderse la página sale ya lo último, sin esperar su momento; y al soltar el editor, también", async () => {
  const { reloj, servidor, pag } = mundo();
  pag.nueva();
  pag.escribe("uno");
  pag.mesa.alEsconderse();
  await reloj.pasan(200);
  assert.deepEqual(servidor.dice(1).map((x) => x.trim()), ["uno"]);
  pag.escribe("dos");
  pag.cerrar();
  await reloj.pasan(200);
  assert.deepEqual(servidor.dice(1).map((x) => x.trim()), ["uno dos"]);
});

test("la página pidió la nota justo antes de que llegara lo último: al abrirla se ve lo último", async () => {
  const { reloj, servidor, pag } = mundo();
  const n = pag.nueva();
  pag.escribe("uno");
  await reloj.pasan(2000);
  const vieja = servidor.completa(servidor.notas[0]);
  pag.escribe("dos");
  await reloj.pasan(2000);
  pag.cerrar();
  pag.notas.set(n.nota.id, vieja);
  assert.equal((await pag.nota(n.nota.id))!.nota.bloques[0].texto.trim(), "uno dos");
});

test("guardar antes de otra cosa (eliminar, resaltar): espera a que llegue lo último, pero no más de 4 segundos", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  const n = pag.nueva();
  pag.escribe("uno");
  let listo: boolean | null = null;
  void n.alDia().then((x) => (listo = x));
  await reloj.pasan(300);
  assert.equal(listo, true);
  assert.equal(servidor.notas.length, 1);
  tel.red = () => "cuelga";
  pag.escribe("dos");
  listo = null;
  void n.alDia().then((x) => (listo = x));
  await reloj.pasan(3900);
  assert.equal(listo, null);
  await reloj.pasan(200);
  assert.equal(listo, false, "no se queda esperando");
  assert.equal(n.nota.bloques[0].texto.trim(), "uno dos");
});

test("«Al cuaderno» queda enseguida en el teléfono y se suma a la nota de la lección, aunque en otro equipo haya cambiado", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  await Promise.all([pag.trae("l1"), reloj.pasan(200)]);
  // la primera crea la nota; con señal se sabe enseguida
  let llego: boolean | undefined;
  const suma = (p: Pagina, palabra: string) => {
    llego = undefined;
    void p.alCuaderno("l1", palabra).then((x) => (llego = x));
  };
  suma(pag, "cita-1");
  await reloj.pasan(300);
  assert.equal(llego, true);
  assert.deepEqual(tel.pedidos, ["ver lección", "crear"]);
  suma(pag, "cita-2");
  await reloj.pasan(500);
  assert.equal(llego, true, "a la nota que ya hay, en menos de medio segundo");
  assert.deepEqual(servidor.dice(1), ["La gracia cita-1 cita-2"]);
  assert.equal(pag.lecciones.get("l1")?.bloques.length, 2, "la página tiene la nota al día");
  // sin señal, y mientras tanto la cambian en la computadora
  const compu = new Pagina(new Equipo(reloj, servidor));
  await Promise.all([compu.leccion("l1"), reloj.pasan(200)]);
  compu.editor!.n.cambiar((n) => ({ ...n, bloques: [{ ...n.bloques[0], texto: "cita-1 cambiada" }, ...n.bloques.slice(1)] }));
  tel.internet = false;
  suma(pag, "cita-3");
  assert.equal(tel.guardado.size, 1, "queda en el teléfono sin esperar al servidor");
  await reloj.pasan(5000);
  assert.equal(llego, false);
  suma(pag, "cita-4");
  assert.equal(tel.guardado.size, 1, "lo siguiente va en la misma");
  pag.muere(); // (guarda el teléfono en el bolsillo)
  tel.internet = true;
  new Pagina(tel);
  await reloj.pasan(12_000);
  assert.deepEqual(servidor.dice(1), ["La gracia cita-1 cambiada cita-2 cita-3 cita-4"], "una sola nota, con todo y sin copias");
  assert.equal(tel.guardado.size, 0);
});

test("«Al cuaderno» con la nota abierta, o con lo escrito en ella sin mandar: va al final de esa", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  await Promise.all([pag.leccion("l1"), reloj.pasan(200)]);
  const n = pag.editor!.n;
  pag.escribe("base");
  await reloj.pasan(2000);
  tel.internet = false;
  pag.escribe("mio");
  const antes = n.foto().deAfuera;
  void pag.alCuaderno("l1", "cita-1");
  assert.deepEqual(n.nota.bloques.map((b) => b.texto.trim()), ["base mio", "cita-1"], "se ve en el editor");
  assert.notEqual(n.foto().deAfuera, antes, "y «Deshacer» no lo quita");
  pag.escribe("", true); // (tocó debajo del texto y no escribió nada)
  pag.cerrar();
  await reloj.pasan(3000);
  void pag.alCuaderno("l1", "cita-2");
  assert.equal(tel.guardado.size, 1);
  tel.internet = true;
  await reloj.pasan(100);
  pag.mesa.mandarTodo();
  await reloj.pasan(3000);
  assert.deepEqual(servidor.notas.map((x) => x.bloques.map((b) => b.texto.trim())), [["base mio", "cita-1", "cita-2"]]);
});

test("«Al cuaderno» cuando la última nota de la lección es una copia que se está escribiendo: se suma a esa, y se espera a que llegue", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  await Promise.all([pag.leccion("l1"), reloj.pasan(200)]);
  pag.escribe("base");
  await reloj.pasan(2000);
  servidor.guardar(1, 1, { titulo: "La gracia", version: 1, bloques: [bloque("texto", "otra cosa")] });
  pag.escribe("mio");
  await reloj.pasan(3000);
  const copia = pag.editor!.n;
  assert.equal(copia.estado, "conflicto");
  let llego: boolean | undefined;
  tel.tarda = () => 500;
  void pag.alCuaderno("l1", "cita").then((x) => (llego = x));
  await reloj.pasan(1200);
  assert.equal(llego, undefined, "todavía no llegó");
  assert.match(copia.nota.bloques.at(-1)!.texto, /cita/, "ya se ve en la que se está escribiendo");
  await reloj.pasan(2000);
  assert.equal(llego, true);
  assert.equal(pag.lecciones.get("l1")?.id, copia.nota.id, "la página queda con la nota en la que está");
  assert.deepEqual(servidor.dice(1).map((x) => x.replace(/\s+/g, " ")), ["La gracia otra cosa", `La gracia ${COPIA} base mio cita`]);
});

test("a la nota se le sumó algo al final (un resaltado, aquí o en otro equipo) mientras faltaba mandar lo escrito: quedan las dos cosas, sin copia", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  await Promise.all([pag.leccion("l1"), reloj.pasan(200)]);
  pag.escribe("base");
  pag.escribe("", true); // (un renglón vacío al final, como los deja el editor)
  await reloj.pasan(2000);
  const compu = new Pagina(new Equipo(reloj, servidor));
  await Promise.all([compu.alCuaderno("l1", "de-la-compu"), reloj.pasan(500)]);
  pag.escribe("mio", true);
  await reloj.pasan(3000);
  assert.equal(pag.editor!.n.estado, "guardado");
  assert.deepEqual(servidor.dice(1).map((x) => x.replace(/\s+/g, " ")), ["La gracia base mio de-la-compu"]);
  // aquí mismo, y se pierde la respuesta
  pag.cerrar();
  tel.red = () => "pierde";
  await Promise.all([pag.resalta("l1", "de-aqui"), reloj.pasan(500)]);
  tel.red = () => "bien";
  await Promise.all([pag.leccion("l1"), reloj.pasan(200)]);
  pag.escribe("algo-mas", true);
  await reloj.pasan(3000);
  assert.deepEqual(servidor.dice(1).map((x) => x.replace(/\s+/g, " ")), ["La gracia base mio de-la-compu algo-mas de-aqui"]);
  assert.equal(servidor.notas.length, 1);
  // lo que quedó en el teléfono sin mandar también sirve para seguir, y no se avisa de ninguna copia
  tel.internet = false;
  pag.escribe("sin-senal", true);
  await reloj.pasan(2000);
  pag.cerrar();
  await Promise.all([compu.resalta("l1", "otro"), reloj.pasan(500)]);
  tel.internet = true;
  await Promise.all([pag.trae("l1").then(() => pag.leccion("l1")), reloj.pasan(200)]);
  assert.notEqual(pag.editor!.n.estado, "conflicto");
  await reloj.pasan(8000);
  assert.equal(servidor.notas.length, 1);
  assert.match(servidor.dice(1)[0], /sin-senal.*otro/);
});

test("en otra pestaña entra otra persona y esta sigue abierta: no ve su nota, y lo escrito espera a que vuelva la suya", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  servidor.crear(2, { titulo: "", bloques: [bloque("texto", "de-rut")], materiaId: null, leccionId: "l1", clave: "deRut", unica: true });
  await Promise.all([pag.leccion("l1"), reloj.pasan(200)]);
  pag.escribe("de-ana");
  await reloj.pasan(2000);
  tel.sesion = 2;
  let trajo: boolean | undefined;
  void pag.trae("l1").then((x) => (trajo = x)); // (al volver a la página se pide otra vez)
  await reloj.pasan(200);
  assert.equal(trajo, false);
  assert.match(pag.lecciones.get("l1")!.bloques[0].texto, /de-ana/);
  pag.escribe("y-algo-mas");
  void pag.alCuaderno("l1", "cita");
  await reloj.pasan(8000);
  assert.equal(pag.editor!.n.estado, "error");
  assert.deepEqual(servidor.dice(2), ["La gracia de-rut"]);
  pag.muere();
  tel.sesion = 1;
  new Pagina(tel);
  await reloj.pasan(12_000);
  assert.deepEqual(servidor.dice(1).map((x) => x.trim().replace(/\s+/g, " ")), ["La gracia de-ana y-algo-mas cita"]);
  assert.deepEqual(servidor.dice(2), ["La gracia de-rut"]);
});

test("una respuesta que tardó no pone de vuelta lo de antes: al abrir la nota se ve lo último", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  await Promise.all([pag.leccion("l1"), reloj.pasan(200)]);
  pag.escribe("base");
  await reloj.pasan(2000);
  // resalta (la respuesta tarda) y, mientras, sigue escribiendo
  tel.tarda = () => 3000;
  void pag.resalta("l1", "resaltado");
  await reloj.pasan(3100);
  tel.tarda = () => 80;
  pag.escribe("mio");
  await reloj.pasan(2000);
  assert.match(servidor.dice(1)[0], /base mio resaltado/);
  pag.cerrar();
  await reloj.pasan(5000);
  await Promise.all([pag.leccion("l1"), reloj.pasan(200)]);
  assert.match(pag.editor!.n.nota.bloques.map((b) => b.texto).join(" "), /base mio resaltado/);
  pag.escribe("y-algo-mas");
  await reloj.pasan(2000);
  assert.equal(servidor.notas.length, 1, "sin copias");
});

test("vuelve la señal, o se escribe algo más, con un envío en camino que no llega: el siguiente sale enseguida", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  pag.nueva();
  tel.red = () => "cuelga";
  pag.escribe("uno");
  await reloj.pasan(10_000); // (salió a los 0,9 s y espera 30)
  tel.red = () => "bien";
  pag.mesa.mandarTodo();
  await reloj.pasan(22_000);
  assert.deepEqual(servidor.dice(1).map((x) => x.trim()), ["uno"]);
  // y lo mismo si el servidor no aceptó lo de antes
  tel.tarda = () => 1500;
  pag.editor!.n.cambiar((n) => ({ ...n, bloques: Array.from({ length: 700 }, () => bloque("texto", "x")) }));
  await reloj.pasan(1000);
  pag.editor!.n.cambiar((n) => ({ ...n, bloques: [bloque("texto", "corta")] }));
  await reloj.pasan(9000);
  assert.deepEqual(servidor.dice(1).map((x) => x.trim()), ["corta"]);
  assert.equal(pag.editor!.n.estado, "guardado");
});

test("lo que se escribe mientras viaja el envío sale enseguida después", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  pag.nueva();
  tel.tarda = () => 1000;
  pag.escribe("uno");
  await reloj.pasan(1500);
  pag.escribe("dos");
  await reloj.pasan(5500);
  assert.deepEqual(servidor.dice(1).map((x) => x.trim()), ["uno dos"]);
  assert.equal(pag.editor!.n.estado, "guardado");
  assert.equal(tel.guardado.size, 0);
});

test("dos pestañas: una suma a la nota lo que la otra pasó con «Al cuaderno», y las dos lo mandan: queda una vez", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  await Promise.all([pag.leccion("l1"), reloj.pasan(200)]);
  pag.escribe("base");
  await reloj.pasan(2000);
  pag.cerrar();
  tel.internet = false;
  void pag.alCuaderno("l1", "cita");
  await reloj.pasan(1000);
  const otra = new Pagina(tel);
  otra.lecciones.set("l1", pag.lecciones.get("l1")!);
  await otra.leccion("l1");
  otra.escribe("de-la-otra", true);
  await reloj.pasan(1000);
  tel.internet = true;
  pag.mesa.alEsconderse(); // (la manda sin mirar lo que anotó la otra)
  await reloj.pasan(600);
  otra.mesa.mandarTodo();
  await reloj.pasan(8000);
  assert.deepEqual(servidor.dice(1).map((x) => x.replace(/\s+/g, " ")), ["La gracia base cita de-la-otra"]);
});

test("casi sin espacio: lo que quedó de antes se sigue anotando donde estaba, y al guardarse no queda nada viejo", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  await Promise.all([pag.leccion("l1"), reloj.pasan(200)]);
  pag.escribe("base");
  await reloj.pasan(2000);
  tel.internet = false;
  pag.escribe("larga".repeat(200));
  await reloj.pasan(2000);
  pag.muere();
  tel.espacio = [...tel.guardado.values()][0].length + 100; // (en dos lugares a la vez no cabe)
  const otra = new Pagina(tel);
  otra.lecciones.set("l1", servidor.completa(servidor.notas[0]));
  const n = (await otra.leccion("l1"))!;
  assert.equal(n.foto().anotada, true);
  otra.escribe("y-esto");
  assert.equal(n.foto().anotada, true);
  assert.match([...tel.guardado.values()].join(""), /y-esto/, "lo último quedó anotado");
  tel.internet = true;
  otra.mesa.mandarTodo();
  await reloj.pasan(8000);
  assert.equal(tel.guardado.size, 0);
  otra.muere();
  new Pagina(tel);
  await reloj.pasan(20_000);
  assert.equal(servidor.notas.length, 1, "sin copias");
  assert.match(servidor.dice(1)[0], /y-esto/);
});

test("casi sin espacio: lo que se escribió antes de saber la cuenta queda a su nombre, y no lo recibe quien entra después", async () => {
  const { reloj, servidor, tel, pag: laDeSiempre } = mundo();
  laDeSiempre.muere(); // (esa ya sabe la cuenta)
  const lugares = () => [...tel.guardado.keys()].map((k) => k.replace(/:[^:]*$/, ""));
  tel.internet = false;
  const deAna = new Pagina(tel, 2000);
  const n = deAna.nueva();
  deAna.escribe("de-ana".repeat(200));
  assert.deepEqual(lugares(), [`${SIN_ENVIAR}0`]);
  tel.espacio = [...tel.guardado.values()][0].length + 100; // (en dos lugares a la vez no cabe)
  await reloj.pasan(2500);
  deAna.escribe("y-esto");
  assert.deepEqual(lugares(), [`${SIN_ENVIAR}1`], "ya se sabe: pasa a ser suya");
  assert.equal(n.foto().anotada, true);
  // y si no cabe ni dejando libre el de antes, sigue anotada donde estaba
  deAna.muere();
  tel.ultima = null;
  tel.guardado.clear();
  tel.espacio = Infinity;
  const otra = new Pagina(tel, 2000);
  const m = otra.nueva();
  otra.escribe("sin-lugar");
  const [[donde, lo]] = [...tel.guardado];
  tel.soloCabeEn = donde;
  await reloj.pasan(5500);
  assert.deepEqual([...tel.guardado], [[donde, lo]]);
  assert.equal(m.foto().anotada, true);
  tel.soloCabeEn = null;
  tel.internet = true;
  await reloj.pasan(20_000);
  assert.deepEqual(servidor.notas.map((x) => [x.cuenta, x.bloques[0].texto.trim()]), [[1, "sin-lugar"]]);
  assert.equal(tel.guardado.size, 0);
});

test("se guardó, se perdió la respuesta y se borra todo: en la cuenta también queda en blanco, aunque se cierre la página", async () => {
  for (const cierra of [false, true]) {
    const { reloj, servidor, tel, pag } = mundo();
    pag.lecciones.set("l1", null);
    const n = (await pag.leccion("l1"))!;
    tel.red = () => "pierde";
    pag.escribe("me-arrepiento");
    await reloj.pasan(2000);
    assert.match(servidor.dice(1)[0], /me-arrepiento/);
    let esta = pag;
    if (cierra) {
      pag.muere();
      esta = new Pagina(tel);
      esta.lecciones.set("l1", null);
      await esta.leccion("l1");
    }
    esta.borraPalabra("me-arrepiento");
    tel.red = () => "bien";
    await reloj.pasan(20_000);
    assert.doesNotMatch(servidor.dice(1).join(" "), /me-arrepiento/);
    assert.equal(servidor.notas.length, 1);
    assert.equal(tel.guardado.size, 0);
    if (!cierra) assert.equal(n.estado, "guardado");
  }
  // y si no había salido nada, no se crea ninguna nota en blanco
  const { reloj, servidor, tel, pag } = mundo();
  tel.internet = false;
  pag.nueva();
  pag.escribe("algo");
  await reloj.pasan(3000);
  pag.borraPalabra("algo");
  tel.internet = true;
  pag.mesa.mandarTodo();
  await reloj.pasan(20_000);
  assert.equal(servidor.notas.length, 0);
});

test("llegó, se perdió la respuesta, y en otro equipo la cambiaron y la eliminaron: lo de aquí sigue como una nota nueva, no como una copia", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  pag.lecciones.set("l1", null);
  const n = (await pag.leccion("l1"))!;
  tel.red = () => "pierde";
  pag.escribe("una");
  await reloj.pasan(1200);
  assert.equal(servidor.notas.length, 1);
  Object.assign(servidor.notas[0], { bloques: [bloque("texto", "otra-cosa")], borrada: "hoy" });
  tel.red = () => "bien";
  pag.escribe("dos");
  await reloj.pasan(8000);
  assert.deepEqual(servidor.dice(1), ["La gracia  una dos"]);
  assert.equal(n.foto().paso, "eliminada");
  assert.equal(tel.guardado.size, 0);
});

test("la cambió otro equipo y aquí quedó algo sin mandar: al abrirla se ve la del otro, y se dice que lo de aquí queda en una copia", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  pag.nueva();
  pag.escribe("mio");
  await reloj.pasan(2000);
  tel.internet = false;
  pag.escribe("sin-senal");
  await reloj.pasan(2000);
  pag.cerrar();
  await reloj.pasan(1000);
  servidor.guardar(1, 1, { titulo: "", bloques: [bloque("texto", "del otro")], version: 1 });
  pag.notas.set(1, servidor.completa(servidor.notas[0])); // (la página la trajo justo antes de que saliera lo de aquí)
  const n = (await pag.nota(1))!;
  assert.deepEqual([n.nota.bloques[0].texto, n.estado, n.foto().paso], ["del otro", "conflicto", "aparte"]);
  tel.internet = true;
  pag.mesa.mandarTodo();
  await reloj.pasan(8000);
  assert.deepEqual(servidor.dice(1), [" del otro", `Nota ${COPIA}  mio sin-senal`]);
  assert.equal(n.nota.id, 1);
  assert.equal(n.cedeA(servidor.completa(servidor.notas[0])), false);
  const otra = servidor.completa(servidor.notas[1]);
  assert.equal(n.cedeA(otra), true, "si ahora le toca otra, se pasa a esa");
  pag.escribe("algo-mas");
  assert.equal(n.cedeA(otra), false, "con algo sin mandar, todavía no");
});

test("la cambió otro equipo y aquí se elimina enseguida la que se ve: lo que se había escrito aquí, que no se veía, no se va con ella", async () => {
  for (const deLaVersionDeAntes of [false, true]) {
    const { reloj, servidor, tel, pag } = mundo();
    pag.nueva();
    pag.escribe("mio");
    await reloj.pasan(2000);
    tel.internet = false;
    pag.escribe("sin-senal");
    await reloj.pasan(2000);
    pag.muere();
    if (deLaVersionDeAntes) {
      const [en, dice] = [...tel.guardado][0];
      const { titulo, bloques, version, cuando } = JSON.parse(dice);
      tel.guardado.delete(en);
      tel.guardado.set("cuaderno:pendiente:1", JSON.stringify({ titulo, bloques, version, cuando }));
    }
    servidor.guardar(1, 1, { titulo: "", bloques: [bloque("texto", "del otro")], version: 1 });
    tel.internet = true;
    const otra = new Pagina(tel);
    const n = (await otra.nota(1))!;
    assert.deepEqual([n.nota.bloques[0].texto, n.foto().paso], ["del otro", "aparte"]);
    await n.alDia();
    servidor.notas[0].borrada = "hoy";
    otra.mesa.olvidar(n);
    otra.cerrar();
    await reloj.pasan(20_000);
    assert.deepEqual(servidor.dice(1).map((x) => x.trim()), ["mio sin-senal"]);
    assert.equal(tel.guardado.size, 0);
  }
});

test("la eliminaron en otro equipo y la página todavía la muestra: al abrirla se sigue en la nueva, y nada queda dos veces", async () => {
  for (const recuperada of [false, true]) {
    const { reloj, servidor, tel, pag } = mundo();
    const vieja = servidor.sumar(1, "l1", [bloque("texto", "lo-de-antes")]);
    pag.lecciones.set("l1", vieja);
    const n = (await pag.leccion("l1"))!;
    pag.escribe("mas");
    servidor.notas[0].borrada = "hoy";
    tel.red = () => (tel.pedidos.length ? "falla" : "bien"); // (se entera de que la eliminaron, y la nueva todavía no llega)
    await reloj.pasan(1500);
    assert.deepEqual([n.nota.id, n.era, n.nota.titulo], [0, 1, "La gracia"]);
    assert.deepEqual(pag.eliminadas, [1], "se quita de lo que la página había cargado");
    if (recuperada) {
      servidor.notas[0].borrada = null;
      pag.mesa.recuperada(1);
    }
    pag.cerrar();
    const otra = pag.mesa.abrir(vieja);
    if (recuperada) assert.equal(otra.nota.id, 1, "recuperada, vuelve a ser ella");
    else assert.equal(otra, n);
    tel.red = () => "bien";
    pag.mesa.mandarTodo();
    await reloj.pasan(20_000);
    const todo = servidor.dice(1).join(" | ");
    assert.match(todo, /lo-de-antes.*mas/);
    if (!recuperada) assert.deepEqual([servidor.dice(1).length, veces(todo, "lo-de-antes")], [1, 1], todo);
    assert.equal(tel.guardado.size, 0);
  }
});

test("«Al cuaderno», queda viajando y se abre la lección, que la página todavía cree sin nota: se sigue en la misma", async () => {
  const { reloj, servidor, tel, pag } = mundo();
  pag.lecciones.set("l1", null);
  servidor.sumar(1, "l1", [bloque("resaltado", "de-otro-equipo")]); // (la página no lo sabe)
  tel.red = () => (tel.pedidos.length ? "cuelga" : "bien");
  void pag.alCuaderno("l1", "cita");
  await reloj.pasan(1000);
  assert.deepEqual(tel.pedidos, ["crear", "guardar 1 cuelga"]);
  const n = (await pag.leccion("l1"))!;
  assert.deepEqual(n.nota.bloques.map((b) => b.texto), ["de-otro-equipo", "cita"], "se ve lo que tenía y lo que se acaba de pasar");
  pag.escribe("y-sigo");
  tel.red = () => "bien";
  await reloj.pasan(60_000);
  assert.deepEqual(servidor.dice(1), ["La gracia de-otro-equipo cita y-sigo"]);
  assert.equal(n.estado, "guardado");
});

test("«Al cuaderno» con dos de la misma lección sin mandar: va a la que está abierta; si no hay, a la que ya tiene el servidor", async () => {
  for (const abierta of [true, false]) {
    const { reloj, servidor, tel, pag } = mundo();
    const base = servidor.sumar(1, "l1", [bloque("texto", "base")]);
    pag.lecciones.set("l1", null); // (la página cree que no hay)
    tel.internet = false;
    await pag.leccion("l1");
    pag.escribe("escrita-aqui");
    if (!abierta) pag.cerrar();
    // (en otra pestaña se siguió la que tiene el servidor, antes)
    tel.guardado.set(`${SIN_ENVIAR}1:otra-pestana`, JSON.stringify({ ...base, bloques: [...base.bloques, bloque("texto", "seguida")], cuando: reloj.hora - 60_000, conocidas: [huella(base)] }));
    void pag.alCuaderno("l1", "lo-que-se-pasa");
    assert.match([...tel.guardado.values()].find((v) => v.includes("lo-que-se-pasa"))!, abierta ? /escrita-aqui/ : /seguida/);
    tel.internet = true;
    pag.mesa.mandarTodo();
    await reloj.pasan(30_000);
    assert.equal(servidor.notas.length, 1);
    for (const w of ["base", "seguida", "escrita-aqui", "lo-que-se-pasa"]) assert.equal(veces(servidor.dice(1)[0], w), 1, w);
    assert.equal(tel.guardado.size, 0);
  }
});

test("la huella no depende del orden de las claves ni de los espacios del título", () => {
  const b = bloque("tarea", "x", { hecho: true, nivel: 1, fuente: { tipo: "leccion", id: "l1", titulo: "L" } });
  assert.equal(huella({ titulo: " a  b ", bloques: [b] }), huella({ titulo: "a b", bloques: comoJsonb([b]) }));
  assert.notEqual(huella({ titulo: "a", bloques: [b] }), huella({ titulo: "a", bloques: [{ ...b, hecho: false }] }));
  const largo = `${"a".repeat(159)} b`; // (cortado justo en un espacio)
  assert.equal(huella({ titulo: largo, bloques: [b] }), huella({ titulo: tituloLimpio(largo), bloques: [b] }));
});

// ---------------------------------------------------------------- miles de combinaciones al azar

type Mundo = "uno" | "dos-equipos" | "dos-cuentas" | "cuentas-a-la-vez" | "dos-pestanas";
/** Un rato de estudio al azar. Al final vuelve la señal en todos lados y se revisa qué quedó. */
async function unRato(semilla: number, clase: Mundo) {
  const a = azarDe(semilla);
  const reloj = new Reloj();
  const servidor = new Servidor();
  const historia: string[] = [];
  const cuenta = (s: string) => historia.push(`${((reloj.hora - 1_800_000_000_000) / 1000).toFixed(1)} ${s}`);
  const equipos = Array.from({ length: clase === "dos-equipos" ? 2 : 1 }, () => new Equipo(reloj, servidor));
  const mala = a.uno([0, 0.15, 0.4, 0.7]);
  for (const e of equipos) {
    e.red = () => (a.si(mala) ? a.uno<Red>(["corta", "pierde", "pierde", "falla", "frena", "cuelga", "tarde"]) : "bien");
    e.tarda = () => a.uno([15, 60, 200, 900, 2500]);
    e.cuenta = cuenta;
  }
  // (la primera vez en un teléfono puede tardar en saberse la cuenta; si entran dos personas, lo escrito antes sería de la primera)
  const dosPersonas = clase === "dos-cuentas" || clase === "cuentas-a-la-vez";
  const abre = (e: Equipo) => new Pagina(e, dosPersonas ? 0 : a.uno([0, 0, 0, 300, 3000, 20_000]));
  const paginas = equipos.map(abre);
  if (clase === "dos-pestanas") paginas.push(abre(equipos[0]));
  const nombre = (p: Pagina) => (p.editor ? p.editor.n.nota.id || `nueva ${p.editor.n.nota.clave!.slice(0, 5)}` : "no se abrió");
  let n = 0;
  const puestas = new Map<string, { cuenta: number; quitada: boolean }>();
  let nuevas = 0;
  const lecciones = new Set<string>();
  const papelera = new Set<string>();
  for (let paso = 0, pasos = a.entre(8, 45); paso < pasos; paso++) {
    const i = a.entre(0, paginas.length - 1);
    const p = paginas[i];
    const e = p.equipo;
    const accion = a.uno(["escribe", "escribe", "escribe", "escribe", "escribe", "leccion", "leccion", "nueva", "nota", "cierra", "recarga", "senal", "senal", "borra", "titulo", "elimina", "al-cuaderno", "al-cuaderno", "resalta", ...(dosPersonas ? ["cuenta", "cuenta"] : [])]);
    if (accion === "escribe" && p.editor) {
      const w = `w${semilla}x${n++}z`;
      p.escribe(w, a.si(0.35));
      puestas.set(w, { cuenta: p.cuenta, quitada: false });
      cuenta(`p${i} escribe ${w}`);
    } else if (accion === "titulo" && p.editor && a.si(0.3)) {
      const w = `w${semilla}x${n++}z`;
      p.editor.n.cambiar((x) => ({ ...x, titulo: `${x.titulo} ${w}`.trim() }));
      puestas.set(w, { cuenta: p.cuenta, quitada: false });
      cuenta(`p${i} título ${w}`);
    } else if (accion === "borra" && p.editor) {
      const ya = [...puestas].filter(([w, x]) => !x.quitada && p.editor!.n.nota.bloques.some((b) => b.texto.includes(w)));
      if (ya.length) {
        const [w, x] = a.uno(ya);
        p.borraPalabra(w);
        x.quitada = true;
        cuenta(`p${i} borra ${w}`);
      }
    } else if (accion === "leccion") {
      const l = a.uno(["l1", "l2"]);
      const abre = p.leccion(l);
      await reloj.pasan(6000);
      if (p.viva && (await Promise.race([abre, null]))) lecciones.add(l);
      cuenta(`p${i} lección ${l}: ${nombre(p)}`);
    } else if (accion === "al-cuaderno") {
      const w = `w${semilla}x${n++}z`, l = a.uno(["l1", "l2"]);
      void p.alCuaderno(l, w);
      puestas.set(w, { cuenta: p.cuenta, quitada: false });
      cuenta(`p${i} al cuaderno ${l} ${w}`);
    } else if (accion === "resalta") {
      const w = `w${semilla}x${n++}z`, l = a.uno(["l1", "l2"]);
      cuenta(`p${i} resalta ${l} ${w}`);
      void p.resalta(l, w, () => puestas.set(w, { cuenta: p.cuenta, quitada: false }));
    } else if (accion === "nueva") {
      p.nueva();
      nuevas++;
      cuenta(`p${i} nueva`);
    } else if (accion === "nota" && e.internet && p.cuenta === e.sesion) {
      const mias = servidor.notas.filter((x) => x.cuenta === e.sesion && !x.borrada);
      if (mias.length) await p.nota(a.uno(mias).id);
      cuenta(`p${i} abre ${nombre(p)}`);
    } else if (accion === "cierra") {
      p.cerrar();
      cuenta(`p${i} cierra`);
    } else if (accion === "recarga") {
      p.muere();
      paginas[i] = abre(e);
      cuenta(`p${i} recarga`);
    } else if (accion === "senal") {
      e.internet = !e.internet;
      cuenta(`equipo de p${i} ${e.internet ? "con" : "sin"} señal`);
      if (e.internet) for (const q of paginas) if (q.equipo === e && q.viva) q.mesa.mandarTodo();
    } else if (accion === "cuenta") {
      // (en «cuentas-a-la-vez» entra en otra pestaña, y esta sigue abierta con la suya)
      if (clase === "dos-cuentas") p.muere();
      e.sesion = 3 - e.sesion;
      paginas[clase === "dos-cuentas" ? i : paginas.length < 3 ? paginas.length : a.entre(0, 2)] = new Pagina(e);
      cuenta(`entra la cuenta ${e.sesion}`);
    } else if (accion === "elimina" && (clase === "uno" || clase === "dos-equipos") && p.editor?.n.nota.id && e.internet && a.si(0.5)) {
      // «Eliminar» en el menú de la nota: primero se guarda lo último
      const ed = p.editor.n;
      const listo = ed.alDia();
      await reloj.pasan(a.uno([4200, 40_000]));
      if ((await Promise.race([listo, false])) && ed.nota.id) {
        const f = servidor.notas.find((x) => x.id === ed.nota.id)!;
        f.borrada = "hoy";
        for (const b of f.bloques) for (const [w] of puestas) if (b.texto.includes(w)) papelera.add(w);
        for (const [w] of puestas) if (f.titulo.includes(w)) papelera.add(w);
        p.mesa.olvidar(ed);
        p.cerrar();
        for (const [l, x] of p.lecciones) if (x?.id === f.id) p.lecciones.delete(l);
        p.notas.delete(f.id);
        cuenta(`p${i} elimina ${f.id}`);
      }
    }
    await reloj.pasan(a.uno([0, 40, 300, 900, 1000, 1500, 4000, 9000, 70_000]));
  }
  // vuelve la señal, y cada quien abre la web otra vez en su teléfono
  for (const e of equipos) Object.assign(e, { internet: true, red: () => "bien", tarda: () => 60 });
  for (const p of paginas) p.mesa.mandarTodo();
  await reloj.pasan(150_000);
  for (const e of equipos)
    for (const c of dosPersonas ? [1, 2] : [1]) {
      for (const p of paginas) if (p.equipo === e) p.muere();
      e.sesion = c;
      new Pagina(e);
      await reloj.pasan(150_000);
    }

  const mal: string[] = [];
  for (const [w, x] of puestas) {
    if (papelera.has(w)) continue;
    const mias = servidor.dice(x.cuenta).filter((t) => t.includes(w));
    if (!x.quitada && !mias.length) mal.push(`se perdió ${w}`);
    if (servidor.dice(3 - x.cuenta).some((t) => t.includes(w))) mal.push(`${w} pasó a la otra cuenta`);
    if (clase === "uno" || clase === "dos-cuentas") {
      if (x.quitada && mias.length) mal.push(`volvió ${w}, que se había borrado`);
      if (mias.length > 1 || (mias[0] && veces(mias[0], w) > 1)) mal.push(`${w} quedó repetida`);
    }
  }
  if (clase === "uno" || clase === "dos-cuentas") {
    if (servidor.notas.some((x) => x.titulo.includes(COPIA))) mal.push("salió una copia que no hacía falta");
    for (const c of [1, 2]) for (const l of ["l1", "l2"]) if (servidor.notas.filter((x) => x.cuenta === c && x.leccion === l && !x.borrada).length > 1) mal.push(`la lección ${l} quedó con dos notas`);
    if (servidor.notas.filter((x) => !x.leccion).length > nuevas) mal.push("más notas sueltas que las que se empezaron");
  }
  if (servidor.notas.some((x) => !x.titulo.trim() && !x.bloques.some((b) => b.texto.trim()) && ![...puestas.values()].some((y) => y.quitada))) mal.push("quedó una nota vacía");
  for (const e of equipos) if (e.guardado.size) mal.push(`en el teléfono quedó ${[...e.guardado.keys()].join(", ")}`);
  return { mal, historia, servidor };
}

const CUANTAS = Number(process.env.SEMILLAS ?? 1200);
const DESDE = Number(process.env.DESDE ?? 1);
for (const [clase, dice] of [
  ["uno", "un teléfono: nada se pierde ni se repite, no salen copias y no queda nada sin mandar"],
  ["dos-cuentas", "un teléfono que usan dos personas: lo mismo, y nada pasa de una a la otra"],
  ["cuentas-a-la-vez", "una persona entra en otra pestaña y la primera sigue abierta con la suya: nada se pierde ni pasa de una a la otra"],
  ["dos-equipos", "dos equipos a la vez en las mismas notas: ninguno le pierde nada al otro"],
  ["dos-pestanas", "dos pestañas del mismo teléfono: ninguna le pierde nada a la otra"],
] as [Mundo, string][])
  test(`al azar, ${dice}`, async () => {
    const fallan: string[] = [];
    for (let s = DESDE; s < DESDE + CUANTAS; s++) {
      const { mal, historia, servidor } = await unRato(s, clase);
      if (!mal.length) continue;
      fallan.push(`semilla ${s}: ${mal.join(" · ")}`);
      // (CUENTA=1 cuenta la primera paso a paso)
      if (process.env.CUENTA && fallan.length === 1) console.log([fallan[0], ...historia, ...servidor.notas.map((x) => `#${x.id} c${x.cuenta} ${x.leccion ?? ""} v${x.version}${x.borrada ? " (papelera)" : ""}: ${x.titulo} ¶ ${x.bloques.map((b) => b.texto).join(" ¶ ")}`)].join("\n  "));
    }
    assert.deepEqual(fallan.slice(0, 6), [], `${fallan.length} de ${CUANTAS}`);
  });
