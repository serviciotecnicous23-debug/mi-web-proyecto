// La sección «Materias» del panel de la academia: en un solo lugar, el seguimiento de cada materia (inscritos, en curso,
// aprobadas, promedio y avance) y su revisión doctrinal (aprobada o por aprobar, con «Aprobar» en cada una y «Aprobar
// varias»). También la tarjeta de la declaración de fe.
// (24-dic-2026, pedido de Luis: que se vea «súper bien en el teléfono») Un renglón por materia con el aro de lo que llevan
// sus alumnos; al tocarlo se abren sus cifras y lo que se puede hacer con ella. En la computadora van de a dos, ya abiertas.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { AlertTriangle, BookOpen, Check, ChevronRight, Clock, GraduationCap, MessageSquareWarning, ScrollText, Search, ShieldCheck, TrendingUp, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { DireccionResumen, MateriaReporte } from "@shared/academia-direccion";
import type { ContenidoLista, ContenidoResumen } from "@shared/academia-calidad";
import { useContenido } from "@/components/academia/api";
import { useArea } from "@/components/academia/area";
import { AroCifra, DatoAlumno } from "@/components/academia/direccion/graficos-alumno";
import { fecha, numero } from "@/components/academia/seguimiento";
import { AprobarDeclaracion, AprobarMateria, AprobarVarias, QuitarDeclaracion, type MateriaParaAprobar } from "@/components/academia/panel-aprobar";
import { useIsMobile } from "@/hooks/use-mobile";
import { contiene } from "@shared/buscar-texto";

export type VerMaterias = "aprobar" | "observaciones" | "mirar" | "alumnos" | "niveles" | "especialidades" | "todas";

/** La declaración de fe: su estado y el botón para aprobarla (en una ventana) o quitar la aprobación. */
export function TarjetaDeclaracionSimple({ declaracion }: { declaracion: ContenidoLista["declaracion"] }) {
  const [aprobar, setAprobar] = useState(false);
  const [quitar, setQuitar] = useState(false);
  const a = declaracion.aprobacion;
  const vigente = !!a?.vigente;
  return (
    <section id="contenido-declaracion" className="glass-card p-3.5 sm:p-5 scroll-mt-24" data-testid="tarjeta-declaracion" data-estado={vigente ? "aprobada" : a ? "cambio" : "pendiente"}>
      <div className="pa-cabecera" data-tono={vigente ? "bien" : "mirar"}>
        <i aria-hidden="true">{vigente ? <ShieldCheck /> : <ScrollText />}</i>
        <span>
          <b>Declaración de fe · {vigente ? "aprobada" : a ? "su texto cambió" : "sin aprobar"}</b>
          <small>
            {vigente
              ? `La aprobó ${a!.por} el ${fecha(a!.fecha)}. Los alumnos la ven como la declaración oficial.`
              : a
                ? `La aprobó ${a.por} el ${fecha(a.fecha)}, pero su texto cambió después. Hay que aprobarla otra vez.`
                : "Mientras no la apruebes, los alumnos la ven como borrador."}
          </small>
        </span>
      </div>
      <div className="pa-botones mt-3">
        {!vigente && <button type="button" className="pa-boton" data-principal="" onClick={() => setAprobar(true)} data-testid="declaracion-abrir-aprobar">{a ? "Aprobarla otra vez" : "Aprobar la declaración"}</button>}
        <Link href="/academia/declaracion-de-fe" className="pa-boton">Leerla</Link>
        {a && <button type="button" className="pa-boton" data-quieto="" onClick={() => setQuitar(true)}>Quitar la aprobación</button>}
      </div>
      <AprobarDeclaracion abierto={aprobar} alCerrar={() => setAprobar(false)} cambio={!!a} />
      <QuitarDeclaracion abierto={quitar} alCerrar={() => setQuitar(false)} />
    </section>
  );
}

/** Lo que espera en una materia: si falta aprobarla, si tiene observaciones o preguntas para mirar. */
function QueEspera({ c }: { c: ContenidoResumen }) {
  const vigente = !!c.aprobacion?.vigente;
  if (vigente && !c.abiertas && !c.alertas) return null;
  return (
    <span className="pa-estados">
      {!vigente && (c.aprobacion
        ? <span className="pa-estado" data-tono="mirar"><AlertTriangle aria-hidden="true" /> Cambió: aprobar otra vez</span>
        : <span className="pa-estado" data-tono="dato"><Clock aria-hidden="true" /> Por aprobar</span>)}
      {c.abiertas > 0 && <span className="pa-estado" data-tono="mirar"><MessageSquareWarning aria-hidden="true" /> {c.abiertas} {c.abiertas === 1 ? "observación abierta" : "observaciones abiertas"}</span>}
      {c.alertas > 0 && <span className="pa-estado">{c.alertas} {c.alertas === 1 ? "pregunta para mirar" : "preguntas para mirar"}</span>}
    </span>
  );
}

