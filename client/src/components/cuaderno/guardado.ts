// El guardado del cuaderno: lo que se escribe no se pierde ni se guarda dos veces, con señal o sin ella (27-dic).
//
// Aquí no hay nada de la página ni del navegador: lo que necesita (dónde anotar, el servidor, el reloj, la cuenta) lo recibe
// en `Entorno`. Por eso se prueba entero, con miles de cortes de mentira, en guardado.test.ts; la web lo arma en
// escritorio.ts. Las reglas:
// - Cada cambio se anota enseguida en el equipo y un momento después se manda. Lo anotado se borra solo cuando el servidor
//   contesta que lo tiene. Si no llega, se intenta otra vez: al volver la señal y, por si la red falla sin avisar, a los 5,
//   15 y 30 segundos y después cada minuto, aunque la nota ya se haya cerrado. Al abrir la web otra vez, se manda lo que quedó.
// - Una nota nueva lleva su clave: si llegó y se perdió la respuesta, al mandarla otra vez el servidor devuelve esa misma.
// - Se recuerdan las huellas de lo que el servidor puede tener por este equipo: el texto del que se partió y lo que se mandó
//   sin saber si llegó. Si el servidor dice «esta nota cambió» y lo que tiene es una de esas, no fue otro equipo: se sigue
//   sobre ella. Si además tiene algo sumado al final (un resaltado, un párrafo que se pasó desde otro equipo), quedan las dos
//   cosas. Si de verdad la cambió otro, no se pisa nada: lo de aquí queda como una «(copia de este equipo)» y se sigue
//   escribiendo en esa copia. Si la eliminó, lo de aquí sigue como una nota nueva.
// - Una lección tiene una nota: lo que se escribió sin señal, o se pasó con «Al cuaderno», se suma a la que ya haya.
// - Lo anotado es de una cuenta: si en el mismo teléfono entra otra persona, ni lo ve ni lo manda. Lo que se escribe antes de
//   saber de quién es la cuenta (la página acaba de abrirse, o no se había entrado) es de la primera que entre.
import {
  LIMITES, bloque, bloquesValidos, claveDeNota, extractoDe, idBloque, mismaNota, tituloLimpio, type BloqueCuaderno, type NotaCompleta, type NotaCreada,
} from "@shared/cuaderno";
import { SIN_ENVIAR } from "@/lib/cuaderno-sin-enviar";

export type EstadoGuardado = "guardado" | "guardando" | "pendiente" | "sin-conexion" | "conflicto" | "error";
/**
 * Lo que pasó con la nota en otro equipo mientras se escribía aquí. «copia»: la cambió, y esta es la copia con lo de aquí. «aparte»:
 * esta es la del otro equipo, y lo de aquí queda en una copia. «eliminada»: la eliminó, y lo de aquí sigue como una nota nueva.
 */
export type Paso = "copia" | "aparte" | "eliminada";

export type Entorno = {
  /** Donde se anota lo que falta mandar. `anotar` dice si pudo (sin espacio o sin permiso se manda igual, sin anotarlo). */
  equipo: { leer(en: string): string | null; anotar(en: string, valor: string): boolean; borrar(en: string): void; lugares(): string[] };
  /** Los dos fallan con `status` y `datos` si contestó el servidor, y sin `status` si no se llegó a él. */
  servidor: {
    crear(n: { titulo: string; bloques: BloqueCuaderno[]; materiaId: string | null; leccionId: string | null; clave: string; unica: boolean }): Promise<NotaCreada>;
    guardar(id: number, n: { titulo: string; bloques: BloqueCuaderno[]; version: number }): Promise<NotaCompleta>;
  };
  /** La cuenta que usa la página (null: no se sabe). */
  cuenta(): number | null;
  conInternet(): boolean;
  /** Hace algo dentro de un rato; devuelve cómo dejarlo sin efecto. */
  luego(ms: number, hacer: () => void): () => void;
  ahora(): number;
  /** El servidor ya tiene esto: para poner al día lo que la página había cargado. */
  alGuardar(n: NotaCompleta): void;
  /** La eliminaron en otro equipo: para quitarla de lo que la página había cargado. */
  alEliminar(n: Pick<NotaCompleta, "id" | "leccionId">): void;
};

/** Lo que queda en el equipo de una nota que el servidor todavía no tiene entera. */
type Anotada = {
  /** 0: el servidor todavía no contestó que la creó. */
  id: number;
  titulo: string;
  bloques: BloqueCuaderno[];
  /** La versión del servidor sobre la que se escribió. */
  version: number;
  /** Cuándo se escribió lo último. */
  cuando: number;
  conocidas?: string[];
  /** Ya se mandó crearla alguna vez, y no se sabe si llegó. */
  salio?: boolean;
  clave?: string | null;
  aparte?: boolean;
  leccionId?: string | null;
  leccionTitulo?: string | null;
  materiaId?: string | null;
  materiaTitulo?: string | null;
  /** (no se mandan con el texto: son para mostrarla, y para que al agregarle una etiqueta no se borren las demás) */
  fijada?: boolean;
  etiquetas?: string[];
  color?: NotaCompleta["color"];
};

