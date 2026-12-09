// «Mi personaje» (shared/academia-logros.ts, 8-dic-2026): el vestidor del personaje de estudio. Los rasgos son libres;
// la ropa, lo que lleva en la mano, el compañero, el fondo y el resplandor se abren con los logros. Se guarda solo.
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Check, Lock } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { useAcademiaEstado } from "@/components/academia/api";
import { loginUrl } from "@/lib/login-redirect";
import { PELOS as COLORES_PELO, PIELES, Personaje } from "@/components/academia/personaje";
import { abiertosDe, guardarPersonaje, useLogros } from "@/components/academia/logros";
import { NIVELES_FUEGO } from "@shared/practicas";
import {
  BARBAS_PJ, COLORES_PELO_PJ, PELOS_PJ, PIEZAS_PJ, RANURAS_PJ, especialLogro, familiaLogro, mostrarValor, nombreLogro, piezaAbierta,
  type PiezaPj, type Personaje as DatosPersonaje, type Ranura, type RespuestaLogros,
} from "@shared/academia-logros";

type Pestana = "rasgos" | Ranura;

function comoSeAbre(p: PiezaPj, r: RespuestaLogros): string {
  const req = p.req;
  if (!req) return "";
  if ("logro" in req) {
    const f = familiaLogro(req.logro);
    const e = r.familias.find((x) => x.id === req.logro);
    if (!f || !e) return "";
    const meta = f.metas[req.rango - 1];
    return `Se abre con ${nombreLogro(req.logro, req.rango)}: ${f.meta(meta)}. Llevas ${mostrarValor(f, Math.min(e.valor, meta))} de ${mostrarValor(f, meta)}.`;
  }
  if ("especial" in req) {
    const e = especialLogro(req.especial);
    return e ? `Se abre con el especial ${e.nombre}: ${e.detalle}` : "";
  }
  return `Se abre al llegar al nivel de fuego ${NIVELES_FUEGO[req.fuego - 1]?.nombre ?? req.fuego}.`;
}

