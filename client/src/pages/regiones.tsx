// El muro de cada país donde está el ministerio: publicaciones con foto o video, reacciones y encuestas. Quien administra,
// además, agrega, cambia y desactiva los países.
import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Hueco, NoLlego, Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import { FotoPersona, Publicacion } from "@/components/pagina/ig2-muro";
import { Moderar } from "@/components/moderacion/moderar";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { REACTION_TYPES } from "@shared/schema";
import type { MinistryRegion } from "@shared/schema";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Loader2, Send, Trash2, MapPin, Globe, ImagePlus, X,
  Flame, Heart, HandHeart, ThumbsUp, Music, BarChart3, Plus, Minus,
  Settings, Pencil,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SocialLinksDisplay, SocialLinksFormFields } from "@/components/SocialLinks";
import { useConfirmar } from "@/components/confirmar";
import { withAccents } from "@shared/labels";
import { isAdminRole } from "@/lib/utils";

type RegionPost = {
  id: number;
  userId: number;
  region: string;
  content: string;
  imageUrl: string | null;
  createdAt: string;
  user?: { displayName: string; username: string; avatarUrl: string | null };
  reacciones: { tipo: string; cuantas: number; mia: boolean }[];
  encuesta: { pregunta: string; opciones: { id: number; texto: string; votos: number }[]; miVoto: number | null } | null;
};

const MURO = ["/api/region-posts"];
/** Cambia una publicación donde se ve, sin volver a pedir el muro. */
const cambiarPublicacion = (id: number, f: (p: RegionPost) => RegionPost) =>
  queryClient.setQueryData<RegionPost[]>(MURO, (ps) => ps?.map((p) => (p.id === id ? f(p) : p)));

const REACTION_ICONS: Record<string, typeof Flame> = {
  fuego: Flame,
  oracion: HandHeart,
  amen: ThumbsUp,
  corazon: Heart,
  alabanza: Music,
};

