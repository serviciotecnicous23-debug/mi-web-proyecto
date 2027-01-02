/**
 * La banda sonora de Jerusalén en línea: pistas grabadas (compuestas con ACE-Step, instrumentales y propias) para
 * cada lugar y cada juego, en `client/public/musica/<pista>.m4a`.
 *
 * - Cada mundo dice DÓNDE está el jugador (`lugar`): el templo, la zona de la ciudad, la casa, el huerto o un
 *   edificio. Las ventanas y los juegos piden su música ENCIMA (`encima`): «¿Quién es sabio?», el aula, el
 *   patio y cada juego (con el evento `jer-musica`). Suena lo de encima si hay; si no, lo del lugar.
 * - Suena con elementos <audio> (se descargan de a poco y no ocupan memoria) conectados a la música del juego:
 *   respeta «Música», la radio del ministerio y el volumen elegido.
 * - Pasa de una pista a otra con un cruce suave y parejo (sin bajón en medio), y al acabarse una alterna con sus otras
 *   variantes, así la vuelta no se nota. Cada visita empieza por una variante distinta, y al volver pronto a un lugar
 *   la pista sigue donde iba.
 */

export type LugarMusica =
  | "portada"
  | "templo-dia"
  | "templo-noche"
  | "ciudad-dia"
  | "ciudad-noche"
  | "mercado"
  | "barrio"
  | "casa"
  | "huerto"
  | "siervos"
  | "escuela"
  | "palacio"
  | "camara"
  | "aula"
  | "examen"
  | "sabio-tema"
  | "sabio-suspenso"
  | "patio"
  | "juegos-mesa"
  | "juegos-grupo"
  | "juegos-rapidos"
  | "juegos-fiesta"
  | "fiesta"
  | "amenaza"
  | "pascua";

/** Las pistas de cada lugar (los archivos, sin la extensión). Las que más se oyen tienen varias variantes. */
export const PISTAS: Record<LugarMusica, string[]> = {
  portada: ["portada-2"],
  "templo-dia": ["templo-dia-1", "templo-dia-3", "templo-dia-4"],
  "templo-noche": ["templo-noche-2", "templo-noche-3"],
  "ciudad-dia": ["ciudad-dia-1", "ciudad-dia-3", "ciudad-dia-4"],
  "ciudad-noche": ["ciudad-noche-2", "ciudad-noche-3"],
  mercado: ["mercado-2", "mercado-3"],
  barrio: ["barrio-2", "barrio-3", "barrio"],
  casa: ["casa-2", "casa-3"],
  huerto: ["huerto-2", "huerto-3"],
  siervos: ["siervos-2", "siervos"],
  escuela: ["escuela-2", "escuela"],
  palacio: ["palacio-2", "palacio"],
  camara: ["camara"],
  aula: ["aula-2", "aula"],
  examen: ["examen-2"],
  "sabio-tema": ["sabio-tema-2", "sabio-tema"],
  "sabio-suspenso": ["sabio-suspenso"],
  patio: ["patio-3", "patio-4", "patio-2"],
  "juegos-mesa": ["juegos-mesa-2", "juegos-mesa-3", "juegos-mesa"],
  "juegos-grupo": ["juegos-grupo-2", "juegos-grupo"],
  "juegos-rapidos": ["juegos-rapidos-2"],
  "juegos-fiesta": ["juegos-fiesta"],
  fiesta: ["fiesta-2", "fiesta-3"],
  amenaza: ["amenaza"],
  pascua: ["pascua-2", "pascua-3"],
};

/**
 * Dónde termina de verdad la música de las primeras grabaciones, en segundos: después traen un rato de silencio, y el
 * cruce con la siguiente empieza antes de llegar ahí. Las nuevas ya vienen recortadas.
 */
export const TERMINA: Readonly<Record<string, number>> = {
  amenaza: 92.7,
  aula: 115.6,
  barrio: 116.9,
  camara: 103.9,
  "ciudad-dia-1": 120.3,
  escuela: 94.4,
  "juegos-fiesta": 103.5,
  "juegos-grupo": 115.5,
  "juegos-mesa": 112.3,
  palacio: 112.6,
  "patio-2": 110.8,
  "sabio-suspenso": 90.3,
  "sabio-tema": 98.4,
  siervos: 114.4,
  "templo-dia-1": 124.1,
};
/** Hasta qué segundo suena una pista que dura `dura`. */
export const finDePista = (pista: string, dura: number) => Math.min(dura, TERMINA[pista] ?? dura);

