// El elenco ilustrado: el personaje vivo (Actor), su foto redonda y el compañero que eligió el alumno.
import { useEffect, useState } from "react";
import { Actor, actorVisible, medidasActor, type EncuadreActor, type PropsActor } from "./actor";
import { ELENCO, IDS_ACTORES, IDS_ANIMALES, IDS_MAESTROS, companeroGuardado, datosDe, esActor, guardarCompanero, maestroDe, poseDe, puedeEnsenar, tieneDibujo, urlPose, type FichaActor, type IdActor, type IdAnimal, type IdMaestro } from "./elenco";
import type { Pose } from "./tipos";

export { Actor, ELENCO, IDS_ACTORES, IDS_ANIMALES, IDS_MAESTROS, actorVisible, esActor, guardarCompanero, maestroDe, medidasActor, puedeEnsenar, tieneDibujo };
export type { EncuadreActor, FichaActor, IdActor, IdAnimal, IdMaestro, PropsActor, Pose };

/** El compañero que eligió el alumno en este aparato (se actualiza si lo cambia en otra parte de la página). */
export function useCompanero(): IdAnimal {
  const [id, setId] = useState<IdAnimal>(() => companeroGuardado());
  useEffect(() => {
    const f = (e: Event) => setId(((e as CustomEvent).detail as IdAnimal) ?? companeroGuardado());
    window.addEventListener("academia:companero", f);
    return () => window.removeEventListener("academia:companero", f);
  }, []);
  return id;
}

/**
 * La foto redonda de un personaje (su cara, con el color de su fondo). Mide siempre `tam`. Si todavía no tiene su
 * dibujo, se ve la llama.
 */
export function FotoActor({ id: pedido, tam = 40, pose = "reposo", className = "" }: { id: IdActor; tam?: number; pose?: Pose; className?: string }) {
  const id = actorVisible(pedido);
  const d = id ? datosDe(id) : null;
  if (!id || !d) return <span className={`inline-block rounded-full bg-[var(--ac-sup-2,#F4ECE5)] ${className}`} style={{ width: tam, height: tam }} aria-hidden />;
  const p = d.poses[pose] ? pose : poseDe(d, "reposo");
  const dp = d.poses[p]!;
  const medio = ELENCO[id].corte === "medio";
  // la cabeza ocupa el círculo: se amplía la parte de arriba de la pose (o la cara que marca su ficha, si la marca; si
  // la ficha la marca para otra pose y esta trae sus ojos, se centra en los ojos con el mismo acercamiento)
  const marcas = ELENCO[id].foto;
  const otra = marcas ? Object.values(marcas)[0] : undefined;
  const f =
    marcas?.[p] ??
    (otra && dp.ojos
      ? { x: (dp.ojos.x + dp.ojos.w / 2 - dp.px) / d.alto, y: (dp.ojos.y + dp.ojos.h * 0.8 - (dp.py - d.alto)) / d.alto, z: otra.z }
      : undefined);
  const cabeza = d.alto * (f?.z ?? (medio ? 0.62 : 0.5));
  const k = (tam * 1.05) / cabeza;
  const arriba = dp.py - d.alto;
  const izq = f ? tam / 2 - (dp.px + f.x * d.alto) * k : tam / 2 - dp.px * k;
  const sup = f ? tam / 2 - (arriba + f.y * d.alto) * k : -(arriba * k) + tam * 0.06;
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full ${className}`}
      style={{ width: tam, height: tam, background: `radial-gradient(circle at 50% 35%, #fff8, transparent 70%), ${ELENCO[id].tono}` }}
      aria-hidden
    >
      <img
        src={urlPose(id, p, dp)}
        alt=""
        draggable={false}
        decoding="async"
        loading="lazy"
        className="absolute max-w-none"
        style={{ width: dp.w * k, height: dp.h * k, left: izq, top: sup }}
      />
    </span>
  );
}
