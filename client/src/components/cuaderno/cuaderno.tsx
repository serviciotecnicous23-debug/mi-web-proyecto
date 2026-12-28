// El cuaderno entero: las carpetas (todas, fijadas, cada materia, las etiquetas y las eliminadas), la búsqueda, las notas agrupadas
// por fecha (Hoy, Ayer, Últimos 7 días…) y el botón para escribir una nota nueva, que se abre al instante con su título y su texto (se
// crea con lo primero que se escribe). También los resaltados de las lecciones y lo que se guardó en la Biblia. Es el mismo en la
// academia (/academia/cuaderno) y en la Biblioteca (pestaña «Cuaderno»), con los colores de cada una. En el teléfono, la nota abierta
// ocupa toda la pantalla y las herramientas quedan junto al teclado; en la computadora va al lado de la lista (28-dic-2026).
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, ChevronLeft, CloudOff, Ellipsis, Highlighter, Loader2, NotebookPen, PenLine, Pin, PinOff, RotateCcw, Search, Share2, SquarePen, Tag, Trash2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { loginUrl } from "@/lib/login-redirect";
import { trasCerrarCapa } from "@/lib/navegacion";
import { useConfirmar } from "@/components/confirmar";
import { Ventana } from "@/components/academia/salon/ventana";
import { LIMITES, grupoDeFecha, mismaNota, paraBuscar, paraCompartir, textoPlano, type ColorCuaderno, type NotaCompleta, type NotaResumen, type ResaltadoLeccion } from "@shared/cuaderno";
import { citaVisible, type Cita } from "@shared/citas";
import {
  ErrorCuaderno, borrarNota, cambiarNota, pedir, reintentar, restaurarNota, useCuaderno, useResaltados, type FiltrosCuaderno,
} from "./api";
import { EditorNota } from "./editor";
import { escritorio, quitarDeLaPagina, useLaDeAqui, useSinEnviar } from "./escritorio";
import { notaNueva, type NotaEnCurso, type SinEnviar } from "./guardado";
import { NoLlego, useIntentar } from "./no-llego";
import { Colores, HojaEntera, Marcado, Segmentos, deLaPagina, enTelefono, nivelDe, type Modo } from "./piezas";
import { VentanaResaltado } from "./resaltado";
import type { AlAbrirCita } from "./texto";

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

/** Cuándo se borra sola una nota eliminada. */
function seBorra(desde: string) {
  // (el reloj de este equipo puede ir atrasado: nunca más de los días que hay)
  const dias = Math.min(LIMITES.papelera, Math.ceil((new Date(desde).getTime() + LIMITES.papelera * 86_400_000 - Date.now()) / 86_400_000));
  return dias < 1 ? "Se borra hoy" : dias === 1 ? "Se borra mañana" : `Se borra en ${dias} días`;
}

/** Los colores de una ventana aparte: en la Biblioteca, los del sitio. */
const colorVentana = (modo: Modo) => (modo === "biblioteca" ? "pa-sitio cu-tono" : undefined);

/** Los cambios de cada nota que no son escribir (color, etiquetas, fijarla), uno detrás de otro: cada uno parte de lo que dejó el
 *  anterior, aunque la señal tarde y mientras tanto se cierre la ventana o la nota. */
