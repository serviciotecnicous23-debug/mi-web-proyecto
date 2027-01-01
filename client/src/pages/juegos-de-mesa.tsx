/**
 * Los juegos de mesa desde afuera (pedido de Luis, 26-dic-2026): ajedrez, dominó, parchís… sin entrar a Jerusalén en línea.
 * - Contra la computadora o varios en el mismo teléfono: la partida corre aquí (games/mesa/motor.ts).
 * - En línea: las mismas salas del patio (server/juegos-grupo.ts), con su código o su enlace (/juegos/mesa/sala/CODIGO).
 * Los tableros son los mismos de adentro; las portadas y las caras, pinturas (docs/arte-de-los-juegos.md).
 */
import { Fragment, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, Redirect, useLocation, useRoute } from "wouter";
import { ArrowLeft, BookOpen, Check, Cpu, Eye, Gem, Loader2, Medal, Minus, Play, Plus, RotateCcw, Share2, Smartphone, Trophy, Users, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { t, usarCatalogo } from "@/idioma/contexto";
import { MESAS } from "@shared/mesa/index";
import { NIVELES_BOT, NOMBRES_BOT, SIN_TIEMPO, opcionesDeSala, opcionesElegidas, type MesaVista, type NivelBot } from "@shared/mesa";
import { JUEGOS, limpiarCodigo, type InvitableSala, type SalaVista } from "@shared/juegos-grupo";
import { VIVOS, esVivo, portadaDeVivo } from "@shared/vivo";
import { juegosRed, pedirJuegos, useJuegos } from "@/games/templo/juegos-red";
import { BotonSonido, Cara, Confeti, conNombres, fijarCaras, sinRobot, sinRobots } from "@/games/templo/mesa/vida";
import { CATALOGO } from "@/games/catalogo";
import { Fichas } from "@/games/mesa/fichas";
import { SeEspera, enReloj, leQuedan, sinPrisa, useAvisosDeMesa } from "@/games/mesa/tiempo";
import { ElegirFigura, ponMiFigura, retratoFigura, useMiFigura } from "@/games/mesa/figuras";
import { CON_FIGURA, figurasDePersonas } from "@shared/mesa/figuras";
import { CON_RELOJ, DE_TURNOS, EN_3D } from "@/games/mesa/pantallas";
import { portadaMesa } from "@/games/mesa/portadas";
import { PremioDeVitrina } from "@/games/mesa3d/premio";
import { CintaCtx } from "@/games/mesa/cinta";
import { SOLO_EN_LINEA, cfgDeCapitulo, enEsteTelefono, leerGuardada, narradorDe, nombreDelNarrador, usePartidaLocal, type Config, type Guardada } from "@/games/mesa/motor";
import { Historia, LoGanado, Misiones, Progreso, SigueLaHistoria, Tabla, VentanaDeCapitulo } from "@/games/camino/camino";
import { Piezas } from "@/games/camino/piezas";
import { CAMINOS } from "@shared/mesa/caminos";
import { VERSOS_CAMINO } from "@shared/mesa/caminos-versos";
import { VITRINAS } from "@shared/mesa/colecciones";
import { AvisosDeJuegos } from "@/games/mesa/avisos";
import { useConexionMesa, usePuerta } from "@/games/mesa/conexion";
import { PuertaCerrada } from "@/games/mesa/puerta";
import { useChispa } from "@/games/chispa";
import { BotonCharla, CharlaDelFinal, CharlaEnSala } from "@/games/voz/Charla";
import { vozRed } from "@/games/voz/voz-red";
import "./juegos.css";
import "@/games/vivos.css";
import "./juegos-de-mesa.css";

const ARTE = "/arte-juegos/v1/";
const portada = (id: string) => `${ARTE}${portadaMesa(id)}.webp`;
type Modo = "computadora" | "telefono" | "linea";
type Asientos = MesaVista["asientos"];

function Cabeza({ a, texto, titulo }: { a: string; texto: string; titulo: string }) {
  return (
    <div className="jm-cabeza">
      <Link href={a}><ArrowLeft aria-hidden="true" /> {texto}</Link>
      <h1>{titulo}</h1>
    </div>
  );
}

// ---------------------------------------------------------------- preparar la partida
const MODOS: { id: Modo; nombre: string; texto: string; Icono: typeof Cpu }[] = [
  { id: "computadora", nombre: "Contra la computadora", texto: "Elige qué tan difícil", Icono: Cpu },
  { id: "telefono", nombre: "En este teléfono", texto: "Se pasa de mano en mano", Icono: Smartphone },
  { id: "linea", nombre: "En línea", texto: "Cada uno en su teléfono", Icono: Users },
];

type Ver = "jugar" | "historia" | "misiones" | "tabla" | "piezas";
const PESTANAS: { id: Ver; nombre: string; Icono: typeof Cpu }[] = [
  { id: "jugar", nombre: "Jugar", Icono: Play },
  { id: "historia", nombre: "Historia", Icono: BookOpen },
  { id: "misiones", nombre: "Misiones", Icono: Medal },
  { id: "tabla", nombre: "Tabla", Icono: Trophy },
  { id: "piezas", nombre: "Piezas", Icono: Gem },
];
function Pestanas({ id, ver, setVer }: { id: string; ver: Ver; setVer: (v: Ver) => void }) {
  const l = PESTANAS.filter((p) => (p.id === "historia" ? CAMINOS[id].historia : p.id === "piezas" ? VITRINAS[id] : true));
  const lista = useRef<HTMLDivElement>(null);
  const mover = (d: number) => {
    const k = (l.findIndex((p) => p.id === ver) + d + l.length) % l.length;
    setVer(l[k].id);
    (lista.current?.children[k] as HTMLElement | undefined)?.focus();
  };
  return (
    <div ref={lista} className="cj-pestanas" role="tablist" aria-label="Qué ver de este juego" onKeyDown={(ev) => { const d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0; if (d) { ev.preventDefault(); mover(d); } }}>
      {l.map((p) => <button key={p.id} type="button" role="tab" id={`pestana-${p.id}`} aria-selected={p.id === ver} aria-controls="jm-panel" tabIndex={p.id === ver ? 0 : -1} onClick={() => setVer(p.id)} data-testid={`juego-ver-${p.id}`}><p.Icono aria-hidden="true" />{p.nombre}</button>)}
    </div>
  );
}

function Juego({ id }: { id: string }) {
  const def = MESAS[id];
  const { user } = useAuth();
  const yo = (user as { firstName?: string | null } | null | undefined)?.firstName?.trim() || "Tú";
  const [guardada, setGuardada] = useState(() => leerGuardada(id));
  const [mesa, setMesa] = useState<{ cfg: Config; e: Guardada | null; llave: number } | null>(() =>
    guardada && new URLSearchParams(location.search).has("seguir") ? { cfg: guardada.cfg, e: guardada, llave: 0 } : null,
  );
  const modos = MODOS.filter((m) => m.id === "linea" || (m.id === "computadora" ? !SOLO_EN_LINEA.has(id) : enEsteTelefono(id)));
  const [modo, setModo] = useState<Modo>(modos[0].id);
  const [nivel, setNivel] = useState<NivelBot>("normal");
  const [rivales, setRivales] = useState(def.min - 1);
  const [gente, setGente] = useState<string[]>(() => Array.from({ length: def.min }, () => ""));
  const [opciones, setOpciones] = useState(() => opcionesElegidas(def, {}));
  // en los tableros donde se camina, cada quien elige su figura
  const conFigura = CON_FIGURA.has(id), mia = useMiFigura();
  const [suyas, setSuyas] = useState<(string | null)[]>([]);
  const [cambia, setCambia] = useState<number | null>(null);
  const figuras = figurasDePersonas(modo === "telefono" ? gente.map((g, i) => ({ nombre: g.trim() || `Jugador ${i + 1}`, figura: suyas[i] })) : [{ nombre: yo, figura: mia }]);
  const [ver, setVer] = useState<Ver>(() => { const v = new URLSearchParams(location.search).get("ver") as Ver; return PESTANAS.some((p) => p.id === v) ? v : "jugar"; });
  const [capitulo, setCapitulo] = useState<number | null>(null);
  const jugarCapitulo = (k: number) => {
    setCapitulo(null);
    setVer("historia");
    setMesa({ cfg: cfgDeCapitulo(id, k, yo), e: null, llave: Date.now() });
  };

  if (mesa)
    return (
      <MesaLocal key={mesa.llave} cfg={mesa.cfg} inicial={mesa.e} otra={() => setMesa({ cfg: mesa.cfg, e: null, llave: mesa.llave + 1 })} capitulo={(k) => (setMesa(null), setVer("historia"), setCapitulo(k))} salir={() => (setGuardada(leerGuardada(id)), setMesa(null))} />
    );
  const empezar = () => {
    const telefono = modo === "telefono";
    setMesa({
      cfg: { juego: id, modo: telefono ? "telefono" : "computadora", nivel, nombres: telefono ? gente.map((g, i) => g.trim() || `Jugador ${i + 1}`) : [yo], bots: telefono ? 0 : rivales, primerBot: Math.floor(Math.random() * NOMBRES_BOT.length), opciones, ...(conFigura && telefono ? { figuras } : {}) },
      e: null,
      llave: Date.now(),
    });
    window.scrollTo(0, 0);
  };
  return (
    <div className="jm">
      <Cabeza a="/juegos" texto="Juegos" titulo="" />
      <div className="jm-preparar">
        <div className="jm-lado">
          <div className="jm-cubierta">
            <img src={portada(id)} alt="" width={960} height={960} />
            <div><h1 className="font-serif italic">{def.nombre}</h1><p>{def.corto}</p></div>
          </div>
          <Progreso juego={id} />
        </div>
        <div>
          <Pestanas id={id} ver={ver} setVer={setVer} />
          <div id="jm-panel" role="tabpanel" aria-labelledby={`pestana-${ver}`}>
          {ver === "historia" ? <Historia juego={id} abrir={setCapitulo} /> : ver === "misiones" ? <Misiones juego={id} /> : ver === "tabla" ? <Tabla juego={id} /> : ver === "piezas" ? <Piezas juego={id} /> : <>
          {guardada && (
            <button type="button" className="jm-seguir" onClick={() => setMesa({ cfg: guardada.cfg, e: guardada, llave: 1 })} data-testid="mesa-seguir">
              <span><small>Tienes una partida sin terminar</small><b>Seguir jugando</b></span><Play aria-hidden="true" />
            </button>
          )}
          <SigueLaHistoria juego={id} abrir={setCapitulo} />
          <div className="jm-modos" role="radiogroup" aria-label="Cómo quieres jugar">
            {modos.map((m) => (
              <button key={m.id} type="button" role="radio" aria-checked={m.id === modo} onClick={() => setModo(m.id)} data-testid={`mesa-modo-${m.id}`}>
                <m.Icono aria-hidden="true" /><span><b>{m.nombre}</b><small>{m.texto}</small></span>{m.id === modo && <Check aria-hidden="true" />}
              </button>
            ))}
          </div>
          {modo === "computadora" && <Fichas titulo="Dificultad" valores={(Object.keys(NIVELES_BOT) as NivelBot[]).map((n) => ({ id: n, nombre: NIVELES_BOT[n].nombre }))} elegido={nivel} elegir={setNivel} />}
          {modo === "computadora" && def.max > def.min && (
            <Fichas titulo="Rivales" valores={Array.from({ length: Math.min(def.max - 1, 5) - def.min + 2 }, (_, i) => String(def.min - 1 + i)).map((n) => ({ id: n, nombre: n }))} elegido={String(rivales)} elegir={(v) => setRivales(Number(v))} />
          )}
          {modo === "computadora" && conFigura && <div className="jm-fichas"><b>Tu figura</b><ElegirFigura titulo="Tu figura" elegida={figuras[0]} elegir={ponMiFigura} /></div>}
          {modo === "telefono" && (
            <div className="jm-nombres">
              <b>Quiénes juegan</b>
              {gente.map((g, i) => (
                <Fragment key={i}>
                  <label>
                    {conFigura ? <button type="button" className="jm-su-figura" aria-expanded={cambia === i} aria-label={`Cambiar la figura del jugador ${i + 1}`} onClick={() => setCambia(cambia === i ? null : i)}><img src={retratoFigura(figuras[i])} alt="" width={52} height={52} /></button> : <Cara nombre={g || String(i + 1)} n={i} />}
                    <input value={g} maxLength={18} placeholder={`Jugador ${i + 1}`} aria-label={`Nombre del jugador ${i + 1}`} onChange={(ev) => setGente(gente.map((x, k) => (k === i ? ev.target.value : x)))} />
                  </label>
                  {conFigura && cambia === i && <ElegirFigura titulo={`Figura del jugador ${i + 1}`} elegida={figuras[i]} elegir={(f) => (setSuyas(gente.map((_, k) => (k === i ? f : (suyas[k] ?? null)))), setCambia(null))} />}
                </Fragment>
              ))}
              {def.max > def.min && (
                <p>
                  <button type="button" disabled={gente.length <= def.min} onClick={() => setGente(gente.slice(0, -1))} aria-label="Quitar un jugador"><Minus aria-hidden="true" /></button>
                  <button type="button" disabled={gente.length >= Math.min(def.max, 6)} onClick={() => setGente([...gente, ""])} aria-label="Agregar un jugador"><Plus aria-hidden="true" /></button>
                </p>
              )}
            </div>
          )}
          {modo !== "linea" && (def.opciones ?? []).map((o) => <Fichas key={o.id} titulo={o.nombre} valores={o.valores} elegido={opciones[o.id]} elegir={(v) => setOpciones({ ...opciones, [o.id]: v })} />)}
          {modo === "linea" ? <EnLinea que={{ juego: "mesa", mesa: id }} /> : <div className="jm-pega"><button type="button" className="jg-jugar jm-ya" onClick={empezar} data-testid="mesa-jugar"><Play aria-hidden="true" /> Jugar</button></div>}
          <details className="jm-como">
            <summary>Cómo se juega</summary>
            <ul>{def.como.map((l: string) => <li key={l}>{l}</li>)}</ul>
          </details>
          </>}
          </div>
        </div>
      </div>
      {capitulo !== null && <VentanaDeCapitulo juego={id} k={capitulo} cerrar={() => setCapitulo(null)} jugar={jugarCapitulo} />}
    </div>
  );
}

// ---------------------------------------------------------------- la mesa (la misma para este teléfono y para en línea)
type PropsDeMesa = {
  id: string; vista: unknown; en: number; jugadas: unknown[]; silla: number | null; juegan: number[]; asientos: Asientos; ultima: MesaVista["ultima"];
  jugar: (j: unknown) => Promise<string | null>; salir: () => void; termino?: boolean;
  /** En línea: la partida como la manda la sala, para el reloj y a quién se espera. */
  enLinea?: MesaVista;
  /** En línea: los botones para hablar con los demás. */
  charla?: ReactNode; children?: ReactNode;
};
function Mesa({ id, vista, en, jugadas, silla, juegan, asientos, ultima, jugar, salir, termino, enLinea, charla, children }: PropsDeMesa) {
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), Math.max(3500, aviso.length * 90));
    return () => clearTimeout(t);
  }, [aviso]);
  useAvisosDeMesa(enLinea, setAviso);
  async function mandar(j: unknown) {
    const no = await jugar(j);
    setAviso(no);
    return no ? { ok: false, message: no } : { ok: true };
  }
  async function porTurno(j: unknown) {
    if (ocupado) return;
    setOcupado(true);
    await mandar(j);
    setOcupado(false);
  }
  // la mesa llena la pantalla: la página de atrás no se mueve
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);
  const Turnos = DE_TURNOS[id];
  const Reloj = CON_RELOJ[id];
  const meToca = silla !== null && juegan.includes(silla);
  return createPortal(
    <div className="jm-mesa" data-juego={id} data-tres={EN_3D.has(id) || undefined} data-testid="mesa-abierta">
      <header>
        <button type="button" onClick={salir} aria-label="Salir de la mesa"><ArrowLeft aria-hidden="true" /></button>
        <h1>{MESAS[id].nombre}</h1>
        {enLinea && !MESAS[id].relojPropio && enLinea.relojMs !== null && <Cuenta m={enLinea} en={en} />}
        {charla}
        {(id in DE_TURNOS || EN_3D.has(id)) && <BotonSonido />}
      </header>
      <div className="jm-tablero dark">
        <Suspense fallback={<p className="jm-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Poniendo la mesa…</p>}>
          {Turnos ? (
            <Turnos vista={vista} jugadas={jugadas} miAsiento={silla} juegan={juegan} asientos={asientos} ultima={ultima} jugar={(j) => void porTurno(j)} ocupado={ocupado || !meToca || !!termino} />
          ) : Reloj ? (
            <Reloj vista={vista} nombres={asientos.map((a) => a.nombre)} bots={asientos.map((a) => !!a.bot)} jugar={mandar} recibidaEn={en} />
          ) : null}
        </Suspense>
      </div>
      {aviso ? <p className="jm-aviso" role="status">{aviso}</p> : enLinea?.falta && <SeEspera falta={enLinea.falta} className="jm-aviso" />}
      {children}
    </div>,
    document.body,
  );
}

