// Amigos (26-dic-2026): todo lo de los amigos en un solo lugar, primero lo que espera respuesta.
//  1. Las solicitudes que te llegaron (aceptar o rechazar).
//  2. Buscar a alguien por su nombre: cada persona dice cómo están (amigos, te pidió, le pediste) y su botón.
//  3. Tus amigos, con «Escribir» (abre Mensajes con esa persona) y quitar.
//  4. «Quizás conozcas»: de tus grupos y de tu iglesia (lo decide el servidor).
//  5. Las solicitudes que mandaste y esperan, para cancelarlas; invitar a alguien de afuera; las personas bloqueadas.
// Las cuentas en revisión miran, pero no agregan (el servidor tampoco las deja).
import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Check, Clock, Hourglass, MessageCircle, Search, Sparkles, UserMinus, UserPlus, UsersRound, X } from "lucide-react";
import { Cargando } from "@/components/admin/campos";
import { nombreDe } from "@/components/comunidad/cita";
import "@/components/comunidad/comunidad.css";
import { Invitar } from "@/components/comunidad/invitar";
import { Foto } from "@/components/comunidad/publicacion";
import { useConfirmar } from "@/components/confirmar";
import { PersonasBloqueadas } from "@/components/moderacion/bloquear";
import { useToast } from "@/hooks/use-toast";
import {
  useAceptar, useAmigos, useBuscarPersonas, useEnviadas, usePedirAmistad, useQuitar, useRechazar, useRecibidas, useSugerencias,
  type Encontrada, type Persona,
} from "./api-amigos";
import "./amigos.css";

const escribirA = (p: Persona) => `/mensajes?to=${p.id}`;

function Fila({ p, detalle, children, testId }: { p: Persona; detalle?: ReactNode; children?: ReactNode; testId?: string }) {
  const nombre = nombreDe(p);
  return (
    <li className="am-fila" data-testid={testId}>
      <Foto nombre={nombre} url={p.avatarUrl} tam={44} />
      <div className="am-quien">
        <b translate="no">{nombre}</b>
        {detalle && <small>{detalle}</small>}
      </div>
      {children && <div className="am-acciones">{children}</div>}
    </li>
  );
}

function Titulo({ icono, children, cuenta }: { icono: ReactNode; children: ReactNode; cuenta?: number }) {
  return (
    <h2 className="am-titulo">
      {icono}
      <span>{children}</span>
      {cuenta !== undefined && cuenta > 0 && <em>{cuenta}</em>}
    </h2>
  );
}

