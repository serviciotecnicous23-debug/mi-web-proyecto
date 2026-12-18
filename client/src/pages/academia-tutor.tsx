// «Mi tutor» (/academia/tutor, 17-dic, docs/academia-tutor.md): el tutor virtual de la academia. Bernabé (o el
// personaje del alumno, si lo prefiere) le muestra lo que se le pasó en las prácticas, se lo explica y lo repasa con él.
// No es obligatorio: cada error corregido da unos pocos puntos (con un tope por día) y sube un poco la nota de prácticas
// de la materia. Todo lo que se da lo decide el servidor (server/academia-tutor.ts).
import { useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BookOpen, CheckCheck, ChevronDown, Flame, HeartHandshake, History, Loader2, Lock, RotateCcw, TrendingUp } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { useAcademiaEstado } from "@/components/academia/api";
import { loginUrl } from "@/lib/login-redirect";
import { Volver } from "@/components/volver";
import { ElegirTutor, FiguraTutor, GloboTutor, NombreTutor, enlaceRepaso, useTutor, useTutorVista } from "@/components/practicas/tutor";
import { NOMBRE_PIEZA } from "@shared/practicas";
import { BERNABE, type ErrorPendiente } from "@shared/academia-tutor";

/** Al llegar a su página, el tutor saluda una vez. */
const SALUDO = { estado: "saluda" as const, n: 1 };

const hace = (iso: string | null) => {
  if (!iso) return null;
  const dias = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  return dias <= 0 ? "hoy" : dias === 1 ? "ayer" : `hace ${dias} días`;
};

function Dato({ valor, texto, k }: { valor: string; texto: string; k: number }) {
  const quieto = useReducedMotion();
  return (
    <motion.div
      initial={quieto ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + k * 0.08 }}
      className="rounded-2xl bg-background/70 ring-1 ring-border px-2 py-2.5 text-center"
    >
      <p className="text-xl font-black tabular-nums leading-none">{valor}</p>
      <p className="mt-1 text-[11px] leading-tight text-muted-foreground">{texto}</p>
    </motion.div>
  );
}

function FilaError({ e }: { e: ErrorPendiente }) {
  const cuando = hace(e.fallado);
  return (
    <li className="rounded-2xl border border-border bg-background/60 px-3 py-2.5" data-testid="error-pendiente">
      <p className="text-[14px] font-semibold leading-snug">{`Lección ${e.leccion.n}: ${e.leccion.titulo}`}</p>
      {e.objetivo && (
        <p className="mt-0.5 text-[13px] text-muted-foreground leading-snug" data-no-traducir>
          {e.objetivo}
        </p>
      )}
      <p className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
        <span className="font-semibold text-sky-700 dark:text-sky-300">{NOMBRE_PIEZA[e.pieza]}</span>
        <span>{e.veces === 1 ? "Se te pasó una vez" : `Se te pasó ${e.veces} veces`}</span>
        {cuando && <span>{cuando}</span>}
      </p>
    </li>
  );
}

