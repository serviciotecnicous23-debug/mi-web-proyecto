/**
 * La lotería bíblica en la pantalla (shared/mesa/loteria.ts), viva (pedido de Luis, 31-dic-2026): el cantor saca cada carta de su mazo
 * (se levanta, se da vuelta y cae sobre las otras), canta su copla y su versículo y los dice en voz alta, si se quiere; cada uno marca
 * su tabla con frijoles que caen, rebotan y se quedan. La tabla se ve siempre entera, con lo que falta para ganar, y «¡Lotería!» solo
 * se hace grande cuando de verdad se puede cantar. Lo decide todo el servidor: aquí solo se manda «marcar» y «¡Lotería!».
 */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, LayoutGrid, Mic, MicOff, Volume2, VolumeX, X } from "lucide-react";
import { CARTAS_LOTERIA } from "@shared/mesa/loteria-cartas";
import { MODOS_LOTERIA, PATRONES_LOTERIA, patronCompleto, type JugadaLoteria, type LoteriaVista, type ModoLoteria } from "@shared/mesa/loteria";
import { brasas, centro, chispasDe, quieto, vibra } from "../../chispa";
import { DorsoCarta } from "./Carta";
import { golpe, mesaSonido, nota, ponerSonidoMesa } from "./mesa-sonido";
import { Figura, pintada } from "./pintado";
import { idiomaActual, t as tr, tf } from "@/idioma/contexto";
import { Cara, Confeti, RelojAnillo, Sello, conNombres, quedaMs, sinRobot, useAhora, useAvisoCorto, useEventosNuevos, useGolpeFinal, useMusicaDeJuego, useSonidoMesa, type PropsMesa } from "./vida";
import "./loteria.css";

const CLAVE_VOZ = "jer-loteria-voz";
function leerVoz() {
  try {
    return localStorage.getItem(CLAVE_VOZ) !== "0";
  } catch {
    return true;
  }
}

/** El cantor en voz alta (la voz del teléfono, en la lengua de la página; el texto ya llega traducido). */
function cantarEnVoz(texto: string) {
  try {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    const voces = s.getVoices();
    const lengua = idiomaActual();
    const esa = (x: SpeechSynthesisVoice) => x.lang.replace("_", "-").toLowerCase();
    const v =
      lengua.codigo === "es"
        ? (voces.find((x) => /^es[-_](MX|US|419)/i.test(x.lang)) ?? voces.find((x) => /^es/i.test(x.lang)))
        : (voces.find((x) => esa(x) === lengua.locale.toLowerCase()) ?? voces.find((x) => esa(x).startsWith(lengua.codigo)));
    if (v) u.voice = v;
    u.lang = v?.lang ?? (lengua.codigo === "es" ? "es-MX" : lengua.locale);
    u.rate = 1.04;
    u.pitch = 1.05;
    s.speak(u);
  } catch {
    /* sin voz */
  }
}

// ---------------------------------------------------------------- los sonidos de esta mesa
/** La carta que cae sobre el montón. */
const posa = () => (golpe(0, 0.07, 520, 0.24, 1.1), golpe(0.01, 0.05, 2400, 0.07, 0.8));
/** Un corazón que late: a alguien le falta una. */
const late = (fuerte = 1) => [0, 0.19, 0.72, 0.91].forEach((t, i) => nota(i % 2 ? 62 : 74, t, 0.16, "sine", 0.34 * fuerte, 42));
/** Cuatro en fila: una nota por frijol. */
const completa4 = () => [659, 784, 988, 1319].forEach((f, i) => nota(f, i * 0.11, 0.34, "triangle", 0.15));

// ---------------------------------------------------------------- las cartas
const MARCO: Record<string, string> = { personaje: "#b8432f", animal: "#3f8f4f", objeto: "#c08718", lugar: "#3b6fb6" };
/** Una carta: la pintura, su número en el sello y su nombre (si es largo, en dos renglones). */
const Naipe = memo(function Naipe({ i }: { i: number }) {
  const c = CARTAS_LOTERIA[i], largo = tr(c.nombre).length;
  return (
    <span className="lt-naipe" style={{ "--m": MARCO[c.tipo], "--l": largo > 14 ? Math.ceil(largo * 0.6) : Math.max(8, largo) } as CSSProperties}>
      <Figura id={c.id} />
      <i>{c.n}</i>
      <b>{c.nombre}</b>
    </span>
  );
});

