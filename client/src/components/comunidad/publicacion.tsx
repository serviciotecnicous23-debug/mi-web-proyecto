// Una publicación de la comunidad: quién la escribió, de qué tipo es, su texto con sus fotos, videos y archivos, el «Amén», los
// comentarios, compartirla y lo que puede hacer quien la mira (borrar la suya, fijarla arriba si administra, denunciarla).
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { BookOpenText, Ellipsis, Flame, Megaphone, MessageCircle, MessageCircleQuestion, MessagesSquare, Pin, PinOff, Quote, Send, Share2, Trash2, type LucideIcon } from "lucide-react";
import { Link } from "wouter";
import { enlacePublicacion, type Publicacion, type TipoPublicacion } from "@shared/comunidad";
import { withAccents } from "@shared/labels";
import { useConfirmar } from "@/components/confirmar";
import { FileAttachment } from "@/components/media/FileAttachment";
import { RichText } from "@/components/media/RichText";
import { Moderar } from "@/components/moderacion/moderar";
import { useToast } from "@/hooks/use-toast";
import { useCreatePostComment, useDeletePostComment, usePostComments } from "@/hooks/use-users";
import { localeFechas } from "@/idioma/fechas";
import { iniciales } from "@/lib/iniciales";
import { loginUrl } from "@/lib/login-redirect";
import { isAdminRole } from "@/lib/utils";
import { cambiarPublicacion, useAmen, useBorrarPublicacion, useFijar } from "./api-comunidad";

export const ICONO_TIPO: Record<TipoPublicacion, LucideIcon> = { mensaje: MessagesSquare, testimonio: Quote, estudio: BookOpenText, pregunta: MessageCircleQuestion, anuncio: Megaphone };
const NOMBRE_TIPO: Record<TipoPublicacion, string> = { mensaje: "Mensaje", testimonio: "Testimonio", estudio: "Estudio o prédica", pregunta: "Pregunta", anuncio: "Anuncio" };

/** Quien mira: su cuenta, si es miembro aprobado (escribe, comenta y dice «Amén») y si administra la web. */
export type Mirada = { user: { id: number; username: string; displayName?: string | null; avatarUrl?: string | null; role: string } | null; miembro: boolean; administra: boolean };

/** El usuario se muestra con @ solo si no es un correo (hay cuentas cuyo usuario es su correo). */
const arroba = (u?: string | null) => (u && !u.includes("@") ? `@${u}` : "");
/** «hace 2 horas», en la lengua de la página; la fecha completa queda en el título. */
export function hace(fecha: string) {
  try {
    return formatDistanceToNow(new Date(fecha), { addSuffix: true, locale: localeFechas });
  } catch {
    return "";
  }
}
export const fechaCompleta = (fecha: string) => new Date(fecha).toLocaleString(localeFechas?.code);

export function Foto({ nombre, url, tam }: { nombre: string; url?: string | null; tam: number }) {
  const [rota, setRota] = useState(false);
  return (
    <span className="ct-foto" style={{ width: tam, height: tam, fontSize: Math.round(tam * 0.36) }} aria-hidden="true">
      {url && !rota ? <img src={url} alt="" loading="lazy" onError={() => setRota(true)} /> : iniciales(nombre)}
    </span>
  );
}

