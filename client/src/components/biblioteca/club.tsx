// El club de lectura: la racha, los desafíos de hoy (se cumplen solos), lo que se lee en grupo, el versículo de la semana, las
// reflexiones y las insignias. Todo lo que cuenta lo decide el servidor (server/club.ts).
import { useEffect, useRef, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { BookOpen, Brain, CalendarCheck2, Check, ChevronDown, ChevronRight, Crown, Flame, HandHeart, Heart, Loader2, MessageCircle, PenLine, Plus, Send, StickyNote, Target, Trash2, Trophy, UsersRound, type LucideIcon } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { useLocation } from "wouter";
import { Campo, Cargando, Elegir, Linea, Parrafo, Vacio, VentanaLado } from "@/components/admin/campos";
import { useConfirmar } from "@/components/confirmar";
import { RichText } from "@/components/media/RichText";
import { Moderar } from "@/components/moderacion/moderar";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";
import { useCheckMemoryVerse, useClubSummary, useCreateChallenge, useEndChallenge, useJoinChallenge } from "@/hooks/use-club";
import { useToast } from "@/hooks/use-toast";
import { useCreateReadingClubComment, useCreateReadingClubPost, useDeleteReadingClubComment, useDeleteReadingClubPost, useReadingClubComments, useReadingClubLikedPosts, useReadingClubPosts, useToggleReadingClubPostLike, useWhatsappLink } from "@/hooks/use-users";
import { useIdioma } from "@/idioma/contexto";
// Fechas en la lengua de la página (empieza en español): ver idioma/fechas.ts.
import { localeFechas } from "@/idioma/fechas";
import { isAdminRole } from "@/lib/utils";
import { BIBLE_BOOK_CHAPTERS, bibleBookLabel } from "@shared/bible";
import { CHALLENGE_PRESETS, CLUB_BADGES, addDays, type ClubBadgeType, type ClubChallengeSummary, type ClubSummary, type DailyChallengeId } from "@shared/club";
import { IDIOMA_ORIGINAL } from "@shared/idioma";
import { LIBROS, cuantosCapitulos, type Capitulo } from "@shared/lectura";
import { useMarcas, type Abrir } from "./datos";
import { VentanaMarcas } from "./marcas";
import { Semana, fechaLarga } from "./planes-piezas";

type AlAbrir = { alAbrir: (a: Abrir) => void };
type Autor = { username?: string; displayName?: string | null; avatarUrl?: string | null } | null | undefined;
type Reflexion = { id: number; userId: number; book: string; chapter: number; content: string; createdAt: string | null; user?: Autor; likeCount?: number; commentCount?: number };
type Comentario = { id: number; userId: number; content: string; createdAt: string | null; user?: Autor };

const nombreDe = (u: Autor) => u?.displayName || u?.username || "Miembro";
const hace = (f?: string | null) => (f ? formatDistanceToNow(new Date(f), { addSuffix: true, locale: localeFechas }) : "");

export function Cara({ u, tam = 40 }: { u: Autor; tam?: number }) {
  const nombre = nombreDe(u);
  return <span className="bi-cara" style={{ width: tam, height: tam, fontSize: tam * 0.36 }} aria-hidden="true">{u?.avatarUrl ? <img src={u.avatarUrl} alt="" loading="lazy" /> : nombre.split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toUpperCase()}</span>;
}

export function Club({ alAbrir }: AlAbrir) {
  const { data: s, isPending, refetch } = useClubSummary();
  const { data: whatsapp } = useWhatsappLink();
  const { data: marcas = [] } = useMarcas(true);
  const [notas, setNotas] = useState(false);
  const [escribe, setEscribe] = useState(false);
  const versiculo = useRef<HTMLElement>(null);
  if (isPending) return <Cargando que="el club" />;
  if (!s) return <Vacio icono={UsersRound}><b>No se pudo abrir el club</b><button type="button" className="bi-mas" onClick={() => void refetch()}>Probar otra vez</button></Vacio>;
  const mias = marcas.filter((m) => m.tipo === "nota").length;
  return (
    <div className="space-y-5">
      <Racha s={s} alAbrir={alAbrir} />
      <DeHoy s={s} alAbrir={alAbrir} alIr={(a) => (a === "compartir" ? setEscribe(true) : versiculo.current?.scrollIntoView({ behavior: "smooth", block: "center" }))} />
      <Desafios s={s} alAbrir={alAbrir} />
      <Versiculo key={s.memoryVerse.week} s={s} alAbrir={alAbrir} caja={versiculo} />
      <Reflexiones alAbrir={alAbrir} alEscribir={() => setEscribe(true)} />
      <Insignias s={s} />
      <button type="button" className="ps-tarjeta bi-fila" onClick={() => setNotas(true)} data-testid="club-diario">
        <i aria-hidden="true"><StickyNote /></i>
        <span><b>Mi diario espiritual</b><small>{mias === 0 ? "Toca un versículo en la Biblia y escribe una nota: solo tú la ves." : mias === 1 ? "1 nota, solo tuya" : `${mias} notas, solo tuyas`}</small></span>
        <ChevronRight aria-hidden="true" />
      </button>
      {whatsapp?.link && (
        <a href={whatsapp.link} target="_blank" rel="noopener noreferrer" className="ps-tarjeta bi-fila" data-testid="link-club-whatsapp">
          <i aria-hidden="true" data-whatsapp=""><SiWhatsapp /></i>
          <span><b>Grupo de WhatsApp del club</b><small>Para animarse entre semana fuera de la web.</small></span>
          <ChevronRight aria-hidden="true" />
        </a>
      )}
      {notas && <VentanaMarcas marcas={marcas} soloNotas alAbrir={alAbrir} alCerrar={() => setNotas(false)} />}
      {escribe && <VentanaReflexion lugar={{ libro: s.suggested.book, capitulo: s.suggested.chapter }} alCerrar={() => setEscribe(false)} />}
    </div>
  );
}

function Racha({ s, alAbrir }: { s: ClubSummary } & AlAbrir) {
  const { streak: r, suggested: toca } = s;
  return (
    <section className="bi-sigue bi-racha" data-testid="club-racha">
      <Flame aria-hidden="true" />
      <div>
        <small>Tu racha</small>
        <h2><b data-testid="text-streak">{r.current}</b><span>{r.current === 1 ? "día seguido" : "días seguidos"}</span></h2>
        <p>{r.readToday ? "Hoy ya leíste. ¡Bien hecho!" : r.current > 0 ? "Lee hoy para mantener tu racha." : "Empieza hoy tu racha de lectura."}</p>
      </div>
      <Semana s={s}><Trophy aria-hidden="true" /><b>{`Tu mejor racha: ${r.best}`}</b></Semana>
      <button type="button" onClick={() => alAbrir({ libro: toca.book, capitulo: toca.chapter })} data-testid="button-read-suggested"><BookOpen aria-hidden="true" /><span>Leer <span>{`${bibleBookLabel(toca.book)} ${toca.chapter}`}</span></span></button>
      <p className="bi-racha-pie"><span>{toca.reason}</span><span>{s.totalChapters === 1 ? "1 capítulo leído" : `${s.totalChapters} capítulos leídos`}</span></p>
    </section>
  );
}

const DE_RETO: Record<DailyChallengeId, [LucideIcon, string]> = { leer: [BookOpen, "Leer"], desafio: [UsersRound, "Leer"], reflexion: [StickyNote, "Ir a la Biblia"], compartir: [PenLine, "Escribir"], orar: [HandHeart, "Ir al muro"], versiculo: [Brain, "Practicar"] };

function DeHoy({ s, alAbrir, alIr }: { s: ClubSummary; alIr: (a: "compartir" | "versiculo") => void } & AlAbrir) {
  const [, navegar] = useLocation();
  const listos = s.daily.filter((d) => d.done).length;
  const delDesafio = s.challenges.flatMap((c) => (c.joined && c.status === "activo" ? c.todayReading : [])).find((r) => !r.read);
  const hacer = (id: DailyChallengeId) => {
    if (id === "compartir" || id === "versiculo") return alIr(id);
    if (id === "orar") return navegar("/oracion");
    const t = (id === "desafio" && delDesafio) || s.suggested;
    alAbrir({ libro: t.book, capitulo: t.chapter });
  };
  return (
    <section className="ps-tarjeta bi-retos" aria-labelledby="club-hoy">
      <div className="pa-titulo"><i aria-hidden="true"><Target /></i><h2 id="club-hoy">Desafíos de hoy</h2><span data-testid="badge-daily-progress">{`${listos} de ${s.daily.length}`}</span></div>
      <span className="pa-barra" aria-hidden="true"><span style={{ width: `${(100 * listos) / s.daily.length}%` }} /></span>
      <ul>
        {s.daily.map((d) => {
          const [Icono, boton] = DE_RETO[d.id];
          return (
            <li key={d.id} data-hecho={d.done || undefined} data-testid={`daily-${d.id}`}>
              <button type="button" disabled={d.done} onClick={() => hacer(d.id)}>
                <i aria-hidden="true">{d.done ? <Check /> : <Icono />}</i>
                <span><b>{d.title}</b><small>{d.done ? "Completado" : d.desc}</small></span>
                {!d.done && <em>{boton}</em>}
              </button>
            </li>
          );
        })}
      </ul>
      {listos === s.daily.length && <p className="bi-logrado"><Trophy aria-hidden="true" />¡Completaste todos los desafíos de hoy!</p>}
    </section>
  );
}

/* ---- leer en grupo */
function Desafios({ s, alAbrir }: { s: ClubSummary } & AlAbrir) {
  const [creando, setCreando] = useState(false);
  const { chaptersThisWeek: capitulos, readersThisWeek: lectores } = s.community;
  return (
    <section className="space-y-3" aria-labelledby="club-desafios">
      <div className="bi-encabeza">
        <h2 id="club-desafios" className="ig-h2">Desafíos del club</h2>
        {s.canCreateChallenges && <button type="button" className="ps-suave" onClick={() => setCreando(true)} data-testid="button-new-challenge"><Plus aria-hidden="true" />Crear desafío</button>}
      </div>
      {!s.challenges.length && <Vacio icono={UsersRound}><b>Todavía no hay desafíos</b>{s.canCreateChallenges ? "Crea el primero y lean juntos un libro de la Biblia." : "Pronto el ministerio lanzará uno para leer juntos."}</Vacio>}
      {s.challenges.map((c) => <Desafio key={c.id} c={c} alAbrir={alAbrir} />)}
      {capitulos > 0 && <p className="bi-pie text-center"><span>{capitulos === 1 ? "Esta semana la comunidad leyó 1 capítulo" : `Esta semana la comunidad leyó ${capitulos} capítulos`}</span> <span>{lectores === 1 ? "(1 lector)" : `(${lectores} lectores)`}</span></p>}
      {creando && <VentanaDesafio hoy={s.today} alCerrar={() => setCreando(false)} />}
    </section>
  );
}

function Desafio({ c, alAbrir }: { c: ClubChallengeSummary } & AlAbrir) {
  const { toast } = useToast();
  const unirse = useJoinChallenge();
  const terminar = useEndChallenge();
  const { pedir, ventana } = useConfirmar();
  const [van, setVan] = useState(false);
  const pct = c.totalChapters ? Math.round((100 * c.myCompleted) / c.totalChapters) : 0;
  const faltan = Math.max(0, c.expectedByToday - c.myCompleted);
  const cambiar = () => unirse.mutate({ id: c.id, join: !c.joined }, {
    onSuccess: () => toast({ title: c.joined ? "Saliste del desafío" : "¡Te uniste al desafío!", description: c.title }),
    onError: () => toast({ title: "No se pudo actualizar", variant: "destructive" }),
  });
  return (
    <article className="ps-tarjeta bi-desafio" data-testid={`challenge-${c.id}`}>
      <header>
        <h3>{c.title}</h3>
        <span className="bi-chip" data-tono={c.status === "activo" ? "bien" : "normal"}>{c.status === "proximo" ? <span>Empieza el <span>{fechaLarga(c.startDate)}</span></span> : c.status === "terminado" ? "Terminado" : `Día ${c.dayNumber} de ${c.totalDays}`}</span>
      </header>
      {c.description && <p>{c.description}</p>}
      <p className="bi-datos"><span>{`${c.totalChapters} capítulos`}</span><span>{c.chaptersPerDay === 1 ? "1 por día" : `${c.chaptersPerDay} por día`}</span><span>Hasta el <span>{fechaLarga(c.endDate)}</span></span></p>
      {c.joined && (
        <div className="bi-avance">
          <p><b>{`${c.myCompleted} de ${c.totalChapters} leídos`}</b>{c.status === "activo" && <span className="bi-chip" data-tono={faltan ? "falta" : "bien"}>{!faltan ? "Vas al día" : faltan === 1 ? "Te falta 1 capítulo" : `Te faltan ${faltan} capítulos`}</span>}</p>
          <span className="pa-barra" role="img" aria-label={`Vas por el ${pct} %`}><span style={{ width: `${pct}%` }} /></span>
        </div>
      )}
      {c.status === "activo" && c.todayReading.length > 0 && (
        <div className="bi-lecturas">
          <h4>Lectura de hoy</h4>
          {c.todayReading.map((r) => <button key={`${r.book}${r.chapter}`} type="button" data-leido={r.read || undefined} onClick={() => alAbrir({ libro: r.book, capitulo: r.chapter })}>{r.read ? <Check aria-hidden="true" /> : <BookOpen aria-hidden="true" />}{`${bibleBookLabel(r.book)} ${r.chapter}`}</button>)}
        </div>
      )}
      {c.memberCount > 0 && (
        <div className="bi-van">
          <button type="button" aria-expanded={van} onClick={() => setVan(!van)}>
            <span className="ps-caras">{c.members.slice(0, 5).map((m) => <Cara key={m.userId} u={m} tam={30} />)}</span>
            <span><b>{c.memberCount === 1 ? "1 participante" : `${c.memberCount} participantes`}</b><small>{c.membersReadToday === 0 ? "Hoy nadie ha leído todavía" : c.membersReadToday === 1 ? "1 leyó hoy" : `${c.membersReadToday} leyeron hoy`}</small></span>
            <ChevronDown aria-hidden="true" />
          </button>
          {van && (
            <ul>
              {c.members.map((m) => (
                <li key={m.userId}><Cara u={m} tam={34} /><span><b translate="no">{nombreDe(m)}</b><span className="pa-barra" aria-hidden="true"><span style={{ width: `${(100 * m.completed) / c.totalChapters}%` }} /></span></span><small>{`${m.completed} de ${c.totalChapters}`}</small>{m.readToday && <i title="Leyó hoy"><Flame aria-label="Leyó hoy" /></i>}</li>
              ))}
              {c.memberCount > c.members.length && <li className="bi-pie">{`Y ${c.memberCount - c.members.length} más`}</li>}
            </ul>
          )}
        </div>
      )}
      {c.status !== "terminado" && (
        <div className="bi-botones">
          <button type="button" className={c.joined ? "ps-suave" : "ps-boton"} onClick={cambiar} disabled={unirse.isPending} data-testid={`button-join-${c.id}`}>{unirse.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}{c.joined ? "Salir del desafío" : "Unirme"}</button>
          {c.canManage && <button type="button" className="ps-suave" data-tono="mal" onClick={() => pedir({ titulo: "¿Terminar este desafío?", detalle: `«${c.title}» deja de verse en el club. Lo que cada uno leyó sigue contando en su racha.`, boton: "Terminar", accion: () => terminar.mutate(c.id, { onSuccess: () => toast({ title: "Desafío terminado" }) }) })}>Terminarlo</button>}
        </div>
      )}
      {ventana}
    </article>
  );
}

function VentanaDesafio({ hoy, alCerrar }: { hoy: string; alCerrar: () => void }) {
  const { toast } = useToast();
  const crear = useCreateChallenge();
  const [cual, setCual] = useState<string>(CHALLENGE_PRESETS[0].id);
  const [libro, setLibro] = useState("Juan");
  const [x, setX] = useState<{ titulo: string; detalle: string; alDia: string; empieza: string }>({ titulo: CHALLENGE_PRESETS[0].title, detalle: CHALLENGE_PRESETS[0].description, alDia: "1", empieza: hoy });
  const [avisar, setAvisar] = useState(true);
  const listo = CHALLENGE_PRESETS.find((p) => p.id === cual);
  const total = cuantosCapitulos(listo ? listo.books : [libro]);
  const dias = Math.ceil(total / Number(x.alDia));
  const pon = (c: keyof typeof x) => (v: string) => setX((a) => ({ ...a, [c]: v }));
  const deLibro = (l: string, alDia: string) => `${bibleBookLabel(l)} en ${Math.ceil((BIBLE_BOOK_CHAPTERS[l] ?? 1) / Number(alDia))} días`;
  const elegir = (id: string) => {
    setCual(id);
    const p = CHALLENGE_PRESETS.find((y) => y.id === id);
    setX((a) => (p ? { ...a, titulo: p.title, detalle: p.description, alDia: String(p.chaptersPerDay) } : { ...a, titulo: deLibro(libro, "1"), detalle: "", alDia: "1" }));
  };
  return (
    <VentanaLado titulo="Nuevo desafío del club" detalle="Lo que lee cada uno se cuenta solo" icono={Trophy} alCerrar={alCerrar} testId="ventana-desafio">
      {(cerrar) => ({
        cuerpo: (
          <>
            <div className="ps-tarjeta space-y-3">
              <Campo id="desafio-cual" nombre="Qué van a leer"><Elegir id="desafio-cual" valor={cual} alCambiar={elegir} testId="select-challenge-preset">{CHALLENGE_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}<option value="libro">Un libro a elección…</option></Elegir></Campo>
              {!listo && <Campo id="desafio-libro" nombre="Libro"><Elegir id="desafio-libro" valor={libro} alCambiar={(l) => { setLibro(l); pon("titulo")(deLibro(l, x.alDia)); }} testId="desafio-libro">{LIBROS.map((l) => <option key={l} value={l}>{bibleBookLabel(l)}</option>)}</Elegir></Campo>}
              <Campo id="desafio-titulo" nombre="Título" valor={x.titulo} tope={120}><Linea id="desafio-titulo" valor={x.titulo} alCambiar={pon("titulo")} testId="desafio-titulo" tope={120} /></Campo>
              <Campo id="desafio-detalle" nombre="Para animar" opcional valor={x.detalle} tope={500}><Parrafo id="desafio-detalle" valor={x.detalle} alCambiar={pon("detalle")} testId="desafio-detalle" tope={500} lineas={2} /></Campo>
            </div>
            <div className="ps-tarjeta space-y-3">
              <div className="ca-dos">
                <Campo id="desafio-empieza" nombre="Qué día empieza"><Linea id="desafio-empieza" tipo="date" valor={x.empieza} alCambiar={pon("empieza")} testId="desafio-empieza" /></Campo>
                <Campo id="desafio-al-dia" nombre="Capítulos por día"><Elegir id="desafio-al-dia" valor={x.alDia} alCambiar={(v) => { pon("alDia")(v); if (!listo) pon("titulo")(deLibro(libro, v)); }} testId="desafio-al-dia">{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</Elegir></Campo>
              </div>
              <div className="ca-si">
                <label htmlFor="desafio-avisar"><b>Avisar a los miembros</b><small>En la campana de la web. No se envían correos.</small></label>
                <Switch id="desafio-avisar" checked={avisar} onCheckedChange={setAvisar} />
              </div>
            </div>
            <dl className="bi-cuentas">
              <div><dt>Capítulos</dt><dd>{total}</dd></div>
              <div><dt>Días</dt><dd>{dias}</dd></div>
              {x.empieza && <div data-ancho=""><dt>Terminan el</dt><dd>{fechaLarga(addDays(x.empieza, dias - 1))}</dd></div>}
            </dl>
          </>
        ),
        pie: <button type="button" className="ps-boton w-full" disabled={crear.isPending || x.titulo.trim().length < 3 || !x.empieza} data-testid="button-create-challenge" onClick={() => crear.mutate({
          title: x.titulo.trim(), description: x.detalle.trim() || undefined, presetId: listo?.id, books: listo ? undefined : [libro], chaptersPerDay: Number(x.alDia), startDate: x.empieza, notifyAll: avisar,
        }, {
          onSuccess: () => { toast({ title: "Desafío creado", description: avisar ? "Se avisó a los miembros en la campana." : undefined }); cerrar(); },
          onError: (e: any) => toast({ title: "No se pudo crear", description: String(e?.message ?? "").replace(/^\d+:\s*/, ""), variant: "destructive" }),
        })}>{crear.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}Crear desafío</button>,
      })}
    </VentanaLado>
  );
}

/* ---- el versículo de la semana: el servidor comprueba las palabras */
function Versiculo({ s, alAbrir, caja }: { s: ClubSummary; caja: React.RefObject<HTMLElement | null> } & AlAbrir) {
  const v = s.memoryVerse;
  const { info } = useIdioma();
  const comprobar = useCheckMemoryVerse();
  const [palabras, setPalabras] = useState<string[]>(() => Array(v.blankCount).fill(""));
  const [mal, setMal] = useState<number[]>([]);
  return (
    <section ref={caja} className="ps-tarjeta bi-memoria" aria-labelledby="club-versiculo" data-testid="club-versiculo">
      <div className="pa-titulo"><i aria-hidden="true"><Brain /></i><h2 id="club-versiculo">Versículo de la semana</h2><button type="button" className="bi-mas" onClick={() => alAbrir({ libro: v.book, capitulo: v.chapter })}>{v.ref}</button></div>
      {v.done ? (
        <><q translate="no">{v.fullText}</q><p className="bi-logrado"><Check aria-hidden="true" />Lo completaste esta semana. El lunes llega uno nuevo.</p></>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); comprobar.mutate(palabras, { onSuccess: (r) => setMal(r.correct ? [] : r.wrong) }); }}>
          {/* se memoriza en español (la Reina-Valera 1960): el servidor compara las palabras en español */}
          {info.codigo !== IDIOMA_ORIGINAL && <p className="bi-pie" data-testid="versiculo-en-espanol">El versículo de la semana se memoriza en español, como en la Reina-Valera 1960.</p>}
          <p translate="no">
            {v.parts.map((x, i) => typeof x === "string" ? <span key={i}>{x}</span> : (
              <input key={i} value={palabras[x.blank] ?? ""} onChange={(e) => { const t = e.target.value; setPalabras((a) => a.map((y, j) => (j === x.blank ? t : y))); setMal((a) => a.filter((j) => j !== x.blank)); }}
                aria-label={`Palabra ${x.blank + 1} de ${v.blankCount}`} aria-invalid={mal.includes(x.blank)} style={{ width: `${Math.max(4, v.blankLengths[x.blank] ?? 6) + 3}ch` }} autoCapitalize="off" autoComplete="off" spellCheck={false} />
            ))}
          </p>
          {mal.length > 0 && <p className="bi-revisa" role="status">{mal.length === 1 ? "Revisa la palabra marcada." : "Revisa las palabras marcadas."} <button type="button" onClick={() => alAbrir({ libro: v.book, capitulo: v.chapter })}>Releer el capítulo</button></p>}
          <button type="submit" className="ps-boton" disabled={comprobar.isPending || palabras.some((p) => !p.trim())} data-testid="button-check-verse">{comprobar.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}Comprobar</button>
        </form>
      )}
    </section>
  );
}

