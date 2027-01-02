/**
 * Una partida de palabras o de mente: arma el tablero con la semilla, lleva el reloj, anota las jugadas para que el servidor las
 * repita, guarda lo que queda a medias y muestra el final. El tablero lo pone la pantalla de cada juego.
 */
import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type MutableRefObject, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Eye, Flame, Lightbulb, Loader2, Menu, Pause, Play, RotateCcw, Share2, X } from "lucide-react";
import { TOPE, empieza, juega as haz, lenguaParaJugar, partidaDeMente, type EstadoMente, type InicioMente } from "@shared/mente/base";
import { TODO, textosDeOpciones } from "@shared/mente/temas";
import { CAMINOS } from "@shared/mesa/caminos";
import { VERSOS_CAMINO } from "@shared/mesa/caminos-versos";
import { t, tf } from "@/idioma/contexto";
import { useVuelan } from "@/games/accion/piezas";
import { musica } from "@/games/accion/sonido";
import type { Ganancia } from "@shared/mesa/avance";
import type { PartidaJugada } from "@shared/mesa/repetir";
import { anotarPartida, useAvance, useMiCuenta } from "@/games/camino/avance-red";
import { Contado } from "@/games/camino/camino";
import { Confeti } from "@/games/templo/mesa/vida";
import { Sube } from "@/games/Sube";
import { anillo, brasas, calorDe, centro, chispas, dedo, vibra } from "@/games/chispa";
import { elDiaHecho, enlaceDeReto, guardaPartida, huellaDe, olvidaPartida, temasHechos, type Guardada, type Reto } from "./guardado";
import { num, quieto, reloj as enReloj } from "./piezas";
import { suena } from "./sonido";
import { Sonido } from "./ajustes";
import type { Cargado, DefMente } from "./tipos";

export type Ronda = { inicio: InicioMente; capitulo?: number; llave: number; sigue?: Guardada; reto?: Reto };
/** Una carrera en línea (games/vivo): el reloj es de todos y no se detiene, aquí nada se guarda ni se anota, y al terminar se entrega. */
export type Viva = {
  /** Cuándo se salió, en la hora de `performance.now()`. */
  salida: number;
  /** Ya salieron y todavía queda tiempo. */
  anda: boolean;
  /** Por aquí se piden las jugadas cuando se acaba el tiempo. */
  toma: MutableRefObject<(() => PartidaJugada) | null>;
  /** Después de cada jugada: los puntos, y lo que hace falta para seguir si el teléfono vuelve a cargar la página. */
  suma: (puntos: number, g?: Pick<Guardada, "jugadas" | "extra" | "h">) => void;
  termina: (p: PartidaJugada) => void;
  menu: () => void;
};
type Props = { d: DefMente; ronda: Ronda; viva?: Viva; otra: () => void; capitulo: (k: number) => void; salir: () => void };

/** Cuenta el tiempo sin las pausas. */
class Reloj {
  private desde: number | null = null;
  constructor(private junto = 0) {}
  ahora = () => this.junto + (this.desde === null ? 0 : performance.now() - this.desde);
  anda(si: boolean) {
    if (si === (this.desde !== null)) return;
    this.junto = this.ahora();
    this.desde = si ? performance.now() : null;
  }
}
class RelojDeTodos extends Reloj {
  constructor(private salida: number) {
    super();
  }
  ahora = () => Math.max(0, performance.now() - this.salida);
  anda() {}
}
function Tiempo({ r }: { r: Reloj }) {
  const [x, pon] = useState(() => enReloj(r.ahora()));
  useEffect(() => {
    const id = setInterval(() => pon(enReloj(r.ahora())), 250);
    return () => clearInterval(id);
  }, [r]);
  return <time translate="no" data-testid="mente-reloj">{x}</time>;
}

