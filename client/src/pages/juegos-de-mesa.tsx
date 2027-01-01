/**
 * Los juegos de mesa desde afuera (pedido de Luis, 26-dic-2026): ajedrez, dominó, parchís… sin entrar a Jerusalén en línea.
 * - Contra la computadora o varios en el mismo teléfono: la partida corre aquí (games/mesa/motor.ts).
 * - En línea: las mismas salas del patio (server/juegos-grupo.ts), con su código o su enlace (/juegos/mesa/sala/CODIGO).
 * Los tableros son los mismos de adentro; las portadas y las caras, pinturas (docs/arte-de-los-juegos.md).
 */
import { useEffect, useState } from "react";
import { Redirect, useRoute } from "wouter";
import { Cpu, Eye, Play, Smartphone, Users } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { tf, usarCatalogo } from "@/idioma/contexto";
import { MESAS } from "@shared/mesa/index";
import { NIVELES_BOT, NOMBRES_BOT, opcionesElegidas, type NivelBot } from "@shared/mesa";
import { limpiarCodigo } from "@shared/juegos-grupo";
import { esPreguntas } from "@shared/preguntas-local";
import { esVivo } from "@shared/vivo";
import { Cara, conNombres, fijarCaras, sinRobot } from "@/games/templo/mesa/vida";
import { Mesa } from "@/games/mesa/abierta";
import { EnLinea } from "@/games/mesa/enlinea";
import { Fichas } from "@/games/mesa/fichas";
import { ElegirFigura, ponMiFigura, retratoFigura, useMiFigura } from "@/games/mesa/figuras";
import { CON_FIGURA, figurasDePersonas } from "@shared/mesa/figuras";
import { Cabeza, Final, Modos, Nombres, Pestanas, verDeLaRuta, type Ver } from "@/games/mesa/pagina";
import { portadaMesa } from "@/games/mesa/portadas";
import { PremioDeVitrina } from "@/games/mesa3d/premio";
import { CintaCtx } from "@/games/mesa/cinta";
import { SOLO_EN_LINEA, cfgDeCapitulo, enEsteTelefono, leerGuardada, narradorDe, nombreDelNarrador, usePartidaLocal, type Config, type Guardada } from "@/games/mesa/motor";
import { Historia, LoGanado, Misiones, Progreso, SigueLaHistoria, Tabla, VentanaDeCapitulo } from "@/games/camino/camino";
import { Piezas } from "@/games/camino/piezas";
import { CAMINOS } from "@shared/mesa/caminos";
import { VERSOS_CAMINO } from "@shared/mesa/caminos-versos";
import { AvisosDeJuegos } from "@/games/mesa/avisos";
import { useChispa } from "@/games/chispa";
import "./juegos.css";
import "@/games/vivos.css";
import "./juegos-de-mesa.css";

const portada = (id: string) => `/arte-juegos/v1/${portadaMesa(id)}.webp`;
type Modo = "computadora" | "telefono" | "linea";

