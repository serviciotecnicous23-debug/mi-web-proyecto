/** Los graneros de José: cada ciudad junto al Nilo es una fila; se toca lo que se quiere hacer y se termina el año. Las reglas están en shared/mente/graneros.ts. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Footprints, Heart, Rat, ShieldCheck, Waves } from "lucide-react";
import { CABE, CIUDADES, CON_BENJAMIN, FUERZAS, GRANEROS, HERMANOS, MAX_GRANEROS, TANDA, VISITAS, aconseja, cabe, esMalo, falta, pierde, total, type Ciudad, type EstadoGraneros, type JugadaGraneros, type Peligro } from "@shared/mente/graneros";
import { t, tf } from "@/idioma/contexto";
import { anillo, chispas, quieto, vibra } from "@/games/chispa";
import { lanza } from "./mueve";
import { sacude, useAviso, useToque, useUnToque } from "./piezas";
import { suena } from "./sonido";
import { GENTE, gente, granos, huye, limpia, useSaltaFinal } from "./demas2-comun";
import { son } from "./demas2-sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-5.css";
import "./mente-demas2.css";

export const motor = GRANEROS;
const arte = (n: string) => `/arte-juegos/v1/mente/${n}.webp`;
const PELIGRO: Record<Peligro, { Icono: typeof Rat; hay: string; pierde: string; salva: string }> = {
  ratones: { Icono: Rat, hay: "Hay ratones en {0}", pierde: "Los ratones se comieron {0} de trigo en {1}", salva: "Cuidaste de los ratones el trigo de {0}" },
  crecida: { Icono: Waves, hay: "El Nilo puede inundar {0}", pierde: "El Nilo mojó {0} de trigo en {1}", salva: "El agua no llegó al trigo de {0}" },
  ladrones: { Icono: Footprints, hay: "Andan ladrones cerca de {0}", pierde: "Los ladrones se llevaron {0} de trigo de {1}", salva: "Los ladrones no entraron a {0}" },
};
const NILO = ["Nilo bajo", "Nilo bueno", "Nilo alto"];
const nombre = (q: Ciudad) => t(CIUDADES[q.c].nombre);
/** Un granero de barro, y una barca de juncos con sus costales. */
const Silo = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20v-7c0-5 3.5-9 8-9s8 4 8 9v7Z" /><path d="M9.5 20v-5h5v5M4 12h16" /></svg>;
const CARA: Record<Peligro, string> = {
  ratones: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M4 15c0-4 4-6 8-6 3 0 6 2 8 6-2 2-5 3-9 3s-7-1-7-3Z"/><circle cx="14" cy="9" r="2.6"/><path d="M4 16c-3 0-3 4 1 4" stroke="currentColor" fill="none" stroke-width="1.5"/></svg>',
  ladrones: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M8 4c3-2 6 0 5 3l-2 4 4 10H6l2-9Z"/><circle cx="17" cy="14" r="4.5" fill="#e8cf95"/></svg>',
  crecida: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M2 9c3-3 5 3 8 0s5 3 8 0 3 0 4 0M2 16c3-3 5 3 8 0s5 3 8 0 3 0 4 0"/></svg>',
};
const Barca = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 9c1.5 2.8 3 4 5 4h11c2 0 3.5-1.2 5-4 .3 6-3.5 10-8.5 10h-4C5 19 1.2 15 1.5 9Z" /><path d="M7 13c0-5 5-5 5 0M12 13c0-6 5.5-6 5.5 0" /></svg>;

