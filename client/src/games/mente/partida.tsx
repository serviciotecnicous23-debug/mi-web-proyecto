/**
 * Una partida de palabras o de mente: arma el tablero con la semilla, lleva el reloj, anota las jugadas para que el servidor las
 * repita, guarda lo que queda a medias y muestra el final. El tablero lo pone la pantalla de cada juego.
 */
import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Eye, Lightbulb, Loader2, Pause, Play, RotateCcw, Share2, X } from "lucide-react";
import { empieza, juega as haz, lenguaDeOpciones, partidaDeMente, type EstadoMente, type InicioMente } from "@shared/mente/base";
import { TODO, textosDeOpciones } from "@shared/mente/temas";
import { CAMINOS } from "@shared/mesa/caminos";
import { VERSOS_CAMINO } from "@shared/mesa/caminos-versos";
import { t, tf } from "@/idioma/contexto";
import { useVuelan } from "@/games/accion/piezas";
import { musica } from "@/games/accion/sonido";
import { useAvance } from "@/games/camino/avance-red";
import { LoGanado } from "@/games/camino/camino";
import { Confeti } from "@/games/templo/mesa/vida";
import { elDiaHecho, enlaceDeReto, guardaPartida, temasHechos, type Guardada, type Reto } from "./guardado";
import { num, quieto, reloj as enReloj } from "./piezas";
import { suena } from "./sonido";
import { Sonido } from "./ajustes";
import type { Cargado, DefMente } from "./tipos";

export type Ronda = { inicio: InicioMente; capitulo?: number; llave: number; sigue?: Guardada; reto?: Reto };
type Props = { d: DefMente; ronda: Ronda; otra: () => void; capitulo: (k: number) => void; salir: () => void };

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
    d.carga(lenguaDeOpciones(ronda.inicio)).then((x) => viva && setCosa(x), () => viva && setCosa("no"));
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
    <div className="mn" data-juego={d.id} data-testid="mente-partida">
      <picture className="mn-fondo"><source media="(min-aspect-ratio:1/1)" srcSet={`/arte-juegos/v1/mente/f-${d.id}-ancho.webp`} /><img src={`/arte-juegos/v1/mente/f-${d.id}-alto.webp`} alt="" /></picture>
      {cosa === "no" ? (
        <div className="mn-espera" role="alert"><p>No pudimos bajar el juego. Revisa tu conexión.</p><button type="button" className="jg-jugar" onClick={() => setVez(vez + 1)}>Intentar otra vez</button><button type="button" onClick={salir}>Volver</button></div>
      ) : cosa ? <Mesa {...p} cosa={cosa} /> : <p className="mn-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Preparando el tablero…</p>}
    </div>,
    document.body,
  );
}

