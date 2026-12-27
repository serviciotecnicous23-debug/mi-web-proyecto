// El muro de oración (rediseñado el 26-dic-2026): pedir oración (a toda la comunidad o solo a los líderes, con o sin nombre),
// orar por los demás con un toque («Oré por esto», una vez al día) y contar cuando Dios respondió. Lo ven las cuentas
// aprobadas; el servidor decide quién ve qué (las de «solo líderes» y los nombres de las anónimas).
import { useState } from "react";
import {
  BriefcaseBusiness, Check, Ellipsis, Flame, HandHeart, HeartHandshake, HeartPulse, Lock, PartyPopper, Trash2, UserX, UsersRound,
  type LucideIcon,
} from "lucide-react";
import { RichText } from "@/components/media/RichText";
import { Moderar } from "@/components/moderacion/moderar";
import { useConfirmar } from "@/components/confirmar";
import { Foto, fechaCompleta, hace } from "@/components/comunidad/publicacion";
import { useToast } from "@/hooks/use-toast";
import { MOTIVOS, useBorrarPeticion, useOrar, usePedirOracion, useRespondida, type Motivo, type Peticion } from "./api-oracion";

export const ICONO_MOTIVO: Record<Motivo, LucideIcon> = {
  salud: HeartPulse,
  familia: UsersRound,
  trabajo: BriefcaseBusiness,
  espiritual: Flame,
  salvacion: HeartHandshake,
  otro: HandHeart,
};
const textoMotivo = (m: Motivo) => MOTIVOS.find((x) => x.id === m)?.texto ?? "Otro motivo";
const TOPE = 1000;

export type MiradaOracion = { user: { id: number; username: string; displayName?: string | null; avatarUrl?: string | null; role: string } | null; miembro: boolean };