/** Las casillas de la figura más cercana que todavía no tienen frijol; solo cuando ya son pocas, para no llenar la tabla de señales. */
function faltantes(marcas: boolean[], modo: ModoLoteria): Set<number> {
  const f = PATRONES_LOTERIA[modo].map((p) => p.filter((k) => !marcas[k])), menos = Math.min(...f.map((x) => x.length)), s = new Set(f.filter((x) => x.length === menos).flat());
  return menos > 0 && s.size <= 4 ? s : new Set();
}

type DeCasa = { c: number; k: number; ya: boolean; cae: boolean; falta: boolean; pista?: boolean; gana: number; mal?: number; quieta?: boolean; tocar?: (k: number, de: HTMLElement) => void };
/** Una casilla de la tabla, con su frijol. En la mía se toca; en las de los demás solo se mira. */
const Casa = memo(function Casa({ c, k, ya, cae, falta, pista, gana, mal, quieta, tocar }: DeCasa) {
  const nombre = CARTAS_LOTERIA[c].nombre;
  const datos = { className: "lt-casa", "data-ya": ya || undefined, "data-cae": (ya && cae) || undefined, "data-falta": falta || undefined, "data-pista": pista || undefined, "data-gana": gana >= 0 || undefined, style: { "--n": gana, "--g": `${((k * 53) % 70) - 35}deg` } as CSSProperties };
  const dentro = (
    <>
      <Naipe i={c} />
      {ya ? <span className="lt-marca" data-cae={cae || undefined}><i className="lt-frijol" data-v={(k * 7) % 3} /></span> : pista && <span className="lt-marca"><i className="lt-frijol lt-espera" data-v={(k * 7) % 3} /></span>}
    </>
  );
  if (!tocar) return <span {...datos} title={nombre}>{dentro}</span>;
  return (
    <button key={mal} type="button" {...datos} data-mal={mal || undefined} disabled={quieta || ya} onClick={(e) => tocar(k, e.currentTarget)} aria-label={`${nombre}${ya ? ", marcada" : ""}`} aria-pressed={ya} data-testid={`loteria-casilla-${k}`}>
      {dentro}
    </button>
  );
});

/** Una tabla entera. Los frijoles que ya estaban al llegar no caen: solo los nuevos. */
function Tabla({ tabla, marcas, modo, patron, sigue = true, pistas, mal, quieta, tocar }: { tabla: number[]; marcas: boolean[]; modo: ModoLoteria; patron?: number[] | null; /** Todavía se juega: se ve lo que falta. */ sigue?: boolean; pistas?: Set<number>; mal?: { k: number; n: number } | null; quieta?: boolean; tocar?: DeCasa["tocar"] }) {
  const antes = useRef(marcas), faltan = sigue && !patron ? faltantes(marcas, modo) : null;
  return (
    <div className="lt-tabla" style={{ "--cada": modo === "llena" ? ".09s" : ".24s" } as CSSProperties}>
      {tabla.map((c, k) => (
        <Casa key={k} c={c} k={k} ya={marcas[k]} cae={!antes.current[k]} falta={!!faltan?.has(k)} pista={!marcas[k] && !!pistas?.has(c)} gana={patron?.indexOf(k) ?? -1} mal={mal?.k === k ? mal.n : undefined} quieta={quieta} tocar={tocar} />
      ))}
    </div>
  );
}

/** El mazo boca abajo y el montón de las que ya salieron: la nueva se levanta, se da vuelta en el aire y cae encima. */
function Mazo({ v }: { v: LoteriaVista }) {
  const alLlegar = useRef(v.cantadas), quedan = v.total - v.cantadas, ultimas = v.salidas.slice(-3);
  return (
    <>
      {quedan > 0 && (
        <span className={`lt-resto ${v.fase === "preparar" ? "lt-baraja" : ""}`} style={{ "--alto": Math.ceil(quedan / 6) } as CSSProperties}>
          {v.fase === "preparar" ? [0, 1, 2, 3, 4].map((i) => <img key={i} src={pintada("tx-dorso")} alt="" draggable={false} style={{ "--i": i } as CSSProperties} />) : <><DorsoCarta /><b>{quedan}</b></>}
        </span>
      )}
      {ultimas.map((c, i) => {
        const n = v.cantadas - ultimas.length + i + 1, ultima = i === ultimas.length - 1;
        return (
          <span key={n} className="lt-carta" data-sale={(ultima && n > alLlegar.current) || undefined} style={{ "--g": `${((n * 37) % 9) - 4}deg` } as CSSProperties}>
            <span className="lt-cara"><Naipe i={c} /></span>
            {ultima && <span className="lt-cara atras"><DorsoCarta /></span>}
          </span>
        );
      })}
    </>
  );
}

