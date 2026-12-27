// «Prácticas» en el panel de la academia (server/academia-practicas.ts): el estado de cada materia, si sus prácticas
// cuentan en la nota, los pesos de la nota por nivel, quién necesita ayuda y, por materia, cada actividad con qué tan
// clara es (el acierto y el error más elegido), su contenido para la revisión doctrinal y el botón para probarla.
// (24-dic-2026, pedido de Luis: que se vea «súper bien en el teléfono») En tres partes, un renglón por materia con su
// interruptor al lado; las piezas son las de los alumnos (academia/direccion/alumnos.css).
import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, ChevronRight, Download, Flame, LifeBuoy, Play, Save, Scale, Search } from "lucide-react";
import { NOMBRE_COMPONENTE, type Pesos } from "@shared/academia-base";
import { contiene } from "@shared/buscar-texto";
import { NOMBRE_PIEZA, type Pieza } from "@shared/practicas";
import { pedir, type ErrorAcademia } from "@/components/academia/api";
import { AroCifra, FotoAlumno, TituloParte } from "@/components/academia/direccion/graficos-alumno";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

type Fila = { id: string; titulo: string; nivel: number | null; lecciones: number; conPractica: number; completa: boolean; cuenta: boolean; desde: string | null; alumnos: number; intentos: number; promedio: number | null };
type Resumen = {
  materias: Fila[];
  pesos: Record<string, { actual: Pesos; base: Pesos; sin: Pesos }>;
  ayuda: { userId: number; nombre: string; materia: string; leccion: string; objetivo: string; fallos: number }[];
};
type Detalle = {
  materia: { id: string; titulo: string; nivel: number | null };
  config: { completa: boolean; cuenta: boolean; desde: string | null };
  mision: { titulo: string; intro: string; cierre: string } | null;
  lecciones: {
    id: string;
    n: number;
    titulo: string;
    objetivos: string[];
    actividades: { id: string; pieza: Pieza; objetivo: number; versiones: number; respuestas: number; acierto: number | null; errado: { texto: string | null; veces: number } | null; contenido: any[] }[];
  }[];
};

const fecha = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }) : "—");

/** El contenido de una versión, para leerlo (la revisión doctrinal ve las respuestas). */
function VersionLegible({ pieza, v }: { pieza: Pieza; v: any }) {
  const linea = (t: string, k?: number) => <li key={k}>{t}</li>;
  const apoyo = v.apoyo ? <p className="text-xs text-ac-texto-2 mt-1">Lo dice la lección: <em>{v.apoyo}</em>{v.ref ? ` · ${v.ref}` : ""}</p> : null;
  switch (pieza) {
    case "tarjetas":
      return <ul className="list-disc pl-5 space-y-1">{v.tarjetas.map((t: any, k: number) => <li key={k}><strong>{t.frente}</strong> — {t.reverso}</li>)}</ul>;
    case "completa":
      return (
        <div>
          <p>{String(v.texto).split(/(\[\[[^\]]+\]\])/g).map((x: string, k: number) => (x.startsWith("[[") ? <mark key={k} className="bg-ac-bien-f text-ac-bien-t  font-semibold px-1 rounded">{x.slice(2, -2)}</mark> : <span key={k}>{x}</span>))}</p>
          <p className="text-xs mt-1">No van: {v.distractores.join(", ")}</p>
          {apoyo}
        </div>
      );
    case "relaciona":
      return <div><ul className="list-disc pl-5">{v.pares.map((p: string[], k: number) => linea(`${p[0]} → ${p[1]}`, k))}</ul>{apoyo}</div>;
    case "clasifica":
      return (
        <div>
          {v.grupos.map((g: string, gi: number) => (
            <p key={gi}><strong>{g}:</strong> {v.frases.filter((f: any) => f.grupo === gi).map((f: any) => f.texto).join(" · ")}</p>
          ))}
          {apoyo}
        </div>
      );
    case "ordena":
    case "linea":
      return <div><p className="font-semibold">{v.consigna}</p><ol className="list-decimal pl-5">{(v.pasos ?? v.eventos.map((e: any) => `${e.texto} (${e.fecha})`)).map((t: string, k: number) => linea(t, k))}</ol>{apoyo}</div>;
    case "verdad":
      return <ul className="space-y-1">{v.afirmaciones.map((a: any, k: number) => <li key={k}><strong>{a.verdad ? "Verdad" : "Error"}:</strong> {a.texto} <span className="text-ac-texto-2">— {a.explica}</span></li>)}</ul>;
    case "error":
      return <div><ol className="list-decimal pl-5">{v.frases.map((f: string, k: number) => <li key={k} className={k === v.malo ? "text-ac-mal-t  font-semibold" : ""}>{f}</li>)}</ol><p className="text-xs">Corrección: {v.correccion}</p>{apoyo}</div>;
    case "situacion":
      return (
        <div>
          <p className="italic">{v.caso}</p>
          <p className="font-semibold">{v.pregunta}</p>
          <ul className="space-y-1">{v.opciones.map((o: any, k: number) => <li key={k} className={o.bien ? "text-ac-bien-t  font-semibold" : ""}>{o.bien ? "✓ " : "· "}{o.texto} <span className="text-ac-texto-2 font-normal">— {o.explica}</span></li>)}</ul>
          {apoyo}
        </div>
      );
    case "mapa":
      return <ol className="list-decimal pl-5 space-y-1">{v.preguntas.map((p: any, k: number) => <li key={k}><span className="font-semibold">{p.texto}</span> {p.respuesta} <span className="text-ac-texto-2">— {p.explica}</span><p className="text-xs text-ac-texto-2 mt-1">Lo dice la lección: <em>{p.apoyo}</em>{p.ref ? ` · ${p.ref}` : ""}</p></li>)}</ol>;
    case "explica":
      return <div><p className="font-semibold">{v.clave.pregunta}</p><p className="text-xs">Ideas: {v.clave.ideas.map((i: any) => `${i.texto} (${i.peso})`).join(" · ")}</p><p className="text-xs">Modelo: {v.clave.modelo}</p>{apoyo}</div>;
    default:
      return <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(v, null, 1).slice(0, 1200)}</pre>;
  }
}