/** Las piezas cortas (al ganar o perder una partida). */
export type Golpe = "victoria" | "derrota";

export const RUTA_MUSICA = "/musica";
export const rutaDePista = (pista: string) => `${RUTA_MUSICA}/${pista}.m4a`;

/** Segundos del cruce entre pistas. */
export const CRUCE_S = 2.6;
/** Antes de que termine una pista, cuándo empieza el cruce con la siguiente. */
export const ANTES_DEL_FINAL_S = 3.2;

const esLugar = (v: unknown): v is LugarMusica => typeof v === "string" && v in PISTAS;

/**
 * La música de cada juego (lo que manda `jer-musica`). Los de mesa piensan (tranquila), los de grupo se ríen
 * (alegre), los rápidos corren y los de fiesta bailan. Un lugar de la lista también vale tal cual.
 */
export function lugarDeJuego(juego: unknown): LugarMusica | null {
  if (juego === null || juego === undefined || juego === "") return null;
  if (esLugar(juego)) return juego;
  const id = String(juego).toLowerCase();
  if (/(ajedrez|damas|domino|dominó|cuatro|raya|tres|memoria|mesa|jubileo|parchis|parchís|chinas|pool)/.test(id)) return "juegos-mesa";
  if (/(esgrima|carrera|rapid)/.test(id)) return "juegos-rapidos";
  if (/(muro|fiesta|baile)/.test(id)) return "juegos-fiesta";
  if (/(sabio|noche|duelo)/.test(id)) return "sabio-tema";
  if (/(examen|rango)/.test(id)) return "examen";
  if (/(clase|aula|catedra|cátedra)/.test(id)) return "aula";
  if (/(loteria|lotería|generala|escaleras|basta|dibuja|tribus|quien|quién|cartas|grupo)/.test(id)) return "juegos-grupo";
  return "patio";
}

/** La música de algunas ventanas del juego (las demás dejan sonar la del lugar). */
export function lugarDeVentana(kind: string | null | undefined): LugarMusica | null {
  switch (kind) {
    case "sabio":
      return "sabio-tema";
    case "aula":
    case "catedra":
      return "aula";
    case "concurso":
    case "dificil":
      return "examen";
    case "fiesta":
      return "fiesta";
    default:
      return null;
  }
}

type Rect = readonly [number, number, number, number];
const dentro = (x: number, z: number, r: Rect) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];

/** Los lugares de la ciudad que tienen su música (copiados de `ciudad/plano.ts`, `shared/personajes.ts` y el patio). */
export const ZONAS_MUSICA = {
  plaza: [38, -12, 74, 12] as Rect,
  mercado: [44, 4.5, 68, 12] as Rect,
  patio: [44, -68, 70, -52] as Rect,
  siervos: [39.2, 49.6, 72.8, 64.6] as Rect,
};

/**
 * La música de la ciudad según dónde está el jugador, la hora y la fiesta del día: el patio, la calle de los
 * siervos y el mercado tienen la suya; en la plaza, la fiesta o la ciudad; en las calles de los barrios, el barrio
 * (y de noche, la ciudad dormida).
 */
export function lugarDeCiudad(x: number, z: number, noche: boolean, fiesta: boolean): LugarMusica {
  if (dentro(x, z, ZONAS_MUSICA.patio)) return "patio";
  if (dentro(x, z, ZONAS_MUSICA.siervos)) return noche ? "ciudad-noche" : "siervos";
  if (dentro(x, z, ZONAS_MUSICA.mercado) && !noche) return fiesta ? "fiesta" : "mercado";
  if (dentro(x, z, ZONAS_MUSICA.plaza)) return fiesta ? "fiesta" : noche ? "ciudad-noche" : "ciudad-dia";
  return noche ? "ciudad-noche" : "barrio";
}

/** La música del templo: de noche, la quieta; en fiesta, la de la fiesta. */
export function lugarDelTemplo(noche: boolean, fiesta: boolean): LugarMusica {
  if (fiesta) return "fiesta";
  return noche ? "templo-noche" : "templo-dia";
}

/** La música de un edificio por dentro (las casas tienen la suya). */
export function lugarDeEdificio(edificio: string | null | undefined): LugarMusica {
  if (edificio === "escuela") return "escuela";
  if (edificio === "palacio") return "palacio";
  if (edificio === "camara") return "camara";
  return "casa";
}

