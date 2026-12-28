// Las prácticas finales que no llegaron a 100 (27-dic-2026): entran solas en «Pendientes». Cada una es un renglón; al
// tocarla se abre una ventana con lo que respondió el alumno, lo que se esperaba y por qué, y la Administración da por
// bueno lo que el corrector no reconoció. Abajo está siempre un solo botón, con la nota como va a quedar: «Dejar en 83» o
// «Subir a 92». Al guardar pasa sola a la siguiente. Al alumno no le llega ningún aviso (server/academia-practicas-revision.ts).
import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, CheckCircle2, ChevronLeft, ChevronRight, CircleAlert, CircleMinus, CircleSlash, PenLine, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import { claveParte, lePerdio, notaConAjustes, type ActividadFinal, type ParteFinal, type PracticaFinalFila, type PracticaFinalHoja } from "@shared/academia-practica-final";
import { practicaFinal, revisarPracticaFinal, usePracticaFinal } from "@/components/academia/api";
import { hace } from "@/components/academia/seguimiento";
import { AvisoLoSuyo } from "@/components/academia/revision";
import { useArea } from "@/components/academia/area";
import { FotoAlumno, Huecos } from "./graficos-alumno";

const tono = (n: number) => (n >= 90 ? "bien" : n >= 70 ? "mirar" : "atender");
const enQue = (f: PracticaFinalFila) => `Falló en ${f.conFallo} de ${f.de}${f.escrita ? ", con una escrita" : ""}`;

/** En «Lo que te toca»: cuántas esperan. */
export const tareaFinales = (n: number) => ({ titulo: `Revisar ${n} ${n === 1 ? "práctica final" : "prácticas finales"}`, detalle: "No llegaron a 100. Puedes dejar la nota o subirla." });

/** Una práctica final en la lista: de quién es, su nota y en cuánto falló. Se toca entera para revisarla. */
export function RenglonFinal({ f, alAbrir }: { f: PracticaFinalFila; alAbrir: () => void }) {
  const nota = f.notaFinal ?? f.nota;
  return (
    <button type="button" className="pa-final" onClick={alAbrir} data-testid="practica-final" data-intento={f.id}>
      <FotoAlumno nombre={f.alumno.nombre} foto={null} />
      <span className="pa-final-dice">
        <b>{f.alumno.nombre}</b>
        <small>{f.materia.titulo}</small>
        <small>{f.revision ? `La revisó ${f.revision.por}, ${hace(f.revision.fecha)}` : `${enQue(f)} · ${hace(f.fecha)}`}</small>
      </span>
      <span className="pa-puntos" data-tono={tono(nota)}><b>{nota}</b><small>{f.revision && nota > f.nota ? `sacó ${f.nota}` : "sacó"}</small></span>
    </button>
  );
}

/** No llegaron (o no hay señal): se dice y se puede probar otra vez. */
export function NoLlego({ mensaje, alIntentar }: { mensaje?: string; alIntentar: () => void }) {
  return (
    <div className="glass-card p-5 text-center" data-testid="finales-no-llego">
      <CircleSlash className="mx-auto h-6 w-6 text-ac-mal-b" aria-hidden="true" />
      <p className="mt-2 text-sm text-ac-mal-t" role="alert">{mensaje || "No se pudo cargar. Revisa tu conexión."}</p>
      <Button variant="outline" className="mt-3 h-11" onClick={alIntentar}>Probar otra vez</Button>
    </div>
  );
}