/** Se manda un momento después del último cambio. */
const UN_MOMENTO = 900;
/** Entre un envío y el siguiente (el servidor frena los que van más pegados). */
const SEGUIDO = 350;
/** Si el servidor pide un momento. */
const FRENADA = 1_500;
/** Cuando no llega: cuánto se espera para intentar otra vez. */
const OTRA_VEZ = [5_000, 15_000, 30_000, 60_000];
/** Lo que quedó de antes espera un poco: si otra pestaña lo tiene abierto, lo manda ella. */
const DE_ANTES = 4_000;
const HUELLAS = 60;
/** Una nota con algo que por ahora está solo en este equipo. `porque`: lo que dijo el servidor si no la aceptó (no se guarda sola). */
export type SinEnviar = NotaCompleta & { porque: string | null };
const copiaDe = (titulo: string) => `${titulo} (copia de este equipo)`;
export const COPIA = copiaDe("").trim();

/**
 * Una nota nueva, todavía sin guardar (id 0): se abre al instante, como en Notas, y se crea en el servidor recién con lo
 * primero que se escribe. Si no se escribe nada, no queda ninguna nota vacía.
 */
export function notaNueva(extra: Partial<NotaCompleta> = {}): NotaCompleta {
  const ahora = new Date().toISOString();
  return {
    id: 0, titulo: "", extracto: "", materiaId: null, materiaTitulo: null, leccionId: null, leccionTitulo: null, etiquetas: [], color: null,
    fijada: false, actualizada: ahora, borrada: null, bloques: [bloque("texto")], version: 0, creada: ahora, clave: claveDeNota(), ...extra,
  };
}

type Escrito = Pick<NotaCompleta, "titulo" | "bloques">;
type Cual = Pick<NotaCompleta, "id" | "clave">;
const conAlgo = (b: BloqueCuaderno) => !!b.texto.trim() || !!b.ref?.trim() || b.t === "separador";
/** El título que escribió la persona (el que trae de su lección no cuenta). */
const tituloPropio = (n: Pick<NotaCompleta, "titulo" | "leccionTitulo">) => (n.titulo.trim() === n.leccionTitulo?.trim() ? "" : n.titulo.trim());
const tieneAlgo = (n: NotaCompleta) => !!tituloPropio(n) || n.bloques.some(conAlgo);
/** Al crearla sin título, el servidor le pone el de su lección. */
const comoSeCrea = (n: NotaCompleta): Escrito => ({ titulo: n.titulo.trim() ? n.titulo : n.leccionTitulo ?? "", bloques: n.bloques });

const sinBlancoAlFinal = (bs: BloqueCuaderno[]) => {
  let fin = bs.length;
  while (fin && bs[fin - 1].t === "texto" && !conAlgo(bs[fin - 1])) fin--;
  return bs.slice(0, fin);
};

/** Una huella corta de lo que dice una nota, tal como la deja el servidor: dos notas que dicen lo mismo tienen la misma. */
export function huella(n: Escrito): string {
  const v = bloquesValidos(sinBlancoAlFinal(n.bloques));
  const s = JSON.stringify([tituloLimpio(n.titulo), "bloques" in v ? v.bloques : n.bloques]);
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `${(b >>> 0).toString(36)}-${(a >>> 0).toString(36)}`;
}

const tituloDeCopia = (t: string) => {
  const limpio = t.trim() || "Nota";
  return limpio.endsWith(COPIA) ? limpio : copiaDe(limpio.slice(0, LIMITES.titulo - COPIA.length - 1).trim());
};
/** Los de `bloques` que no están en `donde`; si el id de uno ya se usa ahí con otro texto, va con uno nuevo. */
const losQueFaltan = (donde: BloqueCuaderno[], bloques: BloqueCuaderno[]) => {
  const ya = new Map(donde.map((b) => [b.id, b.texto]));
  return bloques.filter((b) => ya.get(b.id) !== b.texto).map((b) => (ya.has(b.id) ? { ...b, id: idBloque() } : b));
};
/** Lo que tiene `r` al final, después de algo que ya se conocía (nada, si es eso mismo). Sin respuesta: cambió otra cosa. */
function loSumado(conocidas: string[], r: NotaCompleta): BloqueCuaderno[] | undefined {
  for (let fin = r.bloques.length; fin >= Math.max(0, r.bloques.length - 40); fin--)
    if (conocidas.includes(huella({ titulo: r.titulo, bloques: r.bloques.slice(0, fin) }))) return r.bloques.slice(fin);
}
const caben = (n: Escrito, nuevos: BloqueCuaderno[]) =>
  n.bloques.length + nuevos.length <= LIMITES.bloques && JSON.stringify(n.bloques).length + JSON.stringify(nuevos).length < LIMITES.bytes;

