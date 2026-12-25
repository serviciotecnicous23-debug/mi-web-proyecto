// Las especialidades (24-dic-2026, pedido de Luis: «que todas las personas, después del primer nivel, puedan acceder a las
// especialidades que quieran… las que requieran un nivel de por medio, con su respectivo bloqueo»; con su color desde el
// 25-dic): cada una en su pieza, que dice si ya se puede estudiar o qué la abre. Tocarla abre su página, con sus
// materias, su botón «Inscribirme» o su candado, y su trabajo final.
import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight, BookOpenText, Blocks, CheckCircle2, ClipboardList, Flame, HandHeart, HeartHandshake, House, Layers, LifeBuoy, Lock, LockOpen, Globe2, Music, Radio, Sunrise,
  type LucideIcon,
} from "lucide-react";
import type { AcademiaEstado, EspecialidadId, MateriaResumen } from "@shared/academia-base";
import { estaInscrito } from "@/components/academia/boton-materia";
import { FilaDelPlan, nivelHecho, nivelQueFalta } from "@/components/academia/plan/fila-materia";
import { Tramos } from "@/components/academia/salon/piezas";
import "./plan.css";

type Especialidad = AcademiaEstado["especialidades"][number];

const ICONO: Record<EspecialidadId, LucideIcon> = {
  "evangelismo-misiones": Globe2,
  pastoral: HeartHandshake,
  alabanza: Music,
  ninez: Blocks,
  juventud: Flame,
  "familia-consejeria": House,
  intercesion: Sunrise,
  comunicaciones: Radio,
  capellania: LifeBuoy,
  "biblicos-avanzados": BookOpenText,
  "liderazgo-administracion": ClipboardList,
  "obra-social": HandHeart,
};

/** Su ícono, con el color de la especialidad (lo pone `data-esp` en la pieza o en la página). */
export function IconoEspecialidad({ id }: { id: EspecialidadId }) {
  const I = ICONO[id] ?? Layers;
  return <span className="pl-icono" data-esp={id} aria-hidden><I /></span>;
}

/** Lo primero que se lee: si ya puede inscribirse o qué le falta. */
export function AccesoEspecialidades({ e }: { e: AcademiaEstado }) {
  const hecho = nivelHecho(e);
  const uno = e.niveles.find((n) => n.n === 1);
  if (hecho >= 1) {
    return (
      <div className="pl-acceso" data-abierto data-testid="especialidades-acceso">
        <i aria-hidden><LockOpen /></i>
        <div>
          <strong>Ya puedes estudiar las que quieras</strong>
          <p>
            <span>Abre una, toca «Inscribirme» en la materia que prefieras y empieza hoy mismo.</span>{" "}
            {hecho < 3 && <span>Las materias avanzadas se abren al completar el Nivel 3.</span>}
          </p>
        </div>
      </div>
    );
  }
  const aprobadas = uno?.materias.filter((m) => m.estado === "aprobada").length ?? 0;
  return (
    <div className="pl-acceso" data-testid="especialidades-acceso">
      <i aria-hidden><Lock /></i>
      <div>
        <strong>Se abren al completar el Nivel 1</strong>
        <p>Desde ese día te inscribes en las que quieras, sin esperar a nadie. Mientras, mira cuál va con tu llamado.</p>
        {uno && estaInscrito(e) && (
          <div data-nivel={1}>
            <Tramos hechos={aprobadas} de={uno.materias.length} etiqueta={`${aprobadas} de ${uno.materias.length} materias aprobadas del Nivel 1`}>{`${aprobadas} de ${uno.materias.length}`}</Tramos>
            <Link href="/academia/nivel/1" className="sa-boton" data-tono="suave" data-testid="especialidades-lo-que-falta"><span>Ver lo que me falta</span> <ArrowRight aria-hidden /></Link>
          </div>
        )}
      </div>
    </div>
  );
}

