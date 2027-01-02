// Los mensajes de los oyentes (Cabina → Mensajes, pedido de Luis del 31-dic). Cada oyente ve solo su conversación; aquí llegan todas,
// al momento. Se leen en grande para decirlos al aire, con lo que el oyente permitió a la vista, y se contestan ahí mismo.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Ban, Bookmark, Check, ChevronLeft, ChevronRight, ChevronsUp, CircleHelp, Copy, MessageCircle, MessagesSquare, MicOff, MoreHorizontal, NotebookPen, Radio, SendHorizontal, SlidersHorizontal, Trash2, Undo2, UserRound, UserRoundX } from "lucide-react";
import {
  AYUDA_URGENTE, LIMITES_MENSAJE, NOMBRE_DE_TIPO, PARA_CONTESTAR, paraElGuion, quienEs, type AjustesDeEscribenos, type BandejaDeCabina, type ConversacionDeCabina, type Lectura, type MensajeDeCabina,
} from "@shared/cabina-mensajes";
import { useCorreo } from "@/components/cabina/correo";
import { conLoQueLlega, enElFiltro, filtrosCon, hace, hiloDe, sinLeer, type Filtro, type Llegada } from "@/components/cabina/bandeja";
import { mensajeDe, pedir } from "@/components/cabina/guion-guardado";
import { Cabina, Regreso, Ventana, useAviso } from "@/components/cabina/piezas";
import { mandarAlGuion, useEnVivo, usePuente } from "@/components/cabina/puente";

const RUTA = "/api/radio/cabina/mensajes";
const LLAVE = [RUTA];
const NOMBRE_DE_FILTRO: Record<Filtro, string> = { pendientes: "Por atender", oracion: "Oración", testimonio: "Testimonios", pregunta: "Preguntas", versiculo: "Versículos", opinion: "Responden", saludo: "Saludos", apartados: "Apartados", atendidos: "Ya atendidos" };
const PERMISO: Record<Lectura, [string, typeof Check]> = { nombre: ["Puedes decir su nombre", UserRound], anonimo: ["Léelo sin decir quién es", UserRoundX], no: ["No leer al aire", MicOff] };
const PREGUNTAS = ["¿Desde dónde nos escuchas?", "¿Por qué quieres que oremos hoy?", "¿Qué versículo te sostiene?"];

export default function CabinaMensajes() {
  // Este marco está siempre abierto en la Cabina, aunque no se vea: por él guarda ella el diario del programa.
  // (Fuera de la puerta: si no hay sesión, se le contesta eso.)
  useCorreo();
  return <Cabina nombre="Mensajes de los oyentes">{() => <LosMensajes />}</Cabina>;
}

