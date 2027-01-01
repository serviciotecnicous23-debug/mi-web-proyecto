// El panel de los correos listos (24-dic-2026): de la cuenta a la primera materia aprobada, cuántas personas llegan a cada
// paso y dónde se quedan; a quién escribirle, cada grupo con el correo que lo ayuda y un solo botón; y lo que ya se envió,
// con cómo terminó y con lo que cada persona hizo después. Está en Administración → Personas → Correos y en la
// administración de la academia. (26-dic) Con las invitaciones de la aplicación, aparte: lo demás de ella está en Sitio →
// Aplicación. Las reglas están en shared/correos.ts.
import { useMemo, useState } from "react";
import {
  ChevronDown, Clock, Loader2, Mail, MailCheck, MailX, PartyPopper, RefreshCw, Search, Send, UserRound, Users,
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  CORREOS_POR_DIA, GRUPOS_APP, GRUPOS_CORREO, HASTA, horaDelCupo, personasDelGrupo, plantillaDe, porEnvio, repartir,
  type EnvioCorreos, type GrupoCorreo, type PersonaCorreo,
} from "@shared/correos";
import { useCorreos, useHistorialCorreos, useReintentar } from "./api-correos";
import { Camino } from "./camino";
import { useCorreoListo, type EscribirCorreo } from "./correo-listo";
import { ASPECTO_ETAPA, ChipEtapa, CorreoSinConectar, cuandoFue, EstadoEnvio, FotoPersona, type PasoPersona } from "./piezas";

const personasEn = (n: number) => `${n} ${n === 1 ? "persona" : "personas"}`;
const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** El color de cada grupo es el del paso en que va su gente; quienes tienen errores por reparar, el de «mirar». */
const colorDe = (g: GrupoCorreo) => ASPECTO_ETAPA[g.id as PasoPersona]?.s ?? "mirar";

export function PanelCorreos() {
  const q = useCorreos();
  const { escribir, ventana } = useCorreoListo();
  if (q.isLoading) return <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /></div>;
  if (!q.data) {
    return (
      <div className="pa pa-sitio">
        <div className="ps-tarjeta text-center">
          <p className="text-sm text-muted-foreground" role="alert">{q.error?.message ?? "No se pudo cargar."}</p>
          <button type="button" className="ps-suave mt-3 h-11!" onClick={() => void q.refetch()}>Probar otra vez</button>
        </div>
      </div>
    );
  }
  const { personas, configurado, salieronHoy } = q.data;
  return (
    <div className="pa pa-sitio space-y-4 pb-16" data-testid="panel-correos">
      <header className="ps-parte">
        <i aria-hidden="true"><Mail /></i>
        <div>
          <h2>Correos listos</h2>
          <p>A cada persona, el correo del paso que le falta, con su nombre y su enlace directo.</p>
        </div>
      </header>
      {!configurado && <CorreoSinConectar />}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:grid-rows-[auto_1fr] lg:gap-5">
        <Camino personas={personas} />
        <div className="space-y-5 lg:row-span-2">
          <AQuienEscribirle personas={personas} escribir={escribir} />
          <LaAplicacion personas={personas} escribir={escribir} />
        </div>
        <div className="space-y-4">
          <UnaPersona personas={personas} escribir={escribir} />
          <LoEnviado salieronHoy={salieronHoy} />
        </div>
      </div>
      {ventana}
    </div>
  );
}

/** Los grupos que tienen a alguien, con sus personas. */
export const gruposCon = (grupos: readonly GrupoCorreo[], personas: readonly PersonaCorreo[]) => grupos.map((g) => ({ g, gente: personasDelGrupo(g.id, personas) })).filter((x) => x.gente.length > 0);

function AQuienEscribirle({ personas, escribir }: { personas: PersonaCorreo[]; escribir: EscribirCorreo }) {
  const grupos = useMemo(() => gruposCon(GRUPOS_CORREO, personas), [personas]);
  return (
    <section className="space-y-2" aria-label="A quién escribirle" data-testid="correos-grupos">
      <h3 className="px-0.5 text-base font-bold">A quién escribirle</h3>
      {!grupos.length && (
        <p className="ps-tarjeta flex items-center gap-3 text-sm text-muted-foreground"><PartyPopper className="h-5 w-5 shrink-0 text-ac-bien-b" aria-hidden="true" /> Todo al día: nadie se quedó en un paso.</p>
      )}
      {grupos.map(({ g, gente }) => <Grupo key={g.id} g={g} gente={gente} escribir={escribir} />)}
    </section>
  );
}

