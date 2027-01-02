/**
 * La mesa de los juegos de mesa del patio (shared/mesa.ts): lo común a todos (los asientos con los compañeros de la
 * computadora, de quién es el turno y su reloj, el sonido de cada jugada y la música del juego) y la pantalla de cada
 * juego, que se elige con `PANTALLAS_MESA`.
 *
 * Para agregar la pantalla de un juego: un componente con `PantallaMesaProps` y su línea en `PANTALLAS_MESA`.
 */
import { useContext, useEffect, useRef, useState, type ComponentType } from "react";
import { Loader2 } from "lucide-react";
import { MESAS } from "@shared/mesa/index";
import { CON_FIGURA } from "@shared/mesa/figuras";
import { type MesaVista } from "@shared/mesa";
import type { MesaPartidaVista, ResultadoVista } from "@shared/juegos-grupo";
import { CiudadCtx } from "../CiudadUI";
import { juegosRed, useJuegos } from "../juegos-red";
import { fijarCaras } from "./vida";
import { portadaMesa } from "../../mesa/portadas";
import { SeEspera, enReloj, leQuedan, useAvisosDeMesa } from "../../mesa/tiempo";
import { AjedrezMesa, BackgammonMesa, CalzadasMesa, CuatroMesa, DamasMesa, DominoMesa, GoMesa, JubileoMesa, LudoMesa, MancalaMesa, ParchisMesa, PoolMesa, ReversiMesa, TresMesa } from "../../mesa3d/entrada";
import { PANTALLAS_TRADICIONALES } from "./Tradicionales";
import { Ico } from "../iconos";
import { Portadita } from "../ui";

