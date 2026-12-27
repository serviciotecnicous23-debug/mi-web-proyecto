/**
 * «La noche de los sabios» (shared/sabio-noche.ts, server/sabio-noche.ts), dentro de la casa de la sabiduría: la entrada
 * (abrir una sala o entrar con un código), la sala (el código, quiénes están, a quién invitar y «Empezar»), la noche
 * (la pregunta con su reloj, quiénes ya respondieron, la respuesta con su cita y la tabla en vivo con los puestos que
 * suben y bajan) y el podio pintado. Se pregunta al servidor cada segundo y la red de la ciudad avisa los cambios; aquí nunca
 * está la respuesta antes de tiempo.
 */
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, Crown, Eye, UserPlus, Users, X } from "lucide-react";
import { NIVELES_BOT, type NivelBot } from "@shared/mesa";
import {
  NOCHE_MAX, NOCHE_MIN, NOCHE_PREGUNTAS, NOCHE_REVELAR_S, NOCHE_SEGUNDOS, NOCHES_DIA, NOCHE_GOZO, NOCHE_GOZO_RESTO, NOMBRE_NOCHE, VERSO_NOCHE, VERSO_SALA, LARGO_CODIGO,
  limpiarCodigo,
  type InvitablesNoche, type InvitacionNoche, type NocheEnVivo, type NocheJugadorVista, type NocheVista,
} from "@shared/sabio-noche";
import { GOZO_SABIO_DIA } from "@shared/sabio";
import {
  Afuera, Dentro, LoQueDejo, SabioFuera,
  CaraSabio, Esperando, Explica, Opciones, Pregunta, Presentador, Puesto, RELACION, Reloj, Saluda, Ventana, VersoSabio, miles, pedir, sinRobot,
} from "./sabio-comun";
import { sabioRed } from "./sabio-red";
import { sonido } from "./sabio-sonido";
import type { Estudio } from "./estudio/estudio";
import { Ico } from "./iconos";

const NIVELES = Object.keys(NIVELES_BOT) as NivelBot[];
type Entrada = { noche: NocheVista | null; invitaciones: InvitacionNoche[]; hoy: number; jugadas: number; ganadas: number };