export function TarjetaPublicacion({ p, mirada, destacada = false }: { p: Publicacion; mirada: Mirada; destacada?: boolean }) {
  const { user, miembro, administra } = mirada;
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const amen = useAmen();
  const borrar = useBorrarPublicacion();
  const fijar = useFijar();
  const [conComentarios, setConComentarios] = useState(destacada && p.commentCount > 0);
  const [conOpciones, setConOpciones] = useState(false);
  const nombre = p.user.displayName || p.user.username || "Usuario";
  const Icono = ICONO_TIPO[p.tipo];
  const suya = !!user && user.id === p.userId;

  function decirAmen() {
    if (!user) return toast({ title: "Entra con tu cuenta para decir «Amén»", description: "Crear una cuenta es gratis." });
    if (!miembro) return toast({ title: "Podrás decir «Amén» cuando aprueben tu cuenta." });
    amen.mutate(p, { onError: (e) => toast({ title: "No se guardó tu «Amén»", description: e.message, variant: "destructive" }) });
  }

  async function compartir() {
    const url = enlacePublicacion(window.location.origin, p.id);
    if (navigator.share) {
      try {
        await navigator.share({ text: p.content.slice(0, 140), url });
        return;
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Enlace copiado", description: "Pégalo donde quieras compartirlo." });
    } catch {
      toast({ title: "No se pudo copiar el enlace", description: url });
    }
  }

  return (
    <article className="ct-pub" data-tipo={p.tipo} data-destacada={destacada || undefined} aria-label={`Publicación de ${nombre}`} data-testid={`card-community-post-${p.id}`}>
      {ventana}
      {p.fijada && <p className="ct-fijada"><Pin aria-hidden="true" />Fijada arriba por la Administración</p>}
      <header className="ct-quien">
        <Foto nombre={nombre} url={p.user.avatarUrl} tam={42} />
        <div>
          <b translate="no">{nombre}</b>
          <small>
            <span><time dateTime={p.createdAt} title={fechaCompleta(p.createdAt)}>{hace(p.createdAt)}</time></span>
            {p.user.cargo && <span>{withAccents(p.user.cargo)}</span>}
            {p.user.country && <span>{withAccents(p.user.country)}</span>}
            {arroba(p.user.username) && <span className="ct-arroba" translate="no">{arroba(p.user.username)}</span>}
          </small>
        </div>
        {user && (
          <button type="button" className="ct-opciones" aria-expanded={conOpciones} aria-label="Más opciones" title="Más opciones" onClick={() => setConOpciones((v) => !v)} data-testid={`button-options-${p.id}`}>
            <Ellipsis aria-hidden="true" />
          </button>
        )}
      </header>
      {p.tipo !== "mensaje" && <span className="ct-tipo"><Icono aria-hidden="true" />{NOMBRE_TIPO[p.tipo]}</span>}
      {p.content && <div className="ct-cuerpo post-body-media" data-no-traducir><RichText text={p.content} testId={`text-post-content-${p.id}`} /></div>}
      {(p.imageUrl || p.fileUrl) && (
        <div className="ct-adjuntos">
          {p.imageUrl && <FileAttachment url={p.imageUrl} name="Imagen de la publicación" fileType="image" />}
          {p.fileUrl && <FileAttachment url={p.fileUrl} name={p.fileName} size={p.fileSize} mime={p.fileMime} />}
        </div>
      )}
      <div className="ct-acciones">
        <button type="button" className="ct-accion" data-amen aria-pressed={p.mio} onClick={decirAmen} data-testid={`button-amen-${p.id}`}>
          <Flame aria-hidden="true" /><span>Amén</span>{p.amen > 0 && <b>{p.amen}</b>}
        </button>
        <button type="button" className="ct-accion" aria-expanded={conComentarios} onClick={() => setConComentarios((v) => !v)} data-testid={`button-comments-${p.id}`}>
          <MessageCircle aria-hidden="true" />
          {p.commentCount ? `${p.commentCount} ${p.commentCount === 1 ? "comentario" : "comentarios"}` : "Comentar"}
        </button>
        <button type="button" className="ct-accion" data-ultimo onClick={compartir} aria-label="Compartir" title="Compartir" data-testid={`button-share-${p.id}`}>
          <Share2 aria-hidden="true" /><span className="ct-ancho">Compartir</span>
        </button>
      </div>
      {user && conOpciones && (
        <div className="ct-mas">
          {administra && (
            <button type="button" disabled={fijar.isPending} onClick={() => fijar.mutate({ id: p.id, fijada: !p.fijada }, { onError: (e) => toast({ title: "No se pudo", description: e.message, variant: "destructive" }) })} data-testid={`button-pin-${p.id}`}>
              {p.fijada ? <PinOff aria-hidden="true" /> : <Pin aria-hidden="true" />}{p.fijada ? "Soltar de arriba" : "Fijar arriba"}
            </button>
          )}
          {(suya || isAdminRole(user.role)) && (
            <button type="button" data-tono="mal" title={suya ? "Eliminar mi publicación" : "Eliminar publicación (moderación)"} data-testid={`button-delete-community-post-${p.id}`}
              onClick={() => pedir({ titulo: "¿Borrar esta publicación?", detalle: "No se puede deshacer.", boton: "Borrar la publicación", accion: () => borrar.mutate(p.id, { onError: (e) => toast({ title: "No se pudo borrar", description: e.message, variant: "destructive" }) }) })}>
              <Trash2 aria-hidden="true" />Borrar
            </button>
          )}
          {!suya && <Moderar tipo="publicacion" id={p.id} userId={p.userId} autor={p.user} boton="ct-mini" />}
        </div>
      )}
      {conComentarios && (user ? <Comentarios p={p} mirada={mirada} /> : (
        <div className="ct-comentarios"><p className="ct-nota">Inicia sesión para ver y escribir comentarios. <Link href={loginUrl(`/comunidad?p=${p.id}`)}>Iniciar sesión</Link></p></div>
      ))}
    </article>
  );
}

function Comentarios({ p, mirada }: { p: Publicacion; mirada: Mirada }) {
  const user = mirada.user!;
  const qc = useQueryClient();
  const { data: comentarios = [], isLoading } = usePostComments(p.id);
  const crear = useCreatePostComment();
  const borrar = useDeletePostComment();
  const { pedir, ventana } = useConfirmar();
  const [texto, setTexto] = useState("");
  const contar = (n: number) => cambiarPublicacion(qc, p.id, (x) => ({ ...x, commentCount: Math.max(0, x.commentCount + n) }));

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!texto.trim()) return;
    crear.mutate({ postId: p.id, content: texto.trim() }, { onSuccess: () => { setTexto(""); contar(1); } });
  }

  return (
    <div className="ct-comentarios">
      {ventana}
      {isLoading ? <p className="ct-nota" role="status">Cargando los comentarios…</p> : (comentarios as any[]).map((c) => {
        const quien = c.user?.displayName || c.user?.username || "Usuario";
        return (
          <div key={c.id} className="ct-comentario">
            <Foto nombre={quien} url={c.user?.avatarUrl} tam={30} />
            <div>
              <div className="ct-burbuja">
                <b translate="no">{quien}</b>
                <div data-no-traducir><RichText text={c.content} compact maxEmbeds={1} /></div>
              </div>
              <small>
                {c.createdAt && <time dateTime={c.createdAt} title={fechaCompleta(c.createdAt)}>{hace(c.createdAt)}</time>}
                {(c.userId === user.id || isAdminRole(user.role)) && (
                  <button type="button" data-tono="mal" onClick={() => pedir({ titulo: "¿Borrar este comentario?", detalle: "No se puede deshacer.", boton: "Borrar el comentario", accion: () => borrar.mutate({ id: c.id, postId: p.id }, { onSuccess: () => contar(-1) }) })}>
                    Eliminar
                  </button>
                )}
                {c.userId !== user.id && <Moderar tipo="comentario" id={c.id} userId={c.userId} autor={c.user} boton="ct-mini" />}
              </small>
            </div>
          </div>
        );
      })}
      {mirada.miembro ? (
        <form className="ct-comentar" onSubmit={enviar}>
          <Foto nombre={user.displayName || user.username} url={user.avatarUrl} tam={30} />
          <input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={2000} placeholder="Escribe un comentario..." aria-label="Escribe un comentario..." enterKeyHint="send" data-testid={`input-comment-${p.id}`} />
          <button type="submit" disabled={crear.isPending || !texto.trim()} aria-label="Enviar el comentario"><Send aria-hidden="true" /></button>
        </form>
      ) : (
        <p className="ct-nota">Podrás comentar cuando aprueben tu cuenta.</p>
      )}
    </div>
  );
}
