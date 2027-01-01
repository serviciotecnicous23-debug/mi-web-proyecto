/**
 * Los juegos de acción (/juegos/accion/…, pedido de Luis, 26-dic-2026): cada uno con su portada, su historia, sus misiones y sus
 * récords. La partida llena la pantalla y corre en el teléfono; al terminar, el servidor la repite para contarla.
 */
import { Suspense, lazy, useEffect, useMemo, useRef, useState, type CSSProperties, type ComponentType, type LazyExoticComponent } from "react";
import { createPortal } from "react-dom";
import { Link, Redirect, useRoute } from "wouter";
import { ArrowLeft, BookOpen, ChevronRight, Loader2, MapPin, Medal, Music2, Play, RotateCcw, Trophy, Users, Volume2, VolumeX, X } from "lucide-react";
import { useSyncExternalStore } from "react";
import { usarCatalogo, t, tf } from "@/idioma/contexto";
import type { Inicio } from "@shared/arcade/base";
import { NIVELES_BOT, type NivelBot } from "@shared/mesa";
import { CAMINOS } from "@shared/mesa/caminos";
import { VERSOS_CAMINO } from "@shared/mesa/caminos-versos";
import { JUEGOS_DE_ACCION } from "@/games/accion/juegos";
import { ConOtros } from "@/games/vivo/ConOtros";
import type { DefAccion, PropsDePantalla, Resultado } from "@/games/accion/tipos";
import { RecordDeAntes } from "@/games/accion/Antes";
import { Escoge, escogido } from "@/games/accion/Escoge";
import { cifras } from "@/games/accion/piezas";
import { Sube } from "@/games/Sube";
import { useChispa } from "@/games/chispa";
import "@/games/vivos.css";
import { suena } from "@/games/accion/sonido";
import { useAvance } from "@/games/camino/avance-red";
import { Historia, LoGanado, Misiones, Progreso, SigueLaHistoria, Tabla, VentanaDeCapitulo } from "@/games/camino/camino";
import { AvisosDeJuegos } from "@/games/mesa/avisos";
import { Confeti } from "@/games/templo/mesa/vida";
import { oirSonidoMesa, ponerSonidoMesa, sonidoMesaApagado } from "@/games/templo/mesa/mesa-sonido";
import "./juegos.css";
import "./juegos-de-mesa.css";
import "@/games/accion/accion.css";

const ARTE = "/arte-juegos/v1/";
type Ver = "jugar" | "historia" | "misiones" | "tabla";
const PESTANAS: { id: Ver; nombre: string; Icono: typeof Play }[] = [
  { id: "jugar", nombre: "Jugar", Icono: Play },
  { id: "historia", nombre: "Historia", Icono: BookOpen },
  { id: "misiones", nombre: "Misiones", Icono: Medal },
  { id: "tabla", nombre: "Récords", Icono: Trophy },
];
const pantallas = new Map<string, LazyExoticComponent<ComponentType<PropsDePantalla>>>();
const pantallaDe = (d: DefAccion) => {
  if (!pantallas.has(d.id)) pantallas.set(d.id, lazy(d.carga));
  return pantallas.get(d.id)!;
};
const recuerda = (id: string, n?: NivelBot): NivelBot => {
  try {
    if (n) localStorage.setItem(`accion-nivel:${id}`, n);
    const v = localStorage.getItem(`accion-nivel:${id}`);
    return v === "facil" || v === "dificil" ? v : "normal";
  } catch {
    return n ?? "normal";
  }
};

type Ronda = { inicio: Inicio; capitulo?: number; llave: number };

