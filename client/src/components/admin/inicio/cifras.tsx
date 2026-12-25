// «Cómo va el ministerio»: las medidas del periodo elegido, cada una con su cambio frente al periodo de antes, y el gráfico
// de la que se toque. Una sola serie por gráfico (las barras), con una marca fina donde iba en el periodo de antes; al
// pasar el dedo, el puntero o las flechas del teclado, arriba dice el tramo y su cifra. Los números, en una tabla.
import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowDownRight, ArrowUpRight, Award, BookOpenCheck, ChevronDown, Equal, Eye, GraduationCap, HandHeart, MessageSquare, Sparkles, UserPlus, Users, type LucideIcon } from "lucide-react";
import { MEDIDAS, PERIODOS, cambioDe, datosDelPeriodo, type Cambio, type MedidaId, type Periodo, type ResumenGeneral, type SerieMedida, type Tramo } from "@shared/admin-resumen";
import { numero } from "@/components/academia/seguimiento";

const ICONO: Record<MedidaId, LucideIcon> = {
  cuentas: UserPlus, participaron: Users, visitas: Eye, inscritos: GraduationCap, lecciones: BookOpenCheck, aprobadas: Award, comunidad: MessageSquare, oracion: HandHeart,
};
const CAMBIO: Record<Cambio["tono"], { icono: LucideIcon; tono: string }> = {
  sube: { icono: ArrowUpRight, tono: "bien" }, nuevo: { icono: Sparkles, tono: "bien" }, baja: { icono: ArrowDownRight, tono: "mirar" }, igual: { icono: Equal, tono: "nada" },
};

export function ChipCambio({ c }: { c: Cambio | null }) {
  if (!c) return null;
  const { icono: Icono, tono } = CAMBIO[c.tono];
  return <span className="ig-cambio" data-tono={tono} title={c.largo}><Icono aria-hidden="true" /><span aria-hidden="true">{c.texto}</span><span className="sr-only">{c.largo}</span></span>;
}

const f = (dia: string, o: Intl.DateTimeFormatOptions) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { ...o, timeZone: "UTC" });
/** El tramo en palabras: «jueves 18 de diciembre», «del 18 al 24 de dic», «diciembre de 2026». */
export function nombreDelTramo(t: Tramo, periodo: Periodo, hoy: string): string {
  if (periodo === 365) return `${f(t.inicio, { month: "long", year: "numeric" })}${t.fin === hoy && t.inicio.slice(0, 7) === hoy.slice(0, 7) ? " (hasta hoy)" : ""}`;
  if (periodo === 90) return `del ${f(t.inicio, { day: "numeric", month: "short" })} al ${f(t.fin, { day: "numeric", month: "short" })}`;
  return t.inicio === hoy ? "hoy" : f(t.inicio, { weekday: "long", day: "numeric", month: "long" });
}
const enElEje = (t: Tramo, periodo: Periodo, hoy: string) => (periodo === 365 ? f(t.inicio, { month: "short" }) : t.fin === hoy ? (periodo === 90 ? "esta semana" : "hoy") : f(t.inicio, { day: "numeric", month: "short" }));

function Grafico({ r, m }: { r: ResumenGeneral; m: SerieMedida }) {
  const [i, setI] = useState<number | null>(null);
  const def = MEDIDAS.find((x) => x.id === m.id)!;
  const p = datosDelPeriodo(r.periodo);
  const compara = m.antes != null && m.valoresAntes.some((v) => v > 0);
  const n = m.valores.length;
  const tope = Math.max(1, ...m.valores, ...(compara ? m.valoresAntes : []));
  const alto = (v: number) => `${(100 * v) / tope}%`;
  const cuantos = (v: number) => `${numero(v)} ${v === 1 ? def.uno : def.varios}`;
  const activo = i != null && i < n ? i : null;
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const c = e.currentTarget.getBoundingClientRect();
    setI(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - c.left) / c.width) * n))));
  };
  const tecla = (e: KeyboardEvent) => {
    const paso = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (paso) {
      e.preventDefault();
      setI((x) => Math.max(0, Math.min(n - 1, (x ?? (paso > 0 ? -1 : n)) + paso)));
    } else if (e.key === "Escape") setI(null);
  };
  const c = cambioDe(m.total, m.antes, p.antes);
  const enEje = [0, Math.floor((n - 1) / 2), n - 1];
  return (
    <section className="ps-tarjeta" data-testid="grafico-medida" data-medida={m.id}>
      <div className="ig-lectura">
        {activo == null ? (
          <>
            <b>{cuantos(m.total)}</b>
            <span>{c ? c.largo : m.id === "visitas" && r.visitasDesde ? `Se cuentan desde el ${f(r.visitasDesde, { day: "numeric", month: "long" })}.` : def.que}</span>
          </>
        ) : (
          <>
            <b>{cuantos(m.valores[activo])}</b>
            <span>{nombreDelTramo(r.tramos[activo], r.periodo, r.hoy)}{compara ? ` · antes, ${numero(m.valoresAntes[activo])}` : ""}</span>
          </>
        )}
      </div>
      <div
        className="ig-grafico"
        role="slider"
        tabIndex={0}
        aria-label={`${def.texto}, por ${p.tramo}. Con las flechas se recorre.`}
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={(activo ?? n - 1) + 1}
        aria-valuetext={`${nombreDelTramo(r.tramos[activo ?? n - 1], r.periodo, r.hoy)}: ${cuantos(m.valores[activo ?? n - 1])}`}
        onPointerDown={mover}
        onPointerMove={mover}
        onPointerLeave={(e) => e.pointerType === "mouse" && setI(null)}
        onKeyDown={tecla}
        onBlur={() => setI(null)}
      >
        <span className="ig-tope" aria-hidden="true">{numero(tope)}</span>
        {m.valores.map((v, k) => (
          <span key={r.tramos[k].inicio} className="ig-barra" data-activa={activo === k || undefined} data-apagada={(activo != null && activo !== k) || undefined}>
            {v > 0 && <i style={{ height: alto(v) }} />}
            {compara && <em style={{ bottom: alto(m.valoresAntes[k]) }} />}
          </span>
        ))}
      </div>
      <div className="ig-eje" aria-hidden="true">{enEje.map((k) => <span key={k}>{enElEje(r.tramos[k], r.periodo, r.hoy)}</span>)}</div>
      {compara && (
        <p className="ig-leyenda">
          <span><i data-que="ahora" aria-hidden="true" />{p.frase.replace(/^los /, "").replace(/^./, (x) => x.toUpperCase())}</span>
          <span><i data-que="antes" aria-hidden="true" />{p.antes.replace(/^los /, "").replace(/^./, (x) => x.toUpperCase())}</span>
        </p>
      )}
      <details className="ig-tabla">
        <summary>Ver los números <ChevronDown aria-hidden="true" /></summary>
        <div>
          <table>
            <thead><tr><th scope="col">Cuándo</th><th scope="col">{def.texto}</th>{compara && <th scope="col">Antes</th>}</tr></thead>
            <tbody>
              {m.valores.map((v, k) => ({ v, k })).reverse().map(({ v, k }) => (
                <tr key={k}><th scope="row">{nombreDelTramo(r.tramos[k], r.periodo, r.hoy)}</th><td>{numero(v)}</td>{compara && <td>{numero(m.valoresAntes[k])}</td>}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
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
