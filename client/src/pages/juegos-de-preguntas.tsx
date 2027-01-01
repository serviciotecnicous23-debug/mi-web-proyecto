/**
 * Los juegos de preguntas desde afuera (pedido de Luis, 1-ene-2027): «Las doce tribus» y «Esgrima bíblica», contra la computadora,
 * varios alrededor del mismo aparato o en línea. «¿Quién soy?» entre varios se abre desde su propia página (games/preguntas/Varios.tsx).
 * La guía está en docs/juegos-de-preguntas.md.
 */
import { useEffect, useState } from "react";
import { Redirect, useRoute } from "wouter";
import { BookOpen, Cpu, Play, Users, UsersRound } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { t, tf, usarCatalogo } from "@/idioma/contexto";
import { JUEGOS } from "@shared/juegos-grupo";
import { NIVELES_BOT, nombreDeBot, type NivelBot } from "@shared/mesa";
import { CAMINOS } from "@shared/mesa/caminos";
import { contraLaComputadora, cuantasDe, opcionesPreguntas, partesDe, RELOJES, type OpcionesPreguntas, type RelojLocal, type Silla } from "@shared/preguntas-local";
import { DOCE_TRIBUS, tribuDe } from "@shared/tribus";
import { Historia, Misiones, Progreso, SigueLaHistoria, Tabla, VentanaDeCapitulo } from "@/games/camino/camino";
import { CATALOGO } from "@/games/catalogo";
import { useChispa } from "@/games/chispa";
import { AvisosDeJuegos } from "@/games/mesa/avisos";
import { EnLinea } from "@/games/mesa/enlinea";
import { Fichas } from "@/games/mesa/fichas";
import { Cabeza, Modos, Nombres, Pestanas, verDeLaRuta, type Ver } from "@/games/mesa/pagina";
import { Emblema } from "@/games/preguntas/Emblema";
import Partida, { narrador } from "@/games/preguntas/Partida";
import { DoceTribus } from "@/games/preguntas/Tribu";
import { leeGente, leerGuardada, guardaGente, type Config, type Guardada } from "@/games/preguntas/guardado";
import "./juegos.css";
import "@/games/vivos.css";
import "./juegos-de-mesa.css";
import "@/games/preguntas/preguntas.css";

type Id = "tribus" | "esgrima";
type Modo = "computadora" | "varios" | "biblia" | "linea";
const MODOS: { id: Modo; nombre: string; texto: string; Icono: typeof Cpu }[] = [
  { id: "computadora", nombre: "Contra la computadora", texto: "Elige qué tan difícil", Icono: Cpu },
  { id: "varios", nombre: "Todos aquí", texto: "En este teléfono, o en una pantalla grande", Icono: UsersRound },
  { id: "biblia", nombre: "Con la Biblia en la mano", texto: "La pantalla dice la cita y todos la buscan", Icono: BookOpen },
  { id: "linea", nombre: "En línea", texto: "Cada uno en su teléfono", Icono: Users },
];
const COMO: Record<Id, Record<Exclude<Modo, "linea">, string[]>> = {
  tribus: {
    computadora: ["Por turnos, a cada tribu le sale una pregunta con cuatro respuestas. Acertar vale 100.", "Si la tribu falla o se le acaba el tiempo, otra la puede robar por 50.", "Mientras contesta otra tribu, escoge la tuya: si falla, la robas enseguida.", "Cada tribu trae una ayuda que se usa una sola vez.", "Con cada acierto, el campamento crece junto a su bandera. Al final, la que tiene más puntos va delante en la marcha."],
    varios: ["Cada tribu es una persona o un grupo. Si falta alguien, la computadora lleva una tribu.", "En su turno, la tribu se pone de acuerdo y toca la respuesta. Acertar vale 100.", "Si falla, las demás tocan «¡La robamos!». La primera contesta, y robarla vale 50.", "En una computadora, cada tribu tiene su tecla, y las respuestas se escogen con 1, 2, 3 y 4."],
    biblia: [],
  },
  esgrima: {
    computadora: ["Sale una cita, y hay que hallar su versículo entre cuatro. Después, al revés.", "Quien lo halla primero se lleva 3 puntos. Los demás que aciertan, 1.", "Una sola respuesta por cita: léela bien antes de tocar."],
    varios: ["Quien sabe la respuesta toca su botón «¡Lo sé!» y contesta.", "El primero que acierta se lleva 3 puntos. Si falla, los demás siguen.", "En una computadora, cada persona tiene su tecla, y las respuestas se escogen con 1, 2, 3 y 4."],
    biblia: ["La pantalla dice una cita, y todos la buscan en su Biblia.", "Quien la halla primero toca su botón y la lee en voz alta.", "La pantalla muestra el versículo, y los demás dicen si lo leyó bien. Si es ese, se lleva un punto.", "Si no era, los demás siguen buscando. Si nadie la halla, la pantalla la muestra."],
  },
};
const elegido = (id: Id): OpcionesPreguntas => opcionesPreguntas(id);
const azar = (sin: string[]) => {
  const l = DOCE_TRIBUS.filter((x) => !sin.includes(x.id));
  return l[Math.floor(Math.random() * l.length)].id;
};
const conAzar = (ids: string[], n: number) => {
  const x = [...ids];
  while (x.length < n) x.push(azar(x));
  return x;
};

