/**
 * «Jubileo» en 3D (pedido de Luis, 31-dic-2026; docs/jubileo.md). Lo que se decide sale en una hoja desde abajo: la carta de venta,
 * la subasta, el trato, lo que se debe. Lo que pasa se ve en la mesa, una cosa detrás de otra, y el dinero vuela de una persona a otra.
 */
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRightLeft, Check, Dices, Flame, Gavel, Hammer, HandCoins, History, House, KeyRound, Landmark, Minus, Plus, Wheat, X } from "lucide-react";
import { CAMINOS_J, CARCEL, CASILLAS, DE_GRUPO, ESTANQUES, GRUPOS, MAZOS, RENTA_CAMINO, RENTA_ESTANQUE, VUELTA, type Mazo } from "@shared/mesa/jubileo-tablero";
import {
  JUBILEO, animoDe, completo, costoCasa, ladoVacio, paraJuntar, precioDe, puedeTratar, rentaDe, ritmoDe, seTrata, tarjeta, tierrasDe, tratoVale, valorEmpeno, vivos,
  type EvJubileo, type JugadaJubileo, type Lado, type Trato, type VistaJubileo,
} from "@shared/mesa/jubileo";
import { t as tr } from "@/idioma/contexto";
import type { PantallaMesaProps } from "../templo/mesa";
import { Cara, figurasDe, useMiTurno } from "../templo/mesa/vida";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import { Nombre, Turno } from "./comun3d";
import { fotoDe, type Foto } from "./jubileo-foto";
import { COLORES_J, MesaJubileo } from "./jubileo-mesa";
import { claveDe, dibujoDe, trajeDe } from "./jubileo-casillas";
import { MapaJ } from "./jubileo-mapa";
import "./jubileo.css";

type Props = PantallaMesaProps<VistaJubileo, JugadaJubileo>;
type Asientos = Props["asientos"];
type Hoja = { t: "lugar"; c: number } | { t: "tierras"; a: number } | { t: "trato"; a: number; de?: Trato } | { t: "pasado" } | null;
type Sacada = { a: number; m: Mazo; k: number; n: number };
type Paso = VistaJubileo["eventos"][number];

