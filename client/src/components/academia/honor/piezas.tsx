// Las piezas del cuadro de honor: mi lugar (con a quién tengo delante), el podio y los renglones de una clasificación.
import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, ChevronDown, Crown } from "lucide-react";
import { FotoPersonaje, Personaje2D, TituloPersonaje } from "@/components/academia/personaje2d";
import { Contador } from "@/components/academia/vivo";
import { filasALaVista, type AlQueSigue, type CambioPuesto } from "@shared/academia-honor";
import type { Aspecto } from "@shared/academia-personaje";
import "@/components/academia/salon/salon.css";
import "@/components/academia/mis-logros/logros.css";
import "./honor.css";

/** «Estudiante · Nivel 1 · Fundamentos de la fe» sin la primera palabra, donde todos lo son. */
export const enCorto = (estatus: string) => estatus.replace(/^Estudiante · /, "");
export const perfilDe = (userId: number) => `/academia/cuadro-de-honor/${userId}`;

/** El puesto en grande; los tres primeros, con su metal. */
export function MiPuesto({ puesto, de }: { puesto: number; de: number }) {
  return (
    <span className="ho-puesto" data-podio={puesto <= 3 ? puesto : undefined}>
      <span>
        <b><Contador texto={String(puesto)} /></b>
        <small>{`de ${de}`}</small>
      </span>
    </span>
  );
}

/** Cuánto falta para alcanzar al que va delante, con la barra de lo que ya lleva. */
export function LoQueFaltaPara({ sigue, puntos }: { sigue: AlQueSigue; puntos: number }) {
  const pct = Math.max(4, Math.min(100, Math.round((100 * puntos) / Math.max(1, puntos + sigue.faltan))));
  return (
    <>
      <p data-testid="honor-sigue">
        {sigue.faltan === 0 ? `Vas empatado con ${sigue.nombre}` : sigue.faltan === 1 ? `Te falta 1 punto para alcanzar a ${sigue.nombre}` : `Te faltan ${sigue.faltan} puntos para alcanzar a ${sigue.nombre}`}
      </p>
      <span className="lo-barra" aria-hidden><i style={{ width: `${pct}%` }} /></span>
    </>
  );
}

export type DePodio = { userId: number; puesto: number; nombre: string; puntos: number; propio: boolean; aspecto?: Aspecto | null };

/** Los tres primeros, de pie sobre su escalón (quien todavía no tiene personaje, con su inicial). */
export function Podio({ filas, testId }: { filas: DePodio[]; testId?: string }) {
  const quieto = useReducedMotion();
  // el primero en el medio; para los lectores de pantalla siguen en su orden con el número de cada uno
  const orden = [filas[1], filas[0], filas[2]].filter(Boolean);
  return (
    <ol className="ho-podio" data-testid={testId}>
      {orden.map((f, k) => {
        const alto = f === filas[0] ? 146 : 124;
        return (
          <motion.li key={f.userId} data-puesto={filas.indexOf(f) + 1} initial={quieto ? false : { opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: quieto ? 0 : 0.09 * k, type: "spring", stiffness: 210, damping: 22 }}>
            <Link href={perfilDe(f.userId)} aria-label={`Puesto ${f.puesto}: ${f.nombre}, ${f.puntos} puntos`}>
              {f === filas[0] && <Crown className="ho-corona" aria-hidden />}
              {f.aspecto ? (
                <span className="ho-podio-figura"><Personaje2D aspecto={f.aspecto} alto={alto} ancho={alto} sinFondo etiqueta="" /></span>
              ) : (
                <span className="ho-podio-figura" data-foto><FotoPersonaje aspecto={null} nombre={f.nombre} tam={f === filas[0] ? 74 : 62} /></span>
              )}
              <span className="ho-escalon">
                <b aria-hidden>{f.puesto}</b>
                <strong>{f.nombre}</strong>
                <small>{`${f.puntos} puntos`}</small>
              </span>
            </Link>
          </motion.li>
        );
      })}
    </ol>
  );
}

function Movimiento({ cambio }: { cambio?: CambioPuesto }) {
  if (cambio == null || cambio === "nuevo") return null;
  const sube = cambio > 0;
  return (
    <i data-baja={sube ? undefined : ""} aria-label={sube ? `Subió ${cambio} esta semana` : `Bajó ${-cambio} esta semana`}>
      {sube ? <ArrowUp aria-hidden /> : <ArrowDown aria-hidden />}
      <span aria-hidden>{Math.abs(cambio)}</span>
    </i>
  );
}

export type DeRenglon = { userId: number; puesto?: number; nombre: string; nivel: number; propio: boolean; aspecto?: Aspecto | null; cambio?: CambioPuesto };

/** Un estudiante en su renglón: el puesto y si subió, su foto con el nivel, su nombre y, a la derecha, su valor. */
export function Renglon({ f, detalle, valor, bajo, cero = false, testId }: { f: DeRenglon; detalle: ReactNode; valor?: ReactNode; bajo?: ReactNode; cero?: boolean; testId?: string }) {
  return (
    <li>
      <Link href={perfilDe(f.userId)} className="ho-renglon" data-propio={f.propio ? "" : undefined} data-testid={testId}>
        {f.puesto != null && (
          <span className="ho-n">
            <span>{f.puesto}</span>
            <Movimiento cambio={f.cambio} />
          </span>
        )}
        <span className="ho-foto">
          <FotoPersonaje aspecto={f.aspecto} nombre={f.nombre} tam={44} />
          <i data-nivel={Math.min(5, Math.max(1, f.nivel))} aria-label={`Nivel ${f.nivel}`}>{f.nivel}</i>
        </span>
        <span className="ho-quien">
          <strong>{f.nombre}{f.propio && <span className="ho-tu">Tú</span>}</strong>
          <TituloPersonaje aspecto={f.aspecto} className="text-[12px]" />
          <small>{detalle}</small>
        </span>
        {valor != null && <span className="ho-valor" data-cero={cero ? "" : undefined}>{valor}<small>{bajo}</small></span>}
      </Link>
    </li>
  );
}

/** Una clasificación: los primeros, mi lugar con mis vecinos y, si se pide, todos. */
export function Lista<T extends DeRenglon>({ filas, total, testId, children }: { filas: T[]; total: number; testId: string; children: (f: T) => ReactNode }) {
  const [toda, verToda] = useState(false);
  const v = filasALaVista(filas);
  const corta = !toda && v.ocultas > 0;
  return (
    <>
      <ol className="sa-tarjeta ho-lista" data-testid={testId}>
        {(corta ? v.cabeza : filas).map(children)}
        {corta && v.cerca.length > 0 && <li className="ho-salto" aria-hidden><i /><i /><i /></li>}
        {corta && v.cerca.map(children)}
      </ol>
      {corta && (
        <button type="button" className="sa-boton ho-todos" data-tono="suave" onClick={() => verToda(true)} data-testid="honor-ver-todos">
          <span>{`Ver los ${filas.length}`}</span> <ChevronDown aria-hidden />
        </button>
      )}
      {!corta && total > filas.length && <p className="sa-ayuda mt-3 text-center">{`Se muestran los primeros ${filas.length} de ${total}.`}</p>}
    </>
  );
}
