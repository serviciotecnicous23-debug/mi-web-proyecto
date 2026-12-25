// Las piezas del seguimiento de cada alumno en el panel de la academia (24-dic-2026): las usan la tabla de alumnos, el
// vistazo del «ojito» y su perfil completo. Los estilos están en alumnos.css: el color es el del nivel del alumno
// (data-nivel en la raíz), los datos llevan un solo tono (--ac-dato) y cada marca va con su cifra escrita al lado, así se
// lee sin pasar el puntero. El estado nunca va solo en el color: siempre con su icono o su palabra.
import { useState, type ReactNode } from "react";
import {
  ArrowRight, Award, BookCheck, BookOpen, CalendarDays, Check, CheckCircle2, ChevronDown, CircleAlert, ClipboardCheck, Clock, Flame, History, Hourglass, Info, ListChecks, Pause, Puzzle, Route,
  ScrollText, Sparkles, Star, Timer, TrendingUp, TriangleAlert, UserPlus, UserX, Zap, type LucideIcon,
} from "lucide-react";
import { duracion } from "@shared/academia-perfil";
import { NOMBRE_SITUACION, enHoras, situacionDe, type AlumnoTabla, type ClaveSituacion } from "@shared/academia-tabla";
import {
  muyRapida, tardoMucho,
  type Dificultad, type FraseVista, type HechoVista, type LeccionVista, type MateriaVista, type NivelVista, type PracticaVista, type TipoHecho, type TonoFrase, type VistazoAlumno,
} from "@shared/academia-vistazo";
import { fecha, hace, numero } from "@/components/academia/seguimiento";
import "./alumnos.css";

// ---------------------------------------------------------------- la foto y cómo va

/** Las dos letras de su nombre: la del primer nombre y la del primer apellido. */
function iniciales(nombre: string): string {
  const p = nombre.trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] ?? "") + (p.length > 2 ? p[p.length - 2][0] : p[1]?.[0] ?? "")).toLocaleUpperCase("es") || "·";
}