/** Una nota que se está escribiendo, o que falta mandar aunque ya no se vea. */
export class NotaEnCurso {
  nota: NotaCompleta;
  estado: EstadoGuardado = "guardado";
  cuenta: number | null;
  /** Dónde está anotada en el equipo. */
  en: string;
  /** El lugar propio de esta página: dos pestañas que escriben en la misma nota no se pisan lo anotado. */
  private propio: string;
  /** Lo que dijo el servidor al no aceptarla (por ejemplo, que es demasiado larga): vale hasta que la acepte. */
  porque: string | null = null;
  /** Lo último quedó anotado en el equipo (sin espacio, no: se pierde si se cierra la página antes de que llegue). */
  private anotada = true;
  /** Hay algo escrito que el servidor todavía no confirmó. */
  falta = false;
  /** Quedó de antes en el equipo y nadie la abrió todavía. */
  deAntes = false;
  /** Va como otra nota aunque su lección ya tenga una (las copias). */
  aparte = false;
  /** Cuántas veces seguidas no se pudo mandar. */
  fallas = 0;
  /** Cuándo se escribió lo último. */
  cuando = 0;
  /** Las huellas de lo que el servidor puede tener y es anterior a lo de aquí. */
  private conocidas: string[];
  /** Es nueva y ya se mandó crearla: puede estar en el servidor aunque no haya contestado. */
  private salio = false;
  /** Qué hizo otro equipo con ella (se dice hasta que se siga escribiendo). */
  private paso: Paso | null = null;
  /** El número que tenía, si la eliminaron en otro equipo y lo de aquí sigue como una nueva. */
  era: number | null = null;
  /** Ya no cuenta: se sumó a otra, se borró o la mandó otra pestaña. */
  private fuera = false;
  private sumadaA: NotaEnCurso | null = null;
  private enCamino: Promise<void> | null = null;
  private quitarReloj: (() => void) | null = null;
  /** Cuánto esperar para el próximo envío (null: hasta que se escriba algo más o vuelva la señal). */
  private proxima: number | null = null;
  /** Le tocaba salir otra vez (se escribió algo más, volvió la señal) y el envío anterior todavía viajaba. */
  private leTocaba = false;
  private editores = new Set<(n: NotaCompleta) => void>();
  private oyentes = new Set<() => void>();
  /** Cuántas veces el texto cambió desde afuera (el servidor, otra nota de la lección): lo de antes ya no se puede deshacer. */
  private deAfuera = 0;
  private vista: { nota: NotaCompleta; estado: EstadoGuardado; deAfuera: number; porque: string | null; anotada: boolean; paso: Paso | null };

  constructor(private mesa: Escritorio, inicial: NotaCompleta) {
    this.nota = inicial.id || inicial.clave ? inicial : { ...inicial, clave: claveDeNota() };
    this.cuenta = mesa.entorno.cuenta();
    this.en = this.propio = mesa.lugar(this.cuenta);
    this.conocidas = inicial.id || tieneAlgo(inicial) ? [huella(inicial)] : [];
    this.vista = { nota: this.nota, estado: this.estado, deAfuera: 0, porque: null, anotada: true, paso: null };
  }

  /** De quién es. Si se abrió antes de saberse, es de la cuenta que resulte, y lo anotado pasa a un lugar suyo. */
  deQuien(): number | null {
    if (this.cuenta == null) {
      this.cuenta = this.mesa.entorno.cuenta();
      if (this.cuenta != null) {
        this.propio = this.mesa.lugar(this.cuenta);
        this.mudar();
      }
    }
    return this.cuenta;
  }

  /** Donde está ahora lo que se escribió en esta: en ella o en la que se sumó. */
  get donde(): NotaEnCurso {
    return this.sumadaA?.donde ?? this;
  }
  /** Está abierta en un editor. */
  get enUso() {
    return this.editores.size > 0;
  }
  /** El servidor tiene todo lo de aquí (o es nueva y no se escribió nada). */
  get quieta() {
    return !this.falta && !this.enCamino;
  }
  private get sinSenal() {
    return this.fallas > 0 && !this.mesa.entorno.conInternet();
  }
  /** Es nueva y no dice nada: no hay nada que crear (si ya se mandó con algo, sí se manda que ahora no dice nada). */
  private get enBlanco() {
    return !this.nota.id && !this.salio && !tieneAlgo(this.nota);
  }

  // ---- lo que usa la página
  suscribir = (f: () => void) => {
    this.oyentes.add(f);
    return () => {
      this.oyentes.delete(f);
    };
  };
  foto = () => this.vista;

  /** Un editor la abre; devuelve cómo soltarla. Al soltarla se manda lo que falte, y se sigue intentando aunque no se vea. */
  usar(alGuardar: (n: NotaCompleta) => void): () => void {
    this.editores.add(alGuardar);
    this.mesa.poner(this);
    if (this.deAntes) this.mudar();
    if (this.falta && !this.enCamino) this.programar(0);
    return () => {
      this.editores.delete(alGuardar);
      if (this.editores.size) return;
      if (this.falta) void this.mandar();
      else if (!this.enCamino) this.mesa.quitar(this);
    };
  }

  /** Cambia el título o los bloques: queda anotado en el equipo y se manda dentro de un momento. */
  cambiar = (f: (n: NotaCompleta) => NotaCompleta, espera = UN_MOMENTO) => {
    const nueva = f(this.nota);
    if (nueva === this.nota) return;
    this.nota = nueva;
    if (this.fuera) return this.avisar(this.estado);
    if (this.estado === "conflicto") this.paso = null;
    this.deQuien();
    if (this.deAntes) this.mudar();
    if (this.enBlanco && !this.enCamino) return this.limpiar();
    this.falta = true;
    this.cuando = Math.max(this.mesa.entorno.ahora(), this.cuando + 1);
    this.anotar();
    this.avisar(this.sinSenal ? "sin-conexion" : this.porque ? "error" : "pendiente");
    this.programar(espera);
  };

