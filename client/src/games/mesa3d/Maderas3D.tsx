/**
 * El reversi, el go y el mancala en 3D (diseños de Luis, 26-dic-2026): tu lado queda siempre abajo y se juega de un toque. Desde el
 * 1-ene-2027 cada jugada se cuenta en la mesa (`maderas-vida.ts`): los números de las placas suben con lo que se ve, lo que se puede tocar
 * aparece cuando todo se quedó quieto, y al terminar se cuenta la partida a la vista antes de dar el resultado.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Hand } from "lucide-react";
import { PASA, type VistaGo } from "@shared/mesa/go";
import { GRANERO, hoyosDe, type VistaMancala } from "@shared/mesa/mancala";
import type { VistaReversi } from "@shared/mesa/reversi";
import type { PantallaMesaProps } from "../templo/mesa";
import { useMiTurno } from "../templo/mesa/vida";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { Nombre, Placa3D, Vista3D } from "./comun3d";
import { MesaGo } from "./go-mesa";
import type { MesaDeMadera } from "./maderas-vida";
import { MesaMancala } from "./mancala-mesa";
import { MesaReversi } from "./reversi-mesa";
import "./maderas.css";

/** La mesa, cuando ya está hecha y con sus texturas. */
export function useMesa<T extends { m: { listas: () => Promise<unknown> } }>() {
  const [mesa, setMesa] = useState<T | null>(null);
  const [lista, setLista] = useState(false);
  useEffect(() => {
    if (mesa) void mesa.m.listas().then(() => setLista(true));
  }, [mesa]);
  return { mesa, setMesa, lista };
}

/** Lo que se está viendo en la mesa: si la jugada ya se vio entera, lo que conviene decir y la cuenta del final, que va antes del resultado. */
function useVida<V>(mesa: MesaDeMadera<V> | null, lista: boolean, { vista, n, fin, cenital, giro, contar, apura }: { vista: V; n: number; fin: boolean; cenital: boolean; giro: number } & Pick<PantallaMesaProps, "contar" | "apura">) {
  const [llego, setLlego] = useState(n), [visto, setVisto] = useState(fin && !contar), [aviso, setAviso] = useState<{ que: string; n: number } | null>(null);
  const [empezo, setEmpezo] = useState(!!contar);
  const quieta = llego === n, contando = fin && !visto, luego = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cuenta = () => {
    setEmpezo(true);
    mesa?.cuenta(vista, () => setVisto(true));
  };
  if (mesa) {
    mesa.alDecir = (que, de) => setAviso({ que, n: de });
    mesa.alLlegar = (k, seVio) => {
      setLlego(k);
      if (k !== n) return;
      if (contando) !contar && cuenta();
      else if (fin) mesa.contada(vista);
      // si la jugada se vio antes de tiempo (con un toque), la computadora no hace esperar
      else if (seVio && apura) luego.current = setTimeout(apura, aviso?.n === n ? 1700 : 900);
    };
  }
  useEffect(() => mesa?.mira(cenital, giro), [mesa, cenital, giro]);
  useEffect(() => {
    clearTimeout(luego.current);
    mesa?.pon(vista, n);
  }, [mesa, vista, n]);
  useEffect(() => () => clearTimeout(luego.current), []);
  useEffect(() => {
    if (!fin) (setVisto(false), setEmpezo(false));
  }, [fin]);
  // donde solo se ve el final (la ciudad), se cuenta al abrir
  useEffect(() => {
    if (!mesa || !lista || !contar || !contando) return;
    const t = setTimeout(cuenta, 450);
    return () => clearTimeout(t);
  }, [mesa, lista]); // eslint-disable-line react-hooks/exhaustive-deps
  // si algo no se pudo mostrar (la pestaña escondida), el resultado sale igual
  useEffect(() => {
    if (!contando) return;
    const t = setTimeout(() => setVisto(true), 20_000);
    return () => clearTimeout(t);
  }, [contando]);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 2600);
    return () => clearTimeout(t);
  }, [aviso]);
  return { quieta, contando, viva: !quieta || contando, contada: fin && (visto || empezo), aviso: aviso?.n === n ? aviso.que : null };
}
const NADIE = () => () => {};
/** Lo que lleva cada quien: mientras algo se mueve, el número va con lo que se ve en la mesa. */
function Lleva({ mesa, a, viva, son, dice }: { mesa: Pick<MesaDeMadera, "van" | "oye"> | null; a: 0 | 1; viva: boolean; son: number; dice: (n: number) => ReactNode }) {
  const van = useSyncExternalStore(mesa?.oye ?? NADIE, () => mesa?.van[a] ?? 0), n = viva ? van : son;
  return <span key={n} className="md-salta">{dice(n)}</span>;
}
const FICHAS = (n: number) => (n === 1 ? "1 ficha" : <>{n} fichas</>);

