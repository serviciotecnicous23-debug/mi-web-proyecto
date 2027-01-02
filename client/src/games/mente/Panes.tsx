/**
 * Cinco panes y dos peces: con siete letras se arman palabras, y comen cinco mil. Las reglas están en shared/mente/panes.ts.
 * Las letras van en rueda: se unen deslizando el dedo de una a otra (y al soltar se reparte), o se tocan de una en una. Cada palabra sale
 * volando, hecha pan, hacia los grupos que esperan en la ladera (Marcos 6:39-40), y las cestas llenas suben a su sitio.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Delete, Hand, Shuffle, Users } from "lucide-react";
import { CESTAS, GENTE, PANES, comieron, faltanDe, racionDe, type EstadoPanes } from "@shared/mente/panes";
import { citaDe } from "@shared/mente/citas";
import { t, tf } from "@/idioma/contexto";
import { ORO, chispas, chispasDe, hojas, pedazos, quieto, vibra } from "@/games/chispa";
import { copia, lanza, llega, useCorre, useOcio } from "./mueve";
import { agarra, num, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import { useCierre } from "./demas3";
import { suena3 } from "./demas3-sonido";
import "./mente-7.css";
import "./mente-demas3.css";

export const motor = PANES;
/** Los colores de la corteza y la miga, y lo que salpica un pez. */
const MIGA = ["#e8b45a", "#c98a34", "#fff0c8"], AGUA = ["#bfe6ff", "#6fb6e0", "#ffffff"];
/** El final: cuándo empiezan a recoger las cestas, cada cuánto llega una y cuánto se queda para leer. */
const ANTES = 750, CADA = 210, LEER = 3600;
const ARTE = "/arte-juegos/v1/mente/";
/** La rueda: cinco panes y, abajo, los dos peces. Su dibujo y dónde va (del centro hacia afuera, de -1 a 1). */
const RUEDA: [dibujo: string, x: number, y: number][] = [
  ["pan1", 0, -1], ["pan2", 0.7815, -0.6239], ["pan3", 0.9748, 0.2232], ["pan1", -0.9748, 0.2232], ["pan2", -0.7815, -0.6239], ["pez1", -0.4337, 0.9011], ["pez2", 0.4337, 0.9011],
];
/** Del centro de la rueda al de cada letra, en partes de su ancho y de su alto. */
const LARGO = 0.395, ALTO = 0.347;
const enX = (k: number) => 50 + RUEDA[k][1] * LARGO * 100, enY = (k: number) => 50 + RUEDA[k][2] * ALTO * 100;
/** Los doce grupos en la ladera, en el orden en que comen: los de cerca primero. Dónde van (en partes de cien), su tamaño, su pintura y si va al revés. */
const GRUPOS: [x: number, y: number, t: number, g: number, r?: 1][] = [
  [45, 86, 31, 1], [80, 82, 30, 2, 1], [17, 62, 28, 3], [51, 58, 27, 4, 1], [85, 55, 27, 1, 1], [30, 38, 24, 2], [61, 35, 24, 3, 1], [89, 32, 22, 4], [13, 31, 22, 1, 1], [25, 14, 19, 4, 1], [49, 12, 19, 2, 1], [73, 12, 19, 3],
];
const TARDA = 620;

