/** El reversi, el go y el mancala en 3D (diseños de Luis, 26-dic-2026): tu lado queda siempre abajo y se juega de un toque. */
import { useEffect, useState } from "react";
import { Hand } from "lucide-react";
import { PASA, type VistaGo } from "@shared/mesa/go";
import { GRANERO, hoyosDe, type VistaMancala } from "@shared/mesa/mancala";
import type { VistaReversi } from "@shared/mesa/reversi";
import type { PantallaMesaProps } from "../templo/mesa";
import { useMiTurno } from "../templo/mesa/vida";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { Nombre, Placa3D, Vista3D } from "./comun3d";
import { MesaGo, MesaMancala, MesaReversi } from "./maderas-mesas";

/** La mesa, cuando ya está hecha y con sus texturas. */
export function useMesa<T extends { m: { listas: () => Promise<unknown> } }>() {
  const [mesa, setMesa] = useState<T | null>(null);
  const [lista, setLista] = useState(false);
  useEffect(() => {
    if (mesa) void mesa.m.listas().then(() => setLista(true));
  }, [mesa]);
  return { mesa, setMesa, lista };
}

export function Reversi3D({ vista, jugadas, jugar, ultima, ocupado, asientos, juegan, miAsiento }: PantallaMesaProps<VistaReversi, number>) {
  const { mesa, setMesa, lista } = useMesa<MesaReversi>();
  const [cenital, setCenital] = useState(false);
  const alReves = miAsiento === 1, n = ultima?.n ?? 0, libres = ocupado ? [] : jugadas, u = vista.ultima;
  useEffect(() => mesa?.mira(cenital, alReves ? 180 : 0), [mesa, cenital, alReves]);
  useEffect(() => mesa?.pon(vista, n), [mesa, vista, n]);
  useEffect(() => mesa?.marca(libres, u?.i ?? null), [mesa, libres.join(), u?.i]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));
  const pone = (s: number) => libres.includes(s) && jugar(s);
  if (mesa) {
    mesa.usa(libres);
    mesa.sirve = (s) => libres.includes(s);
    mesa.alTocar = pone;
  }
  const placa = (a: 0 | 1, arriba: boolean) => (
    <Placa3D a={a} arriba={arriba} asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={vista.fin} ficha={a === 0 ? "#1b1a1a" : "#efe5d2"} detalle={vista.cuenta[a] === 1 ? "1 ficha" : <>{vista.cuenta[a]} fichas</>} />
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
          {u?.paso && !vista.fin && <span className="m3-turno" role="status"><span><Nombre de={asientos[1 - u.quien]?.nombre ?? ""} /> no tiene dónde poner: pasa</span></span>}
          <div className="m3-fila" data-orilla="abajo"><Vista3D cenital={cenital} pon={setCenital} /></div>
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

export function Go3D({ vista, jugar, ultima, ocupado, asientos, juegan, miAsiento }: PantallaMesaProps<VistaGo, number>) {
  const { mesa, setMesa, lista } = useMesa<MesaGo>();
  const [cenital, setCenital] = useState(false);
  const [elegida, setElegida] = useState<number | null>(null);
  const alReves = miAsiento === 1, n = ultima?.n ?? 0, L = vista.n, u = vista.ultima, fin = vista.ganador !== null;
  const mio = miAsiento !== null && juegan.includes(miAsiento) && !ocupado && !fin;
  const vale = (i: number) => mio && vista.t[i] === 0 && !vista.prohibidas.includes(i);
  useEffect(() => setElegida(null), [n, ocupado]);
  useEffect(() => mesa?.mira(cenital, alReves ? 180 : 0), [mesa, cenital, alReves]);
  useEffect(() => mesa?.pon(vista, n), [mesa, vista, n]);
  useEffect(() => mesa?.marca(u && u.i >= 0 && !fin ? u.i : null, elegida === null ? null : { i: elegida, quien: vista.turno }), [mesa, u?.i, elegida, fin, vista.turno]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));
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
  const placa = (a: 0 | 1, arriba: boolean) => (
    <Placa3D
      a={a} arriba={arriba} asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={fin} ficha={a === 0 ? "#191a1c" : "#f4efe4"}
      detalle={vista.cuenta ? <>{vista.cuenta.puntos[a]} puntos</> : vista.captura ? <>{vista.capturadas[a]} de 5 capturadas</> : vista.capturadas[a] === 1 ? "1 capturada" : <>{vista.capturadas[a]} capturadas</>}
    />
  );
  return (
    <Lienzo<MesaGo>
      juego="go"
      aire={AIRES.jardin}
      crea={(e) => new MesaGo(e, L)}
      alCrear={setMesa}
      lista={lista}
      arriba={placa(alReves ? 0 : 1, true)}
      abajo={
        <>
          {elegida !== null ? <span className="m3-turno" role="status">Toca otra vez para poner la piedra</span> : u?.i === PASA && !fin && (
            <span className="m3-turno" role="status"><span><Nombre de={asientos[u.quien]?.nombre ?? ""} /> pasó{mio && <>. Si tú también pasas, se cuenta</>}</span></span>
          )}
          <div className="m3-fila" data-orilla="abajo">
            <Vista3D cenital={cenital} pon={setCenital} />
            <button type="button" className="m3-boton" disabled={!mio} onClick={() => jugar(PASA)} data-testid="mesa-pasar-turno"><Hand aria-hidden="true" /> Pasar</button>
          </div>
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

export function Mancala3D({ vista, jugadas, jugar, ocupado, asientos, juegan, miAsiento }: PantallaMesaProps<VistaMancala, number>) {
  const { mesa, setMesa, lista } = useMesa<MesaMancala>();
  const [cenital, setCenital] = useState(false);
  const yo = miAsiento === 1 ? 1 : 0, libres = ocupado ? [] : jugadas, u = vista.ultima;
  useEffect(() => mesa?.mira(cenital, yo ? 180 : 0), [mesa, cenital, yo]);
  useEffect(() => mesa?.pon(vista), [mesa, vista]);
  useEffect(() => mesa?.marca(libres), [mesa, libres.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));
  const siembra = (i: number) => libres.includes(i) && jugar(i);
  if (mesa) {
    mesa.usa(libres);
    mesa.sirve = (i) => libres.includes(i);
    mesa.alTocar = siembra;
  }
  const placa = (a: 0 | 1, arriba: boolean) => (
    <Placa3D a={a} arriba={arriba} asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={vista.fin} ficha={a === yo ? "#5f7d59" : "#a2452c"} detalle={a === miAsiento ? <>{vista.h[GRANERO[a]]} en tu granero</> : <>{vista.h[GRANERO[a]]} en su granero</>} />
  );
  return (
    <Lienzo<MesaMancala>
      juego="mancala"
      aire={AIRES.jardin}
      crea={(e) => new MesaMancala(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={placa(yo ? 0 : 1, true)}
      abajo={
        <>
          {!vista.fin && !ocupado && (u?.captura ? <span className="m3-turno" role="status"><span><Nombre de={asientos[u.a]?.nombre ?? ""} /> se llevó las de enfrente</span></span> : u?.repite && <span className="m3-turno" role="status"><span>Cayó en el granero: siembra otra vez <Nombre de={asientos[u.a]?.nombre ?? ""} /></span></span>)}
          <div className="m3-fila" data-orilla="abajo"><Vista3D cenital={cenital} pon={setCenital} /></div>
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
