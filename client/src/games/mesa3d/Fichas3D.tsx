/** Las damas, el cuatro en línea y el tres en raya en 3D (diseños de Luis, 26-dic-2026): tu lado abajo, se toca o se arrastra. */
import { useEffect, useRef, useState } from "react";
import type { VistaDamas } from "@shared/mesa/damas";
import { COLUMNAS, FILAS, type VistaCuatro } from "@shared/mesa/cuatro-en-raya";
import type { VistaTres } from "@shared/mesa/tres-en-raya";
import type { PantallaMesaProps } from "../templo/mesa";
import { useMiTurno } from "../templo/mesa/vida";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { Placa3D, Vista3D } from "./comun3d";
import { MesaCuatro, MesaDamas, MesaTres } from "./fichas-mesas";

/** La mesa, cuando ya está hecha y con sus texturas. */
function useMesa<T extends { listas?: () => Promise<unknown>; m: { listas: () => Promise<unknown> } }>() {
  const [mesa, setMesa] = useState<T | null>(null);
  const [lista, setLista] = useState(false);
  useEffect(() => {
    if (mesa) void mesa.m.listas().then(() => setLista(true));
  }, [mesa]);
  return { mesa, setMesa, lista };
}

/** ¿Este tramo de las damas come? (hay una ficha en medio) */
function come(t: number[], a: number, b: number): boolean {
  const df = Math.sign((b >> 3) - (a >> 3)), dc = Math.sign((b & 7) - (a & 7));
  for (let f = (a >> 3) + df, c = (a & 7) + dc; f * 8 + c !== b && f >= 0 && f < 8 && c >= 0 && c < 8; f += df, c += dc) if (t[f * 8 + c]) return true;
  return false;
}

