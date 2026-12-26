// «Mi iglesia»: quién pide unirse, su gente y sus datos. Un miembro ve los datos de su iglesia y a quién escribirle.
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ExternalLink, Globe, GraduationCap, HouseHeart, ImagePlus, Loader2, LogOut, Mail, MapPin, MessageCircle, Pencil, Phone, RefreshCw, Search, Users } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { TarjetaAcademiaPanel } from "@/components/academia/entrada-panel";
import { Campo, Cargando, Elegir, Linea, Parrafo, Vacio, VentanaLado } from "@/components/admin/campos";
import "@/components/admin/inicio/inicio.css";
import { leer, pedir } from "@/components/admin/miembros/api-miembros";
import { FotoDeCuenta } from "@/components/admin/personas-piezas";
import "@/components/admin/sitio/sitio.css";
import { useConfirmar } from "@/components/confirmar";
import "@/components/cursos/cursos.css";
import "@/components/maestro/maestro.css";
import { uploadFile } from "@/components/media/upload";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { contieneTodos, terminos } from "@shared/buscar-texto";
import { withAccents } from "@shared/labels";
import { REDES, haceTiempoQueNoEntra, type DatosIglesia, type MiIglesia, type MiembroIglesia, type PersonaIglesia, type PideUnirse, type Red } from "@shared/mi-iglesia";
import { haceTanto } from "@shared/miembros";

