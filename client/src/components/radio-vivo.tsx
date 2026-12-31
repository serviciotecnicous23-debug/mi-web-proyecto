// Lo que se dice del directo de la radio, igual en la bolita, la portada y «En vivo». Lo que escribió quien transmite no se traduce.
import type { Directo } from "@shared/radio-ahora";

export const Programa = ({ vivo }: { vivo: Directo }) => (vivo.programa ? <span data-no-traducir>{vivo.programa}</span> : <span>Estamos en vivo</span>);
export const ConQuien = ({ vivo }: { vivo: Directo }) => (vivo.con ? <><span>En la radio, con</span> <span data-no-traducir translate="no">{vivo.con}</span></> : <span>En la radio</span>);