export function Damas3D({ vista, jugadas, jugar, ultima, ocupado, asientos, juegan, miAsiento }: PantallaMesaProps<VistaDamas, number[]>) {
  const { mesa, setMesa, lista } = useMesa<MesaDamas>();
  const [cenital, setCenital] = useState(false);
  const [camino, setCamino] = useState<number[]>([]);
  const alReves = miAsiento === 1, n = ultima?.n ?? 0;
  useEffect(() => setCamino([]), [n, ocupado]);
  const validas = ocupado ? [] : jugadas;
  const origenes = [...new Set(validas.map((j) => j[0]))];
  const sigue = camino.length ? validas.filter((j) => j.length > camino.length && camino.every((x, i) => j[i] === x)) : [];
  const destinos = [...new Set(sigue.map((j) => j[camino.length]))];
  const hayQueComer = validas.length > 0 && come(vista.t, validas[0][0], validas[0][1]);
  const clave = [camino.join(), destinos.join(), hayQueComer && !camino.length ? origenes.join() : "", n].join("|");

  useEffect(() => mesa?.mira(cenital, alReves ? 180 : 0), [mesa, cenital, alReves]);
  useEffect(() => mesa?.pon(vista, n), [mesa, vista, n]);
  useEffect(() => mesa?.marca({ camino, destinos, obligadas: hayQueComer && !camino.length ? origenes : [], ultima: camino.length ? [] : (vista.ultima?.camino ?? []) }), [mesa, clave]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));

  function tocar(s: number, arrastrada = false) {
    if (camino.length && destinos.includes(s)) {
      const nuevo = [...camino, s], quedan = validas.filter((j) => nuevo.every((x, i) => j[i] === x));
      if (quedan.length === 1) {
        jugar(quedan[0]);
        setCamino([]);
      } else setCamino(nuevo);
      return;
    }
    setCamino(origenes.includes(s) && (arrastrada || camino[0] !== s || camino.length > 1) ? [s] : []);
  }
  if (mesa) {
    mesa.usa([...origenes, ...destinos]);
    mesa.sirve = (s) => origenes.includes(s) || destinos.includes(s);
    mesa.seLleva = (s) => origenes.includes(s);
    mesa.alTocar = tocar;
  }
  const placa = (a: 0 | 1, arriba: boolean) => (
    <Placa3D a={a} arriba={arriba} asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={vista.fin} ficha={a === 0 ? "#f2e6d2" : "#2b2019"} detalle={<>{vista.fichas[a]} fichas</>} />
  );
  return (
    <Lienzo<MesaDamas>
      juego="damas"
      aire={AIRES.jardin}
      crea={(e) => new MesaDamas(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={placa(alReves ? 0 : 1, true)}
      abajo={
        <>
          {hayQueComer && <span className="m3-turno" role="status">¡Hay que comer!</span>}
          <div className="m3-fila" data-orilla="abajo"><Vista3D cenital={cenital} pon={setCenital} /></div>
          {placa(alReves ? 1 : 0, false)}
        </>
      }
    >
      <div className="m3-teclas" role="group" aria-label="Las casillas del tablero">
        {Array.from({ length: 64 }, (_, k) => {
          const s = alReves ? 63 - k : k, v = vista.t[s];
          if (((s >> 3) + (s & 7)) % 2 === 0) return <span key={s} />;
          return (
            <button key={s} type="button" disabled={ocupado} onClick={() => tocar(s)} data-testid={`mesa-damas-${s}`} aria-label={`Fila ${8 - (s >> 3)}, columna ${(s & 7) + 1}${v ? (v > 0 ? ": ficha blanca" : ": ficha negra") : ""}${destinos.includes(s) ? " (puedes ir aquí)" : ""}`}>
              {8 - (s >> 3)}-{(s & 7) + 1}
            </button>
          );
        })}
      </div>
    </Lienzo>
  );
}

export function Cuatro3D({ vista, jugadas, jugar, ocupado, asientos, juegan, miAsiento }: PantallaMesaProps<VistaCuatro, number>) {
  const { mesa, setMesa, lista } = useMesa<MesaCuatro>();
  const [frente, setFrente] = useState(false);
  const puedo = ocupado ? [] : jugadas, yo = miAsiento === 1 ? 1 : 0;
  useEffect(() => mesa?.mira(frente), [mesa, frente]);
  useEffect(() => mesa?.pon(vista), [mesa, vista]);
  useEffect(() => mesa?.marca(puedo), [mesa, puedo.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));
  const suelta = (c: number) => puedo.includes(c) && jugar(c);
  if (mesa) {
    mesa.usa(puedo);
    mesa.sirve = (c) => puedo.includes(c);
    mesa.alTocar = suelta;
  }
  const son = [0, 1].map((q) => vista.t.filter((x) => x === q).length);
  const fin = !!vista.linea || son[0] + son[1] === COLUMNAS * FILAS;
  const placa = (a: 0 | 1, arriba: boolean) => <Placa3D a={a} arriba={arriba} asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={fin} ficha={a === 0 ? "#b22a20" : "#d9a03a"} detalle={a === 0 ? "Fichas rojas" : "Fichas doradas"} />;
  return (
    <Lienzo<MesaCuatro>
      juego="cuatro-en-raya"
      aire={AIRES.tarde}
      crea={(e) => new MesaCuatro(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={placa(yo === 0 ? 1 : 0, true)}
      abajo={
        <>
          <div className="m3-fila" data-orilla="abajo"><Vista3D cenital={frente} pon={setFrente} plana="De frente" /></div>
          {placa(yo, false)}
        </>
      }
    >
      <div className="m3-teclas m3-lista" role="group" aria-label="Las columnas">
        {Array.from({ length: COLUMNAS }, (_, c) => (
          <button key={c} type="button" disabled={!puedo.includes(c)} onClick={() => suelta(c)} data-testid={`mesa-columna-${c}`}>Columna {c + 1}</button>
        ))}
      </div>
    </Lienzo>
  );
}

export function Tres3D({ vista, jugadas, jugar, ultima, ocupado, asientos, juegan, miAsiento }: PantallaMesaProps<VistaTres, number>) {
  const { mesa, setMesa, lista } = useMesa<MesaTres>();
  const [cenital, setCenital] = useState(false);
  const puedo = ocupado ? [] : jugadas, yo = miAsiento === 1 ? 1 : 0;
  const reciente = !vista.linea && typeof ultima?.jugada === "number" ? (ultima.jugada as number) : null;
  const antes = useRef(false);
  useEffect(() => {
    mesa?.mira(cenital, 0, antes.current ? 900 : 0);
    antes.current = !!mesa;
  }, [mesa, cenital]);
  useEffect(() => mesa?.pon(vista), [mesa, vista]);
  useEffect(() => mesa?.marca(puedo, reciente), [mesa, puedo.join(), reciente]); // eslint-disable-line react-hooks/exhaustive-deps
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));
  const pone = (i: number) => puedo.includes(i) && jugar(i);
  if (mesa) {
    mesa.usa(puedo);
    mesa.sirve = (i) => puedo.includes(i);
    mesa.alTocar = pone;
  }
  const fin = !!vista.linea || vista.tablero.every((x) => x !== null);
  const placa = (a: 0 | 1, arriba: boolean) => <Placa3D a={a} arriba={arriba} asientos={asientos} juegan={juegan} miAsiento={miAsiento} fin={fin} ficha={a === 0 ? "#d2a766" : "#17120f"} detalle={a === 0 ? "Equis de bronce" : "Aros negros"} />;
  return (
    <Lienzo<MesaTres>
      juego="tres-en-raya"
      aire={AIRES.manana}
      crea={(e) => new MesaTres(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={placa(yo === 0 ? 1 : 0, true)}
      abajo={
        <>
          <div className="m3-fila" data-orilla="abajo"><Vista3D cenital={cenital} pon={setCenital} /></div>
          {placa(yo, false)}
        </>
      }
    >
      <div className="m3-teclas m3-lista" role="group" aria-label="Las casillas del tablero">
        {vista.tablero.map((x, i) => (
          <button key={i} type="button" disabled={!puedo.includes(i)} onClick={() => pone(i)} data-testid={`mesa-celda-${i}`} aria-label={`Fila ${Math.floor(i / 3) + 1}, columna ${(i % 3) + 1}${x === null ? "" : x === 0 ? ": equis" : ": aro"}`}>{i + 1}</button>
        ))}
      </div>
    </Lienzo>
  );
}
