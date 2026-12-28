// El guardado de «Para la vida» (respuesta.ts) en un mundo de mentira: un servidor que hace lo mismo que server/academia.ts,
// aparatos que se quedan sin señal, respuestas que se pierden, pestañas que se cierran a mitad de un envío, la misma lección en dos
// pestañas o en dos aparatos y dos personas que usan el mismo teléfono. Primero los casos uno por uno; después, miles al azar.
// npx tsx --test client/src/components/academia/leccion/respuesta.test.ts      (SEMILLAS=20000 para muchas más)
import { test } from "node:test";
import assert from "node:assert/strict";
import { LARGO_REFLEXION, TOPE_REFLEXION, aplicar, leerEscrito, leerGuardada, sello, yaLlego, type Guardada } from "@shared/reflexion";
import { Reloj, azarDe } from "@/lib/mundo-de-prueba";
import { Buzon, NoLlegoReflexion, Respuesta, mismoLugar } from "./respuesta";

// ---------------------------------------------------------------- el mundo

/** Lo mismo que server/academia.ts, sin la base de datos. */
class Servidor {
  private filas = new Map<string, { texto: string; sello: string }>();
  private ultimo = new Map<number, number>();
  constructor(readonly reloj: Reloj) {}
  hay(cuenta = 1, l = "l1"): Guardada {
    const f = this.filas.get(`${cuenta}:${l}`);
    return leerGuardada(f?.texto, f?.sello);
  }
  poner(cuenta: number, l: string, cuerpo: string, sesion = cuenta): Guardada {
    if (cuenta !== sesion) throw new NoLlegoReflexion(409, "Ahora hay otra cuenta abierta.");
    const q = leerEscrito(JSON.parse(cuerpo));
    assert.ok(q, `el servidor no entiende ${cuerpo}`);
    const queda = aplicar(this.hay(cuenta, l), q);
    this.filas.set(`${cuenta}:${l}`, { texto: queda.texto, sello: sello(queda) });
    return queda;
  }
  guardar(sesion: number, cuenta: number, l: string, cuerpo: string): Guardada {
    if (cuenta === sesion && this.reloj.hora - (this.ultimo.get(sesion) ?? 0) < 1500) throw new NoLlegoReflexion(429, "Espera un momento.");
    const hay = this.poner(cuenta, l, cuerpo, sesion);
    this.ultimo.set(sesion, this.reloj.hora);
    return hay;
  }
}

/** «pierde»: llegó y se perdió la respuesta. «cuelga»: no contesta nunca. «tarde»: la página ya no espera, y recién ahí llega. */
type Red = "bien" | "corta" | "pierde" | "falla" | "cuelga" | "tarde";
class Aparato {
  guardado = new Map<string, string>();
  pestanas = new Set<Pestana>();
  sesion = 1;
  internet = true;
  lleno = false;
  red: () => Red = () => "bien";
  tarda = () => 80;
  pedidos: string[] = [];
  /** Para contar una combinación paso a paso. */
  cuenta: (que: string) => void = () => {};
  constructor(readonly reloj: Reloj, readonly servidor: Servidor) {}
  async pedir<T>(que: string, hacer: () => T): Promise<T> {
    const red = this.internet ? this.red() : "corta";
    this.pedidos.push(red === "bien" ? que : `${que} ${red}`);
    this.cuenta(`    pide ${this.pedidos.at(-1)}`);
    const { espera } = this.reloj;
    await espera(red === "cuelga" || red === "tarde" ? 20_000 : this.tarda());
    if (red === "tarde")
      this.reloj.luego(this.tarda() * 4, () => {
        try {
          hacer();
        } catch {
          // (el servidor no lo aceptó; ya nadie lo oye)
        }
      });
    if (red === "corta" || red === "cuelga" || red === "tarde") throw new NoLlegoReflexion(0);
    if (red === "falla") throw new NoLlegoReflexion(503, "La web está descansando.");
    let r: T;
    try {
      r = hacer();
    } catch (e) {
      if (red === "pierde") throw new NoLlegoReflexion(0);
      await espera(this.tarda());
      throw e;
    }
    await espera(this.tarda());
    if (red === "pierde") throw new NoLlegoReflexion(0);
    return r;
  }
}

