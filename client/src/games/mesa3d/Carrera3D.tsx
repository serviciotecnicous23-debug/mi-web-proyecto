/**
 * El ludo y el parchís en 3D (diseño de Luis, 26-dic-2026): se toca el dado para tirarlo y la ficha para moverla. Si solo hay
 * una jugada, se hace sola. Tu color queda siempre abajo a la izquierda.
 */
import { useEffect, useRef, useState } from "react";
import { Dices } from "lucide-react";
import { CASA, esMover, esTirar, type EvParchis, type JugadaParchis } from "@shared/mesa/parchis";
import type { PantallaMesaProps } from "../templo/mesa";
import { useMiTurno } from "../templo/mesa/vida";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { MesaCarrera, TRAZO_LUDO, TRAZO_PARCHIS, type VistaCarrera } from "./carrera-mesa";
import { Gente, Nombre, Turno, Vista3D } from "./comun3d";

type Dicho = { n: number; ev: EvParchis };

function Carrera({ juego, vista, jugadas, jugar, ocupado, asientos, juegan, miAsiento }: PantallaMesaProps<VistaCarrera, JugadaParchis> & { juego: "ludo" | "parchis" }) {
  const trazo = juego === "ludo" ? TRAZO_LUDO : TRAZO_PARCHIS;
  const [mesa, setMesa] = useState<MesaCarrera | null>(null);
  const [lista, setLista] = useState(false);
  const [cenital, setCenital] = useState(false);
  const [dicho, setDicho] = useState<Dicho | null>(null);
  const [visto, setVisto] = useState(-1);
  // si el teléfono pasa de mano en mano, la mesa no se da vuelta en cada turno
  const primero = useRef(miAsiento ?? 0);
  const giro = trazo.giro(vista.colores[primero.current] ?? 0);
  // hasta que el dado no termina de rodar, no se toca nada
  const quieta = visto === vista.ev && !ocupado;
  const tirar = quieta && jugadas.some(esTirar), mueve = quieta ? jugadas.filter(esMover) : [];
  const clave = `${vista.ev}|${tirar}|${mueve.map((j) => j.f)}`;

  useEffect(() => {
    if (mesa) void mesa.listas().then(() => setLista(true));
  }, [mesa]);
  useEffect(() => mesa?.mira(cenital, giro), [mesa, cenital, giro]);
  useEffect(() => {
    if (!mesa) return;
    mesa.alTerminar = setVisto;
    mesa.alPasar = (ev) => setDicho((d) => ({ n: (d?.n ?? 0) + 1, ev }));
    mesa.pon(vista);
  }, [mesa, vista.ev]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => mesa?.marca(miAsiento, mueve.map((j) => j.f), tirar), [mesa, clave, miAsiento]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!dicho) return;
    const t = setTimeout(() => setDicho(null), 2300);
    return () => clearTimeout(t);
  }, [dicho]);

  const mover = (f: number) => {
    const j = mueve.find((x) => x.f === f);
    if (j) jugar(j);
  };
  const tira = () => tirar && jugar({ t: "tirar" });
  if (mesa) {
    mesa.toca(miAsiento, mueve.map((j) => j.f), tirar);
    mesa.alTocar = (id) => (id === MesaCarrera.TIRAR ? tira() : mover(id));
  }
  // una sola jugada posible (o varias iguales): se hace sola, cuando el dado termina de rodar
  const iguales = miAsiento !== null && mueve.length > 0 && new Set(mueve.map((j) => vista.fichas[miAsiento][j.f])).size === 1;
  useEffect(() => {
    if (!iguales) return;
    const t = setTimeout(() => mover(mueve[0].f), 420);
    return () => clearTimeout(t);
  }, [iguales, vista.ev]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));

  const de = (a: number) => <Nombre de={asientos[a]?.nombre ?? ""} />;
  const enMeta = (a: number) => vista.fichas[a].filter((p) => p === trazo.meta).length;
  const texto = (ev: EvParchis) => {
    if (ev.t === "come") return <>{de(ev.a)} se comió una ficha de {de(ev.victima)}</>;
    if (ev.t === "meta") return <>{de(ev.a)} llevó una ficha a la meta</>;
    if (ev.t === "tres") return <>Tres seises seguidos: {de(ev.a)} pierde el turno</>;
    if (ev.t === "sin") return <>Con {ev.v}, {de(ev.a)} no puede mover</>;
    if (ev.t === "pierde") return <>{de(ev.a)} no puede contar {ev.cuenta.n}</>;
    return null;
  };
  const cuenta = mueve[0]?.n;
  return (
    <Lienzo<MesaCarrera>
      juego={juego}
      aire={AIRES.manana}
      crea={(e) => new MesaCarrera(e, trazo)}
      alCrear={setMesa}
      lista={lista}
      arriba={<Gente asientos={asientos} juegan={juegan} color={(a) => trazo.ficha[vista.colores[a]]} detalle={(a) => <span aria-label={`${enMeta(a)} en la meta`}>{enMeta(a)}/{vista.nFichas}</span>} />}
      abajo={
        <>
          <p className="m3-pista" role="status" data-vacia={!(dicho && texto(dicho.ev)) || undefined}>{dicho && texto(dicho.ev)}</p>
          <div className="m3-fila" data-orilla="abajo">
            {tirar ? (
              <button type="button" className="m3-boton claro m3-tirar" onClick={tira} data-testid="mesa-tirar"><Dices aria-hidden="true" /> Lanzar dado</button>
            ) : (
              <Turno asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={vista.fase === "fin"} mio={!quieta ? "Rueda el dado" : iguales || !cuenta ? "Te toca" : <>Elige una ficha: {cuenta}</>} />
            )}
            <Vista3D cenital={cenital} pon={setCenital} />
          </div>
        </>
      }
    >
      <div className="m3-teclas m3-lista" role="group" aria-label="Tus fichas">
        {mueve.map((j) => (
          <button key={j.f} type="button" onClick={() => mover(j.f)} data-testid={`mesa-ficha-${j.f}`}>
            {miAsiento !== null && vista.fichas[miAsiento][j.f] === CASA ? <>Ficha {j.f + 1}: sale de casa</> : <>Ficha {j.f + 1}: avanza {j.n}</>}
          </button>
        ))}
      </div>
    </Lienzo>
  );
}
export const Ludo3D = (p: PantallaMesaProps<VistaCarrera, JugadaParchis>) => <Carrera {...p} juego="ludo" />;
export const Parchis3D = (p: PantallaMesaProps<VistaCarrera, JugadaParchis>) => <Carrera {...p} juego="parchis" />;
