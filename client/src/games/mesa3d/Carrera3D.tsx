/**
 * El ludo y el parchís en 3D (diseño de Luis, 26-dic-2026): se toca el dado para tirarlo y la ficha para moverla. Si solo hay
 * una jugada, se hace sola. Tu color queda siempre abajo a la izquierda. Mientras la mesa cuenta lo que pasó, los letreros, el turno y el
 * marcador van con lo que se está viendo (`pasado`), no adelantados; un toque en la mesa lo termina ya.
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
import { useLetrero, type Aviso } from "./Letrero";

function Carrera({ juego, vista, jugadas, jugar, ocupado, asientos, juegan, miAsiento, apura, contar }: PantallaMesaProps<VistaCarrera, JugadaParchis> & { juego: "ludo" | "parchis" }) {
  const trazo = juego === "ludo" ? TRAZO_LUDO : TRAZO_PARCHIS;
  const [mesa, setMesa] = useState<MesaCarrera | null>(null);
  const [lista, setLista] = useState(false);
  const [cenital, setCenital] = useState(false);
  const { di, letrero } = useLetrero();
  const fin = vista.fase === "fin", hayUltimo = contar && fin ? [...vista.eventos].reverse().find((x) => x.t === "dado") : undefined;
  // lo último que ya se vio pasar en la mesa, y la última jugada que ya se vio entera
  const [pasado, setPasado] = useState(hayUltimo ? hayUltimo.n - 1 : vista.ev);
  const [visto, setVisto] = useState(-1);
  // la partida terminó y la mesa todavía cuenta cómo: el resultado la espera
  const [contada, setContada] = useState(fin && !hayUltimo);
  const contando = fin && !contada, porContar = useRef(!!hayUltimo);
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
  const ya = !contar || lista;
  useEffect(() => {
    if (!mesa || !ya) return;
    mesa.pon(vista, porContar.current);
    porContar.current = false;
  }, [mesa, ya, vista.ev]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => mesa?.marca(miAsiento, mueve.map((j) => j.f), tirar), [mesa, clave, miAsiento]); // eslint-disable-line react-hooks/exhaustive-deps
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
  const falta = vista.eventos.find((x) => x.n > pasado);
  const suyo = [...vista.eventos].reverse().find((x) => x.t === "turno" && x.n <= pasado)?.a ?? falta?.a ?? vista.turno;
  const turno = fin && contada ? [] : falta || fin ? [suyo] : juegan;

  const de = (a: number) => <Nombre de={asientos[a]?.nombre ?? ""} />;
  const enMeta = (a: number) => vista.fichas[a].filter((p) => p === trazo.meta).length - vista.eventos.filter((x) => x.n > pasado && x.t === "meta" && x.a === a).length;
  /** Cómo se dice cada cosa. Lo de todos los pasos no se dice: se ve. */
  const frase = (ev: EvParchis & { n: number }): Aviso | null => {
    if (ev.a === null) return null;
    const yo = ev.a === miAsiento, color = trazo.ficha[vista.colores[ev.a]], sigue = vista.eventos.find((x) => x.n === ev.n + 1), corona = juego === "parchis";
    if (ev.t === "come")
      return {
        grande: true, color, titulo: yo ? <>¡Te comiste una ficha de {de(ev.victima)}!</> : ev.victima === miAsiento ? <>¡{de(ev.a)} se comió tu ficha!</> : <>{de(ev.a)} se comió una ficha de {de(ev.victima)}</>,
        sub: !corona ? "tira otra vez" : sigue?.t === "pierde" ? undefined : yo ? "Cuenta 20 con una ficha" : "+20 para contar",
      };
    if (ev.t === "meta" && ev.quedan)
      return {
        grande: true, color, titulo: corona ? yo ? "¡Tu ficha llegó a la corona!" : <>{de(ev.a)} llegó a la corona</> : yo ? "¡Llegó a la meta!" : <>{de(ev.a)} llevó una ficha a la meta</>,
        sub: !corona ? "tira otra vez" : sigue?.t === "pierde" ? undefined : yo ? "Cuenta 10 con otra ficha" : "+10 para contar",
      };
    if (ev.t === "fin" && enMeta(ev.a) === vista.nFichas) return { grande: true, color, ms: 3600, titulo: corona ? yo ? "¡Todas en la corona!" : <>¡{de(ev.a)} llegó a la corona con todas sus fichas!</> : yo ? "¡Llevaste todas tus fichas a la meta!" : <>¡{de(ev.a)} llevó todas sus fichas a la meta!</> };
    if (ev.t === "tres") return { grande: true, color, titulo: "¡Tres seises seguidos!", sub: ev.f === null ? "Pierde el turno" : "La última ficha que se movió vuelve a casa" };
    if (ev.t === "sin") return { titulo: yo ? <>Sacaste {ev.v}: no puedes mover</> : <>{de(ev.a)} sacó {ev.v}: no puede mover</> };
    if (ev.t === "pierde") return { grande: true, color, titulo: <>Ninguna ficha puede contar {ev.cuenta.n}</>, sub: "Esa cuenta se pierde" };
    // vuelve a tirar por el seis (si fue por comer o por llegar, ya se dijo)
    if (ev.t === "turno" && ev.otra && vista.dado === 6 && vista.eventos.find((x) => x.n === ev.n - 1)?.t === "mueve") return { titulo: yo ? "¡Sacaste 6! Tira otra vez" : <>{de(ev.a)} sacó 6: tira otra vez</> };
    return null;
  };

  const mover = (f: number) => {
    const j = mueve.find((x) => x.f === f);
    if (j) jugar(j);
  };
  const tira = () => tirar && jugar({ t: "tirar" });
  if (mesa) {
    mesa.toca(miAsiento, mueve.map((j) => j.f), tirar);
    mesa.alTocar = (id) => (id === MesaCarrera.TIRAR ? tira() : mover(id));
    mesa.alPasar = (ev) => {
      const x = frase(ev);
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
  // una sola jugada posible (o varias iguales): se hace sola, cuando el dado termina de rodar
  const iguales = miAsiento !== null && mueve.length > 0 && new Set(mueve.map((j) => vista.fichas[miAsiento][j.f])).size === 1;
  useEffect(() => {
    if (!iguales) return;
    const t = setTimeout(() => mover(mueve[0].f), 420);
    return () => clearTimeout(t);
  }, [iguales, vista.ev]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && turno.includes(miAsiento));

  const cuenta = mueve[0]?.n;
  return (
    <Lienzo<MesaCarrera>
      juego={juego}
      aire={AIRES.manana}
      crea={(e) => new MesaCarrera(e, trazo)}
      alCrear={setMesa}
      lista={lista}
      arriba={<Gente asientos={asientos} juegan={turno} color={(a) => trazo.ficha[vista.colores[a]]} detalle={(a) => <span key={enMeta(a)} className={enMeta(a) ? "m3-marca" : undefined} aria-label={`${enMeta(a)} en la meta`}>{enMeta(a)}/{vista.nFichas}</span>} />}
      abajo={
        <>
          {letrero}
          <div className="m3-fila" data-orilla="abajo">
            {contar ? (
              <span className="m3-turno" data-espera>Fin de la partida</span>
            ) : tirar ? (
              <button type="button" className="m3-boton claro m3-tirar" onClick={tira} data-testid="mesa-tirar"><Dices aria-hidden="true" /> Lanzar dado</button>
            ) : (
              <Turno asientos={asientos} juegan={turno} miAsiento={miAsiento} fin={fin && !falta} mio={falta?.t === "dado" ? "Rueda el dado" : iguales || !cuenta ? "Te toca" : <>Elige una ficha: {cuenta}</>} />
            )}
            {!contar && <Vista3D cenital={cenital} pon={setCenital} />}
          </div>
        </>
      }
    >
      {contando && <span hidden data-contando />}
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
