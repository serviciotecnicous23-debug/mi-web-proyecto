/**
 * El mercado de la plaza y lo nuevo de la casa (shared/mercado.ts): comprar semillas, adornos, ropa y
 * el letrero; vender lo del alfolí; el huerto (sembrar, regar y cosechar); poner los adornos, vestirse
 * y nombrar la casa. El servidor lleva las cuentas (server/mercado.ts).
 */
import { useEffect, useMemo, useState } from "react";
import { Backpack, Eye, Loader2, ShoppingBasket, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ARTICULOS, HORNO_MAX, LETREROS, NOMBRE_RANURA, PUESTOS_MERCADO, RANURAS, RECETAS, SEMILLAS, articulo, calendarioDeTemporada, precioHoy, precioVentaHoy, ranuraDe,
  type Articulo, type Categoria, type MercadoEstado, type Ranura, type RecetaId, type TabMercado, type TiempoDeVenta,
} from "@shared/mercado";
import type { FigureLook } from "./three/characters";
import { MunecoQueGira, Probador } from "./ProbadorUI";
import type { CasaPrivada } from "@shared/ciudad";
import { MAX_POR_MUEBLE, mueble } from "@shared/casa-interior";
import { AYUDA_MUEBLES } from "@shared/economia";
import { PuestosView } from "./EconomiaUI";
import { ArtesanoView, IntercambioView } from "./TallerUI";
import { FARDO_MAX, IGUALES } from "@shared/taller";
import { gameStore } from "./store";
import { Card } from "./ui";
import { vistaDe } from "./casa/vistas3d";
import { EstacionDelHuerto } from "./CalendarioUI";
import { Gozo, Ico } from "./iconos";

type RespuestaMercado = MercadoEstado & { message?: string; cosecha?: { bien: string; cuanto: number }; vendido?: number; comprado?: string; colocado?: boolean; puesto?: boolean; alFardo?: boolean };

