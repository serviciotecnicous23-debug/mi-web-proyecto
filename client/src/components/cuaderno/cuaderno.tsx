// El cuaderno entero, con el estilo de Notas de Apple: las carpetas (todas, fijadas, cada materia, las etiquetas y las
// eliminadas), la búsqueda, las notas agrupadas por fecha (Hoy, Ayer, Últimos 7 días…) y el botón para escribir una
// nota nueva, que se abre al instante con su título y su texto (se crea con lo primero que se escribe). También los
// resaltados de las lecciones y lo que se guardó en la Biblia. Es el mismo en la academia (/academia/cuaderno) y en la
// Biblioteca (pestaña «Cuaderno»). En el teléfono, la lista y la nota se ven de a una.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, ChevronLeft, CloudOff, Ellipsis, Folder, Loader2, NotebookPen, Pin, PinOff, RotateCcw, Search, SquarePen, Tag, Trash2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { loginUrl } from "@/lib/login-redirect";
import { useConfirmar } from "@/components/confirmar";
import { bloque, grupoDeFecha, mismaNota, paraBuscar, textoPlano, type NotaCompleta, type NotaResumen, type ResaltadoLeccion } from "@shared/cuaderno";
import { citaVisible, type Cita } from "@shared/citas";
import {
  ErrorCuaderno, borrarNota, borrarResaltado, cambiarNota, pedir, reintentar, restaurarNota, useCuaderno, useResaltados, type FiltrosCuaderno,
} from "./api";
import { EditorNota } from "./editor";
import { escritorio, quitarDeLaPagina, useLaDeAqui, useSinEnviar } from "./escritorio";
import { notaNueva, type NotaEnCurso, type SinEnviar } from "./guardado";
import { NoLlego, quedoAqui, useIntentar } from "./no-llego";
import { fondoDeColor, type AlAbrirCita } from "./texto";

type Vista = "notas" | "resaltados" | "biblia";
/** La nota abierta: una del servidor (su id), una de este equipo (nueva, o con algo que todavía no se pudo mandar) o ninguna. */
type Seleccion = number | "de-aqui" | null;

/** La hora o la fecha de cada nota en la lista, como en Notas: «10:42», «ayer», «lunes» o «21/11/26». */
const cuandoCorto = (iso: string) => {
  const d = new Date(iso);
  const g = grupoDeFecha(iso);
  if (g === "Hoy") return d.toLocaleTimeString("es", { hour: "numeric", minute: "2-digit" });
  if (g === "Ayer") return "ayer";
  if (g === "Últimos 7 días") return d.toLocaleDateString("es", { weekday: "long" });
  return d.toLocaleDateString("es", { day: "numeric", month: "numeric", year: "2-digit" });
};

/** Lo que se le cambia a una nota sin escribir en ella. */
const conLoDe = (v: NotaCompleta, r: NotaResumen): NotaCompleta => ({ ...v, fijada: r.fijada, etiquetas: r.etiquetas, color: r.color, borrada: r.borrada });

function useNota(id: number | null) {
  return useQuery<NotaCompleta, ErrorCuaderno>({
    queryKey: ["cuaderno", "nota", id],
    queryFn: () => pedir("GET", `/api/cuaderno/notas/${id}`),
    enabled: !!id,
    retry: reintentar,
    // (al abrirla otra vez o al volver a la página se pide de nuevo: pudo cambiar en otro equipo)
    staleTime: 5_000,
    refetchOnWindowFocus: true,
  });
}

