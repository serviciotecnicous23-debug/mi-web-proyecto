/** Una sala por dentro: la espera (el código, la gente, la computadora), la partida y el final. */
import { Fragment, Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Check, Loader2, Play, Plus, Share2, X } from "lucide-react";
import { t } from "@/idioma/contexto";
import { MESAS } from "@shared/mesa/index";
import { NIVELES_BOT, SIN_TIEMPO, opcionesDeSala, opcionesElegidas, type NivelBot } from "@shared/mesa";
import { CON_FIGURA, figurasDePersonas } from "@shared/mesa/figuras";
import { JUEGOS, type InvitableSala, type SalaVista } from "@shared/juegos-grupo";
import { esPreguntas } from "@shared/preguntas-local";
import { VIVOS, portadaDeVivo } from "@shared/vivo";
import { LoGanado } from "@/games/camino/camino";
import { PremioDeVitrina } from "@/games/mesa3d/premio";
import { juegosRed, pedirJuegos } from "@/games/templo/juegos-red";
import { Cara, ESPERA_FINAL, fijarCaras, sinRobot } from "@/games/templo/mesa/vida";
import { BotonCharla, CharlaDelFinal, CharlaEnSala } from "@/games/voz/Charla";
import { Mesa } from "./abierta";
import { loDe } from "./enlinea";
import { Fichas } from "./fichas";
import { ElegirFigura, ponMiFigura } from "./figuras";
import { Final } from "./pagina";
import { portadaMesa, portadaPreguntas } from "./portadas";
import { sinPrisa } from "./tiempo";

const Vivo = lazy(() => import("@/games/vivo/Vivo"));
const OpcionesVivo = lazy(() => import("@/games/vivo/Opciones"));
const EnSala = lazy(() => import("@/games/preguntas/EnSala"));
const TribusDeLaSala = lazy(() => import("@/games/preguntas/EligeTribu").then((m) => ({ default: m.TribusDeLaSala })));

/** `en`: cuándo llegó la sala. Los tiempos que trae se cuentan desde ahí (llega otra vez cada 15 segundos, aunque no haya cambiado nada). */
export default function Sala({ sala, en, red, salir, luego }: { sala: SalaVista; en: number; red: string; salir: () => void; luego: () => void }) {
  const [aviso, setAviso] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [pausa, setPausa] = useState(false);
  // terminó mientras la miraba: el resultado deja ver la última jugada (si ya estaba terminada al abrirla, sale de una vez)
  const laVi = useRef(false);
  if (sala.estado === "jugando") laVi.current = true;
  const conFigura = CON_FIGURA.has(sala.mesa ?? sala.resultado?.mesa ?? ""), personas = sala.miembros.filter((m) => !m.bot), deCada = figurasDePersonas(personas);
  fijarCaras(sala.miembros.map((m) => m.nombre), null, conFigura ? personas : null);
  useEffect(() => () => fijarCaras([]), []);
  const hacer = async (ruta: string, body: unknown = {}) => {
    const r = await juegosRed.accion(`/sala/${ruta}`, body);
    setAviso(r.ok ? null : r.message);
  };
  const preguntas = esPreguntas(sala.juego) ? sala.juego : null, id = preguntas ?? sala.mesa ?? sala.resultado?.mesa ?? null, vivo = sala.juego === "vivo";
  const yo = sala.miembros.find((m) => m.yo);
  const p = sala.partida;
  if (!loDe(sala) || !id)
    return <div className="jm-puerta"><h2>Aquí se juega otra cosa</h2><p>El juego de esta sala se juega dentro de la ciudad.</p><Link className="jg-jugar" href="/juegos/aprendiz-del-templo?ir=ciudad">Ir a Jerusalén en línea</Link><button type="button" onClick={salir}>Salir de la sala</button></div>;
  const preparando = <div className="jm-tapa"><p className="jm-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Preparando el juego…</p></div>;
  if (vivo && sala.estado !== "espera") return <Suspense fallback={preparando}><Vivo sala={sala} salir={salir} otra={() => void hacer("otra")} /></Suspense>;
  if (preguntas && sala.estado !== "espera") return <Suspense fallback={preparando}><EnSala sala={sala} salir={salir} otra={() => void hacer("otra")} /></Suspense>;
  const arte = `/arte-juegos/v1/${vivo ? portadaDeVivo(id) : preguntas ? portadaPreguntas(preguntas) : portadaMesa(id)}.webp`, { nombre, corto } = vivo ? { nombre: VIVOS[id].nombre, corto: JUEGOS.vivo.corto } : preguntas ? JUEGOS[preguntas] : MESAS[id];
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
        <Final espera={laVi.current ? ESPERA_FINAL[id] ?? 1600 : 0} verso={MESAS[id].verso} gane={gane} titulo={gane ? "¡Ganaste!" : r.titulo} filas={r.puestos.map((x, i) => ({ nombre: x.nombre, n: i, detalle: x.detalle, gano: x.gano }))} premio={<><CharlaDelFinal sala={sala} />{r.mio && r.mio.gozo > 0 ? <p className="jm-premio">+{r.mio.gozo} de gozo para tu personaje</p> : null}{gane && r.mio && <PremioDeVitrina juego={id} partida={null} />}{r.mio && <LoGanado juego={id} partida={null} />}</>} otra={sala.soyAnfitrion ? () => void hacer("otra") : null} salir={salir} />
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
      <div className="jm-cubierta"><img src={arte} alt="" width={960} height={960} /><div><h1 className="font-serif italic">{nombre}</h1><p>{corto}</p></div></div>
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
        {!vivo && !preguntas && <OpcionesDeSala id={id} sala={sala} elegir={(opciones) => void hacer("juego", { opciones })} />}
        {preguntas === "tribus" && <Suspense fallback={null}><TribusDeLaSala sala={sala} hacer={(ruta, body) => void hacer(ruta, body)} /></Suspense>}
        <CharlaEnSala sala={sala} />
        {aviso && <p className="jm-aviso" role="alert">{aviso}</p>}
        {red === "sin-red" && <p className="jm-aviso" role="status">Se cortó la conexión. Volviendo a entrar…</p>}
        {sala.soyAnfitrion ? (
          <><div className="jm-pega"><button type="button" className="jg-jugar jm-ya" disabled={!sala.puedeEmpezar.ok} onClick={() => void hacer("empezar")} data-testid="mesa-empezar"><Play aria-hidden="true" /> Empezar</button></div>{!sala.puedeEmpezar.ok && <p className="jg-nota">{sala.puedeEmpezar.motivo}</p>}</>
        ) : (
          <div className="jm-pega"><button type="button" className="jg-jugar jm-ya" onClick={() => void hacer("listo", { listo: !yo?.listo })} data-testid="mesa-listo">{yo?.listo ? "Esperando a que empiece…" : "Estoy a punto"}</button></div>
        )}
        <p className="jm-pie">
          {sala.soyAnfitrion && <Link href={vivo || preguntas ? "/juegos" : "/juegos/mesa"} data-testid="mesa-cambiar">Cambiar de juego</Link>}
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