/** Una pestaña de la web: el marco (que manda lo que quedó), las lecciones que ya cargó y la que está abierta. */
class Pestana {
  viva = true;
  r: Respuesta | null = null;
  readonly cuenta: number;
  readonly buzon: Buzon;
  private leccion = "";
  private vez = 0;
  private lecciones = new Map<string, Guardada>();
  // lo que contesta después de cerrarse la pestaña ya no lo oye nadie
  private oye = <T,>(p: Promise<T>) => new Promise<T>((bien, mal) => p.then((r) => this.viva && bien(r), (e) => this.viva && mal(e)));
  constructor(readonly ap: Aparato, azar: () => number = Math.random) {
    const { reloj, servidor, guardado } = ap;
    this.cuenta = ap.sesion;
    this.buzon = new Buzon({
      equipo: {
        leer: (en) => guardado.get(en) ?? null,
        lugares: () => [...guardado.keys()],
        // (sin espacio, el navegador deja cambiar algo por otra cosa que no ocupe más)
        anotar: (en, v) => !(ap.lleno && v.length > (guardado.get(en)?.length ?? -1)) && !!guardado.set(en, v),
        borrar: (en) => {
          const habia = guardado.get(en) ?? null;
          guardado.delete(en);
          for (const p of ap.pestanas) if (p !== this) reloj.luego(2, () => p.viva && p.buzon.quitaronEnOtra(en, habia));
        },
      },
      mandar: (cuenta, l, q) => {
        const cuerpo = JSON.stringify(q);
        return this.oye(ap.pedir(`guardar ${l} ${q.pagina}:${q.n} «${q.texto}» sobre «${q.base}»${q.antes.map((v) => ` · antes ${v.n} «${v.texto}»`).join("")}${q.primero.map((p) => ` · primero ${p.pagina}:${p.n} «${p.texto}» sobre «${p.base}»`).join("")}`, () => servidor.guardar(ap.sesion, cuenta, l, cuerpo)));
      },
      conInternet: () => ap.internet, luego: (ms, f) => reloj.luego(ms, () => this.viva && f()), azar,
    });
    ap.pestanas.add(this);
    reloj.luego(3000, () => this.viva && void this.buzon.mandarTodo(this.cuenta));
  }
  private ver = (l: string) => this.oye(this.ap.pedir(`ver ${l}`, () => this.ap.servidor.hay(this.ap.sesion, l)));
  /** Abre una lección: la pide (o la tiene de hace un momento) y sigue en lo que había. */
  async abre(l = "l1") {
    this.deja();
    const vez = ++this.vez;
    while (!this.lecciones.has(l)) {
      const hay = await this.ver(l).catch(() => null);
      if (vez !== this.vez) return;
      if (hay) this.lecciones.set(l, hay);
      else await this.oye(this.ap.reloj.espera(2000));
      if (vez !== this.vez) return;
    }
    this.r = new Respuesta(this.buzon, this.cuenta, l, this.lecciones.get(l)!);
    this.leccion = l;
    this.r.abrir();
  }
  /** La lección se carga otra vez con el cuadro abierto. */
  async recargaLeccion() {
    const l = this.leccion;
    const hay = await this.ver(l).catch(() => null);
    if (!hay) return;
    this.lecciones.set(l, hay);
    this.buzon.supo(this.cuenta, l, hay);
  }
  deja() {
    this.vez++;
    this.r?.cerrar();
    this.r = null;
  }
  /** «Completar la lección»: manda lo que falte (y al tocar el botón se sale del cuadro, que también lo manda). */
  async completa() {
    const { r, ap } = this;
    if (!r) return;
    void r.guardar();
    const suya = r.falta() ? JSON.stringify(r.sale()) : null;
    const hay = await this.oye(ap.pedir(`completar ${suya}`, () => suya && ap.servidor.poner(this.cuenta, "l1", suya, ap.sesion))).catch(() => null);
    if (hay) this.buzon.supo(this.cuenta, "l1", hay);
  }
  /** Cierra la pestaña: al esconderse la página sale lo último, y nada de lo que estaba haciendo sigue. */
  cierra() {
    void this.r?.guardar();
    this.muere();
  }
  /** Se cierra de golpe. */
  muere() {
    this.viva = false;
    this.r = null;
    this.ap.pestanas.delete(this);
  }
  get texto() {
    return this.r?.texto;
  }
}

function mundo() {
  const reloj = new Reloj();
  const servidor = new Servidor(reloj);
  const tel = new Aparato(reloj, servidor);
  const compu = new Aparato(reloj, servidor);
  const senal = (ap: Aparato, hay: boolean) => {
    ap.internet = hay;
    if (hay)
      for (const p of ap.pestanas) {
        void p.r?.guardar();
        void p.buzon.mandarTodo(p.cuenta);
      }
  };
  /** Abre la lección en una pestaña nueva y espera a que esté. */
  const abre = async (ap: Aparato) => {
    const p = new Pestana(ap);
    void p.abre();
    await reloj.pasan(1000);
    return p;
  };
  return { reloj, servidor, tel, compu, senal, abre };
}

// ---------------------------------------------------------------- uno por uno

test("con señal: se guarda sola al dejar de escribir, y no queda nada en el aparato", async () => {
  const { reloj, servidor, tel, abre } = mundo();
  const p = await abre(tel);
  p.r!.escribir("Dios me");
  assert.equal(p.r!.estado, "escribiendo");
  p.r!.escribir("Dios me ama");
  assert.equal(tel.guardado.size, 1);
  await reloj.pasan(1850);
  assert.equal(p.r!.estado, "guardando");
  // (salirse del cuadro mientras viaja no la manda otra vez)
  void p.r!.guardar();
  await reloj.pasan(1000);
  assert.equal(p.r!.estado, "guardada");
  assert.equal(servidor.hay().texto, "Dios me ama");
  assert.equal(tel.guardado.size, 0);
  assert.equal(tel.pedidos.filter((x) => x.startsWith("guardar")).length, 1);
});

test("sin señal: queda en el aparato, y se manda al volver aunque la lección o la web se hayan cerrado", async () => {
  const { reloj, servidor, tel, senal, abre } = mundo();
  const p = await abre(tel);
  senal(tel, false);
  p.r!.escribir("Lo que escribí en el bus.");
  await reloj.pasan(5000);
  assert.equal(p.r!.estado, "sin-conexion");
  assert.equal(p.r!.cabe, true);
  // pasó a otra página de la web, y vuelve la señal
  p.deja();
  await reloj.pasan(5000);
  senal(tel, true);
  await reloj.pasan(5000);
  assert.equal(servidor.hay().texto, "Lo que escribí en el bus.");
  assert.equal(tel.guardado.size, 0);
  // sin señal otra vez; ahora se cierra todo de golpe y la web se abre otro día en otra página
  await p.abre();
  senal(tel, false);
  p.r!.escribir("Lo que escribí en el bus. Y después.");
  await reloj.pasan(300);
  p.muere();
  senal(tel, true);
  new Pestana(tel);
  await reloj.pasan(8000);
  assert.equal(servidor.hay().texto, "Lo que escribí en el bus. Y después.");
  assert.equal(tel.guardado.size, 0);
});

