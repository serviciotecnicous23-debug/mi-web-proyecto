// Las materias en «Mis notas» (25-dic-2026): las que curso, con su nota hasta ahora, lo que me toca y con cuánto apruebo;
// y las aprobadas, por nivel, cada una con su medalla. Al tocar una aprobada se abre ahí mismo: su nota parte por parte y
// la mejor nota de cada práctica, para volver a la que quedó floja.
import { useId, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronDown, Star } from "lucide-react";
import { medallaDe, NOMBRE_MEDALLA } from "@shared/academia-base";
import type { MateriaAvance } from "@shared/academia-direccion";
import type { MiAvance, PracticasMias } from "@shared/academia-mi-avance";
import { ORDEN_PARTES, resumenNota } from "@shared/academia-notas";
import { useMateria } from "@/components/academia/api";
import { IrAlPaso, useRutaMateria } from "@/components/academia/ruta-materia";
import { fecha } from "@/components/academia/seguimiento";
import { MetasDelExamen, NotaEnBarra } from "@/components/academia/salon/nota-barra";
import { MedallaNota, Tramos } from "@/components/academia/salon/piezas";

/** Una materia que curso: lo que llevo, mi nota hasta ahora y el botón de lo que me toca. */
export function NotaEnCurso({ m }: { m: MateriaAvance }) {
  const d = useMateria(m.id).data;
  const ruta = useRutaMateria(m.id);
  const paso = ruta?.siguiente ?? null;
  return (
    <article className="sa-tarjeta no-curso" data-nivel={m.nivel ?? 0} data-testid={`notas-curso-${m.id}`}>
      <div>
        <p className="sa-lugar-nivel">{m.nivel ? `Nivel ${m.nivel}` : "Especialidad"}</p>
        <h3 className="font-[family-name:var(--font-ac-titulo)] text-[17px] font-extrabold leading-tight"><Link href={`/academia/materia/${m.id}`}>{m.titulo}</Link></h3>
        <Tramos hechos={m.lecciones} de={m.de} etiqueta={`${m.lecciones} de ${m.de} lecciones`}>{`${m.lecciones} de ${m.de} lecciones`}</Tramos>
      </div>
      {d ? <NotaEnBarra d={d} abierta /> : <div className="h-24 rounded-xl bg-muted/70 animate-pulse" aria-hidden />}
      {d && <MetasDelExamen d={d} />}
      {paso?.href && (
        <IrAlPaso href={paso.href} className="sa-boton w-full" testId={`notas-seguir-${m.id}`}>
          <span>{paso.boton}</span> <ArrowRight aria-hidden />
        </IrAlPaso>
      )}
    </article>
  );
}

/** La práctica por debajo de esto se señala: es la que más conviene repetir. */
const FLOJA = 85;

function MisPracticas({ id, p }: { id: string; p: PracticasMias }) {
  const hechas = p.lecciones.filter((l) => l.mejor != null);
  if (!hechas.length && p.final == null) return null;
  return (
    <div>
      <p className="no-sub">Tus prácticas: toca una para repetirla</p>
      <ul className="no-practicas">
        {hechas.map((l) => (
          <li key={l.id}>
            <Link href={`/academia/practica/${l.id}`} data-floja={l.mejor! < FLOJA || undefined} aria-label={`Lección ${l.n}, ${l.titulo}: ${l.mejor}. Repetir`}>
              <small>{l.n}</small> {l.mejor}
            </Link>
          </li>
        ))}
        {p.final != null && (
          <li>
            <Link href={`/academia/materia/${id}#practicas`} data-floja={p.final < FLOJA || undefined} aria-label={`La práctica final: ${p.final}`}>
              <Star className="h-3.5 w-3.5" aria-hidden /> {p.final}
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
}

/** Una materia aprobada, por dentro: cada parte de su nota y sus prácticas. */
function Detalle({ m, practicas }: { m: MateriaAvance; practicas?: PracticasMias }) {
  const q = useMateria(m.id);
  const d = q.data;
  if (!d && q.isLoading) return <div className="h-28 rounded-xl bg-muted/70 animate-pulse" aria-hidden />;
  const partes = d ? [...resumenNota(d).partes].sort((a, b) => ORDEN_PARTES.indexOf(a.parte) - ORDEN_PARTES.indexOf(b.parte)).filter((p) => p.nota != null) : [];
  return (
    <div className="grid gap-4" data-nivel={m.nivel ?? 0}>
      {partes.length > 0 && (
        <ul className="no-partes" aria-label="Las partes de tu nota">
          {partes.map((p) => (
            <li key={p.parte}>
              <span><span>{p.corto}</span> <small>{`${p.peso} %`}</small></span>
              <b>{p.nota}</b>
              <i aria-hidden><em style={{ width: `${p.nota}%` }} /></i>
            </li>
          ))}
        </ul>
      )}
      {practicas && <MisPracticas id={m.id} p={practicas} />}
      <Link href={`/academia/materia/${m.id}`} className="campus-enlace -mb-2"><span>Ver la materia completa</span> <ArrowRight aria-hidden /></Link>
    </div>
  );
}

function Aprobada({ m, practicas, abierta, alAbrir }: { m: MateriaAvance; practicas?: PracticasMias; abierta: boolean; alAbrir: () => void }) {
  const panel = useId();
  const medalla = m.nota != null ? medallaDe(m.nota) : null;
  return (
    <li>
      <button type="button" className="no-nota" aria-expanded={abierta} aria-controls={panel} onClick={alAbrir} data-testid={`notas-materia-${m.id}`}>
        <MedallaNota nota={m.nota} medalla={medalla} />
        <span>
          <b>{m.titulo}</b>
          <small>
            <span>{medalla ? NOMBRE_MEDALLA[medalla] : "Aprobada"}</span>
            {m.aprobada && <> · <span>{fecha(m.aprobada)}</span></>}
          </small>
        </span>
        <ChevronDown aria-hidden />
      </button>
      <div id={panel} hidden={!abierta} className="sa-dentro" data-nivel={m.nivel ?? 0}>{abierta && <Detalle m={m} practicas={practicas} />}</div>
    </li>
  );
}

export type GrupoNotas = { clave: string; titulo: string; nivel: number; materias: MateriaAvance[] };

/** Las aprobadas, por nivel, con el promedio de cada uno. */
export function NotasAprobadas({ grupos, practicas }: { grupos: GrupoNotas[]; practicas?: MiAvance["practicas"] }) {
  const [vista, setVista] = useState<string | null>(null);
  return (
    <div className="no-lista" data-testid="notas-aprobadas">
      {grupos.map((g) => {
        const notas = g.materias.flatMap((m) => (m.nota != null ? [m.nota] : []));
        const promedio = notas.length ? Math.round(notas.reduce((s, n) => s + n, 0) / notas.length) : null;
        return (
          <section key={g.clave} className="sa-tarjeta" data-nivel={g.nivel} aria-label={g.titulo}>
            <div className="no-grupo">
              <h3>{g.titulo}</h3>
              {promedio != null && <span className="sa-chip" data-tono="niv">{`Promedio ${promedio}`}</span>}
            </div>
            <ul className="no-notas">
              {g.materias.map((m) => (
                <Aprobada key={m.id} m={m} practicas={practicas?.[m.id]} abierta={vista === m.id} alAbrir={() => setVista((v) => (v === m.id ? null : m.id))} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
