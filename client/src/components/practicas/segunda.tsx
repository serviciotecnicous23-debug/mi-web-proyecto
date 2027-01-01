// La segunda oportunidad (31-dic, docs/academia-practicas.md): al terminar la práctica de una lección, con la nota ya
// guardada, lo que se falló vuelve para corregirlo, en otra de sus formas o en otro orden si se puede, y como mucho dos
// vueltas. Cada una la juega el mismo reproductor (`segunda`, en ./reproductor); aquí están qué se juega en ella, su
// portada y lo que queda dicho en el resultado. Nada de esto cuenta: el servidor corrige, pero no guarda nada. Se puede
// dejar cuando se quiera.
import { motion, useReducedMotion } from "motion/react";
import { CircleCheckBig, RotateCcw } from "lucide-react";
import type { IntentoVista, ParaSegunda } from "@shared/practicas";
import { DICHOS_TUTOR } from "@shared/academia-tutor";
import { iconoForma, nombreForma } from "./asi-se-juega";

/** Cómo salió cada actividad que volvió (por su lugar en la práctica): si quedó corregida. */
export type Repasadas = Record<number, boolean>;

/** Lo que necesita el reproductor para jugar una vuelta. */
export type Vuelta = {
  k: number;
  /** Si después de esta viene otra. */
  otra: boolean;
  alResponder: (n: number, corregida: boolean) => void;
  alTerminar: () => void;
};

/** La vuelta `k`, con lo que falta por corregir (null: ya no falta nada o no quedan vueltas). */
export function vueltaDe(intento: IntentoVista, segunda: ParaSegunda[] | undefined, k: number, repasadas: Repasadas = {}): { k: number; items: IntentoVista["items"] } | null {
  const items = (segunda ?? []).flatMap(({ n, vueltas }) => {
    const item = intento.items[n];
    const vista = vueltas[k - 1];
    return item && vista && !repasadas[n] ? [{ ...item, vista, pieza: vista.pieza, formato: vista.formato, hecha: false, puntaje: null }] : [];
  });
  return items.length ? { k, items } : null;
}

/** Los saludos de quien acompaña (lo demás que dice es lo de siempre). */
export const DICHOS_SEGUNDA = { inicio: DICHOS_TUTOR.inicio };

/** Antes de cada vuelta: qué vuelve, y que la nota ya no se mueve. */
export function PortadaSegunda({ k, items }: { k: number; items: IntentoVista["items"] }) {
  const quieto = useReducedMotion();
  const n = items.length;
  return (
    <motion.div initial={quieto ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center pt-1" data-testid="portada-segunda">
      <span className="ac-chip !text-ac-pri-texto">
        <RotateCcw className="w-4 h-4" aria-hidden /> Segunda oportunidad
      </span>
      <h2 className="mt-3 ac-h-pantalla text-balance">{k === 1 ? "Vamos a repasar lo que faltó" : "Una vuelta más"}</h2>
      <p className="mt-2 ac-texto text-ac-texto-2 max-w-md mx-auto text-balance">
        {k === 1
          ? n === 1
            ? "Vuelve 1 actividad para que la corrijas."
            : `Vuelven ${n} actividades para que las corrijas.`
          : n === 1
            ? "Queda 1 actividad por corregir. Es la última vuelta."
            : `Quedan ${n} actividades por corregir. Es la última vuelta.`}
      </p>
      <ul className="mt-4 flex flex-wrap justify-center gap-2">
        {items.map((it) => {
          const Icono = iconoForma(it.vista);
          return (
            <li key={it.n} className="w-9 h-9 rounded-full bg-ac-pri-suave text-ac-pri-texto ring-1 ring-ac-borde-f flex items-center justify-center" title={nombreForma(it.vista)}>
              <Icono className="w-4 h-4" aria-hidden />
              <span className="sr-only">{nombreForma(it.vista)}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 mx-auto max-w-sm ac-tarjeta px-4 py-3.5 text-left flex items-start gap-3">
        <CircleCheckBig className="w-6 h-6 shrink-0 text-ac-bien-t" aria-hidden />
        <div>
          <p className="ac-h-tarjeta">Tu nota ya está guardada</p>
          <p className="mt-0.5 text-[14px] leading-[20px] text-ac-texto-2">Es la de tus primeras respuestas. Este repaso es solo para aprender: no cambia tu nota, tus puntos, tus estrellas ni tu racha.</p>
        </div>
      </div>
    </motion.div>
  );
}

/** En el resultado, junto a la nota: lo que corrigió en su segunda oportunidad (si no la hizo, nada). */
export function LoCorregido({ de, repasadas }: { de: number; repasadas: Repasadas }) {
  const salieron = Object.values(repasadas);
  const n = salieron.filter(Boolean).length;
  if (!salieron.length) return null;
  return (
    <div className={`mt-3 mx-auto max-w-sm rounded-2xl px-3.5 py-2.5 text-left flex items-start gap-2.5 ${n ? "bg-ac-bien-f text-ac-bien-t" : "bg-ac-pri-suave text-ac-pri-texto"}`} data-testid="resultado-segunda">
      <CircleCheckBig className="w-5 h-5 mt-px shrink-0" aria-hidden />
      <p className="text-[14px] leading-[20px]">
        <b className="block">{!n ? "Repasaste lo que faltó: así se aprende." : n >= de ? "¡Corregiste todo lo que faltó!" : `Corregiste ${n} de ${de} en tu segunda oportunidad.`}</b>
        <span className="text-ac-texto-2">Tu nota es la de tus primeras respuestas.</span>
      </p>
    </div>
  );
}
