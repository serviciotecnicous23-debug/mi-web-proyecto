/**
 * Los juegos de palabras y mente (/juegos/mente/…, pedido de Luis, 27-dic-2026): sopa de letras, crucigrama y los demás, todos con
 * la Biblia. También los de las carpetas «De la Biblia» (/juegos/biblia/…) y «Aventura» (/juegos/aventura/…), que usan el mismo motor. Cada uno con su portada, el tablero del día, su historia, sus misiones y sus récords.
 */
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link, Redirect, useRoute } from "wouter";
import { ArrowLeft, BookOpen, CalendarCheck, Check, ChevronRight, Languages, Medal, Play, Swords, Trophy } from "lucide-react";
import { idiomaActual, t, tf, useIdioma, usarCatalogo } from "@/idioma/contexto";
import { lenguaParaJugar, type InicioMente } from "@shared/mente/base";
import { CON_CUADRO, CON_TEMA, OPCIONES_MENTE, TEMAS, TODO, elDeHoy, textosDeOpciones } from "@shared/mente/temas";
import { NIVELES_BOT, type NivelBot } from "@shared/mesa";
import { CAMINOS } from "@shared/mesa/caminos";
import { hoy, useAvance } from "@/games/camino/avance-red";
import { Historia, Misiones, Progreso, SigueLaHistoria, Tabla, VentanaDeCapitulo } from "@/games/camino/camino";
import { EligeCuadro, EligeTema } from "@/games/mente/ajustes";
import { portadaMente } from "@/games/mente/portadas";
import { elDiaHecho, elegido, leeReto, partidasGuardadas, temasHechos, type Guardada } from "@/games/mente/guardado";
import { JUEGOS_DE_MENTE } from "@/games/mente/juegos";
import { ConOtros } from "@/games/vivo/ConOtros";
import { Partida, type Ronda } from "@/games/mente/partida";
import { num, reloj } from "@/games/mente/piezas";
import type { DefMente } from "@/games/mente/tipos";
import { AvisosDeJuegos } from "@/games/mesa/avisos";
import { useChispa } from "@/games/chispa";
import "./juegos.css";
import "@/games/vivos.css";
import "./juegos-de-mesa.css";
import "@/games/accion/accion.css";
import "@/games/mente/mente.css";

const Varios = lazy(() => import("@/games/preguntas/Varios").then((m) => ({ default: m.Varios })));

const ARTE = "/arte-juegos/v1/";
const CARPETAS: Record<string, string> = { mente: "Palabras y mente", biblia: "De la Biblia", aventura: "Aventura" };
type Ver = "jugar" | "historia" | "misiones" | "tabla";
const PESTANAS: { id: Ver; nombre: string; Icono: typeof Play }[] = [
  { id: "jugar", nombre: "Jugar", Icono: Play },
  { id: "historia", nombre: "Historia", Icono: BookOpen },
  { id: "misiones", nombre: "Misiones", Icono: Medal },
  { id: "tabla", nombre: "Récords", Icono: Trophy },
];
const consulta = () => new URLSearchParams(location.search);
const lengua = (juego: string) => lenguaParaJugar(juego, idiomaActual().codigo);
/** Los que se juegan con letras, palabras o versículos partidos de `shared/mente/datos`: están en español, inglés y portugués. */
const DE_PALABRAS = ["sopa", "crucigrama", "lamparas", "rollo", "pared", "panes", "piedras"];

/** Uno al azar de los que faltan; si ya están todos, cualquiera. */
const unoNuevo = (todos: string[], hechos: string[]) => {
  const faltan = todos.filter((x) => !hechos.includes(x)), l = faltan.length ? faltan : todos;
  return l[Math.floor(Math.random() * l.length)];
};