  /** Suma algo al final. */
  agregar(bloques: BloqueCuaderno[]) {
    this.deAfuera++;
    // (con el editor abierto se dejan también los renglones vacíos: en uno puede estar el cursor)
    this.cambiar((n) => ({ ...n, bloques: [...(!n.id && !tieneAlgo(n) ? [] : this.enUso ? n.bloques : sinBlancoAlFinal(n.bloques)), ...bloques] }), 0);
  }

  /** ¿Se puede seguir en esta al abrir `n`, que es lo que tiene el servidor? No, si allá cambió algo que aquí no se vio. */
  sirvePara(n: NotaCompleta) {
    return this.enUso || !!this.enCamino || !this.falta || this.nota.version >= n.version || !!loSumado([...this.conocidas, huella(this.nota)], n);
  }
  /** La página volvió a pedir lo que se ve y trajo `n`: ¿es otra, y se pasa a ella? En una copia se sigue: ahí está lo de aquí. */
  cedeA(n: NotaCompleta) {
    return this.quieta && !this.aparte && (n.id ? n.id !== this.nota.id : n.clave !== this.nota.clave);
  }
  /** La página trajo esta nota del servidor. Lo que se está escribiendo no se toca. */
  llega(n: NotaCompleta) {
    if (!n.id || n.id !== this.nota.id || n.version < this.nota.version) return;
    if (this.falta || this.enCamino || n.version === this.nota.version) {
      // (con la versión de antes: si de verdad la cambió otro equipo, el servidor lo dirá al guardar)
      this.nota = { ...n, titulo: this.nota.titulo, bloques: this.nota.bloques, version: this.nota.version };
    } else this.partirDe(n, n);
    this.avisar(this.estado);
  }

  /** Manda ahora lo que falte. No falla nunca: si no se puede, queda anotado y se intenta otra vez. */
  mandar(): Promise<void> {
    this.enCamino ??= this.enviar().finally(() => {
      this.enCamino = null;
      if (this.fuera) return;
      if (this.leTocaba) this.proxima = SEGUIDO;
      if (!this.falta) {
        if (!this.editores.size) this.mesa.quitar(this);
      } else if (!this.quitarReloj && this.proxima != null) this.programar(this.proxima);
    });
    return this.enCamino;
  }

  /** Manda lo que falte y espera un poco a que llegue, o a que se vea que ahora no se puede. Dice si ya está todo. */
  async alDia(): Promise<boolean> {
    const espera = (ms: number) => new Promise<void>((r) => this.mesa.entorno.luego(ms, r));
    const mandarla = async () => {
      for (let i = 0; i < 6 && !this.donde.quieta; i++) {
        const n = this.donde;
        if (i) await espera(n.proxima ?? 0);
        await n.mandar();
        if (n.proxima == null || n.proxima > FRENADA) break;
      }
    };
    await Promise.race([mandarla(), espera(4_000)]);
    return this.donde.quieta;
  }

  programar(ms: number) {
    this.parar();
    this.quitarReloj = this.mesa.entorno.luego(ms, () => {
      this.quitarReloj = null;
      this.leTocaba = !!this.enCamino;
      void this.mandar();
    });
  }
  private parar() {
    this.quitarReloj?.();
    this.quitarReloj = null;
  }
  avisar(estado: EstadoGuardado) {
    this.estado = estado;
    this.vista = { nota: this.nota, estado, deAfuera: this.deAfuera, porque: this.porque, anotada: this.anotada, paso: this.paso };
    for (const f of [...this.oyentes]) f();
    this.mesa.alCambiar();
  }
  /** Es la de otro equipo, que la cambió: lo que se había escrito aquí falta mandar, y va a quedar en una copia. */
  quedaAparte() {
    this.paso = "aparte";
    this.avisar("conflicto");
  }

