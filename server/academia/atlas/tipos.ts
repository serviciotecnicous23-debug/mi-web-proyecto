/**
 * Cómo se escribe un mapa del atlas (26-dic-2026). Los lugares salen del diccionario (lugares.ts) y cada parada dice qué
 * pasó allí, en pocas palabras, con su cita. Las reglas están en validar.ts y docs/academia.md («El atlas bíblico»).
 */
import type { ClaseLugar, Coordenada, Encuadre, PlanoVista, RotuloVista, TrazoVista, ZonaVista } from "@shared/academia-atlas";

export type LugarDef = {
  nombre: string;
  en: Coordenada;
  /** (si no dice, «ciudad») */
  clase?: ClaseLugar;
  /** El sitio exacto se discute o es el tradicional. */
  dudoso?: true;
  /** De una pieza de un plano, lo que mide a cada lado de su punto (en grados): su nombre y su aro van por fuera de ella. */
  medio?: Coordenada;
};

/** Un punto del camino: un lugar del diccionario o una coordenada suelta (un cabo que se rodea, un paso de montaña). */
export type PuntoCamino = string | Coordenada;
export type TramoDef = { por: PuntoCamino[]; mar?: true; /** La Biblia no detalla el camino, o es el tradicional. */ aprox?: true };

export type ParadaDef = {
  titulo: string;
  texto: string;
  refs: string[];
  /** Los lugares de la parada. */
  lugares: string[];
  /** Por dónde se pasa para llegar (se nombran, sin resaltarlos). */
  depaso?: string[];
  /** Cómo se llega desde la parada anterior. */
  tramos?: TramoDef[];
  vista?: Encuadre;
  /** Los territorios del mapa que se encienden en esta parada (por su nombre). */
  zonas?: string[];
};

export type CapaDef = {
  id: string;
  nombre: string;
  resumen: string;
  vista: Encuadre;
  /** Falso: las paradas son lugares sueltos (no un recorrido). */
  ruta?: false;
  /** Historia de después de la Biblia: sus paradas pueden ir sin cita (el dato está en la lección). */
  historia?: true;
  /** Lo aproximado o discutido de esta capa, cuando no es lo mismo que en el resto del mapa (va en lugar del aviso del mapa). */
  aviso?: string;
  paradas: ParadaDef[];
};

export type MapaDef = {
  id: string;
  titulo: string;
  alt: string;
  /** Alto entre ancho en el teléfono (si no dice, 0,9). */
  proporcion?: number;
  /** Lugares que se nombran siempre. */
  anclas?: string[];
  rotulos: RotuloVista[];
  zonas?: ZonaVista[];
  trazos?: TrazoVista[];
  /** Es el plano de una ciudad o de un edificio, y no un mapa de la tierra. */
  plano?: PlanoVista;
  capas: CapaDef[];
  aviso?: string;
};