export function FotoAlumno({ nombre, foto, className = "h-10 w-10 text-sm" }: { nombre: string; foto: string | null; className?: string }) {
  const [rota, setRota] = useState(false);
  return foto && !rota ? (
    <img src={foto} alt="" loading="lazy" onError={() => setRota(true)} className={`${className} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`${className} shrink-0 rounded-full bg-ac-pri-suave text-ac-pri-texto font-semibold inline-flex items-center justify-center`} aria-hidden="true">{iniciales(nombre)}</span>
  );
}

export const ICONO_SITUACION: Record<ClaveSituacion, LucideIcon> = {
  atender: TriangleAlert, mirar: CircleAlert, "sin-empezar": BookOpen, pausa: Pause, "al-dia": CheckCircle2, graduado: Award, retirado: UserX,
};

/** Un aro que se llena de 0 a 100 (lo pinta alumnos.css: .pa-aro y .pa-aro-lleno). */
function Aro({ tam, grosor, pct }: { tam: number; grosor: number; pct: number }) {
  const r = (tam - grosor) / 2;
  const vuelta = 2 * Math.PI * r;
  return (
    <svg width={tam} height={tam} viewBox={`0 0 ${tam} ${tam}`} aria-hidden="true">
      <circle className="pa-aro" cx={tam / 2} cy={tam / 2} r={r} strokeWidth={grosor} />
      {pct > 0 && <circle className="pa-aro-lleno" cx={tam / 2} cy={tam / 2} r={r} strokeWidth={grosor} strokeDasharray={`${(vuelta * Math.min(100, pct)) / 100} ${vuelta}`} />}
    </svg>
  );
}

/** La foto con el avance de su nivel alrededor (0 a 100) y, si se pide, cómo va, en la esquina. `claro`: sobre un color. */
export function FotoConAvance({ nombre, foto, pct, tam = 46, situacion, claro = false }: { nombre: string; foto: string | null; pct: number; tam?: number; situacion?: ClaveSituacion; claro?: boolean }) {
  const grosor = tam >= 60 ? 4.5 : 3.5;
  const Icono = situacion ? ICONO_SITUACION[situacion] : null;
  return (
    <span className="pa-foto" data-claro={claro ? "si" : "no"} style={{ width: tam, height: tam }}>
      <Aro tam={tam} grosor={grosor} pct={pct} />
      <span style={{ width: tam - grosor * 2 - 4, height: tam - grosor * 2 - 4 }} className="flex">
        <FotoAlumno nombre={nombre} foto={foto} className={`h-full w-full ${tam >= 60 ? "text-lg" : "text-sm"}`} />
      </span>
      {Icono && situacion && (
        <span className="pa-marca" data-s={situacion} title={NOMBRE_SITUACION[situacion]}>
          <Icono className="h-3 w-3" strokeWidth={2.8} aria-hidden="true" />
          <span className="sr-only">{NOMBRE_SITUACION[situacion]}</span>
        </span>
      )}
    </span>
  );
}

/** Cómo va, en una palabra y con su icono (nunca solo el color). */
export function ChipSituacion({ a }: { a: AlumnoTabla }) {
  const clave = situacionDe(a);
  const Icono = ICONO_SITUACION[clave];
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-(--s-f) px-2.5 py-1 text-xs font-medium whitespace-nowrap text-(--s-t)" title={a.alertas?.titulos.join(" · ")} data-s={clave} data-situacion={clave}>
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
    <span className="pa block" data-nivel={nivel} title={`Nivel ${nivel}${nombre ? ` · ${nombre}` : ""}: ${pct} %`}>
      <span className="flex items-baseline justify-between gap-2 text-xs">
        <span className="min-w-0 truncate"><span className="font-semibold">Nivel {nivel}</span>{nombre && <span className="text-muted-foreground"> · {nombre}</span>}</span>
        <span className="shrink-0 whitespace-nowrap tabular-nums font-semibold">{pct} %</span>
      </span>
      <span className="pa-barra mt-1" role="img" aria-label={`Lleva el ${pct} % del Nivel ${nivel}`}>{pct > 0 && <span style={{ width: `${pct}%` }} />}</span>
    </span>
  );
}

// ---------------------------------------------------------------- las tarjetas: su título y sus cifras

/** El título de cada parte del seguimiento, con su icono y, si hace falta, un dato a la derecha. */
export function TituloParte({ icono: Icono, children, nota }: { icono: LucideIcon; children: ReactNode; nota?: ReactNode }) {
  return (
    <div className="pa-titulo">
      <i aria-hidden="true"><Icono /></i>
      <h3>{children}</h3>
      {nota != null && <span>{nota}</span>}
    </div>
  );
}

/** Un aro con su cifra dentro y qué es, debajo: la nota de una materia aprobada o las lecciones que lleva. */
export function AroCifra({ pct, aprobada, nota, children }: { pct: number; aprobada?: boolean; nota: string; children: ReactNode }) {
  const vuelta = 2 * Math.PI * 18;
  return (
    <span className="pa-anillo" data-aprobada={aprobada ? "" : undefined} style={{ width: 50 }}>
      <span>
        <svg viewBox="0 0 42 42" aria-hidden="true">
          <circle cx="21" cy="21" r="18" />
          <circle cx="21" cy="21" r="18" strokeDasharray={`${pct > 0 ? Math.max(2, (vuelta * Math.min(100, pct)) / 100) : 0} ${vuelta}`} style={pct > 0 ? undefined : { stroke: "transparent" }} />
        </svg>
        {children}
      </span>
      <small>{nota}</small>
    </span>
  );
}

/** Mientras llegan sus datos: el sitio de cada tarjeta, para que nada salte al cargar. */
export function Huecos() {
  return (
    <div className="space-y-3" role="status" aria-label="Cargando su seguimiento">
      {["h-[190px]", "h-[212px]", "h-[86px]", "h-72"].map((h) => <div key={h} className={`${h} animate-pulse rounded-[20px] bg-ac-sup-2 motion-reduce:animate-none`} />)}
    </div>
  );
}

/** Una cifra: qué es, cuánto y su nota corta; con `pct`, la barra de lo que lleva. */
export function DatoAlumno({ icono: Icono, etiqueta, valor, nota, pct, testId }: { icono: LucideIcon; etiqueta: string; valor: string; nota: string; pct?: number; testId?: string }) {
  return (
    <div className="pa-dato" data-testid={testId}>
      <dt><Icono aria-hidden="true" />{etiqueta}</dt>
      <dd>
        <b>{valor}</b>
        <small>{nota}</small>
        {pct != null && <span className="mt-auto block"><span className="pa-barra" aria-hidden="true">{pct > 0 && <span style={{ width: `${Math.min(100, Math.max(4, pct))}%` }} />}</span></span>}
      </dd>
    </div>
  );
}

/** Las seis cifras del seguimiento. */
export function CifrasAlumno({ a, estudio }: { a: AlumnoTabla; estudio: VistazoAlumno["estudio"] }) {
  const t = a.tabla;
  const semana = t.semanas[t.semanas.length - 1] ?? 0;
  const dias = estudio.diasActivos30;
  return (
    <dl className="pa-datos" data-testid="vistazo-cifras">
      <DatoAlumno icono={Star} etiqueta="Puntaje" valor={numero(t.puntaje)} nota={t.promedio != null ? `promedio ${t.promedio} en ${a.aprobadas} ${a.aprobadas === 1 ? "materia" : "materias"}` : "aún sin materias aprobadas"} testId="cifra-puntaje" />
      <DatoAlumno icono={TrendingUp} etiqueta="Avance" valor={`${t.nivelPct} %`} nota={`del Nivel ${t.nivel} · ${a.lecciones} ${a.lecciones === 1 ? "lección" : "lecciones"}`} pct={t.nivelPct} testId="cifra-avance" />
      <DatoAlumno icono={Timer} etiqueta="Por lección" valor={t.porLeccion ? duracion(t.porLeccion.segundos) : "Sin medir"} nota={t.porLeccion ? `se esperan ${duracion(t.porLeccion.esperado)}` : "aún sin lecciones medidas"} testId="cifra-leccion" />
      <DatoAlumno icono={Flame} etiqueta="Esta semana" valor={enHoras(semana)} nota={`de ${enHoras(t.metaSemanal)} de meta`} pct={(100 * semana) / Math.max(1, t.metaSemanal)} testId="cifra-semana" />
      <DatoAlumno icono={CalendarDays} etiqueta="Días activos" valor={`${dias} de 30`} nota={estudio.racha > 1 ? `lleva ${estudio.racha} seguidos` : `${enHoras(estudio.minutos30)} en el mes`} pct={(100 * dias) / 30} testId="cifra-dias" />
      <DatoAlumno icono={Clock} etiqueta="Última vez" valor={hace(a.ultima).replace("hace ", "")} nota={`inscrito el ${fecha(a.desde)}`} testId="cifra-ultima" />
    </dl>
  );
}

// ---------------------------------------------------------------- en pocas palabras

const TONO: Record<TonoFrase, { icono: LucideIcon; dice: string }> = {
  bien: { icono: Check, dice: "Va bien: " },
  mirar: { icono: CircleAlert, dice: "Para mirar: " },
  atender: { icono: TriangleAlert, dice: "Atender pronto: " },
  dato: { icono: Info, dice: "" },
};

/** Lo más importante del alumno y lo que le toca, para saberlo de un vistazo. */
export function EnPocasPalabras({ frases, proximo }: { frases: FraseVista[]; proximo: string | null }) {
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="vistazo-frases">
      <TituloParte icono={Sparkles}>En pocas palabras</TituloParte>
      <ul className="pa-frases">
        {frases.map((f) => {
          const t = TONO[f.tono];
          return (
            <li key={f.texto} data-tono={f.tono}>
              <i aria-hidden="true"><t.icono strokeWidth={2.6} /></i>
              <span>{t.dice && <span className="sr-only">{t.dice}</span>}{f.texto}</span>
            </li>
          );
        })}
      </ul>
      {proximo && (
        <p className="pa-toca" data-testid="vistazo-proximo">
          <ArrowRight aria-hidden="true" />
          <span><small>Lo que le toca</small>{proximo}</span>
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
    <span className="pa-tiempo" aria-hidden="true">
      {l.segundos != null && <span style={{ width: pct(Math.max(l.segundos, tope * 0.03)) }} />}
      <i style={{ left: pct(l.esperado) }} />
    </span>
  );
}

/** La mejor nota de una práctica en su aro, con la de la primera vez o las veces que la hizo debajo. */
function NotaPractica({ p }: { p: PracticaVista | null }) {
  const vuelta = 2 * Math.PI * 19;
  return (
    <span className="pa-anillo" data-bajo={p && p.mejor < 70 ? "" : undefined} data-falta={p ? undefined : ""} aria-hidden="true">
      <span>
        <svg width="42" height="42" viewBox="0 0 42 42">
          <circle cx="21" cy="21" r="19" />
          {p && <circle cx="21" cy="21" r="19" strokeDasharray={`${(vuelta * p.mejor) / 100} ${vuelta}`} />}
        </svg>
        {p ? p.mejor : "–"}
      </span>
      <small>{!p ? "sin hacer" : p.primera !== p.mejor ? `1.ª: ${p.primera}` : p.intentos === 1 ? "1.ª vez" : `${p.intentos} veces`}</small>
    </span>
  );
}

function FilaLeccion({ l, tope }: { l: LeccionVista; tope: number }) {
  const lenta = tardoMucho(l);
  const rapida = muyRapida(l);
  const dice = [
    `Lección ${l.n}: ${l.titulo}`,
    l.segundos != null ? `tardó ${duracion(l.segundos)} y se esperan ${duracion(l.esperado)}` : "sin tiempo medido",
    l.practica ? `práctica: primera vez ${l.practica.primera}, mejor ${l.practica.mejor}, ${l.practica.intentos} ${l.practica.intentos === 1 ? "intento" : "intentos"}` : "sin práctica",
    l.repaso ? `repaso: ${l.repaso.bien} de ${l.repaso.total}` : "",
  ].filter(Boolean).join("; ");
  return (
    <li data-testid="fila-leccion" title={dice}>
      <span className="pa-n" data-abierta={l.completada ? undefined : ""} aria-hidden="true">{l.n}</span>
      <span className="pa-lec-dice">
        <span className="pa-lec-titulo">{l.titulo}</span>
        <small>{l.completada ? `Terminada el ${fecha(l.completada)}` : `Sin terminar: la abrió ${hace(l.abierta!)}`}</small>
        {(lenta || rapida || l.errores > 0) && (
          <span className="pa-tags">
            {lenta && <span data-tono="mirar"><Hourglass aria-hidden="true" />Tardó mucho</span>}
            {rapida && <span data-tono="mirar"><Zap aria-hidden="true" />Muy rápido</span>}
            {l.errores > 0 && <span data-tono="atender">{l.errores} {l.errores === 1 ? "error sin reparar" : "errores sin reparar"}</span>}
          </span>
        )}
      </span>
      <span className="pa-lec-tiempo">
        <BarraTiempo l={l} tope={tope} />
        <span><b>{l.segundos != null ? duracion(l.segundos) : "Sin medir"}</b> de {duracion(l.esperado)}</span>
      </span>
      <NotaPractica p={l.practica} />
      <span className="sr-only">{dice}</span>
    </li>
  );
}

/**
 * Cuánto tarda en cada lección y cómo le va en su práctica, materia por materia. El ancho de la barra es el mismo para
 * todas las lecciones de la materia (la más larga lo llena), así se comparan entre sí.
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
  const alFinal = [
    faltan > 0 ? `${faltan === 1 ? "Le falta 1 lección" : `Le faltan ${faltan} lecciones`} por abrir` : "",
    m.practicaFinal ? `Práctica final: ${m.practicaFinal.mejor}` : "",
    m.examen.intentos ? `Examen final: ${m.examen.mejor ?? "—"} (${m.examen.intentos} ${m.examen.intentos === 1 ? "intento" : "intentos"})` : "",
  ].filter(Boolean);
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="leccion-por-leccion">
      <TituloParte icono={Timer}>Lección por lección</TituloParte>
      {conAlgo.length > 1 ? (
        <span className="pa-elegir">
        <select value={m.id} onChange={(e) => setElegida(e.target.value)} aria-label="Elegir la materia" data-testid="vistazo-materia">
          {conAlgo.map((x) => <option key={x.id} value={x.id}>{x.titulo} · {x.estado === "aprobada" ? `aprobada${x.nota != null ? ` con ${x.nota}` : ""}` : `${x.hechas} de ${x.de} lecciones`}</option>)}
        </select>
        <ChevronDown aria-hidden="true" />
        </span>
      ) : (
        <p className="text-sm text-muted-foreground">{m.titulo} · {m.grupo}</p>
      )}
      {medidas.length > 0 && (
        <p className="mt-2.5 text-sm">
          En promedio tarda <strong className="tabular-nums">{duracion(media(medidas.map((l) => l.segundos!)))}</strong> por lección; se esperan <strong className="tabular-nums">{duracion(media(medidas.map((l) => l.esperado)))}</strong>.
        </p>
      )}
      <ul className="pa-leyenda mt-2.5" aria-hidden="true">
        <li><span className="h-2 w-5 rounded-full bg-ac-dato" />Lo que tardó</li>
        <li><span className="h-3.5 w-[3px] rounded-full bg-ac-texto" />Lo que se espera</li>
        {m.conPracticas && <li><span className="h-3.5 w-3.5 rounded-full border-[3px] border-ac-dato" />Nota de su práctica</li>}
      </ul>
      <ul className="pa-lecciones" data-practicas={m.conPracticas ? "si" : "no"}>{abiertas.map((l) => <FilaLeccion key={l.id} l={l} tope={tope} />)}</ul>
      {alFinal.length > 0 && <p className="pa-tags mt-3">{alFinal.map((x) => <span key={x} data-tono="dato">{x}</span>)}</p>}
      <p className="mt-3 text-xs text-muted-foreground">El tiempo cuenta solo con la lección a la vista y usándola. Lo que se espera sale de su lectura, sus videos y su repaso.</p>
    </section>
  );
}

// ---------------------------------------------------------------- lo que le cuesta, los niveles y lo último que hizo

export function LoQueLeCuesta({ dificultades }: { dificultades: Dificultad[] }) {
  if (!dificultades.length) return null;
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="vistazo-dificultades">
      <TituloParte icono={Puzzle}>Dónde tiene dificultad</TituloParte>
      <ol className="pa-hechos -mt-2">
        {dificultades.map((d, i) => (
          <li key={d.leccionId} data-tono="mirar">
            <i className="self-start text-[13px] font-extrabold not-italic" style={{ "--t-f": "var(--ac-casi-f)", "--t-t": "var(--ac-casi-t)" } as React.CSSProperties} aria-hidden="true">{i + 1}</i>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{d.titulo}</span>
              <small>{d.materia} · lección {d.n}</small>
              <span className="pa-tags">{d.motivos.map((x) => <span key={x} data-tono="mirar">{x}</span>)}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Los cinco niveles en fila, cada uno con su color y su aro. `n`, el que cursa, va resaltado; los completos, llenos. */
export function AvancePorNivel({ niveles, especialidades }: { niveles: NivelVista[]; especialidades: { id: string; nombre: string; aprobadas: number; de: number }[] }) {
  const actual = niveles.find((n) => n.actual);
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="vistazo-niveles">
      <TituloParte icono={Route}>Su avance desde el Nivel 1</TituloParte>
      <ol className="pa-camino">
        {niveles.map((n, i) => (
          <li
            key={n.n}
            className="pa"
            data-nivel={n.n}
            data-actual={n.actual ? "" : undefined}
            data-completo={n.completo ? "" : undefined}
            data-llega={i > 0 && niveles[i - 1].completo ? "" : undefined}
            title={`Nivel ${n.n} · ${n.nombre}: ${n.pct} %${n.completo ? `, completo el ${fecha(n.completo)}` : ""}`}
          >
            <span className="pa-paso">
              <Aro tam={44} grosor={4} pct={n.pct} />
              <span className="relative">{n.completo ? <Check className="h-5 w-5" strokeWidth={3} aria-label="completo" /> : n.n}</span>
            </span>
            <b><span className="sr-only">Nivel {n.n}: </span>{n.pct} %</b>
          </li>
        ))}
      </ol>
      {actual && <p className="mt-3 text-center text-[13px] text-muted-foreground">Va por el <strong className="text-foreground">{`Nivel ${actual.n} · ${actual.nombre}`}</strong></p>}
      {especialidades.length > 0 && (
        <ul className="pa-especial" aria-label="Sus especialidades">{especialidades.map((e) => <li key={e.id}>{e.nombre}: {e.aprobadas} de {e.de}</li>)}</ul>
      )}
    </section>
  );
}

const HECHO: Record<TipoHecho, LucideIcon> = { leccion: BookOpen, practica: Flame, examen: ClipboardCheck, versiculo: ScrollText, aprobada: BookCheck, inscripcion: UserPlus };

export function LoUltimoQueHizo({ hechos }: { hechos: HechoVista[] }) {
  const [todos, setTodos] = useState(false);
  if (!hechos.length) return null;
  const visibles = todos ? hechos : hechos.slice(0, 5);
  return (
    <section className="glass-card p-3.5 sm:p-5" data-testid="vistazo-ultimas">
      <TituloParte icono={History}>Lo último que hizo</TituloParte>
      <ol className="pa-hechos -mt-2">
        {visibles.map((h, i) => {
          const Icono = HECHO[h.tipo] ?? ListChecks;
          return (
            <li key={`${h.fecha}-${i}`}>
              <i aria-hidden="true"><Icono /></i>
              <span className="min-w-0 flex-1">
                {h.texto}
                <small>{[h.detalle, hace(h.fecha)].filter(Boolean).join(" · ")}</small>
              </span>
              {h.nota != null && <span className="pa-nota" data-tono={h.bien ? "bien" : "atender"}>{h.nota}<span className="sr-only">{h.bien ? " (bien)" : " (por debajo de lo que se aprueba)"}</span></span>}
            </li>
          );
        })}
      </ol>
      {hechos.length > 5 && <button type="button" className="mt-1 h-10 text-sm font-semibold text-ac-pri-texto" onClick={() => setTodos((v) => !v)}>{todos ? "Ver menos" : `Ver ${hechos.length - 5} más`}</button>}
    </section>
  );
}
