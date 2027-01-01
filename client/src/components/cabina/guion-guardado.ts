/**
 * El guion abierto y su guardado. Todo lo que cambia queda al instante en el aparato y, un momento después, en el servidor:
 * así no se pierde nada si se va la señal en medio del programa, y el mismo guion está en el teléfono y en la computadora.
 * Si otro aparato lo cambió a la vez, se juntan los dos cambios; si tocaron las mismas palabras, lo de aquí queda en una copia.
 */
import { useSyncExternalStore } from "react";
import { claveDeNota } from "@shared/cuaderno";
import { conTexto, juntar, marcasValidas, type Marca } from "@shared/cabina-guion";
import { equipo } from "@/lib/cuaderno-sin-enviar";
import { ESTE_EQUIPO } from "./puente";

export type GuionAbierto = { clave: string; titulo: string; fecha: string | null; texto: string; marcas: Marca[]; lugar: number; version: number };
export type GuionDeLista = { clave: string; titulo: string; fecha: string | null; version: number; actualizado: number; empieza: string; letras: number };
export type EstadoDeGuardado = "guardado" | "guardando" | "aqui" | "error";
/** Lo que queda en el aparato: el guion, el texto que tenía al salir del servidor y si falta mandarlo. */
type Copia = { g: GuionAbierto; base: string; falta: boolean };

const RUTA = "/api/radio/cabina/guiones";
const ESPERA = 900, REINTENTOS = [4000, 10_000, 30_000, 60_000];