function LosMensajes() {
  const qc = useQueryClient();
  const puente = usePuente("mensajes");
  const [aviso, avisar] = useAviso();
  const [filtro, setFiltro] = useState<Filtro>("pendientes");
  const [abierto, setAbierto] = useState<number | null>(null);
  const [masDe, setMasDe] = useState<number | null>(null);
  const [ajustando, setAjustando] = useState(false);

  const llega = useCallback((x: Llegada) => {
    // (si todavía no hay bandeja, se pide otra vez: la que viene en camino puede no traerlo)
    if (qc.getQueryData(LLAVE)) qc.setQueryData<BandejaDeCabina>(LLAVE, (b) => b && conLoQueLlega(b, x));
    else void qc.invalidateQueries({ queryKey: LLAVE });
  }, [qc]);
  const conectado = useEnVivo({
    mensaje: (d) => llega({ tipo: "mensaje", ...d }),
    cambio: (d) => llega({ tipo: "cambio", ...d }),
    borrado: (d) => llega({ tipo: "borrado", ...d }),
    borrada: (d) => llega({ tipo: "borrada", ...d }),
    conversacion: (d) => llega({ tipo: "conversacion", conversacion: d }),
    ajustes: (d) => llega({ tipo: "ajustes", ajustes: d }),
  }, () => void qc.invalidateQueries({ queryKey: LLAVE }));
  const q = useQuery<BandejaDeCabina>({ queryKey: LLAVE, staleTime: 60_000, refetchInterval: conectado ? false : 15_000 });
  const b = q.data;

  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 20_000);
    return () => clearInterval(t);
  }, []);

  const nuevos = b ? sinLeer(b).length : 0;
  const { mandar } = puente;
  useEffect(() => mandar("sin-leer", { cuantos: nuevos }), [nuevos, mandar, puente.conectada]);

  const hacer = useCallback(async (ruta: string, metodo: string, cuerpo?: unknown): Promise<any> => {
    try {
      const { estado, datos } = await pedir(ruta, metodo, cuerpo);
      if (estado < 300) return datos ?? true;
      avisar(mensajeDe(datos));
    } catch (err) {
      avisar(err instanceof TypeError ? "No hay señal. Prueba otra vez." : (err as Error).message);
    }
    return null;
  }, [avisar]);
  const cambiar = useCallback(async (m: MensajeDeCabina, con: { atendido?: boolean; apartado?: boolean }) => {
    const queda = await hacer(`${RUTA}/${m.id}`, "PATCH", con);
    if (queda) llega({ tipo: "cambio", mensajes: [queda] });
    return !!queda;
  }, [hacer, llega]);
  const atender = useCallback(async (m: MensajeDeCabina) => {
    const si = m.atendido === null;
    if ((await cambiar(m, { atendido: si })) && si) avisar({ texto: m.lectura === "no" ? "Atendido." : "Leído. Quedó en «Ya atendidos».", boton: "Deshacer", alTocar: () => void cambiar(m, { atendido: false }) });
  }, [avisar, cambiar]);
  const alGuion = async (m: MensajeDeCabina) => {
    setMasDe(null);
    await mandarAlGuion(paraElGuion(m, suya(m)));
    avisar(puente.conectada ? { texto: "Quedó en tu guion.", boton: "Verlo", alTocar: () => mandar("ir", { parte: "guion" }) } : "Quedó en tu guion.");
  };

  const conversaciones = useMemo(() => new Map(b?.conversaciones.map((c) => [c.id, c])), [b?.conversaciones]);
  const suya = (m: MensajeDeCabina) => conversaciones.get(m.conversacion);
  const lista = useMemo(() => (b ? enElFiltro(b, filtro) : []), [b, filtro]);
  const filtros = useMemo(() => (b ? filtrosCon(b) : []), [b]);
  const elMensaje = b?.mensajes.find((m) => m.id === abierto);
  const elDeMas = b?.mensajes.find((m) => m.id === masDe);
  useEffect(() => {
    if (b && !filtros.some(([f]) => f === filtro)) setFiltro("pendientes");
  }, [b, filtros, filtro]);

  // En la lectura grande, «siguiente» sigue por donde iba aunque el de ahora ya se haya atendido
  const orden = useRef<number[]>([]);
  const leer = (id: number) => {
    orden.current = lista.map((m) => m.id);
    setAbierto(id);
  };
  const vecino = (hacia: 1 | -1) => {
    const vivos = new Set(b?.mensajes.map((m) => m.id)), i = orden.current.indexOf(abierto ?? 0);
    for (let k = i + hacia; k >= 0 && k < orden.current.length; k += hacia) if (vivos.has(orden.current[k])) return orden.current[k];
    return null;
  };

  const a = b?.ajustes;
  const porAtender = filtros.find(([f]) => f === "pendientes")?.[1] ?? 0;
  return (
    <>
      <header className="cab-alto" data-abierto={elMensaje ? "" : undefined}>
        <Regreso />
        <button type="button" className="cab-titulo" style={{ paddingLeft: 8 }} onClick={() => setAjustando(true)}>
          <b>Mensajes</b>
          <small data-tono={!conectado || a?.abierto === false ? "ojo" : undefined} data-testid="mensajes-estado">
            {!conectado ? "Sin conexión. Volviendo a entrar…" : !a ? "Abriendo…" : !a.abierto ? "Cerrado: nadie puede escribirte" : porAtender ? `${porAtender} por atender` : "Listo para recibir"}
          </small>
        </button>
        <button type="button" className="cab-boton" style={{ padding: "0 14px" }} onClick={() => setAjustando(true)} data-testid="mensajes-ajustes"><SlidersHorizontal aria-hidden="true" />Ajustes</button>
      </header>
      {a?.pregunta && (
        <button type="button" className="cab-pregunta" onClick={() => setAjustando(true)} data-testid="mensajes-pregunta"><CircleHelp aria-hidden="true" /><span>{a.pregunta}</span></button>
      )}
      {filtros.length > 1 && (
        <div className="cab-chapas" role="group" aria-label="Qué mensajes ver">
          {filtros.map(([f, n]) => <button key={f} type="button" className="cab-chapa" aria-pressed={f === filtro} onClick={() => setFiltro(f)} data-testid={`filtro-${f}`}>{NOMBRE_DE_FILTRO[f]}{f !== "atendidos" && n > 0 && <b>{n}</b>}</button>)}
        </div>
      )}

      <div className="cab-medio" data-leyendo={elMensaje ? "" : undefined}>
        {!b ? (
          <div className="cab-puerta">{q.isError ? <><p>No se pudieron traer los mensajes.</p><button type="button" className="cab-boton" data-principal onClick={() => void q.refetch()}>Intentar otra vez</button></> : <div className="cab-gira" role="status" aria-label="Abriendo" />}</div>
        ) : lista.length === 0 ? (
          <div className="cab-puerta" data-testid="mensajes-vacio">
            <MessagesSquare aria-hidden="true" style={{ width: 44, height: 44, color: "var(--oro)" }} />
            <h2>{b.mensajes.some((m) => !m.delEquipo) ? "Estás al día" : "Aquí llegan los mensajes"}</h2>
            <p>{!a!.abierto ? "Ahora nadie puede escribirte. Ábrelo en «Ajustes»." : "Los oyentes tocan «Escríbenos» en la página de la radio y lo que mandan cae aquí al momento. Solo lo ves tú."}</p>
          </div>
        ) : (
          <Lista key={filtro} mensajes={lista} suya={suya} ahora={ahora} elegido={abierto} visible={puente.visible} alLeer={leer} alAtender={atender} alApartar={(m) => void cambiar(m, { apartado: !m.apartado })} alMas={setMasDe} />
        )}
        {elMensaje && b && (
          <Lectura
            key={elMensaje.conversacion}
            m={elMensaje}
            c={suya(elMensaje)}
            hilo={hiloDe(b, elMensaje.conversacion)}
            ahora={ahora}
            antes={vecino(-1)}
            despues={vecino(1)}
            alIr={setAbierto}
            alCerrar={() => setAbierto(null)}
            alAtender={() => void atender(elMensaje)}
            alApartar={() => void cambiar(elMensaje, { apartado: !elMensaje.apartado })}
            alMas={() => setMasDe(elMensaje.id)}
            alContestar={async (texto) => {
              const r = await hacer(`/api/radio/cabina/conversaciones/${elMensaje.conversacion}/contestar`, "POST", { texto });
              if (!r) return false;
              llega({ tipo: "mensaje", mensaje: r, conversacion: suya(elMensaje)! });
              return true;
            }}
          />
        )}
      </div>

      {elDeMas && (
        <Mas
          m={elDeMas}
          c={suya(elDeMas)}
          alCerrar={() => setMasDe(null)}
          alGuion={() => void alGuion(elDeMas)}
          alCopiar={() => {
            setMasDe(null);
            void navigator.clipboard?.writeText(elDeMas.texto).then(() => avisar("Copiado."), () => avisar("No se pudo copiar."));
          }}
          alBloquear={async (si) => {
            const c = await hacer(`/api/radio/cabina/conversaciones/${elDeMas.conversacion}`, "PATCH", { bloqueada: si });
            setMasDe(null);
            if (!c) return;
            llega({ tipo: "conversacion", conversacion: c });
            if (si) setAbierto(null);
            avisar(si ? { texto: "Ya no puede escribirte.", boton: "Deshacer", alTocar: () => void hacer(`/api/radio/cabina/conversaciones/${c.id}`, "PATCH", { bloqueada: false }).then((x) => x && llega({ tipo: "conversacion", conversacion: x })) } : "Ya puede escribirte otra vez.");
          }}
          alBorrar={async () => {
            if (!(await hacer(`${RUTA}/${elDeMas.id}`, "DELETE"))) return;
            setMasDe(null);
            setAbierto((x) => (x === elDeMas.id ? null : x));
            llega({ tipo: "borrado", mensaje: elDeMas.id });
            avisar("Mensaje borrado.");
          }}
        />
      )}
      {ajustando && a && (
        <Ajustes
          a={a}
          alCerrar={() => setAjustando(false)}
          alGuardar={async (con) => {
            const queda = await hacer(`${RUTA}/ajustes`, "PUT", con);
            if (queda) llega({ tipo: "ajustes", ajustes: queda });
            return !!queda;
          }}
        />
      )}
      {aviso}
    </>
  );
}