/** La partida de un capítulo: su nivel, sus rivales y sus opciones. En «Esgrima», quien lo cuenta es el primer rival. */
function cfgDeCapitulo(id: Id, k: number, yo: string): Config {
  const c = CAMINOS[id].historia!.capitulos[k], n = (c.rivales ?? 1) + 1, tribus = conAzar(c.opciones?.tribus?.split(",") ?? [], n);
  const cfg: Config = { juego: id, sillas: contraLaComputadora(id, n, c.nivel, tribus, yo), nivel: c.nivel, opciones: opcionesPreguntas(id, c.opciones), capitulo: k };
  if (id === "esgrima") cfg.sillas[1].nombre = `${narrador(cfg)!.nombre} 🤖`;
  return cfg;
}

function Juego({ id }: { id: Id }) {
  const def = JUEGOS[id], { user } = useAuth(), yo = (user as { firstName?: string | null } | null | undefined)?.firstName?.trim() || "Tú", esTribus = id === "tribus";
  const [guardada, setGuardada] = useState(() => leerGuardada(id));
  const [juega, setJuega] = useState<{ cfg: Config; e: Guardada | null; llave: number } | null>(() => (guardada && new URLSearchParams(location.search).has("seguir") ? { cfg: guardada.cfg, e: guardada, llave: 0 } : null));
  const [ver, setVer] = useState<Ver>(verDeLaRuta), [capitulo, setCapitulo] = useState<number | null>(null);
  const [modo, setModo] = useState<Modo>("computadora"), [nivel, setNivel] = useState<NivelBot>("normal"), [rivales, setRivales] = useState(esTribus ? 2 : 1), [op, setOp] = useState(() => elegido(id));
  const [gente, setGente] = useState<string[]>(() => leeGente(id) ?? ["", ""]), [tribus, setTribus] = useState<string[]>(["juda", "benjamin", "neftali", "zabulon"]), [bots, setBots] = useState<boolean[]>([]), [cambia, setCambia] = useState<number | null>(null);
  const abre = (cfg: Config, e: Guardada | null = null) => (setJuega({ cfg, e, llave: Date.now() }), window.scrollTo(0, 0));
  if (juega)
    return <Partida key={juega.llave} cfg={juega.cfg} inicial={juega.e} otra={() => abre(juega.cfg)} capitulo={(k) => (setJuega(null), setVer("historia"), setCapitulo(k))} salir={() => (setGuardada(leerGuardada(id)), setJuega(null))} />;

  const empezar = () => {
    if (modo === "computadora") return abre({ juego: id, sillas: contraLaComputadora(id, rivales + 1, nivel, esTribus ? conAzar([tribus[0]], rivales + 1) : [], yo), nivel, opciones: op });
    guardaGente(id, gente);
    const sillas = gente.map((g, i): Silla => {
      const bot = esTribus && bots[i], nombre = g.trim() || (esTribus ? tribuDe(tribus[i])!.nombre : tf("Jugador {0}", i + 1));
      return { nombre: bot ? nombreDeBot(i) : nombre, bot: bot ? nivel : null, ...(esTribus && { tribu: tribus[i] }) };
    });
    // una sola persona con la computadora: va de primera, como en el otro modo
    abre({ juego: id, sillas: sillas.sort((a, b) => Number(!!a.bot) - Number(!!b.bot)), nivel, opciones: { ...op, biblia: modo === "biblia" } });
  };
  const arte = CATALOGO.find((x) => x.id === id)!.arte, aqui = modo === "varios" || modo === "biblia", conBots = modo === "computadora" || (esTribus && aqui && gente.some((_, i) => bots[i])), nadie = esTribus && aqui && gente.every((_, i) => bots[i]);
  const sillas = modo === "computadora" ? rivales + 1 : gente.length;
  return (
    <div className="jm">
      <Cabeza a="/juegos" texto="Juegos" titulo="" />
      <div className="jm-preparar">
        <div className="jm-lado">
          <div className="jm-cubierta">
            <img src={`/arte-juegos/v1/${arte}.webp`} alt="" width={960} height={960} />
            <div><h1 className="font-serif italic">{def.nombre}</h1><p>{def.corto}</p></div>
          </div>
          <Progreso juego={id} />
        </div>
        <div>
          <Pestanas id={id} ver={ver} setVer={setVer} />
          <div id="jm-panel" role="tabpanel" aria-labelledby={`pestana-${ver}`}>
          {ver === "historia" ? <Historia juego={id} abrir={setCapitulo} /> : ver === "misiones" ? <Misiones juego={id} /> : ver === "tabla" ? <Tabla juego={id} /> : <>
          {guardada && (
            <button type="button" className="jm-seguir" onClick={() => abre(guardada.cfg, guardada)} data-testid="mesa-seguir">
              <span><small>Tienes una partida sin terminar</small><b>Seguir jugando</b></span><Play aria-hidden="true" />
            </button>
          )}
          <SigueLaHistoria juego={id} abrir={setCapitulo} />
          <Modos modos={MODOS.filter((m) => m.id !== "biblia" || !esTribus)} modo={modo} elegir={setModo} />
          {modo !== "linea" && <>
            {modo === "computadora" && esTribus && <DoceTribus elegida={tribus[0]} elegir={(x) => setTribus([x, ...conAzar([x, ...tribus.slice(1).filter((y) => y !== x)], 4).slice(1)])} />}
            {modo === "computadora" && <Fichas titulo={esTribus ? "Contra cuántas" : "Rivales"} valores={["1", "2", "3"].map((n) => ({ id: n, nombre: n }))} elegido={String(rivales)} elegir={(v) => setRivales(Number(v))} />}
            {aqui && (
              <Nombres gente={gente} setGente={setGente} min={2} max={esTribus ? 4 : 6} hueco={esTribus ? (n) => tf("Tribu {0}: una persona o un grupo", n) : undefined}
                cara={esTribus ? (i) => <button type="button" className="jq-su-tribu" aria-expanded={cambia === i} aria-label={tf("Cambiar la tribu de {0}", t(tribuDe(tribus[i])!.nombre))} onClick={() => setCambia(cambia === i ? null : i)}><Emblema id={tribus[i]} tam={52} /></button> : undefined}
                debajo={esTribus ? (i) => <>
                  <div className="jq-lleva"><b>{tribuDe(tribus[i])!.nombre}</b><button type="button" aria-pressed={!!bots[i]} onClick={() => setBots(gente.map((_, k) => (k === i ? !bots[i] : !!bots[k])))}><Cpu aria-hidden="true" /> {bots[i] ? "La lleva la computadora" : "Que la lleve la computadora"}</button></div>
                  {cambia === i && <DoceTribus titulo="Elige la tribu" elegida={tribus[i]} tomadas={tribus.slice(0, gente.length).filter((_, k) => k !== i)} elegir={(x) => setTribus(tribus.map((y, k) => (k === i ? x : y === x ? azar([...tribus, x]) : y)))} />}
                </> : undefined} />
            )}
            {conBots && <Fichas titulo="Dificultad" valores={(Object.keys(NIVELES_BOT) as NivelBot[]).map((n) => ({ id: n, nombre: NIVELES_BOT[n].nombre }))} elegido={nivel} elegir={setNivel} />}
            {!conBots && <Fichas titulo={modo === "biblia" ? "Las citas" : "Las preguntas"} valores={[{ id: "facil", nombre: "Fáciles" }, { id: "normal", nombre: "Normales" }, { id: "dificil", nombre: "Difíciles" }]} elegido={nivel} elegir={setNivel} />}
            <Fichas titulo={modo === "biblia" ? "Cuántas citas" : "Cuántas preguntas"} valores={cuantasDe(id, op.parte).map((n) => ({ id: String(n), nombre: String(esTribus ? Math.ceil(n / sillas) * sillas : n) }))} elegido={String(op.preguntas)} elegir={(v) => setOp({ ...op, preguntas: Number(v) })} />
            <Fichas titulo="De la Biblia" valores={partesDe(id)} elegido={op.parte} elegir={(parte) => setOp(opcionesPreguntas(id, { ...op, parte }))} />
            <Fichas titulo="El reloj" valores={(Object.keys(RELOJES) as RelojLocal[]).map((r) => ({ id: r, nombre: modo === "biblia" && r !== "sin" ? (r === "normal" ? "Un minuto y medio" : "Tres minutos") : RELOJES[r] }))} elegido={op.reloj} elegir={(reloj) => setOp({ ...op, reloj })} />
            <div className="jm-pega"><button type="button" className="jg-jugar jm-ya" disabled={nadie} onClick={empezar} data-testid="mesa-jugar"><Play aria-hidden="true" /> Jugar</button></div>
            {nadie && <p className="jg-nota">Falta que una tribu la lleve alguien de ustedes.</p>}
            {aqui && <p className="jg-nota">Entre varios se juega por gusto: no suma estrellas ni medallas.</p>}
          </>}
          {modo === "linea" && <EnLinea que={{ juego: id }} />}
          <details className="jm-como">
            <summary>Cómo se juega</summary>
            <ul>{(modo === "linea" ? def.como : COMO[id][modo]).map((l) => <li key={l}>{l}</li>)}</ul>
          </details>
          </>}
          </div>
        </div>
      </div>
      {capitulo !== null && <VentanaDeCapitulo juego={id} k={capitulo} cerrar={() => setCapitulo(null)} jugar={(k) => (setCapitulo(null), setVer("historia"), abre(cfgDeCapitulo(id, k, yo)))} />}
    </div>
  );
}

export default function JuegosDePreguntas() {
  usarCatalogo("juego");
  useChispa();
  const [, r] = useRoute("/juegos/preguntas/:juego"), id = r?.juego === "tribus" || r?.juego === "esgrima" ? r.juego : null;
  useEffect(() => {
    if (id) document.title = `${t(JUEGOS[id].nombre)} · Juegos · Avivando el Fuego`;
  }, [id]);
  if (!id) return <Redirect to={r?.juego === "quien" ? "/juegos/biblia/soy" : "/juegos"} />;
  return <><Juego key={id} id={id} /><AvisosDeJuegos /></>;
}
