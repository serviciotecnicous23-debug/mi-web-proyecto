/**
 * Los lugares de la ciudad a donde se va de un toque, con su foto pintada (client/public/arte-juegos/v1/lugares.webp: se arma con
 * herramientas-remodelacion/junta-lugares.py, en este mismo orden). Los usan «Ir a…» y el mapa.
 */
import { ChevronRight } from "lucide-react";
import * as P from "./ciudad/plano";
import type { CiudadWorld } from "./ciudad/mundo";

export type LugarId = Parameters<CiudadWorld["irA"]>[0];
type Lugar = {
  id: LugarId;
  nombre: string;
  /** El nombre de la chincheta del mapa. */
  corto: string;
  nota: string;
  icono: string;
  /** Dónde va su chincheta (la de la casa la pone el mapa: cada quien tiene la suya). */
  x: number;
  z: number;
  /** Su nombre va a la izquierda de la chincheta (donde abajo hay otra). */
  aUnLado?: boolean;
};

const medio = (r: readonly number[]): [number, number] => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
const [palacioX, palacioZ] = medio(P.PALACIO);
const [escuelaX, escuelaZ] = medio(P.ESCUELA);
const [camaraX, camaraZ] = medio(P.CAMARA);
const [sabiduriaX, sabiduriaZ] = medio(P.SABIDURIA);
const [monteX, monteZ] = medio(P.MONTE_ORACION);
const [patioX, patioZ] = medio(P.PATIO);

export const LUGARES: Lugar[] = [
  { id: "casa", nombre: "Mi casa", corto: "Mi casa", nota: "La puerta de tu casa", icono: "🏠", x: 0, z: 0 },
  { id: "templo", nombre: "El templo", corto: "Templo", nota: "Al pie de la escalinata", icono: "🔥", x: -5, z: 0 },
  { id: "plaza", nombre: "La plaza", corto: "Plaza", nota: "El pozo, el púlpito y el mercado", icono: "⛲", x: 56, z: -7 },
  { id: "mercado", nombre: "El mercado", corto: "Mercado", nota: "Los cuatro mercaderes: semillas, cosas para la casa, ropa y quien te compra", icono: "🛒", x: 57.5, z: 11 },
  { id: "puerta", nombre: "La puerta de la ciudad", corto: "Puerta", nota: "Los ancianos sentados a la puerta", icono: "🧓", x: 73, z: -1 },
  { id: "palacio", nombre: "El palacio del rey", corto: "Palacio", nota: "Al sur del monte", icono: "👑", x: palacioX, z: palacioZ },
  { id: "escuela", nombre: "La escuela de los profetas", corto: "Escuela", nota: "Al norte del monte", icono: "📜", x: escuelaX + 2, z: escuelaZ },
  { id: "camara", nombre: "La cámara de los sacerdotes", corto: "Cámara", nota: "Junto a la escalinata, del lado norte", icono: "🕯️", x: camaraX - 1, z: camaraZ - 2, aUnLado: true },
  { id: "sabiduria", nombre: "La casa de la sabiduría", corto: "Sabiduría", nota: "Junto a la escalinata, del lado sur: «¿Quién es sabio?»", icono: "🎓", x: sabiduriaX - 1.5, z: sabiduriaZ + 2, aUnLado: true },
  { id: "oracion", nombre: "El monte de la oración", corto: "Oración", nota: "El lugar de oración, al norte del monte del templo", icono: "🙏", x: monteX, z: monteZ },
  { id: "siervos", nombre: "La calle de los siervos", corto: "Siervos", nota: "Las casas de Azarías, Eleazar, Conanías, Isaías, Miqueas, Eliaquim y Etán: recados y chismes", icono: "👥", x: 35.5, z: 58 },
  { id: "juegos", nombre: "El patio de los juegos", corto: "Juegos", nota: "Al norte, junto al muro: los juegos de grupo y las mesas", icono: "🎲", x: patioX, z: patioZ },
];

/** La foto de un lugar (una casilla de la lámina: 4 columnas de 240×160). */
function Foto({ i, className = "" }: { i: number; className?: string }) {
  return (
    <span
      className={`tpl-foto-lugar ${className}`}
      style={{ backgroundPosition: `${((i % 4) / 3) * 100}% ${(Math.floor(i / 4) / 2) * 100}%` }}
      aria-hidden="true"
    />
  );
}

/** «Ir a…»: cada lugar con su foto, su nombre y dónde queda. */
export function ListaLugares({ onIr }: { onIr: (id: LugarId) => void }) {
  return (
    <ul className="tpl-lista">
      {LUGARES.map((l, i) => (
        <li key={l.id}>
          <button type="button" className="flex w-full items-center gap-3 p-2 pr-3 text-left" onClick={() => onIr(l.id)} data-testid={`button-ir-${l.id}`}>
            <Foto i={i} className="w-[84px] shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px] font-black leading-tight">{l.nombre}</span>
              <span className="block text-xs text-stone-500">{l.nota}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-stone-400" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Debajo del mapa: los mismos lugares, en fotos con su nombre. */
export function FotosLugares({ onIr }: { onIr: (id: LugarId) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {LUGARES.map((l, i) => (
        <button key={l.id} type="button" className="tpl-carta tpl-toca overflow-hidden text-left" onClick={() => onIr(l.id)} data-testid={`mapa-ir-${l.id}`}>
          <Foto i={i} className="w-full rounded-none" />
          <span className="block px-3 py-2 text-[14.5px] font-black leading-tight">{l.nombre}</span>
        </button>
      ))}
    </div>
  );
}
