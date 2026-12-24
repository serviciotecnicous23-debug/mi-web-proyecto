// Los gráficos del seguimiento de cada alumno en el panel de la academia (24-dic-2026): los usan la tabla de alumnos, el
// vistazo del «ojito» y el resumen de su perfil. Siguen la guía del panel: un solo tono para los datos (--ac-dato, con
// contraste de sobra en claro y en oscuro), los números en el color del texto, y cada marca con su cifra escrita al lado,
// así se leen sin pasar el puntero.
import { useState } from "react";
import { Award, BookCheck, BookOpen, CheckCircle2, CircleAlert, ClipboardCheck, Flame, Hourglass, Info, PauseCircle, ScrollText, TriangleAlert, UserPlus, Zap } from "lucide-react";
import { duracion } from "@shared/academia-perfil";
import { NOMBRE_SITUACION, enHoras, situacionDe, type AlumnoTabla, type ClaveSituacion } from "@shared/academia-tabla";
import { muyRapida, tardoMucho, type Dificultad, type FraseVista, type HechoVista, type LeccionVista, type MateriaVista, type NivelVista, type TipoHecho, type TonoFrase } from "@shared/academia-vistazo";
import { fecha, hace } from "@/components/academia/seguimiento";

const SELECT = "h-11 w-full rounded-md border border-input bg-background px-3 text-[16px] sm:text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ac-foco";

// ---------------------------------------------------------------- la foto y cómo va

/** Las dos letras de su nombre: la del primer nombre y la del primer apellido. */
function iniciales(nombre: string): string {
  const p = nombre.trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] ?? "") + (p.length > 2 ? p[p.length - 2][0] : p[1]?.[0] ?? "")).toLocaleUpperCase("es") || "·";
}

export function FotoAlumno({ nombre, foto, className = "h-10 w-10 text-sm" }: { nombre: string; foto: string | null; className?: string }) {
  const [rota, setRota] = useState(false);
  return foto && !rota ? (
    <img src={foto} alt="" loading="lazy" onError={() => setRota(true)} className={`${className} shrink-0 rounded-full object-cover border border-ac-borde`} />
  ) : (
    <span className={`${className} shrink-0 rounded-full bg-ac-pri-suave text-ac-pri-texto font-semibold inline-flex items-center justify-center`} aria-hidden="true">{iniciales(nombre)}</span>
  );
}

const SITUACION: Record<ClaveSituacion, { icono: typeof Info; clase: string }> = {
  atender: { icono: TriangleAlert, clase: "bg-ac-mal-f text-ac-mal-t" },
  mirar: { icono: CircleAlert, clase: "bg-ac-casi-f text-ac-casi-t" },
  "sin-empezar": { icono: BookOpen, clase: "bg-ac-sup-2 text-ac-texto-2" },
  pausa: { icono: PauseCircle, clase: "bg-ac-sup-2 text-ac-texto-2" },
  "al-dia": { icono: CheckCircle2, clase: "bg-ac-bien-f text-ac-bien-t" },
  graduado: { icono: Award, clase: "bg-ac-pri-suave text-ac-pri-texto" },
  retirado: { icono: Info, clase: "bg-ac-sup-2 text-ac-tenue" },
};

