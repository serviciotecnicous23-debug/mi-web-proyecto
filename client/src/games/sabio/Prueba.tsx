/**
 * Encender una lámpara: el sabio pregunta, el aceite aguanta unas faltas y los implementos ayudan. El servidor corrige y lleva el
 * reloj (server/sabio-columnas-motor.ts); aquí nunca está la respuesta antes de contestar.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Droplet, Volume2, VolumeX, X } from "lucide-react";
import type { Ganancia } from "@shared/mesa/avance";
import { COLUMNAS, IMPLEMENTOS, columnaLista, deCapitulo, lamparasDe, reglasDe, type FinDeLampara, type Implemento, type LamparaVista, type RespuestaDeLampara } from "@shared/sabio-columnas";
import { t, tf } from "@/idioma/contexto";
import { useAvance, useMiCuenta } from "@/games/camino/avance-red";
import { Ganado } from "@/games/camino/camino";
import { chispasDe, pedazos, quieto, vibra } from "@/games/chispa";
import { Confeti } from "@/games/templo/mesa/vida";
import { Esperando, Explica, Opciones, Pregunta, Reloj } from "@/games/templo/sabio-comun";
import { sonido } from "@/games/templo/sabio-sonido";
import { cobrar, empezar, recordar, responder, seguir, usarImplemento } from "./historia-red";
import { ARTE_SABIO, Candil, ES_LA_ULTIMA, Sabio, deQuien, estrellasDeLampara } from "./piezas";

const BIEN = ["¡Así es!", "¡Bien dicho!", "¡Eso mismo!", "¡Qué buena memoria!", "¡Sabia respuesta!"];
const MAL = ["No era esa.", "Esa no era. Sigamos.", "Mira bien la respuesta."];
const AL_USAR: Record<Implemento, string> = {
  rollo: "Se abrió el rollo: mira de dónde sale la pregunta.",
  granero: "El granero guardó esa falta: no gastaste aceite.",
  cincel: "Dos respuestas menos.",
  palmera: "Descansa a la sombra: el reloj se detuvo.",
  cimbalos: "¡Suenan los címbalos! Aquí va otra pregunta.",
  ventana: "Se abrió la ventana: puedes probar dos veces.",
  pluma: "La pluma tachó una respuesta.",
  aguja: "Remendado: tienes una falta menos.",
};
/** La respuesta se dice por partes: sellada, se rompe la que no era, se enciende la buena, y al final el porqué (en milisegundos). */
const SELLADA = 700, CAE = 680, LEE = 620;
const azar = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];

export function BotonDeSonido() {
  const [si, setSi] = useState(sonido.activo());
  return <button type="button" className="sb-ico" onClick={() => setSi(sonido.alternar())} aria-label={si ? "Silenciar" : "Activar el sonido"} data-testid="sabio-sonido">{si ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}</button>;
}