/** El renglón de una materia: lo que llevan sus alumnos en el aro, su nombre y lo que espera. */
function CuerpoMateria({ m, c, eligiendo }: { m: MateriaReporte; c?: ContenidoResumen; eligiendo: boolean }) {
  return (
    <>
      {eligiendo ? (
        <i className="pa-elige" aria-hidden="true"><Check strokeWidth={3} /></i>
      ) : m.inscritos > 0 ? (
        <AroCifra pct={m.avance} nota="avance"><span className={m.avance === 100 ? "text-[11.5px]" : "text-[13px]"}>{m.avance}%</span></AroCifra>
      ) : (
        <i aria-hidden="true"><BookOpen /></i>
      )}
      <span>
        <b>{m.titulo}{c?.aprobacion?.vigente && <><ShieldCheck aria-hidden="true" /><span className="sr-only"> · contenido aprobado</span></>}</b>
        <small>
          {m.inscritos > 0
            ? <>{m.inscritos} {m.inscritos === 1 ? "inscrito" : "inscritos"} · {m.aprobadas} {m.aprobadas === 1 ? "la aprobó" : "la aprobaron"}</>
            : "Sin alumnos todavía."}
        </small>
        {c && <QueEspera c={c} />}
      </span>
    </>
  );
}

export function PanelMaterias({ d, inicial }: { d: DireccionResumen; inicial?: VerMaterias }) {
  const { base } = useArea();
  const admin = d.puede.contenido;
  const contenido = useContenido(admin);
  const porId = useMemo(() => new Map((contenido.data?.materias ?? []).map((c) => [c.id, c])), [contenido.data]);
  const pendiente = (id: string) => admin && !!porId.get(id) && !porId.get(id)!.aprobacion?.vigente;
  const porAprobar = d.materias.filter((m) => pendiente(m.id));
  const conObservaciones = admin ? d.materias.filter((m) => (porId.get(m.id)?.abiertas ?? 0) > 0) : [];
  const paraMirar = admin ? d.materias.filter((m) => (porId.get(m.id)?.alertas ?? 0) > 0) : [];
  const conAlumnos = d.materias.filter((m) => m.inscritos > 0);
  const [ver, setVer] = useState<VerMaterias>(inicial ?? (conAlumnos.length ? "alumnos" : "todas"));
  // si se abrió en «Por aprobar» (al volver de una materia o desde una tarea) y ya no queda ninguna, se ven todas
  const yaAjustado = useRef(false);
  useEffect(() => {
    if (yaAjustado.current || !contenido.data) return;
    yaAjustado.current = true;
    if (ver === "aprobar" && porAprobar.length === 0) setVer("todas");
  }, [contenido.data]);
  const [texto, setTexto] = useState("");
  const telefono = useIsMobile();
  const [abierta, setAbierta] = useState<string | null>(null);
  const [eligiendo, setEligiendo] = useState(false);
  const [elegidas, setElegidas] = useState<Set<string>>(new Set());
  const [aprobarUna, setAprobarUna] = useState<MateriaParaAprobar | null>(null);
  const [aprobarVarias, setAprobarVarias] = useState(false);
  const lista = d.materias.filter(
    (m) =>
      (ver === "todas" ||
        (ver === "aprobar"
          ? pendiente(m.id)
          : ver === "observaciones"
            ? (porId.get(m.id)?.abiertas ?? 0) > 0
            : ver === "mirar"
              ? (porId.get(m.id)?.alertas ?? 0) > 0
              : ver === "alumnos"
                ? m.inscritos > 0
                : ver === "niveles"
                  ? !m.especialidad
                  : !!m.especialidad)) &&
      contiene(texto, m.titulo, m.grupo),
  );
  const grupos = [...new Set(lista.map((m) => m.grupo))];
  const paraAprobar = (id: string): MateriaParaAprobar => {
    const m = d.materias.find((x) => x.id === id)!;
    return { id, titulo: m.titulo, grupo: m.grupo, abiertas: porId.get(id)?.abiertas ?? 0 };
  };
  const FILTROS: { id: VerMaterias; texto: string; n?: number; si?: boolean }[] = [
    { id: "aprobar", texto: "Por aprobar", n: porAprobar.length, si: admin },
    { id: "observaciones", texto: "Con observaciones", n: conObservaciones.length, si: admin && (conObservaciones.length > 0 || ver === "observaciones") },
    { id: "mirar", texto: "Preguntas para mirar", n: paraMirar.length, si: admin && (paraMirar.length > 0 || ver === "mirar") },
    { id: "alumnos", texto: "Con alumnos", n: conAlumnos.length },
    { id: "niveles", texto: "Niveles" },
    { id: "especialidades", texto: "Especialidades" },
    { id: "todas", texto: "Todas", n: d.materias.length },
  ];
  const elegibles = lista.filter((m) => pendiente(m.id));
  const cambiarElegida = (id: string) => setElegidas((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const revision = contenido.data;
  const revisadas = revision ? Math.round((100 * revision.aprobadas) / Math.max(1, revision.total)) : 0;
  return (
    <div className="space-y-3.5 pb-24" data-testid="direccion-materias">
      {revision && admin && (
        <div className="grid items-start gap-2.5 sm:grid-cols-2 sm:gap-3">
          <TarjetaDeclaracionSimple declaracion={revision.declaracion} />
          <section className="glass-card p-3.5 sm:p-5" data-testid="resumen-revision">
            <div className="pa-cabecera">
              <AroCifra pct={revisadas} aprobada={porAprobar.length === 0} nota=""><span className={revisadas === 100 ? "text-[11.5px]" : "text-[13px]"}>{revisadas}%</span></AroCifra>
              <span>
                <b>Revisión doctrinal</b>
                <small>{numero(revision.aprobadas)} de {numero(revision.total)} aprobadas</small>
              </span>
            </div>
            {porAprobar.length > 0 && ver !== "aprobar" && (
              <div className="pa-botones mt-3"><button type="button" className="pa-boton" data-principal="" onClick={() => setVer("aprobar")} data-testid="ver-por-aprobar">Ver las {numero(porAprobar.length)} por aprobar</button></div>
            )}
          </section>
        </div>
      )}

      <div className="pa-filtros" role="group" aria-label="Qué materias ver">
        {FILTROS.filter((f) => f.si !== false).map((f) => (
          <button key={f.id} type="button" className="pa-filtro" onClick={() => { setVer(f.id); setEligiendo(false); setElegidas(new Set()); }} aria-pressed={ver === f.id} data-testid={`materias-ver-${f.id}`}>
            {f.texto}{f.n != null && <em>{numero(f.n)}</em>}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar una materia" className="h-11 rounded-xl pl-9 text-[16px]" aria-label="Buscar una materia" data-testid="materias-buscar" />
        </div>
        {admin && elegibles.length > 1 && (
          <button type="button" className="pa-boton h-11! flex-none!" data-principal={eligiendo ? "" : undefined} onClick={() => { setEligiendo((v) => !v); setElegidas(new Set()); }} data-testid="aprobar-varias">
            <ShieldCheck aria-hidden="true" /> {eligiendo ? "Terminar de elegir" : "Aprobar varias"}
          </button>
        )}
      </div>
      {eligiendo && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span>Toca las materias que revisaste.</span>
          <button type="button" className="h-9 font-semibold text-ac-pri-texto underline" onClick={() => setElegidas(new Set(elegibles.map((m) => m.id)))}>Elegir las {elegibles.length} de esta lista</button>
          {elegidas.size > 0 && <button type="button" className="h-9 underline" onClick={() => setElegidas(new Set())}>Quitar la elección</button>}
        </div>
      )}

      {lista.length === 0 ? (
        <p className="glass-card p-6 text-center text-sm text-muted-foreground">
          {ver === "aprobar"
            ? "No queda ninguna materia por aprobar. ¡Todo revisado!"
            : ver === "observaciones"
              ? "No hay observaciones abiertas."
              : ver === "mirar"
                ? "El análisis no marcó preguntas para mirar."
                : ver === "alumnos"
                  ? "Todavía nadie se inscribió en una materia."
                  : "Ninguna materia coincide."}
        </p>
      ) : (
        grupos.map((g) => {
          const delGrupo = lista.filter((m) => m.grupo === g);
          const nivel = delGrupo[0].especialidad ? undefined : delGrupo[0].nivel ?? undefined;
          return (
            <section key={g} className="pa" data-nivel={nivel}>
              <h3 className="pa-grupo mb-2">{nivel && <i aria-hidden="true">{nivel}</i>}<b className="min-w-0 truncate">{g}</b><span>{numero(delGrupo.length)}</span></h3>
              <ul className="grid items-start gap-[7px] md:grid-cols-2 md:gap-3">
                {delGrupo.map((m) => {
                  const c = admin ? porId.get(m.id) : undefined;
                  const pend = pendiente(m.id);
                  const marcada = elegidas.has(m.id);
                  // quien solo consulta tiene un solo destino: en el teléfono el renglón lleva directo a los alumnos
                  const directo = telefono && !admin;
                  const seAbre = telefono && admin && !eligiendo;
                  const seVe = !eligiendo && (!telefono || (seAbre && abierta === m.id));
                  const alumnos = `${base}/materia/${m.id}`;
                  return (
                    <li key={m.id} className="pa-fila" data-elegida={eligiendo && marcada ? "" : undefined} data-testid={`tarjeta-materia-${m.id}`}>
                      {eligiendo ? (
                        <button type="button" role="checkbox" aria-checked={marcada} disabled={!pend} className="pa-materia" onClick={() => cambiarElegida(m.id)}><CuerpoMateria m={m} c={c} eligiendo={pend} /></button>
                      ) : directo ? (
                        <Link href={alumnos} className="pa-materia"><CuerpoMateria m={m} c={c} eligiendo={false} /><ChevronRight aria-hidden="true" /></Link>
                      ) : seAbre ? (
                        <button type="button" className="pa-materia" aria-expanded={abierta === m.id} onClick={() => setAbierta(abierta === m.id ? null : m.id)}><CuerpoMateria m={m} c={c} eligiendo={false} /><ChevronRight aria-hidden="true" /></button>
                      ) : (
                        <div className="pa-materia"><CuerpoMateria m={m} c={c} eligiendo={false} /></div>
                      )}
                      {seVe && (
                        <div className="pa-abre">
                          {m.inscritos > 0 && (
                            <dl className="pa-datos">
                              <DatoAlumno icono={Users} etiqueta="Inscritos" valor={numero(m.inscritos)} nota={`${m.enCurso} en curso`} />
                              <DatoAlumno icono={GraduationCap} etiqueta="Promedio" valor={m.promedio != null ? String(m.promedio) : "—"} nota="de quienes la aprobaron" />
                              <DatoAlumno icono={TrendingUp} etiqueta="Avance" valor={`${m.avance} %`} nota="de las lecciones" pct={m.avance} />
                            </dl>
                          )}
                          {c && (
                            <p>
                              {c.lecciones} lecciones{c.aprobacion?.vigente ? <> · aprobada por {c.aprobacion.por} el {fecha(c.aprobacion.fecha)}</> : null}
                            </p>
                          )}
                          <div className="pa-botones">
                            <Link href={alumnos} className="pa-boton"><Users aria-hidden="true" /> Ver alumnos</Link>
                            {admin && <Link href={`${base}/contenido/${m.id}`} className="pa-boton"><BookOpen aria-hidden="true" /> Contenido</Link>}
                            {pend && <button type="button" className="pa-boton" data-principal="" onClick={() => setAprobarUna(paraAprobar(m.id))} data-testid={`aprobar-${m.id}`}><ShieldCheck aria-hidden="true" /> Aprobar</button>}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}

      {eligiendo && elegidas.size > 0 && (
        <div className="fixed inset-x-0 bottom-[4.75rem] md:bottom-4 z-40 px-4">
          <div className="mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-card p-2.5 pl-4 shadow-[0_10px_34px_-8px_#2b1a40a6,0_0_0_1px_#2b1a4014]">
            <span className="flex-1 text-sm font-bold">{elegidas.size} {elegidas.size === 1 ? "elegida" : "elegidas"}</span>
            <button type="button" className="pa-boton flex-none!" data-principal="" onClick={() => setAprobarVarias(true)} data-testid="aprobar-elegidas">Aprobar {elegidas.size}</button>
          </div>
        </div>
      )}

      <AprobarMateria materia={aprobarUna} alCerrar={() => setAprobarUna(null)} />
      <AprobarVarias
        materias={[...elegidas].map(paraAprobar)}
        abierto={aprobarVarias}
        alCerrar={() => setAprobarVarias(false)}
        alTerminar={() => { setEligiendo(false); setElegidas(new Set()); }}
      />
    </div>
  );
}
