/**
 * «Todos a la vez» (shared/vivo.ts): cada quien juega en su teléfono el mismo tablero, al mismo tiempo. Arriba va una tira con el
 * tiempo y las caras, que avanzan según los puntos de cada uno; debajo, el juego de siempre. Al terminar se entregan las jugadas y
 * el servidor las repite para contar los puntos. Después, el podio.
 */
import { Component, Suspense, lazy, memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type MutableRefObject, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, Flag, Loader2, LogOut, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import type { Inicio } from "@shared/arcade/base";
import { lenguaParaJugar } from "@shared/mente/base";
import type { PartidaJugada } from "@shared/mesa/repetir";
import { JUEGOS, type ResultadoVista, type SalaVista, type VivoVista } from "@shared/juegos-grupo";
import { VIVOS, portadaDeVivo } from "@shared/vivo";
import { idiomaActual, t, tf } from "@/idioma/contexto";
import { Bucle } from "@/games/accion/bucle";
import { JUEGOS_DE_ACCION } from "@/games/accion/juegos";
import { suena } from "@/games/accion/sonido";
import type { DefAccion } from "@/games/accion/tipos";
import { LoGanado } from "@/games/camino/camino";
import { ORO, chispasDe, quieto, vibra } from "@/games/chispa";
import { JUEGOS_DE_MENTE } from "@/games/mente/juegos";
import { Partida, type Ronda, type Viva } from "@/games/mente/partida";
import { num, reloj } from "@/games/mente/piezas";
import { decirPuntos } from "@/games/mesa/conexion";
import { Sube } from "@/games/Sube";
import { juegosRed } from "@/games/templo/juegos-red";
import { oirSonidoMesa, ponerSonidoMesa, sonidoMesaApagado } from "@/games/templo/mesa/mesa-sonido";
import { Cara, Confeti } from "@/games/templo/mesa/vida";
import { BotonCharla, CharlaDelFinal } from "@/games/voz/Charla";
import "@/games/accion/accion.css";
import "@/games/mente/mente.css";
import "./vivo.css";

const ARTE = "/arte-juegos/v1/";
const lengua = (id: string) => lenguaParaJugar(id, idiomaActual().codigo);
/** Baja el juego mientras se espera en la sala, para que nadie salga tarde. */
export function prepara(id: string) {
  const baja = VIVOS[id].clase === "mente" ? JUEGOS_DE_MENTE[id]?.carga(lengua(id)) : JUEGOS_DE_ACCION[id]?.carga();
  void baja?.catch(() => null);
}

/** La hora, cada tanto. Las piezas que cuentan el tiempo se pintan solas, sin volver a pintar el juego. */
function useReloj(cada: number) {
  const [x, pon] = useState(() => performance.now());
  useEffect(() => {
    const id = setInterval(() => pon(performance.now()), cada);
    return () => clearInterval(id);
  }, [cada]);
  return x;
}

type Van = VivoVista["van"];
/** Qué fila le toca a cada uno, de mayor a menor (en la pantalla nadie cambia de lugar en la lista: se mueve). */
const filas = (van: Van) => {
  const l = [...van].sort((a, b) => b.puntos - a.puntos);
  return van.map((x) => l.indexOf(x));
};
/** Quien va empatado comparte el puesto. */
const puestoDe = (van: Van, pj: number) => 1 + van.filter((x) => x.puntos > (van.find((y) => y.pj === pj)?.puntos ?? 0)).length;

// ================================================================ la pantalla
export default function Vivo({ sala, salir, otra }: { sala: SalaVista; salir: () => void; otra: () => void }) {
  const p = sala.partida?.juego === "vivo" ? sala.partida : null, [v, pon] = useState(p), fin = sala.estado === "fin" ? sala.resultado : null;
  if (p && p !== v) pon(p);
  const id = (v?.id ?? sala.mesa ?? sala.resultado?.mesa)!, arte = VIVOS[id].clase === "mente" ? `mente/f-${id}-alto` : portadaDeVivo(id);
  useEffect(() => {
    const h = document.documentElement;
    h.dataset.carrera = "";
    h.style.overflow = "hidden";
    return () => {
      delete h.dataset.carrera;
      h.style.overflow = "";
    };
  }, []);
  return createPortal(
    <div className="vv" data-testid="vivo">
      <img className="vv-fondo" src={`${ARTE}${arte}.webp`} alt="" />
      {v ? <Carrera key={v.inicio.semilla} v={v} sala={sala} acabo={!!fin} salir={salir} /> : <header className="vv-tira"><span className="vv-sitio" /><BotonCharla sala={sala} /></header>}
      {fin && <Podio r={fin} sala={sala} id={id} salir={salir} otra={otra} />}
    </div>,
    document.body,
  );
}

/** Lo que llevaba quien tuvo que volver a cargar la página a media carrera. */
const clave = (semilla: number) => `vivo:${semilla}`;
const leeLoMio = (semilla: number) => {
  try {
    return JSON.parse(sessionStorage.getItem(clave(semilla)) || "null") as Pick<NonNullable<Ronda["sigue"]>, "jugadas" | "extra" | "h"> | null;
  } catch {
    return null;
  }
};

function Carrera({ v, sala, acabo, salir }: { v: VivoVista; sala: SalaVista; acabo: boolean; salir: () => void }) {
  const accion = VIVOS[v.id].clase === "accion", yo = v.van.find((x) => x.yo);
  // cuándo se sale y cuándo se para, en el reloj de este teléfono: se fija al llegar y ya no se mueve
  const [{ salida, hasta }] = useState(() => {
    const hasta = performance.now() - (Date.now() - juegosRed.get().at) + v.restanteMs;
    return { salida: hasta - v.duraMs, hasta };
  });
  const [fase, setFase] = useState<"antes" | "juega" | "para">(() => (performance.now() < salida ? "antes" : "juega"));
  /** Ya entregué. `vengo`: lo había entregado antes de volver a cargar la página (no hay tablero que enseñar). */
  const [listo, setListo] = useState(!!yo?.entrego), [vengo] = useState(!!yo?.entrego), [tabla, setTabla] = useState(vengo);
  const [intento, setIntento] = useState(0), [menu, setMenu] = useState(false), [mios, setMios] = useState(yo?.puntos ?? 0);
  const toma = useRef<(() => PartidaJugada | null) | null>(null), entregado = useRef(vengo);

  const mandar = useCallback(async (partida: PartidaJugada, sigue?: true) => {
    for (let k = 0; k < 6; k++) {
      const r = await juegosRed.accion("/sala/entrega", { partida, sigue });
      if (r.ok || (r.status >= 400 && r.status < 429) || sigue) return;
      await new Promise((x) => setTimeout(x, 800 + k * 600));
    }
  }, []);
  const termina = useCallback((p: PartidaJugada | null) => {
    if (entregado.current) return;
    entregado.current = true;
    setListo(true);
    if (p) void mandar(p);
  }, [mandar]);
  useEffect(() => {
    if (fase === "para") return;
    const x = setTimeout(() => setFase(fase === "antes" ? "juega" : "para"), Math.max(0, (fase === "antes" ? salida : hasta) - performance.now()));
    return () => clearTimeout(x);
  }, [fase, salida, hasta]);
  useEffect(() => {
    if (fase !== "para") return;
    setMenu(false);
    if (!entregado.current) suena.gong();
    termina(toma.current?.() ?? null);
  }, [fase, termina]);
  // si se va a otra aplicación, lo que lleva queda entregado por si no vuelve a tiempo
  useEffect(() => {
    const deja = () => {
      const p = document.hidden && !entregado.current ? toma.current?.() : null;
      if (p) void mandar(p, true);
    };
    document.addEventListener("visibilitychange", deja);
    return () => document.removeEventListener("visibilitychange", deja);
  }, [mandar]);
  // la tabla sale cuando el juego ya celebró (o cuando se acabó el tiempo)
  useEffect(() => {
    if (!listo) return setTabla(false);
    if (tabla) return;
    const x = setTimeout(() => setTabla(true), fase === "para" ? 500 : accion ? 2100 : 1700);
    return () => clearTimeout(x);
  }, [listo, tabla, fase, accion]);

  const suma = useCallback((n: number, g?: unknown) => {
    setMios(n);
    decirPuntos(n);
    try {
      if (g) sessionStorage.setItem(clave(v.inicio.semilla), JSON.stringify(g));
    } catch {
      /* sin espacio: si vuelve a cargar la página, empieza de nuevo */
    }
  }, [v.inicio.semilla]);
  const abre = useCallback(() => setMenu((x) => !x), []);
  const otro = async () => {
    setMenu(false);
    const p = !entregado.current ? toma.current?.() : null;
    if (p) await mandar(p);
    const r = await juegosRed.accion("/sala/entrega", { otro: true });
    if (!r.ok) return setListo(true);
    entregado.current = false;
    toma.current = null;
    setMios(0);
    setListo(false);
    setIntento((x) => x + 1);
  };

  // en la tira, mis puntos van al momento; los de los demás llegan por la red
  const cierra = useMemo(() => (v.cierraMs === null ? null : performance.now() - (Date.now() - juegosRed.get().at) + v.cierraMs), [v]);
  const mejor = Math.max(mios, yo?.puntos ?? 0), van = useMemo(() => v.van.map((x) => (x.yo ? { ...x, puntos: mejor, entrego: x.entrego || listo } : x)), [v.van, mejor, listo]);
  return (
    <>
      <Tira van={van} sala={sala} salida={salida} hasta={hasta} fase={fase} acabo={acabo} />
      {!vengo && <Red key={intento}><Campo id={v.id} inicio={v.inicio} salida={salida} anda={fase === "juega" && !menu && !listo} toma={toma} suma={suma} termina={termina} menu={abre} /></Red>}
      {fase === "antes" && <Salida v={v} salida={salida} />}
      {!acabo && fase === "juega" && !listo && <Gritos van={van} hasta={hasta} />}
      {menu && !acabo && <Opciones cerrar={abre} salir={salir} otro={accion && hasta - performance.now() > 15_000 ? () => void otro() : null} />}
      {tabla && !acabo && <Espera van={van} hasta={hasta} cierra={cierra} fase={fase} otro={accion ? () => void otro() : null} />}
    </>
  );
}

/** Si el juego no puede abrirse (un teléfono con poca memoria), la carrera no se cae con él: se intenta otra vez. */
class Red extends Component<{ children: ReactNode }, { mal: boolean }> {
  state = { mal: false };
  static getDerivedStateFromError() {
    return { mal: true };
  }
  render() {
    if (!this.state.mal) return this.props.children;
    return <div className="vv-mal" role="alert"><p>El juego no pudo abrirse en este aparato</p><button type="button" className="jg-jugar" onClick={() => this.setState({ mal: false })}><RotateCcw aria-hidden="true" /> Intentar otra vez</button></div>;
  }
}

// ---------------------------------------------------------------- el juego, que no se vuelve a pintar cuando avanzan los demás
type PropsCampo = { id: string; inicio: Inicio; salida: number; anda: boolean; toma: MutableRefObject<(() => PartidaJugada | null) | null>; suma: (n: number, g?: unknown) => void; termina: (p: PartidaJugada) => void; menu: () => void };
const nada = () => {};
const Campo = memo(function Campo({ id, inicio, salida, anda, toma, suma, termina, menu }: PropsCampo) {
  const viva = useMemo<Viva>(() => ({ salida, anda, toma: toma as Viva["toma"], suma, termina, menu }), [salida, anda, toma, suma, termina, menu]);
  const ronda = useMemo<Ronda>(() => {
    const suyo = { ...inicio, opciones: { ...inicio.opciones, l: lengua(id) } }, g = leeLoMio(inicio.semilla);
    return { inicio: suyo, llave: 1, sigue: g ? { ...g, inicio: suyo, t: 0, at: 0 } : undefined };
  }, [id, inicio]);
  return VIVOS[id].clase === "mente" ? <Partida d={JUEGOS_DE_MENTE[id]} ronda={ronda} viva={viva} otra={nada} capitulo={nada} salir={menu} /> : <DeAccion d={JUEGOS_DE_ACCION[id]} inicio={inicio} viva={viva} />;
});
function DeAccion({ d, inicio, viva }: { d: DefAccion; inicio: Inicio; viva: Viva }) {
  const Pantalla = useMemo(() => lazy(d.carga), [d]), { toma, suma, termina, menu } = viva;
  useEffect(() => {
    Bucle.actual = null;
    toma.current = () => Bucle.actual?.partida() as PartidaJugada;
    const mira = setInterval(() => {
      const b = Bucle.actual;
      if (!b) return;
      suma(Math.max(0, Math.round(b.e.puntos)));
      if (b.e.fin === null) return;
      clearInterval(mira);
      termina(b.partida());
    }, 250);
    const tecla = (ev: KeyboardEvent) => (ev.key === "Escape" || ev.key === "p") && menu();
    addEventListener("keydown", tecla);
    return () => {
      clearInterval(mira);
      removeEventListener("keydown", tecla);
    };
  }, [toma, suma, termina, menu]);
  return createPortal(
    <div className="ac" data-juego={d.id} data-testid="accion-partida">
      <Suspense fallback={<p className="jm-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Preparando el juego…</p>}>
        <Pantalla inicio={inicio} pausa={!viva.anda} pausar={menu} salir={menu} alTerminar={nada} />
      </Suspense>
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------- la tira de arriba
function Tira({ van, sala, salida, hasta, fase, acabo }: { van: Van; sala: SalaVista; salida: number; hasta: number; fase: string; acabo: boolean }) {
  const ya = useReloj(250), queda = Math.max(0, hasta - Math.max(ya, salida)), s = Math.ceil(queda / 1000), yo = van.find((x) => x.yo), puesto = yo ? puestoDe(van, yo.pj) : 0;
  // el que va delante avanza con el tiempo y llega a la bandera al final; los demás van detrás, según sus puntos
  const tope = Math.max(1, ...van.map((x) => x.puntos)), paso = 0.16 + 0.84 * (1 - queda / (hasta - salida)), fila = filas(van);
  return (
    <header className="vv-tira">
      <time data-poco={(fase === "juega" && s <= 30) || undefined} data-ya={(fase === "juega" && s <= 10) || undefined} translate="no" aria-label={tf("Quedan {0} segundos", s)} data-testid="vivo-reloj">{reloj(Math.ceil(queda / 1000) * 1000)}</time>
      {yo && yo.puntos > 0 && <b key={puesto} className="vv-puesto" data-n={puesto} translate="no" aria-label={tf("Vas en el puesto {0}", puesto)} data-testid="vivo-puesto">{puesto}</b>}
      <ol className="vv-pista" aria-label="Por dónde va cada quien">
        <Flag aria-hidden="true" />
        {van.map((x, i) => (
          <li key={x.pj} data-charla-pj={acabo ? undefined : x.pj} data-yo={x.yo || undefined} style={{ "--p": Math.min(1, (x.puntos / tope) * paso), zIndex: x.yo ? undefined : 10 - fila[i] } as CSSProperties} aria-label={`${x.nombre}: ${num(x.puntos)}`}>
            <Cara nombre={x.nombre} n={i} tam={34} />{x.entrego && <i><Check aria-hidden="true" /></i>}
          </li>
        ))}
      </ol>
      <BotonCharla sala={sala} />
    </header>
  );
}

/** «¡Pasaste a Beto!», «Ana te pasó», «Quedan 30 segundos». */
function Gritos({ van, hasta }: { van: Van; hasta: number }) {
  const antes = useRef(van), [g, setG] = useState<{ n: number; x: string; tono: "bien" | "mal" | "ojo" } | null>(null), libre = useRef(0);
  const grita = useCallback((x: string, tono: "bien" | "mal" | "ojo", manda = false) => {
    const ya = performance.now();
    if (ya < libre.current && !manda) return;
    libre.current = ya + 2200;
    setG({ n: ya, x, tono });
    if (tono === "bien") suena.regalo();
    else if (tono === "mal") suena.cuidado();
    else suena.metal();
  }, []);
  useEffect(() => {
    const a = antes.current, yo = van.find((x) => x.yo), mio = a.find((x) => x.yo)?.puntos ?? 0;
    antes.current = van;
    if (!yo) return;
    const era = (pj: number) => a.find((x) => x.pj === pj)?.puntos ?? 0;
    const pase = van.find((x) => !x.yo && era(x.pj) >= mio && x.puntos < yo.puntos && era(x.pj) > 0), paso = van.find((x) => !x.yo && era(x.pj) <= mio && x.puntos > yo.puntos && mio > 0);
    if (pase) grita(puestoDe(van, yo.pj) === 1 ? t("¡Vas primero!") : tf("Pasaste a {0}", pase.nombre), "bien");
    else if (paso) grita(tf("{0} te pasó", paso.nombre), "mal");
  }, [van, grita]);
  useEffect(() => {
    const x = setTimeout(() => grita(t("¡Quedan 30 segundos!"), "ojo", true), hasta - 30_000 - performance.now());
    if (hasta - 30_000 < performance.now()) clearTimeout(x);
    // los últimos cinco se oyen
    const l = [5, 4, 3, 2, 1].map((n) => hasta - n * 1000 - performance.now()).filter((ms) => ms > 0).map((ms) => setTimeout(() => suena.cuenta(1), ms));
    return () => [x, ...l].forEach(clearTimeout);
  }, [hasta, grita]);
  useEffect(() => {
    if (!g) return;
    const x = setTimeout(() => setG(null), 1900);
    return () => clearTimeout(x);
  }, [g]);
  return <p className="vv-grito" role="status" data-testid="vivo-grito">{g && <span key={g.n} data-tono={g.tono}>{g.x}</span>}</p>;
}

// ---------------------------------------------------------------- antes de salir
function Salida({ v, salida }: { v: VivoVista; salida: number }) {
  const n = Math.ceil((salida - useReloj(80)) / 1000), cerca = n <= 3;
  useEffect(() => {
    if (cerca) suena.cuenta(Math.max(1, n));
  }, [n, cerca]);
  useEffect(() => () => suena.cuenta(0), []);
  return (
    <div className="vv-salida" data-testid="vivo-salida">
      {cerca ? <b key={n} className="vv-n" translate="no">{Math.max(1, n)}</b> : (
        <div>
          <h1 className="font-serif italic">{t(VIVOS[v.id].nombre)}</h1>
          <p>El mismo tablero para todos</p>
          <ul>{v.van.map((x, i) => <li key={x.pj} style={{ "--i": i } as CSSProperties}><Cara nombre={x.nombre} n={i} tam={66} /><b translate="no">{x.nombre}</b></li>)}</ul>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- el menú, que no detiene el tiempo
function Sonido() {
  const si = !useSyncExternalStore(oirSonidoMesa, sonidoMesaApagado);
  return <button type="button" onClick={() => ponerSonidoMesa(!si)} aria-pressed={si}>{si ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />} {si ? "Con sonido" : "Sin sonido"}</button>;
}
function Opciones({ cerrar, salir, otro }: { cerrar: () => void; salir: () => void; otro: (() => void) | null }) {
  return (
    <div className="ac-pausa vv-menu" role="dialog" aria-modal="true" aria-labelledby="vv-m" data-testid="vivo-menu">
      <h2 id="vv-m" className="font-serif italic">El tiempo sigue</h2>
      <button type="button" autoFocus onClick={cerrar} data-testid="vivo-seguir"><Play aria-hidden="true" /> Seguir</button>
      {otro && <button type="button" onClick={otro}><RotateCcw aria-hidden="true" /> Empezar de nuevo</button>}
      <Sonido />
      <button type="button" onClick={salir} data-testid="vivo-dejar"><LogOut aria-hidden="true" /> Salir de la sala</button>
    </div>
  );
}

// ---------------------------------------------------------------- mientras los demás terminan
function Espera({ van, hasta, cierra, fase, otro }: { van: Van; hasta: number; cierra: number | null; fase: string; otro: (() => void) | null }) {
  const ya = useReloj(250), queda = Math.max(0, hasta - ya), sale = cierra === null ? 0 : Math.ceil((cierra - ya) / 1000), fila = filas(van), faltan = van.filter((x) => !x.entrego).length, [pido, setPido] = useState(false);
  return (
    <section className="vv-espera" aria-labelledby="vv-e" data-testid="vivo-espera">
      <h2 id="vv-e" className="font-serif italic">{fase === "para" ? "¡Tiempo!" : "¡Terminaste!"}</h2>
      <ol style={{ "--n": van.length } as CSSProperties}>
        {van.map((x, i) => (
          <li key={x.pj} data-yo={x.yo || undefined} style={{ "--y": fila[i] } as CSSProperties}>
            <b className="vv-puesto" data-n={puestoDe(van, x.pj)} translate="no">{puestoDe(van, x.pj)}</b><Cara nombre={x.nombre} n={i} tam={36} />
            <span translate="no">{x.nombre}</span>{x.entrego ? <Check aria-label="Terminó" /> : <i aria-hidden="true" />}<b translate="no"><Sube n={x.puntos} como={num} /></b>
          </li>
        ))}
      </ol>
      <p role="status">{fase === "juega" && sale > 0 ? tf("Ya terminaron todos. El podio sale en {0}", sale) : fase === "para" || !faltan ? <><Loader2 className="animate-spin" aria-hidden="true" /> Contando los puntos…</> : <>{faltan === 1 ? "Falta que termine uno" : tf("Faltan {0} por terminar", faltan)} · <time translate="no">{reloj(Math.ceil(queda / 1000) * 1000)}</time></>}</p>
      {otro && fase === "juega" && queda > 12_000 && <><button type="button" className="jg-jugar" disabled={pido} onClick={() => (setPido(true), otro())} data-testid="vivo-otro"><RotateCcw aria-hidden="true" /> Otro intento</button><small>Vale tu mejor intento</small></>}
    </section>
  );
}

// ---------------------------------------------------------------- el podio
const COMO_LE_FUE = (x: NonNullable<ResultadoVista["vivo"]>[number] | undefined) => (!x?.entrego ? <small>No alcanzó a entregar</small> : x.fin === 1 && x.ms ? <small>{tf("Lo terminó en {0}", reloj(x.ms))}</small> : null);
function Podio({ r, sala, id, salir, otra }: { r: ResultadoVista; sala: SalaVista; id: string; salir: () => void; otra: () => void }) {
  const yo = r.puestos.find((x) => x.yo), gane = !!yo?.gano, tres = r.puestos.slice(0, 3), demas = r.puestos.slice(3), primero = useRef<HTMLLIElement>(null), titulo = useRef<HTMLHeadingElement>(null);
  const silla = (pj: number, k: number) => { const i = sala.miembros.findIndex((m) => m.pj === pj); return i < 0 ? k : i; };
  const ganan = r.puestos.filter((x) => x.gano), dice = !ganan.length ? t("Nadie sumó puntos esta vez") : ganan.length > 1 ? t("¡Empate!") : gane ? t("¡Ganaste!") : tf("¡Ganó {0}!", ganan[0].nombre);
  const [fiesta, setFiesta] = useState(0), jefe = sala.miembros.find((m) => m.anfitrion), verso = JUEGOS.vivo.verso;
  // suben del tercero al primero
  useEffect(() => {
    titulo.current?.focus();
    const ms = quieto() ? 0 : 1000, x = setTimeout(() => {
      if (gane) setFiesta(1), vibra([20, 50, 30]);
      chispasDe(primero.current?.querySelector("img"), { n: 34, colores: ORO, fuerza: 1.3 });
      suena[yo?.puntos ? "triunfo" : "gong"]();
    }, ms);
    return () => clearTimeout(x);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="vv-final jm-final" role="dialog" aria-modal="true" aria-labelledby="vv-f" data-testid="vivo-final">
      <Confeti disparo={fiesta} />
      <div>
        <h2 id="vv-f" ref={titulo} tabIndex={-1} className="font-serif italic">{dice}</h2>
        <ol className="vv-podio" data-son={tres.length}>
          {tres.map((x, i) => (
            <li key={x.pj} ref={i ? undefined : primero} data-lugar={i + 1} data-charla-pj={x.pj} data-yo={x.yo || undefined}>
              <Cara nombre={x.nombre} n={silla(x.pj, i)} tam={i ? 62 : 78} /><b translate="no">{x.nombre}</b>
              <div><b translate="no">{x.puesto}</b><span translate="no" aria-label={tf("{0} puntos", num(x.puntos))}><Sube de={0} n={x.puntos} ms={1300} como={num} /></span></div>
              {COMO_LE_FUE(r.vivo?.find((y) => y.pj === x.pj))}
            </li>
          ))}
        </ol>
        {demas.length > 0 && <ol className="vv-demas" start={4}>{demas.map((x, i) => <li key={x.pj} data-charla-pj={x.pj} data-yo={x.yo || undefined}><b className="vv-puesto" translate="no">{x.puesto}</b><Cara nombre={x.nombre} n={silla(x.pj, i + 3)} tam={34} /><span translate="no">{x.nombre}</span><b translate="no">{num(x.puntos)}</b></li>)}</ol>}
        <CharlaDelFinal sala={sala} />
        {r.mio && r.mio.gozo > 0 && <p className="jm-premio">{tf("+{0} de gozo para tu personaje", r.mio.gozo)}</p>}
        {r.mio && <LoGanado juego={id} partida={null} />}
        <div className="jm-fin-pie">
          {sala.soyAnfitrion ? <button type="button" className="jg-jugar jm-ya" onClick={otra} data-testid="vivo-otra"><RotateCcw aria-hidden="true" /> Otra carrera</button> : jefe && <p className="vv-aguarda">{tf("Esperando a que {0} ponga otra", jefe.nombre)}</p>}
          <p><button type="button" onClick={salir} data-testid="vivo-salir"><X aria-hidden="true" /> Salir</button></p>
        </div>
        <blockquote data-no-traducir>{t(verso.text)}<cite>{t(verso.ref)}</cite></blockquote>
      </div>
    </div>
  );
}
