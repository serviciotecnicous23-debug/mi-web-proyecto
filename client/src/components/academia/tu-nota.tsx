// La nota de una materia, clara (rediseño del 13-dic-2026): lo que ya se hizo con su nota, lo que falta y cuánto vale
// cada parte. Las cuentas están en shared/academia-notas.ts; la nota final la calcula el servidor.
import { CheckCircle2, CircleDashed, ClipboardCheck, TrendingUp } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { APRUEBA, NOMBRE_COMPONENTE, type MateriaDetalle } from "@shared/academia-base";
import { resumenNota, type ParteNota } from "@shared/academia-notas";

/** Un anillo de 0 a 100 que se llena al aparecer (quieto si el teléfono pide menos movimiento). */
export function Anillo({ valor, tam = 76, grosor = 8, children }: { valor: number; tam?: number; grosor?: number; children?: React.ReactNode }) {
  const quieto = useReducedMotion();
  const r = (tam - grosor) / 2;
  const largo = 2 * Math.PI * r;
  const lleno = Math.max(0, Math.min(100, valor)) / 100;
  return (
    <span className="relative inline-flex items-center justify-center shrink-0" style={{ width: tam, height: tam }}>
      <svg width={tam} height={tam} viewBox={`0 0 ${tam} ${tam}`} className="-rotate-90" aria-hidden>
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="none" strokeWidth={grosor} className="stroke-muted" />
        <motion.circle
          cx={tam / 2}
          cy={tam / 2}
          r={r}
          fill="none"
          strokeWidth={grosor}
          strokeLinecap="round"
          stroke="url(#anillo-fuego)"
          strokeDasharray={largo}
          initial={quieto ? false : { strokeDashoffset: largo }}
          animate={{ strokeDashoffset: largo * (1 - lleno) }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="anillo-fuego" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff7a1a" />
            <stop offset="100%" stopColor="#ffb347" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">{children}</span>
    </span>
  );
}

function ValorParte({ p }: { p: ParteNota }) {
  if (p.nota == null) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
        <CircleDashed className="w-3.5 h-3.5" aria-hidden /> Falta
      </span>
    );
  }
  return (
    <span className="text-right leading-tight">
      <span className="font-display text-xl font-bold tabular-nums">
        {p.nota}
        {p.ajustada ? "*" : ""}
      </span>
      {p.enAvance && (
        <span className="flex items-center justify-end gap-0.5 text-[11px] text-emerald-700 dark:text-emerald-300">
          <TrendingUp className="w-3 h-3" aria-hidden /> puede subir
        </span>
      )}
    </span>
  );
}

