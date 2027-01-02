/**
 * El backgammon en 3D (diseño de Luis, 26-dic-2026): se tiran los dados, se toca una ficha y luego el punto verde. Mientras la mesa
 * cuenta lo que pasó, los letreros, el turno y los marcadores van con lo que se está viendo (`pasado`), no adelantados; un toque en la
 * mesa lo termina ya.
 */
import { useEffect, useRef, useState } from "react";
import { Dices } from "lucide-react";
import { BARRA, pipas, type EvBg, type JugadaBg, type LadoBg, type MoverBg, type VistaBg } from "@shared/mesa/backgammon";
import type { PantallaMesaProps } from "../templo/mesa";
import { useMiTurno } from "../templo/mesa/vida";
import { MesaBackgammon, antesDe } from "./backgammon-mesa";
import { Nombre, Placa3D, Turno, Vista3D } from "./comun3d";
import { AIRES } from "./escena";
import { useLetrero, type Aviso } from "./Letrero";
import { Lienzo } from "./Lienzo";

const esMover = (j: JugadaBg): j is MoverBg => "d" in j;
/** El color de cada lado: en su placa y en sus letreros. */
const FICHA = ["#f2e6d2", "#25272a"], ORILLA = ["#f2e6d2", "#8d949c"];

export function Backgammon3D({ vista, jugadas, jugar, ocupado, asientos, juegan, miAsiento, apura, contar }: PantallaMesaProps<VistaBg, JugadaBg>) {
  const [mesa, setMesa] = useState<MesaBackgammon | null>(null);
  const [lista, setLista] = useState(false);
  const [cenital, setCenital] = useState(false);
  const [elegida, setElegida] = useState<number | null>(null);
  const { di, letrero } = useLetrero();
  const fin = vista.fase === "fin", hayUltimo = contar && fin ? [...vista.eventos].reverse().find((x) => x.t === "mueve") : undefined;
  // lo último que ya se vio pasar en la mesa, y la última jugada que ya se vio entera
  const [pasado, setPasado] = useState(hayUltimo ? hayUltimo.n - 1 : vista.ev);
  const [visto, setVisto] = useState(-1);
  // la partida terminó y la mesa todavía cuenta cómo: el resultado la espera
  const [contada, setContada] = useState(fin && !hayUltimo);
  const contando = fin && !contada, porContar = useRef(!!hayUltimo);
  // si el teléfono pasa de mano en mano, la mesa no se da vuelta en cada turno
  const primero = useRef<LadoBg>(miAsiento === 1 ? 1 : 0).current, quien: LadoBg = miAsiento === null ? vista.turno : miAsiento === 1 ? 1 : 0;
  const quieta = visto === vista.ev && !ocupado;
  const tirar = quieta && jugadas.some((j) => !esMover(j)), mueve = quieta ? jugadas.filter(esMover) : [];
  const origenes = [...new Set(mueve.map((j) => j.d))], de = elegida !== null && origenes.includes(elegida) ? elegida : null;
  const suyas = mueve.filter((j) => j.d === de).sort((x, y) => y.n - x.n), destinos = [...new Set(suyas.map((j) => Math.max(0, j.d - j.n)))];
  const clave = [vista.ev, visto, tirar, origenes.join(), de, destinos.join()].join("|");

  useEffect(() => {
    if (mesa) void mesa.listas().then(() => setLista(true));
  }, [mesa]);
  useEffect(() => mesa?.soy(primero), [mesa, primero]);
  useEffect(() => mesa?.mira(cenital), [mesa, cenital]);
  const ya = !contar || lista;
  useEffect(() => {
    if (!mesa || !ya) return;
    mesa.pon(vista, porContar.current);
    porContar.current = false;
  }, [mesa, ya, vista.ev]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setElegida(null), [vista.ev]);
  useEffect(() => {
    if (!fin) setContada(false);
  }, [fin]);
  // si algo no se pudo mostrar (la pestaña escondida), el resultado sale igual
  useEffect(() => {
    if (!contando) return;
    const t = setTimeout(() => setContada(true), 20_000);
    return () => clearTimeout(t);
  }, [contando]);
  const sigue = useRef(0);
  useEffect(() => () => clearTimeout(sigue.current), [vista.ev]);

  // lo que se está viendo ahora, y de quién es ese turno
  const falta = vista.eventos.filter((x) => x.n > pasado), f = antesDe(vista.f, falta);
  const suyo = [...vista.eventos].reverse().find((x) => x.t === "turno" && x.n <= pasado)?.a ?? falta[0]?.a ?? vista.turno;
  const turno = fin && contada ? [] : falta.length || fin ? [suyo] : juegan;

  const nombre = (a: number) => <Nombre de={asientos[a]?.nombre ?? ""} />;
  /** Cómo se dice cada cosa. Lo de todos los pasos no se dice: se ve. */
  const frase = (ev: EvBg & { n: number }, sobra?: number): Aviso | null => {
    const yo = ev.a === miAsiento, color = ORILLA[ev.a];
    if (ev.t === "tira") return ev.dados[0] === ev.dados[1] ? { titulo: "¡Dobles!" } : null;
    if (ev.t === "mueve" && ev.come) {
      const mia = 1 - ev.a === miAsiento;
      return { grande: true, color, titulo: yo ? <>¡Te comiste una ficha de {nombre(1 - ev.a)}!</> : mia ? <>¡{nombre(ev.a)} se comió tu ficha!</> : <>{nombre(ev.a)} se comió una ficha de {nombre(1 - ev.a)}</>, sub: mia ? "Primero entra la ficha que tienes en la barra." : undefined };
    }
    if (ev.t === "paso") {
      const tiro = (vista.dados ?? []).join(" · "), barra = vista.f[ev.a][BARRA] > 0;
      return { grande: true, color, titulo: barra ? yo ? "Tu ficha no puede entrar" : <>{nombre(ev.a)} no puede entrar</> : yo ? <>Sacaste {tiro}: no puedes mover</> : <>{nombre(ev.a)} sacó {tiro}: no puede mover</>, sub: "Puntos cerrados: se pierde el turno" };
    }
    // el turno se acabó con un dado sin usar
    if (ev.t === "turno" && sobra) return { titulo: 1 - ev.a === miAsiento ? <>Con {sobra} ya no puedes mover</> : <>Con {sobra}, {nombre(1 - ev.a)} no puede mover</> };
    if (ev.t === "gana") return yo ? { grande: true, color, ms: 3200, titulo: "¡Sacaste tus quince fichas!" } : { grande: true, color, ms: 3200, titulo: nombre(ev.a), sub: "¡Sacó sus quince fichas!" };
    return null;
  };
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
    mesa.alPasar = (ev, sobra) => {
      const x = frase(ev, sobra);
      setPasado(ev.n);
      if (x) di(x);
    };
    mesa.alTerminar = (n) => {
      setPasado(n);
      setVisto(n);
      if (fin && n === vista.ev) setContada(true);
    };
    // en este teléfono, quien sigue no espera lo que ya se apuró
    mesa.alApurar = () => void (apura && (clearTimeout(sigue.current), (sigue.current = window.setTimeout(apura, 380))));
  }
  useEffect(() => mesa?.marca({ origenes, elegida: de, destinos, tirar }), [mesa, clave]); // eslint-disable-line react-hooks/exhaustive-deps
  // una sola jugada posible: se hace sola
  const sola = mueve.length === 1 ? mueve[0] : null;
  useEffect(() => {
    if (!sola) return;
    const t = setTimeout(() => juega(sola), 750);
    return () => clearTimeout(t);
  }, [vista.ev, !!sola]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && turno.includes(miAsiento));

  const quedan = vista.quedan, dados = quedan.length > 1 && quedan.every((x) => x === quedan[0]) ? `${quedan.length} × ${quedan[0]}` : quedan.join(" · ");
  const placa = (a: LadoBg, arriba: boolean) => (
    <Placa3D
      a={a} arriba={arriba} asientos={asientos} juegan={turno} miAsiento={miAsiento} fin={fin && !falta.length} ficha={FICHA[a]}
      detalle={f[a][0] ? <span><span key={f[a][0]} className="m3-marca">{f[a][0]}</span> de 15 afuera</span> : <>Faltan {pipas(f[a])} pasos</>}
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
          {letrero}
          <div className="m3-fila" data-orilla="abajo">
            {contar ? (
              <span className="m3-turno" data-espera>Fin de la partida</span>
            ) : tirar ? (
              <button type="button" className="m3-boton claro m3-tirar" onClick={tira} data-testid="mesa-tirar"><Dices aria-hidden="true" /> Lanzar los dados</button>
            ) : (
              <Turno asientos={asientos} juegan={turno} miAsiento={miAsiento} fin={fin && !falta.length} mio={!mueve.length ? "Te toca" : de !== null ? "Toca el punto verde" : <>Te quedan <b translate="no">{dados}</b></>} />
            )}
            {!contar && <Vista3D cenital={cenital} pon={setCenital} />}
          </div>
          {placa(primero, false)}
        </>
      }
    >
      {contando && <span hidden data-contando />}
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
