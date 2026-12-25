// El panel de los correos listos (24-dic-2026): de la cuenta a la primera materia aprobada, cuántas personas llegan a cada
// paso y dónde se quedan; a quién escribirle, cada grupo con el correo que lo ayuda y un solo botón; y lo que ya se envió,
// con cómo terminó y con lo que cada persona hizo después. Está en Administración → Personas → Correos y en la
// administración de la academia. Las reglas están en shared/correos.ts.
import { useMemo, useState } from "react";
import { ChevronDown, Loader2, Mail, RefreshCw, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  GRUPOS_CORREO, caminoDe, personasDelGrupo, plantillaDe, porEnvio, repartir,
  type EnvioCorreos, type GrupoCorreo, type PersonaCorreo,
} from "@shared/correos";
import { useCorreos, useHistorialCorreos, useReintentar } from "./api-correos";
import { useCorreoListo, type EscribirCorreo } from "./correo-listo";
import { ChipEtapa, CorreoSinConectar, cuandoFue, EstadoEnvio, FotoPersona } from "./piezas";

const personasEn = (n: number) => `${n} ${n === 1 ? "persona" : "personas"}`;
const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const TARJETA = "rounded-2xl border border-border bg-card p-4";

export function PanelCorreos() {
  const q = useCorreos();
  const { escribir, ventana } = useCorreoListo();
  if (q.isLoading) return <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /></div>;
  if (!q.data) {
    return (
      <div className={`${TARJETA} text-center`}>
        <p className="text-sm text-muted-foreground" role="alert">{q.error?.message ?? "No se pudo cargar."}</p>
        <Button variant="outline" className="mt-3 h-11" onClick={() => void q.refetch()}>Probar otra vez</Button>
      </div>
    );
  }
  const { personas, configurado } = q.data;
  return (
    <div className="space-y-5 pb-16" data-testid="panel-correos">
      <div>
        <h2 className="text-xl font-bold">Correos listos</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Cada persona recibe el correo del paso que le falta, con su nombre y con el enlace que la lleva directo allí. Tocas un botón, lo miras y lo envías.</p>
      </div>
      {!configurado && <CorreoSinConectar />}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <Camino personas={personas} />
        <div className="space-y-5 lg:row-span-2">
          <AQuienEscribirle personas={personas} escribir={escribir} />
        </div>
        <div className="space-y-5">
          <UnaPersona personas={personas} escribir={escribir} />
          <LoEnviado />
        </div>
      </div>
      {ventana}
    </div>
  );
}