/** Un dato de la respuesta: qué es y lo que dice (con saltos de línea, para las listas en orden). */
function Dice({ t, que, children }: { t?: "bien" | "atender"; que: string; children: ReactNode }) {
  return (
    <div className="pa-dice" data-tono={t}>
      <dt>{que}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Una parte en la que perdió puntos, con el interruptor para darla por buena. */
function Perdida({ p, sola, buena, alCambiar }: { p: ParteFinal; /** Es la única de su actividad. */ sola: boolean; buena: boolean; alCambiar: (() => void) | null }) {
  const medio = p.valor > 0.005;
  return (
    <li className="pa-parte" data-buena={buena ? "" : undefined} data-testid="final-parte">
      <p className="text-[14.5px] leading-[19px] font-semibold whitespace-pre-line">{p.pregunta}</p>
      <dl className="mt-2 space-y-1.5">
        <Dice t={buena ? "bien" : "atender"} que={p.ideas ? "Escribió" : "Respondió"}>{p.respondio ?? "Nada: la dejó en blanco"}</Dice>
        {p.esperado && <Dice t="bien" que={p.ideas ? "Respuesta modelo" : "Se esperaba"}>{p.esperado}</Dice>}
      </dl>
      {p.ideas && p.ideas.length > 0 && (
        <div className="mt-2.5">
          <p className="text-[12.5px] leading-[16px] font-semibold text-muted-foreground">Las ideas que buscaba el corrector</p>
          <ul className="mt-1 space-y-1 text-[13.5px] leading-[18px]">
            {p.ideas.map((i) => (
              <li key={i.texto} className="flex gap-2">
                {i.ok ? <CheckCircle2 className="w-4 h-4 text-ac-bien-b mt-px shrink-0" aria-label="La encontró" /> : i.medio ? <CircleMinus className="w-4 h-4 text-ac-oro mt-px shrink-0" aria-label="A medias" /> : <CircleAlert className="w-4 h-4 text-ac-mal-b mt-px shrink-0" aria-label="No la encontró" />}
                <span>{i.texto}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {p.avisos?.map((x) => <p key={x} className="mt-2 text-[13px] leading-[17px] text-muted-foreground">{x}</p>)}
      {p.porque && <p className="mt-2 text-[13px] leading-[18px] text-muted-foreground">{p.porque}</p>}
      {p.opciones && p.opciones.length > 0 && (
        <details className="pa-ayuda mt-1">
          <summary>Las opciones que tenía</summary>
          <ul className="list-disc pl-5 space-y-0.5">{p.opciones.map((o, i) => <li key={i}>{o}</li>)}</ul>
        </details>
      )}
      {alCambiar && (
        <button type="button" role="switch" aria-checked={buena} className="pa-buena" onClick={alCambiar} data-testid="final-buena">
          <i aria-hidden="true"><Check /></i>
          <span>{buena ? "Dada por buena" : "Darla por buena"}<small>{buena ? "Vale completa" : medio ? `Ahora vale ${Math.round(p.valor * 100)} de 100` : sola ? "Ahora vale 0" : "Ahora no suma"}</small></span>
        </button>
      )}
    </li>
  );
}

/** Una actividad en la que perdió puntos: de qué trataba, en qué falló y, plegado, lo que respondió bien. */
function Actividad({ a, buenas, alCambiar }: { a: ActividadFinal; buenas: ReadonlySet<string>; alCambiar: ((clave: string) => void) | null }) {
  const perdidas = a.partes.filter(lePerdio);
  const bien = a.partes.filter((p) => !lePerdio(p));
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="final-actividad">
      <div className="pa-cabecera">
        <span className="pa-n" data-abierta="">{a.n + 1}</span>
        <span><b>{a.forma}</b><small>{a.leccion.n ? `Lección ${a.leccion.n}: ` : ""}{a.leccion.titulo}</small></span>
      </div>
      {a.aviso === "sin-terminar" ? (
        <p className="mt-3 text-[14px] leading-[19px] text-muted-foreground">La dejó sin terminar, por eso vale 0.</p>
      ) : (
        <>
          {a.aviso === "cambio" && <p className="mt-3 rounded-2xl bg-ac-info-f p-3 text-[13px] leading-[18px] text-ac-info-t">Esta actividad cambió después de que la hizo. Se muestra lo que quedó guardado de su respuesta.</p>}
          {a.contexto.length > 0 && <div className="mt-3 space-y-1.5 text-[14px] leading-[20px]">{a.contexto.map((x, i) => <p key={i}>{x}</p>)}</div>}
          <ul className="mt-3 space-y-2.5">
            {perdidas.map((p) => {
              const clave = claveParte(a.n, p.k);
              return <Perdida key={p.k} p={p} sola={a.partes.length === 1} buena={buenas.has(clave)} alCambiar={alCambiar ? () => alCambiar(clave) : null} />;
            })}
          </ul>
          {bien.length > 0 && (
            <details className="pa-ayuda mt-2">
              <summary><CheckCircle2 className="text-ac-bien-b" aria-hidden="true" /> {bien.length === 1 ? "La que respondió bien" : `Las ${bien.length} que respondió bien`}</summary>
              <ul className="space-y-1.5 pt-1">
                {bien.map((p) => <li key={p.k}><b className="font-semibold text-foreground">{p.pregunta}</b> <span className="whitespace-pre-line">{p.respondio}</span></li>)}
              </ul>
            </details>
          )}
          {(a.apoyo || a.explica) && (
            <details className="pa-ayuda">
              <summary>Lo que dice la lección</summary>
              {a.explica && <p>{a.explica}</p>}
              {a.apoyo && <p className="mt-1">«{a.apoyo}»{a.ref ? ` (${a.ref})` : ""}</p>}
            </details>
          )}
        </>
      )}
    </section>
  );
}

/** Lo que se decide, con la nota como va a quedar. Se monta de nuevo con cada práctica. */
function Decidir({ hoja, puede, propia, perfil, alGuardar }: { hoja: PracticaFinalHoja; puede: boolean; propia: boolean; /** El enlace a su perfil. */ perfil: ReactNode; alGuardar: (r: { mensaje: string }) => void }) {
  const [buenas, setBuenas] = useState<ReadonlySet<string>>(() => new Set(hoja.buenas));
  // (puso la nota a mano: la de las partes ya no manda)
  const deAntes = hoja.notaFinal != null && hoja.notaFinal !== notaConAjustes(hoja.nota, hoja.actividades, new Set(hoja.buenas)) ? String(hoja.notaFinal) : null;
  const [aMano, setAMano] = useState<string | null>(deAntes);
  const [motivo, setMotivo] = useState(hoja.revision?.motivo ?? "");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const perdidas = useMemo(() => hoja.actividades.filter((a) => a.partes.some(lePerdio)), [hoja]);
  const todas = useMemo(() => perdidas.filter((a) => a.aviso !== "sin-terminar").flatMap((a) => a.partes.filter(lePerdio).map((p) => claveParte(a.n, p.k))), [perdidas]);
  const enteras = hoja.actividades.length - perdidas.length;
  const porPartes = notaConAjustes(hoja.nota, hoja.actividades, buenas);
  const escrita = aMano == null ? null : Number(aMano);
  const valida = escrita == null || (aMano!.trim() !== "" && Number.isInteger(escrita) && escrita >= hoja.nota && escrita <= 100);
  const nota = escrita == null ? porPartes : valida ? escrita : null;
  const antes = hoja.notaFinal ?? hoja.nota;

  const cambiar = (clave: string) => {
    setAMano(null);
    setBuenas((x) => {
      const y = new Set(x);
      if (!y.delete(clave)) y.add(clave);
      return y;
    });
  };
  const guardar = async () => {
    if (nota == null) return;
    setOcupado(true);
    setError(null);
    try {
      const r = await revisarPracticaFinal(hoja.id, { buenas: [...buenas], ...(aMano != null ? { nota } : {}), motivo });
      alGuardar(r);
    } catch (e: any) {
      setError(e.message);
      setOcupado(false);
    }
  };

  return (
    <>
      <Cuerpo>
        {puede && propia && <AvisoLoSuyo />}
        <div className="flex items-center gap-3 px-0.5">
          <p className="min-w-0 flex-1 text-[14px] leading-[19px] text-muted-foreground">
            {perdidas.length === 1 ? "Perdió puntos en una actividad." : `Perdió puntos en ${perdidas.length} actividades.`} {puede && "Marca lo que esté bien respondido."}
          </p>
          {puede && todas.length > 1 && (
            <button type="button" className="pa-boton h-9! flex-none! px-3! text-[13px]!" onClick={() => { setAMano(null); setBuenas(buenas.size >= todas.length ? new Set() : new Set(todas)); }} data-testid="final-todas">
              {buenas.size >= todas.length ? "Quitar todas" : "Todas bien"}
            </button>
          )}
        </div>
        {perdidas.map((a) => <Actividad key={a.n} a={a} buenas={buenas} alCambiar={puede && a.aviso !== "sin-terminar" ? cambiar : null} />)}
        {enteras > 0 && <p className="pa-vacio"><CheckCircle2 aria-hidden="true" /> {enteras === 1 ? "La otra actividad la hizo toda bien." : `Las otras ${enteras} actividades las hizo todas bien.`}</p>}
        {puede && (
          <details className="glass-card group p-3.5 sm:p-5" open={deAntes != null || undefined}>
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span className="pa-cabecera"><i aria-hidden="true"><PenLine /></i><span><b>Poner la nota a mano</b><small>Si prefieres no ir parte por parte</small></span><ChevronRight className="w-5 h-5 shrink-0 text-ac-tenue transition group-open:rotate-90" aria-hidden="true" /></span>
            </summary>
            <div className="mt-3 space-y-3">
              <label className="block text-sm font-semibold">
                De {hoja.nota} (la que sacó) a 100
                <Input type="number" inputMode="numeric" min={hoja.nota} max={100} value={aMano ?? ""} placeholder={String(porPartes)} onChange={(e) => setAMano(e.target.value === "" ? null : e.target.value)} className="mt-1 h-11 w-28 rounded-xl bg-ac-sup-2 text-[16px] font-bold" data-testid="final-nota" />
              </label>
              <label className="block text-sm font-semibold">
                Motivo <span className="font-normal text-muted-foreground">(si quieres; solo queda en el historial)</span>
                <Input value={motivo} maxLength={300} onChange={(e) => setMotivo(e.target.value)} className="mt-1 h-11 rounded-xl bg-ac-sup-2 text-[16px] font-normal" data-testid="final-motivo" />
              </label>
              {!valida && <p className="text-sm text-ac-mal-t" role="alert">La nota va de {hoja.nota} a 100.</p>}
            </div>
          </details>
        )}
        {perfil}
      </Cuerpo>
      {puede && (
        <footer className="shrink-0 border-t border-border bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-5">
          {error && <p className="mb-2 text-sm text-ac-mal-t" role="alert">{error}</p>}
          <div className="flex items-center gap-3">
            <p className="shrink-0 text-center leading-none" aria-live="polite">
              <b className="block text-[25px] leading-[27px] font-extrabold tabular-nums" data-testid="final-queda">{nota ?? "—"}</b>
              <span className="text-[11.5px] text-muted-foreground">sacó {hoja.nota}</span>
            </p>
            <Button className="fire-btn-primary h-12 min-w-0 flex-1 px-3 text-[15.5px]" onClick={guardar} disabled={ocupado || nota == null} data-testid="final-guardar">
              {ocupado ? "Guardando…" : nota == null || nota === antes ? `Dejar en ${antes}` : nota > antes ? `Subir a ${nota}` : `Volver a ${nota}`}
            </Button>
          </div>
          <p className="mt-1.5 text-center text-[12px] leading-[15px] text-muted-foreground">Al alumno no le llega ningún aviso: solo ve su nota.</p>
        </footer>
      )}
    </>
  );
}

/** Lo que se lee, entre la cabecera y el botón (que quedan siempre a la vista). */
function Cuerpo({ children }: { children: ReactNode }) {
  return <div className="pa pa-zona flex-1 space-y-3 overflow-y-auto overscroll-contain bg-ac-fondo px-4 py-3.5 sm:px-5" data-testid="final-cuerpo">{children}</div>;
}

/** La ventana de una práctica final. Recorre la lista con que se abrió, aunque por debajo cambie. */
export function VentanaFinal({ lista, desde, puede, propia, alCerrar }: { lista: PracticaFinalFila[]; desde: number; puede: (userId: number) => boolean; propia: (userId: number) => boolean; alCerrar: () => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { base } = useArea();
  const cerrarYa = useCerrarConAtras(alCerrar);
  const [n, setN] = useState(() => Math.max(0, lista.findIndex((f) => f.id === desde)));
  const hechas = useRef(new Set<number>());
  const f = lista[n];
  const q = usePracticaFinal(f.id);
  const hoja = q.data;
  // la siguiente se trae mientras se lee esta: al guardar aparece enseguida
  const despues = lista[n + 1]?.id;
  const cargada = !!hoja;
  useEffect(() => {
    if (cargada && despues) void qc.prefetchQuery(practicaFinal(despues));
  }, [cargada, despues, qc]);
  const enlace = `${base}/alumno/${f.alumno.userId}`;
  const alPerfil = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    cerrarYa(() => {
      alCerrar();
      irDesdeCapa(enlace);
    });
  };
  const perfil = (
    <a href={enlace} onClick={alPerfil} className="pa-boton w-full!" data-testid="final-perfil"><UserRound aria-hidden="true" /> Ver el perfil del alumno</a>
  );

  const alGuardar = (r: { mensaje: string }) => {
    toast({ title: f.alumno.nombre, description: r.mensaje });
    hechas.current.add(f.id);
    void qc.invalidateQueries({ queryKey: ["academia", "direccion"] });
    // la siguiente que falte, desde aquí y después desde el principio
    const falta = (k: number) => !hechas.current.has(lista[k].id) && !lista[k].revision;
    const orden = lista.map((_, k) => (n + 1 + k) % lista.length);
    const k = f.revision ? undefined : orden.find(falta);
    if (k == null) cerrarYa();
    else setN(k);
  };

  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) cerrarYa(); }}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl [&>button.absolute]:hidden" onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus({ preventScroll: true }); }} data-testid="ventana-final">
        <header className="pa pa-cabeza shrink-0 px-4 pb-3.5 pt-[calc(0.625rem+env(safe-area-inset-top))] sm:px-5">
          <div className="flex items-center gap-1.5">
            {lista.length > 1 && (
              <>
                <button type="button" className="pa-mando" onClick={() => setN(n - 1)} disabled={n === 0} aria-label="La anterior" data-testid="final-anterior"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
                <button type="button" className="pa-mando" onClick={() => setN(n + 1)} disabled={n === lista.length - 1} aria-label="La siguiente" data-testid="final-siguiente"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
                <span className="ml-1 text-[13px] font-semibold tabular-nums text-white/85">{n + 1} de {lista.length}</span>
              </>
            )}
            <button type="button" className="pa-mando ml-auto" style={{ padding: "0 14px" }} onClick={() => cerrarYa()} data-testid="final-cerrar"><X className="h-4 w-4" aria-hidden="true" /> Cerrar</button>
          </div>
          <SheetTitle className="pa-cabeza-nombre mt-2.5" data-testid="final-nombre">{f.alumno.nombre}</SheetTitle>
          <SheetDescription className="pa-cabeza-dato text-pretty">Práctica final de «{f.materia.titulo}» · {f.materia.grupo} · {hace(f.fecha)}</SheetDescription>
        </header>
        {hoja && hoja.id === f.id ? (
          <Decidir key={`${f.id}:${hoja.revision?.fecha ?? ""}`} hoja={hoja} puede={puede(f.alumno.userId)} propia={propia(f.alumno.userId)} perfil={perfil} alGuardar={alGuardar} />
        ) : (
          <Cuerpo>
            {q.isLoading ? <Huecos /> : <NoLlego mensaje={q.error?.message} alIntentar={() => void q.refetch()} />}
          </Cuerpo>
        )}
      </SheetContent>
    </Sheet>
  );
}