function Cuenta({ m, en }: { m: MesaVista; en: number }) {
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  const s = leQuedan(m, Math.max(0, ahora - en)) ?? 0;
  return <span className="jm-reloj" data-poco={s <= 10 || undefined} data-testid="mesa-reloj">{enReloj(s)}</span>;
}

function Final({ id, gane, titulo, filas, premio, verso, sigue, otra, salir }: { id: string; gane: boolean; titulo: string; filas: { nombre: string; n: number; detalle: string; gano: boolean }[]; premio?: ReactNode; verso?: { text: string; ref: string }; sigue?: (() => void) | null; otra: (() => void) | null; salir: () => void }) {
  const [ver, setVer] = useState(true);
  const v = verso ?? MESAS[id].verso;
  return (
    <>
    {!ver && <button type="button" className="jm-ver" onClick={() => setVer(true)}><Trophy aria-hidden="true" /> Ver el resultado</button>}
    <div className="jm-final" hidden={!ver} role="dialog" aria-modal="true" aria-labelledby="jm-fin" data-testid="mesa-final">
      <Confeti disparo={gane ? 1 : 0} />
      <div>
        <h2 id="jm-fin" className="font-serif italic">{sinRobots(titulo)}</h2>
        <ol>{filas.map((f) => <li key={f.n} data-gano={f.gano || undefined}><Cara nombre={f.nombre} n={f.n} /><span><b translate={f.nombre === "Tú" ? undefined : "no"}>{f.nombre === "Tú" ? t("Tú") : sinRobot(f.nombre)}</b><small>{f.detalle}</small></span>{f.gano && <Trophy aria-label="Ganó" />}</li>)}</ol>
        {premio}
        <blockquote data-no-traducir>{t(v.text)}<cite>{t(v.ref)}</cite></blockquote>
        <div className="jm-fin-pie">
          {sigue ? <button type="button" className="jg-jugar jm-ya" onClick={sigue} data-testid="mesa-siguiente"><Play aria-hidden="true" /> Siguiente capítulo</button> : otra && <button type="button" className="jg-jugar jm-ya" onClick={otra} data-testid="mesa-otra"><RotateCcw aria-hidden="true" /> Otra partida</button>}
          <p>{sigue && otra && <button type="button" onClick={otra} data-testid="mesa-otra"><RotateCcw aria-hidden="true" /> Repetir</button>}<button type="button" onClick={() => setVer(false)}><Eye aria-hidden="true" /> Tablero</button><button type="button" onClick={salir}><X aria-hidden="true" /> Salir</button></p>
        </div>
      </div>
    </div>
    </>
  );
}

