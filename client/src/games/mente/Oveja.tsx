/** La oveja perdida: se camina tocando el cerro, se llama a las ovejas y se vuelve al corral. Las reglas están en shared/mente/oveja.ts; el dibujo, en oveja2d.ts. */
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Droplet, House } from "lucide-react";
import { CUESTA_LLAMAR, MATA, OVEJA, RUMBOS, VADO, camino, lobosCerca, pasa, pasosDesde, perdidas, type EstadoOveja } from "@shared/mente/oveja";
import { t, tf } from "@/idioma/contexto";
import { Noche2D, traeFiguras } from "./oveja2d";
import { vibra } from "@/games/chispa";
import { agarra, quieto, sacude, useAviso, useToque } from "./piezas";
import { useSaltaFinal } from "./demas2-comun";
import { son } from "./demas2-sonido";
import { grillos, suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-4.css";

export const motor = OVEJA;
const PASO = 185;
const TECLAS: Record<string, number> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 };
const dicho = (e: EstadoOveja, i: number) => t(e.ovejas[i].nombre);

export default function Oveja({ e, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoOveja>) {
  const lienzo = useRef<HTMLCanvasElement>(null), noche = useRef<Noche2D | null>(null), aceite = useRef<HTMLDivElement>(null), abajo = useRef<HTMLDivElement>(null);
  const [falla, setFalla] = useState(false), [aviso, avisa] = useAviso(di), con = useToque();
  /** Por dónde va: la ruta que falta, la tecla o el dedo puestos, y cuándo puede dar el paso que sigue. */
  const va = useRef({ ruta: [] as [number, number][], tecla: [] as number[], dedo: null as { p: number; x: number; y: number; en: number; de: [number, number] } | null, ya: 0, aulla: -1e9 });
  const acabo = e.fin !== null, [vivo, setVivo] = useState(false);
  useSaltaFinal(acabo && vivo);
  useEffect(() => {
    if (!acabo || !vivo || quieto()) return;
    const salta = () => noche.current?.apura(), t = setTimeout(() => addEventListener("pointerdown", salta, true), 900);
    const fiesta = e.fin === 1 ? [300, 900, 1500].map((ms, i) => setTimeout(() => (i === 1 ? son.estrellas() : suena.balido(1, i - 1)), ms)) : [setTimeout(son.susto, 200)];
    return () => (clearTimeout(t), fiesta.forEach(clearTimeout), removeEventListener("pointerdown", salta, true));
  }, [acabo, vivo, e]);

  const da = (j: Record<string, number>): boolean => {
    const poco = e.aceite > e.tope * 0.22, antes = e.puntos;
    if (quieta || !juega({ ...j, n: e.pasos })) return false;
    const ahora = performance.now(), q = va.current, para = () => (q.ruta = []);
    noche.current?.sincroniza(ahora, PASO + 25);
    if (e.fin !== null) setVivo(true);
    if ("d" in j) suena.paso(e.suelo[e.y * e.w + e.x] === VADO);
    for (const s of e.sucesos) {
      noche.current?.suceso(s, ahora);
      const n = s.i === undefined ? "" : dicho(e, s.i);
      if (s.t === "balido") suena.balido(Math.max(0.12, 1 - Math.hypot(s.x! - e.x, s.y! - e.y) / 17), (s.x! - e.x) / 4);
      else if (s.t === "responde") {
        const cerca = Math.hypot(s.x! - e.x, s.y! - e.y);
        suena.llama();
        setTimeout(() => suena.balido(Math.max(0.3, 1 - cerca / 20), (s.x! - e.x) / 4), 620);
        avisa(tf(s.n! <= 6 ? "{0} te responde: ¡está muy cerca!" : s.n! <= 14 ? "{0} te responde: está cerca" : "{0} te responde desde lejos", n));
      } else if (s.t === "halla") {
        para();
        suena.bien(e.fila.length + 1);
        vibra([14, 30, 14]);
        setTimeout(() => suena.balido(1), 260);
        setTimeout(son.brinco, 620);
        vuela(`+${e.puntos - antes}`, lienzo.current);
        const o = e.ovejas[s.i!];
        avisa(tf(e.hombros !== s.i ? "¡{0}! Va detrás de ti" : o.herida ? "¡{0}! Está lastimada: la llevas en hombros" : "¡{0}! La pones sobre tus hombros", n));
      } else if (s.t === "nopuede") (para(), suena.no(), avisa(tf("{0} no puede andar, y ya llevas una en hombros. Vuelve por ella.", n)));
      else if (s.t === "olivo") (suena.agua(), vuela(`+${s.n}`, aceite.current), avisa(t("Aceite para tu lámpara")));
      else if (s.t === "pozo") (suena.agua(), avisa(t("Agua fresca: puedes usar la vara una vez más")));
      else if (s.t === "casa") (para(), suena.bien(s.n! + 3), son.estrellas(), vuela(`+${e.puntos - antes}`, lienzo.current, s.n! > 1 ? "mn-mucho" : ""), avisa(s.n === 1 ? t("¡Una en casa!") : tf("¡{0} en casa!", s.n!)));
      else if (s.t === "llena") suena.agua();
      else if (s.t === "susto") (para(), suena.no(), son.susto(), vibra([40, 50, 60]), avisa(tf("¡El lobo espantó a {0}! Sigue sus huellas.", n)));
      else if (s.t === "derrama") (para(), suena.no(), son.susto(), vibra([40, 50, 60]), sacude([aceite.current!]), avisa(t("¡Un lobo! Del susto se derramó aceite")));
      else if (s.t === "vara") (suena.vara(), vuela(`+${e.puntos - antes}`, abajo.current), avisa(t(s.n === 1 ? "¡El lobo huye!" : "¡Los lobos huyen!")));
      else if (s.t === "lobo" && ahora - q.aulla > 9000) ((q.aulla = ahora), para(), suena.aullido(), avisa(t("Un lobo te sigue. No dejes ovejas fuera de la luz.")));
      else if (s.t === "apaga") (para(), suena.apaga(), di(t("Se apagó la lámpara")));
    }
    if ("d" in j && poco && e.aceite <= e.tope * 0.22 && e.fin === null) (sacude([aceite.current!]), avisa(t("Queda poco aceite")));
    return true;
  };
  /** Por lo ya visto, hasta la casilla más cercana a la que se tocó. */
  const ruta = (x: number, y: number): [number, number][] => {
    const por = (i: number) => e.visto[i], d = pasosDesde(e, e.x, e.y, por);
    let mejor = -1, v = 1e9;
    for (let i = 0; i < d.length; i++) if (d[i] >= 0) {
      const n = Math.hypot((i % e.w) - x, Math.floor(i / e.w) - y) + d[i] * 0.02;
      if (n < v) (v = n), (mejor = i);
    }
    return camino(e, e.x, e.y, mejor % e.w, Math.floor(mejor / e.w), por);
  };
  const anda = (ahora: number) => {
    const q = va.current;
    if (quieta || acabo || ahora < q.ya) return;
    const tecla = q.tecla.at(-1);
    let d = -1;
    if (tecla !== undefined) {
      const [a, b] = RUMBOS[tecla];
      q.ruta = [];
      if (pasa(e, e.x + a, e.y + b)) d = tecla;
    } else {
      // con el dedo puesto, el camino se va corrigiendo
      if (q.dedo && ahora - q.dedo.en > 260 && noche.current) q.ruta = ruta(...noche.current.casilla(q.dedo.x, q.dedo.y));
      const [x, y] = q.ruta[0] ?? [];
      if (x !== undefined) d = RUMBOS.findIndex(([a, b]) => e.x + a === x && e.y + b === y);
    }
    if (d < 0) return void (q.ruta = []);
    const lento = e.suelo[(e.y + RUMBOS[d][1]) * e.w + e.x + RUMBOS[d][0]] === MATA;
    q.ruta.shift();
    if (da({ d })) q.ya = ahora + PASO + (lento ? 90 : 0);
    else q.ruta = [];
  };
  const vive = useRef(anda);
  vive.current = anda;
  useEffect(() => {
    let sigue = true, id = 0;
    const c = lienzo.current!, o = new ResizeObserver(() => noche.current?.mide());
    traeFiguras().then(([hoja, suelo, agua]) => {
      if (!sigue) return;
      noche.current = new Noche2D(c, hoja, suelo, agua, e);
      if (import.meta.env.DEV) Object.assign(window, { __noche: { e, n: noche.current } });
      o.observe(c);
      const pinta = (ahora: number) => {
        id = requestAnimationFrame(pinta);
        vive.current(ahora);
        noche.current!.cuadro(ahora);
      };
      id = requestAnimationFrame(pinta);
    }, () => sigue && setFalla(true));
    return () => { sigue = false; cancelAnimationFrame(id); o.disconnect(); noche.current = null; };
  }, [e]);
  useEffect(() => (quieta ? undefined : grillos()), [quieta]);
  useEffect(() => {
    const q = va.current;
    if (quieta) return void ((q.tecla = []), (q.dedo = null), (q.ruta = []));
    const baja = (ev: KeyboardEvent) => {
      const d = TECLAS[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key];
      if (d === undefined || ev.ctrlKey || ev.metaKey || ev.altKey || (ev.target as HTMLElement).closest?.("[role=dialog]")) return;
      ev.preventDefault();
      if (!q.tecla.includes(d)) q.tecla.push(d);
    };
    const sube = (ev: KeyboardEvent) => { const d = TECLAS[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key]; q.tecla = q.tecla.filter((x) => x !== d); };
    const suelta = () => (q.tecla = []);
    addEventListener("keydown", baja);
    addEventListener("keyup", sube);
    addEventListener("blur", suelta);
    return () => (removeEventListener("keydown", baja), removeEventListener("keyup", sube), removeEventListener("blur", suelta));
  }, [quieta]);
  useEffect(() => ponPista(!acabo && !e.guia.length ? () => da({ p: 1 }) && (suena.ayuda(), avisa(t("Sigue las luces"))) : null));

  const lugar = (ev: PointerEvent): [number, number] => { const b = lienzo.current!.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
  const dedos = {
    onPointerDown: (ev: PointerEvent) => {
      const q = va.current;
      if (q.dedo || ev.button || !noche.current || (quieta && !acabo)) return;
      agarra(ev.currentTarget, ev.pointerId);
      const [x, y] = lugar(ev), { corre } = noche.current;
      q.dedo = { p: ev.pointerId, x, y, en: performance.now(), de: [corre.x + x / noche.current.s, corre.y + y / noche.current.s] };
      if (!acabo) q.ruta = ruta(...noche.current.casilla(x, y));
    },
    onPointerMove: (ev: PointerEvent) => {
      const { dedo } = va.current, n = noche.current;
      if (dedo?.p !== ev.pointerId || !n) return;
      [dedo.x, dedo.y] = lugar(ev);
      // cuando ya amaneció, el dedo pasea por el mapa
      if (acabo) (n.corre.x = Math.max(-e.x, Math.min(e.w - e.x, dedo.de[0] - dedo.x / n.s))), (n.corre.y = Math.max(-e.y, Math.min(e.h - e.y, dedo.de[1] - dedo.y / n.s)));
    },
    onPointerUp: (ev: PointerEvent) => {
      const q = va.current;
      if (q.dedo?.p !== ev.pointerId) return;
      // un toque: va hasta ahí; si se dejó puesto, al levantarlo se detiene
      if (performance.now() - q.dedo.en > 260) q.ruta = [];
      q.dedo = null;
    },
    onPointerCancel: (ev: PointerEvent) => void (va.current.dedo?.p === ev.pointerId && ((va.current.dedo = null), (va.current.ruta = []))),
  };
  const faltan = perdidas(e).length, lobos = lobosCerca(e).length, poco = e.aceite <= e.tope * 0.22;
  return (
    <div className="mn-oveja" data-fin={e.fin ?? undefined}>
      <div className="mn-noche">
        <canvas ref={lienzo} {...dedos} role="img" aria-label={t("Los cerros de noche. Camina con las flechas del teclado.")} data-testid="oveja-mapa" />
        {falla && <p role="alert">No pudimos bajar el juego. Revisa tu conexión.</p>}
        <p className="mn-dicen" aria-hidden="true">{aviso && <span key={aviso}>{aviso}</span>}</p>
      </div>
      <div className="mn-luz">
        <ol className="mn-rebano">
          {e.ovejas.map((o, i) => (
            <li key={i} data-est={o.est} aria-label={tf(o.est === 2 ? "{0}: en casa" : o.est ? "{0}: contigo" : "{0}: perdida", dicho(e, i))}>
              <i><img src="/arte-juegos/v1/mente/oveja-cara.webp" alt="" />{o.est === 2 && <House aria-hidden="true" />}</i><small data-no-traducir>{dicho(e, i)}</small>
            </li>
          ))}
        </ol>
        <div className="mn-aceite" ref={aceite} data-poco={poco || undefined} role="img" aria-label={tf("Aceite de la lámpara: {0} de {1}. En el cántaro del corral: {2}", e.aceite, e.tope, e.cantaro)}>
          <Droplet aria-hidden="true" /><span><i style={{ width: `${(e.aceite / e.tope) * 100}%` }} /></span><b translate="no">{e.aceite}</b>
          <em translate="no"><img src="/arte-juegos/v1/mente/oveja-cantaro.webp" alt="" />{e.cantaro}</em>
        </div>
      </div>
      <div className="mn-manos" ref={abajo}>
        <button type="button" disabled={quieta || !faltan || e.aceite <= CUESTA_LLAMAR} {...con(() => (va.current.ruta = [], da({ v: 1 })))} data-testid="oveja-llama">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14c3 0 4-1 5-3l1.5-3.5c.4-.9 1.7-.8 2 .1L15 14c.3 1.2-.5 2-1.5 2H12c-.5 2.5-2 4-4.5 4H4" /><path d="M17 8.5c1.3 1.6 1.3 4.4 0 6M20 6c2.3 3 2.3 8 0 11" /></svg>
          <b>Llamar</b><small translate="no"><Droplet aria-hidden="true" />{CUESTA_LLAMAR}</small>
        </button>
        {e.topeVaras > 0 && e.lobos.length > 0 && (
          <button type="button" data-lobos={(lobos > 0 && e.varas > 0) || undefined} disabled={quieta || !e.varas} {...con(() => (lobos ? da({ c: 1 }) : avisa(t("No hay lobos cerca"))))} data-testid="oveja-vara">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 22 14.5 8.5C16 5 13.5 2 10.8 2.6 8.5 3.1 7.8 6 9.5 7.5" /></svg>
            <b>Vara</b><small translate="no">×{e.varas}</small>
          </button>
        )}
      </div>
    </div>
  );
}
