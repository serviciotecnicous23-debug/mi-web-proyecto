/**
 * El duelo de sabios (shared/sabio.ts, server/sabio-duelo.ts), dentro de la casa de la sabiduría: la sala (a quién
 * retar, buscar a alguien, practicar contra la computadora, los duelos de hoy y la tabla de la semana) y el duelo
 * mismo: los dos con sus puntos, la pregunta con su reloj, la ronda cerrada con lo que respondió cada uno (y su cita)
 * y el resultado. Se pregunta al servidor cada segundo y la red de la ciudad avisa los cambios; aquí nunca está la
 * respuesta antes de tiempo (tampoco la del rival de la computadora: la decide el servidor).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Loader2, Search } from "lucide-react";
import { NIVELES_BOT, type NivelBot } from "@shared/mesa";
import {
  DUELO_RONDAS, DUELO_SEGUNDOS, DUELOS_DIA, DUELOS_MANTO, GOZO_DUELO, GOZO_PRACTICA_DUELO, VERSO_DUELO, type DueloVista, type DuelosEstado,
} from "@shared/sabio";
import { Afuera, Dentro, LoQueDejo,
  CaraSabio, Esperando, Explica, Opciones, Pregunta, Presentador, Puesto, RELACION, Reloj, Saluda, VersoSabio, miles, pedir, pinturaSabio, primerNombre, sinRobot,
} from "./sabio-comun";
import { sabioRed } from "./sabio-red";
import { sonido } from "./sabio-sonido";
import { Ico } from "./iconos";
import type { Estudio } from "./estudio/estudio";

/** Lo que se lee cuando el duelo lleva unos segundos sin poder hablar con el servidor. */
const SIN_RED = "Se cortó la conexión. Volviendo a entrar…";
/** Cómo juega el rival de la computadora en el duelo, por nivel (shared/sabio.ts, BOT_SABIO). */
const COMO_JUEGA: Record<NivelBot, string> = {
  facil: "Contesta sin prisa y a veces falla.",
  normal: "Acierta dos de cada tres.",
  dificil: "Rápido y sabe mucho.",
};
const NIVELES = Object.keys(NIVELES_BOT) as NivelBot[];

/** Empieza un duelo de práctica contra la computadora (si ya hay un duelo en curso, el servidor lo devuelve). */
async function empezarPractica(nivel: NivelBot): Promise<{ id: number | null; aviso: string | null }> {
  const r = await pedir<{ duelo: DueloVista | null }>("/duelo/computadora", { nivel });
  const d = r.data?.duelo;
  if (d && (r.ok || d.estado === "jugando" || d.estado === "invitado")) return { id: d.id, aviso: null };
  return { id: null, aviso: r.data?.message || "No se pudo empezar la práctica. Revisa tu conexión." };
}

