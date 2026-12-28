// Cuánto tiempo estuvo la página a la vista y en uso, parte por parte (las reglas de la visita están en shared/ratos.ts).
// Sin nada de la página: quien lo usa (components/contar-visita.tsx) le dice cuándo se ve, cuándo la persona toca algo, en qué
// parte está y si hay algo sonando. Así se puede probar entero con un reloj de mentira (cronometro.test.ts).
import { LOTES_QUE_GUARDA, sumaDe, type Lote, type ParteRato, type Partes } from "@shared/ratos";

/** Sin tocar nada, cuánto se sigue contando: lo que se tarda en leer una pantalla larga. */
export const QUIETA_MS = 5 * 60_000;
/** Sin tocar nada, pero con un video o un audio corriendo: lo que dura un culto. */
export const SONANDO_MS = 3 * 60 * 60_000;
/** Sin tocar nada y sin poder saber si algo corre (la radio, un video de otra red): una hora. */
export const QUIZAS_MS = 60 * 60_000;
/** Cada cuánto hay que llamar a `contar`. */
export const PASO_MS = 10_000;
/** Si pasó mucho más que un paso, el equipo estuvo dormido: ese rato no se cuenta. */
const DORMIDO_MS = 4 * PASO_MS;

export type Mundo = {
  /** La hora, en milisegundos. */
  ahora: () => number;
  /** Con la persona quieta, a qué parte va el tiempo y hasta cuándo desde que tocó algo; `null` si no hay nada corriendo. */
  sigue: (parte: ParteRato) => { parte: ParteRato; tope: number } | null;
};

export class Cronometro {
  private parte: ParteRato | null = null;
  /** Lo que falta juntar en un aviso, en milisegundos; dónde y cuándo fue lo último contado. */
  private suma = new Map<ParteRato, number>();
  private ultima: { parte: ParteRato; fin: number } | null = null;
  /** Los avisos que el servidor todavía no confirmó. */
  private lotes: (Omit<Lote, "hace"> & { fin: number })[] = [];
  private n = 0;
  private corte: number;
  private toco: number;

  constructor(private readonly m: Mundo, private visible = true) {
    this.corte = this.toco = m.ahora();
  }

  /** Suma lo que pasó desde la última vez. Se llama cada pocos segundos y antes de cada cambio. */
  contar(): void {
    const ahora = this.m.ahora();
    const desde = this.corte;
    this.corte = ahora;
    if (!this.parte || !this.visible || ahora <= desde || ahora - desde > DORMIDO_MS) return;
    const quieta = this.toco + QUIETA_MS;
    this.anotar(this.parte, desde, Math.min(ahora, quieta));
    const corre = ahora > quieta ? this.m.sigue(this.parte) : null;
    if (corre) this.anotar(corre.parte, Math.max(desde, quieta), Math.min(ahora, this.toco + corre.tope));
  }

  private anotar(parte: ParteRato, desde: number, hasta: number) {
    if (hasta <= desde) return;
    this.suma.set(parte, (this.suma.get(parte) ?? 0) + hasta - desde);
    this.ultima = { parte, fin: hasta };
  }

  /** La persona tocó, escribió o se movió por la página. */
  tocar(): void {
    this.contar();
    this.toco = this.corte;
  }

  /** Cambió de parte (o salió a una página que no se cuenta: `null`). */
  ir(parte: ParteRato | null): void {
    this.tocar();
    this.parte = parte;
  }

  /** La página se escondió (otra aplicación, otra pestaña, la pantalla apagada) o volvió a verse. */
  ver(visible: boolean): void {
    this.contar();
    if (visible && !this.visible) this.toco = this.corte;
    this.visible = visible;
  }

  /** Lo que hay que avisar: lo de ahora y lo que no se confirmó. Lo que sobra de cada segundo queda para el siguiente. */
  sacar(): Lote[] {
    this.contar();
    const partes: Partes = {};
    for (const [p, ms] of this.suma) {
      const s = Math.floor(ms / 1000);
      if (!s) continue;
      partes[p] = s;
      this.suma.set(p, ms - s * 1000);
    }
    if (this.ultima && sumaDe(partes)) this.lotes.push({ n: ++this.n, partes, ...this.ultima });
    this.lotes = this.lotes.slice(-LOTES_QUE_GUARDA);
    return this.lotes.map(({ fin, ...l }) => ({ ...l, hace: Math.max(0, Math.round((this.corte - fin) / 1000)) }));
  }

  /** El servidor contestó: lo que iba hasta el aviso `n` ya está. */
  llego(n: number): void {
    this.lotes = this.lotes.filter((l) => l.n > n);
  }
}
