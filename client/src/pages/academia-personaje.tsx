// «Mi personaje» (9-dic-2026, docs/academia-personaje.md): crear el personaje 3D (hombre o mujer, piel, pelo y la
// camisa de estudio) y vestirlo con lo que gana. Lo libre se elige; la ropa, lo que lleva en la mano, los botones y
// medallas, el resplandor y los gestos se abren con los logros. Se guarda solo. Los que ya estudiaban también lo crean
// aquí (su personaje 2D de antes no se pierde en la base, pero ya no se muestra).
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";
import {
  Armchair, Award, Check, ChevronLeft, ChevronRight, CircleCheck, Hand, HandHeart, Heart, Lock, MessageCircle, Music, PartyPopper, ScrollText, Smile, Sparkles, ThumbsUp, UserRound, X, type LucideIcon,
} from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { useAcademiaEstado, useInscripcion } from "@/components/academia/api";
import { loginUrl } from "@/lib/login-redirect";
import { Volver } from "@/components/volver";
import { Barra, abiertosDe, caminoDe, guardarAspecto, useLogros } from "@/components/academia/logros";
import { ENCUADRE_RANURA, FotoPersonaje, Personaje3D, TEXTO_RAREZA, TituloPersonaje, type Encuadre } from "@/components/academia/personaje3d";
import { useAuth } from "@/hooks/use-auth";
import { nombreDeCuadro } from "@shared/academia-honor";
import { NIVELES_FUEGO } from "@shared/practicas";
import { especialLogro, familiaLogro, mostrarValor, nombreLogro, type Abiertos, type RespuestaLogros } from "@shared/academia-logros";
import {
  BASES, COLORES_OJOS_3D, COLORES_PELO_3D, CONJUNTOS_3D, GESTOS_3D, MAX_PECHO, PEINADOS_3D, PIELES_3D, PRENDAS_3D, RANURAS_3D, RANURA_PECHO, RAREZAS, aspectoInicial, comoSeAbre,
  conPrendas, conjunto3D, conjuntoDelPremio, esDeFoto, gesto3D, nombrePrenda, piezasAbiertasDe, prenda3D, prendaAbierta, prendaPuesta, principalDe, requisitoCumplido, textoTitulo, vestirSolo3D,
  type Aspecto, type Base,
  type Conjunto3D, type Prenda3D, type RanuraAspecto, type Requisito3D, type TramoCamino,
} from "@shared/academia-personaje";

type Pestana = "tu" | "conjuntos" | "foto" | RanuraAspecto | "pecho" | "gestos";

const PESTANAS: { id: Pestana; nombre: string }[] = [
  { id: "tu", nombre: "Tú" },
  { id: "conjuntos", nombre: "Conjuntos" },
  { id: "foto", nombre: "Marco y título" },
  ...RANURAS_3D.filter((r) => r.id !== "aura").map((r) => ({ id: r.id as Pestana, nombre: r.nombre })),
  { id: "pecho", nombre: RANURA_PECHO.nombre },
  { id: "aura", nombre: "Resplandor" },
  { id: "gestos", nombre: "Gestos" },
];

/** Lo que mira la vista grande del vestidor en cada pestaña (se acerca a lo que se está eligiendo). */
const ENCUADRE_PESTANA: Record<Pestana, Encuadre> = {
  tu: "busto",
  conjuntos: "cuerpo",
  foto: "busto",
  torso: "medio",
  piernas: "piernas",
  pies: "piernas",
  cabeza: "cabeza",
  hombros: "busto",
  mano: "medio",
  pecho: "torso",
  aura: "cuerpo",
  gestos: "cuerpo",
};

/** Cómo se mira cada prenda en su miniatura. */
const ENCUADRE = ENCUADRE_RANURA;

/** Lo que dice la prueba de un marco o un título que todavía no tiene (no se ve en el cuerpo, sino junto a la foto). */
const PRUEBA_FOTO = "Así te verían. Todavía no lo tienes.";

const ICONO_GESTO: Record<string, LucideIcon> = {
  tranquilo: UserRound, conversa: MessageCircle, brazos: Hand, pulgar: ThumbsUp, salto: Sparkles, estudia: Armchair,
  saluda: Smile, ora: Heart, aplaude: PartyPopper, reverencia: HandHeart, alaba: Music,
};

/** Cómo se abre algo, con lo que lleva (para el aviso de lo que todavía no tiene). */
function comoLoAbro(req: Requisito3D, r: RespuestaLogros): { texto: string; pct: number | null } {
  if (!req) return { texto: "", pct: null };
  if ("conjunto" in req) {
    const c = conjunto3D(req.conjunto);
    if (!c) return { texto: "", pct: null };
    const n = piezasAbiertasDe(c, abiertosDe(r)).length;
    const m = c.piezas.length;
    return { texto: `Es el premio del conjunto «${c.nombre}»: se abre al juntar sus ${m} piezas. Llevas ${n} de ${m}.`, pct: n / m };
  }
  if ("logro" in req) {
    const f = familiaLogro(req.logro);
    const e = r.familias.find((x) => x.id === req.logro);
    if (!f || !e) return { texto: `Se abre con ${comoSeAbre(req)}.`, pct: null };
    const meta = f.metas[req.rango - 1];
    return {
      texto: `Se abre con ${nombreLogro(req.logro, req.rango)}: ${f.meta(meta)}. Llevas ${mostrarValor(f, Math.min(e.valor, meta))} de ${mostrarValor(f, meta)}.`,
      pct: Math.min(1, e.valor / Math.max(1, meta)),
    };
  }
  if ("especial" in req) {
    const x = especialLogro(req.especial);
    return { texto: x ? `Se abre con el especial ${x.nombre}: ${x.detalle}` : "", pct: null };
  }
  const nivel = NIVELES_FUEGO[req.fuego - 1];
  if (!nivel) return { texto: `Se abre con ${comoSeAbre(req)}.`, pct: null };
  return {
    texto: `Se abre al llegar al nivel de fuego ${nivel.nombre}: ${nivel.desde} puntos de fuego. Llevas ${Math.min(r.fuego.puntos, nivel.desde)} de ${nivel.desde}.`,
    pct: Math.min(1, r.fuego.puntos / Math.max(1, nivel.desde)),
  };
}

