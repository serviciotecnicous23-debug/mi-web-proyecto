// Las secciones del perfil completo del alumno en el panel (pages/academia-direccion-alumno.tsx; los datos salen de
// server/academia-perfil.ts): el resumen con las alertas, el próximo paso y su ritmo de estudio; las partes de cada nota
// y sus exámenes; lo que aprende bien y lo que le cuesta; las actividades de su nivel; y la bitácora de seguimiento.
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, AlertTriangle, ArrowRight, Award, BookOpenCheck, Brain, CalendarDays, Check, CheckCircle2, Circle, ClipboardList, Clock, Flame, GraduationCap, Info, Lightbulb, ListChecks, Mail, MailOpen, MessageSquareText, NotebookPen, Puzzle, Repeat, Route, ScrollText, ShieldQuestion, Timer, Trash2, CircleAlert, Star, TrendingUp, Video } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import {
  LIMITES_SEGUIMIENTO, TIPOS_SEGUIMIENTO, type AlertaPerfil, type GravedadAlerta, type MensajeAlumno, type PerfilAlumno, type TipoSeguimiento,
} from "@shared/academia-perfil";
import { anotarSeguimiento, borrarSeguimiento, useVistazo } from "@/components/academia/api-perfil";
import { DatoAlumno, EnPocasPalabras, LeccionPorLeccion, LoQueLeCuesta, TituloParte } from "@/components/academia/direccion/graficos-alumno";
import { fecha, hace, numero } from "@/components/academia/seguimiento";
import { BarrasSemanas, CalendarioEstudio, MedidorAcierto } from "@/components/academia/perfil-graficos";

const minutos = (n: number) => (n >= 120 ? `${Math.floor(n / 60)} h ${n % 60 ? `${n % 60} min` : ""}`.trim() : `${n} min`);

const ALERTA: Record<GravedadAlerta, { icono: typeof Info; etiqueta: string; tono: string }> = {
  alta: { icono: AlertTriangle, etiqueta: "Atender pronto", tono: "atender" },
  media: { icono: AlertCircle, etiqueta: "Para mirar", tono: "mirar" },
  info: { icono: Info, etiqueta: "Para saber", tono: "dato" },
};

function Alertas({ alertas }: { alertas: AlertaPerfil[] }) {
  if (!alertas.length) {
    return (
      <section className="pa-avisos" data-testid="perfil-sin-alertas">
        <div data-tono="bien"><CheckCircle2 aria-hidden="true" /><span><b>Sin alertas</b><small>Estudia con regularidad y le va bien en sus exámenes.</small></span></div>
      </section>
    );
  }
  return (
    <section className="pa-avisos" data-testid="perfil-alertas" aria-label="Alertas">
      {alertas.map((a) => {
        const x = ALERTA[a.gravedad];
        const Icono = x.icono;
        return (
          <div key={a.clave} data-tono={x.tono} data-gravedad={a.gravedad}>
            <Icono aria-hidden="true" />
            <span className="min-w-0"><b><span className="sr-only">{x.etiqueta}: </span>{a.titulo}</b><small>{a.detalle}</small></span>
          </div>
        );
      })}
    </section>
  );
}

