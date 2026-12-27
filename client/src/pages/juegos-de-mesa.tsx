/**
 * Los juegos de mesa desde afuera (pedido de Luis, 26-dic-2026): ajedrez, dominó, parchís… sin entrar a Jerusalén en línea.
 * - Contra la computadora o varios en el mismo teléfono: la partida corre aquí (games/mesa/motor.ts).
 * - En línea: las mismas salas del patio (server/juegos-grupo.ts), con su código o su enlace (/juegos/mesa/sala/CODIGO).
 * Los tableros son los mismos de adentro; las portadas y las caras, pinturas (docs/arte-de-los-juegos.md).
 */
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useRoute } from "wouter";
import { ArrowLeft, Check, Cpu, Eye, Loader2, Minus, Play, Plus, RotateCcw, Share2, Smartphone, Trophy, Users, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { usarCatalogo } from "@/idioma/contexto";
import { MESAS, ORDEN_MESAS } from "@shared/mesa/index";
import { NIVELES_BOT, NOMBRES_BOT, opcionesElegidas, type MesaVista, type NivelBot } from "@shared/mesa";
import { limpiarCodigo, type InvitableSala, type SalaVista } from "@shared/juegos-grupo";
import { juegosRed, pedirJuegos, useJuegos } from "@/games/templo/juegos-red";
import { BotonSonido, Cara, Confeti, conNombres, fijarCaras, sinRobot, sinRobots } from "@/games/templo/mesa/vida";
import { CON_RELOJ, DE_TURNOS, EN_3D } from "@/games/mesa/pantallas";
import { portadaMesa } from "@/games/mesa/portadas";
import { PremioDeVitrina } from "@/games/mesa3d/premio";
import { CintaCtx } from "@/games/mesa/cinta";
import { SOLO_EN_LINEA, enEsteTelefono, leerGuardada, leerMarcas, ultimaGuardada, usePartidaLocal, type Config, type Guardada } from "@/games/mesa/motor";
import { AvisosDeJuegos } from "@/games/mesa/avisos";
import { useConexionMesa, usePuerta, useSalasDeAmigos } from "@/games/mesa/conexion";
import { PuertaCerrada } from "@/games/mesa/puerta";
import "./juegos.css";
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

// ---------------------------------------------------------------- la lista
function Lista() {
  const [marcas] = useState(leerMarcas);
  const [seguir] = useState(ultimaGuardada);
  const salas = useSalasDeAmigos();
  return (
    <div className="jm">
      <Cabeza a="/juegos" texto="Juegos" titulo="Juegos de mesa" />
      <section className="jm-portada">
        <img src={`${ARTE}patio.webp`} alt="" width={960} height={540} />
        <div>
          <h2 className="font-serif italic">Siéntate a la mesa</h2>
          <p>Contra la computadora, en el mismo teléfono o en línea con tus amistades.</p>
          <Codigo />
        </div>
      </section>
      {seguir && (
        <Link href={`/juegos/mesa/${seguir.cfg.juego}?seguir=1`} className="jm-seguir" data-testid="mesa-seguir">
          <img src={portada(seguir.cfg.juego)} alt="" width={64} height={64} />
          <span><small>Tienes una partida sin terminar</small><b>{MESAS[seguir.cfg.juego].nombre}</b></span>
          <Play aria-hidden="true" />
        </Link>
      )}
      {salas.length > 0 && (
        <section className="jm-salas" aria-labelledby="jm-salas" data-testid="mesa-salas">
          <h2 id="jm-salas">Te esperan en su mesa</h2>
          {salas.map((s) => (
            <Link key={s.codigo} href={`/juegos/mesa/sala/${s.codigo}`} className="jm-seguir">
              <img src={portada(s.mesa!)} alt="" width={64} height={64} />
              <span><b>{MESAS[s.mesa!]?.nombre}</b><small>Sala de {s.anfitrion} · {s.jugadores} de {s.max}</small></span>
              <Users aria-hidden="true" />
            </Link>
          ))}
        </section>
      )}
      <ul className="jm-lista">
        {ORDEN_MESAS.map((id) => (
          <li key={id}>
            <Link href={`/juegos/mesa/${id}`} data-testid={`mesa-${id}`}>
              <img src={portada(id)} alt="" width={480} height={480} loading="lazy" />
              <h2>{MESAS[id].nombre}</h2>
              {MESAS[id].max === MESAS[id].min ? <p>{MESAS[id].max} jugadores</p> : <p>{MESAS[id].min} a {MESAS[id].max} jugadores</p>}
              {!!marcas[id]?.g && <span className="jm-marca" title="Tus victorias contra la computadora"><Trophy aria-hidden="true" /> {marcas[id].g}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Codigo() {
  const [codigo, setCodigo] = useState("");
  const [, ir] = useLocation();
  const listo = limpiarCodigo(codigo);
  return (
    <form className="jm-poner" onSubmit={(ev) => (ev.preventDefault(), listo && ir(`/juegos/mesa/sala/${listo}`))}>
      <input value={codigo} onChange={(ev) => setCodigo(ev.target.value.toUpperCase().slice(0, 6))} placeholder="Código de sala" aria-label="El código de 6 letras de la sala" autoComplete="off" autoCapitalize="characters" data-testid="mesa-codigo" />
      <button type="submit" disabled={!listo}>Entrar</button>
    </form>
  );
}

// ---------------------------------------------------------------- preparar la partida
const MODOS: { id: Modo; nombre: string; texto: string; Icono: typeof Cpu }[] = [
  { id: "computadora", nombre: "Contra la computadora", texto: "Elige qué tan difícil", Icono: Cpu },
  { id: "telefono", nombre: "En este teléfono", texto: "Se pasa de mano en mano", Icono: Smartphone },
  { id: "linea", nombre: "En línea", texto: "Cada uno en su teléfono", Icono: Users },
];

function Fichas<T extends string>({ titulo, valores, elegido, elegir }: { titulo: string; valores: { id: T; nombre: string }[]; elegido: T; elegir: (v: T) => void }) {
  return (
    <div className="jm-fichas" role="radiogroup" aria-label={titulo}>
      <b>{titulo}</b>
      {valores.map((v) => (
        <button key={v.id} type="button" role="radio" aria-checked={v.id === elegido} onClick={() => elegir(v.id)}>{v.nombre}</button>
      ))}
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

  if (mesa)
    return (
      <MesaLocal key={mesa.llave} cfg={mesa.cfg} inicial={mesa.e} otra={() => setMesa({ cfg: mesa.cfg, e: null, llave: mesa.llave + 1 })} salir={() => (setGuardada(leerGuardada(id)), setMesa(null))} />
    );
  const empezar = () => {
    const telefono = modo === "telefono";
    setMesa({
      cfg: { juego: id, modo: telefono ? "telefono" : "computadora", nivel, nombres: telefono ? gente.map((g, i) => g.trim() || `Jugador ${i + 1}`) : [yo], bots: telefono ? 0 : rivales, primerBot: Math.floor(Math.random() * NOMBRES_BOT.length), opciones },
      e: null,
      llave: Date.now(),
    });
    window.scrollTo(0, 0);
  };
  return (
    <div className="jm">
      <Cabeza a="/juegos/mesa" texto="Juegos de mesa" titulo="" />
      <div className="jm-preparar">
        <div className="jm-cubierta">
          <img src={portada(id)} alt="" width={960} height={960} />
          <div><h1 className="font-serif italic">{def.nombre}</h1><p>{def.corto}</p></div>
        </div>
        <div>
          {guardada && (
            <button type="button" className="jm-seguir" onClick={() => setMesa({ cfg: guardada.cfg, e: guardada, llave: 1 })} data-testid="mesa-seguir">
              <span><small>Tienes una partida sin terminar</small><b>Seguir jugando</b></span><Play aria-hidden="true" />
            </button>
          )}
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
          {modo === "telefono" && (
            <div className="jm-nombres">
              <b>Quiénes juegan</b>
              {gente.map((g, i) => (
                <label key={i}><Cara nombre={g || String(i + 1)} n={i} /><input value={g} maxLength={18} placeholder={`Jugador ${i + 1}`} aria-label={`Nombre del jugador ${i + 1}`} onChange={(ev) => setGente(gente.map((x, k) => (k === i ? ev.target.value : x)))} /></label>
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
          {modo === "linea" ? <EnLinea id={id} /> : <div className="jm-pega"><button type="button" className="jg-jugar jm-ya" onClick={empezar} data-testid="mesa-jugar"><Play aria-hidden="true" /> Jugar</button></div>}
          <details className="jm-como">
            <summary>Cómo se juega</summary>
            <ul>{def.como.map((l: string) => <li key={l}>{l}</li>)}</ul>
          </details>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- la mesa (la misma para este teléfono y para en línea)
type PropsDeMesa = {
  id: string; vista: unknown; en: number; jugadas: unknown[]; silla: number | null; juegan: number[]; asientos: Asientos; ultima: MesaVista["ultima"];
  jugar: (j: unknown) => Promise<string | null>; salir: () => void; termino?: boolean; restante?: number | null; children?: ReactNode;
};
function Mesa({ id, vista, en, jugadas, silla, juegan, asientos, ultima, jugar, salir, termino, restante, children }: PropsDeMesa) {
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(t);
  }, [aviso]);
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
        {restante != null && <Cuenta ms={restante} en={en} />}
        {["ajedrez", "damas", "domino", "ludo", "parchis", "cuatro-en-raya", "tres-en-raya"].includes(id) && <BotonSonido />}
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
      {aviso && <p className="jm-aviso" role="status">{aviso}</p>}
      {children}
    </div>,
    document.body,
  );
}

function Cuenta({ ms, en }: { ms: number; en: number }) {
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.ceil((ms - (ahora - en)) / 1000));
  return <span className="jm-reloj" data-poco={s < 8 || undefined}>{s} s</span>;
}

function Final({ id, gane, titulo, filas, premio, otra, salir }: { id: string; gane: boolean; titulo: string; filas: { nombre: string; n: number; detalle: string; gano: boolean }[]; premio?: ReactNode; otra: (() => void) | null; salir: () => void }) {
  const [ver, setVer] = useState(true);
  const v = MESAS[id].verso;
  if (!ver) return <button type="button" className="jm-ver" onClick={() => setVer(true)}><Trophy aria-hidden="true" /> Ver el resultado</button>;
  return (
    <div className="jm-final" role="dialog" aria-modal="true" aria-labelledby="jm-fin" data-testid="mesa-final">
      <Confeti disparo={gane ? 1 : 0} />
      <div>
        <h2 id="jm-fin" className="font-serif italic">{sinRobots(titulo)}</h2>
        <ol>{filas.map((f) => <li key={f.n} data-gano={f.gano || undefined}><Cara nombre={f.nombre} n={f.n} /><span><b translate="no">{sinRobot(f.nombre)}</b><small>{f.detalle}</small></span>{f.gano && <Trophy aria-label="Ganó" />}</li>)}</ol>
        {premio}
        <blockquote data-no-traducir>{v.text}<cite>{v.ref}</cite></blockquote>
        {otra && <button type="button" className="jg-jugar jm-ya" onClick={otra} data-testid="mesa-otra"><RotateCcw aria-hidden="true" /> Otra partida</button>}
        <p><button type="button" onClick={() => setVer(false)}><Eye aria-hidden="true" /> Ver el tablero</button><button type="button" onClick={salir}><X aria-hidden="true" /> Salir</button></p>
      </div>
    </div>
  );
}

function MesaLocal({ cfg, inicial, otra, salir }: { cfg: Config; inicial: Guardada | null; otra: () => void; salir: () => void }) {
  const p = usePartidaLocal(cfg, inicial);
  const [fin, setFin] = useState(false);
  useEffect(() => {
    if (!p.fin) return;
    const t = setTimeout(() => setFin(true), 1600);
    return () => clearTimeout(t);
  }, [p.fin]);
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
        <Final id={cfg.juego} gane={gane || (varios && p.fin.ganadores.length > 0)} titulo={gane ? "¡Ganaste!" : conNombres(p.fin.titulo, nombres.map(sinRobot))} filas={p.asientos.map((a) => ({ nombre: a.nombre, n: a.n, detalle: p.fin!.detalle[a.n] ?? "", gano: p.fin!.ganadores.includes(a.n) })).sort((x, y) => Number(y.gano) - Number(x.gano))} premio={gane && <PremioDeVitrina juego={cfg.juego} partida={p.partida()} />} otra={otra} salir={salir} />
      )}
    </Mesa>
    </CintaCtx.Provider>
  );
}

// ---------------------------------------------------------------- en línea: las salas del patio
function EnLinea({ id, codigo }: { id?: string; codigo?: string }) {
  const [, ir] = useLocation();
  const [puerta, mirar] = usePuerta();
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const red = useConexionMesa(puerta === "lista");
  const { sala, aviso: cerrada } = useJuegos();
  const intento = useRef(false);
  useEffect(() => {
    if (red !== "conectado" || !codigo || sala || intento.current) return;
    intento.current = true;
    void juegosRed.accion("/sala/unirme", { codigo }).then((r) => !r.ok && setAviso(r.message));
  }, [red, codigo, sala]);
  async function crear() {
    setOcupado(true);
    setAviso(null);
    const r = await juegosRed.accion("/sala", { juego: "mesa", mesa: id });
    setOcupado(false);
    const s = juegosRed.get().sala;
    if (s) ir(`/juegos/mesa/sala/${s.codigo}`);
    else setAviso(r.message);
  }
  /** Ya tenía una sala: la abro con este juego (si es mía), o la dejo para entrar a la del enlace. */
  async function pasar() {
    if (!sala) return;
    setOcupado(true);
    setAviso(null);
    intento.current = true;
    if (codigo) await juegosRed.accion("/sala/salir");
    const r = codigo ? await juegosRed.accion("/sala/unirme", { codigo }) : await juegosRed.accion("/sala/juego", { juego: "mesa", mesa: id });
    setOcupado(false);
    if (!r.ok) setAviso(r.message);
    else if (!codigo) ir(`/juegos/mesa/sala/${sala.codigo}`);
  }
  if (puerta !== "mirando" && puerta !== "lista")
    return <PuertaCerrada puerta={puerta} seguir={mirar} entrar="Para jugar en línea necesitas tu cuenta del ministerio. Contra la computadora y en el mismo teléfono puedes jugar sin ella." revision="Podrás jugar en línea cuando la Administración la apruebe. Mientras tanto, juega contra la computadora." />;
  if (sala && sala.codigo === codigo) return <Sala sala={sala} red={red} />;
  if (sala) {
    const puede = codigo || (sala.soyAnfitrion && sala.estado !== "jugando");
    const mia = `/juegos/mesa/sala/${sala.codigo}`;
    return (
      <div className="jm-puerta">
        <h2>Ya estás en una sala</h2>
        {aviso && <p role="alert">{aviso}</p>}
        {puede && <button type="button" className="jg-jugar jm-ya" disabled={ocupado} onClick={() => void pasar()} data-testid="mesa-pasar">{codigo ? "Entrar a la sala nueva" : "Jugar esto en mi sala"}</button>}
        <Link className={puede ? "jm-otra" : "jg-jugar jm-ya"} href={mia} data-testid="mesa-volver-sala">Volver a mi sala</Link>
      </div>
    );
  }
  return (
    <div className="jm-puerta">
      {codigo ? <h2>{aviso || cerrada ? "No pudimos entrar a la sala" : "Entrando a la sala…"}</h2> : <><h2>Abre una sala</h2><p>Te damos un código y un enlace para invitar. Si falta alguien, se sienta la computadora.</p></>}
      {(aviso ?? cerrada) && <p role="alert">{aviso ?? cerrada}</p>}
      {red === "sin-red" && <p role="status">Buscando la conexión con la sala…</p>}
      {codigo ? <Link className="jg-jugar" href="/juegos/mesa">Ver los juegos</Link> : <button type="button" className="jg-jugar jm-ya" disabled={red !== "conectado" || ocupado} onClick={() => void crear()} data-testid="mesa-crear"><Plus aria-hidden="true" /> Crear la sala</button>}
    </div>
  );
}

function Sala({ sala, red }: { sala: SalaVista; red: string }) {
  const [, ir] = useLocation();
  const [aviso, setAviso] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const llegada = useRef({ ver: -1, en: Date.now() });
  if (llegada.current.ver !== sala.ver) llegada.current = { ver: sala.ver, en: Date.now() };
  fijarCaras(sala.miembros.map((m) => m.nombre));
  useEffect(() => () => fijarCaras([]), []);
  const hacer = async (ruta: string, body: unknown = {}) => {
    const r = await juegosRed.accion(`/sala/${ruta}`, body);
    setAviso(r.ok ? null : r.message);
  };
  const salir = async () => {
    await hacer("salir");
    ir("/juegos/mesa");
  };
  const id = sala.mesa ?? sala.resultado?.mesa ?? null;
  const yo = sala.miembros.find((m) => m.yo);
  const p = sala.partida;
  if (sala.juego !== "mesa" || !id || !MESAS[id])
    return <div className="jm-puerta"><h2>Aquí se juega otra cosa</h2><p>El juego de esta sala se juega dentro de la ciudad.</p><Link className="jg-jugar" href="/juegos/aprendiz-del-templo?ir=ciudad">Ir a Jerusalén en línea</Link><button type="button" onClick={() => void salir()}>Salir de la sala</button></div>;
  if (sala.estado === "jugando" && p?.juego === "mesa") {
    const m = p.mesa;
    return <Mesa id={m.id} vista={m.vista} en={llegada.current.en} jugadas={m.jugadas} silla={m.miAsiento} juegan={m.juegan} asientos={m.asientos} ultima={m.ultima} restante={MESAS[m.id].relojPropio ? null : m.relojMs} salir={() => void salir()} jugar={async (j) => { const r = await juegosRed.accion("/sala/jugar", { jugada: j }); return r.ok ? null : (r.message ?? "No se pudo."); }} />;
  }
  const r = sala.estado === "fin" ? sala.resultado : null;
  const f = r?.mesaFinal;
  if (r && f) {
    const gane = r.puestos.some((x) => x.yo && x.gano);
    return (
      <Mesa id={id} vista={f.vista} en={llegada.current.en} jugadas={[]} silla={f.asientos.find((a) => a.yo)?.n ?? null} juegan={[]} asientos={f.asientos} ultima={f.ultima} termino jugar={async () => null} salir={() => void salir()}>
        <Final id={id} gane={gane} titulo={gane ? "¡Ganaste!" : r.titulo} filas={r.puestos.map((x, i) => ({ nombre: x.nombre, n: i, detalle: x.detalle, gano: x.gano }))} premio={<>{r.mio && r.mio.gozo > 0 ? <p className="jm-premio">+{r.mio.gozo} de gozo para tu personaje</p> : null}{gane && r.mio && <PremioDeVitrina juego={id} partida={null} />}</>} otra={sala.soyAnfitrion ? () => void hacer("otra") : null} salir={() => void salir()} />
      </Mesa>
    );
  }
  const enlace = `${location.origin}/juegos/mesa/sala/${sala.codigo}`;
  const compartir = async () => {
    try {
      if (navigator.share) await navigator.share({ title: MESAS[id].nombre, url: enlace });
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
      <div className="jm-cubierta"><img src={portada(id)} alt="" width={960} height={960} /><div><h1 className="font-serif italic">{MESAS[id].nombre}</h1><p>{MESAS[id].corto}</p></div></div>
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
        {sala.miembros.length < sala.max && <EnLineaAhora desde={sala.miembros.length} avisar={setAviso} />}
        {sala.soyAnfitrion && sala.miembros.length < sala.max && <Fichas titulo="Sentar a la computadora" valores={(Object.keys(NIVELES_BOT) as NivelBot[]).map((n) => ({ id: n as string, nombre: NIVELES_BOT[n].nombre }))} elegido="" elegir={(n) => void hacer("bot", { nivel: n })} />}
        {sala.soyAnfitrion && (MESAS[id].opciones ?? []).map((o) => { const x = opcionesElegidas(MESAS[id], sala.opcionesMesa); return <Fichas key={o.id} titulo={o.nombre} valores={o.valores} elegido={x[o.id]} elegir={(v) => void hacer("juego", { opciones: { ...x, [o.id]: v } })} />; })}
        {aviso && <p className="jm-aviso" role="alert">{aviso}</p>}
        {red === "sin-red" && <p className="jm-aviso" role="status">Se cortó la conexión. Volviendo a entrar…</p>}
        {sala.soyAnfitrion ? (
          <><div className="jm-pega"><button type="button" className="jg-jugar jm-ya" disabled={!sala.puedeEmpezar.ok} onClick={() => void hacer("empezar")} data-testid="mesa-empezar"><Play aria-hidden="true" /> Empezar</button></div>{!sala.puedeEmpezar.ok && <p className="jg-nota">{sala.puedeEmpezar.motivo}</p>}</>
        ) : (
          <div className="jm-pega"><button type="button" className="jg-jugar jm-ya" onClick={() => void hacer("listo", { listo: !yo?.listo })} data-testid="mesa-listo">{yo?.listo ? "Esperando a que empiece…" : "Estoy a punto"}</button></div>
        )}
        <p className="jm-pie">
          {sala.soyAnfitrion && <Link href="/juegos/mesa" data-testid="mesa-cambiar">Cambiar de juego</Link>}
          <button type="button" onClick={() => void salir()}>Salir de la sala</button>
        </p>
      </div>
    </div>
  );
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
  const [enSala, s] = useRoute("/juegos/mesa/sala/:codigo");
  const [enJuego, j] = useRoute("/juegos/mesa/:juego");
  const id = enJuego && j?.juego && MESAS[j.juego] ? j.juego : null;
  const titulo = id ? MESAS[id].nombre : enSala ? "Sala de juegos" : "Juegos de mesa";
  useEffect(() => {
    document.title = `${titulo} · Juegos · Avivando el Fuego`;
  }, [titulo]);
  return (
    <>
      {enSala && s?.codigo ? <div className="jm"><Cabeza a="/juegos/mesa" texto="Juegos de mesa" titulo="" /><EnLinea codigo={limpiarCodigo(s.codigo) ?? s.codigo} /></div> : id ? <Juego key={id} id={id} /> : <Lista />}
      <AvisosDeJuegos />
    </>
  );
}