export function Cuaderno({
  modo, alAbrirCita, notaInicial, nuevaAlAbrir,
}: { modo: "academia" | "biblioteca"; alAbrirCita?: AlAbrirCita; notaInicial?: number | null; nuevaAlAbrir?: boolean }) {
  const qc = useQueryClient();
  const [vista, setVista] = useState<Vista>("notas");
  const [buscar, setBuscar] = useState("");
  const [q, setQ] = useState("");
  const [filtros, setFiltros] = useState<FiltrosCuaderno>({ vista: "todas" });
  const [sel, setSel] = useState<Seleccion>(notaInicial ?? (nuevaAlAbrir ? "de-aqui" : null));
  const [deAqui, setDeAqui] = useState(() => notaNueva());
  // cada vez que se abre una nota, todo nuevo; cuando la nota nueva se crea, sigue el mismo editor (no se pierde lo que se escribe)
  const [apertura, setApertura] = useState(0);
  const lista = useCuaderno({ ...filtros, q }, vista === "notas");
  const sinEnviar = useSinEnviar();

  useEffect(() => {
    const t = window.setTimeout(() => setQ(buscar.trim()), 300);
    return () => window.clearTimeout(t);
  }, [buscar]);
  // (si la web se abrió sin señal, así aparece aquí lo que ya había quedado sin mandar)
  useEffect(() => escritorio.mandarTodo(), []);
  const laInicial = useRef(notaInicial);
  useEffect(() => {
    if (notaInicial && notaInicial !== laInicial.current) {
      setSel(notaInicial);
      setApertura((x) => x + 1);
    }
    laInicial.current = notaInicial;
  }, [notaInicial]);

  const abierta = sel === "de-aqui" ? deAqui.id || deAqui.clave : sel;
  const abrirDeAqui = (n: NotaCompleta) => {
    setDeAqui(n);
    setSel("de-aqui");
    setApertura((x) => x + 1);
  };
  const abrir = (n: NotaResumen) => {
    if (n.id === abierta) return;
    const conAlgo = sinEnviar.find((x) => mismaNota(x, n));
    if (conAlgo) return abrirDeAqui(conLoDe(conAlgo, n));
    setSel(n.id);
    setApertura((x) => x + 1);
  };
  const nueva = () => {
    setVista("notas");
    if (filtros.vista === "papelera") setFiltros({ vista: "todas" });
    abrirDeAqui(notaNueva());
  };
  /** Lo de aquí ya está en el servidor: queda abierta, con el mismo editor. */
  const alCrear = (r: NotaCompleta) => {
    qc.setQueryData(["cuaderno", "nota", r.id], r);
    setSel(r.id);
  };

  const papelera = filtros.vista === "papelera";
  const notas = lista.data?.notas ?? [];
  const grupos = useMemo(() => {
    const fijadas = papelera ? [] : notas.filter((n) => n.fijada);
    const resto = papelera ? notas : notas.filter((n) => !n.fijada);
    const porGrupo = new Map<string, NotaResumen[]>();
    for (const n of resto) {
      const g = grupoDeFecha(n.actualizada);
      porGrupo.set(g, [...(porGrupo.get(g) ?? []), n]);
    }
    return [...(fijadas.length ? ([["Fijadas", fijadas]] as [string, NotaResumen[]][]) : []), ...porGrupo];
  }, [notas, papelera]);
  // lo que todavía no se pudo mandar: arriba, si no está en la lista (en «Todas», y si es lo que se busca)
  const todas = filtros.vista === "todas" && !filtros.materia && !filtros.etiqueta;
  const soloAqui = todas ? sinEnviar.filter((n) => !notas.some((x) => mismaNota(x, n)) && paraBuscar(`${n.titulo} ${textoPlano(n.bloques)}`).includes(paraBuscar(q))) : [];
  const cuantas = notas.length + soloAqui.length;

  if (lista.error?.status === 401) {
    return (
      <div className="notas-papel notas-sistema rounded-2xl border p-6 text-center" data-testid="cuaderno-sin-sesion">
        <NotebookPen className="w-10 h-10 mx-auto text-amber-500" />
        <p className="mt-3 mb-4">Entra con tu cuenta para usar tu cuaderno: tus notas se guardan y las ves en todos tus equipos.</p>
        <a href={loginUrl()}><Button className="fire-btn-primary">Entrar</Button></a>
      </div>
    );
  }

  const enLaLista = vista === "notas" && sel == null;
  return (
    <div className="notas-sistema grid gap-4 md:grid-cols-[minmax(280px,340px)_1fr]" data-testid="cuaderno">
      {/* la lista (en el teléfono se esconde mientras se ve una nota) */}
      <aside className={`${sel != null && vista === "notas" ? "hidden md:block" : ""} space-y-3 min-w-0`}>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-muted/70 p-0.5 flex-1 min-w-0" role="group" aria-label="Qué ver">
            {([
              ["notas", "Notas"],
              ["resaltados", "Resaltados"],
              ["biblia", "Biblia"],
            ] as const).map(([v, t]) => (
              <button
                key={v}
                type="button"
                aria-pressed={vista === v}
                onClick={() => {
                  setVista(v);
                  setSel(null);
                }}
                className={`flex-1 h-8 rounded-[10px] text-sm transition ${vista === v ? "bg-white dark:bg-[#48484a] shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"}`}
                data-testid={`cuaderno-vista-${v}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={nueva}
            className="h-10 w-10 shrink-0 rounded-full inline-flex items-center justify-center text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
            aria-label="Nota nueva"
            title="Nota nueva"
            data-testid="cuaderno-nueva"
          >
            <SquarePen className="w-[22px] h-[22px]" />
          </button>
        </div>

        {vista === "notas" && (
          <>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                value={buscar}
                onChange={(e) => setBuscar(e.target.value)}
                placeholder="Buscar"
                className="w-full h-10 rounded-xl bg-muted/70 pl-9 pr-9 text-[16px] outline-none focus:ring-2 focus:ring-amber-500/40"
                aria-label="Buscar en mis notas"
                data-testid="cuaderno-buscar"
              />
              {buscar && (
                <button type="button" onClick={() => setBuscar("")} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground" aria-label="Borrar la búsqueda">
                  <ChevronDown className="w-4 h-4" />
                </button>
              )}
            </div>
            {/* las carpetas, en una fila que se desliza */}
            <div className="-mx-4 px-4 overflow-x-auto">
              <div className="flex gap-1.5 w-max pb-0.5 text-sm" role="group" aria-label="Carpetas">
                <Carpeta activa={filtros.vista !== "fijadas" && !papelera && !filtros.materia && !filtros.etiqueta} onClick={() => setFiltros({ vista: "todas" })}>
                  <Folder className="w-3.5 h-3.5" /> Todas
                </Carpeta>
                <Carpeta activa={filtros.vista === "fijadas"} onClick={() => setFiltros({ vista: "fijadas" })}><Pin className="w-3.5 h-3.5" /> Fijadas</Carpeta>
                {lista.data?.materias.map((m) => (
                  <Carpeta key={m.id} activa={filtros.materia === m.id} onClick={() => setFiltros({ vista: "todas", materia: m.id })}>
                    <Folder className="w-3.5 h-3.5" /> {m.titulo} <span className="text-muted-foreground">{m.notas}</span>
                  </Carpeta>
                ))}
                {lista.data?.etiquetas.map((e) => (
                  <Carpeta key={e} activa={filtros.etiqueta === e} onClick={() => setFiltros({ vista: "todas", etiqueta: e })}>#{e}</Carpeta>
                ))}
                {!!lista.data?.enPapelera && (
                  <Carpeta activa={papelera} onClick={() => setFiltros({ vista: "papelera" })}>
                    <Trash2 className="w-3.5 h-3.5" /> Eliminadas <span className="text-muted-foreground">{lista.data.enPapelera}</span>
                  </Carpeta>
                )}
              </div>
            </div>
            {papelera && <p className="text-xs text-muted-foreground px-1">Las notas eliminadas se borran solas a los 30 días.</p>}

            <div className="space-y-4" data-testid="cuaderno-lista">
              {lista.isLoading && <p className="text-sm text-muted-foreground px-1">Cargando tu cuaderno…</p>}
              {soloAqui.length > 0 && (
                <section aria-label="Solo en este equipo" data-testid="cuaderno-solo-aqui">
                  <h3 className="text-[15px] font-bold px-1">Solo en este equipo</h3>
                  {soloAqui.some((n) => !n.porque) && <p className="text-xs text-muted-foreground px-1">Se guardan solas en tu cuenta al volver la conexión.</p>}
                  <ul className="notas-papel rounded-2xl border divide-y divide-border/70 overflow-hidden mt-1.5">
                    {soloAqui.map((n) => (
                      <FilaNota key={n.clave ?? n.id} n={n} activa={abierta === (n.id || n.clave)} alAbrir={() => abierta !== (n.id || n.clave) && abrirDeAqui(n)} conCarpeta deAqui={n} />
                    ))}
                  </ul>
                </section>
              )}
              {!lista.isLoading && !lista.data && <NoLlego q={lista} />}
              {lista.data && !notas.length && !soloAqui.length && (
                <div className="notas-papel rounded-2xl border p-6 text-center text-sm text-muted-foreground" data-testid="cuaderno-vacio">
                  {q || filtros.materia || filtros.etiqueta || filtros.vista !== "todas" ? (
                    "No hay notas aquí."
                  ) : (
                    <>
                      <NotebookPen className="w-9 h-9 mx-auto text-amber-500/80 mb-2" />
                      <p>Todavía no tienes notas.</p>
                      <p className="mt-1">
                        {modo === "academia"
                          ? "Toca el lápiz para escribir una, o abre una lección: lo que resaltes o pases al cuaderno queda aquí."
                          : "Toca el lápiz para escribir una. Una cita como Juan 3:16 se vuelve un enlace a la Biblia."}
                      </p>
                    </>
                  )}
                </div>
              )}
              {grupos.map(([g, ns]) => (
                <section key={g} aria-label={g}>
                  <h3 className="text-[15px] font-bold px-1 mb-1.5">{g}</h3>
                  <ul className="notas-papel rounded-2xl border divide-y divide-border/70 overflow-hidden">
                    {ns.map((n) => {
                      const conAlgo = sinEnviar.find((x) => mismaNota(x, n));
                      return <FilaNota key={n.id} n={conAlgo ? { ...n, titulo: conAlgo.titulo, extracto: conAlgo.extracto } : n} activa={abierta === n.id} alAbrir={() => abrir(n)} conCarpeta={!filtros.materia} deAqui={conAlgo} />;
                    })}
                  </ul>
                </section>
              ))}
              {!!cuantas && (
                <p className="text-center text-xs text-muted-foreground" data-testid="cuaderno-cuantas">
                  {cuantas} {cuantas === 1 ? "nota" : "notas"}
                </p>
              )}
            </div>
          </>
        )}
        {vista === "resaltados" && <p className="text-xs text-muted-foreground px-1">Lo que resaltas en las lecciones de la academia. Toca uno para ir a su lección, o pásalo a tu nota de esa lección.</p>}
        {vista === "biblia" && <p className="text-xs text-muted-foreground px-1">Lo que resaltaste y anotaste en la Biblia de la Biblioteca, versículo por versículo.</p>}
      </aside>

      {/* la nota elegida, los resaltados o lo de la Biblia */}
      <section className={`${enLaLista ? "hidden md:block" : ""} min-w-0`}>
        {vista === "notas" &&
          (sel != null ? (
            <NotaAbierta
              key={apertura}
              id={sel === "de-aqui" ? null : sel}
              deAqui={sel === "de-aqui" ? deAqui : undefined}
              alCerrar={() => setSel(null)}
              alCrear={alCrear}
              alCambiar={(r) => setDeAqui((v) => (v.id === r.id ? conLoDe(v, r) : v))}
              alAbrirCita={alAbrirCita}
            />
          ) : (
            <SinNota />
          ))}
        {vista === "resaltados" && <VistaResaltados />}
        {vista === "biblia" && <VistaBiblia alAbrirCita={alAbrirCita} />}
      </section>

      {/* en el teléfono, el lápiz para escribir una nota nueva queda a mano (en el body: la animación de la página no lo mueve) */}
      {enLaLista && createPortal(
        <button
          type="button"
          onClick={nueva}
          className="md:hidden fixed z-40 right-4 bottom-24 h-14 w-14 rounded-full bg-amber-500 text-white shadow-lg inline-flex items-center justify-center active:scale-95 transition"
          aria-label="Nota nueva"
          data-testid="cuaderno-nueva-flotante"
        >
          <SquarePen className="w-6 h-6" />
        </button>,
        document.body,
      )}
    </div>
  );
}

function Carpeta({ activa, onClick, children }: { activa: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={`h-8 px-3 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap transition ${activa ? "bg-amber-500 text-white" : "bg-muted/70 hover:bg-muted"}`}
    >
      {children}
    </button>
  );
}

/** `deAqui`: tiene algo que el servidor todavía no tiene (o que no aceptó, y entonces se dice por qué). */
function FilaNota({ n, activa, alAbrir, conCarpeta, deAqui }: { n: NotaResumen; activa: boolean; alAbrir: () => void; conCarpeta: boolean; deAqui?: SinEnviar }) {
  return (
    <li>
      <button
        type="button"
        onClick={alAbrir}
        className={`w-full text-left px-4 py-3 transition ${activa ? "bg-amber-500/15" : "hover:bg-muted/50 active:bg-muted"}`}
        data-testid="cuaderno-tarjeta"
      >
        <span className="flex items-center gap-1.5">
          <span className="font-semibold text-[16px] leading-snug truncate flex-1 min-w-0">{n.titulo || "Nota nueva"}</span>
          {deAqui && <CloudOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-label="Todavía sin guardar en tu cuenta" />}
          {n.fijada && <Pin className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-label="Fijada" />}
        </span>
        <span className="block text-[14px] text-muted-foreground truncate mt-0.5">
          <span className="text-foreground/75">{cuandoCorto(n.actualizada)}</span>
          {"  "}
          {n.extracto || "Sin más texto"}
        </span>
        {deAqui?.porque && <span className="block text-[13px] leading-snug text-amber-700 dark:text-amber-300 mt-0.5">No se guardó. {deAqui.porque}</span>}
        {conCarpeta && n.materiaTitulo && (
          <span className="mt-1 inline-flex items-center gap-1 text-[12px] text-muted-foreground max-w-full">
            <Folder className="w-3 h-3 shrink-0" /> <span className="truncate">{n.materiaTitulo}</span>
          </span>
        )}
      </button>
    </li>
  );
}

function SinNota() {
  return (
    <div className="notas-papel rounded-2xl border p-10 text-center text-muted-foreground hidden md:block">
      <NotebookPen className="w-10 h-10 mx-auto text-amber-500/70" />
      <p className="mt-3">Elige una nota o toca el lápiz para escribir una nueva.</p>
      <p className="text-sm mt-2">Escribe una cita como Juan 3:16 y se vuelve un enlace a la Biblia.</p>
    </div>
  );
}

function NotaAbierta({
  id, deAqui, alCerrar, alCrear, alCambiar, alAbrirCita,
}: { id: number | null; deAqui?: NotaCompleta; alCerrar: () => void; alCrear: (r: NotaCompleta) => void; alCambiar: (r: NotaCompleta) => void; alAbrirCita?: AlAbrirCita }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const intentar = useIntentar();
  const { pedir: pedirConfirmar, ventana } = useConfirmar();
  const q = useNota(id);
  const [etiquetas, setEtiquetas] = useState(false);
  // la que se está escribiendo: si otro equipo la cambió o la eliminó, ya no es la que se abrió, sino la copia o la nueva con lo de aquí
  const [enEditor, setEnEditor] = useState<NotaEnCurso | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const sigueAqui = useRef(true);
  useEffect(() => {
    sigueAqui.current = true;
    return () => {
      sigueAqui.current = false;
    };
  }, []);
  // (si no llegó, se puede seguir en lo que quedó de ella en este equipo)
  const [quedo, setQuedo] = useLaDeAqui(q, (x) => x.id === id, id != null);
  const n = deAqui ?? q.data ?? quedo;
  const soloAqui = useSinEnviar().some((x) => !x.id && !!n && mismaNota(x, n));
  const volver = (
    <button type="button" onClick={alCerrar} className="h-9 pl-1 pr-2 rounded-full inline-flex items-center text-[16px] text-amber-600 dark:text-amber-400 hover:bg-amber-500/10" data-testid="cuaderno-cerrar-nota">
      <ChevronLeft className="w-6 h-6 -ml-0.5" /> Notas
    </button>
  );
  if (!n) return <div>{volver}{q.isLoading ? <p className="notas-papel rounded-2xl border p-6 text-sm text-muted-foreground">Abriendo la nota…</p> : <NoLlego q={q} />}</div>;
  // (la eliminaron en otro equipo con algo escrito aquí: se sigue escribiendo, y al mandarlo queda como una nota nueva)
  const borrada = !!n.borrada && (!enEditor || enEditor.quieta);

  /** Si mientras se esperaba se abrió otra, esa no se cierra. */
  const cerrar = () => {
    if (sigueAqui.current) alCerrar();
  };
  const refrescar = async (r?: NotaCompleta) => {
    if (r) {
      enEditor?.donde.llega(r);
      qc.setQueryData(["cuaderno", "nota", r.id], (v: NotaCompleta | undefined) => (v ? conLoDe(v, r) : r));
      alCambiar(r);
    }
    await qc.invalidateQueries({ queryKey: ["cuaderno", "lista"] });
  };
  /** Cambia algo de la que se ve sin escribir en ella (si todavía no tiene su número en la cuenta, espera a que llegue). */
  const cambiarla = async (que: (suya: NotaCompleta) => Parameters<typeof cambiarNota>[1]) => {
    if (enEditor && !enEditor.nota.id) await enEditor.alDia();
    const suya = enEditor?.donde.nota ?? n;
    if (!suya.id) throw new Error("Esta nota todavía no llegó a tu cuenta. Inténtalo cuando vuelva la conexión.");
    await refrescar(await cambiarNota(suya.id, que(suya)));
  };
  const fijar = () => intentar(() => cambiarla((suya) => ({ fijada: !suya.fijada })));
  /** Se elimina la que se ve, con lo último que se escribió: si después se recupera, está todo. */
  const aLaPapelera = () =>
    intentar(async () => {
      setEliminando(true);
      try {
        const llego = enEditor ? await enEditor.alDia() : true;
        const { nota: suya, porque } = enEditor ? enEditor.donde.foto() : { nota: n, porque: null };
        const eliminar = async () => {
          const suya = enEditor?.donde.nota ?? n;
          if (suya.id) await borrarNota(suya.id);
          if (enEditor) escritorio.olvidar(enEditor.donde);
          quitarDeLaPagina(suya);
          toast(suya.id ? { title: "La nota está en Eliminadas", description: "Puedes recuperarla durante 30 días." } : { title: "Nota eliminada" });
          cerrar();
          await refrescar();
        };
        if (llego) return await eliminar();
        if (suya.id && !porque) throw new Error("Lo último que escribiste todavía no llegó a tu cuenta. Elimínala cuando vuelva la conexión.");
        pedirConfirmar({
          titulo: "¿Eliminar esta nota?",
          detalle: suya.id ? "Lo último que escribiste no se pudo guardar y se perdería. Lo demás lo puedes recuperar durante 30 días." : "Está solo en este equipo: si la eliminas, no se puede recuperar.",
          boton: "Eliminar",
          accion: () =>
            void intentar(async () => {
              await enEditor?.alDia(); // (pudo llegar mientras se leía la pregunta: así va a Eliminadas)
              await eliminar();
            }),
        });
      } finally {
        setEliminando(false);
      }
    });
  const restaurar = () =>
    intentar(async () => {
      const r = await restaurarNota(n.id);
      escritorio.recuperada(r.id);
      qc.setQueryData(["cuaderno", "nota", r.id], r);
      void qc.invalidateQueries({ queryKey: ["cuaderno", "leccion"] });
      toast({ title: "Nota recuperada" });
      await refrescar(r);
    });
  const borrarDelTodo = () =>
    pedirConfirmar({
      titulo: "¿Borrar esta nota para siempre?",
      detalle: "No se puede deshacer.",
      boton: "Borrar para siempre",
      accion: () =>
        intentar(async () => {
          await borrarNota(n.id, true);
          cerrar();
          qc.removeQueries({ queryKey: ["cuaderno", "nota", n.id] });
          await refrescar();
        }),
    });

  return (
    <div className="notas-papel rounded-2xl border px-3 pb-3 pt-2 sm:px-5 sm:pb-5" data-testid="cuaderno-nota">
      {ventana}
      <div className="flex items-center gap-0.5 -mx-1">
        {/* salir de la nota: se guarda sola, así que solo vuelve a la lista */}
        {volver}
        <span className="flex-1" />
        {n.leccionId && (
          <Link href={`/academia/leccion/${n.leccionId}`} data-testid="cuaderno-ir-leccion">
            <span className="h-9 px-2 rounded-full inline-flex items-center gap-1 text-sm text-amber-600 dark:text-amber-400 hover:bg-amber-500/10">
              <BookOpen className="w-4 h-4" /> <span className="hidden sm:inline">Ir a la lección</span>
            </span>
          </Link>
        )}
        {borrada ? (
          <>
            <Button variant="ghost" size="sm" className="text-amber-700 dark:text-amber-300" onClick={restaurar} data-testid="cuaderno-restaurar"><RotateCcw className="w-4 h-4 mr-1" /> Recuperar</Button>
            <Button variant="ghost" size="sm" className="text-red-600" onClick={borrarDelTodo} data-testid="cuaderno-borrar-definitiva"><Trash2 className="w-4 h-4 mr-1" /> Borrar</Button>
          </>
        ) : (
          (!!n.id || soloAqui) && (
            <>
              <button
                type="button"
                onClick={fijar}
                disabled={eliminando}
                className={`h-9 w-9 rounded-full inline-flex items-center justify-center hover:bg-amber-500/10 ${n.fijada ? "text-amber-500" : "text-amber-600/80 dark:text-amber-400/80"}`}
                aria-label={n.fijada ? "Quitar de arriba" : "Fijar arriba"}
                title={n.fijada ? "Quitar de arriba" : "Fijar arriba"}
                data-testid="cuaderno-fijar"
              >
                {n.fijada ? <PinOff className="w-[18px] h-[18px]" /> : <Pin className="w-[18px] h-[18px]" />}
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" disabled={eliminando} className="h-9 w-9 rounded-full inline-flex items-center justify-center text-amber-600 dark:text-amber-400 hover:bg-amber-500/10" aria-label="Más" title="Más" data-testid="cuaderno-mas">
                    {eliminando ? <Loader2 className="w-5 h-5 animate-spin" /> : <Ellipsis className="w-5 h-5" />}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="notas-sistema w-56">
                  <DropdownMenuItem onSelect={fijar}>{n.fijada ? <><PinOff className="w-4 h-4 mr-2" /> Quitar de arriba</> : <><Pin className="w-4 h-4 mr-2" /> Fijar arriba</>}</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setEtiquetas(true)} data-testid="cuaderno-etiquetas"><Tag className="w-4 h-4 mr-2" /> Etiquetas</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={aLaPapelera} className="text-red-600 focus:text-red-600" data-testid="cuaderno-papelera"><Trash2 className="w-4 h-4 mr-2" /> Eliminar</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )
        )}
      </div>
      {borrada ? (
        <div className="opacity-80 select-text">
          <p className="text-sm text-amber-700 dark:text-amber-300 mt-2">Esta nota está en Eliminadas: recupérala para seguir escribiendo.</p>
          <EditorNota key={`${n.id}-${n.version}-p`} nota={n} alAbrirCita={alAbrirCita} soloLeer />
        </div>
      ) : (
        // (mientras se elimina no se escribe en ella: se perdería)
        <div inert={eliminando} className={eliminando ? "opacity-50" : ""}>
          <EditorNota
            nota={n}
            alAbrir={setEnEditor}
            alAbrirCita={alAbrirCita}
            // (la nueva ya existe, o lo de aquí quedó como otra nota: una copia)
            alGuardar={(r) => (r.id !== id ? alCrear(r) : quedo && setQuedo(r))}
          />
        </div>
      )}
      {!borrada && n.etiquetas.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
          {n.etiquetas.map((e) => <span key={e} className="px-2 py-0.5 rounded-full bg-muted">#{e}</span>)}
        </div>
      )}
      <VentanaEtiquetas etiquetas={n.etiquetas} abierta={etiquetas} alCerrar={() => setEtiquetas(false)} cambiar={(f) => cambiarla((suya) => ({ etiquetas: f(suya.etiquetas) }))} />
    </div>
  );
}

/** Las etiquetas de una nota, en una ventana aparte (opcional: el cuaderno no las pide). */
function VentanaEtiquetas({ etiquetas, abierta, alCerrar, cambiar }: { etiquetas: string[]; abierta: boolean; alCerrar: () => void; cambiar: (f: (ya: string[]) => string[]) => Promise<void> }) {
  const [texto, setTexto] = useState("");
  const intentar = useIntentar();
  // una por una: cada cambio parte de lo que dejó el anterior, aunque la señal tarde
  const fila = useRef<Promise<unknown>>(Promise.resolve());
  const enFila = (f: (ya: string[]) => string[], siFalla?: () => void) => {
    fila.current = fila.current.then(() =>
      intentar(() =>
        cambiar(f).catch((e) => {
          siFalla?.();
          throw e;
        }),
      ),
    );
  };
  const agregar = () => {
    const t = texto.trim();
    if (!t) return;
    setTexto("");
    enFila((ya) => [...ya, t], () => setTexto((x) => x || t));
  };
  const quitar = (t: string) => enFila((ya) => ya.filter((x) => x !== t));
  return (
    <Dialog open={abierta} onOpenChange={(v) => !v && alCerrar()}>
      <DialogContent className="notas-sistema w-[calc(100vw-1.5rem)] max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle>Etiquetas</DialogTitle>
          <DialogDescription>Para encontrar tus notas por tema. Son opcionales.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-1.5">
          {etiquetas.length ? (
            etiquetas.map((e) => (
              <span key={e} className="pl-2.5 pr-1 py-1 rounded-full bg-muted inline-flex items-center gap-1 text-sm">
                #{e}
                <button type="button" onClick={() => quitar(e)} className="p-0.5 rounded-full hover:bg-background" aria-label={`Quitar la etiqueta ${e}`}><ChevronDown className="w-3.5 h-3.5" /></button>
              </span>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Esta nota no tiene etiquetas.</p>
          )}
        </div>
        <div className="flex gap-2">
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value.slice(0, 32))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                agregar();
              }
            }}
            placeholder="Nueva etiqueta"
            className="flex-1 min-w-0 h-10 rounded-xl bg-muted/70 px-3 text-[16px] outline-none focus:ring-2 focus:ring-amber-500/40"
            aria-label="Nueva etiqueta"
            data-testid="cuaderno-etiqueta"
          />
          <Button onClick={agregar} disabled={!texto.trim()} className="h-10 bg-amber-500 hover:bg-amber-600 text-white">Agregar</Button>
        </div>
        <Button variant="ghost" onClick={alCerrar} className="text-amber-700 dark:text-amber-300">Listo</Button>
      </DialogContent>
    </Dialog>
  );
}

function VistaResaltados() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const intentar = useIntentar();
  const q = useResaltados();
  const grupos = useMemo(() => {
    const m = new Map<string, { titulo: string; materia: string | null; leccionId: string; items: ResaltadoLeccion[] }>();
    for (const r of q.data ?? []) {
      const g = m.get(r.leccionId) ?? { titulo: r.leccionTitulo ?? r.leccionId, materia: r.materiaTitulo, leccionId: r.leccionId, items: [] };
      g.items.push(r);
      m.set(r.leccionId, g);
    }
    return [...m.values()];
  }, [q.data]);
  if (q.isLoading) return <div className="notas-papel rounded-2xl border p-6 text-sm text-muted-foreground">Cargando tus resaltados…</div>;
  if (!q.data) return <NoLlego q={q} />;
  if (!grupos.length)
    return (
      <div className="notas-papel rounded-2xl border p-6 text-sm text-muted-foreground" data-testid="cuaderno-resaltados-vacio">
        Todavía no resaltaste nada. En una lección, selecciona un texto con el dedo o el mouse y elige un color.
      </div>
    );
  const pasar = (r: ResaltadoLeccion) =>
    intentar(async () => {
      const { leccionId, leccionTitulo } = r, titulo = leccionTitulo ?? leccionId;
      const n = escritorio.sumarALeccion(notaNueva({ leccionId, leccionTitulo, titulo }), [bloque("resaltado", r.texto, { color: r.color, fuente: { tipo: "leccion", id: leccionId, titulo } })]);
      const llego = await n.alDia();
      toast({ title: "Pasado a tu nota de la lección", description: llego ? titulo : quedoAqui(n) });
      await qc.invalidateQueries({ queryKey: ["cuaderno"] });
    });
  const quitar = (r: ResaltadoLeccion) =>
    intentar(async () => {
      await borrarResaltado(r.id);
      await qc.invalidateQueries({ queryKey: ["cuaderno"] });
    });
  return (
    <div className="space-y-4" data-testid="cuaderno-resaltados">
      {grupos.map((g) => (
        <div key={g.leccionId} className="notas-papel rounded-2xl border p-4">
          <p className="font-semibold"><Link href={`/academia/leccion/${g.leccionId}`} className="hover:underline">{g.titulo}</Link></p>
          {g.materia && <p className="text-xs text-muted-foreground mb-2">{g.materia}</p>}
          <ul className="space-y-2">
            {g.items.map((r) => (
              <li key={r.id} className="flex items-start gap-2">
                <p className={`flex-1 rounded-lg px-2 py-1 text-[15px] leading-7 ${fondoDeColor(r.color)}`}>{r.texto}</p>
                <Button variant="ghost" size="sm" onClick={() => pasar(r)} title="Pasar a mi nota de la lección" aria-label="Pasar a mi nota de la lección"><NotebookPen className="w-4 h-4" /></Button>
                <Button variant="ghost" size="sm" onClick={() => quitar(r)} title="Quitar el resaltado" aria-label="Quitar el resaltado"><Trash2 className="w-4 h-4" /></Button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

type NotaBiblia = { id: number; book: string; chapter: number; verse: number; content: string };
type ResaltadoBiblia = { id: number; book: string; chapter: number; verseStart: number; verseEnd: number; color: string; note: string | null };

function VistaBiblia({ alAbrirCita }: { alAbrirCita?: AlAbrirCita }) {
  const notas = useQuery<NotaBiblia[]>({ queryKey: ["/api/bible/notes", "todas"], queryFn: () => pedir("GET", "/api/bible/notes"), retry: reintentar });
  const res = useQuery<ResaltadoBiblia[]>({ queryKey: ["/api/bible/highlights", "todos"], queryFn: () => pedir("GET", "/api/bible/highlights"), retry: reintentar });
  const items = useMemo(() => {
    const out: { clave: string; cita: Cita; texto: string; color?: string }[] = [];
    for (const n of notas.data ?? []) out.push({ clave: `n${n.id}`, cita: { libro: n.book, capitulo: n.chapter, desde: n.verse, hasta: n.verse }, texto: n.content });
    for (const h of res.data ?? []) out.push({ clave: `h${h.id}`, cita: { libro: h.book, capitulo: h.chapter, desde: h.verseStart, hasta: h.verseEnd }, texto: h.note ?? "", color: h.color });
    return out.sort((a, b) => a.cita.libro.localeCompare(b.cita.libro) || a.cita.capitulo - b.cita.capitulo || a.cita.desde - b.cita.desde);
  }, [notas.data, res.data]);
  if (notas.isLoading || res.isLoading) return <div className="notas-papel rounded-2xl border p-6 text-sm text-muted-foreground">Cargando lo de la Biblia…</div>;
  if ([notas.error, res.error].some((e) => e instanceof ErrorCuaderno && (e.status === 401 || e.status === 403)))
    return <div className="notas-papel rounded-2xl border p-6 text-sm text-muted-foreground">Las notas y los resaltados de la Biblia se guardan cuando tu cuenta está aprobada.</div>;
  if (!notas.data || !res.data) return <NoLlego q={{ error: notas.error ?? res.error, refetch: () => { void notas.refetch(); void res.refetch(); } }} />;
  if (!items.length)
    return (
      <div className="notas-papel rounded-2xl border p-6 text-sm text-muted-foreground" data-testid="cuaderno-biblia-vacio">
        Todavía no resaltaste ni anotaste versículos. En la Biblioteca, toca un versículo para resaltarlo o escribir una nota: aparecerá aquí.
      </div>
    );
  return (
    <ul className="notas-papel rounded-2xl border divide-y divide-border/70 overflow-hidden" data-testid="cuaderno-biblia">
      {items.map((x) => (
        <li key={x.clave} className="p-3 flex items-start gap-3">
          <span className="w-2 self-stretch rounded-full shrink-0" style={{ background: x.color ?? "transparent", border: x.color ? undefined : "1px solid currentColor", opacity: x.color ? 1 : 0.2 }} aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm">{citaVisible(x.cita)}</p>
            {x.texto ? <p className="text-[15px] leading-7 whitespace-pre-wrap">{x.texto}</p> : <p className="text-sm text-muted-foreground">Resaltado</p>}
          </div>
          {alAbrirCita ? (
            <Button variant="ghost" size="sm" onClick={() => alAbrirCita(x.cita)}>Abrir</Button>
          ) : (
            <a href={`/biblioteca?libro=${encodeURIComponent(x.cita.libro)}&cap=${x.cita.capitulo}`}><Button variant="ghost" size="sm">Abrir</Button></a>
          )}
        </li>
      ))}
    </ul>
  );
}
