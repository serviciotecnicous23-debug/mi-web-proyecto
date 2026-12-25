// Los pasos para aprobar una materia, en una fila que se toca (25-dic-2026). Cada uno responde: cómo va, qué le falta y
// un botón para hacerlo. Lo cerrado también: dice qué lo abre y lleva a lo que toca primero (como las paradas del camino
// de estrellas, que a Luis le gustó). Los pasos los arma shared/academia-ruta.ts con lo que decidió el servidor.
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Check, CheckCircle2, ChevronDown, Circle, CircleDashed, Lock, PlayCircle } from "lucide-react";
import type { MateriaDetalle } from "@shared/academia-base";
import type { ClavePaso, PasoRuta, RutaMateria } from "@shared/academia-ruta";
import { ICONO_PASO, IrAlPaso } from "@/components/academia/ruta-materia";
import { MetasDelExamen } from "@/components/academia/salon/nota-barra";

const CORTO: Record<ClavePaso, string> = {
  lecciones: "Lecciones",
  practicas: "Prácticas",
  final: "Final",
  versiculo: "Versículo",
  minis: "Mini pruebas",
  breve: "Escrito",
  examen: "Examen",
};

/**
 * Las lecciones de la materia, en renglones que se abren al tocarlos. Con `corta`, solo las que están cerca de la que
 * toca (con un botón para verlas todas): en una materia de nueve, la lista entera taparía lo demás.
 */
export function LeccionesDeMateria({ d, corta = false, conToca = true, practica = -1 }: {
  d: MateriaDetalle;
  corta?: boolean;
  /** false: antes toca otra cosa (una práctica, el versículo). */
  conToca?: boolean;
  /** El lugar de la lección terminada a la que le falta su práctica (−1: ninguna). */
  practica?: number;
}) {
  const [todas, setTodas] = useState(false);
  const lista = d.materia.lecciones;
  const actual = lista.findIndex((l) => !l.completada);
  const cerca = practica >= 0 ? practica : actual < 0 ? lista.length : actual;
  const cabe = 5;
  const entera = !corta || todas || lista.length <= cabe;
  const desde = entera ? 0 : Math.min(Math.max(0, cerca - 1), lista.length - (cabe - 1));
  const visibles = entera ? lista : lista.slice(desde, desde + cabe - 1);
  return (
    <div data-guia="lecciones" data-testid="materia-lecciones">
      <ol className="sa-lecciones" start={desde + 1}>
        {visibles.map((l, k) => {
          const i = desde + k;
          const toca = conToca && i === actual;
          return (
            <li key={l.id} data-toca={toca || i === practica || undefined} data-hecha={l.completada || undefined}>
              <Link href={`/academia/leccion/${l.id}`}>
                {l.completada ? (
                  <CheckCircle2 className="text-ac-bien-b" aria-label="Terminada" />
                ) : toca ? (
                  <PlayCircle className="text-ac-casi-b" aria-hidden />
                ) : (
                  <Circle className="text-ac-borde-f" aria-hidden />
                )}
                <span className="flex-1 min-w-0"><span>{i + 1}.</span> <span>{l.titulo}</span></span>
                {toca ? <span className="sa-toca">Te toca</span> : i === practica ? <span className="sa-toca">Falta su práctica</span> : <small>{`${l.minutos} min`}</small>}
              </Link>
            </li>
          );
        })}
      </ol>
      {corta && lista.length > cabe && (
        <button type="button" className="campus-mas" onClick={() => setTodas((t) => !t)} aria-expanded={todas} data-testid="materia-ver-lecciones">
          {todas ? "Ver menos" : `Ver las ${lista.length} lecciones`} <ChevronDown className={todas ? "rotate-180" : ""} aria-hidden />
        </button>
      )}
    </div>
  );
}

