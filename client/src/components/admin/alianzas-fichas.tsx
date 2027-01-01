// Personas → Alianzas y Cursos → Fichas (25-dic-2026): las iglesias que piden ser aliadas (se le escribe al pastor desde aquí y,
// al aprobarla, entra en el directorio de iglesias) y las fichas ministeriales que esperan para salir en el de maestros.
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Check, ChevronDown, HouseHeart, Clock, ExternalLink, Eye, Globe, GraduationCap, HandHeart, Loader2, Mail, MapPin, MessageCircle, Phone, RotateCcw, UserCheck, UserRound, Users, X } from "lucide-react";
import { Link } from "wouter";
import { Campo, Cargando, Parrafo, Vacio } from "@/components/admin/campos";
import { leer, pedir } from "@/components/admin/miembros/api-miembros";
import { FotoDeCuenta } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { paraWhatsapp } from "@/lib/whatsapp";
import { enlaceLimpio } from "@shared/en-vivo";
import { withAccents } from "@shared/labels";
import { hacePocoMas, haceTanto } from "@shared/miembros";
import "@/components/admin/comunidad/comunidad.css";
import "@/components/admin/sitio/sitio.css";

type EstadoAlianza = "pendiente" | "en_revision" | "aprobada" | "rechazada";
type Alianza = {
  id: number; churchName: string; pastorName: string; pastorEmail: string; pastorPhone: string | null; city: string | null; country: string | null; denomination: string | null; congregationSize: string | null;
  motivation: string | null; website: string | null; status: EstadoAlianza; reviewNotes: string | null; resultingChurchId: number | null; createdAt: string | null;
};
const ALIANZAS = "/api/alliance-requests";
export const useAlianzas = (activo: boolean) => useQuery<Alianza[], Error>({ queryKey: [ALIANZAS], queryFn: () => leer(ALIANZAS), enabled: activo, retry: false });

const Falla = ({ que, error, alProbar }: { que: string; error: Error | null; alProbar: () => void }) => (
  <div className="ps-tarjeta ca-vacio" role="alert"><div><b>{`No se pudieron cargar ${que}`}</b>{error?.message}</div><button type="button" className="ps-suave" onClick={alProbar}>Probar otra vez</button></div>
);
const NOMBRE_ESTADO: Record<EstadoAlianza, string> = { pendiente: "Nueva", en_revision: "En revisión", aprobada: "Aliada", rechazada: "No aceptada" };

export function AlianzasAdmin({ confirmar }: { confirmar: (c: Confirmacion) => void }) {
  const { data, isLoading, error, refetch } = useAlianzas(true);
  const [ver, setVer] = useState<"esperan" | "aliadas" | "no" | null>(null);
  // Sin tocar nada, si solo hay una se muestra abierta.
  const [abierta, setAbierta] = useState<number | null | undefined>();
  const todas = [...(data ?? [])].sort((a, b) => (Date.parse(b.createdAt ?? "") || 0) - (Date.parse(a.createdAt ?? "") || 0));
  const grupos = ([
    { id: "esperan", texto: "Esperan", son: todas.filter((a) => a.status === "pendiente" || a.status === "en_revision") },
    { id: "aliadas", texto: "Aliadas", son: todas.filter((a) => a.status === "aprobada") },
    { id: "no", texto: "No aceptadas", son: todas.filter((a) => a.status === "rechazada") },
  ] as const).filter((g) => g.son.length > 0);
  const grupo = grupos.find((g) => g.id === ver) ?? grupos[0];
  const nuevas = todas.filter((a) => a.status === "pendiente").length;
  const enRevision = todas.filter((a) => a.status === "en_revision").length;
  const resumen = [nuevas && (nuevas === 1 ? "1 iglesia espera respuesta" : `${nuevas} iglesias esperan respuesta`), enRevision && `${enRevision} en revisión`].filter(Boolean).join(" · ");
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Alianzas" data-testid="admin-alianzas">
      <header className="ps-parte">
        <i aria-hidden="true"><HandHeart /></i>
        <div><h2>Alianzas</h2><p>{isLoading ? "Cargando…" : resumen || "Ninguna iglesia espera respuesta"}</p></div>
        <Link href="/iglesias" className="ps-suave px-3!" data-testid="alianzas-directorio"><HouseHeart aria-hidden="true" /> Directorio</Link>
      </header>
      {isLoading ? <Cargando que="las alianzas" /> : error ? <Falla que="las alianzas" error={error} alProbar={() => void refetch()} /> : !grupo ? (
        <Vacio icono={HouseHeart} testId="alianzas-vacio"><b>Todavía no hay solicitudes</b>Las iglesias piden unirse desde la página «Alianza». Cuando llegue una, sale aquí y en tu campana.</Vacio>
      ) : (
        <>
          {grupos.length > 1 && (
            <div className="mi-filtros" role="group" aria-label="Qué solicitudes ver">
              {grupos.map((g) => <button key={g.id} type="button" className="mi-filtro" data-puesto={g.id === grupo.id ? "" : undefined} aria-pressed={g.id === grupo.id} onClick={() => { setVer(g.id); setAbierta(undefined); }} data-testid={`alianzas-${g.id}`}>{`${g.texto} (${g.son.length})`}</button>)}
            </div>
          )}
          <ul className="pa-lista st-eventos">
            {grupo.son.map((a) => {
              const seVe = abierta === undefined ? grupo.son.length === 1 : abierta === a.id;
              return <UnaAlianza key={a.id} a={a} abierta={seVe} alAbrir={() => setAbierta(seVe ? null : a.id)} confirmar={confirmar} />;
            })}
          </ul>
        </>
      )}
    </section>
  );
}