/** Las invitaciones de la aplicación: a probarla o, cuando ya está en Google Play, a descargarla. */
function LaAplicacion({ personas, escribir }: { personas: PersonaCorreo[]; escribir: EscribirCorreo }) {
  const grupos = useMemo(() => gruposCon(GRUPOS_APP, personas), [personas]);
  if (!grupos.length) return null;
  return (
    <section className="space-y-2" aria-label="Invitar a la aplicación" data-testid="correos-aplicacion">
      <div className="flex min-h-9 items-center justify-between gap-3 px-0.5">
        <h3 className="text-base font-bold">Invitar a la aplicación</h3>
        <Link href="/admin?tab=app" className="ps-suave h-9!">Ver cómo va</Link>
      </div>
      {grupos.map(({ g, gente }) => <Grupo key={g.id} g={g} gente={gente} escribir={escribir} />)}
    </section>
  );
}

const DE_A = 12;

/** Un grupo de personas con el correo que lo ayuda (lo usa también Sitio → Aplicación). */
export function Grupo({ g, gente, escribir }: { g: GrupoCorreo; gente: PersonaCorreo[]; escribir: EscribirCorreo }) {
  const [abierto, setAbierto] = useState(false);
  const [cuantos, setCuantos] = useState(DE_A);
  const van = useMemo(() => repartir(g.plantilla, gente).van.length, [g, gente]);
  const ids = gente.map((p) => p.id);
  const CARAS = 4;
  return (
    <article className="pa-fila" data-s={colorDe(g)} data-testid={`grupo-${g.id}`} data-n={gente.length}>
      <button type="button" className="ps-grupo" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} data-testid={`ver-${g.id}`}>
        <i className="ps-cuantos">{gente.length}</i>
        <span><b>{g.titulo}</b><small>{g.detalle}</small></span>
        <ChevronDown className="ps-flecha" aria-hidden="true" />
      </button>
      <div className="ps-grupo-pie">
        <span className="ps-caras" aria-hidden="true">
          {gente.slice(0, CARAS).map((p) => <span key={p.id}><FotoPersona p={p} className="h-7 w-7 [&>span]:text-[10px]" /></span>)}
          {gente.length > CARAS && <em>{`+${gente.length - CARAS}`}</em>}
        </span>
        <button type="button" className="ps-boton" disabled={!van} onClick={() => escribir(ids, g.plantilla, g.titulo)} data-testid={`escribir-${g.id}`}>
          {van ? <Mail aria-hidden="true" /> : <MailCheck aria-hidden="true" />} {van === 0 ? "Ya se les escribió" : van === 1 ? "Escribirle" : `Escribirles a ${van}`}
        </button>
      </div>
      {van < gente.length && van > 0 && <p className="px-3 pb-2.5 text-xs text-muted-foreground">{gente.length - van === 1 ? "A 1 no se le envía ahora: ya lo recibió, no tiene correo, no quiere recordatorios o comparte el correo con otra cuenta." : `A ${gente.length - van} no se les envía ahora: ya lo recibieron, no tienen correo, no quieren recordatorios o comparten el correo con otra cuenta.`}</p>}
      {abierto && (
        <ul className="ps-gente">
          {gente.slice(0, cuantos).map((p) => {
            const antes = p.recibidos[g.plantilla];
            return (
              <li key={p.id}>
                <FotoPersona p={p} className="h-9 w-9" />
                <span className="min-w-0 flex-1">
                  <b>{p.nombre}</b>
                  <small>{antes ? `Lo recibió ${cuandoFue(antes)}` : `Cuenta creada ${cuandoFue(p.desde)}`}</small>
                </span>
                <button type="button" className="ps-redondo" onClick={() => escribir([p.id], g.plantilla)} aria-label={`Escribirle a ${p.nombre}`} title="Escribirle"><Mail aria-hidden="true" /></button>
              </li>
            );
          })}
          {gente.length > cuantos && <li><button type="button" className="ps-suave w-full" onClick={() => setCuantos((n) => n + 30)}>{`Ver más (quedan ${gente.length - cuantos})`}</button></li>}
        </ul>
      )}
    </article>
  );
}