test("se abre la lección con algo sin mandar: se ve, se manda y se sigue en eso", async () => {
  const { reloj, servidor, tel, senal, abre } = mundo();
  const p = await abre(tel);
  p.r!.escribir("Uno.");
  await reloj.pasan(4000);
  senal(tel, false);
  p.r!.escribir("Uno. Dos.");
  await reloj.pasan(400);
  p.muere();
  tel.internet = true;
  const q = await abre(tel);
  assert.equal(q.texto, "Uno. Dos.");
  await reloj.pasan(4000);
  assert.equal(servidor.hay().texto, "Uno. Dos.");
  assert.equal(tel.guardado.size, 0);
});

test("otra pestaña de la web manda lo que va a medias: la errata no se repite", async () => {
  const { reloj, servidor, tel, abre } = mundo();
  const p = await abre(tel);
  new Pestana(tel); // (la Biblia: a los 3 segundos manda lo que quedó en el teléfono)
  for (const t of ["Dios me", "Dios me per", "Dios me perdonó a mi", "Dios me perdonó a mi por"]) {
    p.r!.escribir(t);
    await reloj.pasan(900);
  }
  await reloj.pasan(300);
  assert.match(servidor.hay().texto, /mi/);
  p.r!.escribir("Dios me perdonó a mí por completo.");
  await reloj.pasan(6000);
  assert.equal(p.texto, "Dios me perdonó a mí por completo.");
  assert.equal(servidor.hay().texto, "Dios me perdonó a mí por completo.");
  assert.equal(tel.guardado.size, 0);
});

test("llegó y se perdió la respuesta: lo que se borra o se deshace después también queda borrado", async () => {
  for (const despues of ["", "Uno."]) {
    const { reloj, servidor, tel, abre } = mundo();
    const p = await abre(tel);
    p.r!.escribir("Uno.");
    await reloj.pasan(4000);
    tel.red = () => "pierde";
    p.r!.escribir("Uno. Dos.");
    await reloj.pasan(3000);
    assert.equal(servidor.hay().texto, "Uno. Dos.");
    tel.red = () => "bien";
    p.r!.escribir(despues);
    await reloj.pasan(4000);
    assert.equal(p.texto, despues);
    assert.equal(servidor.hay().texto, despues);
    assert.equal(tel.guardado.size, 0);
  }
});

test("se borra lo escrito y se sale mientras viaja: no vuelve", async () => {
  const { reloj, servidor, tel, abre } = mundo();
  const p = await abre(tel);
  tel.tarda = () => 1500;
  p.r!.escribir("No lo quiero.");
  await reloj.pasan(2000);
  p.r!.escribir("");
  p.deja();
  await reloj.pasan(20_000);
  assert.equal(servidor.hay().texto, "");
  assert.equal(tel.guardado.size, 0);
});

test("se cerró sin saber que había llegado, y en otro aparato se corrigió o se borró: no vuelve lo de antes", async () => {
  for (const alla of ["Dios me perdonó.", ""]) {
    const { reloj, servidor, tel, compu, abre } = mundo();
    const p = await abre(tel);
    p.r!.escribir("Dios me pewdonó.");
    p.cierra();
    await reloj.pasan(1000);
    assert.equal(tel.guardado.size, 1);
    const q = await abre(compu);
    assert.equal(q.texto, "Dios me pewdonó.");
    q.r!.escribir(alla);
    await reloj.pasan(4000);
    new Pestana(tel);
    await reloj.pasan(6000);
    assert.equal(servidor.hay().texto, alla);
    assert.equal(tel.guardado.size, 0);
  }
});

test("sin señal, la misma lección en dos pestañas: quedan las dos cosas, aunque se cierre una", async () => {
  const { reloj, servidor, tel, senal, abre } = mundo();
  const p = await abre(tel);
  const q = await abre(tel);
  senal(tel, false);
  p.r!.escribir("En la mañana.");
  await reloj.pasan(3000);
  q.r!.escribir("En la tarde.");
  await reloj.pasan(3000);
  p.muere();
  senal(tel, true);
  await reloj.pasan(20_000);
  assert.deepEqual(servidor.hay().texto.split("\n\n").sort(), ["En la mañana.", "En la tarde."]);
  assert.equal(q.texto, servidor.hay().texto);
  assert.equal(tel.guardado.size, 0);
});

test("lo que quedó se manda justo mientras la lección se carga: se abre con eso, no con el cuadro vacío", async () => {
  for (const enOtra of [false, true]) {
    const { reloj, servidor, tel, senal, abre } = mundo();
    const p = await abre(tel);
    senal(tel, false);
    p.r!.escribir("Lo que escribí en el bus.");
    await reloj.pasan(300);
    p.muere();
    tel.internet = true;
    // la lección se pide primero y llega de último
    const q = new Pestana(tel);
    tel.tarda = () => 2500;
    void q.abre();
    await reloj.pasan(2600);
    tel.tarda = () => 30;
    void (enOtra ? new Pestana(tel) : q).buzon.mandarTodo(1);
    await reloj.pasan(500);
    assert.equal(servidor.hay().texto, "Lo que escribí en el bus.");
    assert.equal(tel.guardado.size, 0);
    assert.equal(q.r, null);
    await reloj.pasan(6000);
    assert.equal(q.texto, "Lo que escribí en el bus.");
    assert.equal(servidor.hay().texto, "Lo que escribí en el bus.");
  }
});

