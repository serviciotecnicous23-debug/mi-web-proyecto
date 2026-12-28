// En la ventana de una persona: los días en que vino (más fuerte cuanto más tiempo estuvo), y lo que la Administración anotó de ella (una llamada, una visita, un
// motivo de oración), con un día para volver a hablarle. Ese día sale en «Lo que te toca» y arriba en Miembros.
import { useMemo, useState, type PointerEvent } from "react";
import { BellRing, CalendarCheck2, CalendarPlus, CheckCircle2, ChevronDown, HandHeart, House, Loader2, MessageCircle, NotebookPen, PenLine, Phone, Trash2, Undo2, Users, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cuandoFue } from "@/components/admin/correos/piezas";
import { TituloCuenta } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { useToast } from "@/hooks/use-toast";
import { LIMITES_SEGUIMIENTO, TIPOS_SEGUIMIENTO, lunesDe, type TipoSeguimiento } from "@shared/academia-perfil";
import { masDias } from "@shared/admin-resumen";
import { haceTanto, type NotaMiembro, type SeguimientoMiembro } from "@shared/miembros";
import { tiempoDe } from "@shared/ratos";
import { useNotasDe } from "./api-miembros";
import { diaEscrito, diaPara } from "./piezas-miembros";

const SEMANAS = 12;
const MES = (dia: string) => diaEscrito(dia, { month: "short" }).replace(".", "");

/** Menos de 10 minutos, de media hora, de una hora, o más. */
const tonoDe = (segundos: number) => (segundos < 600 ? 1 : segundos < 1800 ? 2 : segundos < 3600 ? 3 : 4);

export function CuandoViene({ s, tiempos = {} }: { s: SeguimientoMiembro; /** Los segundos de cada día, desde que se miden (shared/actividad.ts). */ tiempos?: Record<string, number> }) {
  const [mira, setMira] = useState<string | null>(null);
  const vino = useMemo(() => new Set(s.dias), [s.dias]);
  const mide = Object.keys(tiempos).length > 0;
  const sinMedir = mide && s.dias.some((d) => !tiempos[d]);
  const loDe = (dia: string) => (!vino.has(dia) ? "no vino" : tiempos[dia] ? tiempoDe(tiempos[dia]) : "vino");
  // doce semanas de lunes a domingo: la última es la de hoy
  const semanas = useMemo(() => {
    const primero = masDias(lunesDe(s.hoy), -7 * (SEMANAS - 1));
    return Array.from({ length: SEMANAS }, (_, i) => masDias(primero, i * 7));
  }, [s.hoy]);
  const de30 = s.dias.filter((d) => d > masDias(s.hoy, -30)).length;
  const mirar = (e: PointerEvent) => setMira((e.target as HTMLElement).dataset?.dia ?? null);
  return (
    <section className="ps-tarjeta" id="cuando-viene" data-testid="cuando-viene">
      <TituloCuenta icono={CalendarCheck2}>Cuándo viene</TituloCuenta>
      <p className="mi-dicho" aria-live="polite">
        {mira ? (
          <><b className="capitalize">{diaEscrito(mira, { weekday: "long" })}</b>{` ${diaEscrito(mira)}: ${loDe(mira)}`}</>
        ) : s.ultima ? (
          <>Vino por última vez <b>{haceTanto(s.ultima)}</b>{` · ${de30 === 0 ? "ningún día de los últimos 30" : `${de30} de los últimos 30 días`}`}</>
        ) : (
          "Todavía no hay ninguna visita suya anotada."
        )}
      </p>
      {s.dias.length > 0 && (
        <div className="mi-cal" role="img" aria-label={`Los días en que vino en las últimas ${SEMANAS} semanas: ${s.dias.filter((d) => d >= semanas[0]).length}`} onPointerMove={mirar} onPointerDown={mirar} onPointerLeave={() => setMira(null)}>
          {semanas.map((lunes, i) => (
            <div key={lunes}>
              <span>{i === 0 || MES(lunes) !== MES(semanas[i - 1]) ? MES(lunes) : ""}</span>
              {Array.from({ length: 7 }, (_, j) => masDias(lunes, j)).map((dia) => (dia > s.hoy ? <i key={dia} data-falta="" /> : <i key={dia} data-dia={dia} data-vino={vino.has(dia) ? "" : undefined} data-n={!mide || !vino.has(dia) ? undefined : tiempos[dia] ? tonoDe(tiempos[dia]) : 0} data-hoy={dia === s.hoy ? "" : undefined} />))}
            </div>
          ))}
        </div>
      )}
      {s.dias.length > 0 && (
        <p className="mi-leyenda">
          {mide ? <span>Menos tiempo{[1, 2, 3, 4].map((n) => <i key={n} data-vino="" data-n={n} aria-hidden="true" />)}Más tiempo</span> : <span><i data-vino="" aria-hidden="true" />Vino</span>}
          {sinMedir && <span><i data-vino="" data-n={0} aria-hidden="true" />Vino, sin tiempo medido</span>}
          <span><i aria-hidden="true" />No vino</span><span>Cada columna es una semana, de lunes a domingo.</span>
        </p>
      )}
    </section>
  );
}