  // ---- lo que queda en el equipo
  private anotar(): boolean {
    const { id, titulo, bloques, version, clave, leccionId, leccionTitulo, materiaId, materiaTitulo, fijada, etiquetas, color } = this.nota;
    const a: Anotada = {
      id, titulo, bloques, version, cuando: this.cuando, conocidas: this.conocidas, salio: this.salio || undefined, clave, aparte: this.aparte || undefined,
      leccionId, leccionTitulo, materiaId, materiaTitulo, fijada, etiquetas, color,
    };
    return (this.anotada = this.mesa.entorno.equipo.anotar(this.en, JSON.stringify(a)));
  }
  private desanotar() {
    // (si otra pestaña siguió escribiendo ahí, eso no se borra)
    if ((this.mesa.leer(this.en)?.cuando ?? Infinity) <= this.cuando) this.mesa.entorno.equipo.borrar(this.en);
  }
  /** Lo anotado pasa al lugar propio de esta nota (la pestaña que lo anotó antes puede seguir abierta). */
  mudar() {
    const viejo = this.en;
    this.deAntes = false;
    this.en = this.propio;
    if (viejo === this.en || !this.falta) return;
    const { equipo } = this.mesa.entorno;
    const loDeAntes = this.mesa.leer(viejo)?.cuando === this.cuando ? equipo.leer(viejo) : null;
    if (this.anotar()) {
      if (loDeAntes != null) equipo.borrar(viejo);
      return;
    }
    if (loDeAntes == null) return;
    // (en los dos lugares a la vez no cabe: se deja libre el de antes, y si ni así cabe, sigue en ese)
    equipo.borrar(viejo);
    if (this.anotar()) return;
    this.anotada = equipo.anotar(viejo, loDeAntes);
    this.en = viejo;
  }
  private limpiar() {
    this.falta = false;
    this.fallas = 0;
    this.porque = null;
    this.parar();
    this.desanotar();
    this.avisar("guardado");
  }
  /** Deja de contar (se sumó a otra, se borró o la sigue otra pestaña). */
  retirarse() {
    this.fuera = true;
    this.falta = false;
    this.parar();
    this.desanotar();
    this.mesa.quitar(this);
  }
  /** Toma lo que había quedado anotado en el equipo, en `en`. */
  tomar(a: Anotada, en: string) {
    const { titulo, bloques, version, clave = null, leccionId = null, leccionTitulo = null, materiaId = null, materiaTitulo = null, fijada = false, etiquetas = [], color = null } = a;
    this.nota = { ...this.nota, id: a.id, titulo, bloques, version, clave, leccionId, leccionTitulo, materiaId, materiaTitulo, fijada, etiquetas, color };
    // (lo anotado también cuenta: lo pudo mandar otra pestaña)
    this.conocidas = [...new Set([...(a.conocidas ?? []), huella(a.id ? a : comoSeCrea(this.nota))])];
    this.salio = !!a.salio;
    this.aparte = !!a.aparte;
    this.cuando = a.cuando;
    this.en = en;
    this.falta = true;
    this.avisar("pendiente");
  }

  // ---- mandarla
  private async enviar(): Promise<void> {
    const { entorno } = this.mesa;
    this.parar();
    this.proxima = null;
    this.leTocaba = false;
    if (!this.falta || this.fuera) return;
    // (entró otra persona en este equipo: espera a que vuelva la suya)
    if (this.deQuien() !== entorno.cuenta()) {
      this.porque = null;
      return this.avisar("error");
    }
    if (this.deAntes && !this.sigueAnotada()) return;
    const foto = this.nota;
    if (this.enBlanco) return this.limpiar();
    if (!this.sinSenal && !this.porque) this.avisar("guardando");
    try {
      if (foto.id) await this.guardar(foto);
      else await this.crear(foto);
      this.fallas = 0;
      this.proxima = foto.id ? SEGUIDO : 0;
      if (!this.fuera) this.mesa.alCambiar();
    } catch (e) {
      if (this.fuera) return;
      const status = (e as { status?: number })?.status;
      const pasajera = status === undefined || status >= 500 || status === 429;
      this.fallas++;
      const frenada = status === 429 && this.fallas === 1;
      this.porque = pasajera ? null : (e as Error).message || null;
      this.proxima = frenada ? FRENADA : pasajera ? OTRA_VEZ[Math.min(this.fallas, OTRA_VEZ.length) - 1] : null;
      this.avisar(frenada ? "pendiente" : status === undefined || !entorno.conInternet() ? "sin-conexion" : "error");
    }
  }

  /** Justo antes de mandar lo que quedó de antes: si ya no está anotado, lo mandó otra pestaña; si cambió, vale lo último. */
  private sigueAnotada(): boolean {
    const a = this.mesa.leer(this.en);
    if (!a) this.retirarse();
    else if (a.cuando !== this.cuando) this.tomar(a, this.en);
    return !!a;
  }
  /** Anota la huella de lo que va a salir y devuelve las que ya se conocían. */
  private alSalir(h: string): string[] {
    const antes = this.conocidas;
    // (si el navegador ya sabe que no hay internet, no puede llegar: no hace falta recordarla)
    if (this.mesa.entorno.conInternet()) {
      this.salio = true;
      if (!antes.includes(h)) this.conocidas = antes.length < HUELLAS ? [...antes, h] : [...antes.slice(0, HUELLAS / 2), ...antes.slice(1 - HUELLAS / 2), h];
    }
    this.anotar();
    return antes;
  }

  private async guardar(foto: NotaCompleta) {
    const h = huella(foto);
    const antes = this.alSalir(h);
    let r: NotaCompleta;
    try {
      r = await this.mesa.entorno.servidor.guardar(foto.id, { titulo: foto.titulo, bloques: foto.bloques, version: foto.version });
    } catch (e) {
      const { status, datos } = e as { status?: number; datos?: { papelera?: boolean; conflicto?: boolean; nota?: NotaCompleta | null } };
      if (this.fuera) return;
      // la eliminaron en otro equipo: lo escrito aquí sigue como una nota nueva
      if (status === 404 || (status === 409 && (datos?.papelera || (datos?.conflicto && !datos.nota)))) return this.laEliminaron(foto.id);
      if (status !== 409 || !datos?.nota) throw e;
      r = datos.nota;
      if (huella(r) !== h) return this.alCruzarse(r, antes);
      // (había llegado y se perdió la respuesta)
    }
    if (!this.fuera) this.confirmar(r, foto);
  }

