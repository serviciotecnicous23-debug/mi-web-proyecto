/**
 * «¿Quién es sabio?» como juego propio (pedido de Luis, 26-dic-2026: «que no sea como un juego independiente de Jerusalén, sino un
 * juego propio»), en /juegos/quien-es-sabio. Su portada tiene la historia de las siete columnas, el atril, los duelos, las noches y
 * el concurso de la semana; sus sabios con sus implementos, y sus misiones, medallas y clasificación. La historia se juega sin
 * cuenta; lo que se juega con otros es el mismo concurso del templo (SabioUI.tsx), sin lo de la ciudad (`SabioFuera`).
 */
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowLeft, ChevronRight, Landmark, Loader2, Medal, Mic, Trophy, Users } from "lucide-react";
import { CASA, COLUMNAS, FINAL, columnaLista, sigueEn, type Implemento } from "@shared/sabio-columnas";
import { NOCHE_MAX, NOCHE_MIN, NOMBRE_NOCHE } from "@shared/sabio-noche";
import { CONCURSO_PREGUNTAS } from "@shared/concurso";
import { t, tf } from "@/idioma/contexto";
import { useAvance } from "@/games/camino/avance-red";
import { LoGanado, Misiones, Progreso, Tabla } from "@/games/camino/camino";
import { usePuerta } from "@/games/mesa/conexion";
import { PuertaCerrada } from "@/games/mesa/puerta";
import { EstudioPintado } from "@/games/templo/estudio/EstudioPintado";
import { LogoSabio, SabioFuera, pinturaSabio, type ModoDeSabio } from "@/games/templo/sabio-comun";
import { SabioView } from "@/games/templo/SabioUI";
import { Casa, HojaDeEntrada, HojaDeLampara, paradaDe } from "./Casa";
import { BotonDeSonido, Prueba } from "./Prueba";
import { Sabios } from "./Sabios";
import { ARTE_SABIO, deQuien } from "./piezas";
import "./sabio-juego.css";

const RUTA = "/juegos/quien-es-sabio";
const PESTANAS = [
  { id: "jugar", nombre: "Jugar", Icono: Mic },
  { id: "historia", nombre: "Historia", Icono: Landmark },
  { id: "sabios", nombre: "Sabios", Icono: Users },
  { id: "misiones", nombre: "Misiones", Icono: Medal },
  { id: "tabla", nombre: "Tabla", Icono: Trophy },
] as const;
type Ver = (typeof PESTANAS)[number]["id"];
const MODOS: ModoDeSabio[] = ["atril", "duelos", "noches", "semana"];
const VISTA = "sabio-casa-vista-v1";
const yaEntro = () => {
  try {
    return !!localStorage.getItem(VISTA);
  } catch {
    return true;
  }
};
const nada = () => undefined;

