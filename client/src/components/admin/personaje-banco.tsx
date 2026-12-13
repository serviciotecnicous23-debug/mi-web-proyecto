// El banco de comparación del personaje de estudio (docs/academia-personaje-comparativa.md). Solo lo ve la
// Administración, en su panel (?tab=personaje).
// - Escenas fijas (mismos alumnos, misma ropa, mismo encuadre): la foto guardada de la versión anterior al lado de cómo se
//   dibuja ahora. Así cada mejora se mide contra lo que había y nada empeora sin que se note.
// - La tabla contra las apps que ya lo hacen (Duolingo, Memoji, Bitmoji, Roblox, Fortnite, Habitica, Finch, Tomodachi).
// - Una vista viva para probar los gestos y medir lo que cuesta dibujarlo en el teléfono.
// Para guardar las fotos de una versión: en local, `window.__bancoPersonaje()` devuelve las escenas en WebP (ver la guía).
import { useEffect, useRef, useState } from "react";
import { Gauge, Sparkles } from "lucide-react";
import { GESTOS_3D, aspectoInicial, type Aspecto } from "@shared/academia-personaje";
import { Personaje3D, cargarMotor, type Encuadre } from "@/components/academia/personaje3d";
import { Button } from "@/components/ui/button";

// ---------------------------------------------------------------- las versiones y las escenas

/**
 * Las versiones del personaje; la última es la que se dibuja ahora y las demás tienen sus fotos guardadas. Una versión
 * que no cambió el dibujo de las escenas no guarda fotos: `fotos` dice de qué versión son las suyas.
 */
type VersionPersonaje = { id: string; fecha: string; nota: string; fotos?: string };
export const VERSIONES_PERSONAJE: readonly VersionPersonaje[] = [
  { id: "v1", fecha: "10-dic-2026", nota: "Primera versión 3D (PR #310)" },
  { id: "v2", fecha: "10-dic-2026", nota: "Estudio de foto, ojos vivos y de color, manos abiertas, cámara que se acerca y rareza a la vista" },
  { id: "v3", fecha: "10-dic-2026", nota: "Gestos hechos a mano en el motor: saludar, orar, aplaudir, la reverencia y alabar" },
  { id: "v4", fecha: "11-dic-2026", nota: "El revelado al ganar una prenda (llega con su rareza, se la pone, gira y salta) y el brillo de las legendarias", fotos: "v3" },
  { id: "v5", fecha: "11-dic-2026", nota: "El camino: lo próximo que se abre con cuánto falta, para probárselo de un toque (en el vestidor y en la tarjeta de logros)", fotos: "v3" },
  {
    id: "v6",
    fecha: "11-dic-2026",
    nota: "Los conjuntos: 4 trajes y 2 colecciones con su premio (tres resplandores y tres medallas nuevas), su pestaña en el vestidor y el premio en el camino y en la celebración",
    fotos: "v3",
  },
  {
    id: "v7",
    fecha: "11-dic-2026",
    nota: "El marco y el título junto a la foto: 9 marcos y 41 títulos (en masculino y femenino) que se ganan con los logros y se ven en el cuadro de honor, el perfil y la clasificación de cada materia",
    fotos: "v3",
  },
];
const ANTERIOR = VERSIONES_PERSONAJE[VERSIONES_PERSONAJE.length - 2];
const ACTUAL = VERSIONES_PERSONAJE[VERSIONES_PERSONAJE.length - 1];

/** `gesto`: la foto en ese momento de un gesto hecho a mano (desde v3). */
type Escena = { id: string; titulo: string; aspecto: Aspecto; encuadre: Encuadre; gesto?: { id: string; t: number } };

const de = (base: "h" | "m", o: Partial<Aspecto>): Aspecto => ({ ...aspectoInicial(base), ...o });

