// «Mis materias» en el salón (22-dic-2026, pedido de Luis: «que las materias estén a la vista… dónde inscribirse, el
// resumen, lo que vas a ver»): el nivel en que va, con para qué lo prepara y lo que recibe, y cada materia con su
// resumen y su botón (inscribirme, empezar, seguir). Lo aprobado queda plegado con sus notas.
import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Award, CheckCircle2, ChevronDown, Compass, Layers, Search, Timer } from "lucide-react";
import type { AcademiaEstado, MateriaResumen } from "@shared/academia-base";
import { useMateria } from "@/components/academia/api";
import { BuscarAcademia } from "@/components/academia/buscar-academia";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { FichaMateria } from "@/components/academia/materia-a-la-vista";
import { IrAlPaso, useRutaMateria } from "@/components/academia/ruta-materia";
import { PartesNota } from "@/components/academia/tu-nota";
import { BarraAvance, NotaMedalla } from "@/components/academia/ui";
import { nivelActual } from "@/components/academia/salon/mapa-niveles";

/** Una materia empezada: su avance, lo que toca, lo demás que ya puede hacer y las partes de su nota. */
function FichaEnCurso({ m, numero, principal, lugar }: { m: MateriaResumen; numero: number; /** Ya está en la tarjeta de arriba. */ principal: boolean; lugar?: string }) {
  const d = useMateria(m.id).data;
  const ruta = useRutaMateria(m.id);
  const paso = ruta?.siguiente ?? null;
  const hechas = d ? d.materia.lecciones.filter((l) => l.completada).length : m.hechas;
  const total = d?.materia.lecciones.length ?? m.lecciones;
  const leccion = d?.materia.lecciones.find((l) => !l.completada);
  // (sin lecciones terminadas todavía no hay nota ni nada más que ofrecer: solo su primera lección)
  const otros = !principal && hechas > 0 && ruta ? ruta.pasos.filter((p) => p.estado === "abierto" && p !== paso && p.clave !== "lecciones" && p.boton && p.href) : [];
  return (
    <FichaMateria
      m={m}
      numero={numero}
      datos={false}
      estado={<span className="campus-estado" data-tono="curso">{lugar ? <><span>{lugar}</span> · <span>En curso</span></> : "En curso"}</span>}
      accion={
        <IrAlPaso href={paso?.href ?? (leccion ? `/academia/leccion/${leccion.id}` : `/academia/materia/${m.id}`)} className="campus-inscribir" testId={`materia-seguir-${m.id}`}>
          {hechas ? "Seguir" : "Empezar"} <ArrowRight aria-hidden />
        </IrAlPaso>
      }
    >
      <div className="mt-3 space-y-2">
        <BarraAvance valor={hechas} de={total} etiqueta={`${hechas} de ${total} lecciones`} />
        {paso && !principal && (
          <p className="text-sm" data-testid="salon-materia-sigue">
            <span className="text-muted-foreground">Te toca:</span> <span className="font-semibold">{paso.clave === "lecciones" && leccion ? leccion.titulo : paso.titulo}</span>
          </p>
        )}
        {otros.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {otros.map((p) => (
              <li key={p.clave}>
                <IrAlPaso href={p.href!} className="campus-chip" testId={`materia-tambien-${p.clave}`}>{p.boton}</IrAlPaso>
              </li>
            ))}
          </ul>
        )}
        {d && !principal && hechas > 0 && <PartesNota d={d} />}
      </div>
    </FichaMateria>
  );
}

