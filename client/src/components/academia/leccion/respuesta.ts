// Cómo se guarda lo que el alumno escribe en «Para la vida» (27-dic): sin nada de la página ni del navegador, para poder probarlo
// entero (respuesta.test.ts). Lo conecta con la web lib/reflexion-sin-enviar.ts.
// - Cada página abierta de una lección (`Respuesta`) deja lo suyo en su propio lugar del aparato, con la cuenta, hasta que el
//   servidor contesta que lo tiene.
// - Si se cierra antes, lo manda cualquier página de la web (`Buzon`) o lo sigue la que abra esa lección.
// - El servidor reconoce lo que le llega dos veces. Esas cuentas, y cómo se junta lo de varios aparatos, están en shared/reflexion.ts.
import { LARGO_REFLEXION, TOPE_REFLEXION, leerEscrito, sumar, yaLlego, type Escrito, type Guardada, type Parte, type Version } from "@shared/reflexion";
import { REFLEXION } from "@/lib/cuaderno-sin-enviar";

/**
 * Lo que una página dejó en el aparato. `sabe`: lo último que le había contestado el servidor; `salio`: otra lo mandó por ella, y pudo
 * llegar. (Va siempre, aunque sea `false`: es una letra más que `true`, y así se puede marcar aunque ya no quede espacio.)
 */
type Quedo = Escrito & { sabe: Guardada; salio: boolean };
export type EstadoRespuesta = "" | "escribiendo" | "guardando" | "guardada" | "sin-conexion" | "error";

/** No llegó: con `estado` si contestó el servidor (y por qué, si no la acepta). `otraVez`: fue la conexión o el servidor, y sirve intentarlo de nuevo. */
export class NoLlegoReflexion extends Error {
  constructor(readonly estado: number, porque?: string) {
    super(porque || "No se pudo guardar.");
  }
  get otraVez() {
    return !this.estado || this.estado === 429 || this.estado >= 500;
  }
}

export type Entorno = {
  /** Donde queda lo que no llegó. `anotar` dice si pudo (sin espacio o sin permiso, no). */
  equipo: { leer(en: string): string | null; anotar(en: string, valor: string): boolean; borrar(en: string): void; lugares(): string[] };
  /** Falla con NoLlegoReflexion. */
  mandar(cuenta: number, leccion: string, q: Escrito): Promise<Guardada>;
  conInternet(): boolean;
  luego(ms: number, f: () => void): () => void;
  azar(): number;
};

/** El servidor pide un momento entre una y otra. */
const UN_MOMENTO = 1_600;
const ESPERA = 1_800;
const OTRA_VEZ = 15_000;
/** Con estas sin respuesta, no sale otra nueva: va de nuevo la última, y si ya había llegado el servidor la reconoce. */
const SIN_RESPUESTA = 6;
/** Lo que se puede seguir escribiendo cuando, junto lo de varios aparatos, ya se pasó de largo. */
const MARGEN = 500;

const lugar = (cuenta: number, leccion: string, pagina = "") => `${REFLEXION}${cuenta}:${leccion}:${pagina}`;
function entender(valor: string | null): Quedo | null {
  try {
    const q = JSON.parse(valor ?? "null");
    const e = leerEscrito(q);
    return e && { ...e, sabe: { texto: "", marcas: {}, vez: 0, ...q.sabe }, salio: q.salio === true };
  } catch {
    return null;
  }
}

/** El texto cambió con el cursor en él (llegó lo de otro aparato): dónde sigue, junto a las mismas letras. */
export function mismoLugar(antes: string, en: number, ahora: string): number {
  const [izq, der] = [antes.slice(0, en), antes.slice(en)];
  if (izq && ahora.startsWith(izq)) return en;
  if (ahora.endsWith(der)) return ahora.length - der.length;
  for (let k = Math.min(en, 40); k; k--) {
    const i = ahora.lastIndexOf(izq.slice(-k));
    if (i >= 0) return i + k;
  }
  return Math.min(en, ahora.length);
}

