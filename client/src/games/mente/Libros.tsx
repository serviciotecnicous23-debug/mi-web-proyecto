/** Los sesenta y seis: los libros de la Biblia en su estante. Las reglas están en shared/mente/libros.ts. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ESTANTE, LIBROS, PARTES, librosDe, parteDe, type EstadoLibros } from "@shared/mente/libros";
import { t, tf } from "@/idioma/contexto";
import { brasas, chispas } from "@/games/chispa";
import { copia } from "./mueve";
import { Errores, Siguiente, quieto, sacude, useAncho, useArrastre, useAviso, useSeQueda, useTeclas } from "./piezas";
import { suena } from "./sonido";
import { polvo, son, temblor } from "./letras2-efectos";
import type { PropsDeMente } from "./tipos";
import "./mente-3.css";
import "./mente-letras2.css";

export const motor = LIBROS;
/** Los nombres largos se pueden partir en dos renglones en su lomo, por donde se parte la palabra. */
const enLomo = (n: string) => n.replace(/(tesaloni|tessaloni|thessa|lamenta|deutero|eccle)(?=[a-zôçã]{5})|tessalo(?=nicesi)|tesalo(?=nisyen)|apostel(?=geschichte)/i, "$&\u00ad");

/** Los lomos de un mueble saltan uno tras otro, y una luz lo barre de lado a lado. */
function barre(mueble: HTMLElement, tarda = 0) {
  if (quieto()) return;
  const lomos = [...mueble.querySelectorAll<HTMLElement>(".mn-lomo")];
  lomos.forEach((l, i) => l.animate([{ translate: "0 0", filter: "brightness(1)" }, { translate: "0 -13px", filter: "brightness(1.75) drop-shadow(0 0 8px #ffd66b)", offset: 0.38 }, { translate: "0 2px", filter: "brightness(1.15)", offset: 0.72 }, { translate: "0 0", filter: "brightness(1)" }], { duration: 520, delay: tarda + i * (520 / lomos.length) }));
  const luz = document.createElement("i");
  luz.className = "lb-barre";
  luz.setAttribute("aria-hidden", "true");
  mueble.append(luz);
  const a = luz.animate([{ left: "-40%", opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { left: "112%", opacity: 0 }], { duration: 950, delay: tarda, easing: "cubic-bezier(.4,0,.6,1)", fill: "both" });
  a.onfinish = a.oncancel = () => luz.remove();
}
/** Polvo dorado que sube y cae sobre un mueble. */
const dorado = (mueble: Element) => {
  const r = mueble.getBoundingClientRect();
  brasas(r.left + r.width / 2, r.bottom - 14, { n: 22, ancho: r.width * 0.9, fuerza: 0.9 });
  for (let i = 0; i < 3; i++) chispas(r.left + r.width * (0.2 + i * 0.3), r.top + 12, { n: 9, fuerza: 0.6, espera: i * 140 });
};

export default function Libros({ e, inicio, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoLibros>) {
  const acabo = e.fin !== null, [ve, leyendo, sigue] = useSeQueda(e.k, acabo, lee), todos = librosDe(inicio.opciones.l);
  const x = e.estantes[ve], { n } = x, caja = useRef<HTMLDivElement>(null), w = useAncho(caja), porFila = w && w / n < 46 ? Math.ceil(n / 2) : n;
  /** El libro y el lugar que se han tocado: da igual cuál primero. Y el libro del que se está leyendo. */
  const [libro, setLibro] = useState<number | null>(null), [lugar, setLugar] = useState<number | null>(null), [cuenta, setCuenta] = useState<number | null>(null);
  const [aviso, avisa] = useAviso(di);
  useEffect(() => (setLibro(null), setLugar(null), setCuenta(null)), [ve]);
  /** El libro que acaba de entrar: desde dónde vuela, y qué se completa con él. */
  const [entra, setEntra] = useState<{ b: number; de?: DOMRect; parte: boolean; lleno: boolean; n: number } | null>(null);
  const plazos = useRef<number[]>([]), luego = (ms: number, f: () => void) => void plazos.current.push(window.setTimeout(f, quieto() ? 0 : ms));
  useEffect(() => () => plazos.current.forEach(clearTimeout), []);
  useLayoutEffect(() => {
    const lomo = entra && caja.current?.querySelector<HTMLElement>(`.mn-lomo[data-b="${entra.b}"]`);
    if (!entra || !lomo || quieto()) return;
    const li = lomo.parentElement!, mueble = lomo.closest<HTMLElement>(".mn-mueble")!, a = lomo.getBoundingClientRect(), de = entra.de;
    const toca = 380;
    if (de?.width) {
      const dx = de.left + de.width / 2 - a.left - a.width / 2, dy = de.top + de.height / 2 - a.top - a.height / 2, acostado = `${de.height / a.width} ${de.width / a.height}`;
      li.style.zIndex = "5";
      // sale acostado de la mesa, se endereza en el aire y entra de un golpe seco
      const v = lomo.animate([
        { translate: `${dx}px ${dy}px`, rotate: "90deg", scale: acostado, easing: "cubic-bezier(.3,0,.5,1)" },
        { translate: `${dx * 0.25}px ${dy * 0.25 - 34}px`, rotate: "26deg", scale: "1.16", offset: 0.4, easing: "ease-out" },
        { translate: "0 -26px", rotate: "-3deg", scale: "1.1", offset: 0.6, easing: "cubic-bezier(.6,0,.9,.4)" },
        { translate: "0 0", rotate: "0deg", scale: "1.16 .93", offset: toca / 520, easing: "ease-out" },
        { translate: "0 -5px", rotate: "0deg", scale: ".97 1.03", offset: 0.86 },
        { translate: "0 0", rotate: "0deg", scale: "1" },
      ], { duration: 520, fill: "backwards" });
      v.onfinish = v.oncancel = () => void (li.style.zIndex = "");
    }
    luego(toca, () => {
      if (!lomo.isConnected) return;
      const c = lomo.getBoundingClientRect();
      son.libro();
      polvo(caja.current, c.left + c.width / 2, c.bottom - 5, { n: 16, ancho: c.width * 1.5, salta: 0.7 });
      chispas(c.left + c.width / 2, c.top + 8, { n: 8, fuerza: 0.6 });
      temblor(mueble, 4);
      // los vecinos lo sienten: se ladean y se quedan
      for (const [x, l] of [[li.previousElementSibling, -1], [li.nextElementSibling, 1], [li.previousElementSibling?.previousElementSibling, -0.4], [li.nextElementSibling?.nextElementSibling, 0.4]] as const)
        x?.firstElementChild?.animate([{ rotate: "0deg", translate: "0 0" }, { rotate: `${l * 6}deg`, translate: `${l * 3}px -4px`, offset: 0.25 }, { rotate: `${-l * 2.5}deg`, translate: "0 0", offset: 0.6 }, { rotate: "0deg" }], { duration: 420 });
    });
    if (entra.lleno && !acabo) luego(toca + 260, () => (son.barre(), barre(mueble), dorado(mueble)));
    else if (entra.parte && !entra.lleno) luego(toca + 300, () => {
      // toda una parte de la Biblia en su sitio: sus lomos brillan en ola
      const suyos = [...mueble.querySelectorAll<HTMLElement>(".mn-lomo")].filter((x) => parteDe(Number(x.dataset.b)) === parteDe(entra.b));
      suyos.forEach((x, i) => x.animate([{ filter: "brightness(1)", translate: "0 0" }, { filter: "brightness(1.9) drop-shadow(0 0 9px #ffe08a)", translate: "0 -10px", offset: 0.4 }, { filter: "brightness(1)", translate: "0 0" }], { duration: 520, delay: i * 75 }));
      suyos.forEach((_, i) => luego(i * 75 + 60, () => suena.luz(i + 2)));
    });
  }, [entra]);
  // la biblioteca entera: la luz pasa mueble por mueble
  useEffect(() => {
    if (e.fin !== 1) return;
    caja.current?.querySelectorAll<HTMLElement>(".mn-mueble").forEach((m, i) => luego(750 + i * 800, () => (son.barre(), barre(m), dorado(m))));
    luego(3100, son.oro);
  }, [e.fin]);
  const pone = (b: number, d: number) => {
    const antes = e.puntos, donde = caja.current?.querySelector(`[data-lugar="${d}"]`);
    // de dónde sale el libro: de la mesa, o de la mano si se trae arrastrado
    const enMesa = document.querySelector<HTMLElement>(`[data-testid="libros-b${b}"]`), de = (vuelo.current?.firstElementChild ?? enMesa)?.getBoundingClientRect(), este = e.estantes[e.k];
    setLibro(null);
    setLugar(null);
    if (quieta || !juega({ b, d })) return;
    if (b === d) {
      suena.bien(Math.min(8, e.hilo));
      setEntra({ b, de, parte: !este.faltan.some((y) => parteDe(y) === parteDe(b) && !este.puestos.includes(y)), lleno: este.puestos.length === este.faltan.length, n: performance.now() });
      vuela(`+${e.puntos - antes}`, donde, e.hilo > 5 ? "mn-mucho" : "");
      setCuenta(b);
      di(`${todos[b].n}: ${todos[b].t}`);
    } else {
      suena.no();
      son.resbala();
      // se asoma al hueco, se tambalea, resbala y cae de vuelta a la mesa
      const a = donde?.getBoundingClientRect(), o = enMesa?.getBoundingClientRect();
      if (enMesa && a && o && de && !quieto()) {
        const en = (r: DOMRect): [number, number] => [r.left + r.width / 2 - o.left - o.width / 2, r.top + r.height / 2 - o.top - o.height / 2], [hx, hy] = en(a), [sx, sy] = en(de);
        copia(enMesa, [
          { translate: `${sx}px ${sy}px`, rotate: "0deg", easing: "cubic-bezier(.3,0,.4,1)" },
          { translate: `${hx}px ${hy - 12}px`, rotate: "-90deg", offset: 0.34 },
          { translate: `${hx + 8}px ${hy - 4}px`, rotate: "-74deg", offset: 0.44 },
          { translate: `${hx - 6}px ${hy + 4}px`, rotate: "-103deg", offset: 0.54 },
          { translate: `${hx + 5}px ${hy + 26}px`, rotate: "-68deg", offset: 0.63, easing: "cubic-bezier(.5,0,.9,.6)" },
          { translate: "0px 5px", rotate: "6deg", scale: "1.06 .9", offset: 0.9 },
          { translate: "0px -4px", rotate: "-2deg", scale: "1", offset: 0.95 },
          { translate: "0px 0px", rotate: "0deg" },
        ], { duration: 900, de: o });
        enMesa.animate([{ opacity: 0 }, { opacity: 0 }], 890);
      }
      sacude(donde ? [donde] : null);
      avisa(tf("{0} no va ahí", todos[b].n));
    }
  };
  const tocaLibro = (b: number) => (lugar !== null ? pone(b, lugar) : (suena.toca(), setLibro(libro === b ? null : b)));
  const tocaLugar = (d: number) => (libro !== null ? pone(libro, d) : (suena.toca(), setLugar(lugar === d ? null : d)));
  const { con, mano, vuelo } = useArrastre(quieta, { toca: tocaLibro, suelta: (b, en) => (en ? pone(b, Number(en.dataset.lugar)) : setLibro(b)) });
  const quedan = x.faltan.filter((b) => !x.puestos.includes(b));
  useEffect(() => ponPista(!acabo && quedan.some((b) => !x.ayudas.includes(b)) ? () => {
    const b = libro !== null && !x.ayudas.includes(libro) ? libro : quedan.find((y) => !x.ayudas.includes(y))!;
    if (!juega({ p: b })) return;
    suena.ayuda();
    setLibro(b);
    setLugar(null);
    const i = b - x.de;
    di(i ? tf("{0} va después de {1}", todos[b].n, todos[b - 1].n) : tf("{0} va primero", todos[b].n));
  } : null));
  useTeclas(quieta, { tecla: (q) => (q === "Escape" && (libro !== null || lugar !== null) ? (setLibro(null), setLugar(null), true) : undefined) });
  const color = (b: number) => (e.nivel === "dificil" && !acabo && !leyendo ? undefined : parteDe(b));
  const estanteria = ({ y, lleno }: { y: typeof x; lleno: boolean }) => (
    <>
      {Array.from({ length: Math.ceil(n / porFila) }, (_, f) => (
        <ol key={f} className="mn-tabla" style={{ "--c": porFila } as CSSProperties}>
          {Array.from({ length: Math.min(porFila, n - f * porFila) }, (_, i) => {
            const b = y.de + f * porFila + i, falta = y.faltan.includes(b) && !y.puestos.includes(b), es = { "--h": `${100 - ((b * 7) % 5) * 2}%`, "--n": Math.max(7, Math.min(11, todos[b].n.length)) } as CSSProperties;
            return <li key={b}>{falta && !lleno ? (
              <button type="button" className="mn-hueco-l" data-lugar={b} data-b={b} data-parte={e.nivel === "facil" ? parteDe(b) : undefined} data-luz={x.luz === b || undefined} aria-pressed={lugar === b} disabled={quieta} onClick={() => tocaLugar(b)} aria-label={b === y.de ? t("El primer lugar") : tf("El lugar {0}", b - y.de + 1)} data-testid={`libros-l${b - y.de}`}><span>?</span></button>
            ) : (
              <button type="button" className="mn-lomo" data-b={b} style={es} data-parte={color(b)} data-nuevo={(y.puestos.includes(b) && b === cuenta) || undefined} data-falto={(falta && lleno) || undefined} aria-pressed={cuenta === b} onClick={() => (suena.papel(), setCuenta(cuenta === b ? null : b))} data-no-traducir aria-label={todos[b].n}><span aria-hidden="true">{enLomo(todos[b].n)}</span></button>
            )}</li>;
          })}
        </ol>
      ))}
    </>
  );
  const partes = [...new Set(Array.from({ length: n }, (_, i) => parteDe(x.de + i)))];
  return (
    <div className="mn-libros" data-fin={e.fin ?? undefined} data-hecho={leyendo || undefined}>
      <div className="mn-estado mn-dice"><p data-aviso={(!!aviso && !acabo) || undefined}>{acabo ? "" : aviso || tf("Estante {0} de {1}", ve + 1, e.estantes.length)}</p>{!acabo && <Errores van={ESTANTE[e.nivel].fallas - e.quedan} de={ESTANTE[e.nivel].fallas} />}</div>
      <div className="mn-librero" ref={caja} data-todos={acabo || undefined}>{(acabo ? e.estantes : [x]).map((y) => <div key={y.de} className="mn-mueble" data-filas={porFila < n ? 2 : 1}>{estanteria({ y, lleno: acabo || leyendo })}</div>)}</div>
      <p className="mn-trata" aria-live="off">{cuenta !== null ? <><b data-no-traducir>{todos[cuenta].n}</b> <span data-no-traducir>{todos[cuenta].t}</span></> : e.nivel === "dificil" && !acabo ? <span>{t("Toca un libro del estante para saber de qué trata")}</span> : <span className="mn-partes">{partes.map((p) => <i key={p} data-parte={p}>{t(PARTES[p].nombre)}</i>)}</span>}</p>
      {!acabo && (leyendo ? <div className="mn-listo"><p>{x.fallas || x.ayudas.length ? t("¡Estante completo!") : t("¡Completo y sin fallar!")}</p><Siguiente sigue={sigue}>{t("Otro estante")}</Siguiente></div> : (
        <div className="mn-mesa-l" role="group" aria-label="Los libros que faltan">
          {quedan.map((b) => <button key={b} type="button" className="mn-libro" data-parte={e.nivel === "dificil" ? undefined : parteDe(b)} data-mano={mano === b || undefined} aria-pressed={libro === b} disabled={quieta} {...con(b)} data-no-traducir data-testid={`libros-b${b}`}>{todos[b].n}</button>)}
        </div>
      ))}
      <div className="mn-vuelo mn-llevo" ref={vuelo} aria-hidden="true">{mano !== null && <span className="mn-libro" data-parte={e.nivel === "dificil" ? undefined : parteDe(mano)}>{todos[mano].n}</span>}</div>
    </div>
  );
}