/** Las que ya salieron: para buscar si salió una, y para volver a leer su copla y su versículo. */
function Salidas({ salidas, cerrar }: { salidas: number[]; cerrar: () => void }) {
  const [lee, setLee] = useState<number | null>(null), i = lee ?? salidas[salidas.length - 1], c = CARTAS_LOTERIA[i];
  return (
    <section className="lt-salidas" aria-label="Las cartas que ya salieron" data-testid="loteria-salidas">
      <header>
        <h3>Las cartas que ya salieron</h3>
        <button type="button" onClick={cerrar} aria-label="Cerrar" data-testid="loteria-cerrar"><X aria-hidden="true" /></button>
      </header>
      {c ? (
        <div className="lt-lee" key={i}>
          <span className="lt-lleva"><Naipe i={i} /></span>
          <div>
            <h4>{c.nombre}</h4>
            <p><em>«{c.copla}»</em></p>
            <p>{c.verso.text} <b>({c.verso.ref})</b></p>
          </div>
        </div>
      ) : <span />}
      <div className="lt-rejilla">
        {[...salidas].reverse().map((x) => <button key={x} type="button" aria-pressed={x === i} aria-label={CARTAS_LOTERIA[x].nombre} onClick={() => setLee(x)}><Naipe i={x} /></button>)}
      </div>
    </section>
  );
}

/** Lo que canta el cantor: el nombre, su copla y todo lo que quepa del versículo; si no cabe entero, se toca y se lee grande. */
function Canto({ i, final, leer }: { i: number; final: boolean; leer: () => void }) {
  const c = CARTAS_LOTERIA[i], verso = useRef<HTMLParagraphElement>(null), [corto, setCorto] = useState(false);
  useLayoutEffect(() => {
    const p = verso.current, caja = p?.closest<HTMLElement>(".lt-dice");
    if (!p || !caja) return;
    const mide = () => {
      // con offsetTop: mientras entra va corrido unos píxeles, y eso no cuenta
      const alto = parseFloat(getComputedStyle(p).lineHeight) || 16, hay = caja.clientHeight - p.offsetTop;
      p.style.webkitLineClamp = String(Math.max(1, Math.floor((hay + 2) / alto)));
      setCorto(p.scrollHeight > p.clientHeight + 3);
    };
    mide();
    const ro = new ResizeObserver(mide);
    // también si el nombre o la copla pasan a otro renglón
    for (const x of [caja, ...(p.parentElement?.children ?? [])]) if (x !== p) ro.observe(x);
    return () => ro.disconnect();
  }, [i]);
  return (
    <div className="lt-canta" data-corto={corto || undefined} onClick={corto ? leer : undefined}>
      <h3 style={{ "--l": tr(c.nombre).length + 2 } as CSSProperties}>{tf("¡{0}!", tr(c.nombre))}</h3>
      <p className="lt-copla">{final ? "Salieron todas: revisa tu tabla y canta" : <>«{c.copla}»</>}</p>
      <p className="lt-verso" ref={verso}><b>{c.verso.ref}</b> {c.verso.text}</p>
    </div>
  );
}

/** El reloj de la próxima carta: late solo, sin volver a pintar lo demás. */
function Reloj({ ms, en, total }: { ms: number; en: number; total: number }) {
  return <RelojAnillo ms={quedaMs(ms, en, useAhora(200))} total={total} tam={30} />;
}
/** Cómo va cada quien, en pocas palabras. Con cero ya la tiene completa y le falta cantarla. */
const leFalta = (n: number, mio: boolean) => mio ? (n < 1 ? "¡Ya la tienes!" : n === 1 ? "¡Te falta una!" : `Te faltan ${n}`) : n < 1 ? "¡ya la tiene!" : n === 1 ? "¡le falta una!" : `le faltan ${n}`;
/** Un nombre no se traduce; «Tú», sí. */
const Nombre = ({ de }: { de: string }) => (sinRobot(de) === "Tú" ? <>Tú</> : <span translate="no">{sinRobot(de)}</span>);

