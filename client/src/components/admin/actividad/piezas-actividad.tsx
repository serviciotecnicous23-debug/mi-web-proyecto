// Cómo se dice y se dibuja la actividad de una persona: su renglón (con el tiempo, la hora en que entró y salió, y dónde
// estuvo), quién está en la página ahora y los aparatos.
import { Monitor, Smartphone, Tablet, type LucideIcon } from "lucide-react";
import { FotoDeCuenta } from "@/components/admin/personas-piezas";
import { desdeLas, detalleDe, partesEnOrden, suNombre, type EnLinea, type PersonaActiva } from "@shared/actividad";
import { APARATOS, nombreDeParte, tiempoDe, type AparatoRato, type Partes } from "@shared/ratos";
import "./actividad.css";

const ICONO: Record<AparatoRato, LucideIcon> = { app: Smartphone, telefono: Smartphone, tableta: Tablet, computadora: Monitor };
/** Desde qué aparato entró, con su icono y su nombre. */
export function DesdeAparato({ a }: { a: AparatoRato }) {
  const Icono = ICONO[a];
  return <span className="ra-aparato"><Icono aria-hidden="true" />{APARATOS[a]}</span>;
}

/** Dónde estuvo, de más a menos tiempo: «Academia 32 min», «Biblioteca 10 min». Si fue una sola parte, sin repetir el tiempo. */
export function DondeEstuvo({ partes, cuantasPartes = 4 }: { partes: Partes; cuantasPartes?: number }) {
  const orden = partesEnOrden(partes);
  return <>{orden.slice(0, cuantasPartes).map(([parte, s]) => <span key={parte}>{nombreDeParte(parte)}{orden.length > 1 && <b>{` ${tiempoDe(s)}`}</b>}</span>)}</>;
}

/** Una persona: tocarla abre todo lo suyo. */
export function FilaActiva({ p, unDia, tope, sigue = false, conUltima, todoMedido, alVer }: {
  p: PersonaActiva; unDia: boolean;
  /** El tiempo de quien más estuvo, para la barra (0: nadie tiene tiempo medido, y no hay barras). */
  tope: number;
  /** Está en la página ahora. */
  sigue?: boolean;
  /** Se están viendo por lo más reciente. */
  conUltima?: boolean;
  /** `false`: en esas fechas hay días de antes de que se midiera el tiempo. */
  todoMedido?: boolean;
  alVer: (id: number) => void;
}) {
  const nombre = suNombre(p);
  const tiempo = p.segundos ? tiempoDe(p.segundos) : "";
  const detalle = detalleDe(p, unDia, { sigue, conUltima, todoMedido });
  return (
    <li className="pa-fila" data-testid={`activa-${p.id}`}>
      <button type="button" className="pa-toque" onClick={() => alVer(p.id)} aria-label={`${nombre}: ${[tiempo, detalle, sigue ? "está en la página ahora" : ""].filter(Boolean).join(", ")}. Ver su actividad`} />
      <div className="ps-renglon ra-renglon">
        <span className="ra-foto" data-ahora={sigue ? "" : undefined}><FotoDeCuenta u={p} /></span>
        <span className="pa-quien">
          <span className="mi-linea"><span className="pa-nombre">{nombre}</span><b className="ra-tiempo" data-nada={!tiempo || undefined}>{tiempo || "—"}</b></span>
          <span className="pa-pie">{detalle}</span>
          {tope > 0 && <span className="pa-barra" aria-hidden="true"><span style={{ width: `${p.segundos ? Math.max(1.5, (100 * p.segundos) / tope) : 0}%` }} /></span>}
        </span>
        <span className="ra-mas"><span>{p.segundos ? <DondeEstuvo partes={p.partes} cuantasPartes={3} /> : "Sin tiempo medido"}</span><span>{p.aparatos.map((x) => <DesdeAparato key={x} a={x} />)}</span></span>
      </div>
    </li>
  );
}

/** Quién está en la página en este momento, y en qué parte. */
export function EnLaPaginaAhora({ gente, alVer }: { gente: readonly EnLinea[]; alVer: (id: number) => void }) {
  const n = gente.length;
  return (
    <section className="ps-tarjeta ra-ahora" aria-label="Quién está en la página ahora" data-testid="en-linea">
      <h3 data-hay={n > 0 || undefined}><i aria-hidden="true" />{n === 0 ? "Nadie está en la página con su cuenta ahora mismo" : n === 1 ? "1 persona en la página ahora" : `${n} personas en la página ahora`}</h3>
      {n > 0 && (
        <ul>
          {gente.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => alVer(p.id)} data-testid={`en-linea-${p.id}`}>
                <FotoDeCuenta u={p} tam={36} />
                <span><b>{suNombre(p)}</b><small>{`${nombreDeParte(p.parte)} · ${desdeLas(p.desde)}`}</small></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
