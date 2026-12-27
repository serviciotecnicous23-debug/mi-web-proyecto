/**
 * Juegos: la sala (/juegos) y cada juego (/juegos/:slug). Se juegan en el navegador, sin
 * descargar nada; los puntajes de quien inicia sesión entran a la tabla de los mejores.
 *
 * La sala (26-dic-2026) va con arte pintado (docs/arte-de-los-juegos.md): de portada el juego grande, con la partida de este
 * teléfono para seguirla; lo que hay dentro, los demás juegos y la comunidad.
 */
import { Suspense, lazy, useEffect, useState, type ComponentType, type LazyExoticComponent } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Loader2, Medal, Play, Trophy, Users, Wifi } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { portadaMesa } from "@/games/mesa/portadas";
import { loginUrl } from "@/lib/login-redirect";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { GameShell, readBest } from "@/components/games/GameShell";
import { GAMES_LIST, findGame, type GameDef } from "@/games/registry";
import { AvisosDeJuegos } from "@/games/mesa/avisos";
import "./juegos.css";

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

/** Lo que hay dentro del juego grande (la ciudad y lo que se juega con otros piden cuenta). */
const DENTRO = [
  { arte: "sabio", ir: "/juegos/quien-es-sabio", titulo: "¿Quién es sabio?", texto: "El gran concurso de la Biblia: solo, en duelo o en grupo." },
  { arte: "ciudad", ir: "/juegos/aprendiz-del-templo?ir=ciudad", titulo: "Jerusalén en línea", texto: "Tu casa, tu huerto, el mercado y vecinos de verdad." },
];

/** Algunos de los juegos de mesa (todos, en /juegos/mesa). */
const DE_MESA = [
  { id: "ajedrez", nombre: "Ajedrez" },
  { id: "domino", nombre: "Dominó" },
  { id: "parchis", nombre: "Parchís" },
  { id: "damas", nombre: "Damas" },
  { id: "loteria", nombre: "Lotería bíblica" },
  { id: "escaleras", nombre: "Escaleras de Jacob" },
];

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

function Sala() {
  const { user } = useAuth();
  const { data, aplaudir } = useComunidad();
  const partida = usePartida();
  const grande = findGame(GRANDE)!;
  const jugando = data?.juegos.find((j) => j.slug === GRANDE)?.jugando ?? 0;
  return (
    <div className="jg">
      <header className="jg-cabeza">
        <h1>Juegos</h1>
        <p>Juegos cristianos para disfrutar y aprender. Se juegan aquí mismo, en el celular o la computadora, sin descargar nada.</p>
      </header>

      <Link href={`/juegos/${GRANDE}`} className="jg-portada" data-testid={`card-game-${GRANDE}`}>
        <picture>
          <source media="(min-width: 720px)" srcSet={`${ARTE}templo-ancho.webp`} />
          <img src={`${ARTE}templo-alto.webp`} alt="" width={800} height={1169} />
        </picture>
        <div className="jg-portada-pie">
          {jugando > 0 && (
            <p className="jg-vivo">
              <i aria-hidden="true" />
              <span>{jugando} jugando ahora</span>
            </p>
          )}
          <p className="jg-lema">{grande.tagline}</p>
          <h2>{grande.title}</h2>
          {partida ? (
            <div className="jg-partida">
              <img src={`${ARTE}rank${partida.rango}.webp`} alt="" width={56} height={56} />
              <div>
                <b>{partida.nombre}</b>
                <p>
                  <span>Día {partida.dia}</span> · <span>{partida.lugares} de {partida.total} lugares restaurados</span>
                </p>
                <span className="jg-barra" aria-hidden="true">
                  <i style={{ width: `${Math.round((partida.lugares / partida.total) * 100)}%` }} />
                </span>
              </div>
            </div>
          ) : (
            <p className="jg-portada-texto">Recibe las ofrendas del pueblo, mantén vivo el fuego del altar y restaura la casa de Jehová.</p>
          )}
          <span className="jg-jugar">
            <Play aria-hidden="true" /> {partida ? "Continuar" : "Jugar"}
          </span>
        </div>
      </Link>

      <section aria-labelledby="jg-mesa">
        <div className="jg-fila">
          <h2 id="jg-mesa">Juegos de mesa</h2>
          <Link href="/juegos/mesa" data-testid="link-juegos-de-mesa">Ver todos</Link>
        </div>
        <p className="jg-nota">Contra la computadora, en el mismo teléfono o en línea.</p>
        <ul className="jg-mesas">
          {DE_MESA.map((m) => (
            <li key={m.id}>
              <Link href={`/juegos/mesa/${m.id}`}>
                <img src={`${ARTE}${portadaMesa(m.id)}.webp`} alt="" width={480} height={480} loading="lazy" />
                <b>{m.nombre}</b>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="jg-dentro">
        <h2 id="jg-dentro">Lo que hay dentro</h2>
        <ul className="jg-dentro">
          {DENTRO.map((d) => (
            <li key={d.arte}>
              <Link href={d.ir}>
                <img src={`${ARTE}${d.arte}.webp`} alt="" width={960} height={540} loading="lazy" />
                <h3>{d.titulo}</h3>
                <p>{d.texto}</p>
              </Link>
            </li>
          ))}
        </ul>
        {!user && <p className="jg-nota">Para entrar a la ciudad y jugar con otras personas necesitas tu cuenta.</p>}
      </section>

      {GAMES_LIST.filter((g) => g.slug !== GRANDE).map((g) => (
        <OtroJuego key={g.slug} g={g} />
      ))}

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
      <p className="jg-mas">¿Qué juego te gustaría ver aquí? Cuéntanos en <Link href="/contacto">Contacto</Link>.</p>
    </div>
  );
}

function OtroJuego({ g }: { g: GameDef }) {
  const [mejor] = useState(() => readBest(g.slug));
  return (
    <Link href={`/juegos/${g.slug}`} className="jg-otro" data-testid={`card-game-${g.slug}`}>
      {g.arte && <img src={`${ARTE}${g.arte}.webp`} alt="" width={960} height={540} loading="lazy" />}
      <div>
        <h2>{g.title}</h2>
        <p>{g.description}</p>
        {mejor > 0 && (
          <p className="jg-mejor">
            <Trophy aria-hidden="true" />
            <span>Tu mejor puntaje: <b>{mejor.toLocaleString("es-419")}</b></span>
          </p>
        )}
        <span className="jg-jugar">
          <Play aria-hidden="true" /> Jugar
        </span>
      </div>
    </Link>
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
        {data.juegos.map((j) => (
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

export default function JuegosPage() {
  const [isGame, params] = useRoute<{ slug: string }>("/juegos/:slug");
  const game = isGame ? findGame(params?.slug) : undefined;

  useEffect(() => {
    document.title = game ? `${game.title} · Juegos · Avivando el Fuego` : "Juegos · Avivando el Fuego";
  }, [game]);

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
        <Sala />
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
        {Custom ? (
          <Suspense
            fallback={
              <div className="flex h-[60vh] items-center justify-center rounded-3xl bg-[#1a0f20] text-amber-100">
                <Loader2 className="mr-2 h-6 w-6 animate-spin" /> Preparando el juego…
              </div>
            }
          >
            <Custom game={game} />
          </Suspense>
        ) : (
          <GameShell game={game} />
        )}
      </div>
    </Layout>
  );
}