// ================================================================ la entrada: abrir una sala o entrar con un código
export function NocheEntrada({ onEntrar, onMirar, onVolver }: { onEntrar: (id: number) => void; onMirar: (id: number) => void; onVolver: () => void }) {
  const fuera = useContext(SabioFuera);
  const [e, setE] = useState<Entrada | null>(null);
  const [codigo, setCodigo] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [enVivo, setEnVivo] = useState<NocheEnVivo[]>([]);
  const entrar = useRef(onEntrar);
  entrar.current = onEntrar;

  const cargar = useCallback(async () => {
    const r = await pedir<Entrada>("/noche");
    if (r.ok && r.data) {
      if (r.data.noche) return entrar.current(r.data.noche.id);
      setE(r.data);
    } else setAviso(r.data?.message || "No se pudo abrir la noche de los sabios. Revisa tu conexión.");
    const v = await pedir<{ noches?: NocheEnVivo[] }>("/en-vivo");
    if (v.ok && v.data?.noches) setEnVivo(v.data.noches);
  }, []);
  useEffect(() => {
    void cargar();
    const t = setInterval(() => void cargar(), 8000);
    return () => clearInterval(t);
  }, [cargar]);

  async function abrir() {
    setOcupado(true);
    setAviso(null);
    const r = await pedir<{ noche: NocheVista }>("/noche/abrir", {});
    setOcupado(false);
    if (r.ok && r.data?.noche) {
      sonido.entrada();
      onEntrar(r.data.noche.id);
    } else setAviso(r.data?.message || "No se pudo abrir la sala.");
  }

  async function unirse(c = codigo) {
    const limpio = limpiarCodigo(c);
    if (limpio.length !== LARGO_CODIGO) {
      setAviso(`El código tiene ${LARGO_CODIGO} letras.`);
      return;
    }
    setOcupado(true);
    setAviso(null);
    const r = await pedir<{ noche: NocheVista }>("/noche/unirse", { codigo: limpio });
    setOcupado(false);
    if (r.ok && r.data?.noche) onEntrar(r.data.noche.id);
    else setAviso(r.data?.message || "No se pudo entrar a la sala.");
  }

  const quedan = e ? Math.max(0, NOCHES_DIA - e.hoy) : 0;
  return (
    <div className="sb-panel pagina" data-testid="noche-entrada">
      <div className="sb-mesa columnas">
        <div className="sb-columna">
          <Saluda dice={`Esta noche no sube una sola persona: suben todas. De ${NOCHE_MIN} a ${NOCHE_MAX}, las mismas ${NOCHE_PREGUNTAS} preguntas a la vez, y gana quien sepa más… y más rápido.`} />
          {!e && !aviso && <Esperando />}
          {e && (
            <>
              {e.invitaciones.length > 0 && (
                <div className="sb-filas" data-testid="noche-invitaciones">
                  {e.invitaciones.map((i) => (
                    <button key={i.id} type="button" className="sb-fila" data-yo disabled={ocupado || quedan <= 0} onClick={() => void unirse(i.codigo)} data-testid={`noche-invitacion-${i.id}`}>
                      <CaraSabio nombre={i.de} camino={i.camino} />
                      <div><p>{i.de} te invitó a su sala</p><small>{i.jugadores} {i.jugadores === 1 ? "persona" : "personas"}</small></div>
                      <span className="sb-chip">Entrar</span>
                    </button>
                  ))}
                </div>
              )}
              <button type="button" className="sb-boton grande" disabled={ocupado || quedan <= 0} onClick={() => void abrir()} data-testid="noche-abrir">
                {quedan > 0 ? "Abrir una sala" : "Mañana hay más noches"}
              </button>
              <div className="sb-caja sb-columna">
                <h3 className="sb-rotulo mt-0">¿Te pasaron un código?</h3>
                <div className="sb-entrar">
                  <input
                    value={codigo}
                    onChange={(x) => setCodigo(limpiarCodigo(x.target.value).slice(0, LARGO_CODIGO))}
                    onKeyDown={(x) => x.key === "Enter" && void unirse()}
                    placeholder="ABCDEF"
                    inputMode="text"
                    autoCapitalize="characters"
                    autoComplete="off"
                    aria-label={`El código de ${LARGO_CODIGO} letras`}
                    translate="no"
                    data-testid="noche-codigo"
                  />
                  <button type="button" className="sb-boton" disabled={ocupado || codigo.length !== LARGO_CODIGO || quedan <= 0} onClick={() => void unirse()} data-testid="noche-unirse">Entrar</button>
                </div>
              </div>
            </>
          )}
          {aviso && <p className="sb-error" data-testid="noche-aviso">{aviso}</p>}
          {e && <p className="sb-nota" data-testid="noche-hoy">Noches de hoy: <b>{e.hoy} de {NOCHES_DIA}</b> · jugadas <b>{e.jugadas}</b> · ganadas <b>{e.ganadas}</b></p>}
        </div>
        <div className="sb-columna">
          {enVivo.length > 0 && (
            <div className="sb-columna" data-testid="noche-en-vivo">
              <h3 className="sb-rotulo mt-0">Noches en vivo</h3>
              <div className="sb-filas">
                {enVivo.map((n) => (
                  <button key={n.id} type="button" className="sb-fila" onClick={() => onMirar(n.id)} data-testid={`noche-mirar-${n.id}`}>
                    <CaraSabio nombre={n.anfitrion} camino={n.camino} />
                    <div>
                      <p>La noche de {n.anfitrion}</p>
                      <small>{n.jugadores} personas · pregunta {Math.max(1, n.ronda)} de {n.total}{n.primero ? ` · primer puesto: ${sinRobot(n.primero)}` : ""}</small>
                    </div>
                    <span className="sb-chip"><Eye aria-hidden="true" /> Mirar</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <ReglasNoche />
          <VersoSabio v={VERSO_NOCHE} />
          <button type="button" className="sb-boton suave" onClick={onVolver} data-testid="noche-volver">{fuera ? "Volver" : "Volver a la casa de la sabiduría"}</button>
        </div>
      </div>
    </div>
  );
}

function ReglasNoche() {
  return (
    <section className="sb-regla" data-testid="noche-reglas">
      <h3 className="font-serif">Cómo es la noche</h3>
      <Dentro><p>Quien abre la sala recibe un código de {LARGO_CODIGO} letras: compártelo, o invita desde aquí a tus vecinos y amigos que estén en línea. Son de {NOCHE_MIN} a {NOCHE_MAX} personas, y quien abrió la sala la empieza.</p></Dentro>
      <Afuera><p>Quien abre la sala recibe un código de {LARGO_CODIGO} letras: compártelo, o invita desde aquí a tus amistades que estén en línea. Son de {NOCHE_MIN} a {NOCHE_MAX} personas, y quien abrió la sala la empieza.</p></Afuera>
      <p>{NOCHE_PREGUNTAS} preguntas, de la grada 1 a la {NOCHE_PREGUNTAS}, iguales para todos y a la vez. Tienes {NOCHE_SEGUNDOS} segundos en cada una.</p>
      <p>Si aciertas: 100 puntos y hasta 100 más por la rapidez. Después de cada pregunta, la tabla en vivo: mira cómo suben y bajan los puestos.</p>
      <Dentro><p>Al final, el podio. Gozo: {NOCHE_GOZO.join(", ")} para los tres primeros y {NOCHE_GOZO_RESTO} para los demás (dentro del tope de {GOZO_SABIO_DIA} por día del concurso), si respondiste al menos la mitad. Cada noche suma para la copa de tu barrio. {NOCHES_DIA} noches por día.</p></Dentro>
      <Afuera><p>Al final, el podio. Puedes jugar {NOCHES_DIA} noches por día.</p></Afuera>
    </section>
  );
}

// ================================================================ la noche (la sala, las preguntas, la tabla y el podio)
const TERMINADA = new Set(["terminada", "cancelada"]);

export function NocheView({ id, onSalir, estudio, mirar = false }: { id: number; onSalir: () => void; estudio: Estudio | null; mirar?: boolean }) {
  const fuera = useContext(SabioFuera);
  const [n, setN] = useState<NocheVista | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [restan, setRestan] = useState(0);
  const [espera, setEspera] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [salir, setSalir] = useState(false);
  const [invitar, setInvitar] = useState(false);
  const finPregunta = useRef(0);
  const finEspera = useRef(0);
  const clave = useRef("");
  const termino = useRef(false);
  const ultimoTic = useRef(-1);
  const claveEstudio = useRef("");
  const estudioRef = useRef(estudio);
  estudioRef.current = estudio;

  /** El estudio sigue la noche: la sala, la pregunta, la respuesta y el podio. */
  const moverEstudio = useCallback((x: NocheVista) => {
    const e = estudioRef.current;
    if (!e) return;
    const k =
      x.estado === "terminada"
        ? "fin"
        : x.revelado
          ? `r${x.revelado.n}`
          : x.pregunta
            ? `p${x.pregunta.n}-${x.miRespuesta ?? ""}`
            : `${x.estado}-${x.ronda}-${x.jugadores.length}-${x.anfitrion}`;
    if (k === claveEstudio.current) return;
    claveEstudio.current = k;
    if (x.estado === "terminada") {
      if (x.fin?.podio.length) e.mostrarPodio(x.fin.podio.map((p) => ({ nombre: p.nombre, puesto: p.puesto, cara: Math.max(0, x.jugadores.findIndex((j) => j.nombre === p.nombre)) })));
      else {
        e.setFase("noche");
        e.mostrarMensaje("La noche terminó");
      }
    } else if (x.estado === "sala" || x.estado === "cancelada") {
      e.setFase("noche");
      e.mostrarMensaje(NOMBRE_NOCHE, x.estado === "sala" ? `${x.jugadores.length} de ${NOCHE_MAX} en la sala` : "La sala se cerró");
    } else if (x.revelado) {
      const r = x.revelado;
      e.setFase(x.juego && r.mia !== null ? (r.mia === r.correcta ? "bien" : "mal") : "noche");
      e.sinLetrero();
    } else if (x.pregunta) {
      e.setFase(x.miRespuesta ? "noche" : "pregunta");
      e.sinLetrero();
    } else {
      e.setFase("noche");
      e.mostrarMensaje(`Pregunta ${Math.max(1, x.ronda)}`, "¡Prepárense!");
    }
  }, []);
  const ultima = useRef<NocheVista | null>(null);
  // si el estudio llega después que la noche, se pone al día
  useEffect(() => {
    if (estudio && ultima.current) {
      claveEstudio.current = "";
      moverEstudio(ultima.current);
    }
  }, [estudio, moverEstudio]);

  const aplicar = useCallback(
    (x: NocheVista) => {
      setN(x);
      termino.current = TERMINADA.has(x.estado);
      if (x.pregunta) {
        finPregunta.current = Date.now() + x.pregunta.restantes * 1000;
        setRestan(Math.max(0, Math.ceil(x.pregunta.restantes)));
      }
      finEspera.current = Date.now() + x.espera * 1000;
      setEspera(Math.max(0, Math.ceil(x.espera)));
      // los sonidos: la primera pregunta, cada respuesta revelada (si acerté o no) y el final
      const k = x.revelado ? `r${x.revelado.n}` : x.pregunta ? `p${x.pregunta.n}` : x.estado;
      if (k !== clave.current) {
        if (clave.current !== "") {
          if (x.revelado && k.startsWith("r")) {
            sonido.golpe();
            if (x.juego && x.revelado.mia !== null) {
              if (x.revelado.mia === x.revelado.correcta) {
                sonido.bien();
                sonido.destellos();
              } else sonido.mal();
            }
          } else if (k === "p1") sonido.entrada();
          else if (k === "terminada") {
            if (x.fin?.puesto === 1) sonido.ganar();
            else sonido.ovacion(4, 1.3);
          }
        }
        clave.current = k;
      }
      ultima.current = x;
      moverEstudio(x);
    },
    [moverEstudio],
  );

  const traer = useCallback(async () => {
    const r = await pedir<{ noche: NocheVista }>(mirar ? `/noche-mirar/${id}` : `/noche/${id}`);
    if (!r.ok || !r.data?.noche) {
      if (r.status === 404 || r.status === 400) setError(r.data?.message || "Esa noche ya no está.");
      return;
    }
    aplicar(r.data.noche);
  }, [id, mirar, aplicar]);

  useEffect(() => {
    clave.current = "";
    claveEstudio.current = "";
    termino.current = false;
    setN(null);
    setError(null);
    void traer();
    // cada 2 s de respaldo; los avisos de la red se juntan (así un grupo con la misma wifi no gasta el límite de peticiones)
    const t = setInterval(() => {
      if (!termino.current) void traer();
    }, mirar ? 2500 : 2000);
    let juntar: number | null = null;
    const quitarAviso = sabioRed.onNoche((x) => {
      if (x !== id || juntar !== null) return;
      juntar = window.setTimeout(() => {
        juntar = null;
        void traer();
      }, 400);
    });
    const quitar = () => {
      quitarAviso();
      if (juntar !== null) clearTimeout(juntar);
    };
    const reloj = setInterval(() => {
      const s = Math.max(0, Math.ceil((finPregunta.current - Date.now()) / 1000));
      if (s !== ultimoTic.current && s > 0 && s <= 5 && !termino.current) sonido.tic(true);
      ultimoTic.current = s;
      setRestan(s);
      setEspera(Math.max(0, Math.ceil((finEspera.current - Date.now()) / 1000)));
    }, 250);
    return () => {
      clearInterval(t);
      clearInterval(reloj);
      quitar();
    };
  }, [id, mirar, traer]);

  async function responder(o: string) {
    if (!n?.pregunta || n.miRespuesta || enviando || mirar) return;
    setEnviando(true);
    setAviso(null);
    sonido.fijar();
    setN({ ...n, miRespuesta: o });
    const r = await pedir<{ noche: NocheVista | null }>(`/noche/${id}/responder`, { opcion: o });
    setEnviando(false);
    if (r.data?.noche) aplicar(r.data.noche);
    if (!r.ok) setAviso(r.data?.message || "No se pudo mandar la respuesta.");
  }

  async function empezar() {
    setEnviando(true);
    setAviso(null);
    const r = await pedir<{ noche: NocheVista }>(`/noche/${id}/empezar`, {});
    setEnviando(false);
    if (r.ok && r.data?.noche) aplicar(r.data.noche);
    else setAviso(r.data?.message || "No se pudo empezar la noche.");
  }

  async function dejar() {
    setSalir(false);
    if (mirar) return onSalir();
    const r = await pedir<{ noche: NocheVista }>(`/noche/${id}/salir`, {});
    if (r.data?.noche?.estado === "terminada") aplicar(r.data.noche);
    else onSalir();
  }

  async function quitar(pid: number, bot = false) {
    const r = await pedir<{ noche: NocheVista }>(bot ? `/noche/${id}/bot` : `/noche/${id}/quitar`, bot ? { quitar: pid } : { a: pid });
    if (r.ok && r.data?.noche) aplicar(r.data.noche);
    else setAviso(r.data?.message || "No se pudo.");
  }

  /** Quien abrió la sala agrega un compañero de la computadora (para jugar solo o completar la noche). */
  async function agregarBot(nivel: NivelBot) {
    setEnviando(true);
    setAviso(null);
    const r = await pedir<{ noche: NocheVista }>(`/noche/${id}/bot`, { nivel });
    setEnviando(false);
    if (r.ok && r.data?.noche) aplicar(r.data.noche);
    else setAviso(r.data?.message || "No se pudo agregar el compañero.");
  }

  if (error || !n)
    return (
      <div className="sb-panel pagina" data-testid="noche">
        <div className="sb-mesa">
          {error ? <p className="sb-error" data-testid="noche-error">{error}</p> : <Esperando />}
          {error && <button type="button" className="sb-boton" onClick={onSalir} data-testid="noche-volver">Volver</button>}
        </div>
      </div>
    );

  // ---------------------------------------------------------------- la sala
  if (n.estado === "sala" || n.estado === "cancelada") {
    const faltan = Math.max(0, NOCHE_MIN - n.jugadores.length);
    return (
      <div className="sb-panel pagina" data-testid="noche">
        <div className="sb-mesa columnas">
          <div className="sb-columna">
            {n.estado === "cancelada" ? (
              <p className="sb-caja sb-nota" data-testid="noche-cancelada">La sala se cerró sin empezar.</p>
            ) : (
              <>
                {n.codigo && <CodigoSala codigo={n.codigo} />}
                <Saluda
                  dice={
                    faltan
                      ? fuera
                        ? `${faltan === 1 ? "Falta 1 persona" : `Faltan ${faltan} personas`} para empezar. ¡Invita a tus amistades!`
                        : `${faltan === 1 ? "Falta 1 persona" : `Faltan ${faltan} personas`} para empezar. ¡Invita a tus vecinos y amigos!`
                      : n.soyAnfitrion
                        ? `Ya son ${n.jugadores.length}. Cuando quieras, empieza la noche.`
                        : `Ya son ${n.jugadores.length}. Esperando a que ${n.anfitrion} empiece la noche…`
                  }
                />
                {n.soyAnfitrion && (
                  <button type="button" className="sb-boton grande" disabled={enviando || faltan > 0} onClick={() => void empezar()} data-testid="noche-empezar">
                    {faltan === 1 ? "Falta 1 para empezar" : faltan ? `Faltan ${faltan} para empezar` : `Empezar con ${n.jugadores.length}`}
                  </button>
                )}
                <ul className="sb-asientos" data-testid="noche-sala">
                  {n.jugadores.map((j, i) => (
                    <li key={j.pid} className="sb-asiento" data-yo={j.yo || undefined}>
                      <CaraSabio nombre={j.nombre} lugar={i} camino={j.bot ? undefined : j.camino} tam={58} />
                      <p translate="no">{sinRobot(j.nombre)}</p>
                      {j.bot && <small>{NIVELES_BOT[j.bot].nombre}</small>}
                      {j.anfitrion && <Crown aria-label="abrió la sala" />}
                      {n.soyAnfitrion && !j.yo && (
                        <button type="button" onClick={() => void quitar(j.pid, !!j.bot)} aria-label={j.bot ? `Quitar a ${sinRobot(j.nombre)}` : `Sacar a ${j.nombre} de la sala`} data-testid={`noche-quitar-${j.pid}`}><X aria-hidden="true" /></button>
                      )}
                    </li>
                  ))}
                  {Array.from({ length: faltan }, (_, i) => <li key={`vacio-${i}`} className="sb-asiento" data-vacio>esperando…</li>)}
                </ul>
              </>
            )}
            {aviso && <p className="sb-error" data-testid="noche-aviso">{aviso}</p>}
          </div>
          <div className="sb-columna">
            {n.estado === "sala" && (
              <>
                <button type="button" className="sb-boton suave" onClick={() => setInvitar(true)} data-testid="noche-invitar-abrir"><UserPlus aria-hidden="true" /> {fuera ? "Invitar a mis amistades" : "Invitar a vecinos y amigos"}</button>
                {n.soyAnfitrion && n.jugadores.length < NOCHE_MAX && (
                  <div className="sb-caja sb-columna" data-testid="noche-companeros">
                    <h3 className="sb-rotulo mt-0">¿No hay nadie? Agrega compañeros de la computadora</h3>
                    <div className="sb-niveles">
                      {NIVELES.map((nivel) => (
                        <button key={nivel} type="button" disabled={enviando} onClick={() => void agregarBot(nivel)} aria-label={`Agregar un compañero de la computadora, nivel ${NIVELES_BOT[nivel].nombre.toLowerCase()}`} data-testid={`noche-bot-${nivel}`}>
                          <span aria-hidden="true"><Ico e={NIVELES_BOT[nivel].icono} /></span>
                          <span>{NIVELES_BOT[nivel].nombre}</span>
                        </button>
                      ))}
                    </div>
                    <Dentro><p className="sb-nota">Con ellos la noche es de práctica: hasta 4 de gozo y sin puntos para la copa.</p></Dentro>
                  </div>
                )}
                <p className="sb-nota">{n.jugadores.length} de {NOCHE_MAX} · la sala se cierra sola en {Math.ceil(espera / 60)} min si nadie la empieza</p>
              </>
            )}
            <VersoSabio v={VERSO_SALA} />
            <button type="button" className="sb-enlace" onClick={() => void dejar()} data-testid="noche-salir">{n.estado === "cancelada" ? "Volver" : "Salir de la sala"}</button>
          </div>
        </div>
        {invitar && n.estado === "sala" && <Invitar id={id} onCerrar={() => setInvitar(false)} />}
      </div>
    );
  }

  // ---------------------------------------------------------------- la noche
  const q = n.pregunta;
  const rv = n.revelado;
  const fin = n.fin;
  const terminada = n.estado === "terminada";
  const ver = q ?? rv;
  const cierre = q ? null : rv;
  const yo = n.jugadores.find((j) => j.yo);
  const dice = terminada
    ? fin?.podio[0]
      ? fin.puesto === 1
        ? "¡Ganaste la noche de los sabios!"
        : `¡${sinRobot(fin.podio[0].nombre)} ganó la noche de los sabios!`
      : "La noche terminó."
    : q
      ? n.miRespuesta
        ? `Esperando al resto… (${n.respondieron} de ${n.activos})`
        : mirar
          ? `Pregunta ${q.n}: ${n.respondieron} de ${n.activos} ya respondieron.`
          : `Pregunta ${q.n} de ${NOCHE_PREGUNTAS}: ${NOCHE_SEGUNDOS} segundos. ¡Respondan a la vez!`
      : rv
        ? `${rv.bien} de ${n.activos} acertaron.`
        : "¡Prepárense!";
  // lo que falta para lo que sigue, junto a la cuenta de las preguntas (donde va el reloj)
  const sigue = terminada || q ? null : !rv ? `La primera pregunta en ${espera}…` : rv.n >= NOCHE_PREGUNTAS ? "¡Y ahora, el podio!" : `La pregunta ${rv.n + 1} en ${espera}…`;
  return (
    <section className="sb-panel" data-grande={terminada || undefined} data-testid="noche">
      <div className="sb-mesa" data-cierre={(!terminada && !!cierre) || undefined}>
        <Presentador dice={dice} />
        <div className="sb-tira">
          <div>
            <p className="sb-grada" data-testid="noche-ronda">{mirar && <i className="sb-vivo" aria-label="En vivo" />}<b>Pregunta {Math.max(1, n.ronda)} de {NOCHE_PREGUNTAS}</b></p>
            {yo && <p className="sb-vale"><b>{miles(yo.puntos)} puntos</b> · puesto {yo.puesto}</p>}
          </div>
          <span className="sb-ojo" title="Miran en vivo"><Eye aria-label="Miran en vivo" /> {n.mirando}</span>
          {q && !terminada && <Reloj restan={restan} total={q.segundos} />}
          {sigue && <p className="sb-sigue">{sigue}</p>}
        </div>
        {/* la misma pregunta mientras se responde y al cerrarla: solo cambia cómo se ve cada tabla */}
        {!terminada && ver && (
          <>
            <Pregunta texto={ver.texto} testid={q ? "noche-pregunta" : "noche-revelado"} />
            <Opciones
              opciones={ver.opciones}
              estado={(o) => (cierre ? (o === cierre.correcta ? "bien" : o === cierre.mia ? "mal" : "tenue") : n.miRespuesta === o ? "fija" : n.miRespuesta ? "tenue" : undefined)}
              nota={(_o, i) => cierre && <small title="Cuántos la eligieron"><Users aria-hidden="true" /> {cierre.conteo[i]}</small>}
              elegir={(o) => void responder(o)}
              cerradas={!q || mirar || !!n.miRespuesta || enviando || restan <= 0}
              testid="noche-opcion"
            />
            {q && (
              <div className="sb-van" data-testid="noche-respondieron">
                {n.jugadores.filter((j) => !j.fuera).map((j) => (
                  <span key={j.pid} data-ya={j.respondio || undefined} title={sinRobot(j.nombre)}><CaraSabio nombre={j.nombre} lugar={n.jugadores.indexOf(j)} tam={34} /></span>
                ))}
                <p>{n.respondieron} de {n.activos} ya respondieron</p>
              </div>
            )}
            {cierre && n.juego && <p className="sb-suma" data-bien={!!cierre.misPuntos || undefined} data-testid="noche-mis-puntos">{cierre.misPuntos ? `¡+${cierre.misPuntos} puntos!` : cierre.mia ? "Esa no era…" : "No alcanzaste a responder."}</p>}
          </>
        )}
        {terminada && fin && (
          <div className="sb-hoja sb-premio" data-testid="noche-fin">
            <p className="sb-logro font-serif">{fin.puesto ? `Quedaste en el puesto ${fin.puesto}` : "La noche terminó"}</p>
            {!fuera && (fin.gozo > 0 || fin.topeGozo) ? <p data-testid="noche-fin-gozo"><Ico e="✨" /> +{fin.gozo} de gozo{fin.topeGozo ? " (llegaste al tope de hoy)" : ""}</p> : null}
          </div>
        )}
        {(rv || terminada) && <TablaEnVivo jugadores={n.jugadores} ronda={rv?.n ?? n.ronda} />}
        {!terminada && cierre && <Explica bien={n.juego && cierre.mia !== null ? cierre.mia === cierre.correcta : true} texto={cierre.explica} cita={cierre.ref} />}
        {terminada && fin && (
          <>
            <LoQueDejo />
            <VersoSabio v={VERSO_NOCHE} />
            <button type="button" className="sb-boton" onClick={onSalir} data-testid="noche-volver">{fuera ? "Volver" : "Volver a la casa de la sabiduría"}</button>
          </>
        )}
        {aviso && <p className="sb-error">{aviso}</p>}
        {!terminada &&
          (salir ? (
            <div className="sb-par sb-caja">
              <p>{mirar ? "¿Dejas de mirar?" : "Si sales ahora, dejas la noche y no ganas nada. ¿De verdad sales?"}</p>
              <button type="button" className="sb-boton rojo" onClick={() => void dejar()} data-testid="noche-salir-si">Sí, salgo</button>
              <button type="button" className="sb-boton suave" onClick={() => setSalir(false)}>Me quedo</button>
            </div>
          ) : (
            <button type="button" className="sb-enlace" onClick={() => setSalir(true)} data-testid="noche-salir">{mirar ? "Dejar de mirar" : "Dejar la noche"}</button>
          ))}
      </div>
    </section>
  );
}

/** El código de la sala, grande, para dictarlo o copiarlo. */
function CodigoSala({ codigo }: { codigo: string }) {
  const [copiado, setCopiado] = useState(false);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      /* sin portapapeles */
    }
  }
  return (
    <div className="sb-hoja sb-codigo" data-testid="noche-codigo-sala">
      <small>El código de la sala</small>
      <strong translate="no" data-testid="noche-codigo-texto">{codigo}</strong>
      <button type="button" onClick={() => void copiar()} aria-label="Copiar el código"><Copy aria-hidden="true" /> {copiado ? "¡Copiado!" : "Copiar"}</button>
    </div>
  );
}

/** A quién invitar: vecinos y amigos que están ahora en línea (no los que juegan o están en otra sala). */
function Invitar({ id, onCerrar }: { id: number; onCerrar: () => void }) {
  const [amigos, setAmigos] = useState<InvitablesNoche[] | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<number | null>(null);
  const cargar = useCallback(async () => {
    const r = await pedir<{ amigos: InvitablesNoche[] }>("/noche-amigos");
    setAmigos(r.ok && r.data?.amigos ? r.data.amigos : []);
  }, []);
  useEffect(() => {
    void cargar();
  }, [cargar]);
  async function invitar(a: InvitablesNoche) {
    setOcupado(a.personajeId);
    setAviso(null);
    const r = await pedir<{ noche: NocheVista }>(`/noche/${id}/invitar`, { a: a.personajeId });
    setOcupado(null);
    if (r.ok) {
      setAmigos((l) => (l ? l.map((x) => (x.personajeId === a.personajeId ? { ...x, invitado: true } : x)) : l));
      setAviso(`¡Le llegó la invitación a ${a.nombre}!`);
    } else {
      setAviso(r.data?.message || "No se pudo invitar.");
      void cargar();
    }
  }
  return (
    <Ventana titulo="¿A quién invitas?" onCerrar={onCerrar} testid="noche-invitar">
      <p>Les llega tu invitación con el código de la sala. También puedes pasarles el código por WhatsApp.</p>
      {amigos === null ? (
        <Esperando />
      ) : amigos.length === 0 ? (
        <p className="sb-caja sb-nota" data-testid="noche-invitar-vacio"><Dentro>Ahora ninguno de tus vecinos ni amigos está en línea (o están jugando). Pásales el código.</Dentro><Afuera>Ahora ninguna de tus amistades está en línea (o están jugando). Pásales el código.</Afuera></p>
      ) : (
        <ul className="sb-filas" data-testid="noche-invitables">
          {amigos.map((a) => (
            <li key={a.personajeId}>
              <button type="button" className="sb-fila" disabled={ocupado !== null || a.invitado} onClick={() => void invitar(a)} data-testid={`noche-invitar-${a.personajeId}`}>
                <CaraSabio nombre={a.nombre} camino={a.camino} />
                <div><p translate="no">{a.nombre}</p><small>{RELACION[a.relacion]} · {a.donde}</small></div>
                <span className="sb-chip">{a.invitado ? <><Check aria-hidden="true" /> Invitado</> : ocupado === a.personajeId ? "…" : "Invitar"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {aviso && <p className="sb-caja sb-nota" data-testid="noche-invitar-aviso">{aviso}</p>}
      <button type="button" className="sb-boton suave" onClick={onCerrar}>Listo</button>
    </Ventana>
  );
}

/**
 * La tabla en vivo: cada fila se desliza a su puesto nuevo (primero se ve el orden de antes de la pregunta y luego el
 * de ahora), con flechas que dicen quién subió y quién bajó y los puntos que ganó cada uno en esta pregunta.
 */
const ALTO_FILA = 45;
function TablaEnVivo({ jugadores, ronda }: { jugadores: NocheJugadorVista[]; ronda: number }) {
  const [deAntes, setDeAntes] = useState(true);
  useEffect(() => {
    setDeAntes(true);
    const t = setTimeout(() => setDeAntes(false), 650);
    return () => clearTimeout(t);
  }, [ronda]);
  const orden = useMemo(() => {
    const ahora = [...jugadores].sort((a, b) => Number(a.fuera) - Number(b.fuera) || a.puesto - b.puesto);
    if (!deAntes) return ahora;
    return [...jugadores].sort((a, b) => Number(a.fuera) - Number(b.fuera) || (a.antes ?? a.puesto) - (b.antes ?? b.puesto));
  }, [jugadores, deAntes]);
  const pos = new Map(orden.map((j, i) => [j.pid, i]));
  return (
    <div className="sb-tabla" style={{ height: jugadores.length * ALTO_FILA - 5 }} data-testid="noche-tabla" aria-label="La tabla en vivo">
      {jugadores.map((j, i) => {
        const sube = j.antes !== null && j.puesto < j.antes;
        const baja = j.antes !== null && j.puesto > j.antes;
        return (
          <div key={j.pid} data-yo={j.yo || undefined} data-fuera={j.fuera || undefined} style={{ transform: `translateY(${(pos.get(j.pid) ?? 0) * ALTO_FILA}px)` }} data-testid={`noche-fila-${j.pid}`}>
            <Puesto p={j.fuera ? "–" : j.puesto} />
            <CaraSabio nombre={j.nombre} lugar={i} tam={30} />
            <p><span translate="no">{sinRobot(j.nombre)}</span>{j.yo ? " (tú)" : ""}{j.fuera ? " · se fue" : ""}</p>
            {!deAntes && sube && <small className="sb-sube" aria-label={`subió ${j.antes! - j.puesto}`}><ArrowUp aria-hidden="true" />{j.antes! - j.puesto}</small>}
            {!deAntes && baja && <small className="sb-baja" aria-label={`bajó ${j.puesto - j.antes!}`}><ArrowDown aria-hidden="true" />{j.puesto - j.antes!}</small>}
            {j.gano > 0 && <small className="sb-sube">+{j.gano}</small>}
            {j.bien === false && <small className="sb-baja"><X aria-label="no acertó" /></small>}
            <strong>{miles(j.puntos)}</strong>
          </div>
        );
      })}
    </div>
  );
}

/** Lo que dura la vista de cada respuesta en la noche (para los textos). */
export const NOCHE_REVELAR = NOCHE_REVELAR_S;
