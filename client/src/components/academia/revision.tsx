// La revisión de la Dirección académica: la tarjeta de una respuesta escrita con su clave (las ideas con su peso, lo que
// encontró el corrector y la respuesta modelo), para confirmar la nota o cambiarla con un motivo (el servidor recalcula
// el examen, la materia y el nivel), y la tarjeta de un pedido de revisión del alumno, con su respuesta.
// (9-dic) Arriba de cada escrita, por qué quedó para revisar, dicho en claro; y en lo propio de la Administración, un
// aviso de que también puede revisarlo (queda marcado en el historial).
// (24-dic) Con las piezas del panel (direccion/alumnos.css): la nota de un vistazo y todo sin recuadros con raya.
import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Check, CheckCircle2, CircleHelp, CircleMinus, MessageSquareQuote, PenLine, Send, CircleAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { ApelacionItem, ItemRevision } from "@shared/academia-direccion";
import { responderApelacion, revisarEscrita } from "@/components/academia/api";
import { FotoAlumno } from "@/components/academia/direccion/graficos-alumno";
import { fecha, hace } from "@/components/academia/seguimiento";
import { useArea } from "@/components/academia/area";

const CHIP = "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs whitespace-nowrap";

/** Un grupo de pendientes: qué es y cuántos hay, cómo se hace (corto a la vista; `mas`, al tocarlo) y sus tarjetas. */
export function GrupoPendientes({ id, titulo, n, corto, mas, vacio, children, testId }: { id?: string; titulo: string; n: number; corto: string; mas?: { pregunta: string; texto: ReactNode }; vacio: string; children?: ReactNode; testId?: string }) {
  return (
    <section id={id} className="space-y-2.5 scroll-mt-24" data-testid={testId}>
      <h2 className="pa-grupo pt-0!"><b>{titulo}</b><span>{n}</span></h2>
      {(n > 0 || mas) && <p className="text-[13px] leading-[18px] text-muted-foreground px-0.5 -mt-1!">{corto}</p>}
      {mas && (
        <details className="pa-ayuda px-0.5 -mt-1.5!">
          <summary><CircleHelp aria-hidden="true" /> {mas.pregunta}</summary>
          <p>{mas.texto}</p>
        </details>
      )}
      {n > 0 ? children : <p className="pa-vacio"><CheckCircle2 aria-hidden="true" /> {vacio}</p>}
    </section>
  );
}

