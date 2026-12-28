// El cuaderno dentro de una lección: al seleccionar un texto (con el dedo o el mouse) aparece una barra para
// resaltarlo en cinco colores, pasarlo al cuaderno o copiarlo; el botón «Cuaderno» abre la nota de esa lección: el título y
// el texto, sin elegir nada antes (si todavía no hay nota, se crea con lo primero que se escribe). Lo resaltado se ve
// pintado en la lección (marcas.tsx): al tocarlo se abre su ventana (resaltado.tsx). Como lo pasado al cuaderno, queda también en la
// nota de la lección: el aviso trae «Ver mi nota», que la abre justo en lo nuevo. Lo que se escribe y lo que se pasa al
// cuaderno queda enseguida en este equipo y, si no hay señal, se guarda solo al volver (escritorio.ts); resaltar la necesita.
// Con ?parrafo=<bloque> (desde el cuaderno), la lección baja hasta esa parte y la ilumina un momento.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, Copy, ExternalLink, Highlighter, NotebookPen, X } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ToastAction } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
import { bloque, type ColorCuaderno, type NotaCompleta, type ResaltadoLeccion } from "@shared/cuaderno";
import { useLoQueSeVe } from "@/components/academia/ventana-entera";
import { useDeVentana, type DeVentana } from "@/components/academia/salon/ventana";
import { resaltar, useCuadernoLeccion } from "./api";
import { NoLlego, quedoAqui } from "./no-llego";
import { EditorNota } from "./editor";
import { escritorio, useLaDeAqui } from "./escritorio";
import { notaNueva } from "./guardado";
import type { Marca } from "./marcas";
import { Colores, Marcado, Segmentos } from "./piezas";
import { VentanaResaltado } from "./resaltado";
import { seleccionExacta, vistaPrevia, type SeleccionExacta } from "./seleccion";

/** Los resaltados de la lección, por bloque (para pintarlos en el texto). */
export function useMarcasDeLeccion(leccionId: string, activo: boolean): Map<number, Marca[]> {
  const q = useCuadernoLeccion(leccionId, activo);
  return useMemo(() => {
    const m = new Map<number, Marca[]>();
    for (const r of q.data?.resaltados ?? []) m.set(r.bloque, [...(m.get(r.bloque) ?? []), { id: r.id, texto: r.texto, color: r.color, conNota: !!r.nota }]);
    return m;
  }, [q.data]);
}

type Seleccion = SeleccionExacta;

const esperar = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