test("la misma respuesta seguida por turnos en dos aparatos, sin recargar: cada cosa queda una vez", async () => {
  const { reloj, servidor, tel, compu, abre } = mundo();
  const p = await abre(tel);
  p.r!.escribir("Señor, gracias por tu amor.");
  await reloj.pasan(4000);
  const q = await abre(compu);
  for (const [x, dice] of [[q, " Y a mi familia."], [p, " Ayúdame a perdonar."], [q, " Amén."], [p, " Gracias."]] as const) {
    x.r!.escribir(x.texto + dice);
    await reloj.pasan(4000);
  }
  for (const pedazo of ["Señor, gracias por tu amor.", "Y a mi familia.", "Ayúdame a perdonar.", "Amén.", "Gracias."]) assert.equal(servidor.hay().texto.split(pedazo).length, 2, `${pedazo} en ${servidor.hay().texto}`);
  assert.equal(p.texto, servidor.hay().texto);
});

test("«Completar la lección» enseguida de escribir, con algo nuevo de otro aparato: cada cosa una vez", async () => {
  const { reloj, servidor, tel, compu, abre } = mundo();
  const p = await abre(tel);
  const q = await abre(compu);
  q.r!.escribir("Desde la computadora.");
  await reloj.pasan(4000);
  p.r!.escribir("Desde el teléfono.");
  void p.completa();
  await reloj.pasan(8000);
  assert.equal(servidor.hay().texto, "Desde la computadora.\n\nDesde el teléfono.");
  assert.equal(p.texto, servidor.hay().texto);
  assert.equal(p.r!.falta(), false);
});

test("se borra todo y se escribe otra cosa mientras viaja: no queda pegado a lo de otro aparato", async () => {
  const { reloj, servidor, tel, compu, abre } = mundo();
  const p = await abre(tel);
  p.r!.escribir("Primera idea.");
  await reloj.pasan(4000);
  const q = await abre(compu);
  q.r!.escribir("Primera idea. Y lo de la compu.");
  await reloj.pasan(4000);
  tel.tarda = () => 1500;
  p.r!.escribir("");
  await reloj.pasan(2000);
  p.r!.escribir("Nuevo texto");
  await reloj.pasan(12_000);
  assert.equal(servidor.hay().texto, "Primera idea. Y lo de la compu.\n\nNuevo texto");
  assert.equal(p.texto, servidor.hay().texto);
});

test("sin espacio en el aparato: se dice, se manda igual, y lo que cabía de antes no se repite", async () => {
  const { reloj, servidor, tel, senal, abre } = mundo();
  const p = await abre(tel);
  p.r!.escribir("Dios me perdonó a mi.");
  tel.lleno = true;
  p.r!.escribir("Dios me perdonó por completo a mí.");
  assert.equal(p.r!.cabe, false);
  await reloj.pasan(4000);
  assert.equal(p.r!.estado, "guardada");
  p.deja();
  new Pestana(tel);
  await reloj.pasan(6000);
  assert.equal(servidor.hay().texto, "Dios me perdonó por completo a mí.");
  assert.equal(tel.guardado.size, 0);
  // se pasa a otra página sin que cupiera: sale de una vez
  await p.abre();
  p.r!.escribir("Dios me perdonó por completo a mí. Amén.");
  p.deja();
  await reloj.pasan(4000);
  assert.equal(servidor.hay().texto, "Dios me perdonó por completo a mí. Amén.");
  // sin señal ni espacio no se da por guardado
  await p.abre();
  senal(tel, false);
  p.r!.escribir("Otra cosa.");
  await reloj.pasan(4000);
  assert.equal(p.r!.estado, "sin-conexion");
  assert.equal(p.r!.cabe, false);
  tel.lleno = false;
  p.r!.escribir("Otra cosa más.");
  assert.equal(p.r!.cabe, true);
});

test("sin espacio, lo que cupo antes sigue ahí y lo manda otra pestaña: lo que se borró no vuelve", async () => {
  for (const pierde of [false, true]) {
    const { reloj, servidor, tel, senal, abre } = mundo();
    const p = await abre(tel);
    const q = new Pestana(tel); // (la Biblia)
    await reloj.pasan(4000);
    senal(tel, false);
    p.r!.escribir("Lo que ya no quiero.");
    tel.lleno = true;
    p.r!.escribir("Lo que ya no quiero. Más.");
    await reloj.pasan(3000);
    p.r!.escribir("");
    // vuelve la señal: la otra pestaña manda lo que cupo, y esta, que ya no hay nada
    tel.internet = true;
    tel.red = () => (pierde && tel.pedidos.at(-1)?.startsWith("guardar") ? "pierde" : "bien");
    void q.buzon.mandarTodo(1);
    void p.r!.guardar();
    await reloj.pasan(1000);
    tel.red = () => "bien";
    await reloj.pasan(40_000);
    assert.deepEqual([servidor.hay().texto, p.texto], ["", ""]);
    assert.equal(tel.guardado.size, 0);
  }
});

