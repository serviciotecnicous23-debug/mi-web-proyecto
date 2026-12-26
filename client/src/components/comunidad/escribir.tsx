// Escribir en la comunidad: empieza en una línea, como en las apps, y al tocarla se abre con el tipo (mensaje, testimonio,
// estudio, pregunta y, para la Administración, anuncio), la foto, el archivo y la vista previa del enlace que se pegue.
import { useRef, useState } from "react";
import { ImagePlus, Loader2, Paperclip, Send, X } from "lucide-react";
import { TIPOS_PUBLICACION, type TipoPublicacion } from "@shared/comunidad";
import { LinkDraftPreview, AttachedFile } from "@/components/media/Composer";
import { ACCEPT_ALL, uploadFile, type UploadedFile } from "@/components/media/upload";
import { useToast } from "@/hooks/use-toast";
import { usePublicar } from "./api-comunidad";
import { Foto, ICONO_TIPO, type Mirada } from "./publicacion";

const LARGO = 5000;
const AYUDA: Record<TipoPublicacion, string> = {
  mensaje: "Un saludo, una palabra de ánimo o algo que quieras compartir con los hermanos.",
  testimonio: "Cuenta lo que Dios hizo en tu vida: tu testimonio anima a los demás.",
  estudio: "Una prédica, un estudio bíblico o el enlace de un video de YouTube, Facebook, Instagram o TikTok.",
  pregunta: "Pregunta algo de la Biblia o de la vida cristiana: los hermanos te ayudan.",
  anuncio: "Un aviso del ministerio para toda la comunidad. Solo lo publica la Administración.",
};

export function Escribir({ mirada, alPublicar }: { mirada: Mirada; alPublicar: (tipo: TipoPublicacion) => void }) {
  const user = mirada.user!;
  const { toast } = useToast();
  const publicar = usePublicar();
  const [abierta, setAbierta] = useState(false);
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState<TipoPublicacion>("mensaje");
  const [imagen, setImagen] = useState<string | null>(null);
  const [archivo, setArchivo] = useState<UploadedFile | null>(null);
  const [subiendo, setSubiendo] = useState<"imagen" | "archivo" | null>(null);
  const [avance, setAvance] = useState(0);
  const fotoRef = useRef<HTMLInputElement>(null);
  const archivoRef = useRef<HTMLInputElement>(null);
  const tipos = TIPOS_PUBLICACION.filter((t) => t.id !== "anuncio" || mirada.administra);
  const hayAlgo = !!texto.trim() || !!imagen || !!archivo;
  const abiertaYa = abierta || hayAlgo;

  function enviar(e?: React.FormEvent) {
    e?.preventDefault();
    if (!hayAlgo || publicar.isPending || subiendo) return;
    if (texto.length > LARGO) return toast({ title: "El mensaje es muy largo", description: "Puede tener hasta 5000 letras.", variant: "destructive" });
    publicar.mutate(
      { content: texto.trim(), tipo, imageUrl: imagen, fileUrl: archivo?.url ?? null, fileName: archivo?.fileName ?? null, fileSize: archivo?.fileSize ?? null, fileMime: archivo?.mimeType ?? null },
      {
        onSuccess: () => {
          setTexto("");
          setImagen(null);
          setArchivo(null);
          setAbierta(false);
          const hecho = tipo;
          setTipo("mensaje");
          alPublicar(hecho);
          toast({ title: "Publicado", description: "Ya lo ven los hermanos en la comunidad." });
        },
        onError: (err) => toast({ title: "No se pudo publicar", description: err.message, variant: "destructive" }),
      },
    );
  }

  async function subirFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast({ title: "Error", description: "Solo se permiten imágenes.", variant: "destructive" });
    if (f.size > 15 * 1024 * 1024) return toast({ title: "Error", description: "La imagen no debe superar 15 MB.", variant: "destructive" });
    setSubiendo("imagen");
    try {
      const datos = new FormData();
      datos.append("image", f);
      const res = await fetch("/api/upload/post-image", { method: "POST", body: datos, credentials: "include" });
      if (!res.ok) throw new Error();
      setImagen((await res.json()).imageUrl);
    } catch {
      toast({ title: "Error", description: "No se pudo subir la imagen.", variant: "destructive" });
    } finally {
      setSubiendo(null);
    }
  }

  async function subirArchivo(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setSubiendo("archivo");
    setAvance(0);
    try {
      setArchivo(await uploadFile(f, { folder: "comunidad", onProgress: setAvance }));
    } catch (err) {
      toast({ title: "No se pudo subir", description: (err as Error).message, variant: "destructive" });
    } finally {
      setSubiendo(null);
    }
  }

  return (
    <form className="ct-caja" data-abierta={abiertaYa || undefined} onSubmit={enviar} aria-label="Publicar en la comunidad">
      <div className="ct-caja-fila">
        <Foto nombre={user.displayName || user.username} url={user.avatarUrl} tam={40} />
        <div className="min-w-0 flex-1">
          <textarea
            className="ct-texto"
            rows={abiertaYa ? 4 : 1}
            value={texto}
            placeholder={abiertaYa ? AYUDA[tipo] : "¿Qué quieres compartir con los hermanos?"}
            aria-label="Tu mensaje para la comunidad"
            onFocus={() => setAbierta(true)}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) enviar(); }}
            data-testid="textarea-new-post"
          />
          {imagen && (
            <div className="ct-previa">
              <img src={imagen} alt="Vista previa" />
              <button type="button" onClick={() => setImagen(null)} aria-label="Quitar la imagen"><X aria-hidden="true" /></button>
            </div>
          )}
          {archivo && <AttachedFile file={archivo} onRemove={() => setArchivo(null)} />}
          {abiertaYa && <LinkDraftPreview text={texto} />}
        </div>
      </div>
      {abiertaYa && (
        <>
          <div className="ct-tipos" role="radiogroup" aria-label="¿Qué vas a compartir?">
            {tipos.map((t) => {
              const Icono = ICONO_TIPO[t.id];
              return (
                <button key={t.id} type="button" role="radio" aria-checked={tipo === t.id} data-tipo={t.id} onClick={() => setTipo(t.id)} data-testid={`tipo-${t.id}`}>
                  <Icono aria-hidden="true" />{t.texto}
                </button>
              );
            })}
          </div>
          <div className="ct-pie">
            <div>
              <button type="button" className="ct-adjuntar" onClick={() => fotoRef.current?.click()} disabled={!!subiendo || !!imagen}>
                {subiendo === "imagen" ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ImagePlus aria-hidden="true" />}Imagen
              </button>
              <button type="button" className="ct-adjuntar" onClick={() => archivoRef.current?.click()} disabled={!!subiendo || !!archivo} data-testid="button-attach-file">
                {subiendo === "archivo" ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Paperclip aria-hidden="true" />}
                {subiendo === "archivo" ? `Subiendo ${Math.round(avance * 100)}%` : "Archivo"}
              </button>
              <input ref={fotoRef} type="file" accept="image/*" hidden onChange={subirFoto} />
              <input ref={archivoRef} type="file" accept={ACCEPT_ALL} hidden onChange={subirArchivo} />
              {texto.length > LARGO - 500 && <span className="ct-cuenta" data-mucho={texto.length > LARGO || undefined}>{`${texto.length}/${LARGO}`}</span>}
            </div>
            <button type="submit" className="ps-boton" disabled={!hayAlgo || publicar.isPending || !!subiendo} data-testid="button-publish-post">
              {publicar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}Publicar
            </button>
          </div>
        </>
      )}
    </form>
  );
}