export default function AcademiaPersonaje() {
  useTituloAcademia("Mi personaje");
  const e = useAcademiaEstado();
  const conSesion = !!e.data?.conSesion;
  const q = useLogros(conSesion);
  if (e.isLoading) return <Cargando />;
  if (e.error?.status === 403 || (e.data && !e.data.abierta && !e.data.vistaPrevia)) return <PantallaCerrada />;
  const r = q.data;
  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 pt-6 pb-16" data-testid="vestidor">
        <Volver a="/academia/logros" texto="Mis logros" porRuta />
        <h1 className="heading-display font-display text-3xl md:text-4xl mt-3">Mi personaje</h1>
        {!conSesion ? (
          <div className="mt-6 rounded-3xl border border-border p-6 text-center">
            <Lock className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="mt-2">Entra con tu cuenta para crear y vestir a tu personaje.</p>
            <a href={loginUrl("/academia/personaje")} className="mt-4 inline-flex h-11 px-6 items-center rounded-2xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600">Entrar</a>
          </div>
        ) : !r ? (
          q.error ? <p className="mt-6 text-sm text-red-600">{q.error.message}</p> : <Cargando />
        ) : r.aspecto ? (
          <Vestidor r={r} aspecto={r.aspecto} />
        ) : (
          <Crear r={r} />
        )}
      </div>
    </Layout>
  );
}

// ---------------------------------------------------------------- crear el personaje (4 pasos)

const PASOS = ["¿Eres hombre o mujer?", "Tu piel y tus ojos", "Tu pelo", "Tu camisa de estudio"];
/** Lo que mira la cámara en cada paso (se acerca a lo que se está eligiendo). */
const ENCUADRE_PASO: Encuadre[] = ["cuerpo", "cara", "cabeza", "medio"];