const MINISTERIO = de("h", {
  piel: 7, pelo: "rapado", colorPelo: 0, barba: true, torso: "torso:uniforme", piernas: "piernas:estudio-oscuro", pies: "pies:botas-oscuras",
  mano: "mano:libro", pecho: ["pecho:medalla-n1", "pecho:boton-llama"],
});
const RADIO = de("m", {
  piel: 2, pelo: "monos", colorPelo: 7, torso: "torso:uniforme-radio", piernas: "piernas:estudio-oscuro", pies: "pies:botas-oscuras",
  mano: "mano:nada", pecho: ["pecho:boton-radio", "pecho:medalla-oro"],
});
const LEGENDARIO = de("h", {
  piel: 4, pelo: "raya", colorPelo: 8, barba: true, torso: "torso:camino-honor", piernas: "piernas:camino-jacinto", pies: "pies:camino-arena",
  cabeza: "cabeza:birrete", hombros: "hombros:estola-honor", mano: "mano:gran-rollo", aura: "aura:fuego",
  pecho: ["pecho:medalla-n5", "pecho:medalla-maestria", "pecho:medalla-materias"],
});
const EPICA = de("m", {
  piel: 9, pelo: "largo", colorPelo: 0, torso: "torso:camino-purpura", piernas: "piernas:camino-grana", pies: "pies:camino",
  cabeza: "cabeza:olivo", hombros: "hombros:estola", mano: "mano:arpa", aura: "aura:resplandor", pecho: ["pecho:medalla-mision", "pecho:boton-estrella"],
});
const NUEVA = de("m", { piel: 5, pelo: "largo", colorPelo: 1, torso: "torso:estudio-azul" });

export const ESCENAS_BANCO: readonly Escena[] = [
  { id: "nuevo-h", titulo: "Alumno nuevo", aspecto: de("h", { piel: 3 }), encuadre: "cuerpo" },
  { id: "nueva-m", titulo: "Alumna nueva", aspecto: NUEVA, encuadre: "cuerpo" },
  { id: "ministerio", titulo: "Uniforme del ministerio", aspecto: MINISTERIO, encuadre: "cuerpo" },
  { id: "radio", titulo: "Uniforme de la radio", aspecto: RADIO, encuadre: "cuerpo" },
  { id: "legendario", titulo: "Todo legendario", aspecto: LEGENDARIO, encuadre: "cuerpo" },
  { id: "epica", titulo: "Épica", aspecto: EPICA, encuadre: "cuerpo" },
  { id: "cara-h", titulo: "La cara (él)", aspecto: MINISTERIO, encuadre: "cara" },
  { id: "cara-m", titulo: "La cara (ella)", aspecto: NUEVA, encuadre: "cara" },
  { id: "ojos", titulo: "Ojos de color (desde v2)", aspecto: { ...NUEVA, piel: 1, colorPelo: 6, ojos: 6 }, encuadre: "cara" },
  { id: "foto", titulo: "Foto de perfil", aspecto: EPICA, encuadre: "busto" },
  { id: "pecho", titulo: "Medallas en el pecho", aspecto: LEGENDARIO, encuadre: "pecho" },
  { id: "mano", titulo: "En la mano", aspecto: EPICA, encuadre: "medio" },
  { id: "pies", titulo: "Pantalón y calzado", aspecto: RADIO, encuadre: "piernas" },
  { id: "saludar", titulo: "Saludando (desde v3)", aspecto: { ...EPICA, gesto: "saluda" }, encuadre: "cuerpo", gesto: { id: "saluda", t: 1.05 } },
  { id: "orar", titulo: "En oración (desde v3)", aspecto: { ...NUEVA, gesto: "ora" }, encuadre: "cuerpo", gesto: { id: "ora", t: 2.2 } },
  { id: "aplaudir", titulo: "Aplaudiendo (desde v3)", aspecto: { ...RADIO, gesto: "aplaude" }, encuadre: "cuerpo", gesto: { id: "aplaude", t: 1.3 } },
  { id: "reverencia", titulo: "Reverencia (desde v3)", aspecto: { ...LEGENDARIO, gesto: "reverencia" }, encuadre: "cuerpo", gesto: { id: "reverencia", t: 1.2 } },
  { id: "alabar", titulo: "Alabando (desde v3)", aspecto: { ...MINISTERIO, gesto: "alaba" }, encuadre: "cuerpo", gesto: { id: "alaba", t: 2.2 } },
];

/** El tamaño de cada foto del banco (en píxeles de la foto guardada). */
export function tamanoEscena(e: Escena): { ancho: number; alto: number } {
  return e.encuadre === "cuerpo" || e.encuadre === "medio" || e.encuadre === "piernas" ? { ancho: 300, alto: 480 } : { ancho: 300, alto: 300 };
}

// ---------------------------------------------------------------- la tabla contra las otras apps