  private async crear(foto: NotaCompleta) {
    const va = comoSeCrea(foto);
    const h = huella(va);
    const antes = this.alSalir(h);
    const { hallada, ...r } = await this.mesa.entorno.servidor.crear({
      ...va, materiaId: foto.materiaId, leccionId: foto.leccionId, clave: foto.clave!, unica: !!foto.leccionId && !this.aparte,
    });
    if (this.fuera) return;
    if (hallada === "leccion") return this.entrarEn(r);
    // (si ya estaba, es que había llegado y se perdió la respuesta)
    if (!hallada || huella(r) === h) this.confirmar(r, foto);
    // (llegó, y en otro equipo la cambiaron y la eliminaron: lo de aquí sigue como una nota nueva)
    else if (r.borrada) this.laEliminaron(r.id);
    else this.alCruzarse(r, antes);
  }

  /** El servidor la tiene. Lo que se escribió mientras viajaba sigue aquí y se manda enseguida. */
  private confirmar(r: NotaCompleta, foto: NotaCompleta) {
    const siguio = this.nota.titulo !== foto.titulo || this.nota.bloques !== foto.bloques;
    this.nota = { ...r, titulo: this.nota.titulo, bloques: this.nota.bloques };
    this.conocidas = [huella(r)];
    this.fallas = 0;
    this.porque = null;
    this.falta = siguio;
    if (siguio) this.anotar();
    else this.desanotar();
    this.avisar(siguio ? "pendiente" : this.paso ? "conflicto" : "guardado");
    this.mesa.guardada(r);
    for (const f of [...this.editores]) f(r);
  }
  /** Desde aquí se escribe sobre `r`, que es lo que tiene el servidor, con este texto. */
  private partirDe(r: NotaCompleta, texto: Escrito) {
    if (texto.bloques !== this.nota.bloques) this.deAfuera++;
    this.nota = { ...r, titulo: texto.titulo, bloques: texto.bloques };
    this.conocidas = [huella(r)];
    this.porque = null;
  }
  private seguir() {
    // (si mientras viajaba otra pestaña siguió escribiendo en lo que se había anotado, la sigue ella)
    if (this.deAntes && this.mesa.leer(this.en)?.cuando !== this.cuando) return this.retirarse();
    this.anotar();
    this.avisar("pendiente");
  }
  /**
   * El servidor tiene otra cosa. Si es algo que mandó este equipo antes, o eso con algo sumado al final, lo de aquí va encima, con lo
   * que se sumó. Si la cambió otro, lo de aquí sigue como una nota aparte.
   */
  private alCruzarse(r: NotaCompleta, antes: string[]) {
    const sumado = loSumado(antes, r);
    const nuevos = sumado && losQueFaltan(this.nota.bloques, sumado);
    if (!nuevos || !caben(this.nota, nuevos)) return this.volverCopia();
    this.partirDe(r, { titulo: this.nota.titulo, bloques: nuevos.length ? [...this.nota.bloques, ...nuevos] : this.nota.bloques });
    this.seguir();
  }
  private volverNueva(paso: Paso, titulo: string) {
    this.paso = paso;
    this.nota = { ...this.nota, id: 0, version: 0, clave: claveDeNota(), titulo, fijada: false, borrada: null, etiquetas: [] };
    this.conocidas = [];
    this.salio = false;
    this.porque = null;
    this.seguir();
  }
  /** Otro equipo la cambió: lo de aquí sigue como una nota aparte, sin pisar nada. */
  private volverCopia() {
    this.aparte = true;
    this.volverNueva("copia", tituloDeCopia(this.nota.titulo));
  }
  /** La eliminaron en otro equipo: lo de aquí sigue como una nota nueva. */
  private laEliminaron(id: number) {
    this.era = id;
    this.mesa.eliminada({ ...this.nota, id });
    this.volverNueva("eliminada", this.nota.titulo);
  }

  // ---- la nota de una lección
  /** Lo que hay que sumarle a la nota `n` para que no falte nada de esta. */
  private paraSumar(n: NotaCompleta): BloqueCuaderno[] {
    const ya = new Map(n.bloques.map((b) => [b.id, b.texto]));
    const nuevos = losQueFaltan(n.bloques, this.enUso ? this.nota.bloques : this.nota.bloques.filter(conAlgo));
    const titulo = tituloPropio(this.nota).slice(0, LIMITES.titulo);
    const deTitulo = `t${(this.nota.clave ?? "").slice(0, 14)}`;
    if (!titulo || titulo === n.titulo.trim() || titulo === ya.get(deTitulo)) return nuevos;
    return [{ id: ya.has(deTitulo) ? idBloque() : deTitulo, t: "titulo", texto: titulo }, ...nuevos];
  }
  /** La lección ya tenía su nota: lo de aquí se suma al final de esa. */
  private entrarEn(r: NotaCompleta) {
    const abierta = this.enUso ? undefined : this.mesa.otra(this, r.id);
    if (abierta) {
      abierta.llega(r);
      return abierta.sumar(this);
    }
    const nuevos = this.paraSumar(r);
    // (si no entra todo, queda como otra nota de la lección)
    if (!caben(r, nuevos)) this.aparte = true;
    else this.partirDe(r, { titulo: r.titulo, bloques: [...sinBlancoAlFinal(r.bloques), ...nuevos] });
    this.seguir();
  }
  /** Suma al final lo que se escribió en otra nota de la misma lección que no había llegado al servidor. */
  sumar(otra: NotaEnCurso) {
    const nuevos = otra.paraSumar(this.nota);
    if (!caben(this.nota, nuevos)) {
      otra.aparte = true;
      return otra.programar(SEGUIDO);
    }
    if (nuevos.length) this.agregar(nuevos);
    otra.sumadaA = this;
    otra.retirarse();
  }
}