export function Reversi3D({ vista, jugadas, jugar, ultima, ocupado, asientos, juegan, miAsiento, apura, contar }: PantallaMesaProps<VistaReversi, number>) {
  const { mesa, setMesa, lista } = useMesa<MesaReversi>();
  const [cenital, setCenital] = useState(false);
  const alReves = miAsiento === 1, n = ultima?.n ?? 0, libres = ocupado ? [] : jugadas, u = vista.ultima, { fin } = vista;
  const { quieta, contando, viva, aviso } = useVida(mesa, lista, { vista, n, fin, cenital, giro: alReves ? 180 : 0, contar, apura });
  const marcas = quieta ? libres : [], ultimaPuesta = quieta && !fin && u ? u.i : null;
  useEffect(() => mesa?.marca(marcas, ultimaPuesta), [mesa, marcas.join(), ultimaPuesta]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento) && quieta);
  const pone = (s: number) => libres.includes(s) && jugar(s);
  if (mesa) {
    mesa.usa(libres);
    mesa.sirve = (s) => libres.includes(s);
    mesa.alTocar = pone;
  }
  const placa = (a: 0 | 1, arriba: boolean) => (
    <Placa3D a={a} arriba={arriba} asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={fin} ficha={a === 0 ? "#1b1a1a" : "#efe5d2"} detalle={<Lleva mesa={mesa} a={a} viva={viva} son={vista.cuenta[a]} dice={FICHAS} />} />
  );
  return (
    <Lienzo<MesaReversi>
      juego="reversi"
      aire={AIRES.tarde}
      crea={(e) => new MesaReversi(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={placa(alReves ? 0 : 1, true)}
      abajo={
        <>
          {aviso === "tiro" && !contando ? <span className="md-tiro" role="status">¡{u?.volteadas.length} de una tirada!</span> : u?.paso && !fin && (quieta || aviso === "pasa") && (
            <span className="m3-turno md-brota" role="status"><span><Nombre de={asientos[1 - u.quien]?.nombre ?? ""} /> no tiene dónde poner: pasa</span></span>
          )}
          {contando && <span hidden data-contando />}
          {!contar && <div className="m3-fila" data-orilla="abajo"><Vista3D cenital={cenital} pon={setCenital} /></div>}
          {placa(alReves ? 1 : 0, false)}
        </>
      }
    >
      <div className="m3-teclas" role="group" aria-label="Las casillas del tablero">
        {Array.from({ length: 64 }, (_, k) => {
          const s = alReves ? 63 - k : k, v = vista.t[s];
          return (
            <button key={s} type="button" disabled={!libres.includes(s)} onClick={() => pone(s)} data-testid={`mesa-celda-${s}`} aria-label={`Fila ${(s >> 3) + 1}, columna ${(s & 7) + 1}${v === null ? "" : v === 0 ? ": ficha negra" : ": ficha blanca"}${libres.includes(s) ? " (puedes poner)" : ""}`}>
              {(s >> 3) + 1}-{(s & 7) + 1}
            </button>
          );
        })}
      </div>
    </Lienzo>
  );
}

export function Go3D({ vista, jugar, ultima, ocupado, asientos, juegan, miAsiento, apura, contar }: PantallaMesaProps<VistaGo, number>) {
  const { mesa, setMesa, lista } = useMesa<MesaGo>();
  const [cenital, setCenital] = useState(false);
  const [elegida, setElegida] = useState<number | null>(null);
  const alReves = miAsiento === 1, n = ultima?.n ?? 0, L = vista.n, u = vista.ultima, fin = vista.ganador !== null;
  const mio = miAsiento !== null && juegan.includes(miAsiento) && !ocupado && !fin;
  const vale = (i: number) => mio && vista.t[i] === 0 && !vista.prohibidas.includes(i);
  useEffect(() => setElegida(null), [n, ocupado]);
  const { quieta, contando, viva, contada, aviso } = useVida(mesa, lista, { vista, n, fin, cenital, giro: alReves ? 180 : 0, contar, apura });
  const ultimaPuesta = quieta && !fin && u && u.i >= 0 ? u.i : null;
  useEffect(() => mesa?.marca(ultimaPuesta, elegida === null ? null : { i: elegida, quien: vista.turno }), [mesa, ultimaPuesta, elegida, vista.turno]);
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento) && quieta);
  function pone(i: number, seguro = false) {
    if (!vale(i)) return;
    // si las líneas quedan muy juntas para el dedo, primero se ve dónde caería
    if (!seguro && i !== elegida && (mesa?.paso() ?? 99) < 33) return setElegida(i);
    setElegida(null);
    jugar(i);
  }
  if (mesa) {
    mesa.usa(mio ? vista.t.map((_, i) => i) : []);
    mesa.sirve = vale;
    mesa.alTocar = (i) => pone(i);
  }
  const puntos = contada ? vista.cuenta?.puntos : undefined;
  const dice = (x: number) => (puntos ? <>{x} puntos</> : vista.captura ? <>{x} de 5 capturadas</> : x === 1 ? "1 capturada" : <>{x} capturadas</>);
  const placa = (a: 0 | 1, arriba: boolean) => (
    <Placa3D a={a} arriba={arriba} asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={fin} ficha={a === 0 ? "#191a1c" : "#f4efe4"} detalle={<Lleva mesa={mesa} a={a} viva={viva} son={(puntos ?? vista.capturadas)[a]} dice={dice} />} />
  );
  // las seis y media se ponen junto a la tapa de las blancas: el letrero sale del otro lado, para no taparlas
  const seis = aviso === "seis" && <span className="m3-turno md-brota md-medio" role="status">Las blancas suman 6 y medio</span>;
  return (
    <Lienzo<MesaGo>
      juego="go"
      aire={AIRES.jardin}
      crea={(e) => new MesaGo(e, L)}
      alCrear={setMesa}
      lista={lista}
      arriba={<>{placa(alReves ? 0 : 1, true)}{alReves && seis}</>}
      abajo={
        <>
          {elegida !== null ? <span className="m3-turno" role="status">Toca otra vez para poner la piedra</span>
            : aviso === "cuenta" ? <span className="m3-turno md-brota" role="status">Se cuenta el final</span>
            : seis ? !alReves && seis
            : u?.i === PASA && !fin && <span className="m3-turno md-brota" role="status"><span><Nombre de={asientos[u.quien]?.nombre ?? ""} /> pasó{mio && <>. Si tú también pasas, se cuenta</>}</span></span>}
          {contando && <span hidden data-contando />}
          {!contar && <div className="m3-fila" data-orilla="abajo">
            <Vista3D cenital={cenital} pon={setCenital} />
            <button type="button" className="m3-boton" disabled={!mio} onClick={() => jugar(PASA)} data-testid="mesa-pasar-turno"><Hand aria-hidden="true" /> Pasar</button>
          </div>}
          {placa(alReves ? 1 : 0, false)}
        </>
      }
    >
      <div className="m3-teclas" role="group" aria-label="Los cruces del tablero" style={{ gridTemplateColumns: `repeat(${L},1fr)` }}>
        {vista.t.map((_, k) => {
          const i = alReves ? L * L - 1 - k : k, v = vista.t[i];
          return (
            <button key={i} type="button" disabled={!vale(i)} onClick={() => pone(i, true)} data-testid={`mesa-cruce-${i}`} aria-label={`Fila ${Math.floor(i / L) + 1}, columna ${(i % L) + 1}${v === 0 ? "" : v === 1 ? ": piedra negra" : ": piedra blanca"}`}>
              {Math.floor(i / L) + 1}-{(i % L) + 1}
            </button>
          );
        })}
      </div>
    </Lienzo>
  );
}