type Dimension = { id: string; nombre: string; referencias: string; antes: number; ahora: number; falta: string };

/**
 * Cómo está cada parte del personaje frente a lo que hacen otras apps (0 = no hay, 5 = como la mejor). `antes` es la
 * versión anterior y `ahora` la actual; `falta`, lo que todavía separa de la mejor. Se revisa con cada versión.
 */
export const EVALUACION_PERSONAJE: readonly Dimension[] = [
  { id: "creacion", nombre: "Creación", referencias: "Memoji, Duolingo, Tomodachi («Ayúdame»)", antes: 3, ahora: 3, falta: "Más opciones (cara, cuerpo, pelo) y un modo guiado con preguntas para los mayores. Ya se acerca a lo que se elige." },
  { id: "cara", nombre: "Cara y expresión", referencias: "Memoji, Roblox (cabezas dinámicas), Tomodachi", antes: 3, ahora: 3, falta: "Ya parpadea, mira, tiene ojos de color y los cierra al orar; falta elegir forma de ojos, cejas y boca, y sonreír." },
  { id: "cuerpo", nombre: "Cuerpo y diversidad", referencias: "Duolingo (forma de cuerpo), Memoji, Sims", antes: 1, ahora: 1, falta: "Estatura y complexión; edad (canas y arrugas)." },
  { id: "pelo", nombre: "Pelo", referencias: "Tomodachi (115+), Memoji", antes: 1, ahora: 1, falta: "Más peinados; velo y pañuelo para ellas." },
  { id: "ropa", nombre: "Variedad de ropa", referencias: "Bitmoji (pieza por pieza), Roblox (capas)", antes: 2, ahora: 2, falta: "Ropa de hoy (polo, camisa, suéter, falda, toga) con formas distintas, no solo colores." },
  { id: "colores", nombre: "Colores por prenda", referencias: "Bitmoji, Fortnite (estilos), Roblox", antes: 1, ahora: 1, falta: "Tintes que se ganan y se eligen por prenda." },
  { id: "rareza", nombre: "Rareza a la vista", referencias: "Tarjetas de juegos, Fortnite (series)", antes: 5, ahora: 5, falta: "Poco: ya hay color, nombre y fondo en cada prenda, un brillo que pasa por las legendarias y los rayos de su color al revelarlas." },
  { id: "luz", nombre: "Luz y escenario", referencias: "Fortnite (taquilla), fotos de estudio", antes: 4, ahora: 4, falta: "Fondos que se ganan (aula, templo, radio)." },
  { id: "vida", nombre: "Vida: respira, parpadea, mira", referencias: "Memoji, Finch", antes: 4, ahora: 4, falta: "Expresiones de la boca y que reaccione al tocarlo." },
  { id: "gestos", nombre: "Gestos (habilidades)", referencias: "Roblox y Fortnite (emotes), Habitica", antes: 3, ahora: 3, falta: "Ya saluda, ora, aplaude, hace la reverencia y alaba (11 gestos). Falta llegar a decenas: de temporada (Navidad, Pascua), en pareja y con sonido, y que la foto de las listas lo muestre con su gesto." },
  { id: "revelado", nombre: "Revelado al ganar algo", referencias: "Duolingo (eventos), Fortnite (pase)", antes: 4, ahora: 4, falta: "Ya tiene escena propia: la prenda llega con su rareza, se la pone con un destello y sonido, gira y salta (si abre un gesto, lo hace). Falta que la cámara se acerque a lo nuevo y poder compartir ese momento." },
  { id: "progreso", nombre: "Lo que sigue a la vista", referencias: "Fortnite (pista del pase), Finch", antes: 4, ahora: 4, falta: "Ya hay un camino con lo próximo que se abre, cuánto falta y probárselo de un toque (en el vestidor) y el premio que viene en la tarjeta de logros. Falta un aviso cuando está a punto de ganar algo y ver la temporada entera de una vez." },
  {
    id: "colecciones",
    nombre: "Colecciones y conjuntos",
    referencias: "Fortnite, Pokémon GO",
    antes: 3,
    ahora: 3,
    falta: "Ya hay 6 conjuntos (4 trajes y 2 colecciones, una de ellas la académica) con un premio que solo se gana completándolos: tres resplandores y tres medallas; tienen su pestaña en el vestidor y el premio sale en el camino y en la celebración. Falta la armadura de Dios (piezas nuevas) y conjuntos por temporada.",
  },
  {
    id: "social",
    nombre: "En las listas y el perfil",
    referencias: "Bitmoji, Roblox, Duolingo",
    antes: 3,
    ahora: 4,
    falta: "Ya lleva un marco alrededor de la foto y un título debajo del nombre (9 marcos y 41 títulos que se ganan) en el cuadro de honor, el perfil y la clasificación de cada materia. Falta que la foto de las listas lo muestre con su gesto y un fondo que se gana.",
  },
  { id: "compartir", nombre: "Compartir", referencias: "Bitmoji (stickers), Memoji", antes: 0, ahora: 0, falta: "Una tarjeta con el personaje para WhatsApp." },
  { id: "telefono", nombre: "Rendimiento en el teléfono", referencias: "Duolingo (liviano)", antes: 3, ahora: 3, falta: "Medir en un teléfono modesto de verdad." },
];