test("una pestaña se abre mientras en la otra se escribe y se borra antes de que salga: lo borrado no vuelve", async () => {
  const { reloj, servidor, tel, abre } = mundo();
  const p = await abre(tel);
  p.r!.escribir("Un borrador.");
  await reloj.pasan(200);
  const q = await abre(tel); // (sigue en lo que la otra dejó en el teléfono)
  assert.equal(q.texto, "Un borrador.");
  p.r!.escribir("");
  await reloj.pasan(30_000);
  assert.deepEqual([servidor.hay().texto, p.texto], ["", ""]);
  void q.recargaLeccion();
  await reloj.pasan(5000);
  assert.deepEqual([servidor.hay().texto, q.texto], ["", ""]);
  assert.equal(tel.guardado.size, 0);
});

test("lo que se borra antes de que salga no vuelve al abrir la lección en otra pestaña", async () => {
  const { reloj, servidor, tel, abre } = mundo();
  const q = new Pestana(tel); // (la Biblia)
  const p = await abre(tel);
  p.r!.escribir("Un borrador.");
  await reloj.pasan(200);
  p.r!.escribir("");
  await reloj.pasan(100);
  void q.abre();
  await reloj.pasan(30_000);
  assert.deepEqual([q.texto, p.texto, servidor.hay().texto], ["", "", ""]);
});

test("sin espacio, lo de ahora sale primero y llega después de lo que cupo, que lo mandó otra pestaña: lo borrado no vuelve", async () => {
  const { reloj, servidor, tel, senal, abre } = mundo();
  const p = await abre(tel);
  const q = new Pestana(tel); // (la Biblia)
  await reloj.pasan(4000);
  senal(tel, false);
  p.r!.escribir("Lo que ya no quiero.");
  tel.lleno = true;
  p.r!.escribir("Lo que ya no quiero. Más.");
  await reloj.pasan(3000);
  p.r!.escribir("");
  tel.internet = true;
  const tardan = [3000];
  tel.tarda = () => tardan.shift() ?? 30;
  void p.r!.guardar();
  void q.buzon.mandarTodo(1);
  await reloj.pasan(60_000);
  assert.deepEqual([servidor.hay().texto, p.texto], ["", ""]);
  assert.equal(tel.guardado.size, 0);
});

test("la web abierta en otra página, y el servidor descansando: lo que quedó se intenta otra vez solo", async () => {
  const { reloj, servidor, tel, senal, abre } = mundo();
  const p = await abre(tel);
  senal(tel, false);
  p.r!.escribir("Lo que escribí en el bus.");
  await reloj.pasan(300);
  p.muere();
  tel.internet = true;
  tel.red = () => "falla";
  new Pestana(tel);
  await reloj.pasan(10_000);
  assert.equal(tel.guardado.size, 1);
  tel.red = () => "bien";
  await reloj.pasan(40_000);
  assert.equal(servidor.hay().texto, "Lo que escribí en el bus.");
  assert.equal(tel.guardado.size, 0);
});

test("lo de dos páginas llega en otro orden: cada cosa queda una vez", async () => {
  const { reloj, servidor, tel, senal, abre } = mundo();
  const p = await abre(tel);
  const q = await abre(tel);
  const r = await abre(tel);
  r.deja();
  senal(tel, false);
  p.r!.escribir("Lo de la primera.");
  q.r!.escribir("Lo de la segunda.");
  await reloj.pasan(300);
  await r.abre(); // (junta lo de las dos y sigue)
  assert.equal(r.texto, "Lo de la primera.\n\nLo de la segunda.");
  r.r!.escribir(`${r.texto} Y lo de la tercera.`);
  await reloj.pasan(300);
  tel.internet = true;
  for (const x of [q, r, p]) {
    void x.r!.guardar();
    await reloj.pasan(2000);
  }
  await reloj.pasan(40_000);
  for (const dice of ["Lo de la primera.", "Lo de la segunda.", "Y lo de la tercera."]) assert.equal(servidor.hay().texto.split(dice).length, 2, `${dice} en ${servidor.hay().texto}`);
  assert.equal(tel.guardado.size, 0);
});

test("la base volvió a una copia de antes: se guarda otra vez lo que hay en el cuadro, y no se manda sin parar", async () => {
  const { reloj, servidor, tel, abre } = mundo();
  const p = await abre(tel);
  p.r!.escribir("Lo primero.");
  await reloj.pasan(4000);
  const copia = new Map(servidor["filas"]);
  p.r!.escribir("Lo primero. Y lo segundo.");
  await reloj.pasan(4000);
  servidor["filas"] = copia;
  p.r!.escribir("Lo primero. Y lo segundo. Y lo tercero.");
  await reloj.pasan(20_000);
  const van = tel.pedidos.length;
  await reloj.pasan(300_000);
  assert.equal(tel.pedidos.length, van, tel.pedidos.at(-1));
  assert.equal(p.texto, servidor.hay().texto);
  assert.match(p.texto!, /Y lo tercero\.$/);
});

test("muchas respuestas perdidas seguidas: se sigue sabiendo qué llegó, y lo que se manda no crece", async () => {
  const { reloj, servidor, tel, abre } = mundo();
  const p = await abre(tel);
  tel.red = () => "pierde";
  p.r!.escribir("La primera, que sí lle");
  await reloj.pasan(3000);
  // las demás ni siquiera llegan
  tel.red = () => "corta";
  for (let i = 0; i < 30; i++) {
    p.r!.escribir(`La primera, que sí llegó, y ${i} más`);
    await reloj.pasan(2500);
  }
  assert.equal(servidor.hay().texto, "La primera, que sí lle");
  assert.ok(Math.max(...[...tel.guardado.values()].map((x) => x.length)) < 1500);
  tel.red = () => "bien";
  await reloj.pasan(40_000);
  assert.equal(servidor.hay().texto, "La primera, que sí llegó, y 29 más");
  assert.equal(tel.guardado.size, 0);
});