function Mesa({ d, ronda, otra, capitulo, salir, cosa }: Props & { cosa: Cargado }) {
  const { inicio } = ronda, c = CAMINOS[d.id], Pantalla = cosa.default;
  const jugadas = useRef<[unknown, number][]>([]), extra = useRef<unknown>(undefined);
  const [record] = useState(useAvance(d.id).total.marca ?? 0);
  // al seguir una partida se repiten sus jugadas; si ya no cuadran (cambiaron las palabras), se empieza de nuevo
  const [{ e, r }] = useState(() => {
    const g = ronda.sigue;
    let e: EstadoMente = empieza(cosa.motor, inicio);
    if (g) {
      if (g.jugadas.every(([j, ms]) => haz(cosa.motor, e, j, ms)) && e.fin === null) {
        jugadas.current = [...g.jugadas];
        extra.current = g.extra;
        return { e, r: new Reloj(g.t) };
      }
      e = empieza(cosa.motor, inicio);
    }
    return { e, r: new Reloj() };
  });
  const [, pinta] = useReducer((x: number) => x + 1, 0);
  const [pausa, setPausa] = useState(false), [seguro, setSeguro] = useState(false);
  const [fin, setFin] = useState<"no" | "sale" | "mira">("no");
  const [voz, setVoz] = useState("");
  const [capa, sube] = useVuelan();
  const pista = useRef<(() => void) | null>(null);
  const [hayPista, setHayPista] = useState(true);

  const guardar = useCallback(() => e.fin === null && guardaPartida(d.id, { inicio, capitulo: ronda.capitulo, jugadas: jugadas.current, t: r.ahora(), extra: extra.current, at: Date.now() }), [d, e, inicio, r, ronda]);
  const acaba = useRef(0);
  const juega = useCallback((j: unknown) => {
    const ms = Math.round(r.ahora());
    if (!haz(cosa.motor, e, j, ms)) return false;
    jugadas.current.push([j, ms]);
    if (e.fin !== null) {
      r.anda(false);
      guardaPartida(d.id, null);
      if (e.fin === 1) {
        if (inicio.opciones.tema && inicio.opciones.tema !== TODO) temasHechos(d.id, inicio.opciones.tema);
        if (inicio.opciones.dia) elDiaHecho(d.id, inicio.opciones.dia, { dia: inicio.opciones.dia, puntos: e.puntos, t: e.t });
      }
      // quien pidió la solución la ve antes que el resultado
      if (j === "me-rindo") setFin("mira");
      else acaba.current = window.setTimeout(() => (setFin("sale"), e.fin ? suena.gana() : suena.pierde()), quieto() ? 700 : e.fin === 1 ? d.celebra : 1300);
    } else guardar();
    pinta();
    return true;
  }, [cosa, d, e, guardar, inicio, r]);
  useEffect(() => () => clearTimeout(acaba.current), []);

  // el reloj solo anda con el tablero a la vista
  const corre = !pausa && e.fin === null;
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
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && e.fin === null && setPausa((x) => !x);
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  }, [e]);

  const vuela = useCallback((texto: string, de?: Element | null, clase?: string) => {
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
        <button type="button" onClick={() => (e.fin === null ? setPausa(true) : salir())} aria-label={e.fin === null ? "Pausa" : "Salir"} data-testid="mente-pausa">{e.fin === null ? <Pause aria-hidden="true" /> : <X aria-hidden="true" />}</button>
        <p><Tiempo r={r} /><b translate="no" aria-label={tf("{0} puntos", num(e.puntos))} data-testid="mente-puntos">{num(e.puntos)}</b></p>
        <button type="button" className="mn-pista" disabled={!corre || !hayPista} onClick={() => pista.current?.()} data-testid="mente-pista"><Lightbulb aria-hidden="true" /> Pista</button>
      </header>
      <main className="mn-juego">
        <Pantalla e={e} inicio={inicio} juega={juega} quieta={!corre} extra={extra.current} guarda={guarda} ponPista={ponPista} vuela={vuela} di={setVoz} />
      </main>
      <p className="sr-only" aria-live="polite">{voz}</p>
      <div className="ac-vuelan" ref={capa} aria-hidden="true" />
      {fin === "mira" && <button type="button" className="jg-jugar mn-volver" onClick={() => setFin("sale")}>Ver el resultado</button>}
      {pausa && e.fin === null && (
        <div className="ac-pausa mn-pausa" role="dialog" aria-modal="true" aria-labelledby="mn-p" data-testid="mente-pausado">
          <h2 id="mn-p" className="font-serif italic">Pausa</h2>
          {que && <p>{que}</p>}
          <button type="button" autoFocus onClick={() => (setPausa(false), setSeguro(false))} data-testid="mente-seguir"><Play aria-hidden="true" /> Seguir</button>
          <button type="button" onClick={() => (guardaPartida(d.id, null), otra())}><RotateCcw aria-hidden="true" /> Empezar otro</button>
          <button type="button" onClick={() => (seguro ? (setPausa(false), r.anda(true), juega("me-rindo")) : setSeguro(true))} data-testid="mente-rendirse"><Eye aria-hidden="true" /> {seguro ? "Sí, enséñame la solución" : "Ver la solución"}</button>
          <Sonido />
          <button type="button" onClick={() => (guardar(), salir())} data-testid="mente-dejar"><X aria-hidden="true" /> Salir y seguir después</button>
        </div>
      )}
      {fin === "sale" && <Final d={d} e={e} ronda={ronda} record={record} jugadas={jugadas.current} otra={otra} capitulo={capitulo} salir={salir} mirar={() => setFin("mira")} cap={cap && <blockquote data-no-traducir>{t(VERSOS_CAMINO[cap.ref])}<cite>{t(cap.ref)}</cite></blockquote>} />}
    </>
  );
}