const promedio = (k: "antes" | "ahora") => EVALUACION_PERSONAJE.reduce((s, d) => s + d[k], 0) / EVALUACION_PERSONAJE.length;

// ---------------------------------------------------------------- la página

function Puntos({ n, color }: { n: number; color: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n} de 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={`h-2 w-4 rounded-full ${i < n ? color : "bg-muted"}`} />
      ))}
    </span>
  );
}

function FotoGuardada({ version, escena }: { version: string; escena: Escena }) {
  const [falla, setFalla] = useState(false);
  const t = tamanoEscena(escena);
  if (falla) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-xl bg-muted/50 p-2 text-center text-xs text-muted-foreground" style={{ aspectRatio: `${t.ancho} / ${t.alto}` }}>
        Sin foto guardada de esta versión
      </div>
    );
  }
  return (
    <img
      src={`/academia/personaje-banco/${version}/${escena.id}.webp`}
      alt=""
      className="w-full rounded-xl bg-gradient-to-b from-amber-50 via-orange-50/70 to-stone-200/70 dark:from-stone-800 dark:via-stone-900 dark:to-stone-950"
      style={{ aspectRatio: `${t.ancho} / ${t.alto}` }}
      onError={() => setFalla(true)}
      loading="lazy"
    />
  );
}

function FotoAhora({ escena, ancho }: { escena: Escena; ancho: number }) {
  const t = tamanoEscena(escena);
  const [url, setUrl] = useState<string | null>(null);
  // (las escenas de un gesto se retratan en ese momento del gesto)
  useEffect(() => {
    if (!escena.gesto) return;
    let vivo = true, hecho: string | null = null;
    void cargarMotor()
      .then((m) => m.retratar(escena.aspecto, { ancho: t.ancho, alto: t.alto, encuadre: escena.encuadre, gesto: escena.gesto }))
      .then((b) => {
        if (!b || !vivo) return;
        hecho = URL.createObjectURL(b);
        setUrl(hecho);
      })
      .catch(() => undefined);
    return () => {
      vivo = false;
      if (hecho) URL.revokeObjectURL(hecho);
    };
  }, [escena, t.ancho, t.alto]);
  if (!escena.gesto) return <Personaje3D aspecto={escena.aspecto} encuadre={escena.encuadre} ancho={ancho} alto={Math.round((ancho * t.alto) / t.ancho)} className="rounded-xl" />;
  return url ? (
    <img src={url} alt="" className="w-full rounded-xl bg-gradient-to-b from-amber-50 via-orange-50/70 to-stone-200/70 dark:from-stone-800 dark:via-stone-900 dark:to-stone-950" style={{ aspectRatio: `${t.ancho} / ${t.alto}` }} />
  ) : (
    <div className="w-full rounded-xl bg-muted/50 animate-pulse" style={{ aspectRatio: `${t.ancho} / ${t.alto}` }} />
  );
}

type Medidas = { llamadas: number; triangulos: number; geometrias: number; texturas: number; kb: number };