/** Pedir oración: una línea que se abre al tocarla, con el motivo, quién la ve y si va sin el nombre. */
export function PedirOracion({ mirada, alPedir }: { mirada: MiradaOracion; alPedir: () => void }) {
  const { toast } = useToast();
  const [abierta, setAbierta] = useState(false);
  const [texto, setTexto] = useState("");
  const [motivo, setMotivo] = useState<Motivo>("otro");
  const [quien, setQuien] = useState<"comunidad" | "lideres">("comunidad");
  const [anonima, setAnonima] = useState(false);
  const pedirOracion = usePedirOracion();
  const nombre = mirada.user?.displayName || mirada.user?.username || "";
  const listo = texto.trim().length >= 5 && texto.length <= TOPE && !pedirOracion.isPending;

  function cerrar() {
    setAbierta(false);
    setTexto("");
    setMotivo("otro");
    setQuien("comunidad");
    setAnonima(false);
  }
  function enviar() {
    if (!listo) return;
    pedirOracion.mutate(
      { content: texto.trim(), category: motivo, visibility: quien, isAnonymous: anonima },
      {
        onSuccess: () => {
          toast({ title: "Petición compartida", description: quien === "lideres" ? "Solo la verán los líderes y los maestros." : "La comunidad orará contigo." });
          cerrar();
          alPedir();
        },
        onError: (e) => toast({ title: "No se pudo compartir", description: e.message, variant: "destructive" }),
      },
    );
  }

  return (
    <div className="ct-caja or-caja" data-abierta={abierta || undefined} data-testid="pedir-oracion">
      <div className="ct-caja-fila">
        <Foto nombre={nombre} url={mirada.user?.avatarUrl} tam={40} />
        <textarea
          className="ct-texto"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onFocus={() => setAbierta(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) enviar();
          }}
          maxLength={TOPE}
          placeholder={abierta ? "Cuéntalo con las palabras que quieras. No hace falta dar detalles privados." : "¿Por qué quieres que oremos?"}
          aria-label="Tu petición de oración"
          data-testid="input-prayer-request"
        />
      </div>
      {abierta && (
        <>
          <p className="or-rotulo" id="or-motivo">Motivo</p>
          <div className="ct-tipos" role="radiogroup" aria-labelledby="or-motivo">
            {MOTIVOS.map((m) => {
              const Icono = ICONO_MOTIVO[m.id];
              return (
                <button key={m.id} type="button" role="radio" aria-checked={motivo === m.id} data-motivo={m.id} onClick={() => setMotivo(m.id)} data-testid={`motivo-${m.id}`}>
                  <Icono aria-hidden="true" />{m.texto}
                </button>
              );
            })}
          </div>
          <p className="or-rotulo" id="or-quien">¿Quién la ve?</p>
          <div className="ct-tipos" role="radiogroup" aria-labelledby="or-quien">
            <button type="button" role="radio" aria-checked={quien === "comunidad"} data-quien onClick={() => setQuien("comunidad")} data-testid="quien-comunidad">
              <UsersRound aria-hidden="true" />Toda la comunidad
            </button>
            <button type="button" role="radio" aria-checked={quien === "lideres"} data-quien onClick={() => setQuien("lideres")} data-testid="quien-lideres">
              <Lock aria-hidden="true" />Solo líderes y maestros
            </button>
          </div>
          <label className="or-anonima-op">
            <input type="checkbox" checked={anonima} onChange={(e) => setAnonima(e.target.checked)} data-testid="check-anonima" />
            <span><b>Sin mi nombre</b><small>Los demás no ven quién la pidió; los líderes sí.</small></span>
          </label>
          <div className="ct-pie">
            {texto.length > TOPE * 0.8 && <span className="ct-cuenta" data-mucho={texto.length > TOPE || undefined}>{`${texto.length} / ${TOPE}`}</span>}
            <button type="button" className="ps-suave" onClick={cerrar}>Cancelar</button>
            <button type="button" className="ps-boton" onClick={enviar} disabled={!listo} data-testid="button-submit-prayer-request">
              <HandHeart aria-hidden="true" />{pedirOracion.isPending ? "Compartiendo…" : "Pedir oración"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** Una petición del muro. */
export function TarjetaPeticion({ p }: { p: Peticion }) {
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const orar = useOrar();
  const respondida = useRespondida();
  const borrar = useBorrarPeticion();
  const [opciones, setOpciones] = useState(false);
  const [contando, setContando] = useState(false);
  const [nota, setNota] = useState("");
  const Icono = ICONO_MOTIVO[p.category] ?? HandHeart;
  const abierta = p.status === "abierta";
  const conOpciones = p.canManage || !p.mine;
  const n = p.prayerCount;

  function contar() {
    respondida.mutate(
      { id: p.id, nota },
      {
        onSuccess: () => {
          toast({ title: "¡Gloria a Dios!", description: "Se avisó a quienes oraron por esta petición." });
          setContando(false);
          setNota("");
        },
        onError: (e) => toast({ title: "No se pudo guardar", description: e.message, variant: "destructive" }),
      },
    );
  }

  return (
    <article className="or-pet" data-motivo={p.category} data-respondida={!abierta || undefined} aria-label={p.author ? `Petición de ${p.author.displayName}` : "Petición anónima"} data-testid={`prayer-request-${p.id}`}>
      <div className="ct-quien">
        {p.author ? (
          <Foto nombre={p.author.displayName} url={p.author.avatarUrl} tam={42} />
        ) : (
          <span className="or-anonima" aria-hidden="true"><UserX /></span>
        )}
        <div>
          {p.author ? <b translate="no">{p.author.displayName}</b> : <b>Petición anónima</b>}
          <small>
            <span title={fechaCompleta(p.createdAt)}>{hace(p.createdAt)}</span>
            {p.isAnonymous && p.author && <span>Anónima para los demás</span>}
          </small>
        </div>
        {conOpciones && (
          <button type="button" className="ct-opciones" aria-label="Más opciones" aria-expanded={opciones} onClick={() => setOpciones((v) => !v)} data-testid={`opciones-peticion-${p.id}`}>
            <Ellipsis aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="or-etiquetas">
        <span className="or-motivo"><Icono aria-hidden="true" />{textoMotivo(p.category)}</span>
        {p.visibility === "lideres" && <span className="or-lideres"><Lock aria-hidden="true" />Solo líderes</span>}
      </div>
      <RichText text={p.content} className="ct-cuerpo" compact maxEmbeds={1} />
      {!abierta && (
        <div className="or-respondio">
          <p><PartyPopper aria-hidden="true" /><b>¡Dios respondió!</b>{p.answeredAt && <small title={fechaCompleta(p.answeredAt)}>{hace(p.answeredAt)}</small>}</p>
          {p.answeredNote && <div className="or-testimonio" translate="no" data-no-traducir>{p.answeredNote}</div>}
        </div>
      )}
      {contando ? (
        <div className="or-contar">
          <label htmlFor={`or-nota-${p.id}`}>¿Cómo respondió Dios? Cuéntalo si quieres: se les avisa a quienes oraron.</label>
          <textarea id={`or-nota-${p.id}`} className="ct-texto" value={nota} onChange={(e) => setNota(e.target.value)} maxLength={TOPE} placeholder="Tu testimonio (opcional)" />
          <div className="ct-pie">
            <button type="button" className="ps-suave" onClick={() => setContando(false)}>Cancelar</button>
            <button type="button" className="ps-boton" onClick={contar} disabled={respondida.isPending} data-testid={`guardar-respondida-${p.id}`}>
              <PartyPopper aria-hidden="true" />{respondida.isPending ? "Guardando…" : "Dios respondió"}
            </button>
          </div>
        </div>
      ) : (
        <div className="or-pie">
          <p className="or-cuantos">
            <HandHeart aria-hidden="true" />
            {n === 0 ? (!abierta ? "Nadie oró todavía" : p.mine ? "Los hermanos orarán contigo" : "Sé la primera persona en orar") : n === 1 ? "1 persona oró" : `${n} personas oraron`}
          </p>
          {abierta && p.mine && (
            <button type="button" className="or-boton-suave" onClick={() => setContando(true)} data-testid={`button-respondida-${p.id}`}>
              <PartyPopper aria-hidden="true" />Dios respondió
            </button>
          )}
          {abierta && !p.mine && (
            <button
              type="button"
              className="ps-boton or-ore"
              aria-pressed={p.prayedToday}
              disabled={p.prayedToday || orar.isPending}
              onClick={() => orar.mutate(p, { onError: (e) => toast({ title: "No se pudo anotar tu oración", description: e.message, variant: "destructive" }) })}
              data-testid={`button-pray-${p.id}`}
            >
              {p.prayedToday ? <Check aria-hidden="true" /> : <HandHeart aria-hidden="true" />}
              {p.prayedToday ? "Oraste hoy" : "Oré por esto"}
            </button>
          )}
        </div>
      )}
      {conOpciones && opciones && (
        <div className="ct-mas">
          {p.canManage && (
            <button
              type="button"
              data-tono="mal"
              onClick={() => pedir({ titulo: "¿Borrar esta petición?", detalle: "Se quita del muro para todos. No se puede deshacer.", boton: "Borrar la petición", accion: () => borrar.mutate(p.id) })}
              data-testid={`borrar-peticion-${p.id}`}
            >
              <Trash2 aria-hidden="true" />Borrar
            </button>
          )}
          {!p.mine && <Moderar tipo="oracion" id={p.id} userId={p.authorId} autor={p.author ?? undefined} boton="ct-mini" />}
        </div>
      )}
      {ventana}
    </article>
  );
}
