/**
 * Las damas chinas en 3D (shared/mesa/damas-chinas.ts): se toca una canica (o se lleva con el dedo) y se encienden los hoyos a
 * donde puede ir. La mesa cuenta lo que pasa jugada por jugada; los nombres, las cuentas y la frase van con lo que ya se vio.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CELDAS, DAMAS_CHINAS, PUNTAS, enfrente, todasLasJugadas, type DamasChinasVista, type JugadaDamasChinas, type MovDC } from "@shared/mesa/damas-chinas";
import { mesaSonido, nota } from "../templo/mesa/mesa-sonido";
import { AvisoMesa, Confeti, RelojAnillo, Sello, colorDe, quedaMs, sinRobot, useAhora, useAvisoCorto, useGolpeFinal, useMusicaDeJuego, type PropsMesa } from "../templo/mesa/vida";
import { Gente, Nombre, Vista3D } from "./comun3d";
import { MesaDamasChinas } from "./damas-chinas-mesa";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import "./damas-chinas.css";

const ultimo = (m: MovDC) => m.camino[m.camino.length - 1];
/** La fila (1: la punta de donde salí, 17: el fondo de mi meta) y el lugar en la fila, de izquierda a derecha. */
function direccion(i: number, mia: number) {
  const { eje, signo } = PUNTAS[mia], val = (k: number) => -signo * [CELDAS[k].x, CELDAS[k].y, CELDAS[k].z][eje], t = (mia * Math.PI) / 3;
  const x = (k: number) => CELDAS[k].px * Math.cos(t) + CELDAS[k].py * Math.sin(t);
  return { fila: val(i) + 9, lugar: CELDAS.filter((c) => val(c.i) === val(i) && x(c.i) < x(i) - 0.01).length + 1 };
}