test("lo que el servidor no acepta: se dice por qué y no se insiste; lo pasajero se intenta otra vez", async () => {
  const { reloj, servidor, tel, abre } = mundo();
  const p = await abre(tel);
  tel.red = () => "falla";
  p.r!.escribir("Hola");
  await reloj.pasan(3000);
  assert.deepEqual([p.r!.estado, p.r!.porque], ["error", "La web está descansando."]);
  tel.red = () => "bien";
  await reloj.pasan(16_000);
  assert.equal(p.r!.estado, "guardada");
  // en otra pestaña entró otra persona: lo de la primera ni se guarda a nombre de ella ni se pierde
  tel.sesion = 2;
  p.r!.escribir("Hola, soy la primera");
  await reloj.pasan(3000);
  assert.deepEqual([p.r!.estado, p.r!.porque], ["error", "Ahora hay otra cuenta abierta."]);
  const van = tel.pedidos.length;
  await reloj.pasan(120_000);
  assert.equal(tel.pedidos.length, van);
  const q = await abre(tel);
  assert.equal(q.texto, "");
  assert.equal(servidor.hay(2).texto, "");
  tel.sesion = 1;
  void p.r!.guardar();
  await reloj.pasan(3000);
  assert.equal(servidor.hay(1).texto, "Hola, soy la primera");
});

test("el servidor pide un momento: se espera y se manda otra vez, sin alarma", async () => {
  const { reloj, servidor, tel, compu, abre } = mundo();
  const p = await abre(tel);
  const q = await abre(compu);
  p.r!.escribir("Uno");
  q.r!.escribir("Dos");
  await reloj.pasan(2200);
  assert.deepEqual([p.r!.estado, q.r!.estado].sort(), ["guardada", "guardando"]);
  await reloj.pasan(3000);
  assert.deepEqual([p.r!.estado, q.r!.estado], ["guardada", "guardada"]);
  assert.equal(servidor.hay().texto, "Uno\n\nDos");
});

test("la lección se carga otra vez: se ve lo de otro aparato, y algo de antes no quita lo que ya se guardó", async () => {
  const { reloj, servidor, tel, compu, abre } = mundo();
  const p = await abre(tel);
  const q = await abre(compu);
  q.r!.escribir("Desde la computadora.");
  await reloj.pasan(4000);
  void p.recargaLeccion();
  await reloj.pasan(500);
  assert.equal(p.texto, "Desde la computadora.");
  assert.equal(p.r!.falta(), false);
  // se pide otra vez y, mientras viene, se escribe y se guarda
  p.r!.escribir("Desde la computadora. Y más.");
  await reloj.pasan(4000);
  const tardan = [30, 6000];
  tel.tarda = () => tardan.shift() ?? 30;
  void p.recargaLeccion();
  await reloj.pasan(100);
  p.r!.escribir("Desde la computadora. Y más, desde el teléfono.");
  await reloj.pasan(2500);
  assert.equal(p.r!.estado, "guardada");
  await reloj.pasan(6000);
  assert.equal(p.texto, "Desde la computadora. Y más, desde el teléfono.");
});

test("hasta dónde se puede escribir: 2.000 letras, y si lo junto ya pasó, un poco más para poder seguir", async () => {
  const { reloj, servidor, tel, compu, abre } = mundo();
  const p = await abre(tel);
  assert.equal(p.r!.tope, LARGO_REFLEXION);
  const q = await abre(compu);
  const largo = (x: string) => `${x} `.repeat(400).trim();
  p.r!.escribir(largo("aquí"));
  await reloj.pasan(4000);
  q.r!.escribir(largo("allá"));
  await reloj.pasan(6000);
  const junto = servidor.hay().texto;
  assert.equal(junto, `${largo("aquí")}\n\n${largo("allá")}`);
  assert.equal(q.texto, junto);
  assert.equal(q.r!.tope, junto.length + 500);
  q.r!.escribir(`${junto} Amén.`);
  await reloj.pasan(4000);
  assert.equal(servidor.hay().texto, `${junto} Amén.`);
  assert.equal(q.r!.tope, junto.length + 500);
  // y nunca más de lo que se guarda
  servidor.poner(1, "l1", JSON.stringify({ pagina: "pzzzz", n: 1, texto: "a".repeat(TOPE_REFLEXION - 100), base: `${junto} Amén.`, antes: [], primero: [] }));
  assert.equal((await abre(tel)).r!.tope, TOPE_REFLEXION);
});

test("llega lo de otro aparato mientras se escribe: el cursor sigue junto a las mismas letras", () => {
  // («|» es el cursor)
  for (const [antes, ahora] of [
    ["Dios me a|", "Dios me a|\n\nLo de la compu."],
    ["Dios me a|", "Lo de la compu.\n\nDios me a|"],
    ["Dios me a| y me perdona.", "Hoy: Dios me a| y me perdona. Amén."],
    ["Dios me| ama", "Dios me| ama mucho"],
    ["|Dios me ama", "Lo de la compu.\n\n|Dios me ama"],
    ["|", "Lo de la compu.|"],
    ["Uno. Dos|. Tres.", "Hoy. Dos|. Tres y cuatro."],
    ["Uno|", "Ya|"],
  ]) {
    const [de, a] = [antes, ahora].map((t) => ({ texto: t.replace("|", ""), en: t.indexOf("|") }));
    assert.equal(mismoLugar(de.texto, de.en, a.texto), a.en, antes);
  }
});