function VistaViva() {
  const [escena, setEscena] = useState(ESCENAS_BANCO[2]);
  const [gesto, setGesto] = useState<{ id: string; n: number } | null>(null);
  const [medidas, setMedidas] = useState<Medidas | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  const medir = async () => {
    const m = await cargarMotor();
    const r = m.medidasUltimoEscenario();
    const kb = performance
      .getEntriesByType("resource")
      .filter((e) => e.name.includes("/modelos/personaje/"))
      .reduce((s, e) => s + ((e as PerformanceResourceTiming).transferSize || (e as PerformanceResourceTiming).encodedBodySize || 0), 0);
    setMedidas(r ? { ...r, kb: Math.round(kb / 1024) } : null);
  };
  return (
    <section className="rounded-2xl border bg-card p-4" data-testid="banco-vivo">
      <h3 className="font-semibold flex items-center gap-2"><Sparkles className="w-4 h-4 text-orange-500" aria-hidden="true" /> En vivo</h3>
      <p className="text-sm text-muted-foreground mt-1">Gíralo con el dedo, prueba cada gesto y mide lo que cuesta dibujarlo.</p>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
        {ESCENAS_BANCO.filter((e) => e.encuadre === "cuerpo").map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => setEscena(e)}
            className={`shrink-0 rounded-full h-10 px-4 text-sm border ${escena.id === e.id ? "bg-orange-600 border-orange-600 text-white" : "bg-card border-border"}`}
          >
            {e.titulo}
          </button>
        ))}
      </div>
      <div ref={caja} className="mt-3">
        <Personaje3D aspecto={escena.aspecto} alto={420} llenar vivo girable gesto={gesto} className="rounded-2xl" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {GESTOS_3D.filter((g) => g.id !== "tranquilo").map((g) => (
          <Button key={g.id} variant="outline" className="h-10" onClick={() => setGesto((x) => ({ id: g.id, n: (x?.n ?? 0) + 1 }))}>
            {g.nombre}
          </Button>
        ))}
        <Button variant="outline" className="h-10" onClick={() => setGesto((x) => ({ id: "celebrar", n: (x?.n ?? 0) + 1 }))}>Celebrar un logro</Button>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Button className="h-11" onClick={() => void medir()} data-testid="banco-medir"><Gauge className="w-4 h-4 mr-2" aria-hidden="true" /> Medir</Button>
        {medidas && (
          <p className="text-sm text-muted-foreground" data-testid="banco-medidas">
            {medidas.llamadas} dibujos por cuadro · {medidas.triangulos.toLocaleString("es")} triángulos · {medidas.texturas} texturas · {medidas.kb} KB de modelos bajados
          </p>
        )}
      </div>
    </section>
  );
}

