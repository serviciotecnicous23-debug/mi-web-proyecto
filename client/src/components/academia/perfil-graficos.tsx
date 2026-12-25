// Los gráficos del perfil del alumno (components/academia/perfil-alumno.tsx):
// - las barras de cada semana: una sola serie sobre la misma base, puntas redondeadas y la meta como línea punteada;
// - el calendario de estudio de las últimas 12 semanas: un solo tono, de claro a oscuro, con su leyenda;
// - los medidores de acierto.
// Cada gráfico dice su cifra al pasar el puntero o al recorrerlo con el teclado, y tiene su texto para quien no lo ve.
// Los colores siguen la guía del panel (components/academia/seguimiento.tsx): un solo tono para las marcas (--ac-dato, en
// academia.css) y el texto siempre en el color del texto.
import { useState } from "react";
import { BarChart3, CalendarDays, type LucideIcon } from "lucide-react";
import { TituloParte } from "@/components/academia/direccion/graficos-alumno";
import type { DiaEstudio } from "@shared/academia-perfil";

export const fechaCorta = (dia: string) => new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "short", timeZone: "UTC" });

/** Barras de las últimas semanas (la última es la actual, que todavía no termina). */
export function BarrasSemanas<T extends { inicio: string }>({ titulo, icono = BarChart3, semanas, valor, unidad, meta, testId, compacto }: {
  titulo: string;
  icono?: LucideIcon;
  semanas: T[];
  valor: (s: T) => number;
  unidad: (n: number) => string;
  meta?: number;
  testId?: string;
  /** Más bajo (para el inicio del panel en el teléfono). */
  compacto?: boolean;
}) {
  const [activa, setActiva] = useState<number | null>(null);
  const valores = semanas.map(valor);
  const tope = Math.max(1, meta ?? 0, ...valores);
  const total = valores.reduce((a, b) => a + b, 0);
  const texto = (i: number) => `Semana del ${fechaCorta(semanas[i].inicio)}${i === semanas.length - 1 ? " (esta semana)" : ""}: ${unidad(valores[i])}`;
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid={testId}>
      <TituloParte icono={icono}>{titulo}</TituloParte>
      <p className={`-mt-1.5 text-[13px] text-muted-foreground ${meta ? "mb-6" : "mb-3"}`} aria-live="polite">{activa != null ? texto(activa) : `En 12 semanas: ${unidad(total)}`}</p>
      <div className={`relative ${compacto ? "h-20" : "h-28 sm:h-36"}`}>
        {meta ? (
          <div className="absolute inset-x-0 border-t border-dashed border-foreground/40 pointer-events-none z-10" style={{ bottom: `${(100 * meta) / tope}%` }} aria-hidden="true">
            <span className="absolute right-0 -top-[18px] rounded bg-background/80 px-1 text-[11px] text-muted-foreground">Meta: {unidad(meta)}</span>
          </div>
        ) : null}
        <ul className="absolute inset-0 flex items-end gap-[2px] border-b border-border" aria-label={titulo}>
          {semanas.map((s, i) => (
            <li key={s.inicio} className="flex-1 h-full">
              <button
                type="button"
                className="w-full h-full flex items-end rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ac-foco"
                onMouseEnter={() => setActiva(i)}
                onMouseLeave={() => setActiva(null)}
                onFocus={() => setActiva(i)}
                onBlur={() => setActiva(null)}
                aria-label={texto(i)}
                title={texto(i)}
              >
                <span
                  className={`block w-full rounded-t-[4px] bg-ac-dato transition-opacity ${activa != null && activa !== i ? "opacity-50" : ""}`}
                  style={{ height: valores[i] > 0 ? `${Math.max(3, (100 * valores[i]) / tope)}%` : "0" }}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex justify-between text-[11px] text-muted-foreground mt-1.5" aria-hidden="true">
        <span>{fechaCorta(semanas[0].inicio)}</span>
        <span>Esta semana</span>
      </div>
    </section>
  );
}

/** Las mismas 12 semanas en una tarjeta pequeña, para verlas de dos en dos en el teléfono: el total y, debajo, las barras. */
export function SemanasEnChico<T extends { inicio: string }>({ titulo, semanas, valor, unidad }: { titulo: string; semanas: T[]; valor: (s: T) => number; unidad: (n: number) => string }) {
  const [activa, setActiva] = useState<number | null>(null);
  const valores = semanas.map(valor);
  const tope = Math.max(1, ...valores);
  const ultima = semanas.length - 1;
  const texto = (i: number) => `${i === ultima ? "Esta semana" : `Semana del ${fechaCorta(semanas[i].inicio)}`}: ${unidad(valores[i])}`;
  return (
    <section className="pa-semana">
      <h3>{titulo}</h3>
      <p data-una={activa != null ? "" : undefined} aria-live="polite">{activa != null ? texto(activa).replace("Semana del ", "") : unidad(valores.reduce((a, b) => a + b, 0))}</p>
      <ul className="mt-2 flex h-14 items-end gap-[2px]" aria-label={`${titulo}, semana por semana`}>
        {semanas.map((s, i) => (
          <li key={s.inicio} className="h-full flex-1">
            <button
              type="button"
              className="flex h-full w-full items-end rounded-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ac-foco"
              onMouseEnter={() => setActiva(i)}
              onMouseLeave={() => setActiva(null)}
              onFocus={() => setActiva(i)}
              onBlur={() => setActiva(null)}
              aria-label={texto(i)}
              title={texto(i)}
            >
              <span className={`block w-full rounded-t-[3px] ${valores[i] > 0 ? "bg-ac-dato" : "bg-ac-borde-f"} ${activa != null ? (activa === i ? "" : "opacity-45") : i === ultima ? "" : "opacity-60"}`} style={{ height: valores[i] > 0 ? `${Math.max(6, (100 * valores[i]) / tope)}%` : "2px" }} />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-1 flex justify-between text-[10.5px] leading-3 text-muted-foreground" aria-hidden="true"><span>{fechaCorta(semanas[0].inicio)}</span><span>Esta semana</span></div>
    </section>
  );
}

/** Los tonos del calendario: sin estudio, menos de 15, de 15 a 29, de 30 a 44 y 45 minutos o más. */
// (18-dic) un solo tono, el violeta de la academia, de claro a fuerte (en oscuro, de apagado a brillante)
const TONOS = ["bg-muted", "bg-[#e9defa] dark:bg-[#3a2a5c]", "bg-[#c7aef0] dark:bg-[#5b3f93]", "bg-[#9161da] dark:bg-[#8f6ad6]", "bg-[#5a2fa3] dark:bg-[#c7a5ff]"];
const TRAMOS = ["Sin estudio", "Menos de 15 min", "15 a 29 min", "30 a 44 min", "45 min o más"];
const tramo = (m: number) => (m <= 0 ? 0 : m < 15 ? 1 : m < 30 ? 2 : m < 45 ? 3 : 4);
const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

/** El calendario de los últimos días: una columna por semana (de lunes a domingo) y un cuadro por día. */
export function CalendarioEstudio({ dias }: { dias: DiaEstudio[] }) {
  const [activo, setActivo] = useState<DiaEstudio | null>(null);
  if (!dias.length) return null;
  // el día de la semana del primero (0 = lunes) para empezar la primera columna en lunes
  const dow = (dia: string) => (new Date(`${dia}T12:00:00Z`).getUTCDay() + 6) % 7;
  const celdas: (DiaEstudio | null)[] = [...Array(dow(dias[0].dia)).fill(null), ...dias];
  while (celdas.length % 7) celdas.push(null);
  const semanas = Array.from({ length: celdas.length / 7 }, (_, i) => celdas.slice(i * 7, i * 7 + 7));
  const conEstudio = dias.filter((d) => d.minutos > 0).length;
  const texto = (d: DiaEstudio) => `${new Date(`${d.dia}T12:00:00Z`).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}: ${d.minutos ? `${d.minutos} minutos` : "sin estudio"}`;
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="perfil-calendario">
      <TituloParte icono={CalendarDays}>Días de estudio</TituloParte>
      <p className="-mt-1.5 mb-3 text-[13px] text-muted-foreground" aria-live="polite">{activo ? texto(activo) : `${conEstudio} de los últimos ${dias.length} días con estudio`}</p>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <div className="grid grid-rows-7 gap-[3px] text-[10px] text-muted-foreground pr-1" aria-hidden="true">
          {DIAS_SEMANA.map((d, i) => <span key={d} className="h-[14px] leading-[14px]">{i % 2 === 0 ? d : ""}</span>)}
        </div>
        <div className="flex gap-[3px]" role="grid" aria-label={`Días de estudio de las últimas ${semanas.length} semanas`}>
          {semanas.map((sem, i) => (
            <div key={i} className="grid grid-rows-7 gap-[3px]" role="row">
              {sem.map((d, j) =>
                d ? (
                  <button
                    key={d.dia}
                    type="button"
                    role="gridcell"
                    className={`h-[14px] w-[14px] rounded-[3px] ${TONOS[tramo(d.minutos)]} focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ac-foco`}
                    onMouseEnter={() => setActivo(d)}
                    onMouseLeave={() => setActivo(null)}
                    onFocus={() => setActivo(d)}
                    onBlur={() => setActivo(null)}
                    aria-label={texto(d)}
                    title={texto(d)}
                  />
                ) : (
                  <span key={`v${j}`} className="h-[14px] w-[14px]" aria-hidden="true" />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 text-[11px] text-muted-foreground">
        {TONOS.map((t, i) => (
          <span key={t} className="inline-flex items-center gap-1.5"><span className={`inline-block h-3 w-3 rounded-[3px] ${t}`} aria-hidden="true" />{TRAMOS[i]}</span>
        ))}
      </div>
    </section>
  );
}

/** Un medidor de acierto con su porcentaje y de cuántas respuestas sale. */
export function MedidorAcierto({ nombre, detalle, pct, bien, total }: { nombre: string; detalle?: string; pct: number; bien: number; total: number }) {
  return (
    <li className="pa-acierto" title={`${nombre}: ${bien} de ${total} bien (${pct} %)`}>
      <span className="min-w-0">{nombre}{detalle && <small>{detalle}</small>}</span>
      <em className="not-italic">{pct} %<small>{bien} de {total}</small></em>
      <span className="pa-barra" role="img" aria-label={`${pct} % bien, de ${total} respuestas`}>{pct > 0 && <span style={{ width: `${pct}%` }} />}</span>
    </li>
  );
}
