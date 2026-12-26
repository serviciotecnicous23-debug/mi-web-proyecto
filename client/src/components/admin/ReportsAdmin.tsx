// Comunidad → Denuncias: lo que los miembros denunciaron, junto cuando es de lo mismo, con la medida a un toque.
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, ChevronRight, Flag, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { Link } from "wouter";
import { Cargando, Vacio } from "@/components/admin/campos";
import type { Confirmacion } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { haceTanto } from "@shared/miembros";
import { MOTIVOS_DE_DENUNCIA, NOMBRE_DEL_TIPO, type MotivoDeDenuncia, type TipoDenunciable } from "@shared/reports";
import "./denuncias.css";

type Denuncia = {
  id: number;
  contentType: TipoDenunciable;
  contentId: number;
  reason: MotivoDeDenuncia;
  details: string | null;
  status: "pendiente" | "revisada" | "descartada";
  createdAt: string;
  reviewedAt: string | null;
  reporterName: string | null;
  content: string | null;
  authorId: number | null;
  authorName: string | null;
  postId: number | null;
  /** En los mensajes de la charla del barrio: el personaje que lo escribió. */
  gameCharacterId?: number | null;
};

type Grupo = { clave: string; principal: Denuncia; denuncias: Denuncia[]; pendiente: boolean };

const CLAVE_LISTA = ["/api/admin/reports"];

/** Una persona no se borra desde aquí: se abre su ventana, donde se le habla, se desactiva o se elimina su cuenta. */
const RUTA_PARA_BORRAR: Record<Exclude<TipoDenunciable, "persona">, (id: number) => string> = {
  publicacion: (id) => `/api/posts/${id}`,
  comentario: (id) => `/api/post-comments/${id}`,
  oracion: (id) => `/api/prayer-requests/${id}`,
  // un jugador no se borra: se lo saca de la ciudad (puede seguir sirviendo en el templo)
  jugador: (id) => `/api/jerusalen/admin/jugador/${id}`,
  // un mensaje de la charla de un barrio se oculta para todos
  mensaje: (id) => `/api/jerusalen/barrio/chat/${id}`,
  club: (id) => `/api/reading-club/${id}`,
  "club-comentario": (id) => `/api/reading-club-comments/${id}`,
  grupo: (id) => `/api/small-group-messages/${id}`,
  iglesia: (id) => `/api/church-posts/${id}`,
  region: (id) => `/api/region-posts/${id}`,
};

const DONDE_VERLO: Record<Exclude<TipoDenunciable, "persona">, (d: Denuncia) => string> = {
  publicacion: () => "/comunidad",
  comentario: () => "/comunidad",
  oracion: () => "/oracion",
  jugador: () => "/juegos/aprendiz-del-templo",
  mensaje: () => "/juegos/aprendiz-del-templo",
  club: () => "/biblioteca?tab=club",
  "club-comentario": () => "/biblioteca?tab=club",
  grupo: () => "/grupos",
  iglesia: () => "/iglesias",
  region: () => "/regiones",
};

/** Agrupa las denuncias por contenido: pendientes primero. */
function agrupar(lista: Denuncia[]): Grupo[] {
  const mapa = new Map<string, Denuncia[]>();
  for (const d of lista) {
    const clave = `${d.contentType}:${d.contentId}`;
    mapa.set(clave, [...(mapa.get(clave) || []), d]);
  }
  return [...mapa.entries()]
    .map(([clave, denuncias]) => ({
      clave,
      denuncias,
      principal: denuncias[0],
      pendiente: denuncias.some((d) => d.status === "pendiente"),
    }))
    .sort((a, b) => Number(b.pendiente) - Number(a.pendiente));
}

export function usePendingReportsCount(enabled: boolean): number {
  const { data } = useQuery<Denuncia[]>({ queryKey: CLAVE_LISTA, enabled });
  return useMemo(() => agrupar(data || []).filter((g) => g.pendiente).length, [data]);
}