class SinSesion extends Error {}
/** Un pedido a la web. Sin señal lanza TypeError; sin sesión, SinSesion. */
export async function pedir(ruta: string, metodo = "GET", cuerpo?: unknown): Promise<{ estado: number; datos: any }> {
  const r = await fetch(ruta, {
    method: metodo,
    credentials: "include",
    headers: { "X-Equipo": ESTE_EQUIPO, ...(cuerpo === undefined ? {} : { "Content-Type": "application/json" }) },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  if (r.status === 401) throw new SinSesion("Tu sesión se cerró. Entra otra vez.");
  const datos = r.status === 204 ? null : await r.json().catch(() => null);
  return { estado: r.status, datos };
}
export const mensajeDe = (datos: any, otro = "No se pudo. Prueba otra vez.") => (typeof datos?.message === "string" ? datos.message : otro);

export class Guardado {
  private copia: Copia | null = null;
  private estado: EstadoDeGuardado = "guardado";
  private oyentes = new Set<() => void>();
  private turno: ReturnType<typeof setTimeout> | undefined;
  private turnoLugar: ReturnType<typeof setTimeout> | undefined;
  private mandando = false;
  private intentos = 0;
  private foto: { g: GuionAbierto | null; estado: EstadoDeGuardado } = { g: null, estado: "guardado" };
  /** Algo que Luis tiene que saber (quedó una copia, se borró en otro aparato…). */
  avisar: (texto: string) => void = () => {};
  /** El guion cambió por fuera (otro aparato): quien lo muestra acomoda la vista. */
  alCambiarPorFuera: (antes: string, despues: string) => void = () => {};

  constructor(private cuenta: number) {}

  suscribir = (f: () => void) => {
    this.oyentes.add(f);
    return () => void this.oyentes.delete(f);
  };
  ver = () => this.foto;
  private contar(estado = this.estado) {
    this.estado = estado;
    this.foto = { g: this.copia?.g ?? null, estado };
    this.oyentes.forEach((f) => f());
  }

  private lugar = (clave: string) => `cabina:guion:${this.cuenta}:${clave}`;
  private leerCopia(clave: string): Copia | null {
    try {
      const c = JSON.parse(equipo.leer(this.lugar(clave)) ?? "null");
      return c && typeof c.g?.texto === "string" ? { ...c, g: { ...c.g, clave, marcas: marcasValidas(c.g.marcas, c.g.texto) } } : null;
    } catch {
      return null;
    }
  }
  private anotar() {
    if (this.copia) equipo.anotar(this.lugar(this.copia.g.clave), JSON.stringify(this.copia));
  }
  /** Los que están en el aparato: para verlos sin señal, y los que faltan por mandar. */
  enElEquipo(): (GuionDeLista & { falta: boolean })[] {
    const empieza = this.lugar("");
    return equipo.lugares().filter((l) => l.startsWith(empieza)).flatMap((l) => {
      const c = this.leerCopia(l.slice(empieza.length));
      return c ? [{ clave: c.g.clave, titulo: c.g.titulo, fecha: c.g.fecha, version: c.g.version, actualizado: 0, empieza: c.g.texto.slice(0, 160), letras: c.g.texto.length, falta: c.falta }] : [];
    });
  }
  olvidar(clave: string) {
    equipo.borrar(this.lugar(clave));
    if (this.copia?.g.clave === clave) {
      clearTimeout(this.turno);
      clearTimeout(this.turnoLugar);
      this.copia = null;
      this.contar("guardado");
    }
  }

  /** Empieza un guion (no espera al servidor). */
  crear(con: Partial<Pick<GuionAbierto, "titulo" | "fecha" | "texto" | "marcas">> = {}): string {
    this.soltar();
    const g: GuionAbierto = { clave: claveDeNota(), titulo: "", fecha: null, texto: "", marcas: [], lugar: 0, version: 0, ...con };
    this.copia = { g, base: "", falta: true };
    this.anotar();
    this.contar("aqui");
    this.programar(0);
    return g.clave;
  }

  /** Abre uno: al momento con lo que hay en el aparato y, al llegar, lo del servidor. */
  async abrir(clave: string): Promise<boolean> {
    if (this.copia?.g.clave === clave) return true;
    this.soltar();
    const aqui = this.leerCopia(clave);
    this.copia = aqui;
    this.contar(aqui?.falta ? "aqui" : "guardado");
    if (aqui?.falta) {
      this.programar(0);
      return true;
    }
    return (await this.traer(clave)) || !!aqui;
  }

  /** Lo que hay en el servidor, si aquí no falta nada por mandar. */
  async traer(clave = this.copia?.g.clave): Promise<boolean> {
    if (!clave) return false;
    try {
      const { estado, datos } = await pedir(`${RUTA}/${clave}`);
      if (this.copia && (this.copia.g.clave !== clave || this.copia.falta)) return true;
      if (estado === 404) {
        this.olvidar(clave);
        return false;
      }
      if (estado !== 200) return false;
      this.recibir(datos);
      return true;
    } catch {
      return false;
    }
  }
  private recibir(d: GuionAbierto) {
    const antes = this.copia?.g;
    // (el lugar de lectura de este aparato manda: es el que está leyendo)
    const g: GuionAbierto = { clave: d.clave, titulo: d.titulo, fecha: d.fecha, texto: d.texto, marcas: marcasValidas(d.marcas, d.texto), lugar: antes ? conTexto(antes, d.texto).lugar : d.lugar, version: d.version };
    this.copia = { g, base: g.texto, falta: false };
    this.anotar();
    this.contar("guardado");
    if (antes && antes.texto !== g.texto) this.alCambiarPorFuera(antes.texto, g.texto);
  }
  /** Avisaron que cambió en otro aparato. */
  cambioEnOtro(clave: string, version: number) {
    if (this.copia?.g.clave === clave && version > this.copia.g.version && !this.copia.falta && !this.mandando) void this.traer(clave);
  }

  cambiar(con: Partial<Omit<GuionAbierto, "clave" | "version" | "lugar">>) {
    if (!this.copia) return;
    let g = this.copia.g;
    if (con.texto != null) g = conTexto(g, con.texto);
    this.copia = { ...this.copia, falta: true, g: { ...g, ...con, ...(con.texto != null && !con.marcas ? { marcas: g.marcas } : {}) } };
    this.anotar();
    this.contar(this.estado === "guardado" ? "guardando" : this.estado);
    this.programar(ESPERA);
  }

  /** Por dónde va la lectura. No es un cambio del guion: va aparte y sin prisa. */
  vaPor(lugar: number) {
    if (!this.copia || this.copia.g.lugar === lugar) return;
    this.copia = { ...this.copia, g: { ...this.copia.g, lugar } };
    this.anotar();
    this.contar();
    clearTimeout(this.turnoLugar);
    this.turnoLugar = setTimeout(() => {
      const g = this.copia?.g;
      if (g?.version && !this.copia!.falta) void pedir(`${RUTA}/${g.clave}/lugar`, "PUT", { lugar: g.lugar }).catch(() => {});
    }, 1500);
  }

  private programar(ms: number) {
    clearTimeout(this.turno);
    this.turno = setTimeout(() => void this.mandar(), ms);
  }
  /** Ya mismo lo que falte (al salir de la página o al volver la señal). */
  apurar = () => {
    if (this.copia?.falta) this.programar(0);
  };
  private soltar() {
    clearTimeout(this.turnoLugar);
    if (this.copia?.falta) void this.mandar();
  }

  private async mandar(): Promise<void> {
    const c = this.copia;
    if (!c?.falta) return;
    if (this.mandando) return this.programar(300);
    this.mandando = true;
    this.contar("guardando");
    const { g } = c;
    const sigue = () => this.copia?.g.clave === g.clave;
    try {
      const { estado, datos } = await pedir(`${RUTA}/${g.clave}`, "PUT", g);
      this.intentos = 0;
      if (estado === 200) this.quedo(c, datos.version);
      else if (estado === 409) this.juntarCon(c, datos.guion);
      else if (estado === 404) {
        // lo borraron en otro aparato mientras aquí se escribía: lo de aquí sigue, como uno nuevo
        equipo.borrar(this.lugar(g.clave));
        const nuevo: Copia = { g: { ...(sigue() ? this.copia!.g : g), clave: claveDeNota(), version: 0 }, base: "", falta: true };
        equipo.anotar(this.lugar(nuevo.g.clave), JSON.stringify(nuevo));
        if (sigue()) {
          this.copia = nuevo;
          this.programar(0);
        }
      } else if (estado === 400) {
        this.avisar(mensajeDe(datos));
        if (sigue()) this.contar("error");
      } else throw new Error(String(estado));
    } catch (err) {
      if (err instanceof SinSesion) this.avisar(err.message);
      if (sigue()) this.contar("aqui");
      this.programar(REINTENTOS[Math.min(this.intentos++, REINTENTOS.length - 1)]);
    } finally {
      this.mandando = false;
    }
  }
  private quedo(c: Copia, version: number) {
    const igual = (a: GuionAbierto, b: GuionAbierto) => a.texto === b.texto && a.titulo === b.titulo && a.fecha === b.fecha && a.marcas === b.marcas;
    if (this.copia?.g.clave !== c.g.clave) {
      // ya se abrió otro: queda anotado que este llegó
      equipo.anotar(this.lugar(c.g.clave), JSON.stringify({ g: { ...c.g, version }, base: c.g.texto, falta: false }));
      return;
    }
    const falta = !igual(this.copia.g, c.g);
    this.copia = { g: { ...this.copia.g, version }, base: c.g.texto, falta };
    this.anotar();
    this.contar(falta ? "guardando" : "guardado");
    if (falta) this.programar(ESPERA);
  }
  private juntarCon(c: Copia, suyo: GuionAbierto) {
    const sigue = this.copia?.g.clave === c.g.clave, mio = sigue ? this.copia!.g : c.g;
    const marcasSuyas = marcasValidas(suyo.marcas, suyo.texto);
    // (si el texto no cambió aquí, lo que cambió fue el subrayado: el de aquí es el último)
    const juntos = mio.texto === c.base && suyo.texto === c.base ? { texto: mio.texto, marcas: mio.marcas } : juntar(c.base, mio, { texto: suyo.texto, marcas: marcasSuyas });
    const antes = mio.texto;
    if (!juntos) {
      const copia: Copia = { g: { ...mio, clave: claveDeNota(), titulo: `${mio.titulo || "Guion"} (copia)`, version: 0 }, base: "", falta: true };
      equipo.anotar(this.lugar(copia.g.clave), JSON.stringify(copia));
      void pedir(`${RUTA}/${copia.g.clave}`, "PUT", copia.g).then(({ estado, datos }) => {
        if (estado === 200) equipo.anotar(this.lugar(copia.g.clave), JSON.stringify({ g: { ...copia.g, version: datos.version }, base: copia.g.texto, falta: false }));
      }).catch(() => {});
      this.avisar("Cambiaste lo mismo en dos aparatos. Lo de este quedó en una copia, en tu lista de guiones.");
    }
    const g: GuionAbierto = { ...mio, ...(juntos ?? { texto: suyo.texto, marcas: marcasSuyas }), titulo: mio.titulo || suyo.titulo, lugar: conTexto(mio, juntos?.texto ?? suyo.texto).lugar, version: suyo.version };
    const queda: Copia = { g, base: suyo.texto, falta: !!juntos };
    equipo.anotar(this.lugar(g.clave), JSON.stringify(queda));
    if (!sigue) return;
    this.copia = queda;
    this.contar(queda.falta ? "guardando" : "guardado");
    if (antes !== g.texto) this.alCambiarPorFuera(antes, g.texto);
    if (queda.falta) this.programar(0);
  }

  /** Los guiones que quedaron sin mandar de otra vez. */
  async mandarPendientes(): Promise<void> {
    for (const x of this.enElEquipo().filter((e) => e.falta && e.clave !== this.copia?.g.clave)) {
      const c = this.leerCopia(x.clave);
      if (!c) continue;
      const r = await pedir(`${RUTA}/${x.clave}`, "PUT", c.g).catch(() => null);
      if (r?.estado === 200) equipo.anotar(this.lugar(x.clave), JSON.stringify({ g: { ...c.g, version: r.datos.version }, base: c.g.texto, falta: false }));
    }
  }
}

export const useGuardado = (g: Guardado) => useSyncExternalStore(g.suscribir, g.ver);