function Crear({ r }: { r: RespuestaLogros }) {
  const [, navegar] = useLocation();
  const busqueda = new URLSearchParams(useSearch());
  const baseUrl = busqueda.get("base");
  const base: Base | null = baseUrl === "h" || baseUrl === "m" ? baseUrl : null;
  // (cada paso es una entrada del historial: el botón atrás del teléfono vuelve al paso anterior)
  const paso = base ? Math.max(1, Math.min(3, Number(busqueda.get("paso")) || 1)) : 0;
  const [a, setA] = useState<Aspecto | null>(() => (base ? aspectoInicial(base) : null));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    // al elegir otra base (o volver al primer paso y cambiarla), lo de la base anterior no sirve
    if (base && a?.base !== base) setA(aspectoInicial(base));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base]);
  // cada paso hacia adelante suma una entrada y cada «Atrás» la quita: al terminar se vuelve a la entrada con la que
  // llegó, para que el botón atrás después no recorra los pasos otra vez
  const pasoAlEntrar = useRef(paso);
  const ir = (b: Base, p: number) => navegar(`/academia/personaje?base=${b}&paso=${p}`);
  const atras = () => {
    if (paso > pasoAlEntrar.current) {
      history.back();
      return;
    }
    pasoAlEntrar.current = Math.max(0, paso - 1);
    navegar(paso <= 1 || !a ? "/academia/personaje" : `/academia/personaje?base=${a.base}&paso=${paso - 1}`, { replace: true });
  };
  const dejarLimpio = () => {
    const n = paso - pasoAlEntrar.current;
    if (n <= 0) return navegar("/academia/personaje", { replace: true });
    const listo = () => {
      window.removeEventListener("popstate", listo);
      window.clearTimeout(t);
      navegar("/academia/personaje", { replace: true });
    };
    window.addEventListener("popstate", listo);
    const t = window.setTimeout(listo, 800);
    history.go(-n);
  };
  const cambiar = (c: Partial<Aspecto>) => setA((x) => (x ? { ...x, ...c } : x));
  const crear = async () => {
    if (!a) return;
    setGuardando(true);
    setError("");
    try {
      await guardarAspecto({ aspecto: a, auto: true });
      // (la página pasa sola al vestidor cuando llega el aspecto; la dirección queda limpia)
      dejarLimpio();
    } catch (err) {
      setError((err as Error)?.message || "No se pudo guardar. Inténtalo otra vez.");
    } finally {
      setGuardando(false);
    }
  };
  const ganadas = PRENDAS_3D.filter((x) => x.req && prendaAbierta(x, abiertosDe(r))).length;

  return (
    <div className="mt-4" data-testid="crear-personaje">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-amber-700 dark:text-amber-300">{`Paso ${paso + 1} de ${PASOS.length}`}</p>
        <div className="flex gap-1.5" aria-hidden>
          {PASOS.map((_, k) => (
            <span key={k} className={`h-2 rounded-full transition-all ${k === paso ? "w-6 bg-amber-500" : k < paso ? "w-2 bg-amber-500/70" : "w-2 bg-muted-foreground/25"}`} />
          ))}
        </div>
      </div>
      <h2 className="mt-1 font-display text-2xl font-bold leading-tight">{PASOS[paso]}</h2>

      {paso === 0 || !a ? (
        <>
          <p className="mt-1 text-sm text-muted-foreground">Tu personaje de estudio te acompaña en la academia. Puedes cambiarlo cuando quieras.</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {BASES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => ir(b.id, 1)}
                className={`rounded-3xl border-2 overflow-hidden text-center transition hover:border-amber-500 ${base === b.id ? "border-amber-500" : "border-border"}`}
                data-testid={`crear-base-${b.id}`}
              >
                <Personaje3D aspecto={aspectoInicial(b.id)} alto={250} llenar vivo className="w-full" etiqueta={`Personaje de ${b.nombre.toLowerCase()}`} />
                <span className="block py-3 text-lg font-bold">{b.nombre}</span>
              </button>
            ))}
          </div>
          {ganadas > 0 && (
            <p className="mt-4 rounded-2xl bg-amber-500/10 border border-amber-400/50 p-3 text-sm">
              {ganadas === 1 ? "Con lo que ya estudiaste tienes 1 prenda ganada esperándote." : `Con lo que ya estudiaste tienes ${ganadas} prendas ganadas esperándote.`}
            </p>
          )}
        </>
      ) : (
        <>
          <div className="mt-3 rounded-3xl border border-amber-300/60 overflow-hidden">
            <Personaje3D aspecto={a} alto={290} llenar girable encuadre={ENCUADRE_PASO[paso] ?? "cuerpo"} className="w-full" etiqueta="Tu personaje. Gíralo con el dedo o con las flechas." />
          </div>
          <div className="mt-4">
            {paso === 1 && (
              <div className="grid gap-5">
                <ElegirPiel a={a} cambiar={cambiar} />
                <ElegirOjos a={a} cambiar={cambiar} />
              </div>
            )}
            {paso === 2 && <ElegirPelo a={a} cambiar={cambiar} />}
            {paso === 3 && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {PRENDAS_3D.filter((x) => x.ranura === "torso" && !x.req).map((x) => (
                    <Ficha key={x.id} prenda={x} vista={{ ...a, torso: x.id }} encuadre="torso" abierta puesta={a.torso === x.id} alTocar={() => cambiar({ torso: x.id })} />
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  Lo demás lo ganas estudiando: chalecos, los uniformes del ministerio y de la radio, botones y medallas para el pecho, cosas para la mano, coronas y más.
                </p>
              </>
            )}
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <div className="mt-5 flex gap-2">
            <button type="button" onClick={atras} className="h-12 px-4 rounded-2xl border-2 border-border font-bold inline-flex items-center gap-1" data-testid="crear-atras">
              <ChevronLeft className="w-5 h-5" /> Atrás
            </button>
            {paso < 3 ? (
              <button type="button" onClick={() => ir(a.base, paso + 1)} className="flex-1 h-12 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold inline-flex items-center justify-center gap-1" data-testid="crear-siguiente">
                Siguiente <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button type="button" onClick={crear} disabled={guardando} className="flex-1 h-12 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold disabled:opacity-60" data-testid="crear-listo">
                {guardando ? "Creando…" : "Crear mi personaje"}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function ElegirPiel({ a, cambiar }: { a: Aspecto; cambiar: (c: Partial<Aspecto>) => void }) {
  return (
    <div className="flex flex-wrap gap-2.5" role="group" aria-label="Tono de piel">
      {PIELES_3D.map((c, k) => (
        <button
          key={k}
          type="button"
          onClick={() => cambiar({ piel: k })}
          aria-label={`Tono de piel ${k + 1} de ${PIELES_3D.length}`}
          aria-pressed={a.piel === k}
          className={`w-12 h-12 rounded-full border-4 shadow-sm transition ${a.piel === k ? "border-amber-500 scale-105" : "border-background ring-1 ring-border"}`}
          style={{ background: c }}
          data-testid={`piel-${k}`}
        />
      ))}
    </div>
  );
}

/** El color de un ojo para su botón: la pupila, el iris y lo blanco. */
const muestraOjo = (color: string | null) => `radial-gradient(circle, #141110 0 20%, ${color ?? "#6b4528"} 22% 58%, #f3eee8 61%)`;

function ElegirOjos({ a, cambiar }: { a: Aspecto; cambiar: (c: Partial<Aspecto>) => void }) {
  const actual = a.ojos ?? 0;
  return (
    <div>
      <p className="font-bold text-sm mb-2">Color de los ojos</p>
      <div className="flex flex-wrap gap-2.5" role="group" aria-label="Color de los ojos">
        {COLORES_OJOS_3D.map((c, k) => (
          <button
            key={k}
            type="button"
            onClick={() => cambiar({ ojos: k })}
            aria-label={c.nombre}
            title={c.nombre}
            aria-pressed={actual === k}
            className={`w-12 h-12 rounded-full border-4 shadow-sm transition ${actual === k ? "border-amber-500 scale-105" : "border-background ring-1 ring-border"}`}
            style={{ background: muestraOjo(c.color) }}
            data-testid={`ojos-${k}`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">{COLORES_OJOS_3D[actual]?.nombre}</p>
    </div>
  );
}

function ElegirPelo({ a, cambiar }: { a: Aspecto; cambiar: (c: Partial<Aspecto>) => void }) {
  return (
    <div className="grid gap-5">
      <div>
        <p className="font-bold text-sm mb-2">Peinado</p>
        <div className="grid grid-cols-3 gap-2">
          {PEINADOS_3D.filter((x) => x.base === a.base).map((x) => (
            <Ficha key={x.id} nombre={x.nombre} vista={{ ...a, pelo: x.id, cabeza: "cabeza:nada" }} encuadre="cabeza" abierta puesta={a.pelo === x.id} alTocar={() => cambiar({ pelo: x.id })} />
          ))}
        </div>
      </div>
      <div>
        <p className="font-bold text-sm mb-2">Color del pelo</p>
        <div className="flex flex-wrap gap-2.5" role="group" aria-label="Color del pelo">
          {COLORES_PELO_3D.map((c, k) => (
            <button
              key={k}
              type="button"
              onClick={() => cambiar({ colorPelo: k })}
              aria-label={c.nombre}
              title={c.nombre}
              aria-pressed={a.colorPelo === k}
              className={`w-12 h-12 rounded-full border-4 shadow-sm transition ${a.colorPelo === k ? "border-amber-500 scale-105" : "border-background ring-1 ring-border"}`}
              style={{ background: c.color }}
              data-testid={`color-pelo-${k}`}
            />
          ))}
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">{COLORES_PELO_3D[a.colorPelo]?.nombre}</p>
      </div>
      {a.base === "h" && (
        <div>
          <p className="font-bold text-sm mb-2">Barba</p>
          <div className="grid grid-cols-3 gap-2">
            {[false, true].map((b) => (
              <Ficha key={String(b)} nombre={b ? "Con barba" : "Sin barba"} vista={{ ...a, barba: b, cabeza: "cabeza:nada" }} encuadre="cara" abierta puesta={a.barba === b} alTocar={() => cambiar({ barba: b })} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- una ficha (miniatura con su nombre)

function Ficha({
  prenda, nombre, vista, encuadre, abierta, puesta, alTocar, probando = false,
}: { prenda?: Prenda3D; nombre?: string; vista: Aspecto; encuadre: Encuadre; abierta: boolean; puesta: boolean; alTocar: () => void; probando?: boolean }) {
  const rareza = prenda ? RAREZAS[prenda.rareza - 1] : null;
  // (v2) las raras, épicas y legendarias se reconocen de lejos: fondo y borde de su color, y su nombre escrito
  const especial = rareza && prenda && prenda.rareza >= 2 ? rareza : null;
  const texto = nombre ?? prenda?.nombre ?? "";
  return (
    <button
      type="button"
      aria-pressed={puesta}
      aria-label={abierta ? texto : `${texto}, todavía no la tienes`}
      onClick={alTocar}
      className={`relative rounded-2xl border-2 p-1 flex flex-col items-stretch text-center transition ${
        puesta ? "border-amber-500 bg-amber-500/10" : probando ? "border-sky-500 bg-sky-500/10" : especial ? "hover:brightness-105" : "border-border hover:border-amber-400/70"
      }`}
      style={
        especial && !puesta && !probando
          ? { borderColor: `${especial.color}a6`, boxShadow: prenda?.rareza === 4 ? `0 0 14px ${especial.color}59` : undefined }
          : undefined
      }
      data-testid={prenda ? `prenda-${prenda.id}` : undefined}
    >
      <span
        className={`block rounded-xl overflow-hidden ${abierta ? "" : "opacity-60 grayscale-[.45]"} ${prenda?.rareza === 4 ? "brillo-legendario" : ""}`}
        style={especial ? { background: `radial-gradient(circle at 50% 38%, ${especial.color}66, ${especial.color}24 58%, ${especial.color}10)` } : undefined}
      >
        <Personaje3D aspecto={vista} alto={112} llenar encuadre={encuadre} className="w-full" etiqueta={texto} sinFondo={!!especial} />
      </span>
      {especial ? (
        <span className="mx-auto mt-1 inline-flex items-center gap-1 text-[10px] font-bold leading-none text-muted-foreground">
          <span className="h-2 w-2 rounded-full" style={{ background: especial.color }} aria-hidden />
          {especial.nombre}
        </span>
      ) : (
        rareza && <span className="mx-auto mt-1 h-1 w-7 rounded-full" style={{ background: rareza.color }} title={rareza.nombre} aria-hidden />
      )}
      <span className="mt-1 px-0.5 text-[11px] font-semibold leading-tight line-clamp-2 min-h-[2.2em]">{texto}</span>
      {!abierta && (
        <span className="absolute top-1.5 right-1.5 rounded-full bg-background/90 p-1 shadow-sm">
          <Lock className="w-3.5 h-3.5 text-muted-foreground" />
        </span>
      )}
      {puesta && (
        <span className="absolute top-1.5 right-1.5 rounded-full bg-amber-500 p-1 text-white shadow-sm">
          <Check className="w-3.5 h-3.5" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

// ---------------------------------------------------------------- los conjuntos (v6)

/** Lo que se pone con el botón de un conjunto: las piezas que tiene (si es un traje) y el premio, si ya lo ganó. */
function loQuePone(c: Conjunto3D, abiertos: Abiertos): string[] {
  const completo = requisitoCumplido({ conjunto: c.id }, abiertos);
  return [...(c.tipo === "traje" ? piezasAbiertasDe(c, abiertos) : []), ...(completo ? [c.premio] : [])];
}

/** Cómo se ve con el conjunto completo: un traje, entero y con su premio; una colección (no cabe puesta), con su premio. */
const conElConjunto = (a: Aspecto, c: Conjunto3D) => conPrendas(a, c.tipo === "traje" ? [...c.piezas, c.premio] : [c.premio]);

/** Un conjunto: cómo se ve completo, cuántas piezas tiene, cuáles le faltan (se prueban de un toque) y su premio. */
function TarjetaConjunto({
  c, a, abiertos, probando, alProbar, alPoner, alVerPieza,
}: {
  c: Conjunto3D;
  a: Aspecto;
  abiertos: Abiertos;
  probando: boolean;
  alProbar: (c: Conjunto3D) => void;
  alPoner: (c: Conjunto3D) => void;
  alVerPieza: (id: string) => void;
}) {
  const tiene = piezasAbiertasDe(c, abiertos);
  const completo = tiene.length === c.piezas.length;
  const premio = prenda3D(c.premio);
  const rareza = premio ? RAREZAS[premio.rareza - 1] : null;
  const pone = loQuePone(c, abiertos);
  const lleva = pone.length > 0 && pone.every((id) => prendaPuesta(a, id));
  const vista = useMemo(() => conElConjunto(a, c), [a, c]);
  return (
    <li
      className={`rounded-2xl border p-3 ${completo ? "border-amber-400/80 bg-amber-50/60 dark:bg-amber-950/20" : probando ? "border-sky-500 bg-sky-500/10" : "border-border bg-card"}`}
      data-testid={`conjunto-${c.id}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`shrink-0 w-[84px] h-[112px] rounded-xl overflow-hidden border-2 ${completo ? "" : "grayscale-[.35]"} ${premio?.rareza === 4 ? "brillo-legendario" : ""}`}
          style={rareza ? { borderColor: `${rareza.color}a6`, background: `radial-gradient(circle at 50% 38%, ${rareza.color}55, ${rareza.color}1f 58%, transparent)` } : undefined}
        >
          <Personaje3D aspecto={vista} alto={112} ancho={84} encuadre="cuerpo" sinFondo etiqueta={c.nombre} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{c.tipo === "traje" ? "Traje" : "Colección"}</p>
          <p className="font-bold leading-tight">{c.nombre}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{c.lema}</p>
          <p className="mt-1.5 text-[11px] font-semibold">{completo ? "¡Completo! Ganaste el premio." : `Tienes ${tiene.length} de ${c.piezas.length} piezas.`}</p>
          <Barra pct={tiene.length / c.piezas.length} className="mt-1" />
          {premio && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-bold leading-tight">
              <Award className="w-4 h-4 shrink-0" style={{ color: rareza?.color }} aria-hidden />
              <span className="min-w-0">{`Premio: ${premio.nombre}`}</span>
            </p>
          )}
        </div>
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label={`Las piezas de ${c.nombre}`}>
        {c.piezas.map((id) => (
          <li key={id}>
            {tiene.includes(id) ? (
              <span className="inline-flex items-center gap-1 min-h-8 px-2.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-900 dark:text-amber-100">
                <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={3} aria-hidden />
                {nombrePrenda(id)}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => alVerPieza(id)}
                className="inline-flex items-center gap-1 min-h-8 px-2.5 rounded-full text-[11px] font-semibold border border-border bg-background text-muted-foreground"
                aria-label={`${nombrePrenda(id)}, todavía no la tienes`}
                data-testid={`conjunto-pieza-${id}`}
              >
                <Lock className="w-3 h-3 shrink-0" aria-hidden />
                {nombrePrenda(id)}
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {completo && lleva ? (
          <p className="h-10 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
            <CircleCheck className="w-4 h-4" aria-hidden /> Lo llevas puesto
          </p>
        ) : pone.length > 0 && !lleva ? (
          <button type="button" onClick={() => alPoner(c)} className="h-10 px-4 rounded-xl bg-amber-500 text-white text-sm font-bold" data-testid={`conjunto-poner-${c.id}`}>
            {completo ? (c.tipo === "traje" ? "Ponerme el conjunto" : "Ponerme el premio") : "Ponerme lo que tengo"}
          </button>
        ) : null}
        {!completo && (
          <button
            type="button"
            onClick={() => alProbar(c)}
            aria-pressed={probando}
            className="h-10 px-4 rounded-xl border-2 border-sky-500/70 text-sm font-bold text-sky-700 dark:text-sky-300"
            data-testid={`conjunto-ver-${c.id}`}
          >
            {c.tipo === "traje" ? "Ver el conjunto completo" : "Ver el premio"}
          </button>
        )}
      </div>
    </li>
  );
}

// ---------------------------------------------------------------- el camino: lo próximo que se abre

/** Lo próximo que se abre: una parada por logro, de la más cerca a la más lejos, con cuánto falta (fase C, docs/academia-personaje-comparativa.md). */
function Camino({ r, a, probando, alVer }: { r: RespuestaLogros; a: Aspecto; probando: string | null; alVer: (id: string, req: Requisito3D) => void }) {
  const tramos = useMemo(() => caminoDe(r), [r]);
  if (!tramos.length) return null;
  return (
    <section className="mt-3" aria-labelledby="camino-titulo" data-testid="vestidor-camino">
      <p id="camino-titulo" className="font-bold text-sm">Lo próximo que se abre</p>
      <p className="text-xs text-muted-foreground">Lo que tienes más cerca. Toca uno para ver cómo te quedaría.</p>
      <ol className="mt-2 -mx-4 px-4 md:mx-0 md:px-0 flex gap-2.5 overflow-x-auto pb-1 snap-x">
        {tramos.map((t) => (
          <TramoDelCamino key={"logro" in t.req ? t.req.logro : "fuego"} t={t} a={a} probando={!!probando && t.ids.includes(probando)} alVer={alVer} />
        ))}
      </ol>
    </section>
  );
}

/** Un tramo: lo más raro que abre (con su miniatura), el logro que lo abre, la barra y cuánto falta. */
function TramoDelCamino({ t, a, probando, alVer }: { t: TramoCamino; a: Aspecto; probando: boolean; alVer: (id: string, req: Requisito3D) => void }) {
  const id = principalDe(t);
  const p = prenda3D(id);
  const g = p ? null : gesto3D(id.slice(6));
  const rareza = p ? RAREZAS[p.rareza - 1] : null;
  const Icono = (g && ICONO_GESTO[g.id]) || Sparkles;
  // (v6) si con este logro completa un conjunto, se ve su premio
  const c = conjuntoDelPremio(id);
  const f = "logro" in t.req ? familiaLogro(t.req.logro) : null;
  const titulo = "logro" in t.req ? nombreLogro(t.req.logro, t.req.rango) : `Nivel de fuego · ${NIVELES_FUEGO[t.req.fuego - 1]?.nombre ?? t.req.fuego}`;
  const meta = f ? f.meta(t.meta) : `Junta ${t.meta} puntos de fuego practicando`;
  const ver = (v: number) => (f ? mostrarValor(f, v) : v);
  const falta = t.meta - t.llevas;
  const faltan = f?.escala ? Math.ceil(falta / f.escala) : falta;
  return (
    <li className="snap-start shrink-0 w-[236px]">
      <button
        type="button"
        onClick={() => alVer(id, t.req)}
        aria-pressed={probando}
        className={`w-full h-full rounded-2xl border p-2.5 text-left flex items-start gap-2.5 ${probando ? "border-sky-500 bg-sky-500/10" : "border-border bg-card hover:border-amber-400/70"}`}
        data-testid={`camino-${id}`}
      >
        <span
          className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 flex items-center justify-center ${rareza ? "" : "border-border bg-amber-500/10"}`}
          style={rareza ? { borderColor: `${rareza.color}a6`, background: `radial-gradient(circle at 50% 38%, ${rareza.color}55, ${rareza.color}1f 58%, transparent)` } : undefined}
        >
          {p?.ranura === "marco" ? (
            <FotoPersonaje aspecto={conPrendas(a, [id])} tam={50} />
          ) : p?.ranura === "titulo" ? (
            <ScrollText className="w-7 h-7" style={{ color: rareza?.color }} aria-hidden />
          ) : p ? (
            <Personaje3D aspecto={conPrendas(a, [id])} alto={64} ancho={64} encuadre={ENCUADRE_RANURA[p.ranura]} sinFondo etiqueta={p.nombre} />
          ) : (
            <Icono className="w-7 h-7 text-amber-700 dark:text-amber-300" aria-hidden />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-bold leading-tight">{nombrePrenda(id, a.base)}</span>
          {c ? (
            <span className="block text-[11px] font-semibold leading-tight text-amber-700 dark:text-amber-300">{`Completa «${c.nombre}»`}</span>
          ) : (
            t.ids.length > 1 && <span className="block text-[11px] text-muted-foreground">{`y ${t.ids.length - 1} más`}</span>
          )}
          <span className="mt-1 block text-[11px] font-semibold leading-tight">{titulo}</span>
          <span className="block text-[11px] leading-snug text-muted-foreground">{meta}</span>
          <Barra pct={t.pct} className="mt-1.5" />
          <span className="mt-1 block text-[11px] font-semibold leading-snug">
            {falta <= 0 ? "¡Ya llegaste! Se abre en un momento." : faltan === 1 ? `Llevas ${ver(t.llevas)} de ${ver(t.meta)}. Te falta 1.` : `Llevas ${ver(t.llevas)} de ${ver(t.meta)}. Te faltan ${faltan}.`}
          </span>
        </span>
      </button>
    </li>
  );
}

// ---------------------------------------------------------------- el marco y el título (v7)

/** Cómo lo ven los demás en las clasificaciones (sobre la vista grande, en la pestaña del marco y el título). */
function ComoTeVen({ aspecto }: { aspecto: Aspecto }) {
  const { user } = useAuth();
  // (el mismo nombre corto del cuadro de honor: el primer nombre y el primer apellido de su inscripción)
  const ficha = useInscripcion().data?.ficha;
  const nombre: string = ficha?.nombres ? nombreDeCuadro(ficha.nombres, ficha.apellidos) : user?.displayName || user?.username || "Tú";
  return (
    <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 rounded-2xl border border-border bg-card/95 px-3 py-2 flex items-center gap-3 shadow-md" data-testid="vestidor-foto-vista">
      <FotoPersonaje aspecto={aspecto} nombre={nombre} tam={52} />
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Así te ven en las clasificaciones</span>
        <span className="block font-bold leading-tight truncate">{nombre}</span>
        <TituloPersonaje aspecto={aspecto} className="text-[12px]" />
      </span>
    </div>
  );
}

/** Cuántos títulos que le faltan se ven de entrada (los más cerca); los demás, con «Ver todos». */
const TITULOS_CERCA = 6;

/** La pestaña del marco y el título: los marcos con su foto y los títulos, los que tiene primero. */
function MarcoYTitulo({
  a, r, abiertos, probando, alPoner, alProbar,
}: {
  a: Aspecto;
  r: RespuestaLogros;
  abiertos: Abiertos;
  probando: string | null;
  alPoner: (c: Partial<Aspecto>) => void;
  alProbar: (vista: Aspecto, x: Prenda3D) => void;
}) {
  const [todos, setTodos] = useState(false);
  const marcos = PRENDAS_3D.filter((x) => x.ranura === "marco");
  const titulos = PRENDAS_3D.filter((x) => x.ranura === "titulo");
  const cuenta = (l: Prenda3D[]) => `Tienes ${l.filter((x) => x.req && prendaAbierta(x, abiertos)).length} de ${l.filter((x) => x.req).length}`;
  const tiene = titulos.filter((x) => prendaAbierta(x, abiertos));
  // (los que le faltan, del más cerca al más lejos)
  const faltan = titulos
    .filter((x) => !prendaAbierta(x, abiertos))
    .map((x) => ({ x, pct: comoLoAbro(x.req, r).pct ?? 0 }))
    .sort((p, q) => q.pct - p.pct)
    .map((p) => p.x);
  const verFaltan = todos ? faltan : faltan.slice(0, TITULOS_CERCA);
  const tocar = (x: Prenda3D) => {
    const ranura = x.ranura as "marco" | "titulo";
    if (prendaAbierta(x, abiertos)) {
      if (a[ranura] !== x.id) alPoner({ [ranura]: x.id });
    } else alProbar({ ...a, [ranura]: x.id }, x);
  };
  return (
    <div className="mt-3 grid gap-5" data-testid="vestidor-foto">
      <section aria-labelledby="foto-marco">
        <div className="flex items-baseline justify-between gap-2">
          <p id="foto-marco" className="font-bold text-sm">Marco</p>
          <p className="text-xs text-muted-foreground">{cuenta(marcos)}</p>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2" data-testid="vestidor-marcos">
          {marcos.map((x) => {
            const abierta = prendaAbierta(x, abiertos);
            const puesta = a.marco === x.id;
            const rareza = RAREZAS[x.rareza - 1];
            return (
              <button
                key={x.id}
                type="button"
                aria-pressed={puesta}
                aria-label={abierta ? x.nombre : `${x.nombre}, todavía no lo tienes`}
                onClick={() => tocar(x)}
                className={`relative rounded-2xl border-2 px-1 pt-3 pb-2 flex flex-col items-center text-center ${
                  puesta ? "border-amber-500 bg-amber-500/10" : probando === x.id ? "border-sky-500 bg-sky-500/10" : "border-border hover:border-amber-400/70"
                }`}
                data-testid={`marco-${x.id}`}
              >
                <span className={abierta ? "" : "opacity-60 grayscale-[.45]"}>
                  <FotoPersonaje aspecto={{ ...a, marco: x.id }} tam={58} />
                </span>
                {x.req && x.rareza >= 2 ? (
                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold leading-none text-muted-foreground">
                    <span className="h-2 w-2 rounded-full" style={{ background: rareza.color }} aria-hidden />
                    {rareza.nombre}
                  </span>
                ) : (
                  <span className="mt-2 h-1 w-7 rounded-full" style={{ background: x.req ? rareza.color : "transparent" }} aria-hidden />
                )}
                <span className="mt-1 px-0.5 text-[11px] font-semibold leading-tight line-clamp-2 min-h-[2.2em]">{x.nombre}</span>
                {!abierta && (
                  <span className="absolute top-1.5 right-1.5 rounded-full bg-background/90 p-1 shadow-sm">
                    <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                  </span>
                )}
                {puesta && (
                  <span className="absolute top-1.5 right-1.5 rounded-full bg-amber-500 p-1 text-white shadow-sm">
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="foto-titulo">
        <div className="flex items-baseline justify-between gap-2">
          <p id="foto-titulo" className="font-bold text-sm">Título</p>
          <p className="text-xs text-muted-foreground">{cuenta(titulos)}</p>
        </div>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2" data-testid="vestidor-titulos">
          {[...tiene, ...verFaltan].map((x) => {
            const abierta = prendaAbierta(x, abiertos);
            const puesta = a.titulo === x.id;
            const rareza = RAREZAS[x.rareza - 1];
            return (
              <li key={x.id}>
                <button
                  type="button"
                  aria-pressed={puesta}
                  onClick={() => tocar(x)}
                  className={`w-full h-full rounded-2xl border-2 px-3 py-2.5 flex items-center gap-2.5 text-left ${
                    puesta ? "border-amber-500 bg-amber-500/10" : probando === x.id ? "border-sky-500 bg-sky-500/10" : "border-border hover:border-amber-400/70"
                  }`}
                  data-testid={`titulo-${x.id}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[14px] font-bold leading-tight ${!x.req ? "text-muted-foreground" : abierta ? TEXTO_RAREZA[x.rareza] : "text-foreground/70"}`}>
                      {textoTitulo(x, a.base)}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] leading-tight text-muted-foreground">
                      {x.req && <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: rareza.color }} aria-hidden />}
                      <span className="min-w-0">{!x.req ? "Nada debajo de tu nombre" : abierta ? `${rareza.nombre} · ${comoSeAbre(x.req)}` : comoSeAbre(x.req)}</span>
                    </span>
                  </span>
                  {!abierta && <Lock className="w-4 h-4 shrink-0 text-muted-foreground" />}
                  {puesta && <Check className="w-4 h-4 shrink-0 text-amber-600" strokeWidth={3} />}
                </button>
              </li>
            );
          })}
        </ul>
        {faltan.length > TITULOS_CERCA && (
          <button
            type="button"
            onClick={() => setTodos(!todos)}
            className="mt-2 w-full h-10 rounded-2xl border border-border text-sm font-bold"
            data-testid="titulos-todos"
            aria-expanded={todos}
          >
            {todos ? "Ver solo los más cerca" : `Ver todos los que faltan (${faltan.length})`}
          </button>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------- el vestidor

function Vestidor({ r, aspecto }: { r: RespuestaLogros; aspecto: Aspecto }) {
  const abiertos: Abiertos = useMemo(() => abiertosDe(r), [r]);
  const [a, setA] = useState<Aspecto>(aspecto);
  const [auto, setAuto] = useState(r.aspectoAuto);
  const [pestana, setPestana] = useState<Pestana>("torso");
  const [prueba, setPrueba] = useState<{ vista: Aspecto; id: string; texto: string; pct: number | null; titulo?: string } | null>(null);
  const [gesto, setGesto] = useState<{ id: string; n: number } | null>(null);
  const [estado, setEstado] = useState<"" | "guardando" | "guardado" | "error">("");
  const reloj = useRef<number | undefined>(undefined);
  const nGesto = useRef(0);
  const filaPestanas = useRef<HTMLDivElement>(null);
  useEffect(() => () => window.clearTimeout(reloj.current), []);

  const guardar = (nuevo: Aspecto, autoNuevo: boolean) => {
    setEstado("guardando");
    window.clearTimeout(reloj.current);
    reloj.current = window.setTimeout(async () => {
      try {
        await guardarAspecto({ aspecto: nuevo, auto: autoNuevo });
        setEstado("guardado");
      } catch {
        setEstado("error");
      }
    }, 600);
  };
  /** Un cambio (se guarda solo). Una prenda elegida a mano apaga «Se viste solo»; los rasgos no lo tocan. */
  const cambiar = (c: Partial<Aspecto>, deRopa: boolean) => {
    const nuevo = { ...a, ...c };
    const autoNuevo = deRopa ? false : auto;
    setA(nuevo);
    setAuto(autoNuevo);
    setPrueba(null);
    guardar(nuevo, autoNuevo);
  };
  const alternarAuto = async () => {
    const nuevo = !auto;
    window.clearTimeout(reloj.current);
    setAuto(nuevo);
    setPrueba(null);
    // (al encenderlo se ve al momento con lo mejor que ganó; el servidor lo confirma)
    if (nuevo) setA(vestirSolo3D(a, abiertos));
    setEstado("guardando");
    try {
      const res = await guardarAspecto({ aspecto: a, auto: nuevo });
      setA(res.aspecto);
      setEstado("guardado");
    } catch {
      setAuto(!nuevo);
      setEstado("error");
    }
  };
  const probar = (vista: Aspecto, id: string, req: Requisito3D, titulo?: string) => {
    const c = comoLoAbro(req, r);
    setPrueba({ vista, id, texto: c.texto, pct: c.pct, titulo });
  };
  const lucirGesto = (id: string) => setGesto({ id, n: ++nGesto.current });
  /** Un conjunto que no tiene completo: cómo se vería con todo (otra vez, lo quita). */
  const probarConjunto = (c: Conjunto3D, alternar = true) => {
    if (alternar && prueba?.id === c.premio) return setPrueba(null);
    probar(conElConjunto(a, c), c.premio, { conjunto: c.id }, c.tipo === "traje" ? "Así se vería con el conjunto completo." : "Así se vería con el premio.");
  };
  /** Una pieza que le falta de un conjunto: cómo se vería y cómo se abre. */
  const probarPieza = (id: string) => {
    const p = prenda3D(id);
    if (p) probar(conPrendas(a, [id]), id, p.req);
  };
  /** Desde el camino: va a la pestaña de lo que abre y lo prueba (el gesto, además, lo hace; el premio de un conjunto, con el conjunto entero). */
  const verDelCamino = (id: string, req: Requisito3D) => {
    const c = conjuntoDelPremio(id);
    const g = c ? null : id.startsWith("gesto:") ? id.slice(6) : null;
    const p = c || g ? null : prenda3D(id);
    if (!c && !g && !p) return;
    const destino: Pestana = c ? "conjuntos" : g ? "gestos" : esDeFoto(p!) ? "foto" : (p!.ranura as Pestana);
    setPestana(destino);
    if (c) probarConjunto(c, false);
    else probar(conPrendas(a, [id]), id, req, p && esDeFoto(p) ? PRUEBA_FOTO : undefined);
    if (g) lucirGesto(g);
    // (en el teléfono la pestaña puede quedar fuera de la fila: la fila se desliza hasta ella, sin mover la página)
    requestAnimationFrame(() => {
      const fila = filaPestanas.current;
      const boton = fila?.querySelector<HTMLElement>(`[data-testid="pestana-${destino}"]`);
      if (!fila || !boton) return;
      const f = fila.getBoundingClientRect();
      const b = boton.getBoundingClientRect();
      const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      fila.scrollTo({ left: fila.scrollLeft + (b.left - f.left) - (f.width - b.width) / 2, behavior: quieto ? "auto" : "smooth" });
    });
  };

  const ganables = [...PRENDAS_3D.filter((x) => x.req), ...GESTOS_3D.filter((g) => g.req)];
  const tiene = ganables.filter((x) => requisitoCumplido(x.req, abiertos)).length;
  const deRanura = (id: RanuraAspecto | "pecho") => PRENDAS_3D.filter((x) => x.ranura === id);
  const deRopa = pestana !== "tu" && pestana !== "gestos" && pestana !== "conjuntos" && pestana !== "foto";
  const lista = deRopa ? deRanura(pestana) : [];
  const completos = CONJUNTOS_3D.filter((c) => requisitoCumplido({ conjunto: c.id }, abiertos)).length;
  // (v7) el punto en «Marco y título»: ya ganó alguno y todavía no lleva ni marco ni título
  const avisoFoto = a.marco === "marco:nada" && a.titulo === "titulo:nada" && PRENDAS_3D.some((x) => x.req && esDeFoto(x) && prendaAbierta(x, abiertos));
  const tieneAqui = pestana === "gestos" ? GESTOS_3D.filter((g) => requisitoCumplido(g.req, abiertos)).length : lista.filter((x) => prendaAbierta(x, abiertos)).length;
  const totalAqui = pestana === "gestos" ? GESTOS_3D.length : lista.length;

  return (
    <div className="mt-4 md:grid md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:gap-6 md:items-start">
      {/* lo que se ve (arriba en el teléfono, al lado en la computadora) */}
      <div className="sticky top-[72px] z-30 md:top-24">
        <div className="relative rounded-3xl border border-amber-300/60 overflow-hidden shadow-sm bg-card">
          <Personaje3D
            aspecto={prueba?.vista ?? a}
            alto={250}
            llenar
            girable
            gesto={gesto}
            encuadre={ENCUADRE_PESTANA[pestana]}
            className="w-full md:!h-[440px]"
            etiqueta="Tu personaje. Gíralo con el dedo o con las flechas."
          />
          {pestana === "foto" && <ComoTeVen aspecto={prueba?.vista ?? a} />}
          <p className="pointer-events-none absolute left-3 top-2.5 text-[11px] font-semibold text-muted-foreground" data-testid="vestidor-estado" aria-live="polite">
            {estado === "guardando" ? "Guardando…" : estado === "guardado" ? "Guardado" : estado === "error" ? "No se pudo guardar" : ""}
          </p>
        </div>
        {prueba && (
          <div className="mt-2 rounded-2xl border border-sky-400/70 bg-card p-2.5 shadow-md flex items-start gap-2.5 text-left" data-testid="vestidor-prueba" aria-live="polite">
            <Lock className="w-4 h-4 mt-0.5 shrink-0 text-sky-600 dark:text-sky-400" />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-bold leading-tight">{prueba.titulo ?? "Así se vería. Todavía no la tienes."}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{prueba.texto}</p>
              {prueba.pct !== null && <Barra pct={prueba.pct} className="mt-1.5" />}
            </div>
            <button
              type="button"
              onClick={() => setPrueba(null)}
              aria-label="Quitar la prueba"
              className="w-9 h-9 shrink-0 rounded-full border border-border bg-background flex items-center justify-center"
              data-testid="vestidor-quitar-prueba"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="min-w-0">
        <div className="mt-3 md:mt-0 flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{`Tienes ${tiene} de ${ganables.length} cosas ganadas con tus logros.`}</p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={auto}
          onClick={alternarAuto}
          className="mt-2 w-full flex items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left"
          data-testid="vestidor-auto"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-sm">Se viste solo</span>
            <span className="block text-xs text-muted-foreground mt-0.5">
              {auto ? "Cada vez que ganas algo, tu personaje se pone lo mejor que tienes." : "Lo vistes tú: lo que ganes te espera aquí."}
            </span>
          </span>
          <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${auto ? "bg-amber-500" : "bg-muted-foreground/30"}`} aria-hidden>
            <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${auto ? "left-[22px]" : "left-0.5"}`} />
          </span>
        </button>

        <Camino r={r} a={a} probando={prueba?.id ?? null} alVer={verDelCamino} />

        {/* (botones y no pestañas de Radix: el estilo global de [role="tab"] es el del panel interno) */}
        <div ref={filaPestanas} className="mt-3 -mx-4 px-4 md:mx-0 md:px-0 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Qué quieres cambiar">
          {PESTANAS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={pestana === t.id}
              onClick={() => {
                setPestana(t.id);
                setPrueba(null);
              }}
              className={`shrink-0 h-10 px-3.5 rounded-full text-sm font-bold border ${pestana === t.id ? "bg-amber-500 text-white border-amber-500" : "border-border bg-card"}`}
              data-testid={`pestana-${t.id}`}
            >
              {t.nombre}
              {t.id === "foto" && avisoFoto && pestana !== "foto" && (
                <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-amber-500 align-middle ring-2 ring-card" aria-label="tienes algo nuevo" data-testid="aviso-foto" />
              )}
            </button>
          ))}
        </div>

        {pestana !== "tu" && (
          <p className="mt-3 text-xs text-muted-foreground">
            {pestana === "conjuntos"
              ? `Junta todas las piezas de un conjunto y ganas su premio. Tienes ${completos} de ${CONJUNTOS_3D.length} completos.`
              : pestana === "foto"
              ? "Lo que ven los demás en el cuadro de honor y en las clasificaciones: el marco alrededor de tu foto y el título debajo de tu nombre."
              : pestana === "pecho"
              ? `Puedes llevar hasta ${MAX_PECHO} a la vez sobre la ropa. Llevas ${a.pecho.length}. Tienes ${tieneAqui} de ${totalAqui}.`
              : pestana === "gestos"
                ? `Tienes ${tieneAqui} de ${totalAqui}. Toca uno para verlo.`
                : `Tienes ${tieneAqui} de ${totalAqui}. Toca una que no tengas para ver cómo te quedaría.`}
          </p>
        )}

        {pestana === "tu" ? (
          <div className="mt-4 grid gap-5" data-testid="vestidor-tu">
            <div>
              <p className="font-bold text-sm mb-2">Soy</p>
              <div className="grid grid-cols-2 gap-2">
                {BASES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={a.base === b.id}
                    onClick={() => a.base !== b.id && cambiar({ base: b.id, pelo: aspectoInicial(b.id).pelo, barba: false }, false)}
                    className={`h-11 rounded-2xl border-2 font-bold ${a.base === b.id ? "border-amber-500 bg-amber-500/10" : "border-border"}`}
                    data-testid={`vestidor-base-${b.id}`}
                  >
                    {b.nombre}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="font-bold text-sm mb-2">Piel</p>
              <ElegirPiel a={a} cambiar={(c) => cambiar(c, false)} />
            </div>
            <ElegirOjos a={a} cambiar={(c) => cambiar(c, false)} />
            <ElegirPelo a={a} cambiar={(c) => cambiar(c, false)} />
          </div>
        ) : pestana === "conjuntos" ? (
          <ul className="mt-3 grid gap-3" data-testid="vestidor-conjuntos">
            {CONJUNTOS_3D.map((c) => (
              <TarjetaConjunto
                key={c.id}
                c={c}
                a={a}
                abiertos={abiertos}
                probando={prueba?.id === c.premio}
                alProbar={probarConjunto}
                alPoner={(x) => cambiar(conPrendas(a, loQuePone(x, abiertos)), true)}
                alVerPieza={probarPieza}
              />
            ))}
          </ul>
        ) : pestana === "foto" ? (
          <MarcoYTitulo
            a={a}
            r={r}
            abiertos={abiertos}
            probando={prueba?.id ?? null}
            alPoner={(c) => cambiar(c, true)}
            alProbar={(vista, x) => probar(vista, x.id, x.req, PRUEBA_FOTO)}
          />
        ) : pestana === "gestos" ? (
          <div className="mt-3 grid grid-cols-2 gap-2" data-testid="vestidor-gestos">
            {GESTOS_3D.map((g) => {
              const abierta = requisitoCumplido(g.req, abiertos);
              const puesta = a.gesto === g.id;
              const Icono = ICONO_GESTO[g.id] ?? Sparkles;
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={puesta}
                  onClick={() => {
                    if (abierta) {
                      if (!puesta) cambiar({ gesto: g.id }, true);
                    } else probar({ ...a, gesto: g.id }, `gesto:${g.id}`, g.req);
                    lucirGesto(g.id);
                  }}
                  className={`relative rounded-2xl border-2 p-3 flex items-center gap-2.5 text-left ${puesta ? "border-amber-500 bg-amber-500/10" : prueba?.id === `gesto:${g.id}` ? "border-sky-500 bg-sky-500/10" : "border-border"}`}
                  data-testid={`gesto-${g.id}`}
                >
                  <span className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${abierta ? "bg-amber-500/15 text-amber-700 dark:text-amber-300" : "bg-muted text-muted-foreground"}`}>
                    <Icono className="w-5 h-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold leading-tight">{g.nombre}</span>
                    <span className="block text-[11px] text-muted-foreground leading-tight mt-0.5">{abierta ? (puesta ? "Lo hace de vez en cuando" : "Toca para verlo") : comoSeAbre(g.req)}</span>
                  </span>
                  {!abierta && <Lock className="w-4 h-4 shrink-0 text-muted-foreground" />}
                  {puesta && <Check className="w-4 h-4 shrink-0 text-amber-600" strokeWidth={3} />}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-3 gap-2" data-testid={`prendas-${pestana}`}>
            {lista.map((x) => {
              const abierta = prendaAbierta(x, abiertos);
              const enPecho = x.ranura === "pecho";
              const puesta = enPecho ? a.pecho.includes(x.id) : a[x.ranura as RanuraAspecto] === x.id;
              const vista: Aspecto = enPecho ? { ...a, pecho: [x.id] } : { ...a, [x.ranura]: x.id };
              const tocar = () => {
                if (!abierta) {
                  const conEsta: Aspecto = enPecho ? { ...a, pecho: [...a.pecho.filter((p) => p !== x.id), x.id].slice(-MAX_PECHO) } : { ...a, [x.ranura]: x.id };
                  return probar(conEsta, x.id, x.req);
                }
                if (enPecho) cambiar({ pecho: puesta ? a.pecho.filter((p) => p !== x.id) : [...a.pecho, x.id].slice(-MAX_PECHO) }, true);
                else if (!puesta) cambiar({ [x.ranura]: x.id } as Partial<Aspecto>, true);
              };
              return (
                <Ficha key={x.id} prenda={x} vista={vista} encuadre={ENCUADRE[x.ranura]} abierta={abierta} puesta={puesta} probando={prueba?.id === x.id} alTocar={tocar} />
              );
            })}
          </div>
        )}

        {(deRopa || pestana === "conjuntos" || pestana === "foto") && (
          <div className="mt-5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground" aria-label="Rarezas">
            {RAREZAS.map((x) => (
              <span key={x.n} className="inline-flex items-center gap-1">
                <span className="h-1.5 w-4 rounded-full" style={{ background: x.color }} aria-hidden /> {x.nombre}
              </span>
            ))}
          </div>
        )}
        <p className="mt-4 text-xs text-center text-muted-foreground">Tu personaje se ve en tus logros, en el cuadro de honor y como tu foto en las clasificaciones. Todo es de adorno: no cambia tu nota.</p>
      </div>
    </div>
  );
}
