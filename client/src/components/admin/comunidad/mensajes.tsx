// Comunidad → Mensajes (25-dic-2026): lo que escriben en Contacto. Un renglón por mensaje, con de qué es; al tocarlo se lee
// entero, se contesta desde aquí (le llega por correo) y queda anotado quién contestó. Se puede buscar y ver solo los que
// faltan por leer o por contestar.
import { useEffect, useMemo, useState } from "react";
import { AtSign, Check, ChevronDown, CircleUserRound, Clock, HandCoins, HandHeart, Loader2, Mail, MailOpen, MapPinned, MessageSquareReply, Search, Send, Tag, Trash2, UserPlus, UserX, WandSparkles, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Cargando, Parrafo, Vacio } from "@/components/admin/campos";
import { cuandoFue } from "@/components/admin/correos/piezas";
import { FiltroLista } from "@/components/admin/miembros/filtros";
import type { CuentaPanel } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { contieneTodos, terminos } from "@shared/buscar-texto";
import { ASUNTOS_CONTACTO, RESPUESTAS_LISTAS, TOPE_RESPUESTA, diasParaBorrar, type RespuestaContacto } from "@shared/contacto";
import type { Message } from "@shared/schema";
import { useMensajes, useRespuestas } from "./api-comunidad";
import "./comunidad.css";

const ICONO: Record<string, LucideIcon> = { unirse: UserPlus, oracion: HandHeart, invitar: MapPinned, ofrenda: HandCoins, cuenta: UserX };
const DE_A = 30;
const asuntoDe = (m: Message) => ASUNTOS_CONTACTO[m.subject] ?? m.subject;

export function PanelMensajes({ mensajes, cargando, cuentas, abierto, alAbrir, alVerCuenta, confirmar }: {
  mensajes: readonly Message[];
  cargando: boolean;
  cuentas: readonly CuentaPanel[];
  /** El mensaje abierto (también lo abre el buscador del panel). */
  abierto: number | null;
  alAbrir: (id: number | null) => void;
  alVerCuenta: (id: number) => void;
  confirmar: (c: Confirmacion) => void;
}) {
  const [texto, setTexto] = useState("");
  const [asunto, setAsunto] = useState("");
  const [falta, setFalta] = useState<"" | "leer" | "contestar">("");
  const [cuantos, setCuantos] = useState(DE_A);
  const { data: respuestas } = useRespuestas();
  const { leido } = useMensajes();
  const porMensaje = useMemo(() => {
    const m = new Map<number, RespuestaContacto[]>();
    for (const r of respuestas ?? []) m.set(r.mensaje, [...(m.get(r.mensaje) ?? []), r]);
    return m;
  }, [respuestas]);
  const porCorreo = useMemo(() => new Map(cuentas.filter((u) => u.email).map((u) => [u.email!.toLowerCase(), u])), [cuentas]);

  // el que se abre deja de estar «sin leer», también si lo abrió el buscador
  const elAbierto = mensajes.find((m) => m.id === abierto);
  useEffect(() => {
    if (elAbierto && !elAbierto.isRead) leido.mutate(elAbierto.id);
    if (abierto != null) document.getElementById(`mensaje-${abierto}`)?.scrollIntoView({ block: "nearest" });
    // solo al abrirlo: marcarlo sin leer después no lo vuelve a leer
  }, [elAbierto?.id]);

  const sinLeer = mensajes.filter((m) => !m.isRead).length;
  const sinContestar = mensajes.filter((m) => !porMensaje.has(m.id)).length;
  const palabras = terminos(texto);
  const visibles = mensajes.filter((m) => m.id === abierto || (
    (!asunto || m.subject === asunto) && (falta !== "leer" || !m.isRead) && (falta !== "contestar" || !porMensaje.has(m.id)) &&
    (!palabras.length || contieneTodos(`${m.name} ${m.email} ${m.content} ${asuntoDe(m)}`, palabras))
  ));
  const asuntos = Object.entries(ASUNTOS_CONTACTO).map(([id, t]) => ({ id, texto: t, n: mensajes.filter((m) => m.subject === id).length })).filter((a) => a.n > 0);
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Mensajes de contacto" data-testid="panel-mensajes">
      <header className="ps-parte">
        <i aria-hidden="true"><Mail /></i>
        <div>
          <h2>Mensajes</h2>
          <p>{cargando ? "Cargando…" : sinLeer ? `${sinLeer} sin leer · lo que escriben en Contacto` : "Lo que escriben en la página de Contacto"}</p>
        </div>
      </header>

      {mensajes.length > 0 && (
        <div className="mi-buscar">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar un nombre o una palabra…" aria-label="Buscar en los mensajes" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="mensajes-buscar" />
          </div>
          <div className="mi-filtros" role="group" aria-label="Qué mensajes ver">
            {([["leer", "Sin leer", sinLeer, Mail], ["contestar", "Sin contestar", sinContestar, MessageSquareReply]] as const).map(([id, t, n, Icono]) => (
              <button key={id} type="button" className="mi-filtro" data-puesto={falta === id ? "" : undefined} aria-pressed={falta === id} onClick={() => setFalta(falta === id ? "" : id)} data-testid={`mensajes-${id}`}><Icono aria-hidden="true" /> {`${t} (${n})`}</button>
            ))}
            {asuntos.length > 1 && <FiltroLista icono={Tag} nombre="De qué es" vacio="Todos" valor={asunto} opciones={asuntos} alElegir={setAsunto} testId="mensajes-asunto" />}
          </div>
        </div>
      )}

      {cargando ? <Cargando que="los mensajes" /> : !mensajes.length ? (
        <Vacio icono={MailOpen} testId="mensajes-vacio"><b>No hay mensajes</b>Lo que escriban en la página de Contacto llega aquí, con un aviso en tu campana.</Vacio>
      ) : !visibles.length ? (
        <Vacio icono={Search}><b>Ninguno con eso</b>Prueba con otra palabra o quita los filtros.</Vacio>
      ) : (
        <ul className="pa-lista" data-testid="lista-mensajes">
          {visibles.slice(0, cuantos).map((m) => (
            <Mensaje key={m.id} m={m} respuestas={porMensaje.get(m.id) ?? []} cuenta={porCorreo.get(m.email.toLowerCase())} abierto={m.id === abierto} alAbrir={() => alAbrir(m.id === abierto ? null : m.id)} alVerCuenta={alVerCuenta} confirmar={confirmar} />
          ))}
        </ul>
      )}
      {visibles.length > cuantos && <button type="button" className="ps-suave h-12! w-full" onClick={() => setCuantos(cuantos + DE_A)} data-testid="mensajes-mas"><ChevronDown aria-hidden="true" /> {`Ver más (faltan ${visibles.length - cuantos})`}</button>}
    </section>
  );
}

