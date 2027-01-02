/**
 * Las piezas de los juegos de preguntas: el reloj que se consume, las respuestas, los botones «¡Lo sé!», el marcador y los puntos
 * que vuelan a quien los ganó. Las pantallas de los tres juegos (Tribus, Esgrima, Quien) se arman con ellas.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Check, ChevronRight, Hand, X } from "lucide-react";
import type { DeUnAparato, JugadaLocal } from "@shared/preguntas-local";
import type { SiguenVista } from "@shared/juegos-grupo";
import { t, tf } from "@/idioma/contexto";
import { ORO, centro, chispas, quieto } from "@/games/chispa";
import { Sube } from "@/games/Sube";
import { Cara, colorDe, sinRobot } from "@/games/templo/mesa/vida";
import { suenaPregunta } from "./sonido";

/** Lo que puede hacer quien juega. `jugada`: lo de un solo aparato («¡Lo sé!», pasar, seguir…); en línea no está. */
export type Hace = { responde: (opcion: string) => void; ayuda: () => void; jugada?: (j: JugadaLocal, silla?: number) => void; /** En línea: ya leí la respuesta. */ seguir?: () => void };
export type Persona = { pj: number; nombre: string; equipo: number | null };
/** Lo que recibe cada pantalla: la vista (la misma en un aparato, en línea y en la ciudad), cuánto queda y qué se puede hacer. */
export type Pantalla<V> = {
  p: V & { local?: DeUnAparato };
  /** Los milisegundos que le quedan al reloj, ahora mismo. */
  queda: () => number;
  hace: Hace;
  /** En línea: quién está en cada tribu (para sus caritas y para que su globo salga de su lugar). */
  gente?: Persona[];
  /** «¿Quién soy?»: el retrato que va detrás del velo. */
  retrato?: string;
  /** Sin escena en 3D (en la ciudad ya hay una andando). */
  dibujo?: boolean;
  /** Terminó: la escena celebra a quienes ganaron. */
  fin?: number[] | null;
};

/** Lo que tapan los botones de arriba y el borde de la hoja: la escena se acomoda en lo que queda. */
export const TAPA = { arriba: 66, abajo: 36, lados: 10 };
/** Al final, también el botón «Ver el resultado». */
export const TAPA_FIN = { ...TAPA, abajo: 96 };

export const estilo = (x: Record<string, string | number | undefined>) => x as CSSProperties;

// ---------------------------------------------------------------- el reloj
/** La mecha: se consume, se pone roja y al final late. */
export function Mecha({ queda, total }: { queda: () => number; total: number }) {
  const mira = useRef(queda);
  mira.current = queda;
  const [ms, pon] = useState(queda);
  useEffect(() => {
    const id = setInterval(() => pon(mira.current()), 200);
    return () => clearInterval(id);
  }, []);
  const s = Math.ceil(ms / 1000), poco = s <= 5;
  useEffect(() => {
    if (s > 0 && s <= 5) suenaPregunta.late(s);
  }, [s]);
  return (
    <div className="jq-mecha" data-poco={poco || undefined} style={estilo({ "--k": Math.max(0, Math.min(1, ms / (total * 1000))) })} role="timer" aria-label={tf("{0} segundos", s)}>
      <i><u /></i><b key={poco ? s : 0} translate="no">{Math.min(s, Math.ceil(total))}</b>
    </div>
  );
}
/** La cuenta antes de empezar. */
export function Cuenta({ queda }: { queda: () => number }) {
  const mira = useRef(queda), [s, pon] = useState(() => Math.ceil(queda() / 1000));
  mira.current = queda;
  useEffect(() => {
    const id = setInterval(() => pon(Math.ceil(mira.current() / 1000)), 120);
    return () => clearInterval(id);
  }, []);
  return <b key={s} className="jq-cuenta" translate="no" aria-hidden="true">{s > 0 && s < 4 ? s : ""}</b>;
}

// ---------------------------------------------------------------- las respuestas
export type ComoVa = "bien" | "mal" | "mia" | "no" | undefined;
/** `enteras`: los versículos sin cortar (así están en todas las lenguas); el botón los recorta. `alNo`: tocaron sin poder. `sellos`: quiénes la escogieron. `duda`: todavía no se dice cuál era. */
export function Opciones({ todas, enteras, como, puede, largas, elige, alNo, sellos, duda }: { todas: string[]; enteras?: string[]; como: (o: string) => ComoVa; puede: boolean; largas?: boolean; elige: (o: string) => void; alNo?: () => void; sellos?: (o: string) => ReactNode; duda?: boolean }) {
  return (
    <div className="jq-ops" data-largas={largas || undefined} data-puede={puede || undefined} data-duda={duda || undefined} role="group" aria-label={t("Respuestas")} data-testid="juegos-opciones">
      {todas.map((o, i) => {
        const x = como(o), va = puede && (!x || x === "mia");
        return (
          <button key={o} type="button" data-va={x} disabled={!va && (!alNo || !!x)} aria-disabled={!va || undefined} onClick={() => (va ? elige(o) : alNo?.())} style={estilo({ "--i": i })} data-testid={`juegos-opcion-${i}`}>
            <i translate="no">{x === "bien" ? <Check aria-hidden="true" /> : x === "mal" || x === "no" ? <X aria-hidden="true" /> : i + 1}</i>
            <span>{enteras?.[i] ?? o}</span>
            {x === "bien" && <span className="sr-only">{t("Esta era")}</span>}
            {sellos?.(o)}
          </button>
        );
      })}
    </div>
  );
}