/* ---- las reflexiones */
function Reflexiones({ alAbrir, alEscribir }: { alEscribir: () => void } & AlAbrir) {
  const { user } = useAuth();
  const { data, isPending } = useReadingClubPosts();
  const { data: gustan = [] } = useReadingClubLikedPosts();
  const gustar = useToggleReadingClubPostLike();
  const borrar = useDeleteReadingClubPost();
  const { pedir, ventana } = useConfirmar();
  const [abierta, setAbierta] = useState<number | null>(null);
  const [cuantas, setCuantas] = useState(10);
  const todas = (data ?? []) as Reflexion[];
  const mias = new Set((gustan as (number | { postId: number })[]).map((g) => (typeof g === "number" ? g : g.postId)));
  return (
    <section className="space-y-3" aria-labelledby="club-reflexiones">
      <div className="bi-encabeza">
        <h2 id="club-reflexiones" className="ig-h2">Reflexiones del club</h2>
        <button type="button" className="ps-suave" onClick={alEscribir} data-testid="club-escribir"><PenLine aria-hidden="true" />Escribir</button>
      </div>
      {isPending ? <Cargando que="las reflexiones" /> : !todas.length && <Vacio icono={MessageCircle}><b>Todavía no hay reflexiones</b>Cuenta en pocas palabras lo que Dios te habló en un capítulo.</Vacio>}
      {todas.slice(0, cuantas).map((p) => {
        const mia = p.userId === user?.id;
        return (
          <article key={p.id} className="ps-tarjeta bi-post" data-testid={`club-post-${p.id}`}>
            <header>
              <Cara u={p.user} />
              <span><b translate="no">{nombreDe(p.user)}</b><small>{hace(p.createdAt)}</small></span>
              <button type="button" className="bi-chip" onClick={() => alAbrir({ libro: p.book, capitulo: p.chapter })}><BookOpen aria-hidden="true" />{`${bibleBookLabel(p.book)} ${p.chapter}`}</button>
            </header>
            <RichText text={p.content} compact maxEmbeds={1} />
            <footer>
              <button type="button" aria-pressed={mias.has(p.id)} onClick={() => gustar.mutate(p.id)} aria-label={mias.has(p.id) ? "Ya no me gusta" : "Me gusta"}><Heart aria-hidden="true" />{!!p.likeCount && p.likeCount}</button>
              <button type="button" aria-expanded={abierta === p.id} onClick={() => setAbierta(abierta === p.id ? null : p.id)}><MessageCircle aria-hidden="true" />{p.commentCount ? p.commentCount : "Comentar"}</button>
              {user && !mia && <Moderar tipo="club" id={p.id} userId={p.userId} autor={p.user as never} className="ml-auto" boton="text-xs min-h-9" />}
              {(mia || isAdminRole(user?.role)) && <button type="button" data-tono="borrar" aria-label="Borrar la reflexión" onClick={() => pedir({ titulo: "¿Borrar esta reflexión?", detalle: "Se borra con sus comentarios. No se puede deshacer.", boton: "Borrar", accion: () => borrar.mutate(p.id) })}><Trash2 aria-hidden="true" /></button>}
            </footer>
            {abierta === p.id && <Comentarios de={p.id} />}
          </article>
        );
      })}
      {todas.length > cuantas && <button type="button" className="ps-suave w-full" onClick={() => setCuantas(cuantas + 10)}>Ver más reflexiones</button>}
      {ventana}
    </section>
  );
}