/** Las materias aprobadas, plegadas: cada una con su nota. */
function Aprobadas({ materias }: { materias: MateriaResumen[] }) {
  const [abierta, setAbierta] = useState(false);
  if (!materias.length) return null;
  const conNota = materias.filter((m) => m.nota != null);
  const promedio = conNota.length ? Math.round(conNota.reduce((s, m) => s + (m.nota ?? 0), 0) / conNota.length) : null;
  return (
    <div className="glass-card mt-3" data-testid="salon-aprobadas">
      <button type="button" onClick={() => setAbierta((a) => !a)} aria-expanded={abierta} className="w-full flex items-center gap-3 p-4 text-left">
        <CheckCircle2 className="w-5 h-5 text-ac-bien-b shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="block font-semibold">{materias.length === 1 ? "1 materia aprobada" : `${materias.length} materias aprobadas`}</span>
          {promedio != null && <span className="block text-xs text-muted-foreground">Tu promedio: {promedio}</span>}
        </span>
        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${abierta ? "rotate-180" : ""}`} />
      </button>
      {abierta && (
        <ul className="px-4 pb-3 divide-y divide-border/60">
          {materias.map((m) => (
            <li key={m.id}>
              <Link href={`/academia/materia/${m.id}`} className="flex items-center gap-3 py-2.5 group">
                <span className="flex-1 min-w-0 text-sm font-medium leading-snug group-hover:underline">{m.titulo}</span>
                {m.nota != null ? <NotaMedalla nota={m.nota} medalla={m.medalla} /> : <span className="text-xs text-muted-foreground">Convalidada</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** `diagnostico`: todavía no ha hecho la prueba que le dice por dónde empezar. */
export function MisMaterias({ e, diagnostico }: { e: AcademiaEstado; diagnostico: boolean }) {
  const { inscribir, ocupada } = useInscribirme();
  const nivel = nivelActual(e);
  const c = e.continuar;
  const todas = [
    ...e.niveles.flatMap((n) => n.materias.map((m) => ({ m, lugar: `Nivel ${n.n}` }))),
    ...e.especialidades.flatMap((x) => x.materias.map((m) => ({ m, lugar: x.nombre }))),
  ];
  // las que lleva fuera del nivel en que va (una especialidad, una electiva), primero; después, las del nivel en su orden
  const deOtraParte = todas.filter(({ m }) => m.estado === "en-curso" && !nivel?.materias.some((x) => x.id === m.id));
  const aprobadas = todas.filter(({ m }) => m.estado === "aprobada").map(({ m }) => m);
  const porHacer = nivel ? nivel.materias.map((m, i) => ({ m, numero: i + 1 })).filter(({ m }) => m.estado !== "aprobada") : [];
  const aprobadasNivel = nivel ? nivel.materias.length - porHacer.length : 0;
  return (
    <div data-testid="mis-materias">
      <BuscarAcademia id="salon-buscar" />

      {deOtraParte.length > 0 && (
        <ul className="campus-lista mt-3">
          {deOtraParte.map(({ m, lugar }, i) => (
            <FichaEnCurso key={m.id} m={m} numero={i + 1} lugar={lugar} principal={m.id === c?.materiaId} />
          ))}
        </ul>
      )}

      {nivel && (
        <div className="campus-meta" data-testid="salon-nivel-actual">
          <p className="campus-antetitulo"><Layers aria-hidden /> <span>{`Nivel ${nivel.n}`}</span> · <span>{nivel.para}</span></p>
          <h3>{nivel.nombre}</h3>
          <p className="campus-resumen">{nivel.descripcion}</p>
          <ul className="campus-datos">
            <li><Award aria-hidden /> <span>{nivel.recibe}</span></li>
            <li><Timer aria-hidden /> <span>{nivel.ritmo}</span></li>
          </ul>
          <div className="mt-3">
            <BarraAvance valor={aprobadasNivel} de={nivel.materias.length} etiqueta={`${aprobadasNivel} de ${nivel.materias.length} materias aprobadas`} />
          </div>
          <Link href={`/academia/nivel/${nivel.n}`} className="campus-enlace" data-testid="salon-ver-nivel">
            Ver lo que pide este nivel <ArrowRight aria-hidden />
          </Link>
        </div>
      )}

      {porHacer.length > 0 && (
        <ul className="campus-lista mt-3" aria-label="Las materias del nivel" data-testid="salon-lista-materias">
          {porHacer.map(({ m, numero }) => {
            if (m.estado === "en-curso") return <FichaEnCurso key={m.id} m={m} numero={numero} principal={m.id === c?.materiaId} />;
            if (m.estado === "en-preparacion") {
              return <FichaMateria key={m.id} m={m} numero={numero} apagada estado={<span className="campus-estado">En preparación</span>} />;
            }
            const sugerida = !!c?.inscribirse && m.id === c.materiaId;
            return (
              <FichaMateria
                key={m.id}
                m={m}
                numero={numero}
                estado={sugerida ? <span className="campus-estado" data-tono="sugerida">Te toca esta</span> : undefined}
                accion={
                  <button type="button" className="campus-inscribir" onClick={() => void inscribir(m, false)} disabled={!!ocupada} data-testid={`materia-inscribirme-${m.id}`}>
                    {ocupada === m.id ? "Inscribiendo…" : "Inscribirme"}
                  </button>
                }
              />
            );
          })}
        </ul>
      )}

      <Aprobadas materias={aprobadas} />

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        <Link href="/academia/catalogo" className="campus-enlace" data-testid="salon-ver-catalogo">
          <Search aria-hidden /> Ver todas las materias de la academia
        </Link>
        {diagnostico && !aprobadas.length && (
          <Link href="/academia/diagnostico" className="campus-enlace" data-testid="salon-diagnostico">
            <Compass aria-hidden /> ¿No sabes por cuál empezar? Haz la prueba diagnóstica
          </Link>
        )}
      </div>
    </div>
  );
}