/** Cuántas personas llegan a cada paso; el paso en que se queda más gente va marcado. */
function Camino({ personas }: { personas: PersonaCorreo[] }) {
  const pasos = useMemo(() => caminoDe(personas), [personas]);
  const faltan = pasos.map((x, i) => (i ? pasos[i - 1].n - x.n : 0));
  const mayor = Math.max(...faltan);
  return (
    <section className={TARJETA} aria-label="El camino de cada persona" data-testid="correos-camino">
      <h3 className="font-semibold">El camino de cada persona</h3>
      <ol className="mt-3 space-y-3.5">
        {pasos.map((x, i) => (
          <li key={x.id} data-paso={x.id} data-n={x.n}>
            <span className="flex items-baseline justify-between gap-3 text-sm">
              <span>{x.texto}</span>
              <span className="shrink-0 tabular-nums"><strong className="text-base">{x.n}</strong>{i > 0 && <span className="text-muted-foreground">{` · ${x.pct} %`}</span>}</span>
            </span>
            <span className="mt-1.5 block h-2.5 overflow-hidden rounded-full bg-primary/15" aria-hidden="true">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${x.pct}%`, minWidth: x.n ? 6 : 0 }} />
            </span>
            {faltan[i] > 0 && (
              <span className={`mt-1 block text-xs ${faltan[i] === mayor ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                {faltan[i] === 1 ? "1 persona se quedó antes de este paso" : `${faltan[i]} personas se quedaron antes de este paso`}{faltan[i] === mayor && pasos[0].n > 3 ? ": es donde más se quedan" : ""}
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function AQuienEscribirle({ personas, escribir }: { personas: PersonaCorreo[]; escribir: EscribirCorreo }) {
  const grupos = useMemo(() => GRUPOS_CORREO.map((g) => ({ g, gente: personasDelGrupo(g.id, personas) })).filter((x) => x.gente.length > 0), [personas]);
  return (
    <section className="space-y-3" aria-label="A quién escribirle" data-testid="correos-grupos">
      <h3 className="font-semibold">A quién escribirle</h3>
      {!grupos.length && <p className={`${TARJETA} text-sm text-muted-foreground`}>Todo al día: nadie se quedó en un paso.</p>}
      {grupos.map(({ g, gente }) => <Grupo key={g.id} g={g} gente={gente} escribir={escribir} />)}
    </section>
  );
}

const DE_A = 12;

function Grupo({ g, gente, escribir }: { g: GrupoCorreo; gente: PersonaCorreo[]; escribir: EscribirCorreo }) {
  const [abierto, setAbierto] = useState(false);
  const [cuantos, setCuantos] = useState(DE_A);
  const van = useMemo(() => repartir(g.plantilla, gente).van.length, [g, gente]);
  const ids = gente.map((p) => p.id);
  return (
    <article className={TARJETA} data-testid={`grupo-${g.id}`} data-n={gente.length}>
      <div className="flex items-start gap-3">
        <span className="min-w-11 rounded-xl bg-primary/10 px-2 py-1.5 text-center text-xl font-bold leading-none tabular-nums text-primary">{gente.length}</span>
        <div className="min-w-0 flex-1">
          <h4 className="font-semibold leading-snug">{g.titulo}</h4>
          <p className="mt-0.5 text-sm text-muted-foreground">{g.detalle}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button className="fire-btn-primary h-11 min-w-0 flex-1 gap-2" disabled={!van} onClick={() => escribir(ids, g.plantilla, g.titulo)} data-testid={`escribir-${g.id}`}>
          <Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> {van === 0 ? "Ya se les escribió" : van === 1 ? "Escribirle" : `Escribirles a ${van}`}
        </Button>
        <Button variant="outline" className="h-11 gap-1.5" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} data-testid={`ver-${g.id}`}>
          Quiénes son <ChevronDown className={`h-4 w-4 transition-transform ${abierto ? "rotate-180" : ""}`} aria-hidden="true" />
        </Button>
      </div>
      {van < gente.length && van > 0 && <p className="mt-2 text-xs text-muted-foreground">{gente.length - van === 1 ? "A 1 no se le envía ahora: ya lo recibió, no tiene correo o no quiere recordatorios." : `A ${gente.length - van} no se les envía ahora: ya lo recibieron, no tienen correo o no quieren recordatorios.`}</p>}
      {abierto && (
        <ul className="mt-3 divide-y divide-border border-t border-border">
          {gente.slice(0, cuantos).map((p) => {
            const antes = p.recibidos[g.plantilla];
            return (
              <li key={p.id} className="flex items-center gap-3 py-2">
                <FotoPersona p={p} className="h-9 w-9" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{p.nombre}</span>
                  <span className="block truncate text-xs text-muted-foreground">{antes ? `Lo recibió ${cuandoFue(antes)}` : `Cuenta creada ${cuandoFue(p.desde)}`}</span>
                </span>
                <Button variant="outline" size="icon" className="h-11 w-11 shrink-0 rounded-full" onClick={() => escribir([p.id], g.plantilla)} aria-label={`Escribirle a ${p.nombre}`} title="Escribirle"><Mail className="h-4 w-4" aria-hidden="true" /></Button>
              </li>
            );
          })}
          {gente.length > cuantos && <li className="pt-2"><Button variant="ghost" className="h-11 w-full" onClick={() => setCuantos((n) => n + 30)}>{`Ver más (quedan ${gente.length - cuantos})`}</Button></li>}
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
    <section className={TARJETA} aria-label="Escribirle a una persona">
      <h3 className="font-semibold">Escribirle a una persona</h3>
      <div className="relative mt-2.5">
        <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <Input value={texto} onChange={(e) => setTexto(e.target.value)} className="h-11 pl-9 text-[16px] sm:text-sm" placeholder="Su nombre, usuario o correo" aria-label="Buscar a la persona" data-testid="correos-buscar" />
      </div>
      {t.length >= 2 && (
        <ul className="mt-2 divide-y divide-border">
          {salen.slice(0, 6).map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => escribir([p.id])} className="flex min-h-14 w-full items-center gap-3 rounded-lg px-1 py-2 text-left hover:bg-muted/60" data-testid="correos-persona">
                <FotoPersona p={p} className="h-9 w-9" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{p.nombre}</span>
                  <ChipEtapa etapa={p.etapa} />
                </span>
                <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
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

function LoEnviado() {
  const h = useHistorialCorreos();
  const [cuantos, setCuantos] = useState(6);
  const envios = useMemo(() => porEnvio(h.data?.correos ?? []), [h.data]);
  // el servicio de correo tiene un límite por día: conviene ver cuántos van
  const hoy = useMemo(() => (h.data?.correos ?? []).filter((c) => c.estado === "enviado" && Date.now() - Date.parse(c.cuando) < 86_400_000).length, [h.data]);
  const salieron = envios.reduce((s, e) => s + e.enviados, 0);
  const dieron = envios.reduce((s, e) => s + e.respondieron, 0);
  return (
    <section className="space-y-3" aria-label="Lo enviado" data-testid="correos-enviados">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="font-semibold">Lo enviado</h3>
        {hoy > 0 && <span className="text-xs text-muted-foreground">{hoy === 1 ? "1 correo en las últimas 24 horas" : `${hoy} correos en las últimas 24 horas`}</span>}
      </div>
      {h.isLoading ? <p className="text-sm text-muted-foreground">Cargando…</p> : h.error ? (
        <p className="text-sm text-rose-700 dark:text-rose-400" role="alert">{h.error.message}</p>
      ) : !envios.length ? (
        <p className={`${TARJETA} text-sm text-muted-foreground`}>Todavía no se ha enviado ninguno. Aquí vas a ver cada envío, si salió y lo que la persona hizo después.</p>
      ) : (
        <>
          {salieron > 0 && <p className="text-sm text-muted-foreground" data-testid="correos-resumen">{`En los últimos 60 días: ${salieron === 1 ? "1 mensaje" : `${salieron} mensajes`}${dieron ? ` y ${dieron === 1 ? "1 persona dio" : `${dieron} personas dieron`} el paso` : ""}.`}</p>}
          <ul className="space-y-2.5">{envios.slice(0, cuantos).map((e) => <Envio key={e.lote} e={e} />)}</ul>
          {envios.length > cuantos && <Button variant="outline" className="h-11 w-full" onClick={() => setCuantos((n) => n + 12)}>{`Ver más (quedan ${envios.length - cuantos})`}</Button>}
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
  const datos = (
    <>
      <span className="block text-sm font-medium leading-snug">{nombre}</span>
      <span className="mt-0.5 block text-xs text-muted-foreground">{`${uno ? uno.persona.nombre : personasEn(e.personas.length)} · ${cuandoFue(e.cuando)}${e.por ? ` · ${e.por}` : " · salió solo"}`}</span>
      <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {uno ? <EstadoEnvio c={uno} /> : (
          <>
            {e.enviados > 0 && <span className="text-emerald-700 dark:text-emerald-400">{e.enviados === 1 ? "1 enviado" : `${e.enviados} enviados`}</span>}
            {e.enCola > 0 && <span className="text-amber-700 dark:text-amber-400">{`${e.enCola} en camino`}</span>}
            {e.fallos > 0 && <span className="text-rose-700 dark:text-rose-400">{e.fallos === 1 ? "1 no salió" : `${e.fallos} no salieron`}</span>}
          </>
        )}
        {uno?.resultado ? <strong className="text-emerald-700 dark:text-emerald-400">{uno.resultado}</strong> : e.respondieron > 0 && <strong className="text-emerald-700 dark:text-emerald-400">{e.respondieron === 1 ? "1 dio el paso" : `${e.respondieron} dieron el paso`}</strong>}
      </span>
    </>
  );
  return (
    <li className="rounded-2xl border border-border bg-card" data-testid="correos-envio" data-lote={e.lote}>
      {uno ? <div className="flex items-start gap-3 p-3.5"><Send className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /><span className="min-w-0 flex-1">{datos}</span></div> : (
        <button type="button" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} className="flex w-full items-start gap-3 p-3.5 text-left">
          <Send className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="min-w-0 flex-1">{datos}</span>
          <ChevronDown className={`mt-0.5 h-4 w-4 shrink-0 transition-transform ${abierto ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      )}
      {abierto && !uno && (
        <ul className="max-h-80 divide-y divide-border overflow-y-auto border-t border-border px-3.5">
          {e.personas.map((c) => (
            <li key={c.id} className="py-2 text-xs">
              <span className="block truncate text-sm font-medium">{c.persona.nombre}</span>
              <span className="flex flex-wrap gap-x-3"><EstadoEnvio c={c} />{c.resultado && <strong className="text-emerald-700 dark:text-emerald-400">{c.resultado}</strong>}</span>
            </li>
          ))}
        </ul>
      )}
      {e.fallos > 0 && (
        <div className="border-t border-border p-2.5">
          <Button variant="outline" className="h-11 w-full gap-2" onClick={probar} disabled={reintentar.isPending} data-testid="correos-reintentar">
            {reintentar.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />} {e.fallos === 1 ? "Volver a intentarlo" : `Volver a intentar los ${e.fallos}`}
          </Button>
        </div>
      )}
    </li>
  );
}