// ================================================================ la sala de los duelos
export function DuelosLobby({ onEntrar, onVolver }: { onEntrar: (id: number) => void; onVolver: () => void }) {
  const [e, setE] = useState<DuelosEstado | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const entrar = useRef(onEntrar);
  entrar.current = onEntrar;

  const cargar = useCallback(async () => {
    const r = await pedir<DuelosEstado>("/duelos");
    if (r.ok && r.data) {
      setE(r.data);
      setBuscando(r.data.buscando);
    } else setAviso(r.data?.message || "No se pudo abrir la sala de los duelos. Revisa tu conexión.");
  }, []);
  useEffect(() => {
    void cargar();
    const t = setInterval(() => void cargar(), 12_000);
    // al salir de la sala se deja de buscar
    return () => {
      clearInterval(t);
      void pedir("/duelo/buscar", undefined, "DELETE");
    };
  }, [cargar]);

  // mientras busca: cada 2 s se pregunta si apareció alguien
  useEffect(() => {
    if (!buscando) return;
    let parar = false;
    const t = setInterval(async () => {
      const r = await pedir<{ duelo: DueloVista | null; buscando: boolean }>("/duelo");
      if (parar || !r.ok || !r.data) return;
      if (r.data.duelo?.estado === "jugando") {
        entrar.current(r.data.duelo.id);
        return;
      }
      if (!r.data.buscando) {
        setBuscando(false);
        setAviso("Nadie más buscaba un duelo ahora. Prueba otra vez en un rato, o reta a un amigo.");
      }
    }, 2000);
    return () => {
      parar = true;
      clearInterval(t);
    };
  }, [buscando]);

  async function retar(personajeId: number) {
    setOcupado(true);
    setAviso(null);
    const r = await pedir<{ duelo: DueloVista }>("/duelo/retar", { a: personajeId });
    setOcupado(false);
    if (r.ok && r.data?.duelo) {
      sonido.reto();
      onEntrar(r.data.duelo.id);
      return;
    }
    setAviso(r.data?.message || "No se pudo retar.");
    void cargar();
  }

  async function buscar() {
    setOcupado(true);
    setAviso(null);
    const r = await pedir<{ duelo: DueloVista | null; buscando: boolean }>("/duelo/buscar", {});
    setOcupado(false);
    if (!r.ok || !r.data) {
      setAviso(r.data?.message || "No se pudo buscar. Revisa tu conexión.");
      return;
    }
    if (r.data.duelo) onEntrar(r.data.duelo.id);
    else setBuscando(r.data.buscando);
  }

  async function dejarDeBuscar() {
    setBuscando(false);
    await pedir("/duelo/buscar", undefined, "DELETE");
  }

  // practicar contra la computadora (el servidor deja de buscar rival)
  async function practicar(nivel: NivelBot) {
    setOcupado(true);
    setAviso(null);
    setBuscando(false);
    const r = await empezarPractica(nivel);
    setOcupado(false);
    if (r.id !== null) {
      sonido.reto();
      onEntrar(r.id);
    } else setAviso(r.aviso);
  }

  const quedan = e ? Math.max(0, DUELOS_DIA - e.hoy) : 0;
  // si hay alguien conocido en línea va primero; si no, la práctica
  const enLinea = e && (
    <>
      <h3 className="sb-rotulo"><Dentro>Tus amigos y vecinos en línea</Dentro><Afuera>Tus amistades en línea</Afuera></h3>
      {e.rivales.length === 0 ? (
        <p className="sb-caja sb-nota" data-testid="sabio-rivales-vacio">
          <Dentro>Ahora ninguno de tus amigos ni vecinos está en línea (o están jugando). Busca a alguien con el botón de arriba, o practica contra la computadora.</Dentro>
          <Afuera>Ahora ninguna de tus amistades está en línea (o están jugando). Busca a alguien con el botón de arriba, o practica contra la computadora.</Afuera>
        </p>
      ) : (
        <ul className="sb-filas" data-testid="sabio-rivales">
          {e.rivales.map((a) => (
            <li key={a.personajeId} className="sb-fila">
              <CaraSabio nombre={a.nombre} camino={a.camino} />
              <div><p translate="no">{a.nombre}</p><small>{RELACION[a.relacion]} · {a.donde}</small></div>
              <button type="button" className="sb-boton chico" disabled={ocupado || quedan <= 0} onClick={() => void retar(a.personajeId)} data-testid={`sabio-retar-${a.personajeId}`}>Retar</button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
  return (
    <div className="sb-panel pagina" data-testid="sabio-duelos">
      <div className="sb-mesa columnas">
        <div className="sb-columna">
          <Saluda dice={`Dos sabios, las mismas ${DUELO_RONDAS} preguntas a la vez. Acertar vale 100 puntos, y hasta 100 más si respondes rápido. ¿A quién retas?`} />
          {!e && !aviso && <Esperando />}
          {e && (
            <>
              {buscando ? (
                <div className="sb-consejo" data-testid="sabio-duelo-buscando">
                  <Loader2 className="ml-1 h-7 w-7 shrink-0 animate-spin" aria-hidden="true" />
                  <p>Buscando a alguien que también quiera un duelo…</p>
                  <button type="button" className="sb-boton suave chico" onClick={() => void dejarDeBuscar()} data-testid="sabio-duelo-dejar">Dejar de buscar</button>
                </div>
              ) : (
                <button type="button" className="sb-boton grande" disabled={ocupado || quedan <= 0} onClick={() => void buscar()} data-testid="sabio-duelo-buscar">
                  <Search aria-hidden="true" /> {quedan > 0 ? "Buscar rival" : "Mañana hay más duelos"}
                </button>
              )}
              {aviso && <p className="sb-error" data-testid="sabio-duelos-aviso">{aviso}</p>}
              {e.rivales.length > 0 && enLinea}
              <div className="sb-caja sb-columna" data-testid="sabio-duelo-practica">
                <h3 className="sb-rotulo mt-0" data-testid="sabio-duelo-practicar">Practicar contra la computadora</h3>
                <div className="sb-niveles">
                  {NIVELES.map((n) => (
                    <button key={n} type="button" disabled={ocupado} onClick={() => void practicar(n)} aria-label={`Practicar contra la computadora, nivel ${NIVELES_BOT[n].nombre.toLowerCase()}`} data-testid={`sabio-duelo-bot-${n}`}>
                      <span aria-hidden="true"><Ico e={NIVELES_BOT[n].icono} /></span>
                      <span>{NIVELES_BOT[n].nombre}</span>
                      <small>{COMO_JUEGA[n]}</small>
                    </button>
                  ))}
                </div>
                <p className="sb-nota">
                  <Dentro>Es de práctica: +{GOZO_PRACTICA_DUELO.gana} de gozo si ganas, +{GOZO_PRACTICA_DUELO.empate} si empatan y +{GOZO_PRACTICA_DUELO.pierde} por jugar. No gasta tus duelos del día ni cuenta para el manto ni para la tabla.</Dentro>
                  <Afuera>Es de práctica: no gasta tus duelos del día.</Afuera>
                </p>
              </div>
              {!e.rivales.length && enLinea}
            </>
          )}
        </div>
        <div className="sb-columna">
          {e && (
            <>
              <div className="sb-datos tres" data-testid="sabio-duelos-yo">
                <div className="sb-dato"><small>Hoy</small><p>{e.hoy} de {DUELOS_DIA}</p></div>
                <div className="sb-dato"><small>Ganados</small><p>{e.ganados}</p></div>
                <div className="sb-dato"><small>Jugados</small><p>{e.jugados}</p></div>
              </div>
              <Dentro>{e.ganados < DUELOS_MANTO && (
                <div className="sb-gana">
                  <img src={pinturaSabio("tj-manto-vencedores")} alt="" width={62} height={62} />
                  <p>Gana {DUELOS_MANTO - e.ganados} duelos más para el manto azul de los vencedores.</p>
                </div>
              )}</Dentro>
              <h3 className="sb-rotulo">Duelos ganados esta semana</h3>
              {e.tabla.length === 0 ? (
                <p className="sb-caja sb-nota">Esta semana nadie ha ganado un duelo todavía. ¡Sé el primero!</p>
              ) : (
                <ol className="sb-filas" data-testid="sabio-duelos-tabla">
                  {e.tabla.map((f) => (
                    <li key={`${f.puesto}-${f.nombre}`} className="sb-fila" data-yo={f.esYo || undefined}>
                      <Puesto p={f.puesto} />
                      <CaraSabio nombre={f.nombre} tam={36} />
                      <div><p><span translate="no">{f.nombre}</span>{f.esYo ? " (tú)" : ""}</p><small>de {f.jugados} jugados</small></div>
                      <strong>{f.ganados}</strong>
                    </li>
                  ))}
                </ol>
              )}
              <section className="sb-regla" data-testid="sabio-duelos-reglas">
                <h3 className="font-serif">Cómo es un duelo</h3>
                <p>{DUELO_RONDAS} preguntas, de la grada 1 a la 10, las mismas para los dos y a la vez. Tienes {DUELO_SEGUNDOS} segundos en cada una.</p>
                <p>Si aciertas: 100 puntos y hasta 100 más por la rapidez. Al cerrar cada ronda ves lo que respondió el otro.</p>
                <p><Dentro>Al terminar: +{GOZO_DUELO.gana} de gozo si ganas, +{GOZO_DUELO.empate} si empatan y +{GOZO_DUELO.pierde} por jugar (dentro del tope de gozo del concurso). </Dentro>Quien deja el duelo lo pierde.</p>
                <p>{DUELOS_DIA} duelos por día. Las preguntas no se te repiten con las del atril.</p>
                <p>Contra la computadora practicas cuando quieras, aunque no haya nadie en línea: el rival contesta con su propio tiempo y no siempre acierta.<Dentro> Hasta +{GOZO_PRACTICA_DUELO.gana} de gozo.</Dentro></p>
              </section>
            </>
          )}
          {!e && aviso && <p className="sb-error" data-testid="sabio-duelos-aviso">{aviso}</p>}
          <VersoSabio v={VERSO_DUELO} />
          <button type="button" className="sb-boton suave" onClick={onVolver} data-testid="sabio-duelos-volver"><Dentro>Volver a la casa de la sabiduría</Dentro><Afuera>Volver</Afuera></button>
        </div>
      </div>
    </div>
  );
}

// ================================================================ el duelo
const TERMINADOS = new Set(["terminado", "rechazado", "vencido", "cancelado"]);

export function DueloView({ id, onSalir, onCambiar, estudio }: { id: number; onSalir: () => void; onCambiar: (id: number) => void; estudio: Estudio | null }) {
  const [d, setD] = useState<DueloVista | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [restan, setRestan] = useState(0);
  const [espera, setEspera] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [salir, setSalir] = useState(false);
  const finPregunta = useRef(0);
  const finEspera = useRef(0);
  const clave = useRef("");
  const sonoFin = useRef(false);
  const ultimoTic = useRef(-1);
  const termino = useRef(false);

  const aplicar = useCallback((x: DueloVista) => {
    setD(x);
    termino.current = TERMINADOS.has(x.estado);
    if (x.pregunta) {
      finPregunta.current = Date.now() + x.pregunta.restantes * 1000;
      setRestan(Math.max(0, Math.ceil(x.pregunta.restantes)));
    }
    finEspera.current = Date.now() + x.espera * 1000;
    setEspera(Math.max(0, Math.ceil(x.espera)));
    // los sonidos: la primera pregunta, cada ronda cerrada (si acerté o no) y el final
    const k = x.revelado ? `r${x.revelado.n}` : x.pregunta ? `p${x.pregunta.n}` : x.estado;
    if (k !== clave.current) {
      if (clave.current !== "") {
        if (x.revelado && k.startsWith("r")) (x.revelado.mia === x.revelado.correcta ? sonido.bien : sonido.mal)();
        else if (k === "p1") sonido.entrada();
      }
      clave.current = k;
    }
    if (x.fin && !sonoFin.current) {
      sonoFin.current = true;
      if (x.fin.gane) sonido.ganar();
      else if (x.fin.empate) sonido.segura();
    }
  }, []);

  const cortes = useRef(0);
  const traer = useCallback(async () => {
    const r = await pedir<{ duelo: DueloVista }>(`/duelo/${id}`);
    if (!r.ok || !r.data?.duelo) {
      if (r.status === 404 || r.status === 400) setError(r.data?.message || "Ese duelo ya no está.");
      else if (r.status === 401) setError("Tu sesión se cerró. Entra otra vez para seguir jugando.");
      else if (++cortes.current === 4) setAviso(SIN_RED);
      return;
    }
    if (cortes.current >= 4) setAviso((a) => (a === SIN_RED ? null : a));
    cortes.current = 0;
    aplicar(r.data.duelo);
  }, [id, aplicar]);

  useEffect(() => {
    clave.current = "";
    sonoFin.current = false;
    termino.current = false;
    setD(null);
    setError(null);
    void traer();
    const t = setInterval(() => {
      if (!termino.current) void traer();
    }, 1000);
    const quitar = sabioRed.onDuelo((x) => {
      if (x === id) void traer();
    });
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
  }, [id, traer]);

  async function responder(o: string) {
    if (!d?.pregunta || d.miRespuesta || enviando) return;
    setEnviando(true);
    setAviso(null);
    setD({ ...d, miRespuesta: o, yo: { ...d.yo, respondio: true } });
    const r = await pedir<{ duelo: DueloVista | null }>(`/duelo/${id}/responder`, { opcion: o });
    setEnviando(false);
    if (r.data?.duelo) aplicar(r.data.duelo);
    if (!r.ok) setAviso(r.data?.message || "No se pudo mandar la respuesta.");
  }

  async function dejar() {
    setSalir(false);
    const r = await pedir<{ duelo: DueloVista }>(`/duelo/${id}/salir`, {});
    if (r.data?.duelo) aplicar(r.data.duelo);
    if (r.data?.duelo && r.data.duelo.estado !== "terminado") onSalir();
  }

  async function revancha() {
    if (!d) return;
    setAviso(null);
    // contra la computadora: otra práctica del mismo nivel
    if (d.bot) {
      const p = await empezarPractica(d.bot);
      if (p.id !== null) {
        sonido.reto();
        onCambiar(p.id);
      } else setAviso(p.aviso);
      return;
    }
    const r = await pedir<{ duelo: DueloVista }>("/duelo/retar", { a: d.rivalId });
    if (r.ok && r.data?.duelo) {
      sonido.reto();
      onCambiar(r.data.duelo.id);
    } else setAviso(r.data?.message || "No se pudo pedir la revancha.");
  }

  // el estudio: los dos frente a frente mientras se responde, y Etán al cerrar cada ronda
  const momento = !d
    ? null
    : d.fin
      ? "fin"
      : d.estado !== "jugando"
        ? "espera"
        : d.pregunta
          ? `p${d.pregunta.n}`
          : d.revelado
            ? `r${d.revelado.n}`
            : "prepara";
  useEffect(() => {
    if (!estudio || !d || !momento) return;
    if (d.fin) {
      estudio.setFase(d.fin.gane ? "gano" : "duelo");
      estudio.mostrarMensaje(tituloDuelo(d), `${miles(d.yo.puntos)} – ${miles(d.rival.puntos)}`);
    } else if (momento === "espera") {
      estudio.setFase("duelo");
      estudio.mostrarMensaje("Duelo de sabios");
    } else if (momento === "prepara") {
      estudio.setFase("duelo");
      estudio.mostrarMensaje("¡Prepárense!");
    } else {
      const rv = d.pregunta ? null : d.revelado;
      estudio.setFase(!rv ? "duelo" : rv.mia === rv.correcta ? "bien" : "mal");
      estudio.sinLetrero();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estudio, momento]);

  if (error || !d)
    return (
      <div className="sb-panel pagina" data-testid="sabio-duelo">
        <div className="sb-mesa">
          {error ? <p className="sb-error">{error}</p> : <Esperando />}
          {error && <button type="button" className="sb-boton" onClick={onSalir} data-testid="sabio-duelo-volver">Volver a la sala de los duelos</button>}
        </div>
      </div>
    );

  // el rival de la computadora siempre se ve como tal: su retrato pintado y «computadora» debajo del nombre
  const rival = d.bot ? sinRobot(d.rival.nombre) : primerNombre(d.rival.nombre);
  // el reto que mandé: esperando que acepte
  if (d.estado === "invitado" || d.estado === "rechazado" || d.estado === "vencido" || d.estado === "cancelado") {
    const texto =
      d.estado === "invitado"
        ? `Le avisamos a ${d.rival.nombre}. Tiene ${espera} segundos para aceptar tu reto…`
        : d.estado === "rechazado"
          ? `${d.rival.nombre} no puede ahora. ¡Otra vez será!`
          : d.estado === "vencido"
            ? `${d.rival.nombre} no alcanzó a aceptar el reto.`
            : "El duelo se canceló.";
    return (
      <section className="sb-panel" data-testid="sabio-duelo">
        <div className="sb-mesa">
          <Presentador dice={texto} />
          <div className="sb-frente" data-testid="sabio-duelo-espera">
            <span><CaraSabio nombre={d.yo.nombre} camino={d.yo.camino} tam={84} /><b>Tú</b></span>
            <i className="font-serif">vs</i>
            <span data-espera={d.estado === "invitado" || undefined}><CaraSabio nombre={d.rival.nombre} camino={d.rival.camino} tam={84} /><b translate="no">{d.rival.nombre}</b></span>
          </div>
          {d.estado === "invitado" ? (
            <button type="button" className="sb-boton suave" onClick={() => void dejar()} data-testid="sabio-duelo-cancelar">Cancelar el reto</button>
          ) : (
            <button type="button" className="sb-boton" onClick={onSalir} data-testid="sabio-duelo-volver">Volver a la sala de los duelos</button>
          )}
        </div>
      </section>
    );
  }

  const q = d.pregunta;
  const rv = d.revelado;
  const fin = d.fin;
  const terminado = d.estado === "terminado";
  const ver = q ?? rv;
  const cierre = q ? null : rv;
  const dice = terminado
    ? fin?.abandono
      ? fin.meFui
        ? "Dejaste el duelo… ¡la próxima vez será!"
        : `${rival} dejó el duelo. ¡Ganas tú!`
      : fin?.gane
        ? "¡Ganaste el duelo de sabios!"
        : fin?.empate
          ? "¡Empate! Los dos supieron lo mismo."
          : `${rival} ganó el duelo esta vez.`
    : q
      ? d.miRespuesta
        ? d.rival.respondio
          ? "Los dos respondieron…"
          : `Esperando a ${rival}…`
        : `Ronda ${q.n}: ${DUELO_SEGUNDOS} segundos. ¡Rápido!`
      : rv
        ? rv.mia === rv.correcta
          ? `¡Bien! +${rv.misPuntos} puntos.`
          : rv.mia
            ? "Esa no era…"
            : "Se acabó el tiempo…"
        : "¡Prepárense!";
  return (
    <section className="sb-panel" data-testid="sabio-duelo">
      <div className="sb-mesa">
        <Presentador dice={dice} />
        <div className="sb-marcador" data-testid="sabio-duelo-marcador">
          <Uno nombre="Tú" cara={d.yo.nombre} camino={d.yo.camino} puntos={d.yo.puntos} listo={!!q && d.yo.respondio} />
          <div>
            {q && !terminado && <Reloj restan={restan} total={q.segundos} />}
            <p data-testid="sabio-duelo-ronda">{(!q || terminado) && <small>Ronda</small>}{Math.max(1, d.ronda)} de {DUELO_RONDAS}</p>
          </div>
          <Uno nombre={rival} cara={d.rival.nombre} camino={d.bot ? undefined : d.rival.camino} puntos={d.rival.puntos} listo={!!q && d.rival.respondio} derecha />
        </div>
        {!q && !rv && !terminado && <p className="sb-saluda font-serif">La primera pregunta en {espera}…</p>}
        {d.bot && !q && !rv && <p className="sb-nota" data-testid="sabio-duelo-de-practica">Práctica contra la computadora · {NIVELES_BOT[d.bot].nombre}</p>}
        {/* la misma pregunta mientras se responde y al cerrar la ronda: solo cambia cómo se ve cada tabla */}
        {!terminado && ver && (
          <>
            <Pregunta texto={ver.texto} testid={q ? "sabio-duelo-pregunta" : "sabio-duelo-revelado"} />
            <Opciones
              opciones={ver.opciones}
              estado={(o) => (cierre ? (o === cierre.correcta ? "bien" : o === cierre.mia ? "mal" : "tenue") : d.miRespuesta === o ? "fija" : d.miRespuesta ? "tenue" : undefined)}
              nota={(o) =>
                cierre && (
                  <>
                    {o === cierre.mia && <small>Tú</small>}
                    {o === cierre.suya && <small translate="no">{rival}</small>}
                  </>
                )
              }
              elegir={(o) => void responder(o)}
              cerradas={!q || !!d.miRespuesta || enviando || restan <= 0}
              testid="sabio-duelo-opcion"
            />
            {cierre && (
              <>
                <div className="sb-par" data-testid="sabio-duelo-puntos-ronda">
                  <p className="sb-suma" data-bien={!!cierre.misPuntos || undefined}>Tú: {cierre.misPuntos ? `+${cierre.misPuntos}` : cierre.mia ? "no era" : "sin responder"}</p>
                  <p className="sb-suma" data-bien={!!cierre.susPuntos || undefined}>{rival}: {cierre.susPuntos ? `+${cierre.susPuntos}` : cierre.suya ? "no era" : "sin responder"}</p>
                </div>
                <Explica bien={cierre.mia === cierre.correcta} texto={cierre.explica} cita={cierre.ref} />
                <p className="sb-nota" data-testid="sabio-duelo-siguiente">{cierre.n >= DUELO_RONDAS ? `El resultado en ${espera}…` : `La ronda ${cierre.n + 1} empieza en ${espera}…`}</p>
              </>
            )}
          </>
        )}
        {terminado && fin && (
          <div className="sb-columna" data-testid="sabio-duelo-fin">
            <div className="sb-hoja sb-premio">
              <p>{tituloDuelo(d)}</p>
              <strong className="font-serif">{miles(d.yo.puntos)} – {miles(d.rival.puntos)}</strong>
              <Dentro>{fin.gozo > 0 && <p><Ico e="✨" /> +{fin.gozo} de gozo{d.bot ? " · de práctica" : ""}</p>}</Dentro>
            </div>
            {fin.premio && (
              <div className="sb-gana" data-testid="sabio-duelo-premio">
                <img src={pinturaSabio("tj-manto-vencedores")} alt="" width={62} height={62} />
                <p><Dentro>¡Ganaste el {fin.premio}! Ya está en el armario de tu casa.</Dentro><Afuera>¡Ganaste el {fin.premio}! Lo tiene tu personaje en Jerusalén en línea.</Afuera></p>
              </div>
            )}
            <LoQueDejo />
            <VersoSabio v={VERSO_DUELO} />
            {d.bot ? (
              <button type="button" className="sb-boton" onClick={() => void revancha()} data-testid="sabio-duelo-otra-practica">Otra práctica · {NIVELES_BOT[d.bot].nombre}</button>
            ) : (
              !fin.meFui && <button type="button" className="sb-boton" onClick={() => void revancha()} data-testid="sabio-duelo-revancha">Pedir la revancha a {rival}</button>
            )}
            <button type="button" className="sb-boton suave" onClick={onSalir} data-testid="sabio-duelo-volver">Volver a la sala de los duelos</button>
          </div>
        )}
        {aviso && <p className="sb-error">{aviso}</p>}
        {!terminado &&
          (salir ? (
            <div className="sb-par sb-caja">
              <p>{d.bot ? <><Dentro>Si sales ahora, la práctica termina sin gozo. ¿Seguro?</Dentro><Afuera>Si sales ahora, termina la práctica. ¿Seguro?</Afuera></> : "Si sales ahora, pierdes el duelo. ¿Seguro?"}</p>
              <button type="button" className="sb-boton rojo" onClick={() => void dejar()} data-testid="sabio-duelo-salir-si">Sí, salgo</button>
              <button type="button" className="sb-boton suave" onClick={() => setSalir(false)}>Sigo en el duelo</button>
            </div>
          ) : (
            <button type="button" className="sb-enlace" onClick={() => setSalir(true)} data-testid="sabio-duelo-salir">Salir del duelo</button>
          ))}
      </div>
    </section>
  );
}

const tituloDuelo = (d: DueloVista) => (d.fin?.gane ? "¡Ganaste!" : d.fin?.empate ? "¡Empate!" : d.fin?.meFui ? "Dejaste el duelo" : `Ganó ${d.bot ? sinRobot(d.rival.nombre) : primerNombre(d.rival.nombre)}`);

/** Uno de los dos: su cara, su nombre, sus puntos y si ya respondió. */
function Uno({ nombre, cara, camino, puntos, listo, derecha }: { nombre: string; cara: string; camino?: DueloVista["yo"]["camino"]; puntos: number; listo: boolean; derecha?: boolean }) {
  return (
    <div className="sb-uno" data-derecha={derecha || undefined} data-listo={listo || undefined} title={cara}>
      <CaraSabio nombre={cara} camino={camino} tam={46} />
      <div>
        <p>{listo && <Check aria-label="ya respondió" />} {nombre === "Tú" ? "Tú" : <span translate="no">{nombre}</span>}</p>
        <strong className="font-serif">{miles(puntos)}</strong>
        {cara.includes("🤖") && <small>computadora</small>}
      </div>
    </div>
  );
}
