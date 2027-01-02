/**
 * El pool en 3D (pedido de Luis, 2-ene-2027; docs/pool.md): se apunta arrastrando sobre la mesa, se jala el taco en la barra y se suelta;
 * en la bola grande se escoge dónde pegarle. Se mira en 3D, desde arriba o detrás del taco.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as Toque, type ReactNode } from "react";
import { RotateCcw, Target } from "lucide-react";
import { VUELTA, haciaDonde } from "@shared/mesa/pool-fisica";
import { buenas, esDe, hayQueCantar, juega, porLaOcho, type EstadoPool, type Falta, type Grupo, type JugadaPool, type Lado, type TiroPool, type VistaPool } from "@shared/mesa/pool-reglas";
import type { PantallaMesaProps } from "../templo/mesa";
import { mandaApunta, useApunta } from "../mesa/apunta";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { Cara, useMiTurno } from "../templo/mesa/vida";
import { Nombre } from "./comun3d";
import type { Aire } from "./escena";
import { Lienzo } from "./Lienzo";
import { MesaPool, type Mira } from "./pool-mesa";
import { alEmpezar } from "./pool-mira";
import { colorDeBola } from "./pool-piezas";
import { poolSonido } from "./pool-sonido";
import "./pool.css";

const SALON: Aire = { pared: "#54463a", piso: "#241c17", ventana: "#ffe2b8", cielo: "#cbbba9", sol: "#fff0d8", fuerza: 1.05, hojas: false };
const MIRAS: Record<Mira, string> = { "3d": "3D", arriba: "Cenital", taco: "Taco" };
/** Lo que se guarda en el teléfono: cómo le gusta mirar y si ya tiró alguna vez. */
const COMO_MIRA = "pool-vista", SABE = "pool-sabe";
const lee = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const guarda = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* sin espacio: vale para esta partida */
  }
};
const guardada = (): Mira => {
  const v = lee(COMO_MIRA);
  return v && v in MIRAS ? (v as Mira) : "3d";
};
const DE_FALTA: Record<Falta, string> = { blanca: "Cayó la blanca", nada: "No tocó ninguna bola", otra: "Tocó primero otra bola", banda: "Ninguna llegó a una banda", saque: "El saque no abrió las bolas", tiempo: "Se acabó el tiempo" };
/** Ganó metiendo la suya (no porque el otro se equivocó). */
const gano = (v: VistaPool) => v.porque === "ocho" || v.porque === "nueve";
/** Con menos de esto jalado, se suelta sin tirar. */
const MINIMO = 25;
/** La mesa como estaba antes del último tiro. */
function antesDe(v: VistaPool): VistaPool {
  const u = v.ultimo!, metio = u.falta ? 0 : u.caen.filter(([x]) => x > 0 && x !== u.vuelve && (v.mod === "nueve" || u.saque || x === 8 || esDe(x, v.grupos[u.de]))).length;
  return {
    ...v, mesa: u.antes, turno: u.de, saque: u.saque, mano: null, racha: 0, gano: null, porque: null, ultimo: null,
    grupos: u.reparte ? [null, null] : v.grupos, metidas: u.de === 0 ? [v.metidas[0] - metio, v.metidas[1]] : [v.metidas[0], v.metidas[1] - metio],
  };
}

/** Cómo queda la mesa al terminar de verse: si se acabó la partida, lo que cayó ya no vuelve. */
const queda = (v: VistaPool) => (v.gano === null ? v.mesa : v.mesa.filter(([x]) => !v.ultimo!.caen.some(([c]) => c === x)));

type Aviso = { n: number; malo?: boolean; texto: ReactNode };