function Comentarios({ de }: { de: number }) {
  const { user } = useAuth();
  const { data, isPending } = useReadingClubComments(de);
  const crear = useCreateReadingClubComment();
  const borrar = useDeleteReadingClubComment();
  const [texto, setTexto] = useState("");
  return (
    <div className="bi-comentarios">
      {isPending && <Cargando que="los comentarios" />}
      {((data ?? []) as Comentario[]).map((c) => (
        <div key={c.id}>
          <Cara u={c.user} tam={30} />
          <div>
            <p><b translate="no">{nombreDe(c.user)}</b><small>{hace(c.createdAt)}</small></p>
            <RichText text={c.content} compact maxEmbeds={1} />
            {user && c.userId !== user.id && <Moderar tipo="club-comentario" id={c.id} userId={c.userId} autor={c.user as never} boton="text-[11px] min-h-8" />}
            {(c.userId === user?.id || isAdminRole(user?.role)) && <button type="button" disabled={borrar.isPending} onClick={() => borrar.mutate({ id: c.id, postId: de })}>Borrar</button>}
          </div>
        </div>
      ))}
      <form onSubmit={(e) => { e.preventDefault(); if (texto.trim()) crear.mutate({ postId: de, content: texto.trim() }, { onSuccess: () => setTexto("") }); }}>
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribe un comentario…" maxLength={1000} aria-label="Comentario" />
        <button type="submit" disabled={!texto.trim() || crear.isPending} aria-label="Enviar comentario"><Send aria-hidden="true" /></button>
      </form>
    </div>
  );
}