function UnaPersona({ personas, escribir }: { personas: PersonaCorreo[]; escribir: EscribirCorreo }) {
  const [texto, setTexto] = useState("");
  const t = sinTildes(texto.trim());
  const salen = t.length < 2 ? [] : personas.filter((p) => sinTildes(`${p.nombre} ${p.usuario} ${p.correo ?? ""} ${p.telefono ?? ""}`).includes(t));
  return (
    <section className="ps-tarjeta" aria-label="Escribirle a una persona">
      <TituloCuenta icono={UserRound}>Escribirle a una persona</TituloCuenta>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <Input value={texto} onChange={(e) => setTexto(e.target.value)} className="h-11 rounded-xl pl-9 text-[16px] sm:text-sm" placeholder="Su nombre, usuario o correo" aria-label="Buscar a la persona" data-testid="correos-buscar" />
      </div>
      {t.length >= 2 && (
        <ul className="ps-hueco mt-2.5">
          {salen.slice(0, 6).map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => escribir([p.id])} className="flex min-h-14 w-full items-center gap-3 py-2 text-left" data-testid="correos-persona">
                <FotoPersona p={p} className="h-9 w-9" />
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block truncate text-sm font-semibold">{p.nombre}</span>
                  <ChipEtapa etapa={p.etapa} />
                </span>
                <Mail className="h-4 w-4 shrink-0" style={{ color: "var(--ac-pri-texto)" }} aria-hidden="true" />
              </button>
            </li>
          ))}
          {!salen.length && <li className="py-3 text-sm text-muted-foreground">No hay nadie con ese nombre.</li>}
          {salen.length > 6 && <li className="py-2 text-xs text-muted-foreground">{`Hay ${salen.length}: escribe un poco más.`}</li>}
        </ul>
      )}
    </section>
  );
}

function LoEnviado({ salieronHoy }: { salieronHoy: number | null }) {
  const h = useHistorialCorreos();
  const [cuantos, setCuantos] = useState(6);
  const envios = useMemo(() => porEnvio(h.data?.correos ?? []), [h.data]);
  // el servicio de correo tiene un límite por día: conviene ver cuántos van. Mientras no lo diga, los que salieron de aquí
  const hoy = useMemo(() => (h.data?.correos ?? []).filter((c) => c.estado === "enviado" && Date.now() - Date.parse(c.cuando) < 86_400_000).length, [h.data]);
  const salieron = envios.reduce((s, e) => s + e.enviados, 0);
  const dieron = envios.reduce((s, e) => s + e.respondieron, 0);
  return (
    <section className="space-y-2" aria-label="Lo enviado" data-testid="correos-enviados">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 px-0.5">
        <h3 className="text-base font-bold">Lo enviado</h3>
        {salieronHoy != null ? <span className="text-xs font-semibold text-muted-foreground" data-testid="correos-hoy">{`Hoy ${salieronHoy === 1 ? "ha" : "han"} salido ${salieronHoy} de ${CORREOS_POR_DIA}`}</span>
          : hoy > 0 && <span className="text-xs text-muted-foreground">{hoy === 1 ? "1 correo en las últimas 24 horas" : `${hoy} correos en las últimas 24 horas`}</span>}
      </div>
      {salieronHoy != null && <p className="px-0.5 text-xs leading-snug text-muted-foreground">{`Los de un grupo salen hasta llegar a ${HASTA.grupo}: los demás se guardan para contraseñas y cuentas nuevas. La cuenta vuelve a empezar a las ${horaDelCupo()}, hora de Texas.`}</p>}
      {h.isLoading ? <p className="text-sm text-muted-foreground">Cargando…</p> : h.error ? (
        <p className="text-sm text-ac-mal-t" role="alert">{h.error.message}</p>
      ) : !envios.length ? (
        <p className="ps-tarjeta text-sm text-muted-foreground">Todavía no se ha enviado ninguno. Aquí vas a ver cada envío, si salió y lo que la persona hizo después.</p>
      ) : (
        <>
          {salieron > 0 && <p className="text-sm text-muted-foreground" data-testid="correos-resumen">{`En los últimos 60 días: ${salieron === 1 ? "1 mensaje" : `${salieron} mensajes`}${dieron ? ` y ${dieron === 1 ? "1 persona dio" : `${dieron} personas dieron`} el paso` : ""}.`}</p>}
          <ul className="pa-lista">{envios.slice(0, cuantos).map((e) => <Envio key={e.lote} e={e} />)}</ul>
          {envios.length > cuantos && <button type="button" className="ps-suave h-11! w-full" onClick={() => setCuantos((n) => n + 12)}>{`Ver más (quedan ${envios.length - cuantos})`}</button>}
        </>
      )}
    </section>
  );
}