export default function AcademiaTutor() {
  useTituloAcademia("Mi tutor");
  const quieto = useReducedMotion();
  const e = useAcademiaEstado();
  const conSesion = !!e.data?.conSesion;
  const q = useTutorVista(conSesion);
  const { aspecto, esBernabe } = useTutor();
  const [abierta, setAbierta] = useState<string | null>(null);
  if (e.isLoading) return <Cargando />;
  if (e.error?.status === 403 || (e.data && !e.data.abierta && !e.data.vistaPrevia)) return <PantallaCerrada />;
  const d = q.data;
  const n = d?.pendientes ?? 0;
  const lleno = !!d && d.hoy.puntos >= d.hoy.tope;
  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-16" data-testid="pagina-tutor">
        <Volver a="/academia/salon" texto="Mi salón" />
        <h1 className="titulo-academia text-3xl md:text-4xl mt-3 flex items-center gap-2">
          <HeartHandshake className="w-8 h-8 text-sky-600 dark:text-sky-400" /> Mi tutor
        </h1>
        <p className="text-muted-foreground mt-2">
          Tu tutor te ayuda con lo que se te pasó en las prácticas: te lo muestra, te lo explica y lo repasa contigo. No es obligatorio, y cada error que corriges te da puntos.
        </p>

        {!conSesion ? (
          <div className="mt-6 rounded-3xl border border-border p-6 text-center">
            <Lock className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="mt-2">Entra con tu cuenta para repasar con tu tutor.</p>
            <a href={loginUrl("/academia/tutor")} className="mt-4 inline-flex h-11 px-6 items-center rounded-2xl font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600">
              Entrar
            </a>
          </div>
        ) : q.isLoading ? (
          <div className="min-h-[30vh] flex items-center justify-center text-muted-foreground" role="status" aria-label="Cargando">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
        ) : !d ? (
          <p className="mt-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm" role="alert">
            {q.error?.message || "No se pudo abrir tu tutor. Inténtalo otra vez."}
          </p>
        ) : (
          <>
            {/* el tutor de pie, con lo que dice y lo que espera su repaso */}
            <motion.section
              initial={quieto ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 relative overflow-hidden rounded-3xl border border-sky-500/30 bg-gradient-to-br from-sky-500/[0.12] via-indigo-500/[0.06] to-transparent p-4"
              data-testid="tutor-portada"
            >
              <NombreTutor esBernabe={esBernabe} className="text-sky-700 dark:text-sky-300" />
              {/* (18-dic) el tutor abajo a la izquierda y el globo arriba a la derecha, con la colita hacia él: así el globo
                  tiene ancho para leerse de corrido aunque Bernabé pintado ocupe más que el de formas */}
              <div className="relative mt-1" style={{ height: 236 }}>
                <div className="absolute -left-2 -bottom-4">
                  <FiguraTutor aspecto={aspecto} esBernabe={esBernabe} alto={230} encuadre="cuerpo" girable reaccion={SALUDO} />
                </div>
                <GloboTutor className="absolute right-0 top-1" style={{ maxWidth: "56%" }} cola="izq" testId="tutor-saludo">
                  {n === 0
                    ? esBernabe
                      ? "¡Hola! Soy Bernabé. Por ahora no tienes nada que repasar. Cuando algo se te pase en una práctica, lo vemos juntos."
                      : "Por ahora no tienes nada que repasar. Cuando algo se te pase en una práctica, lo vemos juntos."
                    : esBernabe
                      ? n === 1
                        ? "¡Hola! Soy Bernabé. Tienes 1 error por repasar. ¿Lo vemos juntos?"
                        : `¡Hola! Soy Bernabé. Tienes ${n} errores por repasar. ¿Empezamos?`
                      : n === 1
                        ? "Tienes 1 error por repasar. ¿Lo vemos juntos?"
                        : `Tienes ${n} errores por repasar. ¿Empezamos?`}
                </GloboTutor>
              </div>
              <div className="relative mt-5 grid grid-cols-3 gap-2" data-testid="tutor-datos">
                <Dato k={0} valor={String(n)} texto="Por repasar" />
                <Dato k={1} valor={`${d.hoy.puntos}/${d.hoy.tope}`} texto="Puntos de hoy" />
                <Dato k={2} valor={String(d.corregidos)} texto="Corregidos" />
              </div>
              {n > 0 ? (
                <Link
                  href={enlaceRepaso()}
                  className="relative mt-4 h-13 min-h-[52px] w-full rounded-2xl font-bold text-[17px] text-white bg-gradient-to-r from-sky-600 to-indigo-600 shadow-lg shadow-sky-600/20 flex items-center justify-center gap-2"
                  data-testid="tutor-empezar"
                >
                  <RotateCcw className="w-5 h-5" /> {esBernabe ? "Repasar con Bernabé" : "Repasar con mi tutor"}
                </Link>
              ) : (
                <Link href="/academia/practicar" className="relative mt-4 h-12 w-full rounded-2xl font-bold border-2 border-border flex items-center justify-center gap-2" data-testid="tutor-a-practicar">
                  Ir a Practicar <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <p className="relative mt-2 text-xs text-muted-foreground text-center">
                {lleno
                  ? `Hoy ya ganaste tus ${d.hoy.tope} puntos del tutor. Repasar igual te ayuda: mañana se puede ganar más.`
                  : `Llevas ${d.total} puntos del tutor en total. Suman a tu nivel de fuego.`}
              </p>
            </motion.section>

            <ElegirTutor className="mt-6" />

            {d.porMateria.length > 0 && (
              <>
                <h2 className="font-display text-xl font-bold mt-8 mb-1">Lo que se te pasó, por materia</h2>
                <p className="text-sm text-muted-foreground mb-3">Lo guarda tu tutor hasta que lo corriges, o 60 días.</p>
                <ul className="grid gap-3" data-testid="tutor-materias">
                  {d.porMateria.map((m) => {
                    const lista = d.lista.filter((x) => x.materia.id === m.id);
                    const ver = abierta === m.id;
                    return (
                      <li key={m.id} className="rounded-3xl border border-border bg-card/70 p-4">
                        {/* (toda la cabecera abre y cierra la lista: cómodo en el teléfono) */}
                        <button
                          type="button"
                          onClick={() => setAbierta(ver ? null : m.id)}
                          aria-expanded={ver}
                          disabled={!lista.length}
                          className="w-full flex items-start gap-3 text-left disabled:cursor-default"
                          data-testid="tutor-materia"
                        >
                          <span className="mt-0.5 w-10 h-10 shrink-0 rounded-2xl bg-sky-500/15 text-sky-700 dark:text-sky-300 flex items-center justify-center font-black tabular-nums">{m.pendientes}</span>
                          <span className="flex-1 min-w-0">
                            <span className="block font-bold leading-snug">{m.titulo}</span>
                            <span className="block text-xs text-muted-foreground">{m.pendientes === 1 ? "1 error por repasar" : `${m.pendientes} errores por repasar`}</span>
                            {m.bono > 0 && (
                              <span className="mt-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                                <TrendingUp className="w-3.5 h-3.5" /> {`+${m.bono} de ${d.reglas.bonoMax} en tu nota de prácticas`}
                              </span>
                            )}
                          </span>
                          {lista.length > 0 && <ChevronDown className={`mt-2 w-5 h-5 shrink-0 text-muted-foreground transition-transform ${ver ? "rotate-180" : ""}`} aria-hidden />}
                        </button>
                        {ver && <ul className="mt-3 grid gap-2">{lista.map((x) => <FilaError key={x.clave} e={x} />)}</ul>}
                        <Link
                          href={enlaceRepaso({ materia: m.id })}
                          className="mt-3 h-11 w-full rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-sky-600 to-indigo-600 flex items-center justify-center gap-1.5"
                          data-testid="tutor-repasar-materia"
                        >
                          <RotateCcw className="w-4 h-4" /> Repasar esta materia
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            <h2 className="font-display text-xl font-bold mt-8 mb-3">¿Cómo funciona?</h2>
            <ul className="grid gap-2.5 text-[15px]" data-testid="tutor-reglas">
              <li className="flex gap-2.5">
                <History className="w-5 h-5 shrink-0 text-sky-600 dark:text-sky-400 mt-0.5" />
                <span>{`Cuando algo se te pasa en una práctica, tu tutor lo guarda para repasarlo contigo (hasta ${d.reglas.dias} días).`}</span>
              </li>
              <li className="flex gap-2.5">
                <BookOpen className="w-5 h-5 shrink-0 text-sky-600 dark:text-sky-400 mt-0.5" />
                <span>Antes de cada actividad te muestra qué se te pasó, de qué lección es y un consejo. Después te explica la respuesta con la frase de la lección.</span>
              </li>
              <li className="flex gap-2.5">
                <CheckCheck className="w-5 h-5 shrink-0 text-sky-600 dark:text-sky-400 mt-0.5" />
                <span>{`Si la corriges (80 o más), ganas ${d.reglas.bien} puntos; si te sale a medias (de 50 a 79), ${d.reglas.medio}. Con la ayuda del tutor vale hasta ${d.reglas.medio}.`}</span>
              </li>
              <li className="flex gap-2.5">
                <Flame className="w-5 h-5 shrink-0 text-orange-500 mt-0.5" fill="currentColor" fillOpacity={0.25} />
                <span>{`Hasta ${d.reglas.topeDia} puntos del tutor al día. Suman a tu nivel de fuego y a la pestaña Prácticas del cuadro de honor.`}</span>
              </li>
              <li className="flex gap-2.5">
                <TrendingUp className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                <span>{`Por cada lección que corriges con tu tutor, tu nota de prácticas de esa materia sube ${d.reglas.bonoPorLeccion}, hasta ${d.reglas.bonoMax} por materia. Las prácticas son una parte de la nota, así que la nota de la materia sube menos de 1 punto, y solo en las materias donde las prácticas cuentan.`}</span>
              </li>
              <li className="flex gap-2.5">
                <HeartHandshake className="w-5 h-5 shrink-0 text-sky-600 dark:text-sky-400 mt-0.5" />
                <span>Lo que vuelves a fallar sigue guardado para el próximo repaso. Si lo aciertas en una práctica normal, sale solo de la lista.</span>
              </li>
            </ul>

            <section className="mt-8 rounded-3xl border border-amber-400/50 bg-amber-50/70 dark:bg-amber-950/20 p-4" data-testid="quien-es-bernabe">
              <h2 className="font-display text-lg font-bold">¿Por qué se llama Bernabé?</h2>
              <blockquote className="mt-2 border-l-4 border-amber-500/60 pl-3">
                <p className="text-[16px] italic leading-relaxed" data-no-traducir>
                  «{BERNABE.cita}»
                </p>
                <p className="mt-1 text-sm font-semibold text-amber-800 dark:text-amber-200" data-no-traducir>
                  {BERNABE.ref}
                </p>
              </blockquote>
              <p className="mt-3 text-[15px] leading-relaxed">{BERNABE.porque}</p>
            </section>
          </>
        )}
      </div>
    </Layout>
  );
}