export default function AcademiaPersonaje() {
  useTituloAcademia("Mi personaje");
  const e = useAcademiaEstado();
  const conSesion = !!e.data?.conSesion;
  const q = useLogros(conSesion);
  const [p, setP] = useState<DatosPersonaje | null>(null);
  // (8-dic) si se viste solo con lo que gana; al elegir una prenda a mano deja de hacerlo
  const [auto, setAuto] = useState(false);
  const [pestana, setPestana] = useState<Pestana>("rasgos");
  const [aviso, setAviso] = useState<string | null>(null);
  const [estado, setEstado] = useState<"" | "guardando" | "guardado" | "error">("");
  const reloj = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (q.data && !p) {
      setP(q.data.personaje);
      setAuto(!!q.data.auto);
    }
  }, [q.data, p]);
  useEffect(() => () => window.clearTimeout(reloj.current), []);
  if (e.isLoading) return <Cargando />;
  if (e.error?.status === 403 || (e.data && !e.data.abierta && !e.data.vistaPrevia)) return <PantallaCerrada />;

  const r = q.data;
  const abiertos = r ? abiertosDe(r) : null;
  /** Un cambio (se guarda solo). Una prenda elegida a mano apaga «Se viste solo»; los rasgos no lo tocan. */
  const cambiar = (c: Partial<DatosPersonaje>, deRopa = false) => {
    if (!p) return;
    const nuevo = { ...p, ...c } as DatosPersonaje;
    const autoNuevo = deRopa ? false : auto;
    setP(nuevo);
    setAuto(autoNuevo);
    setAviso(null);
    setEstado("guardando");
    window.clearTimeout(reloj.current);
    reloj.current = window.setTimeout(async () => {
      try {
        await guardarPersonaje({ personaje: nuevo, auto: autoNuevo });
        setEstado("guardado");
      } catch {
        setEstado("error");
      }
    }, 600);
  };
  /** Encender o apagar «Se viste solo»: al encenderlo, el servidor lo viste con lo mejor que ganó. */
  const alternarAuto = async () => {
    if (!p) return;
    const nuevo = !auto;
    window.clearTimeout(reloj.current);
    setAuto(nuevo);
    setEstado("guardando");
    try {
      const r = await guardarPersonaje({ personaje: p, auto: nuevo });
      setP(r.personaje);
      setEstado("guardado");
    } catch {
      setAuto(!nuevo);
      setEstado("error");
    }
  };
  const ganables = PIEZAS_PJ.filter((x) => x.req);
  const tiene = abiertos ? ganables.filter((x) => piezaAbierta(x, abiertos)).length : 0;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-16" data-testid="vestidor">
        <Link href="/academia/logros" className="text-sm text-muted-foreground hover:underline">← Mis logros</Link>
        <h1 className="heading-display font-display text-3xl md:text-4xl mt-3">Mi personaje</h1>
        {!conSesion ? (
          <div className="mt-6 rounded-3xl border border-border p-6 text-center">
            <Lock className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="mt-2">Entra con tu cuenta para vestir a tu personaje.</p>
            <a href={loginUrl("/academia/personaje")} className="mt-4 inline-flex h-11 px-6 items-center rounded-2xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600">Entrar</a>
          </div>
        ) : !r || !p || !abiertos ? (
          q.error ? <p className="mt-6 text-sm text-red-600">{q.error.message}</p> : <Cargando />
        ) : (
          <>
            <div className="sticky top-[72px] z-30 mt-4 rounded-3xl border border-amber-300/60 bg-card/95 backdrop-blur p-2 flex items-center gap-3 shadow-sm">
              <span className="rounded-2xl overflow-hidden shrink-0">
                <Personaje p={p} alto={172} />
              </span>
              <div className="min-w-0">
                <p className="font-bold leading-tight">Así se ve tu personaje</p>
                <p className="text-xs text-muted-foreground mt-1">{`Tienes ${tiene} de ${ganables.length} piezas ganadas con tus logros.`}</p>
                <p className="text-xs mt-2 min-h-[16px]" data-testid="vestidor-estado" aria-live="polite">
                  {estado === "guardando" ? "Guardando…" : estado === "guardado" ? "Guardado" : estado === "error" ? "No se pudo guardar. Inténtalo otra vez." : ""}
                </p>
              </div>
            </div>

            <button type="button" role="switch" aria-checked={auto} onClick={alternarAuto}
              className="mt-3 w-full flex items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left" data-testid="vestidor-auto">
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-sm">Se viste solo</span>
                <span className="block text-xs text-muted-foreground mt-0.5">
                  {auto ? "Cada vez que ganas una pieza, tu personaje se la pone solo." : "Lo vistes tú: las piezas que ganes te esperan aquí."}
                </span>
              </span>
              <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${auto ? "bg-amber-500" : "bg-muted-foreground/30"}`} aria-hidden>
                <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${auto ? "left-[22px]" : "left-0.5"}`} />
              </span>
            </button>

            {/* (botones y no pestañas de Radix: el estilo global de [role="tab"] es el del panel interno) */}
            <div className="mt-3 -mx-4 px-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Qué quieres cambiar">
              {[{ id: "rasgos" as Pestana, nombre: "Rasgos" }, ...RANURAS_PJ].map((t) => (
                <button key={t.id} type="button" aria-pressed={pestana === t.id} onClick={() => { setPestana(t.id); setAviso(null); }}
                  className={`shrink-0 h-9 px-3.5 rounded-full text-sm font-bold border ${pestana === t.id ? "bg-amber-500 text-white border-amber-500" : "border-border"}`}
                  data-testid={`pestana-${t.id}`}>
                  {t.nombre}
                </button>
              ))}
            </div>

            {aviso && (
              <div className="mt-3 rounded-2xl border border-amber-400/60 bg-amber-50/70 dark:bg-amber-950/25 p-3 text-sm flex gap-2" data-testid="vestidor-aviso">
                <Lock className="w-4 h-4 mt-0.5 shrink-0 text-amber-700 dark:text-amber-300" />
                <span>{aviso} <Link href="/academia/logros" className="underline font-semibold">Ver mis logros</Link></span>
              </div>
            )}

            {pestana === "rasgos" ? (
              <div className="mt-4 grid gap-5">
                <div>
                  <p className="font-bold text-sm mb-2">Piel</p>
                  <div className="flex flex-wrap gap-2.5">
                    {PIELES.map((c, k) => (
                      <button key={k} type="button" onClick={() => cambiar({ piel: k })} aria-label={`Tono de piel ${k + 1}`} aria-pressed={p.piel === k}
                        className={`w-11 h-11 rounded-full border-4 ${p.piel === k ? "border-amber-500" : "border-transparent"}`} style={{ background: c[0] }} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-bold text-sm mb-2">Pelo</p>
                  <div className="grid grid-cols-3 gap-2">
                    {PELOS_PJ.map((x) => (
                      <button key={x.id} type="button" onClick={() => cambiar({ pelo: x.id })} aria-pressed={p.pelo === x.id}
                        className={`rounded-2xl border-2 p-1.5 flex flex-col items-center ${p.pelo === x.id ? "border-amber-500 bg-amber-500/10" : "border-border"}`}>
                        <span className="w-14 h-14 rounded-full overflow-hidden bg-muted"><Personaje p={{ ...p, pelo: x.id, cabeza: "cabeza:nada" }} alto={56} soloCara quieto /></span>
                        <span className="text-xs font-semibold mt-1">{x.nombre}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-bold text-sm mb-2">Color del pelo</p>
                  <div className="flex flex-wrap gap-2.5">
                    {COLORES_PELO.map((c, k) => (
                      <button key={k} type="button" onClick={() => cambiar({ colorPelo: k })} aria-label={COLORES_PELO_PJ[k]} aria-pressed={p.colorPelo === k} title={COLORES_PELO_PJ[k]}
                        className={`w-11 h-11 rounded-full border-4 ${p.colorPelo === k ? "border-amber-500" : "border-transparent"}`} style={{ background: c[0] }} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-bold text-sm mb-2">Barba</p>
                  <div className="grid grid-cols-3 gap-2">
                    {BARBAS_PJ.map((x) => (
                      <button key={x.id} type="button" onClick={() => cambiar({ barba: x.id })} aria-pressed={p.barba === x.id}
                        className={`rounded-2xl border-2 p-1.5 flex flex-col items-center ${p.barba === x.id ? "border-amber-500 bg-amber-500/10" : "border-border"}`}>
                        <span className="w-14 h-14 rounded-full overflow-hidden bg-muted"><Personaje p={{ ...p, barba: x.id }} alto={56} soloCara quieto /></span>
                        <span className="text-xs font-semibold mt-1">{x.nombre}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-3 gap-2" data-testid={`piezas-${pestana}`}>
                {PIEZAS_PJ.filter((x) => x.ranura === pestana).map((x) => {
                  const abierta = piezaAbierta(x, abiertos);
                  const puesta = p[x.ranura] === x.id;
                  return (
                    <button key={x.id} type="button" aria-pressed={puesta}
                      onClick={() => (abierta ? cambiar({ [x.ranura]: x.id } as Partial<DatosPersonaje>, true) : setAviso(comoSeAbre(x, r)))}
                      className={`relative rounded-2xl border-2 p-1.5 flex flex-col items-center ${puesta ? "border-amber-500 bg-amber-500/10" : "border-border"}`}
                      data-testid={`pieza-${x.id}`}>
                      <span className={`rounded-xl overflow-hidden ${abierta ? "" : "opacity-55 saturate-[.7]"}`}>
                        <Personaje p={{ ...p, [x.ranura]: x.id } as DatosPersonaje} alto={118} quieto />
                      </span>
                      <span className="text-[11px] font-semibold mt-1 leading-tight text-center line-clamp-2">{x.nombre}</span>
                      {!abierta && <span className="absolute top-2 right-2 rounded-full bg-background/90 p-1"><Lock className="w-3.5 h-3.5 text-muted-foreground" /></span>}
                      {puesta && <span className="absolute top-2 right-2 rounded-full bg-amber-500 p-1 text-white"><Check className="w-3.5 h-3.5" strokeWidth={3} /></span>}
                    </button>
                  );
                })}
              </div>
            )}
            <p className="mt-6 text-xs text-center text-muted-foreground">Tu personaje se ve en tus logros, en el cuadro de honor y junto a tu nombre en las clasificaciones.</p>
          </>
        )}
      </div>
    </Layout>
  );
}
