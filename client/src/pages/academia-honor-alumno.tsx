// El perfil de un estudiante en el cuadro de honor (server/academia-honor.ts): su puesto, sus números, los niveles que
// cerró, su vitrina de insignias y sus medallas. Solo lo ven los estudiantes inscritos y la Administración; nunca muestra
// el teléfono ni el correo.
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Crown, GraduationCap, Medal, Trophy } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando } from "@/components/academia/ui";
import { pedir, type ErrorAcademia } from "@/components/academia/api";
import { VitrinaInsignias } from "@/components/academia/insignias";
import { ChipPrenda, FotoPersonaje, Personaje3D, TituloPersonaje, loQueLleva } from "@/components/academia/personaje3d";
import { marcoDe } from "@shared/academia-personaje";
import { MedallaLogro } from "@/components/academia/logros";
import { nombreLogro } from "@shared/academia-logros";
import type { PerfilHonor } from "@shared/academia-honor";
import { Volver } from "@/components/volver";

const fecha = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });

function Dato({ valor, texto, destacado = false }: { valor: string | number; texto: string; destacado?: boolean }) {
  return (
    <div className={`rounded-2xl border p-3 text-center ${destacado ? "border-amber-400/70 bg-amber-500/10" : "border-border bg-card"}`}>
      <p className={`text-2xl font-black tabular-nums ${destacado ? "text-amber-600" : ""}`}>{valor}</p>
      <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">{texto}</p>
    </div>
  );
}