// ---------------------------------------------------------------- la lista

type DeLista = {
  mensajes: MensajeDeCabina[];
  suya: (m: MensajeDeCabina) => ConversacionDeCabina | undefined;
  ahora: number;
  elegido: number | null;
  visible: boolean;
  alLeer: (id: number) => void;
  alAtender: (m: MensajeDeCabina) => void;
  alApartar: (m: MensajeDeCabina) => void;
  alMas: (id: number) => void;
};
/** Lo más nuevo arriba. Si Luis está tocando o bajó en la lista, lo que llega espera en «3 nuevos» para no moverle nada bajo el dedo. */
function Lista({ mensajes, suya, ahora, elegido, visible, alLeer, alAtender, alApartar, alMas }: DeLista) {
  const caja = useRef<HTMLDivElement>(null);
  const tocado = useRef(0);
  const [hasta, setHasta] = useState(() => mensajes[0]?.id ?? 0);
  const llegaron = mensajes.filter((m) => m.id > hasta);
  const masNuevo = mensajes[0]?.id ?? 0;
  const ponerlos = useCallback(() => {
    setHasta((h) => Math.max(h, masNuevo));
    caja.current?.scrollTo({ top: 0 });
  }, [masNuevo]);
  useEffect(() => {
    if (!llegaron.length) return;
    const ver = () => {
      if (!caja.current || (caja.current.scrollTop < 30 && Date.now() - tocado.current > 4000) || !visible || document.hidden) setHasta(masNuevo);
    };
    ver();
    const t = setInterval(ver, 1000);
    return () => clearInterval(t);
  }, [llegaron.length, masNuevo, visible]);

  // «Visto» es haber estado un segundo a la vista: el oyente se entera de que lo leyeron
  const esperan = useRef(new Map<number, ReturnType<typeof setTimeout>>()), vistos = useRef(new Set<number>()), turno = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [recien] = useState(() => new Set<number>());
  const ojo = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    const suyos = esperan.current;
    ojo.current = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        const id = Number((e.target as HTMLElement).dataset.id);
        clearTimeout(suyos.get(id));
        suyos.delete(id);
        if (!e.isIntersecting || vistos.current.has(id)) continue;
        suyos.set(id, setTimeout(() => {
          if (document.hidden) return;
          vistos.current.add(id);
          clearTimeout(turno.current);
          turno.current = setTimeout(() => {
            const ids = [...vistos.current];
            void pedir(`${RUTA}/vistos`, "POST", { ids }).catch(() => ids.forEach((x) => vistos.current.delete(x)));
          }, 400);
        }, 1000));
      }
    }, { root: caja.current, threshold: 0.6 });
    return () => {
      ojo.current?.disconnect();
      suyos.forEach((t) => clearTimeout(t));
    };
  }, []);
  const mirar = useCallback((el: HTMLLIElement | null) => {
    if (!el || !ojo.current) return;
    ojo.current.observe(el);
    return () => ojo.current?.unobserve(el);
  }, []);

  const tocar = () => (tocado.current = Date.now());
  return (
    <div className="cab-bandeja" ref={caja} onPointerDown={tocar} onPointerMove={tocar} onScroll={tocar} onKeyDown={tocar} data-testid="mensajes-lista">
      {llegaron.length > 0 && <button type="button" className="cab-nuevos" onClick={ponerlos} data-testid="mensajes-nuevos"><ChevronsUp aria-hidden="true" />{llegaron.length === 1 ? "1 mensaje nuevo" : `${llegaron.length} mensajes nuevos`}</button>}
      <ul>
        {mensajes.filter((m) => m.id <= hasta).map((m) => {
          if (m.visto === null) recien.add(m.id);
          const c = suya(m), [permiso, Icono] = PERMISO[m.lectura];
          return (
            <li key={m.id} ref={m.visto === null ? mirar : undefined} data-id={m.id} className="cab-carta" data-nueva={recien.has(m.id) && m.atendido === null ? "" : undefined} data-hecha={m.atendido !== null ? "" : undefined} data-elegida={m.id === elegido ? "" : undefined} data-testid="mensaje">
              <button type="button" onClick={() => alLeer(m.id)} data-testid="mensaje-abrir">
                <span className="cab-quien">
                  {m.tipo !== "respuesta" && <span className="cab-clase" data-t={m.tipo}>{NOMBRE_DE_TIPO[m.tipo]}</span>}
                  <b>{quienEs(c)}</b>
                  {c?.lugar && <span>{c.lugar}</span>}
                  <span>{hace(m.cuando, ahora)}</span>
                </span>
                <span className="cab-dicho" data-corto="">{m.texto}</span>
                <span className="cab-permiso" data-l={m.lectura}><Icono aria-hidden="true" />{permiso}</span>
              </button>
              {m.delicado && <p className="cab-delicado">Puede ser una emergencia. Léelo tú primero y contéstale.</p>}
              <div className="cab-hacer">
                <button type="button" onClick={() => alLeer(m.id)}><MessageCircle aria-hidden="true" />Contestar</button>
                <button type="button" onClick={() => alAtender(m)} data-testid="mensaje-atender">{m.atendido !== null ? <><Undo2 aria-hidden="true" />Devolver</> : <><Check aria-hidden="true" />{m.lectura === "no" ? "Atendido" : "Leído"}</>}</button>
                <button type="button" data-angosto="" aria-pressed={m.apartado} aria-label="Apartar" onClick={() => alApartar(m)} data-testid="mensaje-apartar"><Bookmark aria-hidden="true" /></button>
                <button type="button" data-angosto="" aria-label="Más" onClick={() => alMas(m.id)} data-testid="mensaje-mas"><MoreHorizontal aria-hidden="true" /></button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------- uno, en grande, para leerlo al aire

type DeLectura = {
  m: MensajeDeCabina;
  c: ConversacionDeCabina | undefined;
  hilo: MensajeDeCabina[];
  ahora: number;
  antes: number | null;
  despues: number | null;
  alIr: (id: number) => void;
  alCerrar: () => void;
  alAtender: () => void;
  alApartar: () => void;
  alMas: () => void;
  alContestar: (texto: string) => Promise<boolean>;
};
function Lectura({ m, c, hilo, ahora, antes, despues, alIr, alCerrar, alAtender, alApartar, alMas, alContestar }: DeLectura) {
  const [texto, setTexto] = useState("");
  const [mandando, setMandando] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const [permiso, Icono] = PERMISO[m.lectura];
  const otros = hilo.filter((x) => x.id !== m.id);
  useEffect(() => {
    caja.current?.scrollTo({ top: 0 });
  }, [m.id]);
  const mandar = async (t: string) => {
    if (!t.trim() || mandando) return;
    setMandando(true);
    const llego = await alContestar(t.trim());
    setMandando(false);
    if (!llego) return;
    if (t === texto) setTexto("");
    requestAnimationFrame(() => caja.current?.scrollTo({ top: caja.current.scrollHeight, behavior: "smooth" }));
  };
  return (
    <section
      className="cab-leer"
      aria-label={`Mensaje de ${quienEs(c)}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") alCerrar();
        if (e.target instanceof HTMLTextAreaElement) return;
        if (e.key === "ArrowRight" && despues) alIr(despues);
        if (e.key === "ArrowLeft" && antes) alIr(antes);
      }}
      data-testid="mensaje-grande"
    >
      <div className="cab-leer-alto">
        <button type="button" className="cab-redondo" onClick={alCerrar} aria-label="Volver a la lista" data-testid="mensaje-volver"><ArrowLeft aria-hidden="true" /></button>
        <p className="cab-permiso" data-l={m.lectura}><Icono aria-hidden="true" />{permiso}</p>
        <button type="button" className="cab-redondo" disabled={!antes} onClick={() => antes && alIr(antes)} aria-label="Anterior"><ChevronLeft aria-hidden="true" /></button>
        <button type="button" className="cab-redondo" disabled={!despues} onClick={() => despues && alIr(despues)} aria-label="Siguiente" data-testid="mensaje-siguiente"><ChevronRight aria-hidden="true" /></button>
      </div>
      <div className="cab-leer-medio" ref={caja}>
        <p className="cab-quien">
          {m.tipo !== "respuesta" && <span className="cab-clase" data-t={m.tipo}>{NOMBRE_DE_TIPO[m.tipo]}</span>}
          <b>{quienEs(c)}</b>
          {c?.lugar && <span>{c.lugar}</span>}
          <span>{hace(m.cuando, ahora)}</span>
        </p>
        <p className="cab-grande" data-testid="mensaje-texto">{m.texto}</p>
        {m.delicado && <p className="cab-delicado">Puede ser una emergencia. No lo leas al aire sin pensarlo y contéstale pronto.</p>}
        <div className="cab-hacer">
          <button type="button" aria-pressed={m.atendido !== null} onClick={alAtender} data-testid="grande-atender"><Check aria-hidden="true" />{m.lectura === "no" ? "Atendido" : "Leído"}</button>
          <button type="button" aria-pressed={m.apartado} onClick={alApartar}><Bookmark aria-hidden="true" />{m.apartado ? "Apartado" : "Apartar"}</button>
          <button type="button" data-angosto="" aria-label="Más" onClick={alMas}><MoreHorizontal aria-hidden="true" /></button>
        </div>
        {otros.length > 0 && (
          <>
            <p className="cab-rotulo">Su conversación</p>
            <ol className="cab-hilo">{hilo.map((x) => <li key={x.id} data-mio={x.delEquipo ? "" : undefined}>{x.texto}<small>{x.delEquipo ? "Tú · " : ""}{hace(x.cuando, ahora)}</small></li>)}</ol>
          </>
        )}
      </div>
      <div className="cab-rapidas" role="group" aria-label="Respuestas rápidas">
        {(m.delicado ? [AYUDA_URGENTE, ...PARA_CONTESTAR] : PARA_CONTESTAR).map((t) => <button key={t} type="button" disabled={mandando} onClick={() => (t === AYUDA_URGENTE ? setTexto(t) : void mandar(t))} data-testid="respuesta-rapida">{t === AYUDA_URGENTE ? "Números de ayuda" : t}</button>)}
      </div>
      <form
        className="cab-responder"
        onSubmit={(e) => {
          e.preventDefault();
          void mandar(texto);
        }}
      >
        <textarea
          className="cab-campo"
          rows={1}
          value={texto}
          maxLength={LIMITES_MENSAJE.respuesta}
          placeholder="Contéstale aquí"
          aria-label="Tu respuesta"
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) {
              e.preventDefault();
              void mandar(texto);
            }
          }}
          data-testid="responder"
        />
        <button type="submit" className="cab-redondo" data-principal="" disabled={!texto.trim() || mandando} aria-label="Enviar" data-testid="responder-enviar"><SendHorizontal aria-hidden="true" /></button>
      </form>
    </section>
  );
}

// ---------------------------------------------------------------- las ventanas

function Mas({ m, c, alCerrar, alGuion, alCopiar, alBloquear, alBorrar }: { m: MensajeDeCabina; c: ConversacionDeCabina | undefined; alCerrar: () => void; alGuion: () => void; alCopiar: () => void; alBloquear: (si: boolean) => void; alBorrar: () => void }) {
  const [seguro, setSeguro] = useState(false);
  return (
    <Ventana titulo={quienEs(c)} alCerrar={alCerrar} testId="ventana-mas">
      <ul className="cab-lista">
        <li><button type="button" className="cab-tarjeta" onClick={alGuion} data-testid="mas-guion"><NotebookPen aria-hidden="true" /><span><b>Ponerlo en mi guion</b><small>Para leerlo cuando le toque</small></span></button></li>
        <li><button type="button" className="cab-tarjeta" onClick={alCopiar}><Copy aria-hidden="true" /><span><b>Copiar el mensaje</b></span></button></li>
        <li><button type="button" className="cab-tarjeta" onClick={() => alBloquear(!c?.bloqueada)} data-testid="mas-bloquear"><Ban aria-hidden="true" /><span><b>{c?.bloqueada ? "Dejar que escriba otra vez" : "Bloquear a esta persona"}</b><small>{c?.bloqueada ? "Ahora no puede mandarte mensajes" : "No podrá mandarte más mensajes"}</small></span></button></li>
        <li><button type="button" className="cab-tarjeta" onClick={() => (seguro ? alBorrar() : setSeguro(true))} data-testid="mas-borrar"><Trash2 aria-hidden="true" style={{ color: "var(--mal)" }} /><span><b>{seguro ? "Toca otra vez para borrarlo" : "Borrar este mensaje"}</b><small>{seguro ? "No se puede recuperar" : `Se borra solo a los 30 días`}</small></span></button></li>
      </ul>
      {m.lectura === "no" && <p className="cab-texto-suave" style={{ marginTop: 12 }}>Pidió que no se lea al aire.</p>}
    </Ventana>
  );
}

function Ajustes({ a, alCerrar, alGuardar }: { a: AjustesDeEscribenos; alCerrar: () => void; alGuardar: (con: Partial<AjustesDeEscribenos>) => Promise<boolean> }) {
  const [pregunta, setPregunta] = useState(a.pregunta);
  const cambio = pregunta.trim() !== a.pregunta;
  return (
    <Ventana titulo="Ajustes de los mensajes" alCerrar={alCerrar} testId="ventana-ajustes">
      <button type="button" className="cab-interruptor" role="switch" aria-checked={a.abierto} onClick={() => void alGuardar({ abierto: !a.abierto })} data-testid="ajuste-abierto">
        <Radio aria-hidden="true" style={{ color: "var(--oro)" }} />
        <span>Recibir mensajes<small>{a.abierto ? "Los oyentes ven «Escríbenos» en la radio" : "El botón dice que ahora no estás recibiendo"}</small></span>
        <i aria-hidden="true" />
      </button>
      <p className="cab-rotulo">Pregunta del programa</p>
      <p className="cab-texto-suave" style={{ marginBottom: 8 }}>Sale arriba en «Escríbenos» para que la gente te responda.</p>
      <input className="cab-campo" value={pregunta} maxLength={LIMITES_MENSAJE.pregunta} placeholder="Escribe una pregunta" aria-label="Pregunta del programa" onChange={(e) => setPregunta(e.target.value)} data-testid="ajuste-pregunta" />
      <div className="cab-rapidas">{PREGUNTAS.map((p) => <button key={p} type="button" onClick={() => setPregunta(p)}>{p}</button>)}</div>
      <div className="cab-botones">
        {a.pregunta && <button type="button" className="cab-boton" onClick={() => void alGuardar({ pregunta: "" }).then((ok) => ok && setPregunta(""))}>Quitarla</button>}
        <button type="button" className="cab-boton" data-principal disabled={!cambio || !pregunta.trim()} onClick={() => void alGuardar({ pregunta }).then((ok) => ok && alCerrar())} data-testid="ajuste-guardar">Ponerla</button>
      </div>
    </Ventana>
  );
}
