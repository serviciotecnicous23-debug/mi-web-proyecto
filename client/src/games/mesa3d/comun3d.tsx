/** Los botones que llevan todas las mesas en 3D: cómo se mira, de quién es el turno y la gente que juega. */
import type { ReactNode } from "react";
import type { PantallaMesaProps } from "../templo/mesa";
import { Cara, sinRobot } from "../templo/mesa/vida";

/** 3D o desde arriba. */
export function Vista3D({ cenital, pon, plana = "Superior" }: { cenital: boolean; pon: (v: boolean) => void; plana?: string }) {
  return (
    <span className="m3-vista" role="group" aria-label="Cómo ver la mesa">
      <button type="button" aria-pressed={!cenital} onClick={() => pon(false)}>3D</button>
      <button type="button" aria-pressed={cenital} onClick={() => pon(true)} data-testid="mesa-cenital">{plana}</button>
    </span>
  );
}

/** El nombre de una persona no se traduce, pero «Tú» sí. */
export function Nombre({ de }: { de: string }) {
  const n = sinRobot(de);
  return n === "Tú" ? <>Tú</> : <span translate="no">{n}</span>;
}

/** De quién es el turno (o lo que hay que hacer). */
export function Turno({ asientos, juegan, miAsiento, mio, fin }: Pick<PantallaMesaProps, "asientos" | "juegan" | "miAsiento"> & { mio: ReactNode; fin?: boolean }) {
  if (fin) return <span className="m3-turno" data-espera>Fin de la partida</span>;
  const yo = miAsiento !== null && juegan.includes(miAsiento), a = asientos[juegan[0]];
  if (yo) return <span className="m3-turno">{mio}</span>;
  return <span className="m3-turno" data-espera>Juega {a && <b><Nombre de={a.nombre} /></b>}</span>;
}

/** La placa de un jugador en las mesas de dos: el de enfrente arriba y tú abajo. */
export function Placa3D({ a, asientos, juegan, miAsiento, fin, arriba, ficha, detalle }: Pick<PantallaMesaProps, "asientos" | "juegan" | "miAsiento"> & { a: number; fin?: boolean; arriba?: boolean; ficha: string; detalle: ReactNode }) {
  const q = asientos[a], juega = juegan.includes(a);
  return (
    <div className="m3-placa m3-lado" data-juega={juega || undefined} data-testid={`mesa-asiento-${a}`} {...(arriba ? { "data-orilla": "arriba" } : {})}>
      <Cara nombre={q?.nombre ?? ""} n={a} tam={42} />
      <span>
        <b><Nombre de={q?.nombre ?? ""} /></b>
        <small><i className="m3-suya" style={{ background: ficha }} aria-hidden="true" /> {detalle}</small>
      </span>
      {juega && !fin && <em>{a === miAsiento ? "Te toca" : q?.bot ? "Pensando…" : "Su turno"}</em>}
    </div>
  );
}

/** Los que juegan, en una fila: la cara con su color, el nombre y cómo va. */
export function Gente({ asientos, juegan, color, detalle }: Pick<PantallaMesaProps, "asientos" | "juegan"> & { color: (a: number) => string; detalle: (a: number) => ReactNode }) {
  return (
    <div className="m3-corren m3-lado" data-orilla="arriba" data-son={asientos.length}>
      {asientos.map((a) => (
        <div key={a.n} data-juega={juegan.includes(a.n) || undefined} style={{ "--suyo": color(a.n) } as React.CSSProperties} data-testid={`mesa-asiento-${a.n}`}>
          <Cara nombre={a.nombre} n={a.n} tam={38} />
          <span><b><Nombre de={a.nombre} /></b><small>{detalle(a.n)}</small></span>
        </div>
      ))}
    </div>
  );
}
