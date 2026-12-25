// Una materia en el panel de seguimiento: quiénes están inscritos y por dónde va cada uno (lecciones, versículo,
// examen y nota), con sus cifras (server/academia-direccion.ts).
// (24-dic-2026, pedido de Luis: que los alumnos se vean «súper bien en el teléfono») Arriba, la materia con el color de su
// nivel y cuántos van de cada manera (tocar uno muestra solo a esos); en el teléfono, un renglón por alumno con el aro de
// lo que lleva y su nota. En la computadora, la tabla con todas las columnas.
import { useState } from "react";
import { Link, useParams } from "wouter";
import { BookOpen, CheckCircle2, ChevronRight, Clock, Download, GraduationCap, Route, Search, Star, TimerOff, TrendingUp, TriangleAlert, Users, type LucideIcon } from "lucide-react";
import { Layout } from "@/components/layout";
import { Volver } from "@/components/volver";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginUrl } from "@/lib/login-redirect";
import { enlaceReporte, useDireccionMateria } from "@/components/academia/api";
import { Cargando } from "@/components/academia/ui";
import { ChipEstatus, Medidor, fecha, hace, numero } from "@/components/academia/seguimiento";
import { DatoAlumno, FotoAlumno, FotoConAvance, TituloParte } from "@/components/academia/direccion/graficos-alumno";
import { useArea } from "@/components/academia/area";
import type { MateriaSeguimiento } from "@shared/academia-direccion";
import type { ClaveSituacion } from "@shared/academia-tabla";
import { contiene } from "@shared/buscar-texto";

type Alumno = MateriaSeguimiento["alumnos"][number];
type Ver = "curso" | "aprobada" | "sin-empezar" | "detenido";

const DIA = 86_400_000;
/** Sin terminar y sin estudiar hace una semana o más. */
const detenido = (a: Alumno) => a.avance.estado !== "aprobada" && a.avance.lecciones > 0 && Date.now() - Date.parse(a.ultima) >= 7 * DIA;
const sinEmpezar = (a: Alumno) => a.avance.estado !== "aprobada" && a.avance.lecciones === 0;

const VER: { id: Ver; texto: string; icono: LucideIcon; s: ClaveSituacion | "curso"; cumple: (a: Alumno) => boolean }[] = [
  { id: "curso", texto: "En curso", icono: TrendingUp, s: "curso", cumple: (a) => a.avance.estado !== "aprobada" },
  { id: "aprobada", texto: "La aprobaron", icono: CheckCircle2, s: "al-dia", cumple: (a) => a.avance.estado === "aprobada" },
  { id: "sin-empezar", texto: "Sin empezar", icono: BookOpen, s: "sin-empezar", cumple: sinEmpezar },
  { id: "detenido", texto: "Se detuvieron", icono: TimerOff, s: "mirar", cumple: detenido },
];

/** Lo que le falta para aprobarla, cuando ya terminó las lecciones. */
function leFalta(a: Alumno): string {
  if (a.avance.estado === "aprobada" || a.avance.lecciones < a.avance.de) return "";
  const falta = [a.avance.versiculo ? "" : "el versículo", a.avance.intentos ? `aprobar el examen (mejor: ${a.avance.mejor ?? "—"})` : "el examen final"].filter(Boolean);
  return `Le falta ${falta.join(" y ")}`;
}

/** Un alumno en la materia: su foto con el aro de las lecciones, por dónde va y, a la derecha, su nota o lo que lleva. */
function FilaEnMateria({ a, enlace }: { a: Alumno; enlace: string }) {
  const { avance: v } = a;
  const aprobada = v.estado === "aprobada";
  const pct = Math.round((100 * v.lecciones) / Math.max(1, v.de));
  const situacion: ClaveSituacion | undefined = aprobada ? "al-dia" : sinEmpezar(a) ? "sin-empezar" : detenido(a) ? "mirar" : undefined;
  const falta = leFalta(a);
  return (
    <li className="pa-fila">
      <Link href={enlace} className="pa-toque" aria-label={`Ver el informe de ${a.nombre} en esta materia`} />
      <div className="pa-renglon pl-2.5!">
        <FotoConAvance nombre={a.nombre} foto={null} pct={pct} situacion={situacion} />
        <span className="pa-quien">
          <span className="pa-nombre">{a.nombre}</span>
          <span className="pa-pie">
            {aprobada ? <span data-tono="bien">Aprobada</span> : <span>{v.lecciones} de {v.de} lecciones</span>}
            <span className="pa-ultima" title={`Última vez que estudió: ${hace(a.ultima)}`}><Clock aria-hidden="true" /><span className="sr-only">Última vez: </span>{hace(a.ultima)}</span>
          </span>
          {falta && <span className="pa-falta">{falta}</span>}
        </span>
        <span className="pa-lleva" data-tono={aprobada ? "bien" : undefined}>
          <b>{aprobada && v.nota != null ? v.nota : `${pct} %`}</b>
          <small>{aprobada && v.nota != null ? "nota" : "avance"}</small>
        </span>
        <ChevronRight className="w-[18px] h-[18px] shrink-0 text-ac-tenue" aria-hidden="true" />
      </div>
    </li>
  );
}