export function Partida(p: Props) {
  const [cosa, setCosa] = useState<Cargado | "no" | null>(null);
  const [vez, setVez] = useState(0);
  const { d, ronda, salir } = p;
  useEffect(() => {
    let viva = true;
    setCosa(null);
    d.carga(lenguaParaJugar(d.id, ronda.inicio.opciones.l)).then((x) => viva && setCosa(x), () => viva && setCosa("no"));
    return () => {
      viva = false;
    };
  }, [d, ronda, vez]);
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    const calla = musica(d.grupo === "palabras" ? "juegos-mesa-2" : "juegos-mesa-3", 0.2);
    return () => {
      document.documentElement.style.overflow = "";
      calla();
    };
  }, [d]);
  return createPortal(
    // el ratón no se lleva el foco a los botones: Enter y espacio siguen siendo del tablero
    <div className="mn" data-juego={d.id} onMouseDown={(ev) => (ev.target as Element).closest("button") && ev.preventDefault()} data-testid="mente-partida">
      <picture className="mn-fondo"><source media="(min-aspect-ratio:1/1)" srcSet={`/arte-juegos/v1/mente/f-${d.fondo ?? d.id}-ancho.webp`} /><img src={`/arte-juegos/v1/mente/f-${d.fondo ?? d.id}-alto.webp`} alt="" /></picture>
      {cosa === "no" ? (
        <div className="mn-espera" role="alert"><p>No pudimos bajar el juego. Revisa tu conexión.</p><button type="button" className="jg-jugar" onClick={() => setVez(vez + 1)}>Intentar otra vez</button><button type="button" onClick={salir}>Volver</button></div>
      ) : cosa ? <Mesa {...p} cosa={cosa} /> : <p className="mn-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Preparando el tablero…</p>}
    </div>,
    document.body,
  );
}

/** Lo que aguanta todavía quien juega: si baja, acaba de fallar. */
const aguante = (e: EstadoMente) => {
  const x = e as EstadoMente & { quedan?: number; lamparas?: number; fallas?: number };
  return typeof x.quedan === "number" ? x.quedan : typeof x.lamparas === "number" ? x.lamparas : -(x.fallas ?? 0);
};
/** «Doce piedras»: quitar la última. */
const VOLVER = JSON.stringify({ u: 1 });

