// La práctica de una lección (server/academia-practicas.ts): una sola, la que cuenta, completa (el Relámpago, las
// actividades en muchas formas y la pista, que deja esa actividad en la mitad). Se repite cuando quiera y vale la
// mejor. Se abre al terminar la lección; con `?tras=1` saluda a quien acaba de completarla.
import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, BookOpen, ChevronDown, Clock, Crown, Flame, Loader2, Lock, PartyPopper, Play, RotateCcw, ShieldCheck, Shuffle } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { loginUrl } from "@/lib/login-redirect";
import { useToast } from "@/hooks/use-toast";
import { NOMBRE_MODALIDAD, PRACTICAS, modalidadesPara, type IntentoVista } from "@shared/practicas";
import { empezarLeccion, empezarReto, usePracticaLeccion } from "@/components/practicas/api";
import { ICONO_MODALIDAD } from "@/components/practicas/asi-se-juega";
import { Reproductor } from "@/components/practicas/reproductor";
import { ChipNivel, EstadoChip, Estrellas } from "@/components/practicas/resultado";
import { Volver } from "@/components/volver";
import { useEstudioAuto } from "@/components/academia/estudio-auto";
import { LoQueSigue } from "@/components/academia/ruta-materia";
import { ComoFuncionanLasPracticas } from "@/components/practicas/como-funcionan";