/** Las prácticas de una materia con todo su contenido (en el panel y en la revisión doctrinal). */
export function DetallePracticas({ id, volver }: { id: string; volver?: () => void }) {
  const q = useQuery<Detalle, ErrorAcademia>({ queryKey: ["practicas", "panel", id], queryFn: () => pedir("GET", `/api/academia/direccion/practicas/materia/${encodeURIComponent(id)}`) });
  const [abierta, setAbierta] = useState<string | null>(null);
  if (q.isLoading) return <p className="text-ac-texto-2">Cargando…</p>;
  if (!q.data) return <p>{q.error?.message ?? "No se pudo cargar."}</p>;
  const d = q.data;
  return (
    <div className="pa pa-zona space-y-3" data-nivel={d.materia.nivel ?? undefined} data-testid="practicas-materia">
      {volver && <button type="button" onClick={volver} className="pa-boton h-10! flex-none! w-fit!"><ArrowLeft aria-hidden="true" /> Todas las materias</button>}
      <section className="glass-card p-3.5 sm:p-5">
        <div className="pa-cabecera">
          <i aria-hidden="true"><Flame /></i>
          <span>
            <b>{d.materia.titulo}</b>
            <small>{d.config.completa ? (d.config.cuenta ? `Cuenta en la nota desde el ${fecha(d.config.desde)}` : "Completa, pero no cuenta en la nota") : "Todavía no tiene la práctica de todas sus lecciones"}</small>
          </span>
        </div>
        {d.mision && <p className="pa-hueco mt-3 text-sm"><strong>Misión:</strong> {d.mision.titulo}. {d.mision.intro}</p>}
        <div className="pa-botones mt-3"><a href={`/api/academia/direccion/practicas/materia/${encodeURIComponent(d.materia.id)}/resultados.csv`} download className="pa-boton"><Download aria-hidden="true" /> Planilla de resultados</a></div>
      </section>
      {d.lecciones.map((l) => (
        <section key={l.id} className="glass-card p-3.5 sm:p-5">
          <div className="pa-cabecera">
            <span className="pa-n flex-none!" aria-hidden="true">{l.n}</span>
            <span><b><span className="sr-only">Lección {l.n}: </span>{l.titulo}</b>{l.actividades.length === 0 && <small>Sin práctica todavía.</small>}</span>
            {l.actividades.length > 0 && (
              <Link href={`/academia/practica/${l.id}`} className="pa-boton h-9! flex-none! px-3!" title="Probar como alumno" aria-label={`Probar como alumno: ${l.titulo}`} data-testid={`probar-${l.id}`}><Play aria-hidden="true" /> Probar</Link>
            )}
          </div>
          {l.actividades.length > 0 && (
            <ul className="pa-entre mt-1.5">
              {l.actividades.map((a) => {
                const clave = `${l.id}:${a.id}`;
                const ver = abierta === clave;
                return (
                  <li key={a.id}>
                    <button type="button" className="pa-actividad" onClick={() => setAbierta(ver ? null : clave)} aria-expanded={ver} title={ver ? "Ocultar" : `Ver las ${a.versiones} versiones`}>
                      <span>
                        <b>{NOMBRE_PIEZA[a.pieza]}</b>
                        <small>Objetivo {a.objetivo + 1}: {l.objetivos[a.objetivo]}</small>
                        <small>{a.respuestas} {a.respuestas === 1 ? "respuesta" : "respuestas"} · {a.versiones} versiones</small>
                      </span>
                      <span className="pa-nota" data-tono={a.acierto == null ? undefined : a.acierto < 50 ? "atender" : a.acierto < 70 ? "mirar" : "bien"}>{a.acierto == null ? "—" : <>{a.acierto} %<span className="sr-only"> de acierto</span></>}</span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                    {a.errado?.texto && (
                      <p className="-mt-1 pb-2.5 text-xs text-ac-mal-t">El error más elegido ({a.errado.veces} {a.errado.veces === 1 ? "vez" : "veces"}): {a.errado.texto}</p>
                    )}
                    {ver && (
                      <div className="grid gap-2 pb-3">
                        {a.contenido.map((v, k) => (
                          <div key={k} className="pa-hueco text-sm">
                            <p className="text-xs font-bold mb-1">Versión {k + 1}</p>
                            <VersionLegible pieza={a.pieza} v={v} />
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function EditorPesos({ nivel, p, alGuardar }: { nivel: string; p: { actual: Pesos; base: Pesos; sin: Pesos }; alGuardar: () => void }) {
  const { toast } = useToast();
  const [v, setV] = useState<Pesos>(p.actual);
  const [guardando, setGuardando] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const claves = (Object.keys(p.base) as (keyof Pesos)[]).filter((k) => p.sin[k] > 0 || k === "practicas");
  const suma = claves.reduce((a, k) => a + (Number(v[k]) || 0), 0);
  const enviar = async (restablecer = false) => {
    setGuardando(true);
    try {
      await pedir("POST", "/api/academia/direccion/practicas/pesos", restablecer ? { nivel: Number(nivel), restablecer: true } : { nivel: Number(nivel), pesos: v });
      toast({ title: `Pesos del Nivel ${nivel} guardados` });
      if (restablecer) setV(p.base);
      alGuardar();
    } catch (e: any) {
      toast({ title: "No se guardaron", description: e?.message, variant: "destructive" });
    } finally {
      setGuardando(false);
    }
  };
  return (
    <li className="pa pa-fila" data-nivel={nivel}>
      <button type="button" className="pa-materia" aria-expanded={abierto} onClick={() => setAbierto((x) => !x)}>
        <i aria-hidden="true">{nivel}</i>
        <span>
          <b>{nivel === "3" ? "Niveles 3 a 5 y especialidades: Nivel 3" : `Nivel ${nivel}`}</b>
          {!abierto && <small>{claves.filter((k) => p.actual[k] > 0).map((k) => <span key={k} className="mr-2.5 inline-block">{NOMBRE_COMPONENTE[k]} <strong className="text-ac-texto">{p.actual[k]}</strong></span>)}</small>}
        </span>
        <ChevronRight aria-hidden="true" />
      </button>
      {abierto && (
        <div className="pa-abre">
          <div className="pa-pesos">
            {claves.map((k) => (
              <label key={k}>
                <span>{NOMBRE_COMPONENTE[k]}</span>
                <input type="number" inputMode="numeric" min={0} max={100} value={v[k]} onChange={(e) => setV({ ...v, [k]: Math.round(Number(e.target.value)) })} aria-label={`${NOMBRE_COMPONENTE[k]}, Nivel ${nivel}`} />
              </label>
            ))}
          </div>
          <p className="flex justify-end"><span className="pa-nota" data-tono={suma === 100 ? "bien" : "atender"}>Suman {suma}</span></p>
          <div className="pa-botones">
            <button type="button" className="pa-boton" onClick={() => enviar(true)} disabled={guardando}>Los de siempre</button>
            <button type="button" className="pa-boton" data-principal="" onClick={() => enviar()} disabled={guardando || suma !== 100}><Save aria-hidden="true" /> Guardar</button>
          </div>
        </div>
      )}
    </li>
  );
}

export function PanelPracticas({ enlaceAlumno }: { enlaceAlumno?: (id: number) => string }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const q = useQuery<Resumen, ErrorAcademia>({ queryKey: ["practicas", "panel"], queryFn: () => pedir("GET", "/api/academia/direccion/practicas") });
  // (con `&pmateria=` en la dirección se abre directo esa materia)
  const [materia, setMateria] = useState<string | null>(() => new URLSearchParams(window.location.search).get("pmateria"));
  const [parte, setParte] = useState<"materias" | "ayuda" | "pesos">("materias");
  const [texto, setTexto] = useState("");
  const [grupo, setGrupo] = useState<string | null>(null);
  if (materia) return <DetallePracticas id={materia} volver={() => setMateria(null)} />;
  if (q.isLoading) return <p className="text-ac-texto-2">Cargando…</p>;
  if (!q.data) return <p>{q.error?.message ?? "No se pudo cargar."}</p>;
  const d = q.data;
  const cambiarCuenta = async (f: Fila, cuenta: boolean) => {
    try {
      await pedir("POST", `/api/academia/direccion/practicas/materia/${encodeURIComponent(f.id)}/cuenta`, { cuenta });
      toast({ title: cuenta ? `Las prácticas de «${f.titulo}» cuentan en la nota` : `Las prácticas de «${f.titulo}» ya no cuentan en la nota` });
      void qc.invalidateQueries({ queryKey: ["practicas", "panel"] });
    } catch (e: any) {
      toast({ title: "No se pudo cambiar", description: e?.message, variant: "destructive" });
    }
  };
  // de entrada, las que ya tienen alumnos (son más de cien materias); buscar mira en todas
  const conAlumnos = d.materias.filter((f) => f.alumnos > 0).length;
  const verGrupo = grupo ?? (conAlumnos ? "alumnos" : "todas");
  const deGrupo = (f: Fila, g: string) => g === "todas" || (g === "alumnos" ? f.alumnos > 0 : g === "especialidades" ? !f.nivel : f.nivel === Number(g));
  const FILTROS = [
    { id: "alumnos", texto: "Con alumnos" },
    ...[1, 2, 3, 4, 5].map((n) => ({ id: String(n), texto: `Nivel ${n}` })),
    { id: "especialidades", texto: "Especialidades" },
    { id: "todas", texto: "Todas" },
  ].map((x) => ({ ...x, n: d.materias.filter((f) => deGrupo(f, x.id)).length })).filter((x) => x.n > 0);
  const lista = d.materias.filter((f) => (texto.trim() ? contiene(texto, f.titulo) : deGrupo(f, verGrupo)));
  const grupos = [...new Set(lista.map((f) => f.nivel))];
  return (
    <div className="space-y-3.5 pb-20" data-testid="panel-practicas">
      <div className="pa-modo" data-ancho="" role="group" aria-label="Qué ver de las prácticas">
        <button type="button" aria-pressed={parte === "materias"} onClick={() => setParte("materias")} data-testid="practicas-parte-materias">Materias</button>
        <button type="button" aria-pressed={parte === "ayuda"} onClick={() => setParte("ayuda")} data-testid="practicas-parte-ayuda">Necesitan ayuda<em>{d.ayuda.length}</em></button>
        <button type="button" aria-pressed={parte === "pesos"} onClick={() => setParte("pesos")} data-testid="practicas-parte-pesos">Pesos</button>
      </div>

      {parte === "materias" && (
        <section className="space-y-3.5" aria-label="Las prácticas de cada materia">
          <p className="text-[13px] leading-[18px] text-ac-texto-2">Cuando una materia tiene la práctica de todas sus lecciones, sus prácticas pueden entrar en la nota de quien la empiece desde ese día.</p>
          {d.materias.length > 12 && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-ac-texto-2" aria-hidden="true" />
              <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar una materia" aria-label="Buscar una materia" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="practicas-buscar" />
            </div>
          )}
          {!texto.trim() && FILTROS.length > 2 && (
            <div className="pa-filtros" role="group" aria-label="Qué materias ver">
              {FILTROS.map((x) => (
                <button key={x.id} type="button" className="pa-filtro" aria-pressed={verGrupo === x.id} onClick={() => setGrupo(x.id)} data-testid={`practicas-ver-${x.id}`}>{x.texto}<em>{x.n}</em></button>
              ))}
            </div>
          )}
          {lista.length === 0 && <p className="glass-card p-6 text-center text-sm text-ac-texto-2">Ninguna materia coincide.</p>}
          {grupos.map((nivel) => {
            const delGrupo = lista.filter((f) => f.nivel === nivel);
            return (
              <section key={nivel ?? 0} className="pa" data-nivel={nivel ?? undefined}>
                <h3 className="pa-grupo mb-2">{nivel && <i aria-hidden="true">{nivel}</i>}<b className="min-w-0 truncate">{nivel ? `Nivel ${nivel}` : "Especialidades"}</b><span>{delGrupo.length}</span></h3>
                <ul className="grid gap-[7px] md:grid-cols-2 md:gap-3">
                  {delGrupo.map((f) => (
                    <li key={f.id} className="pa-fila" data-testid={`practicas-fila-${f.id}`}>
                      <div className="flex items-center">
                        <button type="button" onClick={() => setMateria(f.id)} className="pa-materia">
                          {f.promedio != null ? <AroCifra pct={f.promedio} nota="promedio">{f.promedio}</AroCifra> : <i aria-hidden="true"><Flame /></i>}
                          <span>
                            <b>{f.titulo}</b>
                            <small>{f.alumnos} {f.alumnos === 1 ? "alumno" : "alumnos"} · {f.intentos} intentos</small>
                            {!f.completa
                              ? <small>En preparación: {f.conPractica} de {f.lecciones} lecciones con práctica</small>
                              : f.cuenta
                                ? <span className="pa-estado" data-tono="bien"><Check strokeWidth={3} aria-hidden="true" /> {`En la nota desde el ${fecha(f.desde)}`}</span>
                                : <span className="pa-estado">No cuenta en la nota</span>}
                          </span>
                        </button>
                        {f.completa && <span className="shrink-0 py-3 pr-3"><Switch checked={f.cuenta} onCheckedChange={(v) => void cambiarCuenta(f, v)} aria-label={`Que las prácticas de ${f.titulo} cuenten en la nota`} /></span>}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </section>
      )}

      {parte === "pesos" && (
        <section className="space-y-3">
          <div className="px-0.5">
            <TituloParte icono={Scale}>Los pesos de la nota con prácticas</TituloParte>
            <p className="-mt-1 text-[13px] leading-[18px] text-ac-texto-2">Valen para quien empieza una materia con todas sus prácticas. Deben sumar 100.</p>
          </div>
          <ul className="grid items-start gap-[7px] md:grid-cols-2 md:gap-3">
            {["1", "2", "3", "4", "5"].map((n) => d.pesos[n] && <EditorPesos key={n} nivel={n} p={d.pesos[n]} alGuardar={() => void qc.invalidateQueries({ queryKey: ["practicas", "panel"] })} />)}
          </ul>
        </section>
      )}

      {parte === "ayuda" && (
        <section className="glass-card p-3.5 sm:p-5">
          <TituloParte icono={LifeBuoy}>Necesitan ayuda</TituloParte>
          <p className="-mt-1 text-[13px] leading-[18px] text-ac-texto-2">Quien falló tres veces seguidas el mismo objetivo.</p>
          {d.ayuda.length === 0 ? (
            <p className="mt-2 text-sm">Nadie por ahora.</p>
          ) : (
            <ul className="pa-hechos mt-1">
              {d.ayuda.map((a, k) => (
                <li key={k} className="relative">
                  <FotoAlumno nombre={a.nombre} foto={null} className="h-10 w-10 text-sm" />
                  <span className="min-w-0 flex-1">
                    {enlaceAlumno ? <Link href={enlaceAlumno(a.userId)} className="font-bold after:absolute after:inset-0 after:content-['']">{a.nombre}</Link> : <span className="font-bold">{a.nombre}</span>}
                    <small>{a.materia} · {a.leccion}</small>
                    <small>Objetivo: {a.objetivo}</small>
                  </span>
                  <span className="pa-nota" data-tono="mirar" title="Fallos seguidos">{a.fallos} fallos</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