export default function Panes({ e, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoPanes>) {
  const orden: number[] = extra?.orden ?? [0, 1, 2, 3, 4, 5, 6], acabo = e.fin !== null, gente = comieron(e), corre = useCorre(gente, TARDA);
  /** Las letras que van, por su número en `e.letras`. */
  const [va, setVa] = useState<number[]>([]), [dice, setDice] = useState<string | null>(null), [llenas, setLlenas] = useState(e.cestas), [desliza, setDesliza] = useState(false);
  const todo = useRef<HTMLDivElement>(null), ladera = useRef<HTMLDivElement>(null), rueda = useRef<HTMLDivElement>(null), armada = useRef<HTMLParagraphElement>(null), lista = useRef<HTMLUListElement>(null), cestas = useRef<HTMLDivElement>(null), hilo = useRef<SVGPolylineElement>(null);
  const dedo = useRef<{ id: number; ultima: number; /** Ya salió de esa letra: si vuelve a entrar, la repite. */ fuera: boolean; corrio: boolean; /** La palabra empezó con este dedo. */ empezo: boolean } | null>(null), plazos = useRef<number[]>([]), ocio = useOcio(quieta || va.length > 0, 9000);
  const palabra = va.map((i) => e.letras[i]).join(""), lista4 = va.length > 3 && !dice;
  // al terminar, antes del resultado, se recogen las doce cestas una por una
  const [contado, setContado] = useState(false), [recogen, setRecogen] = useState(false), cuenta = e.fin === 1 && !contado && !quieto(), doce = useRef<HTMLDivElement>(null), verso = e.fin === 1 ? citaDe("Juan 6:11") : undefined;
  useCierre(cuenta, ANTES + 12 * CADA + LEER, () => setContado(true));
  useEffect(() => {
    if (!cuenta) return;
    const van = [window.setTimeout(() => setRecogen(true), ANTES), ...Array.from({ length: 12 }, (_, i) => window.setTimeout(() => {
      suena3.bulto(i * 2);
      const c = doce.current?.children[i], r = c?.getBoundingClientRect();
      if (!r) return;
      chispas(r.left + r.width / 2, r.bottom - 10, { n: 6, colores: MIGA, fuerza: 0.6, arriba: 0.7 });
      if (i === 11) (vibra(30), chispasDe(doce.current, { n: 30 }));
    }, ANTES + 230 + i * CADA))];
    return () => van.forEach(clearTimeout);
  }, [cuenta]);
  const luego = (ms: number, f: () => void) => void plazos.current.push(window.setTimeout(f, quieto() ? 0 : ms));
  useEffect(() => () => plazos.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (!dice) return;
    const x = setTimeout(() => setDice(null), 1700);
    return () => clearTimeout(x);
  }, [dice]);
  // otra partida: las cestas vuelven a estar vacías
  useEffect(() => void (e.cestas < llenas && setLlenas(e.cestas)), [e.cestas, llenas]);

  /** La letra que se acaba de poner sale de su pan y cae en la palabra. */
  const puestas = useRef(0);
  useLayoutEffect(() => {
    if (va.length > puestas.current) {
      const k = orden.indexOf(va.at(-1)!);
      llega(armada.current?.querySelector("b:last-child"), rueda.current?.querySelector(`[data-k="${k}"] b`)?.getBoundingClientRect(), { ms: 300, arco: 16 });
    }
    puestas.current = va.length;
  }, [va]);
  const pon = (i: number) => {
    if (quieta || va.length > 15) return;
    setDice(null);
    setVa((x) => [...x, i]);
    if (dedo.current?.corrio) suena.pasa(va.length);
    else suena.letra();
  };
  const borra = () => {
    if (!va.length || quieta) return;
    copia(armada.current?.querySelector("b:last-child"), [{ translate: "0px 0px", opacity: 1 }, { translate: "8px 46px", rotate: "40deg", opacity: 0 }], { duration: 300, easing: "ease-in" });
    setVa((x) => x.slice(0, -1));
    suena.borra();
  };
  const no = (x: string) => {
    for (const [i, b] of [...(armada.current?.querySelectorAll("b") ?? [])].entries()) copia(b, [{ translate: "0px 0px", opacity: 1 }, { translate: `${(i - va.length / 2) * 7}px 54px`, rotate: `${i % 2 ? 50 : -50}deg`, opacity: 0 }], { duration: 420, delay: i * 18, easing: "cubic-bezier(.5,-.3,.8,.6)" });
    setDice(x);
    setVa([]);
    suena.no();
    di(x);
  };
  const grupo = (i: number) => ladera.current?.querySelector(`[data-g="${i}"]`);
  /** Lo que se ve y se oye cuando una palabra reparte pan: cada letra vuela, hecha pan o pez, a los que van a comer. */
  const tras = (antes: number, llenasAntes: number, cajas: DOMRect[]) => {
    const h = e.halladas.at(-1)!, ahora = comieron(e), g0 = Math.min(11, Math.floor((antes / GENTE) * 12)), g1 = Math.max(g0, Math.min(11, Math.ceil((ahora / GENTE) * 12) - 1)), nuevas = e.cestas - llenasAntes;
    cajas.forEach((c, i) => {
      const g = grupo(g0 + Math.floor((i * (g1 - g0 + 1)) / cajas.length));
      lanza(todo.current, `${ARTE}${i % 3 === 2 ? "pez1" : `pan${(i % 3) + 1}`}.webp`, c, g?.getBoundingClientRect(), { tarda: i * 50, arco: 70 + i * 7, de: 42, a: 24, giro: i % 2 ? 260 : -220, al: () => {
        suena.pasa(i + 2);
        const r = g?.getBoundingClientRect();
        if (r) chispas(r.left + r.width / 2, r.top + r.height / 2, { n: 6, colores: MIGA, fuerza: 0.45 });
        // el pan les llega calientito
        g?.animate([{ filter: "brightness(1)" }, { filter: "brightness(1.5) drop-shadow(0 0 7px #ffc04d)", offset: 0.25 }, { filter: "brightness(1)" }], 620);
      } });
    });
    // con una palabra larga saltan además los dos peces, uno por cada lado
    if (h.l.length >= 6 && cajas.length) {
      const r = ladera.current?.getBoundingClientRect();
      if (r) [0, 1].forEach((k) => {
        const hasta = grupo(k ? Math.max(g0, g1 - 1) : g1)?.getBoundingClientRect(), sale = new DOMRect(k ? r.right - 60 : r.left + 10, r.bottom - 30, 56, 40);
        lanza(todo.current, `${ARTE}pez${k + 1}.webp`, sale, hasta, { ms: 820, tarda: 120 + k * 130, arco: 150, de: 70, a: 34, giro: k ? -360 : 360, al: () => {
          suena.agua();
          if (hasta) chispas(hasta.left + hasta.width / 2, hasta.top + hasta.height / 2, { n: 14, colores: AGUA, fuerza: 0.8, arriba: 0.7 });
        } });
      });
    }
    luego(TARDA, () => {
      vuela(tf("+{0} personas", num(h.n)), grupo(Math.round((g0 + g1) / 2)), racionDe(h.l) > 4 ? "mn-mucho" : "");
      for (let g = g0; g <= g1; g++) grupo(g)?.animate([{ translate: "0 0" }, { translate: "0 -9px", scale: "1.06 1.06", easing: "ease-in" }, { translate: "0 0", scale: "1.05 .94" }, { translate: "0 0", scale: "1 1" }], { duration: 460, delay: (g - g0) * 70 });
    });
    for (let i = 0; i < nuevas; i++)
      luego(TARDA + 330 + i * 95, () => lanza(todo.current, `${ARTE}cesta-llena.webp`, grupo(nuevas > 1 ? i : g1)?.getBoundingClientRect(), cestas.current?.children[llenasAntes + i]?.getBoundingClientRect(), { ms: 680, arco: 46, de: 46, a: 28, giro: 360, al: () => {
        setLlenas(llenasAntes + i + 1);
        suena.luz(i + 3);
        chispasDe(cestas.current?.children[llenasAntes + i], { n: 8, fuerza: 0.5 });
      } }));
    if (quieto()) setLlenas(e.cestas);
    suena.bien(Math.min(8, h.l.length - 4 + (nuevas ? 3 : 0)));
    di(tf("{0}: comieron {1} más", h.w, num(h.n)));
    lista.current?.scrollTo({ left: 0, top: 0 });
    if (e.fin) luego(TARDA + 300, () => {
      const r = ladera.current?.getBoundingClientRect();
      if (r) for (let i = 0; i < 3; i++) hojas(r.left + r.width * (0.2 + i * 0.3), r.top + 10, { n: 14, colores: [...ORO, "#fff6dc", "#e8a33a"], ancho: 150, espera: i * 0.22 });
    });
  };
  const reparte = () => {
    if (quieta || !va.length) return;
    if (va.length < 4) return no(t("Muy corta: cuatro letras o más"));
    if (e.halladas.some((h) => h.l === palabra)) return no(tf("«{0}» ya la repartiste", palabra));
    const antes = gente, llenasAntes = e.cestas, cajas = [...(armada.current?.querySelectorAll("b") ?? [])].map((b) => b.getBoundingClientRect());
    if (!juega({ w: palabra })) return no(tf("«{0}» no está en nuestra lista", palabra));
    // el pan se parte
    for (const b of armada.current?.querySelectorAll("b") ?? []) pedazos(b, { n: 9, colores: MIGA, fuerza: 0.55 });
    suena3.pan();
    setVa([]);
    setDice(null);
    tras(antes, llenasAntes, cajas);
  };
  useEffect(() => ponPista(!acabo ? () => {
    const antes = gente, llenasAntes = e.cestas, van = e.halladas.length, caja = armada.current?.getBoundingClientRect();
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    setVa([]);
    if (e.halladas.length > van) tras(antes, llenasAntes, caja ? Array.from({ length: 4 }, () => caja) : []);
    else di(tf("Empieza con {0} y tiene {1} letras", e.ayuda!.l.slice(0, e.ayuda!.n), e.ayuda!.l.length));
  } : null));
  const mezcla = () => {
    const x = [...orden];
    for (let i = 6; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    // cada letra se va en curva a su lugar nuevo
    const eran = new Map(orden.map((i, k) => [i, rueda.current?.querySelector(`[data-k="${k}"] b`)?.getBoundingClientRect()]));
    suena.papel();
    guarda({ orden: x });
    requestAnimationFrame(() => x.forEach((i, k) => llega(rueda.current?.querySelector(`[data-k="${k}"] b`), eran.get(i), { ms: 420, arco: 24, tarda: k * 14, igual: true })));
  };
  useTeclas(quieta, { letra: (l) => e.letras.includes(l) && pon(e.letras.indexOf(l)), borra, tecla: (q) => (q === "Enter" ? (reparte(), true) : q === " " ? (mezcla(), true) : undefined) });

  /* ---- el dedo que pasa de letra en letra */
  const lejos = (ev: PointerEvent, k: number) => {
    const r = rueda.current!.getBoundingClientRect();
    return Math.hypot(((ev.clientX - r.left) / r.width) * 100 - enX(k), ((ev.clientY - r.top) / r.width) * 100 - (enY(k) * r.height) / r.width) / (k > 4 ? 1.15 : 1);
  };
  const cual = (ev: PointerEvent, cerca: number) => RUEDA.findIndex((_, k) => lejos(ev, k) < cerca);
  const sigueHilo = (ev?: PointerEvent) => {
    const r = rueda.current?.getBoundingClientRect(), u = dedo.current?.ultima;
    if (!hilo.current || !r) return;
    hilo.current.setAttribute("points", ev && u !== undefined ? `${enX(u)},${enY(u)} ${((ev.clientX - r.left) / r.width) * 100},${((ev.clientY - r.top) / r.height) * 100}` : "");
  };
  const baja = (ev: PointerEvent) => {
    if (quieta || dedo.current || (ev.target as Element).closest(".mp-da,.mp-lado")) return;
    const k = cual(ev, 13);
    if (k < 0) return;
    ev.preventDefault();
    agarra(rueda.current!, ev.pointerId);
    dedo.current = { id: ev.pointerId, ultima: k, fuera: false, corrio: false, empezo: !va.length };
    setDesliza(true);
    pon(orden[k]);
  };
  const mueve = (ev: PointerEvent) => {
    const d = dedo.current;
    if (!d || d.id !== ev.pointerId) return;
    const k = cual(ev, 9.5);
    if (k >= 0 && (k !== d.ultima || d.fuera)) {
      Object.assign(d, { ultima: k, fuera: false, corrio: true });
      pon(orden[k]);
    } else if (lejos(ev, d.ultima) > 15.5) d.fuera = true;
    sigueHilo(ev);
  };
  const suelta = (ev: PointerEvent) => {
    const d = dedo.current;
    if (!d || d.id !== ev.pointerId) return;
    dedo.current = null;
    setDesliza(false);
    sigueHilo();
    if (d.corrio && d.empezo) reparte();
  };
  const faltan = acabo && !cuenta ? faltanDe(e) : [], unidas = va.map((i) => orden.indexOf(i));
  return (
    <div className="mn-panes" data-fin={e.fin ?? undefined} ref={todo}>
      {cuenta && recogen && (
        <div className="mp-recogen" data-testid="panes-cestas">
          <h2>Y sobraron doce cestas llenas</h2>
          <div ref={doce} aria-hidden="true">{Array.from({ length: CESTAS }, (_, i) => <span key={i} data-tuya={i < e.cestas || undefined} style={{ animationDelay: `${i * CADA}ms` }}><img src={`${ARTE}cesta-llena.webp`} alt="" /></span>)}</div>
          {verso && <blockquote data-no-traducir>{t(verso.t)}<cite>{t(verso.ref)}</cite></blockquote>}
        </div>
      )}
      <div className="mn-multitud">
        <p><Users aria-hidden="true" /><b translate="no">{num(corre)}</b> <span>{tf("de {0} ya comieron", num(GENTE))}</span></p>
        <div className="mn-barra" role="progressbar" aria-label={t("Cuántos comieron")} aria-valuemin={0} aria-valuemax={GENTE} aria-valuenow={gente}><i style={{ width: `${(corre / GENTE) * 100}%` }} /></div>
        <div className="mn-doce" ref={cestas} role="img" aria-label={tf("{0} cestas llenas de {1}", e.cestas, CESTAS)}>{Array.from({ length: CESTAS }, (_, i) => <img key={i} src={`${ARTE}${i < llenas ? "cesta-llena" : "cesta"}.webp`} alt="" data-si={i < llenas || undefined} />)}</div>
      </div>
      <div className="mp-ladera" ref={ladera} aria-hidden="true">
        {GRUPOS.map(([x, y, s, g, r], i) => {
          const come = Math.max(0, Math.min(1, (gente / GENTE) * 12 - i));
          return (
            <div key={i} className="mp-grupo" data-g={i} data-si={come === 1 || undefined} style={{ "--x": x, "--y": y, "--t": s, "--i": i, "--c": `${Math.round((1 - come) * 100)}%`, "--r": r ? -1 : 1, "--cara": `url(${ARTE}panes-grupo${g}.webp)`, zIndex: Math.round(y / 10) } as CSSProperties}>
              <i /><i data-come="" /><img src={`${ARTE}${i % 3 === 1 ? "pez1" : "pan3"}.webp`} alt="" />
            </div>
          );
        })}
        <img className="mp-muchacho" src={`${ARTE}panes-muchacho.webp`} alt="" key={e.halladas.length} data-salta={e.halladas.length > 0 || undefined} />
      </div>
      <ul className="mn-dichas" ref={lista} aria-label={t("Tus palabras")} data-no-traducir>
        {[...e.halladas].reverse().map((h) => <li key={h.l} data-larga={h.l.length > 5 || undefined} data-ayuda={h.ayuda || undefined}>{h.w}</li>)}
        {faltan.map(([l, w]) => <li key={l} data-falto>{w}</li>)}
      </ul>
      <div className="mn-panera">
        <p className="mn-armada" ref={armada} style={{ "--n": Math.max(6, va.length) } as CSSProperties} data-mal={dice ? "" : undefined} data-lista={lista4 || undefined} aria-live="polite">
          {dice ? <span>{dice}</span> : va.length ? va.map((l, i) => <b key={i} translate="no">{e.letras[l]}</b>) : e.ayuda && !acabo ? <><span>Pista:</span>{[...e.ayuda.l].map((l, i) => <em key={i} translate="no" data-hueco={i >= e.ayuda!.n || undefined}>{i < e.ayuda!.n ? l : ""}</em>)}</> : <span>{acabo ? e.halladas.some((h) => h.w === e.clave) ? t("¡Todos comieron y se saciaron!") : tf("Con las siete letras: {0}", e.clave) : t("Desliza el dedo por las letras, o tócalas")}</span>}
        </p>
        <div className="mp-rueda" ref={rueda} data-desliza={desliza || undefined} data-ocio={ocio || undefined} onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {unidas.length > 1 && <polyline points={unidas.map((k) => `${enX(k)},${enY(k)}`).join(" ")} />}
            <polyline ref={hilo} />
          </svg>
          {RUEDA.map(([dibujo], k) => (
            <button key={k} type="button" className="mp-letra" disabled={quieta} data-k={k} data-pez={k > 4 || undefined} data-va={va.includes(orden[k]) || undefined} style={{ left: `${enX(k)}%`, top: `${enY(k)}%`, "--i": k } as CSSProperties} onClick={(ev) => void (ev.detail === 0 && pon(orden[k]))} translate="no" aria-label={e.letras[orden[k]]} data-testid={`pan-${e.letras[orden[k]]}`}>
              <img src={`${ARTE}${dibujo}.webp`} alt="" draggable={false} /><b>{e.letras[orden[k]]}</b>
            </button>
          ))}
          <button type="button" className="mp-da" onClick={reparte} disabled={quieta || !va.length} data-lista={lista4 || undefined} data-testid="panes-repartir"><Hand aria-hidden="true" /><span>Repartir</span></button>
          <button type="button" className="mp-lado" data-lado="izq" onClick={borra} disabled={quieta || !va.length}><Delete aria-hidden="true" /><span>Borrar</span></button>
          <button type="button" className="mp-lado" data-lado="der" onClick={mezcla} disabled={quieta}><Shuffle aria-hidden="true" /><span>Mezclar</span></button>
        </div>
      </div>
    </div>
  );
}