/** Lo que quedó en el aparato de las páginas que se cerraron. Hay uno por cada pestaña de la web. */
export class Buzon {
  /** Las páginas de lección abiertas en esta pestaña, por su clave: cada una manda lo suyo. */
  readonly abiertas = new Map<string, Respuesta>();
  /** Lo último que se sabe del servidor, de cada lección: la página puede tener una copia de antes. */
  readonly sabidas = new Map<string, Guardada>();
  /** Lo que otra pestaña quitó del aparato, porque ya llegó: la lección que esta tiene cargada puede no traerlo. */
  private quitadas = new Map<string, Quedo>();
  private cuenta = 0;
  private mandando = false;
  private otraVuelta = false;
  private parar = () => {};
  constructor(readonly e: Entorno) {}

  leer = (en: string) => entender(this.e.equipo.leer(en));
  anotar = (en: string, q: Quedo) => this.e.equipo.anotar(en, JSON.stringify(q));
  /** Se quita si sigue siendo esa versión: la página pudo seguir escribiendo. `vale`: llegó, o lo sigue otra página. */
  quitar(en: string, n: number, vale = true) {
    if (this.leer(en)?.n !== n) return;
    if (!vale) this.e.equipo.anotar(en, ""); // (las otras pestañas ven qué se quitó: esto ya no cuenta)
    this.e.equipo.borrar(en);
  }
  quedaron(cuenta: number, leccion: string): Quedo[] {
    const suyo = (en: string) => en.startsWith(lugar(cuenta, leccion));
    const ahi = this.e.equipo.lugares().filter(suyo).flatMap((en) => this.leer(en) ?? []);
    return [...[...this.quitadas.keys()].filter(suyo).map((en) => this.quitadas.get(en)!), ...ahi];
  }
  /** Otra pestaña quitó esto del aparato. */
  quitaronEnOtra(en: string, valor: string | null) {
    const q = en.startsWith(REFLEXION) ? entender(valor) : null;
    if (q) this.quitadas.set(en, q);
  }

  /** En el servidor hay esto: lo contestó al guardar o al completar la lección, o vino al cargarla. */
  supo(cuenta: number, leccion: string, hay: Guardada) {
    const en = lugar(cuenta, leccion);
    if (hay.vez >= (this.sabidas.get(en)?.vez ?? 0)) this.sabidas.set(en, hay);
    for (const r of this.abiertas.values()) if (r.esDe === en) r.llego(hay);
  }

  private momento = () => new Promise<void>((r) => void this.e.luego(UN_MOMENTO, r));
  async mandar(cuenta: number, leccion: string, q: Escrito): Promise<void> {
    const { pagina, n, texto, base, antes, primero } = q;
    const va = () => this.e.mandar(cuenta, leccion, { pagina, n, texto, base, antes, primero });
    const hay = await va().catch((e: NoLlegoReflexion) => {
      if (e.estado !== 429) throw e;
      return this.momento().then(va);
    });
    this.supo(cuenta, leccion, hay);
  }

  /** Manda lo que quedó de esa cuenta. Lo que no llega se intenta otra vez dentro de un rato. */
  async mandarTodo(cuenta: number): Promise<void> {
    this.parar();
    this.cuenta = cuenta;
    this.otraVuelta = true;
    if (this.mandando) return; // (al terminar da otra vuelta)
    this.mandando = true;
    let quedan = false;
    while (this.otraVuelta) {
      this.otraVuelta = quedan = false;
      const de = this.cuenta;
      const desde = `${REFLEXION}${de}:`;
      for (const en of this.e.equipo.lugares().filter((x) => x.startsWith(desde))) {
        const [leccion, pagina] = en.slice(desde.length).split(":");
        const q = this.abiertas.has(pagina) ? null : this.leer(en);
        if (!q) continue;
        if (!this.e.conInternet()) {
          quedan = true;
          break;
        }
        this.anotar(en, { ...q, salio: true }); // (si esa página sigue abierta en otra pestaña, así sabe que esto pudo llegar)
        try {
          await this.mandar(de, leccion, q);
          this.quitar(en, q.n);
        } catch (e) {
          quedan ||= (e as NoLlegoReflexion).otraVez;
        }
        await this.momento();
      }
    }
    this.mandando = false;
    if (quedan) this.parar = this.e.luego(30_000, () => void this.mandarTodo(this.cuenta));
  }
}