/** El final: los graneros se llenan de uno en uno, la gente pasa con sus costales y se cuenta el pan que llegó. */
function Cosecha({ e, pan }: { e: EstadoGraneros; pan: number }) {
  const [v, pon] = useState(0), caja = useRef<HTMLDivElement>(null), bien = e.fin === 1;
  useEffect(() => {
    let id = 0;
    const t0 = performance.now() + 2100, paso = (ya: number) => {
      const u = Math.max(0, Math.min(1, (ya - t0) / 1600));
      pon(Math.round(pan * (1 - (1 - u) ** 2)));
      if (u < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    const ids = [
      ...e.ciudades.map((_, i) => setTimeout(() => (son.granos(6), son.costal(0.35)), 1750 + i * 300)),
      setTimeout(() => {
        const r = caja.current?.getBoundingClientRect();
        if (!r) return;
        gente(caja.current, r.right + 10, r.left + 30, r.bottom - 8, { n: Math.min(8, e.ciudades.length + 3), sin: !bien });
        if (bien) (chispas(r.left + r.width / 2, r.top + 30, { n: 40, fuerza: 1.3 }), son.contentos(5));
      }, 2700),
    ];
    return () => (cancelAnimationFrame(id), ids.forEach(clearTimeout));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="dm-cosecha" aria-hidden="true">
      <div ref={caja}>
        <ul>{e.ciudades.map((q, i) => <li key={i} style={{ "--n": `${Math.min(1, q.grano / (q.graneros * CABE)) * 100}%`, "--i": i } as CSSProperties}><i /><b translate="no">{q.grano}</b><span>{t(CIUDADES[q.c].nombre)}</span></li>)}</ul>
        <p><span>Trigo que llegó a la gente</span><b translate="no">{v}</b></p>
      </div>
    </div>
  );
}

export default function Graneros({ e, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoGraneros>) {
  const filas = useRef<(HTMLLIElement | null)[]>([]), pie = useRef<HTMLDivElement>(null), rio = useRef<HTMLUListElement>(null);
  const [aviso, avisa] = useAviso(di), seguido = useToque(), con = useUnToque(), [de, setDe] = useState<number | null>(null), seguro = useRef(-1);
  const [barca, setBarca] = useState<{ a: number; b: number; k: number } | null>(null);
  // la hoja del año que se voltea, y el final contado (solo lo que pasó ahora, no al volver a abrir)
  const [hoja, setHoja] = useState<{ k: number; t: string; d: string; vaca: string; tarda: number } | null>(null), [vivo, setVivo] = useState(false);
  /** Lo que llegó a la gente: lo comido y lo dado a los que llegaron (queda guardado con la partida). */
  const repartido = useRef(Number((extra as { pan?: number } | undefined)?.pan) || 0);
  const porVer = useRef<(() => void) | null>(null), ids = useRef<number[]>([]);
  // los vecinos pintados, listos antes de que les toque salir
  useEffect(() => void (new Image().src = GENTE), []);
  const luego = (f: () => void, ms: number) => void ids.current.push(window.setTimeout(f, ms));
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  // los efectos se ponen cuando el tablero ya cambió: así salen de donde están las cosas
  useLayoutEffect(() => (porVer.current?.(), void (porVer.current = null)), [e.pasos]);
  useSaltaFinal(e.fin !== null && vivo);
  // un toque pasa la hoja
  useEffect(() => {
    if (!hoja) return;
    const ya = () => setHoja(null), id = setTimeout(() => addEventListener("pointerdown", ya, true), hoja.tarda + 250), fin = setTimeout(ya, hoja.tarda + 2600);
    return () => (clearTimeout(id), clearTimeout(fin), removeEventListener("pointerdown", ya, true));
  }, [hoja]);
  const malo = esMalo(e), acabo = e.fin !== null, hay = total(e), pide = falta(e), k = e.ano - e.buenos, { consejo } = e;
  const en = (i: number) => nombre(e.ciudades[i]);
  if (import.meta.env.DEV) Object.assign(window, { __egipto: e });
  useEffect(() => {
    // al abrir: lo que se ve venir este año
    const i = e.ciudades.findIndex((q) => q.peligro && !q.cuidada);
    avisa(i >= 0 ? tf(PELIGRO[e.ciudades[i].peligro!].hay, en(i)) : t(malo ? "Reparte el trigo: que a nadie le falte pan" : "Cosecha y guarda para los años de hambre"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (quieta) setDe(null); }, [quieta]);

  const silos = (i: number) => filas.current[i]?.querySelector(".mn-silos")?.getBoundingClientRect();
  const caja = (s: string, i?: number) => (i === undefined ? rio.current?.parentElement : filas.current[i])?.querySelector(s) ?? null;
  /** Lo que se ve de la jugada: de dónde sale cada cosa y adónde va. */
  const muestra = (j: Record<string, unknown>, habia: number[], eraMalo: boolean, costal: DOMRect | undefined) => {
    const marco = rio.current;
    if (quieto() || !marco) return;
    limpia(marco);
    ids.current.forEach(clearTimeout);
    ids.current = [];
    // el trabajo que se gastó: su costal va a donde se hizo
    const hecho = e.sucesos.find((s) => ["cosecha", "granero", "cuida", "barca"].includes(s.t));
    if (hecho) lanza(marco, arte("graneros-costal"), costal, silos(hecho.i!), { ms: 520, arco: 50, giro: 20, de: 30, a: 22 });
    const salta = (el: Element | null, px = 7, tarda = 0) => el?.animate([{ translate: "0 0", scale: "1" }, { translate: `0 ${-px}px`, scale: "1.04 .96", offset: 0.35 }, { translate: "0 0", scale: "1.06 .92", offset: 0.65 }, { translate: "0 0", scale: "1" }], { duration: 380, delay: tarda });
    for (const s of e.sucesos) {
      const i = s.i ?? -1, n = s.n ?? 0;
      if (s.t === "cosecha") {
        son.granos(Math.min(10, n + 2));
        granos(marco, caja(`[data-testid="graneros-cosecha-${i}"] span`)?.getBoundingClientRect(), silos(i), { n: n + 5 });
        salta(caja(".mn-silos", i), 6, 560);
        luego(() => son.costal(), 620);
      } else if (s.t === "granero") {
        const nuevo = [...(filas.current[i]?.querySelectorAll<HTMLElement>(".mn-silos i") ?? [])].at(-1);
        nuevo?.animate([{ translate: "0 -90px", opacity: 0, scale: "1" }, { opacity: 1, offset: 0.2 }, { translate: "0 0", scale: "1.2 .75", offset: 0.62 }, { translate: "0 -8px", scale: ".94 1.06", offset: 0.8 }, { translate: "0 0", scale: "1" }], { duration: 640, easing: "ease-in", fill: "backwards" });
        luego(() => {
          son.costal();
          vibra(24);
          const r = silos(i);
          if (r) chispas(r.left + r.width / 2, r.bottom - 6, { n: 20, colores: ["#d9b98a", "#b98f5c", "#f0dcb4"], fuerza: 0.8, arriba: 0.5 });
          salta(filas.current[i], 4);
        }, 400);
      } else if (s.t === "cuida") {
        const q = caja(".mn-peligro[data-si]", i);
        q?.animate([{ scale: "2.8", opacity: 0 }, { scale: ".85", opacity: 1, offset: 0.6 }, { scale: "1" }], { duration: 520, easing: "ease-in" });
        luego(() => { const r = q?.getBoundingClientRect(); if (r) anillo(r.left + r.width / 2, r.top + r.height / 2, 46); vibra(16); }, 320);
      } else if (s.t === "barca") {
        granos(marco, silos(i), silos(s.j!), { n: 14, tarda: 120, ms: 900 });
        salta(caja(".mn-silos", s.j!), 6, 1050);
        luego(() => son.costal(), 1100);
      } else if (s.t === "pierde") {
        huye(marco, silos(i), CARA[s.q!]);
        salta(caja(".mn-silos", i), 3);
        vibra([20, 40, 20]);
      } else if (s.t === "come" || s.t === "falta") {
        const f = filas.current[i]?.getBoundingClientRect(), r = silos(i), falto = e.sucesos.some((x) => x.t === "falta" && x.i === i);
        // el último año la gente pasa por el cuadro del final, no por las ciudades
        if (s.t === "come" && f && r && e.fin === null) {
          const t = i * 110;
          gente(marco, f.right - 96, r.left + r.width * 0.7, f.bottom - 4, { n: 3, sin: falto, tarda: t });
          if (n) granos(marco, r, new DOMRect(r.left + r.width + 8, r.bottom - 46, 40, 40), { n: 6, tarda: t + 740, ms: 300 });
          if (!falto) luego(() => son.contentos(i * 2), t + 1040);
        }
      } else if (s.t === "visita") {
        const r = pie.current?.getBoundingClientRect();
        if (!r) continue;
        // sale de donde más sobraba: se ve de cada granero cuánto dio
        const de = e.ciudades.map((q, c) => habia[c] - q.grano);
        de.forEach((d, c) => {
          if (d <= 0) return;
          vuela(`−${d}`, filas.current[c], "mn-menos");
          granos(marco, silos(c), new DOMRect(r.left + 20, r.top - 20, 40, 40), { n: Math.min(9, d + 2), ms: 700 });
        });
        gente(marco, r.right + 20, r.left + 40, r.top + 2, { n: 4, tarda: 350 });
        luego(() => son.contentos(4), 1300);
      }
    }
    if (!("f" in j)) return;
    // la hoja del año: después de que la gente comió
    const k = e.ano - e.buenos, tarda = eraMalo ? 2050 : 250;
    if (e.fin === null) {
      const h = esMalo(e);
      luego(() => (son.hoja(), setHoja({ k: e.pasos, t: h ? tf("Año {0} de hambre", k + 1) : tf("Año {0} de abundancia", e.ano + 1), d: h ? (k ? t("No hay siembra ni siega") : tf("Guardaste {0} de trigo. Empiezan los años de hambre.", e.guardado)) : t(NILO[e.nilo[e.ano]]), vaca: arte(h ? "graneros-flaca" : "graneros-gorda"), tarda: 0 })), tarda);
    }
  };

  const da = (j: Record<string, unknown>): boolean => {
    const antes = e.puntos, habia = e.ciudades.map((q) => q.grano), eraMalo = esMalo(e), costal = rio.current?.parentElement?.querySelector(".mn-trabajos img:not([data-usado]):last-of-type, .mn-trabajos img:not([data-usado])")?.getBoundingClientRect();
    if (quieta || !juega({ ...j, n: e.pasos } as JugadaGraneros)) return false;
    seguro.current = -1;
    setHoja(null);
    const pan = e.sucesos.reduce((a, s) => a + (s.t === "come" || s.t === "visita" ? (s.n ?? 0) : 0), 0);
    if (pan) (repartido.current += pan), guarda({ pan: repartido.current });
    porVer.current = () => muestra(j, habia, eraMalo, costal);
    if (e.fin !== null) setVivo(true);
    setDe(null);
    const dice: string[] = [], salvas = e.sucesos.filter((s) => s.t === "salva");
    let sin = 0, comio = 0;
    for (const s of e.sucesos) {
      const f = filas.current[s.i ?? -1] ?? null, n = s.n ?? 0;
      if (s.t === "cosecha") (suena.pasa(4), vuela(`+${n}`, f));
      else if (s.t === "granero") (suena.piedra(), vuela(`+${CABE}`, f), dice.push(tf("Un granero más en {0}", en(s.i!))));
      else if (s.t === "cuida") (suena.bien(2), dice.push(tf("Hay quien cuide el trigo de {0}", en(s.i!))));
      else if (s.t === "barca") {
        suena.agua();
        const d = filas.current[s.j!];
        if (f && d) setBarca({ a: f.offsetTop + f.offsetHeight / 2, b: d.offsetTop + d.offsetHeight / 2, k: e.pasos });
        vuela(`−${n}`, f, "mn-menos");
        vuela(`+${n}`, d);
      } else if (s.t === "visita") {
        suena.bien(5);
        vuela(`+${e.puntos - antes}`, pie.current, "mn-mucho");
        dice.push(t(s.i === HERMANOS ? "Son tus hermanos, y no te conocen. Mandas poner su dinero en los sacos." : s.i === CON_BENJAMIN ? "«Yo soy José; ¿vive aún mi padre?»" : "Se van con pan para el camino"));
      } else if (s.t === "come") (comio++, vuela(`−${n}`, f, "mn-menos"));
      else if (s.t === "falta") ((sin += n), sacude(f && [f]));
      else if (s.t === "pierde") (suena.no(), vuela(`−${n}`, f, "mn-menos"), dice.push(tf(PELIGRO[s.q!].pierde, n, en(s.i!))));
      else if (s.t === "hambre") (suena.apaga(), dice.unshift(tf("Guardaste {0} de trigo. Empiezan los años de hambre.", n)));
      else if (s.t === "familia") dice.unshift(t("Llegó tu padre Jacob con toda su casa, y vive en Gosén"));
    }
    if (sin) (suena.no(), dice.unshift(tf("Faltó pan para {0}. El pueblo pierde fuerzas.", sin)));
    else if (comio) (suena.bien(3), !dice.length && dice.push(t("Este año todos comieron")));
    else if ("f" in j) suena.papel();
    if ("f" in j && e.fin === null) {
      const i = e.ciudades.findIndex((q) => q.peligro);
      if (i >= 0) dice.push(tf(PELIGRO[e.ciudades[i].peligro!].hay, en(i)));
    }
    if (salvas.length) dice.push(salvas.length > 1 ? t("Está completo el trigo que mandaste cuidar") : tf(PELIGRO[salvas[0].q!].salva, en(salvas[0].i!)));
    if (dice.length) avisa(dice.slice(0, 2).join(". ").replace(/([.»?!])\. /g, "$1 "));
    return true;
  };
  const termina = () => {
    // si queda algo útil por hacer, pregunta una vez
    const corto = malo ? e.ciudades.findIndex((q) => q.grano < q.come) : -1;
    if (e.trabajos && !consejo && seguro.current !== e.pasos && !("f" in aconseja(e))) {
      seguro.current = e.pasos;
      suena.no();
      return avisa(corto >= 0 ? tf("A {0} le falta pan. Toca otra vez si quieres terminar el año.", en(corto)) : tf(e.trabajos === 1 ? "Te queda {0} trabajo. Toca otra vez si quieres terminar el año." : "Te quedan {0} trabajos. Toca otra vez si quieres terminar el año.", e.trabajos));
    }
    da({ f: 1 });
  };
  useEffect(() => ponPista(!acabo && !consejo ? () => {
    if (!da({ p: 1 })) return;
    suena.ayuda();
    const c = e.consejo!;
    avisa("c" in c ? tf("Cosecha en {0}", en(c.c)) : "g" in c ? tf("Levanta un granero en {0}", en(c.g)) : "u" in c ? tf("Cuida el trigo de {0}", en(c.u)) : "b" in c ? tf("Manda una barca de {0} a {1}", en(c.b[0]), en(c.b[1])) : t("v" in c ? "Dales el trigo que piden" : "Termina el año"));
  } : null));

  const es = (q: JugadaGraneros | null, x: "c" | "g" | "u", i: number) => (q && x in q && (q as unknown as Record<string, unknown>)[x] === i) || undefined;
  const va = consejo && "b" in consejo ? consejo.b : null;
  const nivel = malo ? 0 : e.ciudades.some((q) => q.peligro === "crecida") ? 2 : e.nilo[e.ano];
  return (
    <div className="mn-egipto" data-malos={malo || undefined} data-fin={e.fin ?? undefined}>
      <picture className="mn-seco" aria-hidden="true"><source media="(min-aspect-ratio:1/1)" srcSet={arte("f-graneros-seco-ancho")} /><img src={arte("f-graneros-seco-alto")} alt="" /></picture>
      <ol className="mn-vacas" role="img" aria-label={tf("Años de abundancia: {0}. Años de hambre: {1}.", e.buenos, e.malos)}>
        {Array.from({ length: e.buenos + e.malos }, (_, a) => <li key={a} data-va={a < e.ano || acabo ? "ya" : a === e.ano ? "hoy" : undefined}><img src={arte(a < e.buenos ? "graneros-gorda" : "graneros-flaca")} alt="" /></li>)}
      </ol>
      <div className="mn-anio">
        <p><b>{malo ? tf("Año {0} de hambre", Math.min(k + 1, e.malos)) : tf("Año {0} de abundancia", e.ano + 1)}</b>
          <small>{malo ? t("No hay siembra ni siega") : t(NILO[e.nilo[e.ano]]) + (e.ano + 1 < e.buenos ? ` · ${tf("el próximo, {0}", t(NILO[e.nilo[e.ano + 1]]).toLowerCase().replace("nilo", "Nilo").replace("nile", "Nile"))}` : "")}</small></p>
        <span className="mn-trabajos" role="img" aria-label={tf("Te quedan {0} trabajos de {1}", e.trabajos, e.tope)}><em>Trabajos</em><i>{Array.from({ length: e.tope }, (_, i) => <img key={i} src={arte("graneros-costal")} alt="" data-usado={i >= e.trabajos || undefined} />)}</i></span>
        <p className="mn-dicen" aria-hidden="true">{aviso && <span key={aviso}>{aviso}</span>}</p>
      </div>
      <div className="mn-cuenta">
        <div data-corto={hay < pide || undefined} role="img" aria-label={tf("Hay {0} de trigo. Hacen falta {1}.", hay, pide)}>
          <i style={{ width: `${Math.min(100, (hay / Math.max(1, pide)) * 100)}%` }} /><span translate="no"><b>{tf(malo ? "Quedan {0}" : "Guardado: {0}", hay)}</b><b>{tf("Hacen falta {0}", pide)}</b></span>
        </div>
        {malo && <em data-pocas={e.fuerzas < 5 || undefined} role="img" aria-label={tf("Fuerzas del pueblo: {0} de {1}", e.fuerzas, FUERZAS)}><Heart aria-hidden="true" />{e.fuerzas}</em>}
      </div>
      <ul className="mn-nilo" ref={rio} data-n={e.ciudades.length} data-nivel={nivel}>
        <li className="mn-corre" aria-hidden="true" />
        {barca && <li key={barca.k} className="mn-barca" aria-hidden="true" style={{ "--a": `${barca.a}px`, "--b": `${barca.b}px` } as CSSProperties} onAnimationEnd={() => setBarca(null)}><Barca /></li>}
        {e.ciudades.map((q, i) => {
          const pier = pierde(e, q), entra = Math.min(TANDA, q.campo, cabe(q)), cubre = q.grano >= q.come, P = q.peligro ? PELIGRO[q.peligro] : null, llega = de === null ? 0 : Math.min(TANDA, e.ciudades[de].grano, cabe(q));
          return (
            <li key={i} ref={(x) => { filas.current[i] = x; }} data-corto={(malo && !cubre) || undefined}>
              <div className="mn-silos" data-n={q.graneros} aria-hidden="true">{Array.from({ length: q.graneros }, (_, g) => <i key={g} style={{ "--n": `${Math.max(0, Math.min(1, (q.grano - g * CABE) / CABE)) * 100}%` } as CSSProperties} />)}</div>
              <div className="mn-ciudad">
                <b>{nombre(q)}</b>
                <span aria-label={tf("{0} de trigo; caben {1}", q.grano, q.graneros * CABE)}><strong translate="no">{q.grano}</strong><small translate="no">/{q.graneros * CABE}</small></span>
                {malo && !acabo && <span className="mn-come" data-si={cubre || undefined}>{cubre ? <Check aria-hidden="true" /> : null}{cubre ? tf("Comen {0}", q.come) : tf("Les faltan {0}", q.come - q.grano)}</span>}
              </div>
              {P && !acabo && (q.cuidada ? <span className="mn-peligro" data-si><ShieldCheck role="img" aria-label={t("Con quien lo cuide")} /></span> : (
                <button type="button" className="mn-peligro" data-consejo={es(consejo, "u", i)} disabled={quieta || !e.trabajos} aria-label={tf("{0}. Se perderían {1}. Cuidar", tf(P.hay, nombre(q)), pier)} {...con(() => da({ u: i }))} data-testid={`graneros-cuida-${i}`}><P.Icono aria-hidden="true" /><em translate="no">−{pier}</em><b>Cuidar</b></button>
              ))}
              <div className="mn-hace">
                {!malo ? <>
                  <button type="button" data-consejo={es(consejo, "c", i)} disabled={quieta || !e.trabajos || entra <= 0} aria-label={tf("Cosechar en {0}: {1}. En el campo quedan {2}.", nombre(q), entra, q.campo)} {...seguido(() => da({ c: i }))} data-testid={`graneros-cosecha-${i}`}>
                    <span><img src={arte("graneros-espiga")} alt="" /><em translate="no">{q.campo}</em></span><b>{q.campo && entra <= 0 ? t("Lleno") : entra < Math.min(TANDA, q.campo) ? tf("Caben {0}", entra) : t("Cosechar")}</b>
                  </button>
                  <button type="button" data-consejo={es(consejo, "g", i)} disabled={quieta || !e.trabajos || q.graneros >= MAX_GRANEROS} aria-label={tf("Levantar un granero en {0}: caben {1} más", nombre(q), CABE)} {...con(() => da({ g: i }))} data-testid={`graneros-levanta-${i}`}>
                    <span><Silo /><em translate="no">+{CABE}</em></span><b>Granero</b>
                  </button>
                </> : de === null ? (
                  <button type="button" data-consejo={(va?.[0] === i) || undefined} disabled={quieta || !e.trabajos || !q.grano} aria-label={tf("Mandar trigo desde {0}", nombre(q))} {...con(() => (suena.toca(), setDe(i), avisa(tf("¿A dónde va la barca de {0}?", nombre(q)))))} data-testid={`graneros-manda-${i}`}><span><Barca /></span><b>Mandar</b></button>
                ) : de === i ? (
                  <button type="button" className="mn-no" {...con(() => (suena.borra(), setDe(null)))} data-testid={`graneros-no-${i}`}><span><Barca /></span><b>Dejar</b></button>
                ) : (
                  <button type="button" className="mn-aqui" data-consejo={(va?.[1] === i) || undefined} disabled={quieta || llega <= 0} aria-label={tf("Llevar {0} a {1}", llega, nombre(q))} {...con(() => da({ b: [de, i] }))} data-testid={`graneros-aqui-${i}`}><span><Barca /><em translate="no">+{llega}</em></span><b>Aquí</b></button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {hoja && (
        <div key={hoja.k} className="dm-anio" aria-hidden="true">
          <div><img src={hoja.vaca} alt="" /><b>{hoja.t}</b><span>{hoja.d}</span></div>
        </div>
      )}
      {acabo && vivo && !quieto() && <Cosecha e={e} pan={repartido.current} />}
      <div className="mn-pie" ref={pie}>
        {e.visita && !acabo && (
          <div className="mn-visita" data-hermanos={e.visita.quien >= HERMANOS || undefined}>
            <img src={arte("graneros-costal")} alt="" /><p><b>{t(VISITAS[e.visita.quien])}</b><span>{tf("Piden {0} de trigo", e.visita.pide)}</span></p>
            <button type="button" data-consejo={(consejo && "v" in consejo) || undefined} disabled={quieta || hay < e.visita.pide} {...con(() => da({ v: 1 }))} data-testid="graneros-visita">Darles</button>
          </div>
        )}
        <button type="button" className="mn-termina" data-ya={!e.trabajos || undefined} data-consejo={(consejo && "f" in consejo) || undefined} disabled={quieta} {...con(termina)} data-testid="graneros-termina">Terminar el año</button>
      </div>
    </div>
  );
}
