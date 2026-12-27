/**
 * La portada de «¿Quién es sabio?»: subir al atril, el duelo y la noche de los sabios, lo mío, y sus cuatro pestañas (quién
 * juega ahora, las tablas por partida, los trajes que solo se ganan aquí y las reglas).
 */
import { useContext, useEffect, useState } from "react";
import { Check, Eye, Loader2, Lock, ScrollText, Shirt, Trophy } from "lucide-react";
import {
  COMODINES, CONSEJOS_FAJA, ENTRADAS_DIA, GOZO_CONSEJO, GOZO_SABIO_DIA, GRADAS, LLAMADA_S, ORDEN_COMODINES, PREMIO_SEMANA, TABLAS, TITULOS, TRAJES_SABIOS, VERSO_CASA, VERSO_CONCURSO,
  VERSO_CONSEJO, VERSO_PUBLICO, VERSO_TRAJES, DUELO_RONDAS, DUELOS_MANTO, comoTermino, segundosGrada, tiempoCorto,
  type EnVivo, type PartidaEnTabla, type SabioEstado, type TablaDe, type TablaVista,
} from "@shared/sabio";
import { CONCURSO_PREGUNTAS } from "@shared/concurso";
import { NOCHE_MAX, NOCHE_MIN, NOMBRE_NOCHE, type NocheEnVivo } from "@shared/sabio-noche";
import { Ico } from "./iconos";
import { NombreConRegistro } from "./RegistroUI";
import { Afuera, CaraSabio, Dentro, Esperando, Puesto, RELACION, SabioFuera, Usados, VersoSabio, miles, pedir, pinturaSabio, sinRobot } from "./sabio-comun";

const PESTANAS = [
  ["vivo", "En vivo", Eye],
  ["tablas", "Tablas", Trophy],
  ["trajes", "Trajes", Shirt],
  ["reglas", "Reglas", ScrollText],
] as const;