export function Mancala3D({ vista, jugadas, jugar, ocupado, asientos, juegan, miAsiento, apura, contar }: PantallaMesaProps<VistaMancala, number>) {
  const { mesa, setMesa, lista } = useMesa<MesaMancala>();
  const [cenital, setCenital] = useState(false);
  const yo = miAsiento === 1 ? 1 : 0, libres = ocupado ? [] : jugadas, u = vista.ultima, { fin } = vista;
  const { quieta, contando, viva, aviso } = useVida(mesa, lista, { vista, n: vista.n, fin, cenital, giro: yo ? 180 : 0, contar, apura });
  const marcas = quieta ? libres : [];
  useEffect(() => mesa?.marca(marcas), [mesa, marcas.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento) && quieta);
  const siembra = (i: number) => libres.includes(i) && jugar(i);
  if (mesa) {
    mesa.usa(libres);
    mesa.sirve = (i) => libres.includes(i);
    mesa.alTocar = siembra;
  }
  const placa = (a: 0 | 1, arriba: boolean) => (
    <Placa3D a={a} arriba={arriba} asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={fin} ficha={a === yo ? "#5f7d59" : "#a2452c"} detalle={<Lleva mesa={mesa} a={a} viva={viva} son={vista.h[GRANERO[a]]} dice={(x) => (a === miAsiento ? <>{x} en tu granero</> : <>{x} en su granero</>)} />} />
  );
  // el letrero sale del lado contrario al granero donde está pasando todo, y se va después de leerlo para no tapar el otro
  const letrero = u && !fin && aviso && (u.captura ? (
    <span className="m3-turno md-brota md-medio" role="status"><span><Nombre de={asientos[u.a]?.nombre ?? ""} /> se llevó las de enfrente</span></span>
  ) : u.repite && (
    <span className="m3-turno md-brota md-medio" role="status"><span>Cayó en el granero: siembra otra vez <Nombre de={asientos[u.a]?.nombre ?? ""} /></span></span>
  ));
  return (
    <Lienzo<MesaMancala>
      juego="mancala"
      aire={AIRES.jardin}
      crea={(e) => new MesaMancala(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={<>{placa(yo ? 0 : 1, true)}{u?.a === yo && letrero}</>}
      abajo={
        <>
          {u?.a !== yo && letrero}
          {contando && <span hidden data-contando />}
          {!contar && <div className="m3-fila" data-orilla="abajo"><Vista3D cenital={cenital} pon={setCenital} /></div>}
          {placa(yo, false)}
        </>
      }
    >
      <div className="m3-teclas m3-lista" role="group" aria-label="Tus hoyos">
        {hoyosDe(yo).map((i, k) => (
          <button key={i} type="button" disabled={!libres.includes(i)} onClick={() => siembra(i)} data-testid={`mesa-hoyo-${i}`}>
            Hoyo {k + 1}: {vista.h[i]} piedras
          </button>
        ))}
      </div>
    </Lienzo>
  );
}