function Final({ d, e, ronda, record, jugadas, otra, capitulo, salir, mirar, cap }: { d: DefMente; e: EstadoMente; ronda: Ronda; record: number; jugadas: [unknown, number][]; otra: () => void; capitulo: (k: number) => void; salir: () => void; mirar: () => void; cap?: ReactNode }) {
  const c = CAMINOS[d.id], gano = e.fin === 1, { reto, inicio } = ronda;
  const partida = useMemo(() => partidaDeMente(inicio, jugadas), [inicio, jugadas]);
  const sigue = ronda.capitulo !== undefined && gano && c.historia!.capitulos[ronda.capitulo + 1] ? ronda.capitulo + 1 : null;
  const [copiado, setCopiado] = useState(false);
  const leer = d.leer?.(e) ?? [], verso = gano ? d.verso?.(e) : undefined;
  const mandar = async () => {
    const url = enlaceDeReto(d.id, { inicio, puntos: e.puntos, t: e.t }), text = tf("{0}: lo resolví en {1} con {2} puntos. A ver tú con el mismo tablero.", t(d.nombre), enReloj(e.t), num(e.puntos));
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
        <h2 id="mn-fin" className="font-serif italic">{gano ? t(d.logrado) : e.fin ? "¡Llegaste lejos!" : "Esta vez no salió"}</h2>
        <b className="mn-total" translate="no">{num(e.puntos)} <small>{t("puntos")}</small></b>
        {e.puntos > record && record > 0 && <p className="ac-record">{tf("¡Nuevo récord! El de antes era {0}", num(record))}</p>}
        {reto && gano && <p className="ac-record">{e.puntos > reto.puntos ? tf("Le ganaste por {0} puntos a quien te mandó este tablero", num(e.puntos - reto.puntos)) : e.puntos === reto.puntos ? "¡Empate con quien te mandó este tablero!" : tf("Te faltaron {0} puntos para alcanzar a quien te mandó este tablero", num(reto.puntos - e.puntos))}</p>}
        <div className="ac-fin">{[{ t: "Tiempo", v: enReloj(e.t) }, ...d.filas(e), { t: "Pistas", v: String(e.pistas) }].map((f) => <div key={f.t}><small>{t(f.t)}</small><b translate="no">{f.v}</b></div>)}</div>
        <LoGanado juego={d.id} partida={partida} capitulo={ronda.capitulo} />
        {cap ?? (verso && <blockquote data-no-traducir>{verso.t}<cite>{verso.ref}</cite></blockquote>)}
        {leer.length > 0 && <details className="mn-leer"><summary><BookOpen aria-hidden="true" /> Dónde leerlas en la Biblia</summary><ul data-no-traducir>{leer.map((x) => <li key={x.w}><b>{x.w}</b><span>{x.ref}</span></li>)}</ul></details>}
        <div className="jm-fin-pie">
          {sigue !== null ? <button type="button" className="jg-jugar jm-ya" onClick={() => capitulo(sigue)} data-testid="mente-siguiente"><Play aria-hidden="true" /> Siguiente capítulo</button> : <button type="button" className="jg-jugar jm-ya" onClick={otra} data-testid="mente-otra"><RotateCcw aria-hidden="true" /> {gano ? "Jugar otro" : "Intentar otra vez"}</button>}
          <p>
            <button type="button" onClick={mirar}><Eye aria-hidden="true" /> Ver tablero</button>
            {gano && <button type="button" onClick={() => void mandar()} title={t("Mandar este mismo tablero a alguien")} data-testid="mente-retar"><Share2 aria-hidden="true" /> {copiado ? "Enlace copiado" : "Retar"}</button>}
            <button type="button" onClick={salir}><X aria-hidden="true" /> Salir</button>
          </p>
        </div>
      </div>
    </div>
  );
}