/** Escribir una reflexión para el club; también se abre al terminar un capítulo en el lector. */
export function VentanaReflexion({ lugar, alCerrar }: { lugar: Capitulo; alCerrar: () => void }) {
  const crear = useCreateReadingClubPost();
  const [libro, setLibro] = useState(lugar.libro);
  const [cap, setCap] = useState(String(lugar.capitulo));
  const [texto, setTexto] = useState("");
  return (
    <VentanaLado titulo="Compartir una reflexión" detalle="La verán los miembros en el club" icono={PenLine} alCerrar={alCerrar} testId="ventana-reflexion">
      {(cerrar) => ({
        cuerpo: (
          <div className="ps-tarjeta space-y-3">
            <div className="ca-dos">
              <Campo id="reflexion-libro" nombre="Libro"><Elegir id="reflexion-libro" valor={libro} alCambiar={(l) => { setLibro(l); setCap("1"); }} testId="reflexion-libro">{LIBROS.map((l) => <option key={l} value={l}>{bibleBookLabel(l)}</option>)}</Elegir></Campo>
              <Campo id="reflexion-cap" nombre="Capítulo"><Elegir id="reflexion-cap" valor={cap} alCambiar={setCap} testId="reflexion-cap">{Array.from({ length: BIBLE_BOOK_CHAPTERS[libro] ?? 1 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</Elegir></Campo>
            </div>
            <Campo id="reflexion-texto" nombre="¿Qué te habló Dios en este capítulo?" valor={texto} tope={2000}><Parrafo id="reflexion-texto" valor={texto} alCambiar={setTexto} testId="input-club-reflection" tope={2000} lineas={7} /></Campo>
          </div>
        ),
        pie: <button type="button" className="ps-boton w-full" disabled={!texto.trim() || crear.isPending} data-testid="button-publish-reflection" onClick={() => crear.mutate({ book: libro, chapter: Number(cap), content: texto.trim() } as never, { onSuccess: cerrar })}>{crear.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}Compartir reflexión</button>,
      })}
    </VentanaLado>
  );
}

const DE_INSIGNIA: Record<ClubBadgeType, LucideIcon> = { primer_capitulo: BookOpen, racha_7: Flame, racha_30: CalendarCheck2, racha_100: Crown, desafio_club: Trophy, versiculo_memorizado: Brain };

function Insignias({ s }: { s: ClubSummary }) {
  const tipos = Object.keys(CLUB_BADGES) as ClubBadgeType[];
  const ganadas = (t: ClubBadgeType) => s.badges.filter((b) => b.type === t);
  return (
    <section className="space-y-3" aria-labelledby="club-insignias">
      <div className="bi-encabeza"><h2 id="club-insignias" className="ig-h2">Insignias</h2><span>{`${tipos.filter((t) => ganadas(t).length).length} de ${tipos.length}`}</span></div>
      <ul className="bi-insignias">
        {tipos.map((t) => {
          const mias = ganadas(t), Icono = DE_INSIGNIA[t];
          return (
            <li key={t} className="ps-tarjeta" data-ganada={mias.length > 0 || undefined}>
              <i aria-hidden="true"><Icono /></i>
              <b>{CLUB_BADGES[t].label}{mias.length > 1 && <span>{` ×${mias.length}`}</span>}</b>
              <small>{mias.length ? <><Check aria-hidden="true" />Ganada {hace(mias[0].earnedAt)}</> : CLUB_BADGES[t].desc}</small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