/** Cómo se calcula la nota de la materia, en una línea. */
function explicacionNota(d: Pick<MateriaDetalle, "pesos">): string {
  return [
    `Se aprueba con ${APRUEBA} de nota y el examen final aprobado.`,
    d.pesos.repasos ? "Repasos: 60 por hacerlos todos y hasta 40 más por los aciertos a la primera." : "",
    d.pesos.mini ? "Mini pruebas: el promedio de la mejor nota de cada una (la que no se da cuenta 0)." : "",
    d.pesos.escritos ? "Escrito breve: la mejor de sus entregas." : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Cómo se evalúa la materia, antes de inscribirse: cada parte con lo que vale. */
export function ComoSeEvalua({ d }: { d: MateriaDetalle }) {
  const partes = (Object.keys(d.pesos) as (keyof MateriaDetalle["pesos"])[]).filter((k) => d.pesos[k] > 0);
  return (
    <div className="glass-card p-5" data-testid="como-se-evalua">
      <h3 className="font-semibold flex items-center gap-2 mb-2">
        <ClipboardCheck className="w-4 h-4 text-orange-500" /> Cómo sale tu nota
      </h3>
      <ul className="divide-y divide-border/60">
        {partes.map((k) => (
          <li key={k} className="py-2 flex items-center justify-between gap-3 text-sm">
            <span>{NOMBRE_COMPONENTE[k]}</span>
            <span className="font-semibold tabular-nums">{d.pesos[k]} %</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground mt-3">{explicacionNota(d)}</p>
    </div>
  );
}

/** «Tu nota» en la página de la materia: arriba, para saber siempre cómo vas y qué te falta (y, aprobada, cómo salió). */
export function TuNota({ d, className = "" }: { d: MateriaDetalle; className?: string }) {
  const r = resumenNota(d);
  const aprobada = r.final != null;
  const explicacion = explicacionNota(d);
  return (
    <section className={`glass-card p-4 md:p-5 ${className}`} data-testid="tu-nota" aria-labelledby="tu-nota-titulo">
      <div className="flex items-center gap-4">
        {aprobada ? (
          // (la nota final con su medalla ya está arriba, en la cabecera de la materia)
          <div className="min-w-0">
            <h2 id="tu-nota-titulo" className="font-display text-lg font-bold leading-tight">
              Cómo salió tu nota
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">{`Aprobaste con ${r.final}.`}</p>
            {!r.explicada && (
              <p className="text-sm text-muted-foreground mt-1" data-testid="tu-nota-otra-via">
                {d.via === "suficiencia"
                  ? "La aprobaste por el examen de suficiencia: tu nota es la de ese examen."
                  : d.via === "convalidada"
                    ? "La Administración de la academia la convalidó con esa nota."
                    : "Tu nota la registró la Administración de la academia; queda en tu historial."}
              </p>
            )}
          </div>
        ) : (
          <>
            <Anillo valor={r.puntos}>
              <span className="font-display text-2xl font-bold tabular-nums" data-testid="tu-nota-puntos">
                {r.puntos}
              </span>
              <span className="text-[10px] text-muted-foreground mt-0.5">de 100</span>
            </Anillo>
            <div className="min-w-0">
              <h2 id="tu-nota-titulo" className="font-display text-lg font-bold leading-tight">
                Tu nota hasta ahora
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {r.falta.length === 0
                  ? `Llevas ${r.puntos} de 100 puntos.`
                  : r.falta.length === 1
                    ? `Llevas ${r.puntos} de 100 puntos y te falta una parte.`
                    : `Llevas ${r.puntos} de 100 puntos y te faltan ${r.falta.length} partes.`}
              </p>
            </div>
          </>
        )}
      </div>
      {r.explicada && (
        <ul className="mt-4 divide-y divide-border/60">
          {r.partes.map((p) => (
            <li key={p.parte} className="py-2.5 flex items-center gap-3" data-testid={`tu-nota-${p.parte}`}>
              {p.nota == null ? (
                <CircleDashed className="w-5 h-5 text-muted-foreground shrink-0" aria-hidden />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden />
              )}
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-medium leading-snug">{p.nombre}</span>
                <span className="block text-xs text-muted-foreground">Vale {p.peso} % de la nota</span>
              </span>
              <ValorParte p={p} />
            </li>
          ))}
        </ul>
      )}
      {r.explicada && r.partes.some((p) => p.ajustada) && (
        <p className="text-xs text-muted-foreground mt-2" data-testid="nota-ajustes">
          * La Administración de la academia ajustó esa parte de tu nota; el motivo queda en tu historial.
        </p>
      )}
      {d.ajustes
        ?.filter((a) => a.motivo)
        .map((a) => (
          <p key={a.componente} className="text-xs text-orange-700 dark:text-orange-300 mt-1">
            {a.texto}: «{a.motivo}»
          </p>
        ))}
      {r.explicada && <p className="text-xs text-muted-foreground mt-3">{explicacion}</p>}
    </section>
  );
}

/** Las partes de la nota en pequeño, para la tarjeta de la materia en el salón. */
export function PartesNota({ d }: { d: MateriaDetalle }) {
  const r = resumenNota(d);
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Las partes de tu nota" data-testid="partes-nota">
      {r.partes.map((p) => (
        <li
          key={p.parte}
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
            p.nota == null ? "bg-muted text-muted-foreground" : "bg-emerald-500/12 text-emerald-800 dark:text-emerald-200"
          }`}
        >
          {p.nota == null ? <CircleDashed className="w-3 h-3" aria-hidden /> : <CheckCircle2 className="w-3 h-3" aria-hidden />}
          {p.corto}
          {p.nota != null ? <span className="tabular-nums font-bold">{p.nota}</span> : <span className="sr-only">: falta</span>}
        </li>
      ))}
    </ul>
  );
}