const filas = new Map<unknown, Promise<unknown>>();
function enFila(nota: unknown, hacer: () => Promise<unknown>) {
  const p = (filas.get(nota) ?? Promise.resolve()).then(hacer);
  filas.set(nota, p);
  void p.finally(() => filas.get(nota) === p && filas.delete(nota));
}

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
}: { modo: Modo; alAbrirCita?: AlAbrirCita; notaInicial?: number | null; nuevaAlAbrir?: boolean }) {
  const qc = useQueryClient();
  const [vista, setVista] = useState<Vista>("notas");
  const [buscar, setBuscar] = useState("");
  const [q, setQ] = useState("");
  const [filtros, setFiltros] = useState<FiltrosCuaderno>({ vista: "todas" });
  const [sel, setSel] = useState<Seleccion>(notaInicial ?? (nuevaAlAbrir ? "de-aqui" : null));
  const [deAqui, setDeAqui] = useState(() => notaNueva());
  // cada vez que se abre una nota, todo nuevo; cuando la nota nueva se crea, sigue el mismo editor (no se pierde lo que se escribe)
  const [apertura, setApertura] = useState(0);
  // en el teléfono, la nota va en toda la pantalla: se decide al abrirla (si se gira, no se vuelve a armar lo que se escribe)
  const [entera, setEntera] = useState(enTelefono);
  const alAbrirOtra = () => {
    setEntera(enTelefono());
    setApertura((x) => x + 1);
  };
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
      alAbrirOtra();
    }
    laInicial.current = notaInicial;
  }, [notaInicial]);

  const abierta = sel === "de-aqui" ? deAqui.id || deAqui.clave : sel;
  const abrirDeAqui = (n: NotaCompleta) => {
    setDeAqui(n);
    setSel("de-aqui");
    alAbrirOtra();
  };
  const abrir = (n: NotaResumen) => {
    if (n.id === abierta) return;
    const conAlgo = sinEnviar.find((x) => mismaNota(x, n));
    if (conAlgo) return abrirDeAqui(conLoDe(conAlgo, n));
    setSel(n.id);
    alAbrirOtra();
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
  const buscando = !!q || filtros.vista !== "todas" || !!filtros.materia || !!filtros.etiqueta;
  // (sin nada todavía, ni la búsqueda ni las carpetas sirven: solo distraen de empezar)
  const sinEstrenar = !!lista.data && !cuantas && !buscando && !buscar && !lista.data.enPapelera;

  // el lápiz que acompaña al bajar, solo cuando el botón de arriba ya no se ve
  const [boton, setBoton] = useState<HTMLButtonElement | null>(null);
  const [seVe, setSeVe] = useState(true);
  useEffect(() => {
    if (!boton) return;
    const o = new IntersectionObserver(([e]) => setSeVe(e.isIntersecting), { rootMargin: "-64px 0px 0px" });
    o.observe(boton);
    return () => o.disconnect();
  }, [boton]);

  const sinSesion = lista.error?.status === 401;
  const portada = modo === "academia" && (
    <header className="sa-hero cu-portada" data-breve={(!sinEstrenar && !sinSesion) || undefined}>
      <div>
        <h1 tabIndex={-1}>Mi cuaderno</h1>
        <p>Tus notas, tus resaltados y lo que guardas de la Biblia. Solo tú lo ves, y se guarda solo.</p>
      </div>
      {!sinSesion && <button ref={setBoton} type="button" onClick={nueva} className="campus-cta" data-testid="cuaderno-nueva"><SquarePen aria-hidden /> <span>Nota nueva</span></button>}
    </header>
  );
  if (sinSesion) {
    return (
      <div className="cu">
        {portada}
        <div className="cu-vacio" data-testid="cuaderno-sin-sesion">
          <i aria-hidden="true"><NotebookPen /></i>
          <p>Entra con tu cuenta para usar tu cuaderno: tus notas se guardan y las ves en todos tus equipos.</p>
          <a href={loginUrl()} className="cu-boton mt-4">Entrar</a>
        </div>
      </div>
    );
  }

  const abiertaEntera = vista === "notas" && sel != null && entera;
  const alLado = vista === "notas" && !abiertaEntera;
  const laNota = (cerrar: () => void, abrirCita = alAbrirCita) => (
    <NotaAbierta
      key={apertura}
      modo={modo}
      id={sel === "de-aqui" ? null : sel}
      deAqui={sel === "de-aqui" ? deAqui : undefined}
      alCerrar={cerrar}
      alCrear={alCrear}
      alCambiar={(r) => setDeAqui((v) => (v.id === r.id ? conLoDe(v, r) : v))}
      alAbrirCita={abrirCita}
    />
  );
  return (
    <div className="cu" data-testid="cuaderno">
      {portada}
      <div className="cu-todo" data-vista={vista} data-al-lado={(alLado && sel != null) || undefined}>
        <div className="cu-lista">
          <div className="cu-arriba">
            <Segmentos
              nombre="Qué ver"
              opciones={[["notas", "Notas"], ["resaltados", "Resaltados"], ["biblia", "Biblia"]]}
              valor={vista}
              alElegir={(v) => {
                setVista(v);
                setSel(null);
              }}
              testId="cuaderno-vista"
            />
            {modo === "biblioteca" && (
              <button ref={setBoton} type="button" onClick={nueva} className="cu-boton cu-nueva" aria-label="Nota nueva" title="Nota nueva" data-testid="cuaderno-nueva"><SquarePen aria-hidden /></button>
            )}
          </div>

          {vista === "resaltados" && <VistaResaltados modo={modo} />}
          {vista === "biblia" && <VistaBiblia alAbrirCita={alAbrirCita} />}
          {vista === "notas" && (
            <>
              {!sinEstrenar && (
                <>
                  <div className="cu-buscar">
                    <Search aria-hidden="true" />
                    <input type="search" enterKeyHint="search" value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar en mis notas" aria-label="Buscar en mis notas" data-testid="cuaderno-buscar" />
                    {buscar && <button type="button" onClick={() => setBuscar("")} aria-label="Borrar la búsqueda"><X aria-hidden /></button>}
                  </div>
                  {/* las carpetas, en una fila que se desliza */}
                  <div className="cu-carpetas" role="group" aria-label="Carpetas">
                    <Carpeta activa={todas} onClick={() => setFiltros({ vista: "todas" })}>Todas</Carpeta>
                    <Carpeta activa={filtros.vista === "fijadas"} onClick={() => setFiltros({ vista: "fijadas" })}><Pin aria-hidden /> Fijadas</Carpeta>
                    {lista.data?.materias.map((m) => (
                      <Carpeta key={m.id} activa={filtros.materia === m.id} onClick={() => setFiltros({ vista: "todas", materia: m.id })}>
                        <span>{m.titulo}</span> <small>{m.notas}</small>
                      </Carpeta>
                    ))}
                    {lista.data?.etiquetas.map((e) => (
                      <Carpeta key={e} activa={filtros.etiqueta === e} onClick={() => setFiltros({ vista: "todas", etiqueta: e })}><span data-no-traducir>#{e}</span></Carpeta>
                    ))}
                    {!!lista.data?.enPapelera && (
                      <Carpeta activa={papelera} onClick={() => setFiltros({ vista: "papelera" })}><Trash2 aria-hidden /> <span>Eliminadas</span> <small>{lista.data.enPapelera}</small></Carpeta>
                    )}
                  </div>
                </>
              )}
              {papelera && <p className="cu-dice">Las notas eliminadas se borran solas a los 30 días. Abre una para recuperarla.</p>}

              <div className="cu-grupos" data-testid="cuaderno-lista">
                {lista.isLoading && <p className="cu-dice">Cargando tu cuaderno…</p>}
                {soloAqui.length > 0 && (
                  <section aria-label="Solo en este equipo" data-testid="cuaderno-solo-aqui">
                    <h2 className="cu-grupo">Solo en este equipo</h2>
                    {soloAqui.some((n) => !n.porque) && <p className="cu-dice mb-2">Se guardan solas en tu cuenta al volver la conexión.</p>}
                    <ul className="cu-notas">
                      {soloAqui.map((n) => (
                        <FilaNota key={n.clave ?? n.id} n={n} activa={abierta === (n.id || n.clave)} alAbrir={() => abierta !== (n.id || n.clave) && abrirDeAqui(n)} conCarpeta deAqui={n} />
                      ))}
                    </ul>
                  </section>
                )}
                {!lista.isLoading && !lista.data && <NoLlego q={lista} />}
                {lista.data && !cuantas && (
                  <div className="cu-vacio" data-testid="cuaderno-vacio">
                    {buscando ? (
                      <p>No hay notas aquí.</p>
                    ) : (
                      <>
                        <i aria-hidden="true"><PenLine /></i>
                        <strong>Aquí van a estar tus notas</strong>
                        <p>
                          {modo === "academia"
                            ? "Escribe la primera, o abre una lección: lo que resaltes o pases al cuaderno queda aquí."
                            : "Escribe la primera. Una cita como Juan 3:16 se vuelve un enlace a la Biblia."}
                        </p>
                      </>
                    )}
                  </div>
                )}
                {grupos.map(([g, ns]) => (
                  <section key={g} aria-label={g}>
                    <h2 className="cu-grupo">{g}</h2>
                    <ul className="cu-notas">
                      {ns.map((n) => {
                        const conAlgo = sinEnviar.find((x) => mismaNota(x, n));
                        return <FilaNota key={n.id} n={conAlgo ? { ...n, titulo: conAlgo.titulo, extracto: conAlgo.extracto } : n} activa={abierta === n.id} alAbrir={() => abrir(n)} conCarpeta={!filtros.materia} deAqui={conAlgo} />;
                      })}
                    </ul>
                  </section>
                ))}
                {!!cuantas && (
                  <p className="cu-cuantas" data-testid="cuaderno-cuantas">
                    {cuantas} {cuantas === 1 ? "nota" : "notas"}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* en la computadora, la nota elegida va al lado */}
        {alLado && (sel != null ? laNota(() => setSel(null)) : (
          <div className="cu-mesa cu-elige">
            <i aria-hidden="true"><NotebookPen /></i>
            <p>Elige una nota de la lista o escribe una nueva.</p>
            <p>Una cita como Juan 3:16 se vuelve un enlace a la Biblia.</p>
          </div>
        ))}
      </div>

      {abiertaEntera && (
        <HojaEntera modo={modo} nombre="Mi nota" alCerrar={() => setSel(null)}>
          {(cerrar) => laNota(cerrar, alAbrirCita && ((c) => {
            cerrar();
            trasCerrarCapa(() => alAbrirCita(c)); // («atrás» desde la Biblia vuelve al cuaderno, no a esta ventana)
          }))}
        </HojaEntera>
      )}
      {/* (en el body: la animación de la página no lo mueve de su lugar) */}
      {alLado && sel == null && createPortal(
        <div className={deLaPagina(modo)}>
          <button type="button" onClick={nueva} className="cu-lapiz" data-guardado={seVe || undefined} aria-label="Nota nueva" data-testid="cuaderno-nueva-flotante"><SquarePen aria-hidden /></button>
        </div>,
        document.body,
      )}
    </div>
  );
}

function Carpeta({ activa, onClick, children }: { activa: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} aria-pressed={activa}>{children}</button>;
}

/** `deAqui`: tiene algo que el servidor todavía no tiene (o que no aceptó, y entonces se dice por qué). */
function FilaNota({ n, activa, alAbrir, conCarpeta, deAqui }: { n: NotaResumen; activa: boolean; alAbrir: () => void; conCarpeta: boolean; deAqui?: SinEnviar }) {
  return (
    <li>
      <button type="button" onClick={alAbrir} className="cu-nota" data-color={n.color ?? undefined} data-de={nivelDe(n.materiaId)} data-abierta={activa || undefined} data-testid="cuaderno-tarjeta">
        <span className="cu-nota-t">
          {n.titulo ? <span data-no-traducir>{n.titulo}</span> : <span>Nota nueva</span>}
          {deAqui && <CloudOff aria-label="Todavía sin guardar en tu cuenta" />}
          {n.fijada && <Pin aria-label="Fijada" />}
        </span>
        {n.extracto ? <span className="cu-nota-x" data-no-traducir>{n.extracto}</span> : <span className="cu-nota-x">Sin más texto</span>}
        {deAqui?.porque && <span className="cu-nota-p">No se guardó. {deAqui.porque}</span>}
        <span className="cu-nota-pie">
          <span>{n.borrada ? seBorra(n.borrada) : cuandoCorto(n.actualizada)}</span>
          {conCarpeta && n.materiaTitulo && <span>{n.materiaTitulo}</span>}
        </span>
      </button>
    </li>
  );
}

function NotaAbierta({
  modo, id, deAqui, alCerrar, alCrear, alCambiar, alAbrirCita,
}: { modo: Modo; id: number | null; deAqui?: NotaCompleta; alCerrar: () => void; alCrear: (r: NotaCompleta) => void; alCambiar: (r: NotaCompleta) => void; alAbrirCita?: AlAbrirCita }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const intentar = useIntentar();
  const { pedir: pedirConfirmar, ventana } = useConfirmar();
  const q = useNota(id);
  const [opciones, setOpciones] = useState(false);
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
    <button type="button" onClick={alCerrar} className="cu-volver" data-testid="cuaderno-cerrar-nota"><ChevronLeft aria-hidden /> <span>Notas</span></button>
  );
  if (!n)
    return (
      <div className="cu-mesa">
        <div className="cu-cab">{volver}</div>
        <div className="cu-papel">{q.isLoading ? <p className="cu-dice">Abriendo la nota…</p> : <NoLlego q={q} />}</div>
      </div>
    );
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
  const cambiarEnFila = (que: Parameters<typeof cambiarla>[0], siFalla?: () => void) =>
    enFila(n.id || enEditor, () => intentar(() => cambiarla(que).catch((e) => {
      siFalla?.();
      throw e;
    })));
  const fijar = () => cambiarEnFila((suya) => ({ fijada: !suya.fijada }));
  /** La hoja de compartir del teléfono; donde no hay, se copia. */
  const compartir = () => {
    const suya = enEditor?.donde.nota ?? n;
    const text = paraCompartir(suya);
    if (navigator.share) return void navigator.share({ title: suya.titulo || undefined, text }).catch(() => undefined); // (la cerró)
    void intentar(async () => {
      await navigator.clipboard.writeText(text);
      toast({ title: "Nota copiada", description: "Pégala donde quieras." });
    });
  };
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

  const arriba = (estado: React.ReactNode) => (
    <>
      <div className="cu-cab">
        {/* salir de la nota: se guarda sola, así que solo vuelve a la lista */}
        {volver}
        {estado ?? <span className="flex-1" />}
        {borrada ? (
          <>
            <button type="button" className="cu-boton" data-suave="" onClick={() => void restaurar()} data-testid="cuaderno-restaurar"><RotateCcw aria-hidden /> <span>Recuperar</span></button>
            <button type="button" className="cu-icono" data-quitar="" onClick={borrarDelTodo} aria-label="Borrar para siempre" title="Borrar para siempre" data-testid="cuaderno-borrar-definitiva"><Trash2 aria-hidden /></button>
          </>
        ) : !!n.id || soloAqui ? (
          <>
            <button type="button" className="cu-icono" data-fijada={n.fijada || undefined} onClick={fijar} disabled={eliminando} aria-label={n.fijada ? "Quitar de arriba" : "Fijar arriba"} title={n.fijada ? "Quitar de arriba" : "Fijar arriba"} data-testid="cuaderno-fijar">
              {n.fijada ? <PinOff aria-hidden /> : <Pin aria-hidden />}
            </button>
            <button type="button" className="cu-icono" onClick={() => setOpciones(true)} disabled={eliminando} aria-label="Más" title="Más" aria-haspopup="dialog" data-testid="cuaderno-mas">
              {eliminando ? <Loader2 className="animate-spin" aria-hidden /> : <Ellipsis aria-hidden />}
            </button>
          </>
        ) : (
          <span className="w-[88px]" />
        )}
      </div>
      {borrada && <p className="cu-aviso">Esta nota está en Eliminadas: recupérala para seguir escribiendo.</p>}
    </>
  );
  const marbetes = n.etiquetas.length > 0 && <div className="cu-marbetes" data-no-traducir>{n.etiquetas.map((e) => <span key={e}>#{e}</span>)}</div>;
  return (
    <div className="cu-mesa" data-testid="cuaderno-nota">
      {ventana}
      {borrada ? (
        <EditorNota key={`${n.id}-${n.version}-p`} nota={n} cabecera={arriba} alPie={marbetes} alAbrirCita={alAbrirCita} soloLeer />
      ) : (
        <EditorNota
          nota={n}
          cabecera={arriba}
          alPie={marbetes}
          quieta={eliminando}
          empezar={!!deAqui && !deAqui.id && !deAqui.titulo && !deAqui.extracto}
          alAbrir={setEnEditor}
          alAbrirCita={alAbrirCita}
          // (la nueva ya existe, o lo de aquí quedó como otra nota: una copia)
          alGuardar={(r) => (r.id !== id ? alCrear(r) : quedo && setQuedo(r))}
        />
      )}
      {opciones && (
        <OpcionesDeNota
          n={n}
          modo={modo}
          alCerrar={() => setOpciones(false)}
          colorear={(color) => cambiarEnFila((suya) => ({ color: suya.color === color ? null : color }))}
          etiquetar={(f, siFalla) => cambiarEnFila((suya) => ({ etiquetas: f(suya.etiquetas) }), siFalla)}
          compartir={compartir}
          eliminar={() => void aLaPapelera()}
        />
      )}
    </div>
  );
}

/** Todo lo que se le puede hacer a una nota sin escribir en ella: su color, sus etiquetas, compartirla y eliminarla. */
function OpcionesDeNota({ n, modo, alCerrar, colorear, etiquetar, compartir, eliminar }: {
  n: NotaCompleta; modo: Modo; alCerrar: () => void; colorear: (c: ColorCuaderno) => void; etiquetar: (f: (ya: string[]) => string[], siFalla?: () => void) => void; compartir: () => void; eliminar: () => void;
}) {
  const [texto, setTexto] = useState("");
  const agregar = () => {
    const t = texto.trim();
    if (!t) return;
    setTexto("");
    etiquetar((ya) => [...ya, t], () => setTexto((x) => x || t));
  };
  return (
    <Ventana titulo="Opciones de la nota" clase={colorVentana(modo)} testId="cuaderno-opciones" alCerrar={alCerrar}>
      {(v) => (
        <div className="cu cu-opciones">
          <section aria-label="Color">
            <h3>Color</h3>
            <Colores valor={n.color} nombre="Color de la nota" alElegir={colorear} testId="cuaderno-color" />
            {n.color && <p className="cu-dice">Toca el mismo color para quitarlo.</p>}
          </section>
          <section aria-label="Etiquetas" data-testid="cuaderno-etiquetas">
            <h3>Etiquetas</h3>
            {n.etiquetas.length > 0 ? (
              <div className="cu-marbetes">
                {n.etiquetas.map((e) => (
                  <button key={e} type="button" onClick={() => etiquetar((ya) => ya.filter((x) => x !== e))} aria-label={`Quitar la etiqueta ${e}`}><span data-no-traducir>#{e}</span> <X aria-hidden /></button>
                ))}
              </div>
            ) : (
              <p className="cu-dice">Para encontrar tus notas por tema: oración, familia, predicación…</p>
            )}
            <form
              className="cu-nueva-etiqueta"
              onSubmit={(e) => {
                e.preventDefault();
                agregar();
              }}
            >
              <Tag aria-hidden="true" />
              <input value={texto} onChange={(e) => setTexto(e.target.value.slice(0, LIMITES.etiqueta))} placeholder="Nueva etiqueta" aria-label="Nueva etiqueta" enterKeyHint="done" data-testid="cuaderno-etiqueta" />
              <button type="submit" className="cu-boton" disabled={!texto.trim()}>Agregar</button>
            </form>
          </section>
          <div className="cu-acciones">
            {/* (primero se comparte: la hoja del teléfono solo se abre dentro del mismo toque) */}
            <button type="button" onClick={() => { compartir(); v.cerrar(); }} data-testid="cuaderno-compartir"><Share2 aria-hidden /> <span>Compartir</span></button>
            <button type="button" data-quitar="" onClick={() => v.luego(eliminar)} data-testid="cuaderno-papelera"><Trash2 aria-hidden /> <span>Eliminar</span></button>
          </div>
        </div>
      )}
    </Ventana>
  );
}

function VistaResaltados({ modo }: { modo: Modo }) {
  const q = useResaltados();
  const [abierto, setAbierto] = useState<number | null>(null);
  const grupos = useMemo(() => {
    const m = new Map<string, ResaltadoLeccion[]>();
    for (const r of q.data ?? []) m.set(r.leccionId, [...(m.get(r.leccionId) ?? []), r]);
    return [...m.values()];
  }, [q.data]);
  if (q.isLoading) return <p className="cu-dice">Cargando tus resaltados…</p>;
  if (!q.data) return <NoLlego q={q} />;
  if (!grupos.length)
    return (
      <div className="cu-vacio" data-testid="cuaderno-resaltados-vacio">
        <i aria-hidden="true"><Highlighter /></i>
        <strong>Todavía no resaltaste nada</strong>
        <p>En una lección, selecciona un texto con el dedo o el mouse y elige un color.</p>
      </div>
    );
  const elAbierto = q.data.find((r) => r.id === abierto);
  return (
    <>
      <p className="cu-dice">Toca un resaltado para escribir lo que entendiste o volver a esa parte de la lección.</p>
      <div className="cu-tarjetas" data-testid="cuaderno-resaltados">
        {grupos.map((rs) => (
          <section key={rs[0].leccionId} className="cu-leccion">
            <header data-de={nivelDe(rs[0].materiaId)}>
              <h3><Link href={`/academia/leccion/${rs[0].leccionId}`}>{rs[0].leccionTitulo ?? rs[0].leccionId}</Link></h3>
              {rs[0].materiaTitulo && <p>{rs[0].materiaTitulo}</p>}
            </header>
            <ul className="cu-marcados">
              {rs.map((r) => <li key={r.id}><Marcado r={r} alTocar={() => setAbierto(r.id)} /></li>)}
            </ul>
          </section>
        ))}
      </div>
      {elAbierto && <VentanaResaltado key={elAbierto.id} r={elAbierto} clase={colorVentana(modo)} alCerrar={() => setAbierto(null)} />}
    </>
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
  if (notas.isLoading || res.isLoading) return <p className="cu-dice">Cargando lo de la Biblia…</p>;
  if ([notas.error, res.error].some((e) => e instanceof ErrorCuaderno && (e.status === 401 || e.status === 403)))
    return <div className="cu-vacio"><i aria-hidden="true"><BookOpen /></i><p>Las notas y los resaltados de la Biblia se guardan cuando tu cuenta está aprobada.</p></div>;
  if (!notas.data || !res.data) return <NoLlego q={{ error: notas.error ?? res.error, refetch: () => { void notas.refetch(); void res.refetch(); } }} />;
  if (!items.length)
    return (
      <div className="cu-vacio" data-testid="cuaderno-biblia-vacio">
        <i aria-hidden="true"><BookOpen /></i>
        <strong>Todavía no guardaste versículos</strong>
        <p>En la Biblioteca, toca un versículo para resaltarlo o escribir una nota: aparecerá aquí.</p>
      </div>
    );
  return (
    <>
      <p className="cu-dice">Lo que resaltaste y anotaste en la Biblia. Toca uno para abrir su capítulo.</p>
      <ul className="cu-tarjetas" data-testid="cuaderno-biblia">
        {items.map((x) => {
          const adentro = (
            <>
              <span className="cu-nota-t"><span>{citaVisible(x.cita)}</span></span>
              {x.texto ? <span className="cu-nota-x" data-entero="" data-no-traducir>{x.texto}</span> : <span className="cu-nota-x">Resaltado</span>}
            </>
          );
          const pinta = { className: "cu-nota", style: x.color ? ({ "--c": x.color } as React.CSSProperties) : undefined };
          return (
            <li key={x.clave}>
              {alAbrirCita
                ? <button type="button" {...pinta} onClick={() => alAbrirCita(x.cita)}>{adentro}</button>
                : <Link href={`/biblioteca?libro=${encodeURIComponent(x.cita.libro)}&cap=${x.cita.capitulo}`} {...pinta}>{adentro}</Link>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
