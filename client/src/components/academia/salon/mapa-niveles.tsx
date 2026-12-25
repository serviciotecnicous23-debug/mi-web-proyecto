// «Mi camino» en el salón (25-dic-2026; antes, cinco niveles plegados uno debajo de otro): los cinco niveles en tarjetas
// que se tocan. Cada una muestra debajo para qué prepara, lo que recibe y sus materias. Un nivel cerrado también
// responde: dice qué lo abre y lleva a lo que toca ahora. El nivel en que va el alumno está arriba, con sus botones, en
// «Mis materias» (salon/mis-materias.tsx). Todo sale del estado de la academia (una consulta).
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Award, CheckCircle2, ChevronDown, ChevronRight, Layers, Lock, Timer } from "lucide-react";
import type { AcademiaEstado } from "@shared/academia-base";
import { Aro, MedallaNota, Tramos } from "@/components/academia/salon/piezas";

type NivelSalon = AcademiaEstado["niveles"][number];

/** El nivel en que va: el primero sin completar que ya tiene materias (null si completó los cinco). */
export function nivelActual(e: Pick<AcademiaEstado, "niveles">): NivelSalon | null {
  return e.niveles.find((n) => !n.cierre?.completado && n.materias.some((m) => m.estado !== "en-preparacion")) ?? e.niveles.find((n) => !n.cierre?.completado) ?? null;
}

/** Lo que pide un nivel para abrirse (vacío si ya está abierto): el nivel anterior completo. */
export function nivelCerrado(niveles: NivelSalon[], n: number): string | null {
  if (n <= 1) return null;
  const antes = niveles.find((x) => x.n === n - 1);
  if (!antes || antes.cierre?.completado) return null;
  return `Se abre al completar el Nivel ${antes.n} · ${antes.nombre}.`;
}

export const aprobadasDe = (materias: { estado: string }[]) => materias.filter((m) => m.estado === "aprobada").length;

/** A dónde sigue ahora: lo mismo que abre el botón dorado de arriba. */
export function loQueToca(e: AcademiaEstado): { href: string; texto: string } | null {
  const c = e.continuar;
  if (!c) return null;
  if (c.nivel) return { href: `/academia/nivel/${c.nivel}`, texto: "Cerrar mi nivel" };
  if (c.inscribirse) return { href: `/academia/materia/${c.materiaId}`, texto: "Ver mi siguiente materia" };
  return { href: c.leccionId ? `/academia/leccion/${c.leccionId}` : `/academia/materia/${c.materiaId}`, texto: "Seguir donde iba" };
}