/** Una página abierta de la lección: lo que hay en el cuadro y cómo va su guardado. */
export class Respuesta {
  texto: string;
  estado: EstadoRespuesta = "";
  porque = "";
  /** Lo último cupo en el aparato. */
  cabe = true;
  /** Hasta cuántas letras se puede escribir. */
  tope = LARGO_REFLEXION;
  private vez = 0;
  private alCambiar = () => {};
  /** Para React (useSyncExternalStore): cambia cada vez que hay algo nuevo que pintar. */
  foto = () => this.vez;
  suscribir = (f: () => void) => {
    this.alCambiar = f;
    return () => void (this.alCambiar = () => {});
  };
  readonly pagina: string;
  readonly esDe: string;
  /** Cambia cada vez que cambia el texto: la misma versión es siempre el mismo texto. */
  private n = 1;
  /** Lo último que se sabe que tiene el servidor. */
  private sabe: Guardada;
  /** Lo que dejaron otras páginas y todavía no llega: va con lo de esta, que partió de ahí (`base`). */
  private primero: Parte[];
  private base: string;
  /** Lo de esta que salió sin saber si llegó, como quedaría el servidor si llega ahora. */
  private antes: Version[] = [];
  /** Lo que esta página tiene en el aparato. */
  private anotada: Version | null = null;
  private quedaron: Quedo[];
  private abierta = false;
  private enCamino = false;
  private parar = () => {};

  /** `trajo`: lo que vino en la lección. Si en el aparato quedó algo sin mandar, se sigue en eso. */
  constructor(private readonly buzon: Buzon, private readonly cuenta: number, private readonly leccion: string, trajo: Guardada) {
    this.esDe = lugar(cuenta, leccion);
    this.pagina = `p${buzon.e.azar().toString(36).slice(2, 10).padEnd(3, "0")}`; // (como la espera shared/reflexion.ts)
    this.quedaron = buzon.quedaron(cuenta, leccion);
    // (la lección se pudo pedir antes del último guardado)
    this.sabe = [buzon.sabidas.get(this.esDe) ?? trajo, ...this.quedaron.map((q) => q.sabe)].reduce((a, b) => (b.vez > a.vez ? b : a), trajo);
    // (primero la que ya había juntado lo de otras: escribió con eso en ese orden)
    const enOrden = [...this.quedaron].sort((a, b) => b.primero.length - a.primero.length);
    this.primero = enOrden.flatMap((q) => [...q.primero, { pagina: q.pagina, n: q.n, texto: q.texto, base: q.base, antes: q.antes }]);
    this.texto = this.base = this.conLoPrimero().texto;
    this.darMargen();
  }

  /** Lo que hay en el cuadro no es lo que contestó el servidor, o pudo llegarle algo que ya no está en el cuadro. */
  falta() {
    return this.texto !== this.sabe.texto || this.antes.length + this.primero.length > 0;
  }

  abrir() {
    this.abierta = true;
    this.buzon.abiertas.set(this.pagina, this);
    const de = this.quedaron;
    this.quedaron = [];
    if (de.length) {
      this.anotar();
      if (this.cabe) for (const q of de) this.buzon.quitar(this.en(q.pagina), q.n);
    }
    void this.guardar();
  }

  /** Se pasó a otra página: lo que falte queda en el aparato y lo manda el buzón. Si no cupo, sale de una vez. */
  cerrar() {
    this.abierta = false;
    this.parar();
    this.anotar();
    const sale = this.cabe ? Promise.resolve() : this.buzon.mandar(this.cuenta, this.leccion, this.escrito(this.version())).catch(() => {});
    this.buzon.abiertas.delete(this.pagina);
    void sale.then(() => this.buzon.mandarTodo(this.cuenta));
  }

  escribir(texto: string) {
    this.poner(texto);
    this.anotar();
    if (this.estado !== "sin-conexion" || this.buzon.e.conInternet()) this.estado = "escribiendo";
    this.despues(ESPERA);
    this.avisar();
  }

  /** Lo que se manda ahora. Desde aquí el servidor puede tenerlo. */
  sale(): Escrito {
    this.mirar();
    const va = this.antes.length < SIN_RESPUESTA ? this.version() : this.antes[this.antes.length - 1];
    this.pudoLlegar(va);
    this.anotar();
    return this.escrito(va);
  }

