/**
 * El concurso bíblico de la semana (shared/concurso.ts), en el estudio pintado de «¿Quién es sabio?»: la tabla de la semana, los
 * campeones de la semana pasada, las 10 preguntas con su reloj y la práctica con otras preguntas. El servidor corrige y mide.
 * En la ciudad es su propia pantalla (ConcursoView); afuera se abre desde la portada del concurso (SabioUI.tsx).
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Loader2, Volume2, VolumeX, X } from "lucide-react";
import { CONCURSO_PREGUNTAS, CONCURSO_PREMIOS, CONCURSO_SEGUNDOS, VERSO_CONCURSO, type ConcursoEstado, type ConcursoRespuesta } from "@shared/concurso";
import { gameStore } from "./store";
import { NombreConRegistro } from "./RegistroUI";
import { Ico } from "./iconos";
import { sonido } from "./sabio-sonido";
import { EstudioPintado } from "./estudio/EstudioPintado";
import type { Estudio } from "./estudio/estudio";
import { Afuera, CaraSabio, Dentro, Esperando, Explica, LogoSabio, Opciones, Pregunta, Puesto, Reloj, Saluda, VersoSabio, pinturaSabio, type EstadoOpcion } from "./sabio-comun";

async function pedir<T>(path: string, body?: unknown): Promise<{ ok: boolean; data: (T & { message?: string }) | null }> {
  try {
    const res = await fetch(`/api/jerusalen/concurso${path}`, {
      method: body === undefined ? "GET" : "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { ok: res.ok, data: (await res.json().catch(() => null)) as never };
  } catch {
    return { ok: false, data: null };
  }
}

const NOMBRE_SEMANA = "El concurso de la semana";
/** Cómo se ve Etán al cerrar: celebra, felicita o anima. */
const alCerrar = (aciertos: number, total: number) => (aciertos >= total * 0.8 ? "gano" : aciertos >= total / 2 ? "retiro" : "fin");

/** Cuánto va, como la escalera de las gradas pero pareja. */
function Avance({ van, total }: { van: number; total: number }) {
  return (
    <div className="sb-pasos parejo" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => <i key={i} data-es={i < van ? "subida" : i === van ? "ahora" : undefined} />)}
    </div>
  );
}