export function Prueba({ k, llevo, salir }: { k: number; llevo: Implemento[]; /** Vuelve a la casa (con la lámpara recién encendida, si se encendió). */ salir: (recien: number | null) => void }) {
  const uid = useMiCuenta(), historia = useAvance("sabio").historia, x = deQuien(k), reglas = reglasDe(k);
  const [antes] = useState(historia);
  const [v, setV] = useState<LamparaVista | null>(null);
  const [r, setR] = useState<RespuestaDeLampara | null>(null);
  const [elegida, setElegida] = useState<number | null>(null);
  /** 1: se supo si era esa · 2: se enciende la buena · 3: el porqué y «Seguir». */
  const [acto, setActo] = useState(3);
  const [ocupado, setOcupado] = useState(false);
  const [falla, setFalla] = useState<{ falla: string; seFue: boolean } | null>(null);
  const [fin, setFin] = useState<FinDeLampara | null>(null);
  const [gana, setGana] = useState<Ganancia | null | undefined>(undefined);
  const [dice, setDice] = useState("");
  const [habla, setHabla] = useState(true);
  const [restan, setRestan] = useState(reglas.segundos);
  const hasta = useRef(Infinity), viva = useRef(true), rueda = useRef<HTMLDivElement>(null), turnos = useRef<number[]>([]);
  const luego = (f: () => void, ms: number) => void turnos.current.push(window.setTimeout(f, quieto() ? 0 : ms));
  /** Un toque termina de contarlo de una vez. */
  const apura = () => {
    if (!r || acto > 2) return;
    turnos.current.splice(0).forEach(clearTimeout);
    setActo(3);
  };

  const di = (que: string) => (setDice(que), setHabla(true));
  /** Llegó la lámpara como va: su pregunta y su reloj. */
  const pon = (n: LamparaVista) => {
    setV(n);
    hasta.current = n.pregunta.restan === null ? Infinity : Date.now() + n.pregunta.restan * 1000;
    if (n.pregunta.restan !== null) setRestan(Math.ceil(n.pregunta.restan));
    recordar(n.pregunta.id);
  };
  const enciende = useCallback(async () => {
    setFalla(null);
    setR(null);
    setElegida(null);
    setFin(null);
    setGana(undefined);
    setV(null);
    const d = await empezar(k, llevo, antes);
    if (!viva.current) return;
    if ("falla" in d) return setFalla(d);
    di(t("Primera pregunta…"));
    pon(d.x);
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    viva.current = true;
    void enciende();
    return () => {
      viva.current = false;
      turnos.current.splice(0).forEach(clearTimeout);
    };
  }, [enciende]);
  // el sabio habla un momento y se queda escuchando
  useEffect(() => {
    if (!habla || fin) return;
    const id = setTimeout(() => setHabla(false), 4500);
    return () => clearTimeout(id);
  }, [habla, dice, fin]);
  useEffect(() => {
    rueda.current?.scrollTo({ top: 0 });
  }, [v?.pregunta.id, fin]);

  async function contesta(i: number | null) {
    if (!v || r || ocupado) return;
    setOcupado(true);
    setElegida(i);
    const sello = performance.now(), reloj = hasta.current;
    hasta.current = Infinity;
    if (i !== null) sonido.fijar();
    const d = await responder(v.id, v.pregunta.n, i);
    if (!viva.current) return;
    if ("falla" in d) return setOcupado(false), (hasta.current = reloj), setElegida(null), setFalla(d);
    setFalla(null);
    const y = d.x;
    // un respiro con la respuesta sellada, antes de saber
    if (i !== null && !quieto()) await new Promise((s) => setTimeout(s, Math.max(0, SELLADA - (performance.now() - sello))));
    if (!viva.current) return;
    setOcupado(false);
    if (y.bien === null) {
      sonido.mal();
      setElegida(null);
      pon(y.vista);
      return di(t("Esa no es. La ventana sigue abierta: prueba otra."));
    }
    setV(y.vista);
    setR(y);
    const opcion = (n: number | null) => (n === null ? null : document.querySelector(`[data-testid="sabio-prueba-opcion-${n}"]`));
    if (y.bien) {
      setActo(2);
      sonido.bien();
      vibra(30);
      chispasDe(opcion(y.correcta), { n: 26 });
      luego(() => setActo(3), LEE);
    } else {
      setActo(1);
      sonido.mal();
      vibra([40, 60, 40]);
      luego(() => pedazos(opcion(i), { n: 20, colores: ["#b23a27", "#842416", "#dc6a53"] }), 260);
      luego(() => (setActo(2), chispasDe(opcion(y.correcta), { n: 12, fuerza: 0.7 })), CAE);
      luego(() => setActo(3), CAE + LEE);
    }
    di(t(y.guardada ? AL_USAR.granero : y.tarde ? "Se acabó el tiempo…" : y.bien ? azar(BIEN) : azar(MAL)));
    if (y.fin) void cobrar(uid ?? null, k, y.fin).then((g) => viva.current && setGana(g));
  }
  const alAcabar = useRef(contesta);
  alAcabar.current = contesta;
  useEffect(() => {
    if (!v || r) return;
    let ultimo = -1;
    const id = setInterval(() => {
      if (hasta.current === Infinity) return;
      const falta = (hasta.current - Date.now()) / 1000, s = Math.max(0, Math.ceil(falta));
      setRestan(s);
      if (s !== ultimo && s > 0 && s <= 5) sonido.tic(true);
      ultimo = s;
      if (falta < -0.6) {
        clearInterval(id);
        void alAcabar.current(null);
      }
    }, 200);
    return () => clearInterval(id);
  }, [v?.pregunta.id, v?.pregunta.restan, !!r]); // eslint-disable-line react-hooks/exhaustive-deps

  async function adelante() {
    if (!v || !r || ocupado) return;
    if (r.fin) {
      setFin(r.fin);
      setHabla(true);
      return r.fin.encendida ? sonido.ganar() : sonido.oh();
    }
    setOcupado(true);
    const d = await seguir(v.id, v.pregunta.n + 1);
    if (!viva.current) return;
    setOcupado(false);
    if ("falla" in d) return setFalla(d);
    setFalla(null);
    setR(null);
    setElegida(null);
    pon(d.x);
    di(t(d.x.hechas.length + 1 === reglas.preguntas ? "La última pregunta…" : "Vamos con otra."));
  }
  async function usa(cual: Implemento) {
    if (!v || r || ocupado) return;
    setOcupado(true);
    const d = await usarImplemento(v.id, cual);
    if (!viva.current) return;
    setOcupado(false);
    if ("falla" in d) return setFalla(d);
    setFalla(null);
    sonido.comodin();
    pon(d.x);
    di(t(AL_USAR[cual]));
  }

  const q = v?.pregunta, faltan = v ? Math.max(0, reglas.faltas + 1 - v.faltas) : 0;
  return (
    <div className="sj-prueba" data-testid="sabio-prueba" data-fin={fin ? true : undefined}>
      <Confeti disparo={fin?.encendida ? 1 : 0} />
      <div className="sb-cabeza">
        <button type="button" className="sb-ico" onClick={() => salir(fin?.encendida ? k : null)} aria-label="Volver a la casa" data-testid="sabio-prueba-volver"><ArrowLeft aria-hidden="true" /></button>
        <BotonDeSonido />
      </div>
      <div className="sb-rueda" ref={rueda}>
        <div className="sb-escena sj-cara">
          <Sabio quien={x.quien} habla={habla} />
        </div>
        {fin ? (
          <FinDe k={k} fin={fin} gana={gana} antes={antes} otra={() => void enciende()} salir={() => salir(fin.encendida ? k : null)} />
        ) : (
          <section className="sb-panel" onPointerDown={apura}>
            <div className="sb-mesa">
              {!v && !falla && <Esperando />}
              {v && q && (
                <>
                  <p className="sb-dice" aria-live="polite" data-testid="sabio-prueba-dice"><b>{x.nombre}</b><span key={dice} className="font-serif">{dice}</span></p>
                  <div className="sj-tira">
                    <span className="sj-aceite" role="img" aria-label={faltan === 1 ? t("El aceite no aguanta más faltas") : tf("El aceite aguanta {0} faltas más", faltan - 1)}>
                      {Array.from({ length: reglas.faltas + 1 }, (_, i) => <Droplet key={i} data-hay={i < faltan || undefined} aria-hidden="true" />)}
                    </span>
                    <p><small>{x.lampara.titulo}</small>{tf("Pregunta {0} de {1}", Math.min(reglas.preguntas, v.hechas.length + (r ? 0 : 1)), reglas.preguntas)}</p>
                    {!r && <Reloj restan={q.restan === null ? reglas.segundos : restan} total={reglas.segundos} detenido={q.restan === null} />}
                  </div>
                  <div className="sj-pasos" aria-hidden="true">{Array.from({ length: reglas.preguntas }, (_, i) => <i key={i} data-es={v.hechas[i] ?? (i === v.hechas.length ? "ahora" : undefined)}>{v.hechas[i] === "bien" ? <Check /> : v.hechas[i] === "mal" ? <X /> : null}</i>)}</div>
                  <Pregunta texto={q.texto} testid="sabio-prueba-pregunta" />
                  {q.cita && !r && <p className="sj-cita">{t("Lo dice")} <b>{t(q.cita)}</b></p>}
                  <Opciones
                    opciones={q.opciones}
                    estado={(_o, i) => (r ? (i === r.correcta && acto > 1 ? "bien" : i === elegida ? "mal" : acto > 1 ? "tenue" : undefined) : q.quitadas.includes(i) ? "fuera" : i === elegida ? "elegida" : undefined)}
                    elegir={(_o, i) => void contesta(i)}
                    cerradas={!!r || ocupado}
                    testid="sabio-prueba-opcion"
                  />
                  {r ? acto > 2 && (
                    <>
                      {r.explica && <Explica bien={!!r.bien} texto={r.explica} cita={r.ref ?? ""} />}
                      <button type="button" className="sb-boton grande" disabled={ocupado} onClick={() => void adelante()} data-testid="sabio-prueba-seguir">{r.fin ? "Ver cómo quedó la lámpara" : "Seguir"}</button>
                    </>
                  ) : (
                    v.llevo.length > 0 && (
                      <ul className="sj-usar">
                        {v.llevo.map(({ id, usado }) => (
                          <li key={id}>
                            <button type="button" disabled={usado || !!IMPLEMENTOS[id].solo || ocupado} onClick={() => void usa(id)} data-usado={usado || undefined} data-solo={IMPLEMENTOS[id].solo} data-testid={`sabio-usar-${id}`}>
                              <img src={`${ARTE_SABIO}im-${id}.webp`} alt="" width={52} height={52} />
                              <span><b>{IMPLEMENTOS[id].nombre}</b><small>{usado ? "Ya lo usaste" : IMPLEMENTOS[id].solo ? "Trabaja solo" : "Toca para usarlo"}</small></span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )
                  )}
                </>
              )}
              {falla && (
                <>
                  <p className="sb-error" role="alert">{falla.falla}</p>
                  {(falla.seFue || !v) && <button type="button" className="sb-boton" onClick={() => void enciende()}>Empezar otra vez</button>}
                </>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function FinDe({ k, fin, gana, antes, otra, salir }: { k: number; fin: FinDeLampara; gana: Ganancia | null | undefined; antes: readonly number[]; otra: () => void; salir: () => void }) {
  const x = deQuien(k), d = deCapitulo(k), n = reglasDe(k).preguntas;
  // la casa, con esta lámpara puesta
  const ya = Array.from({ length: Math.max(antes.length, k + 1) }, (_, i) => (antes[i] ?? 0) | (i === k && fin.encendida ? 1 : 0));
  const nueva = fin.encendida && !((antes[k] ?? 0) & 1);
  const completa = nueva && (d ? columnaLista(ya, d.columna) : true);
  const presta = nueva && d?.lampara === 0 ? COLUMNAS[d.columna].implemento : null;
  // la llama prende un instante después de llegar, y entonces saltan las chispas
  const luz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!fin.encendida) return;
    const id = setTimeout(() => chispasDe(luz.current?.querySelector(".llama"), { n: 46, fuerza: 1.35 }), 820);
    return () => clearTimeout(id);
  }, [fin.encendida]);
  return (
    <div className="sb-panel pagina" data-testid="sabio-prueba-fin">
      <div className="sb-mesa">
        <div className="sj-final" data-luz={fin.encendida || undefined} ref={luz}>
          <Candil luz={fin.encendida} />
          <h2 className="font-serif">{fin.encendida ? "¡Lámpara encendida!" : "Se acabó el aceite"}</h2>
          <p>
            {completa
              ? x.luz
              : fin.encendida
                ? d && nueva ? tf("Contestaste bien {0} de {1}. Esta columna tiene {2} de 3 lámparas encendidas.", fin.aciertos, n, lamparasDe(ya, d.columna)) : tf("Contestaste bien {0} de {1}.", fin.aciertos, n)
                : tf("Contestaste bien {0}. Lo que aprendiste ya es tuyo: vuelve a intentarlo.", fin.aciertos)}
          </p>
        </div>
        {presta && (
          <div className="sj-presta" data-testid="sabio-presta">
            <img src={`${ARTE_SABIO}im-${presta}.webp`} alt="" width={84} height={84} />
            <p><small>{tf("{0} te presta su implemento", t(x.nombre))}</small><b>{IMPLEMENTOS[presta].nombre}</b><span>{IMPLEMENTOS[presta].texto}</span></p>
          </div>
        )}
        <div className="sj-camino">{gana === undefined ? <Esperando /> : gana && <Ganado juego="sabio" g={gana} capitulo={k} metas={estrellasDeLampara(k)} />}</div>
        {fin.encendida ? (
          <>
            <button type="button" className="sb-boton grande" onClick={salir} data-testid="sabio-prueba-casa">{ES_LA_ULTIMA(k) ? "Ver la casa encendida" : "Ver la lámpara en la casa"}</button>
            <button type="button" className="sb-boton suave" onClick={otra} data-testid="sabio-prueba-otra">Jugar otra vez</button>
          </>
        ) : (
          <>
            <button type="button" className="sb-boton grande" onClick={otra} data-testid="sabio-prueba-otra">Intentar otra vez</button>
            <button type="button" className="sb-boton suave" onClick={salir} data-testid="sabio-prueba-casa">Volver a la casa</button>
          </>
        )}
      </div>
    </div>
  );
}
