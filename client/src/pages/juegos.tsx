/**
 * Juegos: la sala (/juegos) y cada juego (/juegos/:slug). Se juegan en el navegador, sin
 * descargar nada; los puntajes de quien inicia sesión entran a la tabla de los mejores.
 *
 * La sala (26-dic-2026): todos los juegos juntos y del mismo tamaño (games/catalogo.ts), con lo que quedó a medias arriba para
 * seguirlo, las salas de tus amistades y la comunidad. /juegos/mesa es la misma sala, con solo los de mesa.
 */
import { Suspense, lazy, useEffect, useMemo, useRef, useState, type CSSProperties, type ComponentType, type LazyExoticComponent } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { ArrowLeft, Check, Loader2, Medal, Play, Search, Trophy, Users, Wifi, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { limpiarCodigo } from "@shared/juegos-grupo";
import { CATALOGO, CLASES, aMedias, losDeHoy, victorias, type Clase } from "@/games/catalogo";
import { loginUrl } from "@/lib/login-redirect";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { GAMES_LIST, findGame, type GameDef } from "@/games/registry";
import { AvisosDeJuegos } from "@/games/mesa/avisos";
import { useSalasDeAmigos } from "@/games/mesa/conexion";
import { useJuegos } from "@/games/templo/juegos-red";
import { hoy } from "@/games/camino/avance-red";
import { Tabla } from "@/games/camino/camino";
import { t as tr } from "@/idioma/contexto";
import { useChispa } from "@/games/chispa";
import "./juegos.css";
import "@/games/vivos.css";

// Los juegos con pantalla propia se descargan solo al abrirlos (y una sola vez).
const lazyGames = new Map<string, LazyExoticComponent<ComponentType<{ game: GameDef }>>>();
function lazyGame(g: GameDef) {
  let c = lazyGames.get(g.slug);
  if (!c && g.component) {
    c = lazy(g.component);
    lazyGames.set(g.slug, c);
  }
  return c;
}

const ARTE = "/arte-juegos/v1/";
const GRANDE = "aprendiz-del-templo";

type Partida = { dia: number; rango: number; nombre: string; lugares: number; total: number };
/** La partida de este teléfono (games/templo/state.ts), para ofrecer seguirla. Los nombres se bajan solo si hay partida. */
function usePartida() {
  const [partida, setPartida] = useState<Partida | null>(null);
  useEffect(() => {
    let viva = true;
    try {
      const s = JSON.parse(localStorage.getItem("templo-partida-v1") || "null");
      if (!s || !(s.ofrendas > 0 || Object.keys(s.built || {}).length > 0 || (s.gen || 1) > 1)) return;
      const rango = Math.max(0, Math.min(4, Number(s.rank) || 0));
      void import("@/games/templo/data")
        .then(({ RANKS, STATIONS }) => viva && setPartida({ dia: Number(s.day) || 1, rango, nombre: RANKS[rango].nombre, lugares: STATIONS.filter((x) => s.built?.[x.id]).length, total: STATIONS.length }))
        .catch(() => null);
    } catch {
      /* sin partida guardada */
    }
    return () => {
      viva = false;
    };
  }, []);
  return partida;
}

/** Entrar a la mesa de alguien con las 6 letras de su sala. */
function Codigo() {
  const [codigo, setCodigo] = useState("");
  const [, ir] = useLocation();
  const listo = limpiarCodigo(codigo);
  return (
    <form className="jg-codigo" onSubmit={(ev) => (ev.preventDefault(), listo && ir(`/juegos/mesa/sala/${listo}`))}>
      <input value={codigo} onChange={(ev) => setCodigo(ev.target.value.toUpperCase().slice(0, 6))} placeholder="¿Te dieron un código?" aria-label="El código de 6 letras de la sala" autoComplete="off" autoCapitalize="characters" data-testid="mesa-codigo" />
      <button type="submit" disabled={!listo}>Entrar</button>
    </form>
  );
}

/** Para buscar sin fijarse en tildes ni mayúsculas. */
const llano = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** La sala en la que estoy, para volver a ella (una partida sin tiempo espera un día). */
function useMiSala() {
  const { sala } = useJuegos();
  const juego = CATALOGO.find((t) => t.id === sala?.mesa);
  return sala && juego && (sala.juego === "mesa" || sala.juego === "vivo") ? { sala, juego } : null;
}
function MiSala({ sala, juego }: NonNullable<ReturnType<typeof useMiSala>>) {
  const m = sala.partida?.juego === "mesa" ? sala.partida.mesa : null;
  const meToca = !!m && m.miAsiento !== null && m.juegan.includes(m.miAsiento);
  const con = sala.miembros.filter((x) => !x.yo).map((x) => x.nombre.replace(/\s*🤖$/u, ""));
  return (
    <li>
      <Link href={`/juegos/mesa/sala/${sala.codigo}`} data-vivo data-toca={meToca || undefined} data-testid="seguir-mi-sala">
        <img src={`${ARTE}${juego.arte}.webp`} alt="" width={56} height={56} />
        <span><small>{meToca ? "Te toca" : sala.estado === "jugando" ? "Tu partida sigue" : sala.estado === "fin" ? "Tu partida terminó" : "Tu sala"}</small><b>{juego.nombre}</b><i translate="no">{con.join(", ")}</i></span>
        <Play aria-hidden="true" />
      </Link>
    </li>
  );
}

function Sala({ inicial }: { inicial: Clase | "todos" }) {
  const { user } = useAuth();
  const { data, aplaudir } = useComunidad();
  const partida = usePartida();
  const salas = useSalasDeAmigos();
  const mia = useMiSala();
  const [ver, setVer] = useState(inicial);
  const [busca, setBusca] = useState("");
  const [medias] = useState(aMedias);
  const [gane] = useState(victorias);
  const diarios = useMemo(() => (ver === "todos" ? [] : losDeHoy(hoy(), ver)), [ver]);
  const carpetas = useRef<HTMLDivElement>(null);
  // la carpeta abierta queda a la vista, aunque la fila no quepa entera
  useEffect(() => {
    const c = carpetas.current, b = c?.querySelector<HTMLElement>("[aria-checked=true]");
    if (c && b) c.scrollTo({ left: b.offsetLeft - c.offsetLeft - (c.clientWidth - b.offsetWidth) / 2, behavior: "auto" });
  }, [ver]);
  const de = (id: string) => CATALOGO.find((t) => t.id === id)!;
  // al buscar se miran todos, estén en la carpeta que estén
  const pide = llano(busca.trim());
  const salen = CATALOGO.filter((t) => (pide ? llano(`${tr(t.nombre)} ${tr(t.texto)} ${t.nombre}`).includes(pide) : ver === "todos" || t.clase === ver));
  return (
    <div className="jg">
      <header className="jg-cabeza">
        <h1>Juegos</h1>
        <p>Contra la computadora, con tu gente en el mismo teléfono o en línea.</p>
      </header>

      {(medias.length > 0 || partida || salas.length > 0 || mia) && (
        <ul className="jg-sigue" aria-label="Para seguir jugando">
          {mia && <MiSala {...mia} />}
          {salas.map((s) => (
            <li key={s.codigo}>
              <Link href={`/juegos/mesa/sala/${s.codigo}`} data-vivo>
                <img src={`${ARTE}${de(s.mesa!)?.arte ?? "patio"}.webp`} alt="" width={56} height={56} />
                <span><small>Te esperan · {s.jugadores} de {s.max}</small><b>{de(s.mesa!)?.nombre}</b><i>Sala de <span translate="no">{s.anfitrion}</span></i></span>
                <Users aria-hidden="true" />
              </Link>
            </li>
          ))}
          {medias.slice(0, 3).map(({ t }) => (
            <li key={t.id}>
              <Link href={`${t.ir}?seguir=1`} data-testid={`seguir-${t.id}`}>
                <img src={`${ARTE}${t.arte}.webp`} alt="" width={56} height={56} />
                <span><small>Seguir jugando</small><b>{t.nombre}</b></span>
                <Play aria-hidden="true" />
              </Link>
            </li>
          ))}
          {partida && (
            <li>
              <Link href={`/juegos/${GRANDE}`} data-testid={`seguir-${GRANDE}`}>
                <img src={`${ARTE}rank${partida.rango}.webp`} alt="" width={56} height={56} />
                <span><small>Seguir jugando</small><b>{de(GRANDE).nombre}</b><i>Día {partida.dia} · {partida.lugares} de {partida.total} lugares</i></span>
                <Play aria-hidden="true" />
              </Link>
            </li>
          )}
        </ul>
      )}

      <section aria-labelledby="jg-todos">
        <h2 id="jg-todos" className="sr-only">Todos los juegos</h2>
        <label className="jg-busca">
          <Search aria-hidden="true" />
          <input type="search" value={busca} onChange={(ev) => setBusca(ev.target.value.slice(0, 40))} placeholder="Buscar un juego" aria-label="Buscar un juego" autoComplete="off" enterKeyHint="search" data-testid="juegos-buscar" />
          {busca && <button type="button" onClick={() => setBusca("")} aria-label="Borrar"><X aria-hidden="true" /></button>}
        </label>
        <div className="jg-clases" ref={carpetas} role="radiogroup" aria-label="Qué juegos ver" hidden={!!pide}>
          <button type="button" role="radio" aria-checked={ver === "todos"} onClick={() => setVer("todos")} data-testid="ver-todos">Todos <small>{CATALOGO.length}</small></button>
          {CLASES.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={ver === c.id} onClick={() => setVer(c.id)} data-testid={`ver-${c.id}`}><img src={`${ARTE}${c.arte}.webp`} alt="" width={34} height={34} />{c.nombre} <small>{CATALOGO.filter((t) => t.clase === c.id).length}</small></button>
          ))}
        </div>
        {diarios.length > 0 && !pide && (
          <div className="jg-hoy">
            <h3>Los de hoy</h3>
            <p>Un tablero nuevo cada día, el mismo para todos.</p>
            <ul>
              {diarios.map(({ t, hecho }) => (
                <li key={t.id}>
                  <Link href={`${t.ir}?hoy`} data-hecho={hecho || undefined} data-testid={`hoy-${t.id}`}>
                    <span><img src={`${ARTE}${t.arte}.webp`} alt="" width={64} height={64} />{hecho && <Check aria-label="Resuelto" />}</span>{t.hoy}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {!salen.length && <p className="jg-nota" role="status">Ningún juego se llama así.</p>}
        <ul className="jg-todos" key={ver}>
          {salen.map((t, i) => (
            <li key={t.id} style={{ "--i": Math.min(i, 11) } as CSSProperties}>
              <Link href={t.ir} data-testid={`juego-${t.id}`}>
                <img src={`${ARTE}${t.arte}.webp`} alt="" width={640} height={640} loading={i < 6 ? "eager" : "lazy"} />
                {t.nuevo ? <em>Nuevo</em> : !!gane[t.id]?.g && <em data-gane title="Tus victorias contra la computadora"><Trophy aria-hidden="true" /> {gane[t.id].g}</em>}
                <span><b>{t.nombre}</b><small>{t.texto}</small></span>
              </Link>
            </li>
          ))}
        </ul>
        <Codigo />
      </section>

      {user && <Tabla juego="todos" titulo="Clasificación de los juegos" />}
      {data && <ComunidadJuegos data={data} aplaudir={aplaudir} />}

      <ul className="jg-notas">
        <li>
          <Wifi aria-hidden="true" />
          <p><b>Livianos.</b> Se descargan una sola vez y corren en tu teléfono: gastan muy pocos datos.</p>
        </li>
        <li>
          <Trophy aria-hidden="true" />
          <p><b>Tabla de los mejores.</b> Inicia sesión y tus puntajes compiten con los de la comunidad.</p>
        </li>
        <li>
          <Users aria-hidden="true" />
          <p><b>Sanos y con propósito.</b> Sin anuncios ni compras; cada partida termina con un versículo.</p>
        </li>
      </ul>
      {!user && <p className="jg-nota">Para jugar en línea con otras personas y entrar a la ciudad necesitas tu cuenta. Todo lo demás se juega sin ella.</p>}
      <p className="jg-mas">¿Qué juego te gustaría ver aquí? Cuéntanos en <Link href="/contacto">Contacto</Link>.</p>
    </div>
  );
}

type Lider = { name: string; score: number; meta?: { rango?: number; jornada?: number; copas?: number } | null } | null;
type Comunidad = {
  juegos: { slug: string; jugando: number; jugadores: number; lider?: Lider; liderSemana?: Lider }[];
  actividad: { id: number; game: string; name: string; text: string; createdAt: string; cheers: number; cheeredByMe: boolean; isMine: boolean }[];
};

function haceRato(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return "ahora";
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  return h < 24 ? `hace ${h} h` : `hace ${Math.round(h / 24)} d`;
}

/** Quién juega ahora, quién va primero y lo último que lograron (se renueva cada minuto). */
function useComunidad() {
  const { user } = useAuth();
  const [data, setData] = useState<Comunidad | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/juegos/comunidad", { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => alive && setData(d))
        .catch(() => null);
    void load();
    const t = setInterval(load, 60000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [user]);
  const aplaudir = async (id: number) => {
    setData((d) => (d ? { ...d, actividad: d.actividad.map((a) => (a.id === id ? { ...a, cheeredByMe: true, cheers: a.cheers + 1 } : a)) } : d));
    try {
      await fetch(`/api/juegos/actividad/${id}/aplauso`, { method: "POST", credentials: "include" });
    } catch {
      /* sin conexión */
    }
  };
  return { data, aplaudir };
}

function ComunidadJuegos({ data, aplaudir }: { data: Comunidad; aplaudir: (id: number) => Promise<void> }) {
  const { user } = useAuth();
  const juego = (slug: string) => GAMES_LIST.find((g) => g.slug === slug);
  const primero = (que: string, l: Lider | undefined, Icono: typeof Medal) =>
    l && (
      <p className="jg-primero">
        <Icono aria-hidden="true" />
        <span>
          <span>{que}</span> <b>{l.name}</b> <small>({l.score.toLocaleString("es-419")})</small>
        </span>
      </p>
    );
  return (
    <section className="jg-comunidad" data-testid="juegos-comunidad">
      <h2>Comunidad de juegos</h2>
      <div className="jg-tablas">
        {/* la tabla del «Atrapa el fuego» de antes se sigue viendo si alguien dejó ahí su récord */}
        {data.juegos.filter((j) => j.slug === GRANDE || j.jugadores > 0).map((j) => (
          <div key={j.slug} className="jg-tabla">
            <img src={`${ARTE}${j.slug === GRANDE ? "rank0" : juego(j.slug)?.arte ?? "narrador"}.webp`} alt="" width={64} height={64} loading="lazy" />
            <div>
              <h3>{juego(j.slug)?.title || j.slug}</h3>
              <p>{j.jugando > 0 ? <>{j.jugando} jugando ahora · {j.jugadores} en la tabla</> : j.jugadores === 0 ? "Sé el primero en la tabla" : `${j.jugadores} ${j.jugadores === 1 ? "persona" : "personas"} en la tabla`}</p>
              {user && primero("1.º esta semana:", j.liderSemana, Medal)}
              {user && primero("1.º de siempre:", j.lider, Trophy)}
            </div>
          </div>
        ))}
      </div>
      {user ? (
        data.actividad.length > 0 && (
          <>
            <h3>Lo último que lograron</h3>
            <ul className="jg-logros">
              {data.actividad.map((a) => (
                <li key={a.id}>
                  <p>
                    <b>{a.name}</b> {a.text} <small>· {juego(a.game)?.title || a.game} · {haceRato(a.createdAt)}</small>
                  </p>
                  <button type="button" disabled={a.cheeredByMe || a.isMine} onClick={() => void aplaudir(a.id)} title={a.isMine ? "Tu logro" : "Aplaudir"} aria-label={a.isMine ? "Tu logro" : "Aplaudir"}>
                    🙌 {a.cheers}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )
      ) : (
        <p className="jg-nota">
          <Link href={loginUrl()}>Inicia sesión</Link> para ver quién va primero, aplaudir los logros de la comunidad y aparecer en las tablas.
        </p>
      )}
    </section>
  );
}

/** Las carpetas que tienen su propia dirección: /juegos/mesa, /juegos/biblia… */
const CARPETAS: Record<string, { clase: Clase; titulo: string }> = {
  mesa: { clase: "mesa", titulo: "Juegos de mesa" },
  mente: { clase: "mente", titulo: "Palabras y mente" },
  arcade: { clase: "arcade", titulo: "Arcade" },
  biblia: { clase: "preguntas", titulo: "De la Biblia" },
  preguntas: { clase: "preguntas", titulo: "De la Biblia" },
  aventura: { clase: "aventura", titulo: "Aventura" },
};

export default function JuegosPage() {
  useChispa();
  const [enJuego, params] = useRoute<{ slug: string }>("/juegos/:slug");
  const carpeta = enJuego && Object.hasOwn(CARPETAS, params!.slug) ? CARPETAS[params!.slug] : null;
  const isGame = enJuego && !carpeta;
  const game = isGame ? findGame(params?.slug) : undefined;

  useEffect(() => {
    document.title = game ? `${game.title} · Juegos · Avivando el Fuego` : carpeta ? `${carpeta.titulo} · Juegos · Avivando el Fuego` : "Juegos · Avivando el Fuego";
  }, [game, carpeta]);

  if (isGame && !game) {
    return (
      <Layout>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="mb-2 text-2xl font-bold">Ese juego no existe</h1>
          <Button asChild variant="outline">
            <Link href="/juegos">Ver los juegos</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  if (!game) {
    return (
      <Layout>
        <Sala key={carpeta?.clase ?? "todos"} inicial={carpeta?.clase ?? "todos"} />
        <AvisosDeJuegos />
      </Layout>
    );
  }

  const Custom = lazyGame(game);
  return (
    <Layout>
      <div className={`mx-auto px-3 py-3 sm:py-5 ${Custom ? "max-w-6xl" : "max-w-3xl"}`}>
        <div className="jg-titulo">
          <Link href="/juegos">
            <ArrowLeft aria-hidden="true" /> Juegos
          </Link>
          <h1>{game.title}</h1>
        </div>
        {Custom && (
          <Suspense
            fallback={
              <div className="flex h-[60vh] items-center justify-center rounded-3xl bg-[#1a0f20] text-amber-100">
                <Loader2 className="mr-2 h-6 w-6 animate-spin" /> Preparando el juego…
              </div>
            }
          >
            <Custom game={game} />
          </Suspense>
        )}
      </div>
    </Layout>
  );
}