/** Las notas que se están escribiendo y las que faltan mandar. */
export class Escritorio {
  private notas = new Set<NotaEnCurso>();
  private oyentes = new Set<() => void>();
  private porMandar: { nota: NotaCompleta; porque: string | null }[] = [];
  private lista: SinEnviar[] = [];
  private avisada: SinEnviar[] = [];
  /** Lo último que el servidor confirmó de cada nota en esta página. */
  private confirmadas = new Map<number, NotaCompleta>();

  constructor(readonly entorno: Entorno) {}

  /** La nota para escribir en ella: con lo que haya quedado de ella en este equipo sin mandar. */
  abrir(laDeLaPagina: NotaCompleta): NotaEnCurso {
    // (la página pudo pedirla justo antes de que llegara lo que faltaba mandar: vale lo último que se confirmó)
    const ultima = this.confirmadas.get(laDeLaPagina.id);
    const inicial = ultima && ultima.version > laDeLaPagina.version ? ultima : laDeLaPagina;
    const { id, clave, leccionId } = inicial;
    this.traer((a) => mismaNota(a, inicial) || (!!leccionId && a.leccionId === leccionId));
    // (el lugar de antes del 27-dic: no decía de qué cuenta era, así que se recupera recién al abrir esa nota)
    const deAntes = id ? this.leer(`cuaderno:pendiente:${id}`) : null;
    if (deAntes) this.deAnotada({ ...deAntes, id, clave, leccionId, leccionTitulo: inicial.leccionTitulo }, `cuaderno:pendiente:${id}`).programar(DE_ANTES);

    const suyas = [...this.notas].filter((x) => mismaNota(x.nota, inicial));
    // (si la página cree que la lección no tiene nota, se sigue en la que se escribió ahí o a la que se pasó algo, que falta mandar;
    // si todavía muestra una que eliminaron en otro equipo, en la nueva con lo de aquí)
    let n = suyas.find((x) => x.sirvePara(inicial)) ?? (id ? [...this.notas].find((x) => x.era === id) : leccionId ? this.deLeccion(leccionId) : undefined);
    if (n) n.llega(inicial);
    else {
      n = this.poner(new NotaEnCurso(this, inicial));
      if (suyas.length) n.quedaAparte();
    }
    if (id && leccionId) for (const b of this.borradoresDe(leccionId)) if (b !== n && !b.enUso) n.sumar(b);
    return n;
  }

  /** La nota que se está escribiendo en esta página, si es esa. */
  abierta = (cual: Cual) => [...this.notas].find((n) => mismaNota(n.nota, cual));

  /**
   * Suma algo al final de la nota de una lección, sin abrirla. Queda enseguida en este equipo: en la que está abierta o falta mandar o,
   * si no hay, en `nueva`, que al llegar se suma a la que tenga la lección, aunque en otro equipo haya cambiado. Devuelve en cuál quedó.
   */
  sumarALeccion(nueva: NotaCompleta, bloques: BloqueCuaderno[]): NotaEnCurso {
    const leccionId = nueva.leccionId!;
    this.traer((a) => a.leccionId === leccionId);
    const n = this.deLeccion(leccionId) ?? this.abrir(nueva);
    n.agregar(bloques);
    return n;
  }

  /** Manda lo que falte: lo que se está escribiendo, ya; lo que quedó de antes en el equipo, en un momento. */
  mandarTodo() {
    this.traer(() => true);
    this.mias().forEach((n, i) => n.programar((n.deAntes ? DE_ANTES : 0) + 2 * SEGUIDO * i));
    this.alCambiar();
  }
  /** La página se esconde o se cierra: sale ya lo último que se escribió. */
  alEsconderse() {
    for (const n of this.mias()) if (!n.deAntes) void n.mandar();
  }

  /** La eliminaron en otro equipo. */
  eliminada(n: Pick<NotaCompleta, "id" | "leccionId">) {
    this.confirmadas.delete(n.id);
    this.entorno.alEliminar(n);
  }
  /** Se recuperó de Eliminadas: vuelve a ser una nota, aparte de la nueva en la que se haya seguido. */
  recuperada(id: number) {
    for (const n of this.notas) if (n.era === id) n.era = null;
  }