function Mesa({ d, ronda, viva, otra, capitulo, salir, cosa }: Props & { cosa: Cargado }) {
  const { inicio } = ronda, c = CAMINOS[d.id], Pantalla = cosa.default, uid = useMiCuenta();
  const jugadas = useRef<[unknown, number][]>([]), extra = useRef<unknown>(undefined), tirada = useRef(false);
  const [record] = useState(useAvance(d.id).total.marca ?? 0);
  // al seguir una partida se repiten sus jugadas; si el tablero ya no es el mismo, se empieza de nuevo
  const [{ e, r, h }] = useState(() => {
    const g = ronda.sigue, reloj = (junto?: number) => (viva ? new RelojDeTodos(viva.salida) : new Reloj(junto));
    let e: EstadoMente = empieza(cosa.motor, inicio);
    const h = huellaDe(e);
    if (g?.h === h) {
      if (g.jugadas.every(([j, ms]) => haz(cosa.motor, e, j, ms)) && e.fin === null) {
        jugadas.current = [...g.jugadas];
        extra.current = g.extra;
        return { e, r: reloj(g.t), h };
      }
      e = empieza(cosa.motor, inicio);
    }
    return { e, r: reloj(), h };
  });
  const carrera = useRef(viva);
  carrera.current = viva;
  useEffect(() => {
    if (viva) viva.toma.current = () => partidaDeMente(inicio, jugadas.current);
  }, [inicio, viva]);
  const [, pinta] = useReducer((x: number) => x + 1, 0);
  const [lee, setLee] = useState(false);
  const [pausa, setPausa] = useState(false), /** Cuándo se tocó «Ver la solución» por primera vez (0: no). */ [seguro, setSeguro] = useState(0);
  const [fin, setFin] = useState<"no" | "sale" | "mira">("no");
  const [voz, setVoz] = useState("");
  const [capa, sube] = useVuelan();
  const pista = useRef<(() => void) | null>(null), mesa = useRef<HTMLElement>(null);
  /** Cuántas van seguidas sin fallar, y cuántas veces falló (para la luz roja). Solo se ve y se siente: los puntos los cuentan las reglas. */
  const racha = useRef({ n: 0, mal: 0 });
  const [hayPista, setHayPista] = useState(true);

  const guardar = useCallback(() => {
    if (carrera.current) return carrera.current.suma(e.puntos, { jugadas: jugadas.current, extra: extra.current, h });
    // un tablero que no se ha tocado no borra el que estaba a medias
    if (e.fin === null && !tirada.current && (jugadas.current.length || extra.current)) guardaPartida(d.id, { inicio, capitulo: ronda.capitulo, reto: ronda.reto, jugadas: jugadas.current, t: r.ahora(), extra: extra.current, h, at: Date.now() });
  }, [d, e, h, inicio, r, ronda]);
  const acaba = useRef(0), ultima = useRef({ j: "", en: 0 });
  const juega = useCallback((j: unknown) => {
    // la misma jugada dos veces en medio segundo es un toque doble, no otra jugada (menos volver atrás, que sí se repite de prisa)
    const igual = JSON.stringify(j), ya = performance.now(), ms = Math.min(TOPE, Math.round(r.ahora())), antes = { puntos: e.puntos, pistas: e.pistas, aguanta: aguante(e) };
    if ((igual === ultima.current.j && igual !== VOLVER && ya - ultima.current.en < 500) || !haz(cosa.motor, e, j, ms)) return false;
    ultima.current = { j: igual, en: ya };
    if (aguante(e) < antes.aguanta) {
      racha.current = { n: 0, mal: racha.current.mal + 1 };
      vibra([16, 40, 16]);
      if (!quieto()) mesa.current?.animate([{ translate: "0" }, { translate: "-5px 1px", offset: 0.2 }, { translate: "4px -1px", offset: 0.45 }, { translate: "-2px", offset: 0.7 }, { translate: "0" }], 340);
    } else if (e.puntos > antes.puntos && e.pistas === antes.pistas) {
      const n = ++racha.current.n, vale = e.puntos - antes.puntos, [x, y] = ya - dedo.en < 1500 || !mesa.current ? [dedo.x, dedo.y] : centro(mesa.current);
      chispas(x, y, { n: Math.min(46, (vale < 8 ? 8 : 18) + n * 2), colores: calorDe(n), fuerza: Math.min(1.5, 0.75 + n * 0.06) });
      if (vale > 9) (anillo(x, y, 46 + Math.min(40, n * 5), calorDe(n)[0]), brasas(x, y, { n: 4 + Math.min(10, n), colores: calorDe(n) }), vibra(n > 4 ? 18 : 10));
    }
    jugadas.current.push([j, ms]);
    const v = carrera.current;
    if (v && e.fin !== null) {
      guardar();
      v.termina(partidaDeMente(inicio, jugadas.current));
      acaba.current = window.setTimeout(() => (e.fin ? suena.gana() : suena.pierde()), 700);
    } else if (e.fin !== null) {
      r.anda(false);
      olvidaPartida(d.id, ronda);
      const { tema, cuadro, dia } = inicio.opciones, cual = cuadro ?? tema;
      if (e.fin === 1 && cual && cual !== TODO) temasHechos(d.id, cual);
      if (dia && (e.fin === 1 || j === "me-rindo")) elDiaHecho(d.id, dia, { dia, puntos: e.puntos, t: e.t, ...(e.fin === 1 ? {} : { visto: true }) });
      // quien pidió la solución la ve antes que el resultado
      if (j === "me-rindo") setFin("mira");
      else {
        // con menos movimiento no hay nada que esperar, pero sí algo que leer: la palabra que era, el versículo
        const ms = e.fin === 1 ? d.celebra : (d.lamenta ?? 1300);
        acaba.current = window.setTimeout(() => (setFin("sale"), e.fin ? suena.gana() : suena.pierde()), quieto() ? Math.min(2400, ms) : ms);
      }
    } else guardar();
    pinta();
    return true;
  }, [cosa, d, e, guardar, inicio, r, ronda]);
  useEffect(() => () => clearTimeout(acaba.current), []);
  // «un toque salta la escena final»: el tablero que la cuenta avisa con este suceso y el resultado sale ya
  useEffect(() => {
    const ya = () => {
      if (viva || e.fin === null || fin !== "no") return;
      clearTimeout(acaba.current);
      setFin("sale");
      if (e.fin) suena.gana();
      else suena.pierde();
    };
    addEventListener("mn-salta-final", ya);
    return () => removeEventListener("mn-salta-final", ya);
  }, [e, fin, viva]);
  // se anota en cuanto termina: quien sale durante la celebración no pierde lo que ganó
  const acabo = e.fin !== null, anotada = useRef(false), [ganado, setGanado] = useState<Ganancia | null | undefined>();
  useEffect(() => {
    if (!acabo || anotada.current || uid === undefined || carrera.current) return;
    anotada.current = true;
    void anotarPartida(uid, d.id, partidaDeMente(inicio, jugadas.current), ronda.capitulo).then(setGanado);
  }, [acabo, d, inicio, ronda, uid]);
  // recién llegado, el tablero no hace caso: el segundo toque sobre «Jugar otro» caería en él
  const [recien, setRecien] = useState(true), calma = useRef(0);
  useEffect(() => {
    const x = setTimeout(() => setRecien(false), 400);
    return () => clearTimeout(x);
  }, []);
  const pide = () => {
    if (performance.now() < calma.current) return;
    calma.current = performance.now() + 500;
    pista.current?.();
  };
  useEffect(() => {
    if (!pausa) setSeguro(0);
  }, [pausa]);

  // el reloj solo anda con el tablero a la vista
  const corre = !pausa && !lee && e.fin === null && (!viva || viva.anda);
  useEffect(() => {
    const ve = () => {
      r.anda(corre && !document.hidden);
      if (document.hidden) guardar();
    };
    ve();
    document.addEventListener("visibilitychange", ve);
    addEventListener("pagehide", guardar);
    return () => {
      r.anda(false);
      guardar();
      document.removeEventListener("visibilitychange", ve);
      removeEventListener("pagehide", guardar);
    };
  }, [corre, guardar, r]);
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && e.fin === null && (carrera.current ? carrera.current.menu() : setPausa((x) => !x));
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  }, [e]);

  // sin un lugar de dónde salir es un recado, no unos puntos: se queda lo que se tarda en leerlo
  const [aviso, setAviso] = useState<{ x: string } | null>(null);
  useEffect(() => {
    if (!aviso) return;
    const x = setTimeout(() => setAviso(null), 2600);
    return () => clearTimeout(x);
  }, [aviso]);
  const vuela = useCallback((texto: string, de?: Element | null, clase?: string) => {
    if (de === undefined) return setAviso({ x: texto });
    const b = de?.getBoundingClientRect();
    sube(texto, b ? b.left + b.width / 2 : innerWidth / 2, b ? Math.max(90, b.top + b.height / 2) : innerHeight * 0.42, clase);
  }, [sube]);
  const guarda = useCallback((x: unknown) => ((extra.current = x), guardar(), pinta()), [guardar]);
  const ponPista = useCallback((f: (() => void) | null) => ((pista.current = f), setHayPista(!!f)), []);
  const que = useMemo(() => textosDeOpciones(d.id, inicio.opciones).map(([, v]) => t(v)).join(" · "), [d, inicio]);
  const cap = ronda.capitulo === undefined ? undefined : c.historia!.capitulos[ronda.capitulo];

  return (
    <>
      <header className="mn-arriba">
        {viva ? <button type="button" onClick={viva.menu} aria-label="Opciones" data-testid="mente-pausa"><Menu aria-hidden="true" /></button> : <button type="button" onClick={() => (e.fin === null ? setPausa(true) : salir())} aria-label={e.fin === null ? "Pausa" : "Salir"} data-testid="mente-pausa">{e.fin === null ? <Pause aria-hidden="true" /> : <X aria-hidden="true" />}</button>}
        <p>{!viva && <Tiempo r={r} />}<b translate="no" aria-label={tf("{0} puntos", num(e.puntos))} data-testid="mente-puntos"><Sube n={e.puntos} como={num} /></b>{racha.current.n > 1 && e.fin === null && <span key={racha.current.n} className="mn-racha" style={{ "--calor": calorDe(racha.current.n)[0] } as CSSProperties} translate="no" aria-label={tf("{0} seguidos", racha.current.n)} data-testid="mente-racha"><Flame aria-hidden="true" />{racha.current.n}</span>}</p>
        <button type="button" className="mn-pista" disabled={!corre || !hayPista} onClick={pide} data-testid="mente-pista"><Lightbulb aria-hidden="true" /> Pista</button>
      </header>
      <main ref={mesa} className="mn-juego" data-recien={recien || undefined} data-mira={fin === "mira" || undefined}>
        <Pantalla e={e} inicio={inicio} juega={juega} quieta={!corre} extra={extra.current} guarda={guarda} lee={setLee} ponPista={ponPista} vuela={vuela} di={setVoz} />
      </main>
      {racha.current.mal > 0 && <i key={racha.current.mal} className="mn-golpe" aria-hidden="true" />}
      <p className="sr-only" aria-live="polite">{voz}</p>
      <div className="ac-vuelan" ref={capa} aria-hidden="true" />
      <p className="mn-aviso" role="status">{aviso && <span>{aviso.x}</span>}</p>
      {fin === "mira" && <button type="button" className="jg-jugar mn-volver" onClick={() => setFin("sale")}>Ver el resultado</button>}
      {pausa && e.fin === null && (
        <div className="ac-pausa mn-pausa" role="dialog" aria-modal="true" aria-labelledby="mn-p" data-testid="mente-pausado">
          <h2 id="mn-p" className="font-serif italic">Pausa</h2>
          {que && <p>{que}</p>}
          <button type="button" autoFocus onClick={() => setPausa(false)} data-testid="mente-seguir"><Play aria-hidden="true" /> Seguir</button>
          <button type="button" onClick={() => ((tirada.current = true), olvidaPartida(d.id, ronda), otra())}><RotateCcw aria-hidden="true" /> Empezar otro</button>
          {!d.sinSolucion && <button type="button" onClick={() => (!seguro ? setSeguro(performance.now()) : performance.now() - seguro > 500 && (setPausa(false), r.anda(true), juega("me-rindo")))} data-testid="mente-rendirse"><Eye aria-hidden="true" /> {seguro ? "Sí, enséñame la solución" : "Ver la solución"}</button>}
          <Sonido />
          <button type="button" onClick={() => (guardar(), salir())} data-testid="mente-dejar"><X aria-hidden="true" /> Salir y seguir después</button>
        </div>
      )}
      {fin === "sale" && <Final d={d} e={e} ronda={ronda} record={record} ganado={ganado} otra={otra} capitulo={capitulo} salir={salir} mirar={() => setFin("mira")} cap={cap && <blockquote data-no-traducir>{t(VERSOS_CAMINO[cap.ref])}<cite>{t(cap.ref)}</cite></blockquote>} />}
    </>
  );
}