export function Pool3D({ vista, jugar, ultima, ocupado, asientos, juegan, miAsiento, apura, contar }: PantallaMesaProps<VistaPool, JugadaPool>) {
  const [mesa, setMesa] = useState<MesaPool | null>(null);
  const [lista, setLista] = useState(false);
  const [mira, setMira] = useState(guardada);
  // lo que ya se vio entero: los marcadores no se adelantan a las bolas
  const [puesta, setPuesta] = useState(vista);
  const [viendo, setViendo] = useState(false);
  const [caidas, setCaidas] = useState<number[]>([]);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [cuento, setCuento] = useState<ReactNode>(null);
  const [visto, setVisto] = useState(vista.gano !== null && !contar);
  const [efecto, setEfecto] = useState<[number, number]>([0, 0]);
  const [abierta, setAbierta] = useState(false);
  const [jalado, setJalado] = useState(0);
  const [cantada, setCantada] = useState<number | null>(null);
  /** Con la blanca en la mano: ya la dejó donde quería. */
  const [colocada, setColocada] = useState(false);
  /** La primera vez se le dice cómo apuntar y cómo tirar. */
  const [sabe, setSabe] = useState(() => lee(SABE) !== null);
  const [apunto, setApunto] = useState(false), rumbo0 = useRef(0);
  const n = ultima?.n ?? 0;
  /** La última jugada que ya se empezó a mostrar (`vi` para preguntar al momento, `vio` para dibujar). */
  const vi = useRef<number | null>(null);
  const [vio, setVio] = useState<number | null>(null);
  /** El tiro que acabo de hacer: se ve de una vez, sin esperar a que el servidor lo devuelva. */
  const mio = useRef<{ n: number; llego: VistaPool | null } | null>(null);
  /** Los tiros que llegaron mientras se veía otro: se ven después, uno detrás de otro. */
  const cola = useRef<{ n: number; v: VistaPool }[]>([]);
  /** Qué jugada es la que muestra `puesta`. */
  const nPuesta = useRef(n);
  /** El tiro que se está viendo por primera vez: en la bola 9 se cuentan las que van entrando. */
  const enCurso = useRef<VistaPool["ultimo"]>(null);
  const yo = miAsiento === 0 || miAsiento === 1 ? (miAsiento as Lado) : null;
  /** Quién va a la izquierda: yo; con dos en un teléfono, quien sacó (no se cambian de lado en cada turno). */
  const izq = useRef<Lado>(yo ?? 0);
  if (!vista.ultimo) izq.current = yo ?? 0;
  // (con un tiro mío que el servidor todavía no confirma no se puede tirar otro: la mesa que se ve aún no es la de la partida)
  const meToca = yo !== null && juegan.includes(yo) && !viendo && puesta.gano === null && !contar && vio === n && nPuesta.current === n;
  const puedo = meToca && !ocupado && !!mesa && lista;
  const canta = hayQueCantar(puesta, puesta.turno);
  const quien = (a: number) => <Nombre de={asientos[a]?.nombre ?? ""} />;

  // ---------------------------------------------------------------- ver los tiros
  const ultimoAviso = useRef(0);
  const avisa = (texto: ReactNode, malo = false) => setAviso({ n: ++ultimoAviso.current, texto, malo });
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3200);
    return () => clearTimeout(t);
  }, [aviso]);
  const ahora = useRef({ yo, apura, vista });
  ahora.current = { yo, apura, vista };

  /** Muestra el último tiro de esa partida (la jugada `k`) y, al terminar, la deja puesta. `tarde`: ya hay que alcanzar al otro. */
  function ver(v: VistaPool, k: number, conAviso: boolean, tarde = false) {
    const u = v.ultimo;
    if (!mesa || !u) return;
    if (nPuesta.current !== k - 1) setPuesta(antesDe(v));
    nPuesta.current = k;
    enCurso.current = u;
    setViendo(true);
    setCaidas([]);
    setAbierta(false);
    if (!tarde) setAviso(null);
    mesa.toca({ mio: false, de: u.de, mano: null, larga: v.guia === "larga", buenas: [], canta: false });
    mesa.tira(u, queda(v), { aviso: conAviso, lento: tarde ? 0.75 : 1, gana: gano(v) ? (v.mod === "nueve" ? 9 : 8) : null }, () => acaba(v));
  }
  /** Lo que vale es lo que dice el servidor: si no es lo que se calculó aquí, se pone lo suyo. */
  const corrige = (v: VistaPool, aqui: VistaPool) => void (JSON.stringify(v.mesa) !== JSON.stringify(aqui.mesa) && mesa!.pon(queda(v)));
  /** Los de los demás se ven apuntar; el mío ya lo apunté yo. */
  const conSuAviso = (v: VistaPool) => v.ultimo?.de !== yo || asientos[v.ultimo.de]?.bot !== null;
  function acaba(v0: VistaPool) {
    const llego = mio.current?.llego, v = llego ?? v0, u = v.ultimo!, { yo: soy, apura: sigue } = ahora.current;
    if (llego) (mio.current = null), corrige(llego, v0);
    enCurso.current = null;
    setPuesta(v);
    setCaidas([]);
    setViendo(false);
    if (v.gano !== null) return final(v);
    const toca = v.turno === soy;
    if (u.falta) {
      mesaSonido.mal();
      avisa(<><b>{DE_FALTA[u.falta]}</b>{toca ? <span>Pon la blanca donde quieras.</span> : <span>La blanca pasa a {quien(v.turno)}</span>}</>, true);
    } else if (u.reparte) {
      mesaSonido.bien();
      const g = soy !== null ? v.grupos[soy]! : u.reparte;
      avisa(soy !== null ? <><b>{g === "lisas" ? "Te tocan las lisas" : "Te tocan las rayadas"}</b><span>{g === "lisas" ? "Del 1 al 7, de un solo color." : "Del 9 al 15, con su franja."}</span></> : <b>{g === "lisas" ? "Lisas" : "Rayadas"}: {quien(u.de)}</b>);
    } else if (u.vuelve === 8) avisa(<b>La 8 vuelve a la mesa</b>);
    else if (v.racha > 1) {
      mesaSonido.bien();
      avisa(<b>¡Van {v.racha} seguidas!</b>);
    } else if (u.sigue && toca) avisa(<b>¡Buena! Sigues tú</b>);
    if (sigue) setTimeout(() => ahora.current.apura?.(), 700);
  }
  function final(v: VistaPool) {
    const u = v.ultimo!, bola = v.mod === "nueve" ? 9 : 8, cayo = u.caen.find(([x]) => x === bola), bien = gano(v);
    const fin = () => (setCuento(null), setVisto(true));
    if (!bien) {
      setCuento(v.porque === "antes" ? "La 8 cayó antes de tiempo" : v.porque === "falta" ? "Metió la 8, pero con falta" : "La 8 entró en otra tronera");
      mesaSonido.mal();
    }
    if (mesa && cayo) mesa.remata(cayo[1], bien, fin);
    else fin();
  }

  // cada jugada que llega se ve una vez
  useEffect(() => {
    if (!mesa || !lista) return;
    // (al empezar otra partida se pone la mesa de una vez, como la primera)
    const primera = vi.current === null || !vista.ultimo;
    if (vi.current === n) return;
    vi.current = n;
    // (si se acabó el tiempo justo antes de que llegara mi tiro, esa jugada no es la mía: se ve como las demás)
    const esMia = mio.current?.n === n && !!vista.ultimo?.tiro;
    // (otro tiro llegó antes de terminar de ver el anterior: espera su turno)
    if (viendo && !esMia && !primera) return void cola.current.push({ n, v: vista });
    setVio(n);
    if (primera) {
      cola.current = [];
      mio.current = null;
      if (contar && vista.gano !== null && vista.ultimo?.tiro) return (nPuesta.current = NaN), ver(vista, n, true);
      nPuesta.current = n;
      mesa.pon(vista.mesa);
      setViendo(false);
      setPuesta(vista);
      if (contar) setVisto(true);
      return;
    }
    if (esMia) {
      // ya se está viendo (o ya se vio, aunque lo esté viendo otra vez)
      if (enCurso.current) return void (mio.current!.llego = vista);
      mio.current = null;
      if (!viendo) corrige(vista, puesta);
      setPuesta(vista);
      return;
    }
    mio.current = null;
    ver(vista, n, conSuAviso(vista));
  }, [mesa, lista, n, vista]); // eslint-disable-line react-hooks/exhaustive-deps
  // terminó uno y ya había otro esperando
  useEffect(() => {
    if (viendo || !mesa) return;
    const s = cola.current.shift();
    if (!s) return;
    setVio(s.n);
    ver(s.v, s.n, conSuAviso(s.v), true);
  }, [viendo, mesa]); // eslint-disable-line react-hooks/exhaustive-deps
  // si el servidor no aceptó mi tiro, la mesa vuelve a como estaba
  useEffect(() => {
    if (viendo || ocupado || !mio.current || mio.current.n <= n) return;
    const t = setTimeout(() => {
      if (!mio.current) return;
      mio.current = null;
      nPuesta.current = n;
      mesa?.pon(ahora.current.vista.mesa);
      setVisto(false);
      setPuesta(ahora.current.vista);
      avisa(<><b>Ese tiro no llegó</b><span>Vuelve a tirar.</span></>, true);
    }, 2500);
    return () => clearTimeout(t);
  }, [viendo, ocupado, n, mesa]);
  // si algo no se pudo mostrar (la pestaña escondida), el resultado sale igual
  const contando = vista.gano !== null && !visto;
  useEffect(() => {
    if (!contando) return;
    const t = setTimeout(() => (setCuento(null), setVisto(true)), 32_000);
    return () => clearTimeout(t);
  }, [contando]);
  useEffect(() => {
    if (vista.gano === null) setVisto(false);
  }, [vista.gano]);

  useEffect(() => {
    if (!mesa) return;
    let vale = true;
    void mesa.lista.then(() => vale && setLista(true));
    return () => void (vale = false);
  }, [mesa]);
  useEffect(() => mesa?.mira(mira, lista ? 850 : 0), [mesa, mira]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => mesa?.viste(vista.pano), [mesa, vista.pano]);

  // al volver de otra aplicación a medio tiro: se pone al día de una vez
  useEffect(() => {
    if (!viendo || !mesa) return;
    let desde = document.hidden ? Date.now() : 0;
    const f = () => {
      // (escondida, la mesa se detiene: que no se quede sonando)
      if (document.hidden) (desde = Date.now()), poolSonido.rodar(0);
      else if (desde && Date.now() - desde > 1500) {
        // (de los que se acumularon, solo se ve el último)
        cola.current.splice(0, cola.current.length - 1);
        mesa.salta();
      }
    };
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, [viendo, mesa]);

  // ---------------------------------------------------------------- mi turno
  useMiTurno(meToca);
  const turnoVisto = useRef("");
  useEffect(() => {
    if (!mesa || !lista || viendo) return;
    const t = { mio: puedo, de: puesta.turno, mano: puedo ? puesta.mano : null, larga: puesta.guia === "larga", buenas: buenas(puesta, puesta.turno), canta };
    const llave = `${n}-${puesta.turno}-${puedo}`;
    if (puedo && turnoVisto.current !== llave) {
      // empieza un turno: el taco mira a una bola buena, sin efecto
      setEfecto([0, 0]);
      setCantada(null);
      setJalado(0);
      setColocada(false);
      mesa.canta(null);
      mesa.l = mesa.h = mesa.f = 0;
      mesa.a = rumbo0.current = alEmpezar(puesta, puesta.turno);
      if (puesta.mano && puesta.ultimo?.falta) setTimeout(() => poolSonido.tiza(), 250);
    }
    turnoVisto.current = llave;
    mesa.toca(t);
  }, [mesa, lista, viendo, puedo, puesta, canta, n]);

  const apunta = useApunta();
  useEffect(() => {
    if (!mesa || viendo) return;
    // (una puntería que llega tarde, de antes del último tiro, ya no vale; y la blanca solo se la lleva quien la tiene en la mano)
    const d = apunta && apunta.de !== yo && juegan.includes(apunta.de) && vio === n && apunta.d[6] === n ? apunta.d : null, [a, f, , , l, h] = d ?? [];
    mesa.apuntaOtro(d && !puesta.mano ? [a, f, mesa.blanca.x, mesa.blanca.y, l, h] : d);
  }, [mesa, apunta, viendo, juegan, yo, n, vio, puesta]);

  function tira() {
    if (!mesa || !puedo || yo === null) return;
    if (canta && cantada === null) {
      mesa.jala(0);
      setJalado(0);
      return avisa(<b>Toca la tronera de la 8</b>);
    }
    const j: TiroPool = { ...mesa.golpe, ...(puesta.mano ? mesa.blanca : {}), ...(canta ? { t: cantada! } : {}) };
    const sigue = juega({ ...puesta, asientos: [] } as EstadoPool, yo, j), { asientos: _a, ...v } = sigue;
    mio.current = { n: n + 1, llego: null };
    setJalado(0);
    if (!sabe) (setSabe(true), guarda(SABE, "1"));
    ver(v, n + 1, false);
    jugar(j);
  }
  if (mesa) {
    mesa.alApuntar = () => {
      const b = mesa.blanca;
      mandaApunta([mesa.a, mesa.f, b.x, b.y, mesa.l, mesa.h, n]);
      if (!sabe && !apunto && (colocada || !puesta.mano) && mesa.a !== rumbo0.current) setApunto(true);
    };
    mesa.alCaer = (x) => setCaidas((l) => [...l, x]);
    mesa.alGanar = () => {
      setCuento(ahora.current.vista.mod === "nueve" ? "¡La 9, adentro!" : "¡La 8, adentro!");
      mesaSonido.fiesta();
    };
    mesa.alCantar = (t) => {
      setCantada(t);
      setAviso(null);
      mesa.canta(t);
      mesaSonido.tic();
    };
  }
  const ponEfecto = (l: number, h: number) => {
    setEfecto([l, h]);
    mesa?.efecto(l, h);
  };
  const jala = (f: number) => {
    setJalado(f);
    mesa?.jala(f);
  };
  const suelta = (f: number) => (f >= MINIMO ? tira() : jala(0));

  // con el teclado: las flechas giran y jalan, la barra tira
  const teclas = useRef<(ev: KeyboardEvent) => void>(() => {});
  teclas.current = (ev) => {
    if (!puedo || !mesa || ev.ctrlKey || ev.metaKey || ev.altKey || (ev.target as HTMLElement).closest?.("input,textarea,select,[contenteditable],[role=dialog]")) return;
    const fino = ev.shiftKey ? 0.06 : 0.7, f = mesa.f || (ev.key === "ArrowUp" ? 0 : 400);
    if (ev.key === "ArrowLeft") mesa.gira((VUELTA / 360) * fino);
    else if (ev.key === "ArrowRight") mesa.gira((-VUELTA / 360) * fino);
    else if (ev.key === "ArrowDown") jala(Math.min(1000, mesa.f + 40));
    else if (ev.key === "ArrowUp") jala(Math.max(0, mesa.f - 40));
    else if ((ev.key === " " || ev.key === "Enter") && !(ev.target as HTMLElement).closest?.("button,a")) (mesa.f = f), tira();
    else return;
    ev.preventDefault();
  };
  useEffect(() => {
    const f = (ev: KeyboardEvent) => teclas.current(ev);
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);

  const coloca = () => {
    if (!mesa) return;
    rumbo0.current = mesa.a;
    setColocada(true);
    mesa.coloca();
  };
  function elige(v: Mira) {
    if (v === "taco") coloca();
    setMira(v);
    guarda(COMO_MIRA, v);
  }
  /** Ver otra vez el último tiro, más despacio. */
  function otraVez() {
    const u = puesta.ultimo;
    if (!mesa || !u?.tiro || viendo || contando) return;
    const mia = puedo && puesta.mano ? mesa.blanca : null;
    setViendo(true);
    setAbierta(false);
    mesa.tira(u, queda(puesta), { aviso: true, lento: 1.8 }, () => (mia && mesa.ponBlanca(mia), setViendo(false), setCaidas([])));
  }

  // ---------------------------------------------------------------- lo que se ve alrededor
  const enMesa = new Set(puesta.mesa.map(([x]) => x).filter((x) => !caidas.includes(x)));
  const tiro = viendo ? enCurso.current : null;
  const lado = (a: Lado) => {
    const g = puesta.grupos[a], juegaYa = puesta.gano === null && puesta.turno === a, ocho = porLaOcho(puesta, a);
    const van = puesta.metidas[a] + (tiro?.de === a && !tiro.falta ? caidas.filter((x) => x !== tiro.vuelve).length : 0);
    return (
      <div key={a} className="po-lado" data-juega={juegaYa || undefined} data-testid={`mesa-asiento-${a}`}>
        <Cara nombre={asientos[a]?.nombre ?? ""} n={a} tam={40} />
        <span>
          <b>{quien(a)}</b>
          {puesta.mod === "nueve" ? <small>{van === 1 ? "1 metida" : `${van} metidas`}</small>
            : g ? <Bolitas grupo={g} hay={enMesa} ocho={ocho} /> : <small>Mesa abierta</small>}
        </span>
      </div>
    );
  };
  const espera = puesta.gano !== null ? "Fin de la partida" : viendo ? "" : null;
  const pone = !!puesta.mano && !colocada;
  /** Falta cantar la tronera: hasta entonces no se puede tirar. */
  const falta = canta && cantada === null && !pone;
  const pista = !puedo || aviso ? null : pone ? "Arrastra la blanca a donde quieras" : falta ? "Toca la tronera de la 8" : sabe ? null : apunto ? "Jala el taco y suéltalo" : "Arrastra sobre la mesa para apuntar";

  return (
    <Lienzo<MesaPool>
      juego="pool"
      aire={SALON}
      crea={(e) => new MesaPool(e)}
      alCrear={setMesa}
      lista={lista}
      arriba={
        <div className="po-arriba" data-orilla="arriba">
          <div className="po-marcador">{lado(izq.current)}{puesta.mod === "nueve" && <Nueve hay={enMesa} />}{lado((1 - izq.current) as Lado)}</div>
          {pista && <p className="po-pista" role="status" data-canta={falta || undefined} data-testid="pool-pista">{pista}{pone && <button type="button" onClick={coloca} data-testid="pool-coloca">Ya</button>}</p>}
        </div>
      }
      abajo={!contar && (
        <div className="po-mandos" data-orilla="abajo" data-quieto={!puedo || undefined}>
          <div className="po-fila">
            <span className="m3-vista" role="group" aria-label="Cómo ver la mesa">
              {(Object.keys(MIRAS) as Mira[]).map((v) => <button key={v} type="button" aria-pressed={mira === v} onClick={() => elige(v)} data-testid={`mesa-${v}`}>{MIRAS[v]}</button>)}
            </span>
            <Fina gira={(d) => mesa?.gira(d)} puede={puedo} />
            <button type="button" className="m3-boton" disabled={viendo || contando || !puesta.ultimo?.tiro} onClick={otraVez} aria-label="Ver otra vez el último tiro" data-testid="pool-repite"><RotateCcw aria-hidden="true" /></button>
          </div>
          <div className="po-fila">
            <button type="button" className="po-blanca" disabled={!puedo} aria-expanded={abierta} aria-label="Dónde pegarle a la blanca" onClick={() => setAbierta((v) => !v)} data-testid="pool-efecto">
              <i style={{ "--l": efecto[0] / 100, "--h": efecto[1] / 100 } as CSSProperties} />
            </button>
            {puedo ? <Jalar valor={jalado} jala={jala} suelta={suelta} pide={falta ? "Toca la tronera de la 8" : null} /> : (
              <p className="po-espera" role="status">{espera ?? (juegan.length ? <span>Juega <b>{quien(puesta.turno)}</b></span> : "")}</p>
            )}
          </div>
        </div>
      )}
    >
      {contando && <span hidden data-contando />}
      {/* (al contar el final en la ciudad no hay mandos: la mesa usa todo el lugar) */}
      <span className="po-hueco" data-hueco data-solo={contar || undefined} aria-hidden="true" />
      <div className="po-aviso" aria-live="polite">
        {cuento ? <p className="m3-cuento" data-testid="mesa-cuento">{cuento}</p>
          : aviso && <p key={aviso.n} data-malo={aviso.malo || undefined} data-testid="pool-aviso">{aviso.texto}</p>}
      </div>
      {abierta && puedo && <Efecto valor={efecto} pon={ponEfecto} cerrar={() => setAbierta(false)} />}
      {puedo && (
        <div className="m3-teclas po-teclas" role="group" aria-label="Jugar con botones">
          {puesta.mesa.filter(([x]) => x && buenas(puesta, puesta.turno).includes(x)).map(([x, bx, by]) => (
            <button key={x} type="button" onClick={() => mesa!.ponRumbo(haciaDonde(bx - mesa!.blanca.x, by - mesa!.blanca.y))} data-testid={`pool-a-${x}`}>Apuntar a la {x}</button>
          ))}
          <button type="button" onClick={() => mesa!.gira(VUELTA / 720)}>Un poco a la izquierda</button>
          <button type="button" onClick={() => mesa!.gira(-VUELTA / 720)}>Un poco a la derecha</button>
          {canta && [0, 1, 2, 3, 4, 5].map((t) => <button key={t} type="button" aria-pressed={cantada === t} onClick={() => mesa!.alCantar?.(t)}>Tronera {t + 1}</button>)}
          {([["Tirar suave", 260], ["Tirar normal", 480], ["Tirar fuerte", 800]] as const).map(([t, f]) => <button key={f} type="button" onClick={() => ((mesa!.f = f), tira())} data-testid={`pool-tira-${f}`}>{t}</button>)}
        </div>
      )}
    </Lienzo>
  );
}

// ---------------------------------------------------------------- los mandos
/** La barra del taco: se jala alejándolo de la bola y se suelta. `pide`: lo que falta antes de tirar. */
function Jalar({ valor, jala, suelta, pide }: { valor: number; jala: (f: number) => void; suelta: (f: number) => void; pide: string | null }) {
  const caja = useRef<HTMLDivElement>(null), dedo = useRef<{ id: number; x: number; y: number; f: number } | null>(null);
  const baja = (ev: Toque) => {
    if (dedo.current) return;
    ev.preventDefault();
    caja.current!.setPointerCapture(ev.pointerId);
    dedo.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, f: 0 };
  };
  const mueve = (ev: Toque) => {
    const d = dedo.current;
    if (!d || d.id !== ev.pointerId) return;
    const r = caja.current!.getBoundingClientRect(), parada = r.height > r.width, va = parada ? ev.clientY - d.y : ev.clientX - d.x, largo = (parada ? r.height : r.width) * 0.72;
    d.f = Math.round(Math.min(1, Math.max(0, va / largo)) * 1000);
    jala(d.f);
  };
  const sube = (ev: Toque) => {
    const d = dedo.current;
    if (!d || d.id !== ev.pointerId) return;
    dedo.current = null;
    if (ev.type === "pointercancel") jala(0);
    else suelta(d.f);
  };
  return (
    <div ref={caja} className="po-jalar" role="slider" aria-label="Fuerza: jala el taco y suelta" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(valor / 10)} tabIndex={0} style={{ "--f": valor / 1000 } as CSSProperties} data-jala={valor > 0 || undefined} data-pide={pide !== null || undefined}
      onPointerDown={baja} onPointerMove={mueve} onPointerUp={sube} onPointerCancel={sube} data-testid="pool-jalar">
      <i className="po-carga" aria-hidden="true" />
      <i className="po-taco" aria-hidden="true" />
      <span>{pide ?? "Jala y suelta"}</span>
    </div>
  );
}

