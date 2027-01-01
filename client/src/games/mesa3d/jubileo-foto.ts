/** Lo que se va viendo de una partida de «Jubileo» mientras se cuentan sus eventos: así el dinero baja cuando se paga, y no antes. */
import { CARCEL, VUELTA } from "@shared/mesa/jubileo-tablero";
import { JUBILEO, valorEmpeno, type EvJubileo, type VistaJubileo } from "@shared/mesa/jubileo";

export type Foto = Pick<VistaJubileo, "dinero" | "pos" | "preso" | "fuera" | "dueno" | "casas" | "empeno" | "rincon" | "lamparas" | "jubileos" | "descanso" | "turno">;
export const fotoDe = (v: VistaJubileo): Foto => ({
  dinero: [...v.dinero], pos: [...v.pos], preso: [...v.preso], fuera: [...v.fuera], dueno: [...v.dueno], casas: [...v.casas], empeno: [...v.empeno], rincon: v.rincon, lamparas: v.lamparas, jubileos: v.jubileos, descanso: v.descanso, turno: v.turno,
});
const con = <T,>(l: T[], i: number, x: T) => l.map((y, k) => (k === i ? x : y));

/** La foto después de un evento (al terminar todos, la pantalla se pone igual que la partida de verdad). */
export function avanzaFoto(f: Foto, ev: EvJubileo): Foto {
  const suma = (a: number, q: number, d = f.dinero) => con(d, a, Math.max(0, d[a] + q));
  switch (ev.t) {
    case "turno": return { ...f, turno: ev.a, descanso: Math.max(0, f.descanso - 1) };
    case "mueve": return { ...f, pos: con(f.pos, ev.a, (ev.de + ev.k + VUELTA) % VUELTA) };
    case "jornal":
    case "cobra": return { ...f, dinero: suma(ev.a, ev.q) };
    case "espiga": return { ...f, dinero: suma(ev.a, ev.q), rincon: 0 };
    case "paga": return ev.x === null ? { ...f, dinero: suma(ev.a, -ev.q), rincon: f.rincon + ev.q } : { ...f, dinero: suma(ev.x, ev.q, suma(ev.a, -ev.q)) };
    case "compra": return { ...f, dinero: suma(ev.a, -ev.q), dueno: con(f.dueno, ev.c, ev.a) };
    case "remate": return ev.a === null ? f : { ...f, dinero: suma(ev.a, -ev.q), dueno: con(f.dueno, ev.c, ev.a) };
    case "casa":
    case "vende": return { ...f, casas: con(f.casas, ev.c, ev.k) };
    case "empena": return { ...f, empeno: con(f.empeno, ev.c, ev.q || valorEmpeno(f as VistaJubileo, ev.c)), dinero: suma(ev.a, ev.q) };
    case "rescata": return { ...f, empeno: con(f.empeno, ev.c, 0), dinero: suma(ev.a, -ev.q) };
    case "carcel": return { ...f, pos: con(f.pos, ev.a, CARCEL), preso: con(f.preso, ev.a, 1) };
    case "sale": return { ...f, preso: con(f.preso, ev.a, 0) };
    case "lampara": return { ...f, lamparas: ev.k };
    case "jubileo": return { ...f, lamparas: 0, jubileos: ev.k, empeno: f.empeno.map(() => 0), descanso: f.fuera.filter((x) => !x).length + 1 };
    case "quiebra": return { ...f, fuera: con(f.fuera, ev.a, true), dinero: con(f.dinero, ev.a, 0), dueno: f.dueno.map((d) => (d === ev.a ? ev.x : d)) };
    case "acuerdo": {
      if (!ev.si) return f;
      const { de, a, da, pide } = ev.x;
      return { ...f, dinero: suma(a, da.q - pide.q, suma(de, pide.q - da.q)), dueno: f.dueno.map((d, c) => (da.c.includes(c) ? a : pide.c.includes(c) ? de : d)) };
    }
    default: return f;
  }
}
export const LAMPARAS = JUBILEO.lamparas;