/** De quién es: sus iniciales, su nombre (lleva a su seguimiento) y de qué se trata. */
export function DeQuien({ alumno, children }: { alumno: { userId: number; nombre: string; matricula: string | null }; children: ReactNode }) {
  const { base } = useArea();
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <FotoAlumno nombre={alumno.nombre} foto={null} />
      <div className="min-w-0">
        <p className="text-[15px] leading-[19px] font-bold"><Link href={`${base}/alumno/${alumno.userId}`} className="hover:underline" title={alumno.matricula ?? undefined}>{alumno.nombre}</Link></p>
        <p className="mt-0.5 text-[12.5px] leading-[16px] text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

/** Por qué el corrector la dejó para revisar, dicho en claro (las marcas salen de server/academia-correccion.ts). */
function porQueRevisar(marca: string): string {
  if (marca === "nota dudosa") return "Sacó entre 40 y 74: el corrector no está seguro de esa nota.";
  if (marca === "nota baja") return "Sacó menos de 40 aunque escribió lo suficiente: puede que el corrector no la haya entendido.";
  if (marca === "texto pegado") return "Parece pegado de otro lado.";
  if (marca === "copia de la pregunta") return "Repite la pregunta en vez de responderla.";
  if (marca === "lista de palabras") return "Son palabras sueltas, sin una explicación.";
  if (marca === "fuera de tiempo") return "Llegó fuera de tiempo, por eso vale 0.";
  if (marca.startsWith("concepto errado")) return "Dice algo contrario a lo que enseña la lección (abajo, en los conceptos errados).";
  return marca;
}

/** En lo propio de la Administración (cuando también estudia): puede revisarlo, y así queda en el historial. */
export function AvisoLoSuyo() {
  return (
    <p className="rounded-2xl bg-ac-info-f p-3 text-sm text-ac-info-t" data-testid="aviso-lo-suyo">
      <span className="font-semibold">Esto es tuyo.</span> <span>Como eres la Administración, puedes revisarlo: en el historial queda marcado que lo hiciste en lo tuyo.</span>
    </p>
  );
}

/** En el historial: lo que alguien hizo en su propio expediente. */
export function MarcaLoSuyo() {
  return <span className={`${CHIP} bg-ac-info-f font-medium`} data-testid="marca-lo-suyo">en lo suyo</span>;
}

export function TarjetaRevision({ item, puedeRevisar, conAlumno = true, propia = false, dentro = false }: { item: ItemRevision; puedeRevisar: boolean; conAlumno?: boolean; /** Es del que revisa. */ propia?: boolean; /** Dentro de otra tarjeta. */ dentro?: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const efectiva = item.notaFinal ?? item.notaAuto;
  const razones = [...new Set(item.marcas.map(porQueRevisar))];
  const [cambiando, setCambiando] = useState(false);
  const [nota, setNota] = useState(String(efectiva));
  const [motivo, setMotivo] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);

  const enviar = async (accion: "confirmar" | "cambiar") => {
    setOcupado(true);
    setAviso(null);
    try {
      const r = await revisarEscrita(item.id, accion === "cambiar" ? { accion, nota: Number(nota), motivo } : { accion, motivo: "" });
      setAviso({ ok: true, texto: r.mensaje });
      // la tarjeta puede pasar a otra lista (de «para revisar» a «revisadas»): el resumen queda también en un aviso
      toast({ title: accion === "cambiar" ? `Nota de ${item.alumno.nombre} revisada` : "Nota confirmada", description: r.mensaje });
      setCambiando(false);
      setMotivo("");
      void qc.invalidateQueries({ queryKey: ["academia", "direccion"] });
    } catch (e: any) {
      setAviso({ ok: false, texto: e.message });
    } finally {
      setOcupado(false);
    }
  };

  return (
    <article className={dentro ? "pa-hueco space-y-3" : "glass-card p-3.5 sm:p-5 space-y-3"} data-testid="tarjeta-revision" data-respuesta={item.id}>
      <header className="flex items-center gap-3">
        {conAlumno ? (
          <DeQuien alumno={item.alumno}>{item.examen.titulo} · intento {item.examen.intento} · {hace(item.fecha)}</DeQuien>
        ) : (
          <p className={dentro ? "min-w-0 flex-1 font-semibold" : "min-w-0 flex-1 text-[13px] leading-[17px] text-muted-foreground"}>{dentro ? item.pregunta : `${item.examen.titulo} · intento ${item.examen.intento} · ${hace(item.fecha)}`}</p>
        )}
        <span className="pa-puntos" data-tono={efectiva >= 70 ? "bien" : efectiva >= 40 ? "mirar" : "atender"}><b>{efectiva}</b><small>{item.notaFinal != null ? "revisada" : "su nota"}</small></span>
      </header>
      {item.apelacion && !dentro && <span className={`${CHIP} bg-ac-pri-suave font-semibold text-ac-pri-texto`}><MessageSquareQuote className="w-3 h-3" aria-hidden="true" /> Pidió revisión</span>}

      {razones.length > 0 && (
        <div className="rounded-2xl bg-ac-casi-f p-3 text-ac-casi-t" data-testid="revision-por-que">
          <p className="text-sm font-semibold flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" /> Por qué quedó para revisar</p>
          <ul className="mt-1 text-sm list-disc pl-5 space-y-0.5">{razones.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
      {puedeRevisar && propia && <AvisoLoSuyo />}
      {puedeRevisar && !item.revision && <p className="text-xs text-muted-foreground" data-testid="revision-donde">Al final de la tarjeta puedes confirmar la nota o cambiarla (subirla o bajarla), con un motivo.</p>}

      {!dentro && <p className="font-semibold">{item.pregunta}</p>}
      <div className="pa-hueco">
        <blockquote className="text-[15px] leading-[21px] whitespace-pre-wrap break-words">{item.texto || "(sin respuesta)"}</blockquote>
        <p className="mt-1.5 text-xs text-muted-foreground">Su respuesta · {item.palabras} palabras</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold mb-1">Las ideas de la clave</p>
          <ul className="space-y-1 text-sm">
            {item.ideas.map((i) => (
              <li key={i.texto} className="flex gap-2">
                {i.ok ? <CheckCircle2 className="w-4 h-4 text-ac-bien-b mt-0.5 shrink-0" aria-label="La encontró" /> : i.medio ? <CircleMinus className="w-4 h-4 text-ac-oro mt-0.5 shrink-0" aria-label="A medias" /> : <CircleAlert className="w-4 h-4 text-ac-mal-b mt-0.5 shrink-0" aria-label="No la encontró" />}
                <span>{i.texto} <span className="text-muted-foreground">({i.medio && !i.ok ? `a medias: ${i.peso / 2} de ${i.peso}` : `${i.peso}`} puntos)</span></span>
              </li>
            ))}
          </ul>
          {item.errores.length > 0 && (
            <div className="mt-2">
              <p className="text-sm font-semibold">Conceptos errados que encontró</p>
              <ul className="text-sm list-disc pl-5">{item.errores.map((e) => <li key={e}>{e}</li>)}</ul>
            </div>
          )}
          {item.citas.length > 0 && <p className="text-xs text-muted-foreground mt-2">Citas de la clave: {item.citas.join(", ")}</p>}
        </div>
        <div>
          <p className="text-sm font-semibold mb-1">Respuesta modelo</p>
          <p className="text-sm text-muted-foreground">{item.modelo}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <p className="text-sm">
          Nota del corrector: <strong className="tabular-nums">{item.notaAuto}</strong>
          {item.notaFinal != null && item.notaFinal !== item.notaAuto && <> · Nota revisada: <strong className="tabular-nums">{item.notaFinal}</strong></>}
        </p>
        {item.revision && (
          <p className="text-xs text-muted-foreground">
            Revisada por {item.revision.por} el {fecha(item.revision.fecha)}{item.revision.motivo ? `: «${item.revision.motivo}»` : ""}
          </p>
        )}
      </div>

      {puedeRevisar &&
        (cambiando ? (
          <div className="pa-hueco space-y-2.5">
            <label className="text-sm font-semibold block">
              Nota nueva, de 0 a 100
              <Input type="number" inputMode="numeric" min={0} max={100} value={nota} onChange={(e) => setNota(e.target.value)} className="h-11 w-28 mt-1 rounded-xl bg-ac-sup text-[16px] font-bold" data-testid="revision-nota" />
            </label>
            <label className="text-sm font-semibold block">
              Motivo (queda registrado y lo ve el alumno)
              <Textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} maxLength={500} className="mt-1 rounded-xl bg-ac-sup text-[16px] font-normal" placeholder="Por ejemplo: expresa la idea del arrepentimiento con otras palabras." data-testid="revision-motivo" />
            </label>
            <div className="pa-botones">
              <button type="button" className="pa-boton" data-quieto="" onClick={() => setCambiando(false)} disabled={ocupado}>Cancelar</button>
              <button type="button" className="pa-boton" data-principal="" onClick={() => enviar("cambiar")} disabled={ocupado || motivo.trim().length < 8 || nota.trim() === ""} data-testid="revision-guardar">
                {ocupado ? "Guardando…" : "Guardar la nota"}
              </button>
            </div>
          </div>
        ) : (
          <div className="pa-botones">
            {!item.revision && (
              <button type="button" className="pa-boton" data-principal="" onClick={() => enviar("confirmar")} disabled={ocupado} data-testid="revision-confirmar">
                <Check aria-hidden="true" /> Confirmar el {efectiva}
              </button>
            )}
            <button type="button" className="pa-boton" onClick={() => setCambiando(true)} disabled={ocupado} data-testid="revision-cambiar">
              <PenLine aria-hidden="true" /> Cambiar la nota
            </button>
          </div>
        ))}
      {aviso && <p className={`text-sm ${aviso.ok ? "text-ac-bien-t" : "text-ac-mal-t"}`} role="status" data-testid="revision-aviso">{aviso.texto}</p>}
    </article>
  );
}

export function TarjetaApelacion({ a, puedeRevisar, propia = false }: { a: ApelacionItem; puedeRevisar: boolean; /** Es del que revisa. */ propia?: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [respuesta, setRespuesta] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const responder = async () => {
    setOcupado(true);
    setError(null);
    try {
      await responderApelacion(a.id, respuesta);
      setRespuesta("");
      toast({ title: "Pedido de revisión respondido", description: `${a.alumno.nombre} recibirá tu respuesta en un aviso.` });
      void qc.invalidateQueries({ queryKey: ["academia", "direccion"] });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <section className="glass-card p-3.5 sm:p-5 space-y-3" data-testid="tarjeta-apelacion" data-estado={a.estado}>
      <header className="flex items-center gap-3">
        <DeQuien alumno={a.alumno}>{a.examen.titulo} · intento {a.examen.intento} · lo pidió {hace(a.fecha)}</DeQuien>
        <span className="pa-nota" data-tono={a.estado === "pendiente" ? "mirar" : "bien"}>{a.estado === "pendiente" ? "Pendiente" : "Respondida"}</span>
      </header>
      <blockquote className="pa-hueco text-[15px] leading-[21px] whitespace-pre-wrap break-words"><MessageSquareQuote className="w-4 h-4 inline -mt-1 mr-1.5 text-ac-pri-texto" aria-hidden="true" />{a.mensaje}</blockquote>
      {a.estado === "pendiente" && puedeRevisar && propia && <AvisoLoSuyo />}
      {a.escritas.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold">Sus respuestas escritas de ese intento</p>
          {a.escritas.map((it) => <TarjetaRevision key={it.id} item={it} puedeRevisar={puedeRevisar && a.estado === "pendiente"} conAlumno={false} dentro />)}
        </div>
      )}
      {a.estado === "pendiente" ? (
        puedeRevisar && (
          <div className="space-y-2">
            <label className="text-sm font-semibold block">
              Tu respuesta al alumno: qué se revisó y qué se decidió
              <Textarea value={respuesta} onChange={(e) => setRespuesta(e.target.value)} rows={3} maxLength={1000} className="mt-1 rounded-xl text-[16px] font-normal" data-testid="apelacion-respuesta" />
            </label>
            <div className="pa-botones">
              <button type="button" className="pa-boton" data-principal="" onClick={responder} disabled={ocupado || respuesta.trim().length < 8} data-testid="apelacion-responder">
                <Send aria-hidden="true" /> {ocupado ? "Enviando…" : "Responder y cerrar el pedido"}
              </button>
            </div>
            {error && <p className="text-sm text-ac-mal-t" role="alert">{error}</p>}
          </div>
        )
      ) : (
        <p className="text-sm"><span className="font-semibold">Respuesta{a.por ? ` de ${a.por}` : ""}{a.resuelta ? ` (${fecha(a.resuelta)})` : ""}:</span> {a.respuesta}</p>
      )}
    </section>
  );
}
