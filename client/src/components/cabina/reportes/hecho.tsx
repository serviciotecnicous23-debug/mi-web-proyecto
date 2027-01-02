// «Lo que se ha hecho»: por día, cada cosa que se hizo en la radio, con su hora y quién la hizo, y los programas de ese día.
import { useMemo, useState } from "react";
import { CalendarClock, CalendarPlus, CalendarX, ChevronRight, CirclePlay, History, ListMusic, ListPlus, Mic, RotateCcw, SkipForward, Trash2, Upload, UserPlus, Disc3, type LucideIcon } from "lucide-react";
import { Link } from "wouter";
import { diaEnPalabras, duracionCorta, horaDe } from "@shared/cabina-reportes";
import { diaDeLaSede } from "@shared/visitas";
import { Cargando } from "@/components/admin/campos";
import { Fallo, Vacio, usePlazos } from "./comun";
import { useHechas, useProgramas } from "./datos";

const ICONO: Record<string, LucideIcon> = { salto: SkipForward, puso: CirclePlay, cola: ListPlus, lista: ListMusic, horario: CalendarClock, programo: CalendarPlus, quito: CalendarX, subio: Upload, borro: Trash2, grabo: Disc3, reinicio: RotateCcw, invito: UserPlus };
type Cosa = { clave: string; cuando: number; icono: LucideIcon; texto: string; quien: string; enlace?: string };
const DE_A = 40;

export function LoQueSeHaHecho() {
  const { fechas, mandos } = usePlazos("hecho", "semana");
  const h = useHechas(fechas);
  const p = useProgramas(fechas);
  const [cuantas, setCuantas] = useState(DE_A);
  const cosas = useMemo<Cosa[]>(() => [
    ...(h.data?.hechos ?? []).map((x) => ({ clave: x.clave, cuando: x.cuando, icono: ICONO[x.que] ?? History, texto: x.texto, quien: x.quien })),
    ...(p.data?.programas ?? []).map((x) => ({
      clave: x.clave, cuando: x.empezo, icono: Mic, quien: x.quien, enlace: `/cabina/reportes/${x.clave}`,
      texto: `${x.tipo === "vivo" ? "Programa en vivo" : "Grabación"}${x.titulo ? `: «${x.titulo}»` : ""} (${duracionCorta(x.resumen.dura)})`,
    })),
  ].sort((a, b) => b.cuando - a.cuando), [h.data, p.data]);
  const dias: { dia: string; cosas: Cosa[] }[] = [];
  for (const c of cosas.slice(0, cuantas)) {
    const dia = diaDeLaSede(new Date(c.cuando));
    if (dias.at(-1)?.dia === dia) dias.at(-1)!.cosas.push(c);
    else dias.push({ dia, cosas: [c] });
  }
  const error = h.error ?? p.error;
  return (
    <div className="space-y-3">
      {mandos}
      {error && (!h.data || !p.data) ? <Fallo error={error} alProbar={() => { void h.refetch(); void p.refetch(); }} />
        : !h.data || !p.data ? <Cargando que="lo que se ha hecho" />
          : cosas.length === 0 ? (
            <Vacio icono={History} titulo="No se ha anotado nada en esas fechas" testId="nada-hecho">
              <p>Cuando saltes una canción, cambies la programación, subas música o hagas un programa desde la Cabina, aquí queda.</p>
            </Vacio>
          ) : (
            <section className="ps-tarjeta rp-dias" data-testid="lo-hecho">
              {dias.map((d) => (
                <div key={d.dia}>
                  <h3>{diaEnPalabras(d.cosas[0].cuando)}</h3>
                  <ol>
                    {d.cosas.map((c) => {
                      const dentro = (
                        <>
                          <i aria-hidden="true"><c.icono /></i>
                          <span><b>{c.texto}</b><small>{[horaDe(c.cuando), c.quien].filter(Boolean).join(" · ")}</small></span>
                          {c.enlace && <ChevronRight aria-hidden="true" />}
                        </>
                      );
                      return <li key={c.clave}>{c.enlace ? <Link href={c.enlace} onClick={() => window.scrollTo(0, 0)}>{dentro}</Link> : <div>{dentro}</div>}</li>;
                    })}
                  </ol>
                </div>
              ))}
              {cosas.length > cuantas && <button type="button" className="rp-mas" onClick={() => setCuantas((n) => n + DE_A)}>Ver más</button>}
            </section>
          )}
    </div>
  );
}