function ReactionBar({ post, puede }: { post: RegionPost; puede: boolean }) {
  const { toast } = useToast();
  const reaccionar = useMutation({
    mutationFn: async (tipo: string) => (await apiRequest("POST", `/api/region-posts/${post.id}/reactions`, { reactionType: tipo })).json() as Promise<{ added: boolean }>,
    onSuccess: ({ added }, tipo) =>
      cambiarPublicacion(post.id, (p) => {
        const antes = p.reacciones.find((r) => r.tipo === tipo) ?? { tipo, cuantas: 0, mia: false };
        const ahora = { tipo, mia: added, cuantas: Math.max(0, antes.cuantas + Number(added) - Number(antes.mia)) };
        return { ...p, reacciones: [...p.reacciones.filter((r) => r.tipo !== tipo), ahora] };
      }),
    onError: () => void toast({ title: "No se pudo", description: "Inténtalo otra vez.", variant: "destructive" }),
  });

  return (
    <div className="ig2-reacciones">
      {Object.entries(REACTION_TYPES).map(([tipo, nombre]) => {
        const Icono = REACTION_ICONS[tipo];
        const r = post.reacciones.find((x) => x.tipo === tipo);
        return (
          <button
            key={tipo}
            type="button"
            className="ig2-reaccion"
            aria-pressed={!!r?.mia}
            aria-label={nombre}
            onClick={() => reaccionar.mutate(tipo)}
            disabled={!puede || reaccionar.isPending}
            data-testid={`button-reaction-${tipo}-${post.id}`}
            title={nombre}
          >
            <Icono aria-hidden="true" />
            {!!r?.cuantas && <span>{r.cuantas}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Encuesta({ post, puede }: { post: RegionPost; puede: boolean }) {
  const { toast } = useToast();
  const votar = useMutation({
    mutationFn: async (id: number) => void (await apiRequest("POST", `/api/region-polls/${id}/vote`)),
    onSuccess: (_, id) =>
      cambiarPublicacion(post.id, (p) => p.encuesta ? { ...p, encuesta: { ...p.encuesta, miVoto: id, opciones: p.encuesta.opciones.map((o) => (o.id === id ? { ...o, votos: o.votos + 1 } : o)) } } : p),
    onError: () => void toast({ title: "No se pudo", description: "Inténtalo otra vez.", variant: "destructive" }),
  });
  const e = post.encuesta;
  if (!e) return null;
  const total = e.opciones.reduce((s, o) => s + o.votos, 0);
  const voto = e.miVoto != null;

  return (
    <div className="ig2-encuesta">
      <b><BarChart3 aria-hidden="true" /><span data-no-traducir>{e.pregunta}</span></b>
      {e.opciones.map((o) => {
        const pct = total > 0 ? Math.round((o.votos / total) * 100) : 0;
        return (
          <button
            key={o.id}
            type="button"
            className="ig2-voto"
            data-mio={e.miVoto === o.id || undefined}
            onClick={() => votar.mutate(o.id)}
            disabled={voto || !puede || votar.isPending}
            data-testid={`button-poll-option-${o.id}`}
          >
            {voto && <i aria-hidden="true" style={{ width: `${pct}%` }} />}
            <span data-no-traducir>{o.texto}</span>
            {voto && <small>{pct}% ({o.votos})</small>}
          </button>
        );
      })}
      <p className="ig2-votos">
        <span>{total}</span> <span>{total === 1 ? "voto" : "votos"}</span>
      </p>
    </div>
  );
}

function RegionManagementPanel() {
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editRegion, setEditRegion] = useState<MinistryRegion | null>(null);
  const [newRegionName, setNewRegionName] = useState("");
  const [editRegionName, setEditRegionName] = useState("");
  const [editSocial, setEditSocial] = useState({
    facebook: "", instagram: "", youtube: "", tiktok: "", twitter: "", website: "",
  });

  const { data: regions = [], isLoading, isError, refetch } = useQuery<MinistryRegion[]>({
    queryKey: ["/api/ministry-regions"],
  });

  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      await apiRequest("POST", "/api/ministry-regions", { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ministry-regions"] });
      setNewRegionName("");
      setShowAddDialog(false);
      toast({ title: "Región creada", description: "La región ha sido creada exitosamente." });
    },
    onError: () => {
      toast({ title: "Error", description: "No se pudo crear la región.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<MinistryRegion> }) => {
      await apiRequest("PATCH", `/api/ministry-regions/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ministry-regions"] });
      setEditRegion(null);
      toast({ title: "Región actualizada", description: "La región ha sido actualizada." });
    },
    onError: () => {
      toast({ title: "Error", description: "No se pudo actualizar la región.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/ministry-regions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ministry-regions"] });
      toast({ title: "Región eliminada", description: "La región ha sido eliminada." });
    },
    onError: () => {
      toast({ title: "Error", description: "No se pudo eliminar la región.", variant: "destructive" });
    },
  });

  return (
    <>
      <section className="pg-tarjeta ig2-panel">
        <header>
          <div>
            <h2 className="pg-h2">Gestionar Regiones</h2>
            <p className="pg-texto">Agregar, editar o desactivar regiones del ministerio</p>
          </div>
          <button type="button" className="pg-suave" onClick={() => setShowAddDialog(true)} data-testid="button-add-region">
            <Plus aria-hidden="true" /> Nueva Región
          </button>
        </header>
        {isLoading ? <Hueco cuantos={1} /> : isError ? <NoLlego alIntentar={refetch} /> : regions.length === 0 ? (
          <p className="pg-texto">No hay regiones configuradas.</p>
        ) : (
          <ul>
            {regions.map((region) => (
              <li key={region.id} data-testid={`region-item-${region.id}`}>
                <div>
                  <b>{withAccents(region.name)}</b>
                </div>
                <div>
                  <label className="ig2-interruptor">
                    <Switch
                      checked={region.isActive}
                      onCheckedChange={(checked) =>
                        updateMutation.mutate({ id: region.id, data: { isActive: checked } })
                      }
                      disabled={updateMutation.isPending}
                      data-testid={`switch-region-active-${region.id}`}
                    />
                    <span>{region.isActive ? "Activa" : "Inactiva"}</span>
                  </label>
                  <button
                    type="button"
                    className="ig2-icono"
                    aria-label="Editar"
                    title="Editar"
                    onClick={() => {
                      setEditRegion(region);
                      setEditRegionName(region.name);
                      setEditSocial({
                        facebook: (region as any).facebook || "",
                        instagram: (region as any).instagram || "",
                        youtube: (region as any).youtube || "",
                        tiktok: (region as any).tiktok || "",
                        twitter: (region as any).twitter || "",
                        website: (region as any).website || "",
                      });
                    }}
                    data-testid={`button-edit-region-${region.id}`}
                  >
                    <Pencil aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="ig2-icono"
                    aria-label="Borrar la región"
                    title="Borrar la región"
                    onClick={() => pedir({ titulo: `¿Borrar la región «${withAccents(region.name)}»?`, detalle: "No se puede deshacer.", boton: "Borrar la región", accion: () => deleteMutation.mutate(region.id) })}
                    disabled={deleteMutation.isPending}
                    data-testid={`button-delete-region-${region.id}`}
                  >
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="pg-ventana">
          <DialogHeader>
            <DialogTitle>Nueva Región</DialogTitle>
            <DialogDescription>Ingresa el nombre de la nueva región del ministerio.</DialogDescription>
          </DialogHeader>
          <Input
            placeholder="Nombre de la región"
            aria-label="Nombre de la región"
            value={newRegionName}
            onChange={(e) => setNewRegionName(e.target.value)}
            data-testid="input-new-region-name"
          />
          <DialogFooter>
            <button
              type="button"
              className="pg-suave"
              onClick={() => setShowAddDialog(false)}
              data-testid="button-cancel-add-region"
            >
              Cancelar
            </button>
            <button
              type="button"
              className="pg-boton"
              onClick={() => {
                if (newRegionName.trim()) createMutation.mutate(newRegionName.trim());
              }}
              disabled={!newRegionName.trim() || createMutation.isPending}
              data-testid="button-confirm-add-region"
            >
              {createMutation.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Crear Región
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editRegion} onOpenChange={(open) => { if (!open) setEditRegion(null); }}>
        <DialogContent className="pg-ventana sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Región</DialogTitle>
            <DialogDescription>Modifica el nombre y redes sociales de la región.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Nombre de la región"
              value={editRegionName}
              onChange={(e) => setEditRegionName(e.target.value)}
              data-testid="input-edit-region-name"
            />
            <SocialLinksFormFields
              values={editSocial}
              onChange={(field, value) => setEditSocial({ ...editSocial, [field]: value })}
            />
          </div>
          <DialogFooter>
            <button
              type="button"
              className="pg-suave"
              onClick={() => setEditRegion(null)}
              data-testid="button-cancel-edit-region"
            >
              Cancelar
            </button>
            <button
              type="button"
              className="pg-boton"
              onClick={() => {
                if (editRegion && editRegionName.trim()) {
                  updateMutation.mutate({
                    id: editRegion.id,
                    data: {
                      name: editRegionName.trim(),
                      facebook: editSocial.facebook.trim() || null,
                      instagram: editSocial.instagram.trim() || null,
                      youtube: editSocial.youtube.trim() || null,
                      tiktok: editSocial.tiktok.trim() || null,
                      twitter: editSocial.twitter.trim() || null,
                      website: editSocial.website.trim() || null,
                    } as any,
                  });
                }
              }}
              disabled={!editRegionName.trim() || updateMutation.isPending}
              data-testid="button-confirm-edit-region"
            >
              {updateMutation.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Guardar
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {ventana}
    </>
  );
}

export default function RegionesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedRegion, setSelectedRegion] = useState<string>("");
  const [showManageRegions, setShowManageRegions] = useState(false);
  const [newPost, setNewPost] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showPoll, setShowPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { pedir, ventana } = useConfirmar();

  const { data: regions = [], isLoading: regionsLoading, isError: fallaronRegiones, refetch: pedirRegiones } = useQuery<MinistryRegion[]>({
    queryKey: ["/api/ministry-regions"],
  });

  const activeRegions = regions.filter((r) => r.isActive);

  useEffect(() => {
    if (activeRegions.length > 0 && !selectedRegion) {
      setSelectedRegion(activeRegions[0].name);
    }
    if (activeRegions.length > 0 && selectedRegion && !activeRegions.find((r) => r.name === selectedRegion)) {
      setSelectedRegion(activeRegions[0].name);
    }
  }, [activeRegions, selectedRegion]);

  const { data: allPosts = [], isLoading, isError: fallaronPublicaciones, refetch: pedirPublicaciones } = useQuery<RegionPost[]>({
    queryKey: MURO,
  });

  const filteredPosts = allPosts.filter((p) => p.region === selectedRegion);

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  function clearImage() {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function resetForm() {
    setNewPost("");
    clearImage();
    setShowPoll(false);
    setPollQuestion("");
    setPollOptions(["", ""]);
  }

  const createMutation = useMutation({
    mutationFn: async () => {
      let imageUrl: string | null = null;

      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const uploadRes = await fetch("/api/upload/region-image", {
          method: "POST",
          body: formData,
          credentials: "include",
        });
        if (!uploadRes.ok) throw new Error("Error al subir imagen");
        const uploadData = await uploadRes.json();
        imageUrl = uploadData.imageUrl;
      }

      const postRes = await apiRequest("POST", "/api/region-posts", {
        region: selectedRegion,
        content: newPost.trim(),
        imageUrl,
      });
      const post = await postRes.json();

      if (showPoll && pollQuestion.trim()) {
        const validOptions = pollOptions.filter((o) => o.trim());
        if (validOptions.length >= 2) {
          await apiRequest("POST", `/api/region-posts/${post.id}/poll`, {
            question: pollQuestion.trim(),
            options: validOptions,
          });
        }
      }

      return post;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MURO });
      resetForm();
      toast({ title: "Publicado", description: "Tu mensaje ha sido publicado en la región." });
    },
    onError: () => {
      toast({ title: "Error", description: "No se pudo publicar el mensaje.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/region-posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MURO });
      toast({ title: "Eliminado", description: "El mensaje ha sido eliminado." });
    },
    onError: (error: Error) => {
      toast({ title: "Error al eliminar", description: error.message || "No se pudo eliminar la publicación.", variant: "destructive" });
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newPost.trim()) return;
    createMutation.mutate();
  }

  function addPollOption() {
    if (pollOptions.length < 6) setPollOptions([...pollOptions, ""]);
  }

  function removePollOption(index: number) {
    if (pollOptions.length > 2) setPollOptions(pollOptions.filter((_, i) => i !== index));
  }

  function updatePollOption(index: number, value: string) {
    const updated = [...pollOptions];
    updated[index] = value;
    setPollOptions(updated);
  }

  const region = activeRegions.find((r) => r.name === selectedRegion) as (MinistryRegion & Record<string, any>) | undefined;
  const administra = isAdminRole(user?.role);

  return (
    <Pagina>
      <Portada icono={Globe} titulo="Regiones" texto="Muro de actividades por región del ministerio" testId="text-regiones-title">
        {administra && (
          <button
            type="button"
            className="pg-suave"
            aria-pressed={showManageRegions}
            onClick={() => setShowManageRegions(!showManageRegions)}
            data-testid="button-toggle-manage-regions"
          >
            {showManageRegions ? <X aria-hidden="true" /> : <Settings aria-hidden="true" />}
            <span>Gestionar Regiones</span>
          </button>
        )}
      </Portada>

      {showManageRegions && administra && <RegionManagementPanel />}

      {regionsLoading ? <Hueco /> : fallaronRegiones ? <NoLlego alIntentar={pedirRegiones} /> : activeRegions.length === 0 ? (
        <Vacio icono={MapPin} titulo="No hay regiones activas">
          <p>
            {administra
              ? "Agrega regiones usando el botón 'Gestionar Regiones'."
              : "No hay regiones disponibles en este momento."}
          </p>
        </Vacio>
      ) : (
        <>
          <div className="pg-filtros" role="group" data-testid="tabs-regions">
            {activeRegions.map((r) => (
              <button key={r.id} type="button" aria-pressed={r.name === selectedRegion} onClick={() => setSelectedRegion(r.name)} data-testid={`tab-region-${r.name.toLowerCase().replace(/\s/g, "-")}`}>
                {withAccents(r.name)}
              </button>
            ))}
          </div>

          {region && (
            <div className="pg-parte">
              {/* Region social links */}
              {(region.facebook || region.instagram || region.youtube || region.tiktok || region.twitter || region.website) && (
                <div className="ig2-redes-fila">
                  <span>Redes:</span>
                  <div className="ig2-redes"><SocialLinksDisplay data={region as any} /></div>
                </div>
              )}

              {user && (
                <form onSubmit={handleSubmit} className="pg-tarjeta ig2-escribir">
                  <div className="ig2-fila">
                    <FotoPersona nombre={user.displayName || user.username} url={user.avatarUrl} />
                    <Textarea
                      value={newPost}
                      onChange={(e) => setNewPost(e.target.value)}
                      placeholder={`Comparte algo con la región ${withAccents(region.name)}...`}
                      aria-label={`Comparte algo con la región ${withAccents(region.name)}...`}
                      data-testid="input-region-post"
                    />
                  </div>

                  {imagePreview && (
                    <div className="ig2-previa">
                      <img src={imagePreview} alt="Vista previa" />
                      <button type="button" onClick={clearImage} aria-label="Quitar la imagen" title="Quitar la imagen" data-testid="button-clear-image">
                        <X aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {showPoll && (
                    <div className="ig2-caja">
                      <Input
                        placeholder="Pregunta de la encuesta..."
                        aria-label="Pregunta de la encuesta..."
                        value={pollQuestion}
                        onChange={(e) => setPollQuestion(e.target.value)}
                        data-testid="input-poll-question"
                      />
                      {pollOptions.map((opt, i) => (
                        <div key={i}>
                          <Input
                            placeholder={`Opción ${i + 1}`}
                            aria-label={`Opción ${i + 1}`}
                            value={opt}
                            onChange={(e) => updatePollOption(i, e.target.value)}
                            data-testid={`input-poll-option-${i}`}
                          />
                          {pollOptions.length > 2 && (
                            <button type="button" className="ig2-icono" aria-label="Quitar la opción" title="Quitar la opción" onClick={() => removePollOption(i)} data-testid={`button-remove-poll-option-${i}`}>
                              <Minus aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      ))}
                      {pollOptions.length < 6 && (
                        <button type="button" className="pg-suave" onClick={addPollOption} data-testid="button-add-poll-option">
                          <Plus aria-hidden="true" /> Agregar opción
                        </button>
                      )}
                    </div>
                  )}

                  <div className="ig2-pie">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageSelect}
                      data-testid="input-region-image"
                    />
                    <button type="button" className="pg-suave" onClick={() => fileInputRef.current?.click()} data-testid="button-attach-image">
                      <ImagePlus aria-hidden="true" /> Imagen
                    </button>
                    <label className="ig2-interruptor">
                      <Switch checked={showPoll} onCheckedChange={setShowPoll} data-testid="switch-toggle-poll" />
                      <span>Encuesta</span>
                    </label>
                    <button type="submit" className="pg-boton" disabled={createMutation.isPending || !newPost.trim()} data-testid="button-submit-region-post">
                      {createMutation.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
                      Publicar
                    </button>
                  </div>
                </form>
              )}

              {isLoading ? <Hueco /> : fallaronPublicaciones ? <NoLlego alIntentar={pedirPublicaciones} /> : filteredPosts.length === 0 ? (
                <Vacio icono={MapPin} titulo={`Sin publicaciones en ${withAccents(region.name)}`}>
                  {user && <p>Sé la primera persona en compartir algo.</p>}
                </Vacio>
              ) : (
                <div className="ig2-muro">
                  {filteredPosts.map((post) => (
                    <Publicacion
                      key={post.id}
                      nombre={post.user?.displayName || post.user?.username || "?"}
                      avatar={post.user?.avatarUrl}
                      fecha={post.createdAt}
                      texto={post.content}
                      imagen={post.imageUrl}
                      borrando={deleteMutation.isPending}
                      alBorrar={user && (isAdminRole(user.role) || user.id === post.userId) ? () => pedir({ titulo: "¿Borrar esta publicación?", detalle: "No se puede deshacer.", boton: "Borrar la publicación", accion: () => deleteMutation.mutate(post.id) }) : undefined}
                      ids={{ tarjeta: `card-region-post-${post.id}`, autor: `text-post-author-${post.id}`, fecha: `text-post-date-${post.id}`, texto: `text-post-content-${post.id}`, borrar: `button-delete-region-post-${post.id}` }}
                    >
                      <ReactionBar post={post} puede={!!user} />
                      <Encuesta post={post} puede={!!user} />
                      {!!user && post.userId !== user.id && <Moderar tipo="region" id={post.id} userId={post.userId} autor={post.user} boton="ig2-mini" />}
                    </Publicacion>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
      {ventana}
    </Pagina>
  );
}