export default function AcademiaPractica() {
  useEstudioAuto(); // (13-dic) el tiempo de estudio se cuenta solo
  const { leccionId } = useParams<{ leccionId: string }>();
  const [ubicacion] = useLocation();
  const tras = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tras") === "1";
  const qc = useQueryClient();
  const { toast } = useToast();
  const quieto = useReducedMotion();
  const q = usePracticaLeccion(leccionId);
  const [intento, setIntento] = useState<IntentoVista | null>(null);
  const [abriendo, setAbriendo] = useState<"practica" | "reto" | null>(null);
  const [ultimo, setUltimo] = useState<"practica" | "reto">("practica");
  useTituloAcademia(q.data ? `Práctica: ${q.data.leccion.titulo}` : "Práctica de la lección");
  void ubicacion;

  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (q.error || !q.data) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <p className="text-lg">{q.error?.message ?? "No se encontró la práctica."}</p>
          <Link href="/academia" className="mt-4 inline-block underline">Volver a la academia</Link>
        </div>
      </Layout>
    );
  }
  const p = q.data;

  const empezar = async (que: "practica" | "reto" = "practica") => {
    setAbriendo(que);
    setUltimo(que);
    try {
      setIntento(await (que === "reto" ? empezarReto(p.leccion.id) : empezarLeccion(p.leccion.id)));
    } catch (e: any) {
      toast({ title: "Todavía no", description: e?.message, variant: "destructive" });
    } finally {
      setAbriendo(null);
    }
  };
  const cerrar = () => {
    setIntento(null);
    void qc.invalidateQueries({ queryKey: ["practicas"] });
    void qc.invalidateQueries({ queryKey: ["academia"] });
  };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 pt-5 pb-16" data-testid="practica-leccion">
        <Volver a={`/academia/leccion/${p.leccion.id}`} texto={`Lección ${p.leccion.n}: ${p.leccion.titulo}`} />

        {tras && p.existe && !p.falta && (
          <motion.div initial={quieto ? false : { opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-3xl bg-gradient-to-r from-amber-500 to-orange-600 text-white p-4 flex items-center gap-3" data-testid="practica-tras-leccion">
            <PartyPopper className="w-8 h-8 shrink-0" />
            <div>
              <p className="font-extrabold text-lg leading-tight">¡Lección completada!</p>
              <p className="text-sm opacity-95">Ahora practica lo que aprendiste: es lo que hace que no se te olvide.</p>
            </div>
          </motion.div>
        )}

        {/* (6-dic) arriba, lo importante y el botón de empezar a la vista en el teléfono; las formas y modalidades,
            plegadas (antes eran 26 fichas que empujaban el botón fuera de la pantalla) */}
        <div className="mt-5 rounded-3xl border border-border bg-card overflow-hidden">
          <div className="relative p-5 pb-4 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">{p.materia.titulo}</p>
                <h1 className="font-display text-2xl font-bold mt-1 leading-tight">Práctica de la lección {p.leccion.n}</h1>
                <p className="text-muted-foreground">{p.leccion.titulo}</p>
              </div>
              <motion.span
                className="shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center shadow-[0_10px_28px_-8px_rgba(234,88,12,0.7)]"
                initial={quieto ? false : { scale: 0.6, rotate: -12 }}
                animate={{ scale: 1, rotate: 3 }}
                transition={{ type: "spring", stiffness: 280, damping: 14 }}
                aria-hidden
              >
                <Flame className="w-8 h-8" fill="currentColor" fillOpacity={0.3} />
              </motion.span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <Estrellas n={p.estrellas} />
              <span className="inline-flex items-center gap-1 text-muted-foreground"><Clock className="w-4 h-4" /> {p.minutos} min</span>
              {p.mejor != null && <span className="font-semibold">Tu mejor: {p.mejor}</span>}
            </div>
            {p.puntosAcademia != null && (
              <div className="mt-3">
                <ChipNivel puntos={p.puntosAcademia} />
              </div>
            )}
            {!p.falta && (
              <>
                <motion.button
                  type="button"
                  onClick={() => void empezar("practica")}
                  disabled={!!abriendo}
                  whileTap={{ scale: 0.97 }}
                  className="mt-4 w-full h-14 rounded-2xl font-black text-[17px] text-white bg-gradient-to-r from-amber-500 to-orange-600 shadow-lg shadow-orange-500/25 inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  data-testid="empezar-practica"
                >
                  {abriendo === "practica" ? <Loader2 className="w-5 h-5 animate-spin" /> : p.guiada ? <RotateCcw className="w-5 h-5" /> : <Play className="w-5 h-5" fill="currentColor" />}
                  {p.guiada ? "Practicar otra vez" : "Empezar la práctica"}
                  {p.obligatoria && <span className="rounded-full bg-white/25 px-2 py-0.5 text-[11px] font-bold" data-testid="cuenta-obligatoria">Obligatoria</span>}
                </motion.button>
                <p className="mt-2 text-[13px] text-muted-foreground text-center">
                  {p.actividades} actividades. Si te trabas, pide una pista (esa actividad vale la mitad). {p.guiada ? `Domina con ${PRACTICAS.domina} o más: vale tu mejor intento.` : `Con ${PRACTICAS.domina} o más dominas la lección.`}
                </p>
              </>
            )}
          </div>
          <div className="px-5 pb-5">
          {p.formas.length > 0 && (
            <details className="mt-3 group" data-testid="practica-formas">
              <summary className="cursor-pointer list-none text-sm font-semibold flex items-center gap-1.5 [&::-webkit-details-marker]:hidden">
                <Shuffle className="w-4 h-4 text-amber-600" /> {`Cada vez se juega distinto: ${p.formas.length} formas de jugar y ${modalidadesPara("cuenta").length} modalidades`}
                <ChevronDown className="w-4 h-4 ml-auto shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.formas.map((x) => (
                  <span key={x} className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold">{x}</span>
                ))}
              </div>
              {/* (y una modalidad al azar: cambia los puntos y cómo se ve el avance, nunca la nota) */}
              <p className="mt-3 text-sm font-semibold">Y una de estas modalidades (solo cambian los puntos, nunca la nota):</p>
              <div className="mt-2 flex flex-wrap gap-1.5" data-testid="practica-modalidades">
                {modalidadesPara("cuenta").map((m) => {
                  const Icono = ICONO_MODALIDAD[m];
                  return (
                    <span key={m} className="inline-flex items-center gap-1 rounded-full bg-amber-500/12 text-amber-900 dark:text-amber-100 px-2.5 py-0.5 text-xs font-semibold" title={NOMBRE_MODALIDAD[m].regla}>
                      <Icono className="w-3.5 h-3.5 shrink-0" /> {NOMBRE_MODALIDAD[m].nombre}
                    </span>
                  );
                })}
              </div>
            </details>
          )}
          <p className="mt-3 text-sm flex items-start gap-1.5" data-testid="practica-regla">
            <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
            {p.obligatoria
              ? "Es obligatoria: el examen final pide la práctica de cada lección. Entra en tu nota y la puedes repetir cuando quieras: vale tu mejor intento."
              : p.aprobada
                ? "Ya aprobaste esta materia: practica cuando quieras. Tu nota no baja: si superas tu mejor intento, sube, y el reto de dominio suma puntos extra."
                : p.cuentaEnNota
                  ? "La práctica entra en tu nota de la materia. La puedes repetir cuando quieras: vale tu mejor intento."
                  : "Es para aprender y no olvidar: no cambia tu nota."}
          </p>
          </div>
        </div>

        {p.prueba && <p className="mt-3 rounded-xl bg-sky-500/10 border border-sky-500/30 px-3 py-2 text-sm">Vista de la Administración: puedes probar las dos prácticas sin inscribirte; nada cuenta.</p>}

        {p.falta ? (
          <div className="mt-5 rounded-3xl border border-border p-5 text-center" data-testid="practica-falta">
            <Lock className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="mt-2 font-semibold">{p.falta}</p>
            {!p.conSesion ? (
              <a href={loginUrl(`/academia/practica/${p.leccion.id}`)} className="mt-4 inline-flex h-11 px-6 items-center rounded-2xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600">Entrar</a>
            ) : (
              <Link href={`/academia/leccion/${p.leccion.id}`} className="mt-4 inline-flex h-11 px-6 items-center rounded-2xl font-bold border-2 border-border">Ir a la lección</Link>
            )}
          </div>
        ) : (
          <div className="mt-5">
            {p.reto && (
              <div className={`rounded-3xl border-2 p-4 ${p.reto.abierto ? "border-amber-500/70 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/40 dark:to-yellow-950/20" : "border-dashed border-border"}`} data-testid="reto-dominio">
                <div className="flex items-start gap-3">
                  <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${p.reto.abierto ? "bg-gradient-to-br from-yellow-400 to-amber-600 text-white" : "bg-muted text-muted-foreground"}`}>
                    {p.reto.abierto ? <Crown className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                  </span>
                  <div className="flex-1">
                    <p className="font-extrabold text-[17px] leading-tight">
                      Reto de dominio: puntos extra
                      {p.reto.dominado && <span className="ml-2 align-middle rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[11px] font-bold">Dominado</span>}
                    </p>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {p.reto.abierto
                        ? p.reto.dominado
                          ? `Ya lo dominaste${p.reto.mejor != null ? ` (tu mejor: ${p.reto.mejor})` : ""}: esta lección ya suma sus puntos extra a tu nota.`
                          : `Sin pistas y cada actividad en su forma más difícil. Con ${PRACTICAS.retoDomina} o más ${p.reto.puntos > 0 ? `sumas +${p.reto.puntos} a tu nota de la materia` : "lo dominas"}.${p.reto.mejor != null ? ` Tu mejor: ${p.reto.mejor}.` : ""}`
                        : p.reto.falta}
                    </p>
                    {p.reto.abierto && (
                      <p className="text-sm text-muted-foreground mt-1">Es la misma práctica en su forma más difícil: si sacas más que tu mejor, también sube la nota de la lección y sus estrellas.</p>
                    )}
                    {p.reto.abierto && (
                      <button
                        type="button"
                        onClick={() => void empezar("reto")}
                        disabled={!!abriendo}
                        className="mt-3 h-11 px-5 rounded-2xl font-bold text-white bg-gradient-to-r from-yellow-500 to-amber-600 inline-flex items-center gap-2 disabled:opacity-60"
                        data-testid="empezar-reto"
                      >
                        <Crown className="w-4 h-4" /> {p.reto.mejor != null ? "Intentar el reto otra vez" : "Hacer el reto"}
                        {abriendo === "reto" && <span className="text-sm">…</span>}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {p.objetivos.length > 0 && (
          <div className="mt-6 rounded-3xl border border-border p-5">
            <p className="font-bold flex items-center gap-2"><Flame className="w-5 h-5 text-orange-500" /> Lo que practicas</p>
            <ul className="mt-3 space-y-2.5">
              {p.objetivos.map((o) => (
                <li key={o.n} className="flex items-start justify-between gap-3 text-[14px] leading-snug">
                  <span>{o.texto}</span>
                  <EstadoChip estado={o.estado} />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">Nuevo, Aprendiendo, Dominado (80 o más en la práctica) y Firme (lo recuerdas a los 30 días).</p>
          </div>
        )}

        {/* (16-dic) cómo funcionan las prácticas; y hecha la práctica, lo que toca (siempre la materia y el salón) */}
        {!p.prueba && <ComoFuncionanLasPracticas className="mt-6" abierta={p.mejor == null} />}
        {p.conSesion && !p.prueba && (
          <LoQueSigue materiaId={p.materia.id} materia={p.materia.titulo} aqui={`/academia/practica/${p.leccion.id}`} conSiguiente={p.mejor != null || !p.existe} />
        )}

        <div className="mt-6 flex flex-wrap gap-3 justify-center text-sm">
          <Link href={`/academia/leccion/${p.leccion.id}`} className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300 hover:underline"><BookOpen className="w-4 h-4" /> Volver a leer la lección</Link>
          <Link href="/academia/practicar" className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300 hover:underline"><Flame className="w-4 h-4" /> Practicar: el día, los juegos y las medallas</Link>
        </div>
      </div>
      {intento && (
        <Reproductor
          intento={intento}
          alSalir={cerrar}
          alOtraVez={() => {
            setIntento(null);
            void qc.invalidateQueries({ queryKey: ["practicas"] });
            void empezar(ultimo);
          }}
        />
      )}
    </Layout>
  );
}