/** Las teclas de cada quien, repartidas por el teclado para que nadie se estorbe. */
const TECLAS: Record<number, string> = { 1: "A", 2: "AL", 3: "AGL", 4: "AFJL", 5: "ADGJL", 6: "QZTBPM" };
export const teclaDe = (n: number, de: number) => (TECLAS[de] ?? "")[n] ?? "";

/** Las teclas mientras se juega. `f` devuelve true si la tecla era suya. */
export function useTeclas(f: (k: string) => unknown) {
  const mira = useRef(f);
  mira.current = f;
  useEffect(() => {
    const baja = (ev: KeyboardEvent) => {
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || document.querySelector("[role=dialog]")) return;
      const en = document.activeElement;
      if (en && /^(INPUT|TEXTAREA|SELECT)$/.test(en.tagName)) return;
      // con el foco en un botón, Enter y espacio son de ese botón
      if ((ev.key === "Enter" || ev.key === " ") && en && /^(BUTTON|A|SUMMARY)$/.test(en.tagName)) return;
      if (mira.current(ev.key === " " ? "Enter" : ev.key.length === 1 ? ev.key.toUpperCase() : ev.key)) ev.preventDefault();
    };
    addEventListener("keydown", baja);
    return () => removeEventListener("keydown", baja);
  }, []);
}

// ---------------------------------------------------------------- quién la sabe
export type Quien = { n: number; nombre: string; puntos: number; color?: string; cara?: ReactNode };
/** Un botón para cada persona (o para cada tribu, al robar). Vale al poner el dedo: con varios dedos en la pantalla no llega el clic. */
export function Sabe({ quienes, l, dice, de, toca, ficha, van }: { /** Solo para ver cómo van (ya se reveló). */ van?: boolean; quienes: Quien[]; l: DeUnAparato; dice: string; /** Cuántos son en total (de eso salen las teclas). */ de: number; toca: (n: number) => void; ficha?: (n: number, e: HTMLElement | null) => void }) {
  return (
    <div className="jq-sabe" data-n={quienes.length} data-van={van || undefined} role="group" aria-label={t(dice)} data-testid="preguntas-sabe">
      {quienes.map((q) => {
        const puede = l.pueden.includes(q.n), tecla = teclaDe(q.n, de);
        return (
          <button key={q.n} ref={(e) => ficha?.(q.n, e)} type="button" disabled={!puede} data-toco={l.toco === q.n || undefined} data-fuera={l.fuera.includes(q.n) || undefined} style={estilo({ "--c": q.color ?? colorDe(q.n) })} onPointerDown={() => puede && toca(q.n)} onClick={(ev) => ev.detail === 0 && toca(q.n)} data-testid={`preguntas-sabe-${q.n}`}>
            {q.cara ?? <Cara nombre={q.nombre} n={q.n} tam={38} />}
            <span>{!van && <b>{dice}</b>}<small translate="no">{sinRobot(q.nombre)}</small></span>
            <em translate="no" aria-label={tf("{0} puntos", q.puntos)}><Sube n={q.puntos} /></em>
            {tecla && !van && <kbd translate="no" aria-label={tf("Tecla {0}", tecla)}>{tecla}</kbd>}
          </button>
        );
      })}
    </div>
  );
}