function MesaLocal({ cfg, inicial, otra, capitulo, salir }: { cfg: Config; inicial: Guardada | null; otra: () => void; capitulo: (k: number) => void; salir: () => void }) {
  const quien = narradorDe(cfg);
  const mia = useMiFigura();
  fijarCaras([], quien ? { nombre: nombreDelNarrador(cfg)!, id: quien } : null, CON_FIGURA.has(cfg.juego) ? cfg.nombres.map((nombre, i) => ({ nombre, figura: cfg.figuras?.[i] ?? (i ? null : mia) })) : null);
  useEffect(() => () => fijarCaras([]), []);
  const p = usePartidaLocal(cfg, inicial);
  const [paso, setPaso] = useState(false);
  const caps = CAMINOS[cfg.juego].historia?.capitulos, cap = cfg.capitulo === undefined ? undefined : caps?.[cfg.capitulo];
  const [fin, setFin] = useState(false);
  useEffect(() => {
    if (!p.fin) return;
    // en la generala y la lotería, lo que se gana se celebra en la mesa: el cuadro espera a que se vea
    const t = setTimeout(() => setFin(true), cfg.juego === "generala" || cfg.juego === "loteria" ? 2800 : 1600);
    return () => clearTimeout(t);
  }, [p.fin, cfg.juego]);
  const varios = cfg.modo === "telefono";
  const nombres = p.asientos.map((a) => a.nombre);
  const gane = !!p.fin && !varios && p.fin.ganadores.includes(0);
  return (
    <CintaCtx.Provider value={p.partida}>
    <Mesa id={cfg.juego} vista={p.vista.v} en={p.vista.en} jugadas={p.jugadas} silla={p.silla} juegan={p.juegan} asientos={p.asientos.map((a) => ({ ...a, yo: a.n === p.silla }))} ultima={p.ultima} jugar={async (j) => p.jugar(j)} salir={salir} termino={!!p.fin}>
      {p.tapada && !p.fin && (
        <div className="jm-tapa">
          <Cara nombre={nombres[p.silla]} n={p.silla} tam={104} />
          <h2>Turno de {nombres[p.silla]}</h2>
          <p>Pásale el teléfono. Nadie más debe mirar.</p>
          <button type="button" className="jg-jugar" onClick={p.destapar} data-testid="mesa-destapar"><Eye aria-hidden="true" /> Ver mis fichas</button>
        </div>
      )}
      {fin && p.fin && (
        <Final id={cfg.juego} gane={gane || (varios && p.fin.ganadores.length > 0)} titulo={gane ? "¡Ganaste!" : conNombres(p.fin.titulo, nombres.map(sinRobot))} filas={p.asientos.map((a) => ({ nombre: a.nombre, n: a.n, detalle: p.fin!.detalle[a.n] ?? "", gano: p.fin!.ganadores.includes(a.n) })).sort((x, y) => Number(y.gano) - Number(x.gano))} premio={<>{gane && <PremioDeVitrina juego={cfg.juego} partida={p.partida()} />}{!varios && p.partida() && <LoGanado juego={cfg.juego} partida={p.partida()} capitulo={cfg.capitulo} alSaber={(g) => setPaso(!!g && !!(g.estrellas & 1))} />}</>} verso={cap && { text: VERSOS_CAMINO[cap.ref], ref: cap.ref }} sigue={paso && caps?.[cfg.capitulo! + 1] ? () => capitulo(cfg.capitulo! + 1) : null} otra={otra} salir={salir} />
      )}
    </Mesa>
    </CintaCtx.Provider>
  );
}

