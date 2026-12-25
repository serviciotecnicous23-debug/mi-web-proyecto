// Comunidad → Publicaciones (25-dic-2026): lo último que publican los miembros. Se busca por persona o por palabra, el nombre
// abre su cuenta y lo que no va se borra (queda en el historial).
import { useMemo, useState } from "react";
import { ChevronDown, CircleUserRound, ExternalLink, Images, MessageCircle, MessagesSquare, Paperclip, Search, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Cargando, Vacio } from "@/components/admin/campos";
import { cuandoFue } from "@/components/admin/correos/piezas";
import { FiltroLista } from "@/components/admin/miembros/filtros";
import { FotoDeCuenta, type CuentaPanel } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { contieneTodos, terminos } from "@shared/buscar-texto";
import { withAccents } from "@shared/labels";
import type { MemberPost } from "@shared/schema";
import "./comunidad.css";

export type Publicacion = MemberPost & { user: { username: string; displayName: string | null; avatarUrl: string | null; country: string | null }; commentCount: number };
const DE_A = 20;
/** Desde cuántas letras se corta, con «Ver entera». */
const LARGA = 320;
/** Hasta la última palabra entera. */
const recorta = (t: string) => `${t.slice(0, LARGA).replace(/\s+\S*$/, "").replace(/[.,;:]$/, "")}…`;

export function PanelPublicaciones({ publicaciones, cargando, cuentas, alVerCuenta, borrar, borrando, confirmar }: {
  publicaciones: readonly Publicacion[]; cargando: boolean; cuentas: readonly CuentaPanel[]; alVerCuenta: (id: number) => void; borrar: (id: number) => void; borrando: boolean; confirmar: (c: Confirmacion) => void;
}) {
  const [texto, setTexto] = useState("");
  const [quien, setQuien] = useState("");
  const [conFotos, setConFotos] = useState(false);
  const [cuantas, setCuantas] = useState(DE_A);
  const roles = useMemo(() => new Map(cuentas.map((u) => [u.id, u])), [cuentas]);
  const nombre = (p: Publicacion) => p.user.displayName || p.user.username;
  const autores = useMemo(() => {
    const m = new Map<number, { id: string; texto: string; n: number }>();
    for (const p of publicaciones) m.set(p.userId, { id: String(p.userId), texto: nombre(p), n: (m.get(p.userId)?.n ?? 0) + 1 });
    return [...m.values()].sort((a, b) => b.n - a.n || a.texto.localeCompare(b.texto, "es"));
  }, [publicaciones]);
  const palabras = terminos(texto);
  const visibles = publicaciones.filter((p) => (!quien || String(p.userId) === quien) && (!conFotos || p.imageUrl || p.fileUrl) && (!palabras.length || contieneTodos(`${nombre(p)} ${p.content}`, palabras)));
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Publicaciones de la comunidad" data-testid="panel-publicaciones">
      <header className="ps-parte">
        <i aria-hidden="true"><MessagesSquare /></i>
        <div>
          <h2>Publicaciones</h2>
          <p>{cargando ? "Cargando…" : publicaciones.length >= 100 ? "Las 100 últimas de la comunidad" : `${publicaciones.length} en la comunidad`}</p>
        </div>
        <Link href="/comunidad" className="ps-suave px-3!" data-testid="publicaciones-ver"><ExternalLink aria-hidden="true" /> Ver</Link>
      </header>

      {publicaciones.length > 0 && (
        <div className="mi-buscar">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar un nombre o una palabra…" aria-label="Buscar en las publicaciones" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="publicaciones-buscar" />
          </div>
          <div className="mi-filtros" role="group" aria-label="Qué publicaciones ver">
            {autores.length > 1 && <FiltroLista icono={CircleUserRound} nombre="De quién" vacio="Todos" valor={quien} opciones={autores} alElegir={setQuien} testId="publicaciones-quien" />}
            <button type="button" className="mi-filtro" data-puesto={conFotos ? "" : undefined} aria-pressed={conFotos} onClick={() => setConFotos(!conFotos)} data-testid="publicaciones-fotos"><Images aria-hidden="true" /> Con fotos o archivos</button>
          </div>
        </div>
      )}

      {cargando ? <Cargando que="las publicaciones" /> : !publicaciones.length ? (
        <Vacio icono={MessagesSquare}><b>Todavía nadie ha publicado</b>Aquí se ve lo que los miembros publican en la comunidad.</Vacio>
      ) : !visibles.length ? (
        <Vacio icono={Search}><b>Ninguna con eso</b>Prueba con otra palabra o quita los filtros.</Vacio>
      ) : (
        <ul className="cm-lista" data-dos="" data-testid="lista-publicaciones">
          {visibles.slice(0, cuantas).map((p) => (
            <Tarjeta key={p.id} p={p} nombre={nombre(p)} cuenta={roles.get(p.userId)} alVerCuenta={alVerCuenta} borrando={borrando}
              alBorrar={() => confirmar({ titulo: "¿Borrar esta publicación?", detalle: `La publicación de ${nombre(p)} se quita de la comunidad${p.commentCount ? `, con ${p.commentCount === 1 ? "su comentario" : `sus ${p.commentCount} comentarios`}` : ""}. No se puede deshacer.`, boton: "Sí, borrarla", accion: () => borrar(p.id) })} />
          ))}
        </ul>
      )}
      {visibles.length > cuantas && <button type="button" className="ps-suave h-12! w-full" onClick={() => setCuantas(cuantas + DE_A)} data-testid="publicaciones-mas"><ChevronDown aria-hidden="true" /> {`Ver más (faltan ${visibles.length - cuantas})`}</button>}
    </section>
  );
}

