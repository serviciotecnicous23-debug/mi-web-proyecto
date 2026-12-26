// Los libros, estudios y materiales que comparten los miembros: por clase o buscando, con su archivo o enlace a la vista. Cada quien
// puede borrar lo que compartió; la Administración, cualquiera.
import { useDeferredValue, useRef, useState } from "react";
import { FileText, Heart, Link2, Loader2, Paperclip, Plus, Search, Share2, Trash2, X } from "lucide-react";
import { Campo, Cargando, Elegir, Linea, Parrafo, Vacio, VentanaLado } from "@/components/admin/campos";
import { useConfirmar } from "@/components/confirmar";
import { Attachment } from "@/components/media/Attachment";
import { ACCEPT_ALL, uploadFile, type UploadedFile } from "@/components/media/upload";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useCreateLibraryResource, useDeleteLibraryResource, useLibraryResources, useToggleLibraryResourceLike } from "@/hooks/use-users";
import { isAdminRole } from "@/lib/utils";
import { contiene } from "@shared/buscar-texto";
import { RESOURCE_CATEGORIES } from "@shared/schema";

type Clase = keyof typeof RESOURCE_CATEGORIES;
type Recurso = {
  id: number; userId: number; title: string; description: string | null; category: string; fileData: string | null; fileUrl: string | null; fileName: string | null; fileSize: number | null;
  createdAt: string | null; user: { username: string; displayName: string | null }; likeCount: number; isLiked: boolean;
};

