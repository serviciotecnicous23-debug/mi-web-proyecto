// «Tu camino de estrellas» en Practicar (24-dic-2026, pedido de Luis: «ese sistema devuélvelo y mejóralo… cómo se
// muestran las materias, cómo se enfocan»). Arriba, sus materias en tarjetas que se deslizan: la foto de quien la enseña,
// sus estrellas y dónde puede ganar puntos (lo que le falta hacer, los puntos extra de las aprobadas o las estrellas que
// quedan). Al tocar una se ve su camino entero, con la práctica final al fondo (camino.tsx). «Ver todas» las muestra en
// una lista por nivel. La materia elegida queda en la dirección (?materia=): al volver de una práctica sigue ahí.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ChevronDown, Crown } from "lucide-react";
import { porGanar, type PracticasDeMateria } from "@shared/practicas";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { CaminoPracticas, Estrella } from "./camino";
import "./camino.css";

/** Las que caben en la fila que se desliza; con más, la lista completa queda en «Ver todas». */
const EN_FILA = 12;

/** Dónde puede ganar puntos en esa materia, en pocas palabras. */
function Gana({ p, className = "" }: { p: PracticasDeMateria; className?: string }) {
  const g = porGanar(p);
  const [texto, tono] =
    g.tipo === "practicas"
      ? [g.n === 1 ? "Te falta 1 práctica" : `Te faltan ${g.n} prácticas`, "hay"]
      : g.tipo === "final"
        ? ["Te falta la práctica final", "hay"]
        : g.tipo === "extra"
          ? [g.n === 1 ? "Puedes ganar 1 punto" : `Puedes ganar ${g.n} puntos`, "oro"]
          : g.tipo === "leer"
            ? [`Sigue la lección ${g.n}`, ""]
            : g.tipo === "estrellas"
              ? [g.n === 1 ? "Falta 1 estrella" : `Faltan ${g.n} estrellas`, ""]
              : ["¡Completa!", "oro"];
  return <span className={`ce-materia-falta ${className}`} data-tono={tono || undefined}>{texto}</span>;
}

function Cuenta({ p }: { p: PracticasDeMateria }) {
  return (
    <span className="ce-cuenta" aria-label={`${p.estrellas} de ${p.posibles} estrellas`}>
      <Estrella llena={p.estrellas > 0} tam={16} />
      <span aria-hidden>{`${p.estrellas}/${p.posibles}`}</span>
    </span>
  );
}

function Tarjeta({ p, elegida, alElegir }: { p: PracticasDeMateria; elegida: boolean; alElegir: () => void }) {
  return (
    <button type="button" className="ce ce-materia" data-nivel={p.materia.nivel ?? undefined} aria-pressed={elegida} onClick={alElegir} data-testid={`camino-materia-${p.materia.id}`}>
      <span className="ce-materia-arriba">
        <span className="relative flex">
          <FotoMaestro materia={p.materia} tam={38} />
          {p.estado === "aprobada" && (
            <span className="absolute -bottom-1 -right-1.5 flex h-[19px] w-[19px] items-center justify-center rounded-full bg-[linear-gradient(135deg,#ffe9a3,#e5a11a)] text-[#3a1500] ring-2 ring-ac-sup" title="Materia aprobada">
              <Crown className="h-3 w-3" aria-hidden />
              <span className="sr-only">Materia aprobada</span>
            </span>
          )}
        </span>
        <Cuenta p={p} />
      </span>
      <span className="ce-materia-t">{p.materia.titulo}</span>
      <span className="ce-barra" aria-hidden><i style={{ width: `${p.posibles ? Math.round((100 * p.estrellas) / p.posibles) : 0}%` }} /></span>
      <Gana p={p} />
    </button>
  );
}