const NINGUNA: ReadonlySet<string> = new Set();

/** La pista que sigue en un lugar: alterna sus variantes (con una sola, vuelve a la misma). `salvo`: las que no cargaron. */
export function siguientePista(lugar: LugarMusica, actual: string | null, salvo = NINGUNA): string | null {
  const l = PISTAS[lugar], i = actual ? l.indexOf(actual) : -1;
  for (let k = 1; k <= l.length; k++) {
    const p = l[(i + k) % l.length];
    if (!salvo.has(p)) return p;
  }
  return null;
}

/** La pista con la que se entra a un lugar: cualquiera de las suyas (`azar`, de 0 a 1), para no oír siempre la misma. */
export function primeraPista(lugar: LugarMusica, azar = Math.random(), salvo = NINGUNA): string | null {
  const l = PISTAS[lugar].filter((p) => !salvo.has(p));
  return l[Math.min(l.length - 1, Math.floor(azar * l.length))] ?? null;
}

/** Cuánto vale recordar por dónde iba una pista, y desde qué segundos del final ya conviene empezarla de nuevo. */
export const RECUERDA_MS = 8 * 60_000;
export const POCO_LE_QUEDA_S = 25;
/** Una pista que no bajó se vuelve a intentar pasado este rato (en el teléfono la señal va y viene). */
export const REINTENTA_MS = 45_000;
/** Por dónde seguir una pista que ya sonó en esta visita (0: desde el principio). */
export function seguirDesde(marca: { seg: number; dura: number; cuando: number } | undefined, ahora: number): number {
  if (!marca || ahora - marca.cuando > RECUERDA_MS) return 0;
  return marca.dura - marca.seg > POCO_LE_QUEDA_S ? marca.seg : 0;
}

type Voz = { el: HTMLAudioElement; nodo: MediaElementAudioSourceNode; g: GainNode; pista: string | null };

/** El reproductor: dos voces que se cruzan, conectadas a `destino` (la ganancia de la música). */
export class BandaSonora {
  private voces: [Voz, Voz];
  private activa = 0;
  private lugarActual: LugarMusica | null = null;
  private golpes = new Map<Golpe, HTMLAudioElement>();
  private reloj: ReturnType<typeof setInterval> | null = null;
  private esperandoToque = false;
  /** Hasta cuándo dura el cruce de ahora (en el reloj del sonido), y el cambio que espera a que termine. */
  private cruzaHasta = 0;
  private espera: ReturnType<typeof setTimeout> | undefined;
  /** Por dónde iba cada pista al dejar de sonar. */
  private marcas = new Map<string, { seg: number; dura: number; cuando: number }>();
  /** La voz que está bajando su pista (todavía no suena), y el número del último pedido: los pedidos viejos no cuentan. */
  private cargando: Voz | null = null;
  private turno = 0;
  /** Las pistas que no bajaron, y cuándo: mientras tanto suena otra del lugar o la música hecha en el momento. */
  private fallidas = new Map<string, number>();
  /** Suena una pista grabada ahora mismo (si no, el juego usa su música hecha en el momento). */
  sonando = false;
  /** Para avisar al motor cuando empieza o se calla una pista. */
  alCambiar: ((sonando: boolean) => void) | null = null;

  constructor(private ctx: AudioContext, private destino: AudioNode) {
    this.voces = [this.nuevaVoz(), this.nuevaVoz()];
    this.reloj = setInterval(() => this.vigilar(), 500);
  }