export function DamasChinas3D({ vista: v, nombres, bots, jugar, recibidaEn, contar }: PropsMesa<DamasChinasVista, JugadaDamasChinas>) {
  useMusicaDeJuego("damas-chinas");
  const ahora = useAhora(250);
  const [mesa, setMesa] = useState<MesaDamasChinas | null>(null);
  const [lista, setLista] = useState(false);
  const [cenital, setCenital] = useState(false);
  const [vistaYa, setVistaYa] = useState<DamasChinasVista | null>(null);
  const [turno, setTurno] = useState<number | null>(null);
  const [elegida, setElegida] = useState<number | null>(null);
  const [aviso, setAviso] = useAvisoCorto();
  const [sello, setSello] = useState<{ n: number; texto: string; sub?: string; color?: string } | null>(null);
  const [confeti, setConfeti] = useState(0);
  const mandando = useRef(false);
  // el resultado espera a que se vea cómo llegaron las diez (si se abre una partida ya terminada, no)
  const [visto, setVisto] = useState(v.fase === "fin" && !contar), contando = v.fase === "fin" && !visto;
  const yo = v.yo, miTurno = yo !== null && v.turno === yo && v.fase === "jugando";

  /** A dónde puede ir cada canica mía. */
  const jugadas = useMemo(() => {
    const m = new Map<number, MovDC[]>();
    if (miTurno) for (const j of todasLasJugadas(v, yo!)) m.set(j.desde, [...(m.get(j.desde) ?? []), j]);
    return m;
  }, [v, miTurno, yo]);
  const destinos = elegida === null ? [] : (jugadas.get(elegida) ?? []);

  useEffect(() => {
    if (mesa) void mesa.m.listas().then(() => setLista(true));
  }, [mesa]);
  useEffect(() => mesa?.mira(cenital, 0), [mesa, cenital]);
  useEffect(() => {
    if (!mesa || !lista) return;
    mesa.alCuadrar = (x) => {
      setVistaYa(x);
      setTurno(x.turno);
      if (x.fase === "fin" && !mesa.cuentaFinal) setTimeout(() => setVisto(true), 900);
    };
    mesa.alAcabar = () => setVisto(true);
    mesa.alPasar = (ev) => {
      if (ev.t === "turno") {
        setTurno(ev.a);
        if (ev.a === yo) mesaSonido.turno();
      } else if (ev.t === "mueve" && ev.camino.length >= 3) [1319, 1568, 2093].forEach((f, k) => nota(f, 0.04 + k * 0.07, 0.3, "triangle", 0.09));
      else if (ev.t === "llego") {
        setConfeti((x) => x + 1);
        mesaSonido.fiesta();
        setSello({ n: ev.n, texto: "¡Llegó a la meta!", sub: nombres[ev.a], color: colorDe(ev.a) });
      }
    };
    mesa.pon(v, contar);
  }, [mesa, lista, v]); // eslint-disable-line react-hooks/exhaustive-deps
  // un toque apura el final; y si la página se quedó dormida, el resultado sale igual
  useEffect(() => {
    if (!contando) return;
    const apura = () => mesa?.apuraFinal(), x = setTimeout(() => setVisto(true), 14000);
    window.addEventListener("pointerdown", apura);
    return () => (clearTimeout(x), window.removeEventListener("pointerdown", apura));
  }, [contando, mesa]);
  // otra jugada en la mesa: lo elegido se suelta
  useEffect(() => setElegida(null), [v.hoyos, miTurno]);
  useEffect(() => {
    if (!mesa || !lista) return;
    if (elegida !== null) mesa.termina();
    mesa.elige(elegida, destinos.map((m) => ({ i: ultimo(m), saltos: m.camino.length })));
  }, [mesa, lista, elegida]); // eslint-disable-line react-hooks/exhaustive-deps

  async function mover(m: MovDC) {
    if (mandando.current) return;
    mandando.current = true;
    mesa?.promete(ultimo(m));
    const r = await jugar({ t: "mover", desde: m.desde, camino: m.camino });
    mandando.current = false;
    if (r.ok) return;
    mesa?.deshaz();
    setElegida(null);
    if (r.message) setAviso(r.message);
  }
  function tocar(i: number, arrastrada = false) {
    if (!miTurno || mandando.current) return;
    const m = destinos.find((x) => ultimo(x) === i);
    if (m) return void mover(m);
    if (v.hoyos[i] !== yo) return setElegida(null);
    if (!jugadas.has(i)) {
      mesa?.termina();
      mesa?.niega(i);
      mesaSonido.mal();
      setElegida(null);
      return setAviso("Esa canica no tiene a dónde ir.");
    }
    mesaSonido.canica(0);
    setElegida(i === elegida && !arrastrada ? null : i);
  }
  if (mesa) {
    const mias = miTurno ? v.hoyos.flatMap((a, i) => (a === yo ? [i] : [])) : [], van = destinos.map(ultimo);
    mesa.usa([...mias, ...van], miTurno);
    mesa.sirve = (i) => miTurno && (v.hoyos[i] === yo || van.includes(i));
    mesa.seLleva = (i) => jugadas.has(i);
    mesa.alTocar = tocar;
  }
  useGolpeFinal(v.fase === "fin" && !contando, v.ganador !== null && v.ganador === yo, yo !== null && !contar);

  const asientos = nombres.map((nombre, n) => ({ n, nombre, bot: bots[n] }) as never);
  // mientras mi canica va saltando ya no me toca: se nombra a quien sigue
  const foto = vistaYa ?? v, va = turno ?? v.turno, juega = va === yo && !miTurno ? v.turno : va, mio = miTurno && juega === yo;
  const frase: ReactNode =
    v.fase === "preparar" ? (
      <>Lleva tus diez canicas a la punta de tu color.</>
    ) : v.fase === "fin" ? (
      foto.fase !== "fin" && v.ganador !== null ? <>¡La última canica!</> : v.ganador === null ? <>Terminó la partida.</> : v.ganador === yo ? <>¡Llevaste tus diez canicas a la meta!</> : `¡${sinRobot(nombres[v.ganador] ?? "")} llevó sus diez canicas a la meta!`
    ) : mio ? (
      elegida === null ? <>Te toca: toca una de tus canicas.</> : <>Ahora toca un hoyo encendido.</>
    ) : (
      <>Juega <Nombre de={nombres[juega] ?? ""} /></>
    );
  const de = (i: number) => direccion(i, yo === null ? 0 : v.puntas[yo]);
  return (
    <Lienzo<MesaDamasChinas>
      juego="damas-chinas"
      aire={AIRES.jardin}
      crea={(e) => new MesaDamasChinas(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={<Gente asientos={asientos} juegan={v.fase === "jugando" ? [juega] : []} color={colorDe} detalle={(a) => <span aria-label={`${foto.enMeta[a] ?? 0} de 10 en la meta`}>{foto.enMeta[a] ?? 0}/10</span>} />}
      abajo={
        <div className="dch-abajo" data-orilla="abajo">
          <p className="m3-pista" role="status" data-mio={mio || undefined}>{frase}</p>
          <div className="m3-fila">
            {v.fase !== "fin" && <span className="dch-reloj"><RelojAnillo ms={quedaMs(v.restanteMs, recibidaEn, ahora)} total={v.fase === "preparar" ? DAMAS_CHINAS.prepararMs : v.turnoMs} tam={42} /></span>}
            {!contar && <Vista3D cenital={cenital} pon={setCenital} />}
          </div>
        </div>
      }
    >
      {contando && <span hidden data-contando />}
      <Confeti disparo={confeti} />
      {sello && <Sello llave={sello.n} texto={sello.texto} sub={sello.sub} color={sello.color} />}
      <div className="dch-aviso"><AvisoMesa texto={aviso} /></div>
      <div className="m3-teclas m3-lista" role="group" aria-label="Tus canicas y a dónde pueden ir">
        {[...jugadas.keys()].map((i) => (
          <button key={i} type="button" aria-pressed={i === elegida} onClick={() => tocar(i)} data-testid={`dc-hoyo-${i}`}>{`Canica de la fila ${de(i).fila}, lugar ${de(i).lugar}`}</button>
        ))}
        {destinos.map((m) => (
          <button key={`a${ultimo(m)}`} type="button" onClick={() => tocar(ultimo(m))} data-testid={`dc-hoyo-${ultimo(m)}`}>{`Llevarla a la fila ${de(ultimo(m)).fila}, lugar ${de(ultimo(m)).lugar}`}</button>
        ))}
      </div>
    </Lienzo>
  );
}