function Envio({ e }: { e: EnvioCorreos }) {
  const { toast } = useToast();
  const reintentar = useReintentar();
  const [abierto, setAbierto] = useState(false);
  const uno = e.personas.length === 1 ? e.personas[0] : null;
  const nombre = e.plantilla === "propio" ? e.asunto : plantillaDe(e.plantilla)?.nombre ?? e.asunto;
  const probar = () => reintentar.mutate(e.lote, {
    onSuccess: (r) => {
      const van = r.enCola + r.enviados;
      toast({
        title: r.enviados === 1 && !r.enCola ? "Correo enviado" : van ? `${personasEn(van)}: va otra vez` : "No salió",
        description: r.fallos[0]?.motivo ?? (r.fuera.length ? `${r.fuera[0].nombre}: ${r.fuera[0].motivo}` : undefined),
        ...(van ? {} : { variant: "destructive" as const }),
      });
    },
    onError: (err) => toast({ title: "No se pudo", description: err.message, variant: "destructive" }),
  });
  // el icono dice cómo terminó: salió todo, algo no salió o todavía va en camino
  const como = e.fallos > 0 ? { s: "atender", Icono: MailX } : e.enCola > 0 ? { s: "mirar", Icono: Clock } : uno?.estado === "whatsapp" ? { s: "al-dia", Icono: SiWhatsapp } : { s: "al-dia", Icono: uno ? Send : Users };
  const datos = (
    <>
      <span className="block text-[14.5px] font-semibold leading-snug">{nombre}</span>
      <span className="mt-0.5 block text-xs text-muted-foreground">{`${uno ? uno.persona.nombre : personasEn(e.personas.length)} · ${cuandoFue(e.cuando)}${e.por ? ` · ${e.por}` : " · salió solo"}`}</span>
      <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {uno ? <EstadoEnvio c={uno} /> : (
          <>
            {e.enviados > 0 && <span className="text-ac-bien-t">{e.enviados === 1 ? "1 enviado" : `${e.enviados} enviados`}</span>}
            {e.enCola > 0 && <span className="text-ac-casi-t">{`${e.enCola} en camino`}</span>}
            {e.fallos > 0 && <span className="text-ac-mal-t">{e.fallos === 1 ? "1 no salió" : `${e.fallos} no salieron`}</span>}
          </>
        )}
        {uno?.resultado ? <strong className="text-ac-bien-t">{uno.resultado}</strong> : e.respondieron > 0 && <strong className="text-ac-bien-t">{e.respondieron === 1 ? "1 dio el paso" : `${e.respondieron} dieron el paso`}</strong>}
      </span>
    </>
  );
  return (
    <li className="pa-fila" data-testid="correos-envio" data-lote={e.lote}>
      {uno ? (
        <div className="flex items-start gap-3 p-3"><span className="ps-como" data-s={como.s} aria-hidden="true"><como.Icono /></span><span className="min-w-0 flex-1">{datos}</span></div>
      ) : (
        <button type="button" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} className="flex w-full items-start gap-3 p-3 text-left">
          <span className="ps-como" data-s={como.s} aria-hidden="true"><como.Icono /></span>
          <span className="min-w-0 flex-1">{datos}</span>
          <ChevronDown className="ps-flecha mt-2.5" aria-hidden="true" />
        </button>
      )}
      {abierto && !uno && (
        <ul className="ps-gente max-h-80 overflow-y-auto">
          {e.personas.map((c) => (
            <li key={c.id}>
              <span className="min-w-0 flex-1 text-xs">
                <b>{c.persona.nombre}</b>
                <span className="flex flex-wrap gap-x-3"><EstadoEnvio c={c} />{c.resultado && <strong className="text-ac-bien-t">{c.resultado}</strong>}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {e.fallos > 0 && (
        <div className="space-y-2 px-3 pb-3">
          {/* el último que no salió: si el envío paró por el cupo del día, es el que lo dice */}
          {!uno && <p className="text-xs leading-snug text-muted-foreground" data-testid="correos-porque">{e.personas.find((c) => c.estado === "fallo")?.error}</p>}
          <button type="button" className="ps-suave w-full" onClick={probar} disabled={reintentar.isPending} data-testid="correos-reintentar">
            {reintentar.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <RefreshCw aria-hidden="true" />} {e.fallos === 1 ? "Volver a intentarlo" : `Volver a intentar los ${e.fallos}`}
          </button>
        </div>
      )}
    </li>
  );
}
