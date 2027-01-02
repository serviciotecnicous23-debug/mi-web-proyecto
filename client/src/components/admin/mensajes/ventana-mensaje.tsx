// La ventana para escribirle a una persona un mensaje directo (1-ene-2027, pedido de Luis: «un botón en el cual yo pueda
// enviarle un mensaje directo a los participantes… si no es mi amigo»). Dice por dónde se va a enterar, lo último que se
// dijeron y unas ideas para empezar. Sale por «Mensajes» (server/chat.ts), así que su respuesta llega ahí mismo.
import { useLayoutEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BellRing, CheckCircle2, GraduationCap, Lightbulb, Loader2, MessagesSquare, MessageSquareText, PencilLine, Send } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { CONV_KEY, chatFetch, newClientId, threadKey } from "@/components/chat/chat-api";
import type { ChatMessage } from "@/components/chat/types";
import { useCorreos } from "@/components/admin/correos/api-correos";
import { CabeceraEscribir, fechaYHora } from "@/components/admin/correos/piezas";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { useAuth } from "@/hooks/use-auth";
import { irDesdeCapa, trasCerrarCapa, useCerrarConAtras } from "@/lib/navegacion";
import { nombreCorto } from "@shared/correos";
import { comoSeEntera, ideasParaEscribirle, type AntesDeEscribirle } from "@shared/mensajes-directos";
import type { AQuien } from "./mensaje-directo";

const TOPE = 4000;
/** Lo que se estaba escribiendo a cada persona, por si se cierra la ventana sin querer. */
const borradores = new Map<number, string>();

