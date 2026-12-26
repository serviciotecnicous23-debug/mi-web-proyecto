// Las piezas de la página de grupos (26-dic-2026): la insignia de cada grupo (su inicial con su color), su horario, su
// tarjeta en la lista y el formulario para abrirlo o cambiarlo. La vista de un grupo (conversación, reuniones y miembros)
// está en vista-grupo.tsx.
import { useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { CalendarClock, Check, ChevronRight, LogIn, MapPin, MessageCircle, UserPlus, UsersRound, Video, type LucideIcon } from "lucide-react";
import type { User } from "@shared/schema";
import { Campo, Elegir, Linea, Parrafo, VentanaLado } from "@/components/admin/campos";
import { nombreDe } from "@/components/comunidad/cita";
import { esEnLinea } from "@/components/eventos/api-eventos";
import { useToast } from "@/hooks/use-toast";
import { localeFechas } from "@/idioma/fechas";
import { loginUrl } from "@/lib/login-redirect";
import { useGuardarGrupo, useUnirme, type DatosGrupo, type Grupo } from "./api-grupos";
import { DIAS_DESDE_EL_LUNES, estanReunidos, horaDelGrupo, nombreDelDia, seReunenHoy } from "./horario";

export type MiradaGrupos = {
  user: User | null;
  /** Cuenta aprobada: puede unirse a un grupo. */
  miembro: boolean;
  admin: boolean;
  /** Maestros y Administración: abren grupos y programan sus reuniones (lo decide el servidor). */
  abre: boolean;
};

export const loc = () => localeFechas?.code;
export const enlaceGrupo = (id: number) => `${window.location.origin}/grupos?grupo=${id}`;

// cada grupo con su color (por su número) para reconocerlo de un vistazo; su nombre siempre va al lado
const TONOS = ["#e0601a", "#8a4fd8", "#0f9488", "#c2410c", "#2563eb", "#be185d", "#4d7c0f", "#b45309"];
export const tonoDe = (id: number) => ({ "--gr-tono": TONOS[id % TONOS.length] }) as CSSProperties;

export function Insignia({ g, grande = false }: { g: Pick<Grupo, "id" | "name">; grande?: boolean }) {
  const letra = (g.name.trim().match(/\p{L}|\p{N}/u)?.[0] ?? "G").toUpperCase();
  return <span className="gr-insignia" data-grande={grande || undefined} style={tonoDe(g.id)} aria-hidden="true" translate="no">{letra}</span>;
}

/** Si tiene enlace para entrar por internet (el enlace mismo solo les llega a los miembros). */
export const conEnlace = (g: Grupo) => !!(g.meetingUrl || g.tieneEnlace);
/** Si es por internet: no tiene lugar (o dice «en línea», «Zoom»…) y sí un enlace. */
export const porInternet = (g: Grupo) => (!g.meetingLocation || esEnLinea(g.meetingLocation)) && (conEnlace(g) || !!g.meetingLocation);
export const lugarDe = (g: Grupo) => (g.meetingLocation && !esEnLinea(g.meetingLocation) ? g.meetingLocation : null);
export const lleno = (g: Grupo) => !!g.maxMembers && g.memberCount >= g.maxMembers;

/** El día y la hora de cada semana («Jueves · 7:30 p. m.»), cada uno en su pieza para que el traductor pase el día. */
export function Horario({ g }: { g: Grupo }) {
  const dia = nombreDelDia(g.meetingDay);
  if (!dia && !g.meetingTime) return null;
  return (
    <span className="gr-horario">
      {dia && <span>{dia}</span>}
      {g.meetingTime && <span>{horaDelGrupo(g.meetingTime, loc())}</span>}
    </span>
  );
}

/** «Hoy se reúnen» o «Reunidos ahora», si toca. */
export function SelloDeHoy({ g }: { g: Grupo }) {
  if (g.meetingDay == null) return null;
  if (estanReunidos(g.meetingDay, g.meetingTime)) return <span className="gr-sello" data-tono="vivo"><i aria-hidden="true" />Reunidos ahora</span>;
  if (seReunenHoy(g.meetingDay, g.meetingTime)) return <span className="gr-sello">Hoy se reúnen</span>;
  return null;
}

export const cuantos = (n: number) => (n === 1 ? "1 miembro" : `${n} miembros`);
export const quedan = (g: Grupo) => {
  if (!g.maxMembers) return null;
  const n = g.maxMembers - g.memberCount;
  return n <= 0 ? "Completo" : n === 1 ? "Queda 1 lugar" : `Quedan ${n} lugares`;
};

/** Unirse a un grupo, con su aviso; `despues` abre el grupo. */
export function useUnirseAlGrupo() {
  const { toast } = useToast();
  const unirme = useUnirme();
  return {
    ocupado: unirme.isPending,
    unirse: (g: Grupo, despues?: () => void) =>
      unirme.mutate(g.id, {
        onSuccess: () => {
          toast({ title: "¡Ya eres parte del grupo!", description: "Saluda en la conversación y mira cuándo se reúnen." });
          despues?.();
        },
        onError: (e) => toast({ title: "No se pudo entrar al grupo", description: e.message, variant: "destructive" }),
      }),
  };
}

/** Un dato de la tarjeta, con su icono. */
const Dato = ({ icono: Icono, children }: { icono: LucideIcon; children: React.ReactNode }) => <li><Icono aria-hidden="true" />{children}</li>;

export function TarjetaGrupo({ g, mio, mirada, alAbrir }: { g: Grupo; mio: boolean; mirada: MiradaGrupos; alAbrir: () => void }) {
  const { unirse, ocupado } = useUnirseAlGrupo();
  const lugar = lugarDe(g);
  const resta = quedan(g);
  return (
    <li className="gr-tarjeta" data-mio={mio || undefined} style={tonoDe(g.id)} data-testid={`grupo-${g.id}`}>
      <button type="button" className="gr-tarjeta-abrir" onClick={alAbrir} data-testid={`abrir-grupo-${g.id}`}>
        <Insignia g={g} />
        <span className="gr-tarjeta-txt">
          <b data-no-traducir>{g.name}</b>
          <small>Dirige <span translate="no">{nombreDe(g.leader)}</span></small>
        </span>
        <ChevronRight aria-hidden="true" />
      </button>
      <SelloDeHoy g={g} />
      {g.description && <p className="gr-desc" data-no-traducir>{g.description}</p>}
      <ul className="gr-datos">
        {(g.meetingDay != null || g.meetingTime) && <Dato icono={CalendarClock}><Horario g={g} /></Dato>}
        {lugar ? <Dato icono={MapPin}><span data-no-traducir>{lugar}</span></Dato> : porInternet(g) && <Dato icono={Video}><span>Por internet</span></Dato>}
        <Dato icono={UsersRound}><span>{cuantos(g.memberCount)}</span>{resta && <em data-lleno={lleno(g) || undefined}>{resta}</em>}</Dato>
      </ul>
      <div className="gr-tarjeta-pie">
        {mio ? (
          <>
            <span className="gr-ya"><Check aria-hidden="true" />{g.leaderId === mirada.user?.id ? "Tú lo diriges" : "Eres parte"}</span>
            <button type="button" className="ps-suave" onClick={alAbrir}><MessageCircle aria-hidden="true" />Conversación</button>
          </>
        ) : !mirada.user && !lleno(g) ? (
          <Link href={loginUrl(`/grupos?grupo=${g.id}`)} className="ps-suave"><LogIn aria-hidden="true" />Entra para unirte</Link>
        ) : mirada.miembro && !lleno(g) ? (
          <button type="button" className="ps-boton" disabled={ocupado} onClick={() => unirse(g, alAbrir)} data-testid={`unirme-${g.id}`}>
            <UserPlus aria-hidden="true" />Unirme
          </button>
        ) : (
          <button type="button" className="ps-suave" onClick={alAbrir}>Ver el grupo</button>
        )}
      </div>
    </li>
  );
}

// un enlace pegado sin «https://» (meet.google.com/abc) se completa solo; uno que no parece completo, se avisa
const completar = (v: string) => (!v.trim() ? "" : /^https?:\/\//i.test(v.trim()) ? v.trim() : `https://${v.trim()}`);
const enlaceRaro = (v: string) => !!v && !/^https?:\/\/[^\s/?#:.]+(\.[^\s/?#:.]+)+([/?#:]\S*)?$/i.test(v);

/** Abrir un grupo (quien lo abre lo dirige) o cambiar uno. */
export function FormularioGrupo({ g, lider, alCerrar, alGuardar }: { g: Grupo | null; lider: number; alCerrar: () => void; alGuardar: (id: number) => void }) {
  const { toast } = useToast();
  const guardar = useGuardarGrupo();
  const [nombre, setNombre] = useState(g?.name ?? "");
  const [texto, setTexto] = useState(g?.description ?? "");
  const [dia, setDia] = useState(g?.meetingDay == null ? "" : String(g.meetingDay));
  const [hora, setHora] = useState(g?.meetingTime ?? "");
  const [lugar, setLugar] = useState(g?.meetingLocation ?? "");
  const [enlace, setEnlace] = useState(g?.meetingUrl ?? "");
  const [cupo, setCupo] = useState(g?.maxMembers ? String(g.maxMembers) : "");
  const enlaceListo = completar(enlace);
  const enlaceMalo = enlaceRaro(enlaceListo);
  const cupoNum = cupo.trim() ? Number.parseInt(cupo, 10) : null;
  const yaSon = g?.memberCount ?? 1;
  const cupoMalo = cupoNum !== null && (!Number.isFinite(cupoNum) || cupoNum < Math.max(2, yaSon) || cupoNum > 500);
  const listo = nombre.trim().length >= 3 && !enlaceMalo && !cupoMalo && !guardar.isPending;

  function enviar(cerrar: () => void) {
    if (!listo) return;
    const datos: DatosGrupo = {
      name: nombre.trim(),
      description: texto.trim() || null,
      meetingDay: dia === "" ? null : Number(dia),
      meetingTime: hora || null,
      meetingLocation: lugar.trim() || null,
      meetingUrl: enlaceListo || null,
      maxMembers: cupoNum,
    };
    guardar.mutate(
      { id: g?.id ?? null, datos, lider },
      {
        onSuccess: (r) => {
          toast(g ? { title: "Cambios guardados" } : { title: "Grupo abierto", description: "Ya está en la lista: invita a los hermanos con «Compartir»." });
          cerrar();
          alGuardar(r.id);
        },
        onError: (e) => toast({ title: "No se pudo guardar", description: e.message, variant: "destructive" }),
      },
    );
  }

  return (
    <VentanaLado
      titulo={g ? "Editar el grupo" : "Abrir un grupo"}
      detalle={g ? g.name : "Tú lo diriges: después programas sus reuniones y conversas con ellos."}
      icono={UsersRound}
      alCerrar={alCerrar}
      testId="formulario-grupo"
    >
      {(cerrar) => ({
        cuerpo: (
          <>
            <Campo id="gr-nombre" nombre="Nombre del grupo" valor={nombre} tope={80}>
              <Linea id="gr-nombre" valor={nombre} alCambiar={setNombre} tope={80} pista="Ej.: Jóvenes en la Palabra" testId="input-grupo-nombre" />
            </Campo>
            <Campo id="gr-texto" nombre="¿De qué se trata?" opcional valor={texto} tope={1000}>
              <Parrafo id="gr-texto" valor={texto} alCambiar={setTexto} tope={1000} pista="Qué estudian, para quién es (jóvenes, matrimonios, nuevos creyentes…), qué llevar…" testId="input-grupo-texto" />
            </Campo>
            <div className="gr-form-dos">
              <Campo id="gr-dia" nombre="¿Qué día?" opcional>
                <Elegir id="gr-dia" valor={dia} alCambiar={setDia} testId="select-grupo-dia">
                  <option value="">Sin día fijo</option>
                  {DIAS_DESDE_EL_LUNES.map((d) => <option key={d} value={String(d)}>{nombreDelDia(d)}</option>)}
                </Elegir>
              </Campo>
              <Campo id="gr-hora" nombre="¿A qué hora?" opcional>
                <Linea id="gr-hora" tipo="time" valor={hora} alCambiar={setHora} testId="input-grupo-hora" />
              </Campo>
            </div>
            <Campo id="gr-lugar" nombre="¿Dónde se reúnen?" opcional valor={lugar} tope={200} ayuda="La dirección o la casa. Déjalo vacío si es solo por internet.">
              <Linea id="gr-lugar" valor={lugar} alCambiar={setLugar} tope={200} pista="Ej.: Casa de la familia Pérez, 1200 Main St, Houston" testId="input-grupo-lugar" />
            </Campo>
            <Campo id="gr-enlace" nombre="Enlace para unirse por internet" opcional ayuda={enlaceMalo ? "Ese enlace no parece completo: cópialo de nuevo desde Zoom o Meet." : "El de Zoom, Meet o WhatsApp. Solo lo ven los miembros del grupo."}>
              <Linea id="gr-enlace" tipo="url" valor={enlace} alCambiar={setEnlace} pista="https://…" testId="input-grupo-enlace" />
            </Campo>
            <Campo id="gr-cupo" nombre="¿Cuántos caben?" opcional ayuda={cupoMalo ? (cupoNum !== null && cupoNum < yaSon ? `Ya son ${yaSon}: el cupo no puede ser menor.` : "Escribe un número entre 2 y 500.") : "Déjalo vacío si no hay límite. Lleno, ya no entra nadie más."}>
              <Linea id="gr-cupo" tipo="number" valor={cupo} alCambiar={setCupo} pista="Sin límite" testId="input-grupo-cupo" />
            </Campo>
          </>
        ),
        pie: (
          <div>
            <button type="button" className="ps-suave" onClick={cerrar}>Cancelar</button>
            <button type="button" className="ps-boton" disabled={!listo} onClick={() => enviar(cerrar)} data-testid="button-guardar-grupo">
              {guardar.isPending ? "Guardando…" : g ? "Guardar los cambios" : "Abrir el grupo"}
            </button>
          </div>
        ),
      })}
    </VentanaLado>
  );
}