/** Lo que se ve de un paso al tocarlo. */
function DePaso({ p, ruta, d, practica }: { p: PasoRuta; ruta: RutaMateria; d: MateriaDetalle; practica: number }) {
  const toca = ruta.siguiente;
  const cerrado = p.estado === "cerrado";
  return (
    <>
      <h3>{p.titulo}</h3>
      <p>{p.detalle}</p>
      {!!p.faltan?.length && (
        <ul className="sa-faltan" data-testid={`ruta-faltan-${p.clave}`}>
          {p.faltan.map((f) => (
            <li key={f}><CircleDashed aria-hidden /> <span>{f}</span></li>
          ))}
        </ul>
      )}
      {p.clave === "examen" && <div className="mt-2.5 empty:hidden"><MetasDelExamen d={d} /></div>}
      {p.clave === "lecciones" ? (
        <LeccionesDeMateria d={d} corta conToca={!toca || toca.clave === "lecciones"} practica={practica} />
      ) : p.boton && p.href ? (
        <IrAlPaso href={p.href} className="sa-boton" testId={`paso-hacer-${p.clave}`}>
          <span>{p.boton}</span> <ArrowRight aria-hidden />
        </IrAlPaso>
      ) : cerrado && toca?.href && toca.boton ? (
        // lo cerrado lleva a lo que lo abre
        <IrAlPaso href={toca.href} className="sa-boton" testId={`paso-antes-${p.clave}`}>
          <span>{toca.boton}</span> <ArrowRight aria-hidden />
        </IrAlPaso>
      ) : p.href ? (
        <IrAlPaso href={p.href} className="sa-boton" testId={`paso-ver-${p.clave}`}>
          <span>{p.clave === "practicas" || p.clave === "final" ? "Repetir y ganar más" : p.clave === "examen" ? "Ver mi examen" : "Volver a verlo"}</span> <ArrowRight aria-hidden />
        </IrAlPaso>
      ) : null}
    </>
  );
}

export function PasosMateria({ d, ruta, practica = -1 }: { d: MateriaDetalle; ruta: RutaMateria; practica?: number }) {
  const toca = ruta.siguiente?.clave ?? ruta.pasos[0]?.clave;
  // mientras no toque otro, se ve el que le toca (y cambia solo cuando lo termina)
  const [elegido, setElegido] = useState<ClavePaso | null>(null);
  const viendo = ruta.pasos.find((p) => p.clave === (elegido ?? toca)) ?? ruta.pasos[0];
  const base = useId();
  const fila = useRef<HTMLDivElement>(null);
  // en una materia con siete pasos, el que toca queda a la vista
  useEffect(() => {
    const f = fila.current;
    const b = f?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (f && b && f.scrollWidth > f.clientWidth) f.scrollTo({ left: b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2, behavior: elegido ? "smooth" : "auto" });
  }, [viendo?.clave, elegido]);
  if (!viendo) return null;
  const mover = (k: number) => {
    const i = (ruta.pasos.indexOf(viendo) + k + ruta.pasos.length) % ruta.pasos.length;
    setElegido(ruta.pasos[i].clave);
    fila.current?.querySelectorAll<HTMLElement>('[role="tab"]')[i]?.focus();
  };
  return (
    <div data-guia="pasos" data-testid="salon-pasos">
      <div
        ref={fila}
        className="sa-pasos"
        role="tablist"
        aria-label="Los pasos de la materia"
        onKeyDown={(ev) => {
          if (ev.key === "ArrowRight") mover(1);
          else if (ev.key === "ArrowLeft") mover(-1);
          else return;
          ev.preventDefault();
        }}
      >
        {ruta.pasos.map((p) => {
          const Icono = ICONO_PASO[p.clave];
          const es = p.clave === viendo.clave;
          return (
            <button
              key={p.clave}
              type="button"
              role="tab"
              id={`${base}-${p.clave}`}
              aria-selected={es}
              aria-controls={`${base}-panel`}
              tabIndex={es ? 0 : -1}
              className="sa-paso"
              data-estado={p.estado}
              data-toca={p.clave === ruta.siguiente?.clave || undefined}
              onClick={() => setElegido(p.clave)}
              data-testid={`paso-${p.clave}`}
            >
              <i>{p.estado === "hecho" ? <Check strokeWidth={3} aria-hidden /> : p.estado === "cerrado" ? <Lock aria-hidden /> : <Icono aria-hidden />}</i>
              <span>{CORTO[p.clave]}</span>
              <span className="sr-only">{p.estado === "hecho" ? "Hecho" : p.estado === "cerrado" ? "Cerrado" : "Abierto"}</span>
            </button>
          );
        })}
      </div>
      <div className="sa-paso-panel" role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-${viendo.clave}`} data-testid="salon-paso-panel" data-paso-visto={viendo.clave}>
        <DePaso key={viendo.clave} p={viendo} ruta={ruta} d={d} practica={practica} />
      </div>
    </div>
  );
}
