// «Cómo va el ministerio»: las medidas del periodo elegido, cada una con su cambio frente al periodo de antes, y el gráfico
// de la que se toque. Una sola serie por gráfico (las barras), con una marca fina donde iba en el periodo de antes; al
// pasar el dedo, el puntero o las flechas del teclado, arriba dice el tramo y su cifra. Los números, en una tabla.
import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Award, BookOpenCheck, Equal, Eye, GraduationCap, HandHeart, MessageSquare, Sparkles, UserPlus, Users, type LucideIcon } from "lucide-react";
import { MEDIDAS, PERIODOS, cambioDe, datosDelPeriodo, type Cambio, type MedidaId, type Periodo, type ResumenGeneral, type SerieMedida, type Tramo } from "@shared/admin-resumen";
import { numero } from "@/components/academia/seguimiento";
import { GraficoTramos } from "./grafico-tramos";

const ICONO: Record<MedidaId, LucideIcon> = {
  cuentas: UserPlus, participaron: Users, visitas: Eye, inscritos: GraduationCap, lecciones: BookOpenCheck, aprobadas: Award, comunidad: MessageSquare, oracion: HandHeart,
};
const CAMBIO: Record<Cambio["tono"], { icono: LucideIcon; tono: string }> = {
  sube: { icono: ArrowUpRight, tono: "bien" }, nuevo: { icono: Sparkles, tono: "bien" }, baja: { icono: ArrowDownRight, tono: "mirar" }, igual: { icono: Equal, tono: "nada" },
};

export function ChipCambio({ c, neutro }: { c: Cambio | null; /** Subir no es bueno ni malo (los gastos): sin color. */ neutro?: boolean }) {
  if (!c) return null;
  const { icono: Icono, tono } = CAMBIO[c.tono];
  return <span className="ig-cambio" data-tono={neutro ? undefined : tono} title={c.largo}><Icono aria-hidden="true" /><span aria-hidden="true">{c.texto}</span><span className="sr-only">{c.largo}</span></span>;
}

const f = (dia: string, o: Intl.DateTimeFormatOptions) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { ...o, timeZone: "UTC" });
/** El tramo en palabras: «jueves 18 de diciembre», «del 18 al 24 de dic», «diciembre de 2026». */
export function nombreDelTramo(t: Tramo, periodo: Periodo, hoy: string): string {
  if (periodo === 365) return `${f(t.inicio, { month: "long", year: "numeric" })}${t.fin === hoy && t.inicio.slice(0, 7) === hoy.slice(0, 7) ? " (hasta hoy)" : ""}`;
  if (periodo === 90) return `del ${f(t.inicio, { day: "numeric", month: "short" })} al ${f(t.fin, { day: "numeric", month: "short" })}`;
  return t.inicio === hoy ? "hoy" : f(t.inicio, { weekday: "long", day: "numeric", month: "long" });
}
const enElEje = (t: Tramo, periodo: Periodo, hoy: string) => (periodo === 365 ? f(t.inicio, { month: "short" }) : t.fin === hoy ? (periodo === 90 ? "esta semana" : "hoy") : f(t.inicio, { day: "numeric", month: "short" }));

const conMayuscula = (x: string) => x.replace(/^los /, "").replace(/^./, (y) => y.toUpperCase());
function Grafico({ r, m }: { r: ResumenGeneral; m: SerieMedida }) {
  const def = MEDIDAS.find((x) => x.id === m.id)!;
  const p = datosDelPeriodo(r.periodo);
  const c = cambioDe(m.total, m.antes, p.antes);
  return (
    <GraficoTramos
      id={m.id} def={def} serie={m} porCada={p.tramo} ahora={conMayuscula(p.frase)} antes={conMayuscula(p.antes)}
      nombres={r.tramos.map((t) => nombreDelTramo(t, r.periodo, r.hoy))}
      ejes={r.tramos.map((t) => enElEje(t, r.periodo, r.hoy))}
      detalle={c ? c.largo : m.id === "visitas" && r.visitasDesde ? `Se cuentan desde el ${f(r.visitasDesde, { day: "numeric", month: "long" })}.` : def.que}
    />
  );
}

export function ComoVa({ r, periodo, alCambiar, actualizando }: { r: ResumenGeneral; periodo: Periodo; alCambiar: (p: Periodo) => void; actualizando: boolean }) {
  const [cual, setCual] = useState<MedidaId>("participaron");
  const m = useMemo(() => r.medidas.find((x) => x.id === cual) ?? r.medidas[0], [r, cual]);
  return (
    <section className="space-y-3" aria-label="Cómo va el ministerio" aria-busy={actualizando} data-testid="como-va">
      <div className="ig-cabeza">
        <h2>Cómo va el ministerio</h2>
        <div className="ig-periodo" role="group" aria-label="El periodo">
          {PERIODOS.map((p) => <button key={p.id} type="button" aria-pressed={periodo === p.id} onClick={() => alCambiar(p.id)} data-testid={`periodo-${p.id}`}>{p.corto}</button>)}
        </div>
      </div>
      <div className="ig-tejas" role="group" aria-label="Qué ver en el gráfico">
        {MEDIDAS.map((d) => {
          const x = r.medidas.find((y) => y.id === d.id)!;
          const Icono = ICONO[d.id];
          return (
            <button key={d.id} type="button" className="ig-teja" aria-pressed={cual === d.id} onClick={() => setCual(d.id)} title={d.que} data-testid={`medida-${d.id}`}>
              <span><Icono aria-hidden="true" />{d.texto}</span>
              <b>{numero(x.total)}</b>
              <ChipCambio c={cambioDe(x.total, x.antes, datosDelPeriodo(r.periodo).antes)} />
            </button>
          );
        })}
      </div>
      <Grafico key={`${m.id}-${r.periodo}`} r={r} m={m} />
    </section>
  );
}