export default function BancoPersonaje() {
  const ancho = 150;
  // (en local: las fotos de todas las escenas, para guardarlas como la versión que se va)
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const w = window as unknown as {
      __bancoPersonaje?: () => Promise<{ id: string; datos: string | null }[]>;
      __retratoPersonaje?: (id: string, extra?: { t?: number; vivo?: boolean; encuadre?: Encuadre; ancho?: number; alto?: number }) => Promise<string | null>;
    };
    // (una sola escena, con otro momento, encuadre o tamaño: para mirar de cerca)
    w.__retratoPersonaje = async (id: string, extra: { t?: number; vivo?: boolean; encuadre?: Encuadre; ancho?: number; alto?: number } = {}) => {
      const e = ESCENAS_BANCO.find((x) => x.id === id);
      if (!e) return null;
      const m = await cargarMotor();
      const t = tamanoEscena(e);
      const gesto = e.gesto ? { id: e.gesto.id, t: extra.t ?? e.gesto.t, vivo: extra.vivo } : undefined;
      const b = await m.retratar(e.aspecto, { ancho: extra.ancho ?? t.ancho, alto: extra.alto ?? t.alto, encuadre: extra.encuadre ?? e.encuadre, gesto });
      return b ? await new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(b); }) : null;
    };
    w.__bancoPersonaje = async () => {
      const m = await cargarMotor();
      const out: { id: string; datos: string | null }[] = [];
      for (const e of ESCENAS_BANCO) {
        const t = tamanoEscena(e);
        const b = await m.retratar(e.aspecto, { ancho: t.ancho, alto: t.alto, encuadre: e.encuadre, gesto: e.gesto });
        const datos = b ? await new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(b); }) : null;
        out.push({ id: e.id, datos });
      }
      return out;
    };
    return () => {
      delete w.__bancoPersonaje;
      delete w.__retratoPersonaje;
    };
  }, []);
  const a = promedio("antes");
  const h = promedio("ahora");
  return (
    <div className="space-y-6 pb-24" data-testid="banco-personaje">
      <section className="rounded-2xl border bg-card p-4">
        <h2 className="text-lg font-semibold">El personaje frente a otras apps</h2>
        <p className="text-sm text-muted-foreground mt-1">
          De 0 a 5, cada parte comparada con la app que mejor la hace. {ANTERIOR.id} ({ANTERIOR.fecha}): {ANTERIOR.nota}. {ACTUAL.id} ({ACTUAL.fecha}): {ACTUAL.nota}.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Antes ({ANTERIOR.id})</p><p className="text-2xl font-semibold">{a.toFixed(1)}</p></div>
          <div className="rounded-xl bg-orange-500/10 p-3"><p className="text-xs text-muted-foreground">Ahora ({ACTUAL.id})</p><p className="text-2xl font-semibold text-orange-600 dark:text-orange-300">{h.toFixed(1)}</p></div>
        </div>
        <ul className="mt-4 divide-y">
          {EVALUACION_PERSONAJE.map((d) => (
            <li key={d.id} className="py-3" data-testid={`banco-dim-${d.id}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{d.nombre}</p>
                  <p className="text-xs text-muted-foreground">Se compara con: {d.referencias}</p>
                </div>
                <div className="shrink-0 text-right space-y-1">
                  <Puntos n={d.antes} color="bg-stone-400" />
                  <div><Puntos n={d.ahora} color="bg-orange-500" /></div>
                </div>
              </div>
              <p className="text-sm mt-1"><span className="text-muted-foreground">Falta:</span> {d.falta}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border bg-card p-4">
        <h3 className="font-semibold">Las mismas escenas, antes y ahora</h3>
        <p className="text-sm text-muted-foreground mt-1">
          {ANTERIOR.fotos
            ? `A la izquierda, la foto guardada de ${ANTERIOR.fotos} (${ANTERIOR.id} dibuja las escenas igual); a la derecha, como se dibuja hoy.`
            : `A la izquierda, la foto guardada de ${ANTERIOR.id}; a la derecha, como se dibuja hoy.`}
        </p>
        <ul className="mt-3 space-y-4">
          {ESCENAS_BANCO.map((e) => (
            <li key={e.id} data-testid={`banco-escena-${e.id}`}>
              <p className="text-sm font-medium mb-1">{e.titulo}</p>
              <div className="grid grid-cols-2 gap-2">
                <FotoGuardada version={ANTERIOR.fotos ?? ANTERIOR.id} escena={e} />
                <FotoAhora escena={e} ancho={ancho} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <VistaViva />
      <GuardarVersion />
    </div>
  );
}

/** Solo en local: descarga las fotos de todas las escenas para guardarlas como la versión actual (ver docs/academia-personaje-comparativa.md). */
function GuardarVersion() {
  const [estado, setEstado] = useState("");
  if (!import.meta.env.DEV) return null;
  const guardar = async () => {
    setEstado("Dibujando…");
    const m = await cargarMotor();
    let n = 0;
    for (const e of ESCENAS_BANCO) {
      const t = tamanoEscena(e);
      const b = await m.retratar(e.aspecto, { ancho: t.ancho, alto: t.alto, encuadre: e.encuadre, gesto: e.gesto });
      if (!b) continue;
      const url = URL.createObjectURL(b);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = `${e.id}.webp`;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      n++;
      await new Promise((r) => setTimeout(r, 400));
    }
    setEstado(`Listo: ${n} fotos. Muévelas a client/public/academia/personaje-banco/${ACTUAL.id}/`);
  };
  return (
    <section className="rounded-2xl border border-dashed bg-card p-4" data-testid="banco-guardar">
      <h3 className="font-semibold">Guardar las fotos de {ACTUAL.id} (solo en local)</h3>
      <p className="text-sm text-muted-foreground mt-1">
        Antes de cambiar el motor otra vez: descarga las fotos de esta versión y ponlas en su carpeta. Así la próxima versión se compara con esta.
      </p>
      <button type="button" onClick={guardar} className="mt-3 h-10 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white">
        Descargar las {ESCENAS_BANCO.length} fotos
      </button>
      {estado && <p className="mt-2 text-sm" aria-live="polite">{estado}</p>}
    </section>
  );
}
