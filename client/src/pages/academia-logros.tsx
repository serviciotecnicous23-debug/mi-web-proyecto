// «Mis logros» (shared/academia-logros.ts, 8-dic-2026): el personaje de estudio (en 3D desde el 9-dic), la vitrina para
// mostrar en el cuadro de honor, lo que viene, los 16 logros con sus 5 rangos y los especiales. Los logros no cambian la
// nota.
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Flame, Lock, Shirt, Trophy } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { useAcademiaEstado } from "@/components/academia/api";
import { loginUrl } from "@/lib/login-redirect";
import { Personaje3D } from "@/components/academia/personaje3d";
import { Barra, CelebrarSiHay, MedallaLogro, TarjetaFamilia, guardarVitrina as guardarLaVitrina, marcarLogrosVistos, useLogros } from "@/components/academia/logros";
import { Volver } from "@/components/volver";
import { ESPECIALES_LOGRO, GRUPOS_LOGRO, FAMILIAS_LOGRO, RANGOS_LOGRO, familiaLogro, loQueViene, mostrarValor, nombreLogro } from "@shared/academia-logros";
import { loQueAbre3D, nombrePrenda, type Base } from "@shared/academia-personaje";

/** Lo primero que abre un logro para el personaje (para «Abre: …»; los títulos, en femenino si es mujer). */
const primeraQueAbre = (logro: string, rango: number, base?: Base) => loQueAbre3D(logro, rango).map((id) => nombrePrenda(id, base)).filter(Boolean)[0];


const fecha = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });

export default function AcademiaLogros() {
  useTituloAcademia("Mis logros");
  const quieto = useReducedMotion();
  const e = useAcademiaEstado();
  const conSesion = !!e.data?.conSesion;
  const q = useLogros(conSesion);
  const [abierta, setAbierta] = useState<string | null>(null);
  const [eligiendo, setEligiendo] = useState(false);
  const [vitrina, setVitrina] = useState<string[] | null>(null);
  const [guardando, setGuardando] = useState(false);
  const r = q.data;
  // (lo que ya tenía cuando llegaron los logros se muestra junto aquí, sin una fiesta por cada uno)
  const [bienvenida, setBienvenida] = useState(0);
  useEffect(() => {
    if (r?.iniciales) {
      setBienvenida(r.iniciales);
      if (!r.nuevos.length) void marcarLogrosVistos();
    }
  }, [r?.iniciales, r?.nuevos.length]);
  const ganables = useMemo(() => {
    if (!r) return [];
    return [
      ...r.familias.filter((f) => f.rango > 0).map((f) => ({ id: f.id, rango: f.rango })),
      ...r.especiales.filter((x) => x.at).map((x) => ({ id: `esp:${x.id}`, rango: 1 })),
    ];
  }, [r]);
  if (e.isLoading) return <Cargando />;
  if (e.error?.status === 403 || (e.data && !e.data.abierta && !e.data.vistaPrevia)) return <PantallaCerrada />;

  const elegida = vitrina ?? r?.vitrina.map((v) => v.id) ?? [];
  const alternar = (id: string) => setVitrina((v) => {
    const ya = v ?? r?.vitrina.map((x) => x.id) ?? [];
    return ya.includes(id) ? ya.filter((x) => x !== id) : ya.length >= 3 ? ya : [...ya, id];
  });
  const guardarVitrina = async () => {
    setGuardando(true);
    try {
      await guardarLaVitrina(elegida);
      setEligiendo(false);
      setVitrina(null);
    } finally {
      setGuardando(false);
    }
  };
  const altos = r ? r.familias.filter((f) => f.rango >= 3).length : 0;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-16" data-testid="mis-logros">
        <Volver a="/academia/practicar" texto="Practicar" />
        <h1 className="heading-display font-display text-3xl md:text-4xl mt-3 flex items-center gap-2">
          <Trophy className="w-8 h-8 text-amber-500" /> Mis logros
        </h1>

        {!conSesion ? (
          <div className="mt-6 rounded-3xl border border-border p-6 text-center">
            <Lock className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="mt-2">Entra con tu cuenta para ver tus logros.</p>
            <a href={loginUrl("/academia/logros")} className="mt-4 inline-flex h-11 px-6 items-center rounded-2xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600">Entrar</a>
          </div>
        ) : !r ? (
          q.error ? <p className="mt-6 text-sm text-red-600">{q.error.message}</p> : <Cargando />
        ) : (
          <>
            <CelebrarSiHay nuevos={r.nuevos} aspecto={r.aspecto} />

            {/* el personaje y lo que lleva */}
            <motion.section
              initial={quieto ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 rounded-3xl border border-amber-300/60 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-stone-900 dark:to-amber-950/30 p-3 flex gap-3 items-center"
              data-testid="logros-heroe"
            >
              <span className="rounded-2xl overflow-hidden shadow-md shrink-0">
                <Personaje3D
                  aspecto={r.aspecto}
                  alto={210}
                  ancho={130}
                  girable
                  etiqueta="Tu personaje de estudio. Gíralo con el dedo o con las flechas."
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">Tu personaje de estudio</p>
                <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-2.5 py-1 text-sm font-bold">
                  <Flame className="w-4 h-4 text-orange-500" fill="currentColor" fillOpacity={0.3} /> {r.fuego.nombre}
                </p>
                <p className="mt-3 text-3xl font-black leading-none" data-testid="logros-total">{r.total}</p>
                <p className="text-sm text-muted-foreground">{r.total === 1 ? "logro ganado" : "logros ganados"}</p>
                {altos > 0 && <p className="mt-1 text-xs text-muted-foreground">{altos === 1 ? "1 logro en Oro o más" : `${altos} logros en Oro o más`}</p>}
                <Link href="/academia/personaje" className="mt-3 flex w-full h-10 px-3 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[13px] font-extrabold whitespace-nowrap" data-testid="ir-vestidor">
                  <Shirt className="w-4 h-4 shrink-0" /> {r.aspecto ? "Vestir personaje" : "Crear personaje"}
                </Link>
                {!r.aspecto ? (
                  <p className="mt-1.5 text-[11px] leading-tight text-center text-muted-foreground" data-testid="logros-crear">Elige si eres hombre o mujer y hazlo a tu manera.</p>
                ) : r.aspectoAuto ? (
                  <p className="mt-1.5 text-[11px] leading-tight text-center text-muted-foreground" data-testid="logros-auto">Se viste solo con lo que ganas.</p>
                ) : null}
              </div>
            </motion.section>

            {bienvenida > 0 && (
              <div className="mt-3 rounded-2xl bg-amber-500/10 border border-amber-400/50 p-3 text-sm" data-testid="logros-bienvenida">
                <p className="font-bold">¡Llegaron los logros!</p>
                <p className="text-muted-foreground">
                  {bienvenida === 1 ? "Con lo que ya estudiaste ganaste tu primer logro." : `Con lo que ya estudiaste ganaste ${bienvenida} logros.`}{" "}
                  <span>{r.aspecto && r.aspectoAuto ? "Tu personaje ya se puso lo mejor que ganaste." : "Cada uno abre ropa y cosas para tu personaje."}</span>
                </p>
              </div>
            )}

            {/* la vitrina */}
            <section className="mt-6" data-testid="vitrina">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold">Mi vitrina</h2>
                {ganables.length > 0 && !eligiendo && (
                  <button type="button" onClick={() => setEligiendo(true)} className="text-sm font-bold text-amber-700 dark:text-amber-300" data-testid="vitrina-cambiar">
                    {r.vitrina.length ? "Cambiar" : "Elegir"}
                  </button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">Hasta 3 logros que todos ven junto a tu personaje en el cuadro de honor.</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[0, 1, 2].map((k) => {
                  const v = eligiendo ? (elegida[k] ? { id: elegida[k], rango: ganables.find((g) => g.id === elegida[k])?.rango ?? 1 } : null) : r.vitrina[k];
                  return v ? (
                    <div key={k} className="rounded-2xl border border-amber-400/60 bg-card p-2 flex flex-col items-center text-center">
                      <MedallaLogro id={v.id} rango={v.rango} tam={50} />
                      <span className="mt-1 text-[11px] font-bold leading-tight line-clamp-2">{nombreLogro(v.id, v.rango)}</span>
                    </div>
                  ) : (
                    <div key={k} className="rounded-2xl border-2 border-dashed border-border p-2 flex items-center justify-center text-[11px] text-muted-foreground min-h-[92px]">
                      {ganables.length ? "Libre" : "Gana tu primer logro"}
                    </div>
                  );
                })}
              </div>
              {eligiendo && (
                <div className="mt-3 rounded-2xl border border-border p-3" data-testid="vitrina-elegir">
                  <p className="text-sm font-semibold">{`Toca para poner o quitar (${elegida.length} de 3)`}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ganables.map((g) => {
                      const si = elegida.includes(g.id);
                      return (
                        <button key={g.id} type="button" onClick={() => alternar(g.id)} aria-pressed={si}
                          className={`flex items-center gap-1.5 rounded-full border pl-1 pr-3 py-1 text-xs font-semibold ${si ? "border-amber-500 bg-amber-500/15" : "border-border"}`}>
                          <MedallaLogro id={g.id} rango={g.rango} tam={24} /> {nombreLogro(g.id, g.rango)}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => { setEligiendo(false); setVitrina(null); }} className="h-10 px-4 rounded-xl border border-border font-bold text-sm">Cancelar</button>
                    <button type="button" onClick={guardarVitrina} disabled={guardando} className="h-10 px-4 rounded-xl bg-amber-500 text-white font-bold text-sm disabled:opacity-60" data-testid="vitrina-guardar">
                      {guardando ? "Guardando…" : "Guardar"}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* lo que viene */}
            {loQueViene(r.familias).length > 0 && (
              <section className="mt-6" data-testid="lo-que-viene">
                <h2 className="font-display text-xl font-bold mb-2">Lo que viene</h2>
                <div className="grid gap-2">
                  {loQueViene(r.familias).map((x) => {
                    const f = familiaLogro(x.id)!;
                    const e2 = r.familias.find((y) => y.id === x.id)!;
                    const pieza = primeraQueAbre(x.id, x.rango, r.aspecto?.base);
                    return (
                      <button key={x.id} type="button" onClick={() => setAbierta(x.id)} className="rounded-2xl border border-border bg-card p-3 flex items-center gap-3 text-left">
                        <MedallaLogro id={x.id} rango={x.rango} tam={44} apagada />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] font-bold leading-tight">{f.nombre} · {RANGOS_LOGRO[x.rango - 1]}</span>
                          <span className="block text-xs text-muted-foreground">{f.meta(x.meta)}</span>
                          <Barra pct={x.pct} className="mt-1.5" />
                          <span className="mt-0.5 flex justify-between text-[11px] text-muted-foreground">
                            <span className="tabular-nums">{`${mostrarValor(f, e2.valor)}/${mostrarValor(f, x.meta)}`}</span>
                            {pieza && <span className="font-semibold text-amber-700 dark:text-amber-300">{`Abre: ${pieza}`}</span>}
                          </span>
                        </span>
                        <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* los logros por grupo */}
            {GRUPOS_LOGRO.map((g) => (
              <section key={g.id} className="mt-7">
                <h2 className="font-display text-xl font-bold">{g.nombre}</h2>
                <p className="text-xs text-muted-foreground mb-2">{g.lema}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {FAMILIAS_LOGRO.filter((f) => f.grupo === g.id).map((f) => {
                    const e2 = r.familias.find((x) => x.id === f.id);
                    return e2 ? <TarjetaFamilia key={f.id} e={e2} abierta={abierta === f.id} alTocar={() => setAbierta(abierta === f.id ? null : f.id)} base={r.aspecto?.base} /> : null;
                  })}
                </div>
              </section>
            ))}

            {/* los especiales */}
            <section className="mt-7" data-testid="especiales">
              <h2 className="font-display text-xl font-bold">Especiales</h2>
              <p className="text-xs text-muted-foreground mb-2">Se ganan una sola vez.</p>
              <div className="grid grid-cols-2 gap-2">
                {ESPECIALES_LOGRO.map((x) => {
                  const at = r.especiales.find((y) => y.id === x.id)?.at ?? null;
                  const pieza = primeraQueAbre(`esp:${x.id}`, 1, r.aspecto?.base);
                  return (
                    <div key={x.id} className={`rounded-2xl border p-3 flex items-start gap-2.5 ${at ? "border-teal-400/60 bg-teal-50/50 dark:bg-teal-950/20" : "border-border"}`} data-testid={`especial-${x.id}`}>
                      <MedallaLogro id={`esp:${x.id}`} rango={1} tam={40} apagada={!at} />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-bold leading-tight">{x.nombre}</span>
                        <span className="block text-[11px] text-muted-foreground leading-snug">{x.detalle}</span>
                        {at && <span className="block text-[11px] font-semibold text-teal-700 dark:text-teal-300 mt-0.5">{fecha(at)}</span>}
                        {pieza && <span className="block text-[11px] font-semibold text-amber-700 dark:text-amber-300 mt-0.5">{`Abre: ${pieza}`}</span>}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <p className="mt-8 text-xs text-center text-muted-foreground">Los logros no cambian tu nota: celebran tu constancia y lo que aprendes.</p>
          </>
        )}
      </div>
    </Layout>
  );
}