/** La ruedita para afinar: un dedo entero mueve apenas un par de grados. */
function Fina({ gira, puede }: { gira: (d: number) => void; puede: boolean }) {
  const [va, setVa] = useState(0), dedo = useRef<{ id: number; x: number } | null>(null);
  return (
    <div className="po-fina" data-no={!puede || undefined} style={{ "--va": `${va}px` } as CSSProperties} title="Afinar la puntería" aria-hidden="true" data-testid="pool-fina"
      onPointerDown={(ev) => (ev.currentTarget.setPointerCapture(ev.pointerId), (dedo.current = { id: ev.pointerId, x: ev.clientX }))}
      onPointerMove={(ev) => {
        const d = dedo.current;
        if (!d || d.id !== ev.pointerId || !puede) return;
        const dx = ev.clientX - d.x;
        d.x = ev.clientX;
        setVa((v) => v + dx);
        gira((-dx * VUELTA) / (360 * 42));
      }}
      onPointerUp={() => void (dedo.current = null)} onPointerCancel={() => void (dedo.current = null)}>
      <Target aria-hidden="true" />
    </div>
  );
}

/** La bola grande: se toca donde va a pegar la punta del taco. */
function Efecto({ valor: [l, h], pon, cerrar }: { valor: [number, number]; pon: (l: number, h: number) => void; cerrar: () => void }) {
  const bola = useRef<HTMLDivElement>(null);
  const lee = (ev: Toque) => {
    const r = bola.current!.getBoundingClientRect();
    let x = ((ev.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((ev.clientY - r.top) / r.height) * 2;
    // el taco pega hasta la mitad de la bola: el círculo de adentro
    x /= 0.62;
    y /= 0.62;
    const m = Math.hypot(x, y);
    if (m > 1) (x /= m), (y /= m);
    if (m < 0.09) x = y = 0;
    pon(Math.round(x * 100), Math.round(y * 100));
  };
  return (
    <div className="po-efecto" role="group" aria-label="Dónde pegarle a la blanca" data-testid="pool-efecto-abierto">
      <button type="button" className="po-fuera" aria-label="Cerrar" onClick={cerrar} />
      <div>
        <div ref={bola} className="po-bolon" onPointerDown={(ev) => (ev.currentTarget.setPointerCapture(ev.pointerId), lee(ev))} onPointerMove={(ev) => ev.buttons && lee(ev)}>
          <i style={{ "--l": l / 100, "--h": h / 100 } as CSSProperties} />
        </div>
        <p><b>Arriba</b> sigue · <b>abajo</b> regresa<br /><b>A los lados</b> gira</p>
        <span className="m3-fila">
          <button type="button" className="m3-boton" onClick={() => pon(0, 0)} disabled={!l && !h}>Al centro</button>
          <button type="button" className="m3-boton claro" onClick={cerrar} data-testid="pool-efecto-listo">Listo</button>
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- las bolas del marcador
function Bolita({ n, fuera, sigue, tam = 15 }: { n: number; fuera?: boolean; sigue?: boolean; tam?: number }) {
  return <i className="po-bola" data-raya={n > 8 || undefined} data-fuera={fuera || undefined} data-sigue={sigue || undefined} style={{ "--c": colorDeBola(n), "--t": `${tam}px` } as CSSProperties}>{tam > 18 ? <em>{n}</em> : null}</i>;
}
function Bolitas({ grupo, hay, ocho }: { grupo: Grupo; hay: Set<number>; ocho: boolean }) {
  const son = Array.from({ length: 7 }, (_, i) => (grupo === "lisas" ? i + 1 : i + 9)), quedan = son.filter((x) => hay.has(x) && esDe(x, grupo)).length;
  return (
    <small className="po-bolas" role="img" aria-label={ocho ? "Solo le falta la 8" : grupo === "lisas" ? `Lisas: le faltan ${quedan}` : `Rayadas: le faltan ${quedan}`}>
      {ocho ? <Bolita n={8} sigue tam={19} /> : son.map((x) => <Bolita key={x} n={x} fuera={!hay.has(x)} />)}
    </small>
  );
}
function Nueve({ hay }: { hay: Set<number> }) {
  const sigue = Math.min(...[1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => hay.has(x)));
  return <p className="po-nueve" role="img" aria-label={`Toca primero la ${Number.isFinite(sigue) ? sigue : 9}`}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => <Bolita key={x} n={x} fuera={!hay.has(x)} sigue={x === sigue} tam={23} />)}</p>;
}