/** (13-dic) Los últimos mensajes que le escribió la academia: quién, cuándo y si los leyó (así se sabe si el recordatorio llegó). */
function MensajesPerfil({ mensajes }: { mensajes: MensajeAlumno[] }) {
  if (!mensajes.length) return null;
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="perfil-mensajes">
      <TituloParte icono={Mail}>Mensajes de la academia</TituloParte>
      <ul className="divide-y divide-border/60">
        {mensajes.slice(0, 5).map((m) => {
          const estado = m.programado
            ? { icono: Clock, texto: `Programado para el ${fecha(m.cuando)}`, color: "text-muted-foreground" }
            : m.leido
              ? { icono: MailOpen, texto: `Lo leyó ${hace(m.leido)}`, color: "text-ac-bien-t" }
              : { icono: Mail, texto: "Sin leer", color: "text-ac-pri-texto" };
          return (
            <li key={m.id} className="py-2 flex items-start gap-2.5 text-sm">
              <estado.icono className={`w-4 h-4 mt-0.5 shrink-0 ${estado.color}`} aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium leading-snug">{m.titulo}</span>
                <span className="block text-xs text-muted-foreground">
                  {m.de} · {m.programado ? "" : `${fecha(m.cuando)} · `}<span className={estado.color}>{estado.texto}</span>
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ResumenPerfil({ p, id }: { p: PerfilAlumno; id: number }) {
  const r = p.resumen;
  const e = p.estudio;
  // lo mismo que abre el «ojito» de la tabla: cómo va en pocas palabras, lo que tarda y lo que le cuesta
  const { data: v } = useVistazo(id);
  return (
    <div className="space-y-3 sm:space-y-4" data-testid="perfil-resumen">
      <Alertas alertas={p.alertas} />
      {(v || p.proximo || p.logros.length > 0) && (
        <div className={p.logros.length > 0 ? "grid items-start gap-3 sm:gap-4 md:grid-cols-2" : "grid gap-3 sm:gap-4"}>
          {v ? <EnPocasPalabras frases={v.frases} proximo={v.proximo} /> : p.proximo && (
            <section className="glass-card p-3.5 sm:p-5">
              <TituloParte icono={ArrowRight}>Su próximo paso</TituloParte>
              <p className="text-[15px]" data-testid="perfil-proximo">{p.proximo}</p>
            </section>
          )}
          {p.logros.length > 0 && (
            <section className="glass-card p-3.5 sm:p-5">
              <TituloParte icono={Award} nota={p.logros.length}>Logros</TituloParte>
              <ul className="space-y-1.5 text-[14.5px] leading-snug" data-testid="perfil-logros">
                {p.logros.map((l) => <li key={l} className="flex items-start gap-2.5"><Star className="mt-0.5 h-4 w-4 shrink-0 fill-ac-oro text-ac-oro" aria-hidden="true" />{l}</li>)}
              </ul>
            </section>
          )}
        </div>
      )}
      <dl className="pa-datos" data-testid="perfil-indicadores">
        <DatoAlumno icono={GraduationCap} etiqueta="Programa" valor={`${r.programa.aprobadas} de ${r.programa.de}`} nota="materias de los cinco niveles" pct={r.programa.pct} />
        <DatoAlumno icono={TrendingUp} etiqueta="Va por" valor={r.nivelActual ? `Nivel ${r.nivelActual.n}` : "—"} nota={r.nivelActual?.nombre ?? "todavía sin nivel"} />
        <DatoAlumno icono={Star} etiqueta="Promedio" valor={String(r.promedio ?? "—")} nota={r.aprobadas ? `de ${r.aprobadas} ${r.aprobadas === 1 ? "materia aprobada" : "materias aprobadas"}` : "aún sin materias aprobadas"} />
        <DatoAlumno icono={Timer} etiqueta="En 30 días" valor={minutos(e.minutos30)} nota={`${e.diasActivos30} ${e.diasActivos30 === 1 ? "día" : "días"} · ${e.sesiones30} ${e.sesiones30 === 1 ? "sesión" : "sesiones"}`} />
        <DatoAlumno icono={Flame} etiqueta="Racha" valor={r.racha ? `${r.racha} ${r.racha === 1 ? "día" : "días"}` : "—"} nota={r.racha ? "seguidos estudiando" : r.diasSinEstudiar ? `${r.diasSinEstudiar} ${r.diasSinEstudiar === 1 ? "día" : "días"} sin estudiar` : "estudió hoy"} />
        <DatoAlumno icono={CalendarDays} etiqueta="Inscrito" valor={`${r.diasInscrito} ${r.diasInscrito === 1 ? "día" : "días"}`} nota={`${minutos(e.minutosTotal)} de estudio en total`} />
      </dl>

      {v && (v.dificultades.length > 0 ? (
        <div className="grid items-start gap-3 sm:gap-4 lg:grid-cols-2">
          <LeccionPorLeccion materias={v.materias} />
          <LoQueLeCuesta dificultades={v.dificultades} />
        </div>
      ) : (
        <LeccionPorLeccion materias={v.materias} />
      ))}

      <div className="grid items-start gap-3 sm:gap-4 lg:grid-cols-2">
        <section className="glass-card p-3.5 sm:p-5" data-testid="perfil-niveles">
          <TituloParte icono={Route}>Su avance por nivel</TituloParte>
          <ol className="pa-renglones -my-2">
            {p.niveles.map((n) => (
              <li key={n.n} className="pa" data-nivel={n.n} data-actual={n.actual ? "" : undefined} data-completo={n.completado ? "" : undefined}>
                <i aria-hidden="true">{n.completado ? <Check className="h-5 w-5" strokeWidth={3} /> : n.n}</i>
                <span className="min-w-0">
                  <b><span className="sr-only">Nivel {n.n}: </span>{n.nombre}</b>
                  <small>
                    {n.completado
                      ? `Completo el ${fecha(n.completado)}${n.promedio != null ? ` · promedio ${n.promedio}` : ""}`
                      : n.de > 0 && n.aprobadas === n.de
                        ? n.integral?.aprobado
                          ? `Integral aprobado con ${n.integral.mejor} · todavía no cierra el nivel`
                          : n.integral
                            ? `Materias completas · integral: mejor ${n.integral.mejor} de ${n.integral.intentos} ${n.integral.intentos === 1 ? "intento" : "intentos"} (se aprueba con 75)`
                            : "Materias completas · le falta el examen integral"
                        : n.aprobadas || n.enCurso
                          ? `En curso${n.enCurso ? ` · ${n.enCurso} ${n.enCurso === 1 ? "materia" : "materias"} cursando` : ""}`
                          : "Sin empezar"}
                  </small>
                </span>
                <em className="not-italic">{n.aprobadas} de {n.de}</em>
                <span className="pa-barra" role="img" aria-label={`Nivel ${n.n}: ${n.aprobadas} de ${n.de} materias aprobadas`}>{n.aprobadas > 0 && <span style={{ width: `${(100 * n.aprobadas) / Math.max(1, n.de)}%` }} />}</span>
              </li>
            ))}
          </ol>
          {p.especialidades.length > 0 && (
            <>
              <h4 className="mb-1 mt-5 font-semibold text-sm">Especialidades</h4>
              <ul className="pa-renglones">
                {p.especialidades.map((x) => (
                  <li key={x.id} className="pa" data-completo={x.completada ? "" : undefined}>
                    <i aria-hidden="true">{x.completada ? <Check className="h-5 w-5" strokeWidth={3} /> : <Award className="h-[18px] w-[18px]" />}</i>
                    <span className="min-w-0">
                      <b>{x.nombre}</b>
                      <small>
                        {x.completada
                          ? `Completa el ${fecha(x.completada)}`
                          : x.aprobadas === x.de
                            ? x.trabajo?.aprobado
                              ? `Trabajo final aprobado con ${x.trabajo.mejor}`
                              : x.trabajo
                                ? `Trabajo final: mejor ${x.trabajo.mejor} (se aprueba con 70)`
                                : "Materias completas · le falta el trabajo final"
                            : x.enCurso
                              ? `${x.enCurso} en curso`
                              : "Ninguna en curso ahora"}
                      </small>
                    </span>
                    <em className="not-italic">{x.aprobadas} de {x.de}</em>
                    <span className="pa-barra" role="img" aria-label={`${x.nombre}: ${x.aprobadas} de ${x.de} materias aprobadas`}>{x.aprobadas > 0 && <span style={{ width: `${(100 * x.aprobadas) / Math.max(1, x.de)}%` }} />}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
        <CalendarioEstudio dias={e.dias} />
      </div>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <BarrasSemanas titulo="Cuánto estudia cada semana" icono={Timer} semanas={e.semanas} valor={(s) => s.minutos} unidad={minutos} meta={e.metaSemanal} testId="perfil-minutos" compacto />
        <BarrasSemanas titulo="Lecciones por semana" icono={BookOpenCheck} semanas={e.semanas} valor={(s) => s.lecciones} unidad={(n) => `${n} ${n === 1 ? "lección" : "lecciones"}`} testId="perfil-lecciones" compacto />
      </div>
      <p className="px-1 text-xs text-muted-foreground">
        En total estudió {minutos(e.minutosTotal)} y vio {minutos(e.videoMinutos)} de video. Se inscribió hace {r.diasInscrito} {r.diasInscrito === 1 ? "día" : "días"}. Su meta es de {e.metaSemanal} minutos por semana.
      </p>
      {p.mensajes && <MensajesPerfil mensajes={p.mensajes} />}
    </div>
  );
}

const TIPO_EXAMEN: Record<string, string> = { final: "Final", mini: "Mini prueba", breve: "Escrito breve", suficiencia: "Suficiencia", integral: "Integral", trabajo: "Trabajo final", otro: "Examen" };

export function NotasPerfil({ p }: { p: PerfilAlumno }) {
  return (
    <div className="space-y-6" data-testid="perfil-notas">
      <section className="glass-card p-0 overflow-x-auto">
        <h3 className="font-semibold px-5 pt-4">Las partes de cada nota</h3>
        <p className="text-xs text-muted-foreground px-5 mt-1">Cada materia se califica con su examen final, los repasos de las lecciones, el versículo de memoria y, desde el Nivel 2, las mini pruebas y los escritos. Entre paréntesis, cuánto pesa cada parte.</p>
        {p.materias.length === 0 ? (
          <p className="text-sm text-muted-foreground px-5 py-6">Todavía no se inscribió en ninguna materia.</p>
        ) : (
          <table className="w-full text-sm mt-2">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <th className="py-2.5 px-5 font-medium">Materia</th>
                <th className="py-2.5 px-3 font-medium">Partes de la nota</th>
                <th className="py-2.5 px-3 font-medium text-right">Nota</th>
                <th className="py-2.5 px-5 font-medium">Por dónde va</th>
              </tr>
            </thead>
            <tbody>
              {p.materias.map((m) => (
                <tr key={m.id} className="border-b border-border/60 last:border-0 align-top" data-testid={`perfil-materia-${m.id}`}>
                  <td className="py-2.5 px-5">
                    <span className="font-medium">{m.titulo}</span>
                    <span className="block text-xs text-muted-foreground">{m.grupo}</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <ul className="flex flex-wrap gap-1.5">
                      {m.componentes.map((c) => (
                        <li key={c.id} className="rounded-full bg-muted px-2.5 py-0.5 text-xs whitespace-nowrap">
                          {c.texto} ({c.peso} %): <strong className="tabular-nums">{c.valor ?? "—"}</strong>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-semibold">{m.estado === "aprobada" && m.nota != null ? m.nota : "—"}</td>
                  <td className="py-2.5 px-5 text-sm">
                    {m.estado === "aprobada" ? (
                      <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Aprobada</span>
                    ) : (
                      <>
                        <span className="block">{m.lecciones} de {m.de} lecciones</span>
                        {m.siguiente ? <span className="block text-xs text-muted-foreground">Sigue: {m.siguiente}</span> : <span className="block text-xs text-muted-foreground">{m.intentosFinal ? `Final: ${m.intentosFinal} ${m.intentosFinal === 1 ? "intento" : "intentos"}, mejor ${m.mejorFinal ?? "—"}` : "Le falta el examen final"}</span>}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="glass-card p-0 overflow-x-auto" data-testid="perfil-examenes">
        <h3 className="font-semibold px-5 pt-4">Sus exámenes</h3>
        {p.examenes.length === 0 ? (
          <p className="text-sm text-muted-foreground px-5 py-6">Todavía no dio ningún examen.</p>
        ) : (
          <table className="w-full text-sm mt-2">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <th className="py-2.5 px-5 font-medium">Examen</th>
                <th className="py-2.5 px-3 font-medium">Intento</th>
                <th className="py-2.5 px-3 font-medium text-right">Aciertos</th>
                <th className="py-2.5 px-3 font-medium text-right">Nota</th>
                <th className="py-2.5 px-5 font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {p.examenes.map((x) => (
                <tr key={`${x.clave}-${x.intento}`} className="border-b border-border/60 last:border-0">
                  <td className="py-2.5 px-5">
                    <span className="block">{x.titulo}</span>
                    <span className="block text-xs text-muted-foreground">{TIPO_EXAMEN[x.tipo]}</span>
                  </td>
                  <td className="py-2.5 px-3 tabular-nums">{x.intento}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">{x.de ? `${x.aciertos} de ${x.de}` : "—"}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                      {x.aprobado ? <CheckCircle2 className="w-3.5 h-3.5 text-ac-bien-b" aria-hidden="true" /> : <CircleAlert className="w-3.5 h-3.5 text-ac-mal-t" aria-hidden="true" />}
                      {x.nota}
                      <span className="sr-only">{x.aprobado ? "aprobado" : "reprobado"}</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-5 whitespace-nowrap" title={new Date(x.fecha).toLocaleString("es")}>{fecha(x.fecha)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export function AprendizajePerfil({ p }: { p: PerfilAlumno }) {
  const a = p.aprendizaje;
  const cuestan = a.porLeccion.slice(0, 5);
  const domina = [...a.porLeccion].reverse().filter((l) => l.pct >= 80).slice(0, 5);
  return (
    <div className="space-y-3 sm:space-y-4" data-testid="perfil-aprendizaje">
      <p className="px-1 text-sm text-muted-foreground">
        {a.respuestas
          ? `Sale de ${numero(a.respuestas)} respuestas suyas: las de sus exámenes y las del repaso de cada lección (la primera vez que respondió).`
          : "Todavía no hay respuestas suyas para analizar: aparecen al hacer los repasos de las lecciones y los exámenes."}
      </p>
      {a.respuestas > 0 && (
        <div className="grid items-start gap-3 sm:gap-4 lg:grid-cols-2">
          <section className="glass-card p-3.5 sm:p-5" data-testid="perfil-bloom">
            <TituloParte icono={Brain}>Por tipo de pregunta</TituloParte>
            <p className="text-xs text-muted-foreground -mt-1 mb-3">De recordar lo leído a aplicarlo y analizarlo: muestra si aprende de memoria o si ya usa lo que aprende.</p>
            <ul className="space-y-3">{a.porBloom.map((b) => <MedidorAcierto key={b.clave} nombre={b.nombre} pct={b.pct} bien={b.bien} total={b.total} />)}</ul>
          </section>
          <section className="glass-card p-3.5 sm:p-5" data-testid="perfil-cuestan">
            <TituloParte icono={Puzzle}>Las lecciones que más le cuestan</TituloParte>
            <p className="text-xs text-muted-foreground -mt-1 mb-3">Las de menos aciertos (con al menos 3 respuestas). Son las que conviene repasar con él.</p>
            {cuestan.length ? <ul className="space-y-3">{cuestan.map((l) => <MedidorAcierto key={l.clave} nombre={l.nombre} detalle={l.detalle} pct={l.pct} bien={l.bien} total={l.total} />)}</ul> : <p className="text-sm text-muted-foreground">Todavía no hay suficientes respuestas por lección.</p>}
          </section>
        </div>
      )}
      {domina.length > 0 && (
        <section className="glass-card p-3.5 sm:p-5" data-testid="perfil-domina">
          <TituloParte icono={Lightbulb}>Lo que mejor domina</TituloParte>
          <ul className="space-y-3">{domina.map((l) => <MedidorAcierto key={l.clave} nombre={l.nombre} detalle={l.detalle} pct={l.pct} bien={l.bien} total={l.total} />)}</ul>
        </section>
      )}
      {a.dificiles && a.dificiles.length > 0 && (
        <section className="glass-card p-3.5 sm:p-5" data-testid="perfil-dificiles">
          <TituloParte icono={ShieldQuestion}>Las preguntas que más falla</TituloParte>
          <p className="text-xs text-muted-foreground -mt-1 mb-3">Solo las ve la Administración. Sirven para saber qué idea no le quedó clara.</p>
          <ol className="space-y-3 text-sm">
            {a.dificiles.map((d) => (
              <li key={d.id} className="border-b border-border/60 pb-3 last:border-0">
                <p>{d.texto}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{d.donde} · falló {d.fallos} {d.fallos === 1 ? "vez" : "veces"}{d.aciertos ? `, acertó ${d.aciertos}` : ""}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      <dl className="pa-datos">
        <DatoAlumno icono={ScrollText} etiqueta="Versículos" valor={`${p.versiculos.aprendidos} de ${p.versiculos.de}`} nota="aprendidos de memoria" pct={(100 * p.versiculos.aprendidos) / Math.max(1, p.versiculos.de)} />
        <DatoAlumno icono={Video} etiqueta="Video" valor={minutos(p.estudio.videoMinutos)} nota="vistos en las lecciones" />
        <DatoAlumno icono={NotebookPen} etiqueta="Cuaderno" valor={numero(p.cuaderno.notas)} nota={`${p.cuaderno.notas === 1 ? "nota" : "notas"} · ${p.cuaderno.resaltados} ${p.cuaderno.resaltados === 1 ? "resaltado" : "resaltados"}`} />
      </dl>
      {p.reflexiones && (
        <section className="glass-card p-3.5 sm:p-5" data-testid="perfil-reflexiones">
          <TituloParte icono={NotebookPen}>Lo que escribe al terminar las lecciones</TituloParte>
          <p className="text-xs text-muted-foreground -mt-1 mb-3">Sus reflexiones más recientes. Solo las ve la Administración: tratarlas con cuidado pastoral.</p>
          {p.reflexiones.length === 0 ? (
            <p className="text-sm text-muted-foreground">Todavía no escribió reflexiones.</p>
          ) : (
            <ul className="space-y-3">
              {p.reflexiones.map((r, i) => (
                <li key={i} className="rounded-xl bg-muted/50 p-3 text-sm">
                  <p className="whitespace-pre-line">{r.texto}</p>
                  <p className="text-xs text-muted-foreground mt-1.5">{r.leccion} · {r.materia} · {fecha(r.fecha)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

export function ActividadesPerfil({ p }: { p: PerfilAlumno }) {
  if (!p.actividades.length) return <p className="glass-card p-4 text-sm text-muted-foreground">Su nivel todavía no pide actividades fuera de las materias (empiezan en el Nivel 2).</p>;
  return (
    <div className="space-y-3 sm:space-y-4" data-testid="perfil-actividades">
      {p.actividades.map((a) => (
        <section key={a.nivel} className="pa glass-card p-3.5 sm:p-5" data-nivel={a.nivel}>
          <TituloParte icono={ListChecks} nota={`${a.requisitos.filter((q) => q.hecho).length} de ${a.requisitos.length}`}>{`Nivel ${a.nivel} · ${a.nombre}`}</TituloParte>
          <ul className="space-y-2.5 text-sm">
            {a.requisitos.map((q) => (
              <li key={q.texto} className="flex items-start gap-2.5">
                {q.hecho ? <CheckCircle2 className="w-4 h-4 mt-0.5 text-ac-bien-b shrink-0" aria-hidden="true" /> : <Circle className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" aria-hidden="true" />}
                <span>
                  <span className="font-medium">{q.texto}</span>
                  <span className="sr-only">{q.hecho ? " (hecho)" : " (pendiente)"}</span>
                  <span className="block text-xs text-muted-foreground">{q.detalle}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

const ICONO_SEGUIMIENTO: Record<TipoSeguimiento, typeof Info> = { nota: ClipboardList, llamada: MessageSquareText, mensaje: MessageSquareText, visita: BookOpenCheck, reunion: Repeat, oracion: Flame };

/** La bitácora de seguimiento: lo que la Administración hizo con el alumno (llamadas, visitas, oración…). */
export function BitacoraPerfil({ p, alumnoId, nombre }: { p: PerfilAlumno; alumnoId: number; nombre: string }) {
  const qc = useQueryClient();
  const [tipo, setTipo] = useState<TipoSeguimiento>("nota");
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [borrando, setBorrando] = useState<number | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const refrescar = () => qc.invalidateQueries({ queryKey: ["academia", "direccion", "perfil", String(alumnoId)] });
  const anotar = async () => {
    setOcupado(true);
    setAviso(null);
    try {
      await anotarSeguimiento(alumnoId, { tipo, texto });
      setTexto("");
      setAviso({ ok: true, texto: "Quedó anotado en la bitácora." });
      await refrescar();
    } catch (e: any) {
      setAviso({ ok: false, texto: e.message });
    } finally {
      setOcupado(false);
    }
  };
  const borrar = async (id: number) => {
    setOcupado(true);
    setAviso(null);
    try {
      await borrarSeguimiento(id);
      setBorrando(null);
      await refrescar();
    } catch (e: any) {
      setAviso({ ok: false, texto: e.message });
    } finally {
      setOcupado(false);
    }
  };
  const notas = p.seguimiento ?? [];
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="perfil-bitacora" id="perfil-bitacora">
      <TituloParte icono={ClipboardList}>Bitácora de seguimiento</TituloParte>
      <p className="text-sm text-muted-foreground">
        Anota cada contacto con {nombre}: una llamada, un mensaje, una visita, una reunión o la oración por él. Solo la ve la Administración; {nombre} no la ve.
      </p>
      <div className="mt-3 space-y-2">
        <div className="pa-filtros" role="group" aria-label="Qué fue">
          {TIPOS_SEGUIMIENTO.map((t) => {
            const Icono = ICONO_SEGUIMIENTO[t.id] ?? ClipboardList;
            return (
              <button key={t.id} type="button" className="pa-filtro" onClick={() => setTipo(t.id)} aria-pressed={tipo === t.id}>
                <Icono aria-hidden="true" /> {t.texto}
              </button>
            );
          })}
        </div>
        <label className="block text-sm">
          <span className="sr-only">Qué pasó</span>
          <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} maxLength={LIMITES_SEGUIMIENTO.max} placeholder="Qué pasó, qué se habló o qué se acordó" className="rounded-xl text-[16px]" data-testid="bitacora-texto" />
        </label>
        <div className="space-y-2">
          <div className="pa-botones"><button type="button" className="pa-boton" data-principal="" onClick={anotar} disabled={ocupado || texto.trim().length < LIMITES_SEGUIMIENTO.min} data-testid="bitacora-anotar">{ocupado ? "Guardando…" : "Anotar"}</button></div>
          {aviso && <p className={`text-sm ${aviso.ok ? "text-ac-bien-t" : "text-ac-mal-t"}`} role="status">{aviso.texto}</p>}
        </div>
      </div>
      {notas.length === 0 ? (
        <p className="text-sm text-muted-foreground mt-4">Todavía no hay anotaciones.</p>
      ) : (
        <ol className="mt-4 pa-entre" data-testid="bitacora-lista">
          {notas.map((n) => {
            const Icono = ICONO_SEGUIMIENTO[n.tipo] ?? ClipboardList;
            return (
              <li key={n.id} className="flex items-start gap-3 py-3 last:pb-0">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-ac-pri-suave text-ac-pri-texto" aria-hidden="true"><Icono className="w-4 h-4" /></span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">
                    <strong className="text-foreground">{TIPOS_SEGUIMIENTO.find((t) => t.id === n.tipo)?.texto ?? "Nota"}</strong> · {n.autor} · <time dateTime={n.fecha} title={new Date(n.fecha).toLocaleString("es")}>{fecha(n.fecha)} ({hace(n.fecha)})</time>
                  </p>
                  <p className="text-sm whitespace-pre-line mt-0.5">{n.texto}</p>
                  {borrando === n.id && (
                    <div className="pa-confirma mt-2" data-tono="atender">
                      <p className="text-sm">¿Borrar esta anotación? Queda constancia en el historial.</p>
                      <div className="pa-botones mt-2">
                        <button type="button" className="pa-boton" data-quieto="" onClick={() => setBorrando(null)} disabled={ocupado}>Cancelar</button>
                        <button type="button" className="pa-boton" data-principal="" data-tono="atender" onClick={() => borrar(n.id)} disabled={ocupado}>Sí, borrarla</button>
                      </div>
                    </div>
                  )}
                </div>
                {borrando !== n.id && (
                  <button type="button" className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ac-tenue transition-colors hover:text-ac-mal-t" onClick={() => setBorrando(n.id)} aria-label="Borrar la anotación" title="Borrar la anotación">
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