const API = "/api/mi-iglesia";
const NOMBRE_RED: Record<Red, string> = { web: "Página web", facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok", twitter: "X" };
const nombreDe = (p: PersonaIglesia) => p.displayName || p.username;
const lugar = (i: DatosIglesia) => [i.ciudad, i.pais && withAccents(i.pais)].filter(Boolean).join(", ");

export function PanelIglesia() {
  const pedida = new URLSearchParams(useSearch()).get("iglesia") ?? "";
  const [, ir] = useLocation();
  const cliente = useQueryClient();
  const { toast } = useToast();
  const { pedir: preguntar, ventana } = useConfirmar();
  const [cambiando, setCambiando] = useState(false);
  const { data: x, isLoading, isError, refetch } = useQuery<MiIglesia, Error>({ queryKey: [API, pedida], queryFn: () => leer(`${API}${pedida ? `?iglesia=${encodeURIComponent(pedida)}` : ""}`) });
  const falla = (e: Error) => toast({ title: "No se pudo", description: e.message, variant: "destructive" });
  const refrescar = () => cliente.invalidateQueries({ queryKey: [API] });
  const contestar = useMutation<unknown, Error, { p: PideUnirse; si: boolean }>({
    mutationFn: ({ p, si }) => pedir("PATCH", `/api/member-channeling/${p.id}`, { status: si ? "aprobado" : "rechazado" }),
    onSuccess: (_, { p, si }) => { toast({ title: si ? `${nombreDe(p.persona)} ya es parte de la iglesia` : "Solicitud contestada", description: "Le llega el aviso." }); return refrescar(); },
    onError: (e) => { falla(e); void refrescar(); },
  });
  const salio = useMutation<unknown, Error, MiembroIglesia>({
    mutationFn: (m) => pedir("POST", `${API}/${x!.iglesia!.id}/salio`, { userId: m.id }),
    onSuccess: (_, m) => { toast({ title: `${nombreDe(m)} ya no está en la lista` }); return refrescar(); },
    onError: falla,
  });

  if (isLoading) return <Cargando que="tu iglesia" />;
  if (isError || !x) return <div className="ps-tarjeta space-y-3 text-center" role="alert"><p className="text-sm">No se pudo abrir tu iglesia.</p><button type="button" className="ps-suave mx-auto px-4!" onClick={() => void refetch()}><RefreshCw aria-hidden="true" />Probar otra vez</button></div>;
  const i = x.iglesia;
  if (!i) return (
    <div className="ps-tarjeta space-y-4 py-8! text-center" data-testid="sin-iglesia">
      <HouseHeart className="mx-auto h-12 w-12 opacity-60" aria-hidden="true" />
      <h1 className="text-xl font-bold">{x.pendiente ? "Tu solicitud está en camino" : "Todavía no estás en una iglesia de la red"}</h1>
      {x.pendiente
        ? <p className="mx-auto max-w-md text-sm"><span>Pediste unirte a <b translate="no">{x.pendiente.iglesia}</b>.</span> <span>Te avisamos en cuanto contesten.</span></p>
        : <p className="mx-auto max-w-md text-sm">Busca una cerca de ti y pide unirte. También puedes seguir como hasta ahora: la academia y la comunidad son para todos.</p>}
      <Link href="/buscar-iglesia" className="ps-boton mx-auto px-5!" data-testid="buscar-iglesia"><Search aria-hidden="true" />{x.pendiente ? "Ver las iglesias" : "Buscar una iglesia"}</Link>
    </div>
  );
  const ausentes = x.miembros.filter((m) => haceTiempoQueNoEntra(m, Date.now())).length;
  return (
    <section className="pa pa-sitio space-y-4" aria-label="Mi iglesia" data-testid="panel-iglesia">
      <header className="ps-parte">
        {i.logo || i.foto ? <img src={i.logo ?? i.foto!} alt="" className="cr-foto" /> : <i aria-hidden="true"><HouseHeart /></i>}
        <div><h1 translate="no">{i.nombre}</h1>{lugar(i) && <p>{lugar(i)}</p>}</div>
        {x.administra && <button type="button" className="ps-suave px-3!" onClick={() => setCambiando(true)} data-testid="iglesia-cambiar"><Pencil aria-hidden="true" />Cambiar</button>}
      </header>
      {x.iglesias.length > 1 && (
        <Elegir valor={String(i.id)} alCambiar={(id) => ir(`/mi-iglesia?iglesia=${id}`, { replace: true })} etiqueta="Cuál iglesia ver" testId="iglesia-elegir">
          {x.iglesias.map((o) => <option key={o.id} value={o.id}>{o.piden > 0 ? `${o.nombre} (${o.piden})` : o.nombre}</option>)}
        </Elegir>
      )}
      {x.administra && x.piden.length > 0 && (
        <div className="space-y-2">
          <h2 className="ig-h2">{x.piden.length === 1 ? "1 persona pide unirse" : `${x.piden.length} personas piden unirse`}</h2>
          <ul className="pa-lista">
            {x.piden.map((p) => (
              <li key={p.id} className="ps-tarjeta space-y-3" data-testid={`pide-${p.id}`}>
                <div className="flex items-center gap-3">
                  <FotoDeCuenta u={p.persona} tam={46} />
                  <div className="min-w-0 flex-1"><b className="block text-[15px] leading-5" translate="no">{nombreDe(p.persona)}</b><span className="text-sm text-muted-foreground">{p.persona.country && <span>{withAccents(p.persona.country)} · </span>}<span>{haceTanto(p.fecha)}</span></span></div>
                  <Link href={`/mensajes?to=${p.persona.id}`} className="ps-redondo" aria-label={`Escribirle a ${nombreDe(p.persona)}`}><MessageCircle aria-hidden="true" /></Link>
                </div>
                {p.nota && <p className="pm-texto" translate="no">{p.nota}</p>}
                <div className="flex gap-2">
                  <button type="button" className="ps-boton h-11! flex-1" disabled={contestar.isPending} onClick={() => contestar.mutate({ p, si: true })} data-testid="aceptar-persona">{contestar.isPending && contestar.variables?.p.id === p.id && <Loader2 className="animate-spin" aria-hidden="true" />}Aceptar</button>
                  <button type="button" className="ps-suave h-11! flex-1" disabled={contestar.isPending} data-testid="rechazar-persona" onClick={() => preguntar({ titulo: `¿Decirle que no a ${nombreDe(p.persona)}?`, detalle: "Le llega un aviso amable. Puede pedirlo otra vez más adelante.", boton: "Esta vez no", accion: () => contestar.mutate({ p, si: false }) })}>Esta vez no</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {x.administra && (
        <dl className="pm-cifras">
          <div><dt>Miembros</dt><dd>{x.miembros.length}</dd></div>
          <div><dt>Estudian</dt><dd>{x.miembros.filter((m) => m.estudia).length}</dd></div>
          <div><dt>Sin entrar</dt><dd>{ausentes}<small> en 30 días</small></dd></div>
        </dl>
      )}
      {x.veAcademia && <TarjetaAcademiaPanel base="/mi-iglesia/academia" />}
      {x.administra && <Miembros gente={x.miembros} veAcademia={x.veAcademia} alSacar={(m) => preguntar({ titulo: `¿${nombreDe(m)} ya no está en la iglesia?`, detalle: "Sale de esta lista y le llega un aviso. Su cuenta, sus cursos y sus notas no se tocan.", boton: "Ya no está", accion: () => salio.mutate(m) })} />}
      <Contacto iglesia={i} encargados={x.encargados} administra={x.administra} />
      {cambiando && <VentanaDatos iglesia={i} alCerrar={() => setCambiando(false)} alGuardar={refrescar} />}
      {ventana}
    </section>
  );
}

const CUALES = [["todos", "Todos"], ["ausentes", "Hace tiempo que no entran"], ["estudian", "Estudian en la academia"]] as const;
function Miembros({ gente, veAcademia, alSacar }: { gente: MiembroIglesia[]; veAcademia: boolean; alSacar: (m: MiembroIglesia) => void }) {
  const [busca, setBusca] = useState("");
  const [cuales, setCuales] = useState<(typeof CUALES)[number][0]>("todos");
  const [abierta, setAbierta] = useState<number | null>(null);
  const [tope, setTope] = useState(20);
  const ahora = Date.now();
  const palabras = terminos(busca);
  const lista = gente.filter((m) => (cuales === "todos" || (cuales === "ausentes" ? haceTiempoQueNoEntra(m, ahora) : m.estudia)) && contieneTodos(`${m.displayName ?? ""} ${m.username} ${m.country ?? ""}`, palabras));
  return (
    <div className="space-y-2">
      <h2 className="ig-h2">Su gente</h2>
      {gente.length === 0 ? <Vacio icono={Users} testId="miembros-vacio">Todavía no hay nadie en esta iglesia. Quien quiera unirse la encuentra en «Buscar iglesia».</Vacio> : (
        <>
          <div className="mi-buscar"><div className="relative"><Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" /><Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nombre o país" aria-label="Buscar por nombre o país" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="buscar-miembro" /></div></div>
          <div className="mi-filtros mb-1!" role="group" aria-label="A quiénes ver">
            {CUALES.map(([id, texto]) => <button key={id} type="button" className="mi-filtro" data-puesto={cuales === id || undefined} aria-pressed={cuales === id} onClick={() => setCuales(id)} data-testid={`miembros-${id}`}>{texto}</button>)}
          </div>
          {lista.length === 0 && <p className="ps-tarjeta text-sm">Nadie con esa búsqueda.</p>}
          <ul className="pa-lista">
            {lista.slice(0, tope).map((m) => (
              <li key={m.id} className="pa-fila" data-abierta={abierta === m.id || undefined} data-testid={`miembro-${m.id}`}>
                <div className="ps-cabeza">
                  <button type="button" className="pa-toque" aria-expanded={abierta === m.id} aria-label={`Ver a ${nombreDe(m)}`} onClick={() => setAbierta(abierta === m.id ? null : m.id)} />
                  <div className="ps-renglon">
                    <FotoDeCuenta u={m} tam={44} />
                    <span className="pa-quien">
                      <span className="pa-nombre" translate="no">{nombreDe(m)}</span>
                      <span className="pa-pie">{m.role === "admin_iglesia" && <span>Administra la iglesia · </span>}{m.role === "maestro_iglesia" && <span>Maestro · </span>}<span>{m.ultima ? `Entró ${haceTanto(m.ultima)}` : "Todavía no ha entrado"}</span></span>
                    </span>
                    {haceTiempoQueNoEntra(m, ahora) && <span className="pa-chip max-sm:hidden" data-s="mirar">Escríbele</span>}
                    <ChevronDown className="ps-flecha" aria-hidden="true" />
                  </div>
                </div>
                {abierta === m.id && (
                  <div className="ps-abre space-y-3">
                    {m.country && <p className="text-sm">{withAccents(m.country)}</p>}
                    <div className="ps-acciones">
                      <Link href={`/mensajes?to=${m.id}`} className="ps-accion" data-tono="principal" data-testid="miembro-escribir"><MessageCircle aria-hidden="true" />Escribirle</Link>
                      {m.estudia && veAcademia && <Link href={`/mi-iglesia/academia/alumno/${m.id}`} className="ps-accion"><GraduationCap aria-hidden="true" />Sus estudios</Link>}
                      {["miembro", "usuario"].includes(m.role) && <button type="button" className="ps-accion" data-tono="borrar" onClick={() => alSacar(m)} data-testid="miembro-salio"><LogOut aria-hidden="true" />Ya no está</button>}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {lista.length > tope && <button type="button" className="ps-suave h-12! w-full" onClick={() => setTope(tope + 40)}>Ver más personas</button>}
        </>
      )}
    </div>
  );
}

function Contacto({ iglesia: i, encargados, administra }: { iglesia: DatosIglesia; encargados: PersonaIglesia[]; administra: boolean }) {
  const redes = REDES.filter((r) => i[r]);
  const vacio = !i.direccion && !i.telefono && !i.correo && !i.descripcion && !redes.length;
  return (
    <div className="space-y-2">
      <h2 className="ig-h2">{administra ? "Lo que ven los demás" : "Cómo encontrarla"}</h2>
      <div className="ps-tarjeta space-y-3" data-testid="iglesia-contacto">
        {i.foto && <img src={i.foto} alt="" className="st-foto" />}
        {i.descripcion && <p className="pm-texto" translate="no">{i.descripcion}</p>}
        {i.pastor && <p className="text-sm"><span>Pastor:</span> <b translate="no">{i.pastor}</b></p>}
        {i.direccion && <a className="flex items-center gap-2 text-sm font-semibold" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([i.direccion, i.ciudad, i.pais].filter(Boolean).join(", "))}`} target="_blank" rel="noreferrer" translate="no"><MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />{i.direccion}</a>}
        {i.telefono && <a className="flex items-center gap-2 text-sm font-semibold" href={`tel:${i.telefono.replace(/[^+\d]/g, "")}`} translate="no"><Phone className="h-4 w-4 shrink-0" aria-hidden="true" />{i.telefono}</a>}
        {i.correo && <a className="flex items-center gap-2 break-all text-sm font-semibold" href={`mailto:${i.correo}`} translate="no"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" />{i.correo}</a>}
        {redes.length > 0 && <div className="flex flex-wrap gap-2">{redes.map((r) => <a key={r} className="ps-suave px-3!" href={i[r]!} target="_blank" rel="noreferrer">{r === "web" ? <Globe aria-hidden="true" /> : <ExternalLink aria-hidden="true" />}{NOMBRE_RED[r]}</a>)}</div>}
        {vacio && <p className="text-sm text-muted-foreground">{administra ? "Faltan la dirección, el teléfono y las redes. Ponlos con «Cambiar» para que la gente llegue." : "La iglesia todavía no ha puesto su dirección ni su teléfono."}</p>}
        {!administra && encargados.map((e) => <Link key={e.id} href={`/mensajes?to=${e.id}`} className="ps-boton w-full" data-testid="escribir-encargado"><MessageCircle aria-hidden="true" />{`Escribirle a ${nombreDe(e)}`}</Link>)}
      </div>
    </div>
  );
}

function VentanaDatos({ iglesia, alCerrar, alGuardar }: { iglesia: DatosIglesia; alCerrar: () => void; alGuardar: () => Promise<unknown> }) {
  const { toast } = useToast();
  const [d, setD] = useState({ direccion: iglesia.direccion ?? "", telefono: iglesia.telefono ?? "", correo: iglesia.correo ?? "", descripcion: iglesia.descripcion ?? "", foto: iglesia.foto ?? "", ...(Object.fromEntries(REDES.map((r) => [r, iglesia[r] ?? ""])) as Record<Red, string>) });
  const [subiendo, setSubiendo] = useState(false);
  const pon = (c: Partial<typeof d>) => setD((y) => ({ ...y, ...c }));
  const guardar = useMutation<unknown, Error, void>({ mutationFn: () => pedir("PATCH", `${API}/${iglesia.id}`, d) });
  const malos = REDES.filter((r) => d[r].trim() !== "" && !/^https?:\/\//i.test(d[r].trim()));
  const subir = async (archivo?: File) => {
    if (!archivo) return;
    setSubiendo(true);
    try { pon({ foto: (await uploadFile(archivo, { folder: "iglesias" })).url }); } catch (e) { toast({ title: "No se pudo subir la foto.", description: (e as Error).message, variant: "destructive" }); }
    setSubiendo(false);
  };
  return (
    <VentanaLado titulo="Datos de la iglesia" detalle={iglesia.nombre} icono={HouseHeart} alCerrar={alCerrar} testId="ventana-iglesia">
      {(cerrar) => ({
        cuerpo: (
          <form id="forma-iglesia" className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!malos.length && !guardar.isPending) guardar.mutate(undefined, { onSuccess: () => { toast({ title: "Datos guardados" }); void alGuardar(); cerrar(); }, onError: (err) => { toast({ title: "No se guardó", description: err.message, variant: "destructive" }); } }); }}>
            {d.foto && <img src={d.foto} alt="La foto de la iglesia" className="st-foto" />}
            <label className="ps-suave w-full cursor-pointer">{subiendo ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ImagePlus aria-hidden="true" />}<span>{d.foto ? "Cambiar la foto" : "Subir una foto"}</span><input type="file" accept="image/*" className="sr-only" disabled={subiendo} onChange={(e) => { void subir(e.target.files?.[0]); e.target.value = ""; }} data-testid="iglesia-foto" /></label>
            <Campo id="iglesia-descripcion" nombre="Quiénes son" opcional ayuda="Los horarios de los cultos también van aquí."><Parrafo id="iglesia-descripcion" valor={d.descripcion} alCambiar={(descripcion) => pon({ descripcion })} tope={2000} lineas={5} testId="iglesia-descripcion" /></Campo>
            <Campo id="iglesia-direccion" nombre="Dirección" opcional><Linea id="iglesia-direccion" valor={d.direccion} alCambiar={(direccion) => pon({ direccion })} tope={300} testId="iglesia-direccion" /></Campo>
            <div className="ca-dos">
              <Campo id="iglesia-telefono" nombre="Teléfono" opcional><Linea id="iglesia-telefono" valor={d.telefono} alCambiar={(telefono) => pon({ telefono })} tope={60} testId="iglesia-telefono" /></Campo>
              <Campo id="iglesia-correo" nombre="Correo" opcional><Linea id="iglesia-correo" valor={d.correo} alCambiar={(correo) => pon({ correo })} tope={200} testId="iglesia-correo" /></Campo>
            </div>
            <div className="ca-dos">
              {REDES.map((r) => <Campo key={r} id={`iglesia-${r}`} nombre={NOMBRE_RED[r]} opcional ayuda={malos.includes(r) ? "Pégalo completo: empieza por https://" : undefined}><Linea id={`iglesia-${r}`} tipo="url" valor={d[r]} alCambiar={(v) => pon({ [r]: v })} pista="https://" testId={`iglesia-${r}`} /></Campo>)}
            </div>
            <p className="text-sm text-muted-foreground">El nombre, el pastor y la ciudad los cambia la Administración.</p>
          </form>
        ),
        pie: <button type="submit" form="forma-iglesia" className="ps-boton h-12! w-full" disabled={malos.length > 0 || guardar.isPending || subiendo} data-testid="iglesia-guardar">{guardar.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}Guardar los datos</button>,
      })}
    </VentanaLado>
  );
}