export function Portada({ estado, onEmpezar, ocupado, aviso, dice, onMirar, onLlamadas, onDuelos, onNoches, onSemana, onMirarNoche }: {
  estado: SabioEstado;
  onEmpezar: () => void;
  ocupado: boolean;
  aviso: string | null;
  dice: string;
  onMirar: (id: number) => void;
  onLlamadas: (si: boolean) => void;
  onDuelos: () => void;
  onNoches: () => void;
  onSemana: () => void;
  onMirarNoche: (id: number) => void;
}) {
  const [tab, setTab] = useState<(typeof PESTANAS)[number][0]>(estado.enVivo.length || estado.noches?.length ? "vivo" : "tablas");
  const [enVivo, setEnVivo] = useState<EnVivo[]>(estado.enVivo);
  const [noches, setNoches] = useState<NocheEnVivo[]>(estado.noches ?? []);
  const y = estado.yo;
  const fuera = useContext(SabioFuera);
  const quedan = Math.max(0, ENTRADAS_DIA - y.entradasHoy);
  // quién juega ahora: se refresca solo
  useEffect(() => {
    let parar = false;
    const t = setInterval(async () => {
      const r = await pedir<{ enVivo: EnVivo[]; noches?: NocheEnVivo[] }>("/en-vivo");
      if (!parar && r.ok && r.data?.enVivo) {
        setEnVivo(r.data.enVivo);
        setNoches(r.data.noches ?? []);
      }
    }, 10_000);
    return () => {
      parar = true;
      clearInterval(t);
    };
  }, []);
  const primero = enVivo[0];
  return (
    <div className="sb-panel pagina" data-testid="sabio-portada">
      <div className="sb-mesa columnas">
        <div className="sb-columna">
          {estado.premioSemana && (
            <div className="sb-gana" data-testid="sabio-premio-semana">
              <span><Ico e="🏆" /></span>
              <p>Quedaste en el puesto {estado.premioSemana.puesto} de la semana pasada<Dentro>: +{estado.premioSemana.gozo} de gozo</Dentro></p>
            </div>
          )}
          <p className="sb-saluda font-serif" data-testid="sabio-presentador">{dice}</p>
          <button type="button" className="sb-boton grande" disabled={ocupado || quedan <= 0} onClick={onEmpezar} data-testid="sabio-empezar">
            {ocupado ? <Loader2 className="animate-spin" /> : quedan > 0 ? "Subir al atril" : "Mañana hay más entradas"}
          </button>
          <p className="sb-nota" data-testid="sabio-entradas">
            Entradas de hoy: <b>{quedan} de {ENTRADAS_DIA}</b><Dentro> · gozo de hoy <b>{y.gozoHoy} de {GOZO_SABIO_DIA}</b></Dentro>
          </p>
          {aviso && <p className="sb-error">{aviso}</p>}
          {primero && (
            <button type="button" onClick={() => onMirar(primero.id)} className="sb-fila" data-testid="sabio-envivo-banner">
              <CaraSabio nombre={primero.nombre} camino={primero.camino} />
              <div>
                <p>{primero.nombre} va por la grada {primero.grada + 1}</p>
                <small><i className="sb-vivo" aria-hidden="true" /> En vivo{enVivo.length > 1 ? ` (y ${enVivo.length - 1} más)` : ""}</small>
              </div>
              <span className="sb-chip"><Eye aria-hidden="true" /> Mirar</span>
            </button>
          )}
          <Dentro>
          <div className="sb-dos">
            <button type="button" className="sb-carta" onClick={onDuelos} data-testid="sabio-duelos-abrir">
              <img src={pinturaSabio("duelo-alto")} alt="" width={640} height={704} />
              <span><b className="font-serif">Duelo de sabios</b><small>Con un amigo, con quien busque o contra la computadora</small></span>
            </button>
            <button type="button" className="sb-carta" onClick={onNoches} data-testid="sabio-noches-abrir">
              <img src={pinturaSabio("noche-alto")} alt="" width={640} height={704} />
              <span><b className="font-serif">{NOMBRE_NOCHE}</b><small>De {NOCHE_MIN} a {NOCHE_MAX}, con tus amigos de la iglesia</small></span>
            </button>
            <button type="button" className="sb-carta larga" onClick={onSemana} data-testid="sabio-semana-abrir">
              <img src={pinturaSabio("gradas-ancho")} alt="" width={1280} height={704} />
              <span><b className="font-serif">El concurso de la semana</b><small>Las mismas {CONCURSO_PREGUNTAS} preguntas para todos, una vez por semana</small></span>
            </button>
          </div>
          </Dentro>
          <div className="sb-datos" data-testid="sabio-yo">
            <div className="sb-dato"><small>Título</small><p>{y.titulo ? <><Ico e={y.titulo.icono} /> {y.titulo.nombre}</> : "—"}</p></div>
            <div className="sb-dato"><small>Mejor grada</small><p>{y.mejor} de {GRADAS}</p></div>
            <div className="sb-dato"><small>Victorias</small><p>{y.ganadas}</p></div>
            <div className="sb-dato"><small>Sabiduría</small><p>{miles(y.total)}</p></div>
          </div>
          {y.siguiente && <p className="sb-nota">Siguiente título: <b>{y.siguiente.nombre}</b> — {y.siguiente.requisito.toLowerCase()}.</p>}
          <div className="sb-caja" data-testid="sabio-consejos">
            <p>
              Consejos dados: <b>{y.consejos}</b> · acertados: <b>{y.consejosBuenos}</b>
              {fuera ? "" : y.consejosBuenos < CONSEJOS_FAJA ? ` (faltan ${CONSEJOS_FAJA - y.consejosBuenos} para la faja del buen consejero)` : " · ¡ya tienes la faja!"}
            </p>
            <label className="sb-interruptor">
              Recibir llamadas e invitaciones
              <input type="checkbox" role="switch" checked={y.llamadas} onChange={(e) => onLlamadas(e.target.checked)} data-testid="sabio-llamadas" />
            </label>
          </div>
        </div>
        <div className="sb-columna">
          <div className="sb-tabs">
            {PESTANAS.filter(([id]) => !fuera || id !== "trajes").map(([id, nombre, Icono]) => (
              <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} data-testid={`sabio-tab-${id}`}>
                <Icono aria-hidden="true" /> {nombre}
              </button>
            ))}
          </div>
          {tab === "vivo" && <EnVivoLista enVivo={enVivo} noches={noches} onMirar={onMirar} onMirarNoche={onMirarNoche} />}
          {tab === "tablas" && <TablasPorPartida miPuestoSemana={estado.miPuestoSemana} />}
          {tab === "trajes" && <Trajes premios={y.premios} />}
          {tab === "reglas" && <Reglas />}
          <VersoSabio v={tab === "tablas" ? VERSO_CONCURSO : VERSO_CASA} />
        </div>
      </div>
    </div>
  );
}

