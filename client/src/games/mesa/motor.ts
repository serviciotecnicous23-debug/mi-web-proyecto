/**
 * El motor de los juegos de mesa de afuera (/juegos/mesa): la partida corre en este teléfono con las mismas reglas que usa el
 * servidor (shared/mesa.ts), sin conexión. Sirve para jugar contra la computadora y para jugar varios en el mismo teléfono.
 * Lo que se juega así no da gozo ni copas: eso solo lo decide el servidor, en las salas en línea (conexion.ts).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MESAS, ORDEN_MESAS } from "@shared/mesa/index";
import { azarDeJugada, type PartidaJugada } from "@shared/mesa/repetir";
import { azarConSemilla, jugadaValida, nombreDeBot, quienesJuegan, type AsientoMesa, type MesaVista, type NivelBot, type ResultadoMesa } from "@shared/mesa";

export type Config = { juego: string; modo: "computadora" | "telefono"; nivel: NivelBot; nombres: string[]; bots: number; primerBot: number; opciones: Record<string, string> };
/** `semilla` y `jugadas`: para repetir la partida igual (así se comprueba antes de dar una pieza de colección). */
export type Guardada = { cfg: Config; e: unknown; at: number; semilla?: number; jugadas?: [number, unknown][] };

/** Al pasar el teléfono se tapa la pantalla: ahí cada uno tiene lo suyo escondido. */
const OCULTA = new Set(["domino"]);
/** Necesitan gente de verdad (o la lista de palabras, que solo tiene el servidor): se juegan en línea. */
export const SOLO_EN_LINEA = new Set(["basta", "dibuja"]);
export const enEsteTelefono = (id: string) => !SOLO_EN_LINEA.has(id) && MESAS[id].modo === "turnos";

const PARTIDA = "mesa-partida-v1:";
const MARCAS = "mesa-marcas-v1";
function leer<T>(clave: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(clave) || "null") as T | null;
  } catch {
    return null;
  }
}
function guardar(clave: string, v: unknown) {
  try {
    if (v === null) localStorage.removeItem(clave);
    else localStorage.setItem(clave, JSON.stringify(v));
  } catch {
    /* sin espacio: se juega igual, sin guardar */
  }
}
export function leerGuardada(juego: string): Guardada | null {
  const g = leer<Guardada>(PARTIDA + juego);
  return g?.cfg?.juego === juego && g.e ? g : null;
}
/** La última partida sin terminar de este teléfono. */
export const ultimaGuardada = (): Guardada | null =>
  ORDEN_MESAS.map(leerGuardada).filter((g): g is Guardada => !!g).sort((a, b) => b.at - a.at)[0] ?? null;
export type Marcas = Record<string, { j: number; g: number }>;
export const leerMarcas = (): Marcas => leer<Marcas>(MARCAS) ?? {};

export const asientosDe = (c: Config): AsientoMesa[] =>
  Array.from({ length: c.nombres.length + c.bots }, (_, n) =>
    n < c.nombres.length ? { n, nombre: c.nombres[n], bot: null } : { n, nombre: nombreDeBot(c.primerBot + n - c.nombres.length), bot: c.nivel },
  );