function Juego({ d }: { d: DefMente }) {
  const { info } = useIdioma(), enEspanol = DE_PALABRAS.includes(d.id) && !["es", "en", "pt"].includes(info.codigo);
  const a = useAvance(d.id), c = CAMINOS[d.id], dia = hoy(), conTema = CON_TEMA.includes(d.id), ops = OPCIONES_MENTE[d.id] ?? [], cuadros = CON_CUADRO[d.id];
  const [ver, setVer] = useState<Ver>(() => { const v = consulta().get("ver") as Ver; return PESTANAS.some((p) => p.id === v) ? v : "jugar"; });
  const [mio, setMio] = useState(() => elegido(d.id));
  const [abierto, setAbierto] = useState<number | null>(null), [temas, setTemas] = useState(false), [cual, setCual] = useState(false);
  const [ronda, setRonda] = useState<Ronda | null>(null);
  const [reto, setReto] = useState(() => leeReto(consulta().get("reto")));
  /** Quien llega por un reto viene a jugar ese: el botón grande lo abre, hasta que escoja otra cosa. */
  const [otraCosa, setOtraCosa] = useState(false), porReto = !!reto && !otraCosa;
  const lista = useRef<HTMLDivElement>(null);
  const cambia = (x: Partial<typeof mio>) => (setOtraCosa(true), setMio(elegido(d.id, { ...mio, ...x })));
  const opcion = (id: string) => mio.opciones[id] ?? (id === "tema" ? TODO : ops.find((o) => o.id === id)!.valores[0].id);
  // la dirección dice «seguir»: si el teléfono vuelve a cargar la página, se sigue la partida y no se empieza otra
  const empieza = (inicio: InicioMente, mas: Partial<Ronda> = {}) => (setAbierto(null), history.replaceState(null, "", `${location.pathname}?seguir=1`), setRonda({ inicio, llave: Date.now(), ...mas }));
  const deja = () => (history.replaceState(null, "", location.pathname), setRonda(null));
  const sigue = (g: Guardada) => empieza(g.inicio, { capitulo: g.capitulo, reto: g.reto, sigue: g });
  const semilla = () => Math.floor(Math.random() * 2 ** 32);
  const jugar = (capitulo?: number) => {
    const cap = capitulo === undefined ? null : c.historia!.capitulos[capitulo];
    if (cap) setVer("historia");
    const suyas: Record<string, string> = cap?.opciones ?? Object.fromEntries([...(conTema ? ["tema"] : []), ...ops.map((o) => o.id)].map((x) => [x, opcion(x)]));
    if (cuadros && !cap) suyas.cuadro = unoNuevo(cuadros(mio.nivel).map((x) => x.id), temasHechos(d.id));
    empieza({ semilla: semilla(), nivel: cap?.nivel ?? mio.nivel, opciones: { l: lengua(d.id), ...suyas } }, { capitulo });
  };
  const acepta = () => (setReto(null), empieza(reto!.inicio, { reto: reto! }));
  const guardadas = ronda ? [] : partidasGuardadas(d.id), deHoy = guardadas.find((g) => g.inicio.opciones.dia === dia && g.inicio.opciones.l === lengua(d.id));
  const hecho = d.deHoy ? elDiaHecho(d.id, dia) : null, delDia = d.deHoy ? elDeHoy(d.id, dia, lengua(d.id)) : null;
  const jugarHoy = () => {
    if (deHoy) return sigue(deHoy);
    const { dia: _, ...o } = delDia!.opciones;
    // el de hoy cuenta una vez; repetirlo es una partida más
    empieza(hecho ? { ...delDia!, opciones: o } : delDia!);
  };
  const mover = (x: number) => {
    const k = (PESTANAS.findIndex((p) => p.id === ver) + x + PESTANAS.length) % PESTANAS.length;
    setVer(PESTANAS[k].id);
    (lista.current?.children[k] as HTMLElement | undefined)?.focus();
  };
  useEffect(() => {
    const q = consulta(), k = q.get("jugar");
    if (q.has("seguir") && guardadas.length) sigue(guardadas[0]);
    else if (q.has("hoy") && delDia && !hecho?.visto) jugarHoy();
    else if (k !== null) jugar(k ? Number(k) : undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (ronda) return <Partida key={ronda.llave} d={d} ronda={ronda} otra={() => (ronda.inicio.opciones.dia || ronda.reto ? (deja(), scrollTo(0, 0)) : jugar(ronda.capitulo))} capitulo={(k) => (deja(), setVer("historia"), setAbierto(k))} salir={deja} />;
  const tema = TEMAS.find((x) => x.id === opcion("tema"));
  return (
    <div className="jm mn-portada">
      <div className="jm-cabeza"><Link href={`/juegos/${d.carpeta ?? "mente"}`}><ArrowLeft aria-hidden="true" /> {CARPETAS[d.carpeta ?? "mente"]}</Link></div>
      <div className="jm-preparar">
        <div className="jm-lado">
          <div className="jm-cubierta">
            <img src={`${ARTE}${portadaMente(d.id)}.webp`} alt="" width={960} height={960} />
            <div><h1 className="font-serif italic">{d.nombre}</h1><p>{d.corto}</p></div>
          </div>
          <Progreso juego={d.id} />
        </div>
        <div>
          <div ref={lista} className="cj-pestanas" role="tablist" aria-label="Qué ver de este juego" onKeyDown={(ev) => { const x = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0; if (x) { ev.preventDefault(); mover(x); } }}>
            {PESTANAS.map((p) => <button key={p.id} type="button" role="tab" id={`pestana-${p.id}`} aria-selected={p.id === ver} aria-controls="jm-panel" tabIndex={p.id === ver ? 0 : -1} onClick={() => setVer(p.id)} data-testid={`juego-ver-${p.id}`}><p.Icono aria-hidden="true" />{p.nombre}</button>)}
          </div>
          <div id="jm-panel" role="tabpanel" aria-labelledby={`pestana-${ver}`}>
            {ver === "historia" ? <Historia juego={d.id} abrir={setAbierto} /> : ver === "misiones" ? <Misiones juego={d.id} /> : ver === "tabla" ? <Tabla juego={d.id} marcas /> : (
              <>
                {enEspanol && <p className="mn-lengua" data-testid="mente-en-espanol"><Languages aria-hidden="true" /> <span>Las palabras y las pistas de este juego están en español.</span></p>}
                {reto && (
                  <button type="button" className="mn-ficha" data-reto onClick={acepta} data-testid="mente-reto">
                    <Swords aria-hidden="true" /><span><small>Te mandaron un tablero</small><b>{tf("{0} puntos en {1}", num(reto.puntos), reloj(reto.t))}</b><i>{t("Es el mismo para los dos: a ver quién hace más")}</i></span><Play aria-hidden="true" />
                  </button>
                )}
                {guardadas.map((g) => g !== deHoy && (
                  <button key={g.at} type="button" className="mn-ficha" onClick={() => sigue(g)} data-testid="mente-sigue">
                    <Play aria-hidden="true" /><span><small>Seguir donde te quedaste</small><b>{g.capitulo === undefined ? [t(NIVELES_BOT[g.inicio.nivel].nombre), ...textosDeOpciones(d.id, g.inicio.opciones).map(([, v]) => t(v))].join(" · ") : t(c.historia!.capitulos[g.capitulo]?.titulo ?? "")}</b><i>{tf("Llevas {0}", reloj(g.t))}</i></span><ChevronRight aria-hidden="true" />
                  </button>
                ))}
                {delDia && (
                  <button type="button" className="mn-ficha" data-hecho={(hecho && !hecho.visto) || undefined} disabled={hecho?.visto} onClick={jugarHoy} data-testid="mente-hoy">
                    {hecho && !hecho.visto ? <Check aria-hidden="true" /> : <CalendarCheck aria-hidden="true" />}<span><small>{deHoy ? "El de hoy, a medias" : hecho && !hecho.visto ? "El de hoy, resuelto" : "El de hoy"}</small><b>{conTema ? t(TEMAS.find((x) => x.id === delDia.opciones.tema)!.nombre) : t("El mismo tablero para todos")}</b><i>{deHoy ? tf("Llevas {0}", reloj(deHoy.t)) : hecho?.visto ? t("Ya viste la solución. Mañana hay otro") : hecho ? tf("{0} puntos en {1}", num(hecho.puntos), reloj(hecho.t)) : conTema ? t("El mismo tablero para todos") : t("Mañana hay otro")}</i></span><ChevronRight aria-hidden="true" />
                  </button>
                )}
                <SigueLaHistoria juego={d.id} abrir={setAbierto} />
                <div className="ac-marca"><span><small>Tu récord</small><b>{a.total.partidas ? tf(a.total.partidas === 1 ? "{0} partida" : "{0} partidas", num(a.total.partidas)) : t("Todavía no juegas")}</b></span><b className="ac-puntos" translate="no" data-testid="mente-record">{num(a.total.marca ?? 0)}</b></div>
                {conTema && (
                  <button type="button" className="mn-tema" onClick={() => setTemas(true)} data-testid="mente-tema">
                    <img src={`${ARTE}mesa/lo-${tema?.arte ?? "arca"}.webp`} alt="" width={52} height={52} /><span><small>Tema</small><b>{tema?.nombre ?? "De todo un poco"}</b></span><ChevronRight aria-hidden="true" />
                  </button>
                )}
                {cuadros && (
                  <button type="button" className="mn-tema" data-cuadros onClick={() => setCual(true)} data-testid="mente-cuadro">
                    <img src={`${ARTE}${portadaMente(d.id)}.webp`} alt="" width={52} height={52} /><span><small>{d.id === "mosaico" ? "Elegir un mosaico" : "Elegir la pintura"}</small><b>{tf("{0} de {1} terminados", cuadros(mio.nivel).filter((x) => temasHechos(d.id).includes(x.id)).length, cuadros(mio.nivel).length)}</b></span><ChevronRight aria-hidden="true" />
                  </button>
                )}
                {ops.map((o) => (
                  <div key={o.id} className="jm-fichas ac-niveles" role="radiogroup" aria-label={t(o.nombre)}>
                    <b>{o.nombre}</b>
                    {o.valores.map((v) => <button key={v.id} type="button" role="radio" aria-checked={v.id === opcion(o.id)} onClick={() => cambia({ opciones: { ...mio.opciones, [o.id]: v.id } })}>{v.nombre}<small>{v.detalle}</small></button>)}
                  </div>
                ))}
                <div className="jm-fichas ac-niveles" role="radiogroup" aria-label="Dificultad">
                  <b>Dificultad</b>
                  {(Object.keys(NIVELES_BOT) as NivelBot[]).map((n) => <button key={n} type="button" role="radio" aria-checked={n === mio.nivel} onClick={() => cambia({ nivel: n })}>{NIVELES_BOT[n].nombre}<small>{d.niveles[n]}</small></button>)}
                </div>
                <div className="jm-pega"><button type="button" className="jg-jugar jm-ya" onClick={() => (porReto ? acepta() : jugar())} data-testid="mente-jugar"><Play aria-hidden="true" /> {porReto ? "Aceptar el reto" : "Jugar"}</button></div>
                <ConOtros juego={d.id} />
                {d.id === "soy" && <Suspense fallback={null}><Varios /></Suspense>}
                <details className="jm-como"><summary>Cómo se juega</summary><ul>{d.como.map((l) => <li key={l}>{l}</li>)}</ul></details>
              </>
            )}
          </div>
        </div>
      </div>
      {temas && <EligeTema juego={d.id} elegido={opcion("tema")} cerrar={() => setTemas(false)} elegir={(x) => (cambia({ opciones: { ...mio.opciones, tema: x } }), setTemas(false))} />}
      {cual && <EligeCuadro juego={d.id} nivel={mio.nivel} cerrar={() => setCual(false)} elegir={(cuadro) => (setCual(false), empieza({ semilla: semilla(), nivel: mio.nivel, opciones: { l: lengua(d.id), cuadro } }))} />}
      {abierto !== null && <VentanaDeCapitulo juego={d.id} k={abierto} cerrar={() => setAbierto(null)} jugar={jugar} />}
    </div>
  );
}

export default function JuegosDeMente() {
  usarCatalogo("juego");
  useChispa();
  const [, r] = useRoute("/juegos/:carpeta/:juego");
  const d = r?.juego && Object.hasOwn(JUEGOS_DE_MENTE, r.juego) ? JUEGOS_DE_MENTE[r.juego] : null;
  useEffect(() => {
    if (d) document.title = `${d.nombre} · Juegos · Avivando el Fuego`;
  }, [d]);
  if (!d) return <Redirect to={`/juegos/${r && Object.hasOwn(CARPETAS, r.carpeta) ? r.carpeta : "mente"}`} />;
  // cada juego vive en una sola carpeta
  if ((d.carpeta ?? "mente") !== r!.carpeta) return <Redirect to={`/juegos/${d.carpeta ?? "mente"}/${d.id}${location.search}`} />;
  return <><Juego key={d.id} d={d} /><AvisosDeJuegos /></>;
}