/**
 * Las tablas por partida (pedido de Luis): Hoy, La semana, Siempre y Mis partidas. Cada partida terminada con su puesto,
 * quién jugó, la grada en que quedó, los puntos, el tiempo, los comodines y cómo terminó. Mi fila resaltada, y mi puesto
 * aunque esté más abajo de los diez primeros.
 */
function TablasPorPartida({ miPuestoSemana }: { miPuestoSemana: number | null }) {
  const [de, setDe] = useState<TablaDe>("hoy");
  const [tablas, setTablas] = useState<Partial<Record<TablaDe, TablaVista>>>({});
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    setError(null);
    void pedir<TablaVista>(`/tablas?de=${de}`).then((r) => {
      if (!vivo) return;
      if (r.ok && r.data) setTablas((t) => ({ ...t, [de]: r.data! }));
      else setError(r.data?.message || "No se pudo traer la tabla. Revisa tu conexión.");
    });
    return () => {
      vivo = false;
    };
  }, [de]);
  const t = tablas[de];
  const info = TABLAS.find((x) => x.id === de)!;
  const fuera = useContext(SabioFuera);
  const vacia =
    de === "hoy" ? "Hoy nadie ha terminado una partida todavía. ¡Sube tú primero!" : de === "semana" ? "Esta semana nadie ha subido todavía." : de === "siempre" ? "Todavía no hay partidas en la tabla." : "Todavía no has jugado. ¡Sube al atril!";
  return (
    <div className="sb-columna" data-testid="sabio-tablas">
      <div className="sb-tabs claras">
        {TABLAS.map((x) => (
          <button key={x.id} type="button" aria-pressed={de === x.id} onClick={() => setDe(x.id)} data-testid={`sabio-tabla-${x.id}`}>{x.nombre}</button>
        ))}
      </div>
      {error ? (
        <p className="sb-error">{error}</p>
      ) : !t ? (
        <Esperando />
      ) : t.filas.length === 0 ? (
        <p className="sb-caja sb-nota" data-testid="sabio-tabla-vacia">{vacia}</p>
      ) : (
        <ol className="sb-filas" data-testid="sabio-tabla">
          {t.filas.map((f) => <FilaDePartida key={f.id} f={f} mias={de === "mias"} />)}
          {t.mia && (
            <>
              <li className="sb-nota" aria-hidden="true">⋯</li>
              <FilaDePartida f={t.mia} mias={false} />
            </>
          )}
        </ol>
      )}
      <p className="sb-nota" data-testid="sabio-tabla-nota">
        {info.nota}{" "}
        {t && de !== "mias" && t.total > 0 ? `${t.total} ${t.total === 1 ? "partida" : "partidas"}.` : ""}
        {t && de === "mias" && t.total > 0 ? `Jugaste ${t.total} ${t.total === 1 ? "partida" : "partidas"}.` : ""}
        {t?.miPuesto ? ` Tu mejor partida va en el puesto ${t.miPuesto}.` : ""}
        {de === "semana" && !fuera ? ` Las tres personas con la mejor partida de la semana reciben ${PREMIO_SEMANA.join(", ")} de gozo el lunes (cuenta la mejor de cada una).${miPuestoSemana ? ` Vas en el puesto ${miPuestoSemana}.` : ""}` : ""}
      </p>
    </div>
  );
}