function UnaAlianza({ a, abierta, alAbrir, confirmar }: { a: Alianza; abierta: boolean; alAbrir: () => void; confirmar: (c: Confirmacion) => void }) {
  const cliente = useQueryClient();
  const { toast } = useToast();
  const [nota, setNota] = useState(a.reviewNotes ?? "");
  const refrescar = () => Promise.all([ALIANZAS, "/api/ministry-churches"].map((k) => cliente.invalidateQueries({ queryKey: [k] })));
  const fallo = (e: Error) => toast({ title: "No se pudo", description: e.message, variant: "destructive" });
  const cambiar = useMutation<unknown, Error, { status: EstadoAlianza; reviewNotes?: string }>({ mutationFn: (x) => pedir("PATCH", `${ALIANZAS}/${a.id}`, x), onSuccess: refrescar, onError: fallo });
  const aprobar = useMutation<{ nueva: boolean }, Error, void>({
    mutationFn: async () => (await pedir("POST", `/api/admin/alianzas/${a.id}/aprobar`)).json(),
    onSuccess: async (r) => { await refrescar(); toast({ title: "Ya es iglesia aliada", description: r.nueva ? "Está en el directorio de iglesias." : "Ya estaba en el directorio de iglesias." }); },
    onError: fallo,
  });
  const ocupado = cambiar.isPending || aprobar.isPending;
  const espera = a.status === "pendiente" || a.status === "en_revision";
  const lugar = [a.city, withAccents(a.country)].filter(Boolean).join(", ");
  const wa = a.pastorPhone ? paraWhatsapp(a.pastorPhone, a.country) : null;
  const web = a.website ? enlaceLimpio(a.website) : null;
  const saludo = `Dios le bendiga, ${a.pastorName}. Le escribimos del Ministerio Avivando el Fuego por la solicitud de alianza de «${a.churchName}».`;
  return (
    <li className="pa-fila" data-abierta={abierta || undefined} data-apagada={a.status === "rechazada" || undefined} data-testid={`alianza-${a.id}`}>
      <div className="ps-cabeza">
        <button type="button" className="pa-toque" onClick={alAbrir} aria-expanded={abierta} aria-label={`${a.churchName}, de ${a.pastorName}`} />
        <div className="ps-renglon">
          <i className="cm-icono" aria-hidden="true"><HouseHeart /></i>
          <span className="pa-quien">
            <span className="mi-linea"><span className="pa-nombre">{a.churchName}</span>{a.createdAt && <span className="mi-cuando">{hacePocoMas(a.createdAt)}</span>}</span>
            <span className="pa-pie"><span className="truncate">{[a.pastorName, lugar].filter(Boolean).join(" · ")}</span></span>
            {a.status !== "pendiente" && <span className="st-marcas"><span data-tono={a.status === "aprobada" ? "viene" : a.status === "en_revision" ? "borrador" : undefined}>{NOMBRE_ESTADO[a.status]}</span></span>}
          </span>
          <ChevronDown className="ps-flecha" aria-hidden="true" />
        </div>
      </div>
      {abierta && (
        <div className="ps-abre">
          {a.motivation && <p className="cm-carta">{a.motivation}</p>}
          <div className="ps-datos">
            {lugar && <span><MapPin aria-hidden="true" />{lugar}</span>}
            {a.congregationSize && <span><Users aria-hidden="true" />{`Congregación: ${a.congregationSize}`}</span>}
            {a.denomination && <span><HouseHeart aria-hidden="true" />{a.denomination}</span>}
            {web && <a href={web} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2"><Globe aria-hidden="true" />Su página</a>}
            {a.createdAt && <span><Clock aria-hidden="true" />{`Lo pidió ${haceTanto(a.createdAt)}`}</span>}
          </div>
          <div className="ps-acciones">
            {wa && <a href={`https://wa.me/${wa}?text=${encodeURIComponent(saludo)}`} target="_blank" rel="noopener noreferrer" className="ps-accion" data-tono="whatsapp" data-testid={`alianza-whatsapp-${a.id}`}><MessageCircle aria-hidden="true" />WhatsApp</a>}
            {a.pastorPhone && <a href={`tel:${a.pastorPhone}`} className="ps-accion"><Phone aria-hidden="true" />Llamar</a>}
            <a href={`mailto:${a.pastorEmail}?subject=${encodeURIComponent("La alianza con el Ministerio Avivando el Fuego")}&body=${encodeURIComponent(`${saludo}\n\n`)}`} className="ps-accion"><Mail aria-hidden="true" />Correo</a>
          </div>
          <div className="ps-bloque">
            <Campo id={`alianza-nota-${a.id}`} nombre="Nota de la Administración" opcional><Parrafo id={`alianza-nota-${a.id}`} valor={nota} alCambiar={setNota} lineas={2} tope={600} pista="Lo que hablaron, quién lo llamó…" testId={`alianza-nota-${a.id}`} /></Campo>
            {nota.trim() !== (a.reviewNotes ?? "").trim() && <button type="button" className="ps-suave" disabled={ocupado} onClick={() => cambiar.mutate({ status: a.status, reviewNotes: nota.trim() }, { onSuccess: () => toast({ title: "Nota guardada" }) })} data-testid={`alianza-guardar-nota-${a.id}`}><Check aria-hidden="true" /> Guardar la nota</button>}
          </div>
          {espera ? (
            <div className="flex gap-2">
              <button type="button" className="ps-suave h-11! px-3!" disabled={ocupado} aria-label="No aceptar" data-testid={`alianza-rechazar-${a.id}`}
                onClick={() => confirmar({ titulo: `¿No aceptar a ${a.churchName}?`, detalle: "Queda en «No aceptadas». No se les avisa solo: escríbele tú al pastor. Puedes volver a revisarla cuando quieras.", boton: "No aceptar", accion: () => cambiar.mutate({ status: "rechazada" }, { onSuccess: () => toast({ title: "Quedó en «No aceptadas»" }) }) })}><X aria-hidden="true" /> No</button>
              {a.status === "pendiente" && <button type="button" className="ps-suave h-11! flex-1" disabled={ocupado} onClick={() => cambiar.mutate({ status: "en_revision" }, { onSuccess: () => toast({ title: "Marcada en revisión" }) })} data-testid={`alianza-revisar-${a.id}`}><Clock aria-hidden="true" /> En revisión</button>}
              <button type="button" className="ps-boton h-11! flex-1" disabled={ocupado} data-testid={`alianza-aprobar-${a.id}`}
                onClick={() => confirmar({ titulo: `¿Aliarnos con ${a.churchName}?`, detalle: "Entra en el directorio de iglesias con su nombre, su pastor, su ciudad y su página. Su teléfono y su correo no se publican.", boton: "Sí, aprobar", tono: "normal", accion: () => aprobar.mutate() })}>{aprobar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />} Aprobar</button>
            </div>
          ) : a.status === "aprobada" ? (
            a.resultingChurchId ? <Link href="/iglesias" className="ps-suave h-11!"><HouseHeart aria-hidden="true" /> Verla en el directorio</Link>
              : <button type="button" className="ps-boton h-11!" disabled={ocupado} onClick={() => aprobar.mutate()} data-testid={`alianza-directorio-${a.id}`}><HouseHeart aria-hidden="true" /> Agregarla al directorio</button>
          ) : (
            <button type="button" className="ps-suave h-11!" disabled={ocupado} onClick={() => cambiar.mutate({ status: "en_revision" }, { onSuccess: () => toast({ title: "Vuelve a estar en revisión" }) })} data-testid={`alianza-volver-${a.id}`}><RotateCcw aria-hidden="true" /> Volver a revisarla</button>
          )}
        </div>
      )}
    </li>
  );
}

type Ficha = {
  id: number; userId: number; isApproved: boolean; specializations: string | null; theologicalEducation: string | null; ministryExperience: string | null; createdAt: string | null;
  user: { id: number; username: string; displayName: string | null; avatarUrl: string | null };
};
const FICHAS = "/api/teacher-profiles";
export const useFichas = (activo: boolean) => useQuery<Ficha[], Error>({ queryKey: [FICHAS], queryFn: () => leer(FICHAS), enabled: activo, retry: false });

/** Las fichas ministeriales: las que esperan, con «Aprobar», y las que ya salen en el directorio de maestros. */
export function FichasAdmin({ alVer }: { /** Abre la ficha de su cuenta. */ alVer: (id: number) => void }) {
  const { data, isLoading, error, refetch } = useFichas(true);
  const cliente = useQueryClient();
  const { toast } = useToast();
  const [aprobadas, setAprobadas] = useState<boolean | null>(null);
  const [abierta, setAbierta] = useState<number | null>(null);
  const aprobar = useMutation<unknown, Error, Ficha>({
    mutationFn: (f) => pedir("POST", `${FICHAS}/${f.userId}/approve`),
    onSuccess: async (_r, f) => { await cliente.invalidateQueries({ queryKey: [FICHAS] }); toast({ title: "Ficha aprobada", description: `${f.user.displayName || f.user.username} ya sale en el directorio de maestros. Le llega el aviso.` }); },
    onError: (e) => toast({ title: "No se pudo", description: e.message, variant: "destructive" }),
  });
  const esperan = (data ?? []).filter((f) => !f.isApproved);
  const listas = (data ?? []).filter((f) => f.isApproved);
  const verListas = aprobadas ?? (!esperan.length && listas.length > 0);
  const lista = verListas ? listas : esperan;
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Fichas ministeriales" data-testid="admin-fichas">
      <header className="ps-parte">
        <i aria-hidden="true"><UserCheck /></i>
        <div><h2>Fichas ministeriales</h2><p>{isLoading ? "Cargando…" : esperan.length ? (esperan.length === 1 ? "1 espera tu aprobación" : `${esperan.length} esperan tu aprobación`) : "Ninguna espera"}</p></div>
        <Link href="/ficha-ministerial" className="ps-suave px-3!" aria-label="Ver el directorio de maestros"><ExternalLink aria-hidden="true" /><span className="max-sm:hidden">Ver</span></Link>
      </header>
      {isLoading ? <Cargando que="las fichas" /> : error ? <Falla que="las fichas" error={error} alProbar={() => void refetch()} /> : (
        <>
          {esperan.length > 0 && listas.length > 0 && (
            <div className="mi-filtros" role="group" aria-label="Qué fichas ver">
              {([[false, "Esperan", esperan.length], [true, "Aprobadas", listas.length]] as const).map(([cual, texto, n]) => <button key={texto} type="button" className="mi-filtro" data-puesto={verListas === cual ? "" : undefined} aria-pressed={verListas === cual} onClick={() => { setAprobadas(cual); setAbierta(null); }} data-testid={`fichas-${cual ? "aprobadas" : "esperan"}`}>{`${texto} (${n})`}</button>)}
            </div>
          )}
          {!lista.length ? <Vacio icono={UserCheck} testId="fichas-vacio"><b>No hay fichas</b>Los maestros la llenan desde su perfil. Al aprobarla, sale en el directorio de maestros.</Vacio> : (
            <ul className="pa-lista st-eventos">
              {lista.map((f) => {
                const nombre = f.user.displayName || f.user.username;
                const abre = abierta === f.userId;
                return (
                  <li key={f.id} className="pa-fila" data-abierta={abre || undefined} data-testid={`ficha-${f.userId}`}>
                    <div className="ps-cabeza">
                      <button type="button" className="pa-toque" onClick={() => setAbierta(abre ? null : f.userId)} aria-expanded={abre} aria-label={`La ficha de ${nombre}`} />
                      <div className="ps-renglon">
                        <FotoDeCuenta u={{ ...f.user, role: "obrero" }} />
                        <span className="pa-quien">
                          <span className="mi-linea"><span className="pa-nombre" translate="no">{nombre}</span>{f.createdAt && <span className="mi-cuando">{hacePocoMas(f.createdAt)}</span>}</span>
                          <span className="pa-pie"><span className="truncate">{f.specializations || "Sin especialidades escritas"}</span></span>
                        </span>
                        <ChevronDown className="ps-flecha" aria-hidden="true" />
                      </div>
                    </div>
                    {abre && (
                      <div className="ps-abre">
                        {([["Formación", f.theologicalEducation, GraduationCap], ["Experiencia", f.ministryExperience, BookOpen]] as const).map(([titulo, texto, Icono]) => texto && <div key={titulo} className="ps-bloque"><h4><span className="flex items-center gap-1.5"><Icono className="h-4 w-4" aria-hidden="true" />{titulo}</span></h4><p className="cm-carta">{texto}</p></div>)}
                        <div className="ps-acciones">
                          <Link href={`/ficha-ministerial/${f.userId}`} className="ps-accion" data-testid={`ficha-ver-${f.userId}`}><Eye aria-hidden="true" />Verla</Link>
                          <button type="button" className="ps-accion" onClick={() => alVer(f.userId)}><UserRound aria-hidden="true" />Su cuenta</button>
                          {!f.isApproved && <button type="button" className="ps-accion" data-tono="principal" disabled={aprobar.isPending} onClick={() => aprobar.mutate(f)} data-testid={`ficha-aprobar-${f.userId}`}>{aprobar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}Aprobar</button>}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