/** Cómo va, en una palabra y con su icono (nunca solo el color). */
export function ChipSituacion({ a }: { a: AlumnoTabla }) {
  const clave = situacionDe(a);
  const x = SITUACION[clave];
  const Icono = x.icono;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${x.clase}`} title={a.alertas?.titulos.join(" · ")} data-situacion={clave}>
      <Icono className="w-3.5 h-3.5" aria-hidden="true" />{NOMBRE_SITUACION[clave]}
    </span>
  );
}

// ---------------------------------------------------------------- lo pequeño de cada fila

/** Los minutos de las últimas semanas, en barras pequeñas: la última es esta. */
export function MiniSemanas({ semanas, meta }: { semanas: number[]; meta: number }) {
  const tope = Math.max(1, meta, ...semanas);
  const texto = `Estudio por semana, de la más antigua a esta: ${semanas.map((m) => enHoras(m)).join(", ")}`;
  return (
    <span className="inline-flex h-6 items-end gap-[2px]" role="img" aria-label={texto} title={texto}>
      {semanas.map((m, i) => (
        <span
          key={i}
          className={`w-[5px] ${m > 0 ? "rounded-t-[2px] bg-ac-dato" : "bg-ac-borde-f"} ${i === semanas.length - 1 || m <= 0 ? "" : "opacity-55"}`}
          style={{ height: m > 0 ? `${Math.max(14, (100 * m) / tope)}%` : "2px" }}
        />
      ))}
    </span>
  );
}

/** El avance de su nivel: el nivel, el porcentaje y la barra. */
export function AvanceNivel({ nivel, nombre, pct }: { nivel: number; nombre?: string; pct: number }) {
  return (
    <span className="block" title={`Nivel ${nivel}${nombre ? ` · ${nombre}` : ""}: ${pct} %`}>
      <span className="flex items-baseline justify-between gap-2 text-xs">
        <span className="min-w-0 truncate"><span className="font-semibold">Nivel {nivel}</span>{nombre && <span className="text-muted-foreground"> · {nombre}</span>}</span>
        <span className="shrink-0 whitespace-nowrap tabular-nums font-semibold">{pct} %</span>
      </span>
      <span className="mt-1 block h-2 w-full rounded-full bg-ac-pri-suave" role="img" aria-label={`Lleva el ${pct} % del Nivel ${nivel}`}>
        {pct > 0 && <span className="block h-2 rounded-full bg-ac-dato" style={{ width: `${pct}%` }} />}
      </span>
    </span>
  );
}

// ---------------------------------------------------------------- en pocas palabras

const TONO: Record<TonoFrase, { icono: typeof Info; color: string; dice: string }> = {
  bien: { icono: CheckCircle2, color: "text-ac-bien-b", dice: "Va bien: " },
  mirar: { icono: CircleAlert, color: "text-ac-casi-b", dice: "Para mirar: " },
  atender: { icono: TriangleAlert, color: "text-ac-mal-b", dice: "Atender pronto: " },
  dato: { icono: Info, color: "text-ac-info-b", dice: "" },
};

/** Lo más importante del alumno y lo que le toca, para saberlo de un vistazo. */
export function EnPocasPalabras({ frases, proximo }: { frases: FraseVista[]; proximo: string | null }) {
  return (
    <section className="glass-card p-4 sm:p-5" data-testid="vistazo-frases">
      <h3 className="font-semibold">En pocas palabras</h3>
      <ul className="mt-2.5 space-y-2 text-[15px]">
        {frases.map((f) => {
          const t = TONO[f.tono];
          return (
            <li key={f.texto} className="flex items-start gap-2.5" data-tono={f.tono}>
              <t.icono className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${t.color}`} aria-hidden="true" />
              <span>{t.dice && <span className="sr-only">{t.dice}</span>}{f.texto}</span>
            </li>
          );
        })}
      </ul>
      {proximo && (
        <p className="mt-3.5 rounded-xl bg-ac-pri-suave px-3.5 py-2.5 text-[15px]" data-testid="vistazo-proximo">
          <span className="block text-xs font-semibold text-ac-pri-texto">Lo que le toca</span>
          {proximo}
        </p>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- lección por lección

/** La barra de lo que tardó, con la marca de lo que se espera. `tope`: los segundos que llenan el ancho. */
function BarraTiempo({ l, tope }: { l: LeccionVista; tope: number }) {
  const pct = (s: number) => `${Math.min(100, (100 * s) / tope)}%`;
  return (
    <span className="relative block h-3 w-full" aria-hidden="true">
      <span className="absolute inset-x-0 top-1/2 h-px bg-ac-borde" />
      {l.segundos != null && <span className="absolute left-0 top-0 h-3 rounded-r-[4px] bg-ac-dato" style={{ width: pct(Math.max(l.segundos, tope * 0.01)) }} />}
      <span className="absolute -top-[3px] h-[18px] w-[3px] -translate-x-1/2 rounded-full bg-ac-texto ring-2 ring-ac-sup" style={{ left: pct(l.esperado) }} />
    </span>
  );
}

/** De la primera nota de la práctica a la mejor, sobre una regla de 0 a 100 con la marca de aprobar (70). */
function DePrimeraAMejor({ primera, mejor }: { primera: number; mejor: number }) {
  return (
    <span className="relative block h-3 w-full" aria-hidden="true">
      <span className="absolute inset-x-0 top-1/2 h-px bg-ac-borde" />
      <span className="absolute top-0 h-3 w-px bg-ac-borde-f" style={{ left: "70%" }} />
      <span className="absolute top-1/2 h-[2px] -translate-y-1/2 bg-ac-dato" style={{ left: `${primera}%`, width: `${Math.max(0, mejor - primera)}%` }} />
      {primera !== mejor && <span className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ac-dato bg-ac-sup" style={{ left: `${primera}%` }} />}
      <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ac-dato ring-2 ring-ac-sup" style={{ left: `${mejor}%` }} />
    </span>
  );
}

/** Las dos gráficas de cada lección, una al lado de la otra (en el teléfono, una debajo de la otra). */
const COLUMNAS = "sm:grid sm:grid-cols-2 sm:gap-x-8";
/** Una gráfica: su nombre (en el teléfono), la barra y su cifra; las barras de todas las lecciones miden lo mismo. */
const GRAFICA = "grid grid-cols-[3.75rem_minmax(0,1fr)_4.75rem] items-center gap-2.5 sm:grid-cols-[minmax(0,1fr)_4.75rem]";
const ETIQUETA = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap";

function FilaLeccion({ l, tope, conPracticas }: { l: LeccionVista; tope: number; conPracticas: boolean }) {
  const lenta = tardoMucho(l);
  const rapida = muyRapida(l);
  const dice = [
    `Lección ${l.n}: ${l.titulo}`,
    l.segundos != null ? `tardó ${duracion(l.segundos)} y se esperan ${duracion(l.esperado)}` : "sin tiempo medido",
    l.practica ? `práctica: primera vez ${l.practica.primera}, mejor ${l.practica.mejor}, ${l.practica.intentos} ${l.practica.intentos === 1 ? "intento" : "intentos"}` : "sin práctica",
    l.repaso ? `repaso: ${l.repaso.bien} de ${l.repaso.total}` : "",
  ].filter(Boolean).join("; ");
  return (
    <li className="border-b border-border/60 py-3.5 last:border-0" data-testid="fila-leccion" title={dice}>
      <span className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
        <span className="min-w-0">
          <span className="block text-sm font-medium leading-snug">{l.n}. {l.titulo}</span>
          <span className="block text-xs text-muted-foreground">{l.completada ? `Terminada el ${fecha(l.completada)}` : `La abrió ${hace(l.abierta!)} y no la terminó`}</span>
        </span>
        <span className="flex flex-wrap gap-1.5">
          {lenta && <span className={`${ETIQUETA} bg-ac-casi-f text-ac-casi-t`}><Hourglass className="h-3 w-3" aria-hidden="true" />Tardó mucho</span>}
          {rapida && <span className={`${ETIQUETA} bg-ac-casi-f text-ac-casi-t`}><Zap className="h-3 w-3" aria-hidden="true" />Muy rápido</span>}
          {l.errores > 0 && <span className={`${ETIQUETA} bg-ac-mal-f text-ac-mal-t`}>{l.errores} {l.errores === 1 ? "error sin reparar" : "errores sin reparar"}</span>}
        </span>
      </span>
      <span className={`mt-2.5 block space-y-2 sm:space-y-0 ${COLUMNAS}`}>
        <span className={GRAFICA}>
          <span className="text-xs text-muted-foreground sm:hidden">Tiempo</span>
          <BarraTiempo l={l} tope={tope} />
          <span className="text-right text-xs leading-tight tabular-nums">
            <span className="block font-semibold">{l.segundos != null ? duracion(l.segundos) : "Sin medir"}</span>
            <span className="block text-muted-foreground">de {duracion(l.esperado)}</span>
          </span>
        </span>
        {l.practica ? (
          <span className={GRAFICA}>
            <span className="text-xs text-muted-foreground sm:hidden">Práctica</span>
            <DePrimeraAMejor primera={l.practica.primera} mejor={l.practica.mejor} />
            <span className="text-right text-xs leading-tight tabular-nums">
              <span className="block font-semibold">{l.practica.primera === l.practica.mejor ? l.practica.mejor : `${l.practica.primera} → ${l.practica.mejor}`}</span>
              <span className="block text-muted-foreground">{l.practica.intentos} {l.practica.intentos === 1 ? "intento" : "intentos"}</span>
            </span>
          </span>
        ) : (
          <span className="flex items-center gap-2.5 text-xs text-muted-foreground">
            <span className="w-[3.75rem] sm:hidden">Práctica</span>{conPracticas ? "Todavía no la hizo" : "Esta materia no tiene"}
          </span>
        )}
      </span>
      <span className="sr-only">{dice}</span>
    </li>
  );
}

/**
 * Cuánto tarda en cada lección y cómo le va en su práctica, materia por materia. El ancho es el mismo para todas las
 * lecciones de la materia (la más larga lo llena), así se comparan entre sí.
 */
export function LeccionPorLeccion({ materias, inicial }: { materias: MateriaVista[]; inicial?: string }) {
  const conAlgo = materias.filter((m) => m.lecciones.some((l) => l.abierta));
  const [elegida, setElegida] = useState(inicial ?? "");
  const m = conAlgo.find((x) => x.id === elegida) ?? conAlgo[0];
  if (!m) return null;
  const abiertas = m.lecciones.filter((l) => l.abierta);
  const faltan = m.lecciones.length - abiertas.length;
  const tope = Math.max(...abiertas.map((l) => Math.max(l.segundos ?? 0, l.esperado))) * 1.04;
  const medidas = abiertas.filter((l) => l.completada && l.segundos != null);
  const media = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / Math.max(1, xs.length);
  return (
    <section className="glass-card p-4 sm:p-5" data-testid="leccion-por-leccion">
      <h3 className="font-semibold">Cuánto tarda y cómo le va en cada lección</h3>
      {conAlgo.length > 1 ? (
        <select className={`${SELECT} mt-2.5`} value={m.id} onChange={(e) => setElegida(e.target.value)} aria-label="Elegir la materia" data-testid="vistazo-materia">
          {conAlgo.map((x) => <option key={x.id} value={x.id}>{x.titulo} · {x.estado === "aprobada" ? `aprobada${x.nota != null ? ` con ${x.nota}` : ""}` : `${x.hechas} de ${x.de} lecciones`}</option>)}
        </select>
      ) : (
        <p className="mt-0.5 text-sm text-muted-foreground">{m.titulo} · {m.grupo}</p>
      )}
      {medidas.length > 0 && (
        <p className="mt-2.5 text-sm">
          En promedio tarda <strong className="tabular-nums">{duracion(media(medidas.map((l) => l.segundos!)))}</strong> por lección; se esperan <strong className="tabular-nums">{duracion(media(medidas.map((l) => l.esperado)))}</strong>.
        </p>
      )}
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground" aria-hidden="true">
        <li className="inline-flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-r-[4px] bg-ac-dato" />Lo que tardó</li>
        <li className="inline-flex items-center gap-1.5"><span className="h-3.5 w-[3px] rounded-full bg-ac-texto" />Lo que se espera</li>
        {m.conPracticas && (
          <>
            <li className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border-2 border-ac-dato bg-ac-sup" />Primera práctica</li>
            <li className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-ac-dato" />Su mejor nota</li>
          </>
        )}
      </ul>
      <div className={`mt-3 hidden border-b border-border pb-1.5 text-xs text-muted-foreground ${COLUMNAS}`} aria-hidden="true">
        <span>Tiempo</span><span>Práctica, de 0 a 100 (la raya: 70, con lo que se aprueba)</span>
      </div>
      <ul>{abiertas.map((l) => <FilaLeccion key={l.id} l={l} tope={tope} conPracticas={m.conPracticas} />)}</ul>
      {(faltan > 0 || m.practicaFinal) && (
        <p className="mt-2 text-xs text-muted-foreground">
          {[
            faltan > 0 ? `${faltan === 1 ? "Le falta 1 lección" : `Le faltan ${faltan} lecciones`} por abrir` : "",
            m.practicaFinal ? `Práctica final: ${m.practicaFinal.mejor}` : "",
            m.examen.intentos ? `Examen final: ${m.examen.mejor ?? "—"} (${m.examen.intentos} ${m.examen.intentos === 1 ? "intento" : "intentos"})` : "",
          ].filter(Boolean).join(" · ")}
        </p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">El tiempo cuenta solo con la lección a la vista y usándola. Lo que se espera sale de su lectura, sus videos y su repaso.</p>
    </section>
  );
}

// ---------------------------------------------------------------- lo que le cuesta, los niveles y lo último que hizo

export function LoQueLeCuesta({ dificultades }: { dificultades: Dificultad[] }) {
  if (!dificultades.length) return null;
  return (
    <section className="glass-card p-4 sm:p-5" data-testid="vistazo-dificultades">
      <h3 className="font-semibold">Dónde tiene dificultad</h3>
      <ol className="mt-2.5 space-y-3">
        {dificultades.map((d, i) => (
          <li key={d.leccionId} className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ac-casi-f text-xs font-semibold text-ac-casi-t" aria-hidden="true">{i + 1}</span>
            <span className="min-w-0">
              <span className="block text-[15px] font-medium leading-snug">{d.titulo}</span>
              <span className="block text-xs text-muted-foreground">{d.materia} · lección {d.n}</span>
              <span className="mt-1 block text-sm">{d.motivos.join(" · ")}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function AvancePorNivel({ niveles, especialidades }: { niveles: NivelVista[]; especialidades: { id: string; nombre: string; aprobadas: number; de: number }[] }) {
  return (
    <section className="glass-card p-4 sm:p-5" data-testid="vistazo-niveles">
      <h3 className="font-semibold">Su avance desde el Nivel 1</h3>
      <ol className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2.5">
        {niveles.map((n) => (
          <li key={n.n} className="min-w-0" title={`Nivel ${n.n} · ${n.nombre}: ${n.pct} %${n.completo ? `, completo el ${fecha(n.completo)}` : ""}`}>
            <span className="block h-2.5 rounded-full bg-ac-pri-suave" role="img" aria-label={`Nivel ${n.n}: ${n.pct} %`}>
              {n.pct > 0 && <span className="block h-2.5 rounded-full bg-ac-dato" style={{ width: `${n.pct}%` }} />}
            </span>
            <span className={`mt-1.5 flex flex-wrap items-center gap-x-1 text-xs ${n.actual ? "font-semibold" : "text-muted-foreground"}`}>
              Nivel {n.n}{n.completo && <CheckCircle2 className="h-3.5 w-3.5 text-ac-bien-b" aria-label="completo" />}
            </span>
            <span className="block text-xs tabular-nums text-muted-foreground">{n.pct} %</span>
          </li>
        ))}
      </ol>
      {especialidades.length > 0 && <p className="mt-3 text-sm text-muted-foreground">Especialidades: {especialidades.map((e) => `${e.nombre} (${e.aprobadas} de ${e.de})`).join(" · ")}</p>}
    </section>
  );
}

const HECHO: Record<TipoHecho, typeof Info> = { leccion: BookOpen, practica: Flame, examen: ClipboardCheck, versiculo: ScrollText, aprobada: BookCheck, inscripcion: UserPlus };

export function LoUltimoQueHizo({ hechos }: { hechos: HechoVista[] }) {
  const [todos, setTodos] = useState(false);
  if (!hechos.length) return null;
  const visibles = todos ? hechos : hechos.slice(0, 6);
  return (
    <section className="glass-card p-4 sm:p-5" data-testid="vistazo-ultimas">
      <h3 className="font-semibold">Lo último que hizo</h3>
      <ol className="mt-2 divide-y divide-border/60">
        {visibles.map((h, i) => {
          const Icono = HECHO[h.tipo];
          return (
            <li key={`${h.fecha}-${i}`} className="flex items-start gap-3 py-2.5 text-sm">
              <Icono className="mt-0.5 h-4 w-4 shrink-0 text-ac-pri-texto" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block leading-snug">{h.texto}</span>
                <span className="block text-xs text-muted-foreground">{[h.detalle, hace(h.fecha)].filter(Boolean).join(" · ")}</span>
              </span>
              {h.nota != null && (
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${h.bien ? "bg-ac-bien-f text-ac-bien-t" : "bg-ac-mal-f text-ac-mal-t"}`}>
                  {h.nota}<span className="sr-only">{h.bien ? " (bien)" : " (por debajo de lo que se aprueba)"}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {hechos.length > 6 && <button type="button" className="mt-1 h-10 text-sm font-medium underline" onClick={() => setTodos((v) => !v)}>{todos ? "Ver menos" : "Ver más"}</button>}
    </section>
  );
}