export function PanelAmigos({ puedeAgregar }: { puedeAgregar: boolean }) {
  const { toast } = useToast();
  const { pedir: confirmar, ventana } = useConfirmar();
  const [texto, setTexto] = useState("");
  const amigos = useAmigos();
  const recibidas = useRecibidas();
  const enviadas = useEnviadas();
  const sugerencias = useSugerencias(puedeAgregar);
  const busqueda = useBuscarPersonas(texto, puedeAgregar);
  const pedirAmistad = usePedirAmistad();
  const aceptar = useAceptar();
  const rechazar = useRechazar();
  const quitar = useQuitar();
  const ocupado = pedirAmistad.isPending || aceptar.isPending || rechazar.isPending || quitar.isPending;
  const fallo = (e: Error) => toast({ title: "No se pudo", description: e.message, variant: "destructive" });

  const agregar = (p: Persona) =>
    pedirAmistad.mutate(p, {
      onSuccess: () => toast({ title: "Solicitud enviada", description: "Le llega un aviso, y a ti otro cuando la acepte." }),
      onError: fallo,
    });
  const aceptarDe = (id: number) =>
    aceptar.mutate(id, { onSuccess: () => toast({ title: "¡Ahora son amigos!", description: "Ya pueden escribirse en Mensajes." }), onError: fallo });
  const rechazarDe = (id: number) => rechazar.mutate(id, { onSuccess: () => toast({ title: "Solicitud rechazada" }), onError: fallo });
  const cancelar = (id: number) => quitar.mutate(id, { onSuccess: () => toast({ title: "Solicitud cancelada" }), onError: fallo });
  const quitarAmigo = (id: number, p: Persona) =>
    confirmar({
      titulo: `¿Quitar a ${nombreDe(p)} de tus amigos?`,
      detalle: "Deja de estar en tu lista y tú en la suya. Pueden volver a ser amigos cuando quieran.",
      boton: "Quitar",
      accion: () => quitar.mutate(id, { onSuccess: () => toast({ title: "Ya no son amigos" }), onError: fallo }),
    });

  const listaAmigos = [...(amigos.data ?? [])].sort((a, b) => nombreDe(a.friend).localeCompare(nombreDe(b.friend), "es"));
  const llegaron = recibidas.data ?? [];
  const esperan = enviadas.data ?? [];
  const conocer = sugerencias.data ?? [];
  const buscando = texto.trim().length >= 2;

  // el botón de cada persona encontrada, según cómo están
  function botonDe(u: Encontrada) {
    if (u.friendshipStatus === "accepted") {
      return <Link href={escribirA(u)} className="ps-suave am-boton"><MessageCircle aria-hidden="true" />Escribir</Link>;
    }
    if (u.friendshipStatus === "pending" && u.friendshipId) {
      return u.solicitudMia ? (
        <button type="button" className="am-mini" disabled={ocupado} onClick={() => cancelar(u.friendshipId!)} data-testid={`cancelar-${u.id}`}>
          <X aria-hidden="true" />Cancelar
        </button>
      ) : (
        <button type="button" className="ps-boton am-boton" disabled={ocupado || !puedeAgregar} onClick={() => aceptarDe(u.friendshipId!)} data-testid={`aceptar-${u.id}`}>
          <Check aria-hidden="true" />Aceptar
        </button>
      );
    }
    if (!puedeAgregar) return null;
    return (
      <button type="button" className="ps-boton am-boton" disabled={ocupado} onClick={() => agregar(u)} data-testid={`agregar-${u.id}`}>
        <UserPlus aria-hidden="true" />Agregar
      </button>
    );
  }
  function detalleDe(u: Encontrada) {
    if (u.friendshipStatus === "accepted") return <span className="am-ya"><Check aria-hidden="true" />Son amigos</span>;
    if (u.friendshipStatus === "pending") return u.solicitudMia ? "Le pediste amistad" : "Te pidió amistad";
    return null;
  }

  return (
    <div className="am">
      <div className="am-principal">
      {llegaron.length > 0 && (
        <section className="ps-tarjeta am-parte am-llegaron" aria-label="Solicitudes de amistad">
          <Titulo icono={<UserPlus aria-hidden="true" />} cuenta={llegaron.length}>Te pidieron amistad</Titulo>
          <ul className="am-lista">
            {llegaron.map((s) => (
              <Fila key={s.id} p={s.requester} detalle="Quiere ser tu amigo" testId={`solicitud-${s.id}`}>
                <button type="button" className="ps-boton am-boton" disabled={ocupado || !puedeAgregar} onClick={() => aceptarDe(s.id)} data-testid={`aceptar-solicitud-${s.id}`}>
                  <Check aria-hidden="true" />Aceptar
                </button>
                <button type="button" className="am-mini" aria-label="Rechazar" title="Rechazar" disabled={ocupado} onClick={() => rechazarDe(s.id)} data-testid={`rechazar-solicitud-${s.id}`}>
                  <X aria-hidden="true" />
                </button>
              </Fila>
            ))}
          </ul>
        </section>
      )}

      {/* la búsqueda es solo para cuentas aprobadas: el servidor no busca para una cuenta en revisión */}
      {puedeAgregar && (
      <section className="am-parte" aria-label="Buscar personas">
        <label className="am-buscar">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Busca a alguien por su nombre"
            aria-label="Buscar personas por su nombre"
            enterKeyHint="search"
            autoComplete="off"
            data-testid="buscar-personas"
          />
          {texto && (
            <button type="button" onClick={() => setTexto("")} aria-label="Borrar la búsqueda"><X aria-hidden="true" /></button>
          )}
        </label>
        {buscando && (
          <div className="am-resultados" aria-live="polite">
            {busqueda.isLoading ? (
              <Cargando que="las personas" />
            ) : busqueda.isError ? (
              <p className="am-vacio">No se pudo buscar. Prueba otra vez.</p>
            ) : (busqueda.data ?? []).length === 0 ? (
              <p className="am-vacio">Nadie con ese nombre. Prueba con su apellido o invítalo con el enlace de abajo.</p>
            ) : (
              <ul className="am-lista">
                {(busqueda.data ?? []).map((u) => (
                  <Fila key={u.id} p={u} detalle={detalleDe(u)} testId={`encontrada-${u.id}`}>{botonDe(u)}</Fila>
                ))}
              </ul>
            )}
          </div>
        )}
        {!buscando && texto.trim().length === 1 && <p className="am-pista">Escribe al menos 2 letras.</p>}
      </section>
      )}

      <section className="ps-tarjeta am-parte" aria-label="Tus amigos">
        <Titulo icono={<UsersRound aria-hidden="true" />} cuenta={listaAmigos.length}>Tus amigos</Titulo>
        {amigos.isLoading ? (
          <Cargando que="tus amigos" />
        ) : listaAmigos.length === 0 ? (
          <div className="am-sin">
            <UsersRound aria-hidden="true" />
            <b>Todavía no tienes amigos aquí</b>
            <p>{puedeAgregar ? "Busca arriba a los hermanos que ya conoces. Cuando acepten, les escribes en Mensajes." : "Cuando aprueben tu cuenta, podrás buscarlos aquí y escribirles."}</p>
          </div>
        ) : (
          <ul className="am-lista am-amigos">
            {listaAmigos.map((a) => (
              <Fila key={a.id} p={a.friend} testId={`amigo-${a.friend.id}`}>
                <Link href={escribirA(a.friend)} className="ps-suave am-boton" data-testid={`escribir-${a.friend.id}`}>
                  <MessageCircle aria-hidden="true" />Escribir
                </Link>
                <button type="button" className="am-mini" aria-label="Quitar de tus amigos" title="Quitar de tus amigos" disabled={ocupado} onClick={() => quitarAmigo(a.id, a.friend)} data-testid={`quitar-${a.friend.id}`}>
                  <UserMinus aria-hidden="true" />
                </button>
              </Fila>
            ))}
          </ul>
        )}
      </section>

      </div>
      <div className="am-lado">
      {puedeAgregar && conocer.length > 0 && (
        <section className="ps-tarjeta am-parte" aria-label="Quizás conozcas">
          <Titulo icono={<Sparkles aria-hidden="true" />}>Quizás conozcas</Titulo>
          <ul className="am-lista">
            {conocer.map((p) => (
              <Fila
                key={p.id}
                p={p}
                detalle={p.grupo ? <>De tu grupo <span translate="no">{p.grupo}</span></> : p.iglesia ? "De tu iglesia" : null}
                testId={`sugerencia-${p.id}`}
              >
                <button type="button" className="ps-boton am-boton" disabled={ocupado} onClick={() => agregar(p)} data-testid={`agregar-sugerencia-${p.id}`}>
                  <UserPlus aria-hidden="true" />Agregar
                </button>
              </Fila>
            ))}
          </ul>
        </section>
      )}

      {esperan.length > 0 && (
        <section className="ps-tarjeta am-parte" aria-label="Solicitudes que mandaste">
          <Titulo icono={<Clock aria-hidden="true" />} cuenta={esperan.length}>Esperando respuesta</Titulo>
          <ul className="am-lista">
            {esperan.map((s) => (
              <Fila key={s.id} p={s.addressee} detalle={<span className="am-espera"><Hourglass aria-hidden="true" />Le pediste amistad</span>} testId={`enviada-${s.id}`}>
                <button type="button" className="am-mini" disabled={ocupado} onClick={() => cancelar(s.id)} data-testid={`cancelar-enviada-${s.id}`}>
                  <X aria-hidden="true" />Cancelar
                </button>
              </Fila>
            ))}
          </ul>
        </section>
      )}

      {puedeAgregar && <Invitar />}
      <PersonasBloqueadas />
      </div>
      {ventana}
    </div>
  );
}