function Mensaje({ m, respuestas, cuenta, abierto, alAbrir, alVerCuenta, confirmar }: { m: Message; respuestas: RespuestaContacto[]; cuenta?: CuentaPanel; abierto: boolean; alAbrir: () => void; alVerCuenta: (id: number) => void; confirmar: (c: Confirmacion) => void }) {
  const { toast } = useToast();
  const { leido, borrar } = useMensajes();
  const Icono = ICONO[m.subject] ?? Mail;
  const cuando = m.createdAt ? new Date(m.createdAt) : null;
  const quedan = m.subject === "cuenta" && cuando ? diasParaBorrar(cuando) : null;
  const eliminar = () => confirmar({
    titulo: "¿Borrar este mensaje?", detalle: `Se borra lo que escribió ${m.name}${respuestas.length ? " y lo que se le contestó" : ""}. No se puede deshacer.`, boton: "Sí, borrarlo",
    accion: () => borrar.mutate(m.id, { onSuccess: () => toast({ title: "Mensaje borrado" }), onError: (e) => toast({ title: "No se borró", description: e.message, variant: "destructive" }) }),
  });
  return (
    <li id={`mensaje-${m.id}`} className="pa-fila cm-mensaje" data-abierta={abierto || undefined} data-nuevo={!m.isRead || undefined} data-testid={`card-message-${m.id}`}>
      <div className="ps-cabeza">
        <button type="button" className="pa-toque" onClick={alAbrir} aria-expanded={abierto} aria-label={`${m.name}, ${asuntoDe(m)}${m.isRead ? "" : ", sin leer"}`} data-testid={`mensaje-abrir-${m.id}`} />
        <div className="ps-renglon">
          <span className="cm-icono" aria-hidden="true"><Icono /></span>
          <span className="pa-quien">
            <span className="mi-linea"><span className="pa-nombre">{m.name}</span>{cuando && <time className="mi-cuando" dateTime={cuando.toISOString()}>{cuandoFue(cuando.toISOString())}</time>}</span>
            <span className="cm-asunto">{asuntoDe(m)}{respuestas.length > 0 && <em><Check aria-hidden="true" /> Contestado</em>}</span>
            {!abierto && <span className="cm-asomo">{m.content}</span>}
          </span>
          <ChevronDown className="ps-flecha" aria-hidden="true" />
        </div>
      </div>
      {abierto && (
        <div className="ps-abre">
          <p className="cm-carta">{m.content}</p>
          {quedan != null && !!cuenta && (
            <p className="cm-plazo" data-s={quedan <= 7 ? "atender" : "mirar"}><Clock aria-hidden="true" /><span>{quedan > 0 ? `Su cuenta se borra a mano desde su ficha. ${quedan === 1 ? "Queda 1 día" : `Quedan ${quedan} días`} del plazo de 30.` : "Ya pasaron los 30 días del plazo: su cuenta se borra desde su ficha."}</span></p>
          )}
          {quedan != null && !cuenta && <p className="cm-plazo" data-s="al-dia"><Check aria-hidden="true" /><span>Ya no hay ninguna cuenta con ese correo.</span></p>}
          <div className="ps-datos">
            <a href={`mailto:${m.email}`} className="underline-offset-2 hover:underline"><AtSign aria-hidden="true" />{m.email}</a>
            {cuando && <span><Clock aria-hidden="true" />{cuando.toLocaleString("es", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}</span>}
          </div>
          {respuestas.map((r) => (
            <div key={r.id} className="cm-respuesta" data-testid={`respuesta-${r.id}`}>
              <p>{r.texto}</p>
              <small>{`${r.quien ?? "Alguien que ya no tiene cuenta"} contestó ${cuandoFue(r.cuando)}`}</small>
            </div>
          ))}
          <Contestar m={m} otra={respuestas.length > 0} />
          <div className="ps-acciones">
            <button type="button" className="ps-accion" onClick={() => leido.mutate(m.id)} disabled={leido.isPending} data-testid={`button-toggle-read-${m.id}`}>{m.isRead ? <Mail aria-hidden="true" /> : <MailOpen aria-hidden="true" />}{m.isRead ? "Marcar sin leer" : "Marcar leído"}</button>
            {cuenta && <button type="button" className="ps-accion" onClick={() => alVerCuenta(cuenta.id)} data-testid={`mensaje-cuenta-${m.id}`}><CircleUserRound aria-hidden="true" />Ver su cuenta</button>}
            <button type="button" className="ps-accion" data-tono="borrar" onClick={eliminar} disabled={borrar.isPending} data-testid={`button-delete-message-${m.id}`}><Trash2 aria-hidden="true" />Borrar</button>
          </div>
        </div>
      )}
    </li>
  );
}

function Contestar({ m, otra }: { m: Message; otra: boolean }) {
  const { toast } = useToast();
  const { responder } = useMensajes();
  const [texto, setTexto] = useState<string | null>(null);
  const lista = RESPUESTAS_LISTAS[m.subject] ?? RESPUESTAS_LISTAS.otro;
  if (texto === null) return <button type="button" className="ps-boton h-12! w-full" onClick={() => setTexto("")} data-testid={`mensaje-contestar-${m.id}`}><MessageSquareReply aria-hidden="true" /> {otra ? "Escribirle otra vez" : "Contestar"}</button>;
  const enviar = () => responder.mutate({ id: m.id, texto: texto.trim() }, {
    onSuccess: () => {
      setTexto(null);
      toast({ title: "Respuesta enviada", description: `Le llega a ${m.name} por correo.` });
    },
  });
  return (
    <div className="ps-bloque">
      <label htmlFor={`respuesta-de-${m.id}`} className="text-[13px] font-bold">{`Tu respuesta para ${m.name}`}</label>
      <Parrafo id={`respuesta-de-${m.id}`} valor={texto} alCambiar={setTexto} tope={TOPE_RESPUESTA} lineas={5} pista="Le llega por correo, con su nombre y lo que escribió." testId={`mensaje-texto-${m.id}`} />
      {!texto.trim() && <button type="button" className="ps-suave justify-self-start" onClick={() => setTexto(lista)} data-testid={`mensaje-lista-${m.id}`}><WandSparkles aria-hidden="true" /> Poner una respuesta lista</button>}
      {responder.error && <p className="text-sm text-ac-mal-t" role="alert">{responder.error.message}</p>}
      <div className="flex gap-2">
        <button type="button" className="ps-suave h-12!" onClick={() => { setTexto(null); responder.reset(); }}>Cancelar</button>
        <button type="button" className="ps-boton h-12! flex-1!" disabled={texto.trim().length < 2 || responder.isPending} onClick={enviar} data-testid={`mensaje-enviar-${m.id}`}>{responder.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />} {responder.isPending ? "Enviando…" : "Enviar"}</button>
      </div>
    </div>
  );
}