function Tarjeta({ p, nombre, cuenta, alVerCuenta, alBorrar, borrando }: { p: Publicacion; nombre: string; cuenta?: CuentaPanel; alVerCuenta: (id: number) => void; alBorrar: () => void; borrando: boolean }) {
  const [entera, setEntera] = useState(false);
  const corta = !entera && p.content.length > LARGA;
  const cuando = p.createdAt ? new Date(p.createdAt).toISOString() : null;
  return (
    <li className="ps-tarjeta cm-post" data-testid={`card-post-${p.id}`}>
      <div className="cm-post-arriba">
        <FotoDeCuenta u={{ ...p.user, role: "miembro", ...cuenta }} tam={40} />
        <div>
          <button type="button" className="mi-abre" onClick={() => alVerCuenta(p.userId)} data-testid={`publicacion-autor-${p.id}`}>{nombre}</button>
          <small>{[p.user.country ? withAccents(p.user.country) : "", cuando ? cuandoFue(cuando) : ""].filter(Boolean).join(" · ")}</small>
        </div>
        <button type="button" className="ps-redondo cm-borrar" onClick={alBorrar} disabled={borrando} aria-label={`Borrar la publicación de ${nombre}`} title="Borrar" data-testid={`button-delete-post-${p.id}`}><Trash2 aria-hidden="true" /></button>
      </div>
      {p.content && <p className="cm-carta">{corta ? recorta(p.content) : p.content}</p>}
      {corta && <button type="button" className="ps-suave h-9! justify-self-start" onClick={() => setEntera(true)}>Ver entera</button>}
      {p.imageUrl && <img src={p.imageUrl} alt={`Foto que publicó ${nombre}`} loading="lazy" className="cm-foto" />}
      {(p.commentCount > 0 || p.fileUrl) && (
        <div className="ps-datos">
          {p.commentCount > 0 && <span><MessageCircle aria-hidden="true" />{p.commentCount === 1 ? "1 comentario" : `${p.commentCount} comentarios`}</span>}
          {p.fileUrl && <a href={p.fileUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline"><Paperclip aria-hidden="true" />{p.fileName || "Archivo"}</a>}
        </div>
      )}
    </li>
  );
}