async function pedir(path: string, body?: unknown): Promise<{ ok: boolean; data: RespuestaMercado | null }> {
  try {
    const res = await fetch(`/api/jerusalen${path}`, {
      method: body === undefined ? "GET" : "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { ok: res.ok, data: (await res.json().catch(() => null)) as never };
  } catch {
    return { ok: false, data: null };
  }
}

/** El estado del mercado; cada cambio también se avisa a la ciudad (`alCambiar`). */
function useMercado(alCambiar?: (m: MercadoEstado) => void) {
  const [m, setM] = useState<MercadoEstado | null>(null);
  /** Cuándo llegó (para contar el tiempo del huerto). */
  const [recibido, setRecibido] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const recibir = (d: MercadoEstado) => {
    setM(d);
    setRecibido(Date.now());
  };
  useEffect(() => {
    void pedir("/mercado").then((r) => {
      if (r.ok && r.data) {
        recibir(r.data);
        alCambiar?.(r.data);
      } else setError(r.data?.message || "No se pudo abrir. Revisa tu conexión.");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const hacer = async (path: string, body: unknown, ok?: (d: NonNullable<Awaited<ReturnType<typeof pedir>>["data"]>) => void) => {
    setBusy(true);
    setError(null);
    const r = await pedir(path, body);
    setBusy(false);
    if (r.ok && r.data) {
      recibir(r.data);
      alCambiar?.(r.data);
      ok?.(r.data);
    } else setError(r.data?.message || "No se pudo. Intenta de nuevo.");
  };
  /** Vuelve a pedir el estado (después de ofrecer en el templo, que es otra ruta). */
  const recargar = async () => {
    const r = await pedir("/mercado");
    if (r.ok && r.data) {
      recibir(r.data);
      alCambiar?.(r.data);
    }
  };
  return { m, recibido, error, busy, hacer, recargar };
}

const NOMBRE_BIEN: Record<string, string> = { harina: "flor de harina", aceite: "aceite", corderos: "corderos" };
const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/**
 * La foto en 3D de un artículo (casa/vistas3d.ts): mientras se saca, se ve su dibujo; al tocarla, se ve en grande.
 * Así se sabe cómo queda cada cosa antes de comprarla.
 */
function VistaArticulo({ a, onVer, children }: { a: Articulo; onVer: (url: string) => void; children?: React.ReactNode }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    if (a.categoria === "mueble" || a.categoria === "adorno" || a.categoria === "ropa") void vistaDe(a.id).then((u) => vivo && setUrl(u));
    return () => {
      vivo = false;
    };
  }, [a.id, a.categoria]);
  return (
    <div className="tpl-vitrina relative aspect-square w-full overflow-hidden">
      {url ? (
        <button type="button" onClick={() => onVer(url)} className="block h-full w-full" aria-label={`Ver cómo se ve: ${a.nombre}`} data-testid={`vista-${a.id}`}>
          <img src={url} alt="" className="h-full w-full object-contain" draggable={false} />
        </button>
      ) : (
        <span className="flex h-full w-full items-center justify-center text-6xl" aria-hidden="true">
          <Ico e={a.icono} />
        </span>
      )}
      {children}
    </div>
  );
}

function tiempo(s: number) {
  const m = Math.floor(s / 60);
  return m >= 1 ? `${m} min` : `${s} s`;
}

/** Dónde se usa lo de cada puesto (para que no quede la duda después de comprar). */
const DONDE_SE_USA: Record<Categoria, string> = {
  mueble: "Los muebles van dentro de tu casa: entra por tu puerta, toca «Remodelar» y ponlos donde quieras. Tus vecinos pueden entrar a verlos.",
  semilla: "Las semillas se siembran en el huerto de tu casa: entra a tu casa y sal por la puerta del huerto (o Tu casa → 🌾 Huerto → «Ir a mi huerto»).",
  adorno: "Al comprarlo, el adorno se pone solo en la puerta de tu casa si queda lugar: tus vecinos lo ven. Lo cambias en Tu casa → 🪔 Adornos y ropa.",
  ropa: "Toca «Probar» para probártela antes de comprarla. Al comprarla te la pones enseguida y tus vecinos te ven con ella: túnicas, mantos, fajas, turbantes y velos, sandalias, el cayado, el rollo y el zurrón. La cambias en Tu casa → 🪔 Adornos y ropa.",
  letrero: "Después de comprarlo eliges el nombre de tu casa en Tu casa → 🪔 Adornos y ropa.",
};

/** Después de comprar: qué pasó con lo comprado y un botón para ir a usarlo. */
function SiguientePaso({ s, onCerrar, alEntrarACasa }: { s: { a: Articulo; colocado?: boolean; puesto?: boolean }; onCerrar: () => void; alEntrarACasa?: () => void }) {
  const irA = (pestana: "huerto" | "adornos" | "adentro") => {
    gameStore.close();
    if (pestana === "adentro" && alEntrarACasa) alEntrarACasa();
    // el huerto de la casa es un lugar: se va caminando a él (casa/huerto3d.ts)
    else if (pestana === "huerto") window.dispatchEvent(new Event("jer-huerto"));
    else gameStore.push({ kind: "casa", pestana: pestana === "adentro" ? "casa" : pestana });
  };
  const paso: Record<Categoria, { texto: string; boton: string; pestana: "huerto" | "adornos" | "adentro" }> = {
    mueble: {
      texto: "Está en el arcón de tu casa. Entra, toca «Remodelar» y ponlo donde quieras: tus vecinos lo verán cuando te visiten.",
      boton: "Entrar a mi casa",
      pestana: "adentro",
    },
    semilla: {
      texto: "Ahora siémbrala en el huerto de tu casa: ara el surco con la azada, siembra, riega, arranca las malas hierbas y espanta las aves. Al segar, lleva las gavillas al granero: van al alfolí para ofrecerlas en el templo, prepararlas en el horno o venderlas.",
      boton: "Ir a sembrar",
      pestana: "huerto",
    },
    adorno: {
      texto: s.colocado ? "Ya está en la puerta de tu casa: tus vecinos lo ven al pasar." : "Tu casa no tiene lugar libre para otro adorno: quita uno o haz crecer tu casa sirviendo.",
      boton: "Ver mis adornos",
      pestana: "adornos",
    },
    ropa: {
      texto: s.puesto ? "Ya lo llevas puesto: tus vecinos te ven con él en la ciudad." : "Está en tu armario: póntelo en tu casa.",
      boton: "Cambiar mi ropa",
      pestana: "adornos",
    },
    letrero: { texto: "Ahora elige el nombre de tu casa: tus vecinos lo verán sobre la puerta.", boton: "Poner el nombre", pestana: "adornos" },
  };
  const p = paso[s.a.categoria];
  return (
    <div className="space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-2.5 text-[13px] text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-100" data-testid="mercado-siguiente">
      <p>
        <b>
          <Ico e={s.a.icono} /> {s.a.nombre}: ¿y ahora?
        </b>{" "}
        {p.texto}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" className="bg-emerald-600 font-bold hover:bg-emerald-500" onClick={() => irA(p.pestana)} data-testid="mercado-siguiente-ir">
          {p.boton}
        </Button>
        <Button size="sm" variant="ghost" onClick={onCerrar}>
          Seguir comprando
        </Button>
      </div>
    </div>
  );
}

/** El mercado de la plaza (los mercaderes de los puestos); `tab` es el puesto donde se entró. */
/** La etiqueta de la ropa de temporada: cuántos días quedan para comprarla. */
function EtiquetaTemporada({ t }: { t?: TiempoDeVenta }) {
  if (!t) return null;
  return (
    <span className="mt-0.5 block font-semibold text-purple-700 dark:text-purple-300">
      🗓️ De temporada:{" "}
      {t.hoy ? (t.quedan === 1 ? "hoy es el último día para comprarla" : t.quedan ? `quedan ${t.quedan} días para comprarla` : "se vende en este tiempo") : "ya pasó su tiempo; la guardas para siempre"}
    </span>
  );
}

/** La ropa de temporada que hoy no se vende: cuándo vuelve. */
function RopaQueVuelve({ temporadas, armario }: { temporadas: Record<string, TiempoDeVenta>; armario: string[] }) {
  const lista = ARTICULOS.filter((a) => a.deTemporada && !temporadas[a.id]?.hoy && !armario.includes(a.id)).sort(
    (a, b) => (temporadas[a.id]?.vuelve ?? 999) - (temporadas[b.id]?.vuelve ?? 999),
  );
  if (!lista.length) return null;
  return (
    <li className="col-span-full rounded-xl bg-purple-50 p-2.5 text-xs dark:bg-purple-950/30" data-testid="ropa-que-vuelve">
      <p className="font-bold text-purple-800 dark:text-purple-200">🗓️ La ropa de temporada que vuelve en su tiempo</p>
      <p className="text-[11px] text-stone-500">Cada estación y cada fiesta grande trae su prenda: solo se vende en esos días. Quien la compra, la guarda para siempre.</p>
      <ul className="mt-1.5 space-y-1">
        {lista.map((a) => {
          const v = temporadas[a.id]?.vuelve;
          return (
            <li key={a.id} className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 shrink-0 rounded-full ring-1 ring-black/20" style={{ background: a.color }} />
              <span className="min-w-0 flex-1 truncate">
                <Ico e={a.icono} /> {a.nombre}
              </span>
              <span className="shrink-0 font-semibold text-stone-500">{v == null ? "más adelante" : v === 1 ? "mañana" : `en ${v} días`}</span>
            </li>
          );
        })}
      </ul>
    </li>
  );
}

export function MercadoView({
  tab: inicial,
  alCambiar,
  alEntrarACasa,
  alCambiarBienes,
  look,
}: {
  tab?: TabMercado;
  alCambiar?: (m: MercadoEstado) => void;
  alEntrarACasa?: () => void;
  /** La vestidura del personaje (para el probador). */
  look?: FigureLook;
  /** Lo que cambió al comprar o vender entre vecinos (gozo y alfolí). */
  alCambiarBienes?: (d: { gozo: number; bienes: { harina: number; aceite: number; corderos: number } }) => void;
}) {
  const { m, error, busy, hacer, recargar } = useMercado(alCambiar);
  // el artesano y el intercambio cobran con su propia ruta: si cambió el gozo, se vuelve a mirar el mercado
  const gozoAntes = m?.gozo;
  const alCambiarGozo = (g: number) => {
    if (gozoAntes !== undefined && g !== gozoAntes) void recargar();
  };
  const [tab, setTab] = useState<TabMercado>(inicial ?? "semilla");
  // la ropa de temporada: cuándo se vende cada prenda (una vez por día)
  const temporadas = useMemo(() => calendarioDeTemporada(), [m?.dia]);
  // lo que se acaba de comprar: qué hacer ahora con eso
  const [siguiente, setSiguiente] = useState<{ a: Articulo; colocado?: boolean; puesto?: boolean } | null>(null);
  // la foto en grande de un artículo (al tocar su foto)
  const [viendo, setViendo] = useState<{ a: Articulo; url: string } | null>(null);
  // el probador: la prenda puesta en tu personaje, girando
  const [probando, setProbando] = useState<Articulo | null>(null);
  const puesto = PUESTOS_MERCADO.find((p) => p.tab === inicial);
  const tabs: [TabMercado, string][] = [
    ["semilla", "Semillas"],
    ["adorno", "Casa"],
    ["mueble", "Muebles"],
    ["ropa", "Ropa"],
    ["letrero", "Letrero"],
    ["vender", "Vender"],
    ["vecinos", "Vecinos"],
    ["intercambio", "🤝 Intercambio"],
    ["taller", "🛠️ Artesano"],
  ];
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <ShoppingBasket className="h-5 w-5" /> El mercado de la plaza
        </span>
      }
      onClose={() => gameStore.close()}
      testid="ciudad-mercado"
    >
      <div className="space-y-3 p-4 text-sm">
        {puesto && (
          <p className="rounded-xl bg-amber-50/70 p-2.5 text-[13px] dark:bg-amber-950/20" data-testid="mercado-puesto">
            <b>
              <Ico e={puesto.icono} /> {puesto.nombre}:
            </b>{" "}
            «{puesto.dice}»
          </p>
        )}
        <p className="text-xs text-stone-500">«El peso falso es abominación a Jehová; Mas la pesa cabal le agrada» (Proverbios 11:1). Aquí los precios son justos y fijos. El gozo de Jerusalén en línea se gana sirviendo aquí: no es el de tu partida en el modo historia.</p>
        {m && (
          <p className="flex items-center justify-between rounded-xl bg-amber-50 p-2.5 font-bold dark:bg-amber-950/30" data-testid="mercado-gozo">
            <span>
              <Sparkles className="-mt-0.5 mr-1 inline h-4 w-4 text-amber-500" /> Tu gozo: {m.gozo}
            </span>
            <span className="text-[11px] font-semibold text-stone-500">Ofertas de hoy: {m.ofertas.map((o) => articulo(o)?.nombre).join(" y ")}</span>
          </p>
        )}
        {error && <p className="rounded-xl bg-red-50 p-2.5 text-red-900 dark:bg-red-950/30 dark:text-red-200">{error}</p>}
        {siguiente && <SiguientePaso s={siguiente} onCerrar={() => setSiguiente(null)} alEntrarACasa={alEntrarACasa} />}
        {viendo && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-6 backdrop-blur-sm" onClick={() => setViendo(null)} role="dialog" aria-label={`Así se ve: ${viendo.a.nombre}`} data-testid="mercado-vista-grande">
            <div className="w-full max-w-xs rounded-3xl bg-white p-4 text-center shadow-2xl dark:bg-stone-900" onClick={(e) => e.stopPropagation()}>
              <div className="tpl-vitrina mx-auto aspect-square w-full max-w-[17rem] overflow-hidden rounded-2xl">
                <img src={viendo.url} alt={viendo.a.nombre} className="h-full w-full object-contain" />
              </div>
              <p className="mt-3 font-black">
                <Ico e={viendo.a.icono} /> {viendo.a.nombre}
              </p>
              <p className="mt-1 text-[12px] text-stone-500">{viendo.a.detalle}</p>
              <Button className="mt-3 w-full" variant="secondary" onClick={() => setViendo(null)}>
                Cerrar
              </Button>
            </div>
          </div>
        )}
        {probando && m && (
          <Probador look={look ?? "aprendiz"} ropa={m.ropa} prueba={probando.id} titulo="El probador del tejedor" onCerrar={() => setProbando(null)}>
            {m.armario.includes(probando.id) ? (
              <Button size="sm" variant="secondary" disabled>
                Ya es tuya
              </Button>
            ) : (
              <Button
                size="sm"
                disabled={busy || m.gozo < precioHoy(probando, m.dia)}
                onClick={() =>
                  void hacer("/mercado/comprar", { articulo: probando.id, cantidad: 1 }, (d) => {
                    gameStore.toast(`Compraste: ${probando.nombre}`, "gold");
                    setSiguiente({ a: probando, colocado: d.colocado, puesto: d.puesto });
                    setProbando(null);
                  })
                }
                data-testid="probador-comprar"
              >
                Comprar · <Gozo n={precioHoy(probando, m.dia)} />
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => setProbando(null)}>
              Seguir mirando
            </Button>
          </Probador>
        )}
        {!m && !error && (
          <p className="flex items-center gap-2 text-stone-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Abriendo los puestos…
          </p>
        )}
        {m && (
          <>
            <div className="flex flex-wrap gap-1.5">
              {tabs.map(([id, n]) => (
                <button key={id} type="button" onClick={() => setTab(id)} className={`h-9 rounded-full px-3.5 text-[12.5px] font-bold ${tab === id ? "bg-amber-400 text-amber-950" : "bg-stone-100 dark:bg-stone-800"}`} data-testid={`mercado-tab-${id}`}>
                  {n}
                </button>
              ))}
            </div>
            {tab !== "vender" && tab !== "vecinos" && tab !== "taller" && tab !== "intercambio" && <p className="rounded-lg bg-stone-50 px-2.5 py-1.5 text-[11px] text-stone-600 dark:bg-stone-800/60 dark:text-stone-300" data-testid="mercado-donde">{DONDE_SE_USA[tab]}</p>}
            {tab === "vecinos" ? (
              <PuestosView alCambiar={alCambiarBienes} />
            ) : tab === "taller" ? (
              <ArtesanoView alCambiarGozo={alCambiarGozo} />
            ) : tab === "intercambio" ? (
              <IntercambioView alCambiarGozo={alCambiarGozo} />
            ) : tab !== "vender" ? (
              <ul className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2.5">
                {ARTICULOS.filter((a) => a.categoria === tab && !a.exclusivo && (!a.deTemporada || temporadas[a.id]?.hoy || m.armario.includes(a.id))).map((a) => {
                  const precio = precioHoy(a, m.dia);
                  const tiene = (a.categoria === "adorno" || a.categoria === "ropa") && m.armario.includes(a.id);
                  const yaLetrero = a.categoria === "letrero" && m.tieneLetrero;
                  const mu = a.categoria === "mueble" ? mueble(a.id) : undefined;
                  const pideCasa = !!mu && (mu.nivelMin ?? 0) > m.nivel;
                  const tantos = !!mu && (m.muebles[a.id] || 0) >= MAX_POR_MUEBLE;
                  return (
                    <li key={a.id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_3px_12px_rgba(70,40,10,.14)] dark:bg-stone-800/75">
                      <VistaArticulo a={a} onVer={(url) => setViendo({ a, url })}>
                        {a.categoria === "ropa" && (
                          <button
                            type="button"
                            className="absolute bottom-1.5 right-1.5 flex h-8 items-center gap-1 rounded-full bg-black/60 px-2.5 text-[11.5px] font-bold text-white backdrop-blur-sm active:scale-95"
                            title="Probártela: tu personaje con esta prenda, girando"
                            onClick={() => setProbando(a)}
                            data-testid={`probar-${a.id}`}
                          >
                            <Eye className="h-3.5 w-3.5" /> Probar
                          </button>
                        )}
                        {precio < a.precio && <span className="absolute left-1.5 top-1.5 rounded-full bg-red-600 px-2 py-0.5 text-[10.5px] font-black text-white">Oferta</span>}
                      </VistaArticulo>
                      <div className="flex flex-1 flex-col gap-1 p-2.5">
                        <p className="font-bold leading-tight">
                          {a.nombre}
                          {a.color && <span className="ml-1.5 inline-block h-3 w-3 rounded-full align-middle ring-1 ring-black/20" style={{ background: a.color }} />}
                        </p>
                        <p className="text-[11px] leading-snug text-stone-500 dark:text-stone-400">
                          {a.detalle}
                          {a.categoria === "semilla" && ` Tienes ${m.semillas[a.id] || 0}.`}
                          {a.deTemporada && <EtiquetaTemporada t={temporadas[a.id]} />}
                          {a.categoria === "mueble" && ` Tienes ${m.muebles[a.id] || 0}.`}
                          {a.categoria === "mueble" && AYUDA_MUEBLES[a.id] && (
                            <span className="mt-0.5 block font-semibold text-emerald-700 dark:text-emerald-300">
                              {m.ayudas.includes(a.id) ? "✓ Ya te ayuda: " : "⚙️ "}
                              {AYUDA_MUEBLES[a.id]}
                            </span>
                          )}
                        </p>
                        <div className="mt-auto flex min-h-9 items-center justify-between gap-1 pt-1">
                          <span className="font-black text-amber-700 dark:text-amber-300">
                            <Gozo n={precio} />
                            {precio < a.precio && <span className="ml-1 text-[11px] font-semibold text-stone-400 line-through">{a.precio}</span>}
                          </span>
                          {a.categoria === "ropa" && (!a.deTemporada || temporadas[a.id]?.hoy) && (
                            <button
                              type="button"
                              className="flex h-9 items-center gap-1 rounded-full bg-stone-100 px-2.5 text-[11.5px] font-bold active:scale-95 disabled:opacity-40 dark:bg-stone-700/70"
                              title="Comprar una copia para tu fardo: para venderla a un vecino o llevarla al artesano"
                              aria-label={`Comprar una copia para tu fardo: ${a.nombre}`}
                              disabled={busy || (m.fardo[a.id] || 0) >= FARDO_MAX || m.gozo < precio}
                              onClick={() => void hacer("/mercado/comprar", { articulo: a.id, fardo: true }, () => gameStore.toast(`🎒 Al fardo: ${a.nombre} (${(m.fardo[a.id] || 0) + 1} de ${FARDO_MAX})`, "gold"))}
                              data-testid={`fardo-${a.id}`}
                            >
                              <Backpack className="h-3.5 w-3.5" /> {m.fardo[a.id] || 0}/{FARDO_MAX}
                            </button>
                          )}
                        </div>
                        <Button
                          size="sm"
                          className="h-10 w-full"
                          disabled={busy || tiene || yaLetrero || pideCasa || tantos || m.gozo < precio}
                          onClick={() =>
                            void hacer("/mercado/comprar", { articulo: a.id, cantidad: 1 }, (d) => {
                              gameStore.toast(`Compraste: ${a.nombre}`, "gold");
                              setSiguiente({ a, colocado: d.colocado, puesto: d.puesto });
                            })
                          }
                          data-testid={`comprar-${a.id}`}
                        >
                          {tiene || yaLetrero ? "Tuyo" : pideCasa ? "Casa mayor" : "Comprar"}
                        </Button>
                      </div>
                    </li>
                  );
                })}
                {tab === "ropa" && (
                  <li className="col-span-full rounded-xl bg-amber-50/70 p-2.5 text-[11px] text-stone-600 dark:bg-amber-950/20 dark:text-stone-300" data-testid="mercado-fardo">
                    🎒 <b>Tu fardo</b>: copias de ropa para vender a tus vecinos en «Intercambio» o para llevar {IGUALES} iguales al artesano (hasta {FARDO_MAX} de cada una). La ropa de temporada, fuera de su tiempo, solo se consigue de otro jugador.
                    {Object.keys(m.fardo).length > 0 && (
                      <span className="mt-1 block font-semibold">
                        Guardas: {Object.entries(m.fardo).map(([id, n]) => `${articulo(id)?.nombre ?? id} ×${n}`).join(" · ")}
                      </span>
                    )}
                  </li>
                )}
                {tab === "ropa" && <RopaQueVuelve temporadas={temporadas} armario={m.armario} />}
              </ul>
            ) : (
              <div className="space-y-2" data-testid="mercado-vender">
                <p className="text-xs text-stone-500">Los mercaderes compran lo del alfolí de tu casa (lo que dan el huerto y tus siervos). Ofrecerlo en el templo da honra a tu casa; venderlo te da gozo. Piénsalo bien: cada día buscan una cosa y la pagan al doble, y lo que ya compraron mucho en la ciudad lo pagan menos. En «Vecinos» puedes venderlo a otros jugadores al precio que elijas.</p>
                <p className="rounded-xl bg-emerald-50 p-2 text-xs font-bold text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200" data-testid="mercado-demanda">
                  Hoy buscan {NOMBRE_BIEN[m.demanda]}: pagan el doble.
                </p>
                {(["harina", "aceite", "corderos"] as const).map((b) => (
                  <div key={b} className={`flex items-center gap-2 rounded-xl border p-2.5 ${m.demanda === b ? "border-emerald-300 dark:border-emerald-800" : "border-stone-200 dark:border-stone-700"}`}>
                    <span className="min-w-0 flex-1">
                      <b>{mayuscula(NOMBRE_BIEN[b])}</b>: tienes {m.bienes[b]} · <Gozo n={m.precios[b]} /> cada uno{m.demanda === b ? " (¡lo buscan hoy!)" : ""}
                      {m.vendidosHoy[b] > 0 && (
                        <span className="block text-[11px] text-stone-500">
                          Hoy ya le vendieron {m.vendidosHoy[b]} en la ciudad{m.precios[b] < precioVentaHoy(b, m.dia) ? `: antes pagaba ✨ ${precioVentaHoy(b, m.dia)}` : ""}.
                        </span>
                      )}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy || m.bienes[b] <= 0}
                      onClick={() => void hacer("/mercado/vender", { bienes: { [b]: m.bienes[b] } }, (d) => gameStore.toast(`Vendiste ${NOMBRE_BIEN[b]}: +${d.vendido ?? 0} de gozo`, "gold"))}
                      data-testid={`vender-${b}`}
                    >
                      Vender todo
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
}

/** Lo que vuelve al ofrecer en el templo (para la casa y la ciudad). */
export type Ofrecido = { ganado: number; doble: string | null; subio: number | null; honra: number; privada: CasaPrivada; misiones?: { titulo: string; premio: number; gozo?: number }[] };

/** Lo nuevo de la casa: el huerto, el horno, los adornos, la ropa y el letrero (dentro de «Tu casa»). */
export type ParteCasa = "huerto" | "horno" | "adornos" | "ropa" | "letrero";

export function CasaExtras({
  alCambiar,
  alOfrecer,
  partes,
  alIrAlMercado,
  look,
}: {
  alCambiar?: (m: MercadoEstado) => void;
  alOfrecer?: (r: Ofrecido) => void;
  partes?: ParteCasa[];
  alIrAlMercado?: () => void;
  /** La vestidura del personaje (para el probador de la ropa). */
  look?: FigureLook;
}) {
  const { m, recibido, error, busy, hacer, recargar } = useMercado(alCambiar);
  /** ¿Se muestra esta parte? (sin `partes`, todas) */
  const ver = (p: ParteCasa) => !partes || partes.includes(p);
  const [cuantas, setCuantas] = useState(1);
  const [ofreciendo, setOfreciendo] = useState(false);
  const [avisoHorno, setAvisoHorno] = useState<string | null>(null);
  const [ahora, setAhora] = useState(() => Date.now());
  // la ropa que se está eligiendo (se ve en el muñeco que gira antes de ponérsela)
  const [borrador, setBorrador] = useState<Record<Ranura, string | null> | null>(null);
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!m) return error ? <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-900 dark:bg-red-950/30 dark:text-red-200">{error}</p> : null;
  const adornosTengo = m.armario.filter((id) => articulo(id)?.categoria === "adorno");
  const deRanura = (r: Ranura) => m.armario.filter((id) => ranuraDe(articulo(id)) === r);
  const ropaVista = borrador ?? m.ropa;
  const cambioRopa = !!borrador && RANURAS.some((r) => (borrador[r] ?? null) !== (m.ropa[r] ?? null));
  const semillasTengo = (["trigo", "cebada", "olivo"] as const).filter((s) => (m.semillas[s] || 0) > 0);
  return (
    <div className="space-y-3" data-testid="casa-extras">
      {error && <p className="rounded-xl bg-red-50 p-2 text-xs text-red-900 dark:bg-red-950/30 dark:text-red-200">{error}</p>}
      {ver("huerto") && (
      <section className="space-y-2 rounded-xl border border-emerald-200 p-3 dark:border-emerald-900/60" data-testid="casa-huerto">
        <p className="flex items-baseline justify-between font-black">
          <span><Ico e="🌾" /> Tu huerto</span>
          <span className="text-xs font-semibold text-stone-500"><Gozo n={m.gozo} /> de gozo</span>
        </p>
        <p className="text-[12px] text-stone-600 dark:text-stone-300">
          Detrás de tu casa, por la puerta del fondo. Allí se trabaja de verdad: aras con la azada, siembras, sacas agua del pozo y riegas, arrancas las malas hierbas, espantas las aves, abonas con lo de tu redil y siegas con la hoz. Las gavillas se llevan al granero: de ahí van al alfolí.
        </p>
        <EstacionDelHuerto />
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3" data-testid="huerto-resumen">
          {m.huerto.map((p, i) => {
            // el tiempo sigue corriendo en la pantalla desde que llegó el estado
            const f = p.semilla ? Math.max(0, p.faltan - Math.floor((ahora - recibido) / 1000)) : 0;
            const listo = !!p.semilla && (p.listo || f === 0);
            return (
              <div key={i} className="rounded-lg border border-stone-200 p-2 text-center text-xs dark:border-stone-700" data-testid={`parcela-${i}`}>
                <p className="text-xl"><Ico e={(p.semilla ? (listo ? articulo(p.semilla)?.icono : "🌱") : p.arado ? "🟫" : "🪨") ?? ""} /></p>
                <p className="font-semibold">
                  Surco {i + 1}: {p.semilla ? (listo ? "¡listo para segar!" : tiempo(f)) : p.arado ? "arado" : "sin arar"}
                </p>
                {p.semilla && (
                  <p className="text-[10px] text-stone-500">
                    {"⭐".repeat(p.estrellas ?? 0)}
                    {p.aves ? " · 🐦 aves" : ""}
                    {p.hierbas ? ` · 🌿 ${p.hierbas}` : ""}
                  </p>
                )}
              </div>
            );
          })}
        </div>
        {m.labranza && (
          <p className="text-[11px] text-stone-500" data-testid="huerto-labranza">
            <Ico e="🏺" /> {m.labranza.agua} de {m.labranza.carga} riegos · 🐑 {m.labranza.abono.hay} de abono
            {m.labranza.gavillas.harina + m.labranza.gavillas.aceite > 0 ? ` · 🧺 ${m.labranza.gavillas.harina + m.labranza.gavillas.aceite} gavillas esperan el granero` : ""}
            {m.labranza.misiones.length ? ` · tareas de hoy ${m.labranza.misiones.filter((x) => x.cumplida).length}/${m.labranza.misiones.length}` : ""}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" className="bg-emerald-600 font-bold hover:bg-emerald-500" onClick={() => (gameStore.close(), window.dispatchEvent(new Event("jer-huerto")))} data-testid="huerto-ir">
            <Ico e="🌾" /> Ir a mi huerto
          </Button>
          {!semillasTengo.length && alIrAlMercado && (
            <Button size="sm" variant="secondary" onClick={alIrAlMercado} data-testid="huerto-ir-mercado">
              Comprar semillas
            </Button>
          )}
        </div>
        <p className="text-[10px] text-stone-400">Trigo {SEMILLAS.trigo.minutos} min · cebada {SEMILLAS.cebada.minutos} min · olivo {SEMILLAS.olivo.minutos} min. Cada estrella (riego, sin hierbas y abono) da una gavilla más.</p>
      </section>
      )}

      {ver("horno") && (
      <section className="space-y-2 rounded-xl border border-orange-200 p-3 dark:border-orange-900/60" data-testid="casa-horno">
        <p className="flex items-baseline justify-between font-black">
          <span>Tu horno · prepara tus ofrendas</span>
          <span className="text-xs font-semibold text-stone-500">
            <Ico e="🌾" /> {m.bienes.harina} · 🫒 {m.bienes.aceite}
          </span>
        </p>
        <p className="text-[11px] text-stone-500">Con lo del alfolí prepara ofrendas que valen más honra que los bienes sueltos. Tardan en el horno: vuelve a sacarlas.</p>
        {avisoHorno && <p className="rounded-lg bg-amber-50 px-2 py-1 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200" data-testid="horno-aviso">{avisoHorno}</p>}
        {m.horno ? (
          (() => {
            const r = RECETAS[m.horno.receta];
            const f = Math.max(0, m.horno.faltan - Math.floor((ahora - recibido) / 1000));
            return (
              <div className="flex items-center gap-2 rounded-lg bg-orange-50/70 p-2 dark:bg-orange-950/20" data-testid="horno-ocupado">
                <span className="text-2xl"><Ico e={r.icono} /></span>
                <span className="min-w-0 flex-1 text-xs">
                  <b>
                    {m.horno.cantidad} × {r.nombre}
                  </b>
                  <br />
                  {f > 0 ? `En el horno: ${tiempo(f)}` : "¡Listas! Sácalas del horno."}
                </span>
                <Button
                  size="sm"
                  disabled={busy || f > 0}
                  onClick={() => void hacer("/casa/preparar/sacar", {}, () => gameStore.toast(`Sacaste del horno: ${m.horno!.cantidad} × ${r.nombre.toLowerCase()}`, "gold"))}
                  data-testid="horno-sacar"
                >
                  Sacar
                </Button>
              </div>
            );
          })()
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1 text-xs">
              Cuántas:
              {Array.from({ length: m.hornoMax ?? HORNO_MAX }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" onClick={() => setCuantas(n)} className={`h-7 w-7 rounded-full font-bold ${cuantas === n ? "bg-orange-500 text-white" : "bg-stone-100 dark:bg-stone-800"}`} data-testid={`horno-cuantas-${n}`}>
                  {n}
                </button>
              ))}
            </div>
            {(Object.keys(RECETAS) as RecetaId[]).map((id) => {
              const r = RECETAS[id];
              const pide = Object.entries(r.pide) as ["harina" | "aceite" | "corderos", number][];
              const alcanza = pide.every(([b, n]) => m.bienes[b] >= n * cuantas);
              return (
                <div key={id} className="flex items-center gap-2 rounded-lg border border-stone-200 p-2 dark:border-stone-700">
                  <span className="text-2xl"><Ico e={r.icono} /></span>
                  <span className="min-w-0 flex-1 text-xs">
                    <b>{r.nombre}</b> · {r.minutos} min
                    <br />
                    Pide {pide.map(([b, n]) => `${n * cuantas} de ${NOMBRE_BIEN[b]}`).join(" y ")} · da {r.honra * cuantas} de honra
                  </span>
                  <Button size="sm" disabled={busy || !alcanza} onClick={() => void hacer("/casa/preparar", { receta: id, cantidad: cuantas }, () => gameStore.toast(`Al horno: ${cuantas} × ${r.nombre.toLowerCase()}`, "gold"))} data-testid={`horno-preparar-${id}`}>
                    Preparar
                  </Button>
                </div>
              );
            })}
          </div>
        )}
        <div className="flex items-center gap-2 text-xs">
          <span className="min-w-0 flex-1">
            Preparadas: <Ico e={RECETAS.tortas.icono} /> {m.preparadas.tortas} · <Ico e={RECETAS.aceitePuro.icono} /> {m.preparadas.aceitePuro}
          </span>
          <Button
            size="sm"
            className="bg-amber-500 font-bold text-amber-950 hover:bg-amber-400"
            disabled={busy || ofreciendo || m.preparadas.tortas + m.preparadas.aceitePuro === 0}
            onClick={async () => {
              setOfreciendo(true);
              setAvisoHorno(null);
              try {
                const res = await fetch("/api/jerusalen/ciudad/casa/ofrendar", {
                  method: "POST",
                  credentials: "include",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ preparadas: m.preparadas }),
                });
                const d = (await res.json().catch(() => null)) as (Ofrecido & { message?: string }) | null;
                if (res.ok && d) {
                  alOfrecer?.(d);
                  setAvisoHorno(`Llevaste tus ofrendas preparadas al templo: +${d.ganado} de honra para tu casa.${d.subio !== null ? " ¡Tu casa creció!" : ""}`);
                  await recargar();
                } else setAvisoHorno(d?.message || "No se pudo llevar. Intenta de nuevo.");
              } catch {
                setAvisoHorno("No se pudo llevar. Revisa tu conexión.");
              } finally {
                setOfreciendo(false);
              }
            }}
            data-testid="horno-ofrecer"
          >
            Llevar al templo
          </Button>
        </div>
        <p className="text-[10px] italic text-stone-400">
          «{RECETAS.tortas.verso.text}» ({RECETAS.tortas.verso.ref})
        </p>
      </section>
      )}

      {ver("adornos") && (
      <section className="space-y-2 rounded-xl border border-amber-200 p-3 dark:border-amber-900/60" data-testid="casa-adornos">
        <p className="flex items-baseline justify-between font-black">
          <span>Adornos de tu casa</span>
          <span className="text-xs font-semibold text-stone-500">
            {m.adornos.length} de {m.lugares}
          </span>
        </p>
        <p className="text-[11px] text-stone-500">Los que tienen ✓ se ven en la puerta de tu casa en la ciudad. Toca uno para ponerlo o quitarlo.</p>
        {adornosTengo.length ? (
          <div className="flex flex-wrap gap-1.5">
            {adornosTengo.map((id) => {
              const puesto = m.adornos.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  disabled={busy || (!puesto && m.adornos.length >= m.lugares)}
                  onClick={() => void hacer("/casa/adornos", { adornos: puesto ? m.adornos.filter((x) => x !== id) : [...m.adornos, id] })}
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${puesto ? "bg-amber-400 text-amber-950" : "bg-stone-100 dark:bg-stone-800"} disabled:opacity-40`}
                  data-testid={`adorno-${id}`}
                >
                  <Ico e={articulo(id)?.icono ?? ""} /> {articulo(id)?.nombre} {puesto ? "✓" : ""}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <p className="min-w-0 flex-1 text-[11px] text-stone-500">Compra adornos al alfarero del mercado: macetas, cántaros, bancos, lámparas, toldos, una parra, una higuera o una palmera. Tus vecinos los verán.</p>
            {alIrAlMercado && (
              <Button size="sm" variant="secondary" className="shrink-0" onClick={alIrAlMercado}>
                Ir al mercado
              </Button>
            )}
          </div>
        )}
      </section>
      )}

      {ver("ropa") && (
      <section className="space-y-2 rounded-xl border border-sky-200 p-3 dark:border-sky-900/60" data-testid="casa-ropa">
        <p className="font-black">Tu ropa, de pies a cabeza</p>
        {m.armario.some((id) => ranuraDe(articulo(id))) ? (
          <div className="space-y-2 text-xs">
            <MunecoQueGira look={look ?? "aprendiz"} ropa={ropaVista} alto={250} />
            {RANURAS.map((r) => {
              const tengo = deRanura(r);
              if (!tengo.length) return null;
              return (
                <div key={r} className="flex flex-wrap items-center gap-1" data-testid={`ropa-ranura-${r}`}>
                  <span className="w-16 shrink-0 font-semibold text-stone-500">{NOMBRE_RANURA[r]}:</span>
                  {[null, ...tengo].map((id) => (
                    <button
                      key={id ?? "sin"}
                      type="button"
                      disabled={busy}
                      onClick={() => setBorrador({ ...ropaVista, [r]: id })}
                      className={`rounded-full px-2 py-0.5 font-bold ${(ropaVista[r] ?? null) === id ? "bg-sky-500 text-white" : "bg-stone-100 dark:bg-stone-800"}`}
                      data-testid={`ropa-${id ?? `sin-${r}`}`}
                    >
                      {id ? (
                        <>
                          <Ico e={articulo(id)?.icono ?? ""} /> {articulo(id)?.nombre}
                        </>
                      ) : (
                        "Nada"
                      )}
                    </button>
                  ))}
                </div>
              );
            })}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                className="bg-sky-600 font-bold hover:bg-sky-500"
                disabled={busy || !cambioRopa}
                onClick={() =>
                  void hacer("/casa/ropa", ropaVista, () => {
                    setBorrador(null);
                    gameStore.toast("Te pusiste tu ropa nueva: tus vecinos ya te ven así.", "gold");
                  })
                }
                data-testid="ropa-ponermela"
              >
                Ponérmela
              </Button>
              {cambioRopa && (
                <Button size="sm" variant="ghost" onClick={() => setBorrador(null)}>
                  Como estaba
                </Button>
              )}
            </div>
            <p className="text-[10px] text-stone-400">Elige y mira cómo te queda en el muñeco (gíralo con el dedo); después toca «Ponérmela». Tus vecinos ven tu ropa en la ciudad. En el templo se sirve con las vestiduras sagradas (Éxodo 28:2).</p>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <p className="min-w-0 flex-1 text-[11px] text-stone-500">Compra ropa al tejedor del mercado (túnicas, mantos, fajas, turbantes, velos, sandalias, el cayado, el rollo o el zurrón): tus vecinos te verán con ella.</p>
            {alIrAlMercado && (
              <Button size="sm" variant="secondary" className="shrink-0" onClick={alIrAlMercado}>
                Ir al mercado
              </Button>
            )}
          </div>
        )}
      </section>
      )}

      {ver("letrero") && (
      <section className="space-y-2 rounded-xl border border-stone-200 p-3 dark:border-stone-700" data-testid="casa-letrero">
        <p className="font-black">El nombre de tu casa</p>
        {m.tieneLetrero ? (
          <div className="flex flex-wrap gap-1">
            {LETREROS.map((n) => (
              <button key={n} type="button" disabled={busy} onClick={() => void hacer("/casa/letrero", { nombre: n })} className={`rounded-full px-2 py-0.5 text-xs font-bold ${m.letrero === n ? "bg-amber-400 text-amber-950" : "bg-stone-100 dark:bg-stone-800"}`} data-testid={`letrero-${n}`}>
                {n}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-stone-500">Compra el letrero en el mercado y ponle nombre a tu casa: lo verán tus vecinos.</p>
        )}
      </section>
      )}
    </div>
  );
}