// ---------------------------------------------------------------- preparar la partida
const MODOS: { id: Modo; nombre: string; texto: string; Icono: typeof Cpu }[] = [
  { id: "computadora", nombre: "Contra la computadora", texto: "Elige qué tan difícil", Icono: Cpu },
  { id: "telefono", nombre: "En este teléfono", texto: "Se pasa de mano en mano", Icono: Smartphone },
  { id: "linea", nombre: "En línea", texto: "Cada uno en su teléfono", Icono: Users },
];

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
  const [ver, setVer] = useState<Ver>(verDeLaRuta);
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
          <Modos modos={modos} modo={modo} elegir={setModo} />
          {modo === "computadora" && <Fichas titulo="Dificultad" valores={(Object.keys(NIVELES_BOT) as NivelBot[]).map((n) => ({ id: n, nombre: NIVELES_BOT[n].nombre }))} elegido={nivel} elegir={setNivel} />}
          {modo === "computadora" && def.max > def.min && (
            <Fichas titulo="Rivales" valores={Array.from({ length: Math.min(def.max - 1, 5) - def.min + 2 }, (_, i) => String(def.min - 1 + i)).map((n) => ({ id: n, nombre: n }))} elegido={String(rivales)} elegir={(v) => setRivales(Number(v))} />
          )}
          {modo === "computadora" && conFigura && <div className="jm-fichas"><b>Tu figura</b><ElegirFigura titulo="Tu figura" elegida={figuras[0]} elegir={ponMiFigura} /></div>}
          {modo === "telefono" && (
            <Nombres gente={gente} setGente={setGente} min={def.min} max={Math.min(def.max, 6)}
              cara={conFigura ? (i) => <button type="button" className="jm-su-figura" aria-expanded={cambia === i} aria-label={tf("Cambiar la figura del jugador {0}", i + 1)} onClick={() => setCambia(cambia === i ? null : i)}><img src={retratoFigura(figuras[i])} alt="" width={52} height={52} /></button> : undefined}
              debajo={(i) => conFigura && cambia === i && <ElegirFigura titulo={tf("Figura del jugador {0}", i + 1)} elegida={figuras[i]} elegir={(f) => (setSuyas(gente.map((_, k) => (k === i ? f : (suyas[k] ?? null)))), setCambia(null))} />} />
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
    <Mesa id={cfg.juego} vista={p.vista.v} en={p.vista.en} jugadas={p.jugadas} silla={p.silla} juegan={p.juegan} asientos={p.asientos.map((a) => ({ ...a, yo: a.n === p.silla }))} ultima={p.ultima} jugar={async (j) => p.jugar(j)} apura={p.apura} salir={salir} termino={!!p.fin}>
      {p.tapada && !p.fin && (
        <div className="jm-tapa">
          <Cara nombre={nombres[p.silla]} n={p.silla} tam={104} />
          <h2>Turno de {nombres[p.silla]}</h2>
          <p>Pásale el teléfono. Nadie más debe mirar.</p>
          <button type="button" className="jg-jugar" onClick={p.destapar} data-testid="mesa-destapar"><Eye aria-hidden="true" /> Ver mis fichas</button>
        </div>
      )}
      {fin && p.fin && (
        <Final gane={gane || (varios && p.fin.ganadores.length > 0)} titulo={gane ? "¡Ganaste!" : conNombres(p.fin.titulo, nombres.map(sinRobot))} filas={p.asientos.map((a) => ({ nombre: a.nombre, n: a.n, detalle: p.fin!.detalle[a.n] ?? "", gano: p.fin!.ganadores.includes(a.n) })).sort((x, y) => Number(y.gano) - Number(x.gano) || p.fin!.puntos[y.n] - p.fin!.puntos[x.n])} premio={<>{gane && <PremioDeVitrina juego={cfg.juego} partida={p.partida()} />}{!varios && p.partida() && <LoGanado juego={cfg.juego} partida={p.partida()} capitulo={cfg.capitulo} alSaber={(g) => setPaso(!!g && !!(g.estrellas & 1))} />}</>} verso={cap ? { text: VERSOS_CAMINO[cap.ref], ref: cap.ref } : MESAS[cfg.juego].verso} sigue={paso && caps?.[cfg.capitulo! + 1] ? () => capitulo(cfg.capitulo! + 1) : null} otra={otra} salir={salir} />
      )}
    </Mesa>
    </CintaCtx.Provider>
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
      {enSala && s?.codigo ? <div className="jm"><Cabeza a="/juegos" texto="Juegos" titulo="" />{esVivo(pide) || esPreguntas(pide) ? <EnLinea key={pide} que={esPreguntas(pide) ? { juego: pide } : { juego: "vivo", mesa: pide }} ya /> : <EnLinea codigo={limpiarCodigo(s.codigo) ?? s.codigo} />}</div> : id ? <Juego key={id} id={id} /> : <Redirect to="/juegos" />}
      <AvisosDeJuegos />
    </>
  );
}