  /** En el servidor hay esto (`Buzon.supo`). */
  llego(hay: Guardada) {
    // de antes, o lo mismo. (Si ya tiene lo del cuadro y dice que es de antes, es que en la base se puso una copia vieja.)
    if (hay.vez <= this.sabe.vez && !(this.falta() && yaLlego(hay, this.pagina, this.n))) return;
    this.mirar();
    this.sabe = hay;
    const { pagina, base, antes } = this;
    const junto = this.conLoPrimero();
    const seria = (v: Version, i = antes.length) => sumar(junto, { ...v, pagina, base, antes: antes.slice(0, i) }).texto;
    const texto = seria(this.version());
    this.antes = antes.flatMap((v, i) => (yaLlego(hay, pagina, v.n) ? [] : [{ n: v.n, texto: seria(v, i) }]));
    this.base = junto.texto;
    this.poner(texto);
    this.darMargen();
    this.anotar();
    this.estado = this.falta() ? "escribiendo" : "guardada";
    if (this.falta()) this.despues(ESPERA);
    this.avisar();
  }

  guardar = async (): Promise<void> => {
    this.parar();
    if (this.enCamino || !this.falta()) return;
    const { conInternet } = this.buzon.e;
    this.enCamino = true;
    this.estado = conInternet() ? "guardando" : "sin-conexion";
    this.avisar();
    let espera = ESPERA;
    try {
      await this.buzon.mandar(this.cuenta, this.leccion, this.sale());
    } catch (e) {
      const { estado, otraVez, message } = e as NoLlegoReflexion;
      this.porque = message;
      this.estado = estado && conInternet() ? "error" : "sin-conexion";
      espera = otraVez ? OTRA_VEZ : 0;
      this.avisar();
    }
    this.enCamino = false;
    if (espera && this.falta()) this.despues(espera);
  };

  private avisar() {
    this.vez++;
    this.alCambiar();
  }
  private despues(ms: number) {
    this.parar();
    if (this.abierta) this.parar = this.buzon.e.luego(ms, () => void this.guardar());
  }
  private en = (pagina: string) => lugar(this.cuenta, this.leccion, pagina);
  private version = (): Version => ({ n: this.n, texto: this.texto });
  private escrito = (va: Version): Escrito => ({ pagina: this.pagina, ...va, base: this.base, antes: this.antes.filter((v) => v.n < va.n), primero: this.primero });
  /** Cómo queda el servidor con lo que dejaron otras páginas y no le había llegado. */
  private conLoPrimero(): Guardada {
    let hay = this.sabe;
    this.primero = this.primero.filter((p) => {
      const va = !yaLlego(this.sabe, this.pagina) && !yaLlego(hay, p.pagina, p.n);
      if (va) hay = sumar(hay, p);
      return va;
    });
    return hay;
  }
  private poner(texto: string) {
    if (texto === this.texto) return;
    this.texto = texto;
    this.n++;
  }
  private darMargen() {
    if (this.texto.length > this.tope) this.tope = Math.min(TOPE_REFLEXION, this.texto.length + MARGEN);
  }
  private pudoLlegar({ n, texto }: Version) {
    if (yaLlego(this.sabe, this.pagina, n) || this.antes.some((v) => v.n === n)) return;
    this.antes = [...this.antes, { n, texto }].sort((a, b) => a.n - b.n);
  }
  /** Si otra página mandó lo que esta dejó en el aparato, lo quitó o lo dejó dicho. */
  private mirar() {
    if (!this.anotada) return;
    const q = this.buzon.leer(this.en(this.pagina));
    if (!q || q.salio) this.pudoLlegar(q ?? this.anotada);
  }
  private anotar() {
    this.mirar();
    const va = this.version();
    if (this.falta()) {
      this.cabe = this.buzon.anotar(this.en(this.pagina), { ...this.escrito(va), sabe: this.sabe, salio: false });
      if (this.cabe) this.anotada = va;
      // (la que había sigue en el aparato, y otra página la puede mandar en cualquier momento)
      else if (this.anotada) this.pudoLlegar(this.anotada);
      return;
    }
    // (si no llegó, es que se borró o se deshizo antes de mandarlo)
    if (this.anotada) this.buzon.quitar(this.en(this.pagina), this.anotada.n, yaLlego(this.sabe, this.pagina, this.anotada.n));
    this.anotada = null;
    this.cabe = true;
  }
}