export function Recursos() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data, isPending } = useLibraryResources();
  const gustar = useToggleLibraryResourceLike();
  const borrar = useDeleteLibraryResource();
  const { pedir, ventana } = useConfirmar();
  const [clase, setClase] = useState<Clase | "">("");
  const [busca, setBusca] = useState("");
  const [compartiendo, setCompartiendo] = useState(false);
  const q = useDeferredValue(busca);
  const todos = (data ?? []) as Recurso[];
  const clases = (Object.keys(RESOURCE_CATEGORIES) as Clase[]).filter((c) => todos.some((r) => r.category === c));
  const ver = todos.filter((r) => (!clase || r.category === clase) && contiene(q, r.title, r.description, r.fileName, r.user.displayName, r.user.username));
  const pasar = async (r: Recurso) => {
    const url = r.fileUrl && /^https?:/.test(r.fileUrl) ? r.fileUrl : `${location.origin}/biblioteca?tab=recursos`;
    try {
      if (navigator.share) return await navigator.share({ title: r.title, url });
      await navigator.clipboard.writeText(`${r.title} ${url}`);
      toast({ title: "Enlace copiado", description: "Pégalo donde quieras compartirlo." });
    } catch {
      // cerró la ventana de compartir
    }
  };
  return (
    <div className="space-y-4">
      <div className="bi-encabeza">
        <h2 className="ig-h2">Recursos</h2>
        <button type="button" className="ps-suave" onClick={() => setCompartiendo(true)} data-testid="recurso-compartir"><Plus aria-hidden="true" />Compartir uno</button>
      </div>
      {todos.length > 4 && <label className="bi-buscar"><Search aria-hidden="true" /><input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar un libro o un estudio" aria-label="Buscar un recurso" data-testid="recursos-buscar" /></label>}
      {clases.length > 1 && (
        <div className="mi-filtros" role="group" aria-label="De qué clase">
          <button type="button" className="mi-filtro" data-puesto={!clase || undefined} aria-pressed={!clase} onClick={() => setClase("")}>Todos</button>
          {clases.map((c) => <button key={c} type="button" className="mi-filtro" data-puesto={clase === c || undefined} aria-pressed={clase === c} onClick={() => setClase(c)} data-testid={`clase-${c}`}>{RESOURCE_CATEGORIES[c]}</button>)}
        </div>
      )}
      {isPending ? <Cargando que="los recursos" /> : !ver.length ? (
        <Vacio icono={FileText} testId="recursos-vacio"><b>{todos.length ? "Nada con eso" : "Todavía no hay recursos"}</b>{todos.length ? "Prueba con otra palabra o con otra clase." : "Comparte el primero: un libro, un estudio, una predicación o un enlace."}</Vacio>
      ) : (
        <ul className="bi-recursos">
          {ver.map((r) => (
            <li key={r.id} className="ps-tarjeta" data-testid={`recurso-${r.id}`}>
              <span className="bi-chip" data-tono="normal">{RESOURCE_CATEGORIES[r.category as Clase] ?? "General"}</span>
              <h3 data-no-traducir>{r.title}</h3>
              {r.description && <p data-no-traducir>{r.description}</p>}
              <Attachment fileData={r.fileData} fileUrl={r.fileUrl} fileName={r.fileName} fileSize={r.fileSize} compact />
              <footer>
                <span><b translate="no">{r.user.displayName || r.user.username}</b>{r.createdAt && <small>{new Date(r.createdAt).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" })}</small>}</span>
                <button type="button" aria-pressed={r.isLiked} onClick={() => gustar.mutate(r.id)} aria-label={r.isLiked ? "Ya no me gusta" : "Me gusta"} data-testid={`recurso-gusta-${r.id}`}><Heart aria-hidden="true" />{r.likeCount > 0 && r.likeCount}</button>
                <button type="button" onClick={() => void pasar(r)} aria-label="Compartir"><Share2 aria-hidden="true" /></button>
                {(r.userId === user?.id || isAdminRole(user?.role)) && (
                  <button type="button" data-tono="borrar" aria-label="Borrar el recurso" onClick={() => pedir({ titulo: "¿Borrar este recurso?", detalle: `«${r.title}» deja de verse para todos. No se puede deshacer.`, boton: "Borrar", accion: () => borrar.mutate(r.id) })} data-testid={`recurso-borrar-${r.id}`}><Trash2 aria-hidden="true" /></button>
                )}
              </footer>
            </li>
          ))}
        </ul>
      )}
      {compartiendo && <VentanaRecurso alCerrar={() => setCompartiendo(false)} />}
      {ventana}
    </div>
  );
}

function VentanaRecurso({ alCerrar }: { alCerrar: () => void }) {
  const crear = useCreateLibraryResource();
  const elegir = useRef<HTMLInputElement>(null);
  const [x, setX] = useState({ titulo: "", detalle: "", clase: "general" as Clase, enlace: "" });
  const [conArchivo, setConArchivo] = useState(false);
  const [archivo, setArchivo] = useState<UploadedFile | null>(null);
  const [subiendo, setSubiendo] = useState<number | null>(null);
  const [falla, setFalla] = useState<string | null>(null);
  const pon = (c: keyof typeof x) => (v: string) => { setFalla(null); setX((a) => ({ ...a, [c]: v })); };
  const subir = async (f: File | undefined) => {
    if (!f) return;
    setFalla(null);
    setSubiendo(0);
    try {
      const r = await uploadFile(f, { folder: "biblioteca", onProgress: setSubiendo });
      setArchivo(r);
      setX((a) => (a.titulo ? a : { ...a, titulo: f.name.replace(/\.[^.]+$/, "") }));
    } catch (e: any) {
      setFalla(e?.message ?? "No se pudo subir el archivo.");
    } finally {
      setSubiendo(null);
    }
  };
  const enlace = x.enlace.trim() && !/^https?:\/\//i.test(x.enlace.trim()) ? `https://${x.enlace.trim()}` : x.enlace.trim();
  const falta = !x.titulo.trim() ? "Ponle un título." : conArchivo ? (archivo ? null : "Elige el archivo.") : /^https?:\/\/[^\s.]+\.\S+$/i.test(enlace) ? null : "Pega el enlace completo.";
  return (
    <VentanaLado titulo="Compartir un recurso" detalle="Lo verán todos los miembros" icono={FileText} alCerrar={alCerrar} testId="ventana-recurso">
      {(cerrar) => ({
        cuerpo: (
          <>
            <div className="pa-modo grid! w-full" role="group" aria-label="Qué vas a compartir">
              <button type="button" aria-pressed={!conArchivo} onClick={() => { setConArchivo(false); setFalla(null); }} data-testid="recurso-enlace">Un enlace</button>
              <button type="button" aria-pressed={conArchivo} onClick={() => { setConArchivo(true); setFalla(null); }} data-testid="recurso-archivo">Un archivo</button>
            </div>
            <div className="ps-tarjeta space-y-3">
            {conArchivo ? (
              <div className="bi-archivo">
                <input ref={elegir} type="file" accept={ACCEPT_ALL} hidden onChange={(e) => { void subir(e.target.files?.[0]); e.target.value = ""; }} data-testid="recurso-elegir" />
                {archivo ? <p><Paperclip aria-hidden="true" /><b data-no-traducir>{archivo.fileName}</b><button type="button" onClick={() => setArchivo(null)} aria-label="Quitar el archivo"><X aria-hidden="true" /></button></p>
                  : <button type="button" className="ps-suave w-full h-12!" disabled={subiendo != null} onClick={() => elegir.current?.click()}>{subiendo == null ? <Paperclip aria-hidden="true" /> : <Loader2 className="animate-spin" aria-hidden="true" />}{subiendo == null ? "Elegir del aparato" : `Subiendo… ${Math.round(subiendo * 100)} %`}</button>}
                {subiendo != null && <span className="pa-barra" aria-hidden="true"><span style={{ width: `${subiendo * 100}%` }} /></span>}
              </div>
            ) : (
              <Campo id="recurso-url" nombre="El enlace" ayuda="De YouTube, Drive o cualquier página."><Linea id="recurso-url" tipo="url" valor={x.enlace} alCambiar={pon("enlace")} testId="recurso-url" pista="https://…" /></Campo>
            )}
            <Campo id="recurso-titulo" nombre="Título" valor={x.titulo} tope={160}><Linea id="recurso-titulo" valor={x.titulo} alCambiar={pon("titulo")} testId="recurso-titulo" tope={160} pista="El progreso del peregrino" /></Campo>
            <Campo id="recurso-clase" nombre="De qué clase"><Elegir id="recurso-clase" valor={x.clase} alCambiar={pon("clase")} testId="recurso-clase">{Object.entries(RESOURCE_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Elegir></Campo>
            <Campo id="recurso-detalle" nombre="De qué trata" opcional valor={x.detalle} tope={600}><Parrafo id="recurso-detalle" valor={x.detalle} alCambiar={pon("detalle")} testId="recurso-detalle" tope={600} lineas={3} /></Campo>
            </div>
          </>
        ),
        pie: (
          <>
            {falla && <p role="alert">{falla}</p>}
            <button type="button" className="ps-boton w-full" disabled={crear.isPending || subiendo != null} data-testid="recurso-guardar" onClick={() => {
              if (falta) return setFalla(falta);
              crear.mutate({
                title: x.titulo.trim(), description: x.detalle.trim() || null, category: x.clase, resourceType: conArchivo ? "documento" : "enlace", fileData: null,
                fileUrl: conArchivo ? archivo!.url : enlace, fileName: conArchivo ? archivo!.fileName : null, fileSize: conArchivo ? archivo!.fileSize : null,
              }, { onSuccess: cerrar });
            }}>{conArchivo ? <Paperclip aria-hidden="true" /> : <Link2 aria-hidden="true" />}{crear.isPending ? "Compartiendo…" : "Compartir"}</button>
          </>
        ),
      })}
    </VentanaLado>
  );
}