/** Una pregunta en la mesa: su pergamino, sus cuatro tablas y, al responder, por qué era esa. */
function EnLaMesa({ numero, total, detalle, reloj, texto, opciones, elegida, cierre, elegir, seguir, ocupado, testid }: {
  numero: number;
  total: number;
  detalle: ReactNode;
  reloj?: ReactNode;
  texto: string;
  opciones: string[];
  elegida: string | null;
  cierre: { bien: boolean; titulo: string; correcta: string; explica: string; ref: string } | null;
  elegir: (o: string) => void;
  seguir: { texto: string; hacer: () => void };
  ocupado: boolean;
  testid: string;
}) {
  const estado = (o: string): EstadoOpcion | undefined => {
    if (!cierre) return elegida === o ? "fija" : undefined;
    return o === cierre.correcta ? "bien" : o === elegida ? "mal" : "tenue";
  };
  return (
    <section className="sb-panel" data-testid={testid}>
      <div className="sb-mesa">
        <div className="sb-tira">
          <div>
            <p className="sb-grada"><span>Pregunta {numero} de {total}</span></p>
            <p className="sb-vale">{detalle}</p>
          </div>
          {reloj}
        </div>
        <Avance van={cierre ? numero : numero - 1} total={total} />
        <Pregunta texto={texto} testid={`${testid}-texto`} />
        <Opciones opciones={opciones} estado={estado} elegir={elegir} cerradas={!!cierre || elegida !== null || ocupado} testid={testid === "concurso-pregunta" ? "concurso-op" : "concurso-practica-op"} />
        {cierre && (
          <>
            <Explica bien={cierre.bien} titulo={cierre.titulo} texto={cierre.explica} cita={cierre.ref} testid={`${testid}-cierre`} />
            <div className="sb-pie">
              <button type="button" className="sb-boton" disabled={ocupado} onClick={seguir.hacer} data-testid="concurso-seguir">
                {ocupado ? <Loader2 className="animate-spin" aria-label="Cargando" /> : seguir.texto}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/** El concurso de la semana en la mesa del estudio. `volver` lleva a la portada de «¿Quién es sabio?». */
export function ConcursoSemana({ estudio, volver }: { estudio: Estudio | null; volver: () => void }) {
  const [e, setE] = useState<ConcursoEstado | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [elegida, setElegida] = useState<string | null>(null);
  const [res, setRes] = useState<ConcursoRespuesta | null>(null);
  const [quedan, setQuedan] = useState(CONCURSO_SEGUNDOS);
  const [practica, setPractica] = useState(false);
  const [recien, setRecien] = useState(false);
  const tic = useRef(-1);
  useEffect(() => {
    void pedir<ConcursoEstado>("").then((r) => (r.ok && r.data ? setE(r.data) : setError(r.data?.message || "No se pudo abrir el concurso. Revisa tu conexión.")));
  }, []);
  const mandar = useCallback(async (opcion: string) => {
    setOcupado(true);
    setError(null);
    setElegida(opcion);
    sonido.fijar();
    const r = await pedir<ConcursoRespuesta>("/responder", { opcion });
    setOcupado(false);
    if (!r.ok || !r.data) {
      setElegida(null);
      setError(r.data?.message || "No se pudo enviar.");
      return;
    }
    setRes(r.data);
    if (r.data.correcta) sonido.bien();
    else sonido.mal();
  }, []);
  // el reloj de la pregunta: empieza en lo que dice el servidor (si se volvió a abrir, sigue donde iba) y él es quien manda
  const p = e?.pregunta;
  useEffect(() => {
    if (!p || elegida !== null) return;
    const inicio = Date.now();
    tic.current = -1;
    setQuedan(p.segundos);
    const t = setInterval(() => {
      const s = Math.max(0, p.segundos - Math.floor((Date.now() - inicio) / 1000));
      setQuedan(s);
      if (s <= 5 && s > 0 && s !== tic.current) {
        tic.current = s;
        sonido.tic(true);
      }
      if (s <= 0) {
        clearInterval(t);
        void mandar("");
      }
    }, 250);
    return () => clearInterval(t);
  }, [p, elegida, mandar]);
  const pide = async (ruta: string, falla: string) => {
    setOcupado(true);
    setError(null);
    const r = await pedir<ConcursoEstado>(ruta, {});
    setOcupado(false);
    if (!r.ok || !r.data) return setError(r.data?.message || falla);
    setE(r.data);
    setRes(null);
    setElegida(null);
  };
  const siguiente = () => void pide("/siguiente", "No se pudo pedir la pregunta.");
  const seguir = () => {
    if (!res?.estado.mio?.terminado) return siguiente();
    setE(res.estado);
    setRes(null);
    setElegida(null);
    setRecien(true);
    sonido.ovacion();
  };

  // lo que se ve en el estudio
  const mio = e?.mio;
  const momento = practica ? null : res ? (res.correcta ? "bien" : "mal") : p ? "pregunta" : recien ? "final" : e ? "portada" : null;
  useEffect(() => {
    if (!estudio || !momento) return;
    if (momento === "final" && mio) {
      estudio.setFase(alCerrar(mio.aciertos, CONCURSO_PREGUNTAS));
      estudio.mostrarMensaje(`${mio.aciertos} de ${CONCURSO_PREGUNTAS}`, `en ${mio.segundos} segundos`);
    } else if (momento === "portada") {
      estudio.setFase("portada");
      estudio.mostrarMensaje(NOMBRE_SEMANA);
    } else if (momento !== "final") {
      estudio.setFase(momento);
      estudio.sinLetrero();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estudio, momento, p?.n]);

  if (practica) return <Practica estudio={estudio} volver={() => setPractica(false)} />;
  if (e && p)
    return (
      <EnLaMesa
        numero={p.n}
        total={CONCURSO_PREGUNTAS}
        detalle={error ? <b>{error}</b> : <>Aciertos: <b>{res?.estado.mio?.aciertos ?? mio?.aciertos ?? 0}</b></>}
        reloj={!res && <Reloj restan={quedan} total={CONCURSO_SEGUNDOS} />}
        texto={p.texto}
        opciones={p.opciones}
        elegida={elegida}
        cierre={res && { bien: res.correcta, titulo: res.correcta ? "¡Correcto!" : res.aTiempo && elegida ? `La respuesta era: ${res.respuesta}` : `Se acabó el tiempo. Era: ${res.respuesta}`, correcta: res.respuesta, explica: res.explica, ref: res.ref }}
        elegir={(o) => void mandar(o)}
        seguir={{ texto: res?.estado.mio?.terminado ? "Ver cómo quedaste" : "Siguiente pregunta", hacer: seguir }}
        ocupado={ocupado}
        testid="concurso-pregunta"
      />
    );
  return (
    <div className="sb-panel pagina" data-testid="concurso-semana">
      {!e && !error && <Esperando />}
      <div className="sb-mesa columnas">
        <div className="sb-columna">
          {e && (
            <>
              {mio?.terminado ? (
                <div className="sb-hoja sb-premio" data-testid="concurso-mio">
                  <strong className="font-serif">{mio.aciertos} de {CONCURSO_PREGUNTAS}</strong>
                  <p>Lo hiciste en {mio.segundos} segundos. Vuelve el lunes para el concurso nuevo.</p>
                </div>
              ) : (
                <>
                  <Saluda dice={`Las mismas ${CONCURSO_PREGUNTAS} preguntas para todos, con ${CONCURSO_SEGUNDOS} segundos cada una. Gana quien más acierta; si empatan, quien respondió más rápido.`} />
                  {mio?.esperando ? (
                    <button type="button" className="sb-boton grande" disabled={ocupado} onClick={siguiente} data-testid="concurso-continuar">Seguir con la pregunta {mio.respondidas + 1}</button>
                  ) : (
                    <button type="button" className="sb-boton grande" disabled={ocupado} onClick={() => void pide("/empezar", "No se pudo empezar.")} data-testid="concurso-empezar">
                      {ocupado ? <Loader2 className="animate-spin" aria-label="Cargando" /> : "Empezar el concurso"}
                    </button>
                  )}
                  <p className="sb-nota">Se hace <b>una vez por semana</b>, con cualquiera de tus personajes: así la tabla es justa para todos.</p>
                </>
              )}
              {error && <p className="sb-error">{error}</p>}
              <Dentro><div className="sb-datos tres" data-testid="concurso-premios">
                {CONCURSO_PREMIOS.map((gozo, i) => (
                  <div key={i} className="sb-dato"><small>{["Primer lugar", "Segundo", "Tercero"][i]}</small><p>+{gozo}</p></div>
                ))}
              </div>
              <p className="sb-nota">El gozo se reparte al cerrar la semana.</p></Dentro>
              <button type="button" className="sb-carta larga" onClick={() => setPractica(true)} data-testid="concurso-practicar">
                <img src={pinturaSabio("escucha-ancho")} alt="" width={1280} height={704} />
                <span><b className="font-serif">Practicar</b><small>Otras preguntas, con la respuesta al momento. No cuenta para la tabla.</small></span>
              </button>
            </>
          )}
          {!e && error && <p className="sb-error">{error}</p>}
        </div>
        <div className="sb-columna">
          {e?.campeones && (
            <div className="sb-gana" data-testid="concurso-campeones">
              <span><Ico e="🏆" /></span>
              <p><small>Campeones de la semana pasada</small>{e.campeones.nombres.join(" · ")}</p>
            </div>
          )}
          {e && (
            <>
              <h3 className="sb-rotulo">La tabla de la semana</h3>
              {e.tabla.length ? (
                <ol className="sb-filas" data-testid="concurso-tabla">
                  {e.tabla.map((f) => (
                    <li key={f.puesto} className="sb-fila" data-yo={f.isMe || undefined}>
                      <Puesto p={f.puesto} />
                      <CaraSabio nombre={f.nombre} tam={38} />
                      <div>
                        <p>{f.personajeId && !f.isMe ? <NombreConRegistro personajeId={f.personajeId} nombre={f.nombre} /> : <><span translate="no">{f.nombre}</span> (tú)</>}</p>
                        <small>en {f.segundos} segundos</small>
                      </div>
                      <strong>{f.aciertos}</strong>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="sb-caja sb-nota">Todavía nadie terminó esta semana. ¡Sé el primero!</p>
              )}
              <p className="sb-nota">{e.diasRestantes === 1 ? "Cierra hoy." : `Cierra en ${e.diasRestantes} días.`}</p>
            </>
          )}
          <VersoSabio v={VERSO_CONCURSO} />
          <button type="button" className="sb-boton suave" onClick={volver} data-testid="button-abrir-sabio"><Dentro>Ir a la casa de la sabiduría</Dentro><Afuera>Volver</Afuera></button>
        </div>
      </div>
    </div>
  );
}

type PreguntaPractica = { id: string; texto: string; opciones: string[]; correcta: string; explica: string; ref: string };

/** La práctica del concurso: otras preguntas del banco, con la respuesta al momento. No cuenta para la tabla. */
function Practica({ estudio, volver }: { estudio: Estudio | null; volver: () => void }) {
  const [ps, setPs] = useState<PreguntaPractica[] | null>(null);
  const [i, setI] = useState(0);
  const [elegida, setElegida] = useState<string | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const traer = useCallback(async () => {
    setPs(null);
    setError(null);
    const r = await pedir<{ preguntas?: PreguntaPractica[] }>("/practica");
    if (!r.ok || !r.data?.preguntas?.length) return setError(r.data?.message || "No se pudo traer la práctica. Revisa tu conexión.");
    setI(0);
    setElegida(null);
    setAciertos(0);
    setPs(r.data.preguntas);
  }, []);
  useEffect(() => void traer(), [traer]);
  const q = ps?.[i];
  const momento = q ? (elegida === null ? "pregunta" : elegida === q.correcta ? "bien" : "mal") : ps ? "final" : null;
  useEffect(() => {
    if (!estudio || !momento || !ps) return;
    if (momento === "final") {
      estudio.setFase(alCerrar(aciertos, ps.length));
      estudio.mostrarMensaje(`${aciertos} de ${ps.length}`, "en la práctica");
    } else {
      estudio.setFase(momento);
      estudio.sinLetrero();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estudio, momento, i]);
  if (q && ps)
    return (
      <EnLaMesa
        numero={i + 1}
        total={ps.length}
        detalle={<>Práctica · aciertos: <b>{aciertos}</b></>}
        texto={q.texto}
        opciones={q.opciones}
        elegida={elegida}
        cierre={elegida === null ? null : { bien: elegida === q.correcta, titulo: elegida === q.correcta ? "¡Correcto!" : `La respuesta era: ${q.correcta}`, correcta: q.correcta, explica: q.explica, ref: q.ref }}
        elegir={(o) => {
          setElegida(o);
          if (o === q.correcta) {
            setAciertos((a) => a + 1);
            sonido.bien();
          } else sonido.mal();
        }}
        seguir={{
          texto: i + 1 >= ps.length ? "Ver cómo te fue" : "Siguiente pregunta",
          hacer: () => {
            setElegida(null);
            setI((x) => x + 1);
          },
        }}
        ocupado={false}
        testid="concurso-practica-pregunta"
      />
    );
  return (
    <div className="sb-panel pagina" data-testid="concurso-practica-fin">
      <div className="sb-mesa">
        {error ? <p className="sb-error">{error}</p> : !ps ? <Esperando /> : (
          <div className="sb-hoja sb-premio">
            <strong className="font-serif">{aciertos} de {ps.length}</strong>
            <p>Practica todo lo que quieras: siempre salen otras preguntas.</p>
          </div>
        )}
        {(ps || error) && <button type="button" className="sb-boton" onClick={() => void traer()} data-testid="concurso-otra-practica">Otra práctica</button>}
        <button type="button" className="sb-boton suave" onClick={volver} data-testid="concurso-practica-volver">Volver al concurso de la semana</button>
      </div>
    </div>
  );
}

/** En la ciudad: el concurso de la semana con toda la pantalla del juego. */
export function ConcursoView() {
  const [estudio, setEstudio] = useState<Estudio | null>(null);
  const [suena, setSuena] = useState(sonido.activo());
  const [bajo, setBajo] = useState(false);
  return (
    <div className="sb pointer-events-auto" data-bajo={bajo || undefined} data-testid="ciudad-concurso">
      <div className="sb-cabeza">
        <div className="min-w-0"><LogoSabio /></div>
        <div className="flex shrink-0 gap-2">
          <button type="button" className="sb-ico" onClick={() => setSuena(sonido.alternar())} aria-label={suena ? "Silenciar el concurso" : "Activar el sonido"}>
            {suena ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          </button>
          <button type="button" className="sb-ico" onClick={() => gameStore.close()} aria-label="Salir del concurso" data-testid="concurso-cerrar"><X aria-hidden="true" /></button>
        </div>
      </div>
      <div className="sb-rueda" onScroll={(e) => setBajo(e.currentTarget.scrollTop > e.currentTarget.clientHeight * 0.2)}>
        <div className="sb-escena"><EstudioPintado onListo={setEstudio} /></div>
        <ConcursoSemana estudio={estudio} volver={() => gameStore.reemplazar({ kind: "sabio" })} />
      </div>
    </div>
  );
}