/** Una partida de la tabla: puesto (con medalla), quién, la grada en que quedó, el tiempo, los comodines y los puntos. */
function FilaDePartida({ f, mias }: { f: PartidaEnTabla; mias: boolean }) {
  const fuera = useContext(SabioFuera);
  const cuando = mias ? new Date(f.at).toLocaleString("es", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" }) : null;
  return (
    <li className="sb-fila" data-yo={(f.esYo && !mias) || undefined} data-testid={`sabio-fila-${f.id}`}>
      <Puesto p={f.puesto ?? "–"} titulo={mias && f.puesto ? `Puesto ${f.puesto} de su semana` : undefined} />
      {!mias && <CaraSabio nombre={f.nombre} camino={f.camino} tam={38} />}
      <div>
        {/* cada nombre abre «Su registro» (RegistroUI.tsx) */}
        <p>{mias ? cuando : fuera ? <span translate="no">{f.nombre}</span> : <NombreConRegistro personajeId={f.pid} nombre={f.nombre} />}{f.esYo && !mias ? " (tú)" : ""}</p>
        <small>
          {comoTermino(f.estado, f.grada)} · {tiempoCorto(f.segundos)}
          {f.usados.length ? <Usados usados={f.usados} /> : " · sin comodines"}
          {mias && f.puesto ? ` · puesto ${f.puesto} de su semana` : ""}
        </small>
      </div>
      <strong>{miles(f.puntos)}</strong>
    </li>
  );
}

function Trajes({ premios }: { premios: string[] }) {
  return (
    <div className="sb-columna" data-testid="sabio-trajes">
      <div className="sb-trajes">
        {TRAJES_SABIOS.map((t) => {
          const tiene = premios.includes(t.id);
          return (
            <div key={t.id} className="sb-traje" data-mio={tiene || undefined}>
              <img src={pinturaSabio(`tj-${t.id}`)} alt="" width={480} height={384} loading="lazy" />
              <i>{tiene ? <Check aria-label="Es tuyo" /> : <Lock aria-label="Todavía no" />}</i>
              <div><b>{t.nombre}</b><small>{tiene ? "Es tuyo: póntelo en Tu casa, en Adornos y ropa." : `${t.requisito}.`}</small></div>
            </div>
          );
        })}
      </div>
      <p className="sb-nota">Estos mantos y fajas no se venden en el mercado: solo se ganan en la casa de la sabiduría.</p>
      <VersoSabio v={VERSO_TRAJES} />
    </div>
  );
}

function Reglas() {
  return (
    <div className="sb-columna" data-testid="sabio-reglas">
      <section className="sb-regla">
        <h3 className="font-serif">Las quince gradas</h3>
        <p>Una pregunta por grada, cada vez más difícil: fácil (1 a 3), media (4 a 6), difícil (7 a 9), muy difícil (10 a 12) y, en la cima, solo para expertos (13 a 15). Las gradas <b>5</b> y <b>10</b> son seguras: si fallas después, te quedas con ellas.</p>
        <p>Tienes {segundosGrada(1)} segundos en las gradas 1 a 5, {segundosGrada(6)} en la 6 a la 10 y {segundosGrada(11)} en las últimas. Puedes retirarte con lo ganado antes de responder.</p>
      </section>
      <section className="sb-regla">
        <h3 className="font-serif">Tu última palabra</h3>
        <p>Antes de corregir, el presentador te pregunta si es tu última palabra. Al confirmar, las luces bajan, cae el foco sobre tu atril y suena el redoble: el suspenso crece con la grada.</p>
        <p>A veces Etán te mira a los ojos y te hace dudar: cada 2 o 3 preguntas, siempre en las gradas seguras y desde la 11, y cuando ya usaste más de la mitad del reloj. Pasa igual si tu respuesta es buena o mala (ni él la sabe), y mientras habla el reloj se detiene: no pierdes ni un segundo.</p>
      </section>
      <section className="sb-regla">
        <h3 className="font-serif">Los comodines</h3>
        <ul>
          {ORDEN_COMODINES.map((c) => (
            <li key={c}>
              <img src={pinturaSabio(`co-${c}`)} alt="" width={46} height={46} />
              <p><b>{COMODINES[c].nombre}:</b> {COMODINES[c].texto} <em>«{COMODINES[c].verso.text}» {COMODINES[c].verso.ref}</em></p>
            </li>
          ))}
        </ul>
        <Afuera><p>Con «Un amigo» llamas de verdad a una de tus amistades que esté en línea: le llega tu pregunta y tiene {LLAMADA_S} segundos para darte su consejo. <em>«{VERSO_CONSEJO.text}» {VERSO_CONSEJO.ref}</em></p></Afuera>
        <Dentro><p>Con «Un amigo» llamas de verdad a un amigo o vecino que esté en línea: le llega tu pregunta y tiene {LLAMADA_S} segundos. Si acierta, gana {GOZO_CONSEJO} de gozo; con {CONSEJOS_FAJA} consejos acertados gana la faja azul del buen consejero. <em>«{VERSO_CONSEJO.text}» {VERSO_CONSEJO.ref}</em></p></Dentro>
      </section>
      <section className="sb-regla">
        <h3 className="font-serif">Con más gente</h3>
        <p><b>El público:</b> en «En vivo» miras las partidas que se juegan ahora y animas a quien juega: tus aplausos le llegan. <em>«{VERSO_PUBLICO.text}» {VERSO_PUBLICO.ref}</em></p>
        <p><b>El duelo de sabios:</b> reta a un amigo o vecino en línea, busca a alguien o practica contra la computadora (fácil, normal o difícil). Los dos responden a la vez las mismas {DUELO_RONDAS} preguntas; acertar rápido vale más.<Dentro> Con {DUELOS_MANTO} duelos ganados, el manto azul de los vencedores.</Dentro></p>
        <p><b>{NOMBRE_NOCHE}:</b> abre una sala con su código de seis letras e invita a tus vecinos y amigos (de {NOCHE_MIN} a {NOCHE_MAX}). Todos responden a la vez las mismas 12 preguntas, con la tabla en vivo después de cada una y el podio al final.</p>
      </section>
      <section className="sb-regla">
        <h3 className="font-serif">Lo que ganas</h3>
        <p>{ENTRADAS_DIA} entradas por día (las siete columnas). Las preguntas no se te repiten hasta que veas todas las de esa grada.</p>
        <Dentro><p>Ganas puntos de sabiduría, gozo (hasta {GOZO_SABIO_DIA} por día), títulos ({TITULOS.map((t) => t.nombre).join(", ")}) y los trajes de los sabios.</p></Dentro>
        <Afuera><p>Ganas puntos de sabiduría y títulos ({TITULOS.map((t) => t.nombre).join(", ")}). Cada partida suma también para tu rango, tus misiones y tus medallas.</p></Afuera>
      </section>
    </div>
  );
}

// ================================================================ el público
function EnVivoLista({ enVivo, noches, onMirar, onMirarNoche }: { enVivo: EnVivo[]; noches: NocheEnVivo[]; onMirar: (id: number) => void; onMirarNoche: (id: number) => void }) {
  return (
    <div className="sb-columna" data-testid="sabio-envivo">
      {noches.length > 0 && (
        <ul className="sb-filas" data-testid="sabio-envivo-noches">
          {noches.map((n) => (
            <li key={n.id} className="sb-fila">
              <CaraSabio nombre={n.anfitrion} />
              <div>
                <p>La noche de {n.anfitrion}</p>
                <small>{n.jugadores} personas · pregunta {Math.max(1, n.ronda)} de {n.total}{n.primero ? ` · primer puesto: ${sinRobot(n.primero)}` : ""}</small>
              </div>
              {n.mirando > 0 && <span className="sb-ojo"><Eye aria-label="Miran en vivo" /> {n.mirando}</span>}
              <button type="button" className="sb-boton chico" onClick={() => onMirarNoche(n.id)} data-testid={`sabio-mirar-noche-${n.id}`}>Mirar</button>
            </li>
          ))}
        </ul>
      )}
      {enVivo.length === 0 ? (
        noches.length ? null : <p className="sb-caja sb-nota">Ahora no hay nadie en el atril. Cuando alguien juegue, aquí lo puedes mirar en vivo y animarlo.</p>
      ) : (
        <ul className="sb-filas">
          {enVivo.map((v) => (
            <li key={v.id} className="sb-fila">
              <CaraSabio nombre={v.nombre} camino={v.camino} />
              <div>
                <p translate="no">{v.nombre}</p>
                <small>grada {v.grada + 1} · {miles(v.puntos)} puntos{v.relacion ? ` · ${RELACION[v.relacion]}` : ""}</small>
              </div>
              {v.mirando > 0 && <span className="sb-ojo"><Eye aria-label="Miran en vivo" /> {v.mirando}</span>}
              <button type="button" className="sb-boton chico" onClick={() => onMirar(v.id)} data-testid={`sabio-mirar-${v.id}`}>Mirar</button>
            </li>
          ))}
        </ul>
      )}
      <VersoSabio v={VERSO_PUBLICO} />
    </div>
  );
}