function Juego({ d }: { d: DefAccion }) {
  const a = useAvance(d.id), c = CAMINOS[d.id];
  const [ver, setVer] = useState<Ver>(() => { const v = new URLSearchParams(location.search).get("ver") as Ver; return PESTANAS.some((p) => p.id === v) ? v : "jugar"; });
  const [nivel, setNivel] = useState(() => recuerda(d.id));
  const [cual, setCual] = useState(() => escogido(d));
  const [escoge, setEscoge] = useState(false);
  const [abierto, setAbierto] = useState<number | null>(null);
  const [ronda, setRonda] = useState<Ronda | null>(null);
  const lista = useRef<HTMLDivElement>(null);
  const semilla = () => Math.floor(Math.random() * 2 ** 32);
  const jugar = (capitulo?: number) => {
    const cap = capitulo === undefined ? null : c.historia!.capitulos[capitulo];
    setAbierto(null);
    if (cap) setVer("historia");
    setRonda({ inicio: { semilla: semilla(), nivel: cap?.nivel ?? nivel, opciones: cap?.opciones ?? (d.elige ? { ...d.opciones, [d.elige.opcion]: cual } : d.opciones) }, capitulo, llave: Date.now() });
  };
  const mover = (x: number) => {
    const k = (PESTANAS.findIndex((p) => p.id === ver) + x + PESTANAS.length) % PESTANAS.length;
    setVer(PESTANAS[k].id);
    (lista.current?.children[k] as HTMLElement | undefined)?.focus();
  };
  useEffect(() => {
    const p = new URLSearchParams(location.search).get("jugar");
    if (p !== null) jugar(p ? Number(p) : undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (ronda) return <Partida key={ronda.llave} d={d} ronda={ronda} otra={() => jugar(ronda.capitulo)} capitulo={(k) => (setRonda(null), setVer("historia"), setAbierto(k))} salir={() => setRonda(null)} />;
  return (
    <div className="jm">
      <div className="jm-cabeza"><Link href="/juegos"><ArrowLeft aria-hidden="true" /> Juegos</Link></div>
      <div className="jm-preparar">
        <div className="jm-lado">
          <div className="jm-cubierta">
            <img src={`${ARTE}accion-${d.id}.webp`} alt="" width={960} height={960} />
            <div><h1 className="font-serif italic">{d.nombre}</h1><p>{d.corto}</p></div>
          </div>
          <Progreso juego={d.id} />
        </div>
        <div>
          <div ref={lista} className="cj-pestanas" role="tablist" aria-label="Qué ver de este juego" onKeyDown={(ev) => { const x = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0; if (x) { ev.preventDefault(); mover(x); } }}>
            {PESTANAS.map((p) => <button key={p.id} type="button" role="tab" id={`pestana-${p.id}`} aria-selected={p.id === ver} aria-controls="jm-panel" tabIndex={p.id === ver ? 0 : -1} onClick={() => setVer(p.id)} data-testid={`juego-ver-${p.id}`}><p.Icono aria-hidden="true" />{p.nombre}</button>)}
          </div>
          <div id="jm-panel" role="tabpanel" aria-labelledby={`pestana-${ver}`}>
            {ver === "historia" ? <Historia juego={d.id} abrir={setAbierto} /> : ver === "misiones" ? <Misiones juego={d.id} /> : ver === "tabla" ? <Tabla juego={d.id} marcas /> : (
              <>
                <SigueLaHistoria juego={d.id} abrir={setAbierto} />
                <div className="ac-marca"><span><small>Tu récord</small><b>{d.suelta}</b></span><b className="ac-puntos" translate="no" data-testid="accion-record">{cifras(a.total.marca ?? 0)}</b></div>
                {d.antes && <RecordDeAntes juego={d.antes} />}
                {d.elige && (
                  <button type="button" className="ac-elige" onClick={() => setEscoge(true)} data-testid="accion-elige">
                    {d.elige.gente ? <Users aria-hidden="true" /> : d.elige.lugar ? <MapPin aria-hidden="true" /> : <Music2 aria-hidden="true" />}<span><small>{t(d.elige.nombre)}</small><b>{t(d.elige.lista.find((x) => x.id === cual)!.nombre)}</b></span><ChevronRight aria-hidden="true" />
                  </button>
                )}
                <div className="jm-fichas ac-niveles" role="radiogroup" aria-label="Dificultad">
                  <b>Dificultad</b>
                  {(Object.keys(NIVELES_BOT) as NivelBot[]).map((n) => <button key={n} type="button" role="radio" aria-checked={n === nivel} onClick={() => setNivel(recuerda(d.id, n))}>{NIVELES_BOT[n].nombre}<small>{d.niveles[n]}</small></button>)}
                </div>
                <div className="jm-pega"><button type="button" className="jg-jugar jm-ya" onClick={() => jugar()} data-testid="accion-jugar"><Play aria-hidden="true" /> Jugar</button></div>
                <ConOtros juego={d.id} />
                <details className="jm-como"><summary>Cómo se juega</summary><ul>{d.como.map((l) => <li key={l}>{l}</li>)}</ul></details>
              </>
            )}
          </div>
        </div>
      </div>
      {escoge && <Escoge d={d} va={cual} elegir={(x) => (setCual(escogido(d, x)), setEscoge(false))} cerrar={() => setEscoge(false)} />}
      {abierto !== null && <VentanaDeCapitulo juego={d.id} k={abierto} cerrar={() => setAbierto(null)} jugar={jugar} />}
    </div>
  );
}

function Sonido() {
  const si = !useSyncExternalStore(oirSonidoMesa, sonidoMesaApagado);
  return <button type="button" onClick={() => ponerSonidoMesa(!si)} aria-pressed={si} data-testid="accion-sonido">{si ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />} {si ? "Con sonido" : "Sin sonido"}</button>;
}

function Partida({ d, ronda, otra, capitulo, salir }: { d: DefAccion; ronda: Ronda; otra: () => void; capitulo: (k: number) => void; salir: () => void }) {
  const Pantalla = pantallaDe(d), c = CAMINOS[d.id];
  const antes = useAvance(d.id).total.marca ?? 0;
  const [record] = useState(antes);
  const [pausa, setPausa] = useState(false);
  const [cuenta, setCuenta] = useState(0);
  const [fin, setFin] = useState<Resultado | null>(null);
  // al volver de la pausa se cuenta hasta tres, para acomodar el dedo
  useEffect(() => {
    if (!cuenta) return;
    suena.cuenta(cuenta);
    const x = setTimeout(() => (setCuenta(cuenta - 1), cuenta === 1 && (setPausa(false), suena.cuenta(0))), 600);
    return () => clearTimeout(x);
  }, [cuenta]);
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    const para = () => document.hidden && setPausa(true);
    const tecla = (ev: KeyboardEvent) => (ev.key === "Escape" || ev.key === "p") && setPausa((x) => (x ? x : true));
    document.addEventListener("visibilitychange", para);
    addEventListener("keydown", tecla);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("visibilitychange", para);
      removeEventListener("keydown", tecla);
    };
  }, []);
  const inicio = useMemo(() => ronda.inicio, [ronda]);
  const cap = ronda.capitulo === undefined ? undefined : c.historia!.capitulos[ronda.capitulo];
  const sigue = cap && fin?.gano === 1 && c.historia!.capitulos[ronda.capitulo! + 1] ? ronda.capitulo! + 1 : null;
  return createPortal(
    <div className="ac" data-juego={d.id} data-testid="accion-partida">
      <Suspense fallback={<p className="jm-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Preparando el juego…</p>}>
        <Pantalla inicio={inicio} pausa={pausa || !!fin} pausar={() => !fin && setPausa(true)} salir={() => (fin ? salir() : setPausa(true))} alTerminar={setFin} />
      </Suspense>
      {pausa && !fin && !cuenta && (
        <div className="ac-pausa" role="dialog" aria-modal="true" aria-labelledby="ac-p" data-testid="accion-pausado">
          <h2 id="ac-p" className="font-serif italic">Pausa</h2>
          <button type="button" autoFocus onClick={() => setCuenta(3)} data-testid="accion-seguir"><Play aria-hidden="true" /> Seguir</button>
          <button type="button" onClick={otra}><RotateCcw aria-hidden="true" /> Empezar de nuevo</button>
          <Sonido />
          <button type="button" onClick={salir} data-testid="accion-dejar"><X aria-hidden="true" /> Salir</button>
        </div>
      )}
      {cuenta > 0 && <div className="ac-cuenta" aria-hidden="true"><span key={cuenta}>{cuenta}</span></div>}
      {fin && (
        <div className="jm-final" role="dialog" aria-modal="true" aria-labelledby="jm-fin" data-testid="accion-final">
          <Confeti disparo={fin.gano === 1 ? 1 : 0} />
          <div>
            <h2 id="jm-fin" className="font-serif italic">{t(fin.titulo)}</h2>
            <b className="ac-puntos ac-total" translate="no" aria-label={String(fin.puntos)}><Sube de={0} n={fin.puntos} ms={1200} como={cifras} /></b>
            {fin.puntos > record && record > 0 && <p className="ac-record">{tf("¡Nuevo récord! El de antes era {0}", record.toLocaleString("es-419"))}</p>}
            <div className="ac-fin">{fin.filas.map((f) => <div key={f.t}><small>{t(f.t)}</small><b translate="no">{f.v}</b></div>)}</div>
            {fin.tabla && <ol className="ac-tabla" aria-label="Cómo llegaron">{fin.tabla.map((x, i) => <li key={x.nombre} data-yo={x.yo || undefined} style={{ "--c": x.color } as CSSProperties}><b translate="no">{tf("{0}.º", i + 1)}</b><span>{t(x.nombre)}</span><small translate="no">{x.v}</small></li>)}</ol>}
            <LoGanado juego={d.id} partida={fin.partida} capitulo={ronda.capitulo} />
            {cap && <blockquote data-no-traducir>{t(VERSOS_CAMINO[cap.ref])}<cite>{t(cap.ref)}</cite></blockquote>}
            <div className="jm-fin-pie">
              {sigue !== null ? <button type="button" className="jg-jugar jm-ya" onClick={() => capitulo(sigue)} data-testid="accion-siguiente"><Play aria-hidden="true" /> Siguiente capítulo</button> : <button type="button" className="jg-jugar jm-ya" onClick={otra} data-testid="accion-otra"><RotateCcw aria-hidden="true" /> {fin.gano === 1 ? "Otra partida" : "Intentar otra vez"}</button>}
              <p>{sigue !== null && <button type="button" onClick={otra}><RotateCcw aria-hidden="true" /> Repetir</button>}<button type="button" onClick={salir}><X aria-hidden="true" /> Salir</button></p>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}

export default function JuegosDeAccion() {
  usarCatalogo("juego");
  useChispa();
  const [, r] = useRoute("/juegos/accion/:juego");
  const d = r?.juego && Object.hasOwn(JUEGOS_DE_ACCION, r.juego) ? JUEGOS_DE_ACCION[r.juego] : null;
  useEffect(() => {
    if (d) document.title = `${d.nombre} · Juegos · Avivando el Fuego`;
  }, [d]);
  return d ? <><Juego key={d.id} d={d} /><AvisosDeJuegos /></> : <Redirect to="/juegos" />;
}