export function VentanaMensaje({ a, alCerrar }: { a: AQuien; alCerrar: () => void }) {
  const cerrarYa = useCerrarConAtras(alCerrar);
  const cerrar = () => cerrarYa();
  const { user } = useAuth();
  const qc = useQueryClient();
  const corto = nombreCorto(a.nombre);
  const ANTES = ["/api/admin/mensajes", a.id];
  const antes = useQuery<AntesDeEscribirle, Error>({ queryKey: ANTES, queryFn: () => chatFetch(`/api/admin/mensajes/${a.id}`), staleTime: 0 });
  const vista = useCorreos().data;
  const d = antes.data;
  const caja = useRef<HTMLTextAreaElement>(null);
  const [texto, setTextoYa] = useState(() => borradores.get(a.id) ?? "");
  const setTexto = (t: string) => {
    setTextoYa(t);
    if (t.trim()) borradores.set(a.id, t);
    else borradores.delete(a.id);
  };
  // la caja crece con lo que se escribe (nunca se encoge a mitad: la ventana no salta)
  useLayoutEffect(() => {
    const c = caja.current;
    if (!c) return;
    if (!texto) c.style.height = "";
    else if (c.scrollHeight > c.clientHeight) c.style.height = `${c.scrollHeight + 4}px`;
  }, [texto]);
  // el mismo mensaje lleva siempre el mismo número: si se reintenta, no sale dos veces
  const envio = useRef({ texto: "", clientId: "" });
  const enviar = useMutation<ChatMessage, Error, string>({
    mutationFn: (content) => {
      if (envio.current.texto !== content) envio.current = { texto: content, clientId: newClientId() };
      return chatFetch<ChatMessage>("/api/messages", { method: "POST", body: JSON.stringify({ receiverId: a.id, content, clientId: envio.current.clientId }) });
    },
    onSuccess: () => {
      setTexto("");
      for (const queryKey of [CONV_KEY, threadKey(a.id), ANTES]) void qc.invalidateQueries({ queryKey });
    },
  });
  const ideas = ideasParaEscribirle({
    nombre: a.nombre, yo: user?.displayName || user?.username || "", base: vista?.base ?? window.location.origin,
    app: vista?.personas.find((p) => p.id === a.id)?.app, conAvisos: !d || d.avisos.aparatos > 0,
  });
  const poner = (idea: string) => {
    // lo que ya escribió no se pierde: la idea va debajo, salvo que solo haya otra idea sin tocar
    const suyo = texto.trim();
    setTexto(!suyo || ideas.some((i) => i.texto === suyo) ? idea : `${suyo}\n\n${idea}`);
    caja.current?.focus();
  };
  // la conversación toma el lugar de esta ventana en el historial: «Volver» regresa a donde estaba
  const abrirConversacion = () => cerrarYa(() => {
    alCerrar();
    irDesdeCapa(`/mensajes?to=${a.id}`);
  });
  const listo = texto.trim();
  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) cerrar(); }}>
      <SheetContent side="right" className="pa pa-sitio flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl [&>button.absolute]:hidden" onOpenAutoFocus={(e) => e.preventDefault()} data-testid="ventana-mensaje">
        <CabeceraEscribir titulo={a.nombre} detalle={a.detalle ?? "Mensaje directo"} foto={{ nombre: a.nombre, avatar: a.foto ?? null }} cerrar={cerrar} />
        {enviar.data ? (
          <>
            <div className="ps-fondo flex flex-1 flex-col items-center justify-center gap-3 overflow-y-auto p-6 text-center" role="status" data-testid="mensaje-enviado">
              <CheckCircle2 className="h-14 w-14 text-ac-bien-t" aria-hidden="true" />
              <p className="text-xl font-extrabold">{`Le escribiste a ${corto}`}</p>
              {d && <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{comoSeEntera(d)}</p>}
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Su respuesta te llega en «Mensajes».</p>
            </div>
            <footer className="flex shrink-0 gap-2 bg-[var(--ac-sup)] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-10px_24px_-18px_#00000059] sm:px-5">
              <button type="button" className="ps-suave h-12! min-w-0 flex-1!" onClick={abrirConversacion} data-testid="mensaje-abrir"><MessagesSquare aria-hidden="true" /> Ver la conversación</button>
              <button type="button" className="ps-boton h-12! min-w-0 flex-1!" onClick={cerrar} data-testid="mensaje-listo">Listo</button>
            </footer>
          </>
        ) : (
          <>
            <div className="ps-fondo flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3.5 sm:px-5">
              {d && (
                <p className="flex items-start gap-2.5 px-1 text-[13px] leading-snug text-muted-foreground" data-testid="mensaje-como-se-entera">
                  <BellRing className="mt-px h-4 w-4 shrink-0 text-[var(--ac-pri-texto)]" aria-hidden="true" />
                  <span>{comoSeEntera(d)}</span>
                </p>
              )}
              {d?.ultimo && (
                <section className="ps-tarjeta space-y-2" data-testid="mensaje-ultimo">
                  <TituloCuenta icono={MessagesSquare} nota={d.sinLeer ? `${d.sinLeer} sin leer` : undefined}>Lo último que se dijeron</TituloCuenta>
                  <div className="ps-hueco space-y-1 py-2.5!">
                    <p className="line-clamp-4 whitespace-pre-line text-sm [overflow-wrap:anywhere]">{d.ultimo.texto || "Mensaje eliminado"}</p>
                    <p className="text-xs text-muted-foreground">{`${d.ultimo.mio ? "Tú" : corto} · ${fechaYHora(d.ultimo.cuando)}${d.ultimo.mio ? (d.ultimo.visto ? " · Ya lo leyó" : " · Todavía no lo ha leído") : ""}`}</p>
                  </div>
                  <button type="button" className="ps-suave w-full" onClick={abrirConversacion} data-testid="mensaje-ver-todo">Ver la conversación</button>
                </section>
              )}
              <section className="ps-tarjeta space-y-2.5">
                <TituloCuenta icono={Lightbulb}>Ideas para empezar</TituloCuenta>
                <div className="flex flex-wrap gap-2" data-testid="mensaje-ideas">
                  {ideas.map((i) => <button key={i.id} type="button" className="ps-suave rounded-full! px-3.5! text-[13px]!" onClick={() => poner(i.texto)} data-testid={`mensaje-idea-${i.id}`}>{i.nombre}</button>)}
                </div>
              </section>
              <section className="ps-tarjeta space-y-2">
                <TituloCuenta icono={PencilLine}>Tu mensaje</TituloCuenta>
                <Textarea ref={caja} aria-label={`Tu mensaje para ${corto}`} className="min-h-52 rounded-xl bg-background text-[16px] leading-relaxed sm:text-sm" maxLength={TOPE} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={`Escríbele a ${corto}…`} data-testid="mensaje-texto" />
                {texto.length > TOPE - 500 && <p className="text-xs text-muted-foreground">{`Te quedan ${TOPE - texto.length} letras.`}</p>}
              </section>
              {a.avisoDeLaAcademia && (
                <button type="button" className="pa-tarea" onClick={() => { cerrarYa(() => { alCerrar(); trasCerrarCapa(a.avisoDeLaAcademia!); }); }} data-testid="mensaje-aviso-academia">
                  <i aria-hidden="true"><GraduationCap /></i>
                  <span><b>Mejor un aviso de la academia</b><small>Con los mensajes listos de sus materias. Le sale en su salón.</small></span>
                  <MessageSquareText aria-hidden="true" />
                </button>
              )}
            </div>
            <footer className="shrink-0 space-y-2 bg-[var(--ac-sup)] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-10px_24px_-18px_#00000059] sm:px-5">
              {enviar.error && <p className="text-sm text-ac-mal-t" role="alert" data-testid="mensaje-fallo">{enviar.error.message}</p>}
              <button type="button" className="ps-boton h-12! w-full text-base!" disabled={!listo || enviar.isPending} onClick={() => enviar.mutate(listo)} data-testid="mensaje-enviar">
                {enviar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
                {enviar.isPending ? "Enviando…" : "Enviar mensaje"}
              </button>
            </footer>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