// ---------------------------------------------------------------- en línea: las salas del patio
const Vivo = lazy(() => import("@/games/vivo/Vivo"));
const OpcionesVivo = lazy(() => import("@/games/vivo/Opciones"));
/** Lo que se juega en una sala: uno de mesa, o uno en el que juegan todos a la vez (shared/vivo.ts). */
type Que = { juego: "mesa" | "vivo"; mesa: string };
const loDe = (s: SalaVista | null): Que | null => (s?.juego === "mesa" && s.mesa && MESAS[s.mesa] ? { juego: "mesa", mesa: s.mesa } : s?.juego === "vivo" && esVivo(s.mesa) ? { juego: "vivo", mesa: s.mesa } : null);
const paginaDe = (q: Que | null) => CATALOGO.find((x) => x.id === q?.mesa)?.ir ?? "/juegos";

const SALA = "juegos:sala";
function leeSala(codigo: string): Que | null {
  try {
    const x = JSON.parse(sessionStorage.getItem(SALA) || "null");
    return x?.codigo === codigo ? x.que : null;
  } catch {
    return null;
  }
}
const guardaSala = (codigo: string, que: Que | null) => {
  try {
    sessionStorage.setItem(SALA, JSON.stringify({ codigo, que }));
  } catch {
    /* sin espacio: solo se pierde el botón de abrir otra */
  }
};