function Final({ d, e, ronda, record, ganado, otra, capitulo, salir, mirar, cap }: { d: DefMente; e: EstadoMente; ronda: Ronda; record: number; ganado: Ganancia | null | undefined; otra: () => void; capitulo: (k: number) => void; salir: () => void; mirar: () => void; cap?: ReactNode }) {
  const c = CAMINOS[d.id], gano = e.fin === 1, { reto, inicio } = ronda;
  const sigue = ronda.capitulo !== undefined && gano && c.historia!.capitulos[ronda.capitulo + 1] ? ronda.capitulo + 1 : null;
  const [copiado, setCopiado] = useState(false), titulo = useRef<HTMLHeadingElement>(null);
  const leer = d.leer?.(e) ?? [], verso = d.verso?.(e);
  useEffect(() => titulo.current?.focus(), []);
  const mandar = async () => {
    const url = enlaceDeReto(d.id, { inicio, puntos: e.puntos, t: e.t }, d.carpeta), text = tf("{0}: lo resolví en {1} con {2} puntos. A ver tú con el mismo tablero.", t(d.nombre), enReloj(e.t), num(e.puntos));
    try {
      if (navigator.share) return await navigator.share({ title: t(d.nombre), text, url });
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopiado(true);
    } catch {
      /* cerró la ventana de compartir */
    }
  };
  return (
    <div className="jm-final" role="dialog" aria-modal="true" aria-labelledby="mn-fin" data-testid="mente-final">
      <Confeti disparo={gano ? 1 : 0} />
      <div>
        <h2 id="mn-fin" ref={titulo} tabIndex={-1} className="font-serif italic">{gano ? t(d.logrado) : e.fin ? "¡Llegaste lejos!" : "Esta vez no salió"}</h2>
        <b className="mn-total" translate="no" aria-label={tf("{0} puntos", num(e.puntos))}><Sube de={0} n={e.puntos} ms={1100} como={num} /> <small>{t("puntos")}</small></b>
        {e.puntos > record && record > 0 && <p className="ac-record">{tf("¡Nuevo récord! El de antes era {0}", num(record))}</p>}
        {reto && gano && <p className="ac-record">{e.puntos > reto.puntos ? tf("Le ganaste por {0} puntos a quien te mandó este tablero", num(e.puntos - reto.puntos)) : e.puntos === reto.puntos ? "¡Empate con quien te mandó este tablero!" : tf("Te faltaron {0} puntos para alcanzar a quien te mandó este tablero", num(reto.puntos - e.puntos))}</p>}
        <div className="ac-fin">{[{ t: "Tiempo", v: enReloj(e.t) }, ...d.filas(e), { t: "Pistas", v: String(e.pistas) }].map((f) => <div key={f.t}><small>{t(f.t)}</small><b translate="no">{f.v}</b></div>)}</div>
        <Contado juego={d.id} g={ganado} capitulo={ronda.capitulo} />
        {cap ?? (verso && <blockquote data-no-traducir>{t(verso.t)}<cite>{t(verso.ref)}</cite></blockquote>)}
        {leer.length > 0 && <details className="mn-leer"><summary><BookOpen aria-hidden="true" /> Dónde leerlas en la Biblia</summary><ul data-no-traducir>{leer.map((x) => <li key={x.w}><b>{t(x.w)}</b><span>{t(x.ref)}</span></li>)}</ul></details>}
        <div className="jm-fin-pie">
          {sigue !== null ? <button type="button" className="jg-jugar jm-ya" onClick={() => capitulo(sigue)} data-testid="mente-siguiente"><Play aria-hidden="true" /> Siguiente capítulo</button> : <button type="button" className="jg-jugar jm-ya" onClick={otra} data-testid="mente-otra"><RotateCcw aria-hidden="true" /> {gano ? "Jugar otro" : "Intentar otra vez"}</button>}
          <p>
            <button type="button" onClick={mirar}><Eye aria-hidden="true" /> Ver tablero</button>
            {gano && <button type="button" onClick={() => void mandar()} title={t("Mandar este mismo tablero a alguien")} data-testid="mente-retar"><Share2 aria-hidden="true" /> {copiado ? "Copiado" : "Retar"}</button>}
            <button type="button" onClick={salir}><X aria-hidden="true" /> Salir</button>
          </p>
        </div>
      </div>
    </div>
  );
}