  /**
   * La que se ve se eliminó aquí: lo que faltaba guardar de ella ya no cuenta. Si otro equipo la había cambiado y lo de aquí iba a
   * quedar en una copia, eso no se veía ni se eliminó: sigue faltando mandar, y queda como una nota nueva.
   */
  olvidar(vista: NotaEnCurso) {
    vista.retirarse();
    this.confirmadas.delete(vista.nota.id);
  }

  /** Las notas con algo que por ahora está solo en este equipo (las más recientes primero; la misma lista mientras no cambie). */
  sinEnviar = (): SinEnviar[] => {
    const ns = this.mias().filter((n) => n.fallas > 0 || n.deAntes).sort((a, b) => b.cuando - a.cuando);
    if (ns.length !== this.porMandar.length || ns.some((n, i) => n.nota !== this.porMandar[i].nota || n.porque !== this.porMandar[i].porque)) {
      this.porMandar = ns.map(({ nota, porque }) => ({ nota, porque }));
      this.lista = ns.map((n) => ({ ...n.nota, extracto: extractoDe(n.nota.bloques), actualizada: new Date(n.cuando).toISOString(), porque: n.porque }));
    }
    return this.lista;
  };
  suscribir = (f: () => void) => {
    this.oyentes.add(f);
    return () => {
      this.oyentes.delete(f);
    };
  };
  alCambiar() {
    if (this.sinEnviar() === this.avisada) return;
    this.avisada = this.lista;
    // (después: una nota se puede abrir mientras la página se está dibujando)
    void Promise.resolve().then(() => {
      for (const f of [...this.oyentes]) f();
    });
  }

  // ---- lo que usan las notas
  private prefijo = (cuenta: number | null) => `${SIN_ENVIAR}${cuenta ?? 0}:`;
  lugar = (cuenta: number | null) => `${this.prefijo(cuenta)}${claveDeNota()}`;
  otra = (n: NotaEnCurso, id: number) => [...this.notas].find((x) => x !== n && x.nota.id === id);
  poner(n: NotaEnCurso) {
    this.notas.add(n);
    return n;
  }
  quitar(n: NotaEnCurso) {
    this.notas.delete(n);
    this.alCambiar();
  }
  /** El servidor contestó que la nota quedó así. Devuelve lo último que se sabe de ella: esa respuesta pudo tardar y ser de antes. */
  guardada(r: NotaCompleta): NotaCompleta {
    const ultima = this.confirmadas.get(r.id);
    if (ultima && ultima.version > r.version) return ultima;
    this.confirmadas.set(r.id, r);
    this.entorno.alGuardar(r);
    return r;
  }
  leer(en: string): Anotada | null {
    try {
      const a = JSON.parse(this.entorno.equipo.leer(en) ?? "null");
      return a && typeof a.titulo === "string" && Array.isArray(a.bloques) ? { ...a, id: Number(a.id) || 0, version: Number(a.version) || 0, cuando: Number(a.cuando) || 0 } : null;
    } catch {
      return null;
    }
  }

  /** Las que faltan mandar de la cuenta que está usando la página. */
  private mias() {
    const cuenta = this.entorno.cuenta();
    return [...this.notas].filter((n) => n.falta && n.deQuien() === cuenta);
  }
  private deAnotada(a: Anotada, en: string) {
    const n = this.poner(new NotaEnCurso(this, notaNueva()));
    n.deAntes = true;
    n.tomar(a, en);
    return n;
  }
  /** Trae al escritorio lo que quedó anotado de esta cuenta y lo pone a mandar (en un momento: si otra pestaña lo tiene abierto, lo manda ella). */
  private traer(cuales: (a: Anotada) => boolean) {
    const cuenta = this.entorno.cuenta();
    const aqui = new Set([...this.notas].map((n) => n.en));
    let i = 0;
    for (const en of this.entorno.equipo.lugares()) {
      const sinDueno = en.startsWith(this.prefijo(null));
      if (aqui.has(en) || !(sinDueno || en.startsWith(this.prefijo(cuenta)))) continue;
      const a = this.leer(en);
      if (!a || !cuales(a)) continue;
      const n = this.deAnotada(a, en);
      if (sinDueno && cuenta != null) n.mudar();
      n.programar(DE_ANTES + 2 * SEGUIDO * i++);
    }
  }
  /** La de una lección que está en el escritorio (las copias no): la que está abierta, la que ya tiene el servidor o la última. */
  private deLeccion(leccionId: string): NotaEnCurso | undefined {
    const cuenta = this.entorno.cuenta();
    return [...this.notas]
      .filter((n) => !n.aparte && n.nota.leccionId === leccionId && n.deQuien() === cuenta)
      .sort((a, b) => Number(b.enUso) - Number(a.enUso) || Number(!!b.nota.id) - Number(!!a.nota.id) || b.cuando - a.cuando)[0];
  }
  /** Lo que se escribió en una lección como nota nueva y todavía no llegó (lo último, primero). */
  private borradoresDe(leccionId: string): NotaEnCurso[] {
    return this.mias().filter((n) => !n.nota.id && !n.aparte && n.nota.leccionId === leccionId).sort((a, b) => b.cuando - a.cuando);
  }
}