/** Lo que se ve de un nivel al tocarlo. */
function DelNivel({ e, n, id }: { e: AcademiaEstado; n: NivelSalon; id: string }) {
  const cerrado = nivelCerrado(e.niveles, n.n);
  const toca = cerrado ? loQueToca(e) : null;
  return (
    <div id={id} className="sa-tarjeta sa-niv-panel" data-nivel={n.n} data-testid="salon-nivel-panel">
      <p className="sa-lugar-nivel">
        <span>{`Nivel ${n.n}`}</span> · <span>{n.para}</span>
      </p>
      <h3>{n.nombre}</h3>
      <p className="sa-recibe">{n.descripcion}</p>
      <ul className="sa-datos mt-2.5">
        <li className="sa-chip" data-tono="niv"><Award aria-hidden /> <span>{n.recibe}</span></li>
        <li className="sa-chip" data-tono="niv"><Timer aria-hidden /> <span>{n.ritmo}</span></li>
      </ul>
      {cerrado && (
        <div className="sa-cerrado" data-testid="salon-nivel-cerrado">
          <span className="flex items-center gap-2"><Lock className="h-4 w-4 shrink-0" aria-hidden /> <span>{cerrado}</span></span>
          {toca && (
            <Link href={toca.href} className="sa-boton" data-testid="salon-nivel-abrirlo">
              <span>{toca.texto}</span> <ArrowRight aria-hidden />
            </Link>
          )}
        </div>
      )}
      <ul className="sa-renglones" aria-label={`Las materias del Nivel ${n.n}`}>
        {n.materias.map((m, i) => (
          <li key={m.id}>
            <Link href={`/academia/materia/${m.id}`} className="sa-renglon" data-testid={`nivel-materia-${m.id}`} data-estado={m.estado}>
              {m.estado === "aprobada" ? (
                <MedallaNota nota={m.nota} medalla={m.medalla} />
              ) : (
                <span className="sa-num" data-apagado={!!cerrado || m.estado === "en-preparacion" || undefined}>{i + 1}</span>
              )}
              <b>{m.titulo}</b>
              {m.estado === "en-curso" ? (
                <span className="sa-chip" data-tono="niv">{`${m.hechas} de ${m.lecciones}`}</span>
              ) : m.estado === "en-preparacion" ? (
                <span className="sa-chip">En preparación</span>
              ) : null}
              <ChevronRight aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Link href={`/academia/nivel/${n.n}`} className="campus-enlace" data-testid="salon-ver-nivel">
        <span>Lo que pide este nivel</span> <ArrowRight aria-hidden />
      </Link>
    </div>
  );
}

/** Los cinco niveles en fila y, debajo, el que se toque. */
export function CaminoNiveles({ e }: { e: AcademiaEstado }) {
  const actual = nivelActual(e);
  const [visto, setVisto] = useState<number | null>(null);
  const panel = useId();
  const fila = useRef<HTMLDivElement>(null);
  // la fila empieza en el nivel en que va
  useEffect(() => {
    const f = fila.current;
    const t = f?.querySelector<HTMLElement>("[data-aqui]");
    if (f && t && f.scrollWidth > f.clientWidth) f.scrollTo({ left: t.offsetLeft - 16, behavior: "auto" });
  }, [actual?.n]);
  const n = e.niveles.find((x) => x.n === visto);
  return (
    <div data-testid="salon-mapa-niveles">
      <div className="sa-niveles" ref={fila}>
        {e.niveles.map((x) => {
          const cerrado = !!nivelCerrado(e.niveles, x.n);
          const hecho = !!x.cierre?.completado;
          const aqui = x.n === actual?.n;
          const aprobadas = aprobadasDe(x.materias);
          return (
            <button
              key={x.n}
              type="button"
              className="sa-niv"
              data-nivel={x.n}
              data-aqui={aqui || undefined}
              data-hecho={hecho || undefined}
              aria-expanded={visto === x.n}
              aria-controls={panel}
              onClick={(ev) => {
                setVisto((v) => (v === x.n ? null : x.n));
                ev.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
              }}
              data-testid={`salon-nivel-${x.n}`}
            >
              <span className="sa-niv-arriba">
                <span>{`Nivel ${x.n}`}</span>
                {hecho ? <CheckCircle2 aria-hidden /> : cerrado ? <Lock aria-hidden /> : <ChevronDown className={visto === x.n ? "rotate-180" : ""} aria-hidden />}
              </span>
              <span className="sa-niv-t">{x.nombre}</span>
              <span className="sa-niv-d">{hecho ? "Completado" : aqui ? `Vas aquí: ${aprobadas} de ${x.materias.length}` : cerrado ? `Se abre con el Nivel ${x.n - 1}` : `${aprobadas} de ${x.materias.length} materias`}</span>
              {!cerrado && <Tramos hechos={aprobadas} de={x.materias.length} etiqueta={`${aprobadas} de ${x.materias.length} materias aprobadas`} />}
            </button>
          );
        })}
      </div>
      {n ? <DelNivel key={n.n} e={e} n={n} id={panel} /> : <p id={panel} className="sa-ayuda">Toca un nivel para ver sus materias.</p>}
    </div>
  );
}

/** Las especialidades que ya empezó, cada una con lo que lleva, y la puerta a todas. */
export function CaminoEspecialidades({ e }: { e: AcademiaEstado }) {
  const empezadas = e.especialidades.filter((x) => x.materias.some((m) => m.estado === "en-curso" || m.estado === "aprobada"));
  const abierta = !!e.niveles.find((n) => n.n === 1)?.cierre?.completado;
  return (
    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
      {empezadas.map((x) => {
        const aprobadas = aprobadasDe(x.materias);
        return (
          <Link key={x.id} href={`/academia/especialidad/${x.id}`} className="sa-aviso" data-nivel={0} data-testid={`salon-mi-especialidad-${x.id}`}>
            <span className="sa-clara !flex-none">
              <Aro pct={(100 * aprobadas) / Math.max(1, x.materias.length)} tam={40} grosor={4.5}>
                <span className="text-[12px] font-extrabold tabular-nums">{aprobadas}</span>
              </Aro>
            </span>
            <span>
              <span className="block font-bold leading-snug">{x.nombre}</span>
              <span className="block text-[12.5px] text-ac-texto-2">{`${aprobadas} de ${x.materias.length} materias aprobadas`}</span>
            </span>
            <ChevronRight aria-hidden />
          </Link>
        );
      })}
      {/* (24-dic) abiertas desde que completa el Nivel 1: se inscribe él mismo en las que quiera */}
      <Link href="/academia/catalogo?ver=especialidades" className="sa-aviso" data-testid="salon-especialidades">
        <i style={abierta ? { background: "var(--ac-bien-f)", color: "var(--ac-bien-t)" } : { background: "var(--ac-pri-suave)", color: "var(--ac-pri-texto)" }} aria-hidden>
          {abierta ? <Layers /> : <Lock />}
        </i>
        <span>
          <span className="block font-bold leading-snug">{abierta ? "Estudia una especialidad" : `Ver las ${e.especialidades.length} especialidades`}</span>
          <span className="block text-[12.5px] text-ac-texto-2">{abierta ? "Ya puedes inscribirte en las que quieras" : "Se abren al completar el Nivel 1"}</span>
        </span>
        <ChevronRight aria-hidden />
      </Link>
    </div>
  );
}
