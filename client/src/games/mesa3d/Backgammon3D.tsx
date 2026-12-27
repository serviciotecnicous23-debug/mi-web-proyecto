/** El backgammon en 3D (diseño de Luis, 26-dic-2026): se tiran los dados, se toca una ficha y luego el punto verde. */
import { useEffect, useRef, useState } from "react";
import { Dices } from "lucide-react";
import { BARRA, pipas, type EvBg, type JugadaBg, type LadoBg, type MoverBg, type VistaBg } from "@shared/mesa/backgammon";
import type { PantallaMesaProps } from "../templo/mesa";
import { useMiTurno } from "../templo/mesa/vida";
import { MesaBackgammon } from "./backgammon-mesa";
import { Nombre, Placa3D, Turno, Vista3D } from "./comun3d";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { useMesa } from "./Maderas3D";

const esMover = (j: JugadaBg): j is MoverBg => "d" in j;

export function Backgammon3D({ vista, jugadas, jugar, ocupado, asientos, juegan, miAsiento }: PantallaMesaProps<VistaBg, JugadaBg>) {
  const { mesa, setMesa, lista } = useMesa<MesaBackgammon>();
  const [cenital, setCenital] = useState(false);
  const [elegida, setElegida] = useState<number | null>(null);
  const [visto, setVisto] = useState(-1);
  const [dicho, setDicho] = useState<EvBg | null>(null);
  // si el teléfono pasa de mano en mano, la mesa no se da vuelta en cada turno
  const primero = useRef<LadoBg>(miAsiento === 1 ? 1 : 0).current, quien: LadoBg = miAsiento === null ? vista.turno : miAsiento === 1 ? 1 : 0;
  const quieta = visto === vista.ev && !ocupado;
  const tirar = quieta && jugadas.some((j) => !esMover(j)), mueve = quieta ? jugadas.filter(esMover) : [];
  const origenes = [...new Set(mueve.map((j) => j.d))], de = elegida !== null && origenes.includes(elegida) ? elegida : null;
  const suyas = mueve.filter((j) => j.d === de).sort((x, y) => y.n - x.n), destinos = [...new Set(suyas.map((j) => Math.max(0, j.d - j.n)))];
  const clave = [vista.ev, visto, tirar, origenes.join(), de, destinos.join()].join("|");

  useEffect(() => mesa?.soy(primero), [mesa, primero]);
  useEffect(() => mesa?.mira(cenital), [mesa, cenital]);
  useEffect(() => {
    if (!mesa) return;
    mesa.alTerminar = setVisto;
    mesa.alPasar = setDicho;
    mesa.pon(vista);
  }, [mesa, vista.ev]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setElegida(null), [vista.ev]);
  const juega = (j: MoverBg | undefined) => {
    if (!j) return;
    setElegida(null);
    jugar({ d: j.d, n: j.n });
  };
  const tira = () => tirar && jugar({ t: "tirar" });
  function tocar(d: number, arrastrada = false) {
    if (d === MesaBackgammon.TIRAR) return void tira();
    if (de !== null && destinos.includes(d) && d !== de) return juega(suyas.find((j) => Math.max(0, j.d - j.n) === d));
    // tocar otra vez la misma ficha la mueve con el dado más grande que sirve
    if (d === de && !arrastrada) return juega(suyas[0]);
    if (origenes.includes(d)) setElegida(d);
    else setElegida(null);
  }
  if (mesa) {
    mesa.usa(quien, [...(tirar ? [MesaBackgammon.TIRAR] : []), ...new Set([...origenes, ...destinos])]);
    mesa.sirve = (d) => (d === MesaBackgammon.TIRAR ? tirar : origenes.includes(d) || destinos.includes(d));
    mesa.seLleva = (d) => origenes.includes(d);
    mesa.alTocar = tocar;
  }
  useEffect(() => mesa?.marca({ origenes, elegida: de, destinos, tirar }), [mesa, clave]); // eslint-disable-line react-hooks/exhaustive-deps
  // una sola jugada posible: se hace sola
  const sola = mueve.length === 1 ? mueve[0] : null;
  useEffect(() => {
    if (!sola) return;
    const t = setTimeout(() => juega(sola), 750);
    return () => clearTimeout(t);
  }, [vista.ev, !!sola]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!dicho) return;
    const t = setTimeout(() => setDicho(null), 2400);
    return () => clearTimeout(t);
  }, [dicho]);
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));

  const nombre = (a: number) => <Nombre de={asientos[a]?.nombre ?? ""} />;
  const texto = dicho?.t === "paso" ? <>{nombre(dicho.a)} no puede mover</> : dicho?.t === "mueve" && dicho.come ? <>{nombre(dicho.a)} se comió una ficha de {nombre(1 - dicho.a)}</> : null;
  const quedan = vista.quedan, dados = quedan.length > 1 && quedan.every((x) => x === quedan[0]) ? `${quedan.length} × ${quedan[0]}` : quedan.join(" · ");
  const placa = (a: LadoBg, arriba: boolean) => (
    <Placa3D
      a={a} arriba={arriba} asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={vista.fase === "fin"} ficha={a === 0 ? "#f2e6d2" : "#25272a"}
      detalle={vista.f[a][0] ? <>{vista.f[a][0]} de 15 afuera</> : <>Faltan {pipas(vista.f[a])} pasos</>}
    />
  );
  return (
    <Lienzo<MesaBackgammon>
      juego="backgammon"
      aire={AIRES.jardin}
      crea={(e) => new MesaBackgammon(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={placa(primero === 0 ? 1 : 0, true)}
      abajo={
        <>
          <p className="m3-pista" role="status" data-vacia={!texto || undefined}>{texto}</p>
          <div className="m3-fila" data-orilla="abajo">
            {tirar ? (
              <button type="button" className="m3-boton claro m3-tirar" onClick={tira} data-testid="mesa-tirar"><Dices aria-hidden="true" /> Lanzar los dados</button>
            ) : (
              <Turno asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={vista.fase === "fin"} mio={!mueve.length ? "Te toca" : de !== null ? "Toca el punto verde" : <>Te quedan <b translate="no">{dados}</b></>} />
            )}
            <Vista3D cenital={cenital} pon={setCenital} />
          </div>
          {placa(primero, false)}
        </>
      }
    >
      <div className="m3-teclas m3-lista" role="group" aria-label="Tus jugadas">
        {mueve.map((j) => (
          <button key={`${j.d}-${j.n}`} type="button" onClick={() => juega(j)} data-testid={`mesa-bg-${j.d}-${j.n}`}>
            {j.d === BARRA ? <>Entra una ficha con {j.n}</> : j.d - j.n <= 0 ? <>Saca la ficha del lugar {j.d} con {j.n}</> : <>Del lugar {j.d} al {j.d - j.n}, con {j.n}</>}
          </button>
        ))}
      </div>
    </Lienzo>
  );
}