  private nuevaVoz(): Voz {
    const el = new Audio();
    el.preload = "none";
    el.crossOrigin = "anonymous";
    (el as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
    const nodo = this.ctx.createMediaElementSource(el);
    const g = this.ctx.createGain();
    g.gain.value = 0;
    nodo.connect(g).connect(this.destino);
    const v: Voz = { el, nodo, g, pista: null };
    // se cortó a mitad de camino (si falló al cargar, lo atiende `cruzarA`)
    el.addEventListener("error", () => {
      if (v.pista && v !== this.cargando && v === this.voces[this.activa]) this.noCargo(v.pista);
    });
    return v;
  }

  get lugar(): LugarMusica | null {
    return this.lugarActual;
  }

  /** Pide la música de un lugar. Si ya suena, no hace nada; si no, cruza a su pista. */
  poner(lugar: LugarMusica | null) {
    if (lugar === this.lugarActual) return;
    this.lugarActual = lugar;
    if (lugar) this.entrar();
    else this.callar();
  }

  private entrar() {
    clearTimeout(this.espera);
    const lugar = this.lugarActual;
    if (!lugar) return;
    // un cruce a la vez: si todavía se está cruzando, el cambio espera a que termine (no se corta nada de golpe)
    const falta = this.cruzaHasta - this.ctx.currentTime;
    if (falta > 0) {
      this.espera = setTimeout(() => this.entrar(), falta * 1000 + 60);
      return;
    }
    const v = this.voces[this.activa], otra = this.voces[1 - this.activa];
    const esDeAqui = (q: Voz) => !!q.pista && PISTAS[lugar].includes(q.pista) && !q.el.paused;
    // la pista que suena (o la que ya está bajando) también es de este lugar: sigue; si se estaba callando, vuelve a subir
    if (esDeAqui(v)) {
      if (!this.sonando && this.cargando !== v) void this.arrancar();
      return;
    }
    // volvió antes de que bajara la música del otro lugar: la que sonaba sigue, y se suelta la que bajaba
    if (this.cargando === v && esDeAqui(otra)) {
      this.turno++;
      this.cargando = null;
      v.el.pause();
      this.activa = 1 - this.activa;
      if (!this.sonando) void this.arrancar();
      return;
    }
    // al volver pronto, la pista de este lugar que quedó a medias; si no, cualquiera de las suyas
    const sinBajar = this.sinBajar();
    const media = PISTAS[lugar].filter((p) => !sinBajar.has(p) && seguirDesde(this.marcas.get(p), Date.now()) > 0)
      .sort((a, b) => this.marcas.get(b)!.cuando - this.marcas.get(a)!.cuando)[0];
    this.cruzarA(media ?? primeraPista(lugar, Math.random(), sinBajar), !!media);
  }

  /** Las que no bajaron hace poco (las de hace rato se olvidan: se pueden volver a pedir). */
  private sinBajar(): ReadonlySet<string> {
    for (const [p, cuando] of this.fallidas) if (Date.now() - cuando > REINTENTA_MS) this.fallidas.delete(p);
    return new Set(this.fallidas.keys());
  }

  private anotar(v: Voz) {
    if (v.pista && !v.el.paused && Number.isFinite(v.el.duration)) this.marcas.set(v.pista, { seg: v.el.currentTime, dura: finDePista(v.pista, v.el.duration), cuando: Date.now() });
  }

  /** Una pista no bajó: suena otra del mismo lugar, si tiene. */
  private noCargo(pista: string) {
    this.fallidas.set(pista, Date.now());
    if (this.lugarActual) this.cruzarA(siguientePista(this.lugarActual, pista, this.sinBajar()));
  }

  private cruzarA(pista: string | null, sigue = false) {
    if (!pista) {
      this.turno++;
      this.cargando = null;
      this.marcarSonando(false);
      this.callarVoces();
      return;
    }
    // si la de ahora todavía no empezó (está bajando), se cambia esa misma: la que suena sigue hasta el cruce
    if (this.cargando !== this.voces[this.activa]) {
      this.anotar(this.voces[this.activa]);
      this.activa = 1 - this.activa;
    }
    const entra = this.voces[this.activa], t = this.ctx.currentTime;
    entra.g.gain.cancelScheduledValues(t);
    entra.g.gain.setValueAtTime(0, t);
    if (entra.pista !== pista) {
      entra.pista = pista;
      entra.el.src = rutaDePista(pista);
      entra.el.preload = "auto";
    }
    entra.el.currentTime = sigue ? seguirDesde(this.marcas.get(pista), Date.now()) : 0;
    void this.arrancar();
  }

  /** Espera a que la voz activa empiece a sonar y la cruza con la otra (desde donde esté: una que se callaba vuelve a subir). */
  private async arrancar() {
    const turno = ++this.turno;
    const entra = this.voces[this.activa], sale = this.voces[1 - this.activa];
    this.cargando = entra;
    try {
      await entra.el.play();
    } catch (e) {
      if (turno !== this.turno) return; // mientras cargaba, se pidió otra
      // el navegador todavía no deja sonar (falta un toque): se intenta con el próximo
      if ((e as Error | null)?.name === "NotAllowedError") {
        this.cargando = null;
        this.esperarToque();
      } else this.noCargo(entra.pista!); // no bajó: la otra usa esta misma voz, y la que suena sigue hasta el cruce
      return;
    }
    if (turno !== this.turno) return;
    this.cargando = null;
    const ahora = this.ctx.currentTime;
    this.cruzaHasta = ahora + CRUCE_S;
    // a la mitad del cruce las dos van a 0,71: juntas suman lo mismo y no se oye un bajón
    const va = entra.g.gain.value, iba = sale.g.gain.value;
    entra.g.gain.cancelScheduledValues(ahora);
    entra.g.gain.setValueAtTime(va, ahora);
    entra.g.gain.linearRampToValueAtTime(Math.max(va, Math.SQRT1_2), ahora + CRUCE_S / 2);
    entra.g.gain.linearRampToValueAtTime(1, ahora + CRUCE_S);
    sale.g.gain.cancelScheduledValues(ahora);
    sale.g.gain.setValueAtTime(iba, ahora);
    sale.g.gain.linearRampToValueAtTime(iba * Math.SQRT1_2, ahora + CRUCE_S / 2);
    sale.g.gain.linearRampToValueAtTime(0, ahora + CRUCE_S);
    setTimeout(() => {
      if (this.voces[this.activa] !== sale) sale.el.pause();
    }, CRUCE_S * 1000 + 200);
    this.marcarSonando(true);
  }

  /** Cada medio segundo: que la música siga (la próxima variante al terminar una, y la misma si el teléfono la pausó). */
  private vigilar() {
    const v = this.voces[this.activa];
    if (!this.lugarActual || !v.pista || this.cargando || this.esperandoToque || this.ctx.state !== "running") return;
    // no había bajado ninguna de este lugar: ya se puede volver a intentar
    if (!this.sonando) {
      if (primeraPista(this.lugarActual, 0, this.sinBajar())) this.entrar();
      return;
    }
    // se bloqueó el teléfono o entró una llamada: al volver, sigue donde iba
    if (v.el.paused && !v.el.ended) return void this.arrancar();
    const dur = v.el.duration;
    if (v.el.ended || (Number.isFinite(dur) && dur > 0 && finDePista(v.pista, dur) - v.el.currentTime < ANTES_DEL_FINAL_S)) {
      this.cruzarA(siguientePista(this.lugarActual, v.pista, this.sinBajar()));
    }
  }

  private esperarToque() {
    if (this.esperandoToque) return;
    this.esperandoToque = true;
    const seguir = () => {
      this.esperandoToque = false;
      window.removeEventListener("pointerdown", seguir, true);
      window.removeEventListener("keydown", seguir, true);
      const l = this.lugarActual;
      if (!l) return;
      void this.ctx.resume();
      this.cruzarA(primeraPista(l, Math.random(), this.sinBajar()));
    };
    window.addEventListener("pointerdown", seguir, true);
    window.addEventListener("keydown", seguir, true);
  }

  private callarVoces() {
    const t = this.ctx.currentTime;
    this.anotar(this.voces[this.activa]);
    for (const v of this.voces) {
      v.g.gain.cancelScheduledValues(t);
      v.g.gain.setValueAtTime(v.g.gain.value, t);
      v.g.gain.linearRampToValueAtTime(0, t + 1.2);
    }
    setTimeout(() => {
      for (const v of this.voces) if (!this.lugarActual) v.el.pause();
    }, 1400);
  }

  /** Calla la música grabada (con una bajada suave). */
  callar() {
    this.lugarActual = null;
    this.turno++;
    this.cargando = null;
    clearTimeout(this.espera);
    this.callarVoces();
    this.marcarSonando(false);
  }

  private marcarSonando(s: boolean) {
    if (this.sonando === s) return;
    this.sonando = s;
    this.alCambiar?.(s);
  }

  /** Un golpe corto encima de la música (al ganar o perder una partida). */
  golpe(cual: Golpe) {
    let el = this.golpes.get(cual);
    if (!el) {
      el = new Audio(rutaDePista(cual));
      el.preload = "auto";
      const nodo = this.ctx.createMediaElementSource(el);
      nodo.connect(this.destino);
      this.golpes.set(cual, el);
    }
    el.currentTime = 0;
    void el.play().catch(() => undefined);
  }

  dispose() {
    this.turno++;
    clearTimeout(this.espera);
    if (this.reloj) clearInterval(this.reloj);
    for (const v of this.voces) {
      v.el.pause();
      v.el.removeAttribute("src");
      v.el.load();
      v.nodo.disconnect();
    }
    for (const el of this.golpes.values()) el.pause();
  }
}