// ---------------------------------------------------------------- miles de combinaciones al azar

type Mundo = "uno" | "personas" | "turnos" | "agregan" | "a-la-vez";
const palabrasDe = (t: string) => t.split(/\s+/).filter(Boolean);
/** Un rato de estudio al azar. Al final vuelve la señal en todos lados y se revisa qué quedó. */
async function unRato(semilla: number, clase: Mundo) {
  const a = azarDe(semilla);
  const { reloj, servidor, tel, compu, senal } = mundo();
  const historia: string[] = [];
  const cuenta = (s: string) => historia.push(`${((reloj.hora - 1_800_000_000_000) / 1000).toFixed(1)} ${s}`);
  const mal: string[] = [];
  const aparatos = clase === "uno" || clase === "personas" ? [tel] : [tel, compu];
  const mala = a.uno([0, 0.15, 0.4, 0.7]);
  aparatos.forEach((ap, i) => {
    ap.red = () => (a.si(mala) ? a.uno<Red>(["corta", "pierde", "pierde", "falla", "cuelga", "tarde"]) : "bien");
    ap.tarda = () => a.uno([15, 60, 200, 900, 2500, 6000]);
    ap.cuenta = (s) => cuenta(`${i ? "compu" : "tel"} ${s}`);
  });
  /** De a una: solo una lección abierta a la vez, y se sabe exactamente qué tiene que decir la de cada persona. */
  const deAUna = clase === "uno" || clase === "personas" || clase === "turnos";
  const debe: Record<number, string> = { 1: "", 2: "" };
  /** Lo que se escribió y nadie borró. */
  const puestas = new Set<string>();
  const vistos: string[] = [""];
  const pestana = (ap: Aparato) => new Pestana(ap, a.r);
  const paginas = deAUna ? [pestana(tel)] : [pestana(tel), pestana(tel), pestana(compu)];
  const nombre = (p: Pestana) => `p${paginas.indexOf(p)}`;
  let n = 0;
  const abre = async (p: Pestana) => {
    void p.abre();
    await reloj.pasan(a.uno([300, 2000, 8000]));
    cuenta(`${nombre(p)} abre la lección: ${p.r ? `«${p.texto}»` : "todavía no carga"}`);
  };
  const mira = (p: Pestana) => {
    if (deAUna && p.r && p.texto !== debe[p.cuenta]) mal.push(`se ve «${p.texto}» y se había dejado «${debe[p.cuenta]}»`);
  };
  /** Al servidor le llegó lo último que se dejó en ese aparato: ni en la página ni guardado queda algo que lo cambie después. */
  const llegoTodo = ({ r, ap }: Pestana) => {
    const hay = servidor.hay();
    const suyas = [...ap.guardado.values()].map((v) => JSON.parse(v) as { pagina: string; n: number });
    if (r?.falta()) suyas.push({ pagina: r.pagina, n: r["n"] });
    return hay.texto === debe[1] && suyas.every((x) => yaLlego(hay, x.pagina, x.n));
  };
  const escribe = (p: Pestana, t: string) => {
    const [habia, hay] = [palabrasDe(p.texto!), new Set(palabrasDe(t))];
    for (const w of habia) if (!hay.has(w)) puestas.delete(w);
    for (const w of hay) if (!habia.includes(w)) puestas.add(w);
    if (deAUna) debe[p.cuenta] = t;
    cuenta(`${nombre(p)} escribe «${t}»`);
    p.r!.escribir(t);
  };
  await abre(paginas[0]);
  for (let paso = 0, pasos = a.entre(8, 40); paso < pasos && !mal.length; paso++) {
    const i = a.entre(0, paginas.length - 1);
    const p = paginas[i];
    const { ap } = p;
    mira(p);
    /** (sin señal ni espacio se le dice que no cierre la página) */
    const puedeIrse = !p.r || p.r.cabe;
    const accion = a.uno(["escribe", "escribe", "escribe", "escribe", "borra", "vacia", "deshace", "abre", "abre", "deja", "recarga", "muere", "senal", "senal", "otra", "completa", "lleno", "suelta", "cambia", "vuelve-a-cargar"]);
    if (accion === "escribe" && p.r) {
      // letra por letra, al final o en medio; entre letra y letra puede salir lo que va a medias
      const w = `${"abc"[i]}${n++}z`;
      const t = p.texto!;
      const cortes = [...t.matchAll(/\s/g)].map((m) => m.index);
      const donde = clase === "agregan" || a.si(0.6) || !cortes.length ? t.length : a.uno([0, ...cortes]);
      let parte = "";
      for (const letra of w) {
        const ya = p.texto!;
        const en = parte ? [...ya.matchAll(/\S+/g)].find((m) => m[0] === parte)?.index ?? -1 : donde;
        if (en < 0) {
          mal.push(`«${parte}» ya no está en el cuadro`);
          break;
        }
        const [antes, luego] = [ya.slice(0, en), ya.slice(en + parte.length)];
        parte += letra;
        escribe(p, parte.length > 1 ? antes + parte + luego : `${antes}${antes && !/\s$/.test(antes) ? a.uno([" ", " ", "\n\n"]) : ""}${parte}${luego && !/^\s/.test(luego) ? " " : ""}${luego}`);
        await reloj.pasan(a.uno([40, 120, 120, 600, 2300]));
        if (deAUna) mira(p);
      }
    } else if (accion === "borra" && p.r && clase !== "agregan") {
      const ya = palabrasDe(p.texto!);
      if (ya.length) escribe(p, p.texto!.replace(a.uno(ya), "").trim());
    } else if (accion === "vacia" && p.r && clase !== "agregan" && a.si(0.4)) escribe(p, "");
    else if (accion === "deshace" && p.r && deAUna) escribe(p, a.uno(vistos));
    else if (accion === "abre" && puedeIrse) await abre(p);
    else if (accion === "deja" && puedeIrse) {
      p.deja();
      cuenta(`${nombre(p)} pasa a otra página`);
    } else if ((accion === "recarga" || accion === "muere") && puedeIrse) {
      cuenta(`${nombre(p)} ${accion}`);
      p[accion === "muere" ? "muere" : "cierra"]();
      paginas[i] = pestana(ap);
      if (a.si(0.6)) await abre(paginas[i]);
    } else if (accion === "senal") {
      cuenta(`${ap === tel ? "tel" : "compu"} ${ap.internet ? "sin" : "con"} señal`);
      senal(ap, !ap.internet);
    } else if (accion === "otra") {
      // otra pestaña de la web, en otra página
      const q = pestana(ap);
      reloj.luego(a.entre(500, 60_000), () => q.muere());
      cuenta("se abre otra pestaña");
    } else if (accion === "completa") {
      cuenta(`${nombre(p)} completa la lección`);
      void p.completa();
    } else if (accion === "lleno" && a.si(0.3)) {
      ap.lleno = !ap.lleno;
      cuenta(`${ap === tel ? "tel" : "compu"} ${ap.lleno ? "sin" : "con"} espacio`);
    }
    else if (accion === "suelta") void p.r?.guardar();
    else if (accion === "vuelve-a-cargar" && p.r) void p.recargaLeccion();
    else if (accion === "cambia" && clase === "personas" && puedeIrse) {
      p[a.si(0.5) ? "muere" : "cierra"]();
      tel.sesion = 3 - tel.sesion;
      cuenta(`entra la persona ${tel.sesion}`);
      paginas[0] = pestana(tel);
      await abre(paginas[0]);
    } else if (accion === "cambia" && clase === "turnos" && llegoTodo(p)) {
      // (aunque el aparato no lo sepa) sigue en el otro, y la página de este puede quedar abierta
      cuenta("sigue en el otro aparato");
      paginas[0] = pestana(ap === tel ? compu : tel);
      await abre(paginas[0]);
    }
    if (deAUna && p.r) vistos.push(p.texto!);
    await reloj.pasan(a.uno([0, 40, 300, 900, 1500, 4000, 9000, 70_000]));
  }
  // vuelve la señal, y cada quien abre la web otra vez en su aparato
  for (const ap of aparatos) {
    Object.assign(ap, { red: () => "bien", tarda: () => 60, lleno: false });
    senal(ap, true);
  }
  await reloj.pasan(200_000);
  for (const p of paginas) mira(p);
  for (const ap of aparatos)
    for (const c of clase === "personas" ? [1, 2] : [1]) {
      for (const p of [...ap.pestanas]) p.deja(), p.muere();
      ap.sesion = c;
      new Pestana(ap);
      await reloj.pasan(200_000);
    }
  for (const c of [1, 2]) {
    const { texto } = servidor.hay(c);
    if (deAUna && texto !== debe[c]) mal.push(`quedó «${texto}» y se había dejado «${debe[c]}»`);
  }
  const quedan = palabrasDe(servidor.hay().texto);
  if (!deAUna) for (const w of puestas) if (!quedan.includes(w)) mal.push(`se perdió ${w}`);
  if (clase === "agregan" && (quedan.length !== puestas.size || new Set(quedan).size !== quedan.length)) mal.push(`algo se repite: ${quedan.join(" ")}`);
  for (const ap of aparatos) if (ap.guardado.size) mal.push(`en el aparato quedó ${[...ap.guardado].join(" ")}`);
  return { mal, historia, texto: servidor.hay().texto };
}