export function LoteriaUI({ vista: v, nombres, bots, jugar, recibidaEn, contar }: PropsMesa<LoteriaVista, JugadaLoteria>) {
  useMusicaDeJuego("loteria");
  const sonido = useSonidoMesa(), yo = v.yo;
  const [voz, setVoz] = useState(leerVoz);
  const [aviso, setAviso] = useAvisoCorto();
  const [sello, setSello] = useState<{ n: number; texto: string; sub?: string; color?: string } | null>(null);
  const [confeti, setConfeti] = useState(0);
  const [marcando, setMarcando] = useState<Set<number>>(new Set());
  const [mal, setMal] = useState<{ k: number; n: number } | null>(null);
  /** De quién es la tabla que se mira (la mía si es nadie), o las cartas que ya salieron. */
  const [mira, setMira] = useState<number | null>(() => (v.ganadores.length && (yo == null || !v.ganadores.includes(yo)) ? v.ganadores[0] : null));
  const [verSalidas, setVerSalidas] = useState(false);
  const fin = v.fase === "fin" || v.fase === "revelar";

  // ------------------------------------------------------------ lo que pasa
  const cerca = v.jugadores.filter((j) => j.faltan === 1 && !j.gano), aMi = cerca.some((j) => j.a === yo), otros = cerca.filter((j) => j.a !== yo), quienes = cerca.map((j) => j.a).join();
  /** Las cartas que ganan se prenden una por una (loteria.css), cada una con su nota; después, la fiesta. */
  const suena = (a: number) => {
    mesaSonido.campana();
    const son = v.jugadores.find((j) => j.a === a)?.patron?.length ?? 4, cada = son > 4 ? 90 : 240;
    if (!quieto()) for (let k = 0; k < son; k++) nota(523.25 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][son > 4 ? k >> 1 : k] / 12), 0.42 + (k * cada) / 1000, 0.5, "triangle", 0.12);
    setTimeout(() => (mesaSonido.fiesta(), setConfeti((x) => x + 1)), quieto() ? 300 : 420 + son * cada);
  };
  // en la ciudad, la tabla que ganó se enseña aparte, antes del resultado
  useEffect(() => {
    if (contar && v.ganadores.length) suena(v.ganadores[0]);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEventosNuevos(v.eventos, (e) => {
    if (e.t === "carta") {
      // si llegaron varias de golpe (volvió la señal), solo suena la última
      if (e.carta !== v.actual) return;
      const c = CARTAS_LOTERIA[e.carta];
      mesaSonido.redoble();
      setTimeout(() => mesaSonido.carta(), 330);
      setTimeout(posa, quieto() ? 360 : 610);
      if (cerca.length) late(0.7);
      if (sonido && voz && c) setTimeout(() => cantarEnVoz(`${tr(c.nombre)}. ${tr(c.copla)}`), 420);
    } else if (e.t === "loteria") {
      suena(e.a);
      setSello({ n: e.n, texto: "¡LOTERÍA!", sub: e.a === yo ? "¡Ganaste!" : (nombres[e.a] ?? ""), color: "#b8432f" });
      setVerSalidas(false);
      // se enseña la tabla que ganó (la mía, si fui yo)
      setMira(e.a === yo || (yo != null && v.ganadores.includes(yo)) ? null : e.a);
      if (e.a === yo) vibra([30, 50, 30, 50, 90]);
      if (sonido && voz) setTimeout(() => cantarEnVoz(`${tr("¡Lotería!")} ${nombres[e.a] ?? ""}`.replace("🤖", "")), 200);
    } else if (e.t === "falsa") {
      mesaSonido.mal();
      setSello({ n: e.n, texto: "¡Falsa!", sub: e.a === yo ? "Espera dos cartas" : `${nombres[e.a] ?? "Alguien"} espera dos cartas`, color: "#7a5230" });
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_VOZ, voz ? "1" : "0");
    } catch {
      /* nada */
    }
    if (!voz) window.speechSynthesis?.cancel();
  }, [voz]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  // las pinturas se traen mientras se revuelve la baraja: así ninguna carta se da vuelta en blanco
  useEffect(() => {
    const t = setTimeout(() => CARTAS_LOTERIA.forEach((c) => void (new Image().src = pintada(`lo-${c.id}`))), 400);
    return () => clearTimeout(t);
  }, []);

  // a alguien le acaba de faltar una: se siente, y se dice un momento en la franja
  const raiz = useRef<HTMLDivElement>(null);
  const [susto, setSusto] = useState(0), antesCerca = useRef(quienes);
  useEffect(() => {
    const antes = antesCerca.current.split(",");
    antesCerca.current = quienes;
    if (fin || !cerca.some((j) => !antes.includes(String(j.a)))) return;
    late();
    setSusto((x) => x + 1);
    // con mucha gente la fila se corre hasta quien está por ganar
    const g = raiz.current?.querySelector<HTMLElement>(".lt-gente"), p = g?.querySelector<HTMLElement>("[data-una]:not([data-yo])");
    if (g && p) g.scrollTo({ left: p.offsetLeft - (g.clientWidth - p.offsetWidth) / 2, behavior: quieto() ? "auto" : "smooth" });
  }, [quienes]); // eslint-disable-line react-hooks/exhaustive-deps
  const [asustado, setAsustado] = useState(false);
  useEffect(() => {
    if (!susto) return;
    setAsustado(true);
    const t = setTimeout(() => setAsustado(false), 3600);
    return () => clearTimeout(t);
  }, [susto]);

  // las que ya salieron hace unos segundos y siguen sin frijol dan una pista suave
  const [maduras, setMaduras] = useState(Math.max(0, v.salidas.length - 1)), cuantas = v.salidas.length;
  useEffect(() => {
    setMaduras((m) => Math.max(m, cuantas - 1));
    const t = setTimeout(() => setMaduras(cuantas), Math.min(3400, Math.max(2200, v.ritmoMs * 0.48)));
    return () => clearTimeout(t);
  }, [cuantas, v.ritmoMs]);
  const salidas = useMemo(() => new Set(v.salidas), [v.salidas]), pistas = useMemo(() => new Set(v.salidas.slice(0, maduras)), [v.salidas, maduras]);

  // ------------------------------------------------------------ mi tabla
  const marcas = useMemo(() => v.marcas?.map((x, k) => x || marcando.has(k)) ?? null, [v.marcas, marcando]);
  const mia = yo == null ? null : v.jugadores.find((j) => j.a === yo), gane = !!mia?.gano;
  const completa = v.marcas ? patronCompleto(v.marcas, v.modo) : null, puedo = !!completa && !fin && !v.castigo;
  useEffect(() => {
    if (!puedo) return;
    completa4();
    vibra([18, 40, 18]);
    const l = raiz.current?.querySelectorAll('.lt-marco [data-gana]') ?? [];
    l.forEach((x, i) => setTimeout(() => brasas(...centro(x), { n: 7 }), i * 110));
  }, [puedo]);
  useEffect(() => {
    if (fin && gane) raiz.current?.querySelectorAll('.lt-marco [data-gana]').forEach((x, i) => chispasDe(x, { n: 16, espera: i * 120 }));
  }, [fin, gane]);

  const marcar = async (k: number, de: HTMLElement) => {
    if (yo == null || !v.tabla || marcas?.[k]) return;
    if (!salidas.has(v.tabla[k])) {
      mesaSonido.mal();
      setMal((x) => ({ k, n: (x?.n ?? 0) + 1 }));
      setAviso(`«${CARTAS_LOTERIA[v.tabla[k]].nombre}» todavía no ha salido.`);
      return;
    }
    vibra(9);
    setMarcando((s) => new Set(s).add(k));
    // suena cuando el frijol llega a la mesa, y otra vez, bajito, al rebotar
    setTimeout(() => (mesaSonido.frijol(), chispasDe(de, { n: 9, fuerza: 0.6 })), quieto() ? 0 : 170);
    if (!quieto()) setTimeout(() => golpe(0, 0.03, 1250, 0.1, 2.4), 400);
    const r = await jugar({ t: "marcar", k });
    setMarcando((s) => {
      const n = new Set(s);
      n.delete(k);
      return n;
    });
    if (!r.ok && r.message) setAviso(r.message);
  };
  const toca = useRef(marcar);
  toca.current = marcar;
  const tocar = useRef((k: number, de: HTMLElement) => void toca.current(k, de)).current;
  const cantar = async () => {
    const r = await jugar({ t: "loteria" });
    if (!r.ok && r.message) setAviso(r.message);
  };
  useGolpeFinal(v.fase === "fin", yo != null && v.ganadores.includes(yo), yo != null);

  // ------------------------------------------------------------ lo que se ve
  const todas = v.cantadas >= v.total;
  const otra = v.jugadores.find((j) => j.a === (mira ?? (yo == null ? v.jugadores[0]?.a : null)) && j.a !== yo), de = (a: number) => sinRobot(nombres[a] ?? "");
  // la figura que se busca: la que llevo más adelantada (al empezar, una de ejemplo)
  const mejor = useMemo(() => {
    const p = PATRONES_LOTERIA[v.modo], n = (x: number[]) => x.filter((k) => v.marcas?.[k]).length, m = Math.max(...p.map(n));
    return new Set(m ? p.find((x) => n(x) === m) : (p[1] ?? p[0]));
  }, [v.modo, v.marcas]);
  const faltan = mia?.faltan ?? 0, pendiente = yo != null && !fin && !!v.tabla?.some((c, k) => pistas.has(c) && !marcas?.[k]);
  // la franja dice una cosa a la vez: lo que salió mal, el susto, o cómo voy
  const dice: ReactNode = aviso ?? (asustado && cerca.length > 0 && !fin ? (
    aMi ? "¡Te falta una!" : otros.length === 1 ? <>¡Cuidado! A {de(otros[0].a)} le falta una.</> : <>¡Cuidado! A {otros.map((j) => de(j.a)).join(" y ")} les falta una.</>
  ) : null);

  return (
    <div ref={raiz} className="lt" data-tension={(aMi && !fin) || undefined} data-final={contar || undefined} data-testid="mesa-loteria">
      <Confeti disparo={confeti} />
      <span className="lt-botones">
        <button type="button" onClick={() => setVoz(!voz)} aria-pressed={voz} aria-label={voz ? "Callar la voz del cantor" : "Oír la voz del cantor"} data-testid="loteria-voz">{voz ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}</button>
        <button type="button" onClick={() => ponerSonidoMesa(!sonido)} aria-pressed={sonido} aria-label={sonido ? "Apagar los sonidos de la mesa" : "Prender los sonidos de la mesa"} data-testid="mesa-sonido">{sonido ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}</button>
      </span>

      {/* quién juega y cuánto le falta; al tocarlo se ve su tabla */}
      <div className="lt-gente" data-apretada={v.jugadores.length > 4 ? "muchos" : v.jugadores.length > 2 || undefined}>
        {v.jugadores.map((j) => (
          <button key={j.a} type="button" className="lt-persona" data-yo={j.a === yo || undefined} data-una={(j.faltan <= 1 && !j.gano && !fin) || undefined} data-gano={j.gano || undefined} aria-pressed={otra?.a === j.a} onClick={() => (setVerSalidas(false), setMira(j.a === yo || otra?.a === j.a ? null : j.a))} data-testid={`mesa-asiento-${j.a}`}>
            <Cara nombre={nombres[j.a] ?? ""} n={j.a} tam={34} />
            <span>
              <b><Nombre de={nombres[j.a] ?? `Asiento ${j.a + 1}`} /></b>
              {bots[j.a] && <span className="sr-only">compañero de la computadora</span>}
              <small>
                {v.modo === "llena" ? <i className="lt-pepas" data-barra style={{ "--va": 1 - j.faltan / 16 } as CSSProperties} /> : <i className="lt-pepas">{[0, 1, 2, 3].map((k) => <i key={k} data-ya={k < 4 - j.faltan || undefined} />)}</i>}
                <em>{j.gano ? "¡Lotería!" : leFalta(j.faltan, j.a === yo)}</em>
              </small>
            </span>
          </button>
        ))}
      </div>

      {/* el cantor */}
      <section className="lt-cantor" aria-live="polite" data-testid="loteria-cantor">
        <button type="button" className="lt-mazo" disabled={!v.salidas.length} onClick={() => setVerSalidas((x) => !x)} aria-label="Las cartas que ya salieron" aria-expanded={verSalidas} data-testid="loteria-mazo">{v.cantadas > 1 && <LayoutGrid className="lt-ver" aria-hidden="true" />}<Mazo v={v} /></button>
        <div className="lt-dice" data-espera={v.fase === "preparar" || undefined}>
          {(v.fase === "preparar" || v.fase === "cantando") && <Reloj ms={v.restanteMs} en={recibidaEn} total={v.fase === "preparar" ? 4000 : todas ? 20_000 : v.ritmoMs} />}
          <p className="lt-cuenta">El cantor · carta {v.cantadas} de {v.total}</p>
          {v.fase === "preparar" ? <h3>¡Atentos, que ya empieza! Revuelvo la baraja…</h3> : v.actual != null && <Canto key={v.actual} i={v.actual} final={todas && !fin} leer={() => setVerSalidas(true)} />}
        </div>
        {/* el letrero cae sobre el cantor: la tabla que ganó se ve entera */}
        {sello && <div className="lt-sello"><Sello llave={sello.n} texto={sello.texto} sub={sello.sub} color={sello.color} /></div>}
        {v.salidas.length > 1 && <div className="lt-tira" aria-hidden="true">{[...v.salidas].reverse().slice(1, 9).map((c) => <span key={c}><Naipe i={c} /></span>)}</div>}
      </section>

      {/* la tabla: la mía, o la de quien se toque arriba */}
      <div className="lt-sitio">
        {otra && (
          <div className="lt-rotulo">
            <h3>La tabla de <Nombre de={nombres[otra.a] ?? ""} /></h3>
            {yo != null && <button type="button" onClick={() => setMira(null)} data-pide={pendiente || undefined} data-testid="loteria-volver"><ArrowLeft aria-hidden="true" /> Tu tabla</button>}
          </div>
        )}
        <section className="lt-marco" aria-label={otra ? "Las tablas de los demás" : "Tu tabla"}>
          {otra ? <Tabla key={otra.a} tabla={otra.tabla} marcas={otra.marcas} modo={v.modo} patron={otra.patron} sigue={!fin} /> : v.tabla && marcas && (
            <Tabla key="mia" tabla={v.tabla} marcas={marcas} modo={v.modo} patron={mia?.patron ?? (fin ? null : completa)} sigue={!fin} pistas={fin ? undefined : pistas} mal={mal} quieta={fin} tocar={tocar} />
          )}
        </section>
        {verSalidas && <Salidas salidas={v.salidas} cerrar={() => setVerSalidas(false)} />}
      </div>

      {/* lo que se busca, cómo voy y el grito */}
      <div className="lt-barra" data-lista={puedo || undefined}>
        {fin ? (
          <p className="lt-gano" data-testid="loteria-ganador">
            {v.ganadores.length === 1 && v.ganadores[0] === yo ? "¡Ganaste!" : v.ganadores.length ? conNombres(v.ganadores.length === 1 ? `¡Lotería de @${v.ganadores[0]}!` : `¡Empate! ${v.ganadores.map((a) => `@${a}`).join(" y ")}`, nombres) : "La partida terminó."}
          </p>
        ) : (
          <>
            <span className="lt-figura" aria-hidden="true">{[...Array(16)].map((_, k) => <i key={k} data-va={mejor.has(k) || undefined} data-ya={(mejor.has(k) && v.marcas?.[k]) || undefined} />)}</span>
            <p className="lt-dicho" role="status" data-vivo={!!dice || undefined} key={aviso ?? (dice ? susto : "bien")}>
              {dice ?? <><small><span>Se busca:</span> <span>{MODOS_LOTERIA[v.modo].nombre}</span></small>{yo == null ? "Estás mirando la partida." : <strong>{leFalta(faltan, true)}</strong>}</>}
            </p>
            {yo != null && (
              <button type="button" className="lt-grito" data-chispa={puedo || undefined} onClick={() => void cantar()} disabled={v.castigo > 0 || gane || v.fase === "preparar"} data-testid="loteria-cantar">
                ¡Lotería!
                {v.castigo > 0 ? <small>Lotería falsa: espera {v.castigo} {v.castigo === 1 ? "carta" : "cartas"}</small> : puedo && <small>¡Ya la tienes! Tócalo para cantar</small>}
              </button>
            )}
          </>
        )}
      </div>

      {/* en la computadora también se ven chiquitas; en el teléfono, tocando a cada quien */}
      <section className="lt-otros" aria-label="Las tablas de los demás" data-son={v.jugadores.length - (yo == null ? 0 : 1)}>
        {v.jugadores.filter((j) => j.a !== yo).map((j) => (
          <button key={j.a} type="button" className="lt-otra" data-gano={j.gano || undefined} data-una={(j.faltan <= 1 && !j.gano && !fin) || undefined} onClick={() => setMira(otra?.a === j.a ? null : j.a)}>
            <b><Nombre de={nombres[j.a] ?? ""} /></b>
            <Tabla tabla={j.tabla} marcas={j.marcas} modo={v.modo} patron={j.patron} sigue={!fin} />
          </button>
        ))}
      </section>
    </div>
  );
}