export default function AcademiaDireccionMateria() {
  const { materiaId } = useParams<{ materiaId: string }>();
  const area = useArea();
  const q = useDireccionMateria(materiaId);
  const [ver, setVer] = useState<Ver | "">("");
  const [texto, setTexto] = useState("");
  useTituloAcademia(q.data ? `Seguimiento · ${q.data.materia.titulo}` : "Seguimiento de la materia");
  if (q.isLoading) return <Cargando />;
  if (!q.data) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <p className="text-lg mb-6">{q.error?.message ?? "No se pudo cargar la materia."}</p>
          {q.error?.status === 401 ? (
            <a href={loginUrl()}><Button className="fire-btn-primary h-12 px-7">Entrar</Button></a>
          ) : (
            <Link href={`${area.base}?tab=materias`}><Button variant="outline" className="h-12 px-7">Volver al panel</Button></Link>
          )}
        </div>
      </Layout>
    );
  }
  const { materia: m, alumnos, puede } = q.data;
  const embudo = q.data.embudo ?? [];
  // la lección donde más alumnos se quedan (la mayor caída respecto a la anterior, si son al menos 2)
  let masCae = -1;
  for (let i = 1; i < embudo.length; i++) {
    const cae = embudo[i - 1].completaron - embudo[i].completaron;
    if (cae >= 2 && (masCae < 0 || cae > embudo[masCae - 1].completaron - embudo[masCae].completaron)) masCae = i;
  }
  const filtro = VER.find((x) => x.id === ver);
  const visibles = alumnos.filter((a) => (!filtro || filtro.cumple(a)) && contiene(texto, a.nombre, a.matricula, a.iglesia));
  const enlaceDe = (a: Alumno) => `${area.base}/alumno/${a.userId}?tab=informe&materia=${encodeURIComponent(m.id)}`;
  const vacio = alumnos.length ? "Ningún alumno con ese filtro." : "Todavía no hay alumnos inscritos en esta materia.";
  return (
    <Layout>
      <div className="pa pa-zona max-w-6xl mx-auto px-4 pt-4 sm:pt-6 pb-28 space-y-3.5 sm:space-y-5" data-nivel={m.nivel ?? undefined}>
        <Volver a={`${area.base}?tab=materias`} texto="Las materias" />
        <header className="pa-cabeza pa-perfil">
          <p className="pa-cabeza-dato mt-0!">{m.grupo ?? (m.nivel ? `Nivel ${m.nivel}` : "Especialidad")} · Seguimiento de la materia</p>
          <h1 className="pa-cabeza-nombre mt-0.5" data-testid="materia-seguimiento-titulo">{m.titulo}</h1>
          <div className="pa-cabeza-botones">
            <Link href={`/academia/materia/${m.id}`} data-principal=""><BookOpen className="w-[18px] h-[18px]" aria-hidden="true" /> Ver la materia</Link>
            {puede.exportar && <a href={`${enlaceReporte("avance.csv")}?materia=${encodeURIComponent(m.id)}`} download aria-label="Descargar el avance en esta materia" title="El avance en esta materia, en una hoja de cálculo"><Download className="w-[18px] h-[18px]" aria-hidden="true" /> Descargar</a>}
          </div>
        </header>

        <dl className="pa-datos" data-testid="materia-cifras">
          <DatoAlumno icono={Users} etiqueta="Inscritos" valor={numero(m.inscritos)} nota={`${m.enCurso} en curso`} />
          <DatoAlumno icono={GraduationCap} etiqueta="Promedio" valor={m.promedio != null ? String(m.promedio) : "—"} nota={`de ${m.aprobadas} ${m.aprobadas === 1 ? "aprobada" : "aprobadas"}`} />
          <DatoAlumno icono={TrendingUp} etiqueta="Avance" valor={`${m.avance} %`} nota="de las lecciones" pct={m.avance} />
        </dl>

        {embudo.length > 0 && m.inscritos > 0 && (
          <section className="glass-card p-3.5 sm:p-5" data-testid="materia-embudo">
            <TituloParte icono={Route}>Hasta dónde llegan</TituloParte>
            <p className="-mt-1 mb-3 text-[12.5px] leading-[17px] text-muted-foreground">
              Cuántos de los {m.inscritos} inscritos completaron cada lección. Donde baja de golpe, conviene mirar esa lección: puede ser larga o difícil.
            </p>
            <ol className="grid gap-3 sm:grid-cols-2 sm:gap-x-8">
              {embudo.map((l, i) => (
                <li key={l.n} className="pa-acierto">
                  <span><small>Lección {l.n}</small>{l.titulo}</span>
                  <em>{l.completaron}</em>
                  <span className="pa-barra" role="img" aria-label={`${l.completaron} de ${m.inscritos} completaron la lección ${l.n}`}>{l.completaron > 0 && <span style={{ width: `${(100 * l.completaron) / m.inscritos}%` }} />}</span>
                  {i === masCae && <span className="pa-alli" data-tono="mirar"><TriangleAlert aria-hidden="true" />Aquí se detienen más: {embudo[i - 1].completaron - l.completaron} no la completaron</span>}
                </li>
              ))}
            </ol>
          </section>
        )}

        {alumnos.length > 0 && (
          <div className="pa-tablero" role="group" aria-label="Ver a los alumnos según cómo van en la materia" data-testid="materia-atajos">
            {VER.map((x) => {
              const n = alumnos.filter(x.cumple).length;
              if (!n && ver !== x.id) return null;
              return (
                <button key={x.id} type="button" className="pa-teja" data-s={x.s} aria-pressed={ver === x.id} onClick={() => setVer(ver === x.id ? "" : x.id)} data-testid={`materia-ver-${x.id}`}>
                  <i aria-hidden="true"><x.icono className="h-[18px] w-[18px]" /></i>
                  <b>{numero(n)}</b>
                  <span>{x.texto}</span>
                </button>
              );
            })}
          </div>
        )}
        {alumnos.length > 12 && (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar a un alumno" aria-label="Buscar a un alumno" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="materia-buscar-alumno" />
          </div>
        )}
        {(ver || texto) && (
          <p className="flex items-center justify-between gap-3 text-sm font-bold" data-testid="materia-cuantos">
            {`${visibles.length} de ${alumnos.length} ${alumnos.length === 1 ? "alumno" : "alumnos"}`}
            <button type="button" className="h-9 text-sm font-medium underline" onClick={() => { setVer(""); setTexto(""); }}>Ver a todos</button>
          </p>
        )}

        {/* en el teléfono: un renglón por alumno (la tabla, en la computadora) */}
        <ul className="pa-lista md:hidden" data-testid="tarjetas-materia-alumnos">
          {visibles.map((a) => <FilaEnMateria key={a.userId} a={a} enlace={enlaceDe(a)} />)}
          {!visibles.length && <li className="glass-card p-6 text-center text-sm text-muted-foreground">{vacio}</li>}
        </ul>
        <div className="glass-card p-0 overflow-x-auto hidden md:block">
          <table className="w-full text-sm" data-testid="tabla-materia-alumnos">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <th className="py-2.5 px-4 font-medium">Alumno</th>
                <th className="py-2.5 px-3 font-medium">Inscrito</th>
                <th className="py-2.5 px-3 font-medium w-[18%]">Lecciones</th>
                <th className="py-2.5 px-3 font-medium">Versículo</th>
                <th className="py-2.5 px-3 font-medium">Examen</th>
                <th className="py-2.5 px-3 font-medium text-right">Nota</th>
                <th className="py-2.5 px-3 font-medium">Estado</th>
                <th className="py-2.5 px-4 font-medium">Última actividad</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((a) => (
                <tr key={a.userId} className="border-b border-border/60 last:border-0">
                  <td className="py-2.5 px-4">
                    <span className="flex items-center gap-3">
                      <FotoAlumno nombre={a.nombre} foto={null} className="h-9 w-9 text-[13px]" />
                      <span className="min-w-0">
                        <Link href={enlaceDe(a)} className="font-semibold hover:underline">{a.nombre}</Link>
                        <span className="block text-xs text-muted-foreground">{[a.matricula, a.iglesia].filter(Boolean).join(" · ")}</span>
                        <span className="block mt-1"><ChipEstatus e={a.estatus} /></span>
                      </span>
                    </span>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{fecha(a.avance.inscrita)}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <Medidor valor={a.avance.lecciones} de={a.avance.de} etiqueta={`${a.avance.lecciones} de ${a.avance.de} lecciones`} />
                      <span className="tabular-nums whitespace-nowrap">{a.avance.lecciones}/{a.avance.de}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">{a.avance.versiculo ? <span className="inline-flex items-center gap-1"><Star className="w-3.5 h-3.5 text-ac-pri-texto" aria-hidden="true" /> Sí</span> : <span className="text-muted-foreground">No</span>}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{a.avance.intentos ? `${a.avance.intentos} · mejor ${a.avance.mejor ?? "—"}` : <span className="text-muted-foreground">Sin dar</span>}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-semibold">{a.avance.estado === "aprobada" && a.avance.nota != null ? a.avance.nota : "—"}</td>
                  <td className="py-2.5 px-3">{a.avance.estado === "aprobada" ? <span className="inline-flex items-center gap-1 text-ac-bien-t font-medium"><CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Aprobada</span> : "En curso"}</td>
                  <td className="py-2.5 px-4 whitespace-nowrap">{hace(a.ultima)}</td>
                </tr>
              ))}
              {!visibles.length && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-muted-foreground">{vacio}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
