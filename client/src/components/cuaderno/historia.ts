// Deshacer y rehacer lo que se hace en una nota, como en Notas: por tandas (27-dic). Lo que se teclea seguido en un renglón se deshace
// junto, hasta una pausa de un segundo (o cada diez, si no se para); un renglón nuevo o quitado, un estilo o algo pegado, aparte.

const PAUSA = 1_000;
const TANDA = 10_000;
const PASOS = 100;

export class Historia<T> {
  private atras: T[] = [];
  private adelante: T[] = [];
  private tanda: { donde: string; empezo: number; ultima: number } | null = null;
  constructor(private ahora: () => number = Date.now) {}

  get puedeDeshacer() {
    return this.atras.length > 0;
  }
  get puedeRehacer() {
    return this.adelante.length > 0;
  }

  /** Se va a cambiar lo que había. `donde`: la casilla en la que se está tecleando (null: es un cambio aparte). */
  anotar(antes: T, donde: string | null) {
    const t = this.ahora();
    const { tanda } = this;
    const sigue = tanda?.donde === donde && t - tanda.ultima < PAUSA && t - tanda.empezo < TANDA;
    if (!sigue) this.atras = [...this.atras, antes].slice(-PASOS);
    this.tanda = donde ? { donde, empezo: sigue ? tanda.empezo : t, ultima: t } : null;
    this.adelante = [];
  }

  /** Lo de antes del último cambio (nada, si no hay). Lo de ahora queda para rehacerlo. */
  deshacer = (ahora: T) => this.pasar(this.atras, this.adelante, ahora);
  rehacer = (ahora: T) => this.pasar(this.adelante, this.atras, ahora);
  private pasar(de: T[], a: T[], ahora: T): T | undefined {
    const va = de.pop();
    if (va === undefined) return;
    a.push(ahora);
    this.tanda = null;
    return va;
  }
}