/** Todas sus materias en una lista: las que cursa y, por nivel, las aprobadas. */
function Lista({ grupos, elegida, alElegir }: { grupos: { titulo: string; lista: PracticasDeMateria[] }[]; elegida: string; alElegir: (id: string) => void }) {
  return (
    <div className="ce-lista" data-testid="camino-lista">
      {grupos.map((g) => (
        <div key={g.titulo}>
          <p className="ce-lista-t">{g.titulo}</p>
          {g.lista.map((p) => (
            <button key={p.materia.id} type="button" className="ce ce-fila" data-nivel={p.materia.nivel ?? undefined} aria-pressed={p.materia.id === elegida} onClick={() => alElegir(p.materia.id)}>
              <FotoMaestro materia={p.materia} tam={36} />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold leading-snug">{p.materia.titulo}</span>
                <Gana p={p} className="!mt-0.5" />
              </span>
              <Cuenta p={p} />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

const materiaDeLaDireccion = () => new URLSearchParams(window.location.search).get("materia");

/** `materias`: las que cursa (la actual primero) y las aprobadas; `sugerida`: donde le toca algo ahora; `niveles`: sus nombres. */
export function CaminoDeEstrellas({ materias, sugerida, niveles }: { materias: PracticasDeMateria[]; sugerida: string | null; niveles: { n: number; nombre: string }[] }) {
  const quieto = useReducedMotion();
  const [pedida, setPedida] = useState(materiaDeLaDireccion);
  const [todas, setTodas] = useState(false);
  const fila = useRef<HTMLDivElement>(null);
  const seccion = useRef<HTMLElement>(null);
  const primera = useRef(true);
  const p = materias.find((m) => m.materia.id === pedida) ?? materias.find((m) => m.materia.id === sugerida) ?? materias[0];
  const id = p?.materia.id ?? "";

  // la elegida, siempre a la vista en la fila (la primera vez, sin moverse)
  useEffect(() => {
    const caja = fila.current;
    const t = caja?.querySelector<HTMLElement>("[aria-pressed='true']");
    if (!caja || !t) return;
    caja.scrollTo({ left: t.offsetLeft - (caja.clientWidth - t.clientWidth) / 2, behavior: primera.current || quieto ? "auto" : "smooth" });
    primera.current = false;
  }, [id, todas, quieto]);

  if (!p) return null;
  const elegir = (materia: string) => {
    setPedida(materia);
    const url = new URL(window.location.href);
    url.searchParams.set("materia", materia);
    window.history.replaceState(window.history.state, "", url);
    if (todas) {
      setTodas(false);
      requestAnimationFrame(() => seccion.current?.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" }));
    }
  };

  const cursa = materias.filter((m) => m.estado === "en-curso");
  const aprobadas = materias.filter((m) => m.estado === "aprobada");
  const grupos = [
    { titulo: "En curso", lista: cursa },
    ...niveles.map((n) => ({ titulo: `Nivel ${n.n} · ${n.nombre}`, lista: aprobadas.filter((m) => m.materia.nivel === n.n).sort((a, b) => a.materia.orden - b.materia.orden) })),
    { titulo: "Especialidades", lista: aprobadas.filter((m) => !m.materia.nivel) },
  ].filter((g) => g.lista.length);
  // (la elegida desde la lista completa entra en la fila aunque no quepa)
  const visibles = materias.length <= EN_FILA ? materias : [...materias.slice(0, EN_FILA), ...materias.slice(EN_FILA).filter((m) => m.materia.id === id)];
  const total = materias.reduce((s, m) => s + m.estrellas, 0);
  return (
    <section ref={seccion} className="mt-7 scroll-mt-[calc(var(--app-nav-h)+0.75rem)]" aria-labelledby="camino-estrellas" data-testid="camino-estrellas">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="camino-estrellas" className="ac-h-seccion">Tu camino de estrellas</h2>
          <p className="mt-0.5 text-sm leading-snug text-ac-texto-2">
            {materias.length > 1 ? "Elige una materia para ver sus prácticas. Repítelas cuando quieras: vale tu mejor intento." : "Cada práctica te da hasta 3 estrellas. Repítelas cuando quieras: vale tu mejor intento."}
          </p>
        </div>
        <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ac-casi-f px-3 py-1.5 text-[15px] font-black tabular-nums text-ac-casi-t" title="Todas tus estrellas" data-testid="camino-total">
          <Estrella llena tam={18} /> {total}
          <span className="sr-only">estrellas en total</span>
        </span>
      </div>
      {materias.length > 2 && (
        <button type="button" onClick={() => setTodas(!todas)} aria-expanded={todas} className="flex min-h-11 items-center gap-1.5 text-sm font-bold text-ac-pri-texto" data-testid="camino-ver-todas">
          {todas ? "Cerrar la lista" : `Ver todas mis materias (${materias.length})`}
          <ChevronDown className={`h-4 w-4 transition-transform ${todas ? "rotate-180" : ""}`} aria-hidden />
        </button>
      )}
      {todas ? (
        <Lista grupos={grupos} elegida={id} alElegir={elegir} />
      ) : materias.length > 1 ? (
        <div ref={fila} className={`ce-materias ${materias.length > 2 ? "" : "mt-3"}`} role="group" aria-label="Tus materias">
          {visibles.map((m) => (
            <Tarjeta key={m.materia.id} p={m} elegida={m.materia.id === id} alElegir={() => elegir(m.materia.id)} />
          ))}
        </div>
      ) : (
        // (con una sola materia no hay qué elegir: va directo su camino)
        <div className="h-4" aria-hidden />
      )}
      {!todas && <CaminoPracticas key={id} materiaId={id} previa={p.materia} />}
    </section>
  );
}