const ARTE = "/arte-juegos/v1/jubileo/";
const OTRAS: Record<string, { nombre: string; cuento: string; ref?: string }> = {
  salida: { nombre: "Puerta de las Ovejas", cuento: "Cada vez que pasas por aquí cobras 150 de jornal y se enciende una lámpara.", ref: "Nehemías 3:1" },
  carcel: { nombre: "La cárcel", cuento: "Si solo pasas por aquí, estás de visita. Quien está preso sale con dobles, pagando 50 o con una tarjeta." },
  rincon: { nombre: "Rincón del campo", cuento: "Los tributos y las multas se guardan aquí. Se los lleva todos quien caiga en esta casilla, como quien espiga.", ref: "Levítico 23:22" },
  alguacil: { nombre: "El alguacil", cuento: "Quien cae aquí va derecho a la cárcel, sin pasar por la puerta." },
  tributo: { nombre: "El tributo", cuento: "Se pagan 100, que se guardan en el rincón del campo.", ref: "Mateo 22:21" },
  providencia: { nombre: "Providencia", cuento: "Se saca una tarjeta de Providencia y se hace lo que dice." },
  ofrendas: { nombre: "Ofrendas", cuento: "Se saca una tarjeta del arca de las ofrendas y se hace lo que dice." },
};
const nombreDe = (c: number) => { const k = CASILLAS[c]; return "nombre" in k ? k.nombre : OTRAS[claveDe(c)].nombre; };
const cortoDe = (c: number) => { const k = CASILLAS[c]; return "corto" in k ? k.corto : OTRAS[claveDe(c)].nombre; };
/** El color fuerte y el claro de un lugar, como en el tablero. */
const traje = (c: number) => { const { fuerte, claro } = trajeDe(c); return { "--g": fuerte, "--c": claro } as CSSProperties; };
const Dibujo = ({ c }: { c: number }) => <img src={dibujoDe(claveDe(c))} alt="" draggable={false} />;
/** Una casilla de cada mazo (para su color). */
const MAZO_EN: Record<Mazo, number> = { providencia: 7, ofrendas: 3 };
const num = (n: number) => n.toLocaleString("es-419");
const poco = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Una cantidad de siclos, con su moneda. */
function Siclos({ n }: { n: number }) {
  return <span className="jb-q"><i aria-hidden="true" />{num(n)}</span>;
}
/** El dinero que va contando hasta la cifra nueva, en `ms`. */
function Cuenta({ n, ms }: { n: number; ms: number }) {
  const [v, setV] = useState(n), va = useRef(n);
  useEffect(() => {
    const de = va.current;
    if (de === n) return;
    if (poco() || document.hidden) {
      va.current = n;
      setV(n);
      return;
    }
    let raf = 0;
    const t0 = performance.now(), paso = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      setV((va.current = Math.round(de + (n - de) * (1 - (1 - k) ** 3))));
      if (k < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{num(v)}</>;
}
/** Una casita o un palacio por cada cosa levantada. */
const Casas = ({ n }: { n: number }) => (n ? <span className="jb-casas" aria-label={n === 5 ? "Un palacio" : `${n} casas`}>{n === 5 ? <Landmark aria-hidden="true" /> : Array.from({ length: n }, (_, i) => <House key={i} aria-hidden="true" />)}</span> : null);

/** Cómo va cada color de una persona: una rayita por grupo, más llena cuantas más tierras tiene. */
function Colores({ f, a }: { f: Foto; a: number }) {
  return (
    <i className="jb-colores" aria-hidden="true">
      {DE_GRUPO.map((l, g) => <i key={g} data-n={l.filter((c) => f.dueno[c] === a).length} style={{ "--g": GRUPOS[g].color } as CSSProperties} />)}
    </i>
  );
}

/** Un lugar como se ve en el tablero: el dibujo, la placa y el nombre en el color de su grupo. */
function Ficha({ c, placa, de = null }: { c: number; placa?: ReactNode; de?: number | null }) {
  return (
    <span className="jb-ficha" style={{ ...traje(c), ...(de === null ? {} : { "--suyo": COLORES_J[de] }) } as CSSProperties} data-de-alguien={de !== null || undefined}>
      <Dibujo c={c} />
      {placa !== undefined && <i>{placa}</i>}
      <b>{cortoDe(c)}</b>
    </span>
  );
}
/** Lo que cuesta caer aquí, de menos a más. */
function rentasDe(c: number): [string, ReactNode][] {
  const k = CASILLAS[c];
  if (k.t === "tierra") return [["Sola", num(k.renta[0])], ["Con las tres", num(k.renta[0] * 2)], ["1 casa", num(k.renta[1])], ["2 casas", num(k.renta[2])], ["3 casas", num(k.renta[3])], ["4 casas", num(k.renta[4])], ["Palacio", num(k.renta[5])]];
  if (k.t === "camino") return RENTA_CAMINO.slice(1).map((q, i) => [i ? `${i + 1} caminos` : "1 camino", num(q)]);
  return RENTA_ESTANQUE.slice(1).map((q, i) => [i ? "Los dos" : "Uno", <>{q} × dados</>]);
}
function nivelDe(v: VistaJubileo, c: number) {
  const a = v.dueno[c], k = CASILLAS[c];
  if (a === null || v.empeno[c]) return -1;
  if (k.t === "tierra") return v.casas[c] ? v.casas[c] + 1 : completo(v, a, k.g) ? 1 : 0;
  return (k.t === "camino" ? CAMINOS_J : ESTANQUES).filter((x) => v.dueno[x] === a).length - 1;
}
/** La carta de venta de un lugar (o lo que pasa en las otras casillas). */
function Escritura({ c, v, asientos, ver }: { c: number; v: VistaJubileo; asientos: Asientos; ver?: (c: number) => void }) {
  const k = CASILLAS[c], due = v.dueno[c], otra = OTRAS[claveDe(c)], vende = "precio" in k, nivel = nivelDe(v, c), rentas = vende ? rentasDe(c) : [], casas = k.t === "tierra" ? rentas.slice(2) : [];
  const cuento = vende ? k.cuento : otra.cuento, ref = vende ? k.ref : otra.ref, grupo = k.t === "tierra" ? DE_GRUPO[k.g] : k.t === "camino" ? CAMINOS_J : k.t === "estanque" ? ESTANQUES : [];
  return (
    <article className="jb-escritura" style={traje(c)}>
      <header>
        <span>
          <small>{k.t === "tierra" ? GRUPOS[k.g].nombre : k.t === "camino" ? "Camino" : k.t === "estanque" ? "Estanque" : "Jubileo"}</small>
          <h3>{nombreDe(c)}</h3>
        </span>
        {due !== null && <span className="jb-dueno" style={{ "--suyo": COLORES_J[due] } as CSSProperties}><Cara nombre={asientos[due].nombre} n={due} color={COLORES_J[due]} tam={28} /><Nombre de={asientos[due].nombre} /></span>}
      </header>
      <div className="jb-vista">
        <Dibujo c={c} />
        {vende ? <dl>{(casas.length ? rentas.slice(0, 2) : rentas).map(([n, q], i) => <div key={n} data-ahora={i === nivel || undefined}><dt>{n}</dt><dd>{q}</dd></div>)}</dl> : <p>{cuento} {ref && <cite>{ref}</cite>}</p>}
      </div>
      {casas.length > 0 && (
        <ol className="jb-rentas" aria-label="Renta con casas">
          {casas.map(([n, q], i) => <li key={n} data-ahora={i + 2 === nivel || undefined}><span aria-label={n}>{i === 4 ? <Landmark aria-hidden="true" /> : Array.from({ length: i + 1 }, (_, j) => <House key={j} aria-hidden="true" />)}</span><b>{q}</b></li>)}
        </ol>
      )}
      {vende && (
        <>
          <p className="jb-letra">
            {k.t === "tierra" && <span>Cada casa: <b>{num(costoCasa(c))}</b></span>}
            {v.empeno[c] ? <span>Empeñada: se recupera con <b>{num(v.empeno[c])}</b></span> : <span>Empeñarla da <b>{num(valorEmpeno(v, c))}</b></span>}
          </p>
          <p className="jb-cuento">{cuento} {ref && <cite>{ref}</cite>}</p>
          {ver && <div className="jb-grupo" data-son={grupo.length}>{grupo.map((x) => <button key={x} type="button" aria-current={x === c || undefined} onClick={() => ver(x)}><Ficha c={x} de={v.dueno[x]} placa={v.dueno[x] === null ? num(precioDe(x)) : <Nombre de={asientos[v.dueno[x]!].nombre} />} /></button>)}</div>}
        </>
      )}
    </article>
  );
}

function Marco({ titulo, cierra, clase = "", children }: { titulo: string; cierra?: () => void; clase?: string; children: ReactNode }) {
  return (
    <section className={`jb-hoja ${clase}`} role="dialog" aria-label={titulo}>
      {cierra && <button type="button" className="jb-x" onClick={cierra} aria-label="Cerrar"><X aria-hidden="true" /></button>}
      {children}
    </section>
  );
}

/** Las tierras de alguien, por color, con lo que se puede hacer en cada una. */
function Tierras({ a, v, asientos, jugadas, haz, ver, mias }: { a: number; v: VistaJubileo; asientos: Asientos; jugadas: JugadaJubileo[]; haz: (j: JugadaJubileo) => void; ver: (c: number) => void; mias: boolean }) {
  const l = tierrasDe(v, a), grupos = [...DE_GRUPO.map((x, g) => ({ x, n: GRUPOS[g].nombre })), { x: CAMINOS_J, n: "Los caminos" }, { x: ESTANQUES, n: "Los estanques" }].filter(({ x }) => x.some((c) => l.includes(c)));
  const pone = { casa: Hammer, vende: House, empena: HandCoins, rescata: Check };
  if (!l.length) return <p className="jb-vacio">{mias ? "Todavía no tienes tierras. Cae en una sin dueño y cómprala." : "Todavía no tiene tierras."}</p>;
  return (
    <div className="jb-tierras">
      {grupos.map(({ x, n }) => (
        <section key={n} style={traje(x[0])} data-completo={x.every((c) => v.dueno[c] === a) || undefined}>
          <h4>{n} <small>{x.filter((c) => l.includes(c)).length}/{x.length}</small></h4>
          <ul>
            {x.filter((c) => l.includes(c)).map((c) => (
              <li key={c} data-empenada={v.empeno[c] > 0 || undefined}>
                <button type="button" className="jb-lugar" onClick={() => ver(c)}>
                  <Dibujo c={c} />
                  <span><b>{cortoDe(c)}</b><small>{v.empeno[c] ? "Empeñada" : <>Renta <b>{CASILLAS[c].t === "estanque" ? <>{rentaDe(v, c, 1)} × dados</> : num(rentaDe(v, c))}</b></>} <Casas n={v.casas[c]} /></small></span>
                </button>
                {(["casa", "rescata", "vende", "empena"] as const).filter((t) => jugadas.some((j) => j.t === t && j.c === c)).map((t) => {
                  const Ico = pone[t], q = { casa: -costoCasa(c), vende: costoCasa(c) / 2, empena: valorEmpeno(v, c), rescata: -v.empeno[c] }[t];
                  return (
                    <button key={t} type="button" className="jb-hace" data-que={t} onClick={() => haz({ t, c })} data-testid={`jubileo-${t}-${c}`}>
                      <Ico aria-hidden="true" /><span>{t === "casa" ? (v.casas[c] === 4 ? "Palacio" : "Casa") : t === "vende" ? "Vender" : t === "empena" ? "Empeñar" : "Recuperar"}</span><b>{q > 0 ? "+" : "−"}{num(Math.abs(q))}</b>
                    </button>
                  );
                })}
              </li>
            ))}
          </ul>
          {x.some((c) => !l.includes(c)) && <p className="jb-faltan">Falta{x.filter((c) => !l.includes(c)).map((c) => <button key={c} type="button" onClick={() => ver(c)}>{v.dueno[c] !== null && <Cara nombre={asientos[v.dueno[c]!].nombre} n={v.dueno[c]!} color={COLORES_J[v.dueno[c]!]} tam={22} />}{cortoDe(c)}</button>)}</p>}
        </section>
      ))}
    </div>
  );
}

/** Lo que fue pasando, turno por turno, con lo último arriba: por si a alguien se le fue un aviso. */
function Pasado({ l, hasta, asientos, texto }: { l: Paso[]; hasta: number; asientos: Asientos; texto: (ev: Paso) => ReactNode }) {
  const turnos: { n: number; a: number | null; l: Paso[] }[] = [];
  for (const ev of l) {
    if (ev.n > hasta) break;
    if (ev.t === "turno" || !turnos.length) turnos.push({ n: ev.n, a: "a" in ev ? ev.a : null, l: [] });
    if (ev.t === "mueve" || texto(ev)) turnos[turnos.length - 1].l.push(ev);
  }
  const cara = (a: number, tam: number) => <Cara nombre={asientos[a].nombre} n={a} color={COLORES_J[a]} tam={tam} />;
  return (
    <ol className="jb-pasado">
      {turnos.filter((x) => x.l.length).reverse().map((x) => (
        <li key={x.n} style={x.a === null ? undefined : ({ "--suyo": COLORES_J[x.a] } as CSSProperties)}>
          {x.a !== null && cara(x.a, 36)}
          <div>
            {x.l.map((ev) => {
              const c = ev.t === "mueve" ? (ev.de + ev.k + VUELTA) % VUELTA : -1;
              if (c >= 0) return <p key={ev.n} className="jb-llega"><Dibujo c={c} /> <b>{cortoDe(c)}</b></p>;
              return (
                <Fragment key={ev.n}>
                  <p>{texto(ev)}</p>
                  {ev.t === "carta" && <p className="jb-dice">{tarjeta(ev.m, ev.k).texto}</p>}
                  {ev.t === "acuerdo" && ev.si && ([[ev.x.a, ev.x.da], [ev.x.de, ev.x.pide]] as [number, Lado][]).map(([a, { c: suyo, q, l: llave }]) => (
                    <p key={a} className="jb-recibe">{cara(a, 24)}{suyo.map((y) => <span key={y}><Dibujo c={y} /> {cortoDe(y)}</span>)}{q > 0 && <Siclos n={q} />}{llave > 0 && <KeyRound aria-label="Tarjeta de la cárcel" />}</p>
                  ))}
                </Fragment>
              );
            })}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Lo que cambia de manos, para leerlo de un vistazo. */
function Cambia({ l, quien }: { l: Lado; quien: ReactNode }) {
  return (
    <div className="jb-cambia">
      <small>{quien}</small>
      {l.c.length > 0 && <div className="jb-fichas">{l.c.map((c) => <Ficha key={c} c={c} placa={num(precioDe(c))} />)}</div>}
      {l.q > 0 && <Siclos n={l.q} />}
      {l.l > 0 && <span className="jb-llave"><KeyRound aria-hidden="true" /> Tarjeta de la cárcel</span>}
      {!l.c.length && !l.q && !l.l && <em>Nada</em>}
    </div>
  );
}

const ANIMO = { si: "Le gusta", casi: "Lo pensaría", no: "No le conviene" } as const;
/** Armar un trato: se tocan las tierras de cada lado y se pone el dinero. */
function Tratar({ yo, a, v, asientos, contra, propone, cambia }: { yo: number; a: number; v: VistaJubileo; asientos: Asientos; contra?: Trato; propone: (da: Lado, pide: Lado) => void; cambia: (a: number) => void }) {
  const [da, setDa] = useState<number[]>(contra?.pide.c ?? []), [pide, setPide] = useState<number[]>(contra?.da.c ?? []), [q, setQ] = useState((contra?.pide.q ?? 0) - (contra?.da.q ?? 0)), [ll, setLl] = useState({ da: contra?.pide.l ?? 0, pide: contra?.da.l ?? 0 });
  const pon = (x: number) => setQ(Math.max(-v.dinero[a], Math.min(v.dinero[yo], x)));
  const l: Lado = { c: da, q: Math.max(0, q), l: ll.da }, p: Lado = { c: pide, q: Math.max(0, -q), l: ll.pide }, vale = tratoVale(v, yo, a, l, p);
  const animo = vale && asientos[a].bot ? animoDe(v, { de: yo, a, da: l, pide: p, toca: a, contra: false }) : null;
  const junta = (b: number, gana: number[], pierde: number[]) => DE_GRUPO.flatMap((x, g) => (x.every((c) => gana.includes(c) || (v.dueno[c] === b && !pierde.includes(c))) && x.some((c) => gana.includes(c)) ? [GRUPOS[g].nombre] : []));
  const lista = (b: number, elegidas: number[], pon: (x: number[]) => void, clave: "da" | "pide") => (
    <div>
      {tierrasDe(v, b).filter((c) => seTrata(v, c)).map((c) => (
        <button key={c} type="button" aria-pressed={elegidas.includes(c)} onClick={() => pon(elegidas.includes(c) ? elegidas.filter((x) => x !== c) : [...elegidas, c])} style={traje(c)} data-testid={`trato-${c}`}>
          <Dibujo c={c} /><span><b>{cortoDe(c)}</b><small>{num(precioDe(c))}</small></span>{elegidas.includes(c) && <Check aria-hidden="true" />}
        </button>
      ))}
      {v.libres[b].length > 0 && <button type="button" aria-pressed={ll[clave] > 0} onClick={() => setLl({ ...ll, [clave]: ll[clave] ? 0 : 1 })} style={traje(CARCEL)}><Dibujo c={CARCEL} /><span><b>Tarjeta de la cárcel</b></span>{ll[clave] > 0 && <Check aria-hidden="true" />}</button>}
      {!tierrasDe(v, b).some((c) => seTrata(v, c)) && !v.libres[b].length && <em>Sin tierras para cambiar</em>}
    </div>
  );
  return (
    <div className="jb-tratar">
      <h3>{contra ? "Proponle otra cosa" : "Haz un trato"}</h3>
      {!contra && vivos(v).length > 2 && (
        <div className="jb-con" role="group" aria-label="Con quién">
          {vivos(v).filter((b) => b !== yo).map((b) => <button key={b} type="button" aria-pressed={b === a} onClick={() => cambia(b)} style={{ "--suyo": COLORES_J[b] } as CSSProperties}><Cara nombre={asientos[b].nombre} n={b} color={COLORES_J[b]} tam={34} /><Nombre de={asientos[b].nombre} /></button>)}
        </div>
      )}
      <div className="jb-lados">
        <section><h4>Tú das</h4>{lista(yo, da, setDa, "da")}</section>
        <section><h4><Nombre de={asientos[a].nombre} /> te da</h4>{lista(a, pide, setPide, "pide")}</section>
      </div>
      <div className="jb-pesa">
        <button type="button" onClick={() => pon(q - 50)} aria-label="50 menos"><Minus aria-hidden="true" /></button>
        <label>
          <span>{q > 0 ? "Pones tú" : q < 0 ? "Pides" : "Sin dinero"}</span> <Siclos n={Math.abs(q)} />
          <input type="range" min={-v.dinero[a]} max={v.dinero[yo]} step={10} value={q} onChange={(e) => pon(Math.abs(Number(e.target.value)) < 15 ? 0 : Number(e.target.value))} aria-label="Dinero" />
        </label>
        <button type="button" onClick={() => pon(q + 50)} aria-label="50 más"><Plus aria-hidden="true" /></button>
      </div>
      {vale && [[junta(yo, pide, da), "Completas"], [junta(a, da, pide), "Le completas"]].map(([x, n]) => (x as string[]).map((g) => <p key={g} className="jb-junta"><Check aria-hidden="true" /> {n as string}: <b>{g}</b></p>))}
      <button type="button" className="m3-boton claro jb-ancho" disabled={!vale} onClick={() => propone(l, p)} data-testid="jubileo-proponer"><ArrowRightLeft aria-hidden="true" /> Proponer {animo && <em data-animo={animo}>{ANIMO[animo]}</em>}</button>
    </div>
  );
}

export function Jubileo3D({ vista, jugadas, jugar, ocupado, asientos, juegan, miAsiento }: Props) {
  const [mesa, setMesa] = useState<MesaJubileo | null>(null);
  const [lista, setLista] = useState(false);
  /** Se ve el tablero entero, o de cerca a quien juega. */
  const [entero, setEntero] = useState(false);
  const [foto, setFoto] = useState<Foto>(() => fotoDe(vista));
  const [visto, setVisto] = useState(-1);
  /** Lo último que pasó y se dice con palabras. */
  const [dicho, setDicho] = useState<Paso | null>(null);
  const [hoja, setHoja] = useState<Hoja>(null);
  const [carta, setCarta] = useState<Sacada | null>(null);
  const [fiesta, setFiesta] = useState<number | null>(null);
  const [saltos, setSaltos] = useState<{ id: number; a: number; q: number }[]>([]);
  const [junta, setJunta] = useState(false);
  const marco = useRef<HTMLDivElement>(null), antes = useRef(foto), cuantos = useRef(0), ritmo = ritmoDe(vista);
  const yo = miAsiento ?? -1, quieta = visto === vista.ev && !ocupado && !carta, mio = quieta && miAsiento !== null && juegan.includes(miAsiento);
  const puede = (t: JugadaJubileo["t"]) => mio && jugadas.some((j) => j.t === t);
  const haz = (j: JugadaJubileo) => mio && jugar(j);
  const de = (a: number) => <Nombre de={asientos[a]?.nombre ?? ""} />;

  useEffect(() => {
    if (mesa) void mesa.listas().then(() => setLista(true));
  }, [mesa]);
  useEffect(() => mesa?.mira(entero), [mesa, entero]);

  /** Unas monedas que vuelan de una persona a otra (o al tablero). */
  const vuelan = (desde: number | null, hasta: number | null, n: number) => {
    const m = marco.current?.closest<HTMLElement>(".m3");
    if (!m || poco() || document.hidden) return;
    const r = m.getBoundingClientRect(), sitio = (a: number | null) => {
      const x = a === null ? null : m.querySelector(`[data-de="${a}"]`)?.getBoundingClientRect();
      return x ? [x.left - r.left + x.width / 2, x.top - r.top + x.height / 2] : [r.width / 2, r.height * 0.52];
    };
    const [x0, y0] = sitio(desde), [x1, y1] = sitio(hasta);
    for (let i = 0; i < Math.min(9, 3 + Math.floor(n / 60)); i++) {
      const o = document.createElement("i"), dx = (Math.random() - 0.5) * 46, dy = (Math.random() - 0.5) * 34;
      o.className = "jb-vuela";
      m.append(o);
      o.animate(
        [{ transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x0 + dx}px,${y0 + dy}px) scale(1.15)`, opacity: 1, offset: 0.25 }, { transform: `translate(${x1}px,${y1}px) scale(.7) rotate(${200 + i * 60}deg)`, opacity: 1, offset: 0.92 }, { transform: `translate(${x1}px,${y1}px) scale(.2)`, opacity: 0 }],
        { duration: (1050 + i * 60) * ritmo, delay: i * 55 * ritmo, easing: "cubic-bezier(.5,0,.35,1)", fill: "backwards" },
      ).onfinish = () => o.remove();
    }
  };
  useEffect(() => {
    if (!mesa) return;
    mesa.alTerminar = (n) => {
      setVisto(n);
      antes.current = fotoDe(vista);
      setFoto(antes.current);
      // (la tarjeta de otro no se queda puesta mientras él sigue pensando)
      setCarta(null);
      setFiesta(null);
      setDicho((d) => d ?? [...vista.eventos].reverse().find((x) => x.n <= n && !!texto(x)) ?? null);
    };
    mesa.alMirar = setEntero;
    mesa.espera = (ev) => ev.t === "carta" && ev.a === miAsiento;
    mesa.alSaltar = (f) => {
      antes.current = f;
      setFoto(f);
      setDicho(null);
    };
    mesa.alPasar = (ev, f) => {
      const n = ++cuantos.current;
      // cada aviso se queda hasta que haya otro
      if (texto(ev)) setDicho(ev);
      if (ev.t === "carta") setCarta({ a: ev.a, m: ev.m, k: ev.k, n });
      else setCarta(null);
      setFiesta(ev.t === "jubileo" ? ev.k : null);
      const l = f.dinero.flatMap((q, a) => (q !== antes.current.dinero[a] ? [{ id: n * 10 + a, a, q: q - antes.current.dinero[a] }] : []));
      if (l.length) {
        const da = l.find((x) => x.q < 0), coge = l.find((x) => x.q > 0);
        vuelan(da?.a ?? null, coge?.a ?? null, Math.max(...l.map((x) => Math.abs(x.q))));
        setSaltos((s) => [...s.slice(-8), ...l]);
        const ids = new Set(l.map((x) => x.id));
        setTimeout(() => setSaltos((s) => s.filter((x) => !ids.has(x.id))), 2400 * ritmo);
      }
      antes.current = f;
      setFoto(f);
    };
    mesa.pon(vista);
  }, [mesa, vista, miAsiento]); // eslint-disable-line react-hooks/exhaustive-deps
  // la tarjeta de uno se queda hasta que la cierre (y si se distrae, se cierra sola); la de otro, lo que se tarda en leerla
  const cierraCarta = () => {
    setCarta(null);
    mesa?.continua();
  };
  useEffect(() => {
    if (!carta || carta.a !== miAsiento) return;
    const t = setTimeout(cierraCarta, 20_000);
    return () => clearTimeout(t);
  }, [carta?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  // mientras ruedan los dados bajan las pinturas que vienen: la de la tarjeta que salió y la del jubileo
  useEffect(() => {
    for (const e of vista.eventos) if (e.t === "carta" && e.n > visto) new Image().src = `${ARTE}c-${tarjeta(e.m, e.k).id}.webp`;
    if (vista.lamparas >= 5) new Image().src = `${ARTE}c-bocina.webp`;
  }, [vista.ev]); // eslint-disable-line react-hooks/exhaustive-deps
  // al cambiar de jugada se cierra lo que estaba abierto (menos lo de juntar dinero)
  useEffect(() => {
    if (!mio) setHoja((h) => (h?.t === "trato" ? null : h));
  }, [mio]);
  // (suena cuando se ve que me toca, no mientras se cuenta todavía lo del otro)
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento) && (foto.turno === miAsiento || visto === vista.ev));
  if (mesa) {
    mesa.sirve = (id) => (id === MesaJubileo.DADOS ? puede("tirar") : !carta);
    mesa.alTocar = (id) => {
      if (id === MesaJubileo.DADOS) return haz({ t: "tirar" });
      mesaSonido.carta();
      setHoja({ t: "lugar", c: id });
    };
  }
  // «Juntar lo que falta»: vende y empeña solo lo necesario, de lo que menos sirve a lo que más, y paga
  const deuda = vista.fase === "pagar" ? vista.deuda : null;
  useEffect(() => {
    if (!junta || !mio) return;
    const j = !deuda ? null : vista.dinero[yo] >= deuda.q ? ({ t: "pagar" } as const) : paraJuntar(vista, yo);
    if (!j || j.t === "pagar") setJunta(false);
    if (j) jugar(j);
  }, [junta, mio, vista.ev]); // eslint-disable-line react-hooks/exhaustive-deps

  const mirado = hoja?.t === "lugar" ? hoja.c : mio && vista.fase === "comprar" ? vista.pos[yo] : vista.fase === "subasta" && vista.subasta && visto >= vista.ev - 1 ? vista.subasta.c : null;
  useEffect(() => {
    const m = marco.current?.closest<HTMLElement>(".m3"), h = m?.querySelector<HTMLElement>(".jb-hoja");
    if (!mesa || !m) return;
    if (mirado === null || !h) return mesa.ensena(null);
    // la hoja todavía viene subiendo: cuenta su alto, no dónde está
    const pon = () => (h.offsetWidth > m.offsetWidth * 0.7 ? mesa.ensena(mirado, h.offsetHeight) : mesa.ensena(mirado, 0, h.offsetWidth + 12)), ro = new ResizeObserver(pon);
    ro.observe(h);
    return () => ro.disconnect();
  }, [mesa, mirado]);
  const lugar = (c: number) => <b>{cortoDe(c)}</b>;
  function texto(ev: EvJubileo): ReactNode {
    const soy = "a" in ev && ev.a !== null && ev.a === miAsiento;
    switch (ev.t) {
      case "otra": return soy ? <>¡Dobles! Tiras otra vez</> : <>¡Dobles! {de(ev.a)} tira otra vez</>;
      case "dados": return soy ? <>Sacaste <b>{ev.v[0]}</b> y <b>{ev.v[1]}</b></> : <>{de(ev.a)} sacó <b>{ev.v[0]}</b> y <b>{ev.v[1]}</b></>;
      case "jornal": return soy ? <>Pasas por la puerta y cobras <Siclos n={ev.q} /></> : <>{de(ev.a)} pasa por la puerta y cobra <Siclos n={ev.q} /></>;
      case "cobra": return soy ? <>Recibes <Siclos n={ev.q} /></> : <>{de(ev.a)} recibe <Siclos n={ev.q} /></>;
      case "espiga": return soy ? <>Espigas en el rincón del campo: <Siclos n={ev.q} /></> : <>{de(ev.a)} espiga en el rincón del campo: <Siclos n={ev.q} /></>;
      case "lampara": return <>Se enciende una lámpara: <b>{ev.k}/7</b></>;
      case "paga":
        if (ev.x === null) return soy ? <>Pagas <Siclos n={ev.q} /></> : <>{de(ev.a)} paga <Siclos n={ev.q} /></>;
        return soy ? <>Le pagas <Siclos n={ev.q} /> a {de(ev.x)}</> : ev.x === miAsiento ? <>{de(ev.a)} te paga <Siclos n={ev.q} /></> : <>{de(ev.a)} le paga <Siclos n={ev.q} /> a {de(ev.x)}</>;
      case "compra": return soy ? <>Compraste {lugar(ev.c)}</> : <>{de(ev.a)} compró {lugar(ev.c)}</>;
      case "remate": return ev.a === null ? <>Nadie ofreció nada</> : soy ? <>Te llevas {lugar(ev.c)} por <Siclos n={ev.q} /></> : <>{de(ev.a)} se llevó {lugar(ev.c)} por <Siclos n={ev.q} /></>;
      case "subasta": return <>Se subasta {lugar(ev.c)}</>;
      case "casa":
        if (ev.k === 5) return soy ? <>Levantaste un palacio en {lugar(ev.c)}</> : <>{de(ev.a)} levantó un palacio en {lugar(ev.c)}</>;
        return soy ? <>Levantaste una casa en {lugar(ev.c)}</> : <>{de(ev.a)} levantó una casa en {lugar(ev.c)}</>;
      case "vende": return soy ? <>Vendiste una casa de {lugar(ev.c)}</> : <>{de(ev.a)} vendió una casa de {lugar(ev.c)}</>;
      case "empena": return soy ? <>Empeñaste {lugar(ev.c)}</> : <>{de(ev.a)} empeñó {lugar(ev.c)}</>;
      case "rescata": return soy ? <>Recuperaste {lugar(ev.c)}</> : <>{de(ev.a)} recuperó {lugar(ev.c)}</>;
      case "carcel":
        if (ev.por === "dobles") return soy ? <>Tres dobles seguidos: vas a la cárcel</> : <>Tres dobles seguidos: {de(ev.a)} va a la cárcel</>;
        return soy ? <>Vas a la cárcel</> : <>{de(ev.a)} va a la cárcel</>;
      case "sale": return soy ? <>Sales de la cárcel</> : <>{de(ev.a)} sale de la cárcel</>;
      case "preso": return soy ? <>Sigues en la cárcel</> : <>{de(ev.a)} sigue en la cárcel</>;
      case "descanso": return <>Ronda de jubileo: aquí no se cobra renta</>;
      case "trato": return ev.x.de === miAsiento ? <>Le propones un trato a {de(ev.x.a)}</> : ev.x.a === miAsiento ? <>{de(ev.x.de)} te propone un trato</> : <>{de(ev.x.de)} le propone un trato a {de(ev.x.a)}</>;
      case "acuerdo": return ev.si ? <>¡Trato hecho!</> : ev.x.toca === miAsiento ? <>Dijiste que no</> : <>{de(ev.x.toca)} dijo que no</>;
      case "debe": return soy ? <>Debes <Siclos n={ev.q} /></> : <>{de(ev.a)} debe <Siclos n={ev.q} /></>;
      case "quiebra": return soy ? <>Te quedaste sin nada</> : <>{de(ev.a)} se quedó sin nada</>;
      case "carta": return soy ? <b>{tarjeta(ev.m, ev.k).titulo}</b> : <>{de(ev.a)}: <b>{tarjeta(ev.m, ev.k).titulo}</b></>;
      case "jubileo": return <b>¡Jubileo!</b>;
      default: return null;
    }
  }

  // ---------------------------------------------------------------- la hoja que toca
  const v = vista, aqui = miAsiento === null ? 0 : v.pos[miAsiento], s = v.fase === "subasta" ? v.subasta : null, trato = v.fase === "trato" ? v.trato : null;
  const cierra = () => setHoja(null);
  let abierta: ReactNode = null;
  if (carta || fiesta !== null) abierta = null;
  else if (hoja?.t === "lugar")
    abierta = (
      <Marco titulo={nombreDe(hoja.c)} cierra={cierra}>
        <Escritura c={hoja.c} v={v} asientos={asientos} ver={(c) => setHoja({ t: "lugar", c })} />
        {v.dueno[hoja.c] !== null && v.dueno[hoja.c] !== yo && seTrata(v, hoja.c) && mio && puedeTratar(v, yo) && (
          <button type="button" className="m3-boton claro jb-ancho" onClick={() => setHoja({ t: "trato", a: v.dueno[hoja.c]!, de: undefined })}><ArrowRightLeft aria-hidden="true" /> Hacer un trato</button>
        )}
      </Marco>
    );
  else if (hoja?.t === "tierras")
    abierta = (
      <Marco titulo="Tierras" cierra={cierra}>
        <header className="jb-quien" style={{ "--suyo": COLORES_J[hoja.a] } as CSSProperties}><Cara nombre={asientos[hoja.a].nombre} n={hoja.a} color={COLORES_J[hoja.a]} tam={44} /><span><b>{de(hoja.a)}</b><Siclos n={v.dinero[hoja.a]} /></span></header>
        <Tierras a={hoja.a} v={v} asientos={asientos} jugadas={mio && hoja.a === yo ? jugadas : []} haz={haz} ver={(c) => setHoja({ t: "lugar", c })} mias={hoja.a === yo} />
        {hoja.a !== yo && !v.fuera[hoja.a] && mio && puedeTratar(v, yo) && <button type="button" className="m3-boton claro jb-ancho" onClick={() => setHoja({ t: "trato", a: hoja.a })}><ArrowRightLeft aria-hidden="true" /> Hacer un trato</button>}
      </Marco>
    );
  else if (hoja?.t === "pasado")
    abierta = (
      <Marco titulo="Lo que pasó" cierra={cierra} clase="jb-ayer">
        <h3>Lo que pasó</h3>
        <Pasado l={v.eventos} hasta={Math.max(visto, dicho?.n ?? 0)} asientos={asientos} texto={texto} />
      </Marco>
    );
  else if (hoja?.t === "trato" && mio)
    abierta = (
      <Marco titulo="Trato" cierra={cierra}>
        <Tratar key={hoja.a} yo={yo} a={hoja.a} v={v} asientos={asientos} contra={hoja.de} cambia={(a) => setHoja({ t: "trato", a })} propone={(da, pide) => (cierra(), haz(hoja.de ? { t: "contra", da, pide } : { t: "trato", a: hoja.a, da, pide }))} />
      </Marco>
    );
  else if (mio && v.fase === "comprar") {
    const q = precioDe(aqui), falta = q - v.dinero[yo], remata = jugadas.some((j) => j.t === "dejar");
    abierta = (
      <Marco titulo={nombreDe(aqui)} clase="jb-compra">
        <Escritura c={aqui} v={v} asientos={asientos} ver={(c) => setHoja({ t: "lugar", c })} />
        {falta > 0 && <p className="jb-falta">Te faltan <Siclos n={falta} />. Puedes empeñar algo en «Mis tierras».</p>}
        <div className="jb-dos">
          {falta > 0 ? <button type="button" className="m3-boton" onClick={() => setHoja({ t: "tierras", a: yo })}><HandCoins aria-hidden="true" /> Mis tierras</button> : <button type="button" className="m3-boton claro" onClick={() => haz({ t: "comprar" })} data-testid="jubileo-comprar"><Check aria-hidden="true" /> Comprar <Siclos n={q} /></button>}
          {remata && <button type="button" className="m3-boton" onClick={() => haz({ t: "dejar" })} data-testid="jubileo-dejar"><Gavel aria-hidden="true" /> No la quiero</button>}
        </div>
      </Marco>
    );
  } else if (s && visto >= vista.ev - 1) {
    const toca = mio && s.toca === yo;
    abierta = (
      <Marco titulo="Subasta" clase="jb-subasta">
        <button type="button" className="jb-lote" onClick={() => setHoja({ t: "lugar", c: s.c })} style={traje(s.c)}>
          <Dibujo c={s.c} />
          <span><small>Se subasta</small><b>{nombreDe(s.c)}</b><small>Precio: {num(precioDe(s.c))}</small></span>
        </button>
        <p className="jb-oferta" key={s.q} style={s.lider === null ? undefined : ({ "--suyo": COLORES_J[s.lider] } as CSSProperties)}>{s.lider === null ? <span>¿Quién da más?</span> : <><Cara nombre={asientos[s.lider].nombre} n={s.lider} color={COLORES_J[s.lider]} tam={36} /><span>{de(s.lider)}</span></>} <Siclos n={s.q} /></p>
        <ul className="jb-postores">{asientos.map((x) => <li key={x.n} data-toca={s.toca === x.n || undefined} data-fuera={!s.siguen[x.n] || undefined} style={{ "--suyo": COLORES_J[x.n] } as CSSProperties}><Cara nombre={x.nombre} n={x.n} color={COLORES_J[x.n]} tam={34} /></li>)}</ul>
        {toca ? (
          <div className="jb-pujas">
            {[10, 50, 100].map((x) => <button key={x} type="button" className="m3-boton claro" disabled={s.q + x > v.dinero[yo]} onClick={() => haz({ t: "puja", q: s.q + x })} data-testid={`jubileo-puja-${x}`}>+{x}</button>)}
            <button type="button" className="m3-boton" onClick={() => haz({ t: "paso" })} data-testid="jubileo-paso">Me retiro</button>
          </div>
        ) : <p className="jb-espera">{miAsiento !== null && !s.siguen[miAsiento] ? "Te retiraste de esta subasta" : <>Piensa {de(s.toca)}</>}</p>}
      </Marco>
    );
  } else if (mio && trato) {
    abierta = (
      <Marco titulo="Trato" clase="jb-oferta-trato">
        <h3>{de(trato.de)} te propone</h3>
        <div className="jb-lados"><Cambia l={trato.da} quien="Te da" /><Cambia l={trato.pide} quien="Le das" /></div>
        {[...DE_GRUPO.entries()].filter(([, l]) => l.some((c) => trato.da.c.includes(c)) && l.every((c) => trato.da.c.includes(c) || (v.dueno[c] === yo && !trato.pide.c.includes(c)))).map(([g]) => <p key={g} className="jb-junta"><Check aria-hidden="true" /> Completas: <b>{GRUPOS[g].nombre}</b></p>)}
        <div className="jb-dos">
          <button type="button" className="m3-boton claro" onClick={() => haz({ t: "si" })} data-testid="jubileo-si"><Check aria-hidden="true" /> Acepto</button>
          <button type="button" className="m3-boton" onClick={() => haz({ t: "no" })} data-testid="jubileo-no"><X aria-hidden="true" /> No, gracias</button>
        </div>
        {!trato.contra && <button type="button" className="jb-enlace" onClick={() => setHoja({ t: "trato", a: trato.de, de: trato })}>Proponer otra cosa</button>}
      </Marco>
    );
  } else if (mio && deuda) {
    const falta = deuda.q - v.dinero[yo], quiebra = puede("quiebra");
    abierta = (
      <Marco titulo="Lo que debes" clase="jb-debe">
        <h3>{deuda.x === null ? <>Tienes que pagar <Siclos n={deuda.q} /></> : <>Le debes <Siclos n={deuda.q} /> a {de(deuda.x)}</>}</h3>
        {falta > 0 && !quiebra && <p className="jb-falta">Te faltan <Siclos n={falta} />. Vende casas, empeña tierras o haz un trato.</p>}
        {quiebra && <p className="jb-falta">Ni vendiendo todo te alcanza.</p>}
        <Tierras a={yo} v={v} asientos={asientos} jugadas={jugadas} haz={haz} ver={(c) => setHoja({ t: "lugar", c })} mias />
        <div className="jb-dos">
          {quiebra ? <button type="button" className="m3-boton" onClick={() => haz({ t: "quiebra" })} data-testid="jubileo-quiebra">Entregar lo que tengo</button>
            : falta > 0 ? <button type="button" className="m3-boton claro" onClick={() => setJunta(true)} data-testid="jubileo-juntar"><HandCoins aria-hidden="true" /> Juntar lo que falta</button>
              : <button type="button" className="m3-boton claro" onClick={() => haz({ t: "pagar" })} data-testid="jubileo-pagar"><Check aria-hidden="true" /> Pagar <Siclos n={deuda.q} /></button>}
          {!quiebra && puedeTratar(v, yo) && <button type="button" className="m3-boton" onClick={() => setHoja({ t: "trato", a: vivos(v).find((b) => b !== yo)! })}><ArrowRightLeft aria-hidden="true" /> Trato</button>}
        </div>
      </Marco>
    );
  }
  const preso = mio && v.preso[yo] > 0, puedeCasa = mio && jugadas.some((j) => j.t === "casa"), alRitmo = { "--r": ritmo } as CSSProperties;
  const T = carta && tarjeta(carta.m, carta.k);
  return (
    <Lienzo<MesaJubileo>
      juego="jubileo"
      aire={{ ...AIRES.manana, hojas: false }}
      crea={(e) => new MesaJubileo(e, figurasDe(asientos.map((x) => x.nombre)), { nombre: (c) => tr(cortoDe(c)), num, empenada: tr("Empeñada"), titulo: tr("Jubileo"), mazos: { providencia: tr("Providencia"), ofrendas: tr("Ofrendas") } })}
      alCrear={setMesa}
      lista={lista}
      espera="Levantando Jerusalén…"
      arriba={
        <div className="jb-arriba" data-orilla="arriba">
          <div ref={marco} className="jb-gente m3-lado" data-son={asientos.length} style={alRitmo}>
            {asientos.map((x) => (
              <button key={x.n} type="button" className="jb-persona" data-de={x.n} data-juega={(foto.turno === x.n && v.fase !== "fin") || undefined} data-fuera={foto.fuera[x.n] || undefined} style={{ "--suyo": COLORES_J[x.n] } as CSSProperties} onClick={() => setHoja({ t: "tierras", a: x.n })} data-testid={`mesa-asiento-${x.n}`}>
                <Cara nombre={x.nombre} n={x.n} color={COLORES_J[x.n]} tam={34} />
                <span><b><Nombre de={x.nombre} /></b><strong><Cuenta n={foto.dinero[x.n]} ms={950 * ritmo} /></strong></span>
                <Colores f={foto} a={x.n} />
                {foto.preso[x.n] > 0 && <KeyRound className="jb-preso" aria-label="En la cárcel" />}
                {saltos.filter((y) => y.a === x.n).map((y) => <em key={y.id} data-baja={y.q < 0 || undefined}>{y.q > 0 ? "+" : "−"}{num(Math.abs(y.q))}</em>)}
              </button>
            ))}
          </div>
          <div className="jb-marcador">
            <span className="jb-luces" role="img" aria-label={`${foto.lamparas} de 7 lámparas para el jubileo`}>{Array.from({ length: JUBILEO.lamparas }, (_, i) => <Flame key={i} data-si={i < foto.lamparas || undefined} aria-hidden="true" />)}{v.meta > 0 && <small>{foto.jubileos}/{v.meta}</small>}</span>
            {foto.descanso > 0 && <span className="jb-sin">Sin renta</span>}
            {foto.rincon > 0 && <button type="button" onClick={() => setHoja({ t: "lugar", c: 20 })} aria-label={`En el rincón del campo hay ${foto.rincon}`}><Wheat aria-hidden="true" /> {num(foto.rincon)}</button>}
          </div>
        </div>
      }
      abajo={
        <>
          <div className="m3-pista jb-dicho" data-vacia={!dicho || undefined}>
            <p role="status">{dicho && <span key={dicho.n}>{texto(dicho)}</span>}</p>
            <button type="button" onClick={() => setHoja({ t: "pasado" })} aria-label="Lo que pasó" data-testid="jubileo-pasado"><History aria-hidden="true" /></button>
          </div>
          <div className="jb-pie" data-orilla="abajo">
            <MapaJ f={foto} colores={COLORES_J} entero={entero} alTocar={() => setEntero(!entero)} />
            <div className="jb-mandos">
              <div className="m3-fila jb-fila">
                {puede("tirar") ? (
                  <>
                    {preso && puede("usar") && <button type="button" className="m3-boton" onClick={() => haz({ t: "usar" })} data-testid="jubileo-usar"><KeyRound aria-hidden="true" /> Usar la tarjeta</button>}
                    {preso && puede("fianza") && <button type="button" className="m3-boton" onClick={() => haz({ t: "fianza" })} data-testid="jubileo-fianza"><KeyRound aria-hidden="true" /> Pagar 50</button>}
                    <button type="button" className="m3-boton claro m3-tirar jb-tirar" onClick={() => haz({ t: "tirar" })} data-testid="mesa-tirar"><Dices aria-hidden="true" /> {preso ? "Probar con dobles" : v.dobles ? "Tirar otra vez" : "Tirar los dados"}</button>
                  </>
                ) : puede("terminar") ? (
                  <button type="button" className="m3-boton claro m3-tirar" onClick={() => haz({ t: "terminar" })} data-testid="jubileo-terminar"><Check aria-hidden="true" /> Terminar mi turno</button>
                ) : <Turno asientos={asientos} juegan={visto === v.ev ? juegan : [foto.turno]} miAsiento={miAsiento} fin={v.fase === "fin" && visto === v.ev} mio="Te toca" />}
              </div>
              <div className="m3-fila">
                {miAsiento !== null && <button type="button" className="m3-boton" data-brilla={puedeCasa || undefined} onClick={() => setHoja({ t: "tierras", a: yo })} data-testid="jubileo-tierras">{puedeCasa ? <><Hammer aria-hidden="true" /> Levantar casas</> : <><House aria-hidden="true" /> Mis tierras</>}</button>}
                {mio && puedeTratar(v, yo) && v.fase !== "pagar" && <button type="button" className="m3-boton" onClick={() => setHoja({ t: "trato", a: vivos(v).find((b) => b !== yo)! })} data-testid="jubileo-trato"><ArrowRightLeft aria-hidden="true" /> Trato</button>}
              </div>
            </div>
          </div>
        </>
      }
    >
      {abierta}
      {T && carta && (
        <div className="jb-sacada" onClick={cierraCarta} role="dialog" aria-label={T.titulo} style={alRitmo}>
          <div className="jb-carta" data-m={carta.m} key={carta.n} style={{ "--g": trajeDe(MAZO_EN[carta.m]).fuerte, "--c": trajeDe(MAZO_EN[carta.m]).claro } as CSSProperties}>
            <div className="jb-dorso" aria-hidden="true"><img src={dibujoDe(carta.m)} alt="" draggable={false} /><b>{MAZOS[carta.m].nombre}</b></div>
            <div className="jb-frente">
              <header><img src={dibujoDe(carta.m)} alt="" draggable={false} /><b>{MAZOS[carta.m].nombre}</b></header>
              <img src={`${ARTE}c-${T.id}.webp`} alt="" draggable={false} />
              <div><h3>{T.titulo}</h3><p>{T.texto}</p><cite>{T.ref}</cite></div>
            </div>
          </div>
          {/* (el toque lo recibe la hoja entera) */}
          {carta.a !== miAsiento && <p className="jb-saco">La sacó {de(carta.a)}</p>}
          <button type="button" className="m3-boton claro" data-testid={carta.a === miAsiento ? "jubileo-seguir" : "jubileo-seguir-otra"}>Seguir</button>
        </div>
      )}
      {fiesta !== null && (
        <div className="jb-jubileo" role="status" style={alRitmo}>
          <i aria-hidden="true" />
          <img src={`${ARTE}c-bocina.webp`} alt="" draggable={false} />
          <h3>¡Jubileo!</h3>
          <ul><li>Vuelven las tierras empeñadas</li><li>Salen los presos</li>{v.meta === fiesta ? <li>Era el último: se cuentan los bienes</li> : <li>Una ronda sin cobrar renta</li>}</ul>
        </div>
      )}
      <div className="m3-teclas m3-lista" role="group" aria-label="Los lugares">
        {CASILLAS.map((_, c) => <button key={c} type="button" onClick={() => setHoja({ t: "lugar", c })}>{nombreDe(c)}</button>)}
      </div>
    </Lienzo>
  );
}
export const ladoNada = ladoVacio;