/** `ya`: viene de «Jugar con otros», así que la sala se abre sola. */
function EnLinea({ que, codigo, ya }: { que?: Que; codigo?: string; ya?: boolean }) {
  const [, ir] = useLocation();
  const [puerta, mirar] = usePuerta();
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const red = useConexionMesa(puerta === "lista");
  const { sala, at, aviso: cerrada } = useJuegos();
  const intento = useRef(false), yendo = useRef(false), /** Lo que se jugaba en esta sala cuando estuve en ella, por si se cierra (o se vuelve a cargar la página). */ tuvo = useRef<Que | null>(codigo ? leeSala(codigo) : null), estuve = useRef(false);
  const aqui = sala && sala.codigo === codigo ? loDe(sala) : null;
  if (aqui) (tuvo.current = aqui), (estuve.current = true);
  const [juegoAqui, mesaAqui] = [aqui?.juego, aqui?.mesa];
  useEffect(() => {
    if (codigo && juegoAqui && mesaAqui) guardaSala(codigo, { juego: juegoAqui, mesa: mesaAqui });
  }, [codigo, juegoAqui, mesaAqui]);
  useEffect(() => {
    if (red !== "conectado" || !codigo || sala || intento.current) return;
    intento.current = true;
    // (si ya estaba en otra, se le pregunta abajo)
    void juegosRed.accion("/sala/unirme", { codigo }).then((r) => !r.ok && !juegosRed.get().sala && setAviso(r.message));
  }, [red, codigo, sala]);
  async function crear(q: Que) {
    setOcupado(true);
    setAviso(null);
    const r = await juegosRed.accion("/sala", q);
    setOcupado(false);
    const s = juegosRed.get().sala;
    if (s) ir(`/juegos/mesa/sala/${s.codigo}`, { replace: !!codigo || ya });
    else setAviso(r.message);
  }
  useEffect(() => {
    if (!ya || !que || red !== "conectado" || intento.current) return;
    intento.current = true;
    void juegosRed.cargar().then((s) => void (!s && crear(que)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ya, red]);
  const dejar = async () => {
    yendo.current = true;
    const q = tuvo.current;
    if (codigo) guardaSala(codigo, null);
    await juegosRed.accion("/sala/salir");
    ir(paginaDe(q));
  };
  /** Sin tiempo: sale de la mesa sin dejar la partida, que lo espera. */
  const luego = () => {
    vozRed.sale();
    ir("/juegos");
  };
  /** Ya tenía una sala: la abro con este juego (si es mía), o la dejo para entrar a la del enlace (o para abrir otra, si era una partida sin tiempo). Si no se puede, sigo en la que tenía. */
  async function pasar() {
    if (!sala) return;
    setOcupado(true);
    setAviso(null);
    intento.current = true;
    const r = codigo ? await juegosRed.accion("/sala/unirme", { codigo, deja: true }) : sala.estado === "jugando" ? await juegosRed.accion("/sala", { ...que, deja: true }) : await juegosRed.accion("/sala/juego", que);
    setOcupado(false);
    const mia = juegosRed.get().sala;
    if (!r.ok) setAviso(r.message);
    else if (!codigo && mia) ir(`/juegos/mesa/sala/${mia.codigo}`, { replace: ya });
  }
  if (yendo.current) return null;
  if (puerta !== "mirando" && puerta !== "lista")
    return <PuertaCerrada puerta={puerta} seguir={mirar} entrar="Para jugar en línea necesitas tu cuenta del ministerio. Contra la computadora y en el mismo teléfono puedes jugar sin ella." revision="Podrás jugar en línea cuando la Administración la apruebe. Mientras tanto, juega contra la computadora." />;
  if (sala && sala.codigo === codigo) return <Sala sala={sala} en={at} red={red} salir={() => void dejar()} luego={luego} />;
  if (sala) {
    const espera = sinPrisa(sala);
    const puede = codigo || espera || (sala.soyAnfitrion && sala.estado !== "jugando");
    const mia = `/juegos/mesa/sala/${sala.codigo}`;
    if (espera)
      return (
        <div className="jm-puerta" data-testid="mesa-me-espera">
          <h2>Tienes una partida que te espera</h2>
          <p>Si la dejas, la computadora sigue en tu lugar.</p>
          {aviso && <p role="alert">{aviso}</p>}
          <Link className="jg-jugar jm-ya" href={mia} data-testid="mesa-volver-sala">Seguir mi partida</Link>
          <button type="button" disabled={ocupado || red !== "conectado"} onClick={() => void pasar()} data-testid="mesa-pasar">{codigo ? "Dejarla y entrar a la otra sala" : "Dejarla y abrir otra sala"}</button>
        </div>
      );
    return (
      <div className="jm-puerta">
        <h2>Ya estás en una sala</h2>
        {aviso && <p role="alert">{aviso}</p>}
        {puede && <button type="button" className="jg-jugar jm-ya" disabled={ocupado} onClick={() => void pasar()} data-testid="mesa-pasar">{codigo ? "Entrar a la sala nueva" : "Jugar esto en mi sala"}</button>}
        <Link className={puede ? "jm-otra" : "jg-jugar jm-ya"} href={mia} data-testid="mesa-volver-sala">Volver a mi sala</Link>
      </div>
    );
  }
  // estaba en la sala y ya no está: la cerraron, me sacaron o el servidor se reinició
  const cerro = estuve.current || aviso ? tuvo.current : null, no = cerro ? cerrada : aviso ?? cerrada;
  return (
    <div className="jm-puerta" data-testid="mesa-puerta">
      {cerro ? <h2>La sala se cerró</h2> : codigo ? <h2>{no ? "No pudimos entrar a la sala" : "Entrando a la sala…"}</h2> : ya ? <h2>{no ? "No pudimos abrir la sala" : "Abriendo la sala…"}</h2> : <><h2>Abre una sala</h2><p>Te damos un código y un enlace para invitar. Si falta alguien, se sienta la computadora.</p></>}
      {no && <p role="alert">{no}</p>}
      {red === "sin-red" && <p role="status">Buscando la conexión con la sala…</p>}
      {cerro ? <button type="button" className="jg-jugar jm-ya" disabled={red !== "conectado" || ocupado} onClick={() => void crear(cerro)} data-testid="mesa-otra-sala"><Plus aria-hidden="true" /> Abrir otra sala</button>
        : que && (!ya || no) && <button type="button" className="jg-jugar jm-ya" disabled={red !== "conectado" || ocupado} onClick={() => void crear(que)} data-testid="mesa-crear"><Plus aria-hidden="true" /> {ya ? "Intentar otra vez" : "Crear la sala"}</button>}
      {(codigo || ya) && <Link className={cerro || (ya && no) ? "jm-otra" : "jg-jugar"} href={ya ? paginaDe(que!) : "/juegos"}>{ya ? "Volver al juego" : "Ver los juegos"}</Link>}
    </div>
  );
}

/** `en`: cuándo llegó la sala. Los tiempos que trae se cuentan desde ahí (llega otra vez cada 15 segundos, aunque no haya cambiado nada). */
function Sala({ sala, en, red, salir, luego }: { sala: SalaVista; en: number; red: string; salir: () => void; luego: () => void }) {
  const [aviso, setAviso] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [pausa, setPausa] = useState(false);
  const conFigura = CON_FIGURA.has(sala.mesa ?? sala.resultado?.mesa ?? ""), personas = sala.miembros.filter((m) => !m.bot), deCada = figurasDePersonas(personas);
  fijarCaras(sala.miembros.map((m) => m.nombre), null, conFigura ? personas : null);
  useEffect(() => () => fijarCaras([]), []);
  const hacer = async (ruta: string, body: unknown = {}) => {
    const r = await juegosRed.accion(`/sala/${ruta}`, body);
    setAviso(r.ok ? null : r.message);
  };
  const id = sala.mesa ?? sala.resultado?.mesa ?? null, vivo = sala.juego === "vivo";
  const yo = sala.miembros.find((m) => m.yo);
  const p = sala.partida;
  if (!loDe(sala) || !id)
    return <div className="jm-puerta"><h2>Aquí se juega otra cosa</h2><p>El juego de esta sala se juega dentro de la ciudad.</p><Link className="jg-jugar" href="/juegos/aprendiz-del-templo?ir=ciudad">Ir a Jerusalén en línea</Link><button type="button" onClick={salir}>Salir de la sala</button></div>;
  if (vivo && sala.estado !== "espera") return <Suspense fallback={<div className="jm-tapa"><p className="jm-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Preparando el juego…</p></div>}><Vivo sala={sala} salir={salir} otra={() => void hacer("otra")} /></Suspense>;
  const arte = vivo ? `/arte-juegos/v1/${portadaDeVivo(id)}.webp` : portada(id), nombre = vivo ? VIVOS[id].nombre : MESAS[id].nombre;
  if (sala.estado === "jugando" && p?.juego === "mesa") {
    const m = p.mesa;
    return (
      <Mesa id={m.id} vista={m.vista} en={en} jugadas={m.jugadas} silla={m.miAsiento} juegan={m.juegan} asientos={m.asientos} ultima={m.ultima} enLinea={m} charla={<BotonCharla sala={sala} />} salir={sinPrisa(sala) ? () => setPausa(true) : salir} jugar={async (j) => { const r = await juegosRed.accion("/sala/jugar", { jugada: j }); return r.ok ? null : (r.message ?? "No se pudo."); }}>
        {pausa && (
          <div className="jm-tapa" role="dialog" aria-modal="true" aria-labelledby="jm-pausa" data-testid="mesa-pausa">
            <h2 id="jm-pausa">La partida te espera</h2>
            <p>Vuelve cuando quieras: se guarda un día después de la última jugada.</p>
            {personas.length > 1 && !m.juegan.includes(m.miAsiento ?? -1) && <p>Te avisamos cuando te toque jugar.</p>}
            <button type="button" className="jg-jugar jm-ya" onClick={luego} data-testid="mesa-luego">Salir y volver luego</button>
            <button type="button" className="jm-otra" onClick={() => setPausa(false)}>Seguir jugando</button>
            <button type="button" className="jm-otra" onClick={salir} data-testid="mesa-dejar">Dejar la partida</button>
          </div>
        )}
      </Mesa>
    );
  }
  const r = sala.estado === "fin" ? sala.resultado : null;
  const f = r?.mesaFinal;
  if (r && f) {
    const gane = r.puestos.some((x) => x.yo && x.gano);
    return (
      <Mesa id={id} vista={f.vista} en={en} jugadas={[]} silla={f.asientos.find((a) => a.yo)?.n ?? null} juegan={[]} asientos={f.asientos} ultima={f.ultima} termino charla={<BotonCharla sala={sala} />} jugar={async () => null} salir={salir}>
        <Final id={id} gane={gane} titulo={gane ? "¡Ganaste!" : r.titulo} filas={r.puestos.map((x, i) => ({ nombre: x.nombre, n: i, detalle: x.detalle, gano: x.gano }))} premio={<><CharlaDelFinal sala={sala} />{r.mio && r.mio.gozo > 0 ? <p className="jm-premio">+{r.mio.gozo} de gozo para tu personaje</p> : null}{gane && r.mio && <PremioDeVitrina juego={id} partida={null} />}{r.mio && <LoGanado juego={id} partida={null} />}</>} otra={sala.soyAnfitrion ? () => void hacer("otra") : null} salir={salir} />
      </Mesa>
    );
  }
  const enlace = `${location.origin}/juegos/mesa/sala/${sala.codigo}`;
  const compartir = async () => {
    try {
      if (navigator.share) await navigator.share({ title: t(nombre), url: enlace });
      else {
        await navigator.clipboard.writeText(enlace);
        setCopiado(true);
      }
    } catch {
      /* cerró la ventana de compartir */
    }
  };
  return (
    <div className="jm-preparar" data-testid="mesa-sala">
      <div className="jm-cubierta"><img src={arte} alt="" width={960} height={960} /><div><h1 className="font-serif italic">{nombre}</h1><p>{vivo ? JUEGOS.vivo.corto : MESAS[id].corto}</p></div></div>
      <div>
        <div className="jm-codigo"><span><small>Código de la sala</small><b translate="no" data-testid="mesa-codigo-sala">{sala.codigo}</b></span><button type="button" onClick={() => void compartir()}>{copiado ? <Check aria-hidden="true" /> : <Share2 aria-hidden="true" />} {copiado ? "Copiado" : "Invitar"}</button></div>
        <ul className="jm-gente">
          {sala.miembros.map((m, i) => (
            <li key={m.pj}><Cara nombre={m.nombre} n={i} /><span><b translate="no">{sinRobot(m.nombre)}</b><small>{m.bot ? "Computadora" : m.anfitrion ? "Abrió la sala" : m.listo ? "A punto" : "Todavía no está a punto"}</small></span>
              {sala.soyAnfitrion && !m.yo && <button type="button" aria-label={`Quitar a ${sinRobot(m.nombre)}`} onClick={() => void hacer(m.bot ? "bot" : "sacar", m.bot ? { quitar: m.pj } : { pj: m.pj })}><X aria-hidden="true" /></button>}
            </li>
          ))}
          {sala.miembros.length < sala.max && <li className="jm-libre"><span className="jm-libre-cara"><Plus aria-hidden="true" /></span><span><b>Asiento libre</b><small>Quedan {sala.max - sala.miembros.length}</small></span></li>}
        </ul>
        {!vivo && conFigura && <div className="jm-fichas"><b>Tu figura</b><ElegirFigura titulo="Tu figura" elegida={deCada[personas.findIndex((m) => m.yo)] ?? ""} elegir={ponMiFigura} /></div>}
        {sala.miembros.length < sala.max && <EnLineaAhora desde={sala.miembros.length} avisar={setAviso} />}
        {vivo && <Suspense fallback={null}><OpcionesVivo sala={sala} elegir={(opciones) => void hacer("juego", { opciones })} /></Suspense>}
        {!vivo && sala.soyAnfitrion && sala.miembros.length < sala.max && <Fichas titulo="Sentar a la computadora" valores={(Object.keys(NIVELES_BOT) as NivelBot[]).map((n) => ({ id: n as string, nombre: NIVELES_BOT[n].nombre }))} elegido="" elegir={(n) => void hacer("bot", { nivel: n })} />}
        {!vivo && <OpcionesDeSala id={id} sala={sala} elegir={(opciones) => void hacer("juego", { opciones })} />}
        <CharlaEnSala sala={sala} />
        {aviso && <p className="jm-aviso" role="alert">{aviso}</p>}
        {red === "sin-red" && <p className="jm-aviso" role="status">Se cortó la conexión. Volviendo a entrar…</p>}
        {sala.soyAnfitrion ? (
          <><div className="jm-pega"><button type="button" className="jg-jugar jm-ya" disabled={!sala.puedeEmpezar.ok} onClick={() => void hacer("empezar")} data-testid="mesa-empezar"><Play aria-hidden="true" /> Empezar</button></div>{!sala.puedeEmpezar.ok && <p className="jg-nota">{sala.puedeEmpezar.motivo}</p>}</>
        ) : (
          <div className="jm-pega"><button type="button" className="jg-jugar jm-ya" onClick={() => void hacer("listo", { listo: !yo?.listo })} data-testid="mesa-listo">{yo?.listo ? "Esperando a que empiece…" : "Estoy a punto"}</button></div>
        )}
        <p className="jm-pie">
          {sala.soyAnfitrion && <Link href={vivo ? "/juegos" : "/juegos/mesa"} data-testid="mesa-cambiar">Cambiar de juego</Link>}
          <button type="button" onClick={salir}>Salir de la sala</button>
        </p>
      </div>
    </div>
  );
}

/** Lo que elige quien abrió la sala: el tiempo de cada jugada y lo propio del juego. Los demás ven lo que eligió. */
function OpcionesDeSala({ id, sala, elegir }: { id: string; sala: SalaVista; elegir: (x: Record<string, string>) => void }) {
  const opciones = opcionesDeSala(MESAS[id]), x = opcionesElegidas({ opciones }, sala.opcionesMesa);
  return opciones.map((o) => (
    <Fragment key={o.id}>
      {sala.soyAnfitrion ? <Fichas titulo={o.nombre} valores={o.valores} elegido={x[o.id]} elegir={(v) => elegir({ ...x, [o.id]: v })} /> : <p className="jm-eligio"><small>{o.nombre}</small> <span>{o.valores.find((v) => v.id === x[o.id])!.nombre}</span></p>}
      {o.id === "reloj" && <p className="jg-nota jm-tiempo">{x.reloj === SIN_TIEMPO ? "Nadie se apura: pueden salir y volver, y la partida los espera un día. Cuando le toca a quien no está, le avisamos." : "Si se acaba el tiempo, la jugada sale sola."}</p>}
    </Fragment>
  ));
}

/** Mis amistades y la gente de mi barrio que está en línea, para invitarla con un toque (le baja la tarjeta esté donde esté). */
function EnLineaAhora({ desde, avisar }: { desde: number; avisar: (t: string | null) => void }) {
  const [gente, setGente] = useState<InvitableSala[]>([]);
  const [enviadas, setEnviadas] = useState<number[]>([]);
  useEffect(() => {
    const mirar = () => void pedirJuegos<{ invitables: InvitableSala[] }>("/invitables").then((r) => r.ok && r.data && setGente(r.data.invitables));
    mirar();
    const t = setInterval(() => !document.hidden && mirar(), 15_000);
    return () => clearInterval(t);
  }, []);
  if (!gente.length) return null;
  const invitar = async (a: number) => {
    const r = await juegosRed.accion("/sala/invitar", { a });
    avisar(r.ok ? null : r.message);
    if (r.ok) setEnviadas((x) => [...x, a]);
  };
  return (
    <section className="jm-salas" aria-labelledby="jm-ahora" data-testid="mesa-en-linea">
      <h2 id="jm-ahora">En línea ahora</h2>
      <ul className="jm-gente">
        {gente.map((p, i) => (
          <li key={p.personajeId}><Cara nombre="" n={desde + i} /><span><b translate="no">{p.nombre}</b><small>{p.donde}</small></span>
            <button type="button" className="jm-invita" disabled={enviadas.includes(p.personajeId)} onClick={() => void invitar(p.personajeId)} data-testid={`mesa-invitar-${p.personajeId}`}>{enviadas.includes(p.personajeId) ? "Enviada" : "Invitar"}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function JuegosDeMesa() {
  usarCatalogo("juego");
  useChispa();
  const [enSala, s] = useRoute("/juegos/mesa/sala/:codigo");
  const [enJuego, j] = useRoute("/juegos/mesa/:juego");
  const id = enJuego && j?.juego && MESAS[j.juego] ? j.juego : null;
  // «Jugar con otros», desde la página de un juego: /juegos/mesa/sala/nueva?juego=sopa
  const pide = enSala && s?.codigo === "nueva" ? new URLSearchParams(location.search).get("juego") : null;
  const titulo = id ? MESAS[id].nombre : enSala ? "Sala de juegos" : "Juegos de mesa";
  useEffect(() => {
    document.title = `${titulo} · Juegos · Avivando el Fuego`;
  }, [titulo]);
  return (
    <>
      {enSala && s?.codigo ? <div className="jm"><Cabeza a="/juegos" texto="Juegos" titulo="" />{esVivo(pide) ? <EnLinea key={pide} que={{ juego: "vivo", mesa: pide }} ya /> : <EnLinea codigo={limpiarCodigo(s.codigo) ?? s.codigo} />}</div> : id ? <Juego key={id} id={id} /> : <Redirect to="/juegos" />}
      <AvisosDeJuegos />
    </>
  );
}