function PiezaEspecialidad({ e, esp }: { e: AcademiaEstado; esp: Especialidad }) {
  const total = esp.materias.length;
  const aprobadas = esp.materias.filter((m) => m.estado === "aprobada").length;
  const empezada = aprobadas > 0 || esp.materias.some((m) => m.estado === "en-curso");
  const puede = esp.materias.filter((m) => m.estado === "disponible" && !nivelQueFalta(e, m)).length;
  const cerrada = !empezada && !puede;
  const pide = Math.min(...esp.materias.map((m) => nivelQueFalta(e, m) ?? 0));
  return (
    <li>
      <Link href={`/academia/especialidad/${esp.id}`} className="pl-esp" data-esp={esp.id} data-cerrada={cerrada || undefined} data-testid={`especialidad-${esp.id}`}>
        <span className="pl-esp-arriba">
          <IconoEspecialidad id={esp.id} />
          {empezada && <span className="sa-chip" data-tono="niv">{aprobadas === total ? <CheckCircle2 aria-hidden /> : null}<span>{aprobadas === total ? "Aprobada" : "En curso"}</span></span>}
        </span>
        <strong>{esp.nombre}</strong>
        {empezada ? (
          <>
            <span className="pl-esp-d" data-tono="curso">{`${aprobadas} de ${total} aprobadas`}</span>
            <Tramos hechos={aprobadas} de={total} etiqueta={`${aprobadas} de ${total} materias aprobadas`} />
          </>
        ) : cerrada ? (
          <span className="pl-esp-d"><Lock aria-hidden /> <span>{`Se abre con el Nivel ${pide}`}</span></span>
        ) : (
          <span className="pl-esp-d" data-tono="abierta"><LockOpen aria-hidden /> <span>{puede === total ? `${total} materias abiertas` : `${puede} de ${total} abiertas`}</span></span>
        )}
      </Link>
    </li>
  );
}

/** Todas las especialidades: primero las que ya empezó; después, en el orden del plan. */
export function ListaEspecialidades({ e }: { e: AcademiaEstado }) {
  const empezada = (x: Especialidad) => x.materias.some((m) => m.estado === "en-curso" || m.estado === "aprobada");
  const orden = [...e.especialidades.filter(empezada), ...e.especialidades.filter((x) => !empezada(x))];
  return (
    <div className="sa" data-testid="lista-especialidades">
      <AccesoEspecialidades e={e} />
      <ul className="pl-esps">
        {orden.map((esp) => <PiezaEspecialidad key={esp.id} e={e} esp={esp} />)}
      </ul>
    </div>
  );
}

/** Las materias de una especialidad: primero las que ya puede estudiar, con su botón; después, las que piden un nivel. */
export function MateriasEspecialidad({ e, materias }: { e: AcademiaEstado; materias: MateriaResumen[] }) {
  const [vista, setVista] = useState<string | null>(null);
  const conNumero = materias.map((m, i) => ({ m, numero: i + 1, falta: m.estado === "disponible" ? nivelQueFalta(e, m) ?? 0 : 0 }));
  const grupos = [0, 1, 2, 3, 4].map((falta) => ({ falta, lista: conNumero.filter((x) => x.falta === falta) })).filter((g) => g.lista.length);
  return (
    <div data-testid="especialidad-materias">
      {grupos.map(({ falta, lista }) => (
        <div key={falta} data-testid={falta ? `materias-piden-${falta}` : "materias-abiertas"}>
          {(grupos.length > 1 || falta > 0) && (
            <p className="pl-grupo" data-cerrada={!!falta || undefined}>
              {falta ? <Lock aria-hidden /> : <LockOpen aria-hidden />}
              <span>{falta ? `Se abren al completar el Nivel ${falta}` : "Ya puedes estudiarlas"}</span>
            </p>
          )}
          <ul className="sa-tarjeta sa-lista">
            {lista.map(({ m, numero }) => (
              <FilaDelPlan key={m.id} e={e} m={m} numero={numero} yaDicho abierta={vista === m.id} alAbrir={() => setVista((v) => (v === m.id ? null : m.id))} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