export function CuadernoEnLeccion({ leccionId, leccionTitulo, contenedor, aparte = false }: {
  leccionId: string; leccionTitulo: string; contenedor: React.RefObject<HTMLElement | null>; /** Guarda el botón mientras se responde el repaso: ahí taparía las respuestas. */ aparte?: boolean;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [abierto, setAbierto] = useState(false);
  const q = useCuadernoLeccion(leccionId, true, abierto);
  const [pestana, setPestana] = useState<"nota" | "resaltados">("nota");
  const [sel, setSel] = useState<Seleccion | null>(null);
  const [tocado, setTocado] = useState<number | null>(null);
  const [alFinal, setAlFinal] = useState(false);
  const fin = useRef<HTMLDivElement | null>(null);
  const ocultar = useRef<number | null>(null);
  const tactil = useMemo(() => typeof window !== "undefined" && !!window.matchMedia?.("(pointer: coarse)").matches, []);
  const clave = ["cuaderno", "leccion", leccionId];
  const nota = q.data?.nota ?? null;
  const resaltados = q.data?.resaltados ?? [];
  // la nota de la lección todavía sin crear: el título es el de la lección y se crea con lo primero que se escriba
  const nueva = () => notaNueva({ leccionId, titulo: leccionTitulo, leccionTitulo });
  const borrador = useMemo(nueva, [leccionId, leccionTitulo, nota?.id]);
  // (si no llegó la del servidor, se puede seguir en lo que se escribió aquí sin señal)
  const [deAqui, setDeAqui] = useLaDeAqui(q, (n) => n.leccionId === leccionId, abierto);
  const laNota = q.data ? nota ?? borrador : deAqui;

  // lo seleccionado dentro del texto de la lección: el texto exacto de cada párrafo que toca (seleccion.ts)
  useEffect(() => {
    let t: number | null = null;
    const revisar = () => {
      const s = document.getSelection();
      const caja = contenedor.current;
      if (!s || s.isCollapsed || !s.rangeCount || !caja) {
        // al tocar la barra, la selección se pierde: la barra espera un momento
        if (ocultar.current == null) ocultar.current = window.setTimeout(() => {
          setSel(null);
          ocultar.current = null;
        }, 1500);
        return;
      }
      const nueva = seleccionExacta(s, caja);
      if (ocultar.current != null) {
        window.clearTimeout(ocultar.current);
        ocultar.current = null;
      }
      // una selección fuera del texto de la lección no deja viva la anterior
      setSel(nueva);
    };
    const alCambiar = () => {
      if (t) window.clearTimeout(t);
      t = window.setTimeout(revisar, 120);
    };
    document.addEventListener("selectionchange", alCambiar);
    return () => {
      document.removeEventListener("selectionchange", alCambiar);
      if (t) window.clearTimeout(t);
      if (ocultar.current) window.clearTimeout(ocultar.current);
    };
  }, [contenedor]);

  // tocar algo resaltado abre su ventana (si se está seleccionando, no)
  useEffect(() => {
    const alTocar = (e: MouseEvent) => {
      const marca = (e.target as Element | null)?.closest?.("mark[data-resaltado]");
      if (marca && contenedor.current?.contains(marca) && document.getSelection()?.isCollapsed !== false) setTocado(Number(marca.getAttribute("data-resaltado")));
    };
    document.addEventListener("click", alTocar);
    return () => document.removeEventListener("click", alTocar);
  }, [contenedor]);
  // desde el cuaderno: la parte de la lección de ese resaltado, a la vista y con luz un momento
  useEffect(() => {
    const parrafo = new URLSearchParams(window.location.search).get("parrafo");
    if (!parrafo || !/^-?\d{1,3}$/.test(parrafo)) return;
    // (después de pintar: arriba todavía se acomodan la portada y el maestro)
    const t = window.setTimeout(() => {
      const parte = contenedor.current?.querySelector(`[data-bloque="${parrafo}"]`);
      parte?.scrollIntoView({ block: "center" });
      parte?.classList.add("cu-destello");
    }, 450);
    return () => window.clearTimeout(t);
  }, [leccionId]);

  const terminar = () => {
    setSel(null);
    document.getSelection()?.removeAllRanges();
  };
  /** Abre el panel; si lo del servidor se pidió hace un rato, se pide otra vez (pudo cambiar en otro equipo). */
  const abrirPanel = () => {
    setAbierto(true);
    if (Date.now() - q.dataUpdatedAt > 20_000) void q.refetch();
  };
  /** Abre la nota de la lección y baja hasta lo último que se guardó. */
  const verNota = () => {
    setPestana("nota");
    setAlFinal(true);
    abrirPanel();
  };
  useEffect(() => {
    if (!abierto || !alFinal || !laNota) return;
    const t = window.setTimeout(() => {
      fin.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      setAlFinal(false);
    }, 350);
    return () => window.clearTimeout(t);
  }, [abierto, alFinal, laNota]);
  const avisoGuardado = (titulo: string, lo?: string) =>
    toast({
      title: titulo,
      description: lo ? `${lo} Quedó en tu nota de «${leccionTitulo}», en Mi cuaderno.` : `Quedó en tu nota de «${leccionTitulo}», en Mi cuaderno.`,
      // con un botón, el aviso dura más (los demás se cierran a los 5 segundos)
      duration: 10_000,
      action: <ToastAction altText="Ver mi nota" onClick={verNota} data-testid="cuaderno-ver-nota">Ver mi nota</ToastAction>,
    });
  const conservar = () => {
    if (ocultar.current != null) {
      window.clearTimeout(ocultar.current);
      ocultar.current = null;
    }
  };

  /** La nota de la lección quedó así en el servidor. */
  const alQuedar = (n: NotaCompleta) => qc.setQueryData(clave, (v: any) => v && { ...v, nota: n });
  const resaltarSel = async (color: ColorCuaderno) => {
    const s = sel;
    if (!s) return;
    terminar();
    // un resaltado por párrafo (el servidor guarda cada uno con su párrafo, para pintarlo en su lugar)
    const partes = s.partes.slice(0, 8);
    let hechos = 0;
    let ultimaNota: NotaCompleta | null = null;
    try {
      for (const p of partes) {
        if (hechos) await esperar(320);
        const { notaLeccion: notaDelServidor, ...r } = await resaltar({ leccionId, bloque: p.bloque, texto: p.texto.slice(0, 1200), color });
        if (notaDelServidor) alQuedar((ultimaNota = escritorio.guardada(notaDelServidor)));
        qc.setQueryData(clave, (v: any) => v && { ...v, resaltados: [...v.resaltados, r] });
        hechos++;
      }
      if (!q.data) void qc.invalidateQueries({ queryKey: clave });
      qc.invalidateQueries({ queryKey: ["cuaderno", "resaltados"] });
      if (ultimaNota) avisoGuardado(hechos > 1 ? `${hechos} párrafos resaltados y guardados en tu nota` : "Resaltado y guardado en tu nota");
      if (s.partes.length > partes.length) toast({ title: "Se resaltaron los primeros 8 párrafos", description: "Para más, resalta por partes." });
    } catch (e: any) {
      toast({ title: hechos ? `Se resaltaron ${hechos} párrafos, pero no todos` : "No se pudo resaltar", description: e?.message, variant: "destructive" });
      void qc.invalidateQueries({ queryKey: clave }); // (pudo quedar, y perderse la respuesta)
    }
  };
  const alCuaderno = async () => {
    const s = sel;
    if (!s) return;
    terminar();
    // el texto exacto, un bloque de cita por párrafo; la fuente (la lección) va en el último
    const bloques = s.partes.map((p, i) =>
      bloque("cita", p.texto.slice(0, 6000), i === s.partes.length - 1 ? { fuente: { tipo: "leccion", id: leccionId, titulo: leccionTitulo } } : {}),
    );
    const resumen = `«${vistaPrevia(s.texto, 90)}»`;
    const n = escritorio.sumarALeccion(nueva(), bloques);
    if (await n.alDia()) {
      alQuedar(n.donde.nota);
      return avisoGuardado(s.partes.length > 1 ? `Guardaste ${s.partes.length} párrafos en tu cuaderno` : "Guardado en tu cuaderno", resumen);
    }
    toast({
      title: "Agregado a tu nota",
      description: quedoAqui(n),
      duration: 10_000,
      action: <ToastAction altText="Ver mi nota" onClick={verNota} data-testid="cuaderno-ver-nota">Ver mi nota</ToastAction>,
    });
  };
  const copiar = async () => {
    const s = sel;
    if (!s) return;
    terminar();
    try {
      await navigator.clipboard.writeText(`${s.texto}\n— ${leccionTitulo}`);
      toast({ title: "Copiado", description: "Pégalo donde quieras." });
    } catch {
      toast({ title: "No se pudo copiar", variant: "destructive" });
    }
  };

  // la barra de lo seleccionado: junto al texto en la computadora; abajo, fija, en el teléfono (no tapa el menú del sistema)
  const estiloBarra: React.CSSProperties | undefined =
    sel && !tactil
      ? { left: Math.max(8, Math.min(window.innerWidth - 380, sel.rect.left + sel.rect.width / 2 - 186)), top: Math.max(8, sel.rect.top - 164) }
      : undefined;
  const elTocado = resaltados.find((r) => r.id === tocado);

  /** Lo de arriba del panel: volver a la lección, cómo va el guardado y qué se ve. */
  const arriba = (v: DeVentana) => (estado: React.ReactNode) => (
    <>
      <div className="cu-cab">
        <button type="button" onClick={v.cerrar} className="cu-volver" data-testid="cuaderno-volver-leccion"><ChevronLeft aria-hidden /> <span>Lección</span></button>
        {estado ?? <span className="flex-1" />}
        {nota
          ? <a href={`/academia/cuaderno?nota=${nota.id}`} onClick={v.ir(`/academia/cuaderno?nota=${nota.id}`)} className="cu-icono" aria-label="Abrirla en mi cuaderno" title="Abrirla en mi cuaderno"><ExternalLink aria-hidden /></a>
          : <span className="w-11" />}
      </div>
      <div className="cu-que">
        <Segmentos nombre="Qué ver" opciones={[["nota", "Mi nota"], ["resaltados", "Resaltados", resaltados.length]]} valor={pestana} alElegir={setPestana} testId="cuaderno-panel-ver" />
      </div>
    </>
  );

  return (
    <>
      {/* en el body: la animación de entrada de la página (transform) no la mueve de su lugar */}
      {sel && createPortal(
        <div className="sa cu cu-seleccion" data-dedo={tactil || undefined} style={estiloBarra} onPointerDown={conservar} onMouseDown={(e) => e.preventDefault()} role="toolbar" aria-label="Lo que seleccionaste" data-testid="cuaderno-barra-seleccion">
          {/* lo que se va a guardar, antes de tocar un botón */}
          <p data-testid="cuaderno-seleccion-vista">
            <i data-no-traducir>«{vistaPrevia(sel.texto)}»</i>
            <span className="whitespace-nowrap"> · {sel.palabras} {sel.palabras === 1 ? "palabra" : "palabras"}{sel.partes.length > 1 ? ` en ${sel.partes.length} párrafos` : ""}</span>
          </p>
          <Colores nombre="Resaltar" alElegir={(c) => void resaltarSel(c)} testId="cuaderno-resaltar" />
          <div>
            <button type="button" className="cu-pasar" onClick={() => void alCuaderno()} data-testid="cuaderno-al-cuaderno"><NotebookPen aria-hidden /> <span>Al cuaderno</span></button>
            <button type="button" className="cu-icono" onClick={() => void copiar()} aria-label="Copiar" title="Copiar"><Copy aria-hidden /></button>
            <button type="button" className="cu-icono" onClick={terminar} aria-label="Cerrar" title="Cerrar"><X aria-hidden /></button>
          </div>
        </div>,
        document.body,
      )}

      {/* (13-dic) en el teléfono, solo el dibujo: tapa mucho menos texto de la lección que el botón con el nombre */}
      {!sel && (
        <div className="cu cu-abrir" data-aparte={aparte || undefined}>
          <button type="button" onClick={abrirPanel} data-testid="cuaderno-abrir" aria-label="Abrir mi cuaderno de esta lección">
            <NotebookPen aria-hidden /> <span className="hidden md:inline">Cuaderno</span>
            {resaltados.length > 0 && <b>{resaltados.length}</b>}
          </button>
        </div>
      )}

      {abierto && (
        <Panel titulo={`Mi nota de la lección ${leccionTitulo}`} alCerrar={() => setAbierto(false)}>
          {(v) => (
            <>
              {pestana === "nota" && laNota && (
                <EditorNota
                  // la misma clave antes y después de crearse: no se pierde lo que se está escribiendo
                  key={`leccion-${leccionId}`}
                  nota={laNota}
                  cabecera={arriba(v)}
                  compacto
                  alPie={<div ref={fin} className="cu-dice mt-4">Se guarda sola mientras escribes. Selecciona texto de la lección para pasarlo aquí.</div>}
                  alGuardar={(r) => (q.data ? alQuedar(r) : setDeAqui(r))}
                />
              )}
              {!(pestana === "nota" && laNota) && (
                <>
                  {arriba(v)(null)}
                  <div className="cu-papel">
                    {q.isLoading ? <p className="cu-dice">Abriendo tu nota…</p>
                      : !q.data ? <NoLlego q={q} /> // (en blanco parecería que no hay nada)
                      : resaltados.length ? (
                        <ul className="cu-marcados" data-testid="cuaderno-panel-resaltados">
                          {resaltados.map((r) => <li key={r.id}><Marcado r={r} alTocar={() => setTocado(r.id)} /></li>)}
                        </ul>
                      ) : (
                        <div className="cu-vacio">
                          <i aria-hidden="true"><Highlighter /></i>
                          <strong>Todavía no resaltaste nada aquí</strong>
                          <p>Selecciona un texto de la lección con el dedo o el mouse y elige un color.</p>
                        </div>
                      )}
                  </div>
                </>
              )}
            </>
          )}
        </Panel>
      )}
      {elTocado && <VentanaResaltado key={elTocado.id} r={{ ...elTocado, leccionTitulo: elTocado.leccionTitulo ?? leccionTitulo }} enSuLeccion alCerrar={() => setTocado(null)} />}
    </>
  );
}

/** El panel de la lección: en el teléfono, toda la pantalla; en la computadora, a la derecha. Lo cierra también el botón atrás. */
function Panel({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: (v: DeVentana) => React.ReactNode }) {
  const v = useDeVentana(alCerrar);
  const caja = useLoQueSeVe();
  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) v.cerrar(); }}>
      <SheetContent side="right" className="sa cu cu-panel w-full sm:max-w-xl [&>button.absolute]:hidden" style={caja} aria-describedby={undefined} data-testid="cuaderno-panel">
        <SheetTitle className="sr-only">{titulo}</SheetTitle>
        {children(v)}
      </SheetContent>
    </Sheet>
  );
}