/** Cómo van, con sus caras (cuando no hay un botón para cada uno). */
export function Marcador({ filas, puntos, ficha }: { filas: { pj: number; nombre: string; yo: boolean }[]; puntos: (pj: number) => number; ficha: (pj: number, e: HTMLElement | null) => void }) {
  return (
    <ol className="jq-van" data-muchos={filas.length > 5 || undefined} aria-label={t("Cómo van")} data-testid="juegos-tabla">
      {filas.map((f, i) => (
        <li key={f.pj} ref={(e) => ficha(f.pj, e)} data-yo={f.yo || undefined} data-va={i === 0 && puntos(f.pj) > 0 || undefined} data-charla-pj={f.pj}>
          <Cara nombre={f.nombre} n={f.pj} tam={34} /><b translate="no"><Sube n={puntos(f.pj)} /></b><small translate={f.nombre === "Tú" ? undefined : "no"}>{f.nombre === "Tú" ? t("Tú") : sinRobot(f.nombre)}</small>
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------- lo que se celebra
/** Los puntos salen de la respuesta y vuelan a quien los ganó. */
export function vuelaA(texto: string, de: Element | null | undefined, a: Element | null | undefined, color: string) {
  if (!de || !a || quieto()) return;
  const [x0, y0] = centro(de), [x1, y1] = centro(a), s = document.createElement("span"), pon = (x: number, y: number, k: number) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${k})`;
  s.className = "jq-vuelo";
  s.textContent = texto;
  s.setAttribute("aria-hidden", "true");
  s.style.setProperty("--c", color);
  (document.fullscreenElement ?? document.body).append(s);
  s.animate([{ transform: pon(x0, y0, 0.4), opacity: 0 }, { transform: pon(x0, y0 - 18, 1.5), opacity: 1, offset: 0.24 }, { transform: pon(x0, y0 - 18, 1.35), opacity: 1, offset: 0.42 }, { transform: pon(x0 + (x1 - x0) * 0.6, Math.min(y0, y1) - 26, 1.2), opacity: 1, offset: 0.74 }, { transform: pon(x1, y1, 0.7), opacity: 1 }], { duration: 950, easing: "ease-in-out" }).onfinish = () => {
    s.remove();
    chispas(x1, y1, { n: 20, colores: [color, ...ORO] });
    a.animate({ scale: [1, 1.13, 0.98, 1] }, { duration: 420, easing: "ease-out" });
  };
}
/** Los puntos como se ven: suben cuando llegan volando, de a uno. `espera`: todavía no se dice quién acertó. */
export function useSuma(filas: { n: number; puntos: number }[], de: (n: number) => Element | null | undefined, ficha: (n: number) => Element | null | undefined, color: (n: number) => string, espera = false): (n: number) => number {
  const mapa = () => new Map(filas.map((x) => [x.n, x.puntos])), [ve, pon] = useState(mapa);
  const clave = filas.map((x) => `${x.n}:${x.puntos}`).sort().join();
  useEffect(() => {
    if (espera) return;
    const suben = filas.filter((x) => x.puntos > (ve.get(x.n) ?? 0)), listos = mapa();
    if (!suben.length || quieto()) return pon(listos);
    const ids = suben.flatMap((x, i) => [
      setTimeout(() => (vuelaA(`+${x.puntos - (ve.get(x.n) ?? 0)}`, de(x.n), ficha(x.n), color(x.n)), suenaPregunta.sale(i)), 320 + i * 260),
      setTimeout(() => pon((m) => (i === suben.length - 1 ? listos : new Map(m).set(x.n, x.puntos))), 1230 + i * 260),
    ]);
    return () => ids.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, espera]);
  return (n) => ve.get(n) ?? 0;
}
/**
 * La respuesta, por partes y sin prisa: `en` dice a los cuántos milisegundos empieza cada una (las de 0 ya están). Devuelve en cuál va
 * y cómo saltar a la última. Con «reducir movimiento», de una vez la última.
 */
export function useActos(revela: boolean, clave: number, en: readonly number[]): [number, () => void] {
  const [x, pon] = useState({ clave: 0, n: 0 }), desde = useRef(0), ya = en.filter((ms) => !ms).length, n = !revela ? 0 : x.clave === clave ? Math.max(ya, x.n) : quieto() ? en.length : ya;
  useEffect(() => {
    if (!revela) return;
    desde.current = performance.now();
    if (quieto()) return pon({ clave, n: en.length });
    const ids = en.map((ms, i) => (ms ? setTimeout(() => pon((y) => (y.clave === clave && y.n > i ? y : { clave, n: i + 1 })), ms) : 0));
    return () => ids.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revela, clave]);
  // (un toque que venía de contestar no la salta)
  return [n, () => revela && n < en.length && performance.now() - desde.current > 700 && pon({ clave, n: en.length })];
}
/** Los pedazos de una respuesta que no era. */
export const ROTO = ["#8d4159", "#6a3050", "#a8545f", "#552746"];
/**
 * Cuándo pasa cada cosa al decir la respuesta (en milisegundos desde que se cierra la pregunta): caen los `sellos` uno por uno, un
 * instante de duda y se ve cuál era; los puntos vuelan, si alguien suma; y queda la hoja para leer.
 */
export const SELLO_MS = 260, CADA_SELLO_MS = 330;
export const actosDe = (sellos: number, suman: number): [number, number, number] => {
  const sabe = SELLO_MS + sellos * CADA_SELLO_MS + 720, vuela = sabe + 950;
  return [sabe, vuela, vuela + (suman ? 1750 + (suman - 1) * 260 : 500)];
};
/** La última pregunta que se vio en esta ronda (al revelar, la vista ya no la trae). */
export function useDeAntes<T>(x: T | null, clave: number): T | null {
  const g = useRef<{ x: T; clave: number } | null>(null);
  if (x) g.current = { x, clave };
  return x ?? (g.current?.clave === clave ? g.current.x : null);
}
/** Cuántas lleva seguidas cada uno. `gano`: quién acertó en esta ronda; `fallo`: a quién se le corta. */
export function useRachas(ronda: number, revela: boolean, gano: number[], fallo: number[]): (n: number) => number {
  const g = useRef<{ ronda: number; r: Record<number, number> }>({ ronda: 0, r: {} });
  if (ronda < g.current.ronda) g.current = { ronda: 0, r: {} };
  if (revela && g.current.ronda !== ronda) {
    const r = { ...g.current.r };
    for (const n of gano) r[n] = (r[n] ?? 0) + 1;
    for (const n of fallo) r[n] = 0;
    g.current = { ronda, r };
  }
  return (n) => g.current.r[n] ?? 0;
}

/** Después de leer la respuesta. En línea sale la que sigue cuando la tocan todas las personas (o al acabarse el tiempo). */
export function Seguir({ l, siguen, ultima, hace }: { l?: DeUnAparato; siguen?: SiguenVista; ultima: boolean; hace: Hace }) {
  if (!l && !siguen) return null;
  if (!l && siguen!.yo && siguen!.de > 1) return <p className="jq-espera" data-sigue role="status">{tf("Listos {0} de {1}", siguen!.van, siguen!.de)}</p>;
  return <button type="button" className="jg-jugar jq-sigue" disabled={!l && siguen!.yo} onClick={() => (l ? hace.jugada?.("seguir") : hace.seguir?.())} data-testid="preguntas-seguir">{ultima ? t("Ver el final") : t("Seguir")} <ChevronRight aria-hidden="true" />{l?.varios && <kbd translate="no">Enter</kbd>}</button>;
}
/** `oculto`: mientras alguien contesta guarda su lugar, para que las respuestas no se muevan debajo del dedo. */
export function Pasar({ pasa, texto, oculto }: { pasa: () => void; texto: string; oculto?: boolean }) {
  return <button type="button" className="jq-pasa" style={oculto ? { visibility: "hidden" } : undefined} onClick={pasa} data-testid="preguntas-pasar"><Hand aria-hidden="true" /> {texto}<kbd translate="no">0</kbd></button>;
}

/** Para el lector de pantalla: se dice una vez, cuando cambia. */
export function Voz({ dice }: { dice: string }) {
  const [x, pon] = useState("");
  useEffect(() => {
    const id = setTimeout(() => pon(dice), 60);
    return () => clearTimeout(id);
  }, [dice]);
  return <p className="sr-only" aria-live="polite">{x}</p>;
}

/** Todo cabe sin desplazar: si lo de abajo no entra (una pregunta larga, un teléfono chico), la letra baja lo justo. */
export function useCabe(caja: RefObject<HTMLElement | null>, clave: string) {
  useLayoutEffect(() => {
    const c = caja.current;
    if (!c || c.closest(".jq-dentro")) return;
    // (por la caja de cada cosa y no con scrollHeight: lo que todavía viene entrando se cuenta donde va a quedar)
    const sobra = () => Math.max(0, ...[...c.children].map((h) => (h instanceof HTMLElement && getComputedStyle(h).position !== "absolute" ? h.offsetTop + h.offsetHeight : 0))) + parseFloat(getComputedStyle(c).paddingBottom) > c.clientHeight + 1;
    const mide = () => {
      let k = 1;
      c.style.setProperty("--t", "1");
      while (sobra() && k > 0.6) c.style.setProperty("--t", (k -= 0.04).toFixed(2));
      // una palabra larga («Nabucodonosor») que no cabe en su botón: se achican solo las respuestas, todas igual
      const ops = c.querySelector<HTMLElement>(".jq-ops");
      ops?.style.removeProperty("--t");
      const letras = ops ? [...ops.querySelectorAll("button>span:not(.sr-only,.jq-sellos)")] : [];
      while (ops && k > 0.6 && letras.some((b) => b.scrollWidth > b.clientWidth + 1)) ops.style.setProperty("--t", (k -= 0.04).toFixed(2));
    };
    mide();
    // el traductor cambia los textos un momento después
    const a = setTimeout(mide, 90), o = new ResizeObserver(mide);
    o.observe(c);
    return () => (clearTimeout(a), o.disconnect());
  }, [caja, clave]);
}
