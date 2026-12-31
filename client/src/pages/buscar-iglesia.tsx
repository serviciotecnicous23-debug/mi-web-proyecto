import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { CheckCircle, Clock, ExternalLink, Globe, Heart, HouseHeart, MapPin, Search } from "lucide-react";
import { Link } from "wouter";
import { Hueco, NoLlego, Pagina, Portada, Vacio } from "@/components/pagina/pagina";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { loginUrl } from "@/lib/login-redirect";
import { contiene } from "@shared/buscar-texto";
import { withAccents } from "@shared/labels";

export default function BuscarIglesiaPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedChurch, setSelectedChurch] = useState<any>(null);
  const [notes, setNotes] = useState("");

  const [pedidas, setPedidas] = useState<number[]>([]);
  const { data: churches, isLoading, refetch } = useQuery({
    queryKey: ["/api/churches/active"],
    queryFn: async () => {
      const res = await fetch("/api/churches/active");
      if (!res.ok) throw new Error("Error");
      return res.json();
    },
  });

  const requestMutation = useMutation({
    mutationFn: async (data: { targetChurchId: number; notes?: string }) => {
      const res = await fetch("/api/member-channeling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      // (el servidor dice por qué: ya es parte de ella, ya no está en la lista…)
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.message || "No se pudo enviar la solicitud.");
      return res.json();
    },
    onSuccess: () => {
      if (selectedChurch) setPedidas((x) => [...x, selectedChurch.id]);
      setSelectedChurch(null);
      setNotes("");
      // la fila de la iglesia del perfil y «Mi iglesia» guardan /api/mi-iglesia un rato: se borra lo guardado para que lo
      // pidan otra vez. Con reset (y no invalidate) no se ve la respuesta vieja («Todavía no estás…») mientras llega la
      // nueva, ni se queda a la vista sin internet: esperan hasta tener «Tu solicitud está en camino»
      void queryClient.resetQueries({ queryKey: ["/api/mi-iglesia"] });
      toast({ title: "Solicitud enviada", description: "El pastor de la iglesia revisará tu solicitud." });
    },
    onError: (fallo) => {
      toast({ title: "Error", description: fallo.message, variant: "destructive" });
    },
  });

  const filtered = churches?.filter((c: any) => contiene(search, c.name, c.city, c.country));

  return (
    <Pagina ancho="ancha">
      <Portada icono={HouseHeart} titulo="Buscar iglesia aliada"
        texto="Encuentra una iglesia de la red de Avivando el Fuego cerca de ti y solicita unirte. Tu solicitud será revisada por el pastor local." />

      <div className="pg-buscar">
        <Search aria-hidden />
        <Input type="search" placeholder="Buscar por nombre, ciudad o país..." aria-label="Buscar por nombre, ciudad o país" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {isLoading ? <Hueco /> : !churches ? (
        <NoLlego alIntentar={refetch} />
      ) : !filtered?.length ? (
        <Vacio icono={HouseHeart} titulo={search.trim() ? "No se encontraron iglesias. Intenta con otra búsqueda." : "Todavía no hay iglesias aliadas para mostrar."} />
      ) : (
        <div className="pg-tres">
          {filtered.map((church: any) => (
            <article key={church.id} className="pg-tarjeta flex flex-col overflow-hidden">
              {church.imageUrl && <img src={church.imageUrl} alt="" loading="lazy" className="-mx-4 -mt-[17px] mb-4 h-40 w-[calc(100%+2rem)] max-w-none object-cover md:-mx-[22px] md:-mt-[22px] md:w-[calc(100%+44px)]" />}
              <div className="flex items-start gap-3">
                {church.logoUrl && <img src={church.logoUrl} alt="" loading="lazy" className="h-12 w-12 rounded-2xl object-cover" />}
                <div className="min-w-0 flex-1">
                  <h2 className="text-[18px]/6 font-extrabold wrap-anywhere" translate="no">{church.name}</h2>
                  {church.pastor && <p className="pg-texto"><span>Pastor:</span> <span translate="no">{church.pastor}</span></p>}
                </div>
              </div>
              {(church.city || church.country) && <p className="pg-texto mt-2 flex items-center gap-2"><MapPin className="h-5 w-5 shrink-0" aria-hidden /> <span>{[church.city, withAccents(church.country)].filter(Boolean).join(", ")}</span></p>}
              {church.description && <p className="mt-2 line-clamp-3" data-no-traducir>{church.description}</p>}
              {(church.website || church.facebook) && (
                <div className="mt-1 flex flex-wrap gap-x-5">
                  {church.website && <a href={church.website} target="_blank" rel="noopener noreferrer" className="pg-enlace"><Globe aria-hidden /> Web</a>}
                  {church.facebook && <a href={church.facebook} target="_blank" rel="noopener noreferrer" className="pg-enlace"><ExternalLink aria-hidden /> Facebook</a>}
                </div>
              )}
              <div className="mt-auto pt-3">
                {user?.churchId === church.id ? <span className="pg-chip" data-tono="bien"><CheckCircle aria-hidden /> Ya eres miembro</span>
                  : pedidas.includes(church.id) ? <span className="pg-chip" data-tono="ojo"><Clock aria-hidden /> Solicitud enviada</span>
                    : user && !user.churchId ? <button type="button" className="pg-boton" data-todo onClick={() => setSelectedChurch(church)}><Heart aria-hidden /> Solicitar unirme</button>
                      : !user && <Link href={loginUrl("/buscar-iglesia")} className="pg-suave" data-todo><Heart aria-hidden /> Entra para pedir unirte</Link>}
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={!!selectedChurch} onOpenChange={() => setSelectedChurch(null)}>
        <DialogContent className="pg-ventana">
          <DialogHeader>
            <DialogTitle>Solicitar unirme a <span translate="no">{selectedChurch?.name}</span></DialogTitle>
            <DialogDescription>
              Tu solicitud será revisada por el pastor de la iglesia. Al enviar, das tu consentimiento para ser vinculado a esta congregación.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="unirme-nota">Mensaje (opcional)</Label>
            <Textarea id="unirme-nota" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Cuéntale al pastor por qué te gustaría unirte..." rows={3} maxLength={1000} />
          </div>
          <DialogFooter>
            <button type="button" className="pg-suave" onClick={() => setSelectedChurch(null)}>Cancelar</button>
            <button type="button" className="pg-boton" onClick={() => requestMutation.mutate({ targetChurchId: selectedChurch.id, notes: notes || undefined })} disabled={requestMutation.isPending}>
              {requestMutation.isPending ? "Enviando..." : "Enviar solicitud"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Pagina>
  );
}