const CUANTAS = Number(process.env.SEMILLAS ?? 600);
const DESDE = Number(process.env.DESDE ?? 1);
for (const [clase, dice] of [
  ["uno", "un teléfono: siempre se ve lo último que se dejó, y eso es lo que queda"],
  ["personas", "un teléfono que usan dos personas: lo mismo, y nada pasa de una a la otra"],
  ["turnos", "un aparato y después el otro: lo mismo, aunque la primera página siga abierta"],
  ["agregan", "tres páginas a la vez que agregan: todo queda, una sola vez y sin pedazos a medias"],
  ["a-la-vez", "tres páginas a la vez que agregan, borran y corrigen: nada de lo que nadie borró se pierde"],
] as [Mundo, string][])
  test(`al azar, ${dice}`, async () => {
    const fallan: string[] = [];
    for (let s = DESDE; s < DESDE + CUANTAS; s++) {
      const { mal, historia, texto } = await unRato(s, clase);
      if (!mal.length) continue;
      fallan.push(`semilla ${s}: ${mal.join(" · ")}`);
      // (CUENTA=1 cuenta la primera paso a paso)
      if (process.env.CUENTA && fallan.length === 1) console.log([fallan[0], ...historia, `quedó: «${texto}»`].join("\n").replaceAll("\n\n", "⏎⏎"));
    }
    assert.deepEqual(fallan.slice(0, 6), [], `${fallan.length} de ${CUANTAS}`);
  });