export default function AcademiaHonorAlumno() {
  const { id } = useParams<{ id: string }>();
  const q = useQuery<PerfilHonor, ErrorAcademia>({
    queryKey: ["honor", "alumno", id],
    queryFn: () => pedir("GET", `/api/academia/honor/alumno/${encodeURIComponent(id!)}`),
    enabled: !!id,
    retry: false,
  });
  useTituloAcademia(q.data ? `${q.data.nombre} · Cuadro de honor` : "Cuadro de honor");
  if (q.isLoading) return <Cargando />;
  const p = q.data;
  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 pt-5 pb-16" data-testid="honor-perfil">
        <Volver a="/academia/cuadro-de-honor" texto="Cuadro de honor" />
        {!p ? (
          <p className="mt-6 rounded-3xl border border-border p-6 text-center">{q.error?.message ?? "No se encontró ese estudiante."}</p>
        ) : (
          <>
            <div className="mt-5 flex items-center gap-4">
              {/* (v7) con su marco, el marco en vez del aro */}
              {marcoDe(p.logros?.aspecto) ? (
                <FotoPersonaje aspecto={p.logros?.aspecto} nombre={p.nombre} tam={72} />
              ) : (
                <span className="shrink-0 rounded-full bg-gradient-to-br from-amber-400 to-orange-600 p-[3px] shadow-lg">
                  <FotoPersonaje aspecto={p.logros?.aspecto} nombre={p.nombre} tam={66} />
                </span>
              )}
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-bold leading-tight">
                  {p.nombre}
                  {p.propio && <span className="ml-2 align-middle rounded-full bg-amber-500 text-white px-2 py-0.5 text-[11px] font-bold">Tú</span>}
                </h1>
                <TituloPersonaje aspecto={p.logros?.aspecto} className="text-sm" lineas={2} />
                <p className="text-sm text-muted-foreground leading-snug">{p.estatusTexto}</p>
                <p className="text-xs text-muted-foreground">{[p.pais, p.iglesia].filter(Boolean).join(" · ")}</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">En la academia desde el {fecha(p.desde)}.</p>

            {p.puesto != null && (
              <div className="mt-4 rounded-3xl bg-gradient-to-r from-yellow-400 to-amber-600 text-white p-4 flex items-center gap-3 shadow-md" data-testid="perfil-puesto">
                <Trophy className="w-9 h-9 shrink-0" />
                <div>
                  <p className="text-xl font-black leading-tight">Puesto {p.puesto} en la academia</p>
                  {p.puestoNivel != null && <p className="text-sm font-semibold opacity-95">Puesto {p.puestoNivel} en el Nivel {p.nivel}</p>}
                </div>
              </div>
            )}

            <div className="mt-4 grid grid-cols-3 gap-2">
              <Dato valor={p.puntos} texto="puntos de honor" destacado />
              <Dato valor={p.aprobadas ? p.promedio : "—"} texto="promedio (sin extra)" />
              <Dato valor={p.aprobadas} texto={p.aprobadas === 1 ? "materia aprobada" : "materias aprobadas"} />
            </div>
            {p.extra > 0 && (
              <p className="mt-2 text-sm text-amber-700 dark:text-amber-300 flex items-center gap-1.5"><Crown className="w-4 h-4" /> +{p.extra} puntos extra ganados con los retos de dominio.</p>
            )}

            {p.niveles.length > 0 && (
              <section className="mt-6">
                <h2 className="font-display text-xl font-bold mb-2 flex items-center gap-2"><GraduationCap className="w-5 h-5 text-orange-500" /> Niveles completos</h2>
                <div className="flex flex-wrap gap-2">
                  {p.niveles.map((n) => (
                    <span key={n.nivel} className={`rounded-full px-3 py-1 text-sm font-bold ${n.honores ? "bg-gradient-to-r from-yellow-400 to-amber-600 text-white" : "bg-muted"}`}>
                      Nivel {n.nivel}{n.honores ? " · con honores" : ""}
                    </span>
                  ))}
                </div>
              </section>
            )}

            <div className="mt-6">
              <VitrinaInsignias insignias={p.insignias} propio={p.propio} />
            </div>

            <section className="mt-2" data-testid="perfil-logros">
              <h2 className="font-display text-xl font-bold mb-2 flex items-center gap-2"><Medal className="w-5 h-5 text-orange-500" /> {p.propio ? "Tu personaje y tus logros" : "Su personaje y sus logros"}</h2>
              <div className="rounded-3xl border border-amber-300/60 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-stone-900 dark:to-amber-950/30 p-3 flex gap-3 items-center">
                <span className="rounded-2xl overflow-hidden shadow-md shrink-0">
                  <Personaje3D
                    aspecto={p.logros?.aspecto}
                    alto={230}
                    ancho={142}
                    girable
                    etiqueta={p.propio ? "Tu personaje de estudio. Gíralo con el dedo o con las flechas." : "Su personaje de estudio. Gíralo con el dedo o con las flechas."}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  {!p.logros || p.logros.total === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {p.propio ? "Practica para ganar tus primeros logros y vestir a tu personaje." : "Todavía no tiene logros."}
                    </p>
                  ) : (
                    <>
                      <p className="text-3xl font-black leading-none">{p.logros.total}</p>
                      <p className="text-sm text-muted-foreground">{p.logros.total === 1 ? "logro ganado" : "logros ganados"}</p>
                      {p.logros.vitrina.length > 0 && (
                        <ul className="mt-3 grid gap-2">
                          {p.logros.vitrina.map((v) => (
                            <li key={v.id} className="flex items-center gap-2">
                              <MedallaLogro id={v.id} rango={v.rango} tam={34} />
                              <span className="text-[13px] font-bold leading-tight">{nombreLogro(v.id, v.rango)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                  {!p.logros?.aspecto && (
                    <p className="mt-2 text-xs text-muted-foreground">{p.propio ? "Todavía no has creado tu personaje en 3D." : "Todavía no ha creado su personaje."}</p>
                  )}
                  {p.propio && !p.logros?.aspecto && (
                    <Link href="/academia/personaje" className="mt-2 flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-3 text-[13px] font-extrabold text-white" data-testid="perfil-crear-personaje">
                      Crear mi personaje
                    </Link>
                  )}
                  {p.propio && (
                    <Link href="/academia/logros" className="mt-3 inline-flex text-sm font-bold text-amber-700 dark:text-amber-300 underline">
                      {p.logros?.vitrina.length ? "Cambiar mi vitrina" : "Ver mis logros"}
                    </Link>
                  )}
                </div>
              </div>
              {p.logros?.aspecto && loQueLleva(p.logros.aspecto).length > 0 && (
                <div className="mt-3" data-testid="perfil-lleva">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Lo que lleva puesto</p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {loQueLleva(p.logros.aspecto).map((x) => (
                      <ChipPrenda key={x.id} p={x} />
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </Layout>
  );
}