const ICONO: Record<TipoSeguimiento, LucideIcon> = { nota: PenLine, llamada: Phone, mensaje: MessageCircle, visita: House, reunion: Users, oracion: HandHeart };
const nombreTipo = (t: TipoSeguimiento) => TIPOS_SEGUIMIENTO.find((x) => x.id === t)?.texto ?? "Nota";
const PARA_CUANDO: { id: string; texto: string }[] = [{ id: "", texto: "No hace falta" }, { id: "1", texto: "Mañana" }, { id: "7", texto: "En una semana" }, { id: "30", texto: "En un mes" }, { id: "otro", texto: "Otro día" }];
const DE_A = 5;

export function SeguimientoPersona({ id, nombre, s, confirmar, anotando = false }: { id: number; nombre: string; s: SeguimientoMiembro; confirmar: (c: Confirmacion) => void; /** Empieza con la nota abierta. */ anotando?: boolean }) {
  const { anotar, marcar, borrar } = useNotasDe(id);
  const { toast } = useToast();
  const [abierto, setAbierto] = useState(anotando && !s.notas.length);
  const [tipo, setTipo] = useState<TipoSeguimiento>("nota");
  const [texto, setTexto] = useState("");
  const [cuando, setCuando] = useState("");
  const [dia, setDia] = useState("");
  const [cuantas, setCuantas] = useState(DE_A);
  const hablarle = cuando === "otro" ? dia || null : cuando ? masDias(s.hoy, Number(cuando)) : null;
  const listo = texto.trim().length >= LIMITES_SEGUIMIENTO.min && !(cuando === "otro" && !dia);
  const salioMal = (e: Error) => toast({ title: "No se pudo", description: e.message, variant: "destructive" });
  const guardar = () =>
    anotar.mutate({ tipo, texto, hablarle }, {
      onSuccess: () => {
        setAbierto(false);
        setTexto("");
        setTipo("nota");
        setCuando("");
        setDia("");
        toast({ title: "Quedó anotado", description: hablarle ? `Te lo recordará ${diaPara(hablarle, s.hoy)} en «Lo que te toca».` : "Solo lo ve la Administración." });
      },
      onError: salioMal,
    });
  // primero lo que falta por hacer, del día más cercano al más lejano; después lo demás, de lo más nuevo a lo más viejo
  const falta = (n: NotaMiembro) => !!n.hablarle && !n.hecho;
  const notas = [...s.notas.filter(falta).sort((a, b) => a.hablarle!.localeCompare(b.hablarle!)), ...s.notas.filter((n) => !falta(n))];
  return (
    <section className="ps-tarjeta" id="seguimiento-persona" data-testid="seguimiento-persona">
      <TituloCuenta icono={NotebookPen} nota={s.notas.length || undefined}>Seguimiento</TituloCuenta>
      {!abierto ? (
        <>
          {!notas.length && <p className="mb-2.5 text-[13px] leading-snug text-muted-foreground">{`Anota lo que hablaste con ${nombre}, lo que necesita o cuándo volver a hablarle. Solo lo ve la Administración.`}</p>}
          <button type="button" className="ps-suave h-11! w-full" onClick={() => setAbierto(true)} data-testid="nota-nueva"><PenLine aria-hidden="true" /> Anotar algo</button>
        </>
      ) : (
        <form className="mi-forma" onSubmit={(e) => { e.preventDefault(); if (listo && !anotar.isPending) guardar(); }} data-testid="nota-forma">
          <fieldset>
            <legend>Qué fue</legend>
            <div className="mi-chips">
              {TIPOS_SEGUIMIENTO.map((t) => {
                const Icono = ICONO[t.id];
                return <button key={t.id} type="button" aria-pressed={tipo === t.id} onClick={() => setTipo(t.id)} data-testid={`nota-tipo-${t.id}`}><Icono aria-hidden="true" />{t.texto}</button>;
              })}
            </div>
          </fieldset>
          <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} maxLength={LIMITES_SEGUIMIENTO.max} aria-label="Qué pasó" placeholder="Qué pasó, qué necesita o en qué quedaron" className="rounded-xl text-[16px]" data-testid="nota-texto" />
          <fieldset>
            <legend>¿Volver a hablarle?</legend>
            <div className="mi-chips">
              {PARA_CUANDO.map((c) => <button key={c.id} type="button" aria-pressed={cuando === c.id} onClick={() => setCuando(c.id)} data-testid={`nota-cuando-${c.id || "no"}`}>{c.id === "otro" && <CalendarPlus aria-hidden="true" />}{c.texto}</button>)}
            </div>
            {cuando === "otro" && <Input type="date" value={dia} min={s.hoy} max={masDias(s.hoy, 366)} onChange={(e) => setDia(e.target.value)} aria-label="El día para hablarle" className="mt-2 h-11 rounded-xl text-[16px]" data-testid="nota-dia" />}
          </fieldset>
          <div className="grid grid-cols-[1fr_1.5fr] gap-2">
            <button type="button" className="ps-suave h-11!" onClick={() => setAbierto(false)}>Cancelar</button>
            <button type="submit" className="ps-boton h-11!" disabled={!listo || anotar.isPending} data-testid="nota-guardar">{anotar.isPending && <Loader2 className="animate-spin" aria-hidden="true" />} Guardar la nota</button>
          </div>
        </form>
      )}
      {notas.length > 0 && (
        <ol className="mi-notas" data-testid="notas-lista">
          {notas.slice(0, cuantas).map((n) => {
            const Icono = ICONO[n.tipo] ?? PenLine;
            return (
              <li key={`${n.academia ? "a" : "n"}${n.id}`}>
                <i aria-hidden="true"><Icono /></i>
                <div>
                  <p><b>{nombreTipo(n.tipo)}</b>{` · ${n.autor} · `}<time dateTime={n.fecha} title={new Date(n.fecha).toLocaleString("es")}>{cuandoFue(n.fecha)}</time>{n.academia && <em>Academia</em>}</p>
                  <p data-texto="">{n.texto}</p>
                  {n.hablarle && (n.hecho ? (
                    <p className="mi-recordar"><CheckCircle2 aria-hidden="true" /><span>{`Ya se le habló, ${cuandoFue(n.hecho)}`}</span><button type="button" disabled={marcar.isPending} onClick={() => marcar.mutate({ nota: n.id, hecho: false }, { onError: salioMal })} aria-label="Volver a dejarlo pendiente" title="Volver a dejarlo pendiente" data-testid={`nota-deshacer-${n.id}`}><Undo2 aria-hidden="true" /></button></p>
                  ) : (
                    <p className="mi-recordar" data-s={n.hablarle <= s.hoy ? "mirar" : "curso"}><BellRing aria-hidden="true" /><span>{`Hablarle ${diaPara(n.hablarle, s.hoy)}`}</span><button type="button" disabled={marcar.isPending} onClick={() => marcar.mutate({ nota: n.id, hecho: true }, { onError: salioMal })} data-testid={`nota-hecho-${n.id}`}>Ya le hablé</button></p>
                  ))}
                </div>
                {!n.academia && <button type="button" className="mi-borra" disabled={borrar.isPending} onClick={() => confirmar({ titulo: "¿Borrar esta nota?", detalle: "Se quita de su seguimiento. No se puede deshacer.", boton: "Sí, borrarla", accion: () => borrar.mutate(n.id, { onError: salioMal }) })} aria-label="Borrar esta nota" title="Borrar esta nota" data-testid={`nota-borrar-${n.id}`}><Trash2 aria-hidden="true" /></button>}
              </li>
            );
          })}
        </ol>
      )}
      {notas.length > cuantas && <button type="button" className="mi-mas" onClick={() => setCuantas((c) => c + 20)}>{`Ver ${notas.length - cuantas} más`} <ChevronDown aria-hidden="true" /></button>}
    </section>
  );
}