export function ReportsAdmin({ confirmar, abrirCuenta }: { confirmar: (c: Confirmacion) => void; /** Abre la ventana de una persona. */ abrirCuenta?: (id: number) => void }) {
  const { data, isLoading, error, refetch } = useQuery<Denuncia[]>({ queryKey: CLAVE_LISTA });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [verResueltas, setVerResueltas] = useState(false);
  const grupos = useMemo(() => agrupar(data || []), [data]);
  const pendientes = grupos.filter((g) => g.pendiente);
  const resueltas = grupos.filter((g) => !g.pendiente);

  const resolver = useMutation({
    mutationFn: async ({ grupo, accion }: { grupo: Grupo; accion: "borrar" | "descartar" | "sacar" }) => {
      const d = grupo.principal;
      if ((accion === "borrar" || accion === "sacar") && d.content !== null && d.contentType !== "persona") {
        const r = await fetch(RUTA_PARA_BORRAR[d.contentType](d.contentId), { method: "DELETE", credentials: "include" });
        if (!r.ok && r.status !== 404) throw new Error("No se pudo borrar el contenido.");
      }
      // el autor de un mensaje de la charla también puede quedar fuera de la ciudad (y de la charla)
      if (accion === "sacar" && d.gameCharacterId) {
        const r = await fetch(`/api/jerusalen/admin/jugador/${d.gameCharacterId}`, { method: "DELETE", credentials: "include" });
        if (!r.ok && r.status !== 404) throw new Error("No se pudo sacar al autor de la ciudad.");
      }
      const r = await fetch(`/api/admin/reports/${d.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: accion === "descartar" ? "descartada" : "revisada" }),
      });
      if (!r.ok) throw new Error("No se pudo cerrar la denuncia.");
    },
    onSuccess: (_d, { accion }) => {
      toast({ title: accion === "descartar" ? "Queda como está" : "Denuncia atendida" });
      queryClient.invalidateQueries({ queryKey: CLAVE_LISTA });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (err: Error) => toast({ title: "Algo falló", description: err.message, variant: "destructive" }),
  });

  const tarjeta = (g: Grupo) => {
    const d = g.principal;
    const motivos = [...new Set(g.denuncias.map((x) => MOTIVOS_DE_DENUNCIA[x.reason] || x.reason))];
    const esPersona = d.contentType === "persona";
    const medida = d.contentType === "jugador" ? "Sacarlo de la ciudad" : d.contentType === "mensaje" ? "Borrar el mensaje" : "Borrarlo";
    return (
      <li key={g.clave} className="ps-tarjeta dn-una" data-resuelta={!g.pendiente || undefined} data-testid={`report-${g.clave}`}>
        <div className="dn-arriba">
          <i aria-hidden="true">{esPersona ? <UserRound /> : <Flag />}</i>
          <div>
            <b>{NOMBRE_DEL_TIPO[d.contentType]}</b>
            <small>{`${g.denuncias.length === 1 ? "1 denuncia" : `${g.denuncias.length} denuncias`} · ${haceTanto(d.createdAt)}`}</small>
          </div>
          {!g.pendiente && <span className="pa-chip" data-s={d.status === "revisada" ? "al-dia" : "pausa"}>{d.status === "revisada" ? "Atendida" : "Descartada"}</span>}
        </div>
        <p className="dn-motivo">{motivos.join(" · ")}</p>
        {d.content !== null ? <blockquote><small>{d.authorName || "Sin autor"}</small>{d.content}</blockquote> : <p className="text-sm text-muted-foreground">Ya no existe.</p>}
        {g.denuncias.filter((x) => x.details).map((x) => <p key={x.id} className="dn-dijo"><b translate="no">{x.reporterName || "Un miembro"}</b>{`: ${x.details}`}</p>)}
        {g.pendiente && (
          <>
            <div className="dn-hacer">
              {!!d.authorId && !!abrirCuenta && <button type="button" className={esPersona ? "ps-boton" : "ps-suave"} onClick={() => abrirCuenta(d.authorId!)} data-testid={`button-report-cuenta-${g.clave}`}><UserRound aria-hidden="true" /> Ver su cuenta</button>}
              {esPersona && <button type="button" className="ps-suave" disabled={resolver.isPending} onClick={() => resolver.mutate({ grupo: g, accion: "borrar" })} data-testid={`button-report-atendida-${g.clave}`}><Check aria-hidden="true" /> Ya la atendí</button>}
              {d.content !== null && !esPersona && (
                <button type="button" className="ps-suave" data-tono="mal" disabled={resolver.isPending} data-testid={`button-report-borrar-${g.clave}`}
                  onClick={() => confirmar({ titulo: `¿${medida}?`, detalle: "No se puede deshacer.", boton: medida, accion: () => resolver.mutate({ grupo: g, accion: "borrar" }) })}><Trash2 aria-hidden="true" /> {medida}</button>
              )}
              {d.contentType === "mensaje" && !!d.gameCharacterId && (
                <button type="button" className="ps-suave" data-tono="mal" disabled={resolver.isPending} data-testid={`button-report-sacar-${g.clave}`}
                  onClick={() => confirmar({ titulo: "¿Borrar el mensaje y sacar al autor de la ciudad?", detalle: "No se puede deshacer.", boton: "Borrar y sacar", accion: () => resolver.mutate({ grupo: g, accion: "sacar" }) })}><Trash2 aria-hidden="true" /> Borrarlo y sacar al autor</button>
              )}
              <button type="button" className="ps-suave" data-tono="bien" disabled={resolver.isPending} onClick={() => resolver.mutate({ grupo: g, accion: "descartar" })} data-testid={`button-report-descartar-${g.clave}`}><Check aria-hidden="true" /> {d.content !== null ? "Está bien, dejarlo" : "Cerrar"}</button>
            </div>
            {!esPersona && <Link href={DONDE_VERLO[d.contentType as Exclude<TipoDenunciable, "persona">](d)} className="dn-donde">Ver dónde está <ChevronRight aria-hidden="true" /></Link>}
          </>
        )}
      </li>
    );
  };

  return (
    <section className="pa pa-sitio space-y-3" aria-label="Denuncias" data-testid="panel-denuncias">
      <header className="ps-parte">
        <i aria-hidden="true"><ShieldCheck /></i>
        <div><h2>Denuncias</h2><p>{isLoading ? "Cargando…" : pendientes.length ? (pendientes.length === 1 ? "1 por revisar" : `${pendientes.length} por revisar`) : "Nada por revisar"}</p></div>
      </header>
      {isLoading ? <Cargando que="las denuncias" /> : error ? (
        <div className="ps-tarjeta ca-vacio" role="alert"><div><b>No se pudieron cargar</b>{(error as Error).message}</div><button type="button" className="ps-suave" onClick={() => void refetch()}>Probar otra vez</button></div>
      ) : pendientes.length === 0 ? (
        <Vacio icono={ShieldCheck} testId="reports-empty"><b>No hay denuncias por revisar</b>Cuando un miembro denuncie una publicación, un comentario, un mensaje o a una persona, sale aquí. Las tiendas de aplicaciones piden contestar en un día.</Vacio>
      ) : <ul className="dn-lista">{pendientes.map(tarjeta)}</ul>}
      {resueltas.length > 0 && (
        <div className="space-y-2.5">
          <button type="button" className="ps-suave h-12! w-full" aria-expanded={verResueltas} onClick={() => setVerResueltas((v) => !v)} data-testid="reports-resueltas">{verResueltas ? "Ocultar las resueltas" : `Ver las resueltas (${resueltas.length})`} <ChevronDown className={verResueltas ? "rotate-180" : ""} aria-hidden="true" /></button>
          {verResueltas && <ul className="dn-lista">{resueltas.map(tarjeta)}</ul>}
        </div>
      )}
    </section>
  );
}