export function JuegoSabio() {
  const [, ir] = useLocation();
  const busca = new URLSearchParams(useSearch());
  const ver = PESTANAS.find((p) => p.id === busca.get("ver"))?.id ?? "jugar";
  const modo = MODOS.find((m) => m === busca.get("modo"));
  const h = useAvance("sabio").historia;
  const [parada, setParada] = useState<number | null>(null);
  const [hoja, setHoja] = useState<number | null>(null);
  const [entrada, setEntrada] = useState(false);
  const [prueba, setPrueba] = useState<{ k: number; llevo: Implemento[] } | null>(null);
  const [recien, setRecien] = useState<number | null>(null);
  const [bajo, setBajo] = useState(false);
  const mostrar = (v: Ver) => ir(v === "jugar" ? RUTA : `${RUTA}?ver=${v}`, { replace: ver !== "jugar" });
  // la prueba tiene su propia dirección: el botón de atrás del teléfono vuelve a la casa
  const enPrueba = busca.has("lampara");
  useEffect(() => {
    if (enPrueba && !prueba) ir(`${RUTA}?ver=historia`, { replace: true });
    if (!enPrueba && prueba) setPrueba(null);
  }, [enPrueba, prueba, ir]);
  useEffect(() => setBajo(false), [ver]);
  const en = parada ?? paradaDe(sigueEn(h));
  function aLaCasa(donde: number | null) {
    setRecien(null);
    if (donde !== null) setParada(donde);
    if (!yaEntro() && !h.some((x) => x & 1)) setEntrada(true);
    mostrar("historia");
  }

  if (modo) return <ConGente key={modo} inicio={modo} salir={() => ir(RUTA, { replace: true })} />;
  if (prueba && enPrueba)
    return (
      <div className="sb sj">
        <Prueba
          key={prueba.k}
          {...prueba}
          salir={(si) => {
            setRecien(si);
            setParada(paradaDe(prueba.k));
            history.back();
          }}
        />
      </div>
    );
  return (
    <div className="sb sj" data-ver={ver} data-bajo={bajo || ver !== "jugar" || undefined} data-testid="sabio-juego">
      <div className="sb-cabeza">
        <Link href="/juegos" className="sb-ico" aria-label="Volver a los juegos" data-testid="sabio-volver"><ArrowLeft aria-hidden="true" /></Link>
        <div className="sj-logo">{(bajo || ver !== "jugar") && <LogoSabio />}</div>
        <BotonDeSonido />
      </div>
      {ver === "historia" ? (
        <Casa en={en} ponEn={(i) => (setParada(i), setRecien(null))} recien={recien} abrir={setHoja} />
      ) : (
        <div className="sb-rueda" key={ver} onScroll={(ev) => setBajo(ev.currentTarget.scrollTop > ev.currentTarget.clientHeight * 0.2)}>
          {ver === "jugar" && <div className="sb-escena"><EstudioPintado onListo={nada} /></div>}
          <div className="sb-panel pagina">
            <div className="sb-mesa">
              {ver === "jugar" && <Jugar h={h} casa={() => aLaCasa(null)} abrir={(m) => ir(`${RUTA}?modo=${m}`)} />}
              {ver === "sabios" && <Sabios visitar={aLaCasa} />}
              {ver === "misiones" && <div className="sj-camino"><Progreso juego="sabio" /><Misiones juego="sabio" /></div>}
              {ver === "tabla" && (
                <>
                  <div className="sj-camino"><Tabla juego="sabio" /></div>
                  <button type="button" className="sb-boton suave" onClick={() => ir(`${RUTA}?modo=atril`)}>Ver las tablas del atril</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      <nav className="sj-pie" aria-label="¿Quién es sabio?">
        {PESTANAS.map(({ id, nombre, Icono }) => (
          <button key={id} type="button" aria-current={ver === id ? "page" : undefined} onClick={() => (id === "historia" ? aLaCasa(null) : mostrar(id))} data-testid={`sabio-ver-${id}`}><Icono aria-hidden="true" />{nombre}</button>
        ))}
      </nav>
      {entrada && ver === "historia" && (
        <HojaDeEntrada
          cerrar={() => {
            setEntrada(false);
            try {
              localStorage.setItem(VISTA, "1");
            } catch {
              /* sin espacio: se la vuelve a contar */
            }
          }}
          empezar={() => {
            setEntrada(false);
            localStorage.setItem(VISTA, "1");
          }}
        />
      )}
      {hoja !== null && ver === "historia" && (
        <HojaDeLampara
          k={hoja}
          cerrar={() => setHoja(null)}
          jugar={(llevo) => {
            setPrueba({ k: hoja, llevo });
            setHoja(null);
            ir(`${RUTA}?ver=historia&lampara=${hoja + 1}`);
          }}
        />
      )}
    </div>
  );
}

/** La pestaña de jugar: mi rango, la casa como va y las cuatro formas de concursar. */
function Jugar({ h, casa, abrir }: { h: readonly number[]; casa: () => void; abrir: (m: ModoDeSabio) => void }) {
  const sigue = sigueEn(h), cuantas = h.filter((x) => x & 1).length;
  return (
    <>
      <div className="sj-camino"><Progreso juego="sabio" /></div>
      <button type="button" className="sj-casa" onClick={casa} data-testid="sabio-casa-abrir">
        <span className="sj-caras" aria-hidden="true">{COLUMNAS.map((c, i) => <img key={c.quien} src={`${ARTE_SABIO}md-${c.quien}.webp`} alt="" width={64} height={64} data-luz={columnaLista(h, i) ? "toda" : (h[i * 3] ?? 0) & 1 ? "algo" : undefined} />)}</span>
        <span>
          <small>{cuantas ? tf("{0} de {1} lámparas encendidas", cuantas, FINAL + 1) : t("La historia")}</small>
          <b className="font-serif">{CASA.titulo}</b>
          <i>{sigue < 0 ? t("La casa entera está encendida") : tf(cuantas ? "Sigue {0}: {1}" : "Empieza con {0}: {1}", t(deQuien(sigue).nombre), t(deQuien(sigue).lampara.titulo))}</i>
        </span>
        <ChevronRight aria-hidden="true" />
      </button>
      <h2 className="sb-rotulo">El gran concurso</h2>
      <div className="sb-dos">
        <button type="button" className="sb-carta larga" onClick={() => abrir("atril")} data-testid="sabio-modo-atril">
          <img src={pinturaSabio("gradas-ancho")} alt="" width={1280} height={704} />
          <span><b className="font-serif">Subir al atril</b><small>Quince gradas, cuatro comodines y tu última palabra</small></span>
        </button>
        <button type="button" className="sb-carta" onClick={() => abrir("duelos")} data-testid="sabio-modo-duelos">
          <img src={pinturaSabio("duelo-alto")} alt="" width={640} height={704} />
          <span><b className="font-serif">Duelo de sabios</b><small>Con un amigo, con quien busque o contra la computadora</small></span>
        </button>
        <button type="button" className="sb-carta" onClick={() => abrir("noches")} data-testid="sabio-modo-noches">
          <img src={pinturaSabio("noche-alto")} alt="" width={640} height={704} />
          <span><b className="font-serif">{NOMBRE_NOCHE}</b><small>De {NOCHE_MIN} a {NOCHE_MAX}, con tus amigos de la iglesia</small></span>
        </button>
        <button type="button" className="sb-carta larga" onClick={() => abrir("semana")} data-testid="sabio-modo-semana">
          <img src={pinturaSabio("podio-ancho")} alt="" width={1280} height={704} />
          <span><b className="font-serif">El concurso de la semana</b><small>Las mismas {CONCURSO_PREGUNTAS} preguntas para todos, una vez por semana</small></span>
        </button>
      </div>
    </>
  );
}

/** Lo que se juega con otras personas pide una cuenta aprobada y un nombre. */
function ConGente({ inicio, salir }: { inicio: ModoDeSabio; salir: () => void }) {
  const [puerta, mirar] = usePuerta();
  const fuera = useMemo(() => ({ inicio, salir, ganado: <div className="sj-camino"><LoGanado juego="sabio" partida={null} /></div> }), [inicio]); // eslint-disable-line react-hooks/exhaustive-deps
  if (puerta === "lista") return <SabioFuera.Provider value={fuera}><SabioView /></SabioFuera.Provider>;
  return (
    <div className="sb sj" data-testid="sabio-puerta">
      <div className="sb-cabeza">
        <button type="button" className="sb-ico" onClick={salir} aria-label="Volver" data-testid="sabio-cerrar"><ArrowLeft aria-hidden="true" /></button>
        <BotonDeSonido />
      </div>
      <div className="sb-rueda">
        <div className="sb-escena"><EstudioPintado onListo={nada} /></div>
        <div className="sb-panel pagina">
          <div className="sb-mesa sj-camino">
            {puerta === "mirando" ? (
              <p className="sb-espera"><Loader2 className="animate-spin" aria-label="Cargando" /></p>
            ) : (
              <PuertaCerrada puerta={puerta} seguir={mirar} entrar="Con tu cuenta subes al atril, retas a tus amistades y apareces en las tablas. La historia de las siete columnas se juega sin cuenta." revision="Podrás concursar cuando la Administración apruebe tu cuenta. Mientras tanto, enciende las lámparas de las siete columnas." />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