export type PantallaMesaProps<V = unknown, J = unknown> = {
  vista: V;
  /** Mis jugadas posibles (vacía si no me toca). */
  jugadas: J[];
  miAsiento: number | null;
  juegan: number[];
  asientos: MesaVista["asientos"];
  ultima: MesaVista["ultima"];
  jugar: (j: J) => void;
  ocupado: boolean;
  /** En este teléfono: que siga ya quien sigue, sin esperar a que se termine de ver lo anterior. */
  apura?: () => void;
  /** La mesa se abre con la partida ya terminada, a contar cómo fue el final. */
  contar?: boolean;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const PANTALLAS_MESA: Record<string, ComponentType<PantallaMesaProps<any, any>>> = {
  "tres-en-raya": TresMesa,
  "cuatro-en-raya": CuatroMesa,
  damas: DamasMesa,
  ajedrez: AjedrezMesa,
  domino: DominoMesa,
  ludo: LudoMesa,
  parchis: ParchisMesa,
  backgammon: BackgammonMesa,
  reversi: ReversiMesa,
  mancala: MancalaMesa,
  go: GoMesa,
  jubileo: JubileoMesa,
  calzadas: CalzadasMesa,
  pool: PoolMesa,
  ...PANTALLAS_TRADICIONALES,
};

/** Avisa a la banda sonora qué juego está abierto (y que se cerró al salir). */
export function useMusicaDeJuego(juego: string | null) {
  useEffect(() => {
    if (!juego) return;
    window.dispatchEvent(new CustomEvent("jer-musica", { detail: juego }));
    return () => {
      window.dispatchEvent(new CustomEvent("jer-musica", { detail: null }));
    };
  }, [juego]);
}

export function MesaJuego({ p }: { p: MesaPartidaVista }) {
  const { city } = useContext(CiudadCtx);
  const { sala, at } = useJuegos();
  const m = p.mesa;
  // la misma cara que ven quienes juegan desde afuera (/juegos/mesa)
  fijarCaras(sala?.miembros.map((x) => x.nombre) ?? [], null, CON_FIGURA.has(m.id) ? sala?.miembros.filter((x) => !x.bot) : null);
  const juego = MESAS[m.id];
  const Pantalla = PANTALLAS_MESA[m.id];
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ahora, setAhora] = useState(() => Date.now());
  const caja = useRef<HTMLDivElement>(null);
  useMusicaDeJuego(m.id);

  // al empezar, la ventana sube: la mesa y sus botones quedan a la vista de una vez
  useEffect(() => {
    caja.current?.closest(".tpl-ventana-rollo")?.scrollTo({ top: 0, behavior: "smooth" });
  }, [m.id]);

  useAvisosDeMesa(m, setAviso);
  // el reloj del turno corre en la pantalla entre aviso y aviso del servidor
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  // (cada pantalla da su propio sonido a las jugadas: la madera, el dado, la ficha que cae…)

  if (!juego || !Pantalla)
    return (
      <p className="flex items-center gap-2 text-sm">
        <Loader2 className="h-4 w-4 animate-spin" /> Este juego de mesa todavía no está en tu versión: actualiza el juego.
      </p>
    );

  if (juego.relojPropio)
    return (
      <div ref={caja} className="mesa-juego space-y-2" data-testid="mesa-juego">
        <h3 className="font-serif text-lg font-black">
          <Portadita id={portadaMesa(m.id)} tam={36} /> {juego.nombre}
        </h3>
        <div className="mesa-fondo dark">
          <Pantalla vista={m.vista} jugadas={m.jugadas} miAsiento={m.miAsiento} juegan={m.juegan} asientos={m.asientos} ultima={m.ultima} jugar={(j) => void jugar(j)} ocupado={false} />
        </div>
      </div>
    );

  const meToca = m.miAsiento !== null && m.juegan.includes(m.miAsiento);
  const quedan = leQuedan(m, Math.max(0, ahora - at));
  const turnoDe = m.juegan.length === 1 ? m.asientos[m.juegan[0]] : null;

  async function jugar(j: unknown) {
    if (ocupado) return;
    setOcupado(true);
    setAviso(null);
    const r = await juegosRed.accion("/sala/jugar", { jugada: j });
    setOcupado(false);
    if (!r.ok && r.message) {
      setAviso(r.message);
      city?.audio.wrong();
    }
  }

  return (
    <div ref={caja} className="mesa-juego space-y-3" data-testid="mesa-juego">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif text-lg font-black">
          <Portadita id={portadaMesa(m.id)} tam={36} /> {juego.nombre}
        </h3>
        {quedan !== null && (
          <span className={`rounded-full px-2 py-0.5 text-[12px] font-black tabular-nums ${quedan <= 10 ? "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300" : "bg-stone-100 dark:bg-stone-800"}`} data-testid="mesa-reloj">
            <Ico e="⏳" /> {enReloj(quedan)}
          </span>
        )}
      </div>
      <p className="sr-only" role="status" data-testid="mesa-turno">
        {meToca ? "¡Te toca!" : m.miAsiento === null ? "Estás mirando la partida." : turnoDe ? `Juega ${turnoDe.nombre}${turnoDe.bot ? " (pensando…)" : ""}` : "Esperando a los demás…"}
      </p>
      <div className="mesa-fondo dark">
        <Pantalla vista={m.vista} jugadas={m.jugadas} miAsiento={m.miAsiento} juegan={m.juegan} asientos={m.asientos} ultima={m.ultima} jugar={(j) => void jugar(j)} ocupado={ocupado || !meToca} />
      </div>
      {aviso && <p className="rounded-lg bg-amber-50 p-2 text-center text-[12px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200" role="status">{aviso}</p>}
      {m.falta && <SeEspera falta={m.falta} className="rounded-lg bg-amber-50 p-2 text-center text-[13px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200" />}
    </div>
  );
}

/** El tablero como quedó al terminar (con la última jugada y la línea ganadora), arriba del resultado. */
export function MesaFinal({ r }: { r: ResultadoVista }) {
  const f = r.mesaFinal;
  const Pantalla = r.mesa ? PANTALLAS_MESA[r.mesa] : undefined;
  if (!f || !Pantalla) return null;
  const yo = f.asientos.find((a) => a.yo)?.n ?? null;
  return (
    <div className="mesa-fondo dark pointer-events-none" aria-label="El tablero al terminar" data-testid="mesa-final">
      <Pantalla vista={f.vista} jugadas={[]} miAsiento={yo} juegan={[]} asientos={f.asientos} ultima={f.ultima} jugar={() => {}} ocupado contar />
    </div>
  );
}