export function usePartidaLocal(cfg: Config, guardada: Guardada | null) {
  const juego = MESAS[cfg.juego];
  const [asientos] = useState(() => asientosDe(cfg));
  // el azar del juego sale de la semilla y del número de la jugada; el de los compañeros va aparte
  const [azar] = useState(() => azarConSemilla(crypto.getRandomValues(new Uint32Array(1))[0]));
  const [cinta] = useState(() => ({ semilla: guardada?.semilla ?? crypto.getRandomValues(new Uint32Array(1))[0], jugadas: [...(guardada?.jugadas ?? [])], entera: !guardada || guardada.semilla !== undefined }));
  const [e, setE] = useState<unknown>(() => guardada?.e ?? juego.estadoInicial(asientos, azarDeJugada(cinta.semilla, 0), cfg.opciones, Date.now()));
  const [ultima, setUltima] = useState<MesaVista["ultima"]>(null);
  const enTelefono = cfg.modo === "telefono";
  const [silla, setSilla] = useState<number>(() => (enTelefono ? (juego.turnoDe(e) ?? 0) : 0));
  const [tapada, setTapada] = useState(enTelefono && OCULTA.has(cfg.juego));
  const ref = useRef(e);
  const poner = useCallback((x: unknown) => {
    ref.current = x;
    setE(x);
  }, []);
  /** Juega por un asiento. Devuelve por qué no se pudo, o null si se pudo. */
  const aplicar = useCallback(
    (a: number, j: unknown): string | null => {
      const ahora = Date.now();
      const no = juego.porQueNo?.(ref.current, a, j, ahora) ?? null;
      if (no) return no;
      if (!juego.relojPropio && !jugadaValida(juego, ref.current, a, j)) return "Esa jugada no se puede.";
      const x = juego.aplicar(ref.current, a, j, juego.relojPropio ? azar : azarDeJugada(cinta.semilla, cinta.jugadas.length + 1), ahora);
      if (!x || x === ref.current) return "Esa jugada no se puede.";
      if (!juego.relojPropio) cinta.jugadas.push([a, j]);
      poner(x);
      setUltima((u) => ({ asiento: a, jugada: j, n: (u?.n ?? 0) + 1 }));
      return null;
    },
    [azar, cinta, juego, poner],
  );

  // los juegos con reloj propio (la lotería, la generala…) mueven solos sus turnos y a sus compañeros
  useEffect(() => {
    if (!juego.relojPropio) return;
    const t = setInterval(() => {
      const x = juego.alTiempo?.(ref.current, Date.now(), azar);
      if (x) poner(x);
    }, 120);
    return () => clearInterval(t);
  }, [azar, juego, poner]);

  const fin: ResultadoMesa | null = juego.terminado(e);
  const juegan: number[] = quienesJuegan(juego, e);
  const turno = !fin && juegan.length === 1 ? juegan[0] : null;

  // la computadora espera a que se vea la jugada anterior y piensa un poco
  useEffect(() => {
    if (fin || juego.relojPropio) return;
    const a = juegan.find((x) => asientos[x]?.bot);
    if (a === undefined) return;
    const [x, y] = juego.pensarMs?.[cfg.nivel] ?? [700, 1500];
    const t = setTimeout(() => aplicar(a, juego.jugadaDeBot(ref.current, a, cfg.nivel, azar)), (juego.esperaMs?.(e) ?? 0) + x + (y - x) * Math.random());
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e]);

  // en el mismo teléfono: cuando se vio la jugada, la mesa pasa a quien sigue
  useEffect(() => {
    if (!enTelefono || turno === null || turno === silla) return;
    const t = setTimeout(() => {
      setSilla(turno);
      if (OCULTA.has(cfg.juego)) setTapada(true);
    }, (juego.esperaMs?.(e) ?? 0) + 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e, silla]);

  // la partida se guarda sola en cada jugada (menos las que tienen reloj), y al terminar se anota
  useEffect(() => {
    if (!juego.relojPropio && (ultima || fin)) guardar(PARTIDA + cfg.juego, fin ? null : { cfg, e, at: Date.now(), ...(cinta.entera ? { semilla: cinta.semilla, jugadas: cinta.jugadas } : {}) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e]);
  const anotada = useRef(false);
  useEffect(() => {
    if (!fin || enTelefono || anotada.current) return;
    anotada.current = true;
    const m = leerMarcas();
    const x = m[cfg.juego] ?? { j: 0, g: 0 };
    guardar(MARCAS, { ...m, [cfg.juego]: { j: x.j + 1, g: x.g + (fin.ganadores.includes(0) ? 1 : 0) } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!fin]);

  const vista = useMemo(() => ({ v: juego.vistaPara(e, silla) as unknown, en: Date.now() }), [e, juego, silla]);
  const jugadas: unknown[] = fin || juego.relojPropio || tapada || !juegan.includes(silla) ? [] : juego.jugadasValidas(e, silla);
  /** La partida entera, si se guardó desde el comienzo. */
  const partida = (): PartidaJugada | null => (cinta.entera ? { nivel: cfg.nivel, semilla: cinta.semilla, sillas: asientos.length, opciones: cfg.opciones, jugadas: cinta.jugadas } : null);
  return { partida, asientos, vista, jugadas, silla, tapada, destapar: () => setTapada(false), juegan: fin ? [] : juegan, fin, ultima, jugar: (j: unknown) => aplicar(silla, j) };
}
